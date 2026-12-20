import React, { useEffect, useMemo, useState } from 'react';
import {
  Truck,
  Settings2,
  Loader2,
  RefreshCw,
  Printer,
  FileText,
  XCircle,
  PackageCheck,
  CheckCircle2,
  AlertTriangle,
  MapPin,
} from 'lucide-react';
import type { Order } from '../../types';
import { adminOrderApi } from '../../services/ordersApi';
import { optimizedImageUrl } from '../shared/BoutiqueImage';

interface Props {
  orders: Order[];
  replaceOrder: (o: Order) => void;
  showToast: (msg: string, type?: 'success' | 'info' | 'error') => void;
  onOpenOrderDetail?: (o: Order) => void;
}

type Tab = 'ready' | 'shipped' | 'delivered' | 'all';
type Courier = { id: number; name: string; rate: number; etd?: string; days?: string; rating?: number; recommended?: boolean };

const money = (n: number) => `₹${Number(n || 0).toLocaleString('en-IN')}`;

/** Opens the printable packing slip in a new tab (Save as PDF from the print dialog). */
export function openPackingSlip(order: Order, size: 'a4' | 'a5' | 'label') {
  try {
    localStorage.setItem(`sss_print_${order.id}`, JSON.stringify(order));
  } catch {
    /* ignore */
  }
  window.open(`/admin/print/${encodeURIComponent(order.id)}?size=${size}`, '_blank', 'noopener');
}

