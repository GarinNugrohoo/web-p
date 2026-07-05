import { RiFileCopyLine } from "react-icons/ri";

interface CodeListProps {
  codes: string[];
  isLoading: boolean;
  fetchProgress: string;
  onCopySingle: (code: string) => void;
  onCopyAll: () => void;
  totalAvailable: number;
}

export function CodeList({
  codes,
  isLoading,
  fetchProgress,
  onCopySingle,
  onCopyAll,
  totalAvailable,
}: CodeListProps) {
  return (
    <div className="border-2 border-slate-800 bg-white">
      <div className="border-b-2 border-slate-800 bg-slate-100 px-5 py-3">
        <div className="flex flex-col md:flex-row md:justify-between md:items-center gap-2">
          <h2 className="text-sm font-mono font-black uppercase tracking-wider">
            OUTPUT // KODE SIAP PAKAI
          </h2>
          <span className="text-xs font-mono font-bold px-2 py-1 bg-green-700 text-white self-start md:self-auto">
            {totalAvailable} TERSEDIA
          </span>
        </div>
        {isLoading && fetchProgress && (
          <p className="text-[10px] font-mono text-slate-500 mt-1 animate-pulse">
            {fetchProgress}
          </p>
        )}
      </div>

      <div className="h-80 overflow-y-auto">
        {isLoading && codes.length === 0 ? (
          <div className="h-full flex items-center justify-center">
            <div className="text-center">
              <div className="w-6 h-6 border-2 border-slate-800 border-t-transparent animate-spin mx-auto mb-2" />
              <p className="text-xs font-mono text-slate-400 uppercase tracking-wider">
                {fetchProgress || "LOADING DATA..."}
              </p>
            </div>
          </div>
        ) : codes.length > 0 ? (
          <div className="divide-y divide-slate-200">
            {codes.map((code, idx) => (
              <div
                key={code}
                className="flex flex-col sm:flex-row sm:items-center justify-between p-3 hover:bg-slate-50 transition-colors gap-2"
              >
                <div className="flex items-center gap-3">
                  <span className="text-[10px] font-mono text-slate-400">
                    #{idx + 1}
                  </span>
                  <code className="font-mono text-xs sm:text-sm font-bold text-slate-900 break-all">
                    {code}
                  </code>
                </div>
                <button
                  onClick={() => onCopySingle(code)}
                  className="px-3 py-1 border border-slate-300 hover:border-slate-800 text-xs font-mono uppercase transition-all self-start sm:self-auto"
                >
                  COPY
                </button>
              </div>
            ))}
          </div>
        ) : (
          <div className="h-full flex items-center justify-center">
            <div className="text-center p-4">
              <p className="text-xs font-mono text-slate-400 uppercase tracking-wider">
                NO DATA AVAILABLE
              </p>
              <p className="text-[10px] font-mono text-slate-300 mt-1">
                Klik GENERATE KODE atau REFRESH untuk memuat data
              </p>
            </div>
          </div>
        )}
      </div>

      {codes.length > 0 && (
        <div className="border-t-2 border-slate-800 p-4 bg-slate-50">
          <button
            onClick={onCopyAll}
            className="w-full h-10 border-2 border-slate-700 text-slate-700 text-xs font-mono font-bold uppercase tracking-wider hover:bg-slate-800 hover:text-white transition-all flex items-center justify-center gap-2"
          >
            <RiFileCopyLine size={14} />
            COPY ALL CODES ({codes.length})
          </button>
        </div>
      )}
    </div>
  );
}
