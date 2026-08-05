import { useState, useEffect, useCallback, useRef } from "react";
import { useNavigate } from "react-router";
import {
  RiImageEditLine,
  RiSave3Line,
  RiEyeLine,
  RiLogoutCircleLine,
  RiInformationLine,
  RiAddLine,
  RiDeleteBin6Line,
  RiErrorWarningLine,
  RiQuestionLine,
  RiRefreshLine,
  RiCloseLine,
  RiFileListLine,
  RiCheckboxCircleFill,
} from "react-icons/ri";
import { kandidatApi } from "../services/api";
import errorImage from "../../public/placeholder-image.png";

const KANDIDAT_CACHE_KEY = "kandidat_profile_cache";
const MAX_VISI_LENGTH = 5000;

interface Kandidat {
  id: number;
  nama_kandidat: string;
  image_kandidat: string;
  visi: string;
  misi: string;
  nomor_urut?: string;
}

interface ApiResponse {
  success: boolean;
  data: Kandidat;
}

interface FormData {
  nama: string;
  visi: string;
  misi: string[];
  fotoUrl: string;
  fotoFile?: File | null;
}

export function KandidatDashboardPage() {
  const navigate = useNavigate();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const isMountedRef = useRef(true);

  const [formData, setFormData] = useState<FormData>({
    nama: "",
    visi: "",
    misi: [],
    fotoUrl: "",
    fotoFile: null,
  });
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [kandidatId, setKandidatId] = useState<number | null>(null);
  const [nomorUrut, setNomorUrut] = useState<string>("");
  const [showLogoutModal, setShowLogoutModal] = useState(false);
  const [showRefreshModal, setShowRefreshModal] = useState(false);
  const [showPreviewModal, setShowPreviewModal] = useState(false);
  const [showSuccessModal, setShowSuccessModal] = useState(false);
  const [showRulesModal, setShowRulesModal] = useState(false);
  const [visiLength, setVisiLength] = useState(0);

  useEffect(() => {
    isMountedRef.current = true;
    return () => {
      isMountedRef.current = false;
    };
  }, []);

  // ── PERBAIKAN: Parse misi dari string dengan separator "||" ──
  const parseMisiFromString = useCallback((misi: unknown): string[] => {
    if (!misi) return [];

    if (Array.isArray(misi)) {
      return misi
        .filter((item): item is string => typeof item === "string")
        .map((m) => m.trim())
        .filter(Boolean);
    }

    if (typeof misi === "string") {
      // Coba parse sebagai JSON dulu (untuk backward compatibility)
      try {
        const parsed = JSON.parse(misi);
        if (Array.isArray(parsed)) {
          return parsed.map((m) => String(m).trim()).filter(Boolean);
        }
      } catch {
        // Bukan JSON, lanjut ke parsing string biasa
      }

      let cleanMisi = misi;
      if (cleanMisi.startsWith('["') && cleanMisi.endsWith('"]')) {
        cleanMisi = cleanMisi.slice(2, -2);
      } else if (cleanMisi.startsWith("[") && cleanMisi.endsWith("]")) {
        cleanMisi = cleanMisi.slice(1, -1);
      } else if (cleanMisi.startsWith('"') && cleanMisi.endsWith('"')) {
        cleanMisi = cleanMisi.slice(1, -1);
      }

      // Parse dengan separator "||"
      if (cleanMisi.includes("||")) {
        return cleanMisi
          .split("||")
          .map((m) => m.trim())
          .filter(Boolean);
      }
      if (cleanMisi.includes("---")) {
        return cleanMisi
          .split("---")
          .map((m) => m.trim())
          .filter(Boolean);
      }
      if (cleanMisi.includes("\n")) {
        return cleanMisi
          .split("\n")
          .map((m) => m.trim())
          .filter(Boolean);
      }
      if (cleanMisi.trim()) {
        return [cleanMisi.trim()];
      }
    }

    return [];
  }, []);

  const convertMisiToString = useCallback((misiArray: string[]): string => {
    return misiArray.filter((m) => m.trim()).join(" || ");
  }, []);

  const loadKandidat = useCallback(
    async (forceRefresh: boolean = false) => {
      if (!isMountedRef.current) return;

      try {
        if (forceRefresh) {
          setIsRefreshing(true);
        } else {
          setIsLoading(true);
        }
        setError(null);

        if (!forceRefresh) {
          const cachedData = localStorage.getItem(KANDIDAT_CACHE_KEY);
          if (cachedData) {
            const parsedData = JSON.parse(cachedData);
            if (parsedData?.id) {
              setKandidatId(parsedData.id);
              setNomorUrut(parsedData.nomor_urut || "");
              const misiArray = parseMisiFromString(parsedData.misi || "");
              setFormData({
                nama: parsedData.nama_kandidat || "",
                visi: parsedData.visi || "",
                misi: misiArray.length > 0 ? misiArray : [""],
                fotoUrl: parsedData.image_kandidat || "",
                fotoFile: null,
              });
              setVisiLength(parsedData.visi?.length || 0);
              if (!forceRefresh) setIsLoading(false);
              return;
            }
          }
        }

        const response = (await kandidatApi.getDataId()) as ApiResponse;

        if (isMountedRef.current && response?.success && response?.data) {
          const kandidat = response.data;
          setKandidatId(kandidat.id);
          setNomorUrut(kandidat.nomor_urut || "");
          const misiArray = parseMisiFromString(kandidat.misi || "");
          setFormData({
            nama: kandidat.nama_kandidat || "",
            visi: kandidat.visi || "",
            misi: misiArray.length > 0 ? misiArray : [""],
            fotoUrl: kandidat.image_kandidat || "",
            fotoFile: null,
          });
          setVisiLength(kandidat.visi?.length || 0);

          localStorage.setItem(
            KANDIDAT_CACHE_KEY,
            JSON.stringify({
              id: kandidat.id,
              nomor_urut: kandidat.nomor_urut,
              nama_kandidat: kandidat.nama_kandidat,
              visi: kandidat.visi,
              misi: kandidat.misi,
              image_kandidat: kandidat.image_kandidat,
            }),
          );
        } else if (isMountedRef.current) {
          setError("Gagal memuat data kandidat");
        }
      } catch (err) {
        console.error("Gagal memuat kandidat", err);
        if (isMountedRef.current) {
          setError("Terjadi kesalahan saat memuat data. Silakan coba lagi.");
        }
      } finally {
        if (isMountedRef.current) {
          setIsLoading(false);
          setIsRefreshing(false);
        }
      }
    },
    [parseMisiFromString],
  );

  useEffect(() => {
    const cachedData = localStorage.getItem(KANDIDAT_CACHE_KEY);
    if (cachedData) {
      try {
        const parsedData = JSON.parse(cachedData);
        if (parsedData?.id) {
          setKandidatId(parsedData.id);
          setNomorUrut(parsedData.nomor_urut || "");
          const misiArray = parseMisiFromString(parsedData.misi || "");
          setFormData({
            nama: parsedData.nama_kandidat || "",
            visi: parsedData.visi || "",
            misi: misiArray.length > 0 ? misiArray : [""],
            fotoUrl: parsedData.image_kandidat || "",
            fotoFile: null,
          });
          setVisiLength(parsedData.visi?.length || 0);
          setIsLoading(false);
          return;
        }
      } catch (e) {
        console.error("Error parsing cache", e);
      }
    }
    loadKandidat(false);
  }, [parseMisiFromString, loadKandidat]);

  const handleRefreshData = useCallback(() => {
    if (!isRefreshing && !isSaving) {
      setShowRefreshModal(true);
    }
  }, [isRefreshing, isSaving]);

  const confirmRefreshData = useCallback(async () => {
    setShowRefreshModal(false);
    await loadKandidat(true);
  }, [loadKandidat]);

  const cancelRefreshData = useCallback(() => {
    setShowRefreshModal(false);
  }, []);

  const handleTextChange = useCallback(
    (field: keyof Pick<FormData, "nama">, value: string) => {
      setFormData((prev) => ({ ...prev, [field]: value }));
    },
    [],
  );

  const handleVisiChange = useCallback((value: string) => {
    if (value.length <= MAX_VISI_LENGTH) {
      setFormData((prev) => ({ ...prev, visi: value }));
      setVisiLength(value.length);
    }
  }, []);

  const handleMisiChange = useCallback((index: number, value: string) => {
    setFormData((prev) => {
      const newMisi = [...prev.misi];
      newMisi[index] = value;
      return { ...prev, misi: newMisi };
    });
  }, []);

  const handleAddMisi = useCallback(() => {
    setFormData((prev) => ({ ...prev, misi: [...prev.misi, ""] }));
  }, []);

  const handleDeleteMisi = useCallback((index: number) => {
    setFormData((prev) => ({
      ...prev,
      misi: prev.misi.filter((_, i) => i !== index),
    }));
  }, []);

  const handleFileChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0];
      if (file) {
        const previewUrl = URL.createObjectURL(file);
        setFormData((prev) => ({
          ...prev,
          fotoUrl: previewUrl,
          fotoFile: file,
        }));
      }
    },
    [],
  );

  // ── PERBAIKAN: Handle update dengan format yang benar ──
  const handleUpdate = useCallback(
    async (e: React.FormEvent) => {
      e.preventDefault();

      if (isSaving) return;

      const validMisi = formData.misi.filter((m) => m.trim());
      if (validMisi.length === 0) {
        setError("Minimal harus ada 1 misi yang diisi.");
        return;
      }

      if (!formData.visi.trim()) {
        setError("Visi tidak boleh kosong.");
        return;
      }

      try {
        setIsSaving(true);
        setError(null);

        // ── PERBAIKAN: Kirim misi sebagai string dengan separator "||" ──
        const payload = {
          nama_kandidat: formData.nama,
          // nomor_urut tidak perlu dikirim karena tidak bisa diubah
          visi: formData.visi,
          misi: convertMisiToString(validMisi), // "Misi 1 || Misi 2"
        };

        const fileGambar = formData.fotoFile || "";

        const response = await kandidatApi.updateData(
          payload,
          fileGambar as string,
        );

        if (response?.success) {
          const updatedCache = {
            id: kandidatId,
            nomor_urut: nomorUrut,
            nama_kandidat: formData.nama,
            visi: formData.visi,
            misi: convertMisiToString(validMisi),
            image_kandidat: formData.fotoUrl,
          };
          localStorage.setItem(
            KANDIDAT_CACHE_KEY,
            JSON.stringify(updatedCache),
          );

          setShowSuccessModal(true);
          setFormData((prev) => ({ ...prev, fotoFile: null }));
        } else {
          throw new Error(response?.message || "Gagal menyimpan perubahan");
        }
      } catch (err: any) {
        console.error("Gagal update profil", err);
        setError(
          err.message || "Gagal menyimpan perubahan. Silakan coba lagi.",
        );
      } finally {
        setIsSaving(false);
      }
    },
    [formData, nomorUrut, isSaving, convertMisiToString, kandidatId],
  );

  const performLogout = useCallback(() => {
    localStorage.removeItem("access_token");
    localStorage.removeItem(KANDIDAT_CACHE_KEY);
    navigate("/login-kandidat");
  }, [navigate]);

  const openLogoutModal = useCallback(() => setShowLogoutModal(true), []);
  const closeLogoutModal = useCallback(() => setShowLogoutModal(false), []);
  const openPreviewModal = useCallback(() => setShowPreviewModal(true), []);
  const closePreviewModal = useCallback(() => setShowPreviewModal(false), []);
  const closeSuccessModal = useCallback(() => setShowSuccessModal(false), []);
  const openRulesModal = useCallback(() => setShowRulesModal(true), []);
  const closeRulesModal = useCallback(() => setShowRulesModal(false), []);

  if (isLoading) {
    return (
      <div className="h-screen w-full bg-[#fcfcfc] flex items-center justify-center">
        <div className="text-center">
          <div className="w-10 h-10 border-2 border-slate-200 border-t-slate-900 rounded-full animate-spin mx-auto mb-4"></div>
          <p className="font-bold text-slate-400">MEMUAT DATA...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="h-screen w-full bg-[#fcfcfc] text-[#1a1a1a] font-sans antialiased overflow-hidden flex flex-col">
      {/* Header - Sama seperti sebelumnya */}
      <header className="h-16 px-4 md:px-12 border-b border-slate-100 flex items-center justify-between bg-white shrink-0">
        <div className="flex items-center gap-3">
          <div className="w-1.5 h-5 bg-slate-900 rounded-full"></div>
          <span className="font-black tracking-tighter text-sm uppercase italic">
            Candidate Control Center
          </span>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={openRulesModal}
            className="text-slate-400 hover:text-slate-900 transition-colors p-2"
            title="Peraturan & Pedoman"
          >
            <RiFileListLine size={20} />
          </button>
          <button
            onClick={handleRefreshData}
            disabled={isRefreshing || isSaving}
            className="text-slate-400 hover:text-slate-900 transition-colors p-2 disabled:opacity-50 disabled:cursor-not-allowed"
            title="Refresh data kandidat"
          >
            <RiRefreshLine
              size={20}
              className={isRefreshing ? "animate-spin" : ""}
            />
          </button>
          <button
            onClick={openPreviewModal}
            className="lg:hidden text-slate-400 hover:text-slate-900 transition-colors p-2"
            title="Preview Profile"
          >
            <RiEyeLine size={20} />
          </button>
          <button
            onClick={openLogoutModal}
            className="text-slate-400 hover:text-red-600 transition-colors p-2"
          >
            <RiLogoutCircleLine size={22} />
          </button>
        </div>
      </header>

      {/* Error Banner */}
      {error && (
        <div className="bg-red-50 border-l-4 border-red-500 p-4 mx-4 md:mx-6 mt-4">
          <div className="flex items-center gap-3">
            <RiErrorWarningLine className="text-red-500" size={20} />
            <p className="text-sm text-red-700">{error}</p>
          </div>
        </div>
      )}

      {/* Main Content - Sama seperti sebelumnya */}
      <main className="flex-1 flex flex-col md:grid md:grid-cols-12 overflow-hidden bg-[#f8f9fa]">
        {/* Form Editor */}
        <div className="md:col-span-7 lg:col-span-8 p-4 md:p-12 overflow-y-auto border-r border-slate-100 bg-white">
          <div className="max-w-2xl mx-auto">
            <header className="mb-6 md:mb-10 space-y-1">
              <p className="text-[10px] font-black text-slate-400 uppercase tracking-[0.3em]">
                Manajemen Profil
              </p>
              <h1 className="text-2xl md:text-3xl font-black uppercase tracking-tight">
                Kustomisasi Kampanye
              </h1>
              {nomorUrut && (
                <p className="text-xs text-slate-400 mt-2">
                  Nomor Urut: {nomorUrut}
                </p>
              )}
            </header>

            <form onSubmit={handleUpdate} className="space-y-6 md:space-y-10">
              {/* Upload Foto */}
              <div className="flex flex-col md:flex-row items-center gap-6 md:gap-8 p-4 md:p-6 bg-slate-50 border border-slate-100 rounded-2xl">
                <div className="relative group">
                  <img
                    src={formData.fotoUrl || errorImage}
                    className="w-28 h-36 md:w-32 md:h-40 object-cover border border-slate-200"
                    alt="Preview"
                  />
                  <label className="absolute inset-0 bg-slate-900/50 flex md:opacity-0 md:group-hover:opacity-100 items-center justify-center cursor-pointer transition-all duration-200">
                    <div className="flex flex-col items-center gap-1">
                      <RiImageEditLine className="text-white text-2xl" />
                      <span className="text-white text-[8px] md:hidden font-medium">
                        Ganti
                      </span>
                    </div>
                    <input
                      ref={fileInputRef}
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={handleFileChange}
                    />
                  </label>
                </div>
                <div className="space-y-1 text-center md:text-left">
                  <h4 className="font-bold text-sm">Foto Profil Utama</h4>
                  <p className="text-xs text-slate-400 max-w-50">
                    Klik pada foto untuk mengganti. Rekomendasi rasio 4:5.
                  </p>
                </div>
              </div>

              {/* Nama */}
              <div className="space-y-2">
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-[0.3em]">
                  Nama Lengkap
                </label>
                <input
                  type="text"
                  value={formData.nama}
                  onChange={(e) => handleTextChange("nama", e.target.value)}
                  className="w-full h-12 md:h-14 bg-white border-b-2 border-slate-100 text-base md:text-lg font-bold focus:outline-none focus:border-slate-900 transition-all"
                  placeholder="Masukkan nama kandidat"
                  disabled={isSaving}
                />
              </div>

              {/* Visi */}
              <div className="space-y-2">
                <div className="flex justify-between items-center">
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-[0.3em]">
                    Visi Utama
                  </label>
                  <span
                    className={`text-[9px] font-mono ${visiLength >= MAX_VISI_LENGTH ? "text-red-500" : "text-slate-400"}`}
                  >
                    {visiLength}/{MAX_VISI_LENGTH}
                  </span>
                </div>
                <textarea
                  rows={4}
                  value={formData.visi}
                  onChange={(e) => handleVisiChange(e.target.value)}
                  className="w-full bg-white border-b-2 border-slate-100 text-sm font-medium focus:outline-none focus:border-slate-900 transition-all resize-none py-2"
                  placeholder="Masukkan visi utama kandidat"
                  disabled={isSaving}
                />
                {visiLength >= MAX_VISI_LENGTH && (
                  <p className="text-[9px] text-red-500">
                    Visi maksimal {MAX_VISI_LENGTH} karakter
                  </p>
                )}
              </div>

              {/* Misi */}
              <div className="space-y-4">
                <div className="flex justify-between items-center">
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-[0.3em]">
                    Misi Strategis
                  </label>
                  <button
                    type="button"
                    onClick={handleAddMisi}
                    disabled={isSaving}
                    className="text-xs font-bold text-blue-600 flex items-center gap-1 hover:text-blue-700 transition-colors disabled:opacity-50"
                  >
                    <RiAddLine /> Tambah Poin
                  </button>
                </div>
                <div className="space-y-3">
                  {formData.misi.map((m, idx) => (
                    <div
                      key={idx}
                      className="flex gap-3 md:gap-4 items-center group"
                    >
                      <span className="text-[10px] font-black text-slate-400 min-w-6">
                        {(idx + 1).toString().padStart(2, "0")}
                      </span>
                      <input
                        type="text"
                        value={m}
                        onChange={(e) => handleMisiChange(idx, e.target.value)}
                        className="flex-1 h-10 md:h-12 bg-slate-50 px-3 md:px-4 text-xs font-medium focus:outline-none border-l-2 border-transparent focus:border-slate-900 transition-all"
                        placeholder={`Misi ${idx + 1}`}
                        disabled={isSaving}
                      />
                      {formData.misi.length > 1 && (
                        <button
                          type="button"
                          onClick={() => handleDeleteMisi(idx)}
                          disabled={isSaving}
                          className="text-slate-400 hover:text-red-500 transition-colors disabled:opacity-50 p-1 md:opacity-0 md:group-hover:opacity-100"
                          title="Hapus misi"
                        >
                          <RiDeleteBin6Line size={18} />
                        </button>
                      )}
                    </div>
                  ))}
                </div>
                <p className="text-[9px] text-slate-400 italic">
                  Minimal 1 misi.
                </p>
              </div>

              <button
                type="submit"
                disabled={isSaving}
                className="w-full h-12 md:h-16 bg-slate-900 text-white font-bold uppercase tracking-[0.3em] text-xs flex items-center justify-center gap-3 hover:bg-slate-800 transition-all active:scale-[0.98] disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {isSaving ? (
                  <>
                    <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                    MENYIMPAN...
                  </>
                ) : (
                  <>
                    <RiSave3Line size={18} /> Simpan Perubahan Profil
                  </>
                )}
              </button>
            </form>
          </div>
        </div>

        {/* Live Preview Desktop - Sama seperti sebelumnya */}
        <div className="hidden lg:flex lg:col-span-4 p-8 flex-col items-center justify-start overflow-y-auto bg-white border-l border-slate-100">
          {/* ... konten preview sama ... */}
          <div className="sticky top-0 w-full flex flex-col items-center">
            <header className="mb-6 flex items-center gap-2 text-slate-400">
              <RiEyeLine size={16} />
              <span className="text-[10px] font-black uppercase tracking-widest">
                Live View Simulation
              </span>
            </header>

            <div className="w-full max-w-xs bg-white border border-slate-200 overflow-hidden shadow-lg">
              <div className="aspect-4/5 bg-slate-100 overflow-hidden">
                <img
                  src={
                    formData.fotoUrl || "https://via.placeholder.com/400x500"
                  }
                  className="w-full h-full object-cover"
                  alt={formData.nama || "Preview"}
                />
              </div>
              <div className="p-4 border-t border-slate-50 flex justify-between items-center">
                <div>
                  <p className="text-[9px] font-bold text-slate-400 uppercase tracking-widest">
                    Kandidat {nomorUrut || ""}
                  </p>
                  <h3 className="text-xs font-black uppercase max-w-37.5 truncate">
                    {formData.nama || "Nama Kandidat"}
                  </h3>
                </div>
                <RiInformationLine size={18} className="text-slate-300" />
              </div>
            </div>

            {formData.visi && (
              <div className="w-full mt-6 space-y-2">
                <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-widest flex items-center gap-2">
                  <div className="w-1 h-4 bg-slate-900"></div>
                  Visi Utama
                </h4>
                <p className="text-xs font-medium leading-relaxed text-slate-700 bg-slate-50 p-4 rounded-lg italic line-clamp-5">
                  "{formData.visi}"
                </p>
              </div>
            )}

            {formData.misi.length > 0 && (
              <div className="w-full mt-6 space-y-3">
                <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-widest flex items-center gap-2">
                  <div className="w-1 h-4 bg-slate-900"></div>
                  Misi Strategis
                </h4>
                <ul className="space-y-2 w-full">
                  {formData.misi.map((item, index) => (
                    <li
                      key={index}
                      className="flex gap-3 p-3 bg-slate-50 border-l-2 border-slate-200 text-xs font-medium text-slate-600"
                    >
                      <span className="font-black text-slate-400 min-w-6">
                        {(index + 1).toString().padStart(2, "0")}
                      </span>
                      <span className="flex-1 line-clamp-3">{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            <p className="text-[9px] text-slate-400 mt-8 text-center max-w-55 font-medium leading-relaxed italic">
              "Tampilan ini adalah simulasi bagaimana Peserta melihat profil
              Anda di Surat Suara Digital."
            </p>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="h-14 md:h-16 px-4 md:px-12 border-t border-slate-100 flex items-center justify-center bg-white shrink-0">
        <p className="text-[8px] md:text-[9px] text-slate-300 font-medium tracking-[0.4em] uppercase">
          Identity Management System • Garin Nugroho
        </p>
      </footer>

      {/* Modals - Sama seperti sebelumnya */}
      {/* Modal Sukses Update */}
      {showSuccessModal && (
        <div className="fixed inset-0 z-100 flex items-center justify-center p-6">
          <div
            className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm"
            onClick={closeSuccessModal}
          />
          <div className="relative bg-white w-full max-w-sm p-8 shadow-2xl animate-in zoom-in-95 duration-200">
            <div className="flex flex-col items-center text-center">
              <div className="w-16 h-16 bg-green-50 flex items-center justify-center rounded-full mb-6">
                <RiCheckboxCircleFill size={32} className="text-green-500" />
              </div>
              <h3 className="text-lg font-black uppercase tracking-tighter mb-2">
                Berhasil!
              </h3>
              <p className="text-sm text-slate-500 font-medium mb-8">
                Profil kandidat berhasil diperbarui.
              </p>
              <button
                onClick={closeSuccessModal}
                className="w-full h-12 bg-slate-900 text-white text-xs font-black uppercase tracking-widest hover:bg-slate-800 transition-colors"
              >
                Tutup
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Modal Rules/Peraturan */}
      {showRulesModal && (
        <div className="fixed inset-0 z-100 flex items-center justify-center p-6">
          <div
            className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm"
            onClick={closeRulesModal}
          />
          <div className="relative bg-white w-full max-w-md p-6 shadow-2xl animate-in zoom-in-95 duration-200 max-h-[80vh] overflow-y-auto">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-lg font-black uppercase tracking-tighter">
                Peraturan & Pedoman
              </h3>
              <button
                onClick={closeRulesModal}
                className="p-1 hover:bg-slate-100 rounded-full transition-colors"
              >
                <RiCloseLine size={20} />
              </button>
            </div>
            <div className="space-y-4 text-sm text-slate-600">
              <div className="p-3 bg-slate-50 rounded-lg">
                <h4 className="font-bold text-slate-900 mb-2">Visi & Misi</h4>
                <ul className="space-y-1 text-xs list-disc list-inside">
                  <li>Visi maksimal 5.000 karakter</li>
                  <li>Minimal 1 misi, maksimal tidak terbatas</li>
                </ul>
              </div>
              <div className="p-3 bg-slate-50 rounded-lg">
                <h4 className="font-bold text-slate-900 mb-2">Foto Profil</h4>
                <ul className="space-y-1 text-xs list-disc list-inside">
                  <li>Rekomendasi rasio 4:5 (contoh: 400x500px)</li>
                  <li>Format: JPG, PNG, JPEG</li>
                </ul>
              </div>
              <div className="p-3 bg-slate-50 rounded-lg">
                <h4 className="font-bold text-slate-900 mb-2">Nama Kandidat</h4>
                <ul className="space-y-1 text-xs list-disc list-inside">
                  <li>Gunakan nama lengkap sesuai identitas</li>
                  <li>
                    Untuk pasangan, gunakan "&" sebagai penghubung (contoh: nama
                    ketua & nama wakil)
                  </li>
                </ul>
              </div>
              <div className="p-3 bg-yellow-50 rounded-lg">
                <h4 className="font-bold text-yellow-700 mb-2">⚠️ Penting</h4>
                <p className="text-xs">
                  Pastikan semua data sudah benar sebelum voting dimulai, karena
                  sistem tidak akan mengupdate data secara otomatis jika voting
                  sudah dimulai!!
                </p>
              </div>
            </div>
            <button
              onClick={closeRulesModal}
              className="w-full mt-6 h-12 bg-slate-900 text-white text-xs font-black uppercase tracking-widest hover:bg-slate-800 transition-colors"
            >
              Saya Mengerti
            </button>
          </div>
        </div>
      )}

      {/* Modal Preview Mobile */}
      {showPreviewModal && (
        <div className="fixed inset-0 z-100 flex items-center justify-end lg:hidden">
          <div
            className="absolute inset-0 bg-slate-900/40 backdrop-blur-sm"
            onClick={closePreviewModal}
          />
          <div className="relative w-full max-w-sm bg-white h-full shadow-2xl flex flex-col animate-in slide-in-from-right duration-300">
            <header className="p-5 border-b border-slate-100 flex justify-between items-center bg-white">
              <span className="text-[10px] font-black text-slate-400 uppercase tracking-[0.4em]">
                Live Preview
              </span>
              <button
                onClick={closePreviewModal}
                className="p-2 hover:bg-slate-50 rounded-full transition-colors"
              >
                <RiCloseLine size={22} />
              </button>
            </header>
            <div className="flex-1 overflow-y-auto p-5">
              <div className="w-full bg-white border border-slate-200 overflow-hidden shadow-lg mb-6">
                <div className="aspect-4/5 bg-slate-100 overflow-hidden">
                  <img
                    src={
                      formData.fotoUrl || "https://via.placeholder.com/400x500"
                    }
                    className="w-full h-full object-cover"
                    alt={formData.nama || "Preview"}
                  />
                </div>
                <div className="p-4 border-t border-slate-50 flex justify-between items-center">
                  <div>
                    <p className="text-[9px] font-bold text-slate-400 uppercase tracking-widest">
                      Kandidat {nomorUrut || ""}
                    </p>
                    <h3 className="text-xs font-black uppercase">
                      {formData.nama || "Nama Kandidat"}
                    </h3>
                  </div>
                  <RiInformationLine size={18} className="text-slate-300" />
                </div>
              </div>

              {formData.visi && (
                <div className="w-full mb-6 space-y-2">
                  <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-widest flex items-center gap-2">
                    <div className="w-1 h-4 bg-slate-900"></div>Visi Utama
                  </h4>
                  <p className="text-xs font-medium leading-relaxed text-slate-700 bg-slate-50 p-4 rounded-lg italic">
                    "{formData.visi}"
                  </p>
                </div>
              )}

              {formData.misi.length > 0 && (
                <div className="w-full space-y-3">
                  <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-widest flex items-center gap-2">
                    <div className="w-1 h-4 bg-slate-900"></div>Misi Strategis
                  </h4>
                  <ul className="space-y-2 w-full">
                    {formData.misi.map((item, index) => (
                      <li
                        key={index}
                        className="flex gap-3 p-3 bg-slate-50 border-l-2 border-slate-200 text-xs font-medium text-slate-600"
                      >
                        <span className="font-black text-slate-400 min-w-6">
                          {(index + 1).toString().padStart(2, "0")}
                        </span>
                        <span className="flex-1">{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Modal Refresh */}
      {showRefreshModal && (
        <div className="fixed inset-0 z-100 flex items-center justify-center p-6">
          <div
            className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm"
            onClick={cancelRefreshData}
          />
          <div className="relative bg-white w-full max-w-sm p-8 shadow-2xl animate-in zoom-in-95 duration-200">
            <div className="flex flex-col items-center text-center">
              <div className="w-16 h-16 bg-slate-50 flex items-center justify-center rounded-full mb-6">
                <RiRefreshLine size={32} className="text-slate-900" />
              </div>
              <h3 className="text-lg font-black uppercase tracking-tighter mb-2">
                Refresh Data?
              </h3>
              <p className="text-sm text-slate-500 font-medium mb-8">
                Data kandidat akan diperbarui dari server. Perubahan yang belum
                disimpan akan hilang.
              </p>
              <div className="grid grid-cols-2 gap-3 w-full">
                <button
                  onClick={cancelRefreshData}
                  className="h-12 border border-slate-200 text-xs font-black uppercase tracking-widest hover:bg-slate-50 transition-colors"
                >
                  Batal
                </button>
                <button
                  onClick={confirmRefreshData}
                  className="h-12 bg-slate-900 text-white text-xs font-black uppercase tracking-widest hover:bg-slate-800 transition-colors"
                >
                  Ya, Refresh
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Modal Logout */}
      {showLogoutModal && (
        <div className="fixed inset-0 z-100 flex items-center justify-center p-6">
          <div
            className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm"
            onClick={closeLogoutModal}
          />
          <div className="relative bg-white w-full max-w-sm p-8 shadow-2xl animate-in zoom-in-95 duration-200">
            <div className="flex flex-col items-center text-center">
              <div className="w-16 h-16 bg-slate-50 flex items-center justify-center rounded-full mb-6">
                <RiQuestionLine size={32} className="text-slate-900" />
              </div>
              <h3 className="text-lg font-black uppercase tracking-tighter mb-2">
                Akhiri Sesi?
              </h3>
              <p className="text-sm text-slate-500 font-medium mb-8">
                Anda akan keluar dari dashboard kandidat.
              </p>
              <div className="grid grid-cols-2 gap-3 w-full">
                <button
                  onClick={closeLogoutModal}
                  className="h-12 border border-slate-200 text-xs font-black uppercase tracking-widest hover:bg-slate-50 transition-colors"
                >
                  Batal
                </button>
                <button
                  onClick={performLogout}
                  className="h-12 bg-red-600 text-white text-xs font-black uppercase tracking-widest hover:bg-red-700 transition-colors"
                >
                  Ya, Keluar
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
