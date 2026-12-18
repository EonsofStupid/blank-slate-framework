import { createRegistry } from "../shared";
import type { KpiAdapter } from "./contract";
import { createMemoryKpiAdapter } from "./providers/memory";

export type { KpiAdapter, KpiCountQuery, KpiEvent } from "./contract";

const registry = createRegistry<KpiAdapter>("kpi", {
  memory: createMemoryKpiAdapter,
});

/** Ids accepted by createKpiAdapter. */
export const kpiProviderIds = registry.ids;

/** Builds the kpiAdapter for the provider named by configuration. */
export function createKpiAdapter(provider: string): KpiAdapter {
  return registry.create(provider);
}
