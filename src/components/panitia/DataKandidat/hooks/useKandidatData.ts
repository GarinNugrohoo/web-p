import { useState, useEffect, useRef, useCallback } from "react";
import { kandidatApi } from "../../../../services/api";
import type { Kandidat } from "../types";
import { STORAGE_KEY } from "../constans";

export const useKandidatData = (
  showStatus: (message: string, type: "success" | "error" | "info") => void,
) => {
  const [kandidats, setKandidats] = useState<Kandidat[]>([]);
  const [isLoadingData, setIsLoadingData] = useState(false);
  const hasFetchedRef = useRef(false);
  const showStatusRef = useRef(showStatus);

  useEffect(() => {
    showStatusRef.current = showStatus;
  }, [showStatus]);

  const fetchKandidats = useCallback(async () => {
    setIsLoadingData(true);
    try {
      const response = await kandidatApi.getData();
      let data: Kandidat[] = [];
      if (Array.isArray(response)) {
        data = response;
      } else if (response?.data && Array.isArray(response.data)) {
        data = response.data;
      }
      setKandidats(data);
      sessionStorage.setItem(STORAGE_KEY, JSON.stringify(data));
      showStatusRef.current(
        `${data.length} kandidat berhasil dimuat`,
        "success",
      );
    } catch (err) {
      console.error("Gagal mengambil data:", err);
      showStatusRef.current("Gagal memuat data kandidat", "error");
    } finally {
      setIsLoadingData(false);
    }
  }, []);

  useEffect(() => {
    const savedData = sessionStorage.getItem(STORAGE_KEY);
    if (savedData) {
      const parsed = JSON.parse(savedData);
      setKandidats(parsed);
      showStatusRef.current(
        `Data dimuat dari cache (${parsed.length} kandidat)`,
        "info",
      );
      hasFetchedRef.current = true;
    } else if (!hasFetchedRef.current) {
      hasFetchedRef.current = true;
      fetchKandidats();
    }
  }, [fetchKandidats]);

  return { kandidats, setKandidats, isLoadingData, fetchKandidats };
};
