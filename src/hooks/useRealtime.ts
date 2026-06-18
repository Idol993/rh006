import { useState, useEffect, useRef, useCallback } from 'react';

export function useRealtimeData<T>(
  fetchFn: () => T | Promise<T>,
  interval: number = 2000,
  autoStart: boolean = true
) {
  const [data, setData] = useState<T | null>(null);
  const [loading, setLoading] = useState(false);
  const [isActive, setIsActive] = useState(autoStart);
  const intervalRef = useRef<number | null>(null);

  const fetchData = useCallback(async () => {
    setLoading(true);
    try {
      const result = await fetchFn();
      setData(result);
    } catch (error) {
      console.error('Failed to fetch realtime data:', error);
    } finally {
      setLoading(false);
    }
  }, [fetchFn]);

  const start = useCallback(() => {
    if (intervalRef.current) return;
    setIsActive(true);
    fetchData();
    intervalRef.current = window.setInterval(fetchData, interval);
  }, [fetchData, interval]);

  const stop = useCallback(() => {
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
      intervalRef.current = null;
    }
    setIsActive(false);
  }, []);

  useEffect(() => {
    if (autoStart) {
      start();
    }
    return () => {
      stop();
    };
  }, [autoStart, start, stop]);

  return {
    data,
    loading,
    isActive,
    start,
    stop,
    refresh: fetchData,
  };
}
