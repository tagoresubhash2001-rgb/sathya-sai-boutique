import express, { Request, Response, Router } from 'express';
import crypto from 'crypto';
import fs from 'fs';
import path from 'path';
import { readJson, writeJson, UPLOAD_DIR, DATA_DIR, isWritable } from './store';
import { requireAdmin, getAdminFromRequest } from './auth';
import seedCatalog from '../src/data/seedCatalog.json';
import { generateProductDescription } from '../src/utils/describe';

type Catalog = { products: any[]; categories: any[]; updatedAt: string };
export const SIZE_OPTIONS = ['XS', 'S', 'M', 'L', 'XL', 'XXL', 'XXXL'];

// ---------------------------------------------------------------- Catalog
function loadCatalog(): Catalog {
  const existing = readJson<Catalog | null>('catalog.json', null);
  if (existing && Array.isArray(existing.products)) return existing;
  const seeded: Catalog = {
    products: (seedCatalog as any).products,
    categories: (seedCatalog as any).categories,
    updatedAt: new Date().toISOString(),
  };
  try {
    writeJson('catalog.json', seeded);
  } catch (err: any) {
    console.warn('[Catalog] Could not persist seed:', err.message);
  }
  return seeded;
}
let catalog = loadCatalog();
export const getCatalogProducts = () => catalog.products;
function saveCatalog() {
  catalog.updatedAt = new Date().toISOString();
  writeJson('catalog.json', catalog);
}

// ---------------------------------------------------------------- Bulk upload data
type BulkLink = {
  token: string;
  label: string;
  maxUsers: number;
  active: boolean;
  createdAt: string;
  users: { sessionId: string; name: string; phone: string; joinedAt: string }[];
};
type BulkItem = {
  id: string;
  title: string;
  category: string;
  colour: string;
  mrp: number;
  price: number;
  sizes: string[];
  image: string;
  description?: string;
  status: 'pending' | 'approved' | 'rejected' | 'published';
  productId?: string;
};
type Submission = {
  id: string;
  linkToken: string;
  linkLabel: string;
  sessionId: string;
  submitter: { name: string; phone: string };
  items: BulkItem[];
  status: 'pending' | 'reviewed';
  createdAt: string;
  updatedAt: string;
};
const getLinks = () => readJson<BulkLink[]>('bulk-links.json', []);
const getSubs = () => readJson<Submission[]>('bulk-submissions.json', []);

const rid = (n = 9) => crypto.randomBytes(n).toString('base64url');
const str = (v: any, max = 300) => String(v ?? '').trim().slice(0, max);

function cleanItem(raw: any): BulkItem | null {
  const title = str(raw?.title, 160);
  const image = str(raw?.image, 500);
  const price = Math.round(Number(raw?.price) || 0);
  const mrp = Math.round(Number(raw?.mrp) || 0) || price;
  if (!title || !image || price <= 0) return null;
  if (!image.startsWith('/uploads/') && !image.startsWith('/wp-content/uploads/')) return null;
  const sizes = Array.isArray(raw?.sizes)
    ? raw.sizes.map((s: any) => str(s, 10)).filter((s: string) => SIZE_OPTIONS.includes(s))
    : [];
  return {
    id: rid(6),
    title,
    category: str(raw?.category, 60) || 'fancy-sarees',
    colour: str(raw?.colour, 60),
    mrp: Math.max(mrp, price),
    price,
    sizes,
    image,
    description: str(raw?.description, 2000),
    status: 'pending',
  };
}

const COLOUR_HEX: Record<string, string> = {
  black: '#111111', blue: '#1F4E9C', green: '#2E7D32', red: '#C62828', white: '#F5F5F5',
  maroon: '#7B1E2B', yellow: '#F9D71C', orange: '#EF6C00', pink: '#E91E63', purple: '#6A1B9A',
  violet: '#6A1B9A', grey: '#8E8E8E', gray: '#8E8E8E', gold: '#C9A227', cream: '#F3E5C8',
  brown: '#6D4C41', peach: '#F4B183', navy: '#1A2A5A', 'navy blue': '#1A2A5A', wine: '#6D1A36',
};
const hexFor = (c: string) => COLOUR_HEX[c.trim().toLowerCase()] || '#B08D57';

