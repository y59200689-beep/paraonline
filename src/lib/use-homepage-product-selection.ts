'use client';

import { useEffect, useState } from 'react';
import type { Product } from '@/lib/data';
import { isHomepageProductAvailable, type HomepageSelection } from '@/lib/homepage-product-selection';

export async function fetchHomepageProductSelection(url: string, signal?: AbortSignal): Promise<Product[]> {
  const response = await fetch(url, { cache: 'no-store', signal });
  const data = await response.json();
  if (!response.ok || !data.success || !Array.isArray(data.products)) {
    throw new Error('Homepage products unavailable');
  }
  return data.products.filter(isHomepageProductAvailable);
}

export function homepageProductSelectionUrl(mode: HomepageSelection, ids: number[], excludedIds: number[] = []) {
  const params = new URLSearchParams({ homepageSelection: mode });
  if (ids.length) params.set('ids', ids.join(','));
  if (excludedIds.length) params.set('excludeIds', excludedIds.join(','));
  return `/api/products?${params.toString()}`;
}

export function useHomepageProductSelection(url: string | null) {
  const [result, setResult] = useState<{ url: string; products: Product[] }>();

  useEffect(() => {
    if (!url) return;
    const controller = new AbortController();
    fetchHomepageProductSelection(url, controller.signal)
      .then(products => {
        if (!controller.signal.aborted) setResult({ url, products });
      })
      .catch(() => {
        if (!controller.signal.aborted) setResult({ url, products: [] });
      });
    return () => controller.abort();
  }, [url]);

  return {
    products: url && result?.url === url ? result.products : [],
    isLoading: Boolean(url && result?.url !== url),
  };
}
