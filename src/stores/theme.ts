import { defineStore } from "pinia";
import { doc, getDoc } from "firebase/firestore";
import { db } from "@/config/firebase";
import { useAppStore } from "@/stores/app";

/**
 * One clock drives the whole look of the guest app (Bali time, Asia/Makassar):
 *   06:00–17:59  day   → light mode   (+ Christmas Day look when the festive theme is on)
 *   18:00–05:59  night → dark mode    (+ Christmas Night look when the festive theme is on)
 * The Christmas theme itself is switched on/off in Backoffice → Dashboard → App Settings.
 */
export type DayPart = "day" | "night";

const DAY_START_HOUR = 6;
const NIGHT_START_HOUR = 18;
const LEGACY_KEYS = ["darkMode", "festiveTheme"]; // old manual toggles, no longer used
const FESTIVE_CACHE_KEY = "festiveThemeAvailable";

function baliHour(date = new Date()): number {
  const h = new Intl.DateTimeFormat("en-GB", {
    hour: "numeric",
    hour12: false,
    timeZone: "Asia/Makassar",
  }).format(date);
  return Number(h) % 24;
}

function dayPartFor(date = new Date()): DayPart {
  const h = baliHour(date);
  return h >= DAY_START_HOUR && h < NIGHT_START_HOUR ? "day" : "night";
}

type Preview = "christmas-day" | "christmas-night" | "day" | "night" | "main";

/**
 * Preview any look without waiting for the clock or the backoffice switch:
 *   ?theme=christmas-day  ?theme=christmas-night  ?theme=day  ?theme=night  ?theme=main
 */
function previewFromUrl(): Preview | null {
  const v = new URLSearchParams(window.location.search).get("theme");
  return v === "christmas-day" || v === "christmas-night" || v === "day" || v === "night" || v === "main"
    ? v
    : null;
}

interface ThemeState {
  festiveAvailable: boolean;
  variant: DayPart;
  timer: number | null;
  preview: Preview | null;
}

export const useThemeStore = defineStore("theme", {
  state: (): ThemeState => ({
    // Last known backoffice setting, so the splash screen can pick its look instantly.
    festiveAvailable: localStorage.getItem(FESTIVE_CACHE_KEY) === "true",
    variant: dayPartFor(),
    timer: null,
    preview: previewFromUrl(),
  }),

  getters: {
    isNight: (s) => s.variant === "night",
    isFestive: (s) => s.festiveAvailable,
    isFestiveNight(): boolean {
      return this.isFestive && this.variant === "night";
    },
    isFestiveDay(): boolean {
      return this.isFestive && this.variant === "day";
    },
  },

  actions: {
    async init() {
      LEGACY_KEYS.forEach((k) => localStorage.removeItem(k));
      this.refreshVariant();

      try {
        const snap = await getDoc(doc(db, "settings", "general"));
        const data = snap.exists() ? snap.data() : {};
        this.festiveAvailable = data.festiveThemeAvailable === true;
        localStorage.setItem(FESTIVE_CACHE_KEY, String(this.festiveAvailable));
      } catch (error) {
        console.error("[ThemeStore] Could not load festive setting:", error);
      }

      if (this.preview === "christmas-day" || this.preview === "christmas-night") this.festiveAvailable = true;
      if (this.preview === "main") this.festiveAvailable = false;

      this.applyRootClass();
      if (this.timer === null) {
        this.timer = window.setInterval(() => this.refreshVariant(), 60_000);
      }
    },

    refreshVariant() {
      const p = this.preview;
      this.variant =
        p === "christmas-day" || p === "day" ? "day" : p === "christmas-night" || p === "night" ? "night" : dayPartFor();
      this.applyRootClass();
    },

    applyRootClass() {
      const root = document.documentElement;
      const night = this.variant === "night";
      // Backoffice stays in light mode; the automatic day/night look is for guests.
      const isBackoffice = window.location.pathname.startsWith("/backoffice");
      root.classList.toggle("dark", night && !isBackoffice);
      root.classList.toggle("theme-festive", this.isFestive);
      root.classList.toggle("theme-festive-night", this.isFestive && night);
      useAppStore().isDarkMode = night;
      document
        .querySelector('meta[name="theme-color"]')
        ?.setAttribute("content", night ? (this.isFestive ? "#1b2c4f" : "#111827") : "#f3f5f6");
    },
  },
});
