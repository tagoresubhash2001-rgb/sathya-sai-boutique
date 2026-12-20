import React, { useEffect, useMemo, useState } from 'react';
import { useParams, useSearchParams } from 'react-router-dom';
import QRCode from 'qrcode';
import type { Order } from '../types';
import { optimizedImageUrl } from '../components/shared/BoutiqueImage';

const STORE = {
  name: 'Sree Sathya Sai Silks',
  address: 'Gandhi Road, Varadaraja Nagar, Tirupati, Andhra Pradesh 517501',
  phone: '+91 77806 68564',
  email: 'sreesathyasaisilks2@gmail.com',
  web: 'sreesathyasaisilks.com',
};

type Size = 'a4' | 'a5' | 'label';
const PAGE: Record<Size, string> = { a4: 'A4 portrait', a5: 'A5 portrait', label: '4in 6in' };
const money = (n: number) => `₹${Number(n || 0).toLocaleString('en-IN')}`;

/** Packing slip / shipping label. Opens the print dialog; choose "Save as PDF" to keep a PDF. */
export const PrintSlipPage: React.FC = () => {
  const { orderId = '' } = useParams();
  const [params, setParams] = useSearchParams();
  const size = (['a4', 'a5', 'label'].includes(params.get('size') || '') ? params.get('size') : 'a4') as Size;
  const [qr, setQr] = useState('');

  const order = useMemo<Order | null>(() => {
    try {
      return JSON.parse(localStorage.getItem(`sss_print_${orderId}`) || 'null');
    } catch {
      return null;
    }
  }, [orderId]);

  const sr: any = order?.shiprocket;
  const code = sr?.awbCode || order?.id || '';

  useEffect(() => {
    document.title = `${order?.id || 'Order'} – Packing slip`;
    if (code) QRCode.toDataURL(code, { margin: 0, width: 220 }).then(setQr).catch(() => setQr(''));
  }, [code, order?.id]);

  useEffect(() => {
    if (!order || !qr) return;
    const t = setTimeout(() => window.print(), 900);
    return () => clearTimeout(t);
  }, [order, qr, size]);

  if (!order) {
    return <p style={{ padding: 24, fontFamily: 'sans-serif' }}>Open this page from Admin → Shipping → Print.</p>;
  }

  const a = order.shippingAddress;
  const cod = order.paymentMethod === 'cod' && order.paymentStatus !== 'paid';
  const units = order.items.reduce((s, i) => s + i.quantity, 0);
  const compact = size === 'label';

  return (
    <div className={`slip slip-${size}`}>
      <style>{`
        @page { size: ${PAGE[size]}; margin: ${compact ? '4mm' : '10mm'}; }
        html, body { background: #fff !important; }
        body * { animation: none !important; }
        .slip { font-family: 'Segoe UI', Arial, sans-serif; color: #111; max-width: ${size === 'a4' ? '190mm' : size === 'a5' ? '128mm' : '94mm'}; margin: 0 auto; font-size: ${compact ? '9pt' : size === 'a5' ? '9.5pt' : '10.5pt'}; line-height: 1.35; }
        .bar { display: flex; gap: 8px; padding: 10px; margin: 10px auto; max-width: 600px; background: #F3E9DC; border-radius: 12px; font-size: 13px; align-items: center; flex-wrap: wrap; }
        .bar button { padding: 6px 12px; border-radius: 999px; border: 1px solid #171719; background: #fff; cursor: pointer; }
        .bar button.on { background: #171719; color: #fff; }
        .box { border: 1.5px solid #111; border-radius: 6px; padding: ${compact ? '5px 7px' : '8px 10px'}; }
        .row { display: flex; gap: ${compact ? '6px' : '10px'}; }
        .grow { flex: 1; min-width: 0; }
        .muted { color: #555; }
        .h { font-weight: 800; letter-spacing: .04em; text-transform: uppercase; font-size: ${compact ? '7.5pt' : '8.5pt'}; color: #333; margin-bottom: 2px; }
        .to { font-size: ${compact ? '11pt' : '12.5pt'}; font-weight: 700; }
        table { width: 100%; border-collapse: collapse; }
        th, td { border-bottom: 1px solid #ccc; padding: ${compact ? '2px 3px' : '5px 6px'}; text-align: left; vertical-align: top; }
        th { font-size: ${compact ? '7pt' : '8pt'}; text-transform: uppercase; letter-spacing: .04em; border-bottom: 1.5px solid #111; }
        td.n, th.n { text-align: right; white-space: nowrap; }
        .thumb { width: ${size === 'a4' ? '42px' : '32px'}; height: ${size === 'a4' ? '56px' : '42px'}; object-fit: cover; border-radius: 3px; border: 1px solid #ddd; }
        .cod { display: flex; align-items: center; justify-content: center; border: 2px solid #111; padding: 4px 8px; font-weight: 800; font-size: ${compact ? '11pt' : '13pt'}; text-align: center; border-radius: 6px; }
        .sp { height: ${compact ? '5px' : '9px'}; }
        @media print { .bar { display: none !important; } }
      `}</style>

      <div className="bar">
        <b>Paper:</b>
        {(['a4', 'a5', 'label'] as Size[]).map((s) => (
          <button key={s} className={s === size ? 'on' : ''} onClick={() => setParams({ size: s })}>
            {s === 'label' ? '4×6 label' : s.toUpperCase()}
          </button>
        ))}
        <button className="on" onClick={() => window.print()} style={{ marginLeft: 'auto' }}>
          Print / Save as PDF
        </button>
      </div>

      {/* Header */}
      <div className="row" style={{ alignItems: 'center' }}>
        <img src="/assets/brand/logo.png" alt="" style={{ width: compact ? 38 : 56, height: compact ? 38 : 56, objectFit: 'contain' }} />
        <div className="grow">
          <div style={{ fontWeight: 800, fontSize: compact ? '11pt' : '14pt' }}>{STORE.name}</div>
          {!compact && <div className="muted">{STORE.address}</div>}
          <div className="muted">
            {STORE.phone}
            {!compact && ` · ${STORE.email} · ${STORE.web}`}
          </div>
        </div>
        <div style={{ textAlign: 'right' }}>
          <div style={{ fontWeight: 800, fontSize: compact ? '9pt' : '12pt' }}>{compact ? 'SHIPPING LABEL' : 'PACKING SLIP'}</div>
          <div>
            Order <b>{order.id}</b>
          </div>
          <div className="muted">{order.date}</div>
        </div>
      </div>
      <div className="sp" />

      {/* Ship to + courier */}
      <div className="row">
        <div className="box grow">
          <div className="h">Ship to</div>
          <div className="to">{a.fullName}</div>
          <div>{a.addressLine1}</div>
          {a.landmark && <div>Landmark: {a.landmark}</div>}
          <div>
            {a.city}, {a.state} – <b style={{ fontSize: compact ? '11pt' : '12pt' }}>{a.pincode}</b>
          </div>
          <div>Phone: <b>{a.phone}</b></div>
        </div>
        <div className="box" style={{ width: compact ? '34mm' : '46mm', textAlign: 'center' }}>
          {qr && <img src={qr} alt="" style={{ width: compact ? '26mm' : '34mm', height: compact ? '26mm' : '34mm' }} />}
          <div className="h" style={{ marginTop: 3 }}>{sr?.awbCode ? 'AWB' : 'Order'}</div>
          <div style={{ fontFamily: 'monospace', fontWeight: 800, fontSize: compact ? '9pt' : '10.5pt', wordBreak: 'break-all' }}>{code}</div>
          {sr?.courierName && <div style={{ fontWeight: 700 }}>{sr.courierName}</div>}
        </div>
      </div>
      <div className="sp" />

      <div className="row">
        <div className="grow cod">{cod ? `COD – COLLECT ${money(order.total)}` : 'PREPAID – DO NOT COLLECT CASH'}</div>
        {!compact && (
          <div className="box" style={{ width: '46mm' }}>
            <div className="h">From</div>
            <div style={{ fontWeight: 700 }}>{STORE.name}</div>
            <div className="muted">Gandhi Road, Tirupati 517501</div>
          </div>
        )}
      </div>
      <div className="sp" />

      {/* Items */}
      <table>
        <thead>
          <tr>
            {!compact && <th style={{ width: size === 'a4' ? 50 : 38 }}></th>}
            <th>Item</th>
            <th>Colour</th>
            <th>Size</th>
            <th className="n">Qty</th>
            {!compact && <th className="n">Price</th>}
            {!compact && <th className="n">Amount</th>}
          </tr>
        </thead>
        <tbody>
          {order.items.map((i, idx) => (
            <tr key={idx}>
              {!compact && (
                <td>
                  <img className="thumb" src={optimizedImageUrl(i.product.image || '', 160)} alt="" />
                </td>
              )}
              <td>
                <b>{i.product.title}</b>
                {!compact && i.product.sku && <div className="muted">SKU {i.product.sku}</div>}
              </td>
              <td>{i.selectedColor || '—'}</td>
              <td>{i.selectedSize || 'Free'}</td>
              <td className="n">{i.quantity}</td>
              {!compact && <td className="n">{money(i.product.price)}</td>}
              {!compact && <td className="n">{money(i.product.price * i.quantity)}</td>}
            </tr>
          ))}
        </tbody>
      </table>
      <div className="sp" />

      <div className="row" style={{ justifyContent: 'space-between', alignItems: 'flex-start' }}>
        <div className="muted" style={{ maxWidth: compact ? '100%' : '55%' }}>
          {units} item(s){sr?.weightKg ? ` · ${sr.weightKg} kg · ${sr.lengthCm}×${sr.breadthCm}×${sr.heightCm} cm` : ''}
          {!compact && (
            <>
              <br />
              Thank you for shopping with {STORE.name}. For any help with this order, WhatsApp {STORE.phone} with your order number.
            </>
          )}
        </div>
        {!compact ? (
          <table style={{ width: size === 'a4' ? '62mm' : '52mm' }}>
            <tbody>
              <tr><td>Subtotal</td><td className="n">{money(order.subtotal)}</td></tr>
              {order.discount > 0 && <tr><td>Discount{order.couponCode ? ` (${order.couponCode})` : ''}</td><td className="n">−{money(order.discount)}</td></tr>}
              <tr><td>Shipping</td><td className="n">{order.shippingCost ? money(order.shippingCost) : 'Free'}</td></tr>
              <tr><td><b>Total</b></td><td className="n"><b>{money(order.total)}</b></td></tr>
              <tr><td>Payment</td><td className="n">{cod ? 'Cash on delivery' : 'Paid online (Razorpay)'}</td></tr>
            </tbody>
          </table>
        ) : (
          <div style={{ fontWeight: 800 }}>Total {money(order.total)}</div>
        )}
      </div>
    </div>
  );
};
