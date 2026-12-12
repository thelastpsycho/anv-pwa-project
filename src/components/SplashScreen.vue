<!--
  Opening animation, shown on first open and again after 30 minutes away.
  Main theme      → "Tide": the sea rises and settles, the logo surfaces above it.
  Christmas theme → "Sleigh across the moon": Santa's sleigh crosses a starry sky
                    and the logo appears in its wake.
  Which one plays follows the backoffice "Christmas Theme" switch (and ?theme= previews).
-->
<template>
  <div
    v-if="show"
    class="fixed inset-0 z-50 overflow-hidden transition-opacity duration-300 sm:inset-x-auto sm:left-1/2 sm:w-full sm:max-w-[430px] sm:-translate-x-1/2"
    :class="[isClosing ? 'opacity-0' : 'opacity-100', festive ? 'bg-[#1b2c4f]' : 'bg-anvaya-mist']"
    role="status"
    @click="finish"
    aria-label="Loading The Anvaya Bali"
  >
    <!-- ───────── Main theme: Tide ───────── -->
    <template v-if="!festive">
      <div class="tide-logo absolute inset-x-0 flex justify-center" style="top: 38%">
        <AnvayaLogo :width="250" />
      </div>
      <div class="tide-water absolute bottom-0 left-[-20%] right-[-20%] bg-anvaya-ink">
        <svg class="tide-wave absolute left-0 top-[-18px] h-5 w-[200%]" viewBox="0 0 800 20" preserveAspectRatio="none" aria-hidden="true">
          <path d="M0 10 Q 50 0 100 10 T 200 10 T 300 10 T 400 10 T 500 10 T 600 10 T 700 10 T 800 10 V20 H0z" fill="#3d5a64" />
        </svg>
      </div>
    </template>

    <!-- ───────── Christmas theme: Sleigh across the moon ───────── -->
    <template v-else>
      <svg class="absolute inset-0 h-full w-full" aria-hidden="true">
        <circle
          v-for="(s, i) in stars"
          :key="i"
          class="night-twinkle"
          :cx="`${s.x}%`"
          :cy="`${s.y}%`"
          :r="s.r"
          fill="#fff8d6"
          :style="{ animationDelay: `${s.d}s` }"
        />
      </svg>
      <div class="absolute right-[12%] top-[13%] h-[70px] w-[70px] rounded-full bg-[#fff3c4] shadow-[0_0_50px_rgba(255,243,196,0.35)]"></div>

      <div class="night-reveal absolute inset-x-0 flex justify-center" style="top: 46%">
        <AnvayaLogo :width="260" blue="#ffffff" grey="#c9d6e8" />
      </div>
      <span
        v-for="(x, i) in sparks"
        :key="`s${i}`"
        class="night-spark absolute h-1 w-1 rounded-full bg-[#f2b632]"
        :style="{ left: `${x}%`, top: 'calc(46% + 70px)', animationDelay: `${(x / 100) * 1.0}s` }"
      ></span>
      <div class="night-fly absolute left-0" style="top: 41%">
        <SleighReindeer :width="150" class="-scale-x-100" />
      </div>
    </template>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from "vue";
import Cookies from "js-cookie";
import AnvayaLogo from "@/components/AnvayaLogo.vue";
import SleighReindeer from "@/components/festive/SleighReindeer.vue";
import { useThemeStore } from "@/stores/theme";

const theme = useThemeStore();
const show = ref(true);
const isClosing = ref(false);

const emit = defineEmits<{ (e: "finished"): void }>();

// Decide once, when the splash starts, so it never switches mid-animation.
const festive = computed(() => {
  if (theme.preview === "christmas-day" || theme.preview === "christmas-night") return true;
  if (theme.preview === "main" || theme.preview === "day" || theme.preview === "night") return false;
  return theme.festiveAvailable;
});
const festiveAtStart = festive.value;

const stars = Array.from({ length: 60 }, (_, i) => ({
  x: (i * 37) % 100,
  y: (i * 61) % 100,
  r: [0.8, 1, 1.3, 1.6][i % 4],
  d: ((i * 7) % 16) / 10,
}));
const sparks = Array.from({ length: 14 }, (_, i) => 8 + i * 6.3);

let timer: number | undefined;
function finish() {
  if (isClosing.value) return;
  clearTimeout(timer);
  isClosing.value = true;
  setTimeout(() => {
    show.value = false;
    emit("finished");
  }, 300);
}

onMounted(() => {
  const lastShown = Cookies.get("lastSplashScreen");
  const now = Date.now();
  const thirtyMinutes = 30 * 60 * 1000;

  // Skip if shown in the last 30 minutes
  if (lastShown && now - Number(lastShown) < thirtyMinutes) {
    show.value = false;
    emit("finished");
    return;
  }
  Cookies.set("lastSplashScreen", now.toString(), { expires: 1 });

  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  // Short on purpose: guests want the app, not a show. Tap to skip.
  const duration = reduced ? 600 : festiveAtStart ? 1500 : 1400;
  timer = window.setTimeout(finish, duration);
});
</script>

<style scoped>
/* Tide */
.tide-water {
  height: 0;
  animation: tide-rise 1.3s cubic-bezier(0.6, 0, 0.3, 1) forwards;
}
.tide-wave {
  animation: tide-wave 2.2s linear infinite;
}
.tide-logo {
  opacity: 0;
  animation: tide-surface 1.3s ease forwards;
}
@keyframes tide-rise {
  0% { height: 0; }
  55% { height: 50%; }
  100% { height: 42%; }
}
@keyframes tide-wave {
  to { transform: translateX(-50%); }
}
@keyframes tide-surface {
  0%, 35% { opacity: 0; transform: translateY(12px); }
  75%, 100% { opacity: 1; transform: none; }
}

/* Sleigh across the moon */
.night-twinkle {
  animation: night-twinkle 1.6s ease-in-out infinite alternate;
}
@keyframes night-twinkle {
  to { opacity: 0.3; }
}
.night-fly {
  animation: night-fly 1.4s cubic-bezier(0.4, 0, 0.6, 1) forwards;
}
@keyframes night-fly {
  from { transform: translate(-170px, -30px); }
  to { transform: translate(460px, 30px); }
}
.night-reveal {
  -webkit-mask-image: linear-gradient(90deg, #000 45%, transparent 55%);
  mask-image: linear-gradient(90deg, #000 45%, transparent 55%);
  -webkit-mask-size: 240% 100%;
  mask-size: 240% 100%;
  animation: night-wipe 1.4s cubic-bezier(0.4, 0, 0.6, 1) forwards;
}
@keyframes night-wipe {
  from { -webkit-mask-position: 100% 0; mask-position: 100% 0; }
  to { -webkit-mask-position: 0 0; mask-position: 0 0; }
}
.night-spark {
  opacity: 0;
  animation: night-spark 0.9s ease forwards;
}
@keyframes night-spark {
  0% { opacity: 0; transform: none; }
  10% { opacity: 1; }
  100% { opacity: 0; transform: translateY(26px); }
}

@media (prefers-reduced-motion: reduce) {
  .tide-water { animation: none; height: 42%; }
  .tide-logo { animation: none; opacity: 1; }
  .tide-wave, .night-twinkle, .night-spark { animation: none; }
  .night-fly { display: none; }
  .night-reveal { animation: none; -webkit-mask-image: none; mask-image: none; }
}
</style>
