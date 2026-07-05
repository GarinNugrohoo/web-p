// src/components/panitia/DataKandidat.tsx
import { useState, useEffect, useRef } from "react";
import {
  RiRefreshLine,
  RiSearchLine,
  RiEyeLine,
  RiEditLine,
  RiCloseLine,
  RiCheckLine,
  RiErrorWarningLine,
  RiInformationLine,
  RiSaveLine,
  RiAddLine,
  RiDeleteBin6Line,
} from "react-icons/ri";
import { kandidatApi } from "../../services/api";

interface Kandidat {
  id: number;
  nomor_urut: number;
  nama_kandidat: string;
  image_kandidat: string;
  visi: string;
  misi: string;
  username: string;
  pemilih: number;
}

interface ModalProps {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  message: string;
  type: "success" | "error" | "info" | "warning";
}

interface EditModalProps {
  isOpen: boolean;
  onClose: () => void;
  kandidat: Kandidat | null;
  allNomorUrut: number[];
  onSave: (
    kandidatId: number,
    updatedData: Partial<Kandidat> & { password_baru?: string },
    fileImage: string | null,
  ) => Promise<void>;
}

// ─────────────────────────────────────────────
// HELPERS – misi parsing & serializing
// ─────────────────────────────────────────────

const parseMisiToArray = (raw: string): string[] => {
  if (!raw || !raw.trim()) return [];

  let s = raw.trim();

  if (s.startsWith("[")) {
    try {
      const parsed = JSON.parse(s);
      if (Array.isArray(parsed)) {
        return parsed.map((m) => String(m).trim()).filter(Boolean);
      }
    } catch {
      // bukan JSON valid, lanjut ke fallback
    }
    s = s.replace(/^\[+/, "").replace(/\]+$/, "").trim();
  }

  s = s.replace(/^"+/, "").replace(/"+$/, "").trim();

  const separators = ["||", "---", "\n"];
  for (const sep of separators) {
    if (s.includes(sep)) {
      return s
        .split(sep)
        .map((m) => m.trim().replace(/^"+|"+$/g, ""))
        .filter(Boolean);
    }
  }

  return s ? [s] : [];
};

const serializeMisi = (arr: string[]): string =>
  arr
    .map((m) => m.trim())
    .filter(Boolean)
    .join(" || ");

// ─────────────────────────────────────────────
// Modal Component
// ─────────────────────────────────────────────
const Modal = ({ isOpen, onClose, title, message, type }: ModalProps) => {
  if (!isOpen) return null;

  const icons = {
    success: <RiCheckLine className="text-green-500" size={24} />,
    error: <RiErrorWarningLine className="text-red-500" size={24} />,
    info: <RiInformationLine className="text-blue-500" size={24} />,
    warning: <RiErrorWarningLine className="text-amber-500" size={24} />,
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center px-4">
      <div className="absolute inset-0 bg-black/50" onClick={onClose} />
      <div className="relative bg-white border-2 border-slate-800 max-w-md w-full">
        <div className="border-b-2 border-slate-800 p-4 flex justify-between items-center">
          <div className="flex items-center gap-3">
            {icons[type]}
            <h3 className="font-mono font-black text-sm uppercase tracking-wider">
              {title}
            </h3>
          </div>
          <button
            onClick={onClose}
            className="p-1 hover:bg-slate-100 transition-colors"
          >
            <RiCloseLine size={20} />
          </button>
        </div>
        <div className="p-6">
          <p className="font-mono text-sm text-slate-600">{message}</p>
        </div>
        <div className="border-t-2 border-slate-800 p-4 flex justify-end">
          <button
            onClick={onClose}
            className="px-6 py-2 bg-slate-900 text-white font-mono text-xs font-bold uppercase tracking-wider hover:bg-slate-800 transition-colors"
          >
            OK
          </button>
        </div>
      </div>
    </div>
  );
};

