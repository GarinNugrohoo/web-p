import { RiCloseLine, RiEyeLine } from "react-icons/ri";
import type { Kandidat } from "../types";
import { parseMisiToArray } from "../utils/misiParser";

interface DetailModalProps {
  isOpen: boolean;
  onClose: () => void;
  kandidat: Kandidat | null;
}

export function DetailModal({ isOpen, onClose, kandidat }: DetailModalProps) {
  if (!isOpen || !kandidat) return null;
  const misiList = parseMisiToArray(kandidat.misi);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center px-4">
      <div className="absolute inset-0 bg-black/50" onClick={onClose} />
      <div className="relative bg-white border-2 border-slate-800 max-w-lg w-full max-h-[90vh] overflow-y-auto">
        <div className="border-b-2 border-slate-800 p-4 flex justify-between items-center sticky top-0 bg-white">
          <div className="flex items-center gap-3">
            <RiEyeLine className="text-blue-500" size={24} />
            <h3 className="font-mono font-black text-sm uppercase tracking-wider">
              DETAIL KANDIDAT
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
          <div className="flex justify-center">
            <div className="w-32 h-40 border-2 border-slate-800 overflow-hidden bg-slate-100">
              <img
                src={kandidat.image_kandidat}
                alt={kandidat.nama_kandidat}
                className="w-full h-full object-cover"
              />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-2 text-center">
            <div className="border-2 border-slate-800 p-3">
              <p className="text-[9px] font-mono text-slate-400 uppercase">
                Nomor Urut
              </p>
              <p className="text-2xl font-mono font-black">
                {kandidat.nomor_urut}
              </p>
            </div>
            <div className="border-2 border-slate-800 p-3">
              <p className="text-[9px] font-mono text-slate-400 uppercase">
                Perolehan Suara
              </p>
              <p className="text-2xl font-mono font-black">
                {kandidat.pemilih || 0}
              </p>
            </div>
          </div>
          <div>
            <p className="text-[11px] font-mono font-bold text-slate-700 uppercase tracking-wider">
              Nama Kandidat
            </p>
            <p className="font-mono text-sm">{kandidat.nama_kandidat}</p>
          </div>
          <div>
            <p className="text-[11px] font-mono font-bold text-slate-700 uppercase tracking-wider">
              Username
            </p>
            <p className="font-mono text-sm">{kandidat.username || "-"}</p>
          </div>
          <div>
            <p className="text-[11px] font-mono font-bold text-slate-700 uppercase tracking-wider">
              Visi
            </p>
            <p className="font-mono text-sm whitespace-pre-wrap">
              {kandidat.visi || "-"}
            </p>
          </div>
          <div>
            <p className="text-[11px] font-mono font-bold text-slate-700 uppercase tracking-wider mb-1">
              Misi
            </p>
            {misiList.length > 0 ? (
              <ol className="space-y-1">
                {misiList.map((misi, idx) => (
                  <li key={idx} className="flex gap-2 font-mono text-sm">
                    <span className="text-slate-400 shrink-0">{idx + 1}.</span>
                    <span>{misi}</span>
                  </li>
                ))}
              </ol>
            ) : (
              <p className="font-mono text-sm">-</p>
            )}
          </div>
        </div>
        <div className="border-t-2 border-slate-800 p-4 flex justify-end">
          <button
            onClick={onClose}
            className="px-4 py-2 bg-slate-900 text-white font-mono text-xs font-bold uppercase tracking-wider hover:bg-slate-800"
          >
            TUTUP
          </button>
        </div>
      </div>
    </div>
  );
}
