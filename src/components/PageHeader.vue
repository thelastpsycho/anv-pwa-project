<script setup lang="ts">
import { useRouter } from "vue-router";
import { useThemeStore } from "@/stores/theme";

defineProps<{
  title: string;
}>();

const router = useRouter();
const theme = useThemeStore();

// Go back inside the app when possible; otherwise (deep link) go to Today.
const goBack = () => {
  if (window.history.state?.back) router.back();
  else router.push("/");
};

const flakes = [6, 18, 31, 44, 57, 70, 83, 94].map((x, i) => ({
  x,
  s: [8, 10, 7, 11, 9, 8, 10, 7][i],
  d: 5 + (i % 4) * 1.5,
  dl: -i * 0.9,
}));
</script>

<template>
  <div
    class="fixed inset-x-0 top-0 z-40 overflow-hidden border-b backdrop-blur-xl sm:inset-x-auto sm:left-1/2 sm:w-full sm:max-w-[430px] sm:-translate-x-1/2"
    :class="
      theme.isFestiveNight
        ? 'border-white/10 bg-[#1b2c4f]/95 text-white'
        : 'border-anvaya-ink/10 bg-anvaya-mist/90 text-anvaya-ink dark:border-gray-800 dark:bg-gray-900/90 dark:text-anvaya-light'
    "
    style="padding-top: env(safe-area-inset-top)"
  >
    <!-- Christmas touch: a little snowfall in the bar -->
    <div v-if="theme.isFestive" class="pointer-events-none absolute inset-0" aria-hidden="true">
      <svg
        v-for="(f, i) in flakes"
        :key="i"
        class="header-flake"
        :width="f.s"
        :height="f.s"
        viewBox="0 0 24 24"
        fill="none"
        :stroke="theme.isFestiveNight ? '#ffffff' : '#9fb6be'"
        stroke-width="2"
        stroke-linecap="round"
        :style="{ left: `${f.x}%`, animationDuration: `${f.d}s`, animationDelay: `${f.dl}s` }"
      >
        <path d="M12 2v20M3.3 7l17.4 10M3.3 17 20.7 7" />
      </svg>
    </div>

    <div class="relative grid h-12 grid-cols-[96px_minmax(0,1fr)_96px] items-center">
      <button
        type="button"
        class="flex h-11 items-center gap-0.5 pl-2 text-[17px]"
        aria-label="Back"
        @click="goBack"
      >
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.25" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
          <path d="m15 6-6 6 6 6" />
        </svg>
        Back
      </button>
      <h1 class="truncate text-center text-[17px] font-semibold">{{ title }}</h1>
      <div class="flex justify-end pr-2"><slot name="action" /></div>
    </div>
  </div>

  <!-- Spacer so content starts below the bar -->
  <div style="height: calc(48px + env(safe-area-inset-top))"></div>
</template>

<style scoped>
.header-flake {
  position: absolute;
  top: -12px;
  opacity: 0.8;
  animation-name: header-fall;
  animation-timing-function: linear;
  animation-iteration-count: infinite;
}
@keyframes header-fall {
  from { transform: translateY(0) rotate(0deg); }
  to { transform: translateY(80px) rotate(200deg); }
}
@media (prefers-reduced-motion: reduce) {
  .header-flake { animation: none; top: 18px; }
}
</style>
