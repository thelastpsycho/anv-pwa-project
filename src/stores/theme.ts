import { defineStore } from "pinia";
import { doc, getDoc } from "firebase/firestore";
import { db } from "@/config/firebase";

export type FestiveVariant = "day" | "night";

const PREF_KEY = "festiveTheme";
// Christmas Day look (A) from 06:00 to 17:59 Bali time, Night look (D) otherwise.
const DAY_START_HOUR = 6;
const NIGHT_START_HOUR = 18;

function baliHour(date = new Date()): number {
  const h = new Intl.DateTimeFormat("en-GB", {
    hour: "numeric",
    hour12: false,
    timeZone: "Asia/Makassar",
  }).format(date);
  return Number(h) % 24;
}

function variantFor(date = new Date()): FestiveVariant {
  const h = baliHour(date);
  return h >= DAY_START_HOUR && h < NIGHT_START_HOUR ? "day" : "night";
}

/**
 * Preview any look without waiting for the clock or the backoffice switch:
 *   /?theme=christmas-day   /?theme=christmas-night   /?theme=main
 */
function previewFromUrl(): "christmas-day" | "christmas-night" | "main" | null {
  const v = new URLSearchParams(window.location.search).get("theme");
  return v === "christmas-day" || v === "christmas-night" || v === "main" ? v : null;
}

interface ThemeState {
  /** Set in Backoffice → Dashboard → App Settings. When false, guests never see the Christmas theme. */
  festiveAvailable: boolean;
  /** Guest's own choice from the switch on Home. */
  festivePreferred: boolean;
  variant: FestiveVariant;
  timer: number | null;
  preview: ReturnType<typeof previewFromUrl>;
}

export const useThemeStore = defineStore("theme", {
  state: (): ThemeState => ({
    festiveAvailable: false,
    festivePreferred: true,
    variant: variantFor(),
    timer: null,
    preview: previewFromUrl(),
  }),

  getters: {
    isFestive: (s) => s.festiveAvailable && s.festivePreferred,
    isFestiveNight(): boolean {
      return this.isFestive && this.variant === "night";
    },
    isFestiveDay(): boolean {
      return this.isFestive && this.variant === "day";
    },
  },

  actions: {
    async init() {
      const saved = localStorage.getItem(PREF_KEY);
      if (saved !== null) this.festivePreferred = saved === "true";

      try {
        const snap = await getDoc(doc(db, "settings", "general"));
        const data = snap.exists() ? snap.data() : {};
        this.festiveAvailable = data.festiveThemeAvailable === true;
      } catch (error) {
        console.error("[ThemeStore] Could not load festive setting:", error);
      }

      if (this.preview) {
        this.festiveAvailable = true;
        this.festivePreferred = this.preview !== "main";
      }

      this.refreshVariant();
      if (this.timer === null) {
        this.timer = window.setInterval(() => this.refreshVariant(), 60_000);
      }
      this.applyRootClass();
    },

    refreshVariant() {
      this.variant =
        this.preview === "christmas-day" ? "day" : this.preview === "christmas-night" ? "night" : variantFor();
      this.applyRootClass();
    },

    setFestive(value: boolean) {
      this.festivePreferred = value;
      if (!this.preview) localStorage.setItem(PREF_KEY, String(value));
      this.applyRootClass();
    },

    toggleFestive() {
      this.setFestive(!this.festivePreferred);
    },

    applyRootClass() {
      const root = document.documentElement;
      root.classList.toggle("theme-festive", this.isFestive);
      root.classList.toggle("theme-festive-night", this.isFestive && this.variant === "night");
    },
  },
});
