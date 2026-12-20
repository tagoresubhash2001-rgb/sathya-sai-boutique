import express, { Router, Request, Response } from 'express';
import { readJson, writeJson } from './store';
import { requireAdmin } from './auth';
import { razorpayConfigured, razorpayRequest } from './razorpay';
import * as shiprocket from './shiprocket';

/* ------------------------------------------------------------------
   Orders are stored on the server so the admin sees every customer
   order, payments are confirmed by Razorpay, and shipments are booked
   with Shiprocket — all from the admin dashboard.
   ------------------------------------------------------------------ */

export type StoredOrder = any;

const FILE = 'orders.json';
let orders: StoredOrder[] = readJson<StoredOrder[]>(FILE, []);
const save = () => writeJson(FILE, orders);

export const getStoredOrder = (id: string) => orders.find((o) => o.id === id);

const str = (v: any, max = 300) => String(v ?? '').trim().slice(0, max);
const num = (v: any) => (Number.isFinite(Number(v)) ? Number(v) : 0);

let catalogLookup: () => any[] = () => [];
export function setCatalogLookup(fn: () => any[]) {
  catalogLookup = fn;
}

function priceFor(productId: string, size: string, colour: string, variantId?: string) {
  const product = catalogLookup().find((p) => p.id === productId);
  if (!product) return null;
  const v =
    (product.variants || []).find((x: any) => variantId && x.id === variantId) ||
    (product.variants || []).find(
      (x: any) =>
        String(x.size).toLowerCase() === size.toLowerCase() &&
        (!x.colorName || !colour || String(x.colorName).toLowerCase() === colour.toLowerCase())
    );
  return {
    product,
    price: Number(v?.price ?? product.price),
    originalPrice: Number(v?.originalPrice ?? product.originalPrice ?? product.price),
    sku: v?.sku || product.sku,
    image: v?.image || product.image,
  };
}

/** Mark an order paid after Razorpay confirms the payment (called from the payment routes). */
export function markOrderPaid(
  orderId: string,
  info: { merchantOrderId: string; paymentId?: string; method?: string; utr?: string; amount: number }
) {
  const order = getStoredOrder(orderId);
  if (!order) return;
  if (order.paymentStatus === 'paid') return;
  order.paymentStatus = 'paid';
  if (order.orderStatus === 'processing') order.orderStatus = 'confirmed';
  order.phonePe = {
    merchantTransactionId: info.merchantOrderId,
    phonePeTransactionId: info.paymentId || info.merchantOrderId,
    amount: info.amount,
    status: 'PAYMENT_SUCCESS',
    paymentState: 'SUCCESS',
    paymentInstrument: { type: (info.method || 'UPI').toUpperCase(), utr: info.utr },
    initiatedAt: order.createdAt,
    completedAt: new Date().toISOString(),
    verifiedByServer: true,
  };
  order.updatedAt = new Date().toISOString();
  save();
}

export function setOrderPaymentRef(orderId: string, merchantOrderId: string) {
  const order = getStoredOrder(orderId);
  if (!order) return;
  order.paymentRef = merchantOrderId;
  save();
}

