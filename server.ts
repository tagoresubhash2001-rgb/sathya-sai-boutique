import express, { Request, Response } from 'express';
import cors from 'cors';
import compression from 'compression';
import dotenv from 'dotenv';
import fs from 'fs';
import path from 'path';
import os from 'os';
import crypto from 'crypto';
import { buildRouter, getCatalogProducts } from './server/routes';
import { buildImageRouter } from './server/images';
import { RAZORPAY_KEY_ID, GATEWAY_MODE, razorpayConfigured, razorpayRequest } from './server/razorpay';
import { buildOrdersRouter, getStoredOrder, markOrderPaid, setOrderPaymentRef, setCatalogLookup } from './server/orders';
import { DATA_DIR as STORE_DATA_DIR, UPLOAD_DIR } from './server/store';

dotenv.config();

const app = express();
app.use(compression());
app.use(cors({ origin: true, credentials: true }));
// Keep the raw body so Razorpay webhook signatures can be verified
const jsonParser = express.json({
  limit: '1mb',
  verify: (req: any, _res, buf) => {
    req.rawBody = buf;
  },
});
// Large-body routes (image uploads, catalog saves) use their own parsers
app.use((req, res, next) => {
  if (req.path === '/api/uploads' || req.path === '/api/admin/catalog') return next();
  return jsonParser(req, res, next);
});
app.use(express.urlencoded({ extended: true }));

// Prevent browser/CDN caching on payment API responses
app.use('/api', (req, res, next) => {
  res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate, proxy-revalidate');
  res.setHeader('Pragma', 'no-cache');
  res.setHeader('Expires', '0');
  next();
});

const PORT = Number(process.env.PORT) || 3001;
const RAZORPAY_WEBHOOK_SECRET = (process.env.RAZORPAY_WEBHOOK_SECRET || '').trim();
const APP_URL = (process.env.APP_URL || 'https://sreesathyasaisilks.com').replace(/\/$/, '');

export interface StoredPayment {
  merchantOrderId: string; // our reference_id sent to Razorpay
  orderId: string; // store order id
  amount: number; // in rupees
  amountInPaise: number;
  state: 'CREATED' | 'PENDING' | 'SUCCESS' | 'FAILED' | 'CANCELLED' | 'EXPIRED';
  paymentLinkId: string; // plink_...
  razorpayPaymentId?: string; // pay_...
  redirectUrl?: string;
  utr?: string;
  paymentMode?: string;
  createdAt: string;
  updatedAt: string;
  customerName?: string;
  customerPhone?: string;
  error?: string;
}

// -------------------------------------------------------------
// Durable File + Memory Storage (Persistent across server restarts)
// -------------------------------------------------------------
const DATA_DIR = STORE_DATA_DIR;
const PAYMENTS_FILE = path.join(DATA_DIR, 'payments.json');

const memoryDatabase = new Map<string, StoredPayment>();

function initDurableStorage() {
  try {
    if (!fs.existsSync(DATA_DIR)) {
      fs.mkdirSync(DATA_DIR, { recursive: true });
    }
    if (fs.existsSync(PAYMENTS_FILE)) {
      const raw = fs.readFileSync(PAYMENTS_FILE, 'utf8');
      const data = JSON.parse(raw);
      if (Array.isArray(data)) {
        for (const item of data) {
          if (item && item.merchantOrderId) {
            memoryDatabase.set(item.merchantOrderId, item);
          }
        }
      }
      console.log(`[Storage] Loaded ${memoryDatabase.size} payments from durable storage`);
    } else {
      fs.writeFileSync(PAYMENTS_FILE, JSON.stringify([]), 'utf8');
    }
  } catch (err: any) {
    console.warn('[Storage] Error initializing durable storage:', err.message);
  }
}

