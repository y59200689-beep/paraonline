import type { HomepageSectionItem, Settings } from '@/context/SettingsContext';

export const BEST_SELLERS_LIMIT = 12;

export function getBestSellerPins(
  homepage: Settings['homepageSections'],
  section?: HomepageSectionItem,
): number[] {
  return section?.settings?.productIds ?? homepage?.bestSellersProductIds ?? [];
}

export function getHomepageBestSellerSelection(
  homepage: Settings['homepageSections'],
  sections?: HomepageSectionItem[],
) {
  const bestSellers = sections?.find(section => section.type === 'bestSellers');
  const weeklySales = sections?.find(section => section.type === 'weeklySales');
  const showBestSellers = bestSellers?.visible ?? homepage?.showBestSellers ?? true;
  // Legacy weekly selections are part of the combined grid when no separate
  // weekly section exists.
  const showWeeklySales = weeklySales?.visible ?? homepage?.showWeeklySales ?? true;
  if (!showBestSellers && !showWeeklySales) return null;

  const ids = [
    ...(showBestSellers ? getBestSellerPins(homepage, bestSellers) : []),
    ...(showWeeklySales ? weeklySales?.settings?.productIds ?? homepage?.weeklySalesProductIds ?? [] : []),
  ];
  return { ids, excludedIds: bestSellers?.settings?.excludedProductIds ?? [] };
}
