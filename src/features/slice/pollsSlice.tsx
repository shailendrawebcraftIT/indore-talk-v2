
import axiosInstance from '@features/apiConfig';
import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';

interface listingState {
    pollsRes: any[];
    loading: boolean;
    error: string | null;
}

const initialState: listingState = {
    pollsRes: [],
    loading: false,
    error: null,
};

export const pollsThunk = createAsyncThunk(
    'polls/polls',
    async ({ params }: {params?:any}) => {
        const response = await axiosInstance.post('listpolls', params);
        return response.data;
    }

);

const pollsSlice = createSlice({
    name: 'polls',
    initialState,
    reducers: {},
    extraReducers: (builder) => {
        builder
            .addCase(pollsThunk.pending, (state) => {
                state.loading = true;
                state.error = null;
            })
            .addCase(pollsThunk.fulfilled, (state, action) => {
                state.loading = false;
                state.pollsRes = action.payload;
            })
            .addCase(pollsThunk.rejected, (state, action) => {
                state.loading = false;
                state.error = action.error.message || 'Data not found.';
            });
    },
});

export default pollsSlice.reducer;
