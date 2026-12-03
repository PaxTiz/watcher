<script lang="ts" setup>
import type { AccordionItem } from "@watcher/ui";

const { t } = useI18n();

const QUESTIONS = ["free", "algorithm", "security"] as const;

const items = computed<Array<AccordionItem>>(() =>
  QUESTIONS.map((question) => ({
    value: question,
    label: t(`faq.items.${question}.question`),
    content: t(`faq.items.${question}.answer`),
  })),
);

const open = ref<string>("free");
</script>

<template>
  <section
    id="faq"
    aria-labelledby="faq-title"
    class="grid grid-cols-[repeat(auto-fit,minmax(min(100%,340px),1fr))] items-start gap-x-[clamp(32px,6vw,96px)] gap-y-10"
  >
    <div class="sticky top-[104px]">
      <SectionHeading id="faq-title" number="06" size="md" label="FAQ" :title="t('faq.title')" />
    </div>

    <WatcherAccordion v-model="open" :items="items" variant="plain" size="lg">
      <template #indicator="{ open: expanded }">
        <span
          aria-hidden="true"
          class="border-ui-border text-ui-text-muted flex size-8 shrink-0 items-center justify-center rounded-full border text-lg leading-none font-normal"
        >
          {{ expanded ? "−" : "+" }}
        </span>
      </template>

      <template #content="{ item }">
        <p class="m-0 leading-[1.6] text-pretty">{{ item.content }}</p>
      </template>
    </WatcherAccordion>
  </section>
</template>
