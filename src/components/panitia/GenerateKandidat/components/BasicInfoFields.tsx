interface BasicInfoFieldsProps {
  nomorUrut: string;
  setNomorUrut: (value: string) => void;
  namaKandidat: string;
  setNamaKandidat: (value: string) => void;
  username: string;
  setUsername: (value: string) => void;
  password: string;
  setPassword: (value: string) => void;
}

export function BasicInfoFields({
  nomorUrut,
  setNomorUrut,
  namaKandidat,
  setNamaKandidat,
  username,
  setUsername,
  password,
  setPassword,
}: BasicInfoFieldsProps) {
  return (
    <>
      <div className="grid md:grid-cols-2 gap-6">
        <div className="space-y-2">
          <label className="text-[11px] font-mono font-bold text-slate-500 uppercase tracking-wider block">
            NOMOR URUT
          </label>
          <input
            type="number"
            min={1}
            value={nomorUrut}
            onChange={(e) => setNomorUrut(e.target.value)}
            placeholder="Contoh: 1"
            className="w-full h-12 border-2 border-slate-800 px-3 font-mono font-bold focus:outline-none focus:bg-slate-50 transition-all"
            required
          />
        </div>

        <div className="space-y-2">
          <label className="text-[11px] font-mono font-bold text-slate-500 uppercase tracking-wider block">
            NAMA KANDIDAT
          </label>
          <input
            type="text"
            value={namaKandidat}
            onChange={(e) => setNamaKandidat(e.target.value)}
            placeholder="Contoh: Pasangan Calon A & B"
            className="w-full h-12 border-2 border-slate-800 px-3 font-mono focus:outline-none focus:bg-slate-50 transition-all"
            required
          />
        </div>
      </div>

      <div className="grid md:grid-cols-2 gap-6">
        <div className="space-y-2">
          <label className="text-[11px] font-mono font-bold text-slate-500 uppercase tracking-wider block">
            USERNAME
          </label>
          <input
            type="text"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            placeholder="Username untuk login kandidat"
            className="w-full h-12 border-2 border-slate-800 px-3 font-mono focus:outline-none focus:bg-slate-50 transition-all"
            required
          />
        </div>

        <div className="space-y-2">
          <label className="text-[11px] font-mono font-bold text-slate-500 uppercase tracking-wider block">
            PASSWORD
          </label>
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Password untuk login kandidat"
            className="w-full h-12 border-2 border-slate-800 px-3 font-mono focus:outline-none focus:bg-slate-50 transition-all"
            required
          />
        </div>
      </div>
    </>
  );
}
