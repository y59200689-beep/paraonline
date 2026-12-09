import { beforeEach, expect, it, vi } from 'vitest';

vi.mock('@/lib/get-storewide-promotion', () => ({ getStorewidePromotion: async () => 0 }));

const state = vi.hoisted(() => ({
  rows: [] as Record<string, any>[],
  reviews: {} as Record<string, { rating: number; reviews: number }>,
  queries: 0,
  error: null as { code: string; message: string } | null,
}));
vi.mock('@/lib/public-review-stats', () => ({ getPublicReviewStats: async () => state.reviews }));
vi.mock('@/lib/supabase', () => ({ supabaseAdmin: { from: () => {
  state.queries++;
  let rows = [...state.rows];
  let start = 0, end = Infinity;
  const query = {
    select() { return this; },
    eq(key: string, value: unknown) { rows = rows.filter(row => row[key] === value); return this; },
    gt(key: string, value: number) { rows = rows.filter(row => row[key] != null && row[key] > value); return this; },
    in(key: string, values: unknown[]) { rows = rows.filter(row => values.includes(row[key])); return this; },
    not(key: string, _operator: string, value: string) {
      const values = value.slice(1, -1).split(',');
      rows = rows.filter(row => !values.includes(String(row[key])));
      return this;
    },
    filter(key: string, _operator: string, value: string) {
      rows = rows.filter(row => String(row[key]).toLowerCase().includes(value.slice(1, -1).toLowerCase()));
      return this;
    },
    order() { return this; },
    range(from: number, to: number) { start = from; end = to; return this; },
    then(resolve: (value: unknown) => unknown) { return Promise.resolve({ data: state.error ? null : rows.slice(start, end + 1), count: state.error ? null : rows.length, error: state.error }).then(resolve); },
  };
  return query;
} } }));

import { GET } from '../app/api/products/route';

beforeEach(() => {
  state.queries = 0;
  state.error = null;
  state.reviews = {};
  state.rows = [0, -1, null, 3, 5].map((stock, index) => ({ id: index + 1, title: `Product ${index}`, stock, status: 'live', category: 'visage', price: 20 }));
  state.rows.push({ id: 6, title: 'Draft', stock: 10, status: 'draft' });
});

it('fills the homepage page from positive-stock live products before pagination', async () => {
  const response = await GET(new Request('http://localhost/api/products?inStock=true&limit=2'));
  const body = await response.json();
  expect(body.products.map((product: { id: number }) => product.id)).toEqual([4, 5]);
  expect(body.pagination.total).toBe(2);
});

it('excludes unavailable and draft pinned products and disables stale caching', async () => {
  const response = await GET(new Request('http://localhost/api/products?inStock=true&ids=1,2,3,4,5,6'));
  expect((await response.json()).products.map((product: { id: number }) => product.id)).toEqual([4, 5]);
  expect(response.headers.get('Cache-Control')).toContain('no-store');
});

it('does not fall back to unavailable products when none are in stock', async () => {
  state.rows = state.rows.filter(row => row.stock == null || row.stock <= 0);
  const response = await GET(new Request('http://localhost/api/products?inStock=true'));
  expect((await response.json()).products).toEqual([]);
  expect(state.queries).toBe(1);
});

it('keeps unavailable products in ordinary catalog requests', async () => {
  const response = await GET(new Request('http://localhost/api/products'));
  expect((await response.json()).products).toHaveLength(5);
});

it('replaces sold-out pins in order, reserves in-stock pins, and restores an original after restock', async () => {
  state.rows = [
    { id: 1, vendor: 'La Roche-Posay', stock: 0, category: 'solaire' },
    { id: 2, vendor: 'LA ROCHE POSAY', stock: 3, category: 'solaire' },
    { id: 3, vendor: 'La Roche Posay', stock: null, category: 'visage' },
    { id: 4, vendor: 'La Roche Posay', stock: 10, category: 'visage' },
    { id: 5, vendor: 'LA ROCHE POSAY', stock: 2, category: 'solaire' },
    { id: 6, vendor: 'La Roche Posay Lab', stock: 15, category: 'solaire' },
    { id: 7, vendor: 'Other brand', stock: 0, category: 'solaire' },
    { id: 8, vendor: 'La Roche Posay', stock: 25, category: 'solaire', status: 'draft' },
  ].map(row => ({ title: 'Product', status: 'live', price: 20, ...row }));

  const request = new Request('http://localhost/api/products?homepageSelection=featured&ids=1,3,2,7,1');
  const first = await GET(request);
  expect((await first.json()).products.map((product: { id: number }) => product.id)).toEqual([5, 4, 2]);
  expect(first.headers.get('Cache-Control')).toContain('no-store');

  state.rows[0].stock = 1;
  const afterRestock = await GET(request);
  expect((await afterRestock.json()).products.map((product: { id: number }) => product.id)).toEqual([1, 4, 2]);
});

it('honors best-seller exclusions while leaving a sold-out pin without a same-brand replacement hidden', async () => {
  state.rows[0].vendor = 'Brand A';
  state.rows[1].vendor = 'Brand B';
  state.rows[3].vendor = 'Brand A';
  state.rows[4].vendor = 'Brand B';
  state.rows.push({ id: 7, vendor: 'Other brand', stock: 2, status: 'live', category: 'visage', price: 20 });

  const response = await GET(new Request('http://localhost/api/products?homepageSelection=best-sellers&ids=1,2&excludeIds=4'));
  expect((await response.json()).products.map((product: { id: number }) => product.id)).toEqual([5, 7]);
});

it('keeps approved-review eligibility for top-rated pins and their substitutes', async () => {
  state.rows.forEach(row => { row.vendor = 'Brand A'; });
  state.reviews = { 1: { rating: 4.5, reviews: 2 }, 5: { rating: 5, reviews: 1 } };

  for (const ids of ['', '&ids=1,4']) {
    const response = await GET(new Request(`http://localhost/api/products?homepageSelection=top-rated${ids}`));
    expect((await response.json()).products).toEqual([expect.objectContaining({ id: 5, rating: 5, reviews: 1 })]);
  }
});

it('keeps routine replacements in the same step', async () => {
  state.rows.forEach(row => { row.vendor = 'Brand A'; });
  state.rows[3].title = 'Crème hydratante';
  state.rows[4].title = 'Écran solaire SPF 50';

  const response = await GET(new Request('http://localhost/api/products?homepageSelection=protect&ids=1'));
  expect((await response.json()).products.map((product: { id: number }) => product.id)).toEqual([5]);
});

it('returns a generic server error instead of exposing database failure details', async () => {
  const logError = vi.spyOn(console, 'error').mockImplementation(() => undefined);
  state.error = { code: 'XX000', message: 'private database connection detail' };

  const response = await GET(new Request('http://localhost/api/products'));
  const body = await response.json();

  expect(response.status).toBe(500);
  expect(body.error).toBe('Server error');
  expect(JSON.stringify(body)).not.toContain('private database connection detail');
  logError.mockRestore();
});
