<script setup lang="ts">
import PageHeader from "@/components/PageHeader.vue";
import { ref, onMounted } from "vue";
import Skeleton from "@/components/ui/Skeleton.vue";
import SmartImage from "@/components/ui/SmartImage.vue";
import OfferSheet from "@/components/ui/OfferSheet.vue";
import { niceTitle, asList } from "@/utils/text";
import { collection, getDocs } from "firebase/firestore";
import { db } from "@/config/firebase";
import type { Offer } from "@/types/offers";

const offers = ref<Offer[]>([]);
const loading = ref(true);
const selected = ref<Offer | null>(null);

async function loadOffers() {
  try {
    const querySnapshot = await getDocs(collection(db, "offers"));
    offers.value = querySnapshot.docs.map((doc) => ({
      ...doc.data(),
      id: doc.id,
      sortOrder: doc.data().sortOrder || 0
    })) as unknown as Offer[];
    // Sort offers by sortOrder
    offers.value.sort((a, b) => (a.sortOrder || 0) - (b.sortOrder || 0));
  } catch (error) {
    console.error("Error loading offers:", error);
  } finally {
    loading.value = false;
  }
}

onMounted(() => {
  loadOffers();
});
</script>

<template>
  <div class="events pb-6">
    <PageHeader title="What's On" />

    <div class="space-y-3.5 pt-4">
      <template v-if="loading">
        <div v-for="n in 3" :key="n" class="mx-4 overflow-hidden rounded-2xl bg-white dark:bg-gray-800">
          <Skeleton class="h-[140px] w-full" />
          <div class="space-y-2 p-4">
            <Skeleton class="h-5 w-2/3 rounded" />
            <Skeleton class="h-6 w-40 rounded-full" />
            <Skeleton class="h-4 w-full rounded" />
          </div>
        </div>
      </template>

      <template v-else>
        <button
          v-for="offer in offers"
          :key="offer.id"
          type="button"
          class="mx-4 block w-[calc(100%-2rem)] overflow-hidden rounded-2xl bg-white text-left dark:bg-gray-800"
          @click="selected = offer"
        >
          <SmartImage :src="offer.image" :alt="offer.title" class="h-[140px] w-full">
            <span
              v-if="offer.date"
              class="absolute left-3 top-3 flex h-6 max-w-[85%] items-center gap-1 truncate rounded-full bg-white/95 px-2.5 text-[11px] font-bold !text-[#3d5a64]"
            >
              <i class="mdi mdi-map-marker-outline"></i>{{ offer.date }}
            </span>
          </SmartImage>
          <span class="block px-4 pb-3.5 pt-3">
            <span class="block text-lg font-bold leading-snug">{{ niceTitle(offer.title) }}</span>
            <span
              v-if="offer.price"
              class="mt-1.5 inline-flex h-[26px] items-center gap-1.5 rounded-full bg-anvaya-ink/[0.08] px-2.5 text-[13px] font-bold dark:bg-white/10"
            >
              <i class="mdi mdi-tag-outline"></i>{{ offer.price }}
            </span>
            <span
              v-if="asList(offer.details).length || offer.description"
              class="mt-2 line-clamp-2 block text-sm leading-relaxed text-anvaya-ink/90 dark:text-gray-300"
            >
              {{ asList(offer.details)[0] || offer.description }}
            </span>
          </span>
        </button>

        <p v-if="!offers.length" class="px-6 py-10 text-center text-[15px]">Nothing scheduled right now — check back soon.</p>
      </template>
    </div>

    <OfferSheet
      v-if="selected"
      :image="selected.image"
      :title="niceTitle(selected.title)"
      :kicker="selected.date"
      :price="selected.price"
      :description="asList(selected.details).length ? asList(selected.details) : selected.description"
      @close="selected = null"
    />
  </div>
</template>
