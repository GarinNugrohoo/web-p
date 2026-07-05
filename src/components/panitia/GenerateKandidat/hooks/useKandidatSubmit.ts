import { useState, useCallback } from "react";
import { kandidatApi } from "../../../../services/api";
import type { KandidatFormData } from "../types";
import { validateForm } from "../utils/validators";

interface UseKandidatSubmitProps {
  formData: KandidatFormData;
  misiArray: string[];
  getValidMisi: () => string[];
  onSuccess: () => void;
  onStatusMessage: (
    message: string,
    type: "success" | "error" | "info",
  ) => void;
  onModal: (
    title: string,
    message: string,
    type: "success" | "error" | "info" | "warning",
  ) => void;
}

export const useKandidatSubmit = ({
  formData,
  misiArray,
  getValidMisi,
  onSuccess,
  onStatusMessage,
  onModal,
}: UseKandidatSubmitProps) => {
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = useCallback(
    async (e: React.FormEvent) => {
      e.preventDefault();

      const validation = validateForm({
        nomor_urut: formData.nomor_urut,
        nama_kandidat: formData.nama_kandidat,
        username: formData.username,
        password: formData.password,
        visi: formData.visi,
        image: formData.image,
        misiArray,
      });

      if (!validation.valid) {
        onStatusMessage(validation.error || "Validasi gagal", "error");
        return;
      }

      const validMisi = getValidMisi();

      setIsSubmitting(true);
      onStatusMessage("Menyimpan data kandidat...", "info");

      try {
        const image = formData.image;

        if (!image) {
          onStatusMessage("Image kandidat tidak boleh kosong", "error");
          return;
        }

        const payload = {
          nomor_urut: parseInt(formData.nomor_urut),
          nama_kandidat: formData.nama_kandidat,
          username: formData.username,
          password: formData.password,
          visi: formData.visi,
          misi: validMisi.join(" || "),
          image_kandidat: image,
        };

        const response = await kandidatApi.create(payload);

        if (response?.success || response?.data) {
          onStatusMessage("Kandidat berhasil ditambahkan!", "success");
          onSuccess();
        } else {
          onModal(
            "Gagal",
            response?.message || "Gagal menambahkan kandidat",
            "error",
          );
        }
      } catch (err: any) {
        console.error("Error:", err);
        onModal(
          "Error",
          err.response?.data?.message ||
            err.message ||
            "Terjadi kesalahan saat menambahkan kandidat",
          "error",
        );
      } finally {
        setIsSubmitting(false);
      }
    },
    [formData, misiArray, getValidMisi, onSuccess, onStatusMessage, onModal],
  );

  return {
    isSubmitting,
    handleSubmit,
  };
};
