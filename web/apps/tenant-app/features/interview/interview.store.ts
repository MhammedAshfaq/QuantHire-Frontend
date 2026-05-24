import { create } from "zustand";

interface InterviewUIState {
  selectedStatus: string | null;
  searchQuery: string;
  isCreateModalOpen: boolean;
  setSelectedStatus: (status: string | null) => void;
  setSearchQuery: (query: string) => void;
  toggleCreateModal: () => void;
}

export const useInterviewUIStore = create<InterviewUIState>((set) => ({
  selectedStatus: null,
  searchQuery: "",
  isCreateModalOpen: false,

  setSelectedStatus: (status) => set({ selectedStatus: status }),
  setSearchQuery: (query) => set({ searchQuery: query }),
  toggleCreateModal: () => set((s) => ({ isCreateModalOpen: !s.isCreateModalOpen })),
}));