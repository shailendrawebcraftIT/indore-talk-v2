jest.mock('../src/features/apiConfig', () => ({ __esModule: true, default: { post: jest.fn() } }));
jest.mock('@react-native-async-storage/async-storage', () => ({ getItem: jest.fn(), setItem: jest.fn() }));
import AsyncStorage from '@react-native-async-storage/async-storage';
import api from '../src/features/apiConfig';
import { fetchVendorAccountStatus, syncVendorAccountStatus } from '../src/features/vendorAccountStatus';
const post = api.post as jest.Mock;
test.each(['active', 'pending', 'inactive'])('uses account status %s rather than the vendor flag', async status => {
  post.mockResolvedValue({ data: { status: 'success', data: { user_id: 1, is_vendor: true, status } } });
  const result = await fetchVendorAccountStatus(1, 'google');
  expect(result.isActive).toBe(status === 'active');
  expect(post).toHaveBeenCalledWith('vendor/account/status', { user_id: 1, login_type: 'google' }, { signal: undefined, timeout: 8000 });
});
test('rejects invalid responses instead of treating them as inactive', async () => {
  post.mockResolvedValue({ data: { status: 'success', data: {} } });
  await expect(fetchVendorAccountStatus(1, 'mobile')).rejects.toThrow('Unable to check');
});

test.each(['active', 'pending'])('writes status only when saved value differs: %s', async saved => {
  jest.clearAllMocks();
  (AsyncStorage.getItem as jest.Mock).mockResolvedValue(saved);
  post.mockResolvedValue({ data: { status: 'success', data: { status: 'active' } } });
  await syncVendorAccountStatus(1, 'mobile');
  expect(AsyncStorage.getItem).toHaveBeenCalledWith('vendor_account_status:mobile:1');
  expect(AsyncStorage.setItem).toHaveBeenCalledTimes(saved === 'active' ? 0 : 1);
});