// ─────────────────────────────────────────────
// Delete Modal Component
// ─────────────────────────────────────────────
const DeleteModal = ({
  isOpen,
  onClose,
  kandidat,
  onDelete,
  isDeleting,
}: {
  isOpen: boolean;
  onClose: () => void;
  kandidat: Kandidat | null;
  onDelete: () => Promise<void>;
  isDeleting: boolean;
}) => {
  if (!isOpen || !kandidat) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center px-4">
      <div className="absolute inset-0 bg-black/50" onClick={onClose} />
      <div className="relative bg-white border-2 border-slate-800 max-w-md w-full">
        <div className="border-b-2 border-slate-800 p-4 flex justify-between items-center">
          <div className="flex items-center gap-3">
            <RiDeleteBin6Line className="text-red-500" size={24} />
            <h3 className="font-mono font-black text-sm uppercase tracking-wider">
              HAPUS KANDIDAT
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
          <div className="bg-red-50 border border-red-200 p-3 flex gap-3">
            <RiErrorWarningLine
              className="text-red-500 shrink-0 mt-0.5"
              size={16}
            />
            <div>
              <p className="text-[11px] font-mono font-bold text-red-700">
                PERINGATAN
              </p>
              <p className="text-[10px] font-mono text-red-600 mt-1 leading-relaxed">
                Data kandidat yang dihapus TIDAK DAPAT dipulihkan kembali.
              </p>
            </div>
          </div>

          <div className="bg-slate-50 border border-slate-200 p-3">
            <p className="text-[10px] font-mono text-slate-500 uppercase tracking-wider mb-1">
              Kandidat yang akan dihapus
            </p>
            <p className="text-sm font-mono font-bold text-slate-800">
              #{kandidat.nomor_urut} - {kandidat.nama_kandidat}
            </p>
          </div>

          <p className="text-[11px] font-mono text-slate-600">
            Apakah Anda yakin ingin menghapus kandidat ini?
          </p>
        </div>

        <div className="border-t-2 border-slate-800 p-4 flex justify-end gap-3">
          <button
            onClick={onClose}
            disabled={isDeleting}
            className="px-4 py-2 border-2 border-slate-300 text-slate-700 font-mono text-xs font-bold uppercase tracking-wider hover:border-slate-700 transition-colors disabled:opacity-50"
          >
            BATAL
          </button>
          <button
            onClick={onDelete}
            disabled={isDeleting}
            className="px-4 py-2 bg-red-600 text-white font-mono text-xs font-bold uppercase tracking-wider hover:bg-red-700 transition-colors disabled:opacity-50 flex items-center gap-2"
          >
            {isDeleting ? (
              <div className="w-4 h-4 border-2 border-white border-t-transparent animate-spin" />
            ) : (
              <RiDeleteBin6Line size={14} />
            )}
            {isDeleting ? "MENGHAPUS..." : "HAPUS"}
          </button>
        </div>
      </div>
    </div>
  );
};

