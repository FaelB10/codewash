import { useCallback, useEffect, useRef } from 'react';

/** setTimeout that is cancelled when the component unmounts, so no state is set after the battle ends (DEBT-20). */
export const useSafeTimeout = () => {
  const pending = useRef(new Set());
  useEffect(() => {
    const ids = pending.current;
    return () => {
      ids.forEach(clearTimeout);
      ids.clear();
    };
  }, []);
  return useCallback((fn, ms) => {
    const id = setTimeout(() => {
      pending.current.delete(id);
      fn();
    }, ms);
    pending.current.add(id);
  }, []);
};
