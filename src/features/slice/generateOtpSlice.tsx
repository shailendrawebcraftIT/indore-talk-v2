
import axiosInstance from '@features/apiConfig';
import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';

interface generateOtpState {
    generateOtpRes: string | null;
    loading: boolean;
    error: string | null;
}

const initialState: generateOtpState = {
    generateOtpRes: null,
    loading: false,
    error: null,
};

export const generateOtpThunk = createAsyncThunk(
    'generateOtp/generateOtp',
    async ({ params }: any) => {
        const response = await axiosInstance.post('generate-otp', params);
        return response.data;
    }
);

const generateOtpSlice = createSlice({
    name: 'generateOtp',
    initialState,
    reducers: {},
    extraReducers: (builder) => {
        builder
            .addCase(generateOtpThunk.pending, (state) => {
                state.loading = true;
                state.error = null;
            })
            .addCase(generateOtpThunk.fulfilled, (state, action) => {
                state.loading = false;
                state.generateOtpRes = action.payload;
            })
            .addCase(generateOtpThunk.rejected, (state, action) => {
                state.loading = false;
                state.error = action.error.message || 'Generate OTP failed';
            });
    },
});

export default generateOtpSlice.reducer;

