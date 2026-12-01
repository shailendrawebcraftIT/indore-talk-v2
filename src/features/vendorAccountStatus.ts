import axiosInstance from '@features/apiConfig';
import AsyncStorage from '@react-native-async-storage/async-storage';

export const vendorAccountStatusKey = (userId: string | number, loginType: string) =>
  `vendor_account_status:${loginType}:${userId}`;

export async function syncVendorAccountStatus(userId: string | number, loginType: string) {
  const result = await fetchVendorAccountStatus(userId, loginType);
  const key = vendorAccountStatusKey(userId, loginType);
  const saved = await AsyncStorage.getItem(key);
  if (saved !== result.status) await AsyncStorage.setItem(key, result.status);
  return result;
}

export async function fetchVendorAccountStatus(
  userId: string | number,
  loginType: string,
  signal?: AbortSignal,
) {
  const response = await axiosInstance.post('vendor/account/status', {
    user_id: userId,
    login_type: loginType,
  }, { signal, timeout: 8000 });
  const data = response.data?.data;
  if (response.data?.status !== 'success' || typeof data?.status !== 'string') {
    throw new Error(response.data?.message || 'Unable to check vendor account status.');
  }
  return { ...data, isActive: data.status === 'active' };
}
