import { useRef } from 'react';

export function useMessagePress(onTrigger, delay = 500) {
  const timerRef = useRef(null);

  const getPressHandlers = (item) => ({
    onTouchStart: (e) => {
      timerRef.current = setTimeout(() => {
        onTrigger(item, e);
      }, delay);
    },
    onTouchEnd: () => {
      if (timerRef.current) {
        clearTimeout(timerRef.current);
        timerRef.current = null;
      }
    },
    onTouchMove: () => {
      if (timerRef.current) {
        clearTimeout(timerRef.current);
        timerRef.current = null;
      }
    },
    onContextMenu: (e) => {
      e.preventDefault();
      onTrigger(item, e);
    },
  });

  return getPressHandlers;
}
