import {
  RiCheckboxCircleFill,
  RiCloseCircleFill,
  RiRefreshLine,
} from "react-icons/ri";
import type { Peserta } from "../types";
import { getPageNumbers } from "../utils/helpers";

interface PesertaTableProps {
  currentPageData: Peserta[];
  currentPage: number;
  totalPages: number;
  totalData: number;
  searchTerm: string;
  onPageChange: (page: number) => void;
  onResetClick: (peserta: Peserta) => void;
  onShowInfoModal: (title: string, message: string, type: "warning") => void;
}

export function PesertaTable({
  currentPageData,
  currentPage,
  totalPages,
  totalData,
  searchTerm,
  onPageChange,
  onResetClick,
  onShowInfoModal,
}: PesertaTableProps) {
  if (currentPageData.length === 0) {
    return (
      <div className="border-2 border-slate-800 bg-white overflow-hidden">
        <div className="py-12 text-center">
          <p className="text-slate-400 text-sm font-mono">
            {searchTerm
              ? `Tidak ada hasil untuk "${searchTerm}"`
              : "Tidak ada data peserta"}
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
              {[
                "No",
                "Kode Peserta",
                "Status Memilih",
                "Tanggal Dibuat",
                "Aksi",
              ].map((h) => (
                <th
                  key={h}
                  className={`px-4 py-3 text-[10px] font-mono font-black text-slate-600 uppercase tracking-wider ${
                    h === "Aksi" ? "text-center" : "text-left"
                  }`}
                >
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {currentPageData.map((peserta, idx) => (
              <tr
                key={peserta.id}
                className="border-b border-slate-200 hover:bg-slate-50 transition-colors"
              >
                <td className="px-4 py-3 text-sm font-mono text-slate-500">
                  {(currentPage - 1) * 50 + idx + 1}
                </td>
                <td className="px-4 py-3">
                  <span className="font-mono text-sm font-bold text-slate-900">
                    {peserta.kode_peserta}
                  </span>
                </td>
                <td className="px-4 py-3">
                  {peserta.memilih ? (
                    <div className="flex items-center gap-2">
                      <RiCheckboxCircleFill
                        className="text-green-500"
                        size={16}
                      />
                      <span className="text-xs font-mono font-bold text-green-600 uppercase">
                        Sudah
                      </span>
                    </div>
                  ) : (
                    <div className="flex items-center gap-2">
                      <RiCloseCircleFill className="text-slate-300" size={16} />
                      <span className="text-xs font-mono font-bold text-slate-400 uppercase">
                        Belum
                      </span>
                    </div>
                  )}
                </td>
                <td className="px-4 py-3 text-xs font-mono text-slate-500">
                  {new Date(peserta.createdAt).toLocaleDateString("id-ID", {
                    day: "2-digit",
                    month: "short",
                    year: "numeric",
                  })}
                </td>
                <td className="px-4 py-3">
                  <div className="flex items-center justify-center">
                    <button
                      onClick={() => {
                        if (!peserta.memilih) {
                          onShowInfoModal(
                            "Tidak Dapat Reset",
                            `Peserta ${peserta.kode_peserta} memiliki status BELUM MEMILIH.\n\nTidak dapat direset. Silakan refresh manual untuk update status terbaru.`,
                            "warning",
                          );
                          return;
                        }
                        onResetClick(peserta);
                      }}
                      className={`p-1.5 transition-colors rounded ${
                        peserta.memilih
                          ? "text-amber-500 hover:bg-amber-50 hover:text-amber-600"
                          : "text-slate-300 cursor-not-allowed"
                      }`}
                      title={
                        peserta.memilih
                          ? "Reset status voting"
                          : "Tidak dapat reset (belum memilih)"
                      }
                      disabled={!peserta.memilih}
                    >
                      <RiRefreshLine size={16} />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {totalPages > 1 && (
        <div className="px-4 py-3 bg-slate-50 border-t-2 border-slate-800 flex flex-wrap justify-center items-center gap-2">
          <button
            onClick={() => onPageChange(currentPage - 1)}
            disabled={currentPage === 1}
            className="px-3 py-1.5 border border-slate-300 text-xs font-mono disabled:opacity-50 hover:border-slate-800 hover:bg-slate-100 transition-all"
          >
            ← PREV
          </button>
          <div className="flex gap-1">
            {getPageNumbers(currentPage, totalPages).map((page, idx) =>
              typeof page === "number" ? (
                <button
                  key={idx}
                  onClick={() => onPageChange(page)}
                  className={`w-8 h-8 text-xs font-mono border transition-all ${
                    currentPage === page
                      ? "bg-slate-900 text-white border-slate-900"
                      : "border-slate-300 hover:border-slate-800 hover:bg-slate-50"
                  }`}
                >
                  {page}
                </button>
              ) : (
                <span
                  key={idx}
                  className="w-8 h-8 text-xs font-mono text-slate-400 flex items-center justify-center"
                >
                  …
                </span>
              ),
            )}
          </div>
          <button
            onClick={() => onPageChange(currentPage + 1)}
            disabled={currentPage === totalPages}
            className="px-3 py-1.5 border border-slate-300 text-xs font-mono disabled:opacity-50 hover:border-slate-800 hover:bg-slate-100 transition-all"
          >
            NEXT →
          </button>
        </div>
      )}

      <div className="px-4 py-3 bg-slate-50 border-t border-slate-200 flex flex-col sm:flex-row justify-between items-center gap-2">
        <p className="text-[10px] font-mono text-slate-500 uppercase tracking-wider">
          Total: {totalData} peserta · Hal. {currentPage}/{totalPages}
          {searchTerm && ` · Pencarian: "${searchTerm}"`}
        </p>
        <p className="text-[10px] font-mono text-slate-500 uppercase tracking-wider">
          {currentPageData.length} ditampilkan
        </p>
      </div>
    </div>
  );
}
