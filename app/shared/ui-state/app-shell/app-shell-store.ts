import { create } from "zustand";

export type AppShellDensity = "comfortable" | "compact";

export interface AppShellUiPreferences {
  sidebarCollapsed: boolean;
  density: AppShellDensity;
}

export interface AppShellUiState extends AppShellUiPreferences {
  setSidebarCollapsed: (collapsed: boolean) => void;
  setDensity: (density: AppShellDensity) => void;
  applyPreferencesSnapshot: (preferences: AppShellUiPreferences) => void;
  resetPreferences: () => void;
}

export const defaultAppShellUiPreferences: Readonly<AppShellUiPreferences> = {
  sidebarCollapsed: false,
  density: "comfortable",
};

export const useAppShellUiStore = create<AppShellUiState>((set) => ({
  ...defaultAppShellUiPreferences,
  setSidebarCollapsed: (sidebarCollapsed) => set({ sidebarCollapsed }),
  setDensity: (density) => set({ density }),
  applyPreferencesSnapshot: (preferences) => set(preferences),
  resetPreferences: () => set(defaultAppShellUiPreferences),
}));

export function selectAppShellUiPreferences(
  state: AppShellUiState,
): AppShellUiPreferences {
  return {
    sidebarCollapsed: state.sidebarCollapsed,
    density: state.density,
  };
}

export const appShellUiSelectors = {
  sidebarCollapsed: (state: AppShellUiState) => state.sidebarCollapsed,
  density: (state: AppShellUiState) => state.density,
  setSidebarCollapsed: (state: AppShellUiState) => state.setSidebarCollapsed,
  setDensity: (state: AppShellUiState) => state.setDensity,
  resetPreferences: (state: AppShellUiState) => state.resetPreferences,
};
