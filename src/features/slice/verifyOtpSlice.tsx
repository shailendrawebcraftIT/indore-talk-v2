import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import AsyncStorage from '@react-native-async-storage/async-storage';
import axiosInstance from '@features/apiConfig';
import { getResponseAccessToken, saveAccessToken } from '@utils/authToken';

interface OtpState {
  otpRes: string | null;
  loading: boolean;
  error: string | null;
}

const initialState: OtpState = {
  otpRes: null,
  loading: false,
  error: null,
};

export const otpVerifyThunk = createAsyncThunk(
  'otp/verify',
  async ({ params }: any) => {
    const response = await axiosInstance.post('verify-otp', params);
    if (['fail', 'error'].includes(response.data?.status)) {
      throw new Error(response.data?.message || 'OTP verification failed.');
    }
    const token = getResponseAccessToken(response.data);
    if (!token) {
      throw new Error('Verification did not return a valid access token. Please try again.');
    }
    await saveAccessToken(token);
    await AsyncStorage.setItem('loginDate', new Date().toISOString());
    return { ...response.data, accessToken: token };
  },
);

const verifyOtpSlice = createSlice({
  name: 'otp',
  initialState,
  reducers: {
    logout: state => {
      state.otpRes = null;
      state.loading = false;
      state.error = null;
      AsyncStorage.removeItem('access_token');
      AsyncStorage.removeItem('refress_token');
    },
  },
  extraReducers: builder => {
    builder
      .addCase(otpVerifyThunk.pending, state => {
        state.loading = true;
        state.error = null;
      })
      .addCase(otpVerifyThunk.fulfilled, (state, action) => {
        state.loading = false;
        state.otpRes = action.payload;
      })
      .addCase(otpVerifyThunk.rejected, (state, action) => {
        state.loading = false;
        state.error = action.error.message || 'Verification failed';
      });
  },
});

export const { logout } = verifyOtpSlice.actions;
export default verifyOtpSlice.reducer;
