// src/components/panitia/Sidebar.tsx
import { useState } from "react";
import {
  RiUserLine,
  RiUserAddLine,
  RiTeamLine,
  RiAddCircleLine,
  RiBarChartLine,
  RiSettings4Line,
  RiLogoutCircleLine,
  RiMenuLine,
  RiCloseLine,
} from "react-icons/ri";

interface MenuItem {
  id: string;
  label: string;
  icon: React.ReactNode;
}

const menuItems: MenuItem[] = [
  { id: "peserta", label: "Data Peserta", icon: <RiUserLine size={18} /> },
  {
    id: "generate-kode",
    label: "Generate Kode",
    icon: <RiUserAddLine size={18} />,
  },
  { id: "kandidat", label: "Data Kandidat", icon: <RiTeamLine size={18} /> },
  {
    id: "generate-kandidat",
    label: "Generate Kandidat",
    icon: <RiAddCircleLine size={18} />,
  },
  { id: "statistik", label: "Statistik", icon: <RiBarChartLine size={18} /> },
  {
    id: "pengaturan",
    label: "Pengaturan",
    icon: <RiSettings4Line size={18} />,
  },
];

interface SidebarProps {
  activeMenu: string;
  onMenuChange: (menuId: string) => void;
  onLogout: () => void;
}

export function Sidebar({ activeMenu, onMenuChange, onLogout }: SidebarProps) {
  const [isMobileOpen, setIsMobileOpen] = useState(false);

  const toggleMobile = () => setIsMobileOpen(!isMobileOpen);
  const closeMobile = () => setIsMobileOpen(false);

  const SidebarContent = () => (
    <div className="flex flex-col h-full bg-white">
      {/* Logo/Brand - Industrial Style */}
      <div className="border-b-2 border-slate-800 px-6 py-5">
        <div className="flex items-center gap-2">
          <div className="w-2 h-6 bg-slate-900"></div>
          <div className="space-y-1">
            <span className="font-mono font-black tracking-tighter text-sm uppercase block">
              PANITIA PANEL
            </span>
            <p className="text-[9px] font-mono text-slate-400 uppercase tracking-wider">
              G-Vote SYSTEM v1.0
            </p>
          </div>
        </div>
      </div>

      {/* Navigation - Industrial Menu */}
      <nav className="flex-1 py-6 px-4 space-y-2">
        {menuItems.map((item) => (
          <button
            key={item.id}
            onClick={() => {
              onMenuChange(item.id);
              closeMobile();
            }}
            className={`w-full flex items-center gap-3 px-4 py-3 transition-all text-left border-l-2 ${
              activeMenu === item.id
                ? "bg-slate-50 text-slate-900 border-l-slate-900"
                : "text-slate-500 border-l-transparent hover:border-l-slate-400 hover:text-slate-700"
            }`}
          >
            <span className="shrink-0">{item.icon}</span>
            <span className="text-[11px] font-mono font-bold uppercase tracking-wider flex-1">
              {item.label}
            </span>
            {activeMenu === item.id && (
              <span className="text-[8px] font-mono text-slate-400">
                [ACTIVE]
              </span>
            )}
          </button>
        ))}
      </nav>

      {/* System Status - Industrial */}
      <div className="px-4 py-3 border-t border-slate-200">
        <div className="bg-slate-50 p-3 border-l-2 border-slate-800">
          <p className="text-[8px] font-mono text-slate-400 uppercase tracking-wider">
            SYSTEM STATUS
          </p>
          <div className="flex items-center gap-2 mt-1">
            <div className="w-1.5 h-1.5 bg-green-500"></div>
            <p className="text-[9px] font-mono text-slate-600">ONLINE</p>
          </div>
        </div>
      </div>

      {/* Footer Logout - Industrial Button */}
      <div className="p-4 border-t-2 border-slate-800">
        <button
          onClick={onLogout}
          className="w-full flex items-center gap-3 px-4 py-3 border border-slate-300 text-slate-700 hover:border-red-500 hover:text-red-500 transition-all group"
        >
          <RiLogoutCircleLine size={18} />
          <span className="text-[11px] font-mono font-bold uppercase tracking-wider flex-1 text-left">
            Keluar
          </span>
          <span className="text-[8px] font-mono text-slate-400 group-hover:text-red-500">
            [EXIT]
          </span>
        </button>
      </div>
    </div>
  );

  return (
    <>
      {/* Mobile Toggle Button - Industrial */}
      <button
        onClick={toggleMobile}
        className="fixed bottom-6 right-6 z-50 lg:hidden bg-slate-900 text-white border border-slate-800 p-3 shadow-lg transition-all hover:bg-slate-800"
      >
        {isMobileOpen ? <RiCloseLine size={20} /> : <RiMenuLine size={20} />}
      </button>

      {/* Mobile Sidebar - Industrial */}
      {isMobileOpen && (
        <>
          <div
            className="fixed inset-0 bg-slate-900/50 z-40 lg:hidden"
            onClick={closeMobile}
          />
          <div className="fixed left-0 top-0 bottom-0 w-80 bg-white border-r-2 border-slate-800 z-50 shadow-2xl lg:hidden animate-in slide-in-from-left duration-300">
            <SidebarContent />
          </div>
        </>
      )}

      {/* Desktop Sidebar - Industrial */}
      <div className="hidden lg:flex lg:w-80 bg-white border-r-2 border-slate-800 flex-col shrink-0 overflow-y-auto">
        <SidebarContent />
      </div>
    </>
  );
}
