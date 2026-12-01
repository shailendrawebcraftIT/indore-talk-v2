import axiosInstance from '@features/apiConfig';

export interface VendorCategory {
  id: number | string;
  name: string;
}

export async function fetchVendorCategories(
  kind: 'product' | 'service',
  signal?: AbortSignal,
): Promise<VendorCategory[]> {
  const path = kind === 'product'
    ? 'vendor/products/category'
    : 'vendor/services/category';
  const response = await axiosInstance.get(path, { signal });
  const categories = response.data?.data?.categories;
  if (response.data?.status !== 'success' || !Array.isArray(categories)) {
    throw new Error(response.data?.message || 'Unable to load categories.');
  }
  return categories.filter(category =>
    Number(category?.id) > 0 && typeof category?.name === 'string',
  );
}
