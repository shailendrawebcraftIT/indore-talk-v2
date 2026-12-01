jest.mock('../src/features/apiConfig', () => ({ __esModule: true, default: { post: jest.fn() } }));
jest.mock('@react-native-async-storage/async-storage', () => ({ getItem: jest.fn(), setItem: jest.fn() }));
jest.mock('../src/utils/checkoutDebug', () => ({ checkoutDebug: jest.fn() }));
jest.mock('../src/utils/urls', () => ({ RAZORPAY_KEY: 'test-key' }));

import api from '../src/features/apiConfig';
import { buildOrderPayload, buildRazorpayOptions, buildVerifyPayload, submitCheckout } from '../src/features/checkoutService';

const gatewayCheckout = { id: 42, order: { id: 'order_test', amount: 400, currency: 'INR' } };
const options = (checkout: any) => buildRazorpayOptions({ checkout });
afterEach(() => jest.clearAllMocks());

it.each([gatewayCheckout, { data: gatewayCheckout }])('reads gateway amount as paise, retaining its order ID', checkout => {
  expect(options(checkout)).toMatchObject({ amount: 400, currency: 'INR', order_id: 'order_test' });
  expect(buildVerifyPayload({ checkout, status: 'success', payment: { razorpay_payment_id: 'pay_test' } })).toMatchObject({ booking_id: 42, razorpayOrderId: 'order_test', razorpayPaymentId: 'pay_test' });
});

it.each([
  [{ payment: { amount_paise: 400 } }, 400],
  [{ payment: { amount: '4.00' } }, 400],
  [{ summary: { total_amount: '4.00' } }, 400],
  [{ pricing: { total_amount: '4.00' } }, 400],
  [{ order: { id: 42, total_amount: '4.00' } }, 400],
  [{ payment: { amount: '4.25' } }, 425],
])('uses server-priced totals with the correct units', (checkout, amount) => {
  expect(options(checkout).amount).toBe(amount);
});

it('keeps application order IDs out of gateway options', () => {
  const checkout = { order: { id: 42 }, payment: { amount: 4, razorpay_order_id: 'order_test' } };
  expect(options(checkout)).toMatchObject({ amount: 400, order_id: 'order_test' });
  expect(buildVerifyPayload({ checkout })).toMatchObject({ booking_id: 42, razorpayOrderId: 'order_test' });
  expect(options({ order: { id: 42 }, summary: { total_amount: 4 } })).not.toHaveProperty('order_id');
});

it.each([undefined, '', 'invalid', -1, 0, Infinity, true])('rejects missing/invalid amounts %s', amount => {
  expect(options({ payment: { amount } }).amount).toBe(0);
});

it('does not override an explicit zero gateway amount using another total', () => {
  expect(options({ ...gatewayCheckout, order: { ...gatewayCheckout.order, amount: 0 }, summary: { total_amount: 4 } }).amount).toBe(0);
});

it.each([gatewayCheckout, { status: 'success', data: gatewayCheckout }])('normalizes checkout API envelopes', async body => {
  (api.post as jest.Mock).mockResolvedValue({ data: body });
  await expect(submitCheckout({ order_type: 'product' })).resolves.toEqual(gatewayCheckout);
  expect(api.post).toHaveBeenCalledWith('product/checkout', { order_type: 'product' });
});

it.each(['product', 'service'])('retains %s checkout payload and totals', type => {
  const result = buildOrderPayload({ businessId: 1, cartItems: [{ item: { id: 2, type, sale_price: 1, mrp_price: 5 }, quantity: 4 }], serviceDate: '2026-10-07', serviceTime: '10:00' });
  expect(result?.order_type).toBe(type);
  expect(result?.pricing.total_amount).toBe(type === 'service' ? 1 : 4);
  if (type === 'service') expect(result).toMatchObject({ service_date: '2026-10-07', service_time: '10:00' });
  else expect(result).not.toHaveProperty('service_date');
});
