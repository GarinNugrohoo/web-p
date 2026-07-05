import { useState } from "react";
import { useNavigate, Link } from "react-router";
import {
  RiArrowLeftLine,
  RiUserVoiceLine,
  RiLockPasswordLine,
  RiUserStarLine,
  RiErrorWarningLine,
} from "react-icons/ri";
import { kandidatApi } from "../services/api";

export function LoginKandidatPage() {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const navigate = useNavigate();

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (username.trim() && password.trim()) {
      setIsLoading(true);
      setError(null);
      try {
        await kandidatApi.login({
          username: username,
          password: password,
        });
        navigate("/dashboard-kandidat");
      } catch (err: any) {
        const message = err.response?.data?.message || "kesalahan server";
        setError(message);
      } finally {
        setIsLoading(false);
      }
    }
  };

  return (
    <div className="h-screen w-full bg-[#fcfcfc] text-[#1a1a1a] font-sans antialiased overflow-hidden flex flex-col">
      {/* Header Bar */}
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
          <RiUserStarLine className="text-slate-900" size={18} />
          <span className="text-[10px] font-black text-slate-900 uppercase tracking-[0.2em]">
            Akses Kandidat
          </span>
        </div>
      </header>

      {/* Main Section */}
      <main className="flex-1 flex flex-col md:grid md:grid-cols-12 gap-0">
        <div className="hidden md:flex md:col-span-5 lg:col-span-4 p-12 bg-[#f8f9fa] flex-col justify-center border-r border-slate-100">
          <div className="space-y-6">
            <div className="w-12 h-12 bg-slate-900 text-white flex items-center justify-center rounded-lg shadow-lg shadow-slate-200">
              <RiUserVoiceLine size={24} />
            </div>
            <div className="space-y-2">
              <h2 className="text-2xl font-black tracking-tight leading-none uppercase">
                Portal <br />{" "}
                <span className="text-slate-400 text-lg">Profil Kandidat</span>
              </h2>
              <p className="text-sm text-slate-500 leading-relaxed font-medium">
                Masuk untuk memperbarui profil, mengunggah foto terbaru, serta
                menyunting visi dan misi kampanye Anda.
              </p>
            </div>
          </div>
        </div>

        {/* Sisi Kanan: Form Login */}
        <div className="md:col-span-7 lg:col-span-8 flex flex-col justify-center items-center p-8 bg-white">
          <div className="w-full max-w-sm">
            {/* Mobile Branding Only */}
            <div className="md:hidden flex flex-col items-center mb-10">
              <RiUserVoiceLine size={40} className="text-slate-900 mb-4" />
              <h1 className="font-black text-2xl uppercase tracking-tighter text-center">
                Login Kandidat
              </h1>
            </div>

            <form onSubmit={handleLogin} className="space-y-8">
              {/* --- UI FEEDBACK ERROR --- */}
              {error && (
                <div className="flex items-center gap-3 p-4 bg-red-50 border-l-4 border-red-500 text-red-700 animate-in fade-in slide-in-from-top-1 duration-300">
                  <RiErrorWarningLine size={20} className="shrink-0" />
                  <p className="text-xs font-bold uppercase tracking-wider leading-relaxed">
                    {error}
                  </p>
                </div>
              )}
              {/* Identitas Kandidat (Username) */}
              <div className="space-y-2">
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-[0.3em]">
                  Identitas Kandidat
                </label>
                <input
                  type="text"
                  value={username}
                  onChange={(e) => {
                    setUsername(e.target.value);
                    if (error) setError(null);
                  }}
                  placeholder="ID Kandidat / Username"
                  className={`w-full h-16 bg-slate-50 border-b-2 px-0 text-xl font-bold tracking-[0.2em] focus:outline-none transition-all placeholder:text-slate-200 placeholder:tracking-normal ${
                    error
                      ? "border-red-400 focus:border-red-500"
                      : "border-slate-200 focus:border-slate-900"
                  }`}
                  required
                  autoFocus
                  disabled={isLoading}
                />
              </div>

              {/* Password */}
              <div className="space-y-2">
                <div className="flex justify-between items-end">
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-[0.3em]">
                    Kunci Otorisasi
                  </label>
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
                    className={`w-full h-16 bg-slate-50 border-b-2 px-0 text-xl font-bold tracking-[0.2em] focus:outline-none transition-all placeholder:text-slate-200 placeholder:tracking-normal ${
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
                  {isLoading ? "Memvalidasi..." : "Masuk Portal Kandidat"}
                </span>
              </button>
            </form>
          </div>
        </div>
      </main>

      {/* Footer Identity */}
      <footer className="h-16 px-12 border-t border-slate-100 flex items-center justify-center bg-white shrink-0">
        <p className="text-[9px] text-slate-300 font-medium tracking-[0.4em] uppercase">
          Kandidat Verification Portal • Verified by Garin Nugroho
        </p>
      </footer>
    </div>
  );
}
