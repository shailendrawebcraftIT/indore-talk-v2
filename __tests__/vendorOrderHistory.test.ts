jest.mock('../src/features/apiConfig', () => ({ __esModule: true, default: { post: jest.fn() } }));
import api from '../src/features/apiConfig';
import { fetchOrderHistoryPage, orderHistoryItems } from '../src/features/vendorOrderHistory';
const post = api.post as jest.Mock;
beforeEach(() => jest.clearAllMocks());
it('requests only the requested page using the stored login type', async () => {
  post.mockResolvedValue({ data: { status: 'success', data: { orders: [{ id: 1 }], pagination: { page: 0, has_more: true } } } });
  await expect(fetchOrderHistoryPage(12, 'google')).resolves.toMatchObject({ page: 0, hasMore: true });
  expect(post).toHaveBeenCalledTimes(1);
  expect(post).toHaveBeenCalledWith('vendor/orders', 'user_id=12&login_type=google&page=0&limit=20&kind=product', {
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    signal: undefined,
  });
});
it('accepts an empty final page and string zero has_more', async () => {
  post.mockResolvedValue({ data: { status: 'success', data: { orders: [], pagination: { page: 1, has_more: '0' } } } });
  await expect(fetchOrderHistoryPage(12, 'mobile', 1)).resolves.toEqual({ orders: [], page: 1, hasMore: false });
});
it('maps every line using unit_price', () => {
  const rows = orderHistoryItems([{ id: 1, placed_at: '2026-09-07 10:00:00', items: [{ id: 2, unit_price: '749.00' }, { id: 3, unit_price: '99.00' }] }], 7, new Date(2026, 8, 7, 12));
  expect(rows).toHaveLength(2);
  expect(rows[0]).toMatchObject({ rowKey: '1_2', price: '749.00' });
});

it('exposes each item customer for display without dropping nested user data', () => {
  const user = { name: 'Ravi', mobile_number: '9999999999', address: { address: 'Indore' }, extra: 'kept' };
  const rows = orderHistoryItems([{
    id: 1, placed_at: '2026-09-07 10:00:00',
    user: { name: 'Order customer' },
    business: { name: 'Shop', address: 'Shop address' },
    items: [{ id: 2, user }, { id: 3, user: { display_name: 'Priya', phone: '8888888888' } }, { id: 4 }],
  }], 7, new Date(2026, 8, 7, 12));
  expect(rows[0]).toMatchObject({ user, customerName: 'Ravi', customerMobile: '9999999999', customerAddress: 'Indore', businessName: 'Shop', address: 'Shop address' });
  expect(rows[0].user).toBe(user);
  expect(rows[1]).toMatchObject({ customerName: 'Priya', customerMobile: '8888888888', customerAddress: '' });
  expect(rows[2]).toMatchObject({ customerName: 'Order customer', customerMobile: '', customerAddress: '' });
});

it('uses delivery address when the customer address is empty, and keeps missing addresses empty', () => {
  const orders = [{ id: 1, placed_at: '2026-09-07 10:00:00', user: { address: ' ' }, delivery_address: { address: 'House 12, Indore' }, items: [{ id: 1 }] },
    { id: 2, placed_at: '2026-09-07 10:00:00', business: { address: 'Shop address' }, items: [{ id: 2 }] }];
  const rows = orderHistoryItems(orders, 7, new Date(2026, 8, 7, 12));
  expect(rows[0].customerAddress).toBe('House 12, Indore');
  expect(rows[1].customerAddress).toBe('');
});

it('reads the order customer address even when a separate user object exists', () => {
  const rows = orderHistoryItems([{
    id: 7, placed_at: '2026-09-10 10:14:17',
    customer: { address: '98-webcraft', name: 'Customer' },
    user: { id: 7632, name: 'Customer' },
    items: [{ id: 1, user: { id: 7632, name: 'Customer' } }],
  }], 7, new Date(2026, 8, 10, 16));
  expect(rows[0].customerAddress).toBe('98-webcraft');
});

it.each([undefined, null, '', '   '])('keeps an absent customer address empty (%s)', address => {
  const rows = orderHistoryItems([{
    id: 7, placed_at: '2026-09-10 10:14:17', customer: { address },
    user: { name: 'Customer' }, items: [{ id: 1 }],
  }], 7, new Date(2026, 8, 10, 16));
  expect(rows[0].customerAddress).toBe('');
});

it('continues pagination when the API supplies total without has_more', async () => {
  post.mockResolvedValue({ data: { status: 'success', data: {
    orders: [{ id: 1 }], pagination: { page: 0, limit: 20, total: 21 },
  } } });
  await expect(fetchOrderHistoryPage(12, 'mobile')).resolves.toMatchObject({ hasMore: true });
});

it('includes the last 7 days in the 30 day range and respects the current time at both boundaries', () => {
  const dates = ['2026-09-11 12:00:00', '2026-09-04 12:00:00', '2026-09-04 11:59:59', '2026-08-12 12:00:00', '2026-08-12 11:59:59', '2026-09-11 12:00:01'];
  const orders = dates.map((placed_at, id) => ({ id, placed_at, items: [{ id }] }));
  const now = new Date(2026, 8, 11, 12);
  expect(orderHistoryItems(orders, 7, now).map(row => row.rowKey)).toEqual(['0_0', '1_1']);
  expect(orderHistoryItems(orders, 30, now).map(row => row.rowKey)).toEqual(['0_0', '1_1', '2_2', '3_3']);
});
