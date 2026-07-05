import { useState, useCallback } from "react";

export const useMisiHandler = (initialMisi: string[] = [""]) => {
  const [misiArray, setMisiArray] = useState<string[]>(initialMisi);

  const handleMisiChange = useCallback((idx: number, value: string) => {
    setMisiArray((prev) => {
      const next = [...prev];
      next[idx] = value;
      return next;
    });
  }, []);

  const handleAddMisi = useCallback(() => {
    setMisiArray((prev) => [...prev, ""]);
  }, []);

  const handleDeleteMisi = useCallback((idx: number) => {
    setMisiArray((prev) => prev.filter((_, i) => i !== idx));
  }, []);

  const resetMisi = useCallback(() => {
    setMisiArray([""]);
  }, []);

  const getValidMisi = useCallback(() => {
    return misiArray.map((m) => m.trim()).filter(Boolean);
  }, [misiArray]);

  return {
    misiArray,
    handleMisiChange,
    handleAddMisi,
    handleDeleteMisi,
    resetMisi,
    getValidMisi,
  };
};
