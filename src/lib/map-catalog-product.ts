import type { Product } from '@/lib/data';

export function mapProduct(item: Record<string, unknown>): Product {
  const category = item.category as string;
  const baseProduct: Partial<Product> = {
    id: item.id as number,
    title: item.title as string,
    name: (item.name as string) || undefined,
    nameFr: (item.name_fr as string) || undefined,
    vendor: item.vendor as string,
    image: item.image as string,
    images: (item.images as string[]) || [],
    price: Number(item.price),
    comparePrice: Number((item.compare_price as number) || item.price),
    category,
    categories: Array.isArray(item.categories) && item.categories.length > 0
      ? item.categories as string[]
      : [category],
    tags: (item.tags as string[]) || [],
    rating: Number(item.rating || 0),
    reviews: Number(item.reviews || 0),
    description: (item.description as string) || '',
    ingredients: (item.ingredients as string) || '',
    usage: (item.usage as string) || '',
    stock: item.stock !== null && item.stock !== undefined ? Number(item.stock) : 100,
    sku: (item.sku as string) || undefined,
    points: item.points !== null && item.points !== undefined ? Number(item.points) : 0,
    status: item.status === 'live' ? 'live' : 'draft',
    // Public products are already limited to live catalogue records. Keep the
    // face-product signal compatible with existing databases that have not
    // added the optional `is_face_product` column yet.
    isFaceProduct: item.is_face_product === true || [item.category, ...(Array.isArray(item.categories) ? item.categories : [])]
      .filter(Boolean)
      .some((category) => /(^|\\s)(visage|face|skincare|soin visage)(\\s|$)/i.test(String(category))),
    recommendationStatus: item.recommendation_status === 'rejected'
      ? 'rejected'
      : item.recommendation_status === 'draft'
        ? 'draft'
        : 'approved',
    routineRoles: Array.isArray(item.routine_roles) ? item.routine_roles as Product['routineRoles'] : [],
    suitableSkinTypes: Array.isArray(item.suitable_skin_types) ? item.suitable_skin_types as Product['suitableSkinTypes'] : [],
    suitableConcerns: Array.isArray(item.suitable_concerns) ? item.suitable_concerns as Product['suitableConcerns'] : [],
    sensitivityLevels: Array.isArray(item.sensitivity_levels) ? item.sensitivity_levels as Product['sensitivityLevels'] : [],
    activeStrength: (item.active_strength as Product['activeStrength']) || undefined,
    timeOfDay: Array.isArray(item.time_of_day) ? item.time_of_day as Product['timeOfDay'] : [],
  };

  return baseProduct as Product;
}
