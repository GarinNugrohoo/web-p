import { useState, useEffect, useRef } from "react";
import {
  RiCloseLine,
  RiLockLine,
  RiAlertLine,
  RiErrorWarningLine,
} from "react-icons/ri";

interface ResetModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: (
    kodeReset: string,
  ) => Promise<{ success: boolean; message?: string }>;
  pesertaKode?: string;
  isBulk: boolean;
  count?: number;
}

export function ResetModal({
  isOpen,
  onClose,
  onConfirm,
  pesertaKode,
  isBulk,
  count,
}: ResetModalProps) {
  const [kodeReset, setKodeReset] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (isOpen) {
      setKodeReset("");
      setErrorMsg(null);
      setIsLoading(false);
      setTimeout(() => inputRef.current?.focus(), 100);
    }
  }, [isOpen]);

  const handleConfirm = async () => {
    if (!kodeReset.trim()) {
      setErrorMsg("Kode reset tidak boleh kosong");
      return;
    }

    setIsLoading(true);
    setErrorMsg(null);

    const result = await onConfirm(kodeReset);
    setIsLoading(false);

    if (result.success) {
      onClose();
    } else {
      setErrorMsg(
        result.message ?? "Kode reset tidak valid atau terjadi kesalahan",
      );
      setKodeReset("");
      inputRef.current?.focus();
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center px-4">
      <div
        className="absolute inset-0 bg-black/50"
        onClick={isLoading ? undefined : onClose}
      />
      <div className="relative bg-white border-2 border-slate-800 max-w-md w-full border-t-4 border-t-amber-500">
        {/* Header */}
        <div className="border-b-2 border-slate-800 p-4 flex justify-between items-center">
          <div className="flex items-center gap-3">
            <RiLockLine className="text-amber-500" size={24} />
            <h3 className="font-mono font-black text-sm uppercase tracking-wider">
              RESET STATUS VOTING
            </h3>
          </div>
          {!isLoading && (
            <button onClick={onClose} className="p-1 hover:bg-slate-100">
              <RiCloseLine size={20} />
            </button>
          )}
        </div>

        {/* Body */}
        <div className="p-6 space-y-4">
          <div className="bg-amber-50 border border-amber-200 p-3 flex gap-3">
            <RiAlertLine className="text-amber-500 shrink-0 mt-0.5" size={16} />
            <div>
              <p className="text-[11px] font-mono font-bold text-amber-700">
                TINDAKAN TIDAK DAPAT DIBATALKAN
              </p>
              <p className="text-[10px] font-mono text-amber-600 mt-1">
                Suara yang sudah diberikan akan dihapus dari riwayat dan peserta
                dapat memilih kembali.
              </p>
            </div>
          </div>

          <div className="bg-slate-50 border border-slate-200 p-3">
            <p className="text-[10px] font-mono text-slate-500 uppercase tracking-wider mb-1">
              Target Reset
            </p>
            <p className="text-sm font-mono font-bold text-slate-800">
              {isBulk ? `${count} peserta yang dipilih` : (pesertaKode ?? "—")}
            </p>
          </div>

          <div className="space-y-1.5">
            <label className="text-[11px] font-mono font-bold text-slate-500 uppercase tracking-wider block">
              KODE VALIDASI
            </label>
            <input
              ref={inputRef}
              type="password"
              value={kodeReset}
              onChange={(e) => {
                setKodeReset(e.target.value);
                if (errorMsg) setErrorMsg(null);
              }}
              onKeyDown={(e) =>
                e.key === "Enter" && !isLoading && handleConfirm()
              }
              placeholder="Masukkan kode reset panitia"
              disabled={isLoading}
              className={`w-full h-10 border-2 px-3 font-mono text-sm focus:outline-none disabled:opacity-50 ${
                errorMsg
                  ? "border-red-500 bg-red-50"
                  : "border-slate-800 focus:bg-slate-50"
              }`}
            />
            {errorMsg && (
              <div className="flex gap-2 bg-red-50 border border-red-200 p-2">
                <RiErrorWarningLine
                  className="text-red-500 shrink-0 mt-0.5"
                  size={14}
                />
                <p className="text-[11px] font-mono text-red-600">{errorMsg}</p>
              </div>
            )}
          </div>
        </div>

        {/* Footer */}
        <div className="border-t-2 border-slate-800 p-4 flex justify-end gap-3">
          <button
            onClick={onClose}
            disabled={isLoading}
            className="px-4 py-2 border-2 border-slate-300 text-slate-700 font-mono text-xs font-bold disabled:opacity-50"
          >
            BATAL
          </button>
          <button
            onClick={handleConfirm}
            disabled={isLoading || !kodeReset.trim()}
            className="px-4 py-2 bg-amber-500 text-white font-mono text-xs font-bold uppercase disabled:opacity-50 flex items-center gap-2"
          >
            {isLoading ? (
              <div className="w-3.5 h-3.5 border-2 border-white border-t-transparent animate-spin" />
            ) : null}
            {isLoading ? "PROSES..." : "RESET"}
          </button>
        </div>
      </div>
    </div>
  );
}
