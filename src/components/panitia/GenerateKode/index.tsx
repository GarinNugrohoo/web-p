import { useState } from "react";
import { RiRefreshLine } from "react-icons/ri";
import { Modal } from "./components/Modal";
import { ControlPanel } from "./components/ControlPanel";
import { CodeList } from "./components/CodeList";
import { ExportPanel } from "./components/ExportPanel";
import { useGenerateData } from "./hooks/useGenerateData";
import { useGenerateAction } from "./hooks/useGenerateAction";
import { useCopyHandler } from "./hooks/useCopyHandler";
import type { KelasOption, StatusType } from "./types";

export function GenerateKode() {
  const [kelas, setKelas] = useState<KelasOption>("X");
  const [jumlah, setJumlah] = useState<number>(100);
  const [downloadType, setDownloadType] = useState<"all" | "custom">("all");
  const [selectedKelas, setSelectedKelas] = useState<string[]>([]);
  const [statusMsg, setStatusMsg] = useState<{
    id: number;
    message: string;
    type: StatusType;
  } | null>(null);
  const [modal, setModal] = useState({
    isOpen: false,
    title: "",
    message: "",
    type: "info" as StatusType,
  });

  const showStatus = (message: string, type: StatusType) => {
    setStatusMsg({ id: Date.now(), message, type });
  };

  const showModal = (title: string, message: string, type: StatusType) => {
    setModal({ isOpen: true, title, message, type });
  };

  const {
    availableCodes,
    totalAll,
    totalAvailable,
    isLoadingData,
    fetchProgress,
    refreshData,
  } = useGenerateData({ onShowStatus: showStatus, onShowModal: showModal });

  const {
    isGenerating,
    generateCooldown,
    handleGenerate,
    handleDownloadKartu,
  } = useGenerateAction({
    onShowStatus: showStatus,
    onRefreshData: refreshData,
  });

  const { handleCopyAll, handleCopySingle } = useCopyHandler(showStatus);

  const onGenerate = () => handleGenerate(kelas, jumlah);
  const onDownload = () => handleDownloadKartu(downloadType, selectedKelas);
  const onKelasSelect = (kls: string) => {
    setSelectedKelas((prev) =>
      prev.includes(kls) ? prev.filter((k) => k !== kls) : [...prev, kls],
    );
  };
  const onClearKelas = () => setSelectedKelas([]);

  const usedCount = totalAll - totalAvailable;

  return (
    <div className="min-h-screen bg-slate-50 p-4 md:p-6">
      <Modal
        {...modal}
        onClose={() => setModal((m) => ({ ...m, isOpen: false }))}
      />

      <div className="border-b-2 border-slate-800 pb-4 mb-6">
        <div className="flex flex-col md:flex-row md:justify-between md:items-end gap-4">
          <div>
            <h1 className="text-2xl md:text-3xl font-mono font-black uppercase tracking-tighter text-slate-900">
              GENERATE KODE PESERTA
            </h1>
            <div className="flex flex-wrap gap-4 mt-2 text-xs font-mono text-slate-500 uppercase tracking-wider">
              <span>G-vote Code Management System</span>
              <span className="hidden md:inline">•</span>
              <span>
                Total:{" "}
                <span className="text-slate-800 font-bold">{totalAll}</span>
                {" · "}Siap:{" "}
                <span className="text-green-700 font-bold">
                  {totalAvailable}
                </span>
                {" · "}Terpakai:{" "}
                <span className="text-red-600 font-bold">{usedCount}</span>
              </span>
            </div>
          </div>

          <button
            onClick={refreshData}
            disabled={isLoadingData}
            className="flex items-center gap-2 px-4 py-2 border border-slate-300 hover:border-slate-800 transition-all disabled:opacity-50 self-start md:self-auto"
          >
            <RiRefreshLine
              size={16}
              className={isLoadingData ? "animate-spin" : ""}
            />
            <span className="text-xs font-mono uppercase">
              {isLoadingData ? fetchProgress || "LOADING..." : "REFRESH"}
            </span>
          </button>
        </div>
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        <ControlPanel
          kelas={kelas}
          setKelas={setKelas}
          jumlah={jumlah}
          setJumlah={setJumlah}
          isGenerating={isGenerating}
          generateCooldown={generateCooldown}
          onGenerate={onGenerate}
          statusMsg={statusMsg}
          onStatusClose={() => setStatusMsg(null)}
        />

        <div className="space-y-6">
          <CodeList
            codes={availableCodes}
            isLoading={isLoadingData}
            fetchProgress={fetchProgress}
            onCopySingle={handleCopySingle}
            onCopyAll={() => handleCopyAll(availableCodes)}
            totalAvailable={totalAvailable}
          />

          <ExportPanel
            downloadType={downloadType}
            setDownloadType={setDownloadType}
            selectedKelas={selectedKelas}
            onKelasSelect={onKelasSelect}
            onClearKelas={onClearKelas}
            isDownloading={false}
            onDownload={onDownload}
          />
        </div>
      </div>
    </div>
  );
}
