<!-- Little Christmas scene along the bottom of the Explore card. -->
<template>
  <div v-if="theme.isFestive" class="pointer-events-none absolute inset-x-0 bottom-0 h-14" aria-hidden="true">
    <template v-if="theme.variant === 'day'">
      <svg class="absolute bottom-0 left-1.5" width="130" height="54" viewBox="0 0 130 54">
        <rect x="4" y="18" width="34" height="36" rx="2" fill="#d62839" />
        <rect x="18" y="18" width="6" height="36" fill="#1f7a4d" />
        <rect x="2" y="12" width="38" height="9" rx="1.5" fill="#e4364a" />
        <rect x="18" y="12" width="6" height="9" fill="#1f7a4d" />
        <path d="M21 12c-4-8-12-7-9-2 1.5 2 5 2 9 2zM21 12c4-8 12-7 9-2-1.5 2-5 2-9 2z" fill="#1f7a4d" />
        <rect x="42" y="30" width="26" height="24" rx="2" fill="#1f7a4d" />
        <rect x="52" y="30" width="6" height="24" fill="#f2b632" />
        <rect x="40" y="25" width="30" height="7" rx="1.5" fill="#2a8f5c" />
        <rect x="52" y="25" width="6" height="7" fill="#f2b632" />
        <path d="M80 54V26a8 8 0 0 1 16 0" stroke="#ffffff" stroke-width="5" fill="none" stroke-linecap="round" />
        <path d="M80 54V26a8 8 0 0 1 16 0" stroke="#d62839" stroke-width="5" fill="none" stroke-dasharray="4 4" />
        <rect x="104" y="34" width="9" height="20" rx="1.5" fill="#ffffff" stroke="#e5e7eb" />
        <path d="M108.5 22c3 4 3 7 0 10-3-3-3-6 0-10z" fill="#f2b632" />
        <path d="M108.5 26c1.5 2 1.5 3.5 0 5-1.5-1.5-1.5-3 0-5z" fill="#d62839" />
        <path d="M116 54c0-6 4-10 8-11-1 4 0 7 3 9" fill="#1f7a4d" />
        <circle cx="122" cy="47" r="2.2" fill="#d62839" />
        <circle cx="126" cy="49" r="2" fill="#d62839" />
      </svg>
      <SleighReindeer :width="150" class="absolute bottom-0.5 right-2" />
    </template>

    <template v-else>
      <svg class="absolute bottom-0 left-0" width="100%" height="50" viewBox="0 0 358 50" preserveAspectRatio="xMinYMax meet">
        <path d="M0 50 Q 90 34 179 42 T 358 38 V50z" fill="currentColor" class="text-[#eef2f7] dark:text-gray-700" />
        <g v-for="l in lanterns" :key="l[0]" :transform="`translate(${l[0]} ${l[1]})`">
          <rect x="0" y="6" width="16" height="22" rx="3" fill="#b07d2b" />
          <rect x="3" y="10" width="10" height="14" rx="2" fill="#ffd36b" />
          <path d="M8 0v6M3 6h10" stroke="#b07d2b" stroke-width="2" />
          <circle cx="8" cy="17" r="5" fill="#fff3c4" opacity="0.8" />
        </g>
        <g v-for="g in gifts" :key="g.x" :transform="`translate(${g.x} 10)`">
          <rect x="0" y="12" :width="g.w" height="28" rx="2" :fill="g.c" />
          <rect :x="g.w / 2 - 2" y="12" width="4" height="28" :fill="g.r" />
          <path :d="`M${g.w / 2} 12c-3-6-9-5-7-1 1 1 4 1 7 1zM${g.w / 2} 12c3-6 9-5 7-1-1 1-4 1-7 1z`" :fill="g.r" />
        </g>
      </svg>
    </template>
  </div>
</template>

<script setup lang="ts">
import { useThemeStore } from "@/stores/theme";
import SleighReindeer from "./SleighReindeer.vue";

const theme = useThemeStore();
const lanterns: [number, number][] = [
  [14, 18],
  [42, 14],
];
const gifts = [
  { x: 258, w: 26, c: "#d62839", r: "#f2b632" },
  { x: 288, w: 20, c: "#2b8fd6", r: "#f2b632" },
  { x: 312, w: 24, c: "#1f7a4d", r: "#d62839" },
];
</script>
