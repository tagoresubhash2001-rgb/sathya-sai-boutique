import express, { Router } from 'express';
import fs from 'fs';
import path from 'path';
import crypto from 'crypto';
import { createRequire } from 'module';
import { UPLOAD_DIR } from './store';

const require = createRequire(import.meta.url);
let sharp: any = null;
try {
  sharp = require('sharp');
} catch (err: any) {
  console.warn('[Images] sharp not available, serving originals:', err.message);
}

const WIDTHS = [160, 320, 480, 640, 960, 1280, 1600];
const CACHE_DIR = path.join(UPLOAD_DIR, '.cache');

/** Resolve a public image path (/wp-content/uploads/... or /uploads/...) to a file on disk. */
function resolveSource(publicPath: string, legacyDirs: string[]): string | null {
  const clean = path.posix.normalize('/' + publicPath).replace(/^\/+/, '');
  if (clean.includes('..')) return null;
  const candidates: string[] = [];
  if (clean.startsWith('wp-content/uploads/')) {
    const rel = clean.slice('wp-content/uploads/'.length);
    for (const d of legacyDirs) candidates.push(path.join(d, rel));
  } else if (clean.startsWith('uploads/')) {
    candidates.push(path.join(UPLOAD_DIR, clean.slice('uploads/'.length)));
  } else if (clean.startsWith('assets/')) {
    candidates.push(path.join(process.cwd(), 'dist', clean));
  }
  return candidates.find((c) => fs.existsSync(c)) || null;
}

/** /_img/<width>/<public path> → resized WebP, cached on disk. */
export function buildImageRouter(legacyDirs: string[]): Router {
  const r = express.Router();
  r.get(/^\/_img\/(\d+)\/(.+)$/, async (req, res) => {
    const width = Number((req.params as any)[0]);
    const publicPath = decodeURIComponent((req.params as any)[1]);
    const w = WIDTHS.find((x) => x >= width) || WIDTHS[WIDTHS.length - 1];
    const src = resolveSource(publicPath, legacyDirs);
    if (!src) return res.status(404).end();
    if (!sharp) return res.redirect(302, '/' + publicPath.replace(/^\/+/, ''));
    try {
      const stat = fs.statSync(src);
      const key = crypto.createHash('sha1').update(`${src}|${stat.mtimeMs}|${w}`).digest('hex');
      const out = path.join(CACHE_DIR, String(w), `${key}.webp`);
      if (!fs.existsSync(out)) {
        fs.mkdirSync(path.dirname(out), { recursive: true });
        const tmp = `${out}.${process.pid}.tmp`;
        await sharp(src, { failOn: 'none' })
          .rotate()
          .resize({ width: w, withoutEnlargement: true })
          .webp({ quality: 78, effort: 4 })
          .toFile(tmp);
        fs.renameSync(tmp, out);
      }
      res.setHeader('Cache-Control', 'public, max-age=2592000, immutable');
      res.type('image/webp');
      fs.createReadStream(out).pipe(res);
    } catch (err: any) {
      console.warn('[Images] resize failed:', publicPath, err.message);
      res.redirect(302, '/' + publicPath.replace(/^\/+/, ''));
    }
  });
  return r;
}
