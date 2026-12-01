// ---------------------------------------------------------------------------
// Vendor dashboard data layer.
//
// The dashboard screen talks to the vendor APIs ONLY through this file, so the
// raw response is normalised here once and the UI keeps rendering the same
// plain rows it did while the data was static.
//
// vendor/dashboard answers one payload for both tabs: the counts are split per
// type, while `recent` is a single list holding orders and bookings together -
// an entry that carries a `booking` is a service booking, everything else is a
// product order.
// ---------------------------------------------------------------------------
import axiosInstance from '@features/apiConfig';
import axios from 'axios';
import { formatDuration, getImageSource } from '@utils/globle';

export type VendorItemKind = 'product' | 'service';

export async function deleteVendorProduct(productId: string | number, userId: string | number, loginType: string) {
  const response = await axiosInstance.delete(`products/${encodeURIComponent(String(productId))}`, {
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    data: `user_id=${encodeURIComponent(String(userId))}&login_type=${encodeURIComponent(loginType)}`,
  });
  if (response.data?.status !== 'success' || response.data?.data?.deleted !== true ||
      String(response.data?.data?.item_id) !== String(productId)) {
    throw new Error(response.data?.message || 'Unable to delete product. Please try again.');
  }
  return response.data.data;
}

export async function deleteVendorService(serviceId: string | number, userId: string | number, loginType: string) {
  const response = await axiosInstance.delete(`services/${encodeURIComponent(String(serviceId))}`, {
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    data: `user_id=${encodeURIComponent(String(userId))}&login_type=${encodeURIComponent(loginType)}`,
  });
  if (response.data?.status !== 'success' || response.data?.data?.deleted !== true ||
      String(response.data?.data?.item_id) !== String(serviceId)) {
    throw new Error(response.data?.message || 'Unable to delete service. Please try again.');
  }
  return response.data.data;
}

export const toggleVendorItem = async (
  userId: string | number,
  kind: VendorItemKind,
  itemId: string | number,
  isActive: boolean,
) => {
  const body = {
    user_id: userId,
    login_type: 'mobile',
    kind,
    item_id: itemId,
    is_active: isActive ? 1 : 0,
  };
  if (__DEV__) { /* console.log('[vendor/item/toggle] Request', body); */ }
  const response = await axiosInstance.post('vendor/item/toggle', body, {
    headers: { 'Content-Type': 'application/json' },
  });
  if (__DEV__) { /* console.log('[vendor/item/toggle] Response', response.data); */ }
  const item = response.data?.data?.item ?? response.data?.data;
  if (
    response.data?.status !== 'success' ||
    ![true, false, 1, 0, '1', '0'].includes(item?.is_active) ||
    String(item?.id) !== String(itemId)
  ) {
    throw new Error(response.data?.message || 'Unable to update item status.');
  }
  return { ...item, isActive: [true, 1, '1'].includes(item.is_active) };
};

export const fetchVendorItems = async (
  userId: string | number,
  kind: VendorItemKind,
  signal?: AbortSignal,
) => {
  const body = { user_id: userId, login_type: 'mobile', kind };
  if (__DEV__) {
    /* console.log('[vendor/items] Request', {
      url: axiosInstance.getUri({ url: 'vendor/items' }),
      body,
    }); */
  }
  const response = await axiosInstance.post('vendor/items', body, {
    headers: { 'Content-Type': 'application/json' },
    signal,
  });
  const payload = response.data;
  if (__DEV__) {
    /* console.log('[vendor/items] Response', {
      status: response.status,
      data: payload,
    }); */
  }
  const rows = Array.isArray(payload?.data)
    ? payload.data
    : payload?.data?.items;
  if (
    payload?.status === 'fail' ||
    payload?.status === 'error' ||
    !Array.isArray(rows)
  ) {
    throw new Error(
      payload?.message || 'Unable to load items: unexpected API response.',
    );
  }
  return rows.map((item: any) => {
    const image = item.images?.[0]?.url || item.image;
    return {
      ...item,
      image: image ? getImageSource(image) : null,
      price: Number(item.sale_price ?? item.price) || 0,
      actual_price:
        item.has_discount === false ||
        item.has_discount === 0 ||
        item.has_discount === '0'
          ? null
          : Number(item.mrp_price ?? item.actual_price) || null,
      duration:
        item.duration_minutes != null
          ? formatDuration(item.duration_minutes)
          : item.duration,
      isActive: [true, 1, '1'].includes(item.is_active ?? item.isActive),
    };
  });
};

