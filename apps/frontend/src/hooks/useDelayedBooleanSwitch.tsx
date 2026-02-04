import { useState, useEffect } from 'react';

/**
 * useDelayedBooleanSwitch
 *
 * A custom hook that delays a boolean value for a specified duration.
 *
 * @param value - The boolean value to be delayed.
 * @param delay - The duration in milliseconds to delay the boolean value.
 * @param direction - The direction of the delay, either 'true' or 'false'.
 * @returns The delayed boolean value.
 *
 * @example
 * const [isLoading, setIsLoading] = useState(false);
 * const delayedLoading = useDelayedBooleanSwitch(isLoading, 1000, 'true');
 * useEffect(() => {
 *   if (delayedLoading) {
 *     // Show loading indicator
 *   } else {
 *     // Hide loading indicator
 *   }
 * }, [delayedLoading]);
 */

export const useDelayedBooleanSwitch = (value: boolean, delay: number, direction: 'true' | 'false') => {
  const [delayedBoolean, setDelayedBoolean] = useState(value);

  useEffect(() => {
    if (direction === 'true') {
      if (!value) {
        setDelayedBoolean(false);
        return;
      }

      const timeout = setTimeout(() => {
        setDelayedBoolean(true);
      }, delay);

      return () => {
        clearTimeout(timeout);
      };
    }
    if (value) {
      setDelayedBoolean(true);
      return;
    }

    const timeout = setTimeout(() => {
      setDelayedBoolean(false);
    }, delay);

    return () => {
      clearTimeout(timeout);
    };
  }, [value, delay, direction]);
  return delayedBoolean;
};
