import axiosInstance from '@features/apiConfig';
import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';

interface likeState {
    likeRes: any;
    loading: boolean;
    error: string | null;
}

const initialState: likeState = {
    likeRes: null,
    loading: false,
    error: null,
};

export const likeThunk = createAsyncThunk(
    'like/like',
    async ({ params }: { params?: any }) => {
        const response = await axiosInstance.post('like', params);
        return response.data;
    }
);

const likeSlice = createSlice({
    name: 'like',
    initialState,
    reducers: {
        resetLikeState: () => initialState, // This resets state back to initial
    },
    extraReducers: (builder) => {
        builder
            .addCase(likeThunk.pending, (state) => {
                state.loading = true;
                state.error = null;
            })
            .addCase(likeThunk.fulfilled, (state, action) => {
                state.loading = false;
                state.likeRes = action.payload;
            })
            .addCase(likeThunk.rejected, (state, action) => {
                state.loading = false;
                state.error = action.error.message || 'like not found.';
            });
    },
});

// Export reducer and action
export const { resetLikeState } = likeSlice.actions;
export default likeSlice.reducer;
