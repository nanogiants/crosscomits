import { AxiosRequestConfig } from 'axios';

interface AppConfig {
  axios: AxiosRequestConfig;
  featureFlags: Record<string, boolean>;
}

export const config: AppConfig = {
  axios: {
    baseURL: `${import.meta.env.VITE_API_URL}/`,
    timeout: 30000,
  },

  featureFlags: {},
};
