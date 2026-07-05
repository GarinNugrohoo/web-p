import { useState, useMemo, useEffect, useRef } from "react";
import type { Peserta } from "../types";
import { ITEMS_PER_PAGE } from "../constants";

export const usePagination = (data: Peserta[]) => {
  const [searchTerm, setSearchTerm] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [selectedItems, setSelectedItems] = useState<number[]>([]);
  const prevSearchTermRef = useRef("");

  const sortedData = useMemo(
    () =>
      [...data].sort(
        (a, b) =>
          new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
      ),
    [data],
  );

  const filteredData = useMemo(() => {
    if (!searchTerm) return sortedData;
    return sortedData.filter((p) =>
      p.kode_peserta.toLowerCase().includes(searchTerm.toLowerCase()),
    );
  }, [sortedData, searchTerm]);

  const currentPageData = useMemo(() => {
    const start = (currentPage - 1) * ITEMS_PER_PAGE;
    return filteredData.slice(start, start + ITEMS_PER_PAGE);
  }, [filteredData, currentPage]);

  const totalData = filteredData.length;
  const totalPages = Math.max(1, Math.ceil(totalData / ITEMS_PER_PAGE));

  useEffect(() => {
    if (searchTerm !== prevSearchTermRef.current) {
      setCurrentPage(1);
      prevSearchTermRef.current = searchTerm;
    }
  }, [searchTerm]);

  useEffect(() => {
    if (currentPage > totalPages) setCurrentPage(totalPages);
  }, [totalPages, currentPage]);

  const handlePageChange = (newPage: number) => {
    if (newPage >= 1 && newPage <= totalPages) {
      setCurrentPage(newPage);
      setSelectedItems([]);
    }
  };

  const handleSelectAll = () => {
    if (selectedItems.length === currentPageData.length) {
      setSelectedItems([]);
    } else {
      setSelectedItems(currentPageData.map((p) => p.id));
    }
  };

  const handleSelectItem = (id: number) => {
    setSelectedItems((prev) =>
      prev.includes(id) ? prev.filter((i) => i !== id) : [...prev, id],
    );
  };

  return {
    searchTerm,
    setSearchTerm,
    currentPage,
    currentPageData,
    totalData,
    totalPages,
    selectedItems,
    setSelectedItems,
    handlePageChange,
    handleSelectAll,
    handleSelectItem,
  };
};
