import { renderHook, act } from '@testing-library/react';
import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';

import { useDelayedBooleanSwitch } from './useDelayedBooleanSwitch';

describe('useDelayedBooleanSwitch', () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.restoreAllMocks();
    vi.useRealTimers();
  });

  it('should initialize with false', () => {
    const { result } = renderHook(() => useDelayedBooleanSwitch(false, 1000, 'true'));
    expect(result.current).toBe(false);
  });

  describe('direction "true"', () => {
    it('should delay switching to true when value becomes true', () => {
      const { result, rerender } = renderHook(props => useDelayedBooleanSwitch(props.value, props.delay, 'true'), {
        initialProps: { value: false, delay: 1000 },
      });

      // Initial state is false
      expect(result.current).toBe(false);

      // Change value to true
      rerender({ value: true, delay: 1000 });

      // Should still be false before delay
      expect(result.current).toBe(false);

      // Advance timer halfway
      act(() => {
        vi.advanceTimersByTime(500);
      });
      expect(result.current).toBe(false);

      // Advance timer to completion
      act(() => {
        vi.advanceTimersByTime(500);
      });
      expect(result.current).toBe(true);
    });

    it('should immediately switch to false when value becomes false', () => {
      const { result, rerender } = renderHook(props => useDelayedBooleanSwitch(props.value, props.delay, 'true'), {
        initialProps: { value: true, delay: 1000 },
      });

      // Need to trigger the initial delay for true
      act(() => {
        vi.advanceTimersByTime(1000);
      });
      expect(result.current).toBe(true);

      // Change value to false
      rerender({ value: false, delay: 1000 });

      // Should immediately become false
      expect(result.current).toBe(false);
    });

    it('should clear timeout when unmounted', () => {
      const { result, unmount } = renderHook(() => useDelayedBooleanSwitch(true, 1000, 'true'));

      // Before timeout completes, unmount
      unmount();

      // Advance timers
      act(() => {
        vi.advanceTimersByTime(1000);
      });

      // Value should remain the same
      expect(result.current).toBe(true);
    });
  });

  describe('direction "false"', () => {
    it('should delay switching to false when value becomes false', () => {
      const { result, rerender } = renderHook(props => useDelayedBooleanSwitch(props.value, props.delay, 'false'), {
        initialProps: { value: true, delay: 1000 },
      });

      // Initial state should be immediately true
      expect(result.current).toBe(true);

      // Change value to false
      rerender({ value: false, delay: 1000 });

      // Should still be true before delay
      expect(result.current).toBe(true);

      // Advance timer halfway
      act(() => {
        vi.advanceTimersByTime(500);
      });
      expect(result.current).toBe(true);

      // Advance timer to completion
      act(() => {
        vi.advanceTimersByTime(500);
      });
      expect(result.current).toBe(false);
    });

    it('should immediately switch to true when value becomes true', () => {
      const { result, rerender } = renderHook(props => useDelayedBooleanSwitch(props.value, props.delay, 'false'), {
        initialProps: { value: false, delay: 1000 },
      });

      // Advance timer to ensure initial state is settled
      act(() => {
        vi.advanceTimersByTime(1000);
      });
      expect(result.current).toBe(false);

      // Change value to true
      rerender({ value: true, delay: 1000 });

      // Should immediately become true
      expect(result.current).toBe(true);
    });

    it('should clear timeout when unmounted', () => {
      const { result, unmount, rerender } = renderHook(props => useDelayedBooleanSwitch(props.value, props.delay, 'false'), {
        initialProps: { value: true, delay: 1000 },
      });

      // Set up a transition to false
      rerender({ value: false, delay: 1000 });

      // Before timeout completes, unmount
      unmount();

      // Advance timers
      act(() => {
        vi.advanceTimersByTime(1000);
      });

      // Value should remain the same
      expect(result.current).toBe(true);
    });
  });

  it('should respect delay changes', () => {
    const { result, rerender } = renderHook(props => useDelayedBooleanSwitch(props.value, props.delay, 'true'), {
      initialProps: { value: false, delay: 1000 },
    });

    // Change value to true with new delay
    rerender({ value: true, delay: 2000 });

    // Advance timer by original delay
    act(() => {
      vi.advanceTimersByTime(1000);
    });

    // Should still be false with longer delay
    expect(result.current).toBe(false);

    // Advance timer to completion
    act(() => {
      vi.advanceTimersByTime(1000);
    });

    // Now should be true
    expect(result.current).toBe(true);
  });

  it('should handle consecutive value changes correctly', () => {
    const { result, rerender } = renderHook(props => useDelayedBooleanSwitch(props.value, props.delay, 'true'), {
      initialProps: { value: false, delay: 1000 },
    });

    // Change to true
    rerender({ value: true, delay: 1000 });

    // Advance timer partially
    act(() => {
      vi.advanceTimersByTime(500);
    });

    // Change back to false before delay completes
    rerender({ value: false, delay: 1000 });

    // Should be false immediately
    expect(result.current).toBe(false);

    // Advance beyond original delay
    act(() => {
      vi.advanceTimersByTime(600);
    });

    // Should still be false
    expect(result.current).toBe(false);
  });
});
