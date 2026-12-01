import { useCallback, useRef, useState } from 'react';
import { useFocusEffect } from '@react-navigation/native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import axios from 'axios';
import { fetchOrderHistoryPage } from '@features/vendorOrderHistory';

export default function useOrderHistory(
  fetchPage = fetchOrderHistoryPage,
  resource = 'orders',
) {
  const [orders, setOrders] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [error, setError] = useState('');
  const [more, setMore] = useState(false);
  const page = useRef(-1);
  const hasMore = useRef(false);
  const pending = useRef<AbortController | null>(null);
  const failedAppend = useRef(false);

  const load = useCallback(async (append = false) => {
    if (append && (pending.current || !hasMore.current)) return;
    pending.current?.abort();
    const controller = new AbortController();
    pending.current = controller;
    failedAppend.current = append;
    setError('');
    setLoading(!append);
    setLoadingMore(append);
    try {
      const [raw, token] = await Promise.all([
        AsyncStorage.getItem('profile'),
        AsyncStorage.getItem('access_token'),
      ]);
      if (controller.signal.aborted) return;
      const profile = raw ? JSON.parse(raw) : null;
      const userId = profile?.id;
      const loginType = profile?.social_provider?.login_type || 'mobile';
      if (__DEV__)
        { /* console.log(`[${resource}/history] Session`, {
          userId,
          loginType,
          hasToken: Boolean(token),
        }); */ }
      if (!userId || !loginType || !token)
        throw new Error(`Please sign in again to load your ${resource}.`);
      const result = await fetchPage(
        userId,
        loginType,
        append ? page.current + 1 : 0,
        controller.signal,
      );
      if (controller.signal.aborted) return;
      setOrders(current =>
        append
          ? [
              ...current,
              ...result.orders.filter(
                (order: any) =>
                  !current.some(existing => existing.id === order.id),
              ),
            ]
          : result.orders,
      );
      page.current = result.page;
      hasMore.current = result.hasMore;
      setMore(result.hasMore);
    } catch (failure) {
      if (controller.signal.aborted) return;
      const serverMessage = axios.isAxiosError(failure)
        ? failure.response?.data?.message
        : undefined;
      const message =
        typeof serverMessage === 'string'
          ? serverMessage
          : failure instanceof Error
          ? failure.message
          : `Unable to load ${resource}.`;
      setError(message);
      if (__DEV__)
        { /* console.log(`[${resource}/history] Error`, {
          message,
          status: axios.isAxiosError(failure)
            ? failure.response?.status
            : undefined,
          data: axios.isAxiosError(failure)
            ? failure.response?.data
            : undefined,
        }); */ }
    } finally {
      if (pending.current === controller) {
        pending.current = null;
        setLoading(false);
        setLoadingMore(false);
      }
    }
  }, [fetchPage, resource]);

  useFocusEffect(
    useCallback(() => {
      load();
      return () => {
        pending.current?.abort();
        pending.current = null;
      };
    }, [load]),
  );

  return {
    orders,
    loading,
    loadingMore,
    error,
    hasMore: more,
    refresh: () => load(),
    loadMore: () => {
      if (!error) load(true);
    },
    retry: () => load(failedAppend.current),
  };
}
