import { useState, useCallback, useRef } from "react";
import type { Peserta } from "../types";
import { pesertaApi } from "../../../../services/api";
import { readCache, writeCache, clearCache } from "../utils/storage";
import { deduplicateById } from "../utils/helpers";

interface UsePesertaDataProps {
  onShowStatus: (message: string, type: "success" | "error" | "info") => void;
  onShowInfoModal: (
    title: string,
    message: string,
    type: "warning" | "error" | "info" | "success",
  ) => void;
}

export const usePesertaData = ({
  onShowStatus,
  onShowInfoModal,
}: UsePesertaDataProps) => {
  const [allPesertas, setAllPesertas] = useState<Peserta[]>([]);
  const [isLoadingData, setIsLoadingData] = useState(false);
  const [isInitialLoad, setIsInitialLoad] = useState(true);
  const [isManualRefresh, setIsManualRefresh] = useState(false);

  const isFetchingRef = useRef(false);

  const loadAllData = useCallback(
    async (forceRefresh = false, silent = false) => {
      if (isFetchingRef.current) return;
      isFetchingRef.current = true;

      if (!silent) setIsLoadingData(true);

      try {
        if (!forceRefresh) {
          const cached = readCache();
          if (cached) {
            setAllPesertas(cached);
            if (!silent)
              onShowStatus(
                `Data dimuat dari cache (${cached.length} peserta)`,
                "info",
              );
            setIsInitialLoad(false);
            return;
          }
        }

        if (forceRefresh) clearCache();

        let allData: Peserta[] = [];
        let pageNum = 1;
        let hasMore = true;

        while (hasMore) {
          const response = await pesertaApi.getData(pageNum);

          if (!response || response.status === 404) {
            throw new Error("Data tidak ditemukan");
          }

          const pageData: Peserta[] = Array.isArray(response?.data)
            ? response.data
            : Array.isArray(response)
              ? response
              : [];

          if (pageData.length === 0) break;

          allData.push(
            ...pageData.map((item: any) => ({
              id: item.id,
              kode_peserta: item.kode_peserta,
              memilih: item.memilih,
              createdAt: item.createdAt,
            })),
          );

          const pagination = response?.pagination;
          hasMore = pagination
            ? pageNum < pagination.totalPages
            : pageData.length >= 50;
          pageNum++;
          if (pageNum > 100) break;
        }

        const unique = deduplicateById(allData);
        writeCache(unique);
        setAllPesertas(unique);

        if (!silent)
          onShowStatus(
            `Berhasil memuat ${unique.length} data peserta`,
            "success",
          );
      } catch (err: any) {
        console.error("Gagal mengambil data:", err);

        if (
          err.message === "Data tidak ditemukan" ||
          err.response?.status === 404
        ) {
          clearCache();
          setAllPesertas([]);
          if (!silent)
            onShowInfoModal(
              "Data Kosong",
              "Tidak ada data peserta yang ditemukan",
              "info",
            );
        } else {
          onShowStatus(
            `Gagal memuat data: ${err.message || "Unknown error"}`,
            "error",
          );
        }
      } finally {
        if (!silent) setIsLoadingData(false);
        setIsInitialLoad(false);
        isFetchingRef.current = false;
        setIsManualRefresh(false);
      }
    },
    [onShowStatus, onShowInfoModal],
  );

  const refreshData = useCallback(async () => {
    setIsManualRefresh(true);
    await loadAllData(true, false);
  }, [loadAllData]);

  return {
    allPesertas,
    setAllPesertas,
    isLoadingData,
    isInitialLoad,
    isManualRefresh,
    setIsManualRefresh,
    loadAllData,
    refreshData,
  };
};
