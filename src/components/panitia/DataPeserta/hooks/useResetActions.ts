import { useCallback } from "react";
import type { Peserta, ApiResponse } from "../types";
import { pesertaApi } from "../../../../services/api";
import { clearCache } from "../utils/storage";

interface UseResetActionsProps {
  allPesertas: Peserta[];
  selectedItems: number[];
  onRefresh: () => Promise<void>;
  onShowStatus: (message: string, type: "success" | "error" | "info") => void;
}

export const useResetActions = ({
  allPesertas,
  selectedItems,
  onRefresh,
  onShowStatus,
}: UseResetActionsProps) => {
  const handleResetStatus = useCallback(
    async (kodeReset: string): Promise<ApiResponse> => {
      try {
        const targets = allPesertas.filter(
          (p) => selectedItems.includes(p.id) && p.memilih === true,
        );

        const invalidTargets = allPesertas.filter(
          (p) => selectedItems.includes(p.id) && p.memilih === false,
        );

        if (invalidTargets.length > 0) {
          const invalidCodes = invalidTargets
            .map((p) => p.kode_peserta)
            .join(", ");
          return {
            success: false,
            message: `Reset GAGAL: Peserta dengan status BELUM memilih tidak dapat direset.\n\nPeserta tidak valid: ${invalidCodes}`,
          };
        }

        if (targets.length === 0) {
          return {
            success: false,
            message:
              "Tidak ada peserta dengan status SUDAH MEMILIH yang dipilih",
          };
        }

        await Promise.all(
          targets.map((p) =>
            pesertaApi.updateData({
              kode_peserta: p.kode_peserta,
              kode_reset: kodeReset,
            }),
          ),
        );

        await onRefresh();
        onShowStatus(`Berhasil reset ${targets.length} peserta`, "success");
        return { success: true };
      } catch (err: any) {
        console.error("Error reset bulk:", err);
        return {
          success: false,
          message:
            err?.response?.data?.message ??
            err?.message ??
            "Kode reset tidak valid",
        };
      }
    },
    [allPesertas, selectedItems, onRefresh, onShowStatus],
  );

  const handleSingleReset = useCallback(
    async (id: number, kodeReset: string): Promise<ApiResponse> => {
      try {
        const peserta = allPesertas.find((p) => p.id === id);
        if (!peserta)
          return { success: false, message: "Peserta tidak ditemukan" };

        if (!peserta.memilih) {
          return {
            success: false,
            message: `Reset GAGAL: Peserta ${peserta.kode_peserta} memiliki status BELUM MEMILIH.`,
          };
        }

        await pesertaApi.updateData({
          kode_peserta: peserta.kode_peserta,
          kode_reset: kodeReset,
        });

        await onRefresh();
        onShowStatus(
          `Berhasil reset status peserta ${peserta.kode_peserta}`,
          "success",
        );
        return { success: true };
      } catch (err: any) {
        console.error("Error reset single:", err);
        return {
          success: false,
          message:
            err?.response?.data?.message ??
            err?.message ??
            "Kode reset tidak valid",
        };
      }
    },
    [allPesertas, onRefresh, onShowStatus],
  );

  const handleDeleteAll = useCallback(async (): Promise<ApiResponse> => {
    try {
      await pesertaApi.deleteAll();
      clearCache();
      await onRefresh();
      onShowStatus("Semua data peserta berhasil dihapus", "success");
      return { success: true };
    } catch (err: any) {
      console.error("Error delete all:", err);
      return {
        success: false,
        message:
          err?.response?.data?.message ??
          err?.message ??
          "Gagal menghapus data",
      };
    }
  }, [onRefresh, onShowStatus]);

  return { handleResetStatus, handleSingleReset, handleDeleteAll };
};
