<script setup lang="ts">
import { computed } from "vue";
import { useRoute } from "vue-router";
import { useSearchStore } from "@/stores/search";
import FestiveAccessory from "@/components/festive/FestiveAccessory.vue";

const route = useRoute();
const searchStore = useSearchStore();

type Tab = { id: string; label: string; to?: string; icon: string; filledIcon?: string };

const tabs: Tab[] = [
  {
    id: "home",
    label: "Today",
    to: "/",
    icon: '<path d="M3 11l9-7 9 7v9a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z"/>',
    filledIcon: '<path d="M3 11l9-7 9 7v9a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z" fill="currentColor"/>',
  },
  { id: "search", label: "Search", icon: '<circle cx="11" cy="11" r="7"/><path d="m20 20-4-4"/>' },
  { id: "chat", label: "Chat", to: "/chat", icon: '<path d="M4 5h16v11H8l-4 4z"/>' },
  { id: "map", label: "Map", to: "/map", icon: '<path d="M9 4 3 6v14l6-2 6 2 6-2V4l-6 2z"/><path d="M9 4v14M15 6v14"/>' },
  {
    id: "profile",
    label: "Profile",
    to: "/profile",
    icon: '<circle cx="12" cy="8" r="4"/><path d="M4 21c1-4 4-6 8-6s7 2 8 6"/>',
  },
];

const activeId = computed(() => {
  if (searchStore.showSearchOverlay) return "search";
  return tabs.find((t) => t.to && (t.to === "/" ? route.path === "/" : route.path.startsWith(t.to)))?.id;
});

const openSearch = () => searchStore.setSearchOverlay(true);
</script>

<template>
  <nav
    aria-label="Main"
    class="fixed inset-x-0 bottom-0 z-40 grid grid-cols-5 border-t border-anvaya-ink/10 bg-white/90 pt-1.5 backdrop-blur-xl dark:border-gray-800 dark:bg-gray-900/90 sm:inset-x-auto sm:left-1/2 sm:w-full sm:max-w-[430px] sm:-translate-x-1/2"
    style="padding-bottom: max(10px, env(safe-area-inset-bottom))"
  >
    <template v-for="tab in tabs" :key="tab.id">
      <component
        :is="tab.to ? 'router-link' : 'button'"
        v-bind="tab.to ? { to: tab.to } : { type: 'button' }"
        :aria-current="activeId === tab.id ? 'page' : undefined"
        class="flex min-h-[48px] flex-col items-center justify-center gap-0.5 text-[10px] text-anvaya-ink dark:text-anvaya-light"
        :class="activeId === tab.id ? 'font-bold' : 'font-medium'"
        @click="tab.to ? undefined : openSearch()"
      >
        <span class="relative flex">
          <svg
            width="26"
            height="26"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            stroke-width="1.75"
            stroke-linecap="round"
            stroke-linejoin="round"
            aria-hidden="true"
            v-html="activeId === tab.id && tab.filledIcon ? tab.filledIcon : tab.icon"
          />
          <FestiveAccessory
            v-if="tab.id === 'home'"
            :hat-size="18"
            :hat-offset="[-8, -9]"
            :antler-size="34"
            :antler-top="-10"
          />
        </span>
        {{ tab.label }}
      </component>
    </template>
  </nav>
</template>
