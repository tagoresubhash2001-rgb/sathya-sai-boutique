import { useEffect, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { fetchSeoSettingsFromFirestore, DEFAULT_SEO_SETTINGS, SeoSettings } from '../services/firebase';

interface SEOProps {
  title?: string;
  description?: string;
  ogTitle?: string;
  ogDescription?: string;
  ogImage?: string;
}

const ROUTE_SEO: Record<string, { title: string; description: string }> = {
  '/': {
    title: 'Sree Sathya Sai Silks | Handcrafted Indian Ethnic Wear, Sarees & Lehengas, Tirupati',
    description:
      'Curated bridal Kanjeevarams, designer lehengas, festive anarkalis & traditional ethnic wear from Sree Sathya Sai Silks, Gandhi Road, Varadaraja Nagar, Tirupati.',
  },
  '/shop': {
    title: 'Shop All Collections | Sarees, Lehengas, Kurtis & Ethnic Wear - Sree Sathya Sai Silks',
    description:
      'Explore our complete catalogue of women\'s ethnic fashion, handcrafted pure silk sarees, bridal lehengas, and festive wear with express delivery.',
  },
  '/about-us': {
    title: 'About Us | Heritage Since 1965 - Sree Sathya Sai Silks Tirupati',
    description:
      'Learn the story of Sree Sathya Sai Silks in Varadaraja Nagar, Tirupati — serving families since 1965. Our mission, vision, values, and dedication to women\'s traditional fashion.',
  },
  '/contact-us': {
    title: 'Contact Us & Showroom Location | Varadaraja Nagar Tirupati - Sree Sathya Sai Silks',
    description:
      'Get in touch with Sree Sathya Sai Silks. Located Gandhi Road, Varadaraja Nagar, Tirupati. Call 077806 68564 for boutique consultations, bridal enquiries, and video shopping.',
  },
};

export const useSEO = (customSEO?: SEOProps) => {
  const { pathname } = useLocation();
  const [globalSeo, setGlobalSeo] = useState<SeoSettings>(() => {
    try {
      const saved = localStorage.getItem('sss_seo_settings');
      return saved ? JSON.parse(saved) : DEFAULT_SEO_SETTINGS;
    } catch {
      return DEFAULT_SEO_SETTINGS;
    }
  });

  // Fetch latest SEO settings from Firestore
  useEffect(() => {
    fetchSeoSettingsFromFirestore().then((settings) => {
      setGlobalSeo(settings);
    });
  }, []);

  useEffect(() => {
    const routeConfig = ROUTE_SEO[pathname];
    const baseDefaultTitle = globalSeo.defaultTitle || DEFAULT_SEO_SETTINGS.defaultTitle;
    const baseDefaultDesc = globalSeo.defaultDescription || DEFAULT_SEO_SETTINGS.defaultDescription;

    const title = customSEO?.title || (pathname === '/' ? baseDefaultTitle : routeConfig?.title) || baseDefaultTitle;
    const description = customSEO?.description || (pathname === '/' ? baseDefaultDesc : routeConfig?.description) || baseDefaultDesc;
    const ogTitle = customSEO?.ogTitle || (pathname === '/' ? globalSeo.ogTitle : title) || title;
    const ogDescription = customSEO?.ogDescription || (pathname === '/' ? globalSeo.ogDescription : description) || description;
    const ogImage = customSEO?.ogImage || globalSeo.ogImage || DEFAULT_SEO_SETTINGS.ogImage;

    // 1. Update Document Title
    document.title = title;

    // 2. Helper to set or create meta tag
    const setMetaTag = (selector: string, attrName: string, attrValue: string, content: string) => {
      let tag = document.querySelector(selector) as HTMLMetaElement | null;
      if (!tag) {
        tag = document.createElement('meta');
        tag.setAttribute(attrName, attrValue);
        document.head.appendChild(tag);
      }
      tag.setAttribute('content', content);
    };

    setMetaTag('meta[name="description"]', 'name', 'description', description);
    setMetaTag('meta[property="og:title"]', 'property', 'og:title', ogTitle);
    setMetaTag('meta[property="og:description"]', 'property', 'og:description', ogDescription);
    setMetaTag('meta[property="og:image"]', 'property', 'og:image', ogImage);
    setMetaTag('meta[name="twitter:title"]', 'name', 'twitter:title', ogTitle);
    setMetaTag('meta[name="twitter:description"]', 'name', 'twitter:description', ogDescription);
    setMetaTag('meta[name="twitter:image"]', 'name', 'twitter:image', ogImage);

    if (globalSeo.keywords) {
      setMetaTag('meta[name="keywords"]', 'name', 'keywords', globalSeo.keywords);
    }
    if (globalSeo.author) {
      setMetaTag('meta[name="author"]', 'name', 'author', globalSeo.author);
    }
  }, [
    pathname,
    customSEO?.title,
    customSEO?.description,
    customSEO?.ogTitle,
    customSEO?.ogDescription,
    customSEO?.ogImage,
    globalSeo
  ]);
};
