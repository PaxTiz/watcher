const PLAN_IDS = ["free", "basic", "advanced", "pro"] as const;

export type PlanId = (typeof PLAN_IDS)[number];

type PlanDefinition = {
  id: PlanId;
  channels: number;
  depth_days: number;
  monthly_price: number;
};

export const PLANS: Record<PlanId, PlanDefinition> = {
  free: { id: "free", channels: 30, depth_days: 30, monthly_price: 0 },
  basic: { id: "basic", channels: 75, depth_days: 180, monthly_price: 4 },
  advanced: { id: "advanced", channels: 150, depth_days: 730, monthly_price: 9 },
  pro: { id: "pro", channels: Infinity, depth_days: Infinity, monthly_price: 20 },
};

const PROMO = { discount: 0.3, months: 3 };

// Design only: mocked until billing is wired up. Shared app-wide so a plan change is
// reflected everywhere at once.
const current_plan = ref<PlanId>("advanced");
const renewal_at = ref<number>(Date.now() + 12 * 24 * 60 * 60 * 1000);

export const usePlan = () => {
  const { locale } = useI18n();

  const format_price = (amount: number) =>
    new Intl.NumberFormat(locale.value, { style: "currency", currency: "EUR" }).format(amount);

  const format_date = (timestamp: number) =>
    new Intl.DateTimeFormat(locale.value, { dateStyle: "long" }).format(timestamp);

  const is_current = (id: PlanId) => current_plan.value === id;

  const is_paid = (id: PlanId) => PLANS[id].monthly_price > 0;

  const promo_price = (id: PlanId) => PLANS[id].monthly_price * (1 - PROMO.discount);

  return {
    plan_ids: PLAN_IDS,
    plans: PLANS,
    promo: PROMO,
    current_plan,
    renewal_at,
    is_current,
    is_paid,
    promo_price,
    format_price,
    format_date,
  };
};
