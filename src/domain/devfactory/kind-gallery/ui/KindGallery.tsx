import { type } from "arktype";
import { type ReactNode, useEffect, useRef } from "react";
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

/** Explicit visual simulation only; contract tests use real interaction, never this helper. */
function StateCell({
  unit,
  props,
  state,
  kind,
}: {
  unit: Shown;
  props: object;
  state: string;
  kind: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (state !== "rest")
      for (const element of ref.current?.querySelectorAll(`[data-cl-component="${kind}"]`) ?? [])
        element.setAttribute(`data-${state}`, "true");
  }, [kind, state]);
  const Component = unit.Component as (props: object) => ReactNode;
  return (
    <div ref={ref} className="min-w-0" data-testid={`state-${kind}-${state}`}>
      <Text level="caption">{state}</Text>
      <Component
        {...props}
        {...(state === "selected"
          ? { isSelected: true }
          : state === "disabled"
            ? { isDisabled: true }
            : state === "invalid"
              ? { isInvalid: true }
              : state === "indeterminate"
                ? { isIndeterminate: true }
                : {})}
      />
    </div>
  );
}
function StateMatrix({ unit }: { unit: Shown }) {
  const kind =
    unit.name === "Text"
      ? "text-block"
      : unit.name.replace(/([a-z])([A-Z])/g, "$1-$2").toLowerCase();
  const recipe = (
    RECIPES as Record<
      string,
      { axes: Record<string, readonly string[]>; states: readonly string[] }
    >
  )[kind];
  if (!recipe) return null;
  const rows = [
    { id: "base", props: unit.examples[0] as object },
    ...Object.entries(recipe.axes).flatMap(([axis, values]) =>
      values.map((value) => ({
        id: `${axis}:${value}`,
        props: {
          ...(unit.examples[0] as object),
          [kind === "frame" && axis === "mode" ? "railMode" : axis]: value,
        },
      })),
    ),
  ];
  return (
    <details>
      <summary>{`${unit.name} state matrix`}</summary>
      <Text tone="muted">
        Simulated attributes for visual comparison; use the examples above to interact.
      </Text>
      <div className="flex flex-col gap-4">
        {rows.map((row) => (
          <section key={row.id} aria-label={`${unit.name} ${row.id}`}>
            <Heading level="section">{row.id}</Heading>
            <div className="grid gap-4 sm:grid-cols-2">
              {["rest", ...recipe.states].map((state) => (
                <StateCell key={state} unit={unit} props={row.props} kind={kind} state={state} />
              ))}
            </div>
          </section>
        ))}
      </div>
    </details>
  );
}

/** Every example of one unit, drawn by the unit itself. */
function Examples({ unit }: { unit: Shown }) {
  const Component = unit.Component as (props: unknown) => ReactNode;
  return (
    <Region label={`${unit.name} examples`}>
      <Heading level="section">{unit.name}</Heading>
      <div className="flex w-full flex-col items-start gap-4">
        {unit.examples.map((example, index) => (
          // Examples are a fixed list declared with the unit, so their order is their identity.
          // biome-ignore lint/suspicious/noArrayIndexKey: a fixed list that is never reordered
          <div key={index} className="w-full" data-testid={`example-${unit.name}`}>
            <Component {...(example as object)} />
          </div>
        ))}
      </div>
      <StateMatrix unit={unit} />
    </Region>
  );
}

function KindGalleryView() {
  return (
    <div className="mx-auto flex max-w-5xl flex-col gap-8">
      <div className="flex flex-col gap-1">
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
        <section key={group.title} className="flex flex-col gap-6" aria-label={group.title}>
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
