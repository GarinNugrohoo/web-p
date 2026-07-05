import { ALLOWED_IMAGE_TYPES, MAX_IMAGE_SIZE_BYTES } from "../constants";

export const validateImageFile = (
  file: File,
): { valid: boolean; error?: string } => {
  if (!ALLOWED_IMAGE_TYPES.includes(file.type)) {
    return {
      valid: false,
      error: "Format file tidak didukung. Gunakan JPG, PNG, atau WEBP.",
    };
  }

  if (file.size > MAX_IMAGE_SIZE_BYTES) {
    return {
      valid: false,
      error: `Ukuran file maksimal ${MAX_IMAGE_SIZE_BYTES / (1024 * 1024)}MB.`,
    };
  }

  return { valid: true };
};

export const validateForm = (data: {
  nomor_urut: string;
  nama_kandidat: string;
  username: string;
  password: string;
  visi: string;
  image: File | null;
  misiArray: string[];
}): { valid: boolean; error?: string } => {
  if (!data.nomor_urut)
    return { valid: false, error: "Nomor urut harus diisi!" };
  if (!data.nama_kandidat)
    return { valid: false, error: "Nama kandidat harus diisi!" };
  if (!data.username) return { valid: false, error: "Username harus diisi!" };
  if (!data.password) return { valid: false, error: "Password harus diisi!" };
  if (!data.visi) return { valid: false, error: "Visi harus diisi!" };
  if (!data.image)
    return { valid: false, error: "Foto kandidat harus diupload!" };

  const validMisi = data.misiArray.map((m) => m.trim()).filter(Boolean);
  if (validMisi.length === 0) {
    return { valid: false, error: "Minimal harus ada 1 misi!" };
  }

  return { valid: true };
};