function persistToStorage(payment: StoredPayment) {
  memoryDatabase.set(payment.merchantOrderId, payment);
  try {
    const list = Array.from(memoryDatabase.values());
    fs.writeFileSync(PAYMENTS_FILE, JSON.stringify(list, null, 2), 'utf8');
  } catch (err: any) {
    console.warn('[Storage] Failed to flush payment to disk:', err.message);
  }
}

initDurableStorage();

// -------------------------------------------------------------
// Razorpay helpers
// -------------------------------------------------------------
function publicPaymentView(payment: StoredPayment) {
  return {
    success: true,
    merchantOrderId: payment.merchantOrderId,
    orderId: payment.orderId,
    amount: payment.amount,
    state: payment.state,
    // field name kept for frontend compatibility: holds the Razorpay payment id (or link id until paid)
    phonePeTransactionId: payment.razorpayPaymentId || payment.paymentLinkId,
    razorpayPaymentId: payment.razorpayPaymentId,
    paymentLinkId: payment.paymentLinkId,
    utr: payment.utr,
    paymentMode: payment.paymentMode,
    verifiedAt: payment.updatedAt,
  };
}

async function enrichWithPaymentDetails(payment: StoredPayment, paymentId: string) {
  payment.razorpayPaymentId = paymentId;
  try {
    const { ok, data } = await razorpayRequest('GET', `/payments/${encodeURIComponent(paymentId)}`);
    if (ok) {
      payment.paymentMode = data.method ? String(data.method).toUpperCase() : payment.paymentMode;
      payment.utr =
        data.acquirer_data?.rrn ||
        data.acquirer_data?.upi_transaction_id ||
        data.acquirer_data?.bank_transaction_id ||
        payment.utr;
    }
  } catch (err: any) {
    console.warn('[Razorpay] Could not fetch payment details:', err.message);
  }
}

// -------------------------------------------------------------
// 0. API Health Endpoint
// -------------------------------------------------------------
app.get('/api/health', (req: Request, res: Response) => {
  res.status(200).json({
    service: 'sree-sathya-sai-silks-payment-gateway',
    gateway: 'razorpay',
    status: 'HEALTHY',
    environment: GATEWAY_MODE,
    timestamp: new Date().toISOString(),
  });
});

// -------------------------------------------------------------
// 1. Config endpoint (sanitized - no secrets exposed)
// -------------------------------------------------------------
app.get('/api/payment/config', (req: Request, res: Response) => {
  res.json({
    success: true,
    gateway: 'razorpay',
    env: GATEWAY_MODE,
    keyId: RAZORPAY_KEY_ID ? `${RAZORPAY_KEY_ID.substring(0, 12)}...` : '',
    currency: 'INR',
    isSandbox: GATEWAY_MODE !== 'LIVE',
    status: razorpayConfigured() ? 'READY' : 'UNCONFIGURED',
  });
});