export const ShippingCentre: React.FC<Props> = ({ orders, replaceOrder, showToast, onOpenOrderDetail }) => {
  const [tab, setTab] = useState<Tab>('ready');
  const [settings, setSettings] = useState<any>(null);
  const [showSettings, setShowSettings] = useState(false);
  const [form, setForm] = useState({ email: '', password: '', pickupLocation: '', weightKg: '0.5', lengthCm: '35', breadthCm: '25', heightCm: '5' });
  const [pickups, setPickups] = useState<{ name: string; pincode: string; address: string }[]>([]);
  const [savingSettings, setSavingSettings] = useState(false);
  const [dispatchFor, setDispatchFor] = useState<Order | null>(null);
  const [busy, setBusy] = useState<string | null>(null);

  const loadSettings = async () => {
    try {
      const data = await adminOrderApi.integrations();
      setSettings(data.shiprocket);
      const d = data.shiprocket.defaults || {};
      setForm((f) => ({
        ...f,
        email: data.shiprocket.email || '',
        pickupLocation: data.shiprocket.pickupLocation || '',
        weightKg: String(d.weightKg ?? 0.5),
        lengthCm: String(d.lengthCm ?? 35),
        breadthCm: String(d.breadthCm ?? 25),
        heightCm: String(d.heightCm ?? 5),
      }));
      if (!data.shiprocket.configured) setShowSettings(true);
    } catch (err: any) {
      showToast(err.message, 'error');
    }
  };
  useEffect(() => {
    loadSettings();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const saveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingSettings(true);
    try {
      const data = await adminOrderApi.saveShiprocket({
        email: form.email,
        ...(form.password ? { password: form.password } : {}),
        pickupLocation: form.pickupLocation,
        defaults: { weightKg: Number(form.weightKg), lengthCm: Number(form.lengthCm), breadthCm: Number(form.breadthCm), heightCm: Number(form.heightCm) },
      });
      setSettings(data.shiprocket);
      setPickups(data.pickupLocations || []);
      setForm((f) => ({ ...f, password: '', pickupLocation: data.shiprocket.pickupLocation || f.pickupLocation }));
      if (data.shiprocket.configured) {
        showToast('Shiprocket connected.', 'success');
        setShowSettings(false);
      } else {
        showToast('Logged in to Shiprocket. Now choose the pickup location and save again.', 'info');
      }
    } catch (err: any) {
      showToast(err.message, 'error');
    } finally {
      setSavingSettings(false);
    }
  };

  const groups = useMemo(() => {
    const live = orders.filter((o) => o.orderStatus !== 'cancelled');
    const ready = live.filter(
      (o) => !o.shiprocket?.awbCode && (o.paymentMethod === 'cod' || o.paymentStatus === 'paid') && o.orderStatus !== 'delivered'
    );
    const shipped = live.filter((o) => o.shiprocket?.awbCode && o.orderStatus !== 'delivered');
    const delivered = live.filter((o) => o.orderStatus === 'delivered');
    return { ready, shipped, delivered, all: orders };
  }, [orders]);

  const run = async (o: Order, fn: () => Promise<any>, ok: string) => {
    setBusy(o.id);
    try {
      const data = await fn();
      if (data.order) replaceOrder(data.order);
      showToast(ok, 'success');
      return data;
    } catch (err: any) {
      showToast(err.message, 'error');
    } finally {
      setBusy(null);
    }
  };

  const list = groups[tab];

  return (
    <div className="space-y-5 animate-in fade-in duration-200">
      <div className="bg-[#F2E9DC] rounded-2xl border border-[#C85A3E]/40 p-5 shadow-2xs">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h2 className="text-lg font-serif font-bold text-stone-900 flex items-center gap-2">
              <Truck className="w-5 h-5 text-[#0D3B4E]" /> Shipping (Shiprocket)
            </h2>
            <p className="text-xs text-stone-500 mt-1">
              Press <b>Dispatch</b> on an order: the shipment is booked on Shiprocket, a courier and AWB are assigned, pickup is
              requested and the label is ready to print — without opening Shiprocket.
            </p>
          </div>
          <div className="flex items-center gap-2">
            <span
              className={`px-2.5 py-1 rounded-full text-[11px] font-bold border ${
                settings?.configured ? 'bg-emerald-50 text-emerald-800 border-emerald-200' : 'bg-amber-50 text-amber-800 border-amber-200'
              }`}
            >
              {settings?.configured ? `Connected · ${settings.pickupLocation}` : 'Not connected'}
            </span>
            <button
              type="button"
              onClick={() => setShowSettings((s) => !s)}
              className="px-3 py-2 rounded-xl border border-[#C85A3E]/60 text-xs font-semibold flex items-center gap-1.5 cursor-pointer hover:bg-[#E6D7C3]"
            >
              <Settings2 className="w-3.5 h-3.5" /> Settings
            </button>
          </div>
        </div>
        {settings?.lastError && <p className="mt-3 text-xs text-rose-700">Last Shiprocket error: {settings.lastError}</p>}

        {showSettings && (
          <form onSubmit={saveSettings} className="mt-5 grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
            <p className="sm:col-span-2 text-stone-600 bg-[#E6D7C3] rounded-xl p-3">
              In Shiprocket open <b>Settings → API → Configure → Create API User</b> and use that email and password here (not your main
              Shiprocket login). The password is stored only on your server.
            </p>
            <label className="space-y-1">
              <span className="font-semibold text-stone-700">Shiprocket API user email</span>
              <input required type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })}
                className="w-full border border-[#C85A3E]/60 rounded-xl px-3 py-2 bg-white text-sm" />
            </label>
            <label className="space-y-1">
              <span className="font-semibold text-stone-700">API user password {settings?.hasPassword && <i className="font-normal">(saved — leave empty to keep)</i>}</span>
              <input type="password" autoComplete="new-password" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })}
                required={!settings?.hasPassword}
                className="w-full border border-[#C85A3E]/60 rounded-xl px-3 py-2 bg-white text-sm" />
            </label>
            <label className="space-y-1 sm:col-span-2">
              <span className="font-semibold text-stone-700 flex items-center gap-1"><MapPin className="w-3 h-3" /> Pickup location (as named in Shiprocket)</span>
              {pickups.length > 0 ? (
                <select value={form.pickupLocation} onChange={(e) => setForm({ ...form, pickupLocation: e.target.value })}
                  className="w-full border border-[#C85A3E]/60 rounded-xl px-3 py-2 bg-white text-sm">
                  <option value="">Choose…</option>
                  {pickups.map((p) => (
                    <option key={p.name} value={p.name}>{p.name} — {p.address} ({p.pincode})</option>
                  ))}
                </select>
              ) : (
                <input value={form.pickupLocation} onChange={(e) => setForm({ ...form, pickupLocation: e.target.value })}
                  placeholder="e.g. Primary (save once to load the list from Shiprocket)"
                  className="w-full border border-[#C85A3E]/60 rounded-xl px-3 py-2 bg-white text-sm" />
              )}
            </label>
            <div className="sm:col-span-2 grid grid-cols-4 gap-2">
              {([['weightKg', 'Weight (kg)'], ['lengthCm', 'Length (cm)'], ['breadthCm', 'Breadth (cm)'], ['heightCm', 'Height (cm)']] as const).map(([k, l]) => (
                <label key={k} className="space-y-1">
                  <span className="font-semibold text-stone-700">{l}</span>
                  <input inputMode="decimal" value={(form as any)[k]} onChange={(e) => setForm({ ...form, [k]: e.target.value })}
                    className="w-full border border-[#C85A3E]/60 rounded-xl px-3 py-2 bg-white text-sm" />
                </label>
              ))}
              <p className="col-span-4 text-[11px] text-stone-500">Default package for one order. You can change it for each dispatch.</p>
            </div>
            <div className="sm:col-span-2 flex justify-end">
              <button disabled={savingSettings}
                className="px-5 py-2.5 rounded-xl bg-[#5A6B44] hover:bg-[#48573A] text-white font-bold uppercase tracking-wider flex items-center gap-1.5 disabled:opacity-50 cursor-pointer">
                {savingSettings && <Loader2 className="w-4 h-4 animate-spin" />} Save &amp; connect
              </button>
            </div>
          </form>
        )}
      </div>

      <div className="flex flex-wrap gap-2">
        {([['ready', 'Ready to dispatch'], ['shipped', 'Shipped'], ['delivered', 'Delivered'], ['all', 'All orders']] as const).map(([k, l]) => (
          <button key={k} type="button" onClick={() => setTab(k)}
            className={`px-4 py-2 rounded-full text-xs font-bold border cursor-pointer ${tab === k ? 'bg-[#0D3B4E] text-white border-[#0D3B4E]' : 'bg-[#F2E9DC] border-[#C85A3E]/40 text-stone-700'}`}>
            {l} ({groups[k].length})
          </button>
        ))}
      </div>

      {list.length === 0 && <p className="text-sm text-stone-500 py-10 text-center">No orders here.</p>}

      <div className="space-y-3">
        {list.map((o) => {
          const sr = o.shiprocket as any;
          const cod = o.paymentMethod === 'cod';
          return (
            <div key={o.id} className="bg-[#F2E9DC] rounded-2xl border border-[#C85A3E]/40 p-4 shadow-2xs">
              <div className="flex flex-col lg:flex-row gap-4">
                <div className="flex -space-x-2 shrink-0">
                  {o.items.slice(0, 3).map((i, idx) => (
                    <img key={idx} src={optimizedImageUrl(i.product.image || '', 160)} alt="" className="w-12 h-16 object-cover rounded-lg border-2 border-white" />
                  ))}
                </div>
                <div className="flex-1 min-w-0 text-xs space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <button type="button" onClick={() => onOpenOrderDetail?.(o)} className="font-bold text-sm text-stone-900 underline-offset-2 hover:underline cursor-pointer">
                      {o.id}
                    </button>
                    <span className="text-stone-500">{o.date}</span>
                    <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold border ${cod ? 'bg-amber-50 text-amber-800 border-amber-200' : 'bg-emerald-50 text-emerald-800 border-emerald-200'}`}>
                      {cod ? `COD · collect ${money(o.total)}` : o.paymentStatus === 'paid' ? 'Prepaid' : 'Payment pending'}
                    </span>
                    <span className="px-2 py-0.5 rounded-full text-[10px] font-bold border bg-white border-stone-200 uppercase">{o.orderStatus}</span>
                  </div>
                  <div className="text-stone-700">
                    <b>{o.shippingAddress.fullName}</b> · {o.shippingAddress.phone} · {o.shippingAddress.city} {o.shippingAddress.pincode}
                  </div>
                  <div className="text-stone-500 truncate">
                    {o.items.map((i) => `${i.product.title} (${[i.selectedColor, i.selectedSize].filter(Boolean).join(', ')}) ×${i.quantity}`).join(' · ')}
                  </div>
                  {sr?.awbCode && (
                    <div className="text-stone-800">
                      AWB <b className="font-mono">{sr.awbCode}</b> · {sr.courierName} · {String(sr.status || '').replace(/_/g, ' ')}
                      {sr.pickupScheduledDate && <> · Pickup {new Date(sr.pickupScheduledDate).toLocaleDateString('en-IN')}</>}
                    </div>
                  )}
                  {sr?.pickupError && !sr?.pickupScheduledDate && <div className="text-amber-700">Pickup: {sr.pickupError}</div>}
                </div>
                <div className="flex flex-wrap lg:flex-col gap-2 lg:w-48 shrink-0 text-xs">
                  {!sr?.awbCode && (
                    <button type="button" disabled={busy === o.id || !settings?.configured || o.orderStatus === 'cancelled'}
                      onClick={() => setDispatchFor(o)}
                      className="px-3 py-2 rounded-xl bg-[#5A6B44] hover:bg-[#48573A] text-white font-bold flex items-center justify-center gap-1.5 disabled:opacity-40 cursor-pointer">
                      <PackageCheck className="w-4 h-4" /> Dispatch
                    </button>
                  )}
                  {sr?.awbCode && (
                    <>
                      {sr.labelUrl ? (
                        <a href={sr.labelUrl} target="_blank" rel="noreferrer"
                          className="px-3 py-2 rounded-xl bg-[#0D3B4E] text-white font-bold flex items-center justify-center gap-1.5">
                          <FileText className="w-4 h-4" /> Courier label (PDF)
                        </a>
                      ) : (
                        <button type="button" disabled={busy === o.id} onClick={() => run(o, () => adminOrderApi.label(o.id), 'Label ready')}
                          className="px-3 py-2 rounded-xl bg-[#0D3B4E] text-white font-bold flex items-center justify-center gap-1.5 cursor-pointer">
                          <FileText className="w-4 h-4" /> Get courier label
                        </button>
                      )}
                      <button type="button" disabled={busy === o.id} onClick={() => run(o, () => adminOrderApi.track(o.id), 'Tracking updated')}
                        className="px-3 py-2 rounded-xl border border-[#C85A3E]/60 font-semibold flex items-center justify-center gap-1.5 cursor-pointer">
                        {busy === o.id ? <Loader2 className="w-4 h-4 animate-spin" /> : <RefreshCw className="w-4 h-4" />} Update tracking
                      </button>
                    </>
                  )}
                  <div className="flex gap-1">
                    {(['a4', 'a5', 'label'] as const).map((s) => (
                      <button key={s} type="button" onClick={() => openPackingSlip(o, s)}
                        className="flex-1 px-2 py-2 rounded-xl border border-[#C85A3E]/60 font-semibold flex items-center justify-center gap-1 cursor-pointer hover:bg-[#E6D7C3]"
                        title="Print packing slip / save as PDF">
                        <Printer className="w-3.5 h-3.5" /> {s === 'label' ? '4×6' : s.toUpperCase()}
                      </button>
                    ))}
                  </div>
                  {sr?.srOrderId && sr.status !== 'CANCELLED' && o.orderStatus !== 'delivered' && (
                    <button type="button" disabled={busy === o.id}
                      onClick={() => {
                        if (window.confirm(`Cancel the Shiprocket shipment for ${o.id}? The courier booking will be cancelled.`)) {
                          run(o, () => adminOrderApi.cancelShipment(o.id), 'Shipment cancelled');
                        }
                      }}
                      className="px-3 py-2 rounded-xl border border-rose-200 text-rose-700 bg-rose-50 font-semibold flex items-center justify-center gap-1.5 cursor-pointer">
                      <XCircle className="w-4 h-4" /> Cancel shipment
                    </button>
                  )}
                </div>
              </div>
              {sr?.trackingHistory?.length > 0 && (
                <details className="mt-3 text-xs">
                  <summary className="cursor-pointer text-stone-600">Tracking history ({sr.trackingHistory.length})</summary>
                  <ul className="mt-2 space-y-1">
                    {sr.trackingHistory.slice(0, 10).map((h: any, idx: number) => (
                      <li key={idx} className="text-stone-600">
                        <b>{h.date}</b> — {h.status || h.activity} {h.location ? `· ${h.location}` : ''}
                      </li>
                    ))}
                  </ul>
                </details>
              )}
            </div>
          );
        })}
      </div>

      {dispatchFor && (
        <DispatchDialog
          order={dispatchFor}
          defaults={settings?.defaults}
          onClose={() => setDispatchFor(null)}
          onDone={(o) => {
            replaceOrder(o);
            setDispatchFor(null);
            setTab('shipped');
          }}
          showToast={showToast}
        />
      )}
    </div>
  );
};

const DispatchDialog: React.FC<{
  order: Order;
  defaults?: any;
  onClose: () => void;
  onDone: (o: Order) => void;
  showToast: Props['showToast'];
}> = ({ order, defaults, onClose, onDone, showToast }) => {
  const d = defaults || { weightKg: 0.5, lengthCm: 35, breadthCm: 25, heightCm: 5 };
  const units = order.items.reduce((s, i) => s + i.quantity, 0);
  const [pkg, setPkg] = useState({
    weightKg: String(Math.round(d.weightKg * Math.max(1, units) * 100) / 100),
    lengthCm: String(d.lengthCm),
    breadthCm: String(d.breadthCm),
    heightCm: String(Math.min(40, d.heightCm * Math.max(1, units))),
  });
  const [couriers, setCouriers] = useState<Courier[] | null>(null);
  const [courierId, setCourierId] = useState<number | undefined>();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const loadCouriers = async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await adminOrderApi.couriers(order.id, Number(pkg.weightKg));
      setCouriers(data.couriers);
      setCourierId(data.couriers[0]?.id);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };
  useEffect(() => {
    loadCouriers();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const dispatch = async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await adminOrderApi.dispatch(order.id, {
        weightKg: Number(pkg.weightKg),
        lengthCm: Number(pkg.lengthCm),
        breadthCm: Number(pkg.breadthCm),
        heightCm: Number(pkg.heightCm),
        courierId,
      });
      showToast(`Booked with ${data.order.shiprocket?.courierName} · AWB ${data.order.shiprocket?.awbCode}`, 'success');
      onDone(data.order);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const chosen = couriers?.find((c) => c.id === courierId);

  return (
    <div className="fixed inset-0 z-[80] bg-black/50 flex items-center justify-center p-3">
      <div className="bg-[#E6D7C3] rounded-3xl w-full max-w-lg max-h-[92vh] overflow-y-auto shadow-2xl">
        <div className="bg-[#0D3B4E] text-white px-5 py-4 rounded-t-3xl">
          <h3 className="font-serif text-lg font-bold">Dispatch {order.id}</h3>
          <p className="text-[11px] text-[#E6D7C3]">
            {order.shippingAddress.fullName} · {order.shippingAddress.city} {order.shippingAddress.pincode} ·{' '}
            {order.paymentMethod === 'cod' ? `COD ${money(order.total)}` : 'Prepaid'}
          </p>
        </div>
        <div className="p-5 space-y-4 text-xs">
          <div className="grid grid-cols-4 gap-2">
            {([['weightKg', 'Weight kg'], ['lengthCm', 'L cm'], ['breadthCm', 'B cm'], ['heightCm', 'H cm']] as const).map(([k, l]) => (
              <label key={k} className="space-y-1">
                <span className="font-semibold">{l}</span>
                <input inputMode="decimal" value={(pkg as any)[k]} onChange={(e) => setPkg({ ...pkg, [k]: e.target.value })}
                  className="w-full border border-[#C85A3E]/60 rounded-xl px-2 py-2 bg-white text-sm" />
              </label>
            ))}
          </div>
          <div className="flex items-center justify-between">
            <span className="font-semibold">Courier</span>
            <button type="button" onClick={loadCouriers} className="text-[11px] underline cursor-pointer">Refresh rates</button>
          </div>
          {loading && !couriers && <div className="flex justify-center py-6"><Loader2 className="w-5 h-5 animate-spin" /></div>}
          {couriers && couriers.length === 0 && <p className="text-amber-700">No courier serves this pincode for this package.</p>}
          {couriers && couriers.length > 0 && (
            <div className="space-y-1.5 max-h-60 overflow-y-auto">
              {couriers.map((c) => (
                <label key={c.id} className={`flex items-center gap-2 p-2.5 rounded-xl border cursor-pointer ${courierId === c.id ? 'border-[#0D3B4E] bg-white' : 'border-[#C85A3E]/40 bg-[#F2E9DC]'}`}>
                  <input type="radio" name="courier" checked={courierId === c.id} onChange={() => setCourierId(c.id)} />
                  <span className="flex-1">
                    <b>{c.name}</b> {c.recommended && <span className="ml-1 px-1.5 py-0.5 rounded bg-emerald-100 text-emerald-800 text-[10px] font-bold">Recommended</span>}
                    <span className="block text-stone-500">{c.etd ? `Delivery by ${c.etd}` : c.days ? `${c.days} days` : ''}{c.rating ? ` · ★ ${c.rating}` : ''}</span>
                  </span>
                  <b>{money(c.rate)}</b>
                </label>
              ))}
            </div>
          )}
          {error && (
            <p className="text-rose-700 bg-rose-50 border border-rose-200 rounded-xl p-3 flex gap-2">
              <AlertTriangle className="w-4 h-4 shrink-0" /> {error}
            </p>
          )}
          <p className="text-stone-600">
            Dispatch books this order on Shiprocket{chosen ? ` with ${chosen.name} (${money(chosen.rate)} from your Shiprocket wallet)` : ''}, assigns the
            AWB, requests pickup and makes the label.
          </p>
        </div>
        <div className="px-5 pb-5 flex justify-end gap-2">
          <button type="button" onClick={onClose} className="px-4 py-2.5 rounded-xl border border-[#C85A3E]/60 text-xs font-semibold cursor-pointer">
            Close
          </button>
          <button type="button" disabled={loading || !couriers?.length} onClick={dispatch}
            className="px-5 py-2.5 rounded-xl bg-[#5A6B44] hover:bg-[#48573A] text-white text-xs font-bold uppercase tracking-wider flex items-center gap-1.5 disabled:opacity-40 cursor-pointer">
            {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <CheckCircle2 className="w-4 h-4" />} Confirm dispatch
          </button>
        </div>
      </div>
    </div>
  );
};
