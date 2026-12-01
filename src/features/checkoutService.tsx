// ---------------------------------------------------------------------------
// Checkout payload builder.
//
// Turns the cart of one listing into the JSON the order API receives, and
// sends it through the shared axios instance (@features/apiConfig), so the
// token header, session-expiry and error handling are the app's usual ones.
//
// Products and services are never mixed: the cart already holds either products
// or one service, so order_type is derived from what is in the cart.
// ---------------------------------------------------------------------------
import { checkoutDebug } from '@utils/checkoutDebug';
import AsyncStorage from '@react-native-async-storage/async-storage';
import axiosInstance from '@features/apiConfig';
import { isServiceItem, SERVICE_TYPE } from '@features/slice/cartSlice';
import { RAZORPAY_KEY } from '@utils/urls';

export const PRODUCT_TYPE = 'product';
export const CURRENCY = 'INR';
export const PAYMENT_METHOD = 'razorpay';
export const PAYMENT_STATUS_PENDING = 'pending';

export const EMPTY_DELIVERY_ADDRESS = {
  address: '',
  latitude: null,
  longitude: null,
};

// ---------------------------------------------------------------------------
// Delivery address.
//
// Only a product order is delivered - a service is carried out by the business,
// so the cart asks for an address for products alone. The map coordinates stay
// null until the app picks a location; the typed line is what the API needs.
// ---------------------------------------------------------------------------
export const DELIVERY_ADDRESS_MIN_LENGTH = 10;
export const DELIVERY_ADDRESS_MAX_LENGTH = 250;

const DELIVERY_ADDRESS_KEY = 'delivery_address';

export const getDeliveryAddressError = (address: any) => {
  const value = String(address ?? '').trim();
  if (!value) {
    return '';
  }
  if (value.length < DELIVERY_ADDRESS_MIN_LENGTH) {
    return 'Please enter a complete delivery address.';
  }
  return '';
};

export const buildDeliveryAddress = (address: any) => ({
  ...EMPTY_DELIVERY_ADDRESS,
  address: String(address ?? '').trim(),
});

// The last address used is kept on the device so the next order starts filled
// in. Storage failures are never worth breaking the checkout over.
export const getSavedDeliveryAddress = async () => {
  try {
    return (await AsyncStorage.getItem(DELIVERY_ADDRESS_KEY)) || '';
  } catch (error) {
    // console.log('delivery address read failed:', error);
    return '';
  }
};

export const saveDeliveryAddress = async (address: any) => {
  try {
    await AsyncStorage.setItem(
      DELIVERY_ADDRESS_KEY,
      String(address ?? '').trim(),
    );
  } catch (error) {
    // console.log('delivery address save failed:', error);
  }
};

const toNumber = (value: any) => Number(value) || 0;

// A service is a single booking, so its quantity is always 1.
const getItemQuantity = (item: any, quantity: any) =>
  isServiceItem(item) ? 1 : toNumber(quantity);

const buildOrderItem = (entry: any) => {
  const item = entry?.item;
  const quantity = getItemQuantity(item, entry?.quantity);
  const salePrice = toNumber(item?.sale_price ?? item?.price);
  const mrpPrice = toNumber(item?.mrp_price ?? item?.actual_price) || salePrice;

  return {
    id: item?.id,
    type: isServiceItem(item) ? SERVICE_TYPE : PRODUCT_TYPE,
    quantity,
    mrp_price: mrpPrice,
    sale_price: salePrice,
    subtotal: salePrice * quantity,
  };
};

// subtotal  - what the user pays for the items
// discount  - what the sale prices saved against the MRP
const buildPricing = (items: any, deliveryCharge: number) => {
  const subtotal = items.reduce(
    (total: number, item: any) => total + item?.subtotal,
    0,
  );
  const discount = items.reduce(
    (total: number, item: any) =>
      total + (item?.mrp_price - item?.sale_price) * item?.quantity,
    0,
  );

  return {
    subtotal,
    discount,
    delivery_charge: deliveryCharge,
    total_amount: subtotal + deliveryCharge,
  };
};

