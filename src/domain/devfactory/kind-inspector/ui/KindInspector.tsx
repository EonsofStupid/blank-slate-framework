import { type } from "arktype";
import { useState } from "react";
import { defineUi } from "@/core/contracts";
import { Select, Stack, Table, Text } from "@/lib/coldlight/components";
import { RECIPES } from "@/lib/coldlight/generated/recipes";
import { SUMMARY_COLUMNS } from "../schema";
import { recipesByKind, summariseKinds } from "../utils";

// The authored recipes, read through the bundler: the JSON the owner edits, not a copy.
const AUTHORED = recipesByKind.fn(
  import.meta.glob("/tokens/recipes/*.json", { eager: true, import: "default" }),
);
const ROWS = summariseKinds.fn(RECIPES);
const OPTIONS = ROWS.map((row) => ({ id: row.id, label: row.id }));

const Props = type({
  /** The kind whose recipe is shown first. Left out, the first kind. */
  "initial?": "string",
});

function KindInspectorView({ initial }: typeof Props.infer) {
  const [kind, setKind] = useState(initial ?? OPTIONS[0]?.id ?? "");
  return (
    <Stack gap="base" align="stretch">
      <Table
        label="Kinds and their recipes"
        columns={SUMMARY_COLUMNS}
        rows={ROWS}
        filterLabel="Filter kinds"
      />
      {OPTIONS.length > 0 ? (
        <Select label="Recipe to show" options={OPTIONS} selected={kind} onSelect={setKind} />
      ) : null}
      <Text level="caption" tone="muted">{`tokens/recipes/${kind}.json`}</Text>
      <Text level="code">{AUTHORED[kind] ?? "This kind has no authored recipe file."}</Text>
    </Stack>
  );
}

/** The Kinds tab: every kind from the recipe registry, and one kind's recipe JSON. */
export const KindInspector = defineUi({
  name: "KindInspector",
  props: Props,
  render: KindInspectorView,
  examples: [{}, { initial: "button" }],
});
