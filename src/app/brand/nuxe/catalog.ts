import 'server-only';

import { getStorewidePromotion } from '@/lib/get-storewide-promotion';
import { mapProduct } from '@/lib/map-catalog-product';
import { getProductImageSources } from '@/lib/public-images';
import { applyStorewidePromotion } from '@/lib/storewide-promotion';
import { supabaseAdmin } from '@/lib/supabase-server';
import type { Product } from '@/lib/data';

export type PackCategory = 'care' | 'hair' | 'fragrance' | 'men';

export type NuxePack = {
  product: Product;
  category: PackCategory;
  discount: number;
};

type PackPresentation = { name: string; contents?: string; category: PackCategory; source: string };

// Display names and pack contents from the corresponding catalogue listings.
const featuredPacks = new Map<number, PackPresentation>([
  [3705, { name: 'L’Infiniment Glow', contents: 'Deux Huiles Prodigieuses® et un soin lèvres', category: 'care', source: '3264680044779.webp' }],
  [3706, { name: 'L’Infiniment Glow en Rose', contents: 'Huile pailletée, sérum lèvres et cracker Prodigieux®', category: 'care', source: 'Nuxe-Coffret-Linfiniment-Glow-En-Rose-florale.webp' }],
  [3702, { name: 'Hair Prodigieux®', contents: 'Shampooing, démêlant et masque', category: 'hair', source: 'OIP-13.webp' }],
  [3698, { name: 'Rose à l’Infini', contents: 'Huile Prodigieuse® Florale, eau micellaire et baume lèvres', category: 'care', source: 'nuxe-coffret-rose-a-linfini-huile-prodigieuse-florale-50ml-very-rose-eau-micellaire-apaisante-3-en-1-100ml-very-rose-baume-levres-a-la-rose-15gr-boticinal-1.webp' }],
  [3704, { name: 'Les Iconiques', contents: 'Huile Prodigieuse®, shampooing et baume lèvres', category: 'care', source: 'Nuxelesiconic_1600x.webp' }],
  [3693, { name: 'Fragrance Iconique', category: 'fragrance', source: 'OIP-12.webp' }],
  [3700, { name: 'NUXE Men · Exclusivement Lui', contents: 'Gel hydratant, déodorant et gel douche', category: 'men', source: 'nuxe-men-coffret-exclusivement-lui-3-soins.webp' }],
  [3701, { name: 'Merveillance Lift', contents: 'Soin contour des yeux, crème de nuit et crème effet poudré', category: 'care', source: '199580-2.jpg' }],
  [3695, { name: 'Les Iconiques · Le Trio', contents: 'Huile Florale, Crème Fraîche de Beauté® et baume lèvres', category: 'care', source: '6e819af0-c1c0-4eec-ac00-e8fbecfe0a43.webp' }],
]);

const packName = /\b(?:coffrets?|gift\s?sets?|packs?|duos?|trios?|trousses?|bundles?)\b/i;
const databasePackTerms = ['coffret', 'gift set', 'giftset', 'pack', 'duo', 'trio', 'trousse', 'bundle'];
const packFilter = ['title', 'name_fr', 'name']
  .flatMap((column) => databasePackTerms.map((term) => `${column}.ilike.%${term}%`))
  .join(',');

function categoryFor(product: Product): PackCategory {
  const title = `${product.title} ${product.category}`;
  if (/\b(men|hommes?)\b/i.test(title)) return 'men';
  if (/\b(hair|cheveux|capillaire)\b/i.test(title)) return 'hair';
  if (/\b(fragrance|parfum)\b/i.test(title)) return 'fragrance';
  return 'care';
}

export async function getNuxePacks(): Promise<NuxePack[]> {
  const [{ data, error }, promotion] = await Promise.all([
    supabaseAdmin.from('products')
      .select('id,title,name,name_fr,vendor,image,images,price,compare_price,stock,sku,status,category,categories,tags,points,description,ingredients,usage,rating,reviews')
      .eq('status', 'live')
      .filter('vendor', 'ilike', 'nuxe')
      .gt('stock', 0)
      .or(packFilter)
      .order('id'),
    getStorewidePromotion(),
  ]);
  if (error) throw error;

  const rows: Record<string, unknown>[] = data ?? [];
  const products = rows.map(mapProduct).filter((product) =>
    Number.isFinite(product.price) && product.price > 0 &&
    [product.title, product.nameFr, product.name].some((name) => name && packName.test(name)));
  const byId = new Map(products.map((product) => [product.id, product]));
  const orderedIds = new Set([...featuredPacks.keys(), ...byId.keys()]);

  return [...orderedIds].flatMap((id) => {
    const original = byId.get(id);
    if (!original) return [];

    const product = applyStorewidePromotion(original, promotion);
    const presentation = featuredPacks.get(id);
    const [catalogImage] = getProductImageSources(product.image, product.images);
    const image = presentation && catalogImage?.endsWith(`/${presentation.source}`)
      ? `/images/nuxe/${id}.webp`
      : product.image;
    const discount = product.comparePrice > product.price && Number.isFinite(product.comparePrice)
      ? Math.floor((1 - product.price / product.comparePrice) * 100)
      : 0;

    return [{
      product: {
        ...product,
        image,
        nameFr: presentation ? `Coffret ${presentation.name}` : product.nameFr,
        description: product.description || presentation?.contents || '',
      },
      category: presentation?.category ?? categoryFor(product),
      discount,
    }];
  });
}
