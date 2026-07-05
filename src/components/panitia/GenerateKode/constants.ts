import type { KelasOption } from "./types";

export const CACHE_KEY = "gvote:peserta:codes";
export const CACHE_TTL_MS = 5 * 60 * 1000;
export const GENERATE_COOLDOWN_MS = 5000;
export const MAX_GENERATE = 2000;
export const KELAS_OPTIONS: KelasOption[] = ["X", "XI", "XII"];
