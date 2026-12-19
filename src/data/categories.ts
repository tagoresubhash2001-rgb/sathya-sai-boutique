import { Category } from '../types';
import seedCatalog from './seedCatalog.json';

// Authoritative real categories mapped from genuine WooCommerce catalogue
export const INITIAL_CATEGORIES: Category[] = seedCatalog.categories as Category[];
