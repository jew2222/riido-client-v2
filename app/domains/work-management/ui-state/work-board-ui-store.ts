import { create } from 'zustand';

export interface WorkBoardUiState {
  selectedWorkIds: string[];
  bulkPanelOpen: boolean;
}

export interface WorkBoardUiActions {
  toggleWorkSelection: (workId: string) => void;
  clearWorkSelection: () => void;
  setBulkPanelOpen: (open: boolean) => void;
  resetWorkBoardUi: () => void;
}

export type WorkBoardUiStore = WorkBoardUiState & WorkBoardUiActions;

const defaultWorkBoardUiState: WorkBoardUiState = {
  selectedWorkIds: [],
  bulkPanelOpen: false,
};

export const useWorkBoardUiStore = create<WorkBoardUiStore>((set) => ({
  ...defaultWorkBoardUiState,
  toggleWorkSelection: (workId) =>
    set((state) => ({
      selectedWorkIds: state.selectedWorkIds.includes(workId)
        ? state.selectedWorkIds.filter((selectedId) => selectedId !== workId)
        : [...state.selectedWorkIds, workId],
    })),
  clearWorkSelection: () => set({ selectedWorkIds: [] }),
  setBulkPanelOpen: (bulkPanelOpen) => set({ bulkPanelOpen }),
  resetWorkBoardUi: () => set(defaultWorkBoardUiState),
}));

export const workBoardUiSelectors = {
  selectedWorkIds: (state: WorkBoardUiStore) => state.selectedWorkIds,
  bulkPanelOpen: (state: WorkBoardUiStore) => state.bulkPanelOpen,
  isWorkSelected: (workId: string) => (state: WorkBoardUiStore) =>
    state.selectedWorkIds.includes(workId),
  toggleWorkSelection: (state: WorkBoardUiStore) => state.toggleWorkSelection,
  clearWorkSelection: (state: WorkBoardUiStore) => state.clearWorkSelection,
  setBulkPanelOpen: (state: WorkBoardUiStore) => state.setBulkPanelOpen,
  resetWorkBoardUi: (state: WorkBoardUiStore) => state.resetWorkBoardUi,
};
