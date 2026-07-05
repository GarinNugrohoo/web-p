import { useState, useCallback } from "react";
import type { KandidatFormData } from "../types";

const initialState: KandidatFormData = {
  nama_kandidat: "",
  nomor_urut: "",
  username: "",
  password: "",
  visi: "",
  image: null,
};

export const useKandidatForm = () => {
  const [formData, setFormData] = useState<KandidatFormData>(initialState);

  const updateField = useCallback(
    <K extends keyof KandidatFormData>(
      field: K,
      value: KandidatFormData[K],
    ) => {
      setFormData((prev) => ({ ...prev, [field]: value }));
    },
    [],
  );

  const resetForm = useCallback(() => {
    setFormData(initialState);
  }, []);

  return {
    formData,
    updateField,
    resetForm,
    setFormData,
  };
};
