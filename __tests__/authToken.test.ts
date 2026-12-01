/** @jest-environment-options {"customExportConditions": ["node", "node-addons"]} */
import {configureStore} from '@reduxjs/toolkit';
import AsyncStorage from '@react-native-async-storage/async-storage';
import axiosInstance from '../src/features/apiConfig';
import login, {loginThunk} from '../src/features/slice/loginSlice';
import otp, {otpVerifyThunk} from '../src/features/slice/verifyOtpSlice';

jest.mock('@react-native-async-storage/async-storage', () => ({
  getItem: jest.fn().mockResolvedValue(null),
  setItem: jest.fn().mockResolvedValue(undefined),
  removeItem: jest.fn().mockResolvedValue(undefined),
}));
jest.mock('../src/features/apiConfig', () => ({post: jest.fn()}));

const post = axiosInstance.post as jest.Mock;
const makeStore = () => configureStore({reducer: {login, otp}});
beforeEach(() => jest.clearAllMocks());

test('OTP saves its token before completing', async () => {
  post.mockResolvedValue({data: {accessToken: 'otp-token'}});
  await makeStore().dispatch(otpVerifyThunk({params: {}})).unwrap();
  expect(AsyncStorage.setItem).toHaveBeenCalledWith('access_token', 'otp-token');
});

test('missing OTP token rejects instead of reporting success', async () => {
  post.mockResolvedValue({data: {message: 'OTP verified successfully.'}});
  await expect(makeStore().dispatch(otpVerifyThunk({params: {}})).unwrap()).rejects.toBeDefined();
  expect(AsyncStorage.setItem).not.toHaveBeenCalled();
});

test('nested OTP token is trimmed, stored and returned for the login call', async () => {
  post.mockResolvedValue({data: {status: 'success', data: {access_token: '  nested-token  '}}});
  const result = await makeStore().dispatch(otpVerifyThunk({params: {}})).unwrap();
  expect(result.accessToken).toBe('nested-token');
  expect(AsyncStorage.setItem).toHaveBeenCalledWith('access_token', 'nested-token');
});

test('failed OTP response cannot replace the saved token', async () => {
  post.mockResolvedValue({data: {status: 'fail', accessToken: 'rejected-token'}});
  await expect(makeStore().dispatch(otpVerifyThunk({params: {}})).unwrap()).rejects.toBeDefined();
  expect(AsyncStorage.setItem).not.toHaveBeenCalled();
});

test('OTP storage failure stops login progression', async () => {
  post.mockResolvedValue({data: {accessToken: 'otp-token'}});
  (AsyncStorage.setItem as jest.Mock).mockRejectedValueOnce(new Error('Storage failed'));
  await expect(makeStore().dispatch(otpVerifyThunk({params: {}})).unwrap()).rejects.toMatchObject({message: 'Storage failed'});
});

test('login saves the new token and converts numeric profile values', async () => {
  post.mockResolvedValue({data: {accessToken: 'new-token', data: {mobile_number: 1234567890}}});
  await makeStore().dispatch(loginThunk({params: {login_type: 'mobile'}})).unwrap();
  expect(AsyncStorage.setItem).toHaveBeenCalledWith('access_token', 'new-token');
  expect(AsyncStorage.setItem).toHaveBeenCalledWith('mobile_number', '1234567890');
  expect(AsyncStorage.removeItem).toHaveBeenCalledWith('emailId');
});

test('login without a replacement token preserves the OTP token', async () => {
  post.mockResolvedValue({data: {on_board_status: 'signup'}});
  await makeStore().dispatch(loginThunk({params: {}})).unwrap();
  expect(AsyncStorage.setItem).not.toHaveBeenCalled();
});

test('storage failure rejects login', async () => {
  post.mockResolvedValue({data: {accessToken: 'new-token'}});
  (AsyncStorage.setItem as jest.Mock).mockRejectedValueOnce(new Error('Storage failed'));
  await expect(makeStore().dispatch(loginThunk({params: {}})).unwrap()).rejects.toMatchObject({message: 'Storage failed'});
});

test.each(['mobile', 'google'])('fresh %s login saves active vendor status before completing', async loginType => {
  post.mockResolvedValueOnce({data: {accessToken: 'new-token', on_board_status: 'signin', data: {id: 42}}});
  post.mockImplementationOnce(async () => {
    expect(AsyncStorage.setItem).toHaveBeenCalledWith('access_token', 'new-token');
    return {data: {status: 'success', data: {user_id: 42, status: 'active', is_vendor: true}}};
  });
  await makeStore().dispatch(loginThunk({params: {login_type: loginType}})).unwrap();
  expect(post).toHaveBeenLastCalledWith('vendor/account/status', {
    user_id: 42, login_type: loginType,
  }, {signal: undefined, timeout: 8000});
  expect(AsyncStorage.setItem).toHaveBeenCalledWith(`vendor_account_status:${loginType}:42`, 'active');
  const profileWrite = (AsyncStorage.setItem as jest.Mock).mock.calls.find(([key]) => key === 'profile');
  expect(JSON.parse(profileWrite[1]).social_provider.login_type).toBe(loginType);
});

test('status-check failure preserves successful login and cached vendor status', async () => {
  post.mockResolvedValueOnce({data: {accessToken: 'new-token', on_board_status: 'signin', data: {id: 42}}});
  post.mockRejectedValueOnce(new Error('Offline'));
  await expect(makeStore().dispatch(loginThunk({params: {login_type: 'mobile'}})).unwrap()).resolves.toMatchObject({on_board_status: 'signin'});
  expect(AsyncStorage.removeItem).not.toHaveBeenCalledWith('vendor_account_status:mobile:42');
});
