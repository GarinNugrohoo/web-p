// src/components/panitia/DataPeserta/index.tsx
import { useEffect, useRef, useState } from "react";
import { usePesertaData } from "./hooks/usePesertaData";
import { useAutoRefresh } from "./hooks/useAutoRefresh";
import { useRealtime } from "./hooks/useRealtime";
import { usePagination } from "./hooks/usePagination";
import { useResetActions } from "./hooks/useResetActions";
import { Modal } from "./components/Modal";
import { ResetModal } from "./components/ResetModal";
import { DeleteAllModal } from "./components/DeleteAllModal";
import { StatusMessage } from "./components/StatusMessage";
import { PesertaStats } from "./components/PesertaStats";
import { PesertaToolbar } from "./components/PesertaToolbar";
import { PesertaTable } from "./components/PesertaTable";
import type {
  InfoModalState,
  ResetModalState,
  StatusType,
  ModalType,
} from "./types";

export function DataPeserta() {
  const [infoModal, setInfoModal] = useState<InfoModalState>({
    isOpen: false,
    title: "",
    message: "",
    type: "info",
  });
  const [resetModal, setResetModal] = useState<ResetModalState>({
    isOpen: false,
    isBulk: false,
  });
  const [deleteAllModal, setDeleteAllModal] = useState(false);
  const [statusMsg, setStatusMsg] = useState<{
    id: number;
    message: string;
    type: StatusType;
  } | null>(null);

  const showStatus = (message: string, type: StatusType) => {
    setStatusMsg({ id: Date.now(), message, type });
  };

  const showInfoModal = (title: string, message: string, type: ModalType) => {
    setInfoModal({ isOpen: true, title, message, type });
  };

  const {
    allPesertas,
    isLoadingData,
    isInitialLoad,
    isManualRefresh,
    loadAllData,
    refreshData,
  } = usePesertaData({
    onShowStatus: showStatus,
    onShowInfoModal: showInfoModal,
  });

  const { autoRefresh, setAutoRefresh, countdown } = useAutoRefresh({
    onRefresh: refreshData,
    isInitialLoad,
  });

  const { supabaseEnabled, realtimeStatus } = useRealtime({
    onRefresh: refreshData,
    isManualRefresh,
    onShowStatus: showStatus,
  });

  const {
    searchTerm,
    setSearchTerm,
    currentPage,
    currentPageData,
    totalData,
    totalPages,
    selectedItems,
    handlePageChange,
  } = usePagination(allPesertas);

  const { handleResetStatus, handleSingleReset, handleDeleteAll } =
    useResetActions({
      allPesertas,
      selectedItems,
      onRefresh: refreshData,
      onShowStatus: showStatus,
    });

  const handleBulkReset = () => {
    setResetModal({
      isOpen: true,
      isBulk: true,
      count: selectedItems.length,
    });
  };

  const handleSingleResetClick = (peserta: {
    id: number;
    kode_peserta: string;
  }) => {
    setResetModal({
      isOpen: true,
      pesertaId: peserta.id,
      pesertaKode: peserta.kode_peserta,
      isBulk: false,
    });
  };

  const hasLoadedRef = useRef(false);

  useEffect(() => {
    if (!hasLoadedRef.current) {
      hasLoadedRef.current = true;
      loadAllData(false, false);
    }
  }, [loadAllData]);

  return (
    <div className="space-y-6">
      <Modal
        isOpen={infoModal.isOpen}
        onClose={() => setInfoModal((m) => ({ ...m, isOpen: false }))}
        title={infoModal.title}
        message={infoModal.message}
        type={infoModal.type}
      />

      <ResetModal
        isOpen={resetModal.isOpen}
        onClose={() => setResetModal({ isOpen: false, isBulk: false })}
        onConfirm={
          resetModal.isBulk
            ? handleResetStatus
            : (kode: string) =>
                resetModal.pesertaId !== undefined
                  ? handleSingleReset(resetModal.pesertaId, kode)
                  : Promise.resolve({
                      success: false,
                      message: "ID tidak ditemukan",
                    })
        }
        pesertaKode={resetModal.pesertaKode}
        isBulk={resetModal.isBulk}
        count={resetModal.count}
      />

      <DeleteAllModal
        isOpen={deleteAllModal}
        onClose={() => setDeleteAllModal(false)}
        onConfirm={handleDeleteAll}
      />

      {statusMsg && (
        <StatusMessage
          key={statusMsg.id}
          message={statusMsg.message}
          type={statusMsg.type}
          onClose={() => setStatusMsg(null)}
        />
      )}

      <div className="flex flex-col md:flex-row md:items-start justify-between gap-4">
        <div>
          <h3 className="text-xl font-mono font-black uppercase tracking-tighter">
            DATA PESERTA
          </h3>
          <p className="text-xs font-mono text-slate-400 mt-1">
            Monitoring dan manajemen seluruh peserta voting
          </p>
          <PesertaStats
            peserta={allPesertas}
            isInitialLoad={isInitialLoad}
            supabaseEnabled={supabaseEnabled}
            realtimeStatus={realtimeStatus}
          />
        </div>

        <PesertaToolbar
          autoRefresh={autoRefresh}
          setAutoRefresh={setAutoRefresh}
          countdown={countdown}
          isLoadingData={isLoadingData}
          onRefresh={refreshData}
          searchTerm={searchTerm}
          setSearchTerm={setSearchTerm}
          selectedCount={selectedItems.length}
          onBulkReset={handleBulkReset}
          onDeleteAll={() => setDeleteAllModal(true)}
        />
      </div>

      {isInitialLoad && isLoadingData && (
        <div className="border-2 border-slate-800 bg-white p-10">
          <div className="text-center">
            <div className="w-8 h-8 border-4 border-slate-800 border-t-transparent animate-spin mx-auto" />
            <p className="mt-4 text-sm font-mono text-slate-600">
              Mengambil semua data peserta...
            </p>
          </div>
        </div>
      )}

      {!isInitialLoad && (
        <PesertaTable
          currentPageData={currentPageData}
          currentPage={currentPage}
          totalPages={totalPages}
          totalData={totalData}
          searchTerm={searchTerm}
          onPageChange={handlePageChange}
          onResetClick={handleSingleResetClick}
          onShowInfoModal={showInfoModal}
        />
      )}
    </div>
  );
}
