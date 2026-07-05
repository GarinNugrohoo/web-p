import { useCallback } from "react";
import type { StatusType } from "../types";

export const useCopyHandler = (
  onShowStatus: (message: string, type: StatusType) => void,
) => {
  const handleCopyAll = useCallback(
    (codes: string[]) => {
      navigator.clipboard.writeText(codes.join("\n"));
      onShowStatus(`${codes.length} kode disalin ke clipboard`, "success");
    },
    [onShowStatus],
  );

  const handleCopySingle = useCallback(
    (code: string) => {
      navigator.clipboard.writeText(code);
      onShowStatus(`Kode ${code} disalin`, "success");
    },
    [onShowStatus],
  );

  return { handleCopyAll, handleCopySingle };
};
