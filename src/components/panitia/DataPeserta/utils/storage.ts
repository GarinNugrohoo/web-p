import type { Peserta } from "../types";
import { STORAGE_KEYS } from "../constants";

export const readCache = (): Peserta[] | null => {
  try {
    const data = sessionStorage.getItem(STORAGE_KEYS.PESERTA_DATA);
    const timestamp = sessionStorage.getItem(STORAGE_KEYS.PESERTA_TIMESTAMP);

    if (!data || !timestamp) return null;
    if (Date.now() - parseInt(timestamp) >= 5 * 60 * 1000) {
      clearCache();
      return null;
    }

    const parsed = JSON.parse(data);
    return Array.isArray(parsed) ? parsed : null;
  } catch {
    clearCache();
    return null;
  }
};

export const writeCache = (data: Peserta[]): void => {
  try {
    sessionStorage.setItem(STORAGE_KEYS.PESERTA_DATA, JSON.stringify(data));
    sessionStorage.setItem(
      STORAGE_KEYS.PESERTA_TIMESTAMP,
      Date.now().toString(),
    );
  } catch {
    clearCache();
  }
};

export const clearCache = (): void => {
  sessionStorage.removeItem(STORAGE_KEYS.PESERTA_DATA);
  sessionStorage.removeItem(STORAGE_KEYS.PESERTA_TIMESTAMP);
  localStorage.removeItem(STORAGE_KEYS.PESERTA_BACKUP);
};

export const saveAutoRefreshSetting = (value: number): void => {
  localStorage.setItem(STORAGE_KEYS.AUTO_REFRESH, value.toString());
};

export const getAutoRefreshSetting = (): number => {
  const saved = localStorage.getItem(STORAGE_KEYS.AUTO_REFRESH);
  return saved ? parseInt(saved) : 0;
};

export const getTargetTime = (): number | null => {
  const target = localStorage.getItem("gvote:refreshTargetTime");
  return target ? parseInt(target) : null;
};

export const setTargetTime = (value: number): void => {
  localStorage.setItem("gvote:refreshTargetTime", value.toString());
};

export const clearTargetTime = (): void => {
  localStorage.removeItem("gvote:refreshTargetTime");
};

export const clearAllAutoRefresh = (): void => {
  localStorage.removeItem(STORAGE_KEYS.AUTO_REFRESH);
  localStorage.removeItem("gvote:refreshTargetTime");
};
