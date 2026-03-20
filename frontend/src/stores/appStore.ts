import { create } from "zustand";

type ViewState = "home" | "chat" | "standalone" | "dashboard";
type ArtifactType = "quiz" | "notes" | "lesson" | "flashcards" | null;
type ModeId = "qa" | "quiz" | "notes" | "flashcards" | "lesson" | "research" | "prep";

interface ToastItem {
  id: number;
  message: string;
  type: "success" | "error" | "info";
}

interface AppState {
  currentView: ViewState;
  sidebarCollapsed: boolean;
  sidebarMobileOpen: boolean;
  selectedMode: ModeId | null;
  artifactType: ArtifactType;
  activeSidebarItem: string | null;
  toasts: ToastItem[];

  navigate: (view: string, itemId?: string) => void;
  startChat: () => void;
  toggleSidebar: () => void;
  toggleSidebarMobile: () => void;
  closeSidebarMobile: () => void;
  setSelectedMode: (mode: ModeId | null) => void;
  setArtifactType: (type: ArtifactType) => void;
  addToast: (message: string, type?: "success" | "error" | "info") => void;
  removeToast: (id: number) => void;
}

let toastId = 0;

export const useAppStore = create<AppState>((set) => ({
  currentView: "home",
  sidebarCollapsed: false,
  sidebarMobileOpen: false,
  selectedMode: null,
  artifactType: null,
  activeSidebarItem: null,
  toasts: [],

  navigate: (view, itemId) =>
    set(() => {
      if (view === "quiz" || view === "notes" || view === "lesson" || view === "flashcards") {
        return {
          currentView: "standalone" as ViewState,
          artifactType: view as ArtifactType,
          activeSidebarItem: itemId || null,
          sidebarMobileOpen: false,
        };
      } else if (view === "dashboard") {
        return {
          currentView: "dashboard" as ViewState,
          artifactType: null,
          activeSidebarItem: null,
          sidebarMobileOpen: false,
        };
      } else if (view === "chat") {
        return {
          currentView: "chat" as ViewState,
          artifactType: null,
          activeSidebarItem: itemId || null,
          sidebarMobileOpen: false,
        };
      } else {
        return {
          currentView: view as ViewState,
          artifactType: null,
          activeSidebarItem: null,
          sidebarMobileOpen: false,
        };
      }
    }),

  startChat: () =>
    set({
      currentView: "chat",
      artifactType: null,
      activeSidebarItem: null,
      selectedMode: null,
    }),

  toggleSidebar: () =>
    set((state) => ({ sidebarCollapsed: !state.sidebarCollapsed })),

  toggleSidebarMobile: () =>
    set((state) => ({ sidebarMobileOpen: !state.sidebarMobileOpen })),

  closeSidebarMobile: () => set({ sidebarMobileOpen: false }),

  setSelectedMode: (mode) => set({ selectedMode: mode }),

  setArtifactType: (type) => set({ artifactType: type }),

  addToast: (message, type = "info") => {
    const id = ++toastId;
    set((state) => ({ toasts: [...state.toasts, { id, message, type }] }));
    setTimeout(() => {
      set((state) => ({ toasts: state.toasts.filter((t) => t.id !== id) }));
    }, 3000);
  },

  removeToast: (id) =>
    set((state) => ({ toasts: state.toasts.filter((t) => t.id !== id) })),
}));