// ─────────────────────────────────────────────
// Edit Modal Component
// ─────────────────────────────────────────────
const EditModal = ({
  isOpen,
  onClose,
  kandidat,
  allNomorUrut,
  onSave,
}: EditModalProps) => {
  const [nomorUrut, setNomorUrut] = useState<number | "">("");
  const [namaKandidat, setNamaKandidat] = useState("");
  const [username, setUsername] = useState("");
  const [visi, setVisi] = useState("");
  const [misiArray, setMisiArray] = useState<string[]>([]);
  const [passwordBaru, setPasswordBaru] = useState("");
  const [isChangingPassword, setIsChangingPassword] = useState(false);

  const [imageBase64, setImageBase64] = useState<string | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [nomorUrutError, setNomorUrutError] = useState<string | null>(null);

  const originalRef = useRef<{
    nomor_urut: number;
    nama_kandidat: string;
    username: string;
    visi: string;
    misi: string;
  } | null>(null);

  useEffect(() => {
    if (!kandidat) return;

    const parsedMisi = parseMisiToArray(kandidat.misi);

    setNomorUrut(kandidat.nomor_urut);
    setNamaKandidat(kandidat.nama_kandidat);
    setUsername(kandidat.username || "");
    setVisi(kandidat.visi || "");
    setMisiArray(parsedMisi);
    setPasswordBaru("");
    setIsChangingPassword(false);
    setImageBase64(null);
    setImagePreview(kandidat.image_kandidat || null);
    setNomorUrutError(null);

    originalRef.current = {
      nomor_urut: kandidat.nomor_urut,
      nama_kandidat: kandidat.nama_kandidat,
      username: kandidat.username || "",
      visi: kandidat.visi || "",
      misi: serializeMisi(parsedMisi),
    };
  }, [kandidat]);

  const handleNomorUrutChange = (val: string) => {
    const num = parseInt(val, 10);
    if (val === "" || isNaN(num)) {
      setNomorUrut("");
      setNomorUrutError("Nomor urut tidak boleh kosong");
      return;
    }
    setNomorUrut(num);
    const isDuplicate =
      num !== originalRef.current?.nomor_urut && allNomorUrut.includes(num);
    setNomorUrutError(isDuplicate ? `Nomor urut ${num} sudah digunakan` : null);
  };

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const validTypes = ["image/jpeg", "image/jpg", "image/png", "image/webp"];
    if (!validTypes.includes(file.type)) {
      alert("Format file tidak didukung. Gunakan JPG, PNG, atau WEBP.");
      return;
    }
    if (file.size > 2 * 1024 * 1024) {
      alert("Ukuran file maksimal 2MB.");
      return;
    }

    const reader = new FileReader();
    reader.onloadend = () => {
      const b64 = reader.result as string;
      setImageBase64(b64);
      setImagePreview(b64);
    };
    reader.readAsDataURL(file);
  };

  const handleMisiChange = (idx: number, val: string) => {
    const next = [...misiArray];
    next[idx] = val;
    setMisiArray(next);
  };
  const handleAddMisi = () => setMisiArray((prev) => [...prev, ""]);
  const handleDeleteMisi = (idx: number) =>
    setMisiArray((prev) => prev.filter((_, i) => i !== idx));

  const handleSubmit = async () => {
    if (!namaKandidat.trim()) {
      alert("Nama kandidat wajib diisi!");
      return;
    }
    if (!nomorUrut || nomorUrutError) {
      alert(nomorUrutError || "Nomor urut tidak valid");
      return;
    }
    if (!kandidat) return;

    const orig = originalRef.current!;
    const currentMisiSerialized = serializeMisi(misiArray);

    const payload: Record<string, any> = {};

    if (Number(nomorUrut) !== orig.nomor_urut)
      payload.nomor_urut = Number(nomorUrut);
    if (namaKandidat.trim() !== orig.nama_kandidat)
      payload.nama_kandidat = namaKandidat.trim();
    if (username.trim() !== orig.username) payload.username = username.trim();
    if (visi.trim() !== orig.visi) payload.visi = visi.trim();
    if (currentMisiSerialized !== orig.misi)
      payload.misi = currentMisiSerialized;
    if (isChangingPassword && passwordBaru.trim())
      payload.password_baru = passwordBaru.trim();

    if (Object.keys(payload).length === 0 && !imageBase64) {
      alert("Tidak ada perubahan yang dilakukan");
      return;
    }

    setIsLoading(true);
    try {
      await onSave(kandidat.id, payload, imageBase64);
      onClose();
    } catch (err) {
      console.error("Error saving:", err);
    } finally {
      setIsLoading(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center px-4">
      <div className="absolute inset-0 bg-black/50" onClick={onClose} />
      <div className="relative bg-white border-2 border-slate-800 max-w-2xl w-full max-h-[90vh] overflow-y-auto">
        <div className="border-b-2 border-slate-800 p-4 flex justify-between items-center sticky top-0 bg-white z-10">
          <div className="flex items-center gap-3">
            <RiEditLine className="text-amber-500" size={24} />
            <h3 className="font-mono font-black text-sm uppercase tracking-wider">
              EDIT KANDIDAT #{kandidat?.id}
            </h3>
          </div>
          <button
            onClick={onClose}
            className="p-1 hover:bg-slate-100 transition-colors"
          >
            <RiCloseLine size={20} />
          </button>
        </div>

        <div className="p-6 space-y-5">
          <div>
            <label className="text-[11px] font-mono font-bold text-slate-500 uppercase tracking-wider block mb-1">
              NOMOR URUT
            </label>
            <input
              type="number"
              min={1}
              value={nomorUrut}
              onChange={(e) => handleNomorUrutChange(e.target.value)}
              className={`w-24 h-10 border-2 px-3 font-mono font-black text-lg focus:outline-none ${
                nomorUrutError
                  ? "border-red-500 bg-red-50"
                  : "border-slate-800 focus:bg-slate-50"
              }`}
            />
            {nomorUrutError ? (
              <p className="text-[10px] font-mono text-red-500 mt-1">
                ⚠️ {nomorUrutError}
              </p>
            ) : (
              <p className="text-[9px] font-mono text-slate-400 mt-1">
                Harus unik — tidak boleh sama dengan kandidat lain
              </p>
            )}
          </div>

          {imagePreview && (
            <div className="flex justify-center">
              <div className="w-32 h-40 border-2 border-slate-800 overflow-hidden bg-slate-100">
                <img
                  src={imagePreview}
                  alt="Preview"
                  className="w-full h-full object-cover"
                />
              </div>
            </div>
          )}

          <div>
            <label className="text-[11px] font-mono font-bold text-slate-500 uppercase tracking-wider block mb-1">
              NAMA KANDIDAT
            </label>
            <input
              type="text"
              value={namaKandidat}
              onChange={(e) => setNamaKandidat(e.target.value)}
              className="w-full h-10 border-2 border-slate-800 px-3 font-mono focus:outline-none focus:bg-slate-50"
            />
          </div>

          <div>
            <label className="text-[11px] font-mono font-bold text-slate-500 uppercase tracking-wider block mb-1">
              USERNAME
            </label>
            <input
              type="text"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              className="w-full h-10 border-2 border-slate-800 px-3 font-mono focus:outline-none focus:bg-slate-50"
            />
            <p className="text-[9px] font-mono text-slate-400 mt-1">
              Username untuk login kandidat
            </p>
          </div>

          <div>
            <label className="text-[11px] font-mono font-bold text-slate-500 uppercase tracking-wider block mb-1">
              VISI
            </label>
            <textarea
              rows={3}
              value={visi}
              onChange={(e) => setVisi(e.target.value)}
              className="w-full border-2 border-slate-800 px-3 py-2 font-mono text-sm focus:outline-none focus:bg-slate-50 resize-none"
              placeholder="Masukkan visi kandidat"
            />
          </div>

          <div>
            <label className="text-[11px] font-mono font-bold text-slate-500 uppercase tracking-wider block mb-2">
              MISI
            </label>

            <div className="space-y-2">
              {misiArray.map((misi, idx) => (
                <div key={idx} className="flex gap-2 items-start">
                  <span className="mt-0.5 w-7 h-10 shrink-0 border-2 border-slate-800 bg-slate-50 flex items-center justify-center text-xs font-mono font-black text-slate-600">
                    {idx + 1}
                  </span>
                  <input
                    type="text"
                    value={misi}
                    onChange={(e) => handleMisiChange(idx, e.target.value)}
                    placeholder={`Misi ke-${idx + 1}`}
                    className="flex-1 h-10 border-2 border-slate-800 px-3 font-mono text-sm focus:outline-none focus:bg-slate-50"
                  />
                  <button
                    type="button"
                    onClick={() => handleDeleteMisi(idx)}
                    className="h-10 px-3 border-2 border-red-400 text-red-500 hover:bg-red-50 transition-colors"
                    title="Hapus misi ini"
                  >
                    <RiDeleteBin6Line size={14} />
                  </button>
                </div>
              ))}
            </div>

            <button
              type="button"
              onClick={handleAddMisi}
              className="mt-2 flex items-center gap-1 px-3 py-1.5 border-2 border-dashed border-slate-400 text-slate-500 font-mono text-xs hover:border-slate-800 hover:text-slate-800 transition-colors"
            >
              <RiAddLine size={13} /> TAMBAH MISI
            </button>

            <p className="text-[9px] font-mono text-slate-400 mt-1">
              Tiap baris = 1 poin misi yang ditampilkan di halaman voting
            </p>
          </div>

          <div>
            <label className="flex items-center gap-2 cursor-pointer select-none">
              <input
                type="checkbox"
                checked={isChangingPassword}
                onChange={(e) => setIsChangingPassword(e.target.checked)}
                className="w-4 h-4 border-2 border-slate-800 accent-slate-800"
              />
              <span className="text-[11px] font-mono font-bold text-slate-700 uppercase tracking-wider">
                Ganti Password
              </span>
            </label>
          </div>

          {isChangingPassword && (
            <div>
              <label className="text-[11px] font-mono font-bold text-slate-500 uppercase tracking-wider block mb-1">
                PASSWORD BARU
              </label>
              <input
                type="password"
                value={passwordBaru}
                onChange={(e) => setPasswordBaru(e.target.value)}
                placeholder="Masukkan password baru"
                className="w-full h-10 border-2 border-slate-800 px-3 font-mono focus:outline-none focus:bg-slate-50"
              />
              <p className="text-[9px] font-mono text-slate-400 mt-1">
                Kosongkan jika tidak ingin mengganti password
              </p>
            </div>
          )}

          <div>
            <label className="text-[11px] font-mono font-bold text-slate-500 uppercase tracking-wider block mb-1">
              GANTI FOTO
            </label>
            <label className="inline-flex items-center gap-2 px-4 py-2 border-2 border-slate-800 bg-white cursor-pointer hover:bg-slate-50 transition-colors">
              <span className="text-xs font-mono font-bold uppercase tracking-wider">
                Pilih Foto
              </span>
              <input
                type="file"
                accept="image/*"
                onChange={handleImageChange}
                className="hidden"
              />
            </label>
            {imageBase64 && (
              <span className="ml-3 text-[10px] font-mono text-green-600">
                ✓ Foto baru dipilih
              </span>
            )}
            <p className="text-[9px] font-mono text-slate-400 mt-1">
              Format: JPG, PNG, WEBP | Maks: 2MB | Rasio 4:5 direkomendasikan
            </p>
          </div>
        </div>

        <div className="border-t-2 border-slate-800 p-4 flex justify-end gap-3 sticky bottom-0 bg-white">
          <button
            onClick={onClose}
            className="px-4 py-2 border-2 border-slate-300 text-slate-700 font-mono text-xs font-bold uppercase tracking-wider hover:border-slate-700 transition-colors"
          >
            BATAL
          </button>
          <button
            onClick={handleSubmit}
            disabled={isLoading || !!nomorUrutError}
            className="px-4 py-2 bg-slate-900 text-white font-mono text-xs font-bold uppercase tracking-wider hover:bg-slate-800 transition-colors disabled:opacity-50 flex items-center gap-2"
          >
            {isLoading ? (
              <div className="w-4 h-4 border-2 border-white border-t-transparent animate-spin" />
            ) : (
              <RiSaveLine size={14} />
            )}
            SIMPAN
          </button>
        </div>
      </div>
    </div>
  );
};

// ─────────────────────────────────────────────
// Detail Modal Component
// ─────────────────────────────────────────────
const DetailModal = ({
  isOpen,
  onClose,
  kandidat,
}: {
  isOpen: boolean;
  onClose: () => void;
  kandidat: Kandidat | null;
}) => {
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
};

// ─────────────────────────────────────────────
// Status Message Component
// ─────────────────────────────────────────────
const StatusMessage = ({
  message,
  type,
  onClose,
}: {
  message: string;
  type: "success" | "error" | "info";
  onClose: () => void;
}) => {
  useEffect(() => {
    const timer = setTimeout(onClose, 5000);
    return () => clearTimeout(timer);
  }, [onClose]);

  const bgColors = {
    success: "bg-green-50 border-l-green-500",
    error: "bg-red-50 border-l-red-500",
    info: "bg-blue-50 border-l-blue-500",
  };

  return (
    <div className={`${bgColors[type]} border-l-4 p-3`}>
      <div className="flex justify-between items-start gap-3">
        <p className="text-[11px] font-mono flex-1">{message}</p>
        <button
          onClick={onClose}
          className="text-slate-400 hover:text-slate-600"
        >
          <RiCloseLine size={14} />
        </button>
      </div>
    </div>
  );
};

// ─────────────────────────────────────────────
// Main Component
// ─────────────────────────────────────────────
export function DataKandidat() {
  const [kandidats, setKandidats] = useState<Kandidat[]>([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [isLoadingData, setIsLoadingData] = useState(false);
  const [selectedKandidat, setSelectedKandidat] = useState<Kandidat | null>(
    null,
  );
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [isDetailModalOpen, setIsDetailModalOpen] = useState(false);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [statusMessage, setStatusMessage] = useState<{
    message: string;
    type: "success" | "error" | "info";
    id: number;
  } | null>(null);
  const [modal, setModal] = useState<ModalProps>({
    isOpen: false,
    onClose: () => {},
    title: "",
    message: "",
    type: "info",
  });
  const hasFetchedRef = useRef(false);

  useEffect(() => {
    const savedData = sessionStorage.getItem("gvote:kandidat:all");
    if (savedData) {
      setKandidats(JSON.parse(savedData));
      showStatusMessage(
        `Data dimuat dari cache (${JSON.parse(savedData).length} kandidat)`,
        "info",
      );
    } else if (!hasFetchedRef.current) {
      hasFetchedRef.current = true;
      fetchKandidats();
    }
  }, []);

  useEffect(() => {
    if (kandidats.length > 0) {
      sessionStorage.setItem("gvote:kandidat:all", JSON.stringify(kandidats));
    }
  }, [kandidats]);

  const showStatusMessage = (
    message: string,
    type: "success" | "error" | "info",
  ) => {
    const id = Date.now();
    setStatusMessage({ message, type, id });
    setTimeout(
      () => setStatusMessage((prev) => (prev?.id === id ? null : prev)),
      5000,
    );
  };

  const showModal = (
    title: string,
    message: string,
    type: "success" | "error" | "info" | "warning",
  ) => {
    setModal({
      isOpen: true,
      onClose: () => setModal((prev) => ({ ...prev, isOpen: false })),
      title,
      message,
      type,
    });
  };

  const fetchKandidats = async () => {
    setIsLoadingData(true);
    try {
      const response = await kandidatApi.getData();
      let data: Kandidat[] = [];
      if (Array.isArray(response)) {
        data = response;
      } else if (response?.data && Array.isArray(response.data)) {
        data = response.data;
      }
      setKandidats(data);
      showStatusMessage(`${data.length} kandidat berhasil dimuat`, "success");
    } catch (err) {
      console.error("Gagal mengambil data:", err);
      showStatusMessage("Gagal memuat data kandidat", "error");
    } finally {
      setIsLoadingData(false);
    }
  };

  const handleUpdateKandidat = async (
    kandidatId: number,
    updatedData: Record<string, any>,
    fileImage: string | null,
  ) => {
    try {
      const response = await kandidatApi.updateData(
        { id: kandidatId, ...updatedData },
        fileImage || "",
      );

      if (response?.success || response?.data) {
        await fetchKandidats();
        showStatusMessage("Kandidat berhasil diupdate", "success");
      } else {
        showModal(
          "Gagal",
          response?.message || "Gagal mengupdate kandidat",
          "error",
        );
      }
    } catch (err: any) {
      console.error("Error update:", err);
      showModal(
        "Error",
        err.message || "Terjadi kesalahan saat update",
        "error",
      );
    }
  };

  const handleDeleteKandidat = async () => {
    if (!selectedKandidat) return;

    setIsDeleting(true);
    try {
      const response = await kandidatApi.deleteId(selectedKandidat.id);

      if (response?.success || response?.data) {
        await fetchKandidats();
        showStatusMessage(
          `Kandidat ${selectedKandidat.nama_kandidat} berhasil dihapus`,
          "success",
        );
        setIsDeleteModalOpen(false);
        setSelectedKandidat(null);
      } else {
        showModal(
          "Gagal",
          response?.message || "Gagal menghapus kandidat",
          "error",
        );
      }
    } catch (err: any) {
      console.error("Error delete:", err);
      showModal(
        "Error",
        err.message || "Terjadi kesalahan saat menghapus kandidat",
        "error",
      );
    } finally {
      setIsDeleting(false);
    }
  };

  const filteredKandidats = kandidats.filter(
    (k) =>
      k.nama_kandidat.toLowerCase().includes(searchTerm.toLowerCase()) ||
      k.nomor_urut.toString().includes(searchTerm),
  );

  const totalPemilih = kandidats.reduce((sum, k) => sum + (k.pemilih || 0), 0);
  const allNomorUrut = kandidats.map((k) => k.nomor_urut);

  return (
    <div className="space-y-6">
      <Modal {...modal} />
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
        onDelete={handleDeleteKandidat}
        isDeleting={isDeleting}
      />

      {statusMessage && (
        <StatusMessage
          message={statusMessage.message}
          type={statusMessage.type}
          onClose={() => setStatusMessage(null)}
        />
      )}

      {/* Header */}
      <div className="border-b-2 border-slate-800 pb-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h3 className="text-2xl font-mono font-black uppercase tracking-tighter">
              DATA KANDIDAT
            </h3>
            <p className="text-xs font-mono text-slate-400 mt-1 uppercase">
              G-VOTE Candidate Management System // Monitoring perolehan suara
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

      {/* Stats Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[
          { label: "TOTAL KANDIDAT", value: kandidats.length },
          { label: "TOTAL SUARA", value: totalPemilih },
          {
            label: "RATA-RATA",
            value: kandidats.length
              ? Math.round(totalPemilih / kandidats.length)
              : 0,
          },
          {
            label: "SUARA TERBANYAK",
            value: kandidats.length
              ? Math.max(...kandidats.map((k) => k.pemilih || 0), 0)
              : 0,
          },
        ].map(({ label, value }) => (
          <div key={label} className="border-2 border-slate-800 bg-white p-4">
            <p className="text-[9px] font-mono font-black text-slate-500 uppercase tracking-wider">
              {label}
            </p>
            <p className="text-3xl font-mono font-black text-slate-900 mt-1">
              {value}
            </p>
          </div>
        ))}
      </div>

      {/* Table */}
      <div className="border-2 border-slate-800 bg-white overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-slate-100 border-b-2 border-slate-800">
              <tr>
                {[
                  "NO URUT",
                  "NAMA KANDIDAT",
                  "PEROLEHAN SUARA",
                  "PERSENTASE",
                  "AKSI",
                ].map((h) => (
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
              {filteredKandidats.map((kandidat) => {
                const persentase =
                  totalPemilih > 0
                    ? (kandidat.pemilih / totalPemilih) * 100
                    : 0;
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
                          onClick={() => {
                            setSelectedKandidat(kandidat);
                            setIsDetailModalOpen(true);
                          }}
                          className="p-1.5 text-slate-400 hover:text-slate-900 hover:bg-slate-100 transition-colors"
                          title="Detail"
                        >
                          <RiEyeLine size={16} />
                        </button>
                        <button
                          onClick={() => {
                            setSelectedKandidat(kandidat);
                            setIsEditModalOpen(true);
                          }}
                          className="p-1.5 text-amber-500 hover:bg-amber-50 transition-colors"
                          title="Edit"
                        >
                          <RiEditLine size={16} />
                        </button>
                        <button
                          onClick={() => {
                            setSelectedKandidat(kandidat);
                            setIsDeleteModalOpen(true);
                          }}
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

        {filteredKandidats.length === 0 && (
          <div className="py-12 text-center">
            <p className="text-slate-400 text-sm font-mono">
              Tidak ada data kandidat
            </p>
          </div>
        )}

        <div className="px-4 py-3 bg-slate-50 border-t-2 border-slate-800 flex justify-between items-center">
          <p className="text-[10px] font-mono text-slate-500 uppercase tracking-wider">
            Total: {kandidats.length} kandidat
          </p>
          <p className="text-[10px] font-mono text-slate-500 uppercase tracking-wider">
            Menampilkan {filteredKandidats.length} data
          </p>
        </div>
      </div>
    </div>
  );
}
