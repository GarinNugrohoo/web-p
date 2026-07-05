import { useRef, useState } from "react";
import { Modal } from "./components/Modal";
import { StatusMessage } from "./components/StatusMessage";
import { FormHeader, PanelHeader } from "./components/FormHeader";
import { BasicInfoFields } from "./components/BasicInfoFields";
import { VisiField } from "./components/VisiField";
import { MisiFields } from "./components/MisiFields";
import { ImageUploadField } from "./components/ImageUploadField";
import { SubmitButton, InfoBox } from "./components/SubmitButton";
import { useKandidatForm } from "./hooks/useKandidatForm";
import { useMisiHandler } from "./hooks/useMisiHandler";
import { useImageHandler } from "./hooks/useImageHandler";
import { useKandidatSubmit } from "./hooks/useKandidatSubmit";
import type { ModalState, StatusMessageState } from "./types";

export function GenerateKandidat() {
  const { formData, updateField, resetForm } = useKandidatForm();
  const {
    misiArray,
    handleMisiChange,
    handleAddMisi,
    handleDeleteMisi,
    getValidMisi,
    resetMisi,
  } = useMisiHandler();
  const [modal, setModal] = useState<ModalState>({
    isOpen: false,
    title: "",
    message: "",
    type: "info",
  });
  const [statusMessage, setStatusMessage] = useState<StatusMessageState | null>(
    null,
  );
  const fileInputRef = useRef<HTMLInputElement>(null!);

  const showModal = (
    title: string,
    message: string,
    type: ModalState["type"],
  ) => {
    setModal({ isOpen: true, title, message, type });
  };

  const showStatusMessage = (
    message: string,
    type: StatusMessageState["type"],
  ) => {
    const id = Date.now();
    setStatusMessage({ message, type, id });
    setTimeout(() => {
      setStatusMessage((prev) => (prev?.id === id ? null : prev));
    }, 5000);
  };

  const { imagePreview, imageName, handleImageChange, resetImage } =
    useImageHandler({
      onImageSelect: (file) => updateField("image", file),
      onError: (msg) => showStatusMessage(msg, "error"),
    });

  const { isSubmitting, handleSubmit } = useKandidatSubmit({
    formData,
    misiArray,
    getValidMisi,
    onSuccess: () => {
      resetForm();
      resetMisi();
      resetImage();
      if (fileInputRef.current) fileInputRef.current.value = "";
    },
    onStatusMessage: showStatusMessage,
    onModal: showModal,
  });

  return (
    <div className="space-y-6">
      <Modal
        isOpen={modal.isOpen}
        onClose={() => setModal((prev) => ({ ...prev, isOpen: false }))}
        title={modal.title}
        message={modal.message}
        type={modal.type}
      />

      {statusMessage && (
        <StatusMessage
          message={statusMessage.message}
          type={statusMessage.type}
          onClose={() => setStatusMessage(null)}
        />
      )}

      <FormHeader />

      <div className="border-2 border-slate-800 bg-white">
        <PanelHeader />

        <form onSubmit={handleSubmit} className="p-6 space-y-6">
          <BasicInfoFields
            nomorUrut={formData.nomor_urut}
            setNomorUrut={(value) => updateField("nomor_urut", value)}
            namaKandidat={formData.nama_kandidat}
            setNamaKandidat={(value) => updateField("nama_kandidat", value)}
            username={formData.username}
            setUsername={(value) => updateField("username", value)}
            password={formData.password}
            setPassword={(value) => updateField("password", value)}
          />

          <VisiField
            value={formData.visi}
            onChange={(value) => updateField("visi", value)}
          />

          <MisiFields
            misiArray={misiArray}
            onMisiChange={handleMisiChange}
            onAddMisi={handleAddMisi}
            onDeleteMisi={handleDeleteMisi}
          />

          <ImageUploadField
            imagePreview={imagePreview}
            imageName={imageName}
            onImageChange={handleImageChange}
            fileInputRef={fileInputRef}
          />

          <SubmitButton isSubmitting={isSubmitting} />
          <InfoBox />
        </form>
      </div>
    </div>
  );
}