// -------------------------------------------------------------
// 2. Create Payment (Razorpay hosted Payment Link)
// -------------------------------------------------------------
app.post('/api/payment/create', async (req: Request, res: Response) => {
  try {
    const { orderId, amount, customerPhone, customerName, customerEmail } = req.body;

    if (!orderId || typeof orderId !== 'string') {
      return res.status(400).json({ success: false, error: 'Valid orderId is required' });
    }

    const storedOrder = getStoredOrder(orderId);
    if (storedOrder && storedOrder.paymentStatus === 'paid') {
      return res.status(409).json({ success: false, error: 'This order is already paid.' });
    }
    // Charge the total the server calculated for this order, not a number sent by the browser
    const numAmount = storedOrder ? Number(storedOrder.total) : Number(amount);
    if (isNaN(numAmount) || numAmount < 1) {
      return res.status(400).json({ success: false, error: 'Valid payment amount (minimum ₹1) is required' });
    }

    if (!razorpayConfigured()) {
      return res.status(503).json({ success: false, error: 'Online payments are not configured yet. Please choose Cash on Delivery or contact the store.' });
    }

    const cleanOrderId = orderId.replace(/[^a-zA-Z0-9]/g, '').slice(0, 20);
    const merchantOrderId = `SSS_${cleanOrderId}_${Date.now()}`.slice(0, 40);
    const amountInPaise = Math.round(numAmount * 100);

    const callbackUrl = `${APP_URL}/payment-callback?orderId=${encodeURIComponent(
      orderId
    )}&merchantOrderId=${encodeURIComponent(merchantOrderId)}`;

    const phoneDigits = String(customerPhone || '').replace(/\D/g, '').slice(-10);
    const customer: Record<string, string> = {};
    if (customerName) customer.name = String(customerName).slice(0, 100);
    if (/^[6-9]\d{9}$/.test(phoneDigits)) customer.contact = `+91${phoneDigits}`;
    if (customerEmail && /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(String(customerEmail))) customer.email = String(customerEmail);

    const payload = {
      amount: amountInPaise,
      currency: 'INR',
      accept_partial: false,
      reference_id: merchantOrderId,
      description: `Sree Sathya Sai Silks - Order #${orderId}`.slice(0, 2048),
      customer,
      notify: { sms: false, email: false },
      reminder_enable: false,
      notes: { store_order_id: orderId },
      callback_url: callbackUrl,
      callback_method: 'get',
      expire_by: Math.floor(Date.now() / 1000) + 30 * 60, // 30 minutes
    };

    const { ok, status, data } = await razorpayRequest('POST', '/payment_links', payload);

    if (!ok || !data.short_url) {
      console.error('[Razorpay Create Link Error]', status, JSON.stringify(data));
      return res.status(502).json({
        success: false,
        error: `Razorpay declined payment creation (HTTP ${status})`,
        details: data?.error?.description || data?.raw || 'Unknown error',
      });
    }

    const paymentRecord: StoredPayment = {
      merchantOrderId,
      orderId,
      amount: numAmount,
      amountInPaise,
      state: 'PENDING',
      paymentLinkId: data.id,
      redirectUrl: data.short_url,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      customerName,
      customerPhone,
    };
    persistToStorage(paymentRecord);
    setOrderPaymentRef(orderId, merchantOrderId);

    return res.status(200).json({
      success: true,
      merchantOrderId,
      orderId,
      amount: numAmount,
      phonePeTransactionId: data.id,
      paymentLinkId: data.id,
      redirectUrl: data.short_url,
      paymentState: 'PENDING',
      expiresInSeconds: 1800,
    });
  } catch (error: any) {
    console.error('[Create Payment Exception]:', error);
    return res.status(500).json({
      success: false,
      error: error.message || 'Internal payment processing error',
    });
  }
});

// -------------------------------------------------------------
// 3. Verify Payment Status (server-to-server check with Razorpay)
// -------------------------------------------------------------
app.get('/api/payment/verify/:merchantOrderId', async (req: Request, res: Response) => {
  try {
    const { merchantOrderId } = req.params;
    const payment = memoryDatabase.get(merchantOrderId);
    if (!payment) {
      return res.status(404).json({ success: false, error: 'Transaction record not found' });
    }

    if (payment.state === 'SUCCESS' || !razorpayConfigured()) {
      return res.json(publicPaymentView(payment));
    }

    const { ok, status, data } = await razorpayRequest(
      'GET',
      `/payment_links/${encodeURIComponent(payment.paymentLinkId)}`
    );

    if (ok) {
      const linkStatus = String(data.status || '').toLowerCase();
      if (linkStatus === 'paid') {
        payment.state = 'SUCCESS';
        const captured =
          (data.payments || []).find((p: any) => p.status === 'captured') || (data.payments || [])[0];
        if (captured?.payment_id) {
          await enrichWithPaymentDetails(payment, captured.payment_id);
        }
        markOrderPaid(payment.orderId, {
          merchantOrderId: payment.merchantOrderId,
          paymentId: payment.razorpayPaymentId,
          method: payment.paymentMode,
          utr: payment.utr,
          amount: payment.amount,
        });
      } else if (linkStatus === 'expired') {
        payment.state = 'EXPIRED';
      } else if (linkStatus === 'cancelled') {
        payment.state = 'CANCELLED';
      } else {
        payment.state = 'PENDING';
      }
      payment.updatedAt = new Date().toISOString();
      persistToStorage(payment);
    } else {
      console.warn('[Razorpay Status Check] Non-200 response:', status, JSON.stringify(data));
    }

    return res.json(publicPaymentView(payment));
  } catch (error: any) {
    console.error('[Verify Payment Exception]:', error);
    return res.status(500).json({ success: false, error: error.message || 'Status verification error' });
  }
});

