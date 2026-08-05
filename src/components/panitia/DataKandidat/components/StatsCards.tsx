interface StatsCardsProps {
  stats: {
    totalKandidat: number;
    totalPemilih: number;
    rataRata: number;
    suaraTerbanyak: number;
  };
}

const STATS_LABELS = [
  { key: "totalKandidat", label: "TOTAL KANDIDAT" },
  { key: "totalPemilih", label: "TOTAL SUARA" },
  { key: "rataRata", label: "RATA-RATA" },
  { key: "suaraTerbanyak", label: "SUARA TERBANYAK" },
];

export function StatsCards({ stats }: StatsCardsProps) {
  return (
    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
      {STATS_LABELS.map(({ key, label }) => (
        <div key={key} className="border-2 border-slate-800 bg-white p-4">
          <p className="text-[9px] font-mono font-black text-slate-500 uppercase tracking-wider">
            {label}
          </p>
          <p className="text-3xl font-mono font-black text-slate-900 mt-1">
            {stats[key as keyof typeof stats]}
          </p>
        </div>
      ))}
    </div>
  );
}
