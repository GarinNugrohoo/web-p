import { RiFilePdfLine, RiDownloadLine } from "react-icons/ri";
import { KELAS_OPTIONS } from "../constants";

interface ExportPanelProps {
  downloadType: "all" | "custom";
  setDownloadType: (type: "all" | "custom") => void;
  selectedKelas: string[];
  onKelasSelect: (kelas: string) => void;
  onClearKelas: () => void;
  isDownloading: boolean;
  onDownload: () => void;
}

export function ExportPanel({
  downloadType,
  setDownloadType,
  selectedKelas,
  onKelasSelect,
  onClearKelas,
  isDownloading,
  onDownload,
}: ExportPanelProps) {
  return (
    <div className="border-2 border-slate-800 bg-white">
      <div className="border-b-2 border-slate-800 bg-slate-100 px-5 py-3">
        <h2 className="text-sm font-mono font-black uppercase tracking-wider flex items-center gap-2">
          <RiFilePdfLine size={18} />
          EXPORT // KARTU PESERTA
        </h2>
      </div>

      <div className="p-5 space-y-4">
        <div className="space-y-2">
          <label className="text-[11px] font-mono font-bold text-slate-500 uppercase tracking-wider block">
            TIPE DOWNLOAD
          </label>
          <div className="grid grid-cols-2 gap-2">
            {(["all", "custom"] as const).map((type) => (
              <button
                key={type}
                onClick={() => setDownloadType(type)}
                className={`h-10 font-mono text-xs font-bold uppercase tracking-wider border-2 transition-all ${
                  downloadType === type
                    ? "bg-slate-900 text-white border-slate-900"
                    : "bg-white text-slate-700 border-slate-300 hover:border-slate-700"
                }`}
              >
                {type === "all" ? "ALL PESERTA" : "KUSTOM KELAS"}
              </button>
            ))}
          </div>
        </div>

        {downloadType === "custom" && (
          <div className="space-y-2">
            <label className="text-[11px] font-mono font-bold text-slate-500 uppercase tracking-wider block">
              PILIH KELAS
            </label>
            <div className="grid grid-cols-3 gap-2">
              {KELAS_OPTIONS.map((kls) => (
                <button
                  key={kls}
                  onClick={() => onKelasSelect(kls)}
                  className={`h-10 font-mono text-xs font-bold uppercase tracking-wider border-2 transition-all ${
                    selectedKelas.includes(kls)
                      ? "bg-slate-900 text-white border-slate-900"
                      : "bg-white text-slate-700 border-slate-300 hover:border-slate-700"
                  }`}
                >
                  {kls}
                </button>
              ))}
            </div>
            <div className="flex justify-between items-center">
              <p className="text-[9px] font-mono text-slate-400">
                Selected: {selectedKelas.length} kelas
              </p>
              {selectedKelas.length > 0 && (
                <button
                  onClick={onClearKelas}
                  className="text-[9px] font-mono text-red-500 hover:text-red-700"
                >
                  Clear all
                </button>
              )}
            </div>
          </div>
        )}

        <button
          onClick={onDownload}
          disabled={
            isDownloading ||
            (downloadType === "custom" && selectedKelas.length === 0)
          }
          className="w-full h-12 bg-white border-2 border-slate-800 text-slate-800 hover:bg-slate-800 hover:text-white transition-all flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {isDownloading ? (
            <>
              <div className="w-4 h-4 border-2 border-current border-t-transparent animate-spin" />
              <span className="font-mono text-xs font-bold uppercase tracking-wider">
                DOWNLOADING...
              </span>
            </>
          ) : (
            <>
              <RiDownloadLine size={16} />
              <span className="font-mono text-xs font-bold uppercase tracking-wider">
                DOWNLOAD KARTU (PDF)
              </span>
            </>
          )}
        </button>

        <div className="border-t border-slate-200 pt-3">
          <p className="text-[9px] font-mono text-slate-400">
            Download info:{" "}
            {downloadType === "all"
              ? "Download semua kartu peserta"
              : selectedKelas.length > 0
                ? `Download untuk kelas ${selectedKelas.join(", ")}`
                : "Pilih minimal 1 kelas untuk download"}
          </p>
        </div>
      </div>
    </div>
  );
}
