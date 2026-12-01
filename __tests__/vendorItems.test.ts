import NativeFormData from 'react-native/Libraries/Network/FormData';

beforeAll(() => { global.FormData = NativeFormData as any; });
jest.mock('../src/features/apiConfig', () => ({
  __esModule: true,
  default: { post: jest.fn(), getUri: jest.fn(() => '/api/vendor/items') },
}));
jest.mock('../src/utils/globle', () => ({
  getImageSource: (value: string) => value,
  formatDuration: (value: number) => `${value}min`,
}));

import api from '../src/features/apiConfig';
import {
  fetchVendorItems,
  fetchVendorDashboard,
  getMenuSubTitle,
  createVendorProduct,
  updateVendorStatus,
  toggleVendorItem,
} from '../src/features/vendorService';

it('sends dashboard fields as URL-encoded form data with mobile fallback', async () => {
  (api.post as jest.Mock).mockResolvedValueOnce({
    data: { status: 'success', data: {} },
  });
  await fetchVendorDashboard({ user_id: 2 });
  expect(api.post).toHaveBeenCalledWith('vendor/dashboard', 'user_id=2&login_type=mobile', {
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
  });
});

const post = api.post as jest.Mock;

it('preserves new dashboard fields and raw recent rows while displaying separate history counts', async () => {
  const recent = [
    { id: 1, kind: 'product', title: 'Product order', user: { name: 'Customer' }, items: [{ user: { id: 4 } }] },
    { id: 2, kind: 'service', title: 'Booking' },
  ];
  post.mockResolvedValueOnce({ data: { status: 'success', data: {
    order_history: 5, booking_history: 2, new_field: 'preserved', recent,
    counts: { orders_this_month: 99, new_count: 7, products: { extra: 3 } },
    revenue: { currency: 'INR' },
  } } });
  const result = await fetchVendorDashboard({ user_id: 2 });
  expect(result).toMatchObject({
    order_history: 5, booking_history: 2, new_field: 'preserved', recent,
    counts: { new_count: 7, products: { extra: 3 } }, revenue: { currency: 'INR' },
  });
  expect(result.recent).toBe(recent);
  expect(result.recentByTab.Products[0]).toMatchObject({ id: 1, name: 'Customer' });
  expect(result.recentByTab.Services[0]).toMatchObject({ id: 2, name: 'Booking' });
  expect(getMenuSubTitle('order-history', result.counts)).toBe('5 orders');
  expect(getMenuSubTitle('booking-history', result.counts)).toBe('2 bookings');
  expect(getMenuSubTitle('order-history', { orderHistory: 0, ordersThisMonth: 99 })).toBe('0 orders');
});

beforeEach(() => jest.clearAllMocks());

it('shows recent services as customer name followed by service and 12-hour time', async () => {
  post.mockResolvedValueOnce({ data: { status: 'success', data: { recent: [{
    id: 1, kind: 'service', total_amount: 500,
    booking: { service_date: '2026-09-08', service_time: '14:00:00' },
    items: [{ name: 'Hair Cut', user: { name: 'Priya M.' } }],
  }] } } });
  const result = await fetchVendorDashboard({ user_id: 2 });
  expect(result.recentByTab.Services[0]).toMatchObject({
    name: 'Priya M.', detail: 'Hair Cut 2:00 PM', amount: 500,
  });
});

it('keeps history counts sent at the response root beside data', async () => {
  post.mockResolvedValueOnce({ data: {
    status: 'success', order_history: 5, booking_history: 2,
    new_server_field: { enabled: true },
    data: { counts: { orders_this_month: 99 }, recent: [] },
  } });
  const result = await fetchVendorDashboard({ user_id: 2 });
  expect(result).toMatchObject({
    order_history: 5, booking_history: 2,
    new_server_field: { enabled: true }, recent: [],
  });
  expect(getMenuSubTitle('order-history', result.counts)).toBe('5 orders');
  expect(getMenuSubTitle('booking-history', result.counts)).toBe('2 bookings');
});

it('uses nested dashboard counts when both response levels define them', async () => {
  post.mockResolvedValueOnce({ data: {
    status: 'success', order_history: 5, booking_history: 2,
    data: { order_history: 0, booking_history: 0, recent: [] },
  } });
  const result = await fetchVendorDashboard({ user_id: 2 });
  expect(getMenuSubTitle('order-history', result.counts)).toBe('0 orders');
  expect(getMenuSubTitle('booking-history', result.counts)).toBe('0 bookings');
});

it.each(['product', 'service'] as const)(
  'updates %s using the server status',
  async kind => {
    post.mockResolvedValue({
      data: { status: 'success', data: { id: 51, is_active: 0 } },
    });
    await expect(toggleVendorItem(42, kind, 51, true)).resolves.toMatchObject({
      isActive: false,
    });
    expect(post).toHaveBeenCalledWith(
      'vendor/item/toggle',
      {
        user_id: 42,
        login_type: 'mobile',
        kind,
        item_id: 51,
        is_active: 1,
      },
      { headers: { 'Content-Type': 'application/json' } },
    );
  },
);

