import { isAxiosError } from 'axios';

export const getBackendValidationErrors = (error: unknown): string => {
  if (
    isAxiosError<{
      message: string | string[];
    }>(error)
  ) {
    const message = error.response?.data?.message;
    if (!message) {
      return 'Unknown error';
    }
    if (Array.isArray(message)) {
      return message.join(', ');
    }
    return message;
  }
  return 'Unknown error';
};
