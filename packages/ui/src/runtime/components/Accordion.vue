<script lang="ts" setup>
import { computed } from "vue";
import type { VNode } from "vue";

import type { AccordionItem } from "../types/accordion";

type AccordionSlotProps = { item: AccordionItem; index: number; open: boolean };

const {
  type = "single",
  collapsible = true,
  size = "md",
  variant = "card",
} = defineProps<{
  items: Array<AccordionItem>;
  type?: "single" | "multiple";
  collapsible?: boolean;
  disabled?: boolean;
  size?: "sm" | "md" | "lg";
  variant?: "card" | "plain";
  ui?: {
    root?: string;
    item?: string;
    trigger?: string;
    content?: string;
  };
}>();

const VARIANTS = {
  card: {
    root: "bg-ui-bg divide-ui-border divide-y overflow-hidden rounded-2xl shadow-[0_0_0_1px_var(--ui-border)]",
    item: "overflow-hidden",
    trigger: "hover:bg-ui-text/[0.03] font-medium",
    sizes: {
      sm: { trigger: "p-3 text-sm gap-2", content: "px-3 pb-3 text-sm" },
      md: { trigger: "px-5 py-4 text-[15px] gap-2", content: "px-5 pb-4 text-[15px]" },
      lg: { trigger: "px-6 py-5 text-lg gap-3", content: "px-6 pb-5 text-base" },
    },
  },
  plain: {
    root: "border-ui-border border-b",
    item: "border-ui-border border-t",
    trigger: "font-semibold",
    sizes: {
      sm: { trigger: "py-3 text-sm gap-2", content: "pr-6 pb-3 text-sm" },
      md: { trigger: "py-4 text-[15px] gap-3", content: "pr-8 pb-4 text-[15px]" },
      lg: { trigger: "py-5.5 text-[17px] gap-4", content: "pr-10 pb-6 text-base" },
    },
  },
} as const;

const classes = computed(() => {
  const { root, item, trigger, sizes } = VARIANTS[variant];

  return {
    root,
    item,
    trigger: [trigger, sizes[size].trigger],
    content: sizes[size].content,
  };
});

defineSlots<
  {
    content?: (props: AccordionSlotProps) => VNode;
    indicator?: (props: AccordionSlotProps) => VNode;
  } & {
    [key: string]: ((props: AccordionSlotProps) => VNode) | undefined;
  }
>();

const modelValue = defineModel<string | string[]>();
</script>

<template>
  <AccordionRoot
    v-model="modelValue"
    :type="type"
    :collapsible="collapsible"
    :disabled="disabled"
    class="flex flex-col"
    :class="[classes.root, ui?.root]"
  >
    <AccordionItem
      v-for="(item, index) in items"
      :key="item.value"
      v-slot="{ open }"
      :value="item.value"
      :disabled="item.disabled"
      :class="[classes.item, ui?.item]"
    >
      <AccordionHeader as="h3" class="flex">
        <AccordionTrigger
          class="group focus-visible:outline-alt text-ui-text flex w-full flex-1 cursor-pointer items-center justify-between text-start transition-colors disabled:cursor-not-allowed disabled:opacity-50"
          :class="[classes.trigger, ui?.trigger]"
        >
          <span class="flex items-center gap-2">
            <Icon v-if="item.icon" :name="item.icon" />
            <span>{{ item.label }}</span>
          </span>

          <slot name="indicator" :item="item" :index="index" :open="open">
            <Icon
              name="lucide:chevron-down"
              class="text-ui-text-muted shrink-0 transition-transform duration-300 group-data-[state=open]:rotate-180"
            />
          </slot>
        </AccordionTrigger>
      </AccordionHeader>

      <AccordionContent
        class="accordion-content text-ui-text-muted overflow-hidden leading-relaxed"
      >
        <div :class="[classes.content, ui?.content]">
          <slot :name="item.slot ?? 'content'" :item="item" :index="index" :open="open">
            {{ item.content }}
          </slot>
        </div>
      </AccordionContent>
    </AccordionItem>
  </AccordionRoot>
</template>

<style scoped>
.accordion-content {
  &[data-state="open"] {
    animation: accordion-down 0.2s ease-out;
  }
  &[data-state="closed"] {
    animation: accordion-up 0.2s ease-out;
  }
}

@keyframes accordion-down {
  from {
    height: 0;
  }
  to {
    height: var(--reka-accordion-content-height);
  }
}

@keyframes accordion-up {
  from {
    height: var(--reka-accordion-content-height);
  }
  to {
    height: 0;
  }
}
</style>
