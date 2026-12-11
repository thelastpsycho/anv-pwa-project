<script setup lang="ts">
import { ref, computed, onMounted } from "vue";
import Skeleton from "@/components/ui/Skeleton.vue";
import SmartImage from "@/components/ui/SmartImage.vue";
import { asList } from "@/utils/text";
import PageHeader from "@/components/PageHeader.vue";
import { collection, getDocs } from "firebase/firestore";
import { db } from "@/config/firebase";
import type { WellnessService } from "@/types/wellness";
import { trackEvent } from '@/utils/analytics';

const loading = ref(true);
const wellnessServices = ref<WellnessService[]>([]);
const featured = computed(() => wellnessServices.value.filter((s) => s.hasBooking));
const others = computed(() => wellnessServices.value.filter((s) => !s.hasBooking));

async function loadServices() {
  try {
    const querySnapshot = await getDocs(collection(db, "wellness"));
    wellnessServices.value = querySnapshot.docs.map((doc) => ({
      ...doc.data(),
      id: doc.id,
    })) as unknown as WellnessService[];
  } catch (error) {
    console.error("Error loading wellness services:", error);
  } finally {
    loading.value = false;
  }
}

function handleBookNow(serviceName: string) {
  trackEvent('wellness', 'book_service', serviceName);
  window.open('https://anvayabali.com/sakantispa/', '_blank');
}

onMounted(() => {
  loadServices();
});
</script>

<template>
  <div class="wellness pb-6">
    <PageHeader title="Wellness & Spa" />

    <div class="space-y-4 pt-4">
      <!-- Loading -->
      <template v-if="loading">
        <div class="mx-4 overflow-hidden rounded-2xl bg-white dark:bg-gray-800">
          <Skeleton class="h-[190px] w-full" />
          <div class="space-y-2 p-4">
            <Skeleton class="h-6 w-1/2 rounded" />
            <Skeleton class="h-4 w-full rounded" />
            <Skeleton class="h-4 w-3/4 rounded" />
            <Skeleton class="mt-3 h-[50px] w-full rounded-[14px]" />
          </div>
        </div>
        <div class="mx-4 flex items-center gap-3.5 rounded-2xl bg-white p-3.5 dark:bg-gray-800">
          <Skeleton class="h-[72px] w-[72px] flex-shrink-0 rounded-xl" />
          <div class="flex-1 space-y-2"><Skeleton class="h-5 w-2/3 rounded" /><Skeleton class="h-4 w-full rounded" /></div>
        </div>
      </template>

      <template v-else>
        <!-- Bookable services: full cards -->
        <article
          v-for="service in featured"
          :key="service.id"
          class="mx-4 overflow-hidden rounded-2xl bg-white dark:bg-gray-800"
        >
          <SmartImage :src="service.image" :alt="service.title" class="h-[190px] w-full" eager />
          <div class="p-4">
            <h2 class="text-2xl font-bold">{{ service.title }}</h2>
            <p class="mt-2 text-[15px] leading-relaxed text-anvaya-ink/90 dark:text-gray-300">{{ service.description }}</p>
            <p
              v-for="(info, i) in asList(service.additionalInfo)"
              :key="i"
              class="mt-2 text-[13px] italic leading-relaxed text-anvaya-ink/90 dark:text-gray-300"
            >
              {{ info }}
            </p>
          </div>
          <div v-if="service.operatingHours" class="flex min-h-[50px] items-center gap-3 border-t border-anvaya-ink/10 px-4">
            <i class="mdi mdi-clock-outline text-xl opacity-90"></i>
            <span class="flex-1 text-base">Open daily</span>
            <span class="text-[15px]">{{ service.operatingHours }}</span>
          </div>
          <div class="px-4 pb-4 pt-1">
            <button
              type="button"
              class="h-[50px] w-full rounded-[14px] bg-anvaya-ink text-base font-semibold text-white"
              @click="handleBookNow(service.title)"
            >
              Book a treatment
            </button>
          </div>
        </article>

        <!-- Everything else: compact rows -->
        <template v-if="others.length">
          <h2 class="px-5 pt-1 text-[13px] font-semibold uppercase tracking-wide">
            {{ featured.length ? "Also in wellness" : "Wellness" }}
          </h2>
          <div class="mx-4 overflow-hidden rounded-2xl bg-white dark:bg-gray-800">
            <div
              v-for="(service, i) in others"
              :key="service.id"
              class="flex gap-3.5 p-3.5"
              :class="i < others.length - 1 ? 'border-b border-anvaya-ink/10' : ''"
            >
              <SmartImage :src="service.image" :alt="service.title" class="h-[72px] w-[72px] flex-shrink-0 rounded-xl" />
              <div class="min-w-0 flex-1">
                <h3 class="text-[17px] font-bold">{{ service.title }}</h3>
                <p class="mt-0.5 text-sm leading-snug text-anvaya-ink/90 dark:text-gray-300">{{ service.description }}</p>
                <p v-if="service.operatingHours" class="mt-1.5 flex items-center gap-1.5 text-[13px] font-semibold">
                  <i class="mdi mdi-clock-outline"></i>{{ service.operatingHours }}
                </p>
              </div>
            </div>
          </div>
        </template>

        <p v-if="!featured.length && !others.length" class="px-6 py-10 text-center text-[15px]">
          Wellness information is not available right now.
        </p>
      </template>
    </div>
  </div>
</template>

