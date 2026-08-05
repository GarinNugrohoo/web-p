import { useState, useMemo } from "react";
import type { Kandidat } from "../types";
import { filterKandidat } from "../utils/helpers";

export const useSearchFilter = (kandidats: Kandidat[]) => {
  const [searchTerm, setSearchTerm] = useState("");

  const filteredKandidats = useMemo(() => {
    return filterKandidat(kandidats, searchTerm);
  }, [kandidats, searchTerm]);

  return { searchTerm, setSearchTerm, filteredKandidats };
};
