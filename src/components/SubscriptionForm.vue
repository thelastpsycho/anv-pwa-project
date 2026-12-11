<template>
  <section class="rounded-2xl bg-white p-4 dark:bg-gray-800" aria-labelledby="stay-connected-title">
    <div class="flex items-center gap-3">
      <span class="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-xl bg-anvaya-ink/[0.08] dark:bg-white/10">
        <i class="mdi mdi-email-outline text-xl"></i>
      </span>
      <div class="min-w-0">
        <h2 id="stay-connected-title" class="text-base font-bold leading-tight">Stay connected</h2>
        <p class="text-[13px] leading-snug text-anvaya-ink/90 dark:text-gray-300">Offers and news from The Anvaya Bali</p>
      </div>
    </div>

    <form class="mt-3 flex gap-2" @submit.prevent="handleSubmit">
      <label for="email-input" class="sr-only">Email address</label>
      <input
        id="email-input"
        v-model="email"
        type="email"
        inputmode="email"
        autocomplete="email"
        required
        :disabled="isSubmitting"
        placeholder="Your email"
        class="h-11 min-w-0 flex-1 rounded-xl bg-anvaya-mist px-3 text-base outline-none placeholder:text-anvaya-ink/60 dark:placeholder:text-gray-400 focus:ring-2 focus:ring-anvaya-ink/30 disabled:opacity-60 dark:bg-gray-700 dark:text-gray-100"
        @input="clearMessage"
      />
      <button
        type="submit"
        :disabled="isSubmitting || !email.trim()"
        class="h-11 flex-shrink-0 rounded-xl bg-anvaya-ink px-4 text-[15px] font-semibold text-white disabled:opacity-50"
      >
        <i v-if="isSubmitting" class="mdi mdi-loading mdi-spin"></i>
        <span v-else>Subscribe</span>
      </button>
    </form>

    <p
      v-if="message.text"
      role="status"
      class="mt-2 text-[13px] font-medium"
      :class="message.type === 'success' ? 'text-green-700 dark:text-green-400' : 'text-red-700 dark:text-red-400'"
    >
      {{ message.text }}
    </p>

    <p class="mt-2 text-xs leading-snug text-anvaya-ink/90 dark:text-gray-400">
      By subscribing you agree to our
      <router-link to="/terms-and-conditions" class="font-semibold underline">Terms</router-link>
      and to receive marketing emails.
    </p>
  </section>
</template>

<script setup lang="ts">
import { ref } from 'vue';
import { submitEmailToInsider, isValidEmail } from '@/services/insiderOne';

const email = ref('');
const isSubmitting = ref(false);
const message = ref<{ type: 'success' | 'error'; text: string }>({ type: 'success', text: '' });

const handleSubmit = async () => {
  // Clear previous message
  message.value = { type: 'success', text: '' };

  // Validate email
  const trimmedEmail = email.value.trim();
  if (!trimmedEmail) {
    message.value = { type: 'error', text: 'Please enter your email address.' };
    return;
  }

  if (!isValidEmail(trimmedEmail)) {
    message.value = { type: 'error', text: 'Please enter a valid email address.' };
    return;
  }

  // Submit to Insider One
  isSubmitting.value = true;
  try {
    const result = await submitEmailToInsider(trimmedEmail);
    message.value = { type: result.success ? 'success' : 'error', text: result.message };

    // Clear email on success
    if (result.success) {
      email.value = '';
    }
  } catch (error) {
    message.value = {
      type: 'error',
      text: 'An unexpected error occurred. Please try again.',
    };
    console.error('Subscription error:', error);
  } finally {
    isSubmitting.value = false;
  }
};

const clearMessage = () => {
  if (message.value.text) {
    message.value = { type: 'success', text: '' };
  }
};
</script>
