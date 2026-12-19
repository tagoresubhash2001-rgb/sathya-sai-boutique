import { Product, Coupon, CustomerEnquiry } from '../types';
import seedCatalog from './seedCatalog.json';

// Product catalogue (add Sree Sathya Sai Silks products here or via the admin dashboard)
export const INITIAL_PRODUCTS: Product[] = (seedCatalog.products as any[]).filter((p) => !p.isDraft) as Product[];

export const AVAILABLE_COUPONS: Coupon[] = [
  {
    code: 'SSSFIRST',
    discountType: 'percentage',
    discountValue: 10,
    minOrderValue: 2499,
    description: '10% off on your first boutique ethnic order above ₹2,499'
  },
  {
    code: 'FESTIVE500',
    discountType: 'fixed',
    discountValue: 500,
    minOrderValue: 4999,
    description: 'Flat ₹500 off on festive and celebration collections above ₹4,999'
  },
  {
    code: 'BRIDAL1000',
    discountType: 'fixed',
    discountValue: 1000,
    minOrderValue: 9999,
    description: 'Flat ₹1,000 off on premium handlooms & bridal attire above ₹9,999'
  }
];

export const INITIAL_REVIEWS: any[] = [];

export const INITIAL_ENQUIRIES: CustomerEnquiry[] = [];
