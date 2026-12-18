import { useState } from "react";
import { defineHook } from "@/core/contracts";

function useItemDraft() {
  const [name, setName] = useState("");
  return {
    name,
    setName,
    canAdd: name.trim().length > 0,
    reset: () => setName(""),
  };
}

export const itemDraft = defineHook({ name: "useItemDraft", use: useItemDraft });
