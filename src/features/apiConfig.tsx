import { getStoredAccessToken } from '@utils/authToken';
import { showSessionExpireAlert } from '@utils/globle';
import { navigationRef } from '@utils/navigationUtils';
import { API_URL_DEV, API_URL_LIVE } from '@utils/urls';
import axios from 'axios';
import Toast from 'react-native-toast-message';
export const API_URL = API_URL_LIVE;
/* console.log(API_URL, 'API_URL'); */
const axiosInstance = axios.create({
  baseURL: API_URL,
  timeout: 200000,
  headers: {
    'Content-Type': 'application/json',
  },
});

axiosInstance.interceptors.request.use(
  async config => {
    const token = await getStoredAccessToken();
    if (token) {
      config.headers.token = token;
    } else {
      delete config.headers.token;
    }
    return config;
  },
  error => {
    console.error(error);
    return Promise.reject(error);
  },
);

axiosInstance.interceptors.response.use(
  response => response,
  error => {
    if (
      error?.response?.status === 401 &&
      navigationRef.getCurrentRoute()?.name !== 'ExploreDetail'
    ) {
      showSessionExpireAlert();
    }
    if (error.response) {
      // Toast.show({
      //     type: 'normalToast',
      //     props: { msg: error?.response?.data?.message || 'An error occurred. Please try again.' },
      // });
    } else if (error.request) {
      Toast.show({
        type: 'normalToast',
        props: { msg: 'No response received. Please check your connection.' },
      });
    } else {
      Toast.show({
        type: 'normalToast',
        props: { msg: 'Request setup error: ' + error?.message },
      });
    }
    return Promise.reject(error);
  },
);

export default axiosInstance;
