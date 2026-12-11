<script setup lang="ts">
import { ref, onMounted, computed, onUnmounted } from "vue";
import { useRouter } from "vue-router";
import { useAuthStore } from "@/stores/auth";
import { useThemeStore } from "@/stores/theme";
import SubscriptionForm from "@/components/SubscriptionForm.vue";
import GuestFeedbackModal from "@/components/GuestFeedbackModal.vue";
import FestiveBackdrop from "@/components/festive/FestiveBackdrop.vue";
import FestiveAccessory from "@/components/festive/FestiveAccessory.vue";
import ExploreDecor from "@/components/festive/ExploreDecor.vue";
import Skeleton from "@/components/ui/Skeleton.vue";
import SmartImage from "@/components/ui/SmartImage.vue";
import ServiceIcon, { type ServiceIconName } from "@/components/festive/ServiceIcon.vue";
import type { TrendingItem } from "@/types/trending";
import { collection, getDocs, doc, getDoc } from "firebase/firestore";
import { db } from "@/config/firebase";
import type { RouteLocationRaw } from "vue-router";

const router = useRouter();
const authStore = useAuthStore();
const theme = useThemeStore();

const isLoaded = ref(false);
const trendingItems = ref<TrendingItem[]>([]);
const loadingTrending = ref(true);
const showFeedbackModal = ref(false);
const selectedOffer = ref<TrendingItem | null>(null);

/* ---------- Header ---------- */
const todayLabel = computed(() =>
  new Intl.DateTimeFormat("en-GB", {
    weekday: "long",
    day: "numeric",
    month: "long",
    timeZone: "Asia/Makassar",
  })
    .format(new Date())
    .toUpperCase()
);
// White header text over the night sky; brand ink otherwise.
const headerInk = computed(() => (theme.isFestiveNight ? "text-white" : "text-anvaya-ink dark:text-anvaya-light"));
// With no "Happening now" row, the Explore title sits on the night sky too.
const exploreInk = computed(() =>
  theme.isFestiveNight && !trendingItems.value.length ? "text-white" : "text-anvaya-ink dark:text-anvaya-light"
);

/* ---------- Explore grid ---------- */
const services: { id: ServiceIconName; title: string; to: RouteLocationRaw }[] = [
  { id: "dining", title: "Dining", to: { name: "restaurant" } },
  { id: "spa", title: "Spa", to: { name: "wellness" } },
  { id: "activities", title: "Activities", to: { name: "activities" } },
  { id: "events", title: "What's On", to: { name: "events" } },
  { id: "around", title: "Around Us", to: { name: "around" } },
  { id: "info", title: "Info", to: { name: "information" } },
  { id: "tv", title: "TV Guide", to: { name: "information", query: { tab: "tv" } } },
  { id: "feedback", title: "Feedback", to: { name: "survey" } },
];

/* ---------- Guest feedback popup ---------- */
const handleFeedbackSubmit = async (payload: { missingFacility: string; whyImprove: string }) => {
  try {
    await fetch("https://workflow.anvayabali.com/webhook/75295790-e259-46c2-8ee5-dd9abd61a6c6", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        mainQuestion: payload.missingFacility,
        followUp: payload.whyImprove,
        timestamp: new Date().toISOString(),
      }),
    });
  } catch (error) {
    console.error("Error submitting guest feedback:", error);
  } finally {
    showFeedbackModal.value = false;
  }
};

/* ---------- Weather ---------- */
let weatherInterval: number | undefined;

const weatherCodes: Record<number, string> = {
  0: "Clear sky", 1: "Mainly clear", 2: "Partly cloudy", 3: "Overcast",
  45: "Foggy", 48: "Depositing rime fog", 51: "Light drizzle", 53: "Moderate drizzle",
  55: "Dense drizzle", 61: "Slight rain", 63: "Moderate rain", 65: "Heavy rain",
  80: "Slight rain showers", 81: "Moderate rain showers", 82: "Violent rain showers",
};
const weatherIcons: Record<number, string> = {
  0: "mdi-weather-sunny", 1: "mdi-weather-partly-cloudy", 2: "mdi-weather-partly-cloudy",
  3: "mdi-weather-cloudy", 45: "mdi-weather-fog", 48: "mdi-weather-fog", 51: "mdi-weather-rainy",
  53: "mdi-weather-pouring", 55: "mdi-weather-pouring", 61: "mdi-weather-rainy",
  63: "mdi-weather-pouring", 65: "mdi-weather-pouring", 80: "mdi-weather-rainy",
  81: "mdi-weather-pouring", 82: "mdi-weather-lightning-rainy",
};