export const VENDOR_TAB = {
  SERVICE: 'Services',
  PRODUCT: 'Products',
};

const toNumber = (value: any) => Number(value) || 0;

// "confirmed" -> "Confirmed", so a status can go straight into a row.
const formatStatus = (status: any) =>
  typeof status === 'string' && status.length
    ? status.charAt(0).toUpperCase() + status.slice(1).replace(/_/g, ' ')
    : '';

// The second line of a recent row: what the entry is, not who placed it.
const formatBookingTime = (value: any) => {
  const time = typeof value === 'string' ? value.trim() : '';
  const match = /^(\d{1,2}):(\d{2})(?::\d{2})?$/.exec(time);
  if (!match) return time;
  const hour = Number(match[1]);
  if (hour > 23 || Number(match[2]) > 59) return time;
  return `${hour % 12 || 12}:${match[2]} ${hour >= 12 ? 'PM' : 'AM'}`;
};

// A booking shows its service and time; an order shows its number and status.
const buildRecentDetail = (entry: any) => {
  const booking = entry?.booking;
  if (entry?.kind === 'service' || booking) {
    const serviceName = entry?.items?.[0]?.service?.name ||
      entry?.items?.[0]?.name || entry?.service?.name || entry?.title;
    return [serviceName, formatBookingTime(booking?.service_time ?? entry?.service_time)]
      .filter(Boolean)
      .join(' ');
  }
  return [entry?.order_number, formatStatus(entry?.fulfilment_status)]
    .filter(Boolean)
    .join(' - ');
};

const normalizeRecent = (entry: any) => ({
  ...entry,
  id: entry?.id,
  name: entry?.user?.name || entry?.user?.display_name ||
    entry?.customer?.name || entry?.items?.[0]?.user?.name ||
    entry?.items?.[0]?.user?.display_name || entry?.title || '',
  detail: buildRecentDetail(entry),
  amount: toNumber(entry?.total_amount),
  isBooking: entry?.kind === 'service' || !!entry?.booking,
});

const normalizeBusiness = (business: any) => ({
  ...business,
  name: business?.name || '',
  location: business?.address || '',
  image: business?.image ? getImageSource(business?.image) : null,
  isOpen: !!business?.is_open,
});

// Everything the dashboard renders, already split the way the tabs need it.
const normalizeDashboard = (data: any) => {
  const counts = data?.counts;
  const recent = (data?.recent || []).map(normalizeRecent);

  return {
    ...data,
    business: normalizeBusiness(data?.business),
    revenue: {
      ...data?.revenue,
      amount: toNumber(data?.revenue?.amount),
      label: data?.revenue?.label || 'Total Revenue',
    },
    counts: {
      ...counts,
      products: {
        ...counts?.products,
        total: toNumber(counts?.products?.total),
        active: toNumber(counts?.products?.active),
      },
      services: {
        ...counts?.services,
        total: toNumber(counts?.services?.total),
        active: toNumber(counts?.services?.active),
      },
      ordersThisMonth: toNumber(counts?.orders_this_month),
      orderHistory: data?.order_history == null ? undefined : toNumber(data.order_history),
      bookingHistory: data?.booking_history == null ? undefined : toNumber(data.booking_history),
    },
    recentByTab: {
      [VENDOR_TAB.SERVICE]: recent.filter((item: any) => item?.isBooking),
      [VENDOR_TAB.PRODUCT]: recent.filter((item: any) => !item?.isBooking),
    },
    myBusinesses: data?.my_businesses || [],
  };
};

