import { readJson, writeJson } from './store';

/* Shiprocket API (https://apiv2.shiprocket.in). Uses a Shiprocket "API user"
   (Settings → API → Configure → Create API User), saved by the admin in the
   dashboard. The password stays on the server and is never sent back. */

const BASE = 'https://apiv2.shiprocket.in/v1/external';
const FILE = 'integrations.json';

type Settings = {
  email?: string;
  password?: string;
  pickupLocation?: string;
  pickupPincode?: string;
  defaults?: { weightKg: number; lengthCm: number; breadthCm: number; heightCm: number };
  token?: string;
  tokenExpiresAt?: number;
  lastError?: string;
};

const DEFAULTS = { weightKg: 0.5, lengthCm: 35, breadthCm: 25, heightCm: 5 };

function load(): Settings {
  return readJson<any>(FILE, {}).shiprocket || {};
}
function store(s: Settings) {
  const all = readJson<any>(FILE, {});
  all.shiprocket = s;
  writeJson(FILE, all);
}

export function publicSettings() {
  const s = load();
  return {
    configured: Boolean(s.email && s.password && s.pickupLocation),
    email: s.email || '',
    hasPassword: Boolean(s.password),
    pickupLocation: s.pickupLocation || '',
    pickupPincode: s.pickupPincode || '',
    defaults: s.defaults || DEFAULTS,
    lastError: s.lastError || '',
  };
}

async function call(method: 'GET' | 'POST', path: string, token: string | null, body?: unknown) {
  const res = await fetch(`${BASE}${path}`, {
    method,
    headers: { 'Content-Type': 'application/json', ...(token ? { Authorization: `Bearer ${token}` } : {}) },
    body: body ? JSON.stringify(body) : undefined,
  });
  const text = await res.text();
  let data: any;
  try {
    data = JSON.parse(text);
  } catch {
    data = { message: text.slice(0, 300) };
  }
  return { ok: res.ok, status: res.status, data };
}

function errorText(data: any, fallback: string) {
  if (!data) return fallback;
  if (typeof data.message === 'string' && data.message) return data.message;
  if (data.errors) return Object.values(data.errors).flat().join(' ');
  return fallback;
}

async function login(s: Settings, force = false): Promise<string> {
  if (!force && s.token && s.tokenExpiresAt && Date.now() < s.tokenExpiresAt) return s.token;
  if (!s.email || !s.password) throw new Error('Shiprocket is not connected. Add the API user in Settings → Shipping.');
  const { ok, data } = await call('POST', '/auth/login', null, { email: s.email, password: s.password });
  if (!ok || !data.token) {
    s.lastError = errorText(data, 'Shiprocket login failed. Check the API user email and password.');
    store(s);
    throw new Error(s.lastError);
  }
  s.token = data.token;
  s.tokenExpiresAt = Date.now() + 8 * 24 * 3600 * 1000; // tokens last 10 days
  s.lastError = '';
  store(s);
  return data.token;
}

async function authed(method: 'GET' | 'POST', path: string, body?: unknown) {
  const s = load();
  let token = await login(s);
  let r = await call(method, path, token, body);
  if (r.status === 401) {
    token = await login(s, true);
    r = await call(method, path, token, body);
  }
  return r;
}

export async function saveSettings(input: any) {
  const s = load();
  const email = String(input.email ?? s.email ?? '').trim();
  const password = input.password ? String(input.password) : s.password;
  const changedLogin = email !== s.email || (input.password && input.password !== s.password);
  const next: Settings = {
    ...s,
    email,
    password,
    pickupLocation: String(input.pickupLocation ?? s.pickupLocation ?? '').trim(),
    defaults: {
      weightKg: Number(input.defaults?.weightKg) || s.defaults?.weightKg || DEFAULTS.weightKg,
      lengthCm: Number(input.defaults?.lengthCm) || s.defaults?.lengthCm || DEFAULTS.lengthCm,
      breadthCm: Number(input.defaults?.breadthCm) || s.defaults?.breadthCm || DEFAULTS.breadthCm,
      heightCm: Number(input.defaults?.heightCm) || s.defaults?.heightCm || DEFAULTS.heightCm,
    },
  };
  if (changedLogin) {
    next.token = undefined;
    next.tokenExpiresAt = undefined;
  }
  store(next);
  // Check the login and read the pickup addresses saved in Shiprocket
  await login(next, changedLogin);
  const { ok, data } = await authed('GET', '/settings/company/pickup');
  const list: any[] = data?.data?.shipping_address || [];
  const pickupLocations = list.map((p) => ({ name: p.pickup_location, pincode: String(p.pin_code || ''), address: `${p.address || ''}, ${p.city || ''}` }));
  if (ok) {
    const chosen = pickupLocations.find((p) => p.name === next.pickupLocation) || (pickupLocations.length === 1 ? pickupLocations[0] : undefined);
    if (chosen) {
      next.pickupLocation = chosen.name;
      next.pickupPincode = chosen.pincode;
    }
    store({ ...load(), pickupLocation: next.pickupLocation, pickupPincode: next.pickupPincode });
  }
  return { pickupLocations };
}

