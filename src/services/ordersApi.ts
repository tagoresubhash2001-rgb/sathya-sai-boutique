import type { Order } from '../types';
import { adminFetch } from './catalogApi';

const API = (import.meta.env.VITE_API_URL as string) || '';
const pending = new Map<string, Promise<{ success: boolean; total?: number; error?: string }>>();

/** Send a new order to the store server (once per order id). */
export function submitOrder(order: Order) {
  if (!pending.has(order.id)) {
    const p = fetch(`${API}/api/orders`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      keepalive: true,
      body: JSON.stringify(order),
    })
      .then(async (res) => {
        const data = await res.json().catch(() => ({}));
        if (!res.ok || !data.success) return { success: false, error: data.error || `Order could not be saved (${res.status})` };
        return { success: true, total: data.order?.total };
      })
      .catch(() => ({ success: false, error: 'No internet connection. Please try again.' }));
    pending.set(order.id, p);
  }
  return pending.get(order.id)!;
}

export async function fetchAdminOrders(): Promise<Order[] | null> {
  try {
    const data = await adminFetch('/api/admin/orders');
    return data.orders as Order[];
  } catch {
    return null;
  }
}

export const adminOrderApi = {
  patch: (id: string, body: Record<string, unknown>) =>
    adminFetch(`/api/admin/orders/${encodeURIComponent(id)}`, { method: 'PATCH', body: JSON.stringify(body) }),
  dispatch: (id: string, body: Record<string, unknown>) =>
    adminFetch(`/api/admin/orders/${encodeURIComponent(id)}/dispatch`, { method: 'POST', body: JSON.stringify(body) }),
  couriers: (id: string, weight?: number) =>
    adminFetch(`/api/admin/orders/${encodeURIComponent(id)}/couriers${weight ? `?weight=${weight}` : ''}`),
  track: (id: string) => adminFetch(`/api/admin/orders/${encodeURIComponent(id)}/track`, { method: 'POST' }),
  label: (id: string) => adminFetch(`/api/admin/orders/${encodeURIComponent(id)}/label`, { method: 'POST' }),
  cancelShipment: (id: string) => adminFetch(`/api/admin/orders/${encodeURIComponent(id)}/cancel-shipment`, { method: 'POST' }),
  refund: (id: string, amount: number, reason: string) =>
    adminFetch(`/api/admin/orders/${encodeURIComponent(id)}/refund`, { method: 'POST', body: JSON.stringify({ amount, reason }) }),
  integrations: () => adminFetch('/api/admin/integrations'),
  saveShiprocket: (body: Record<string, unknown>) =>
    adminFetch('/api/admin/integrations/shiprocket', { method: 'PUT', body: JSON.stringify(body) }),
};
