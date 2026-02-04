import axios from 'axios';
import { replace } from 'react-router-dom';

import { ROUTE_SEGEMENTS } from '../../../router';
import { config } from '../../config';

export const createAxiosInstance = (path = '') => {
  const suffix = path.startsWith('/') ? path.substring(1) : path;

  const instance = axios.create({
    ...config.axios,
    withCredentials: true,
    baseURL: config.axios.baseURL + suffix,
  });

  instance.interceptors.response.use(
    async config => {
      return config;
    },
    error => {
      if (error.response?.status === 401) {
        console.log('unauthorized');
        throw replace(ROUTE_SEGEMENTS.LOGIN);
      }
      return Promise.reject(error);
    },
  );

  return instance;
};
