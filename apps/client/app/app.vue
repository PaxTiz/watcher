<script lang="ts" setup>
import { Toaster } from "vue-sonner";

import "vue-sonner/style.css";
</script>

<template>
  <Toaster rich-colors close-button />

  <WatcherOverlays />

  <ClientOnly>
    <AppUpdateNotice />
  </ClientOnly>

  <NuxtLoadingIndicator />

  <NuxtLayout />
</template>
