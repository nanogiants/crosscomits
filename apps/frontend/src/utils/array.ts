import { isEqual } from 'lodash';

import { KeysOfType } from './typings';

export const insertAt = <T>(array: T[], index: number, item: T) => {
  const copy = [...array];
  copy.splice(index, 0, item);
  return copy;
};

export const replaceAt = <T>(array: T[], index: number, item: T) => {
  const copy = [...array];
  copy.splice(index, 1, item);
  return copy;
};

export const removeAt = <T>(array: T[], index: number) => {
  const copy = [...array];
  copy.splice(index, 1);
  return copy;
};

export const moveInArray = <T>(arr: T[], fromIndex: number, toIndex: number) => {
  const copy = [...arr];
  const element = arr[fromIndex];
  copy.splice(fromIndex, 1);
  copy.splice(toIndex, 0, element);
  return copy;
};

export const sumArrays = (arrays: number[][]) => {
  const n = arrays.reduce((max, xs) => Math.max(max, xs.length), 0);
  const result = Array.from({ length: n });
  return result.map((_, i) => arrays.map(xs => xs[i] || 0).reduce((sum, x) => sum + x, 0));
};

export const removeDuplicates = <T>(array: T[]) => {
  return array.reduce<T[]>((acc, val) => {
    if (acc.some(x => isEqual(x, val))) {
      return acc;
    }
    return [...acc, val];
  }, []);
};

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export const sortByKey = <T extends Record<string, any>, K extends KeysOfType<T, number>>(array: T[], key: K) => {
  const copy = [...array];
  return copy.sort((a, b) => a[key] - b[key]);
};

export const getSumOfArray = (array: number[]) => {
  return array.reduce((acc, val) => acc + val, 0);
};

export const concatArrays = <T>(...arrays: T[][]) => {
  return arrays.reduce((acc, val) => acc.concat(val), []);
};

export const getPaginatedArray = <T>(array: T[], page: number, pageSize: number) => {
  if (pageSize === 0) {
    return [];
  }
  const start = (page - 1) * pageSize;
  const end = start + pageSize;
  return array.slice(start, end);
};

export const arraysHaveSameContent = (array1: unknown[], array2: unknown[]) => {
  return array1.length === array2.length && isEqual(array1, array2);
};
