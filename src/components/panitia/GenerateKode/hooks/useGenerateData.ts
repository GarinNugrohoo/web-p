import { useState, useCallback, useRef, useEffect } from "react";
import { pesertaApi } from "../../../../services/api";
import type { GetDataResponse, PesertaItem, StatusType } from "../types";
import { readCache, writeCache, invalidateCache } from "../utils/storage";

interface UseGenerateDataProps {
  onShowStatus: (message: string, type: StatusType) => void;
  onShowModal: (title: string, message: string, type: StatusType) => void;
}

export const useGenerateData = ({
  onShowStatus,
  onShowModal,
}: UseGenerateDataProps) => {
  const [availableCodes, setAvailableCodes] = useState<string[]>([]);
  const [totalAll, setTotalAll] = useState<number>(0);
  const [totalAvailable, setTotalAvailable] = useState<number>(0);
  const [isLoadingData, setIsLoadingData] = useState<boolean>(false);
  const [fetchProgress, setFetchProgress] = useState<string>("");

  const hasFetchedRef = useRef<boolean>(false);
  const isFetchingRef = useRef<boolean>(false);
  const onShowStatusRef = useRef(onShowStatus);
  const onShowModalRef = useRef(onShowModal);

  useEffect(() => {
    onShowStatusRef.current = onShowStatus;
    onShowModalRef.current = onShowModal;
  }, [onShowStatus, onShowModal]);

  const fetchAllCodes = useCallback(async (showLoading = true) => {
    if (isFetchingRef.current) return;
    isFetchingRef.current = true;

    if (showLoading) setIsLoadingData(true);
    setFetchProgress("Menghubungi server...");

    try {
      const firstRes: GetDataResponse = await pesertaApi.getData(1);
      const { totalPages, totalData } = firstRes.pagination;

      setTotalAll(totalData);
      setFetchProgress(`Memuat halaman 1 / ${totalPages}...`);

      const remainingPages = Array.from(
        { length: totalPages - 1 },
        (_, i) => i + 2,
      );

      const remainingResponses: GetDataResponse[] = await Promise.all(
        remainingPages.map((page) => {
          setFetchProgress(`Memuat halaman ${page} / ${totalPages}...`);
          return pesertaApi.getData(page);
        }),
      );

      const allItems: PesertaItem[] = [
        ...firstRes.data,
        ...remainingResponses.flatMap((r) => r.data),
      ];

      const codes = allItems
        .filter((item) => item.memilih === false)
        .map((item) => item.kode_peserta);

      setAvailableCodes(codes);
      setTotalAvailable(codes.length);

      writeCache({
        data: codes,
        totalAll: totalData,
        totalAvailable: codes.length,
      });
      onShowStatusRef.current(
        `${codes.length} kode siap pakai berhasil dimuat`,
        "success",
      );
    } catch (err) {
      console.error("Gagal fetch kode peserta:", err);
      onShowStatusRef.current("Gagal memuat data dari server", "error");
    } finally {
      setIsLoadingData(false);
      setFetchProgress("");
      isFetchingRef.current = false;
    }
  }, []);

  const refreshData = useCallback(() => {
    invalidateCache();
    hasFetchedRef.current = false;
    isFetchingRef.current = false;
    fetchAllCodes(true);
  }, [fetchAllCodes]);

  useEffect(() => {
    const cached = readCache();

    if (cached && !hasFetchedRef.current) {
      setAvailableCodes(cached.data);
      setTotalAll(cached.totalAll);
      setTotalAvailable(cached.totalAvailable);
      onShowStatusRef.current(
        `Data dimuat dari cache — ${cached.totalAvailable} kode siap pakai`,
        "info",
      );
      hasFetchedRef.current = true;
      return;
    }

    if (!hasFetchedRef.current && !isFetchingRef.current) {
      hasFetchedRef.current = true;
      fetchAllCodes(true);
    }
  }, [fetchAllCodes]);

  return {
    availableCodes,
    totalAll,
    totalAvailable,
    isLoadingData,
    fetchProgress,
    refreshData,
  };
};