// Returns null for an empty cart - there is nothing to order.
export const buildOrderPayload = ({
  businessId,
  user_id,
  login_type,
  name,
  mobile,
  email,
  cartItems,
  serviceDate,
  serviceTime,
  deliveryAddress,
  deliveryCharge = 0,
}: {
  businessId?: any;
  // Same user fields the existing pay flow sends (see EventProceed).
  user_id?: any;
  login_type?: any;
  name?: any;
  mobile?: any;
  email?: any;
  cartItems?: any;
  serviceDate?: any;
  serviceTime?: any;
  deliveryAddress?: any;
  deliveryCharge?: number;
}) => {
  if (!cartItems?.length) {
    return null;
  }

  const items = cartItems.map(buildOrderItem);
  const orderType = items[0]?.type;

  return {
    business_id: businessId,
    user_id: user_id,
    login_type: login_type,
    name: name,
    mobile: mobile,
    email: email,
    order_type: orderType,
    items,
    // Only a service booking carries a date and a time slot.
    ...(orderType === SERVICE_TYPE
      ? {
          service_date: serviceDate || null,
          service_time: serviceTime || null,
        }
      : {}),
    delivery_address: {
      ...EMPTY_DELIVERY_ADDRESS,
      ...(deliveryAddress || {}),
    },
    pricing: buildPricing(items, toNumber(deliveryCharge)),
    // The app never holds Razorpay keys or payment details. The backend
    // creates the razorpay order and verifies the signature afterwards.
    payment: {
      payment_method: PAYMENT_METHOD,
      payment_status: PAYMENT_STATUS_PENDING,
    },
    currency: CURRENCY,
  };
};

// Sends the cart to the backend, which re-prices it and returns the checkout
// summary (business, items, totals, requires_address).
export const submitCheckout = async (payload: any) => {
  const response = await axiosInstance.post('product/checkout', payload);
  checkoutDebug('POST product/checkout response', { httpStatus: response?.status, body: response?.data });
  return normalizeCheckout(response?.data);
};

// The API answers failures as { data: "message" } or
// { data: { field: ["message"] } } - both end up as one readable line.
export const getCheckoutError = (error: any) => {
  const data = error?.response?.data?.data;
  if (typeof data === 'string') {
    return data;
  }
  const firstField: any = data && Object.values(data)[0];
  if (Array.isArray(firstField)) {
    return firstField[0];
  }
  return (
    error?.response?.data?.message || 'Something went wrong. Please try again.'
  );
};

// ---------------------------------------------------------------------------
// Razorpay options.
//
// The checkout response carries two different orders and mixing them up breaks
// the payment:
//   checkout.order    - the app's own order (id: 5, order_number: IT...)
//   checkout.payment  - the Razorpay leg { razorpay_order_id, razorpay_key,
//                       amount, amount_paise, currency }
// Only razorpay_order_id may be sent as order_id. While the backend still
// answers null for it, checkout runs order-less, which Razorpay accepts.
// ---------------------------------------------------------------------------
const RAZORPAY_ORDER_PREFIX = 'order_';

const isRazorpayOrderId = (value: any) =>
  typeof value === 'string' && value.startsWith(RAZORPAY_ORDER_PREFIX);

// Accept both a direct checkout response and the API's { data: checkout } envelope.
export const normalizeCheckout = (response: any): any => {
  if (!response || typeof response !== 'object') return {};
  if (response.order || response.payment || response.summary || response.pricing) {
    return response;
  }
  return response.data && typeof response.data === 'object'
    ? normalizeCheckout(response.data)
    : response;
};

const getGatewayOrder = (checkout: any) =>
  isRazorpayOrderId(checkout?.order?.id) ? checkout.order : undefined;

