import type { KpiAdapter, KpiEvent } from "../contract";

/** In-process reference provider. Used by tests and local work. */
export function createMemoryKpiAdapter(): KpiAdapter {
  const events: KpiEvent[] = [];
  return {
    provider: "memory",
    async track(event) {
      events.push(structuredClone(event));
    },
    async count({ name, from, to }) {
      return events.filter((event) => event.name === name && event.at >= from && event.at < to)
        .length;
    },
  };
}