interface WeatherData {
  current_weather: { temperature: number; weathercode: number };
  lastFetched?: number;
}
const weather = ref<WeatherData | null>(null);
const weatherDescription = computed(() =>
  weather.value ? weatherCodes[weather.value.current_weather.weathercode] || "—" : ""
);
const weatherIcon = computed(() =>
  weather.value ? weatherIcons[weather.value.current_weather.weathercode] || "mdi-weather-cloudy" : "mdi-weather-cloudy"
);

const fetchWeather = async () => {
  try {
    const response = await fetch(
      "https://api.open-meteo.com/v1/forecast?latitude=-8.7213&longitude=115.1697&timezone=Asia/Makassar&current=temperature_2m,weathercode&forecast_days=1"
    );
    if (!response.ok) throw new Error("Weather API response was not ok");
    const data = await response.json();
    weather.value = {
      current_weather: { temperature: data.current.temperature_2m, weathercode: data.current.weathercode },
      lastFetched: Date.now(),
    };
    localStorage.setItem("weatherData", JSON.stringify(weather.value));
  } catch (error) {
    console.error("Error fetching weather:", error);
    const cached = localStorage.getItem("weatherData");
    if (cached) weather.value = JSON.parse(cached);
  }
};

/* ---------- Trending ---------- */
async function loadTrendingItems() {
  try {
    const snap = await getDocs(collection(db, "trending"));
    trendingItems.value = snap.docs.map((d) => ({ id: d.id, ...d.data() })) as TrendingItem[];
  } catch (error) {
    console.error("Error loading trending items:", error);
  } finally {
    loadingTrending.value = false;
  }
}

const handleOfferAction = (offer: TrendingItem) => {
  if (offer.type === "activity") router.push({ name: "activities" });
  selectedOffer.value = null;
};

/* ---------- Lifecycle ---------- */
onMounted(() => {
  requestAnimationFrame(() => (isLoaded.value = true));

  getDoc(doc(db, "settings", "general"))
    .then((settingsDoc) => {
      let isEnabled = true;
      if (settingsDoc.exists() && typeof settingsDoc.data().enableFeedbackModal !== "undefined") {
        isEnabled = settingsDoc.data().enableFeedbackModal;
      }
      if (isEnabled) setTimeout(() => (showFeedbackModal.value = true), 2000);
    })
    .catch((err) => console.error("Error checking settings:", err));

  fetchWeather();
  weatherInterval = window.setInterval(fetchWeather, 900000);
  loadTrendingItems();
});

onUnmounted(() => {
  if (weatherInterval) clearInterval(weatherInterval);
});
</script>

