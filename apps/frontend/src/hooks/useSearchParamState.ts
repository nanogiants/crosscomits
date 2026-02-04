import { useMemo } from 'react';
import { useSearchParams } from 'react-router-dom';

export const useSearchParamState = <T extends Record<string, string | null>>(): [T, (key: keyof T, value: T[keyof T] | null) => void] => {
  const [params, setParams] = useSearchParams();
  // Get all values for the keys provided
  const paramValues = useMemo(() => {
    const values = {} as T;
    params.forEach((value, key) => {
      // eslint-disable-next-line @typescript-eslint/ban-ts-comment
      // @ts-expect-error
      values[key as keyof T] = value;
    });
    return values;
  }, [params]);

  // Set a single param value
  const setParam = (key: keyof T, value: T[keyof T] | null) => {
    if (value === null) {
      params.delete(key as string);
    } else {
      params.set(key as string, value);
    }
    setParams(params);
  };

  return [paramValues, setParam];
};
