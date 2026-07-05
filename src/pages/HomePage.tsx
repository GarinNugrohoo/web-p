import { useNavigate } from "react-router";
import {
  RiFingerprint2Line,
  RiShieldFlashLine,
  RiUserSettingsLine,
  RiGroupLine,
  RiGithubFill,
  RiInstagramLine,
} from "react-icons/ri";
import LogoGVote from "../../public/logo.png";

export function HomePage() {
  const navigate = useNavigate();

  const handleNavigation = (path: any) => {
    navigate(path);
  };

  return (
    <div className="h-screen w-full bg-[#fcfcfc] text-[#1a1a1a] font-sans antialiased overflow-hidden flex flex-col">
      {/* Top Bar - Identity */}
      <header className="h-16 px-6 md:px-12 border-b border-slate-100 flex items-center justify-between bg-white shrink-0">
        <div className="flex items-center gap-4">
          <div className="w-10 h-10 flex items-center justify-center">
            <img
              src={LogoGVote}
              alt="G-Vote Logo"
              className="w-full h-full object-contain"
            />
          </div>

          <div className="w-1px h-6 bg-slate-200 hidden sm:block"></div>

          <span className="font-black tracking-tighter text-lg uppercase italic">
            G-Vote <span className="text-slate-400 font-medium">v.1</span>
          </span>
        </div>

        <div className="text-[10px] font-bold text-slate-400 tracking-[0.2em] uppercase hidden md:block">
          Integritas Luber Jurdil
        </div>
      </header>

      {/* Main Content Area - Fixed Grid */}
      <main className="flex-1 flex flex-col md:grid md:grid-cols-12 gap-0 overflow-hidden">
        <div className="md:col-span-6 lg:col-span-7 p-8 md:p-16 flex flex-col justify-center space-y-8 bg-[#f8f9fa]">
          <div className="space-y-4">
            <h1 className="text-4xl md:text-5xl lg:text-6xl font-black tracking-tight leading-[0.9]">
              SISTEM VOTING <br />
              <span className="text-slate-300 uppercase">BERBASIS ANONIM.</span>
            </h1>
            <p className="text-slate-500 text-base md:text-lg max-w-md font-medium leading-snug">
              Menjamin kerahasiaan pilihan melalui enkripsi satu arah. Cepat,
              akurat, dan profesional.
            </p>
          </div>

          <div className="flex flex-wrap gap-6 border-t border-slate-200 pt-8">
            <div className="flex items-center gap-2">
              <RiShieldFlashLine className="text-slate-900" size={18} />
              <span className="text-xs font-bold uppercase tracking-widest text-slate-600">
                Anonimitas Total
              </span>
            </div>
            <div className="flex items-center gap-2">
              <RiFingerprint2Line className="text-slate-900" size={18} />
              <span className="text-xs font-bold uppercase tracking-widest text-slate-600">
                Validasi Enkripsi
              </span>
            </div>
          </div>
        </div>

        {/* Sisi Kanan: Action Portal */}
        <div className="md:col-span-6 lg:col-span-5 bg-white border-l border-slate-100 p-8 md:p-12 flex flex-col justify-center">
          <div className="w-full max-w-md mx-auto space-y-3">
            <p className="text-[10px] font-black text-slate-400 uppercase tracking-[0.3em] mb-6 block text-center md:text-left">
              Otorisasi Akses
            </p>

            <button
              onClick={() => handleNavigation("/login-peserta")}
              className="no-preview group w-full h-16 bg-slate-900 text-white flex items-center px-8 justify-between hover:bg-slate-800 transition-all active:scale-[0.98]"
            >
              <span className="font-bold uppercase tracking-widest text-sm">
                Masuk Peserta
              </span>
              <span className="opacity-30 group-hover:opacity-100 transition-opacity font-mono">
                01
              </span>
            </button>

            <button
              onClick={() => handleNavigation("/login-panitia")}
              className="no-preview group w-full h-16 bg-white text-slate-900 border border-slate-900 flex items-center px-8 justify-between hover:bg-slate-50 transition-all active:scale-[0.98]"
            >
              <span className="font-bold uppercase tracking-widest text-sm text-slate-600 flex items-center gap-3">
                <RiUserSettingsLine size={18} /> Panel Panitia
              </span>
              <span className="opacity-20 font-mono">02</span>
            </button>

            <button
              onClick={() => handleNavigation("/login-kandidat")}
              className="no-preview group w-full h-16 bg-white text-slate-400 border border-slate-100 flex items-center px-8 justify-between hover:border-slate-900 hover:text-slate-900 transition-all active:scale-[0.98]"
            >
              <span className="font-bold uppercase tracking-widest text-[11px] flex items-center gap-3">
                <RiGroupLine size={18} /> Akses Kandidat
              </span>
              <span className="opacity-10 group-hover:opacity-40 tracking-tighter italic">
                Auth Required
              </span>
            </button>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="h-20 px-6 md:px-12 border-t border-slate-100 flex items-center justify-between bg-white shrink-0">
        <div className="flex flex-col">
          <span className="text-[9px] font-bold text-slate-400 uppercase tracking-widest leading-none">
            Dev / Architect
          </span>
          <span className="text-sm font-black text-slate-900 tracking-tight uppercase">
            Garin Nugroho
          </span>
        </div>

        <div className="flex gap-4">
          <a
            href="https://github.com/GarinNugrohoo"
            target="_blank"
            rel="noopener noreferrer"
            className="text-slate-300 hover:text-slate-900 transition-colors"
          >
            <RiGithubFill size={20} />
          </a>
          <a
            href="https://instagram.com/garinnugroho44"
            target="_blank"
            rel="noopener noreferrer"
            className="text-slate-300 hover:text-slate-900 transition-colors"
          >
            <RiInstagramLine size={20} />
          </a>
        </div>
      </footer>
    </div>
  );
}