<template>
  <div>
  <div class="relative min-h-screen overflow-x-hidden bg-anvaya-mist pb-32 dark:bg-gray-900">
    <FestiveBackdrop />

    <div
      class="relative z-10 transition-opacity duration-500"
      :class="isLoaded ? 'opacity-100' : 'opacity-0'"
      style="padding-top: calc(env(safe-area-inset-top) + 40px)"
    >
      <!-- Large-title header -->
      <header class="flex items-end justify-between px-5">
        <div :class="headerInk">
          <p class="text-[13px] font-semibold tracking-wide">{{ todayLabel }}</p>
          <h1 class="mt-0.5 text-[34px] font-bold leading-tight tracking-tight">Today</h1>
        </div>
        <div class="mb-0.5 flex items-center">
          <router-link
            to="/profile"
            :aria-label="authStore.roomNumber ? `Profile, room ${authStore.roomNumber}` : 'Profile'"
            class="relative flex h-11 w-11 items-center justify-center rounded-full bg-anvaya-ink text-[13px] font-bold text-white"
          >
            <span v-if="authStore.roomNumber">{{ authStore.roomNumber }}</span>
            <i v-else class="mdi mdi-account text-xl"></i>
            <FestiveAccessory :hat-offset="[-12, -10]" :antler-size="44" :antler-top="-13" />
          </router-link>
        </div>
      </header>

      <!-- Weather pill -->
      <div class="px-5 pt-2.5">
        <span
          class="inline-flex h-8 items-center gap-1.5 rounded-full bg-white px-3 text-[13px] font-semibold text-anvaya-ink dark:bg-gray-800 dark:text-anvaya-light"
        >
          <template v-if="weather">
            <i :class="['mdi', weatherIcon, 'text-base']"></i>
            {{ Math.round(weather.current_weather.temperature) }}° · {{ weatherDescription }} · Kuta
          </template>
          <template v-else><Skeleton class="h-3.5 w-44 rounded" /></template>
        </span>
      </div>

      <!-- Happening now -->
      <section v-if="loadingTrending || trendingItems.length" class="pt-5">
        <h2 class="px-5 pb-2 text-xl font-bold" :class="headerInk">Happening now</h2>
        <div class="scrollbar-hide flex snap-x snap-mandatory gap-3 overflow-x-auto px-5 pb-1">
          <template v-if="loadingTrending">
            <Skeleton v-for="n in 2" :key="n" class="h-44 w-[290px] flex-shrink-0 rounded-[18px]" />
          </template>
          <button
            v-for="item in trendingItems"
            :key="item.id"
            type="button"
            class="relative h-44 w-[290px] flex-shrink-0 snap-start overflow-hidden rounded-[18px] bg-anvaya-ink/15 text-left text-white shadow-[0_6px_18px_rgba(61,90,100,0.12)]"
            @click="selectedOffer = item"
          >
            <SmartImage :src="item.image" :alt="item.title" class="!absolute inset-0 h-full w-full" />
            <span class="absolute inset-0 bg-gradient-to-t from-black/65 via-black/20 to-transparent"></span>
            <span
              class="absolute left-3 top-3 flex h-6 items-center rounded-full bg-white/95 px-2.5 text-[11px] font-bold uppercase !text-[#3d5a64]"
            >
              {{ item.type }}
            </span>
            <span class="absolute inset-x-3.5 bottom-3">
              <span class="block text-[17px] font-bold leading-snug">{{ item.title }}</span>
              <span v-if="item.validUntil" class="mt-0.5 block text-[13px] opacity-90">Until {{ item.validUntil }}</span>
            </span>
          </button>
        </div>
      </section>

      <!-- Explore -->
      <section class="pt-6">
        <h2 class="px-5 pb-2.5 text-xl font-bold" :class="exploreInk">Explore</h2>
        <div
          class="relative mx-4 overflow-hidden rounded-[18px] bg-white px-2 pt-5 shadow-[0_4px_14px_rgba(61,90,100,0.06)] transition-[padding] dark:bg-gray-800"
          :class="theme.isFestive ? 'pb-16' : 'pb-4'"
        >
          <div class="grid grid-cols-4 gap-y-[18px]">
            <router-link
              v-for="s in services"
              :key="s.id"
              :to="s.to"
              class="flex flex-col items-center gap-1.5 text-xs font-medium text-anvaya-ink dark:text-anvaya-light"
            >
              <span
                class="relative flex h-14 w-14 items-center justify-center rounded-2xl"
                :class="theme.isFestive ? 'bg-anvaya-mist dark:bg-gray-700' : 'bg-anvaya-ink/[0.08] dark:bg-white/10'"
              >
                <ServiceIcon :name="s.id" :colourful="theme.isFestive" />
                <FestiveAccessory />
              </span>
              {{ s.title }}
            </router-link>
          </div>
          <ExploreDecor />
        </div>
      </section>

      <div class="mx-4 mt-6">
        <SubscriptionForm />
      </div>
    </div>

    <!-- Trending item detail -->
    <div
      v-if="selectedOffer"
      class="fixed inset-0 z-50 flex items-end justify-center bg-black/50 backdrop-blur-sm sm:items-center sm:p-4"
      @click="selectedOffer = null"
    >
      <div
        class="w-full max-w-md overflow-hidden rounded-t-2xl bg-white shadow-xl sm:rounded-2xl dark:bg-gray-800"
        role="dialog"
        :aria-label="selectedOffer.title"
        @click.stop
      >
        <div class="relative h-60">
          <SmartImage :src="selectedOffer.image" :alt="selectedOffer.title" class="h-full w-full" eager />
          <button
            type="button"
            aria-label="Close"
            class="absolute right-3 top-3 flex h-11 w-11 items-center justify-center rounded-full bg-black/40 text-white"
            @click="selectedOffer = null"
          >
            <i class="mdi mdi-close text-xl"></i>
          </button>
          <span
            v-if="selectedOffer.validUntil"
            class="absolute bottom-3 left-3 rounded-full bg-white/95 px-2.5 py-1 text-xs font-semibold !text-[#3d5a64]"
          >
            Until {{ selectedOffer.validUntil }}
          </span>
        </div>
        <div class="p-5" style="padding-bottom: max(20px, env(safe-area-inset-bottom))">
          <h3 class="text-xl font-bold text-anvaya-ink dark:text-anvaya-light">{{ selectedOffer.title }}</h3>
          <p class="mt-2 text-[15px] leading-relaxed text-anvaya-ink/90 dark:text-gray-300">{{ selectedOffer.description }}</p>
          <button
            type="button"
            class="mt-5 h-[52px] w-full rounded-[14px] bg-anvaya-ink text-[17px] font-semibold text-white"
            @click="handleOfferAction(selectedOffer)"
          >
            {{ selectedOffer.type === "activity" ? "Book now" : "Close" }}
          </button>
        </div>
      </div>
    </div>
  </div>

  <GuestFeedbackModal :show="showFeedbackModal" @close="showFeedbackModal = false" @submit="handleFeedbackSubmit" />
  </div>
</template>

<style>
.scrollbar-hide {
  -ms-overflow-style: none;
  scrollbar-width: none;
}
.scrollbar-hide::-webkit-scrollbar {
  display: none;
}
</style>
