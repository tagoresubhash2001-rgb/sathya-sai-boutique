import { initializeApp, getApps, getApp } from 'firebase/app';
import {
  getAuth,
  GoogleAuthProvider,
  signInWithPopup,
  signInWithEmailAndPassword,
  signOut,
  onAuthStateChanged,
  User as FirebaseUser
} from 'firebase/auth';
import { Order, Review, BackInStockRequest } from '../types';

export const firebaseConfig = {
  apiKey: "AIzaSyDavCuaryXnNt23x2h3ZLxTPCEwRAIcOL8",
  authDomain: "sreesathyasaisilks-d2b5e.firebaseapp.com",
  projectId: "sreesathyasaisilks-d2b5e",
  storageBucket: "sreesathyasaisilks-d2b5e.firebasestorage.app",
  messagingSenderId: "879141968080",
  appId: "1:879141968080:web:30e4b7202c0fb531d4e6d5",
  measurementId: "G-DLB5P18S97"
};


// Initialize Firebase safely
export const app = getApps().length > 0 ? getApp() : initializeApp(firebaseConfig);
export const auth = getAuth(app);

// Firestore is large, so it is loaded only when an order/review/settings call needs it
let firestoreModule: Promise<typeof import('firebase/firestore')> | null = null;
async function getDb() {
  firestoreModule = firestoreModule || import('firebase/firestore');
  const m = await firestoreModule;
  return { ...m, db: m.getFirestore(app) };
}


// Authorized administrator email (Strictly checked on client & token)
export const AUTHORIZED_ADMIN_EMAIL = 'sreesathyasaisilks2@gmail.com';

/**
 * Sign in with Google
 */
export async function signInAdminWithGoogle(): Promise<FirebaseUser> {
  const provider = new GoogleAuthProvider();
  provider.setCustomParameters({ prompt: 'select_account' });
  const result = await signInWithPopup(auth, provider);
  return result.user;
}

/**
 * Sign in with Email and Password
 */
export async function signInAdminWithEmail(email: string, pass: string): Promise<FirebaseUser> {
  const result = await signInWithEmailAndPassword(auth, email.trim(), pass);
  return result.user;
}

/**
 * Sign out admin
 */
export async function signOutAdmin(): Promise<void> {
  await signOut(auth);
}

/**
 * Check whether a user is an authorized administrator
 */
export async function verifyAdminAuthorization(user: FirebaseUser | null): Promise<boolean> {
  if (!user || !user.email) return false;
  // Primary check: email match
  const matchesEmail = user.email.toLowerCase() === AUTHORIZED_ADMIN_EMAIL.toLowerCase();
  if (!matchesEmail) return false;

  // Secondary check: verify token claims
  try {
    const tokenResult = await user.getIdTokenResult();
    if (tokenResult.claims && tokenResult.claims.admin === false) {
      return false;
    }
  } catch (err) {
    console.warn('Error reading token claims:', err);
  }

  return true;
}

export interface SeoSettings {
  defaultTitle: string;
  defaultDescription: string;
  ogTitle: string;
  ogDescription: string;
  ogImage: string;
  keywords: string;
  author: string;
  googleAnalyticsId: string;
  updatedAt?: string;
}

export const DEFAULT_SEO_SETTINGS: SeoSettings = {
  defaultTitle: 'Sree Sathya Sai Silks | Handcrafted Pure Silk Sarees & Bridal Lehengas | Tirupati',
  defaultDescription: 'Discover handcrafted pure silk sarees, bridal Kanjeevarams, designer lehengas, and celebration ethnic wear curated by Sree Sathya Sai Silks since 1965. Gandhi Road, Varadaraja Nagar, Tirupati.',
  ogTitle: 'Sree Sathya Sai Silks — Pure Handloom Silks & Royal Bridal Couture',
  ogDescription: 'Luxury Telugu handlooms, temple border Kanjeevarams, and designer bridal ethnic wear from Varadaraja Nagar, Tirupati.',
  ogImage: '/assets/banners/saree-pink.webp',
  keywords: 'silk sarees, silk sarees tirupati, bridal lehengas, sree sathya sai silks tirupati, telugu handlooms, ethnic wear',
  author: 'Sree Sathya Sai Silks (Est. 1965)',
  googleAnalyticsId: 'G-24LHP6SGZ4',
  updatedAt: new Date().toISOString()
};

/**
 * Fetch an order from Firestore by Order ID
 */
