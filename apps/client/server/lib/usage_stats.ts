import { dailyStats } from "@watcher/database";

import { useLogger } from "#framework";

// Usage counters (plays, watch time, page views), kept in memory and added to `daily_stats` on
// flush. Aggregated per UTC day only: nothing is stored per user.

let pending = new Map<string, Map<string, number>>();

const day_of = (date: number) => new Date(date).toISOString().slice(0, 10);

const add_value = (day: string, name: string, value: number) => {
  let names = pending.get(day);
  if (!names) {
    names = new Map();
    pending.set(day, names);
  }

  names.set(name, (names.get(name) ?? 0) + value);
};

export const record_usage = (name: string, value = 1) => {
  if (value > 0) {
    add_value(day_of(Date.now()), name, Math.round(value));
  }
};

export const flush_usage_stats = async () => {
  const flushed = pending;
  pending = new Map();

  for (const [day, names] of flushed) {
    try {
      await dailyStats.add({
        day,
        values: [...names].map(([name, value]) => ({ name, value })),
      });
    } catch (error) {
      useLogger("server.lib.usage_stats").warn(
        { err: error, day },
        "Failed to save the usage stats",
      );

      for (const [name, value] of names) {
        add_value(day, name, value);
      }
    }
  }
};
