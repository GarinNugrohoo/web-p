export interface KandidatFormData {
  nama_kandidat: string;
  nomor_urut: string;
  username: string;
  password: string;
  visi: string;
  image: File | null;
}

export interface KandidatPayload {
  nomor_urut: number;
  nama_kandidat: string;
  username: string;
  password: string;
  visi: string;
  misi: string;
  image_kandidat: File;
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
