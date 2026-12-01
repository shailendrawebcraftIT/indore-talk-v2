import axiosInstance from '@features/apiConfig';
import AsyncStorage from '@react-native-async-storage/async-storage';
import {createSlice, createAsyncThunk} from '@reduxjs/toolkit';
import { getResponseAccessToken, saveAccessToken } from '@utils/authToken';
import { syncVendorAccountStatus } from '@features/vendorAccountStatus';

interface LoginState {
  loginRes: any;
  loading: boolean;
  error: string | null;
}

const initialState: LoginState = {
  loginRes: null,
  loading: false,
  error: null,
};

export const loginThunk = createAsyncThunk(
  'login/login',
  async ({params}: any) => {
    const loginVerify =
      params?.login_type == 'mobile' ? 'mobile-login' : 'login';
    const response = await axiosInstance.post(loginVerify, params);
    if (['fail', 'error'].includes(response?.data?.status)) {
      throw new Error(response.data.message || 'Login failed');
    }
    const returnedProfile = response.data?.data;
    const loginType = returnedProfile?.social_provider?.login_type || params?.login_type || 'mobile';
    const profile = returnedProfile ? {
      ...returnedProfile,
      social_provider: { ...returnedProfile.social_provider, login_type: loginType },
    } : undefined;
    const accessToken = response.data?.accessToken ?? response.data?.access_token ?? profile?.accessToken ?? profile?.access_token;
    if (accessToken !== undefined) {
      const token = getResponseAccessToken(response.data);
      if (!token) {
        throw new Error('Login returned an invalid access token.');
      }
      await saveAccessToken(token);
    }
    if (profile) {
      await AsyncStorage.setItem('profile', JSON.stringify(profile));
      await Promise.all(
        [
          ['display_name', profile.display_name],
          ['emailId', profile.email],
          ['mobile_number', profile.mobile_number],
        ].map(([key, value]) =>
          value == null
            ? AsyncStorage.removeItem(key)
            : AsyncStorage.setItem(key, String(value)),
        ),
      );
      if (profile.id) {
        // Fresh login bypasses Splash. Save the status before navigating to
        // BottomTab so More can keep reading local storage without an API call.
        try {
          await syncVendorAccountStatus(profile.id, loginType);
        } catch {
          // A status-check failure must not undo a successful login. Keep cache.
        }
      }
    }

    return response?.data;
  },
);

const loginSlice = createSlice({
  name: 'login',
  initialState,
  reducers: {},
  extraReducers: builder => {
    builder
      .addCase(loginThunk.pending, state => {
        state.loading = true;
        state.error = null;
      })
      .addCase(loginThunk.fulfilled, (state, action) => {
        state.loading = false;
        state.loginRes = action.payload;
      })
      .addCase(loginThunk.rejected, (state, action) => {
        state.loading = false;
        state.error = action.error.message || 'Login failed';
      });
  },
});

export default loginSlice.reducer;
