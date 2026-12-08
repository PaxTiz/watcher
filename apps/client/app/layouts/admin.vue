<template>
  <div class="flex h-dvh flex-col bg-[var(--frame)] lg:flex-row lg:py-2 lg:pr-2">
    <AdminSidebar class="dark shrink-0" />

    <div
      class="relative isolate min-w-0 flex-1 overflow-hidden bg-[var(--background)] lg:rounded-2xl lg:shadow-[0_0_0_1px_var(--panel-edge)]"
    >
      <main class="h-full overflow-y-auto overscroll-contain px-4 pt-6 pb-12 md:px-8">
        <div class="mx-auto max-w-[1400px]">
          <NuxtPage />
        </div>
      </main>
    </div>
  </div>
</template>
