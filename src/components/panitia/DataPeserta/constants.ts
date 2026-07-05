export const AUTO_REFRESH_OPTIONS = [
  { label: "None", value: 0 },
  { label: "1 Menit", value: 1 * 60 * 1000 },
  { label: "3 Menit", value: 3 * 60 * 1000 },
  { label: "5 Menit", value: 5 * 60 * 1000 },
  { label: "7 Menit", value: 7 * 60 * 1000 },
  { label: "10 Menit", value: 10 * 60 * 1000 },
];

export const ITEMS_PER_PAGE = 50;
export const DELETE_MATH_ANSWER = 42;
export const MAX_PAGINATION_PAGES = 100;

export const STORAGE_KEYS = {
  PESERTA_DATA: "gvote:peserta:all",
  PESERTA_TIMESTAMP: "gvote:peserta:all:ts",
  AUTO_REFRESH: "gvote:autoRefresh",
  PESERTA_BACKUP: "gvote:peserta:backup",
} as const;