// user_id / login_type are the same pair every other authed call sends
// (see the checkout flow in Cart).
export const fetchVendorDashboard = async ({
  user_id,
  login_type,
}: {
  user_id?: any;
  login_type?: any;
}) => {
  const body = { user_id, login_type: login_type || 'mobile' };
  if (__DEV__) {
    /* console.log('[vendor/dashboard] Request', {
      url: axiosInstance.getUri({ url: 'vendor/dashboard' }),
      body,
    }); */
  }
  const encodedBody = Object.entries(body)
    .filter(([, value]) => value != null)
    .map(
      ([key, value]) =>
        `${encodeURIComponent(key)}=${encodeURIComponent(String(value))}`,
    )
    .join('&');
  /* console.log(encodedBody, 'encodedBody'); */
  const response = await axiosInstance.post('vendor/dashboard', encodedBody, {
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
  });
  if (__DEV__) {
    /* console.log('[vendor/dashboard] RAW', JSON.stringify(response.data)); */
  }
  if (
    response.data?.status === 'fail' ||
    response.data?.status === 'error' ||
    !response.data?.data ||
    typeof response.data.data !== 'object'
  ) {
    throw new Error(
      response.data?.message ||
        'Unable to load dashboard: unexpected API response.',
    );
  }
  // Keep fields added beside `data` as well as fields inside the dashboard.
  // Nested dashboard values take precedence; the original payload remains in `data`.
  return normalizeDashboard({ ...response.data, ...response.data.data });
};

export const updateVendorStatus = async ({
  user_id,
  is_open,
}: {
  user_id: string | number;
  is_open: boolean;
}): Promise<{ business_id: number; is_open: boolean }> => {
  const body = { user_id, login_type: 'mobile', is_open: is_open ? 1 : 0 };
  if (__DEV__) {
    /* console.log('[vendor/status] Request', {
      method: 'POST',
      url: axiosInstance.getUri({ url: 'vendor/status' }),
      contentType: 'application/json',
      body,
    }); */
  }
  try {
    const response = await axiosInstance.post('vendor/status', body, {
      headers: { 'Content-Type': 'application/json' },
    });
    if (__DEV__) {
      /* console.log('[vendor/status] Response', {
        status: response.status,
        data: response.data,
      }); */
    }
    if (
      response.data?.status !== 'success' ||
      typeof response.data?.data?.is_open !== 'boolean'
    ) {
      throw new Error('Unable to update business status. Please try again.');
    }
    return response.data.data;
  } catch (error) {
    if (__DEV__) {
      /* console.log('[vendor/status] Error', {
        message: error instanceof Error ? error.message : String(error),
        ...(axios.isAxiosError(error)
          ? {
              code: error.code,
              status: error.response?.status,
              data: error.response?.data,
            }
          : {}),
      }); */
    }
    throw error;
  }
};

// The menu rows are static apart from their subtitle, which counts what the
// dashboard just loaded.
export const getMenuSubTitle = (id: string, counts: any) => {
  switch (id) {
    case 'my-services':
      return `${counts?.services?.active || 0} active`;
    case 'my-products':
      return `${counts?.products?.active || 0} active`;
    case 'booking-history':
      return counts?.bookingHistory != null
        ? `${counts.bookingHistory} bookings`
        : `${counts?.ordersThisMonth || 0} this month`;
    case 'order-history':
      return counts?.orderHistory != null
        ? `${counts.orderHistory} orders`
        : `${counts?.ordersThisMonth || 0} this month`;
    default:
      return '';
  }
};

export const createVendorProduct = async (body: {
  image?: { uri: string; type?: string; fileName?: string };
  user_id: string | number;
  login_type: string;
  name: string;
  mrp_price: string;
  sale_price?: string;
  description?: string;
  category_id?: string | number;
  business_id?: string | number;
  is_active: 0 | 1;
}) => {
  const { image, ...fields } = body;
  const formData = new FormData();
  Object.entries(fields).forEach(([key, value]) => {
    if (value !== undefined && value !== null)
      formData.append(key, String(value));
  });
  if (image?.uri) {
    formData.append('image', {
      uri: image.uri,
      type: image.type || 'image/jpeg',
      name:
        image.fileName ||
        `product.${(image.type || 'image/jpeg').split('/')[1]}`,
    } as any);
  }
  /* console.log(formData, 'formData'); */
  const response = await axiosInstance.post('products', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  });
  if (
    response.data?.status !== 'success' ||
    !response.data?.data?.created ||
    !response.data?.data?.item?.id
  ) {
    throw new Error(
      response.data?.message || 'Unable to add product. Please try again.',
    );
  }
  return response.data.data.item;
};

