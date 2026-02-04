import { act, renderHook } from '@testing-library/react';
import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';

import { useAutoSave } from './useAutoSave';

describe('useAutoSave', () => {
  beforeEach(() => {
    vi.useFakeTimers();
    localStorage.clear();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('should restore data from localStorage on mount', async () => {
    const testData = { test: 'data' };
    localStorage.setItem('testKey', JSON.stringify(testData));

    const onRestore = vi.fn();
    renderHook(() =>
      useAutoSave(
        {
          localStorageKey: 'testKey',
          onRestore,
          getDataForOfflineSave: () => ({ test: 'data' }),
          onAutoSave: vi.fn().mockResolvedValue(undefined),
        },
        [],
      ),
    );

    // Wait for the setTimeout to execute
    act(() => {
      vi.advanceTimersByTime(100);
    });

    expect(onRestore).toHaveBeenCalledWith(testData);
    expect(localStorage.getItem('testKey')).toBeNull(); // Should be removed after restoration
  });

  it('should call onAutoSave when online', async () => {
    // Mock the useIsOnline hook to return true
    vi.mock('./useIsOnline', () => ({
      useIsOnline: () => true,
    }));

    const onAutoSave = vi.fn().mockResolvedValue(undefined);

    renderHook(() =>
      useAutoSave(
        {
          localStorageKey: 'onlineKey',
          onRestore: vi.fn(),
          getDataForOfflineSave: () => ({ test: 'data' }),
          onAutoSave,
        },
        [],
      ),
    );

    act(() => {
      vi.advanceTimersByTime(1000);
    });

    expect(onAutoSave).toHaveBeenCalled();

    // Resolve the promise
    await act(async () => {
      await Promise.resolve();
    });

    // Restore the mock
    vi.unmock('./useIsOnline');
  });

  it('should handle errors during auto-save', async () => {
    const error = new Error('Save failed');
    const onAutoSave = vi.fn().mockRejectedValue(error);
    const onError = vi.fn().mockReturnValue({ error: true });

    renderHook(() =>
      useAutoSave(
        {
          localStorageKey: 'errorKey',
          onRestore: vi.fn(),
          getDataForOfflineSave: () => ({ test: 'data' }),
          onAutoSave,
          onError,
        },
        [],
      ),
    );

    act(() => {
      vi.advanceTimersByTime(1000);
    });

    // Wait for the promise to reject
    await act(async () => {
      await Promise.resolve();
    });

    expect(onError).toHaveBeenCalledWith(error);
    expect(localStorage.getItem('errorKey')).not.toBeNull();
    expect(JSON.parse(localStorage.getItem('errorKey') || '{}')).toEqual({ error: true });
  });

  it('should trigger auto-save when dependencies change', () => {
    const onAutoSave = vi.fn().mockResolvedValue(undefined);
    const { rerender } = renderHook(
      ({ deps }) =>
        useAutoSave(
          {
            localStorageKey: 'depsKey',
            onRestore: vi.fn(),
            getDataForOfflineSave: () => ({ test: 'data' }),
            onAutoSave,
          },
          deps,
        ),
      { initialProps: { deps: [1] } },
    );

    act(() => {
      vi.advanceTimersByTime(1000);
    });
    expect(onAutoSave).toHaveBeenCalledTimes(1);

    // Change dependency to trigger effect
    rerender({ deps: [2] });

    act(() => {
      vi.advanceTimersByTime(1000);
    });
    expect(onAutoSave).toHaveBeenCalledTimes(2);
  });

  it('should use custom debounce time', () => {
    const onAutoSave = vi.fn().mockResolvedValue(undefined);
    renderHook(() =>
      useAutoSave(
        {
          localStorageKey: 'debounceKey',
          debounceMs: 2000, // Longer debounce time
          onRestore: vi.fn(),
          getDataForOfflineSave: () => ({ test: 'data' }),
          onAutoSave,
        },
        [],
      ),
    );

    // Should not call after 1000ms
    act(() => {
      vi.advanceTimersByTime(1000);
    });
    expect(onAutoSave).not.toHaveBeenCalled();

    // Should call after 2000ms total
    act(() => {
      vi.advanceTimersByTime(1000);
    });
    expect(onAutoSave).toHaveBeenCalled();
  });

  it('should cleanup on unmount', () => {
    const onAutoSave = vi.fn().mockResolvedValue(undefined);
    const { unmount } = renderHook(() =>
      useAutoSave(
        {
          localStorageKey: 'unmountKey',
          onRestore: vi.fn(),
          getDataForOfflineSave: () => ({ test: 'data' }),
          onAutoSave,
        },
        [],
      ),
    );

    unmount();

    act(() => {
      vi.advanceTimersByTime(1000);
    });

    // Should not call onAutoSave after unmount
    expect(onAutoSave).not.toHaveBeenCalled();
  });
});
