// src/components/admin/Header.tsx
import { RiAdminLine, RiNotificationLine } from "react-icons/ri";

interface HeaderProps {
  title: string;
  subtitle?: string;
}

export function Header({ title, subtitle }: HeaderProps) {
  return (
    <header className="h-16 px-6 md:px-8 border-b border-slate-100 flex items-center justify-between bg-white shrink-0">
      <div className="flex items-center gap-3">
        <div className="w-1.5 h-5 bg-slate-900 rounded-full"></div>
        <div>
          <h2 className="font-black tracking-tighter text-sm uppercase">
            {title}
          </h2>
          {subtitle && (
            <p className="text-[9px] text-slate-400 uppercase tracking-widest">
              {subtitle}
            </p>
          )}
        </div>
      </div>
      <div className="flex items-center gap-2">
        <button className="text-slate-400 hover:text-slate-900 transition-colors p-2">
          <RiNotificationLine size={20} />
        </button>
        <div className="flex items-center gap-2 pl-2 border-l border-slate-100">
          <RiAdminLine className="text-slate-900" size={18} />
          <span className="text-[10px] font-black text-slate-900 uppercase tracking-[0.2em]">
            Administrator
          </span>
        </div>
      </div>
    </header>
  );
}
