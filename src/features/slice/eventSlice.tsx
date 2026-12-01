
import axiosInstance from '@features/apiConfig';
import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';

interface catoriesState {
    eventRes: any[];
    loading: boolean;
    error: string | null;
}

const initialState: catoriesState = {
    eventRes: [],
    loading: false,
    error: null,
};

export const eventThunk = createAsyncThunk(
    'event/event',
    async ({ params }: { params?: any }) => {
        const response = await axiosInstance.post('event', params);
        return response.data;
    }

);

const eventSlice = createSlice({
    name: 'event',
    initialState,
    reducers: {},
    extraReducers: (builder) => {
        builder
            .addCase(eventThunk.pending, (state) => {
                state.loading = true;
                state.error = null;
            })
            .addCase(eventThunk.fulfilled, (state, action) => {
                state.loading = false;
                state.eventRes = action.payload;
            })
            .addCase(eventThunk.rejected, (state, action) => {
                state.loading = false;
                state.error = action.error.message || 'Data not found.';
            });
    },
});

export default eventSlice.reducer;
