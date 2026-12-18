/** Thrown when configuration names a provider that is not registered for an adapter. */
export class UnknownProviderError extends Error {
  constructor(adapter: string, id: string, known: readonly string[]) {
    super(`Unknown ${adapter} provider "${id}". Registered: ${known.join(", ") || "none"}.`);
    this.name = "UnknownProviderError";
  }
}

export interface ProviderRegistry<TAdapter> {
  /** Ids of every registered provider, in registration order. */
  readonly ids: readonly string[];
  /** Builds a new adapter instance for the provider named by configuration. */
  create(id: string): TAdapter;
}

/**
 * Builds the registry behind an adapter's public factory. Providers are chosen by id from
 * configuration, never by an import in app code.
 */
export function createRegistry<TAdapter>(
  adapter: string,
  providers: Readonly<Record<string, () => TAdapter>>,
): ProviderRegistry<TAdapter> {
  const ids = Object.keys(providers);
  return {
    ids,
    create(id) {
      const factory = Object.hasOwn(providers, id) ? providers[id] : undefined;
      if (!factory) throw new UnknownProviderError(adapter, id, ids);
      return factory();
    },
  };
}
