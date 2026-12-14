import { describe, expect, it } from 'vitest';
import { catalogCategoryFilter } from '@/lib/catalog-categories';
import { catalogJumps, catalogPageTitle, normalizeCatalogRouteState } from '@/lib/catalog-pagination';

describe('catalog indexing', () => {
  it('reaches every page of the 672-page catalog in ten jumps or fewer', () => {
    const pages = new Set([1]);
    for (let depth = 0; depth < 10; depth++) {
      for (const page of [...pages]) {
        for (const jump of catalogJumps(page, 672)) pages.add(jump);
      }
    }
    expect([...pages].sort((a, b) => a - b)).toEqual(Array.from({ length: 672 }, (_, i) => i + 1));
  });

  it('distinguishes category and page while keeping aliases consistent', () => {
    expect(catalogPageTitle(normalizeCatalogRouteState({ category: 'solaire', page: '4' })))
      .toBe('Protection solaire — Page 4');
    expect(catalogPageTitle(normalizeCatalogRouteState({ category: 'bébé' }))).toBe('Soins bébé');
  });

  it('includes makeup by product type without changing sunscreen results', () => {
    expect(catalogCategoryFilter('maquillage')).toContain('title.ilike.%mascara%');
    expect(catalogCategoryFilter('solaire')).not.toContain('mascara');
  });
});
