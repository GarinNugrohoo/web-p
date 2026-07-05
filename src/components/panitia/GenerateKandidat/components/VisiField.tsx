interface VisiFieldProps {
  value: string;
  onChange: (value: string) => void;
}

export function VisiField({ value, onChange }: VisiFieldProps) {
  return (
    <div className="space-y-2">
      <label className="text-[11px] font-mono font-bold text-slate-500 uppercase tracking-wider block">
        VISI
      </label>
      <textarea
        rows={3}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder="Masukkan visi kandidat"
        className="w-full border-2 border-slate-800 px-3 py-2 font-mono text-sm focus:outline-none focus:bg-slate-50 transition-all resize-none"
        required
      />
    </div>
  );
}
