<template>
  <div class="information px-4 pb-6 pt-3.5">
    <PageHeader title="Information" />

    <Segmented
      :model-value="activeTab"
      :options="tabs.filter((t) => t.id !== 'guide').map((t) => ({ value: t.id, label: t.short }))"
      @update:model-value="handleTabClick"
    />

    <!-- FAQ Tab Content -->
    <div v-if="activeTab === 'faq'" class="mt-3">
      <label class="flex h-11 items-center gap-2 rounded-xl bg-white px-3 dark:bg-gray-800">
        <i class="mdi mdi-magnify text-lg"></i>
        <span class="sr-only">Search questions</span>
        <input
          v-model="searchQuery"
          type="search"
          placeholder="Search questions"
          class="flex-1 bg-transparent text-base outline-none placeholder:text-anvaya-ink/60 dark:placeholder:text-gray-400 dark:text-gray-100"
        />
      </label>

      <h2 class="px-1 pb-2 pt-5 text-[13px] font-semibold uppercase tracking-wide">Frequently asked</h2>
      <div class="overflow-hidden rounded-2xl bg-white dark:bg-gray-800">
        <template v-if="loadingFaqs">
          <div v-for="n in 5" :key="n" class="border-b border-anvaya-ink/10 px-4 py-4 last:border-0">
            <Skeleton class="h-4 w-11/12 rounded" />
            <Skeleton class="mt-2 h-4 w-2/3 rounded" />
          </div>
        </template>
        <template v-else>
          <div
            v-for="(item, i) in filteredFAQs"
            :key="item.id || i"
            class="px-4"
            :class="i < filteredFAQs.length - 1 ? 'border-b border-anvaya-ink/10' : ''"
          >
            <button
              type="button"
              class="flex min-h-[54px] w-full items-center gap-3 py-2.5 text-left"
              :aria-expanded="openFaq === (item.id || String(i))"
              @click="openFaq = openFaq === (item.id || String(i)) ? '' : item.id || String(i)"
            >
              <span class="flex-1 text-base leading-snug" :class="openFaq === (item.id || String(i)) ? 'font-bold' : 'font-medium'">
                {{ item.question }}
              </span>
              <i class="mdi text-xl" :class="openFaq === (item.id || String(i)) ? 'mdi-chevron-up' : 'mdi-chevron-down'"></i>
            </button>
            <p
              v-if="openFaq === (item.id || String(i))"
              class="-mt-0.5 pb-3.5 text-[15px] leading-relaxed text-anvaya-ink/90 dark:text-gray-300"
              v-html="linkify(item.answer)"
            ></p>
          </div>
          <p v-if="!filteredFAQs.length" class="px-4 py-8 text-center text-[15px]">
            {{ searchQuery ? "No questions match your search." : "No questions yet." }}
          </p>
        </template>
      </div>

      <a
        href="https://anvayabali.com/hotelinformation/buku_saku.html"
        target="_blank"
        rel="noopener"
        class="mt-3.5 flex min-h-[50px] items-center gap-3 rounded-2xl bg-white px-4 dark:bg-gray-800"
      >
        <i class="mdi mdi-open-in-new text-xl"></i>
        <span class="flex-1 text-base">Safe Travel Guide</span>
        <i class="mdi mdi-chevron-right text-xl opacity-60"></i>
      </a>
    </div>

    <!-- TV Channel List Tab Content -->
    <div v-else-if="activeTab === 'tv'" class="mt-3">
      <label class="flex h-11 items-center gap-2 rounded-xl bg-white px-3 dark:bg-gray-800">
        <i class="mdi mdi-magnify text-lg"></i>
        <span class="sr-only">Search channels</span>
        <input
          v-model="tvSearchQuery"
          type="search"
          placeholder="Search channel name or number"
          class="flex-1 bg-transparent text-base outline-none placeholder:text-anvaya-ink/60 dark:placeholder:text-gray-400 dark:text-gray-100"
        />
      </label>
      <div class="mt-3.5 overflow-hidden rounded-2xl bg-white dark:bg-gray-800">
        <template v-if="tvChannelsStore.loading && !tvChannelsStore.channels.length">
          <div v-for="n in 8" :key="n" class="flex items-center gap-3 border-b border-anvaya-ink/10 px-4 py-3 last:border-0">
            <Skeleton class="h-7 w-10 rounded-lg" /><Skeleton class="h-4 w-1/2 rounded" />
          </div>
        </template>
        <template v-else>
          <div
            v-for="(channel, i) in filteredTvChannels"
            :key="channel.number"
            class="flex min-h-[48px] items-center gap-3 px-4"
            :class="i < filteredTvChannels.length - 1 ? 'border-b border-anvaya-ink/10' : ''"
          >
            <span class="flex h-7 min-w-[40px] items-center justify-center rounded-lg bg-anvaya-ink/[0.08] px-1.5 text-sm font-bold dark:bg-white/10">{{ channel.number }}</span>
            <span class="text-base">{{ channel.name }}</span>
          </div>
          <p v-if="filteredTvChannels.length === 0" class="py-6 text-center text-[15px]">No channels found.</p>
        </template>
      </div>
    </div>

    <!-- Safety and Security Tab Content -->
    <div v-else-if="activeTab === 'safety'" class="space-y-4">
      <!-- Introduction -->
      <div class="bg-white dark:bg-gray-800 rounded-2xl p-4 border border-anvaya-ink/10 dark:border-gray-700">
        <h3 class="text-base font-medium text-anvaya-blue dark:text-anvaya-light mb-2">Safety & Precaution</h3>
        <p class="text-sm text-anvaya-blue dark:text-anvaya-light font-light italic">
          We advise keeping in mind these recommendations for the safety and convenience of our guests while staying in the resort.
        </p>
      </div>

      <!-- Emergency Contacts -->
      <div class="bg-white dark:bg-gray-800 rounded-2xl p-4 border border-anvaya-ink/10 dark:border-gray-700">
        <h3 class="text-base font-medium text-anvaya-blue dark:text-anvaya-light mb-2">Emergency Contacts</h3>
        <div class="space-y-2 text-sm text-anvaya-blue dark:text-anvaya-light">
          <p class="text-sm">
            <i class="mdi mdi-phone mr-2"></i>
            Reception: 0
          </p>
          <p class="text-sm">
            <i class="mdi mdi-phone mr-2"></i>
            Security: 118
          </p>
          <p class="text-sm">
            <i class="mdi mdi-phone mr-2"></i>
            Medical Emergency: 115
          </p>
        </div>
      </div>

      <!-- Emergency Guidelines -->
      <div class="bg-white dark:bg-gray-800 rounded-2xl p-4 border border-anvaya-ink/10 dark:border-gray-700">
        <h3 class="text-base font-medium text-anvaya-blue dark:text-anvaya-light mb-2">Your Guide to Safety</h3>
        <div class="space-y-3 text-sm text-anvaya-blue dark:text-anvaya-light">
          <div>
            <h4 class="font-medium mb-1.5">In Case of Emergency</h4>
            <ul class="custom-list font-light">
              <li>Leave the building by the nearest exit</li>
              <li>Don't use the lift, use the stairway</li>
              <li>Don't bring your personal belongings</li>
              <li>Report to your assembly point as soon as possible</li>
              <li>Don't return to the building until authorized to do so</li>
              <li>Follow the instructions at the assembly point</li>
            </ul>
          </div>
          <div>
            <h4 class="font-medium mb-1.5">Natural Disasters</h4>
            <ul class="custom-list font-light">
              <li>During an earthquake, find a safe place and protect your head and neck until the shaking stops</li>
              <li>If a tsunami occurs, immediately move to higher ground or further inland for safety</li>
            </ul>
          </div>
        </div>
      </div>

      <!-- Safety Recommendations -->
      <div class="bg-white dark:bg-gray-800 rounded-2xl p-4 border border-anvaya-ink/10 dark:border-gray-700">
        <h3 class="text-base font-medium text-anvaya-blue dark:text-anvaya-light mb-2">Safety Recommendations</h3>
        <ul class="text-sm text-anvaya-blue dark:text-anvaya-light font-light custom-list">
          <li>Avoid opening your door before confirming the visitor's identity. Call our front desk by dialling '0' from your room phone if you do not recognize the visitors</li>
          <li>Close the door firmly and place all your valuable items inside the hotel safe deposit box</li>
          <li>To prevent insects and humidity in the room, make sure that your room door, any sliding glass door, and any adjoining room doors are shut</li>
          <li>Please do not hang clothes on the balcony</li>
          <li>Do not invite strangers to your room</li>
          <li>Be aware of potential phone scams and prank calls to room. We never request credit card or personal information over the phone</li>
          <li>When arriving back to our hotel late at night, be cautious, remain in well-lit areas, and utilize the main door</li>
          <li>Take a moment to locate the nearest exit that might be used in an emergency</li>
          <li>Inform our staff member or the hotel operator if you notice any suspicious activity</li>
        </ul>
      </div>
    </div>

    <!-- Things to Know Tab Content -->
    <div v-else-if="activeTab === 'info'" class="space-y-4">
      <!-- Do's Section -->
      <div class="bg-white dark:bg-gray-800 rounded-2xl p-4 border border-anvaya-ink/10 dark:border-gray-700">
        <h3 class="text-base font-medium text-anvaya-blue dark:text-anvaya-light mb-2">Do's</h3>
        <ul class="text-sm text-anvaya-blue dark:text-anvaya-light font-light custom-list">
          <li>Keep noise levels to a minimum, especially during late hours</li>
          <li>Respect the privacy and property of other guests</li>
          <li>Follow any designated smoking areas and policies</li>
          <li>Utilize hotel amenities responsibly</li>
          <li>Notify staff of any maintenance issues or concerns in your room</li>
          <li>Secure your valuables in the provided safety deposit box</li>
          <li>Adhere to check-out times to avoid additional charges</li>
          <li>Enjoy complimentary amenities provided by the hotel</li>
          <li>Use designated areas for parking and storing personal belongings</li>
          <li>Follow any specific guidelines provided by the hotel</li>
        </ul>
      </div>

      <!-- Don'ts Section -->
      <div class="bg-white dark:bg-gray-800 rounded-2xl p-4 border border-anvaya-ink/10 dark:border-gray-700">
        <h3 class="text-base font-medium text-anvaya-blue dark:text-anvaya-light mb-2">Don'ts</h3>
        <ul class="text-sm text-anvaya-blue dark:text-anvaya-light font-light custom-list">
          <li>Smoke in non-designated areas or rooms</li>
          <li>Bring pets into the hotel without prior approval</li>
          <li>Disturb other guests with excessive noise or behavior</li>
          <li>Remove hotel property from the premises</li>
          <li>Leave personal belongings unattended in public areas</li>
          <li>Tamper with fire safety equipment</li>
          <li>Bring outside food or beverages into prohibited areas</li>
          <li>Engage in illegal activities on hotel property</li>
          <li>Damage hotel property or furnishings</li>
          <li>Ignore hotel policies or staff instructions</li>
        </ul>
      </div>

      <!-- Additional Policies -->
      <div class="bg-white dark:bg-gray-800 rounded-2xl p-4 border border-anvaya-ink/10 dark:border-gray-700">
        <h3 class="text-base font-medium text-anvaya-blue dark:text-anvaya-light mb-2">Room & Amenities</h3>
        <div class="space-y-3 text-sm text-anvaya-blue dark:text-anvaya-light">
          <div>
            <h4 class="font-medium mb-1.5 text-sm">Room Amenities</h4>
            <p class="italic font-light">All in-room amenities such as Yukata, Bath towel, hairdryer are provided for your comfort. Please do not remove them from the room. Contact Duty Manager (ext. 0) for purchase inquiries.</p>
          </div>
          <div>
            <h4 class="font-medium mb-2">Room Convenience</h4>
            <p class="italic font-light">Please keep your room door and balcony closed to maintain room temperature, minimize mosquitos, and prevent humidity issues.</p>
          </div>
          <div>
            <h4 class="font-medium mb-2">Minibar</h4>
            <p class="italic font-light">Complimentary minibar provided during stay and refilled daily based on consumption.</p>
          </div>
        </div>
      </div>

      <!-- General Rules -->
      <div class="bg-white dark:bg-gray-800 rounded-2xl p-4 border border-anvaya-ink/10 dark:border-gray-700">
        <h3 class="text-base font-medium text-anvaya-blue dark:text-anvaya-light mb-2">General Rules</h3>
        <div class="space-y-3 text-sm text-anvaya-blue dark:text-anvaya-light">
          <div>
            <h4 class="font-medium mb-2 text-sm text-anvaya-blue dark:text-anvaya-light">Food and Beverage</h4>
            <p class="italic font-light">Outside food and beverages may not be consumed in public areas (Lobby Lounge, Pool Side, restaurants).</p>
          </div>
          <div>
            <h4 class="font-medium mb-2 text-sm text-anvaya-blue dark:text-anvaya-light">Property Damage</h4>
            <p class="italic font-light">Guests are responsible for covering costs of any damage to hotel property or room inventory.</p>
          </div>
          <div>
            <h4 class="font-medium mb-2 text-sm text-anvaya-blue dark:text-anvaya-light">Prohibited Items</h4>
            <p class="italic font-light">No pungent foods (e.g., durian), hazardous goods, weapons, drugs, or dangerous materials allowed on premises.</p>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, watch } from "vue";
