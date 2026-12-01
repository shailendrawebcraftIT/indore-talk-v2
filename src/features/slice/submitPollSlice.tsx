
import axiosInstance from '@features/apiConfig';
import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';

interface listingState {
    submitPollsRes: any[];
    loading: boolean;
    error: string | null;
}

const initialState: listingState = {
    submitPollsRes: [],
    loading: false,
    error: null,
};

export const submitPollsThunk = createAsyncThunk(
    'submitPolls/submitPolls',
    async ({ params }: {params?:any}) => {
        const response = await axiosInstance.post('store', params);
        return response.data;
    }

);

const submitPollSlice = createSlice({
    name: 'submitPolls',
    initialState,
    reducers: {},
    extraReducers: (builder) => {
        builder
            .addCase(submitPollsThunk.pending, (state) => {
                state.loading = true;
                state.error = null;
            })
            .addCase(submitPollsThunk.fulfilled, (state, action) => {
                state.loading = false;
                state.submitPollsRes = action.payload;
            })
            .addCase(submitPollsThunk.rejected, (state, action) => {
                state.loading = false;
                state.error = action.error.message || 'Data not found.';
            });
    },
});

export default submitPollSlice.reducer;
