<!--
  Top-of-screen Christmas scenery for Home.
  Day (A): soft winter-blue band with falling snow.
  Night (D): starry night sky, moon, Santa's sleigh flying across, falling snow.
-->
<template>
  <div v-if="theme.isFestive" class="festive-backdrop pointer-events-none absolute inset-x-0 top-0" aria-hidden="true">
    <div class="band" :class="theme.variant === 'night' ? 'band-night' : 'band-day'">
      <template v-if="theme.variant === 'night'">
        <svg class="absolute inset-0" width="100%" height="260" preserveAspectRatio="xMidYMin slice" viewBox="0 0 390 260">
          <circle
            v-for="(s, i) in stars"
            :key="i"
            class="twinkle"
            :cx="s.x"
            :cy="s.y"
            :r="s.r"
            fill="#fff8d6"
            :style="{ animationDelay: `${s.d}s` }"
          />
          <circle cx="322" cy="70" r="46" fill="#fff3c4" opacity="0.12" />
          <circle cx="322" cy="70" r="34" fill="#fff3c4" />
          <circle cx="310" cy="62" r="5" fill="#f1e2a6" />
          <circle cx="332" cy="82" r="3.5" fill="#f1e2a6" />
        </svg>
        <div class="fly absolute left-0 top-[150px]">
          <SleighReindeer :width="112" class="-rotate-6" />
        </div>
      </template>
    </div>

    <div class="snow">
      <svg
        v-for="(f, i) in flakes"
        :key="i"
        class="flake"
        :width="f.s"
        :height="f.s"
        viewBox="0 0 24 24"
        fill="none"
        stroke="#ffffff"
        stroke-width="2"
        stroke-linecap="round"
          :style="{ '--y': `${f.y}%`, left: `${f.x}%`, animationDuration: `${f.d}s`, animationDelay: `${f.dl}s`, opacity: f.o }"
      >
        <path d="M12 2v20M3.3 7l17.4 10M3.3 17 20.7 7M9.5 3.5 12 6l2.5-2.5M9.5 20.5 12 18l2.5 2.5" />
      </svg>
    </div>
  </div>
</template>

<script setup lang="ts">
import { useThemeStore } from "@/stores/theme";
import SleighReindeer from "./SleighReindeer.vue";

const theme = useThemeStore();

// Deterministic pseudo-random so the layout is stable between renders.
function rng(seed: number) {
  return () => {
    seed = (seed * 9301 + 49297) % 233280;
    return seed / 233280;
  };
}
const r1 = rng(7);
const flakes = Array.from({ length: 24 }, () => ({
  x: Math.round(r1() * 97),
  s: [8, 10, 12, 14, 16][Math.floor(r1() * 5)],
  d: +(6 + r1() * 6).toFixed(1),
  dl: -+(r1() * 12).toFixed(1),
  o: +(0.55 + r1() * 0.45).toFixed(2),
  y: Math.round(r1() * 90),
}));
const r2 = rng(3);
const stars = Array.from({ length: 40 }, () => ({
  x: Math.round(5 + r2() * 380),
  y: Math.round(5 + r2() * 225),
  r: [0.8, 1, 1.3, 1.6][Math.floor(r2() * 4)],
  d: +(r2() * 1.6).toFixed(1),
}));
</script>

<style scoped>
.festive-backdrop {
  height: 360px;
  z-index: 0;
}
.band {
  position: absolute;
  inset: 0 0 auto 0;
  height: 340px;
  overflow: hidden;
  -webkit-mask-image: linear-gradient(#000 56%, transparent);
  mask-image: linear-gradient(#000 56%, transparent);
}
.band-day {
  background: #c4d4da;
}
.band-night {
  background: #1b2c4f;
}
.snow {
  position: absolute;
  inset: 0;
  overflow: hidden;
}
.flake {
  position: absolute;
  top: -20px;
  filter: drop-shadow(0 0 1px rgba(61, 90, 100, 0.45));
  animation-name: fall;
  animation-timing-function: linear;
  animation-iteration-count: infinite;
}
@keyframes fall {
  0% { transform: translate(0, 0) rotate(0deg); }
  50% { transform: translate(12px, 170px) rotate(180deg); }
  100% { transform: translate(-6px, 360px) rotate(360deg); }
}
.twinkle {
  animation: twinkle 1.6s ease-in-out infinite alternate;
}
@keyframes twinkle {
  from { opacity: 1; }
  to { opacity: 0.35; }
}
.fly {
  animation: fly 14s linear infinite;
}
@keyframes fly {
  from { transform: translateX(-170px); }
  to { transform: translateX(110vw); }
}
@media (prefers-reduced-motion: reduce) {
  .flake, .twinkle, .fly { animation: none; }
  .flake { top: var(--y); }
  .fly { transform: translateX(40px); }
}
</style>
