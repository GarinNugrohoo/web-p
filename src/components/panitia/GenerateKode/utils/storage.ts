import type { CachePayload } from "../types";
import { CACHE_KEY, CACHE_TTL_MS } from "../constants";

export const readCache = (): CachePayload | null => {
  try {
    const raw = sessionStorage.getItem(CACHE_KEY);
    if (!raw) return null;
    const parsed: CachePayload = JSON.parse(raw);
    const isExpired = Date.now() - parsed.cachedAt > CACHE_TTL_MS;
    return isExpired ? null : parsed;
  } catch {
    return null;
  }
};

export const writeCache = (payload: Omit<CachePayload, "cachedAt">) => {
  try {
    sessionStorage.setItem(
      CACHE_KEY,
      JSON.stringify({ ...payload, cachedAt: Date.now() }),
    );
  } catch {
    // session storage mungkin penuh, abaikan
  }
};

export const invalidateCache = () => {
  sessionStorage.removeItem(CACHE_KEY);
};
