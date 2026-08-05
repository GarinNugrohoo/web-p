import { useState, useCallback } from "react";
import { RiRefreshLine, RiSearchLine } from "react-icons/ri";
import { Modal } from "./components/Modal";
import { StatusMessage } from "./components/StatusMessage";
import { StatsCards } from "./components/StatsCards";
import { KandidatTable } from "./components/KandidatTable";
import { EditModal } from "./components/EditModal";
import { DetailModal } from "./components/DetailModal";
import { DeleteModal } from "./components/DeleteModal";
import { useKandidatData } from "./hooks/useKandidatData";
import { useKandidatCRUD } from "./hooks/useKandidatCRUD";
import { useSearchFilter } from "./hooks/useSearchFilter";
import type { Kandidat } from "./types";
import { getStats } from "./utils/helpers";
import type { ModalState, StatusMessageState } from "./types";

export function DataKandidat() {
  const [selectedKandidat, setSelectedKandidat] = useState<Kandidat | null>(
    null,
  );
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [isDetailModalOpen, setIsDetailModalOpen] = useState(false);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [statusMessage, setStatusMessage] = useState<StatusMessageState | null>(
    null,
  );
  const [modal, setModal] = useState<ModalState>({
    isOpen: false,
    title: "",
    message: "",
    type: "info",
  });

  const showStatus = useCallback(
    (message: string, type: "success" | "error" | "info") => {
      const id = Date.now();
      setStatusMessage({ id, message, type });
      setTimeout(() => {
        setStatusMessage((prev) => (prev?.id === id ? null : prev));
      }, 5000);
    },
    [],
  );

  const showModal = useCallback(
    (title: string, message: string, type: ModalState["type"]) => {
      setModal({ isOpen: true, title, message, type });
    },
    [],
  );

  const { kandidats, isLoadingData, fetchKandidats } =
    useKandidatData(showStatus);
  const { searchTerm, setSearchTerm, filteredKandidats } =
    useSearchFilter(kandidats);
  const { handleUpdateKandidat, handleDeleteKandidat } = useKandidatCRUD({
    onRefresh: fetchKandidats,
    onShowStatus: showStatus,
    onShowModal: showModal,
  });

  const stats = getStats(kandidats);
  const allNomorUrut = kandidats.map((k) => k.nomor_urut);

  const handleDelete = async () => {
    if (!selectedKandidat) return;
    setIsDeleting(true);
    const success = await handleDeleteKandidat(selectedKandidat.id);
    if (success) {
      setIsDeleteModalOpen(false);
      setSelectedKandidat(null);
    }
    setIsDeleting(false);
  };

  const handleCloseModal = useCallback(() => {
    setModal((prev) => ({ ...prev, isOpen: false }));
  }, []);

  return (
    <div className="space-y-6">
      <Modal
        isOpen={modal.isOpen}
        onClose={handleCloseModal}
        title={modal.title}
        message={modal.message}
        type={modal.type}
      />
      <EditModal
        isOpen={isEditModalOpen}
        onClose={() => setIsEditModalOpen(false)}
        kandidat={selectedKandidat}
        allNomorUrut={allNomorUrut}
        onSave={handleUpdateKandidat}
      />
      <DetailModal
        isOpen={isDetailModalOpen}
        onClose={() => setIsDetailModalOpen(false)}
        kandidat={selectedKandidat}
      />
      <DeleteModal
        isOpen={isDeleteModalOpen}
        onClose={() => setIsDeleteModalOpen(false)}
        kandidat={selectedKandidat}
        onDelete={handleDelete}
        isDeleting={isDeleting}
      />
      {statusMessage && (
        <StatusMessage
          message={statusMessage.message}
          type={statusMessage.type}
          onClose={() => setStatusMessage(null)}
        />
      )}

      <div className="border-b-2 border-slate-800 pb-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h3 className="text-2xl font-mono font-black uppercase tracking-tighter">
              DATA KANDIDAT
            </h3>
            <p className="text-xs font-mono text-slate-400 mt-1 uppercase">
              G-VOTE Candidate Management System
            </p>
          </div>
          <div className="flex items-center gap-3">
            <button
              onClick={fetchKandidats}
              disabled={isLoadingData}
              className="flex items-center gap-2 px-4 py-2 border border-slate-300 hover:border-slate-800 transition-all disabled:opacity-50"
            >
              <RiRefreshLine size={16} />
              <span className="text-xs font-mono uppercase">
                {isLoadingData ? "LOADING..." : "REFRESH"}
              </span>
            </button>
            <div className="relative">
              <RiSearchLine
                className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-300"
                size={16}
              />
              <input
                type="text"
                placeholder="Cari kandidat..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-9 pr-4 h-10 text-sm font-mono bg-slate-50 border border-slate-200 focus:outline-none focus:border-slate-800 transition-all"
              />
            </div>
          </div>
        </div>
      </div>

      <StatsCards stats={stats} />
      <KandidatTable
        kandidats={filteredKandidats}
        totalPemilih={stats.totalPemilih}
        onDetail={(k) => {
          setSelectedKandidat(k);
          setIsDetailModalOpen(true);
        }}
        onEdit={(k) => {
          setSelectedKandidat(k);
          setIsEditModalOpen(true);
        }}
        onDelete={(k) => {
          setSelectedKandidat(k);
          setIsDeleteModalOpen(true);
        }}
      />
    </div>
  );
}
