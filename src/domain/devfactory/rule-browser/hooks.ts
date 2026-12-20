import { type } from "arktype";
import { useEffect, useState } from "react";
import { defineHook } from "@/core/contracts";
import { FINDINGS_URL, type FindingsState, LastRun } from "./schema";

/**
 * The last BeBop run's findings from the dev server. A build (staging) has no such endpoint,
 * and neither does a test, so anything but a valid answer is "unavailable", never an error.
 */
export const useFindings = defineHook({
  name: "useFindings",
  use: (url: string = FINDINGS_URL): FindingsState => {
    const [state, setState] = useState<FindingsState>({ status: "loading" });
    useEffect(() => {
      let live = true;
      const unavailable = () => live && setState({ status: "unavailable" });
      if (typeof fetch !== "function") {
        unavailable();
        return;
      }
      fetch(url)
        .then((response) => (response.ok ? response.json() : Promise.reject(response.status)))
        .then((body: unknown) => {
          const run = LastRun(body);
          if (run instanceof type.errors) return unavailable();
          if (live) setState({ status: "ready", run });
        })
        .catch(unavailable);
      return () => {
        live = false;
      };
    }, [url]);
    return state;
  },
});
