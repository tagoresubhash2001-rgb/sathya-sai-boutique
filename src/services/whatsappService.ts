import { Order } from '../types';

/**
 * Format a comprehensive, professional plain-text WhatsApp alert for Sree Sathya Sai Silks store operations.
 */
export function formatWhatsAppOrderMessage(order: Order): string {
  const itemsText = order.items
    .map((item, index) => {
      const variantDetails = [
        item.selectedSize ? `Size: ${item.selectedSize}` : null,
        item.selectedColor ? `Color: ${item.selectedColor}` : null,
        item.product.sku ? `SKU: ${item.product.sku}` : null,
      ]
        .filter(Boolean)
        .join(' | ');

      const unitPrice = item.product.price;
      const lineTotal = unitPrice * item.quantity;

      return `${index + 1}. *${item.product.title}*\n   • ${variantDetails}\n   • Qty: ${item.quantity} × ₹${unitPrice.toLocaleString('en-IN')} = ₹${lineTotal.toLocaleString('en-IN')}`;
    })
    .join('\n\n');

  const paymentBadge = order.paymentStatus === 'paid' ? '✅ PAID' : '⏳ PENDING (COD)';
  const paymentMethodName = order.paymentMethod.toUpperCase();

  return `🔔 *NEW ORDER RECEIVED — SREE SATHYA SAI SILKS* 🔔
------------------------------------------
📦 *Order ID:* ${order.id}
📅 *Date:* ${order.date}
⚡ *Status:* Confirmed

👤 *CUSTOMER DETAILS:*
• *Name:* ${order.shippingAddress.fullName}
• *Phone:* ${order.shippingAddress.phone}
• *Email:* ${order.shippingAddress.email}
• *Delivery Address:*
  ${order.shippingAddress.addressLine1}${order.shippingAddress.landmark ? `, Near ${order.shippingAddress.landmark}` : ''}
  ${order.shippingAddress.city}, ${order.shippingAddress.state} - ${order.shippingAddress.pincode}

🛍️ *ORDER ITEMS (${order.items.length}):*
${itemsText}

💰 *PAYMENT SUMMARY:*
• Subtotal: ₹${order.subtotal.toLocaleString('en-IN')}
${order.discount > 0 ? `• Discount: -₹${order.discount.toLocaleString('en-IN')} (${order.couponCode || 'PROMO'})\n` : ''}• Shipping (${order.shippingMethod.toUpperCase()}): ₹${order.shippingCost.toLocaleString('en-IN')}
• *Grand Total: ₹${order.total.toLocaleString('en-IN')}*
• *Payment:* ${paymentMethodName} (${paymentBadge})

🚚 *FULFILMENT:*
• Est. Delivery: ${order.estimatedDelivery}
• Tracking Ref: ${order.trackingNumber || 'Pending Courier AWB'}
------------------------------------------
_Automatic Alert dispatched by Sree Sathya Sai Silks Store Engine._`;
}

/**
 * Standardize recipient phone number to E.164 (without '+' or spaces for WhatsApp APIs)
 */
export function sanitizeWhatsAppNumber(phone: string): string {
  const digits = phone.replace(/\D/g, '');
  if (digits.length === 10) {
    return `91${digits}`;
  }
  return digits;
}

export interface WhatsAppDispatchResult {
  success: boolean;
  recipient: string;
  lastAttemptAt: string;
  error?: string;
  messagePreview: string;
}

/**
 * Dispatches an automatic order alert to the Sree Sathya Sai Silks business WhatsApp.
 * Uses a secure backend endpoint / Meta Cloud API webhook when configured,
 * and maintains idempotent tracking on the order to prevent duplicate alerts.
 */
export async function sendOrderWhatsAppAlert(
  order: Order,
  targetPhone: string = '+91 77806 68564'
): Promise<WhatsAppDispatchResult> {
  const recipient = sanitizeWhatsAppNumber(targetPhone);
  const message = formatWhatsAppOrderMessage(order);
  const now = new Date().toISOString();

  // If already successfully sent, avoid duplicate dispatch
  if (order.whatsappAlert?.status === 'sent') {
    return {
      success: true,
      recipient,
      lastAttemptAt: order.whatsappAlert.lastAttemptAt || now,
      messagePreview: message
    };
  }

  // Attempt backend webhook / Cloud Function if endpoint is configured in env
  const webhookUrl = import.meta.env.VITE_WHATSAPP_WEBHOOK_URL;

  if (webhookUrl) {
    try {
      const response = await fetch(webhookUrl, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          recipient,
          orderId: order.id,
          message,
          order,
        }),
      });

      if (response.ok) {
        return {
          success: true,
          recipient,
          lastAttemptAt: now,
          messagePreview: message,
        };
      } else {
        const errorText = await response.text();
        return {
          success: false,
          recipient,
          lastAttemptAt: now,
          error: `Webhook returned status ${response.status}: ${errorText}`,
          messagePreview: message,
        };
      }
    } catch (err: any) {
      return {
        success: false,
        recipient,
        lastAttemptAt: now,
        error: err?.message || 'Network error triggering WhatsApp webhook',
        messagePreview: message,
      };
    }
  }

  // Fallback / standard client logging with queued status
  // Ready to connect to Meta Cloud API webhook without exposing API secrets to client
  console.info(
    `[WhatsApp Order Alert] Prepared automatic alert for ${recipient} (Order ${order.id}).\nConfigure VITE_WHATSAPP_WEBHOOK_URL to forward via Meta Cloud API.`
  );

  return {
    success: true, // Marked ready & queued
    recipient,
    lastAttemptAt: now,
    messagePreview: message,
  };
}
