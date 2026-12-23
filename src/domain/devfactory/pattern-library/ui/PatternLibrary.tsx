import { type } from "arktype";
import { type ReactNode, useState } from "react";
import { defineUi } from "@/core/contracts";
import { Heading, UNITS as KINDS, Region, Select, Text } from "@/lib/coldlight/components";
import { SECTION_STYLES } from "@/lib/coldlight/generated/section-styles";
import { UNITS as PATTERNS } from "@/lib/coldlight/patterns";
import { GROUP_OPTIONS, GroupChoice, STYLE_OPTIONS, StyleChoice } from "../schema";

const Props = type({
  /** Which section styles are drawn when the screen opens. */
  "sectionStyle?": StyleChoice,
  /** Which units are drawn when the screen opens. */
  "group?": GroupChoice,
});

interface Shown {
  readonly name: string;
  readonly examples: readonly unknown[];
  readonly Component: (props: never) => ReactNode;
}

const GROUPS: Readonly<Record<GroupChoice, readonly Shown[]>> = {
  patterns: Object.values(PATTERNS),
  kinds: Object.values(KINDS),
};

/** Every example of one unit, drawn by the unit itself. */
function Examples({ unit, within }: { unit: Shown; within: string }) {
  const Component = unit.Component as (props: unknown) => ReactNode;
  return (
    <div className="flex w-full flex-col gap-3" data-testid={`unit-${within}-${unit.name}`}>
      <Heading level="section">{unit.name}</Heading>
      {unit.examples.map((example, index) => (
        // Examples are a fixed list declared with the unit, so their order is their identity.
        // biome-ignore lint/suspicious/noArrayIndexKey: a fixed list that is never reordered
        <div key={index} className="w-full" data-testid={`example-${within}-${unit.name}`}>
          <Component {...(example as object)} />
        </div>
      ))}
    </div>
  );
}

function PatternLibraryView({ sectionStyle = "all", group = "patterns" }: typeof Props.infer) {
  const [chosenStyle, setChosenStyle] = useState<StyleChoice>(sectionStyle);
  const [chosenGroup, setChosenGroup] = useState<GroupChoice>(group);
  const styles = chosenStyle === "all" ? SECTION_STYLES : [chosenStyle];
  const units = GROUPS[chosenGroup];
  return (
    <div className="mx-auto flex max-w-5xl flex-col gap-8">
      <div className="flex flex-col gap-1">
        <Heading level="display">Patterns</Heading>
        <Text tone="muted">
          Every pattern and every kind, drawn from its own examples inside each section style.
        </Text>
      </div>
      <div className="flex flex-wrap gap-4">
        <Select
          label="Show"
          options={GROUP_OPTIONS}
          selected={chosenGroup}
          onSelect={(id) => setChosenGroup(GroupChoice.assert(id))}
        />
        <Select
          label="Section style"
          options={STYLE_OPTIONS}
          selected={chosenStyle}
          onSelect={(id) => setChosenStyle(StyleChoice.assert(id))}
        />
      </div>
      <Text level="label" live>
        {`${units.length} ${chosenGroup} in ${styles.length} ${styles.length === 1 ? "style" : "styles"}`}
      </Text>
      {styles.map((name) => (
        <Region key={name} label={`${name} style`} sectionStyle={name}>
          <Heading>{name}</Heading>
          {units.map((unit) => (
            <Examples key={unit.name} unit={unit} within={name} />
          ))}
        </Region>
      ))}
    </div>
  );
}

/** The pattern library screen. It holds its own choices; props only say how it opens. */
export const PatternLibrary = defineUi({
  name: "PatternLibrary",
  props: Props,
  render: PatternLibraryView,
  examples: [{}, { sectionStyle: "glass", group: "kinds" }],
});
