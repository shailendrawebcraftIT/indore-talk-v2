
import axiosInstance from '@features/apiConfig';
import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';

interface catoriesState {
    categoriesRes: any[];
    loading: boolean;
    error: string | null;
}

const initialState: catoriesState = {
    categoriesRes: [],
    loading: false,
    error: null,
};

export const categoriesThunk = createAsyncThunk(
    'categories/categories',
    async ({ params }: { params?: any }) => {
        const response = await axiosInstance.get(`maincategories/${params}`);
        return response?.data;
    }
);

const categoriesSlice = createSlice({
    name: 'categories',
    initialState,
    reducers: {},
    extraReducers: (builder) => {
        builder
            .addCase(categoriesThunk.pending, (state) => {
                state.loading = true;
                state.error = null;
            })
            .addCase(categoriesThunk.fulfilled, (state, action) => {
                state.loading = false;
                state.categoriesRes = action?.payload?.data;
            })
            .addCase(categoriesThunk.rejected, (state, action) => {
                state.loading = false;
                state.error = action.error.message || 'Categories not found.';
            });
    },
});

export default categoriesSlice.reducer;
