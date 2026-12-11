<!-- Shimmering placeholder block shown while content or an image is loading. -->
<template>
  <div class="skeleton" :class="$attrs.class" aria-hidden="true"></div>
</template>

<script setup lang="ts">
defineOptions({ inheritAttrs: false });
</script>

<style scoped>
.skeleton {
  position: relative;
  overflow: hidden;
  background: rgba(61, 90, 100, 0.1);
}
:global(.dark) .skeleton {
  background: rgba(255, 255, 255, 0.07);
}
.skeleton::after {
  content: "";
  position: absolute;
  inset: 0;
  transform: translateX(-100%);
  background: linear-gradient(90deg, transparent, rgba(255, 255, 255, 0.55), transparent);
  animation: shimmer 1.4s infinite;
}
:global(.dark) .skeleton::after {
  background: linear-gradient(90deg, transparent, rgba(255, 255, 255, 0.08), transparent);
}
@keyframes shimmer {
  100% { transform: translateX(100%); }
}
@media (prefers-reduced-motion: reduce) {
  .skeleton::after { animation: none; }
}
</style>
