
import axiosInstance from '@features/apiConfig';
import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';

interface listingState {
    listingRes: any[];
    loading: boolean;
    error: string | null;
}

const initialState: listingState = {
    listingRes: [],
    loading: false,
    error: null,
};

export const listingThunk = createAsyncThunk(
    'listing/listing',
    async ({ params }: {params?:any}) => {
        const response = await axiosInstance.post('listing', params);
        return response.data;
    }

);

const listingSlice = createSlice({
    name: 'listing',
    initialState,
    reducers: {},
    extraReducers: (builder) => {
        builder
            .addCase(listingThunk.pending, (state) => {
                state.loading = true;
                state.error = null;
            })
            .addCase(listingThunk.fulfilled, (state, action) => {
                state.loading = false;
                state.listingRes = action.payload;
            })
            .addCase(listingThunk.rejected, (state, action) => {
                state.loading = false;
                state.error = action.error.message || 'Data not found.';
            });
    },
});

export default listingSlice.reducer;
