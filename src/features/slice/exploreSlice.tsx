
import axiosInstance from '@features/apiConfig';
import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';

interface catoriesState {
    exploreRes: any[];
    loading: boolean;
    error: string | null;
}

const initialState: catoriesState = {
    exploreRes: [],
    loading: false,
    error: null,
};

export const exploreThunk = createAsyncThunk(
    'explore/explore',
    async ({ params }: { params?: any }) => {
        const response = await axiosInstance.post('explorenews', params);
        return response.data;

    }

);

const exploreSlice = createSlice({
    name: 'explore',
    initialState,
    reducers: {},
    extraReducers: (builder) => {
        builder
            .addCase(exploreThunk.pending, (state) => {
                state.loading = true;
                state.error = null;
            })
            .addCase(exploreThunk.fulfilled, (state, action) => {
                state.loading = false;
                state.exploreRes = action.payload;
            })
            .addCase(exploreThunk.rejected, (state, action) => {
                state.loading = false;
                state.error = action.error.message || 'Data not found.';
            });
    },
});

export default exploreSlice.reducer;
