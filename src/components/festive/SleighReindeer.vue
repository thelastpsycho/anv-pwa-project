<template>
  <svg :width="width" :height="width / 3" viewBox="0 0 150 50" aria-hidden="true">
    <g v-for="x in [0, 36]" :key="x" :transform="`translate(${x} 0)`">
      <ellipse cx="14" cy="22" rx="10" ry="5.5" fill="#a0673f" />
      <path d="M6 26l-2 10M10 26l1 10M19 26l-1 10M22 25l3 10" stroke="#7a4a2b" stroke-width="2" stroke-linecap="round" />
      <path d="M23 19l4-7" stroke="#a0673f" stroke-width="4" stroke-linecap="round" />
      <ellipse cx="29" cy="11" rx="4" ry="3" fill="#a0673f" />
      <circle cx="32.5" cy="11.5" r="1.6" fill="#d62839" />
      <path d="M27 8l-2-6M25 5l-3-1M29 8l1-6M30 4l3-1" stroke="#7a4a2b" stroke-width="1.4" stroke-linecap="round" />
      <path d="M4 21c-2 0-3-1-3-2" stroke="#7a4a2b" stroke-width="1.6" stroke-linecap="round" />
    </g>
    <path d="M33 13 Q 60 8 84 22" stroke="#7a4a2b" stroke-width="1" fill="none" />
    <path d="M69 13 Q 80 12 96 24" stroke="#7a4a2b" stroke-width="1" fill="none" />
    <path d="M92 18h40c6 0 9 4 9 9v5c0 4-3 6-7 6H104c-6 0-12-6-12-13z" fill="#d62839" />
    <path d="M96 22h36" stroke="#f2b632" stroke-width="2" />
    <path d="M88 44h52c4 0 6-2 7-5" stroke="#f2b632" stroke-width="2.4" fill="none" stroke-linecap="round" />
    <path d="M104 38v6M132 38v6" stroke="#f2b632" stroke-width="2" />
    <circle cx="122" cy="10" r="5" fill="#f5d0b5" />
    <path d="M115 9c1-7 9-9 13-5-2 1-3 3-2 6z" fill="#d62839" />
    <circle cx="128.5" cy="4.5" r="2" fill="#ffffff" />
    <path d="M117 12c2 6 8 6 10 0" fill="#ffffff" />
    <rect x="114" y="14" width="17" height="8" rx="3" fill="#d62839" />
    <rect x="134" y="9" width="10" height="10" rx="1.5" fill="#1f7a4d" />
    <rect x="138" y="9" width="2.5" height="10" fill="#f2b632" />
  </svg>
</template>

<script setup lang="ts">
withDefaults(defineProps<{ width?: number }>(), { width: 150 });
</script>
