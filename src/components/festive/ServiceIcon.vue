<!--
  Explore-grid icons. `colourful` = the Christmas-theme illustrations;
  otherwise the plain one-colour line icons of the main theme.
-->
<template>
  <svg v-if="colourful" :width="size" :height="size" viewBox="0 0 32 32" aria-hidden="true" v-html="COLOUR[name]" />
  <svg
    v-else
    :width="size * 0.8"
    :height="size * 0.8"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    stroke-width="1.75"
    stroke-linecap="round"
    stroke-linejoin="round"
    aria-hidden="true"
    v-html="LINE[name]"
  />
</template>

<script setup lang="ts">
export type ServiceIconName =
  | "dining"
  | "spa"
  | "activities"
  | "events"
  | "around"
  | "info"
  | "tv"
  | "feedback";

withDefaults(defineProps<{ name: ServiceIconName; colourful?: boolean; size?: number }>(), {
  colourful: false,
  size: 34,
});

// Static, hard-coded SVG markup only (never user content).
const COLOUR: Record<ServiceIconName, string> = {
  dining:
    '<circle cx="16" cy="17" r="11" fill="#fff" stroke="#2a9d8f" stroke-width="2.5"/><circle cx="16" cy="17" r="6" fill="#e6f4f2"/><path d="M4.5 4v7M2.5 4v4a2 2 0 0 0 4 0V4M4.5 11v17" stroke="#e9a23b" stroke-width="2" stroke-linecap="round" fill="none"/><path d="M28 4c-2 2-2 6 0 8v16" stroke="#e9a23b" stroke-width="2" stroke-linecap="round" fill="none"/>',
  spa: '<path d="M16 27c-6-3-9-8-9-14 4.5 0 8 2.5 9 7 1-4.5 4.5-7 9-7 0 6-3 11-9 14z" fill="#f28ab2"/><path d="M16 27c-2-4-2-10 0-17 2 7 2 13 0 17z" fill="#e5568c"/><path d="M6 28h20" stroke="#5fb37a" stroke-width="2.4" stroke-linecap="round"/>',
  activities:
    '<circle cx="16" cy="16" r="12" fill="#ff8a5b"/><circle cx="16" cy="16" r="9" fill="#fff4ec"/><path d="m20.5 11.5-3 6-6 3 3-6z" fill="#2a9d8f"/><path d="m20.5 11.5-3 6-3-3z" fill="#e9a23b"/>',
  events:
    '<rect x="4" y="6" width="24" height="22" rx="3" fill="#fff" stroke="#c9d6db" stroke-width="1.5"/><path d="M4 9a3 3 0 0 1 3-3h18a3 3 0 0 1 3 3v4H4z" fill="#e34b5f"/><path d="M10 3v6M22 3v6" stroke="#3d5a64" stroke-width="2.2" stroke-linecap="round"/><rect x="8" y="16" width="4" height="4" rx="1" fill="#2a9d8f"/><rect x="14" y="16" width="4" height="4" rx="1" fill="#e9a23b"/><rect x="20" y="16" width="4" height="4" rx="1" fill="#c9d6db"/>',
  around:
    '<path d="M16 29s-9-8-9-15a9 9 0 0 1 18 0c0 7-9 15-9 15z" fill="#ff6b6b"/><circle cx="16" cy="14" r="3.6" fill="#fff"/><ellipse cx="16" cy="29.5" rx="6" ry="1.5" fill="#c9d6db"/>',
  info: '<circle cx="16" cy="16" r="12" fill="#4a90d9"/><path d="M16 14v8" stroke="#fff" stroke-width="3" stroke-linecap="round"/><circle cx="16" cy="9.5" r="1.9" fill="#fff"/>',
  tv: '<rect x="3" y="7" width="26" height="17" rx="3" fill="#3d5a64"/><rect x="6" y="10" width="20" height="11" rx="1.5" fill="#9fd3e0"/><path d="m14 13 5 2.5-5 2.5z" fill="#fff"/><path d="M11 28h10" stroke="#3d5a64" stroke-width="2.4" stroke-linecap="round"/>',
  feedback:
    '<path d="M4 6h24v16H12l-6 5v-5H4z" fill="#2a9d8f" stroke-linejoin="round"/><path d="m16 9 1.8 3.6 4 .6-2.9 2.8.7 4L16 18.1 12.4 20l.7-4-2.9-2.8 4-.6z" fill="#f2b632"/>',
};

const LINE: Record<ServiceIconName, string> = {
  dining: '<path d="M7 3v8M5 3v5a2 2 0 0 0 4 0V3M7 11v10"/><path d="M17 3c-2 2-2 6 0 8v10"/>',
  spa: '<path d="M12 21c-5-3-7-7-7-12 4 0 7 2 7 6 0-4 3-6 7-6 0 5-2 9-7 12z"/>',
  activities: '<circle cx="12" cy="12" r="9"/><path d="m15 9-2 4-4 2 2-4z"/>',
  events: '<rect x="4" y="5" width="16" height="15" rx="2"/><path d="M4 10h16M8 3v4M16 3v4"/>',
  around: '<path d="M12 21s-7-6-7-11a7 7 0 0 1 14 0c0 5-7 11-7 11z"/><circle cx="12" cy="10" r="2.5"/>',
  info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v6M12 7.5v.5"/>',
  tv: '<rect x="3" y="5" width="18" height="12" rx="2"/><path d="M8 21h8"/>',
  feedback: '<path d="M4 5h16v11H8l-4 4z"/><path d="M9 10.5h6"/>',
};
</script>