// Gateway order.amount is already in paise. Summary/pricing totals and
// payment.amount are in rupees. Never substitute the local cart's estimate.
const getAmountInPaise = (checkout: any) => {
  const gatewayOrder = getGatewayOrder(checkout);
  const paise = gatewayOrder?.amount ?? checkout?.payment?.amount_paise;
  const raw = paise ?? checkout?.payment?.amount ??
    checkout?.summary?.total_amount ?? checkout?.pricing?.total_amount ??
    checkout?.order?.total_amount;
  if (typeof raw !== 'number' && typeof raw !== 'string') return 0;
  if (typeof raw === 'string' && !raw.trim()) return 0;
  const numeric = Number(raw);
  if (!Number.isFinite(numeric) || numeric <= 0) return 0;
  const amount = paise != null ? numeric : Math.round(numeric * 100);
  return Number.isSafeInteger(amount) ? amount : 0;
};

export const buildRazorpayOptions = ({
  checkout,
  name,
  email,
  mobile,
  themeColor,
}: {
  checkout?: any;
  name?: any;
  email?: any;
  mobile?: any;
  themeColor?: string;
}) => {
  checkout = normalizeCheckout(checkout);
  const payment = checkout?.payment;
  const summary = checkout?.summary;
  const gatewayOrder = getGatewayOrder(checkout);
  const razorpayOrderId = gatewayOrder?.id || payment?.razorpay_order_id;
  return {
    description: 'Indore Talk',
    image: require('@assets/images/splash_logo.png'),
    currency: gatewayOrder?.currency || payment?.currency || summary?.currency || checkout?.currency || CURRENCY,
    key: payment?.razorpay_key || RAZORPAY_KEY,
    amount: getAmountInPaise(checkout),
    name: checkout?.business?.name || 'Indore Talk',
    // The app order id is not a Razorpay order id - sending it fails the payment.
    ...(isRazorpayOrderId(razorpayOrderId)
      ? { order_id: razorpayOrderId }
      : {}),
    prefill: {
      email: email,
      contact: mobile,
      name: name,
    },
    ...(themeColor ? { theme: { color: themeColor } } : {}),
  };
};

// ---------------------------------------------------------------------------
// Payment verification (product/order/verify).
//
// Razorpay only tells the app that the sheet closed - the order stays "pending"
// until the backend re-checks the signature. So the result of the sheet, paid or
// not, is always reported, the same way handleSuccessPayment does for events.
// ---------------------------------------------------------------------------
export const PAYMENT_STATUS_SUCCESS = 'success';
export const PAYMENT_STATUS_FAILED = 'failed';

// A cancelled or failed payment carries the ids in the Razorpay error metadata
// instead of the success response.
export const getFailedPaymentIds = (error: any) => {
  const metadata = error?.error?.metadata || error?.metadata || {};
  return {
    razorpay_payment_id: metadata?.payment_id,
    razorpay_order_id: metadata?.order_id,
  };
};

export const buildVerifyPayload = ({
  checkout,
  payment,
  status,
  user_id,
  login_type,
}: {
  checkout?: any;
  // What RazorpayCheckout handed back (or the ids of a failed attempt).
  payment?: any;
  status?: string;
  user_id?: any;
  login_type?: any;
}) => {
  checkout = normalizeCheckout(checkout);
  return {
  user_id: user_id,
  status: status,
  login_type: login_type,
  booking_id: getGatewayOrder(checkout)
    ? checkout?.booking_id ?? checkout?.id
    : checkout?.order?.id ?? checkout?.booking_id ?? checkout?.id,
  razorpayPaymentId: payment?.razorpay_payment_id,
  // Razorpay echoes the order it charged; the checkout one is the fallback.
  razorpayOrderId:
    payment?.razorpay_order_id || getGatewayOrder(checkout)?.id || checkout?.payment?.razorpay_order_id,
  razorpaySignature: payment?.razorpay_signature,
  };
};

export const verifyOrderPayment = async (payload: any) => {
  const response = await axiosInstance.post('product/order/verify', payload);
  checkoutDebug('POST product/order/verify response', { httpStatus: response?.status, body: response?.data });
  return response?.data;
};

// A non-2xx answer already throws, so only an explicit failure status counts as
// one here.
const FAILED_VERIFY_STATUSES = [false, 'false', PAYMENT_STATUS_FAILED, 'error'];

export const isPaymentVerified = (data: any) =>
  !FAILED_VERIFY_STATUSES.includes(data?.status ?? data?.data?.status);
