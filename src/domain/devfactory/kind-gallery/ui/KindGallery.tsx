import { type } from "arktype";
import type { ReactNode } from "react";
import { defineUi } from "@/core/contracts";
import { Heading, Region, Table, Text, UNITS } from "@/lib/coldlight/components";
import { RECIPES } from "@/lib/coldlight/generated/recipes";
import { UNITS as PATTERNS } from "@/lib/coldlight/patterns";
import { KIND_COLUMNS } from "../schema";
import { kindRows } from "../utils";

const Props = type({});

interface Shown {
  readonly name: string;
  readonly examples: readonly unknown[];
  readonly Component: (props: never) => ReactNode;
}

const ROWS = kindRows.fn(RECIPES);
const GROUPS: readonly { title: string; units: readonly Shown[] }[] = [
  { title: "Components", units: Object.values(UNITS) },
  { title: "Patterns", units: Object.values(PATTERNS) },
];

/** Every example of one unit, drawn by the unit itself. */
function Examples({ unit }: { unit: Shown }) {
  const Component = unit.Component as (props: unknown) => ReactNode;
  return (
    <Region label={`${unit.name} examples`}>
      <Heading level="section">{unit.name}</Heading>
      <div className="flex w-full flex-col items-start gap-block-base">
        {unit.examples.map((example, index) => (
          // Examples are a fixed list declared with the unit, so their order is their identity.
          // biome-ignore lint/suspicious/noArrayIndexKey: a fixed list that is never reordered
          <div key={index} className="w-full" data-testid={`example-${unit.name}`}>
            <Component {...(example as object)} />
          </div>
        ))}
      </div>
    </Region>
  );
}

function KindGalleryView() {
  return (
    <div className="mx-auto flex max-w-wide flex-col gap-block-loose">
      <div className="flex flex-col gap-block-tight">
        <Heading level="display">Kinds</Heading>
        <Text tone="muted">
          Every kind the token build knows, then every component drawn from its own examples.
        </Text>
      </div>
      <Region label="Kinds table">
        <Heading level="section">What each recipe declares</Heading>
        <Table label="Kinds" columns={KIND_COLUMNS} rows={ROWS} filterLabel="Filter kinds" />
      </Region>
      {GROUPS.map((group) => (
        <section
          key={group.title}
          className="flex flex-col gap-block-roomy"
          aria-label={group.title}
        >
          <Heading>{group.title}</Heading>
          {group.units.map((unit) => (
            <Examples key={unit.name} unit={unit} />
          ))}
        </section>
      ))}
    </div>
  );
}

/** The kinds screen. It holds its own state and takes no props. */
export const KindGallery = defineUi({
  name: "KindGallery",
  props: Props,
  render: KindGalleryView,
  examples: [{}],
});
