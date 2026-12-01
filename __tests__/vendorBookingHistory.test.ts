jest.mock('../src/features/apiConfig', () => ({ __esModule: true, default: { post: jest.fn() } }));
jest.mock('../src/utils/globle', () => ({
  formatDuration: (value: any) => value ? `${value}min` : '',
  getImageSource: (value: string) => value,
}));
import api from '../src/features/apiConfig';
import { fetchBookingHistoryPage, bookingHistoryItems } from '../src/features/vendorBookingHistory';
const post = api.post as jest.Mock;
beforeEach(() => jest.clearAllMocks());
it.each(['bookings', 'orders'])('loads %s without dropping nested users', async key => {
  const rows = [{ id: 1, items: [{ user: { name: 'Priya' } }] }];
  post.mockResolvedValue({ data: { status: 'success', data: { [key]: rows, pagination: { page: 0, has_more: '1' } } } });
  const controller = new AbortController();
  await expect(fetchBookingHistoryPage(2, 'mobile', 0, controller.signal)).resolves.toEqual({ orders: rows, page: 0, hasMore: true });
  expect(post).toHaveBeenCalledWith('vendor/orders', 'user_id=2&login_type=mobile&page=0&limit=20&kind=service', {
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' }, signal: controller.signal,
  });
});
it('rejects unknown response shapes rather than showing a misleading empty list', async () => {
  post.mockResolvedValue({ data: { status: 'success', data: {} } });
  await expect(fetchBookingHistoryPage(2, 'mobile')).rejects.toThrow('unexpected API response');
});
it('maps customer, service and slot details and includes recent bookings in both date ranges', () => {
  const records = [{ id: 1, paid_at: '2026-09-07 10:00:00', placed_at: '2026-08-01 10:00:00', booking: { service_date: '2026-09-09', service_time: '14:00:00', slot_label: '2:00 PM - 2:30 PM' }, items: [{ id: 2, name: 'Hair Cut', unit_price: '149', mrp_price: '199', duration_minutes: 30, user: { name: 'Priya', mobile_number: '9999999999' } }] }, { id: 3, placed_at: '2026-08-20 10:00:00', service: { name: 'Styling' } }];
  const now = new Date(2026, 8, 8, 12);
  const rows = bookingHistoryItems(records, 7, now);
  expect(rows).toHaveLength(1);
  expect(rows[0]).toMatchObject({ rowKey: '1_2', customerName: 'Priya', customerMobile: '9999999999', name: 'Hair Cut', price: 149, actual_price: 199, date: '2026-09-07', time: '2:00 PM - 2:30 PM', duration: '30min' });
  expect(bookingHistoryItems(records, 30, now)).toHaveLength(2);
});
it('rejects a mismatched pagination page', async () => {
  post.mockResolvedValue({ data: { status: 'success', data: { bookings: [], pagination: { page: 4 } } } });
  await expect(fetchBookingHistoryPage(2, 'mobile')).rejects.toThrow('pagination');
});

it('finds older bookings on subsequent pages when pagination only supplies total', async () => {
  const recent = Array.from({ length: 20 }, (_, id) => ({ id, paid_at: '2026-09-07 10:00:00' }));
  const older = [{ id: 21, paid_at: '2026-08-20 10:00:00' }];
  post.mockResolvedValueOnce({ data: { status: 'success', data: { bookings: recent, pagination: { page: 0, limit: 20, total: 21 } } } });
  post.mockResolvedValueOnce({ data: { status: 'success', data: { bookings: older, pagination: { page: 1, limit: 20, total: 21 } } } });
  const first = await fetchBookingHistoryPage(2, 'mobile');
  const now = new Date(2026, 8, 8, 12);
  expect(first.hasMore).toBe(true);
  expect(bookingHistoryItems(first.orders, 30, now)).toHaveLength(20);
  const next = await fetchBookingHistoryPage(2, 'mobile', 1);
  expect(next.hasMore).toBe(false);
  expect(bookingHistoryItems([...first.orders, ...next.orders], 30, now)).toHaveLength(21);
});

it('uses inclusive 7 and 30 day ranges and excludes older and future bookings', () => {
  const dates = ['2026-09-11 12:00:00', '2026-09-04 12:00:00', '2026-09-04 11:59:59', '2026-08-12 12:00:00', '2026-08-12 11:59:59', '2026-09-11 12:00:01'];
  const records = dates.map((paid_at, id) => ({ id, paid_at }));
  const now = new Date(2026, 8, 11, 12);
  expect(bookingHistoryItems(records, 7, now).map(row => row.rowKey)).toEqual(['0_0', '1_1']);
  expect(bookingHistoryItems(records, 30, now).map(row => row.rowKey)).toEqual(['0_0', '1_1', '2_2', '3_3']);
});
