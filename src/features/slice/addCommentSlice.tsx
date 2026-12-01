import axiosInstance from '@features/apiConfig';
import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';

interface likeState {
    addCommentRes: any;
    loading: boolean;
    error: string | null;
}

const initialState: likeState = {
    addCommentRes: null,
    loading: false,
    error: null,
};

export const addCommentThunk = createAsyncThunk(
    'addComment/addComment',
    async ({ params }: { params?: any }) => {
        const response = await axiosInstance.post('add-comment', params);
        return response.data;
    }

);

const addCommentSlice = createSlice({
    name: 'addComment',
    initialState,
    reducers: {},
    extraReducers: (builder) => {
        builder
            .addCase(addCommentThunk.pending, (state) => {
                state.loading = true;
                state.error = null;
            })
            .addCase(addCommentThunk.fulfilled, (state, action) => {
                state.loading = false;
                state.addCommentRes = action.payload;
            })
            .addCase(addCommentThunk.rejected, (state, action) => {
                state.loading = false;
                state.error = action.error.message || 'Add comment not found.';
            });
    },
});

export default addCommentSlice.reducer;
