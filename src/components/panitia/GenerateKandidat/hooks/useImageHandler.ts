import { useState, useCallback } from "react";
import { validateImageFile } from "../utils/validators";

interface UseImageHandlerProps {
  onImageSelect: (file: File | null) => void;
  onError: (message: string) => void;
}

export const useImageHandler = ({
  onImageSelect,
  onError,
}: UseImageHandlerProps) => {
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [imageName, setImageName] = useState<string | null>(null);

  const handleImageChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0];
      if (!file) return;

      const validation = validateImageFile(file);
      if (!validation.valid) {
        onError(validation.error || "File tidak valid");
        return;
      }

      setImageName(file.name);
      onImageSelect(file);

      const reader = new FileReader();
      reader.onloadend = () => setImagePreview(reader.result as string);
      reader.readAsDataURL(file);
    },
    [onImageSelect, onError],
  );

  const resetImage = useCallback(() => {
    setImagePreview(null);
    setImageName(null);
    onImageSelect(null);
  }, [onImageSelect]);

  return {
    imagePreview,
    imageName,
    handleImageChange,
    resetImage,
  };
};