export async function couriersFor(order: any, weight?: number) {
  const s = load();
  if (!s.pickupPincode) throw new Error('Choose the pickup location in Settings → Shipping first.');
  const w = weight || s.defaults?.weightKg || DEFAULTS.weightKg;
  const q = new URLSearchParams({
    pickup_postcode: s.pickupPincode,
    delivery_postcode: order.shippingAddress.pincode,
    weight: String(w),
    cod: order.paymentMethod === 'cod' ? '1' : '0',
    declared_value: String(order.total),
  });
  const { ok, data } = await authed('GET', `/courier/serviceability/?${q}`);
  if (!ok) throw new Error(errorText(data, 'Could not read couriers for this pincode.'));
  const list: any[] = data?.data?.available_courier_companies || [];
  const recommended = data?.data?.recommended_courier_company_id;
  return list
    .map((c) => ({
      id: c.courier_company_id,
      name: c.courier_name,
      rate: Math.round(Number(c.rate || c.freight_charge || 0)),
      etd: c.etd,
      days: c.estimated_delivery_days,
      rating: c.rating,
      cod: Boolean(c.cod),
      recommended: c.courier_company_id === recommended,
    }))
    .sort((a, b) => Number(b.recommended) - Number(a.recommended) || a.rate - b.rate)
    .slice(0, 12);
}

function splitName(full: string) {
  const parts = full.trim().split(/\s+/);
  return { first: parts[0] || 'Customer', last: parts.slice(1).join(' ') || '.' };
}

