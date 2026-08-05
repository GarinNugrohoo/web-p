import { useCallback } from "react";
import { kandidatApi } from "../../../../services/api";
interface UseKandidatCRUDProps {
  onRefresh: () => Promise<void>;
  onShowStatus: (message: string, type: "success" | "error" | "info") => void;
  onShowModal: (
    title: string,
    message: string,
    type: "success" | "error" | "info" | "warning",
  ) => void;
}

export const useKandidatCRUD = ({
  onRefresh,
  onShowStatus,
  onShowModal,
}: UseKandidatCRUDProps) => {
  const handleUpdateKandidat = useCallback(
    async (
      kandidatId: number,
      updatedData: Record<string, any>,
      fileImage: string | null,
    ) => {
      try {
        const response = await kandidatApi.updateData(
          { id: kandidatId, ...updatedData },
          fileImage || "",
        );
        if (response?.success || response?.data) {
          await onRefresh();
          onShowStatus("Kandidat berhasil diupdate", "success");
        } else {
          onShowModal(
            "Gagal",
            response?.message || "Gagal mengupdate kandidat",
            "error",
          );
        }
      } catch (err: any) {
        console.error("Error update:", err);
        onShowModal(
          "Error",
          err.message || "Terjadi kesalahan saat update",
          "error",
        );
      }
    },
    [onRefresh, onShowStatus, onShowModal],
  );

  const handleDeleteKandidat = useCallback(
    async (kandidatId: number) => {
      try {
        const response = await kandidatApi.deleteId(kandidatId);
        if (response?.success || response?.data) {
          await onRefresh();
          onShowStatus("Kandidat berhasil dihapus", "success");
          return true;
        } else {
          onShowModal(
            "Gagal",
            response?.message || "Gagal menghapus kandidat",
            "error",
          );
          return false;
        }
      } catch (err: any) {
        console.error("Error delete:", err);
        onShowModal(
          "Error",
          err.message || "Terjadi kesalahan saat menghapus kandidat",
          "error",
        );
        return false;
      }
    },
    [onRefresh, onShowStatus, onShowModal],
  );

  return { handleUpdateKandidat, handleDeleteKandidat };
};
