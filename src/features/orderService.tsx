// ---------------------------------------------------------------------------
// Customer order history (product/orders).
//
// The screen (@screens/pages/MyOrders) talks to the API ONLY through this file,
// so the raw response is normalised here once and the rows stay plain.
//
// The API scopes the list to the logged in user and caps it at a 30 day window
// (window_days) - asking for more days does not return more, so the screen only
// pages through what that window holds.
//
// One response carries one kind: `kind` is what was asked for and what every
// order in it is, so the Products / Services tabs are the same call with a
// different kind. An order that carries a `booking` is a service booking.
// ---------------------------------------------------------------------------
import axiosInstance from '@features/apiConfig';
import { getImageSource } from '@utils/globle';

export const ORDER_KIND = {
  PRODUCT: 'product',
  SERVICE: 'service',
};

// The catalog tabs the screen renders -> what the API calls them.
export const ORDER_KIND_BY_TAB: { [key: string]: string } = {
  Products: ORDER_KIND.PRODUCT,
  Services: ORDER_KIND.SERVICE,
};

// The API pages from 0, so the first page is not 1.
export const ORDERS_FIRST_PAGE = 0;
export const ORDERS_PAGE_LIMIT = 10;

const toNumber = (value: any) => Number(value) || 0;

// "placed" -> "Placed", so a status can go straight into a row.
const formatStatus = (status: any) =>
  typeof status === 'string' && status.length
    ? status.charAt(0).toUpperCase() + status.slice(1).replace(/_/g, ' ')
    : '';

// "2026-09-03 10:12:41" -> "2026-09-03". Only the day is printed, and the
// date part alone parses the same on every engine.
const toDatePart = (value: any) =>
  value ? `${value}`.split(' ')[0].split('T')[0] : '';

// An item may carry what was bought inline or nested under product/service.
const getItemSource = (item: any) => item?.product || item?.service || item;

// Maps one order item to the fields an order row renders.
const normalizeOrderItem = (item: any, order: any) => {
  const source = getItemSource(item);
  const price = toNumber(item?.sale_price ?? source?.sale_price ?? item?.price);
  const mrpPrice = toNumber(item?.mrp_price ?? source?.mrp_price);
  const image = source?.images?.[0]?.url || source?.image || item?.image;

  return {
    ...item,
    id: item?.id ?? source?.id,
    // The order id keeps two rows of different orders apart in the list.
    rowKey: `${order?.id}_${item?.id ?? source?.id}`,
    name: source?.name || source?.title || '',
    description: source?.description || '',
    image: image ? getImageSource(image) : null,
    quantity: toNumber(item?.quantity) || 1,
    price,
    // Only a real discount is struck through.
    actual_price: mrpPrice > price ? mrpPrice : null,
  };
};

// An order with no items still belongs in the list, so it falls back to one row
// built from the order itself.
const buildFallbackItem = (order: any) => ({
  rowKey: `${order?.id}_order`,
  name: order?.business?.name || order?.order_number || '',
  description: '',
  image: null,
  quantity: 1,
  price: toNumber(order?.total_amount),
  actual_price: null,
});

// The API answers the delivery address either as the plain line or as the
// object the order was placed with ({ address, latitude, longitude }).
const toAddressLine = (address: any) =>
  typeof address === 'string' ? address : address?.address || '';

const normalizeOrder = (order: any) => {
  const items = (order?.items || []).map((item: any) =>
    normalizeOrderItem(item, order),
  );

  return {
    ...order,
    id: order?.id,
    orderNumber: order?.order_number || '',
    kind: order?.kind || '',
    amount: toNumber(order?.total_amount),
    isPaid: !!order?.is_paid,
    paymentStatus: formatStatus(order?.payment_status),
    fulfilmentStatus: formatStatus(order?.fulfilment_status),
    // What the row prints as the order date.
    date: toDatePart(order?.placed_at),
    address: toAddressLine(order?.delivery_address),
    businessName: order?.business?.name || '',
    // A service order carries its slot, a product order does not.
    booking: order?.booking || null,
    items: items?.length ? items : [buildFallbackItem(order)],
  };
};

// has_more is what decides whether the next page is fetched; when the API
// leaves it out, the totals answer the same question.
const normalizePagination = (pagination: any, page: number, limit: number) => {
  const currentPage = Number.isFinite(Number(pagination?.page))
    ? Number(pagination?.page)
    : page;
  const pageLimit = toNumber(pagination?.limit) || limit;
  const total = toNumber(pagination?.total);

  return {
    page: currentPage,
    limit: pageLimit,
    total,
    hasMore: pagination?.has_more ?? (currentPage + 1) * pageLimit < total,
  };
};

// user_id / login_type are the same pair every other authed call sends
// (see the checkout flow in Cart).
export const fetchMyOrders = async ({
  user_id,
  login_type,
  kind = ORDER_KIND.PRODUCT,
  page = ORDERS_FIRST_PAGE,
  limit = ORDERS_PAGE_LIMIT,
}: {
  user_id?: any;
  login_type?: any;
  kind?: string;
  page?: number;
  limit?: number;
}) => {
  const response = await axiosInstance.post('orders', {
    user_id: user_id,
    login_type: login_type,
    kind: kind,
    limit: limit,
    page: page,
  });
  const data = response?.data?.data;

  return {
    kind: data?.kind || kind,
    windowDays: toNumber(data?.window_days),
    orders: (data?.orders || []).map(normalizeOrder),
    pagination: normalizePagination(data?.pagination, page, limit),
  };
};

// The list renders one row per item, so the orders are flattened once and each
// row keeps the date and the number of the order it came from.
export const toOrderRows = (orders: any[]) =>
  (orders || []).flatMap((order: any) =>
    (order?.items || []).map((item: any) => ({
      ...item,
      orderId: order?.id,
      orderNumber: order?.orderNumber,
      order_date: order?.date,
      fulfilmentStatus: order?.fulfilmentStatus,
      // A service row prints its slot and duration, so the booking of the
      // order it came from travels with it.
      booking: order?.booking || null,
    })),
  );
