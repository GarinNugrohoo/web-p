import { RiEyeLine, RiEditLine, RiDeleteBin6Line } from "react-icons/ri";
import type { Kandidat } from "../types";
import { TABLE_HEADERS } from "../constans";
import { calculatePercentage } from "../utils/helpers";

interface KandidatTableProps {
  kandidats: Kandidat[];
  totalPemilih: number;
  onDetail: (kandidat: Kandidat) => void;
  onEdit: (kandidat: Kandidat) => void;
  onDelete: (kandidat: Kandidat) => void;
}

export function KandidatTable({
  kandidats,
  totalPemilih,
  onDetail,
  onEdit,
  onDelete,
}: KandidatTableProps) {
  if (kandidats.length === 0) {
    return (
      <div className="border-2 border-slate-800 bg-white overflow-hidden">
        <div className="py-12 text-center">
          <p className="text-slate-400 text-sm font-mono">
            Tidak ada data kandidat
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="border-2 border-slate-800 bg-white overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full">
          <thead className="bg-slate-100 border-b-2 border-slate-800">
            <tr>
              {TABLE_HEADERS.map((h) => (
                <th
                  key={h}
                  className={`px-4 py-3 text-[10px] font-mono font-black text-slate-600 uppercase tracking-wider ${
                    h === "AKSI" ? "text-center" : "text-left"
                  }`}
                >
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {kandidats.map((kandidat) => {
              const persentase = calculatePercentage(
                kandidat.pemilih || 0,
                totalPemilih,
              );
              return (
                <tr
                  key={kandidat.id}
                  className="border-b border-slate-200 hover:bg-slate-50 transition-colors"
                >
                  <td className="px-4 py-4">
                    <div className="w-10 h-10 border-2 border-slate-800 bg-white flex items-center justify-center text-base font-mono font-black">
                      {kandidat.nomor_urut}
                    </div>
                  </td>
                  <td className="px-4 py-4">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-12 border border-slate-200 overflow-hidden bg-slate-50 shrink-0">
                        <img
                          src={kandidat.image_kandidat}
                          alt={kandidat.nama_kandidat}
                          className="w-full h-full object-cover"
                        />
                      </div>
                      <span className="font-mono font-bold text-slate-900">
                        {kandidat.nama_kandidat}
                      </span>
                    </div>
                  </td>
                  <td className="px-4 py-4">
                    <span className="text-2xl font-mono font-black text-slate-900">
                      {kandidat.pemilih || 0}
                    </span>
                    <span className="text-xs font-mono text-slate-400 ml-1">
                      suara
                    </span>
                  </td>
                  <td className="px-4 py-4">
                    <div className="flex items-center gap-3">
                      <div className="flex-1 h-2 bg-slate-100 border border-slate-200 overflow-hidden">
                        <div
                          className="h-full bg-slate-800"
                          style={{ width: `${persentase}%` }}
                        />
                      </div>
                      <span className="text-xs font-mono font-bold text-slate-600 min-w-11.25">
                        {persentase.toFixed(1)}%
                      </span>
                    </div>
                  </td>
                  <td className="px-4 py-4">
                    <div className="flex items-center justify-center gap-2">
                      <button
                        onClick={() => onDetail(kandidat)}
                        className="p-1.5 text-slate-400 hover:text-slate-900 hover:bg-slate-100 transition-colors"
                        title="Detail"
                      >
                        <RiEyeLine size={16} />
                      </button>
                      <button
                        onClick={() => onEdit(kandidat)}
                        className="p-1.5 text-amber-500 hover:bg-amber-50 transition-colors"
                        title="Edit"
                      >
                        <RiEditLine size={16} />
                      </button>
                      <button
                        onClick={() => onDelete(kandidat)}
                        className="p-1.5 text-red-500 hover:bg-red-50 transition-colors"
                        title="Hapus"
                      >
                        <RiDeleteBin6Line size={16} />
                      </button>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      <div className="px-4 py-3 bg-slate-50 border-t-2 border-slate-800 flex justify-between items-center">
        <p className="text-[10px] font-mono text-slate-500 uppercase tracking-wider">
          Total: {kandidats.length} kandidat
        </p>
        <p className="text-[10px] font-mono text-slate-500 uppercase tracking-wider">
          Menampilkan {kandidats.length} data
        </p>
      </div>
    </div>
  );
}