export async function dispatch(
  order: any,
  pkg: { weightKg: number; lengthCm: number; breadthCm: number; heightCm: number; courierId?: number }
) {
  const s = load();
  if (!s.pickupLocation) throw new Error('Choose the pickup location in Settings → Shipping first.');
  const d = s.defaults || DEFAULTS;
  const box = {
    weight: pkg.weightKg || d.weightKg,
    length: pkg.lengthCm || d.lengthCm,
    breadth: pkg.breadthCm || d.breadthCm,
    height: pkg.heightCm || d.heightCm,
  };
  const rec: any = { ...(order.shiprocket || {}) };
  const a = order.shippingAddress;
  const name = splitName(a.fullName);

  // 1. Create the order in Shiprocket (once)
  if (!rec.srOrderId || rec.status === 'CANCELLED') {
    const ist = new Date(Date.now() + 5.5 * 3600 * 1000).toISOString().replace('T', ' ').slice(0, 16);
    const payload = {
      order_id: rec.status === 'CANCELLED' ? `${order.id}-R${Date.now().toString(36).slice(-3)}` : order.id,
      order_date: ist,
      pickup_location: s.pickupLocation,
      billing_customer_name: name.first,
      billing_last_name: name.last,
      billing_address: [a.addressLine1, a.landmark].filter(Boolean).join(', ').slice(0, 190),
      billing_city: a.city,
      billing_pincode: a.pincode,
      billing_state: a.state,
      billing_country: 'India',
      billing_email: a.email || 'sreesathyasaisilks2@gmail.com',
      billing_phone: a.phone.replace(/\D/g, '').slice(-10),
      shipping_is_billing: true,
      order_items: order.items.map((i: any) => ({
        name: [i.product.title, i.selectedColor, i.selectedSize && i.selectedSize !== 'Free Size' ? `Size ${i.selectedSize}` : '']
          .filter(Boolean)
          .join(' - ')
          .slice(0, 190),
        sku: `${i.product.sku || i.product.id}${i.selectedSize ? `-${i.selectedSize}` : ''}${i.selectedColor ? `-${i.selectedColor}` : ''}`.replace(/\s+/g, '').slice(0, 60),
        units: i.quantity,
        selling_price: i.product.price,
        discount: 0,
        tax: 0,
        hsn: '',
      })),
      payment_method: order.paymentMethod === 'cod' ? 'COD' : 'Prepaid',
      shipping_charges: order.shippingCost || 0,
      total_discount: order.discount || 0,
      sub_total: order.subtotal,
      length: box.length,
      breadth: box.breadth,
      height: box.height,
      weight: box.weight,
    };
    const { ok, data } = await authed('POST', '/orders/create/adhoc', payload);
    if (!ok || !data.shipment_id) {
      throw Object.assign(new Error(errorText(data, 'Shiprocket could not create the order.')), { partial: undefined });
    }
    Object.assign(rec, {
      srOrderId: String(data.order_id),
      shipmentId: String(data.shipment_id),
      orderId: String(data.order_id),
      channelOrderId: payload.order_id,
      status: 'NEW',
      pickupLocation: s.pickupLocation,
      weightKg: box.weight,
      lengthCm: box.length,
      breadthCm: box.breadth,
      heightCm: box.height,
      trackingHistory: rec.trackingHistory || [],
      createdAt: new Date().toISOString(),
    });
  }

  // 2. Assign a courier and get the AWB number
  if (!rec.awbCode) {
    const body: any = { shipment_id: rec.shipmentId };
    if (pkg.courierId) body.courier_id = pkg.courierId;
    const { ok, data } = await authed('POST', '/courier/assign/awb', body);
    const awb = data?.response?.data?.awb_code;
    if (!ok || !awb) {
      throw Object.assign(
        new Error(errorText(data?.response?.data || data, 'Shiprocket could not assign a courier. Check wallet balance and pincode.')),
        { partial: rec }
      );
    }
    rec.awbCode = String(awb);
    rec.courierName = data.response.data.courier_name;
    rec.courierId = data.response.data.courier_company_id;
    rec.status = 'AWAITING_PROCESSING';
  }

  // 3. Request pickup
  if (!rec.pickupScheduledDate) {
    const { ok, data } = await authed('POST', '/courier/generate/pickup', { shipment_id: [Number(rec.shipmentId)] });
    if (ok && (data?.pickup_status === 1 || data?.response)) {
      rec.pickupScheduledDate = data?.response?.pickup_scheduled_date || new Date().toISOString();
      rec.status = 'PICKUP_SCHEDULED';
    } else {
      rec.pickupError = errorText(data, 'Pickup not scheduled yet');
    }
  }

  // 4. Shipping label PDF from Shiprocket
  try {
    rec.labelUrl = await label(rec.shipmentId);
  } catch {
    /* label can be fetched again later */
  }
  rec.etd = rec.etd || '';
  return rec;
}

export async function label(shipmentId: string): Promise<string> {
  const { ok, data } = await authed('POST', '/courier/generate/label', { shipment_id: [Number(shipmentId)] });
  if (!ok || !data?.label_url) throw new Error(errorText(data, 'Label not ready yet. Try again in a minute.'));
  return data.label_url;
}

const STATUS_MAP: Record<string, string> = {
  'PICKUP SCHEDULED': 'PICKUP_SCHEDULED',
  'PICKED UP': 'PICKED_UP',
  'IN TRANSIT': 'IN_TRANSIT',
  'OUT FOR DELIVERY': 'OUT_FOR_DELIVERY',
  DELIVERED: 'DELIVERED',
  'RTO INITIATED': 'RTO_INITIATED',
  'RTO DELIVERED': 'RTO_DELIVERED',
  CANCELED: 'CANCELLED',
  CANCELLED: 'CANCELLED',
};

export async function track(awb: string) {
  const { ok, data } = await authed('GET', `/courier/track/awb/${encodeURIComponent(awb)}`);
  if (!ok) throw new Error(errorText(data, 'Tracking not available yet.'));
  const t = data?.tracking_data || {};
  const current = String(t.shipment_track?.[0]?.current_status || '').toUpperCase();
  const history = (t.shipment_track_activities || []).map((x: any) => ({
    date: x.date,
    status: x['sr-status-label'] || x.activity,
    location: x.location,
    activity: x.activity,
  }));
  return {
    status: STATUS_MAP[current] || current.replace(/\s+/g, '_') || 'IN_TRANSIT',
    statusDetails: current,
    etd: t.etd || '',
    trackingHistory: history,
    trackUrl: t.track_url,
    lastTrackedAt: new Date().toISOString(),
  };
}

export async function cancel(srOrderId: string) {
  const { ok, data } = await authed('POST', '/orders/cancel', { ids: [Number(srOrderId)] });
  if (!ok) throw new Error(errorText(data, 'Shiprocket could not cancel this order.'));
}
