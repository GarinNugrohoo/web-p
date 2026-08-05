export const parseMisiToArray = (raw: string): string[] => {
  if (!raw || !raw.trim()) return [];

  let s = raw.trim();

  if (s.startsWith("[")) {
    try {
      const parsed = JSON.parse(s);
      if (Array.isArray(parsed)) {
        return parsed.map((m) => String(m).trim()).filter(Boolean);
      }
    } catch {}
    s = s.replace(/^\[+/, "").replace(/\]+$/, "").trim();
  }

  s = s.replace(/^"+/, "").replace(/"+$/, "").trim();

  const separators = ["||", "---", "\n"];
  for (const sep of separators) {
    if (s.includes(sep)) {
      return s
        .split(sep)
        .map((m) => m.trim().replace(/^"+|"+$/g, ""))
        .filter(Boolean);
    }
  }

  return s ? [s] : [];
};

export const serializeMisi = (arr: string[]): string =>
  arr
    .map((m) => m.trim())
    .filter(Boolean)
    .join(" || ");
