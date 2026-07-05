import { RiImageAddLine } from "react-icons/ri";

interface ImageUploadFieldProps {
  imagePreview: string | null;
  imageName: string | null;
  onImageChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  fileInputRef: React.RefObject<HTMLInputElement>;
}

export function ImageUploadField({
  imagePreview,
  imageName,
  onImageChange,
  fileInputRef,
}: ImageUploadFieldProps) {
  return (
    <div className="space-y-2">
      <label className="text-[11px] font-mono font-bold text-slate-500 uppercase tracking-wider block">
        FOTO KANDIDAT
      </label>
      <div className="flex flex-col sm:flex-row items-start gap-4">
        <label className="flex items-center gap-2 px-4 py-2 border-2 border-slate-800 bg-white cursor-pointer hover:bg-slate-50 transition-colors">
          <RiImageAddLine size={16} />
          <span className="text-xs font-mono font-bold uppercase tracking-wider">
            Pilih Foto
          </span>
          <input
            ref={fileInputRef}
            type="file"
            accept="image/jpeg,image/jpg,image/png,image/webp"
            onChange={onImageChange}
            className="hidden"
          />
        </label>
        {imageName && (
          <span className="text-xs font-mono text-slate-600 self-center">
            📷 {imageName}
          </span>
        )}
      </div>

      {imagePreview && (
        <div className="mt-3">
          <div className="w-32 h-40 border-2 border-slate-800 overflow-hidden bg-slate-100">
            <img
              src={imagePreview}
              alt="Preview"
              className="w-full h-full object-cover"
            />
          </div>
          <p className="text-[9px] font-mono text-slate-400 mt-1">
            Preview (rasio 4:5 direkomendasikan)
          </p>
        </div>
      )}
    </div>
  );
}