export function buildOrdersRouter(): Router {
  const r = express.Router();

  // ---------------- Customer: place an order (prices are taken from the catalog, not the browser)
  r.post('/api/orders', (req: Request, res: Response) => {
    const b = req.body || {};
    const id = str(b.id, 40);
    if (!/^SSS-[A-Za-z0-9-]{3,36}$/.test(id)) return res.status(400).json({ success: false, error: 'Invalid order number' });
    const existing = getStoredOrder(id);
    if (existing) return res.json({ success: true, order: { id, total: existing.total } });

    const a = b.shippingAddress || {};
    const address = {
      fullName: str(a.fullName, 100),
      phone: str(a.phone, 20).replace(/[^\d+]/g, ''),
      email: str(a.email, 120),
      addressLine1: str(a.addressLine1, 300),
      landmark: str(a.landmark, 150),
      city: str(a.city, 80),
      state: str(a.state, 80),
      pincode: str(a.pincode, 10).replace(/\D/g, ''),
    };
    if (!address.fullName || address.phone.replace(/\D/g, '').length < 10 || !address.addressLine1 || !address.city || address.pincode.length !== 6) {
      return res.status(400).json({ success: false, error: 'Please fill the full delivery address with a 10-digit phone and 6-digit pincode.' });
    }
    const rawItems = Array.isArray(b.items) ? b.items.slice(0, 50) : [];
    const items: any[] = [];
    for (const it of rawItems) {
      const productId = str(it?.product?.id ?? it?.productId, 80);
      const size = str(it?.selectedSize, 20);
      const colour = str(it?.selectedColor, 40);
      const qty = Math.min(20, Math.max(1, Math.round(num(it?.quantity))));
      const found = priceFor(productId, size, colour, str(it?.variantId, 80));
      if (!found) return res.status(409).json({ success: false, error: 'A product in your bag is no longer available. Please refresh and try again.' });
      items.push({
        product: {
          id: found.product.id,
          title: found.product.title,
          image: found.image,
          sku: found.sku,
          price: found.price,
          originalPrice: found.originalPrice,
          category: found.product.category,
          categoryLabel: found.product.categoryLabel,
        },
        selectedSize: size,
        selectedColor: colour,
        quantity: qty,
        variantId: str(it?.variantId, 80) || undefined,
      });
    }
    if (!items.length) return res.status(400).json({ success: false, error: 'Your bag is empty.' });

    const subtotal = items.reduce((s, i) => s + i.product.price * i.quantity, 0);
    const discount = Math.min(Math.max(0, Math.round(num(b.discount))), Math.round(subtotal * 0.5));
    const shippingCost = Math.min(Math.max(0, Math.round(num(b.shippingCost))), 500);
    const total = Math.max(1, subtotal - discount + shippingCost);
    const paymentMethod = ['upi', 'card', 'netbanking', 'cod'].includes(b.paymentMethod) ? b.paymentMethod : 'upi';
    const now = new Date();
    const order = {
      id,
      date: now.toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit', timeZone: 'Asia/Kolkata' }),
      createdAt: now.toISOString(),
      updatedAt: now.toISOString(),
      items,
      shippingAddress: address,
      shippingMethod: b.shippingMethod === 'express' ? 'express' : 'standard',
      shippingCost,
      paymentMethod,
      paymentStatus: 'pending',
      subtotal,
      discount,
      couponCode: str(b.couponCode, 30) || undefined,
      total,
      orderStatus: paymentMethod === 'cod' ? 'confirmed' : 'processing',
      estimatedDelivery: new Date(now.getTime() + 5 * 864e5).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' }),
    };
    orders.unshift(order);
    save();
    res.json({ success: true, order: { id, total } });
  });

  // ---------------- Customer: track an order (needs the phone number used on the order)
  r.get('/api/orders/:id/track', (req, res) => {
    const order = getStoredOrder(str(req.params.id, 40));
    const phone = str(req.query.phone, 20).replace(/\D/g, '').slice(-10);
    if (!order || order.shippingAddress.phone.replace(/\D/g, '').slice(-10) !== phone) {
      return res.status(404).json({ success: false, error: 'Order not found. Check the order number and phone number.' });
    }
    res.json({
      success: true,
      order: {
        id: order.id,
        date: order.date,
        orderStatus: order.orderStatus,
        paymentStatus: order.paymentStatus,
        total: order.total,
        items: order.items.map((i: any) => ({ title: i.product.title, size: i.selectedSize, colour: i.selectedColor, quantity: i.quantity })),
        awb: order.shiprocket?.awbCode,
        courier: order.shiprocket?.courierName,
        trackingUrl: order.shiprocket?.awbCode ? `https://shiprocket.co/tracking/${order.shiprocket.awbCode}` : undefined,
        trackingHistory: order.shiprocket?.trackingHistory || [],
      },
    });
  });

  // ---------------- Admin: list and update orders
  r.get('/api/admin/orders', requireAdmin, (_req, res) => res.json({ success: true, orders }));

  r.patch('/api/admin/orders/:id', requireAdmin, (req, res) => {
    const order = getStoredOrder(req.params.id);
    if (!order) return res.status(404).json({ success: false, error: 'Order not found' });
    const allowed = ['confirmed', 'processing', 'shipped', 'delivered', 'cancelled'];
    if (allowed.includes(req.body?.orderStatus)) order.orderStatus = req.body.orderStatus;
    if (typeof req.body?.adminNote === 'string') order.adminNote = str(req.body.adminNote, 1000);
    if (typeof req.body?.trackingNumber === 'string') order.trackingNumber = str(req.body.trackingNumber, 60);
    if (order.paymentMethod === 'cod' && req.body?.codCollected === true) order.paymentStatus = 'paid';
    order.updatedAt = new Date().toISOString();
    save();
    res.json({ success: true, order });
  });

  // ---------------- Admin: Razorpay refund (full or part)
  r.post('/api/admin/orders/:id/refund', requireAdmin, async (req, res) => {
    const order = getStoredOrder(req.params.id);
    if (!order) return res.status(404).json({ success: false, error: 'Order not found' });
    const paymentId = order.phonePe?.phonePeTransactionId;
    if (order.paymentStatus !== 'paid' || !paymentId?.startsWith('pay_')) {
      return res.status(400).json({ success: false, error: 'This order has no Razorpay payment to refund.' });
    }
    if (!razorpayConfigured()) return res.status(503).json({ success: false, error: 'Razorpay is not configured.' });
    const refunded = (order.refunds || []).reduce((s: number, x: any) => s + x.amount, 0);
    const amount = Math.round(num(req.body?.amount) || order.total - refunded);
    if (amount <= 0 || amount > order.total - refunded) {
      return res.status(400).json({ success: false, error: `Refund amount must be between ₹1 and ₹${order.total - refunded}.` });
    }
    const { ok, status, data } = await razorpayRequest('POST', `/payments/${encodeURIComponent(paymentId)}/refund`, {
      amount: amount * 100,
      notes: { order_id: order.id, reason: str(req.body?.reason, 200) },
    });
    if (!ok) {
      return res.status(502).json({ success: false, error: data?.error?.description || `Razorpay refused the refund (HTTP ${status})` });
    }
    order.refunds = [...(order.refunds || []), { id: data.id, amount, status: data.status, reason: str(req.body?.reason, 200), at: new Date().toISOString() }];
    const totalRefunded = refunded + amount;
    order.phonePe = { ...order.phonePe, status: 'REFUNDED', refundAmount: totalRefunded, refundReason: str(req.body?.reason, 200), refundInitiatedAt: new Date().toISOString() };
    if (totalRefunded >= order.total) order.orderStatus = 'cancelled';
    order.updatedAt = new Date().toISOString();
    save();
    res.json({ success: true, order, refund: { id: data.id, amount, status: data.status } });
  });

  // ---------------- Admin: Shiprocket settings
  r.get('/api/admin/integrations', requireAdmin, (_req, res) => {
    res.json({ success: true, shiprocket: shiprocket.publicSettings(), razorpay: { configured: razorpayConfigured() } });
  });
  r.put('/api/admin/integrations/shiprocket', requireAdmin, async (req, res) => {
    try {
      const result = await shiprocket.saveSettings(req.body || {});
      res.json({ success: true, shiprocket: shiprocket.publicSettings(), pickupLocations: result.pickupLocations });
    } catch (err: any) {
      res.status(400).json({ success: false, error: err.message });
    }
  });

  // ---------------- Admin: couriers available for this order
  r.get('/api/admin/orders/:id/couriers', requireAdmin, async (req, res) => {
    const order = getStoredOrder(req.params.id);
    if (!order) return res.status(404).json({ success: false, error: 'Order not found' });
    try {
      const list = await shiprocket.couriersFor(order, num(req.query.weight) || undefined);
      res.json({ success: true, couriers: list });
    } catch (err: any) {
      res.status(400).json({ success: false, error: err.message });
    }
  });

  // ---------------- Admin: Dispatch = book the shipment on Shiprocket (order, AWB, pickup, label)
  r.post('/api/admin/orders/:id/dispatch', requireAdmin, async (req, res) => {
    const order = getStoredOrder(req.params.id);
    if (!order) return res.status(404).json({ success: false, error: 'Order not found' });
    if (order.orderStatus === 'cancelled') return res.status(400).json({ success: false, error: 'This order is cancelled.' });
    if (order.paymentMethod !== 'cod' && order.paymentStatus !== 'paid') {
      return res.status(400).json({ success: false, error: 'Payment is not confirmed yet. Re-check the payment before dispatch.' });
    }
    try {
      const record = await shiprocket.dispatch(order, {
        weightKg: num(req.body?.weightKg),
        lengthCm: num(req.body?.lengthCm),
        breadthCm: num(req.body?.breadthCm),
        heightCm: num(req.body?.heightCm),
        courierId: num(req.body?.courierId) || undefined,
      });
      order.shiprocket = record;
      if (record.awbCode) {
        order.trackingNumber = record.awbCode;
        order.orderStatus = 'shipped';
        order.dispatchedAt = order.dispatchedAt || new Date().toISOString();
      }
      order.updatedAt = new Date().toISOString();
      save();
      res.json({ success: true, order });
    } catch (err: any) {
      if (err.partial) {
        order.shiprocket = { ...(order.shiprocket || {}), ...err.partial };
        save();
      }
      res.status(400).json({ success: false, error: err.message, order });
    }
  });

  r.post('/api/admin/orders/:id/track', requireAdmin, async (req, res) => {
    const order = getStoredOrder(req.params.id);
    if (!order?.shiprocket?.awbCode) return res.status(400).json({ success: false, error: 'No AWB on this order yet.' });
    try {
      const update = await shiprocket.track(order.shiprocket.awbCode);
      order.shiprocket = { ...order.shiprocket, ...update };
      if (update.status === 'DELIVERED') order.orderStatus = 'delivered';
      order.updatedAt = new Date().toISOString();
      save();
      res.json({ success: true, order });
    } catch (err: any) {
      res.status(400).json({ success: false, error: err.message });
    }
  });

  r.post('/api/admin/orders/:id/label', requireAdmin, async (req, res) => {
    const order = getStoredOrder(req.params.id);
    if (!order?.shiprocket?.shipmentId) return res.status(400).json({ success: false, error: 'Dispatch the order first.' });
    try {
      const labelUrl = await shiprocket.label(order.shiprocket.shipmentId);
      order.shiprocket.labelUrl = labelUrl;
      save();
      res.json({ success: true, labelUrl, order });
    } catch (err: any) {
      res.status(400).json({ success: false, error: err.message });
    }
  });

  r.post('/api/admin/orders/:id/cancel-shipment', requireAdmin, async (req, res) => {
    const order = getStoredOrder(req.params.id);
    if (!order?.shiprocket?.srOrderId) return res.status(400).json({ success: false, error: 'No Shiprocket order to cancel.' });
    try {
      await shiprocket.cancel(order.shiprocket.srOrderId);
      order.shiprocket = { ...order.shiprocket, status: 'CANCELLED' };
      order.orderStatus = 'confirmed';
      order.trackingNumber = undefined;
      order.updatedAt = new Date().toISOString();
      save();
      res.json({ success: true, order });
    } catch (err: any) {
      res.status(400).json({ success: false, error: err.message });
    }
  });

  return r;
}
