import { useState, useEffect, useCallback, useRef } from "react";
import { useNavigate } from "react-router";
import {
  RiLogoutCircleLine,
  RiCloseLine,
  RiCheckboxCircleFill,
  RiInformationLine,
  RiQuestionLine,
  RiErrorWarningLine,
  RiRefreshLine,
} from "react-icons/ri";
import { kandidatApi, pesertaApi } from "../services/api";

const KANDIDAT_CACHE_KEY = "voting_kandidat_cache";

interface Kandidat {
  id: number;
  nomor_urut: number;
  nama_kandidat: string;
  visi: string;
  misi: string;
  image_kandidat: string;
  pemilih: number;
}

interface ApiResponse {
  success: boolean;
  data: Kandidat[];
}

interface VoteError {
  show: boolean;
  message: string;
  isTokenUsed?: boolean;
}

const getDisplayMode = (): "urut" | "acak" => {
  try {
    const mode = import.meta.env.VITE_KANDIDAT_DISPLAY_MODE;
    if (mode === "acak") return "acak";
    return "urut";
  } catch {
    return "urut";
  }
};

const shuffleArray = <T,>(array: T[]): T[] => {
  const shuffled = [...array];
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }
  return shuffled;
};

export function VotingDashboardPage() {
  const [kandidats, setKandidats] = useState<Kandidat[]>([]);
  const [selectedKandidat, setSelectedKandidat] = useState<Kandidat | null>(
    null,
  );
  const [showLogoutModal, setShowLogoutModal] = useState(false);
  const [showConfirmVoteModal, setShowConfirmVoteModal] = useState(false);
  const [showRefreshConfirmModal, setShowRefreshConfirmModal] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [voteSuccess, setVoteSuccess] = useState(false);
  const [isVoting, setIsVoting] = useState(false);
  const [voteError, setVoteError] = useState<VoteError>({
    show: false,
    message: "",
    isTokenUsed: false,
  });

  const navigate = useNavigate();
  const logoutTimeoutRef = useRef<number | null>(null);
  const errorLogoutTimeoutRef = useRef<number | null>(null);
  const isMountedRef = useRef(true);

  const clearLogoutTimeout = useCallback(() => {
    if (logoutTimeoutRef.current) {
      clearTimeout(logoutTimeoutRef.current);
      logoutTimeoutRef.current = null;
    }
  }, []);

  const clearErrorLogoutTimeout = useCallback(() => {
    if (errorLogoutTimeoutRef.current) {
      clearTimeout(errorLogoutTimeoutRef.current);
      errorLogoutTimeoutRef.current = null;
    }
  }, []);

  const performLogout = useCallback(() => {
    localStorage.removeItem("access_token");
    navigate("/login-peserta");
  }, [navigate]);

  const parseMisi = useCallback((misi: any): string[] => {
    if (!misi) return [];
    let rawData = misi;

    if (typeof misi === "string") {
      try {
        const parsed = JSON.parse(misi);
        rawData = Array.isArray(parsed) ? parsed.join(" ") : parsed;
      } catch (e) {
        rawData = misi;
      }
    }

    if (typeof rawData === "string") {
      if (rawData.includes("||")) {
        return rawData
          .split("||")
          .map((m) => m.trim())
          .filter(Boolean);
      }
      if (rawData.includes("---")) {
        return rawData
          .split("---")
          .map((m) => m.trim())
          .filter(Boolean);
      }
      if (rawData.includes("\n")) {
        return rawData
          .split("\n")
          .map((m) => m.trim())
          .filter(Boolean);
      }
      return [rawData];
    }

    if (Array.isArray(rawData)) {
      return rawData.map((m) => m.trim()).filter(Boolean);
    }

    return [];
  }, []);

  const loadKandidat = useCallback(async (forceRefresh: boolean = false) => {
    if (!isMountedRef.current) return;

    try {
      if (forceRefresh) {
        setIsRefreshing(true);
      } else {
        setIsLoading(true);
      }

      const cachedData = localStorage.getItem(KANDIDAT_CACHE_KEY);

      let kandidatData: Kandidat[] = [];

      if (!forceRefresh && cachedData) {
        const parsedData = JSON.parse(cachedData);
        if (isMountedRef.current && Array.isArray(parsedData)) {
          kandidatData = parsedData;
        }
      }

      if (forceRefresh || !cachedData || kandidatData.length === 0) {
        const response = (await kandidatApi.getData()) as ApiResponse;

        if (response?.success && Array.isArray(response.data)) {
          kandidatData = response.data;
        } else if (Array.isArray(response)) {
          kandidatData = response;
        }

        if (isMountedRef.current) {
          localStorage.setItem(
            KANDIDAT_CACHE_KEY,
            JSON.stringify(kandidatData),
          );
        }
      }

      if (isMountedRef.current && kandidatData.length > 0) {
        const displayMode = getDisplayMode();

        let sortedKandidats: Kandidat[] = [...kandidatData];

        if (displayMode === "urut") {
          sortedKandidats.sort((a, b) => {
            const numA = a.nomor_urut;
            const numB = b.nomor_urut;
            return numA - numB;
          });
        } else if (displayMode === "acak") {
          sortedKandidats = shuffleArray(kandidatData);
        }

        setKandidats(sortedKandidats);
      } else if (isMountedRef.current) {
        setKandidats([]);
      }
    } catch (err) {
      console.error("Gagal memuat kandidat", err);
      if (isMountedRef.current) {
        setKandidats([]);
      }
    } finally {
      if (isMountedRef.current) {
        if (forceRefresh) {
          setIsRefreshing(false);
        } else {
          setIsLoading(false);
        }
      }
    }
  }, []);

  useEffect(() => {
    isMountedRef.current = true;
    loadKandidat(false);

    return () => {
      isMountedRef.current = false;
      clearLogoutTimeout();
      clearErrorLogoutTimeout();
    };
  }, [loadKandidat, clearLogoutTimeout, clearErrorLogoutTimeout]);

  const handleRefreshData = useCallback(() => {
    if (!isRefreshing && !isLoading) {
      setShowRefreshConfirmModal(true);
    }
  }, [isRefreshing, isLoading]);

  const confirmRefreshData = useCallback(async () => {
    setShowRefreshConfirmModal(false);
    await loadKandidat(true);
  }, [loadKandidat]);

  const cancelRefreshData = useCallback(() => {
    setShowRefreshConfirmModal(false);
  }, []);

  const isTokenUsedError = useCallback((errorMessage: string): boolean => {
    const tokenUsedKeywords = [
      "Akses tidak valid",
      "Kode tidak valid",
      "Kode peserta tidak valid",
      "Kode sudah digunakan untuk memilih",
      "Anda sudah tercatat melakukan voting.",
    ];

    return tokenUsedKeywords.some((keyword) =>
      errorMessage.toLowerCase().includes(keyword.toLowerCase()),
    );
  }, []);

  const showTokenUsedErrorWithLogout = useCallback(
    (message: string) => {
      clearErrorLogoutTimeout();
      setVoteError({
        show: true,
        message: message,
        isTokenUsed: true,
      });

      errorLogoutTimeoutRef.current = window.setTimeout(() => {
        performLogout();
      }, 3000);
    },
    [clearErrorLogoutTimeout, performLogout],
  );

  const executeVote = useCallback(async () => {
    if (!selectedKandidat || isVoting || voteSuccess) return;

    try {
      setIsVoting(true);
      setVoteError({ show: false, message: "", isTokenUsed: false });

      await pesertaApi.vote({
        nomor_urut: selectedKandidat.nomor_urut,
      });

      setVoteSuccess(true);
      setSelectedKandidat(null);
      setShowConfirmVoteModal(false);

      logoutTimeoutRef.current = window.setTimeout(() => {
        performLogout();
      }, 3000);
    } catch (error: any) {
      console.error("Gagal voting", error);

      let errorMessage = "Gagal melakukan voting. Silakan coba lagi.";

      if (error?.response?.data?.message) {
        errorMessage = error.response.data.message;
      } else if (error?.message) {
        errorMessage = error.message;
      }

      if (isTokenUsedError(errorMessage)) {
        showTokenUsedErrorWithLogout(errorMessage);
      } else {
        setVoteError({
          show: true,
          message: errorMessage,
          isTokenUsed: false,
        });
      }
    } finally {
      setIsVoting(false);
    }
  }, [
    selectedKandidat,
    isVoting,
    voteSuccess,
    performLogout,
    isTokenUsedError,
    showTokenUsedErrorWithLogout,
  ]);

  const openConfirmVoteModal = useCallback(() => {
    if (!selectedKandidat || isVoting || voteSuccess) return;
    setShowConfirmVoteModal(true);
  }, [selectedKandidat, isVoting, voteSuccess]);

  const closeConfirmVoteModal = useCallback(() => {
    setShowConfirmVoteModal(false);
  }, []);

  const closeVoteError = useCallback(() => {
    if (!voteError.isTokenUsed) {
      clearErrorLogoutTimeout();
      setVoteError({ show: false, message: "", isTokenUsed: false });
    }
  }, [voteError.isTokenUsed, clearErrorLogoutTimeout]);

  const closeLogoutModal = useCallback(() => {
    setShowLogoutModal(false);
  }, []);

  const openLogoutModal = useCallback(() => {
    setShowLogoutModal(true);
  }, []);

  const selectKandidat = useCallback(
    (kandidat: Kandidat) => {
      if (!voteSuccess && !isVoting) {
        setSelectedKandidat(kandidat);
      }
    },
    [voteSuccess, isVoting],
  );

  const deselectKandidat = useCallback(() => {
    setSelectedKandidat(null);
  }, []);

  return (
    <div className="h-screen w-full bg-[#fcfcfc] text-[#1a1a1a] font-sans antialiased overflow-hidden flex flex-col">
      {/* HEADER */}
      <header className="h-16 px-6 md:px-12 border-b border-slate-100 flex items-center justify-between bg-white shrink-0 z-20">
        <div className="flex items-center gap-3">
          <div className="w-1.5 h-5 bg-slate-900 rounded-full"></div>
          <h2 className="font-black tracking-tighter text-sm uppercase">
            Voting Session
          </h2>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={handleRefreshData}
            disabled={isRefreshing || isLoading || voteSuccess}
            className="text-slate-400 hover:text-slate-900 transition-colors p-2 disabled:opacity-50 disabled:cursor-not-allowed"
            title="Refresh data kandidat"
          >
            <RiRefreshLine
              size={20}
              className={isRefreshing ? "animate-spin" : ""}
            />
          </button>

          <button
            onClick={openLogoutModal}
            className="text-slate-400 hover:text-red-600 transition-colors p-2"
            disabled={voteSuccess}
          >
            <RiLogoutCircleLine size={22} />
          </button>
        </div>
      </header>

      {/* MAIN CONTENT */}
      <main className="flex-1 overflow-y-auto bg-[#F8F9FA] px-6 py-8 md:px-12">
        <div className="max-w-5xl mx-auto">
          <div className="mb-8 space-y-1 text-center md:text-left">
            <p className="text-[10px] font-black text-slate-400 uppercase tracking-[0.3em]">
              Surat Suara Digital
            </p>
            <h1 className="text-3xl font-black uppercase tracking-tight">
              Daftar Kandidat
            </h1>
          </div>

          {isLoading ? (
            <div className="flex justify-center py-20">
              <div className="text-center">
                <div className="w-10 h-10 border-2 border-slate-200 border-t-slate-900 rounded-full animate-spin mx-auto mb-4"></div>
                <p className="font-bold text-slate-400">MEMUAT DATA...</p>
              </div>
            </div>
          ) : kandidats.length === 0 ? (
            <div className="flex justify-center py-20">
              <p className="font-bold text-slate-400">
                Belum ada data kandidat
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 md:gap-6">
              {kandidats.map((kandidat) => (
                <div
                  key={kandidat.id}
                  onClick={() => selectKandidat(kandidat)}
                  className={`group relative bg-white border overflow-hidden cursor-pointer transition-all hover:border-slate-900 active:scale-[0.98] hover:shadow-lg ${
                    voteSuccess || isVoting
                      ? "opacity-50 cursor-not-allowed"
                      : "border-slate-200"
                  }`}
                >
                  <div className="aspect-4/5 overflow-hidden bg-slate-100">
                    <img
                      src={kandidat.image_kandidat}
                      alt={kandidat.nama_kandidat}
                      className="w-full h-full object-cover transition-all duration-500 group-hover:scale-105"
                      loading="lazy"
                      onError={(e) => {
                        (e.target as HTMLImageElement).style.display = "none";
                      }}
                    />
                  </div>
                  <div className="p-4 flex items-center justify-between bg-white border-t border-slate-50">
                    <div>
                      <p className="text-[9px] font-bold text-slate-400 uppercase tracking-widest">
                        Nomor Urut {kandidat.nomor_urut}
                      </p>
                      <h3 className="text-xs font-black uppercase line-clamp-2 max-w-100px">
                        {kandidat.nama_kandidat}
                      </h3>
                    </div>
                    <RiInformationLine
                      className="text-slate-300 group-hover:text-slate-900 transition-colors"
                      size={18}
                    />
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </main>

      {/* FOOTER */}
      <footer className="h-14 px-12 border-t border-slate-100 flex items-center justify-center bg-white shrink-0">
        <p className="text-[9px] text-slate-300 font-medium tracking-[0.4em] uppercase">
          Luber Jurdil System Verified
        </p>
      </footer>

      {/* DRAWER PROFIL KANDIDAT */}
      {selectedKandidat && !voteSuccess && !isVoting && (
        <div className="fixed inset-0 z-50 flex justify-end">
          <div
            className="absolute inset-0 bg-slate-900/40 transition-opacity"
            onClick={deselectKandidat}
          />
          <div className="relative w-full max-w-lg bg-white h-full shadow-2xl flex flex-col animate-in slide-in-from-right duration-300">
            <header className="p-6 border-b border-slate-100 flex justify-between items-center bg-white">
              <span className="text-[10px] font-black text-slate-400 uppercase tracking-[0.4em]">
                Profil Lengkap
              </span>
              <button
                onClick={deselectKandidat}
                className="p-2 hover:bg-slate-50 rounded-full transition-colors"
              >
                <RiCloseLine size={24} />
              </button>
            </header>

            <div className="flex-1 overflow-y-auto p-8">
              <div className="flex flex-col items-center mb-10 text-center">
                <div className="w-32 h-40 bg-slate-100 border border-slate-200 mb-6 overflow-hidden rounded-sm">
                  <img
                    src={selectedKandidat.image_kandidat}
                    className="w-full h-full object-cover"
                    alt={selectedKandidat.nama_kandidat}
                    loading="lazy"
                    onError={(e) => {
                      (e.target as HTMLImageElement).style.display = "none";
                    }}
                  />
                </div>
                <div className="inline-block bg-slate-900 text-white px-3 py-1 text-xs font-bold mb-3">
                  Nomor Urut {selectedKandidat.nomor_urut}
                </div>
                <h2 className="text-2xl font-black uppercase tracking-tight">
                  {selectedKandidat.nama_kandidat}
                </h2>
                <div className="w-8 h-1 bg-slate-900 mt-4"></div>
              </div>

              <div className="space-y-8">
                <div className="space-y-3">
                  <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-widest flex items-center gap-2">
                    <div className="w-1 h-4 bg-slate-900"></div>
                    Visi Utama
                  </h4>
                  <p className="text-sm font-medium leading-relaxed text-slate-700 bg-slate-50 p-4 rounded-lg italic">
                    "{selectedKandidat.visi || "Belum ada visi yang diinputkan"}
                    "
                  </p>
                </div>

                <div className="space-y-4">
                  <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-widest flex items-center gap-2">
                    <div className="w-1 h-4 bg-slate-900"></div>
                    Misi Strategis
                  </h4>
                  <ul className="space-y-3">
                    {parseMisi(selectedKandidat.misi).map((item, index) => (
                      <li
                        key={index}
                        className="flex gap-4 p-4 bg-slate-50 border-l-4 border-slate-200 text-xs font-medium text-slate-600 hover:border-slate-900 transition-colors"
                      >
                        <span className="font-black text-slate-400 min-w-24px">
                          {(index + 1).toString().padStart(2, "0")}
                        </span>
                        <span className="flex-1">{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>

            <footer className="p-8 border-t border-slate-100 bg-white">
              <button
                onClick={openConfirmVoteModal}
                disabled={isVoting}
                className="w-full h-16 bg-slate-900 text-white flex items-center justify-center gap-3 hover:bg-slate-800 transition-all active:scale-[0.98] font-bold uppercase tracking-[0.3em] text-sm disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Konfirmasi Pilihan
              </button>
            </footer>
          </div>
        </div>
      )}

      {/* MODAL KONFIRMASI VOTING */}
      {showConfirmVoteModal && selectedKandidat && (
        <div className="fixed inset-0 z-100 flex items-center justify-center p-6">
          <div
            className="absolute inset-0 bg-slate-900/60"
            onClick={closeConfirmVoteModal}
          />
          <div className="relative bg-white w-full max-w-sm p-8 shadow-2xl animate-in zoom-in-95 duration-200">
            <div className="flex flex-col items-center text-center">
              <div className="w-16 h-16 bg-slate-50 flex items-center justify-center rounded-full mb-6">
                <RiQuestionLine size={32} className="text-slate-900" />
              </div>
              <h3 className="text-lg font-black uppercase tracking-tighter mb-2">
                Konfirmasi Voting
              </h3>
              <p className="text-sm text-slate-500 font-medium mb-2">
                Anda akan memilih:
              </p>
              <p className="text-md font-bold text-slate-900 mb-8">
                {selectedKandidat.nama_kandidat}
              </p>
              <div className="grid grid-cols-2 gap-3 w-full">
                <button
                  onClick={closeConfirmVoteModal}
                  disabled={isVoting}
                  className="h-12 border border-slate-200 text-xs font-black uppercase tracking-widest hover:bg-slate-50 transition-colors disabled:opacity-50"
                >
                  Batal
                </button>
                <button
                  onClick={executeVote}
                  disabled={isVoting}
                  className="h-12 bg-slate-900 text-white text-xs font-black uppercase tracking-widest hover:bg-slate-800 transition-colors disabled:opacity-50 flex items-center justify-center gap-2"
                >
                  {isVoting ? (
                    <>
                      <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                      MEMPROSES...
                    </>
                  ) : (
                    "Ya, Vote"
                  )}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* MODAL KONFIRMASI REFRESH DATA */}
      {showRefreshConfirmModal && (
        <div className="fixed inset-0 z-100 flex items-center justify-center p-6">
          <div
            className="absolute inset-0 bg-slate-900/60"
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
                Data kandidat akan diperbarui dari server. Lanjutkan?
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

      {/* MODAL ERROR VOTING - KHUSUS UNTUK TOKEN SUDAH DIGUNAKAN (dengan progress bar) */}
      {voteError.show && voteError.isTokenUsed && (
        <div className="fixed inset-0 z-100 flex items-center justify-center p-6">
          <div className="relative bg-white w-full max-w-sm p-8 shadow-2xl animate-in zoom-in-95 duration-200">
            <div className="flex flex-col items-center text-center">
              <div className="w-16 h-16 bg-red-50 flex items-center justify-center rounded-full mb-6">
                <RiErrorWarningLine size={32} className="text-red-500" />
              </div>
              <h3 className="text-lg font-black uppercase tracking-tighter mb-2">
                Akses Ditolak
              </h3>
              <p className="text-sm text-slate-500 font-medium mb-4">
                {voteError.message}
              </p>
              <p className="text-xs text-slate-400 mb-6">
                Anda akan dialihkan ke halaman login dalam 3 detik...
              </p>

              {/* Progress Bar 3 Detik */}
              <div className="w-full h-1.5 bg-slate-100 rounded-full overflow-hidden">
                <div className="h-full bg-red-500 rounded-full animate-shrink-bar" />
              </div>
            </div>
          </div>
        </div>
      )}

      {/* MODAL ERROR VOTING - ERROR BIASA (tanpa auto logout) */}
      {voteError.show && !voteError.isTokenUsed && (
        <div className="fixed inset-0 z-100 flex items-center justify-center p-6">
          <div
            className="absolute inset-0 bg-slate-900/60"
            onClick={closeVoteError}
          />
          <div className="relative bg-white w-full max-w-sm p-8 shadow-2xl animate-in zoom-in-95 duration-200">
            <div className="flex flex-col items-center text-center">
              <div className="w-16 h-16 bg-red-50 flex items-center justify-center rounded-full mb-6">
                <RiErrorWarningLine size={32} className="text-red-500" />
              </div>
              <h3 className="text-lg font-black uppercase tracking-tighter mb-2">
                Gagal Voting
              </h3>
              <p className="text-sm text-slate-500 font-medium mb-8">
                {voteError.message}
              </p>
              <button
                onClick={closeVoteError}
                className="w-full h-12 bg-slate-900 text-white text-xs font-black uppercase tracking-widest hover:bg-slate-800 transition-colors"
              >
                Tutup
              </button>
            </div>
          </div>
        </div>
      )}

      {/* OVERLAY SUKSES VOTING */}
      {voteSuccess && (
        <div className="fixed inset-0 bg-white z-100 flex flex-col items-center justify-center animate-in fade-in duration-500">
          <div className="text-center flex flex-col items-center">
            <div className="relative">
              <RiCheckboxCircleFill className="text-green-500 w-24 h-24 mb-6 animate-bounce" />
              <div className="absolute inset-0 bg-green-500 rounded-full opacity-20 animate-ping"></div>
            </div>
            <h2 className="text-3xl font-black uppercase italic tracking-tighter">
              Pilihan Terkirim
            </h2>
            <p className="text-slate-400 font-bold text-xs uppercase tracking-widest mt-2">
              Terima kasih atas partisipasi Anda.
            </p>
            <p className="text-slate-300 text-[10px] mt-6">
              Anda akan dialihkan ke halaman login dalam 3 detik...
            </p>

            <div className="w-64 h-1 bg-slate-100 rounded-full overflow-hidden mt-10">
              <div className="h-full bg-slate-900 animate-shrink-bar" />
            </div>
          </div>
        </div>
      )}

      {/* MODAL KONFIRMASI LOGOUT */}
      {showLogoutModal && !voteSuccess && (
        <div className="fixed inset-0 z-100 flex items-center justify-center p-6">
          <div
            className="absolute inset-0 bg-slate-900/60"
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
                Anda harus login kembali untuk memberikan suara.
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

      {/* Animations CSS */}
      <style
        dangerouslySetInnerHTML={{
          __html: `
            @keyframes shrinkBar {
              from { width: 100%; }
              to { width: 0%; }
            }
            .animate-shrink-bar {
              animation: shrinkBar 3s linear forwards;
            }
            @keyframes bounce {
              0%, 100% { transform: translateY(0); }
              50% { transform: translateY(-10px); }
            }
            .animate-bounce {
              animation: bounce 0.8s ease-in-out infinite;
            }
            @keyframes ping {
              75%, 100% { transform: scale(2); opacity: 0; }
            }
            .animate-ping {
              animation: ping 1.5s cubic-bezier(0, 0, 0.2, 1) infinite;
            }
            .line-clamp-2 {
              display: -webkit-box;
              -webkit-line-clamp: 2;
              -webkit-box-orient: vertical;
              overflow: hidden;
            }
          `,
        }}
      />
    </div>
  );
}
