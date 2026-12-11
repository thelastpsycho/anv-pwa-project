import { defineStore } from "pinia";
import type { AppState } from "@/types";

export const useAppStore = defineStore("app", {
  state: (): AppState => ({
    isOnline: navigator.onLine,
    isDarkMode: false,
  }),
  actions: {
    // Dark mode is automatic (Bali time) — see stores/theme.ts. Kept as a no-op for old callers.
    initTheme() {},
    updateOnlineStatus(status: boolean) {
      this.isOnline = status;
    },
  },
});
