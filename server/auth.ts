import crypto from 'crypto';
import type { Request, Response, NextFunction } from 'express';

const PROJECT_ID = process.env.FIREBASE_PROJECT_ID || 'sreesathyasaisilks-d2b5e';
export const ADMIN_EMAILS = (process.env.ADMIN_EMAILS || 'sreesathyasaisilks2@gmail.com')
  .split(',')
  .map((e) => e.trim().toLowerCase())
  .filter(Boolean);

const CERTS_URL =
  'https://www.googleapis.com/robot/v1/metadata/x509/securetoken@system.gserviceaccount.com';
let certCache: { certs: Record<string, string>; expiresAt: number } | null = null;

async function getCerts(): Promise<Record<string, string>> {
  if (certCache && Date.now() < certCache.expiresAt) return certCache.certs;
  const res = await fetch(CERTS_URL);
  if (!res.ok) throw new Error(`Cannot fetch Firebase certs (${res.status})`);
  const certs = (await res.json()) as Record<string, string>;
  const maxAge = Number(/max-age=(\d+)/.exec(res.headers.get('cache-control') || '')?.[1] || 3600);
  certCache = { certs, expiresAt: Date.now() + maxAge * 1000 };
  return certs;
}

function b64urlJson(part: string) {
  return JSON.parse(Buffer.from(part, 'base64url').toString('utf8'));
}

/** Verify a Firebase Auth ID token (RS256) without the Admin SDK. Returns its claims. */
export async function verifyFirebaseIdToken(token: string): Promise<any> {
  const parts = token.split('.');
  if (parts.length !== 3) throw new Error('Malformed token');
  const header = b64urlJson(parts[0]);
  const payload = b64urlJson(parts[1]);
  if (header.alg !== 'RS256') throw new Error('Bad algorithm');
  const certs = await getCerts();
  const cert = certs[header.kid];
  if (!cert) throw new Error('Unknown key id');
  const ok = crypto
    .createVerify('RSA-SHA256')
    .update(`${parts[0]}.${parts[1]}`)
    .verify(cert, Buffer.from(parts[2], 'base64url'));
  if (!ok) throw new Error('Invalid signature');
  const now = Math.floor(Date.now() / 1000);
  if (payload.aud !== PROJECT_ID) throw new Error('Wrong audience');
  if (payload.iss !== `https://securetoken.google.com/${PROJECT_ID}`) throw new Error('Wrong issuer');
  if (!payload.exp || payload.exp < now - 30) throw new Error('Token expired');
  if (!payload.sub) throw new Error('No subject');
  return payload;
}

export async function getAdminFromRequest(req: Request): Promise<string | null> {
  const header = String(req.headers.authorization || '');
  if (!header.startsWith('Bearer ')) return null;
  try {
    const claims = await verifyFirebaseIdToken(header.slice(7));
    const email = String(claims.email || '').toLowerCase();
    return ADMIN_EMAILS.includes(email) ? email : null;
  } catch (err: any) {
    console.warn('[Auth] Token rejected:', err.message);
    return null;
  }
}

export async function requireAdmin(req: Request, res: Response, next: NextFunction) {
  const email = await getAdminFromRequest(req);
  if (!email) {
    return res.status(401).json({ success: false, error: 'Admin login required' });
  }
  (req as any).adminEmail = email;
  next();
}