import { useRoute } from "vue-router";
import PageHeader from "@/components/PageHeader.vue";
import Segmented from "@/components/ui/Segmented.vue";
import Skeleton from "@/components/ui/Skeleton.vue";
import { collection, getDocs, query, orderBy } from 'firebase/firestore';
import { db } from '@/config/firebase';
import type { FAQCategory, FAQ } from "@/types/faqs";
import { useTvChannelsStore } from '@/stores/tvChannels';

const tabs = [
  { id: 'faq', label: 'FAQ', short: 'FAQ' },
  { id: 'tv', label: 'TV Channel List', short: 'TV' },
  { id: 'safety', label: 'Safety & Security', short: 'Safety' },
  { id: 'info', label: 'Things to Know', short: 'Tips' },
  { id: 'guide', label: 'Safe Travel Guide', short: 'Guide' }
];

const route = useRoute();
const validTabs = ['faq', 'tv', 'safety', 'info'];
const activeTab = ref(validTabs.includes(String(route.query.tab)) ? String(route.query.tab) : 'faq');
const searchQuery = ref("");
const loadingFaqs = ref(true);
const openFaq = ref("");
const faqs = ref<FAQ[]>([]);
const faqCategories = ref<FAQCategory[]>([]);

const tvChannelsStore = useTvChannelsStore();
const tvSearchQuery = ref("");
const filteredTvChannels = computed(() => {
  const query = tvSearchQuery.value.trim().toLowerCase();
  const sorted = [...tvChannelsStore.channels].sort((a, b) => a.number - b.number);
  if (!query) return sorted;
  return sorted.filter(
    c => c.name.toLowerCase().includes(query) || c.number.toString().includes(query)
  );
});

