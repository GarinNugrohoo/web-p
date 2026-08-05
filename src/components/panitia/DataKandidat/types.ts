export interface Kandidat {
  id: number;
  nomor_urut: number;
  nama_kandidat: string;
  image_kandidat: string;
  visi: string;
  misi: string;
  username: string;
  pemilih: number;
}

export type ModalType = "success" | "error" | "info" | "warning";
export type StatusType = "success" | "error" | "info";

export interface ModalState {
  isOpen: boolean;
  title: string;
  message: string;
  type: ModalType;
}

export interface StatusMessageState {
  id: number;
  message: string;
  type: StatusType;
}
