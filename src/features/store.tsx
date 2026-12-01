// import { configureStore } from '@reduxjs/toolkit';
// import { persistStore, persistReducer } from 'redux-persist';
// import verifyOtpSlice from './slice/verifyOtpSlice';
// import categoriesSlice from './slice/categoriesSlice';
// import generateOtpSlice from './slice/generateOtpSlice';
// import loginSlice from './slice/loginSlice';
// import likeSlice from './slice/likeSlice';
// import { combineReducers, Middleware } from 'redux';
// import listingSlice from './slice/listingSlice';
// import exploreSlice from './slice/exploreSlice';
// import eventSlice from './slice/eventSlice';
// import addCommentSlice from './slice/addCommentSlice';
// import storage from 'redux-persist/lib/storage';
// import pollsSlice from './slice/pollsSlice';
// import submitPollSlice from './slice/submitPollSlice';

// const customMiddleware: Middleware = store => next => action => {
//   return next(action);
// };

// const persistConfig = {
//   key: 'root',
//   storage,
// };

// const rootReducer = {
//   generateOtp: generateOtpSlice,
//   otp: verifyOtpSlice,
//   categories: categoriesSlice,
//   explore: exploreSlice,
//   login: loginSlice,
//   like: likeSlice,
//   listing: listingSlice,
//   event: eventSlice,
//   addComment: addCommentSlice,
//   polls:pollsSlice,
//   submitPolls:submitPollSlice,
// };

// const persistedReducer = persistReducer(persistConfig, combineReducers(rootReducer));

// export const store = configureStore({
//   reducer: persistedReducer,
//   middleware: (getDefaultMiddleware) =>
//     getDefaultMiddleware({
//       serializableCheck: false,
//       immutableCheck: false,
//     }).concat(customMiddleware),
// });

// export const persistor = persistStore(store);

// export type RootState = ReturnType<typeof store.getState>;
// export type AppDispatch = typeof store.dispatch;





import { configureStore } from '@reduxjs/toolkit';
import { persistStore, persistReducer } from 'redux-persist';
import verifyOtpSlice from './slice/verifyOtpSlice';
import categoriesSlice from './slice/categoriesSlice';
import generateOtpSlice from './slice/generateOtpSlice';
import loginSlice from './slice/loginSlice';
import likeSlice from './slice/likeSlice';
import { combineReducers, Middleware } from 'redux';
import listingSlice from './slice/listingSlice';
import exploreSlice from './slice/exploreSlice';
import eventSlice from './slice/eventSlice';
import addCommentSlice from './slice/addCommentSlice';
import AsyncStorage from '@react-native-async-storage/async-storage';   // ✅ FIXED
import pollsSlice from './slice/pollsSlice';
import submitPollSlice from './slice/submitPollSlice';
import cartSlice, { resetCartState } from './slice/cartSlice';

const customMiddleware: Middleware = store => next => action => {
  return next(action);
};

const persistConfig = {
  key: 'root',
  storage: AsyncStorage,       // ✅ FIXED STORAGE
};

const rootReducer = combineReducers({
  generateOtp: generateOtpSlice,
  otp: verifyOtpSlice,
  categories: categoriesSlice,
  explore: exploreSlice,
  login: loginSlice,
  like: likeSlice,
  listing: listingSlice,
  event: eventSlice,
  addComment: addCommentSlice,
  polls: pollsSlice,
  submitPolls: submitPollSlice,
  cart: cartSlice,
});

const persistedReducer = persistReducer(persistConfig, rootReducer);

export const store = configureStore({
  reducer: persistedReducer,
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware({
      serializableCheck: false,
      immutableCheck: false,
    }).concat(customMiddleware),
});

export const persistor = persistStore(store);

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;

// Clear every business cart immediately and persist before leaving the session.
export const clearSessionCart = async () => {
  store.dispatch(resetCartState());
  await persistor.flush();
};
