// src/pages/panitia/DashboardpanitiaPage.tsx
import { useState, useEffect } from "react";
import { useNavigate } from "react-router";
import { Sidebar } from "../components/panitia/sideBar";
import { DataPeserta } from "../components/panitia/DataPeserta/index";
import { GenerateKode } from "../components/panitia/GenerateKode/index";
import { DataKandidat } from "../components/panitia/DataKandidat";
import { GenerateKandidat } from "../components/panitia/GenerateKandidat";

// Daftar menu yang valid
const VALID_MENUS = [
  "peserta",
  "generate-kode",
  "kandidat",
  "generate-kandidat",
  "statistik",
  "pengaturan",
] as const;

type ValidMenu = (typeof VALID_MENUS)[number];

export function PanitiaDashboardPage() {
  // State untuk menu aktif dengan mengambil dari localStorage
  const [activeMenu, setActiveMenu] = useState<ValidMenu>(() => {
    try {
      const savedMenu = localStorage.getItem("activeMenu_panitia");
      if (savedMenu && VALID_MENUS.includes(savedMenu as ValidMenu)) {
        return savedMenu as ValidMenu;
      }
    } catch (error) {
      console.error("Failed to load menu from localStorage:", error);
    }
    return "peserta"; // default menu
  });

  const navigate = useNavigate();

  // Simpan ke localStorage setiap kali activeMenu berubah
  useEffect(() => {
    try {
      localStorage.setItem("activeMenu_panitia", activeMenu);
    } catch (error) {
      console.error("Failed to save menu to localStorage:", error);
    }
  }, [activeMenu]);

  const handleLogout = () => {
    // Hapus menu yang tersimpan saat logout
    localStorage.removeItem("activeMenu_panitia");
    localStorage.removeItem("access_token_panitia");
    navigate("/login-panitia");
  };

  const handleMenuChange = (menuId: string) => {
    if (VALID_MENUS.includes(menuId as ValidMenu)) {
      setActiveMenu(menuId as ValidMenu);
    }
  };

  const renderContent = () => {
    switch (activeMenu) {
      case "peserta":
        return <DataPeserta />;
      case "generate-kode":
        return <GenerateKode />;
      case "kandidat":
        return <DataKandidat />;
      case "generate-kandidat":
        return <GenerateKandidat />;
      case "statistik":
        return (
          <div className="flex items-center justify-center py-20">
            <p className="text-slate-400 font-mono text-sm">
              📊 FITUR STATISTIK SEDANG DALAM PENGEMBANGAN
            </p>
          </div>
        );
      case "pengaturan":
        return (
          <div className="flex items-center justify-center py-20">
            <p className="text-slate-400 font-mono text-sm">
              ⚙️ FITUR PENGATURAN SEDANG DALAM PENGEMBANGAN
            </p>
          </div>
        );
      default:
        return <DataPeserta />;
    }
  };

  return (
    <div className="h-screen w-full bg-[#f8f9fa] text-[#1a1a1a] font-sans antialiased overflow-hidden flex flex-col">
      <div className="flex-1 flex overflow-hidden">
        <Sidebar
          activeMenu={activeMenu}
          onMenuChange={handleMenuChange}
          onLogout={handleLogout}
        />

        <main className="flex-1 overflow-y-auto p-6 md:p-8">
          <div className="max-w-7xl mx-auto">{renderContent()}</div>
        </main>
      </div>
    </div>
  );
}
