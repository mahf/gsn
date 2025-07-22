'use client';

import { useCallback, useEffect, useRef, useState } from 'react';

export interface UseDebounceOptions {
  delay?: number;
  leading?: boolean;
  trailing?: boolean;
  maxWait?: number;
}

export interface UseDebounceReturn<T extends (...args: any[]) => any> {
  debouncedFunction: T;
  cancel: () => void;
  flush: () => void;
  isPending: boolean;
}

/**
 * Hook for debouncing function calls
 */
export function useDebounce<T extends (...args: any[]) => any>(
  func: T,
  options: UseDebounceOptions = {}
): UseDebounceReturn<T> {
  const {
    delay = 300,
    leading = false,
    trailing = true,
    maxWait,
  } = options;

  const [isPending, setIsPending] = useState(false);
  const timeoutRef = useRef<NodeJS.Timeout | null>(null);
  const maxTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const lastCallTimeRef = useRef<number>(0);
  const lastInvokeTimeRef = useRef<number>(0);
  const argsRef = useRef<Parameters<T>>();
  const funcRef = useRef(func);

  // Update function reference
  useEffect(() => {
    funcRef.current = func;
  }, [func]);

  const invokeFunc = useCallback(() => {
    const args = argsRef.current;
    if (args) {
      lastInvokeTimeRef.current = Date.now();
      setIsPending(false);
      return funcRef.current(...args);
    }
  }, []);

  const leadingEdge = useCallback(() => {
    lastInvokeTimeRef.current = Date.now();
    setIsPending(true);
    return leading ? invokeFunc() : undefined;
  }, [leading, invokeFunc]);

  const remainingWait = useCallback((time: number) => {
    const timeSinceLastCall = time - lastCallTimeRef.current;
    const timeSinceLastInvoke = time - lastInvokeTimeRef.current;
    const timeWaiting = delay - timeSinceLastCall;

    return maxWait !== undefined
      ? Math.min(timeWaiting, maxWait - timeSinceLastInvoke)
      : timeWaiting;
  }, [delay, maxWait]);

  const shouldInvoke = useCallback((time: number) => {
    const timeSinceLastCall = time - lastCallTimeRef.current;
    const timeSinceLastInvoke = time - lastInvokeTimeRef.current;

    return (
      lastCallTimeRef.current === 0 ||
      timeSinceLastCall >= delay ||
      timeSinceLastCall < 0 ||
      (maxWait !== undefined && timeSinceLastInvoke >= maxWait)
    );
  }, [delay, maxWait]);

  const timerExpired = useCallback(() => {
    const time = Date.now();
    if (shouldInvoke(time)) {
      return trailingEdge(time);
    }
    const timeoutId = setTimeout(timerExpired, remainingWait(time));
    timeoutRef.current = timeoutId;
    setIsPending(true);
  }, [shouldInvoke, remainingWait]);

  const trailingEdge = useCallback((time: number) => {
    timeoutRef.current = null;
    if (trailing && argsRef.current) {
      return invokeFunc();
    }
    argsRef.current = undefined;
    setIsPending(false);
  }, [trailing, invokeFunc]);

  const cancel = useCallback(() => {
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
      timeoutRef.current = null;
    }
    if (maxTimeoutRef.current) {
      clearTimeout(maxTimeoutRef.current);
      maxTimeoutRef.current = null;
    }
    lastInvokeTimeRef.current = 0;
    lastCallTimeRef.current = 0;
    argsRef.current = undefined;
    setIsPending(false);
  }, []);

  const flush = useCallback(() => {
    if (timeoutRef.current) {
      return trailingEdge(Date.now());
    }
    return undefined;
  }, [trailingEdge]);

  const debouncedFunction = useCallback(
    (...args: Parameters<T>) => {
      const time = Date.now();
      const isInvoking = shouldInvoke(time);

      argsRef.current = args;
      lastCallTimeRef.current = time;

      if (isInvoking) {
        if (timeoutRef.current === null) {
          return leadingEdge();
        }
        if (maxWait !== undefined) {
          timeoutRef.current = setTimeout(timerExpired, delay);
          return leading ? invokeFunc() : undefined;
        }
      }
      if (timeoutRef.current === null) {
        timeoutRef.current = setTimeout(timerExpired, delay);
        setIsPending(true);
      }
    },
    [shouldInvoke, leadingEdge, timerExpired, delay, maxWait, leading, invokeFunc]
  ) as T;

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      cancel();
    };
  }, [cancel]);

  return {
    debouncedFunction,
    cancel,
    flush,
    isPending,
  };
}

/**
 * Hook for debouncing a value
 */
export function useDebounceValue<T>(
  value: T,
  delay: number = 300
): [T, boolean] {
  const [debouncedValue, setDebouncedValue] = useState<T>(value);
  const [isPending, setIsPending] = useState(false);

  useEffect(() => {
    setIsPending(true);
    const handler = setTimeout(() => {
      setDebouncedValue(value);
      setIsPending(false);
    }, delay);

    return () => {
      clearTimeout(handler);
      setIsPending(false);
    };
  }, [value, delay]);

  return [debouncedValue, isPending];
}