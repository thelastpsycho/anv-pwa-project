<template>
  <svg :width="size" :height="size * 0.82" viewBox="0 0 34 28" aria-hidden="true">
    <path d="M4 21C8 9 18 3 28 6c-3 4-2 10 0 15z" fill="#d62839" />
    <path d="M9 18C12 11 18 7 24 7" stroke="#ffffff" stroke-width="1.4" fill="none" opacity="0.35" />
    <rect x="2" y="19" width="28" height="7" rx="3.5" fill="#ffffff" stroke="#e8edf0" stroke-width="1" />
    <circle cx="29" cy="6" r="3.6" fill="#ffffff" stroke="#e8edf0" stroke-width="1" />
  </svg>
</template>

<script setup lang="ts">
withDefaults(defineProps<{ size?: number }>(), { size: 26 });
</script>
