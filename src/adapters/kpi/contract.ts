/**
 * kpiAdapter contract: analytical events and metric queries.
 * Provisional and deliberately small until the architecture pass defines real needs.
 */
export interface KpiEvent {
  /** Event name, for example "signup_completed". */
  readonly name: string;
  /** When it happened, in milliseconds since the Unix epoch. */
  readonly at: number;
  /** Optional flat dimensions. */
  readonly properties?: Readonly<Record<string, string | number | boolean>>;
}

export interface KpiCountQuery {
  readonly name: string;
  /** Inclusive lower bound, epoch milliseconds. */
  readonly from: number;
  /** Exclusive upper bound, epoch milliseconds. */
  readonly to: number;
}

export interface KpiAdapter {
  readonly provider: string;
  /** Records one event. */
  track(event: KpiEvent): Promise<void>;
  /** Counts events with the given name where from <= at < to. */
  count(query: KpiCountQuery): Promise<number>;
}
