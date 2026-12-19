import { auth, AUTHORIZED_ADMIN_EMAIL } from './firebase';
import type { Product, Category } from '../types';

const API = (import.meta.env.VITE_API_URL as string) || '';

export async function adminToken(): Promise<string | null> {
  const user = auth.currentUser;
  if (!user || (user.email || '').toLowerCase() !== AUTHORIZED_ADMIN_EMAIL.toLowerCase()) return null;
  return user.getIdToken();
}

export async function fetchPublicCatalog(): Promise<{ products: Product[]; categories: Category[] } | null> {
  try {
    const res = await fetch(`${API}/api/catalog`, { cache: 'no-store' });
    if (!res.ok) return null;
    const data = await res.json();
    return data.success ? { products: data.products, categories: data.categories } : null;
  } catch {
    return null;
  }
}

export async function fetchAdminCatalog(): Promise<{ products: Product[]; categories: Category[] } | null> {
  const token = await adminToken();
  if (!token) return null;
  const res = await fetch(`${API}/api/admin/catalog`, { headers: { Authorization: `Bearer ${token}` }, cache: 'no-store' });
  if (!res.ok) return null;
  const data = await res.json();
  return data.success ? { products: data.products, categories: data.categories } : null;
}

export async function saveAdminCatalog(payload: { products?: Product[]; categories?: Category[] }): Promise<boolean> {
  const token = await adminToken();
  if (!token) return false;
  const res = await fetch(`${API}/api/admin/catalog`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
    body: JSON.stringify(payload),
  });
  return res.ok;
}

export async function adminFetch(path: string, init: RequestInit = {}): Promise<any> {
  const token = await adminToken();
  if (!token) throw new Error('Please log in as admin again.');
  const res = await fetch(`${API}${path}`, {
    ...init,
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}`, ...(init.headers || {}) },
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok || data.success === false) throw new Error(data.error || `Request failed (${res.status})`);
  return data;
}

/** Shrink a photo in the browser (max 1600px, WebP) so uploads are fast on mobile data. */
export function resizeImage(file: File, maxSide = 1600, quality = 0.82): Promise<string> {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      const scale = Math.min(1, maxSide / Math.max(img.width, img.height));
      const canvas = document.createElement('canvas');
      canvas.width = Math.round(img.width * scale);
      canvas.height = Math.round(img.height * scale);
      const ctx = canvas.getContext('2d');
      if (!ctx) return reject(new Error('Canvas not supported'));
      ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
      URL.revokeObjectURL(url);
      let data = canvas.toDataURL('image/webp', quality);
      if (!data.startsWith('data:image/webp')) data = canvas.toDataURL('image/jpeg', quality);
      resolve(data);
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error('Could not read this image'));
    };
    img.src = url;
  });
}

/** Upload an image to the store server. Pass bulk headers when uploading from a bulk link. */
export async function uploadImage(file: File, extraHeaders: Record<string, string> = {}): Promise<string> {
  const dataUrl = await resizeImage(file);
  const headers: Record<string, string> = { 'Content-Type': 'application/json', ...extraHeaders };
  if (!extraHeaders['x-bulk-token']) {
    const token = await adminToken();
    if (token) headers.Authorization = `Bearer ${token}`;
  }
  const res = await fetch(`${API}/api/uploads`, { method: 'POST', headers, body: JSON.stringify({ dataUrl }) });
  const data = await res.json().catch(() => ({}));
  if (!res.ok || !data.url) throw new Error(data.error || 'Upload failed');
  return data.url as string;
}
