<template>
  <button
    type="button"
    role="switch"
    :aria-checked="theme.festivePreferred"
    aria-label="Christmas theme"
    class="flex h-11 items-center gap-1.5 rounded-full border border-anvaya-ink/15 bg-white pl-2.5 pr-1.5 text-anvaya-ink"
    @click="theme.toggleFestive()"
  >
    <svg v-if="theme.festivePreferred && theme.variant === 'night'" width="20" height="20" viewBox="0 0 24 24" aria-hidden="true">
      <path d="M20 14A8 8 0 1 1 10 4a6 6 0 0 0 10 10z" fill="#f2b632" />
    </svg>
    <svg
      v-else
      width="20"
      height="20"
      viewBox="0 0 24 24"
      fill="none"
      :stroke="theme.festivePreferred ? '#2a9d8f' : 'currentColor'"
      stroke-width="2"
      stroke-linecap="round"
      aria-hidden="true"
    >
      <path d="M12 2v20M3.3 7l17.4 10M3.3 17 20.7 7M9.5 3.5 12 6l2.5-2.5M9.5 20.5 12 18l2.5 2.5" />
    </svg>
    <span
      class="relative block h-[22px] w-9 rounded-full transition-colors"
      :style="{ background: theme.festivePreferred ? trackOn : 'rgba(61,90,100,0.25)' }"
    >
      <span
        class="absolute top-[3px] h-4 w-4 rounded-full bg-white shadow transition-all"
        :class="theme.festivePreferred ? 'left-[17px]' : 'left-[3px]'"
      ></span>
    </span>
  </button>
</template>

<script setup lang="ts">
import { computed } from "vue";
import { useThemeStore } from "@/stores/theme";

const theme = useThemeStore();
const trackOn = computed(() => (theme.variant === "night" ? "#1b2c4f" : "#2a9d8f"));
</script>
