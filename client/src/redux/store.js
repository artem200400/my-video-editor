import { configureStore } from '@reduxjs/toolkit';
import userReducer from './userSlice';
import videoReducer from './videoSlice'; // 👈 Імпортуємо твій videoSlice

export const store = configureStore({
  reducer: {
    user: userReducer,
    videos: videoReducer, // 👈 Додаємо reducer відео
  },
});
