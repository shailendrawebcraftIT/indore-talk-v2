// ---------------------------------------------------------------------------
// Catalog (Products / Services) data layer.
//
// Every screen/component talks to the catalog ONLY through this file, so both
// APIs are normalised here once and the UI never deals with raw API fields.
// Products and services share the same response shape, so they share the same
// normaliser - only the endpoint and the business id differ.
// ---------------------------------------------------------------------------
import axiosInstance from '@features/apiConfig';
import { formatDuration } from '@utils/globle';

export const CATALOG_TYPE = {
  PRODUCT: 'Products',
  SERVICE: 'Services',
};

// The API always sends the "All" bucket with id 0.
export const ALL_CATEGORY_ID = 0;

const CATALOG_CONFIG = {
  [CATALOG_TYPE.PRODUCT]: {
    path: 'business/products',
    itemType: 'product',
  },
  [CATALOG_TYPE.SERVICE]: {
    path: 'business/services',
    itemType: 'service',
  },
};

const getConfig = (type: string) =>
  CATALOG_CONFIG[type] || CATALOG_CONFIG[CATALOG_TYPE.PRODUCT];

// Maps one API item to the fields the catalog row renders.
// cartKey keeps a product and a service with the same id apart in the cart.
const normalizeItem = (item: any, itemType: string) => ({
  ...item,
  type: itemType,
  cartKey: `${itemType}_${item?.id}`,
  image: item?.images?.[0]?.url || null,
  price: Number(item?.sale_price) || 0,
  actual_price: item?.has_discount ? Number(item?.mrp_price) || 0 : null,
  duration: formatDuration(item?.duration_minutes),
});

// businessId is the listing id the detail screen was opened with.
const fetchCatalogByType = async (type: string, businessId?: any) => {
  const { path, itemType } = getConfig(type);
  const response = await axiosInstance.get(path, {
    params: { business_id: businessId },
  });
  const data = response?.data?.data;
  return {
    categories: data?.categories || [],
    items: (data?.items || []).map((item: any) =>
      normalizeItem(item, data?.type || itemType),
    ),
  };
};

export const fetchProducts = async (businessId?: any) =>
  await fetchCatalogByType(CATALOG_TYPE.PRODUCT, businessId);

export const fetchServices = async (businessId?: any) =>
  await fetchCatalogByType(CATALOG_TYPE.SERVICE, businessId);

export const fetchCatalog = async (type: string, businessId?: any) =>
  await fetchCatalogByType(type, businessId);

export const filterByCategory = (items: any, categoryId: any) => {
  if (categoryId === ALL_CATEGORY_ID) {
    return items || [];
  }
  return (items || []).filter((item: any) => item?.category_id === categoryId);
};
