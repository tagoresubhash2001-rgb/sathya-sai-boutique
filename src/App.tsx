import React from 'react';
import { BulkUploadPage } from './pages/BulkUploadPage';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { CartProvider, useCart } from './context/CartContext';
import { ScrollToTop } from './components/ScrollToTop';
import { Navbar } from './components/Navbar';
import { Footer } from './components/Footer';
import { HomePage } from './pages/HomePage';
import { ShopPage } from './pages/ShopPage';
import { AboutPage } from './pages/AboutPage';
import { ContactPage } from './pages/ContactPage';
import { ProductDetailPage } from './pages/ProductDetailPage';

// Modals & Overlays
import { ProductModal } from './components/ProductModal';
import { CartDrawer } from './components/CartDrawer';
import { CheckoutModal } from './components/CheckoutModal';
import { WishlistModal } from './components/WishlistModal';
import { SearchModal } from './components/SearchModal';
import { OrderTrackingModal } from './components/OrderTrackingModal';
import { EnquiryModal } from './components/EnquiryModal';
import { AccountModal } from './components/AccountModal';
import { ToastContainer } from './components/ToastContainer';
import { FloatingWhatsAppButton } from './components/FloatingWhatsAppButton';
import { AdminDashboard } from './components/admin/AdminDashboard';

import { ShippingPolicyPage } from './pages/ShippingPolicyPage';
import { ReturnRefundPolicyPage } from './pages/ReturnRefundPolicyPage';
import { PrivacyPolicyPage } from './pages/PrivacyPolicyPage';
import { TermsConditionsPage } from './pages/TermsConditionsPage';
import { PaymentCallbackPage } from './pages/PaymentCallbackPage';

const AdminRouteWrapper: React.FC = () => {
  return (
    <div className="min-h-screen bg-[#F5F4F0]">
      <AdminDashboard />
      <ToastContainer />
    </div>
  );
};

const StorefrontLayout: React.FC = () => {
  return (
    <div className="min-h-screen bg-[#FAF9F5] text-stone-900 flex flex-col justify-between selection:bg-[#E8D8C4] selection:text-stone-900">
      {/* 1. Header with Sree Sathya Sai Silks Logo, Home & Shop Links, Profile, Wishlist, Cart & Search */}
      <Navbar />

      {/* 2. Multi-Page Routes */}
      <main className="flex-1">
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/shop" element={<ShopPage />} />
          <Route path="/about-us" element={<AboutPage />} />
          <Route path="/contact-us" element={<ContactPage />} />
          <Route path="/product/:slug" element={<ProductDetailPage />} />
          <Route path="/shipping-policy" element={<ShippingPolicyPage />} />
          <Route path="/return-refund-policy" element={<ReturnRefundPolicyPage />} />
          <Route path="/privacy-policy" element={<PrivacyPolicyPage />} />
          <Route path="/terms-conditions" element={<TermsConditionsPage />} />
          <Route path="/payment-callback" element={<PaymentCallbackPage />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>

      {/* 3. Newsletter & Multi-Column Footer with Brand Story & Store Links */}
      <Footer />

      {/* Modals & Overlays (Persist seamlessly across storefront routes) */}
      <ProductModal />
      <CartDrawer />
      <CheckoutModal />
      <WishlistModal />
      <SearchModal />
      <OrderTrackingModal />
      <EnquiryModal />
      <AccountModal />
      <ToastContainer />
      <FloatingWhatsAppButton />
    </div>
  );
};

export default function App() {
  return (
    <BrowserRouter>
      <ScrollToTop />
      <CartProvider>
        <Routes>
          <Route path="/bulk-upload/:token" element={<BulkUploadPage />} />
          <Route path="/admin" element={<AdminRouteWrapper />} />
          <Route path="/admin/login" element={<AdminRouteWrapper />} />
          <Route path="/*" element={<StorefrontLayout />} />
        </Routes>
      </CartProvider>
    </BrowserRouter>
  );
}
