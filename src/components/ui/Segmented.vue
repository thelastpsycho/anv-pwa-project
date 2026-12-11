<!-- iOS-style segmented control. -->
<template>
  <div
    role="tablist"
    class="grid gap-0.5 rounded-[10px] bg-anvaya-ink/[0.08] p-[3px] dark:bg-white/10"
    :style="{ gridTemplateColumns: `repeat(${options.length}, minmax(0, 1fr))` }"
  >
    <button
      v-for="o in options"
      :key="o.value"
      type="button"
      role="tab"
      :aria-selected="modelValue === o.value"
      class="h-[34px] truncate rounded-lg px-1 text-sm transition-all"
      :class="
        modelValue === o.value
          ? 'bg-white font-semibold text-anvaya-ink shadow-[0_1px_3px_rgba(61,90,100,0.18)] dark:bg-gray-600 dark:text-white'
          : 'font-medium text-anvaya-ink dark:text-gray-300'
      "
      @click="$emit('update:modelValue', o.value)"
    >
      {{ o.label }}
    </button>
  </div>
</template>

<script setup lang="ts">
defineProps<{ modelValue: string; options: { value: string; label: string }[] }>();
defineEmits<{ (e: "update:modelValue", v: string): void }>();
</script>
