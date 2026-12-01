import { useCallback, useRef, useState } from 'react';
import { useFocusEffect } from '@react-navigation/native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import axios from 'axios';
import {
  fetchVendorItems,
  deleteVendorProduct,
  deleteVendorService,
  toggleVendorItem,
  VendorItemKind,
} from '@features/vendorService';
import Toast from 'react-native-toast-message';

export default function useVendorItems(kind: VendorItemKind) {
  const [items, setItems] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const activeRequest = useRef<AbortController | null>(null);
  const togglePending = useRef(false);
  const [updating, setUpdating] = useState(false);
  const generation = useRef(0);
  const focused = useRef(false);

  const refresh = useCallback(async () => {
    if (togglePending.current) return;
    activeRequest.current?.abort();
    const controller = new AbortController();
    activeRequest.current = controller;
    setLoading(true);
    setError('');
    try {
      // Read the current session before each request, including return-to-screen refreshes.
      const [storedProfile, token] = await Promise.all([
        AsyncStorage.getItem('profile'),
        AsyncStorage.getItem('access_token'),
      ]);
      if (controller.signal.aborted) return;
      const profile = storedProfile ? JSON.parse(storedProfile) : null;
      if (!profile?.id || !token) {
        setItems([]);
        throw new Error('Please sign in to view your items.');
      }
      const result = await fetchVendorItems(
        profile.id,
        kind,
        controller.signal,
      );
      if (!controller.signal.aborted) setItems(result);
    } catch (requestError) {
      if (controller.signal.aborted) return;
      const serverMessage = axios.isAxiosError(requestError)
        ? requestError.response?.data?.message
        : undefined;
      const message =
        typeof serverMessage === 'string'
          ? serverMessage
          : requestError instanceof Error
          ? requestError.message
          : 'Unable to load your items.';
      setError(message);
      if (__DEV__) {
        /* console.log('[vendor/items] Error', {
          kind,
          message,
          status: axios.isAxiosError(requestError)
            ? requestError.response?.status
            : undefined,
        }); */
      }
    } finally {
      if (!controller.signal.aborted) setLoading(false);
    }
  }, [kind]);

  useFocusEffect(
    useCallback(() => {
      focused.current = true;
      setUpdating(togglePending.current);
      refresh();
      return () => {
        focused.current = false;
        activeRequest.current?.abort();
        generation.current += 1;
      };
    }, [refresh]),
  );

  const toggleItem = useCallback(
    async (itemId: string | number, value: boolean) => {
      if (togglePending.current || loading) return;
      togglePending.current = true;
      setUpdating(true);
      const requestGeneration = generation.current;
      try {
        const [storedProfile, token] = await Promise.all([
          AsyncStorage.getItem('profile'),
          AsyncStorage.getItem('access_token'),
        ]);
        if (requestGeneration !== generation.current) return;
        const profile = storedProfile ? JSON.parse(storedProfile) : null;
        if (!profile?.id || !token)
          throw new Error('Please sign in to update your items.');
        const updated = await toggleVendorItem(profile.id, kind, itemId, value);
        if (requestGeneration === generation.current) {
          setItems(current =>
            current.map(item =>
              String(item.id) === String(itemId)
                ? {
                    ...item,
                    is_active: updated.is_active,
                    isActive: updated.isActive,
                  }
                : item,
            ),
          );
        }
      } catch (requestError) {
        const message = axios.isAxiosError(requestError)
          ? requestError.response?.data?.message || requestError.message
          : requestError instanceof Error
          ? requestError.message
          : 'Unable to update item status.';
        if (__DEV__)
          { /* console.log('[vendor/item/toggle] Error', { kind, itemId, message }); */ }
        if (requestGeneration === generation.current) {
          Toast.show({ type: 'normalToast', props: { msg: message } });
        }
      } finally {
        togglePending.current = false;
        if (focused.current) {
          setUpdating(false);
          if (requestGeneration !== generation.current) refresh();
        }
      }
    },
    [kind, loading, refresh],
  );

  const deleteItem = useCallback(async (itemId: string | number) => {
    if (togglePending.current || loading) return;
    togglePending.current = true;
    setUpdating(true);
    activeRequest.current?.abort();
    const requestGeneration = generation.current;
    try {
      const [raw, token] = await Promise.all([
        AsyncStorage.getItem('profile'), AsyncStorage.getItem('access_token'),
      ]);
      if (requestGeneration !== generation.current) return;
      const profile = raw ? JSON.parse(raw) : null;
      if (!profile?.id || !token) throw new Error(`Please sign in to delete your ${kind}.`);
      const remove = kind === 'service' ? deleteVendorService : deleteVendorProduct;
      await remove(itemId, profile.id, profile.social_provider?.login_type || 'mobile');
      if (requestGeneration === generation.current) {
        setItems(current => current.filter(item => String(item.id) !== String(itemId)));
        Toast.show({ type: 'normalToast', props: { msg: kind === 'service' ? 'Service deleted successfully.' : 'Product deleted successfully.' } });
      }
    } catch (failure) {
      const message = axios.isAxiosError(failure)
        ? failure.response?.data?.message || failure.message
        : failure instanceof Error ? failure.message : `Unable to delete ${kind}.`;
      if (requestGeneration === generation.current) {
        Toast.show({ type: 'normalToast', props: { msg: message } });
      }
    } finally {
      togglePending.current = false;
      if (focused.current) {
        setUpdating(false);
        if (requestGeneration !== generation.current) refresh();
      }
    }
  }, [kind, loading, refresh]);

  return { items, loading, error, refresh, toggleItem, updating, deleteProduct: deleteItem, deleteService: deleteItem };
}
