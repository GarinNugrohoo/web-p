import { useState } from "react";
import {
  RiDeleteBinLine,
  RiCloseLine,
  RiAlertLine,
  RiErrorWarningLine,
} from "react-icons/ri";
import { DELETE_MATH_ANSWER } from "../constants";

interface DeleteAllModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => Promise<{ success: boolean; message?: string }>;
}

export function DeleteAllModal({
  isOpen,
  onClose,
  onConfirm,
}: DeleteAllModalProps) {
  const [step, setStep] = useState<1 | 2>(1);
  const [mathAnswer, setMathAnswer] = useState("");
  const [mathError, setMathError] = useState(false);
  const [confirmText, setConfirmText] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const handleClose = () => {
    if (isLoading) return;
    onClose();
    setTimeout(() => {
      setStep(1);
      setMathAnswer("");
      setMathError(false);
      setConfirmText("");
      setErrorMsg(null);
    }, 200);
  };

  const handleMathCheck = () => {
    if (parseInt(mathAnswer) === DELETE_MATH_ANSWER) {
      setMathError(false);
      setStep(2);
    } else {
      setMathError(true);
      setMathAnswer("");
    }
  };

  const handleConfirm = async () => {
    if (confirmText !== "SAYASADAR") {
      setErrorMsg('Ketik "SAYASADAR" dengan benar untuk melanjutkan');
      return;
    }
    setIsLoading(true);
    setErrorMsg(null);

    const result = await onConfirm();
    setIsLoading(false);

    if (result.success) {
      handleClose();
    } else {
      setErrorMsg(result.message ?? "Gagal menghapus data. Coba lagi.");
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center px-4">
      <div className="absolute inset-0 bg-black/50" onClick={handleClose} />
      <div className="relative bg-white border-2 border-slate-800 max-w-md w-full border-t-4 border-t-red-500">
        <div className="border-b-2 border-slate-800 p-4 flex justify-between items-center">
          <div className="flex items-center gap-3">
            <RiDeleteBinLine className="text-red-500" size={24} />
            <div>
              <h3 className="font-mono font-black text-sm uppercase tracking-wider">
                HAPUS SEMUA DATA
              </h3>
              <p className="text-[9px] font-mono text-slate-400 mt-0.5">
                LANGKAH {step} DARI 2
              </p>
            </div>
          </div>
          {!isLoading && (
            <button onClick={handleClose} className="p-1 hover:bg-slate-100">
              <RiCloseLine size={20} />
            </button>
          )}
        </div>

        <div className="flex border-b border-slate-200">
          <div
            className={`flex-1 h-1 ${step >= 1 ? "bg-red-500" : "bg-slate-200"}`}
          />
          <div
            className={`flex-1 h-1 ${step >= 2 ? "bg-red-500" : "bg-slate-200"}`}
          />
        </div>

        <div className="p-6 space-y-4">
          <div className="bg-red-50 border border-red-200 p-3 flex gap-3">
            <RiAlertLine className="text-red-500 shrink-0 mt-0.5" size={16} />
            <div>
              <p className="text-[11px] font-mono font-bold text-red-700">
                {step === 1 ? "VERIFIKASI IDENTITAS" : "KONFIRMASI FINAL"}
              </p>
              <p className="text-[10px] font-mono text-red-600 mt-1">
                {step === 1
                  ? "Semua kode peserta dan riwayat voting akan dihapus permanen."
                  : "Ini adalah langkah terakhir. Data TIDAK DAPAT dipulihkan setelah ini."}
              </p>
            </div>
          </div>

          {step === 1 && (
            <div className="space-y-1.5">
              <label className="text-[11px] font-mono font-bold text-slate-500 uppercase tracking-wider">
                VERIFIKASI MATEMATIKA
              </label>
              <p className="text-sm font-mono text-slate-700 bg-slate-50 border border-slate-200 px-3 py-2">
                Berapa hasil dari <span className="font-bold">25 + 17</span>?
              </p>
              <input
                type="number"
                value={mathAnswer}
                onChange={(e) => {
                  setMathAnswer(e.target.value);
                  setMathError(false);
                }}
                onKeyDown={(e) => e.key === "Enter" && handleMathCheck()}
                className={`w-full h-10 border-2 px-3 font-mono text-sm focus:outline-none ${
                  mathError
                    ? "border-red-500 bg-red-50"
                    : "border-slate-800 focus:bg-slate-50"
                }`}
                autoFocus
              />
              {mathError && (
                <p className="text-[11px] font-mono text-red-600">
                  Jawaban salah, coba lagi
                </p>
              )}
            </div>
          )}

          {step === 2 && (
            <div className="space-y-1.5">
              <label className="text-[11px] font-mono font-bold text-slate-500 uppercase tracking-wider">
                KETIK{" "}
                <code className="bg-slate-800 text-white px-1.5 py-0.5">
                  SAYASADAR
                </code>{" "}
                UNTUK KONFIRMASI
              </label>
              <input
                type="text"
                value={confirmText}
                onChange={(e) => {
                  setConfirmText(e.target.value.toUpperCase());
                  if (errorMsg) setErrorMsg(null);
                }}
                onKeyDown={(e) =>
                  e.key === "Enter" && !isLoading && handleConfirm()
                }
                className={`w-full h-10 border-2 px-3 font-mono text-sm uppercase focus:outline-none ${
                  errorMsg
                    ? "border-red-500 bg-red-50"
                    : "border-slate-800 focus:bg-slate-50"
                }`}
                placeholder="Ketik SAYASADAR"
                disabled={isLoading}
                autoFocus
              />
              {errorMsg && (
                <div className="flex gap-2 bg-red-50 border border-red-200 p-2">
                  <RiErrorWarningLine className="text-red-500" size={14} />
                  <p className="text-[11px] font-mono text-red-600">
                    {errorMsg}
                  </p>
                </div>
              )}
            </div>
          )}
        </div>

        <div className="border-t-2 border-slate-800 p-4 flex justify-between items-center">
          <div>
            {step === 2 && !isLoading && (
              <button
                onClick={() => {
                  setStep(1);
                  setConfirmText("");
                  setErrorMsg(null);
                }}
                className="text-[11px] font-mono text-slate-500 hover:text-slate-800 underline"
              >
                ← Kembali
              </button>
            )}
          </div>
          <div className="flex gap-3">
            <button
              onClick={handleClose}
              disabled={isLoading}
              className="px-4 py-2 border-2 border-slate-300 text-slate-700 font-mono text-xs disabled:opacity-50"
            >
              BATAL
            </button>
            {step === 1 && (
              <button
                onClick={handleMathCheck}
                disabled={!mathAnswer}
                className="px-4 py-2 bg-slate-900 text-white font-mono text-xs font-bold disabled:opacity-50"
              >
                LANJUT →
              </button>
            )}
            {step === 2 && (
              <button
                onClick={handleConfirm}
                disabled={isLoading || confirmText !== "SAYASADAR"}
                className="px-4 py-2 bg-red-500 text-white font-mono text-xs font-bold disabled:opacity-50 flex items-center gap-2"
              >
                {isLoading && (
                  <div className="w-3.5 h-3.5 border-2 border-white border-t-transparent animate-spin" />
                )}
                {isLoading ? "MENGHAPUS..." : "HAPUS PERMANEN"}
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
