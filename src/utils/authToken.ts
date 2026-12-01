import AsyncStorage from '@react-native-async-storage/async-storage';

export const ACCESS_TOKEN_KEY = 'access_token';

export function normalizeAccessToken(value: unknown): string | null {
  if (typeof value !== 'string') return null;
  const token = value.trim();
  return token && token !== 'null' && token !== 'undefined' ? token : null;
}

export function getResponseAccessToken(payload: any): string | null {
  return normalizeAccessToken(
    payload?.accessToken ?? payload?.access_token ??
    payload?.data?.accessToken ?? payload?.data?.access_token,
  );
}

export async function getStoredAccessToken(): Promise<string | null> {
  return normalizeAccessToken(await AsyncStorage.getItem(ACCESS_TOKEN_KEY));
}

export async function saveAccessToken(value: unknown): Promise<string> {
  const token = normalizeAccessToken(value);
  if (!token) throw new Error('Invalid access token. Please sign in again.');
  await AsyncStorage.setItem(ACCESS_TOKEN_KEY, token);
  return token;
}
