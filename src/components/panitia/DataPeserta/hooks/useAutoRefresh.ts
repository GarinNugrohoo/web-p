import { useState, useEffect, useRef } from "react";
import {
  getAutoRefreshSetting,
  saveAutoRefreshSetting,
  clearTargetTime,
  getTargetTime,
  setTargetTime,
} from "../utils/storage";

interface UseAutoRefreshProps {
  onRefresh: () => Promise<void>;
  isInitialLoad: boolean;
}

export const useAutoRefresh = ({
  onRefresh,
  isInitialLoad,
}: UseAutoRefreshProps) => {
  const [autoRefresh, setAutoRefresh] = useState(getAutoRefreshSetting);
  const [countdown, setCountdown] = useState(0);

  const onRefreshRef = useRef(onRefresh);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const prevAutoRefreshRef = useRef(autoRefresh);

  useEffect(() => {
    onRefreshRef.current = onRefresh;
  }, [onRefresh]);

  useEffect(() => {
    saveAutoRefreshSetting(autoRefresh);

    if (autoRefresh !== prevAutoRefreshRef.current) {
      clearTargetTime();
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
        intervalRef.current = null;
      }
      prevAutoRefreshRef.current = autoRefresh;
    }

    if (autoRefresh === 0) {
      clearTargetTime();
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
        intervalRef.current = null;
      }
      setCountdown(0);
    }
  }, [autoRefresh]);

  useEffect(() => {
    if (isInitialLoad) return;
    if (autoRefresh === 0) return;

    let targetTime = getTargetTime();
    const now = Date.now();

    if (!targetTime || targetTime <= now) {
      targetTime = now + autoRefresh;
      setTargetTime(targetTime);
    }

    const startInterval = (target: number) => {
      if (intervalRef.current) clearInterval(intervalRef.current);

      const update = () => {
        const remaining = Math.max(0, Math.ceil((target - Date.now()) / 1000));
        setCountdown(remaining);

        if (remaining <= 0) {
          if (intervalRef.current) clearInterval(intervalRef.current);
          onRefreshRef.current();
          const newTarget = Date.now() + autoRefresh;
          setTargetTime(newTarget);
          startInterval(newTarget);
        }
      };

      update();
      intervalRef.current = setInterval(update, 1000);
    };

    startInterval(targetTime);

    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
        intervalRef.current = null;
      }
    };
  }, [autoRefresh, isInitialLoad]);

  return { autoRefresh, setAutoRefresh, countdown };
};
