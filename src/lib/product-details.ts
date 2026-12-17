import type { Product } from './data';
import { formatPriceDH } from './format-price';

export function productBrand(product: Product) {
  const brand = product.vendor?.trim();
  return brand && brand !== '-' ? brand : undefined;
}

// Only quote a comparison price for a single, unambiguous retail volume.
// Exclude sets, concentrations, variants and multiple measurements.
export function productVolume(product: Pick<Product, 'title' | 'nameFr' | 'variants' | 'price'>) {
  const name = product.nameFr || product.title;
  if (product.variants?.length || !Number.isFinite(product.price) || product.price <= 0 ||
      /[+/%*×]|\b(?:pack|lot|coffret|duo|kit|offert|gratuit|unidose|ampoules?)\b|\d\s*x|x\s*\d/i.test(name)) return;
  const match = /^[^0-9]*?\b(\d{1,4})\s*ml\s*$/i.exec(name);
  if (!match) return;
  const ml = Number(match[1]);
  if (ml < 5 || ml > 2000) return;
  return { ml, per100: product.price * 100 / ml };
}

export function productSummary(product: Product) {
  const description = product.description?.trim();
  if (description) return description;
  const name = (product.nameFr || product.title).trim();
  const brand = productBrand(product);
  const label = brand && !name.toLowerCase().includes(brand.toLowerCase()) ? `${name} (${brand})` : name;
  const stock = Number(product.stock) > 0 ? 'En stock' : 'Rupture de stock';
  const sku = product.sku ? ` Réf. ${product.sku}.` : '';
  return `${label} à ${formatPriceDH(product.price)} chez Para Divine au Maroc. ${stock}.${sku}`;
}
