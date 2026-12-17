vi.mock('@/lib/get-storewide-promotion', () => ({ getStorewidePromotion: async () => 15 }));
vi.mock('@/lib/public-review-stats', () => ({ getPublicReviewStats: async () => ({}) }));
import { beforeEach, describe, expect, it, vi } from 'vitest';
const state = vi.hoisted(() => ({ data: null as Record<string, unknown> | null, error: null as unknown, reject: false, missing: 0 }));
vi.mock('@/lib/supabase', () => ({ supabaseAdmin: { from: () => {
  const q: Record<string, unknown> = {};
  const filters: Array<[string, unknown]> = [];
  q.select = () => q;
  q.eq = (column: string, value: unknown) => { filters.push([column, value]); return q; };
  q.gt = q.lt = q.order = () => q;
  q.limit = async () => ({ data: [{ id: 2, title: 'Related', vendor: 'Preview', price: 100, category: 'visage', stock: 5, status: 'live', buying_cost: 42 }], error: null });
  q.maybeSingle = () => state.reject ? Promise.reject(new Error('private network details')) : Promise.resolve({
    data: state.data && filters.every(([column, value]) => state.data![column] === value) ? state.data : null,
    error: state.error,
  });
  return q;
} } }));
vi.mock('next/navigation', () => ({ notFound: () => { state.missing++; throw new Error('NEXT_NOT_FOUND'); } }));
vi.mock('../app/products/[id]/ProductDetailClient', () => ({ default: () => null }));
import ProductPage, { generateMetadata } from '../app/products/[id]/page';
const request = () => ({ params: Promise.resolve({ id: '1' }) });
beforeEach(() => { state.data = { id: 1, title: 'Preview', vendor: 'Preview', price: 100, category: 'visage', stock: 5, status: 'live' }; state.error = null; state.reject = false; state.missing = 0; });
describe('product detail database boundary', () => {
  it('renders an existing product', async () => { await expect(ProductPage(request())).resolves.toBeDefined(); expect(state.missing).toBe(0); });
  it('supplies related products at render time with storefront prices', async () => {
    const output = await ProductPage(request());
    const related = output.props.children[1].props.relatedProducts;
    expect(related[0]).toMatchObject({ id: 2, price: 85 });
    expect(related[0]).not.toHaveProperty('buyingCost');
  });
  it('returns notFound only for a confirmed missing row', async () => { state.data = null; await expect(ProductPage(request())).rejects.toThrow('NEXT_NOT_FOUND'); expect(state.missing).toBe(1); });
  it('does not expose a draft through privileged product reads', async () => {
    state.data = { ...state.data, status: 'draft' };
    await expect(ProductPage(request())).rejects.toThrow('NEXT_NOT_FOUND');
    expect(state.missing).toBe(1);
  });
  it.each(['42501', 'PGRST301', 'XX000'])('propagates %s as a generic server error', async code => { state.data = null; state.error = { code, message: 'private database details' }; await expect(ProductPage(request())).rejects.toThrow('Unable to load product.'); expect(state.missing).toBe(0); });
  it('propagates network outages rather than falling back to static products', async () => { state.reject = true; await expect(ProductPage(request())).rejects.toThrow('Unable to load product.'); expect(state.missing).toBe(0); });
  it('does not convert metadata query failures to missing metadata', async () => { state.error = { code: '42501' }; await expect(generateMetadata(request())).rejects.toThrow('Unable to load product.'); });
  it('does not pass buying cost to the client', async () => { state.data = { ...state.data, buying_cost: 42 }; const output = await ProductPage(request()); expect(output.props.children[1].props.product).not.toHaveProperty('buyingCost'); });
});

describe('product discovery metadata', () => {
  it('avoids hollow brand labels and homepage image URLs on sparse imports', async () => {
    state.data = { ...state.data, vendor: '', image: '', images: [null, ''], sku: 'AB-7', stock: 0 };
    const metadata = await generateMetadata(request());
    expect(metadata.description).toContain('85.00 DH');
    expect(metadata.description).toContain('Rupture de stock');
    expect(metadata.description).toContain('AB-7');
    expect(metadata.openGraph?.images).toMatchObject([{ url: 'https://paradivine.ma/og-image.webp' }]);
    const page = await ProductPage(request());
    const schema = JSON.parse(page.props.children[0].props.dangerouslySetInnerHTML.__html);
    expect(schema).not.toHaveProperty('brand');
    expect(schema).not.toHaveProperty('image');
    expect(schema.description).toBe(metadata.description);
  });
  it('keeps authored descriptions, deduplicates images and escapes script tags', async () => {
    state.data = { ...state.data, description: 'Soin </script> & crème', image: '', images: ['uploads/a.webp', '/uploads/a.webp'] };
    const page = await ProductPage(request());
    const raw = page.props.children[0].props.dangerouslySetInnerHTML.__html;
    expect(raw).not.toContain('</script>');
    expect(JSON.parse(raw)).toMatchObject({
      description: 'Soin </script> & crème', image: ['https://paradivine.ma/uploads/a.webp'],
    });
  });
});
