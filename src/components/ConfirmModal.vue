<template>
  <BaseModal :show="isOpen" :title="title" @close="cancel">
    <div class="p-4">
      <p class="text-anvaya-ink/90 mb-6">{{ message }}</p>
      <div class="flex justify-end gap-3">
        <button
          class="px-4 py-2 border border-gray-300 rounded-lg text-anvaya-ink/90 hover:bg-gray-100 transition-colors"
          @click="cancel"
        >
          Cancel
        </button>
        <button
          class="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors"
          @click="confirm"
        >
          {{ confirmText }}
        </button>
      </div>
    </div>
  </BaseModal>
</template>

<script setup lang="ts">
import BaseModal from './BaseModal.vue';

interface Props {
  isOpen: boolean;
  title: string;
  message: string;
  confirmText?: string;
}

const props = withDefaults(defineProps<Props>(), {
  confirmText: 'Delete',
});

const emit = defineEmits(['confirm', 'cancel']);

const confirm = () => {
  emit('confirm');
};

const cancel = () => {
  emit('cancel');
};
</script>