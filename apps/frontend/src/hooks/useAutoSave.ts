import { debounce } from 'lodash';
import { useCallback, useEffect } from 'react';

import { useIsOnline } from './useIsOnline';

interface AutoSaveOptions<T = Record<string, unknown>> {
  localStorageKey: string;
  debounceMs?: number;
  onRestore: (data: T | null) => void;
  getDataForOfflineSave: () => T;
  onAutoSave: () => Promise<void>;
  onError?: (error: unknown) => T;
}

export function useAutoSave<T = Record<string, unknown>>(
  { localStorageKey, debounceMs = 1000, onRestore, getDataForOfflineSave, onError, onAutoSave }: AutoSaveOptions<T>,
  deps: unknown[],
) {
  const isOnline = useIsOnline();

  useEffect(() => {
    setTimeout(() => {
      const savedContent = localStorage.getItem(localStorageKey);
      if (savedContent) {
        const parsed = JSON.parse(savedContent);
        onRestore(parsed);
        localStorage.removeItem(localStorageKey);
      }
    }, 100);

    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const saveToLocalStorage = useCallback(
    (data: T) => {
      localStorage.setItem(localStorageKey, JSON.stringify(data));
    },
    [localStorageKey],
  );

  useEffect(() => {
    const debounced = debounce(async () => {
      if (!isOnline) {
        saveToLocalStorage(getDataForOfflineSave());
        return;
      }

      try {
        await onAutoSave();
        localStorage.removeItem(localStorageKey);
      } catch (error) {
        if (onError) {
          saveToLocalStorage(onError(error));
        }
      }
    }, debounceMs);

    debounced();

    return () => {
      debounced.cancel();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [...deps, isOnline, debounceMs]);
}
