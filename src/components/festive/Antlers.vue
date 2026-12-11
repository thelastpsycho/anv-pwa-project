<template>
  <svg :width="size" :height="size * 0.39" viewBox="0 0 56 22" aria-hidden="true">
    <path
      d="M14 22c-2-6-1-11 2-16M15 12l-6-4M16 7l-3-6M42 22c2-6 1-11-2-16M41 12l6-4M40 7l3-6"
      stroke="#8a5a3b"
      stroke-width="2.6"
      stroke-linecap="round"
      fill="none"
    />
  </svg>
</template>

<script setup lang="ts">
withDefaults(defineProps<{ size?: number }>(), { size: 56 });
</script>