// -------------------------------------------------------------
// 4. Razorpay Webhook (optional, signature verified)
//    Dashboard → Webhooks → URL: {APP_URL}/api/payment/webhook, event: payment_link.paid
// -------------------------------------------------------------
app.post('/api/payment/webhook', async (req: any, res: Response) => {
  try {
    if (!RAZORPAY_WEBHOOK_SECRET) {
      return res.status(200).json({ success: true, message: 'Webhook secret not configured; ignored' });
    }
    const signature = String(req.headers['x-razorpay-signature'] || '');
    const expected = crypto
      .createHmac('sha256', RAZORPAY_WEBHOOK_SECRET)
      .update(req.rawBody || Buffer.from(''))
      .digest('hex');
    const valid =
      signature.length === expected.length &&
      crypto.timingSafeEqual(Buffer.from(signature), Buffer.from(expected));
    if (!valid) {
      return res.status(400).json({ success: false, error: 'Invalid signature' });
    }

    const event = req.body?.event;
    const link = req.body?.payload?.payment_link?.entity;
    const pay = req.body?.payload?.payment?.entity;
    const merchantOrderId = link?.reference_id;

    if (event === 'payment_link.paid' && merchantOrderId && memoryDatabase.has(merchantOrderId)) {
      const payment = memoryDatabase.get(merchantOrderId)!;
      if (payment.state !== 'SUCCESS') {
        payment.state = 'SUCCESS';
        if (pay?.id) payment.razorpayPaymentId = pay.id;
        if (pay?.method) payment.paymentMode = String(pay.method).toUpperCase();
        payment.utr = pay?.acquirer_data?.rrn || pay?.acquirer_data?.upi_transaction_id || payment.utr;
        payment.updatedAt = new Date().toISOString();
        persistToStorage(payment);
        markOrderPaid(payment.orderId, {
          merchantOrderId: payment.merchantOrderId,
          paymentId: payment.razorpayPaymentId,
          method: payment.paymentMode,
          utr: payment.utr,
          amount: payment.amount,
        });
      }
    }
    return res.status(200).json({ success: true });
  } catch (error: any) {
    console.error('[Webhook Processing Error]:', error);
    return res.status(200).json({ success: true });
  }
});

// Orders, Shiprocket shipping and Razorpay refunds
setCatalogLookup(getCatalogProducts);
app.use(buildOrdersRouter());

// Catalog, image uploads and bulk-upload links
app.use(buildRouter());

// Uploaded images (persistent folder outside the app)
app.use('/uploads', express.static(UPLOAD_DIR, { maxAge: '30d', fallthrough: false }));

