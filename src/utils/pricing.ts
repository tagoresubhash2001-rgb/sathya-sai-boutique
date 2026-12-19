/**
 * Authoritative Canonical Pricing & Shipping Calculation for Sree Sathya Sai Silks
 *
 * Mandatory Business Rules:
 * - Merchandise subtotal strictly BELOW ₹1,999: Shipping fee = ₹99
 * - Merchandise subtotal EQUAL TO or ABOVE ₹1,999: Free Shipping (₹0)
 * - Merchandise subtotal is calculated after applicable product/coupon discounts
 *   and before shipping fee.
 *
 * Examples:
 *   ₹1,855 + ₹99 = ₹1,954
 *   ₹1,998 + ₹99 = ₹2,097
 *   ₹1,999 + ₹0  = ₹1,999
 *   ₹2,500 + ₹0  = ₹2,500
 */

export const FREE_SHIPPING_THRESHOLD = 1999;
export const STANDARD_SHIPPING_FEE = 99;

export interface PriceSummary {
  subtotal: number;
  discountAmount: number;
  merchandiseTotal: number;
  shippingFee: number;
  finalTotal: number;
  freeShippingEligible: boolean;
  amountNeededForFreeShipping: number;
}

export function calculateOrderPricing(
  subtotal: number,
  discountAmount: number = 0
): PriceSummary {
  // Ensure non-negative numbers rounded to 2 decimal places
  const cleanSubtotal = Math.max(0, Math.round(Number(subtotal || 0) * 100) / 100);
  const cleanDiscount = Math.max(0, Math.min(cleanSubtotal, Math.round(Number(discountAmount || 0) * 100) / 100));
  const merchandiseTotal = Math.max(0, Math.round((cleanSubtotal - cleanDiscount) * 100) / 100);

  // Exact threshold comparison: subtotal after discount >= 1999 (or 0 when empty)
  const freeShippingEligible = merchandiseTotal >= FREE_SHIPPING_THRESHOLD || merchandiseTotal === 0;
  const shippingFee = freeShippingEligible ? 0 : STANDARD_SHIPPING_FEE;
  const finalTotal = Math.round((merchandiseTotal + shippingFee) * 100) / 100;
  const amountNeededForFreeShipping = freeShippingEligible
    ? 0
    : Math.max(0, Math.round((FREE_SHIPPING_THRESHOLD - merchandiseTotal) * 100) / 100);

  return {
    subtotal: cleanSubtotal,
    discountAmount: cleanDiscount,
    merchandiseTotal,
    shippingFee,
    finalTotal,
    freeShippingEligible,
    amountNeededForFreeShipping,
  };
}
