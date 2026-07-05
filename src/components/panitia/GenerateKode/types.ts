export interface GeneratePayload {
  kelas: string;
  jumlah_siswa: number;
}

export interface PesertaItem {
  id: number;
  kode_peserta: string;
  kelas: string;
  memilih: boolean;
  createdAt: string;
}

export interface PaginationMeta {
  totalData: number;
  totalPages: number;
  currentPage: number;
  perPage: number;
}

export interface GetDataResponse {
  data: PesertaItem[];
  pagination: PaginationMeta;
}

export interface CachePayload {
  data: string[];
  totalAll: number;
  totalAvailable: number;
  cachedAt: number;
}

export type StatusType = "success" | "error" | "info";
export type KelasOption = "X" | "XI" | "XII";
