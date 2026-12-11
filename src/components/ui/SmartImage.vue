<!--
  Image that shows a shimmering skeleton until it has loaded, then fades in.
  Give it the size via class (e.g. "h-40 w-full rounded-2xl").
-->
<template>
  <div class="relative overflow-hidden" :class="$attrs.class">
    <Skeleton v-if="!loaded" class="absolute inset-0" />
    <img
      v-if="src && !failed"
      :src="src"
      :alt="alt"
      :loading="eager ? 'eager' : 'lazy'"
      decoding="async"
      class="h-full w-full object-cover transition-opacity duration-300"
      :class="loaded ? 'opacity-100' : 'opacity-0'"
      @load="loaded = true"
      @error="onError"
    />
    <div
      v-else-if="failed || !src"
      class="absolute inset-0 flex items-center justify-center bg-anvaya-ink/10 text-anvaya-ink/60 dark:bg-white/5"
    >
      <i class="mdi mdi-image-outline text-2xl"></i>
    </div>
    <slot />
  </div>
</template>

<script setup lang="ts">
import { ref, watch } from "vue";
import Skeleton from "./Skeleton.vue";

defineOptions({ inheritAttrs: false });
const props = defineProps<{ src?: string; alt?: string; eager?: boolean; fallback?: string }>();

const loaded = ref(false);
const failed = ref(false);
watch(
  () => props.src,
  () => {
    loaded.value = false;
    failed.value = false;
  }
);
function onError(e: Event) {
  const img = e.target as HTMLImageElement;
  if (props.fallback && img.src !== props.fallback) {
    img.src = props.fallback;
    return;
  }
  failed.value = true;
  loaded.value = true;
}
</script>
