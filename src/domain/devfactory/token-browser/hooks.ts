import { useCallback, useState } from "react";
import { defineHook } from "@/core/contracts";

/** Copies text to the clipboard and says what happened, for a live message. */
export const useCopy = defineHook({
  name: "useCopy",
  use: () => {
    const [message, setMessage] = useState("");
    const copy = useCallback((text: string) => {
      const done = () => setMessage(`Copied ${text}`);
      const failed = () => setMessage(`Could not copy ${text}; select it and copy by hand.`);
      const clipboard = typeof navigator === "undefined" ? undefined : navigator.clipboard;
      if (!clipboard) return failed();
      clipboard.writeText(text).then(done, failed);
    }, []);
    return { message, copy };
  },
});
