import { RiAddLine } from "react-icons/ri";

interface SubmitButtonProps {
  isSubmitting: boolean;
}

export function SubmitButton({ isSubmitting }: SubmitButtonProps) {
  return (
    <button
      type="submit"
      disabled={isSubmitting}
      className="w-full h-14 bg-slate-900 text-white flex items-center justify-center gap-3 border-2 border-slate-900 hover:bg-slate-800 transition-all disabled:opacity-50"
    >
      {isSubmitting ? (
        <>
          <div className="w-4 h-4 border-2 border-white border-t-transparent animate-spin" />
          <span className="font-mono font-bold uppercase tracking-wider text-sm">
            PROCESSING...
          </span>
        </>
      ) : (
        <>
          <RiAddLine size={18} />
          <span className="font-mono font-bold uppercase tracking-wider text-sm">
            GENERATE KANDIDAT
          </span>
        </>
      )}
    </button>
  );
}

export function InfoBox() {
  return (
    <div className="border-l-4 border-slate-800 bg-slate-50 p-3 space-y-1">
      <p className="text-[10px] font-mono text-slate-600 leading-relaxed">
        SYSTEM INFO: Pastikan foto kandidat memiliki rasio 4:5 untuk hasil
        terbaik.
      </p>
      <p className="text-[9px] font-mono text-slate-500">
        • Format yang didukung: JPG, PNG, WEBP • Maksimal ukuran: 2MB
      </p>
    </div>
  );
}
