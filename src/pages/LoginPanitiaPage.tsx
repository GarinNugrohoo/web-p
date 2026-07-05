import { useState } from "react";
import { useNavigate, Link } from "react-router";
import {
  RiArrowLeftLine,
  RiAdminLine,
  RiLockPasswordLine,
  RiUserSettingsLine,
  RiErrorWarningLine,
  RiQuestionLine,
  RiMailSendLine,
} from "react-icons/ri";
import { panitiaApi } from "../services/api";

export function LoginPanitiaPage() {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [showForgotModal, setShowForgotModal] = useState(false);
  const [forgotEmail, setForgotEmail] = useState("");
  const [isResetting, setIsResetting] = useState(false);
  const [resetMessage, setResetMessage] = useState<string | null>(null);
  const navigate = useNavigate();

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!username.trim() || !password.trim()) {
      setError("Username dan password harus diisi.");
      return;
    }

    try {
      setIsLoading(true);
      setError(null);

      await panitiaApi.login({
        nama: username.trim(),
        password: password,
      });

      navigate("/admin");
    } catch (err: any) {
      console.error("Login gagal", err);
      const errorMessage =
        err?.response?.data?.message ||
        err?.message ||
        "Username atau password salah.";
      setError(errorMessage);
    } finally {
      setIsLoading(false);
    }
  };

  const handleForgotPassword = async () => {
    if (!forgotEmail.trim()) {
      setResetMessage("Email harus diisi.");
      return;
    }

    try {
      setIsResetting(true);
      setResetMessage(null);

      // Panggil API reset password
      // await panitiaApi.forgotPassword({ email: forgotEmail.trim() });  BELUM DIPERLUKAN

      setResetMessage("Link reset password telah dikirim ke email Anda.");
      setTimeout(() => {
        setShowForgotModal(false);
        setForgotEmail("");
        setResetMessage(null);
      }, 3000);
    } catch (err: any) {
      const errorMsg =
        err?.response?.data?.message ||
        "Gagal mengirim link reset. Silakan coba lagi.";
      setResetMessage(errorMsg);
    } finally {
      setIsResetting(false);
    }
  };

  const openForgotModal = () => {
    setShowForgotModal(true);
    setForgotEmail("");
    setResetMessage(null);
  };

  const closeForgotModal = () => {
    setShowForgotModal(false);
    setForgotEmail("");
    setResetMessage(null);
    setIsResetting(false);
  };

  return (
    <div className="h-screen w-full bg-[#fcfcfc] text-[#1a1a1a] font-sans antialiased overflow-hidden flex flex-col">
      {/* Header Bar - Consistent */}
      <header className="h-16 px-6 md:px-12 border-b border-slate-100 flex items-center justify-between bg-white shrink-0">
        <Link
          to="/"
          className="group flex items-center gap-2 text-slate-400 hover:text-slate-900 transition-colors"
        >
          <RiArrowLeftLine
            className="group-hover:-translate-x-1 transition-transform"
            size={20}
          />
          <span className="text-xs font-bold uppercase tracking-widest">
            Kembali
          </span>
        </Link>
        <div className="flex items-center gap-2">
          <RiAdminLine className="text-slate-900" size={18} />
          <span className="text-[10px] font-black text-slate-900 uppercase tracking-[0.2em]">
            Otoritas Admin
          </span>
        </div>
      </header>

      {/* Main Section */}
      <main className="flex-1 flex flex-col md:grid md:grid-cols-12 gap-0">
        {/* Sisi Kiri: Information */}
        <div className="hidden md:flex md:col-span-5 lg:col-span-4 p-12 bg-[#f8f9fa] flex-col justify-center border-r border-slate-100">
          <div className="space-y-6">
            <div className="w-12 h-12 bg-slate-900 text-white flex items-center justify-center rounded-lg shadow-lg shadow-slate-200">
              <RiUserSettingsLine size={24} />
            </div>
            <div className="space-y-2">
              <h2 className="text-2xl font-black tracking-tight leading-none uppercase">
                Panel <br />{" "}
                <span className="text-slate-400 text-lg">
                  Otorisasi Panitia
                </span>
              </h2>
              <p className="text-sm text-slate-500 leading-relaxed font-medium">
                Gunakan akun resmi untuk mengelola database peserta, kandidat,
                dan parameter sistem lainnya.
              </p>
            </div>
          </div>
        </div>

        {/* Sisi Kanan: Login Form */}
        <div className="md:col-span-7 lg:col-span-8 flex flex-col justify-center items-center p-8 bg-white">
          <div className="w-full max-w-sm">
            {/* Mobile Branding Only */}
            <div className="md:hidden flex flex-col items-center mb-10">
              <RiAdminLine size={40} className="text-slate-900 mb-4" />
              <h1 className="font-black text-2xl uppercase tracking-tighter text-center">
                Login Panitia
              </h1>
            </div>

            <form onSubmit={handleLogin} className="space-y-8">
              {/* Error Banner */}
              {error && (
                <div className="flex items-center gap-3 p-4 bg-red-50 border-l-4 border-red-500 text-red-700 animate-in fade-in slide-in-from-top-1 duration-300">
                  <RiErrorWarningLine size={20} className="shrink-0" />
                  <p className="text-xs font-bold uppercase tracking-wider leading-relaxed">
                    {error}
                  </p>
                </div>
              )}

              {/* Field Username */}
              <div className="space-y-2">
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-[0.3em]">
                  Identitas Pengguna
                </label>
                <input
                  type="text"
                  value={username}
                  onChange={(e) => {
                    setUsername(e.target.value);
                    if (error) setError(null);
                  }}
                  placeholder="Username"
                  className={`w-full h-16 bg-slate-50 border-b-2 px-0 text-lg font-bold tracking-tight focus:outline-none transition-all placeholder:text-slate-200 ${
                    error
                      ? "border-red-400 focus:border-red-500"
                      : "border-slate-200 focus:border-slate-900"
                  }`}
                  required
                  autoFocus
                  disabled={isLoading}
                />
              </div>

              {/* Field Password */}
              <div className="space-y-2">
                <div className="flex justify-between items-end">
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-[0.3em]">
                    Kata Sandi Keamanan
                  </label>
                  <button
                    type="button"
                    onClick={openForgotModal}
                    className="text-[10px] font-bold text-slate-400 hover:text-slate-900 uppercase transition-colors"
                  >
                    Lupa?
                  </button>
                </div>
                <div className="relative flex items-center">
                  <input
                    type="password"
                    value={password}
                    onChange={(e) => {
                      setPassword(e.target.value);
                      if (error) setError(null);
                    }}
                    placeholder="••••••••"
                    className={`w-full h-16 bg-slate-50 border-b-2 px-0 text-lg font-bold tracking-[0.3em] focus:outline-none transition-all placeholder:text-slate-200 ${
                      error
                        ? "border-red-400 focus:border-red-500"
                        : "border-slate-200 focus:border-slate-900"
                    }`}
                    required
                    disabled={isLoading}
                  />
                  <RiLockPasswordLine
                    className="absolute right-0 text-slate-200"
                    size={20}
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={isLoading || !username.trim() || !password.trim()}
                className={`w-full h-16 flex items-center justify-center gap-3 transition-all active:scale-[0.98] shadow-xl ${
                  isLoading
                    ? "bg-slate-400 cursor-not-allowed"
                    : "bg-slate-900 hover:bg-slate-800 shadow-slate-200"
                } text-white`}
              >
                <span className="font-bold uppercase tracking-[0.3em] text-sm">
                  {isLoading ? "Memvalidasi..." : "Masuk Dashboard"}
                </span>
              </button>
            </form>
          </div>
        </div>
      </main>

      {/* Footer - Consistent */}
      <footer className="h-16 px-12 border-t border-slate-100 flex items-center justify-center bg-white shrink-0">
        <p className="text-[9px] text-slate-300 font-medium tracking-[0.4em] uppercase">
          Administrative Portal • Secured by Garin Nugroho
        </p>
      </footer>

      {/* MODAL LUPA PASSWORD */}
      {showForgotModal && (
        <div className="fixed inset-0 z-100 flex items-center justify-center p-6">
          <div
            className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm"
            onClick={closeForgotModal}
          />
          <div className="relative bg-white w-full max-w-sm p-8 shadow-2xl animate-in zoom-in-95 duration-200">
            <div className="flex flex-col items-center text-center">
              <div className="w-16 h-16 bg-slate-50 flex items-center justify-center rounded-full mb-6">
                <RiQuestionLine size={32} className="text-slate-900" />
              </div>
              <h3 className="text-lg font-black uppercase tracking-tighter mb-2">
                Reset Password
              </h3>
              <p className="text-sm text-slate-500 font-medium mb-6">
                Masukkan email terdaftar Anda. Kami akan mengirimkan link reset
                password.
              </p>

              {/* Input Email */}
              <div className="w-full mb-6">
                <input
                  type="email"
                  value={forgotEmail}
                  onChange={(e) => setForgotEmail(e.target.value)}
                  placeholder="Email terdaftar"
                  className="w-full h-12 bg-slate-50 border-b-2 border-slate-200 px-3 text-sm font-medium focus:outline-none focus:border-slate-900 transition-all"
                  disabled={isResetting}
                />
              </div>

              {/* Reset Message */}
              {resetMessage && (
                <div
                  className={`w-full mb-4 p-3 rounded-lg text-xs font-medium text-center ${
                    resetMessage.includes("telah dikirim")
                      ? "bg-green-50 text-green-700 border-l-4 border-green-500"
                      : "bg-red-50 text-red-700 border-l-4 border-red-500"
                  }`}
                >
                  {resetMessage}
                </div>
              )}

              <div className="grid grid-cols-2 gap-3 w-full">
                <button
                  onClick={closeForgotModal}
                  disabled={isResetting}
                  className="h-12 border border-slate-200 text-xs font-black uppercase tracking-widest hover:bg-slate-50 transition-colors disabled:opacity-50"
                >
                  Batal
                </button>
                <button
                  onClick={handleForgotPassword}
                  disabled={isResetting || !forgotEmail.trim()}
                  className="h-12 bg-slate-900 text-white text-xs font-black uppercase tracking-widest hover:bg-slate-800 transition-colors disabled:opacity-50 flex items-center justify-center gap-2"
                >
                  {isResetting ? (
                    <>
                      <div className="w-3 h-3 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                      MENGIRIM...
                    </>
                  ) : (
                    <>
                      <RiMailSendLine size={14} />
                      Kirim Link
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
