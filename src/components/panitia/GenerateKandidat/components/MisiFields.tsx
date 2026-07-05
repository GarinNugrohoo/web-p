import { RiAddLine, RiDeleteBin6Line } from "react-icons/ri";

interface MisiFieldsProps {
  misiArray: string[];
  onMisiChange: (idx: number, value: string) => void;
  onAddMisi: () => void;
  onDeleteMisi: (idx: number) => void;
}

export function MisiFields({
  misiArray,
  onMisiChange,
  onAddMisi,
  onDeleteMisi,
}: MisiFieldsProps) {
  return (
    <div className="space-y-2">
      <label className="text-[11px] font-mono font-bold text-slate-500 uppercase tracking-wider block">
        MISI
      </label>

      <div className="space-y-2">
        {misiArray.map((misi, idx) => (
          <div key={idx} className="flex gap-2 items-center">
            <span className="w-7 h-10 shrink-0 border-2 border-slate-800 bg-slate-50 flex items-center justify-center text-xs font-mono font-black text-slate-600">
              {idx + 1}
            </span>
            <input
              type="text"
              value={misi}
              onChange={(e) => onMisiChange(idx, e.target.value)}
              placeholder={`Misi ke-${idx + 1}`}
              className="flex-1 h-10 border-2 border-slate-800 px-3 font-mono text-sm focus:outline-none focus:bg-slate-50 transition-all"
            />
            {misiArray.length > 1 && (
              <button
                type="button"
                onClick={() => onDeleteMisi(idx)}
                className="h-10 px-3 border-2 border-red-400 text-red-500 hover:bg-red-50 transition-colors"
                title="Hapus misi ini"
              >
                <RiDeleteBin6Line size={14} />
              </button>
            )}
          </div>
        ))}
      </div>

      <button
        type="button"
        onClick={onAddMisi}
        className="flex items-center gap-1 px-3 py-1.5 border-2 border-dashed border-slate-400 text-slate-500 font-mono text-xs hover:border-slate-800 hover:text-slate-800 transition-colors"
      >
        <RiAddLine size={13} /> TAMBAH MISI
      </button>

      <p className="text-[9px] font-mono text-slate-400">
        Tiap baris = 1 poin misi yang ditampilkan di halaman voting
      </p>
    </div>
  );
}