export const updateVendorProduct = async (
  productId: string | number,
  body: {
    image?: { uri: string; type?: string; fileName?: string } | null;
    user_id: string | number;
    login_type: string;
    name: string;
    mrp_price: string;
    sale_price?: string;
    description?: string;
    category_id?: string | number;
    is_active: 0 | 1;
  },
) => {
  const { image, ...fields } = body;
  const formData = new FormData();
  Object.entries(fields).forEach(([key, value]) => {
    if (value !== undefined && value !== null)
      formData.append(key, String(value));
  });
  if (image?.uri && !image.uri.startsWith('http')) {
    formData.append('image', {
      uri: image.uri,
      type: image.type || 'image/jpeg',
      name:
        image.fileName ||
        `product.${(image.type || 'image/jpeg').split('/')[1]}`,
    } as any);
  }
  /* console.log(formData, 'update formData'); */
  const response = await axiosInstance.put(`products/${productId}`, formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  });
  if (response.data?.status !== 'success' || !response.data?.data?.item?.id) {
    throw new Error(
      response.data?.message || 'Unable to update product. Please try again.',
    );
  }
  return response.data.data.item;
};

export const createVendorService = async (body: {
  image?: { uri: string; type?: string; fileName?: string };
  user_id: string | number;
  login_type: string;
  name: string;
  mrp_price: string;
  sale_price?: string;
  description?: string;
  category_id?: string | number;
  business_id?: string | number;
  is_active: 0 | 1;
  duration_minutes?: number | string;
  location_type?: 'at_vendor' | 'at_customer' | string;
}) => {
  const { image, ...fields } = body;
  const formData = new FormData();
  Object.entries(fields).forEach(([key, value]) => {
    if (value !== undefined && value !== null)
      formData.append(key, String(value));
  });
  if (image?.uri && !image.uri.startsWith('http')) {
    formData.append('image', {
      uri: image.uri,
      type: image.type || 'image/jpeg',
      name:
        image.fileName ||
        `service.${(image.type || 'image/jpeg').split('/')[1]}`,
    } as any);
  }
  /* console.log(formData, 'service formData'); */
  const response = await axiosInstance.post('services', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  });
  if (
    response.data?.status !== 'success' ||
    !response.data?.data?.created ||
    !response.data?.data?.item?.id
  ) {
    throw new Error(
      response.data?.message || 'Unable to add service. Please try again.',
    );
  }
  return response.data.data.item;
};

export const updateVendorService = async (
  serviceId: string | number,
  body: {
    image?: { uri: string; type?: string; fileName?: string } | null;
    user_id: string | number;
    login_type: string;
    name: string;
    mrp_price: string;
    sale_price?: string;
    description?: string;
    category_id?: string | number;
    business_id?: string | number;
    is_active: 0 | 1;
    duration_minutes?: number | string;
    location_type?: 'at_vendor' | 'at_customer' | string;
  },
) => {
  const { image, ...fields } = body;
  const formData = new FormData();
  Object.entries(fields).forEach(([key, value]) => {
    if (value !== undefined && value !== null)
      formData.append(key, String(value));
  });
  if (image?.uri && !image.uri.startsWith('http')) {
    formData.append('image', {
      uri: image.uri,
      type: image.type || 'image/jpeg',
      name:
        image.fileName ||
        `service.${(image.type || 'image/jpeg').split('/')[1]}`,
    } as any);
  }
  /* console.log(formData, 'update service formData'); */
  const response = await axiosInstance.put(`services/${serviceId}`, formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  });
  if (response.data?.status !== 'success' || !response.data?.data?.item?.id) {
    throw new Error(
      response.data?.message || 'Unable to update service. Please try again.',
    );
  }
  return response.data.data.item;
};
