<template>
  <div class="restaurant pb-28">
    <PageHeader title="Dining" />

    <!-- Offers -->
    <section class="pt-4">
      <div class="flex items-baseline justify-between px-5 pb-2">
        <h2 class="text-xl font-bold">Offers</h2>
        <router-link to="/events" class="text-[15px]">See all</router-link>
      </div>
      <div class="scrollbar-hide flex snap-x gap-3 overflow-x-auto px-5 pb-1">
        <template v-if="loadingPromos">
          <div v-for="n in 3" :key="n" class="w-[150px] flex-shrink-0">
            <Skeleton class="h-[100px] w-full rounded-xl" />
            <Skeleton class="mt-2 h-4 w-28 rounded" />
          </div>
        </template>
        <template v-else>
          <button
            v-for="promo in fbPromotions"
            :key="promo.id"
            type="button"
            class="w-[150px] flex-shrink-0 snap-start text-left"
            @click="selectedPromo = promo"
          >
            <SmartImage :src="promo.image" :alt="promo.title" class="h-[100px] w-full rounded-xl" />
            <span class="mt-1.5 block text-sm font-semibold leading-tight">{{ niceTitle(promo.title) }}</span>
          </button>
        </template>
      </div>
    </section>

    <!-- Venue picker -->
    <div class="mx-4 mt-5">
      <Skeleton v-if="loadingVenues" class="h-10 w-full rounded-[10px]" />
      <Segmented
        v-else-if="diningVenues.length > 1"
        v-model="venueId"
        :options="diningVenues.map((v) => ({ value: v.id, label: shortName(v.name) }))"
      />
    </div>

    <!-- Venue card -->
    <div v-if="loadingVenues" class="mx-4 mt-3 overflow-hidden rounded-2xl bg-white dark:bg-gray-800">
      <Skeleton class="h-[170px] w-full" />
      <div class="space-y-2 p-4">
        <Skeleton class="h-6 w-1/2 rounded" />
        <Skeleton class="h-4 w-full rounded" />
        <Skeleton class="h-4 w-4/5 rounded" />
      </div>
    </div>
    <article v-else-if="venue" class="mx-4 mt-3 overflow-hidden rounded-2xl bg-white dark:bg-gray-800">
      <SmartImage :src="venue.image" :alt="venue.name" class="h-[170px] w-full" eager>
        <span
          v-if="venue.hours"
          class="absolute bottom-3 left-3 flex h-[26px] items-center gap-1.5 rounded-full bg-white/95 px-2.5 text-xs font-bold !text-[#3d5a64]"
        >
          <i class="mdi mdi-clock-outline"></i> Open daily · {{ venue.hours }}
        </span>
      </SmartImage>
      <div class="px-4 pb-1 pt-3.5">
        <img v-if="venue.logo && logos[venue.name]" :src="logos[venue.name]" :alt="venue.name" class="h-10 dark:invert" />
        <h2 v-else class="text-[22px] font-bold">{{ venue.name }}</h2>
        <p class="mt-1.5 text-[15px] leading-relaxed text-anvaya-ink/90 dark:text-gray-300">{{ venue.description }}</p>
      </div>
      <div class="mt-1">
        <div v-for="(r, i) in venueRows" :key="r.icon" class="flex min-h-[50px] items-center gap-3 pl-4">
          <i :class="['mdi', r.icon, 'text-xl opacity-90']"></i>
          <div
            class="flex flex-1 items-center self-stretch pr-4 text-base"
            :class="i < venueRows.length - 1 ? 'border-b border-anvaya-ink/10' : ''"
          >
            {{ r.text }}
          </div>
        </div>
      </div>
    </article>

    <p v-if="!loadingVenues && !venue" class="px-6 py-10 text-center text-[15px]">
      Dining information is not available right now.
    </p>

    <!-- Sticky actions -->
    <div
      v-if="venue"
      class="fixed bottom-[calc(84px+env(safe-area-inset-bottom))] left-1/2 z-30 flex w-full -translate-x-1/2 gap-2.5 border-t border-anvaya-ink/10 bg-anvaya-mist/95 px-4 py-2.5 backdrop-blur-xl sm:max-w-[430px] dark:bg-gray-900/95"
    >
      <a
        :href="venue.menuLink || undefined"
        target="_blank"
        rel="noopener"
        class="flex h-[50px] flex-1 items-center justify-center rounded-[14px] bg-anvaya-ink/[0.08] text-base font-semibold dark:bg-white/10"
        :class="{ 'pointer-events-none opacity-50': !venue.menuLink }"
        :aria-disabled="!venue.menuLink"
      >
        View menu
      </a>
      <button
        type="button"
        class="h-[50px] flex-1 rounded-[14px] bg-anvaya-ink text-base font-semibold text-white"
        @click="handleReserveClick(venue)"
      >
        Reserve a table
      </button>
    </div>

    <!-- Offer detail sheet -->
    <OfferSheet
      v-if="selectedPromo"
      :image="selectedPromo.image"
      :title="niceTitle(selectedPromo.title)"
      :kicker="selectedPromo.validUntil"
      :price="selectedPromo.price"
      :description="selectedPromo.description"
      @close="selectedPromo = null"
    />

    <TableReservationModal
      v-if="selectedVenue"
      :venue-id="selectedVenue.id"
      :venue-name="selectedVenue.name"
      :is-open="!!selectedVenue"
      @close="selectedVenue = null"
      @success="handleReservationSuccess"
    />
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from "vue";
import Skeleton from "@/components/ui/Skeleton.vue";
import SmartImage from "@/components/ui/SmartImage.vue";
import Segmented from "@/components/ui/Segmented.vue";
import OfferSheet from "@/components/ui/OfferSheet.vue";
import { niceTitle } from "@/utils/text";
import PageHeader from "@/components/PageHeader.vue";
import TableReservationModal from "@/components/TableReservationModal.vue";
import KunyitLogo from "@/assets/Kunyit Restaurant.svg";
import SandsLogo from "@/assets/Sands Restaurant.svg";
import { useAuthStore } from "@/stores/auth";
import { useRouter } from "vue-router";
import { collection, getDocs } from "firebase/firestore";
import { db } from "@/config/firebase";
import type { DiningVenue } from "@/types/dining";
import type { FBPromotion } from "@/types/promotions";

