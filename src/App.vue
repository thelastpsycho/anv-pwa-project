<script setup lang="ts">
import { ref, onMounted, computed, watch } from "vue";
import { useRoute } from "vue-router";
import BottomNav from "@/components/BottomNav.vue";
import SplashScreen from "@/components/SplashScreen.vue";
import SearchOverlay from "@/components/SearchOverlay.vue";
import { useAppStore } from "@/stores/app";
import { useSearchStore } from "@/stores/search";
import { useAuthStore } from "@/stores/auth";
import { useThemeStore } from "@/stores/theme";
import { searchIndexService } from "@/services/searchIndex";
import CookieConsent from "@/components/CookieConsent.vue";
import { trackEvent } from '@/utils/analytics';

const showContent = ref(false);
const appStore = useAppStore();
const searchStore = useSearchStore();
const route = useRoute();

const isBackoffice = computed(() => route.path.startsWith("/backoffice"));
// Re-apply light/dark when moving between guest pages and backoffice.
watch(isBackoffice, () => useThemeStore().applyRootClass());

onMounted(async () => {
  useThemeStore().init();

  // Initialize auth store
  const authStore = useAuthStore();
  await authStore.init();

  // Initialize search index
  try {
    const searchIndex = await searchIndexService.initializeSearchIndex();
    searchStore.initializeSearchIndex(searchIndex);
  } catch (error) {
    console.error('Failed to initialize search index:', error);
  }

  if (isBackoffice.value) {
    showContent.value = true;
  }
});

const handleSplashFinished = () => {
  showContent.value = true;
};

// Example usage
trackEvent('user_action', 'button_click', 'login_button');
</script>

<template>
  <!-- Guests only ever use this on a phone, so above phone width we show it as a
       centred, phone-sized frame instead of stretching the layout full-width.
       Backoffice stays plain and full-width since staff use it on desktops. -->
  <div
    class="w-full"
    :class="isBackoffice ? '' : 'relative mx-auto min-h-screen bg-anvaya-mist dark:bg-gray-900 sm:max-w-[430px] sm:shadow-2xl'"
  >
    <SplashScreen v-if="!isBackoffice" @finished="handleSplashFinished" />

    <Transition name="fade">
      <div v-if="showContent || isBackoffice">
        <main
          class="min-h-screen"
          :class="isBackoffice ? 'bg-white' : 'bg-anvaya-mist pb-[calc(84px+env(safe-area-inset-bottom))] dark:bg-gray-900'"
        >
          <router-view v-slot="{ Component }">
            <!-- Wrapped in one keyed element: a page with several root nodes can't be
                 animated, which left the screen blank after navigating until a refresh. -->
            <Transition name="page" mode="out-in">
              <div :key="route.path">
                <component :is="Component" />
              </div>
            </Transition>
          </router-view>
        </main>
        <BottomNav v-if="!isBackoffice" />
        <SearchOverlay />
        <CookieConsent />
      </div>
    </Transition>
  </div>
</template>

<style>
.fade-enter-active,
.fade-leave-active {
  transition: opacity 0.3s ease;
}

.fade-enter-from,
.fade-leave-to {
  opacity: 0;
}

/* Page Transitions */
.page-enter-active,
.page-leave-active {
  transition: opacity 0.15s ease;
}

.page-enter-from,
.page-leave-to {
  opacity: 0;
}
</style>