// Images from the previous WordPress store, kept at their old URLs.
// Hostinger re-syncs public_html on every deploy, so they are copied once into the
// persistent data folder (DATA_DIR/uploads/legacy-wp) and served from there.
const homeCandidates = Array.from(
  new Set([process.env.HOME, os.homedir(), path.dirname(STORE_DATA_DIR)].filter(Boolean) as string[])
);
const legacySourceCandidates = [
  process.env.LEGACY_UPLOADS_DIR,
  ...homeCandidates.map((h) => path.join(h, 'domains/sreesathyasaisilks.com/public_html/wp-content/uploads')),
  path.resolve(process.cwd(), 'public_html/wp-content/uploads'),
  path.resolve(process.cwd(), '../public_html/wp-content/uploads'),
].filter(Boolean) as string[];
const LEGACY_UPLOADS_DIR = legacySourceCandidates.find((d) => fs.existsSync(d)) || legacySourceCandidates[0];
const legacyCopy = path.join(UPLOAD_DIR, 'legacy-wp');
let legacyCopyStatus = 'not-started';
function copyLegacyUploads() {
  try {
    if (LEGACY_UPLOADS_DIR && fs.existsSync(LEGACY_UPLOADS_DIR)) {
      fs.cpSync(LEGACY_UPLOADS_DIR, legacyCopy, { recursive: true, force: false, errorOnExist: false });
      legacyCopyStatus = `copied from ${LEGACY_UPLOADS_DIR}`;
    } else {
      legacyCopyStatus = 'source not found';
    }
  } catch (err: any) {
    legacyCopyStatus = `copy failed: ${err.message}`;
    console.warn('[Legacy uploads] copy failed:', err.message);
  }
}
copyLegacyUploads();
app.get('/api/storage/legacy', (_req, res) => {
  let copied = 0;
  try {
    const walk = (d: string) => fs.readdirSync(d, { withFileTypes: true }).forEach((e) => (e.isDirectory() ? walk(path.join(d, e.name)) : copied++));
    if (fs.existsSync(legacyCopy)) walk(legacyCopy);
  } catch {}
  res.json({ success: true, status: legacyCopyStatus, source: LEGACY_UPLOADS_DIR, sourceExists: fs.existsSync(LEGACY_UPLOADS_DIR), copiedFiles: copied, candidates: legacySourceCandidates });
});
for (const dir of [legacyCopy, LEGACY_UPLOADS_DIR]) {
  app.use('/wp-content/uploads', express.static(dir, { maxAge: '30d', fallthrough: true }));
}
// A missing image must not fall through to the website HTML
app.use('/wp-content', (_req, res) => res.status(404).end());

// Resized WebP versions of product images (fast pages on mobile)
app.use(buildImageRouter([legacyCopy, LEGACY_UPLOADS_DIR]));

// Catch-all for undefined /api routes to guarantee JSON 404 response
app.all('/api/*', (req: Request, res: Response) => {
  res.status(404).json({
    success: false,
    error: `Endpoint not found: ${req.method} ${req.path}`,
  });
});

// JSON Error-handling middleware for /api routes
app.use('/api', (err: any, req: Request, res: Response, next: any) => {
  console.error('[API Error Middleware]:', err);
  res.status(500).json({
    success: false,
    error: err.message || 'Internal payment server error',
  });
});

// Static frontend serving & SPA fallback (for App Hosting / Node.js production deployment)
const DIST_DIR = path.resolve(process.cwd(), 'dist');
if (fs.existsSync(DIST_DIR)) {
  // Hashed build files never change: cache them for a year; index.html always fresh
  app.use(
    express.static(DIST_DIR, {
      setHeaders: (res, filePath) => {
        if (filePath.includes(`${path.sep}assets${path.sep}`) && /-[A-Za-z0-9_-]{8,}\.(js|css)$/.test(filePath)) {
          res.setHeader('Cache-Control', 'public, max-age=31536000, immutable');
        } else if (filePath.endsWith('.html')) {
          res.setHeader('Cache-Control', 'no-cache');
        } else {
          res.setHeader('Cache-Control', 'public, max-age=604800');
        }
      },
    })
  );
  app.get('*', (req: Request, res: Response) => {
    res.sendFile(path.join(DIST_DIR, 'index.html'));
  });
}

export default app;

// Always start listening (Hostinger starts the app through its own loader)
if (process.env.NODE_ENV !== 'test') {
  app.listen(PORT, () => {
    console.log(`[Sree Sathya Sai Silks] Server listening on port ${PORT} (Razorpay ${GATEWAY_MODE} mode)`);
  });
}
