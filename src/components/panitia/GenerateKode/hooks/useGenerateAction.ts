import { useState, useRef, useCallback } from "react";
import { pesertaApi } from "../../../../services/api";
import type { GeneratePayload, KelasOption, StatusType } from "../types";
import { GENERATE_COOLDOWN_MS, MAX_GENERATE } from "../constants";
import { invalidateCache } from "../utils/storage";

interface UseGenerateActionProps {
  onShowStatus: (message: string, type: StatusType) => void;
  onRefreshData: () => void;
}

export const useGenerateAction = ({
  onShowStatus,
  onRefreshData,
}: UseGenerateActionProps) => {
  const [isGenerating, setIsGenerating] = useState<boolean>(false);
  const [generateCooldown, setGenerateCooldown] = useState<boolean>(false);
  const cooldownTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const handleGenerate = useCallback(
    async (kelas: KelasOption, jumlah: number) => {
      if (jumlah < 1 || jumlah > MAX_GENERATE) {
        onShowStatus(`Jumlah harus antara 1 – ${MAX_GENERATE}`, "error");
        return;
      }
      if (generateCooldown) {
        onShowStatus("Mohon tunggu sebelum generate lagi", "error");
        return;
      }

      setIsGenerating(true);
      onShowStatus(`Memproses ${jumlah} kode untuk kelas ${kelas}...`, "info");

      try {
        const payload: GeneratePayload = { kelas, jumlah_siswa: jumlah };
        const response = await pesertaApi.generate(payload);

        if (response?.success || response?.data) {
          invalidateCache();
          onRefreshData();

          if (jumlah > 100) {
            setGenerateCooldown(true);
            cooldownTimerRef.current = setTimeout(() => {
              setGenerateCooldown(false);
            }, GENERATE_COOLDOWN_MS);
          }

          onShowStatus(
            `Berhasil generate ${jumlah} kode untuk kelas ${kelas}`,
            "success",
          );
        } else {
          onShowStatus(
            `Gagal generate: ${response?.message ?? "Unknown error"}`,
            "error",
          );
        }
      } catch (err) {
        console.error("Error generate:", err);
        onShowStatus("Terjadi kesalahan saat generate kode", "error");
      } finally {
        setIsGenerating(false);
      }
    },
    [generateCooldown, onShowStatus, onRefreshData],
  );

  const handleDownloadKartu = useCallback(
    async (downloadType: "all" | "custom", selectedKelas: string[]) => {
      if (downloadType === "custom" && selectedKelas.length === 0) {
        onShowStatus("Pilih minimal 1 kelas untuk didownload!", "error");
        return;
      }

      try {
        if (downloadType === "all") {
          await pesertaApi.generateKartu({ kelas: "ALL" });
          onShowStatus("Download semua kartu peserta berhasil", "success");
        } else {
          for (const kls of selectedKelas) {
            await pesertaApi.generateKartu({ kelas: kls });
            await new Promise((resolve) => setTimeout(resolve, 500));
          }
          onShowStatus(
            `Download kartu kelas ${selectedKelas.join(", ")} berhasil`,
            "success",
          );
        }
      } catch (err) {
        console.error("Error download kartu:", err);
        onShowStatus("Gagal mendownload kartu peserta", "error");
      }
    },
    [onShowStatus],
  );

  return {
    isGenerating,
    generateCooldown,
    handleGenerate,
    handleDownloadKartu,
  };
};
