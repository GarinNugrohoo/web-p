import { RiUserAddLine, RiAddLine } from "react-icons/ri";
import { StatusMessage } from "./StatusMessage";
import { KELAS_OPTIONS, MAX_GENERATE } from "../constants";
import type { KelasOption, StatusType } from "../types";

interface ControlPanelProps {
  kelas: KelasOption;
  setKelas: (kelas: KelasOption) => void;
  jumlah: number;
  setJumlah: (jumlah: number) => void;
  isGenerating: boolean;
  generateCooldown: boolean;
  onGenerate: () => void;
  statusMsg: { id: number; message: string; type: StatusType } | null;
  onStatusClose: () => void;
}

export function ControlPanel({
  kelas,
  setKelas,
  jumlah,
  setJumlah,
  isGenerating,
  generateCooldown,
  onGenerate,
  statusMsg,
  onStatusClose,
}: ControlPanelProps) {
  const generateBtnLabel = isGenerating
    ? "PROCESSING..."
    : generateCooldown
      ? "WAIT 5 SECONDS..."
      : "GENERATE KODE";

  return (
    <div className="border-2 border-slate-800 bg-white">
      <div className="border-b-2 border-slate-800 bg-slate-100 px-5 py-3">
        <h2 className="text-sm font-mono font-black uppercase tracking-wider flex items-center gap-2">
          <RiUserAddLine size={18} />
          CONTROL PANEL // GENERATE
        </h2>
      </div>

      <div className="p-5 space-y-6">
        <div className="space-y-2">
          <label className="text-[11px] font-mono font-bold text-slate-500 uppercase tracking-wider block">
            KATEGORI KELAS
          </label>
          <div className="grid grid-cols-3 gap-2">
            {KELAS_OPTIONS.map((k) => (
              <button
                key={k}
                onClick={() => setKelas(k)}
                className={`h-12 font-mono font-bold uppercase tracking-wider border-2 transition-all ${
                  kelas === k
                    ? "bg-slate-900 text-white border-slate-900"
                    : "bg-white text-slate-700 border-slate-300 hover:border-slate-700"
                }`}
              >
                Kelas {k}
              </button>
            ))}
          </div>
        </div>

        <div className="space-y-2">
          <label className="text-[11px] font-mono font-bold text-slate-500 uppercase tracking-wider block">
            KUANTITAS KODE [MAX: {MAX_GENERATE}]
          </label>
          <div className="flex flex-wrap items-baseline gap-3">
            <input
              type="number"
              min={1}
              max={MAX_GENERATE}
              value={jumlah}
              onChange={(e) =>
                setJumlah(
                  Math.min(
                    MAX_GENERATE,
                    Math.max(1, parseInt(e.target.value) || 1),
                  ),
                )
              }
              className="w-36 h-12 border-2 border-slate-800 px-3 font-mono font-bold text-center focus:outline-none focus:bg-slate-100"
            />
            <span className="text-xs font-mono text-slate-500">peserta</span>
            <span className="text-[10px] font-mono text-slate-400 ml-auto">
              {jumlah}/{MAX_GENERATE}
            </span>
          </div>
        </div>

        <button
          onClick={onGenerate}
          disabled={isGenerating || generateCooldown}
          className={`w-full h-14 text-white flex items-center justify-center gap-3 border-2 transition-all disabled:opacity-50 ${
            generateCooldown
              ? "bg-slate-500 border-slate-500"
              : "bg-slate-900 border-slate-900 hover:bg-slate-800"
          }`}
        >
          {isGenerating || generateCooldown ? (
            <>
              <div className="w-4 h-4 border-2 border-white border-t-transparent animate-spin" />
              <span className="font-mono font-bold uppercase tracking-wider text-sm">
                {generateBtnLabel}
              </span>
            </>
          ) : (
            <>
              <RiAddLine size={18} />
              <span className="font-mono font-bold uppercase tracking-wider text-sm">
                GENERATE KODE
              </span>
            </>
          )}
        </button>

        {statusMsg && (
          <StatusMessage
            key={statusMsg.id}
            message={statusMsg.message}
            type={statusMsg.type}
            onClose={onStatusClose}
          />
        )}

        {generateCooldown && (
          <p className="text-center text-[10px] font-mono text-slate-400 animate-pulse">
            Cooldown aktif — tunggu 5 detik sebelum generate berikutnya
          </p>
        )}

        <div className="border-l-4 border-slate-800 bg-slate-50 p-3 space-y-1">
          <p className="text-[10px] font-mono text-slate-600 leading-relaxed">
            SYSTEM INFO: Setiap kode bersifat unik dan dapat digunakan untuk
            login voting.
          </p>
          <p className="text-[9px] font-mono text-slate-500">
            • Maks. {MAX_GENERATE} kode per sesi • Kelas X, XI, XII • Cooldown 5
            detik untuk &gt;100 kode • Cache 5 menit
          </p>
        </div>
      </div>
    </div>
  );
}
