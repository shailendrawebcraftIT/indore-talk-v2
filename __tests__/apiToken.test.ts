import AsyncStorage from '@react-native-async-storage/async-storage';
import api from '../src/features/apiConfig';

jest.mock('@react-native-async-storage/async-storage', () => ({ getItem: jest.fn() }));
jest.mock('../src/utils/globle', () => ({ showSessionExpireAlert: jest.fn() }));
jest.mock('react-native-toast-message', () => ({ show: jest.fn() }));

const adapter = jest.fn(async (config: any) => ({
  data: { status: 'success' }, status: 200, statusText: 'OK', headers: {}, config,
}));
beforeEach(() => jest.clearAllMocks());

test('each request reads the latest stored token and preserves content type', async () => {
  (AsyncStorage.getItem as jest.Mock).mockResolvedValueOnce(' first ').mockResolvedValueOnce('second');
  await api.post('vendor/dashboard', 'user_id=2', {
    adapter, headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
  });
  await api.get('vendor/items', { adapter });
  expect(adapter.mock.calls[0][0].headers.token).toBe('first');
  expect(adapter.mock.calls[0][0].headers['Content-Type']).toBe('application/x-www-form-urlencoded');
  expect(adapter.mock.calls[1][0].headers.token).toBe('second');
  expect(AsyncStorage.getItem).toHaveBeenCalledWith('access_token');
});

test.each([null, '', '  ', 'null', 'undefined'])('does not send stale headers when stored token is %s', async value => {
  (AsyncStorage.getItem as jest.Mock).mockResolvedValue(value);
  await api.get('vendor/items', { adapter, headers: { token: 'stale' } });
  expect(adapter.mock.calls[0][0].headers.token).toBeUndefined();
});