const router = useRouter();
const authStore = useAuthStore();
const selectedVenue = ref<DiningVenue | null>(null);
const selectedPromo = ref<FBPromotion | null>(null);
const diningVenues = ref<DiningVenue[]>([]);
const fbPromotions = ref<FBPromotion[]>([]);
const loadingVenues = ref(true);
const loadingPromos = ref(true);
const venueId = ref("");
const venue = computed(() => diningVenues.value.find((v) => v.id === venueId.value) ?? diningVenues.value[0]);
const venueRows = computed(() =>
  [
    { icon: "mdi-silverware", text: venue.value?.cuisine },
    { icon: "mdi-tshirt-crew-outline", text: venue.value?.dress },
    { icon: "mdi-information-outline", text: venue.value?.additionalInfo },
  ].filter((r) => r.text)
);
const shortName = (name: string) => name.replace(/\s+Restaurant$/i, "");

const logos: { [key: string]: string } = {
  "Kunyit Restaurant": KunyitLogo,
  "Sands Restaurant": SandsLogo,
};

const handleReserveClick = (venue: DiningVenue) => {
  if (!authStore.isAuthenticated) {
    localStorage.setItem("lastPath", "/restaurant");
    router.push("/profile");
    return;
  }
  selectedVenue.value = venue;
};

const handleReservationSuccess = () => {
  alert("Reservation confirmed! Check your email for details.");
  selectedVenue.value = null;
};

async function loadVenues() {
  try {
    const querySnapshot = await getDocs(collection(db, "dining"));
    diningVenues.value = querySnapshot.docs.map((doc) => ({
      ...doc.data(),
      id: doc.id,
    })) as unknown as DiningVenue[];
    if (diningVenues.value[0]) venueId.value = diningVenues.value[0].id;
  } catch (error) {
    console.error("Error loading dining venues:", error);
  } finally {
    loadingVenues.value = false;
  }
}

async function loadPromotions() {
  try {
    const querySnapshot = await getDocs(collection(db, "promotions"));
    fbPromotions.value = querySnapshot.docs.map((doc) => ({
      ...doc.data(),
      id: doc.id,
    })) as unknown as FBPromotion[];
  } catch (error) {
    console.error("Error loading promotions:", error);
  } finally {
    loadingPromos.value = false;
  }
}

onMounted(() => {
  loadVenues();
  loadPromotions();
});
</script>
