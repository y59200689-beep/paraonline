'use client';

import type { HomepageSectionItem, Settings } from '@/context/SettingsContext';
import { getHomepageBestSellerSelection } from '@/lib/homepage-best-sellers';
import { homepageProductSelectionUrl, useHomepageProductSelection } from '@/lib/use-homepage-product-selection';

export function useHomepageBestSellers(homepage: Settings['homepageSections'], sections?: HomepageSectionItem[], enabled = true) {
  const selection = enabled ? getHomepageBestSellerSelection(homepage, sections) : null;
  return useHomepageProductSelection(selection
    ? homepageProductSelectionUrl('best-sellers', selection.ids, selection.excludedIds)
    : null);
}
