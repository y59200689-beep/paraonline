import { expect, it, vi } from 'vitest';
import { metadata } from '@/app/advice/page';

vi.mock('@/app/advice/AdviceClient', () => ({ default: () => null }));
vi.mock('@/lib/supabase', () => ({ supabaseAdmin: {} }));

it('declares the advice index as its own canonical and sharing URL', () => {
  expect(metadata.alternates?.canonical).toBe('/advice');
  expect(metadata.openGraph?.url).toBe('/advice');
});
