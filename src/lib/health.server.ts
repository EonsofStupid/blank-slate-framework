// What the health route reports. Kept apart from the route so it can be tested without a server.
import { version } from "../../package.json";
import { configuredDbProvider, getDb } from "./db.server";
import { stage } from "./stage";

export interface Health {
  status: "ok" | "degraded";
  stage: string;
  version: string;
  database: { provider: string; reachable: boolean };
}

/** The app's health right now. A database that is misconfigured or down is reported, never thrown. */
export async function readHealth(): Promise<Health> {
  const provider = configuredDbProvider();
  let reachable = false;
  try {
    reachable = await getDb().ping();
  } catch (error) {
    console.error(error);
  }
  return {
    status: reachable ? "ok" : "degraded",
    stage,
    version,
    database: { provider, reachable },
  };
}
