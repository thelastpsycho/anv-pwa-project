<!-- Bottom sheet with a picture, title, price and description (offers, events, trending). -->
<template>
  <div class="fixed inset-0 z-50 flex items-end justify-center bg-black/50 backdrop-blur-sm" @click="$emit('close')">
    <div
      class="max-h-[90vh] w-full max-w-[430px] overflow-y-auto rounded-t-2xl bg-white dark:bg-gray-800"
      role="dialog"
      :aria-label="title"
      @click.stop
    >
      <SmartImage :src="image" :alt="title" class="h-56 w-full" eager>
        <button
          type="button"
          aria-label="Close"
          class="absolute right-3 top-3 flex h-11 w-11 items-center justify-center rounded-full bg-black/40 text-white"
          @click="$emit('close')"
        >
          <i class="mdi mdi-close text-xl"></i>
        </button>
      </SmartImage>
      <div class="p-5" style="padding-bottom: max(20px, env(safe-area-inset-bottom))">
        <p v-if="kicker" class="text-[13px] font-semibold">{{ kicker }}</p>
        <h3 class="mt-1 text-xl font-bold leading-snug">{{ title }}</h3>
        <p v-if="price" class="mt-1 text-lg font-bold">{{ price }}</p>
        <p
          v-for="(p, i) in paragraphs"
          :key="i"
          class="mt-2 whitespace-pre-line text-[15px] leading-relaxed text-anvaya-ink/90 dark:text-gray-300"
        >
          {{ p }}
        </p>
        <slot />
        <button type="button" class="mt-5 h-[50px] w-full rounded-[14px] bg-anvaya-ink font-semibold text-white" @click="actionLabel ? $emit('action') : $emit('close')">
          {{ actionLabel || "Close" }}
        </button>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from "vue";
import SmartImage from "./SmartImage.vue";

const props = defineProps<{
  image?: string;
  title: string;
  kicker?: string;
  price?: string;
  description?: string | string[];
  actionLabel?: string;
}>();
defineEmits<{ (e: "close"): void; (e: "action"): void }>();

const paragraphs = computed(() =>
  Array.isArray(props.description) ? props.description : props.description ? [props.description] : []
);
</script>
