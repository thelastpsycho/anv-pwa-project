<template>
  <div class="activities pb-6">
    <PageHeader title="Activities" />

    <!-- Week strip: today first is highlighted -->
    <div class="px-4 pt-3.5">
      <div class="flex gap-1.5">
        <button
          v-for="d in week"
          :key="d.value"
          type="button"
          :aria-pressed="selectedDay === d.value"
          :aria-label="d.full"
          class="flex h-[62px] flex-1 flex-col items-center justify-center gap-0.5 rounded-[14px]"
          :class="selectedDay === d.value ? 'bg-anvaya-ink text-white' : 'bg-white dark:bg-gray-800'"
          @click="selectedDay = d.value"
        >
          <span class="text-xs font-medium">{{ d.short }}</span>
          <span class="text-lg font-bold leading-none">{{ d.date }}</span>
        </button>
      </div>
    </div>

    <div class="mx-4 mt-3">
      <Segmented v-model="selectedPeriod" :options="timePeriods" />
    </div>

    <!-- Timeline -->
    <div class="pl-2 pr-4 pt-4">
      <template v-if="loading">
        <div v-for="n in 4" :key="n" class="mb-3 flex gap-3">
          <div class="w-12 pt-3.5"><Skeleton class="ml-auto h-4 w-10 rounded" /></div>
          <div class="w-0.5 bg-anvaya-ink/10"></div>
          <div class="flex flex-1 items-center gap-3 rounded-2xl bg-white p-3 dark:bg-gray-800">
            <Skeleton class="h-16 w-16 flex-shrink-0 rounded-xl" />
            <div class="flex-1 space-y-2"><Skeleton class="h-4 w-2/3 rounded" /><Skeleton class="h-3 w-full rounded" /><Skeleton class="h-3 w-1/3 rounded" /></div>
          </div>
        </div>
      </template>

      <template v-else>
        <div v-for="a in filteredActivities" :key="a.id" class="flex gap-3">
          <div class="w-12 flex-shrink-0 pt-3.5 text-right">
            <div class="text-[17px] font-bold leading-tight">{{ splitTime(a.time)[0] }}</div>
            <div class="text-xs font-semibold">{{ splitTime(a.time)[1] }}</div>
          </div>
          <div class="relative w-0.5 flex-shrink-0 bg-anvaya-ink/10 dark:bg-white/10">
            <span class="absolute -left-1 top-5 h-2.5 w-2.5 rounded-full bg-anvaya-ink dark:bg-anvaya-light"></span>
          </div>
          <button
            type="button"
            class="mb-3 flex min-w-0 flex-1 items-center gap-3 rounded-2xl bg-white p-3 text-left dark:bg-gray-800"
            @click="selected = a"
          >
            <SmartImage :src="a.image" :alt="a.title" :fallback="FALLBACK_IMAGE" class="h-16 w-16 flex-shrink-0 rounded-xl" />
            <span class="min-w-0 flex-1">
              <span class="block text-base font-bold leading-snug">{{ a.title }}</span>
              <span class="mt-0.5 line-clamp-2 block text-[13px] leading-snug text-anvaya-ink/90 dark:text-gray-300">{{ a.description }}</span>
              <span class="mt-1 block text-xs font-semibold">{{ [a.duration && `${a.duration} min`, a.location].filter(Boolean).join(" · ") }}</span>
            </span>
          </button>
        </div>

        <div v-if="!filteredActivities.length" class="px-6 py-10 text-center">
          <i class="mdi mdi-calendar-blank-outline text-4xl"></i>
          <p class="mt-2 text-[15px]">No activities scheduled for this time.</p>
        </div>
      </template>
    </div>

    <OfferSheet
      v-if="selected"
      :image="selected.image || FALLBACK_IMAGE"
      :title="selected.title"
      :kicker="[selected.time, selected.duration && `${selected.duration} min`, selected.location].filter(Boolean).join(' · ')"
      :description="[selected.description, selected.requirements].filter(Boolean) as string[]"
      @close="selected = null"
    />
  </div>
</template>

<script setup lang="ts">
import PageHeader from "@/components/PageHeader.vue";
import Skeleton from "@/components/ui/Skeleton.vue";
import SmartImage from "@/components/ui/SmartImage.vue";
import Segmented from "@/components/ui/Segmented.vue";
import OfferSheet from "@/components/ui/OfferSheet.vue";
import { ref, computed, onMounted } from "vue";
import { collection, getDocs } from "firebase/firestore";
import { db } from "@/config/firebase";
import type { Activity } from "@/types/activities";

const FALLBACK_IMAGE =
  "https://images.unsplash.com/photo-1544367567-0f2fcb009e0b?q=80&w=1520&auto=format&fit=crop&ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D";

const DAY_VALUES = ["sunday", "monday", "tuesday", "wednesday", "thursday", "friday", "saturday"];

/** Today and the next six days, in Bali time. */
const week = (() => {
  const now = new Date(new Date().toLocaleString("en-US", { timeZone: "Asia/Makassar" }));
  return Array.from({ length: 7 }, (_, i) => {
    const d = new Date(now);
    d.setDate(now.getDate() + i);
    return {
      value: DAY_VALUES[d.getDay()],
      short: i === 0 ? "Today" : d.toLocaleDateString("en-GB", { weekday: "short" }),
      full: d.toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long" }),
      date: d.getDate(),
    };
  });
})();

const timePeriods = [
  { value: "all", label: "All" },
  { value: "morning", label: "Morning" },
  { value: "midday", label: "Midday" },
  { value: "afternoon", label: "Afternoon" },
];

const selectedDay = ref(week[0].value);
const selectedPeriod = ref("all");
const loading = ref(true);
const activities = ref<Activity[]>([]);
const selected = ref<Activity | null>(null);

/** "3:00 PM" → minutes after midnight (15:00 → 900). */
function toMinutes(time: string): number {
  const m = /(\d{1,2})(?:[:.](\d{2}))?\s*(am|pm)?/i.exec(time || "");
  if (!m) return 0;
  let h = Number(m[1]) % 12;
  if (m[3]?.toLowerCase() === "pm") h += 12;
  if (!m[3] && Number(m[1]) === 12) h = 12;
  return h * 60 + Number(m[2] || 0);
}

function splitTime(time: string): [string, string] {
  const m = /^(.*?)(\s*[ap]m)$/i.exec((time || "").trim());
  return m ? [m[1], m[2].trim().toUpperCase()] : [time, ""];
}

async function loadActivities() {
  try {
    const snap = await getDocs(collection(db, "activities"));
    activities.value = snap.docs.map((doc) => ({ id: doc.id, ...doc.data() })) as Activity[];
  } catch (error) {
    console.error("Error loading activities:", error);
  } finally {
    loading.value = false;
  }
}

onMounted(loadActivities);

const filteredActivities = computed(() => {
  const forDay = activities.value.filter((a) => a.dayOfWeek === selectedDay.value);
  const inPeriod =
    selectedPeriod.value === "all"
      ? forDay
      : forDay.filter((a) => {
          const h = toMinutes(a.time) / 60;
          return (
            (selectedPeriod.value === "morning" && h < 11) ||
            (selectedPeriod.value === "midday" && h >= 11 && h < 14) ||
            (selectedPeriod.value === "afternoon" && h >= 14)
          );
        });
  return [...inPeriod].sort((a, b) => toMinutes(a.time) - toMinutes(b.time));
});
</script>
