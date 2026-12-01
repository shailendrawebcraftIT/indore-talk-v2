import axiosInstance from '@features/apiConfig';

export async function fetchOrderHistoryPage(
  userId: string | number,
  loginType: string,
  page = 0,
  signal?: AbortSignal,
) {
  const body = { user_id: userId, login_type: loginType, page, limit: 20, kind: 'product' };
  if (__DEV__)
    { /* console.log('[vendor/orders] Request', {
      method: 'POST',
      url: `${axiosInstance.defaults?.baseURL || ''}vendor/orders`,
      body,
    }); */ }
  const encodedBody = Object.entries(body)
    .map(([key, value]) => `${encodeURIComponent(key)}=${encodeURIComponent(String(value))}`)
    .join('&');
  const response = await axiosInstance.post('vendor/orders', encodedBody, {
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    signal,
  });
  if (__DEV__)
    { /* console.log('[vendor/orders] Response', {
      status: response.status,
      data: response.data,
    }); */ }
  const data = response.data?.data;
  if (response.data?.status !== 'success' || !Array.isArray(data?.orders))
    throw new Error(response.data?.message || 'Unable to load order history.');
  const pagination = data.pagination;
  const limit = Number(pagination?.limit) || body.limit;
  const hasMore = pagination?.has_more != null
    ? [true, 1, '1'].includes(pagination.has_more)
    : (page + 1) * limit < Number(pagination?.total || 0);
  if (
    (data.pagination?.page != null && Number(data.pagination.page) !== page) ||
    (hasMore && !data.orders.length)
  )
    throw new Error('Invalid pagination response. Please retry.');
  return { orders: data.orders, page, hasMore };
}

export function orderHistoryItems(
  orders: any[],
  days: number,
  now = new Date(),
) {
  const cutoff = new Date(now);
  // Include records from this time 7/30 days ago through now.
  cutoff.setDate(cutoff.getDate() - days);
  // console.log(cutoff,'cutoff')
  return orders
    .filter(order => {
      const date = new Date(String(order.placed_at).replace(' ', 'T'));
      return date >= cutoff && date <= now;
    })
    .flatMap(order =>
      (order.items || []).map((item: any) => {
        const customer = item.user ?? order.user;
        const customerAddress = [
          order.customer?.address,
          item.user?.address, order.user?.address, order.delivery_address,
        ].map(value => typeof value === 'string' ? value.trim()
          : typeof value?.address === 'string' ? value.address.trim() : '')
          .find(Boolean) || '';
        return {
        ...item,
        customerName: customer?.name || customer?.display_name || '',
        customerMobile: customer?.mobile_number ?? customer?.phone ?? '',
        customerAddress,
        rowKey: `${order.id}_${item.id}`,
        price: item.unit_price,
        actual_price: item.has_discount ? item.mrp_price : null,
        businessName: order.business?.name || '',
        address: order.business?.address || '',
        orderNumber: order.order_number,
        placedAt: order.placed_at,
        };
      }),
    );
}
