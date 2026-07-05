export interface Peserta {
  id: number;
  kode_peserta: string;
  memilih: boolean;
  createdAt: string;
}

export type StatusType = "success" | "error" | "info" | "warning";
export type ModalType = "success" | "error" | "info" | "warning";
export type RealtimeStatus = "checking" | "active" | "error" | "disabled";

export interface StatusMsg {
  id: number;
  message: string;
  type: StatusType;
}

export interface InfoModalState {
  isOpen: boolean;
  title: string;
  message: string;
  type: ModalType;
}

export interface ResetModalState {
  isOpen: boolean;
  pesertaId?: number;
  pesertaKode?: string;
  isBulk: boolean;
  count?: number;
}

export interface ApiResponse {
  success: boolean;
  message?: string;
}
