<!--
  Puts the Christmas accessory on an icon: a Santa hat in the day look,
  reindeer antlers in the night look. Renders nothing when the theme is off.
  The parent must be position: relative.
-->
<template>
  <template v-if="theme.isFestiveDay">
    <SantaHat
      :size="hatSize"
      class="pointer-events-none absolute"
      :style="{ top: `${hatOffset[0]}px`, right: `${hatOffset[1]}px`, transform: 'rotate(18deg)' }"
    />
  </template>
  <template v-else-if="theme.isFestiveNight">
    <Antlers
      :size="antlerSize"
      class="pointer-events-none absolute left-1/2 -translate-x-1/2"
      :style="{ top: `${antlerTop}px` }"
    />
  </template>
</template>

<script setup lang="ts">
import { useThemeStore } from "@/stores/theme";
import SantaHat from "./SantaHat.vue";
import Antlers from "./Antlers.vue";

withDefaults(
  defineProps<{
    hatSize?: number;
    hatOffset?: [number, number];
    antlerSize?: number;
    antlerTop?: number;
  }>(),
  { hatSize: 26, hatOffset: () => [-9, -9], antlerSize: 56, antlerTop: -15 }
);

const theme = useThemeStore();
</script>