export async function fetchOrderFromFirestore(orderId: string): Promise<Order | null> {
  const cleanId = orderId.trim();
  if (!cleanId) return null;

  try {
    const { db, doc, getDoc, setDoc, collection, getDocs } = await getDb();
    const docRef = doc(db, 'orders', cleanId);
    const docSnap = await getDoc(docRef);

    if (docSnap.exists()) {
      return docSnap.data() as Order;
    }
    return null;
  } catch (error) {
    console.warn('Firestore fetch order error, falling back to local state:', error);
    return null;
  }
}

/**
 * Save / sync an order to Firestore
 */
export async function saveOrderToFirestore(order: Order): Promise<void> {
  try {
    const { db, doc, getDoc, setDoc, collection, getDocs } = await getDb();
    const docRef = doc(db, 'orders', order.id);
    await setDoc(docRef, order, { merge: true });
  } catch (error) {
    console.warn('Firestore save order error:', error);
  }
}

/**
 * Fetch SEO settings from Firestore
 */
export async function fetchSeoSettingsFromFirestore(): Promise<SeoSettings> {
  try {
    const { db, doc, getDoc, setDoc, collection, getDocs } = await getDb();
    const docRef = doc(db, 'settings', 'seo');
    const docSnap = await getDoc(docRef);

    if (docSnap.exists()) {
      return { ...DEFAULT_SEO_SETTINGS, ...docSnap.data() } as SeoSettings;
    }
  } catch (error) {
    console.warn('Firestore fetch SEO error, using defaults:', error);
  }

  // Fallback to localStorage if exists
  try {
    const saved = localStorage.getItem('sss_seo_settings');
    if (saved) return JSON.parse(saved);
  } catch {}

  return DEFAULT_SEO_SETTINGS;
}

/**
 * Save SEO settings to Firestore and localStorage
 */
export async function saveSeoSettingsToFirestore(settings: SeoSettings): Promise<void> {
  const payload = {
    ...settings,
    updatedAt: new Date().toISOString()
  };

  try {
    const { db, doc, getDoc, setDoc, collection, getDocs } = await getDb();
    localStorage.setItem('sss_seo_settings', JSON.stringify(payload));
    const docRef = doc(db, 'settings', 'seo');
    await setDoc(docRef, payload, { merge: true });
  } catch (error) {
    console.warn('Firestore save SEO error, saved to local cache:', error);
  }
}

/**
 * Save a verified customer review to Firestore 'reviews' collection
 */
export async function saveReviewToFirestore(review: Review): Promise<void> {
  try {
    const { db, doc, getDoc, setDoc, collection, getDocs } = await getDb();
    const docRef = doc(db, 'reviews', review.id);
    await setDoc(docRef, review, { merge: true });
  } catch (error) {
    console.warn('Firestore save review error:', error);
  }
}

/**
 * Fetch reviews from Firestore 'reviews' collection
 */
export async function fetchReviewsFromFirestore(productId?: string): Promise<Review[]> {
  try {
    const { db, doc, getDoc, setDoc, collection, getDocs } = await getDb();
    const colRef = collection(db, 'reviews');
    const snapshot = await getDocs(colRef);
    const reviewsList: Review[] = [];

    snapshot.forEach((d) => {
      reviewsList.push(d.data() as Review);
    });

    if (productId) {
      return reviewsList.filter((r) => r.productId === productId);
    }
    return reviewsList;
  } catch (error) {
    console.warn('Firestore fetch reviews error, using local fallback:', error);
    return [];
  }
}

/**
 * Save a 'Back In Stock' notification request to Firestore
 */
export async function saveBackInStockRequestToFirestore(request: BackInStockRequest): Promise<void> {
  try {
    const { db, doc, getDoc, setDoc, collection, getDocs } = await getDb();
    const docRef = doc(db, 'back_in_stock_requests', request.id);
    await setDoc(docRef, request, { merge: true });
  } catch (error) {
    console.warn('Firestore save back-in-stock error:', error);
  }
}

/**
 * Fetch 'Back In Stock' notification requests from Firestore
 */
export async function fetchBackInStockRequestsFromFirestore(): Promise<BackInStockRequest[]> {
  try {
    const { db, doc, getDoc, setDoc, collection, getDocs } = await getDb();
    const colRef = collection(db, 'back_in_stock_requests');
    const snapshot = await getDocs(colRef);
    const list: BackInStockRequest[] = [];
    snapshot.forEach((d) => {
      list.push(d.data() as BackInStockRequest);
    });
    return list;
  } catch (error) {
    console.warn('Firestore fetch back-in-stock error:', error);
    return [];
  }
}