/** Group approved items with the same title + category into one product with colour/size variants. */
function itemsToProducts(items: BulkItem[], publish: boolean, submitter: string) {
  const groups = new Map<string, BulkItem[]>();
  for (const it of items) {
    const key = `${it.title.toLowerCase()}|${it.category}`;
    groups.set(key, [...(groups.get(key) || []), it]);
  }
  const catLabel = (id: string) => catalog.categories.find((c: any) => c.id === id)?.name || id;
  const products: any[] = [];
  for (const group of groups.values()) {
    const first = group[0];
    const pid = `sss-${Date.now().toString(36)}-${rid(4)}`;
    group.forEach((it) => (it.productId = pid));
    const variants: any[] = [];
    const sizes: string[] = [];
    const colors: { name: string; hex: string }[] = [];
    const images: string[] = [];
    for (const it of group) {
      const itemSizes = it.sizes.length ? it.sizes : ['Free Size'];
      if (!images.includes(it.image)) images.push(it.image);
      if (it.colour && !colors.find((c) => c.name.toLowerCase() === it.colour.toLowerCase())) {
        colors.push({ name: it.colour, hex: hexFor(it.colour) });
      }
      for (const size of itemSizes) {
        if (!sizes.includes(size)) sizes.push(size);
        variants.push({
          id: `${pid}-${rid(4)}`,
          size,
          colorName: it.colour || undefined,
          colorHex: it.colour ? hexFor(it.colour) : undefined,
          sku: `SSS-${rid(3).toUpperCase()}`,
          price: it.price,
          originalPrice: it.mrp,
          stockCount: 10,
          inStock: true,
          image: it.image,
        });
      }
    }
    const order = [...SIZE_OPTIONS, 'Free Size'];
    sizes.sort((a, b) => order.indexOf(a) - order.indexOf(b));
    const cheapest = variants.reduce((a, b) => (b.price < a.price ? b : a), variants[0]);
    products.push({
      id: pid,
      sku: `SSS-${rid(3).toUpperCase()}`,
      title: first.title,
      slug: `${first.title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 60)}-${rid(3).toLowerCase()}`,
      category: first.category,
      categoryLabel: catLabel(first.category),
      subCategory: '',
      collection: 'new-arrival',
      price: cheapest.price,
      originalPrice: cheapest.originalPrice,
      discountPercent:
        cheapest.originalPrice > cheapest.price
          ? Math.round(((cheapest.originalPrice - cheapest.price) / cheapest.originalPrice) * 100)
          : 0,
      fabric: 'Assorted',
      workType: '',
      occasion: '',
      washCare: '',
      inStock: true,
      stockCount: 10 * variants.length,
      sizes,
      colors,
      variants: variants.length > 1 || colors.length ? variants : undefined,
      rating: 0,
      reviewCount: 0,
      image: images[0],
      additionalImages: images.slice(1),
      ...(() => {
        const auto = generateProductDescription({
          title: first.title,
          colours: colors.map((c) => c.name),
          categoryName: catLabel(first.category),
          sizes,
        });
        return {
          description: group.find((g) => g.description)?.description || auto.description,
          highlights: auto.highlights,
        };
      })(),
      isDraft: !publish,
      uploadedBy: submitter,
    });
  }
  return products;
}

// ---------------------------------------------------------------- Image upload
const MIME_EXT: Record<string, string> = {
  'image/webp': 'webp',
  'image/jpeg': 'jpg',
  'image/png': 'png',
};

async function canUpload(req: Request): Promise<boolean> {
  if (await getAdminFromRequest(req)) return true;
  const token = str(req.headers['x-bulk-token'], 40);
  const session = str(req.headers['x-bulk-session'], 40);
  if (!token || !session) return false;
  const link = getLinks().find((l) => l.token === token && l.active);
  return Boolean(link && link.users.some((u) => u.sessionId === session));
}

