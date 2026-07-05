import { RiUserAddLine } from "react-icons/ri";

export function FormHeader() {
  return (
    <div className="border-b-2 border-slate-800 pb-4">
      <h3 className="text-2xl font-mono font-black uppercase tracking-tighter">
        GENERATE KANDIDAT
      </h3>
      <p className="text-xs font-mono text-slate-400 mt-1 uppercase">
        G-VOTE Candidate Management System // Tambah kandidat baru
      </p>
    </div>
  );
}

export function PanelHeader() {
  return (
    <div className="border-b-2 border-slate-800 bg-slate-100 px-5 py-3">
      <h2 className="text-sm font-mono font-black uppercase tracking-wider flex items-center gap-2">
        <RiUserAddLine size={18} />
        CONTROL PANEL // INPUT KANDIDAT
      </h2>
    </div>
  );
}
