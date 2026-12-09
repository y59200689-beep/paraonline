import { normalizeCatalogCategoryId } from '@/lib/catalog-categories';
import type { Product } from '@/lib/data';
import { enrichProductMetadata, type RoutineRole } from '@/lib/product-recommendation-metadata';

export type HomepageSelection = 'featured' | 'best-sellers' | 'top-rated' | 'cleanse' | 'treat' | 'protect';

const routineRoles: Record<'cleanse' | 'treat' | 'protect', RoutineRole[]> = {
  cleanse: ['cleanser', 'makeup_remover'],
  treat: ['treatment', 'spot_treatment', 'moisturizer'],
  protect: ['sunscreen'],
};

export function homepageSelectionMode(value: string | null): HomepageSelection | undefined {
  switch (value) {
    case 'featured':
    case 'best-sellers':
    case 'top-rated':
    case 'cleanse':
    case 'treat':
    case 'protect':
      return value;
  }
}

export function homepageProductIds(value: string | null, limit: number) {
  return [...new Set((value || '').split(',').map(Number).filter(id => Number.isSafeInteger(id) && id > 0))].slice(0, limit);
}

export const isHomepageProductAvailable = (product: Pick<Product, 'stock' | 'status'>) =>
  product.status !== 'draft' && (product.stock ?? 0) > 0;

export const homepageBrandKey = (vendor: string | null | undefined) => (vendor || '')
  .normalize('NFKD')
  .toLowerCase()
  .replace(/[^\p{L}\p{N}]/gu, '');

// Use a searchable part of the vendor name so casing, punctuation and spacing
// changes in imports can match. Check the full brand key before using a row.
export function homepageBrandSearchTerm(vendor: string) {
  const name = vendor.normalize('NFC');
  const parts = name.match(/[a-z0-9]+/gi) || name.match(/[\p{L}\p{N}]+/gu) || [];
  return parts.sort((a, b) => b.length - a.length)[0] || '';
}

function categories(product: Product) {
  return [product.category, ...(product.categories || [])]
    .map(category => normalizeCatalogCategoryId(category || ''))
    .filter(Boolean);
}

function matchesRoutineStep(product: Product, mode: HomepageSelection) {
  if (mode !== 'cleanse' && mode !== 'treat' && mode !== 'protect') return true;
  const roles = enrichProductMetadata({
    title: product.title,
    name: product.name,
    nameFr: product.nameFr,
    category: product.category,
    categories: product.categories,
    routineRoles: product.routineRoles,
  }).routineRoles;
  if (mode === 'treat' && roles.some(role => role === 'sunscreen' || routineRoles.cleanse.includes(role))) return false;
  return roles.some(role => routineRoles[mode].includes(role));
}

export function selectHomepageProductSlots(pinned: Product[], candidates: Product[], mode: HomepageSelection) {
  const usedIds = new Set(pinned.map(product => product.id));
  const available = candidates.filter(product => isHomepageProductAvailable(product) && matchesRoutineStep(product, mode));

  return pinned.flatMap(product => {
    if (isHomepageProductAvailable(product)) return [product];
    const brand = homepageBrandKey(product.vendor);
    if (!brand) return [];

    const alternatives = available.filter(candidate =>
      !usedIds.has(candidate.id) && homepageBrandKey(candidate.vendor) === brand);
    const originalCategories = new Set(categories(product));
    const replacement = alternatives.find(candidate => categories(candidate).some(category => originalCategories.has(category)))
      ?? alternatives[0];
    if (!replacement) return [];

    usedIds.add(replacement.id);
    return [replacement];
  });
}
