import { useState, useEffect, useRef } from "react";
import {
  RiCloseLine,
  RiEditLine,
  RiSaveLine,
  RiAddLine,
  RiDeleteBin6Line,
} from "react-icons/ri";
import type { Kandidat } from "../types";
import { parseMisiToArray, serializeMisi } from "../utils/misiParser";

interface EditModalProps {
  isOpen: boolean;
  onClose: () => void;
  kandidat: Kandidat | null;
  allNomorUrut: number[];
  onSave: (
    kandidatId: number,
    updatedData: Record<string, any>,
    fileImage: string | null,
  ) => Promise<void>;
}

const ALLOWED_IMAGE_TYPES = [
  "image/jpeg",
  "image/jpg",
  "image/png",
  "image/webp",
];
const MAX_IMAGE_SIZE = 2 * 1024 * 1024;

export function EditModal({
  isOpen,
  onClose,
  kandidat,
  allNomorUrut,
  onSave,
}: EditModalProps) {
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
  const originalRef = useRef<any>(null);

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
    if (!ALLOWED_IMAGE_TYPES.includes(file.type)) {
      alert("Format file tidak didukung. Gunakan JPG, PNG, atau WEBP.");
      return;
    }
    if (file.size > MAX_IMAGE_SIZE) {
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
}
