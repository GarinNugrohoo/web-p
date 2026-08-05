import axios from "axios";

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL,
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem("access_token");

  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }

  config.headers["x-api-key"] = import.meta.env.VITE_API_KEY;
  return config;
});

export const pesertaApi = {
  login: async (payload: { kode_peserta: string }) => {
    try {
      const response = await api.post("/api/peserta/login", payload);
      const { dataLogin } = response.data;

      if (response.status === 200) {
        localStorage.setItem("access_token", dataLogin);
      }
    } catch (err) {
      console.error("Gagal login: ", err);
      throw err;
    }
  },

  generate: async (payload: { kelas: string; jumlah_siswa: number }) => {
    try {
      const response = await api.post("/api/peserta/generate", payload);
      return response.data;
    } catch (err) {
      console.log("Gagal generate kode: ", err);
      throw err;
    }
  },

  vote: async (payload: { nomor_urut: number }) => {
    try {
      const response = await api.post("/api/peserta/vote", payload);
      return response.data;
    } catch (err) {
      console.log("Gagal vote: ", err);
      throw err;
    }
  },

  generateKartu: async (payload: { kelas: string }) => {
    try {
      const response = await api.post("/api/peserta/generate/kartu", payload, {
        responseType: "blob",
      });

      const contentDisposition = response.headers["content-disposition"];
      let fileName = `Kartu_Peserta_${payload.kelas}.pdf`;

      if (contentDisposition) {
        const fileNameMatch = contentDisposition.match(/filename=(.+)/);
        if (fileNameMatch.length === 2) fileName = fileNameMatch[1];
      }

      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement("a");
      link.href = url;
      link.setAttribute("download", fileName.replace(/"/g, ""));

      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(url);
    } catch (err) {
      console.error("Gagal download: ", err);
      throw err;
    }
  },

  updateData: async (payload: { kode_peserta: string; kode_reset: string }) => {
    try {
      const response = await api.patch("/api/peserta/reset/status", payload);
      return response.data;
    } catch (err) {
      console.error("Gagal update: ", err);
      throw err;
    }
  },

  getData: async (page = 1) => {
    try {
      const response = await api.get(`/api/peserta/data?page=${page}`);
      return response.data;
    } catch (err) {
      console.log("Gagal mengambil data: ", err);
      throw err;
    }
  },

  deleteAll: async () => {
    try {
      const response = await api.delete("/api/peserta/all");
      return response.data;
    } catch (err) {
      console.log("Gagal menghapus data: ", err);
      throw err;
    }
  },
};

export const kandidatApi = {
  create: async (payload: {
    nomor_urut: number;
    nama_kandidat: string;
    username: string;
    password: string;
    visi: string;
    misi: string;
    image_kandidat: File;
  }) => {
    try {
      const formData = new FormData();
      formData.append("nomor_urut", payload.nomor_urut.toString());
      formData.append("nama_kandidat", payload.nama_kandidat);
      formData.append("username", payload.username);
      formData.append("password", payload.password);
      formData.append("visi", payload.visi);
      formData.append("misi", payload.misi);
      formData.append("image_kandidat", payload.image_kandidat);

      const response = await api.post("/api/kandidat/generate", formData, {
        headers: {
          "Content-Type": "multipart/form-data",
        },
      });

      return response.data;
    } catch (err) {
      console.error("Gagal generate kandidat: ", err);
      throw err;
    }
  },

  getData: async () => {
    try {
      const response = await api.get("/api/kandidat/data");
      console.log(response.data);
      return response.data;
    } catch (err) {
      console.log("Gagal mengambil data: ", err);
      throw err;
    }
  },

  getDataId: async () => {
    try {
      const response = await api.get("/api/kandidat/data/id");
      console.log(response.data);
      return response.data;
    } catch (err) {
      console.log("Gagal mengambil data: ", err);
      throw err;
    }
  },

  deleteId: async (id: number) => {
    try {
      const response = await api.delete(`api/kandidat/${id}`);
      return response.data;
    } catch (err) {
      console.log("Gagal mengambil data: ", err);
      throw err;
    }
  },

  login: async (payload: { username: string; password: string }) => {
    try {
      const response = await api.post("/api/kandidat/login", payload);
      const { data } = response.data;

      if (response.status === 200) {
        localStorage.setItem("access_token", data);
      }
    } catch (err) {
      throw err;
    }
  },

  updateData: async (dataKandidat: any, fileGambar: string | File | "") => {
    try {
      const formData = new FormData();
      const stringFields = [
        "nama_kandidat",
        "username",
        "nomor_urut",
        "visi",
        "misi",
        "password_baru",
        "password_lama",
      ] as const;

      for (const field of stringFields) {
        const val = dataKandidat[field];
        if (val !== undefined && val !== null) {
          formData.append(field, String(val));
        }
      }

      if (dataKandidat.id !== undefined && dataKandidat.id !== null) {
        formData.append("id", String(dataKandidat.id));
      }
      if (fileGambar) {
        if (fileGambar instanceof File) {
          formData.append("image_kandidat", fileGambar);
        } else if (
          typeof fileGambar === "string" &&
          fileGambar.startsWith("data:")
        ) {
          const [meta, base64Data] = fileGambar.split(",");
          const mimeType = meta.match(/:(.*?);/)?.[1] ?? "image/jpeg";
          const byteString = atob(base64Data);
          const byteArray = new Uint8Array(byteString.length);
          for (let i = 0; i < byteString.length; i++) {
            byteArray[i] = byteString.charCodeAt(i);
          }
          const blob = new Blob([byteArray], { type: mimeType });
          const ext = mimeType.split("/")[1] ?? "jpg";
          formData.append("image_kandidat", blob, `photo.${ext}`);
        }
      }

      const response = await api.patch(`/api/kandidat/data/`, formData);
      return response.data;
    } catch (err: any) {
      const errorMsg = err.response?.data?.message || "Terjadi kesalahan";
      throw new Error(errorMsg);
    }
  },
};

export const panitiaApi = {
  login: async (payload: { nama: string; password: string }) => {
    try {
      const response = await api.post("/api/panitia/login", payload);
      const { data } = response.data;

      if (response.status === 200) {
        localStorage.setItem("access_token", data);
      }
    } catch (err) {
      console.log("Gagal login: ", err);
      throw err;
    }
  },
};
