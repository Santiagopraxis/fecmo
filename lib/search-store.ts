"use client";

import { create } from "zustand";

type SearchState = {
  open: boolean;
  initialQuery: string;
  openSearch: (query?: string) => void;
  closeSearch: () => void;
};

export const useSearchStore = create<SearchState>()((set) => ({
  open: false,
  initialQuery: "",
  openSearch: (query = "") => set({ open: true, initialQuery: query }),
  closeSearch: () => set({ open: false }),
}));
