<script setup lang="ts">
import { ref, computed, onMounted } from "vue";
import Skeleton from "@/components/ui/Skeleton.vue";
import SmartImage from "@/components/ui/SmartImage.vue";
import OfferSheet from "@/components/ui/OfferSheet.vue";
import PageHeader from "@/components/PageHeader.vue";
import { collection, getDocs } from "firebase/firestore";
import { db } from "@/config/firebase";
import type { Attraction } from "@/types/attractions";

const loading = ref(true);
const category = ref("All");
const selected = ref<Attraction | null>(null);
const attractions = ref<Attraction[]>([]);
const categories = computed(() => ["All", ...new Set(attractions.value.map((a) => a.category).filter(Boolean))]);
const filtered = computed(() =>
  category.value === "All" ? attractions.value : attractions.value.filter((a) => a.category === category.value)
);
const directionsUrl = (place: string) =>
  `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(`${place}, Kuta, Bali`)}`;
function openDirections(place: string) {
  selected.value = null;
  window.open(directionsUrl(place), "_blank", "noopener");
}

async function loadAttractions() {
  try {
    const querySnapshot = await getDocs(collection(db, "attractions"));
    attractions.value = querySnapshot.docs.map((doc) => ({
      ...doc.data(),
      id: doc.id,
    })) as unknown as Attraction[];
  } catch (error) {
    console.error("Error loading attractions:", error);
  } finally {
    loading.value = false;
  }
}

onMounted(() => {
  loadAttractions();
});
</script>

<template>
  <div class="around pb-6">
    <PageHeader title="Around Us" />

    <div class="pt-3.5">
      <div class="scrollbar-hide flex gap-2 overflow-x-auto px-4 pb-1">
        <template v-if="loading">
          <Skeleton v-for="n in 4" :key="n" class="h-9 w-20 flex-shrink-0 rounded-full" />
        </template>
        <template v-else>
          <button
            v-for="c in categories"
            :key="c"
            type="button"
            class="h-9 flex-shrink-0 rounded-full px-3.5 text-sm font-semibold"
            :class="category === c ? 'bg-anvaya-ink text-white' : 'bg-white dark:bg-gray-800'"
            @click="category = c"
          >
            {{ c }}
          </button>
        </template>
      </div>

      <div class="mx-4 mt-3.5 overflow-hidden rounded-2xl bg-white dark:bg-gray-800">
        <template v-if="loading">
          <div v-for="n in 6" :key="n" class="flex items-center gap-3 px-4 py-2.5">
            <Skeleton class="h-14 w-14 flex-shrink-0 rounded-xl" />
            <div class="flex-1 space-y-2"><Skeleton class="h-4 w-2/3 rounded" /><Skeleton class="h-3 w-1/3 rounded" /></div>
            <Skeleton class="h-11 w-11 rounded-full" />
          </div>
        </template>
        <template v-else>
          <div v-for="(a, i) in filtered" :key="a.id" class="flex items-center gap-3 py-2.5 pl-4 pr-3">
            <SmartImage :src="a.image" :alt="a.title" class="h-14 w-14 flex-shrink-0 rounded-xl" />
            <button
              type="button"
              class="flex min-w-0 flex-1 flex-col justify-center self-stretch text-left"
              :class="i < filtered.length - 1 ? 'border-b border-anvaya-ink/10' : ''"
              @click="selected = a"
            >
              <span class="truncate text-base font-semibold">{{ a.title }}</span>
              <span class="mt-0.5 flex items-center gap-1 text-[13px]">
                {{ a.category }} · <i class="mdi mdi-walk"></i> {{ a.distance }}
              </span>
            </button>
            <a
              :href="directionsUrl(a.title)"
              target="_blank"
              rel="noopener"
              :aria-label="`Directions to ${a.title}`"
              class="flex h-11 w-11 flex-shrink-0 items-center justify-center rounded-full bg-anvaya-ink/[0.08] dark:bg-white/10"
            >
              <i class="mdi mdi-navigation-variant-outline text-xl"></i>
            </a>
          </div>
          <p v-if="!filtered.length" class="px-6 py-8 text-center text-[15px]">Nothing to show here yet.</p>
        </template>
      </div>
    </div>

    <OfferSheet
      v-if="selected"
      :image="selected.image"
      :title="selected.title"
      :kicker="`${selected.category} · ${selected.distance}`"
      :description="selected.description"
      action-label="Get directions"
      @close="selected = null"
      @action="openDirections(selected.title)"
    />
  </div>
</template>
