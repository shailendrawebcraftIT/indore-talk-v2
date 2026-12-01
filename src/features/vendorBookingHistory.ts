import axiosInstance from '@features/apiConfig';
import { formatDuration, getImageSource } from '@utils/globle';

export async function fetchBookingHistoryPage(
  userId: string | number,
  loginType: string,
  page = 0,
  signal?: AbortSignal,
) {
  const body = { user_id: userId, login_type: loginType, page, limit: 20, kind: 'service' };
  const encodedBody = Object.entries(body)
    .map(([key, value]) => `${encodeURIComponent(key)}=${encodeURIComponent(String(value))}`)
    .join('&');
  const response = await axiosInstance.post('vendor/orders', encodedBody, {
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    signal,
  });
  const data = response.data?.data;
  const bookings = data?.orders ?? data?.bookings;
  if (response.data?.status !== 'success' || !Array.isArray(bookings)) {
    throw new Error(response.data?.message || 'Unable to load booking history: unexpected API response.');
  }
  const pagination = data.pagination;
  const limit = Number(pagination?.limit) || body.limit;
  const hasMore = pagination?.has_more != null
    ? [true, 1, '1'].includes(pagination.has_more)
    : (page + 1) * limit < Number(pagination?.total || 0);
  if (
    (data.pagination?.page != null && Number(data.pagination.page) !== page) ||
    (hasMore && !bookings.length)
  ) {
    throw new Error('Invalid pagination response. Please retry.');
  }
  // The shared history hook keeps raw records and handles refresh/pagination.
  return { orders: bookings, page, hasMore };
}

export function bookingHistoryItems(records: any[], days: number, now = new Date()) {
  const cutoff = new Date(now);
  // Include records from this time 7/30 days ago through now.
  cutoff.setDate(cutoff.getDate() - days);
  return records.flatMap(record => {
    const booking = record.booking ?? record;
    const date = new Date(String(record.paid_at ?? record.placed_at ?? record.created_at ?? booking.service_date).replace(' ', 'T'));
    if (!(date <= now && date >= cutoff)) return [];
    const items = record.items?.length ? record.items : [record];
    return items.map((item: any, index: number) => {
      const service = item.service ?? record.service ?? item;
      const slot = item.booking ?? booking;
      const user = item.user ?? record.user ?? record.customer;
      const address = slot.address ?? record.delivery_address ?? user?.address ?? record.business?.address;
      const image = service.images?.[0]?.url || service.image || item.image;
      const price = Number(item.unit_price ?? service.sale_price ?? item.price ?? record.total_amount) || 0;
      const mrp = Number(item.mrp_price ?? service.mrp_price) || 0;
      return {
        ...record,
        ...item,
        rowKey: `${record.id}_${item.id ?? index}`,
        name: service.name || item.name || record.title || '',
        price,
        actual_price: mrp > price ? mrp : null,
        customerName: user?.name || user?.display_name || '',
        customerMobile: user?.mobile_number ?? user?.phone ?? '',
        address: typeof address === 'string' ? address : address?.address || '',
        date: record.paid_at ? String(record.paid_at).split(/[T ]/)[0] : '',
        time: slot.slot_label || '',
        duration: formatDuration(slot.duration_minutes ?? service.duration_minutes),
        image: image ? getImageSource(image) : null,
      };
    });
  });
}
