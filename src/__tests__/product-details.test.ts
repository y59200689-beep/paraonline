import { expect, it } from 'vitest';
import { productVolume } from '@/lib/product-details';

it('computes a comparison price for a single retail size', () => {
  expect(productVolume({ title: 'Shampooing 200 ML', price: 135 })).toEqual({ ml: 200, per100: 67.5 });
});

it.each(['Coffret 100 ml', 'Gel 2 x 50ml', 'Crème 10% 100 ml', 'Huile 5.5 ml', 'Serum 30 ML + 20 ML', 'Baume 50 g'])(
  'skips uncertain sizes for %s', title => {
    expect(productVolume({ title, price: 135 })).toBeUndefined();
  },
);
