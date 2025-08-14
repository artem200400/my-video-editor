import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import axios from 'axios';

//Який тип даних кожного поля?
const initialState = {
    videos: [], //videos → масив → ставлю []
    isLoading: false, //логічне → ставлю false
error: null // рядок або null → ставлю null
};
export const fetchVideos = createAsyncThunk("videos/fetch", async () => {
    const res = await axios.get("http://localhost:5000/api/videos");
    return res.data;
  });
  export const videoSlice = createSlice({
    name: "videos",
    initialState,
    reducers: {},
    extraReducers: (builder) => {
      builder
        .addCase(fetchVideos.pending, (state) => {
          state.isLoading = true;
          state.error = null;
        })
        .addCase(fetchVideos.fulfilled, (state, action) => {
          state.isLoading = false;
          state.videos = action.payload;
        })
        .addCase(fetchVideos.rejected, (state, action) => {
          state.isLoading = false;
          state.error = action.error.message;
        });
    }
    
  })
  export default videoSlice.reducer;
