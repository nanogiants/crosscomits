import { GetPaginatedPayload } from '../interfaces/pagination';

import { objectEntriesGeneric, objectKeysGeneric } from './object';

export const getQueryParamByRequest = <T extends string>(request: Request, key: string): T | null => {
  return new URL(request.url).searchParams.get(key) as T | null;
};

export const setRequiredParams = (request: Request, requiredParams: Record<string, string>) => {
  const url = new URL(request.url);
  const queryParams = url.searchParams;

  let missedParams = false;
  objectEntriesGeneric(requiredParams).forEach(([key, defaultValue]) => {
    const value = getQueryParamByRequest(request, key);
    if (!value) {
      queryParams.set(key, defaultValue);
      missedParams = true;
    }
  });

  return { missedParams, queryParams };
};

export const removeNotRequiredParams = (queryParams: URLSearchParams, requiredParams: Record<string, string>) => {
  let deletedParams = false;
  const copy = new URLSearchParams(queryParams);
  copy.forEach((_, key) => {
    const isRequired = objectKeysGeneric(requiredParams).some(param => param === key);
    if (!isRequired) {
      copy.delete(key);
      deletedParams = true;
    }
  });

  return { deletedParams, queryParams: copy };
};

export const transformPaginationToParamString = <T extends GetPaginatedPayload>(pagination: T) => {
  return `?${Object.entries(pagination)
    .filter(([, value]) => value !== null)
    .map(([key, value]) => `${String(key)}=${value}`)
    .join('&')}`;
};
