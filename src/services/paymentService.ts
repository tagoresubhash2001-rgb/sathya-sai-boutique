import { PhonePePaymentRecord } from '../types';

export interface PaymentInitiationResult {
  success: boolean;
  merchantOrderId?: string;
  orderId?: string;
  amount?: number;
  phonePeTransactionId?: string;
  redirectUrl?: string;
  paymentState?: 'CREATED' | 'PENDING' | 'SUCCESS' | 'FAILED';
  error?: string;
}

export interface PaymentVerificationResult {
  success: boolean;
  state: 'CREATED' | 'PENDING' | 'SUCCESS' | 'FAILED' | 'CANCELLED' | 'EXPIRED';
  merchantOrderId: string;
  orderId: string;
  amount: number;
  utr?: string;
  phonePeTransactionId?: string;
  paymentMode?: string;
  error?: string;
}

// Target API URL (supports custom VITE_API_URL or defaults to origin or local server)
const API_BASE_URL =
  (import.meta.env.VITE_API_URL as string) ||
  (typeof window !== 'undefined' ? window.location.origin : 'http://localhost:3001');

/**
 * Initiate a Razorpay hosted payment (Payment Link)
 * Returns redirectUrl pointing to the Razorpay hosted checkout page
 */
export async function initiateOnlinePayment(params: {
  orderId: string;
  amount: number;
  customerName: string;
  customerPhone: string;
  customerEmail?: string;
}): Promise<PaymentInitiationResult> {
  const { orderId, amount, customerName, customerPhone, customerEmail } = params;

  try {
    const response = await fetch(`${API_BASE_URL}/api/payment/create`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        orderId,
        amount,
        customerName,
        customerPhone,
        customerEmail,
      }),
    });

    const contentType = response.headers.get('content-type') || '';
    if (contentType.includes('text/html')) {
      return {
        success: false,
        error:
          'Payment gateway backend endpoint returned static HTML instead of JSON. Ensure the payment API server is active and VITE_API_URL is configured.',
      };
    }

    const data = await response.json().catch(() => ({}));

    if (response.ok && data.success && data.redirectUrl) {
      return {
        success: true,
        merchantOrderId: data.merchantOrderId,
        orderId: data.orderId || orderId,
        amount: data.amount || amount,
        phonePeTransactionId: data.phonePeTransactionId,
        redirectUrl: data.redirectUrl,
        paymentState: 'PENDING',
      };
    } else {
      const errorMsg =
        data.error ||
        data.details ||
        data.message ||
        (!response.ok
          ? `Payment initiation failed with HTTP ${response.status}`
          : 'Payment gateway response was missing checkout URL');
      return {
        success: false,
        error: errorMsg,
      };
    }
  } catch (err: any) {
    console.error('[Payment Service Error]:', err);
    return {
      success: false,
      error: err.message || 'Unable to connect to payment server. Please check connection and retry.',
    };
  }
}

/**
 * Verify status of an ongoing transaction with the backend server (Razorpay status query)
 */
export async function verifyOnlinePayment(
  merchantOrderId: string
): Promise<PaymentVerificationResult> {
  try {
    const response = await fetch(
      `${API_BASE_URL}/api/payment/verify/${encodeURIComponent(merchantOrderId)}`,
      {
        headers: {
          'Cache-Control': 'no-cache',
        },
      }
    );

    const contentType = response.headers.get('content-type') || '';
    if (contentType.includes('text/html')) {
      return {
        success: false,
        state: 'PENDING',
        merchantOrderId,
        orderId: '',
        amount: 0,
        error: 'Payment verify endpoint returned static HTML instead of JSON.',
      };
    }

    const data = await response.json().catch(() => ({}));

    if (response.ok && data.success) {
      return {
        success: true,
        state: data.state || 'PENDING',
        merchantOrderId: data.merchantOrderId || merchantOrderId,
        orderId: data.orderId || '',
        amount: data.amount || 0,
        utr: data.utr,
        phonePeTransactionId: data.phonePeTransactionId,
        paymentMode: data.paymentMode,
      };
    } else {
      return {
        success: false,
        state: 'FAILED',
        merchantOrderId,
        orderId: '',
        amount: 0,
        error: data.error || `Verification failed with HTTP ${response.status}`,
      };
    }
  } catch (err: any) {
    console.error('[Payment Verify Error]:', err);
    return {
      success: false,
      state: 'PENDING',
      merchantOrderId,
      orderId: '',
      amount: 0,
      error: err.message,
    };
  }
}
