import { useCallback } from 'react';

export const useHaptic = () => {
  const vibrate = useCallback((pattern: number | number[] = [50]) => {
    if ('vibrate' in navigator) {
      navigator.vibrate(pattern);
    }
  }, []);

  const light = useCallback(() => vibrate([50]), [vibrate]);
  const medium = useCallback(() => vibrate([100]), [vibrate]);
  const heavy = useCallback(() => vibrate([200]), [vibrate]);
  const success = useCallback(() => vibrate([50, 50, 50]), [vibrate]);
  const error = useCallback(() => vibrate([200, 100, 200]), [vibrate]);
  const notification = useCallback(() => vibrate([100, 50, 100]), [vibrate]);

  return {
    vibrate,
    light,
    medium,
    heavy,
    success,
    error,
    notification,
  };
};
