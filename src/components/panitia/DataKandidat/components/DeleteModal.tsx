import {
  RiCloseLine,
  RiErrorWarningLine,
  RiDeleteBin6Line,
} from "react-icons/ri";
import type { Kandidat } from "../types";

interface DeleteModalProps {
  isOpen: boolean;
  onClose: () => void;
  kandidat: Kandidat | null;
  onDelete: () => Promise<void>;
  isDeleting: boolean;
}

export function DeleteModal({
  isOpen,
  onClose,
  kandidat,
  onDelete,
  isDeleting,
}: DeleteModalProps) {
  if (!isOpen || !kandidat) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center px-4">
      <div className="absolute inset-0 bg-black/50" onClick={onClose} />
      <div className="relative bg-white border-2 border-slate-800 max-w-md w-full">
        <div className="border-b-2 border-slate-800 p-4 flex justify-between items-center">
          <div className="flex items-center gap-3">
            <RiDeleteBin6Line className="text-red-500" size={24} />
            <h3 className="font-mono font-black text-sm uppercase tracking-wider">
              HAPUS KANDIDAT
            </h3>
          </div>
          <button
            onClick={onClose}
            className="p-1 hover:bg-slate-100 transition-colors"
          >
            <RiCloseLine size={20} />
          </button>
        </div>
        <div className="p-6 space-y-4">
          <div className="bg-red-50 border border-red-200 p-3 flex gap-3">
            <RiErrorWarningLine
              className="text-red-500 shrink-0 mt-0.5"
              size={16}
            />
            <div>
              <p className="text-[11px] font-mono font-bold text-red-700">
                PERINGATAN
              </p>
              <p className="text-[10px] font-mono text-red-600 mt-1 leading-relaxed">
                Data kandidat yang dihapus TIDAK DAPAT dipulihkan kembali.
              </p>
            </div>
          </div>
          <div className="bg-slate-50 border border-slate-200 p-3">
            <p className="text-[10px] font-mono text-slate-500 uppercase tracking-wider mb-1">
              Kandidat yang akan dihapus
            </p>
            <p className="text-sm font-mono font-bold text-slate-800">
              #{kandidat.nomor_urut} - {kandidat.nama_kandidat}
            </p>
          </div>
          <p className="text-[11px] font-mono text-slate-600">
            Apakah Anda yakin ingin menghapus kandidat ini?
          </p>
        </div>
        <div className="border-t-2 border-slate-800 p-4 flex justify-end gap-3">
          <button
            onClick={onClose}
            disabled={isDeleting}
            className="px-4 py-2 border-2 border-slate-300 text-slate-700 font-mono text-xs font-bold uppercase tracking-wider hover:border-slate-700 transition-colors disabled:opacity-50"
          >
            BATAL
          </button>
          <button
            onClick={onDelete}
            disabled={isDeleting}
            className="px-4 py-2 bg-red-600 text-white font-mono text-xs font-bold uppercase tracking-wider hover:bg-red-700 transition-colors disabled:opacity-50 flex items-center gap-2"
          >
            {isDeleting ? (
              <div className="w-4 h-4 border-2 border-white border-t-transparent animate-spin" />
            ) : (
              <RiDeleteBin6Line size={14} />
            )}
            {isDeleting ? "MENGHAPUS..." : "HAPUS"}
          </button>
        </div>
      </div>
    </div>
  );
}
