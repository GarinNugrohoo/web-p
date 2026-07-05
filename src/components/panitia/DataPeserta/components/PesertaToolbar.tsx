import {
  RiRefreshLine,
  RiSearchLine,
  RiTimerLine,
  RiDeleteBinLine,
} from "react-icons/ri";
import { AUTO_REFRESH_OPTIONS } from "../constants";

interface PesertaToolbarProps {
  autoRefresh: number;
  setAutoRefresh: (value: number) => void;
  countdown: number;
  isLoadingData: boolean;
  onRefresh: () => void;
  searchTerm: string;
  setSearchTerm: (value: string) => void;
  selectedCount: number;
  onBulkReset: () => void;
  onDeleteAll: () => void;
}

export function PesertaToolbar({
  autoRefresh,
  setAutoRefresh,
  countdown,
  isLoadingData,
  onRefresh,
  searchTerm,
  setSearchTerm,
  selectedCount,
  onBulkReset,
  onDeleteAll,
}: PesertaToolbarProps) {
  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, "0")}:${secs.toString().padStart(2, "0")}`;
  };

  const totalSeconds = autoRefresh / 1000;
  const progress =
    totalSeconds > 0 ? ((totalSeconds - countdown) / totalSeconds) * 100 : 0;

  return (
    <div className="flex items-center gap-2 flex-wrap">
      <div className="flex items-center border border-slate-300 bg-white shadow-sm rounded">
        <div className="relative border-r border-slate-300">
          <select
            value={autoRefresh}
            onChange={(e) => setAutoRefresh(parseInt(e.target.value))}
            className="h-10 pl-9 pr-8 text-[11px] font-mono bg-transparent focus:outline-none cursor-pointer appearance-none hover:bg-slate-50 transition-colors"
          >
            {AUTO_REFRESH_OPTIONS.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
          <RiTimerLine
            className={`absolute left-3 top-1/2 -translate-y-1/2 transition-colors ${
              autoRefresh > 0 ? "text-slate-800" : "text-slate-400"
            }`}
            size={16}
          />
        </div>

        {autoRefresh > 0 && (
          <div className="relative px-3 h-10 flex flex-col justify-center min-w-17.5 border-r border-slate-300 bg-slate-50/50">
            <span className="text-[9px] font-bold font-mono text-slate-400 leading-none uppercase">
              Next In
            </span>
            <span className="text-xs font-mono font-black tabular-nums text-slate-700">
              {formatTime(countdown)}
            </span>
            <div
              className="absolute bottom-0 left-0 h-0.5 bg-slate-800 transition-all duration-1000 ease-linear"
              style={{ width: `${progress}%` }}
            />
          </div>
        )}

        <button
          onClick={onRefresh}
          disabled={isLoadingData}
          className="flex items-center justify-center w-12 h-10 hover:bg-slate-800 hover:text-white transition-all disabled:opacity-50 rounded-r"
        >
          <RiRefreshLine
            size={18}
            className={isLoadingData ? "animate-spin" : ""}
          />
        </button>
      </div>

      <div className="relative">
        <RiSearchLine
          className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
          size={16}
        />
        <input
          type="text"
          placeholder="Cari kode peserta..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="pl-9 pr-4 h-10 text-xs font-mono bg-white border border-slate-300 focus:outline-none focus:border-slate-800 transition-all w-full md:w-64 rounded"
        />
      </div>

      <div className="flex-1" />

      <div className="flex items-center gap-2">
        {selectedCount > 0 && (
          <button
            onClick={onBulkReset}
            className="px-4 h-10 bg-amber-500 text-white text-[11px] font-mono font-black uppercase tracking-tighter hover:bg-amber-600 transition-all flex items-center gap-2 shadow-sm rounded"
          >
            <RiRefreshLine size={16} />
            Reset {selectedCount} Peserta
          </button>
        )}

        <button
          onClick={onDeleteAll}
          className="px-4 h-10 bg-red-600 text-white text-[11px] font-mono font-black uppercase tracking-tighter hover:bg-red-700 transition-all flex items-center gap-2 shadow-sm rounded"
        >
          <RiDeleteBinLine size={16} />
          Delete All
        </button>
      </div>
    </div>
  );
}