async function loadFAQs() {
  try {
    const querySnapshot = await getDocs(collection(db, "faqs"));
    faqCategories.value = querySnapshot.docs.map((doc) => ({
      ...doc.data(),
      id: doc.id,
      faqs: doc.data().faqs || [],
    })) as unknown as FAQCategory[];
    faqs.value = faqCategories.value.reduce((allFaqs: FAQ[], category) => {
      return [...allFaqs, ...category.faqs];
    }, []);
    openFaq.value = faqs.value[0]?.id || "0";
  } catch (error) {
    console.error("Error loading FAQs:", error);
  } finally {
    loadingFaqs.value = false;
  }
}

const filteredFAQs = computed(() => {
  const query = searchQuery.value.toLowerCase();
  return faqs.value.filter(
    item => 
      item.question.toLowerCase().includes(query) || 
      item.answer.toLowerCase().includes(query)
  );
});

// Turn plain URLs into clickable links. Keeps original text for non-URLs.
function linkify(text: string): string {
  if (!text) return "";
  const urlRegex = /(https?:\/\/[^\s)]+|www\.[^\s)]+)/gi;
  return text.replace(urlRegex, (match: string) => {
    const hasProtocol = /^https?:\/\//i.test(match);
    const href = hasProtocol ? match : `https://${match}`;
    return `<a href="${href}" target="_blank" rel="noopener noreferrer" class="text-anvaya-blue underline">${match}</a>`;
  });
}

function handleTabClick(tabId: string) {
  activeTab.value = tabId;
  if (tabId === 'tv' && tvChannelsStore.channels.length === 0) {
    tvChannelsStore.loadChannels();
  }
}

onMounted(() => {
  loadFAQs();
  if (activeTab.value === 'tv') {
    tvChannelsStore.loadChannels();
  }
});
</script>

<style scoped>
.information {
  min-height: calc(100vh - 64px);
}

.custom-list {
  list-style: none;
  padding-left: 1.25rem;
}

.custom-list li {
  position: relative;
  line-height: 1.75;
}

.custom-list li::before {
  content: "•";
  position: absolute;
  left: -1.25rem;
  color: #89a8b2; /* anvaya-blue */
}
</style>
  