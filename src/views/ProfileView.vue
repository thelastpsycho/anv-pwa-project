<template>
  <div class="profile pb-6">
    <PageHeader title="Profile" />

    <!-- Signed out -->
    <div v-if="!authStore.isAuthenticated" class="flex flex-col items-center pt-7">
      <div class="flex h-[72px] w-[72px] items-center justify-center rounded-full bg-anvaya-ink text-white">
        <i class="mdi mdi-door text-4xl"></i>
      </div>
      <h2 class="mt-3.5 text-2xl font-bold">Your stay</h2>
      <p class="mx-8 mt-1.5 text-center text-[15px] leading-relaxed">
        Sign in with your room number and password. Need your login? Contact the front desk or dial Extension 0.
      </p>

      <form class="mt-5 w-full" @submit.prevent="handleLogin">
        <div class="mx-4 overflow-hidden rounded-2xl bg-white dark:bg-gray-800">
          <label class="flex min-h-[52px] items-center gap-3 border-b border-anvaya-ink/10 px-4">
            <i class="mdi mdi-door-closed text-xl"></i>
            <span class="sr-only">Room number</span>
            <input
              v-model="roomNumber"
              type="text"
              inputmode="numeric"
              autocomplete="username"
              placeholder="Room number"
              class="flex-1 bg-transparent text-base outline-none placeholder:text-anvaya-ink/60 dark:placeholder:text-gray-400 dark:text-gray-100"
            />
          </label>
          <label class="flex min-h-[52px] items-center gap-3 pl-4 pr-1">
            <i class="mdi mdi-lock-outline text-xl"></i>
            <span class="sr-only">Password</span>
            <input
              v-model="password"
              :type="showPassword ? 'text' : 'password'"
              autocomplete="current-password"
              placeholder="Password"
              class="flex-1 bg-transparent text-base outline-none placeholder:text-anvaya-ink/60 dark:placeholder:text-gray-400 dark:text-gray-100"
            />
            <button
              type="button"
              class="flex h-11 w-11 items-center justify-center"
              :aria-label="showPassword ? 'Hide password' : 'Show password'"
              @click="togglePassword"
            >
              <i :class="['mdi text-xl', showPassword ? 'mdi-eye-off-outline' : 'mdi-eye-outline']"></i>
            </button>
          </label>
        </div>

        <p v-if="error" role="alert" class="mx-4 mt-3 flex items-start gap-2 rounded-xl bg-red-50 p-3 text-sm text-red-700">
          <i class="mdi mdi-alert-circle text-lg leading-none"></i><span>{{ error }}</span>
        </p>

        <div class="mx-4 mt-3.5">
          <button type="submit" class="h-[50px] w-full rounded-[14px] bg-anvaya-ink text-base font-semibold text-white">
            Sign in
          </button>
        </div>
      </form>

      <div class="mt-6 w-full">
        <h3 class="px-5 pb-2 text-[13px] font-semibold uppercase tracking-wide">Need help?</h3>
        <div class="mx-4 flex min-h-[50px] items-center gap-3 rounded-2xl bg-white px-4 dark:bg-gray-800">
          <i class="mdi mdi-phone-outline text-xl"></i>
          <span class="flex-1 text-base">Front desk</span>
          <span class="text-[15px]">Ext. 0</span>
        </div>
      </div>
    </div>

    <!-- Signed in -->
    <div v-else class="flex flex-col items-center pt-7">
      <div class="flex h-[72px] w-[72px] items-center justify-center rounded-full bg-anvaya-ink text-lg font-bold text-white">
        {{ authStore.roomNumber }}
      </div>
      <h2 class="mt-3.5 text-2xl font-bold">Room {{ authStore.roomNumber }}</h2>
      <p class="mt-1 text-[15px]">{{ authStore.credentials?.isAdmin ? "Administrator" : "Guest" }}</p>

      <div class="mt-6 w-full space-y-3.5">
        <div class="mx-4 overflow-hidden rounded-2xl bg-white dark:bg-gray-800">
          <router-link to="/chat" class="flex min-h-[50px] items-center gap-3 border-b border-anvaya-ink/10 px-4">
            <i class="mdi mdi-chat-outline text-xl"></i><span class="flex-1 text-base">Chat with us</span><i class="mdi mdi-chevron-right text-xl opacity-60"></i>
          </router-link>
          <router-link to="/restaurant" class="flex min-h-[50px] items-center gap-3 px-4">
            <i class="mdi mdi-silverware text-xl"></i><span class="flex-1 text-base">Reserve a table</span><i class="mdi mdi-chevron-right text-xl opacity-60"></i>
          </router-link>
        </div>
        <div class="mx-4">
          <button
            type="button"
            class="h-[50px] w-full rounded-[14px] bg-white text-base font-semibold text-red-700 dark:bg-gray-800 dark:text-red-400"
            @click="handleLogout"
          >
            Sign out
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref } from "vue";
import { useAuthStore } from "@/stores/auth";
import PageHeader from "@/components/PageHeader.vue";
import { useRouter, useRoute } from "vue-router";

const authStore = useAuthStore();
const roomNumber = ref("");
const password = ref("");
const error = ref("");
const showPassword = ref(false);
const router = useRouter();
const route = useRoute();

// Capture the redirect path when the component is created
const redirectPath = ref(route.query.redirect as string | undefined);

const handleLogin = async () => {
  error.value = "";
  try {
    if (!roomNumber.value || !password.value) {
      error.value = "Please enter both room number and password";
      return;
    }

    const success = await authStore.loginProfile(
      roomNumber.value.trim(),
      password.value
    );
    if (success) {
      handleLoginSuccess();
    }
  } catch (err: any) {
    console.error("Login error:", err);
    error.value = err.message || "Failed to authenticate. Please try again.";
  }
};

const handleLogout = () => {
  authStore.logout();
  roomNumber.value = "";
  password.value = "";
};

const togglePassword = () => {
  showPassword.value = !showPassword.value;
};

const handleLoginSuccess = () => {
  console.log("[ProfileView] Login success - Redirect path:", redirectPath.value);
  console.log("[ProfileView] Auth store authenticated:", authStore.isAuthenticated);
  console.log("[ProfileView] Auth store profile user:", authStore.profileUser);

  // Use the captured redirect path
  if (redirectPath.value) {
    console.log("[ProfileView] Redirecting to:", redirectPath.value);
    router.push(redirectPath.value);
  } else {
    console.log("[ProfileView] No redirect path, going to home");
    router.push("/");
  }
};
</script>