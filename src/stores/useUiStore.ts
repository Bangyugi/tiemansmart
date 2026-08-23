import { create } from "zustand";

export type ManagementViewType = "orders" | "wallet" | "plans" | null;

interface UiState {
  isCartOpen: boolean;
  activeManagementView: ManagementViewType;
  isAiChatOpen: boolean;
  searchQuery: string;
  categoryFilter: string;

  // Actions
  setCartOpen: (open: boolean) => void;
  setActiveManagementView: (view: ManagementViewType) => void;
  setAiChatOpen: (open: boolean) => void;
  setSearchQuery: (query: string) => void;
  setCategoryFilter: (category: string) => void;
}

export const useUiStore = create<UiState>((set) => ({
  isCartOpen: false,
  activeManagementView: null,
  isAiChatOpen: false,
  searchQuery: "",
  categoryFilter: "all",

  setCartOpen: (open) => set({ isCartOpen: open }),
  setActiveManagementView: (view) => set({ activeManagementView: view }),
  setAiChatOpen: (open) => set({ isAiChatOpen: open }),
  setSearchQuery: (query) => set({ searchQuery: query }),
  setCategoryFilter: (category) => set({ categoryFilter: category }),
}));