export function buildRouter(): Router {
  const r = express.Router();

  r.get('/api/storage/health', (_req, res) => {
    res.json({ success: true, dataDir: DATA_DIR, writable: isWritable(), products: catalog.products.length });
  });

  // Public catalog: only published products
  r.get('/api/catalog', (_req, res) => {
    res.setHeader('Cache-Control', 'no-cache');
    res.json({
      success: true,
      updatedAt: catalog.updatedAt,
      products: catalog.products.filter((p) => !p.isDraft),
      categories: catalog.categories,
    });
  });

  r.get('/api/admin/catalog', requireAdmin, (_req, res) => {
    res.json({ success: true, updatedAt: catalog.updatedAt, products: catalog.products, categories: catalog.categories });
  });

  r.put('/api/admin/catalog', express.json({ limit: '15mb' }), requireAdmin, (req, res) => {
    const { products, categories } = req.body || {};
    if (products !== undefined && !Array.isArray(products)) return res.status(400).json({ success: false, error: 'products must be an array' });
    if (categories !== undefined && !Array.isArray(categories)) return res.status(400).json({ success: false, error: 'categories must be an array' });
    if (products) catalog.products = products;
    if (categories) catalog.categories = categories;
    saveCatalog();
    res.json({ success: true, updatedAt: catalog.updatedAt, products: catalog.products.length });
  });

  // Image upload (admin, or a person registered on an active bulk link). Body: { dataUrl }
  r.post('/api/uploads', express.json({ limit: '12mb' }), async (req, res) => {
    if (!(await canUpload(req))) return res.status(401).json({ success: false, error: 'Not allowed to upload' });
    const m = /^data:(image\/(?:webp|jpeg|png));base64,(.+)$/s.exec(String(req.body?.dataUrl || ''));
    if (!m) return res.status(400).json({ success: false, error: 'Send a webp, jpeg or png image' });
    const buf = Buffer.from(m[2], 'base64');
    if (buf.length > 8 * 1024 * 1024) return res.status(413).json({ success: false, error: 'Image too large (max 8 MB)' });
    const d = new Date();
    const sub = `${d.getFullYear()}/${String(d.getMonth() + 1).padStart(2, '0')}`;
    const dir = path.join(UPLOAD_DIR, sub);
    fs.mkdirSync(dir, { recursive: true });
    const name = `${Date.now().toString(36)}-${rid(6)}.${MIME_EXT[m[1]]}`;
    fs.writeFileSync(path.join(dir, name), buf);
    res.json({ success: true, url: `/uploads/${sub}/${name}` });
  });

  // Admin "Add products" (same form as bulk upload): items -> products, draft or live
  r.post('/api/admin/products/from-items', express.json({ limit: '2mb' }), requireAdmin, (req, res) => {
    const raw = Array.isArray(req.body?.items) ? req.body.items.slice(0, 300) : [];
    const items = raw.map(cleanItem).filter(Boolean) as BulkItem[];
    if (!items.length) return res.status(400).json({ success: false, error: 'Add at least one product with photo, title and price.' });
    const created = itemsToProducts(items, Boolean(req.body?.publish), `Admin (${(req as any).adminEmail})`);
    catalog.products = [...created, ...catalog.products];
    saveCatalog();
    res.json({ success: true, productsCreated: created.length, products: created.map((p) => ({ id: p.id, title: p.title })) });
  });

  // ---------------- Bulk links (admin)
  r.get('/api/admin/bulk-links', requireAdmin, (_req, res) => {
    res.json({ success: true, links: getLinks() });
  });
  r.post('/api/admin/bulk-links', requireAdmin, (req, res) => {
    const links = getLinks();
    const link: BulkLink = {
      token: rid(12),
      label: str(req.body?.label, 80) || `Upload link ${links.length + 1}`,
      maxUsers: Math.min(50, Math.max(1, Number(req.body?.maxUsers) || 10)),
      active: true,
      createdAt: new Date().toISOString(),
      users: [],
    };
    links.unshift(link);
    writeJson('bulk-links.json', links);
    res.json({ success: true, link });
  });
  r.patch('/api/admin/bulk-links/:token', requireAdmin, (req, res) => {
    const links = getLinks();
    const link = links.find((l) => l.token === req.params.token);
    if (!link) return res.status(404).json({ success: false, error: 'Link not found' });
    if (typeof req.body?.active === 'boolean') link.active = req.body.active;
    if (req.body?.maxUsers) link.maxUsers = Math.min(50, Math.max(link.users.length, Number(req.body.maxUsers) || link.maxUsers));
    writeJson('bulk-links.json', links);
    res.json({ success: true, link });
  });

  // ---------------- Bulk upload (public, via link token)
  r.get('/api/bulk/:token', (req, res) => {
    const link = getLinks().find((l) => l.token === req.params.token);
    if (!link || !link.active) return res.status(404).json({ success: false, error: 'This upload link is not active.' });
    res.json({
      success: true,
      label: link.label,
      slotsLeft: Math.max(0, link.maxUsers - link.users.length),
      maxUsers: link.maxUsers,
      sizes: SIZE_OPTIONS,
      categories: catalog.categories.filter((c: any) => c.isActive !== false).map((c: any) => ({ id: c.id, name: c.name })),
    });
  });
  r.post('/api/bulk/:token/join', (req, res) => {
    const links = getLinks();
    const link = links.find((l) => l.token === req.params.token && l.active);
    if (!link) return res.status(404).json({ success: false, error: 'This upload link is not active.' });
    const name = str(req.body?.name, 80);
    const phone = str(req.body?.phone, 20).replace(/\D/g, '').slice(-10);
    if (!name || phone.length !== 10) return res.status(400).json({ success: false, error: 'Enter your name and 10-digit mobile number.' });
    let user = link.users.find((u) => u.phone === phone);
    if (!user) {
      if (link.users.length >= link.maxUsers) {
        return res.status(403).json({ success: false, error: `This link is already used by ${link.maxUsers} people. Ask the store for a new link.` });
      }
      user = { sessionId: rid(12), name, phone, joinedAt: new Date().toISOString() };
      link.users.push(user);
      writeJson('bulk-links.json', links);
    }
    res.json({ success: true, sessionId: user.sessionId, name: user.name });
  });
  r.post('/api/bulk/:token/submit', express.json({ limit: '2mb' }), (req, res) => {
    const link = getLinks().find((l) => l.token === req.params.token && l.active);
    if (!link) return res.status(404).json({ success: false, error: 'This upload link is not active.' });
    const user = link.users.find((u) => u.sessionId === str(req.body?.sessionId, 40));
    if (!user) return res.status(401).json({ success: false, error: 'Please enter your name and mobile again.' });
    const raw = Array.isArray(req.body?.items) ? req.body.items.slice(0, 300) : [];
    const items = raw.map(cleanItem).filter(Boolean) as BulkItem[];
    if (!items.length) return res.status(400).json({ success: false, error: 'Add at least one product with image, title and price.' });
    const subs = getSubs();
    const sub: Submission = {
      id: `BU-${Date.now().toString(36).toUpperCase()}`,
      linkToken: link.token,
      linkLabel: link.label,
      sessionId: user.sessionId,
      submitter: { name: user.name, phone: user.phone },
      items,
      status: 'pending',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    subs.unshift(sub);
    writeJson('bulk-submissions.json', subs);
    res.json({ success: true, submissionId: sub.id, count: items.length });
  });

  // ---------------- Submissions review (admin)
  r.get('/api/admin/bulk-submissions', requireAdmin, (_req, res) => {
    res.json({ success: true, submissions: getSubs() });
  });
  r.post('/api/admin/bulk-submissions/:id/decision', requireAdmin, (req, res) => {
    const subs = getSubs();
    const sub = subs.find((s) => s.id === req.params.id);
    if (!sub) return res.status(404).json({ success: false, error: 'Submission not found' });
    const action = str(req.body?.action, 20); // approve | publish | reject
    const ids: string[] = Array.isArray(req.body?.itemIds) && req.body.itemIds.length ? req.body.itemIds : sub.items.map((i) => i.id);
    const targets = sub.items.filter((i) => ids.includes(i.id) && i.status !== 'published');
    if (!['approve', 'publish', 'reject'].includes(action)) return res.status(400).json({ success: false, error: 'Unknown action' });
    let created: any[] = [];
    if (action === 'reject') {
      const dropIds = targets.map((i) => i.productId).filter(Boolean);
      if (dropIds.length) {
        catalog.products = catalog.products.filter((p) => !(dropIds.includes(p.id) && p.isDraft));
        saveCatalog();
      }
      targets.forEach((i) => {
        i.status = 'rejected';
        i.productId = undefined;
      });
    } else {
      const publish = action === 'publish';
      const fresh = targets.filter((i) => i.status === 'pending' || i.status === 'rejected');
      created = itemsToProducts(fresh, publish, `${sub.submitter.name} (${sub.submitter.phone})`);
      catalog.products = [...created, ...catalog.products];
      if (publish) {
        const approvedIds = targets.filter((i) => i.status === 'approved' && i.productId).map((i) => i.productId);
        catalog.products = catalog.products.map((p) => (approvedIds.includes(p.id) ? { ...p, isDraft: false } : p));
      }
      saveCatalog();
      targets.forEach((i) => (i.status = publish ? 'published' : 'approved'));
    }
    sub.status = sub.items.every((i) => i.status !== 'pending') ? 'reviewed' : 'pending';
    sub.updatedAt = new Date().toISOString();
    writeJson('bulk-submissions.json', subs);
    res.json({ success: true, submission: sub, productsCreated: created.length });
  });

  return r;
}
