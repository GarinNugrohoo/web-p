import type { Kandidat } from "../types";

export const calculatePercentage = (value: number, total: number): number => {
  return total > 0 ? (value / total) * 100 : 0;
};

export const getStats = (kandidats: Kandidat[]) => {
  const totalPemilih = kandidats.reduce((sum, k) => sum + (k.pemilih || 0), 0);
  return {
    totalKandidat: kandidats.length,
    totalPemilih,
    rataRata: kandidats.length
      ? Math.round(totalPemilih / kandidats.length)
      : 0,
    suaraTerbanyak: kandidats.length
      ? Math.max(...kandidats.map((k) => k.pemilih || 0), 0)
      : 0,
  };
};

export const filterKandidat = (
  kandidats: Kandidat[],
  searchTerm: string,
): Kandidat[] => {
  if (!searchTerm.trim()) return kandidats;
  return kandidats.filter(
    (k) =>
      k.nama_kandidat.toLowerCase().includes(searchTerm.toLowerCase()) ||
      k.nomor_urut.toString().includes(searchTerm),
  );
};
