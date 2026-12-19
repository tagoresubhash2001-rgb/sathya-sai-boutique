import fs from 'fs';
import path from 'path';

// Persistent data directory. On Hostinger set DATA_DIR to a folder OUTSIDE the app
// (e.g. /home/<user>/sss-data) so redeploys never wipe it.
export const DATA_DIR = path.resolve(process.env.DATA_DIR || path.join(process.cwd(), 'data'));
export const UPLOAD_DIR = path.resolve(process.env.UPLOAD_DIR || path.join(DATA_DIR, 'uploads'));

for (const dir of [DATA_DIR, UPLOAD_DIR]) {
  try {
    fs.mkdirSync(dir, { recursive: true });
  } catch (err: any) {
    console.warn('[Store] Cannot create', dir, err.message);
  }
}

export function readJson<T>(name: string, fallback: T): T {
  const file = path.join(DATA_DIR, name);
  try {
    if (fs.existsSync(file)) return JSON.parse(fs.readFileSync(file, 'utf8')) as T;
  } catch (err: any) {
    console.warn('[Store] Failed reading', name, err.message);
  }
  return fallback;
}

export function writeJson(name: string, data: unknown) {
  const file = path.join(DATA_DIR, name);
  const tmp = `${file}.${process.pid}.tmp`;
  fs.writeFileSync(tmp, JSON.stringify(data, null, 2), 'utf8');
  fs.renameSync(tmp, file);
}

export function isWritable(): boolean {
  try {
    const f = path.join(DATA_DIR, '.write-test');
    fs.writeFileSync(f, 'ok');
    fs.unlinkSync(f);
    return true;
  } catch {
    return false;
  }
}
