// src/components/panitia/DataPeserta/components/PesertaStats.tsx
import type { Peserta, RealtimeStatus } from "../types";

interface PesertaStatsProps {
  peserta: Peserta[];
  isInitialLoad: boolean;
  realtimeStatus: RealtimeStatus;
  supabaseEnabled: boolean;
}

export function PesertaStats({
  peserta,
  isInitialLoad,
  realtimeStatus,
  supabaseEnabled,
}: PesertaStatsProps) {
  const sudahMemilih = peserta.filter((p) => p.memilih).length;
  const belumMemilih = peserta.length - sudahMemilih;

  if (isInitialLoad || peserta.length === 0) return null;

  const getRealtimeIndicator = () => {
    if (!supabaseEnabled) {
      return {
        color: "bg-gray-400",
        textColor: "text-gray-500",
        text: "Realtime Offline",
        pulse: false,
      };
    }

    switch (realtimeStatus) {
      case "active":
        return {
          color: "bg-green-500",
          textColor: "text-green-600",
          text: "Realtime Active",
          pulse: true,
        };
      case "checking":
        return {
          color: "bg-yellow-500",
          textColor: "text-yellow-600",
          text: "Connecting...",
          pulse: true,
        };
      case "error":
        return {
          color: "bg-red-500",
          textColor: "text-red-600",
          text: "Realtime Error",
          pulse: false,
        };
      case "disabled":
        return {
          color: "bg-gray-400",
          textColor: "text-gray-500",
          text: "Realtime Disabled",
          pulse: false,
        };
      default:
        return {
          color: "bg-gray-400",
          textColor: "text-gray-500",
          text: "Unknown",
          pulse: false,
        };
    }
  };

  const indicator = getRealtimeIndicator();

  return (
    <div className="flex gap-2 mt-2 flex-wrap items-center">
      <span className="text-[10px] font-mono px-2 py-1 bg-slate-100 border border-slate-200 text-slate-600">
        TOTAL <span className="font-bold text-slate-900">{peserta.length}</span>
      </span>
      <span className="text-[10px] font-mono px-2 py-1 bg-green-50 border border-green-200 text-green-700">
        SUDAH <span className="font-bold">{sudahMemilih}</span>
      </span>
      <span className="text-[10px] font-mono px-2 py-1 bg-slate-50 border border-slate-200 text-slate-500">
        BELUM <span className="font-bold">{belumMemilih}</span>
      </span>

      <div className="flex items-center gap-1.5 ml-2 px-2 py-1 bg-slate-50 border border-slate-200 rounded">
        <div
          className={`w-2 h-2 rounded-full ${indicator.color} ${indicator.pulse ? "animate-pulse" : ""}`}
        />
        <span
          className={`text-[9px] font-mono uppercase tracking-wider ${indicator.textColor}`}
        >
          {indicator.text}
        </span>
      </div>
    </div>
  );
}
