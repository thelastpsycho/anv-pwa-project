import { defineStore } from "pinia";
import type { AppState, BeforeInstallPromptEvent } from "@/types";

export const useAppStore = defineStore("app", {
  state: (): AppState => ({
    isOnline: navigator.onLine,
    isDarkMode: false,
    isInstallPromptShown: false,
    installPrompt: null as BeforeInstallPromptEvent | null,
    isInstalled: false,
    serviceWorkerUpdated: false,
  }),
  actions: {
    // Dark mode is automatic (Bali time) — see stores/theme.ts. Kept as a no-op for old callers.
    initTheme() {},
    updateOnlineStatus(status: boolean) {
      this.isOnline = status;
    },
    setInstallPrompt(event: BeforeInstallPromptEvent | null) {
      this.installPrompt = event;
      this.isInstallPromptShown = !!event;
    },
    async installPWA() {
      if (!this.installPrompt) return;
      await this.installPrompt.prompt();
      this.installPrompt = null;
      this.isInstallPromptShown = false;
      this.isInstalled = true;
    },
    setServiceWorkerUpdated(value: boolean) {
      this.serviceWorkerUpdated = value;
    },
  },
});
