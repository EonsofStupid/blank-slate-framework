import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { defineHook } from "@/core/contracts";
import type { Saved } from "../content";

/**
 * Runs a change and says how it went. When it worked, everything read before is read again,
 * so lists, forms and the public pages all show the change.
 */
export const useChange = defineHook({
  name: "useChange",
  use: (done?: (saved: Saved) => void) => {
    const queryClient = useQueryClient();
    const [message, setMessage] = useState("");
    const mutation = useMutation({
      mutationFn: (change: () => Promise<Saved>) => change(),
      onSuccess: async (saved) => {
        setMessage(saved.ok ? "Saved." : saved.message);
        if (!saved.ok) return;
        await queryClient.invalidateQueries();
        done?.(saved);
      },
      onError: () => setMessage("That did not work. Try again."),
    });
    return { message, busy: mutation.isPending, run: mutation.mutate };
  },
});