it('sends zero when disabling and handles a wrapped updated item', async () => {
  post.mockResolvedValue({
    data: { status: 'success', data: { item: { id: 51, is_active: '0' } } },
  });
  await expect(
    toggleVendorItem(42, 'service', 51, false),
  ).resolves.toMatchObject({ isActive: false });
  expect(post.mock.calls[0][1].is_active).toBe(0);
});

it('rejects a toggle response for a different item', async () => {
  post.mockResolvedValue({
    data: { status: 'success', data: { id: 52, is_active: 1 } },
  });
  await expect(toggleVendorItem(42, 'product', 51, true)).rejects.toThrow(
    'Unable to update item status',
  );
});

it.each(['product', 'service'] as const)(
  'sends the exact JSON contract for %s',
  async kind => {
    post.mockResolvedValue({
      status: 200,
      data: { status: 'success', data: { items: [] } },
    });
    await expect(fetchVendorItems(42, kind)).resolves.toEqual([]);
    expect(post).toHaveBeenCalledWith(
      'vendor/items',
      {
        user_id: 42,
        login_type: 'mobile',
        kind,
      },
      { headers: { 'Content-Type': 'application/json' }, signal: undefined },
    );
  },
);

it('normalizes prices and string status without treating zero as active', async () => {
  post.mockResolvedValue({
    data: {
      data: {
        items: [
          {
            id: 1,
            sale_price: '0',
            mrp_price: '100',
            has_discount: '0',
            is_active: '0',
            duration_minutes: 30,
          },
        ],
      },
    },
  });
  const [item] = await fetchVendorItems(42, 'service');
  expect(item).toMatchObject({
    price: 0,
    actual_price: null,
    isActive: false,
    duration: '30min',
  });
});

it('surfaces API failures instead of showing an empty list', async () => {
  post.mockResolvedValue({
    data: { status: 'error', message: 'Vendor not found' },
  });
  await expect(fetchVendorItems(42, 'product')).rejects.toThrow(
    'Vendor not found',
  );
});

it('rejects unexpected response shapes', async () => {
  post.mockResolvedValue({ data: { status: 'success', data: {} } });
  await expect(fetchVendorItems(42, 'product')).rejects.toThrow(
    'unexpected API response',
  );
});

it.each([
  [true, 1],
  [false, 0],
] as const)('sends numeric status for %s', async (isOpen, expected) => {
  post.mockResolvedValue({
    data: { status: 'success', data: { business_id: 1, is_open: false } },
  });
  await expect(
    updateVendorStatus({ user_id: 42, is_open: isOpen }),
  ).resolves.toEqual({ business_id: 1, is_open: false });
  expect(post).toHaveBeenCalledWith(
    'vendor/status',
    {
      user_id: 42,
      login_type: 'mobile',
      is_open: expected,
    },
    { headers: { 'Content-Type': 'application/json' } },
  );
});

it('rejects invalid status responses', async () => {
  post.mockResolvedValue({
    data: { status: 'success', data: { is_open: 'false' } },
  });
  await expect(
    updateVendorStatus({ user_id: 42, is_open: true }),
  ).rejects.toThrow('Unable to update business status');
});

it('creates a product with exact string prices and preserves server discount', async () => {
  const item = {
    id: 99,
    mrp_price: '899.00',
    sale_price: '749.00',
    discount_percent: 17,
  };
  post.mockResolvedValue({
    data: { status: 'success', data: { created: true, item } },
  });
  const body = {
    user_id: 1,
    login_type: 'google',
    business_id: 11,
    name: 'Kaju Katli',
    mrp_price: '899.00',
    sale_price: '749.00',
    is_active: 1 as const,
  };
  await expect(createVendorProduct(body)).resolves.toEqual(item);
  expect(post).toHaveBeenCalledWith('products', expect.any(FormData), {
    headers: { 'Content-Type': 'multipart/form-data' },
  });
  const parts = post.mock.calls[0][1].getParts();
  expect(parts.find((part: any) => part.fieldName === 'mrp_price').string).toBe(
    '899.00',
  );
  expect(
    parts.find((part: any) => part.fieldName === 'sale_price').string,
  ).toBe('749.00');
});

it('does not report product creation on a failed API response', async () => {
  post.mockResolvedValue({
    data: { status: 'error', message: 'Invalid business' },
  });
  await expect(
    createVendorProduct({
      user_id: 1,
      login_type: 'mobile',
      name: 'Test',
      mrp_price: '99',
      is_active: 1,
    }),
  ).rejects.toThrow('Invalid business');
});

it('uploads the selected product image as a multipart file', async () => {
  post.mockResolvedValue({
    data: { status: 'success', data: { created: true, item: { id: 99 } } },
  });
  await createVendorProduct({
    user_id: 1,
    login_type: 'mobile',
    name: 'Product',
    mrp_price: '99.00',
    is_active: 1,
    image: {
      uri: 'file:///product.png',
      type: 'image/png',
      fileName: 'product.png',
    },
  });
  expect(post.mock.calls[0][1].getParts()).toEqual(
    expect.arrayContaining([
      expect.objectContaining({
        fieldName: 'image',
        uri: 'file:///product.png',
        name: 'product.png',
        type: 'image/png',
      }),
    ]),
  );
});
