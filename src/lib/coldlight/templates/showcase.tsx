import { type } from "arktype";
import { useState } from "react";
import { defineUi } from "@/core/contracts";
import {
  Button,
  Card,
  Grid,
  Heading,
  Link,
  Page,
  Region,
  Select,
  Text,
  TextField,
} from "../components";

const Point = type({ title: "string > 0", body: "string > 0" });
const Action = type({ label: "string > 0", href: "string > 0" });
const Section = type({
  heading: "string > 0",
  lead: "string > 0",
  points: Point.array().atLeastLength(1),
});

const Props = type({
  title: "string > 0",
  lead: "string > 0",
  /** Links shown under the title. */
  actions: Action.array(),
  /** The first section, drawn in the retro style. */
  retro: Section,
  /** The left half of the split section, drawn in the retro style. */
  splitRetro: Section,
  /** The right half of the split section, drawn in the glass style. */
  splitGlass: Section,
  /** The last section, drawn in the flat style. */
  flat: Section,
  /** The label of the select in each sample, and what it offers. */
  choiceLabel: "string > 0",
  choices: type({ id: "string > 0", label: "string > 0" }).array().atLeastLength(1),
});
type Section = typeof Section.infer;
type Props = typeof Props.infer;

/** The same controls in every section, so only the section style differs. */
function Controls({ choiceLabel, choices }: Pick<Props, "choiceLabel" | "choices">) {
  const [name, setName] = useState("Ada");
  const [choice, setChoice] = useState(choices[0]?.id ?? "");
  const [saved, setSaved] = useState(0);
  return (
    <div className="flex w-full flex-col gap-block-base">
      <TextField label="Name" value={name} onChange={setName} />
      <Select label={choiceLabel} options={choices} selected={choice} onSelect={setChoice} />
      <div className="flex flex-wrap items-center gap-inline-base">
        <Button onPress={() => setSaved((count) => count + 1)}>Save</Button>
        <Button tone="accent">Publish</Button>
        <Text level="label" live>{`Saved ${saved} times`}</Text>
      </div>
    </div>
  );
}

function Points({ section, columns }: { section: Section; columns: "two" | "three" }) {
  return (
    <Grid columns={columns}>
      {section.points.map((point) => (
        <Card key={point.title} label={point.title}>
          <Heading level="section">{point.title}</Heading>
          <Text>{point.body}</Text>
        </Card>
      ))}
    </Grid>
  );
}

function Intro({ section }: { section: Section }) {
  return (
    <div className="flex flex-col gap-block-tight">
      <Heading>{section.heading}</Heading>
      <Text>{section.lead}</Text>
    </div>
  );
}

function ShowcaseView(props: Props) {
  const controls = <Controls choiceLabel={props.choiceLabel} choices={props.choices} />;
  return (
    <Page>
      <div className="mx-auto flex max-w-wide flex-col gap-block-loose">
        <header className="flex flex-col gap-block-base">
          <Heading level="display">{props.title}</Heading>
          <Text>{props.lead}</Text>
          {props.actions.length > 0 ? (
            <nav aria-label="Where to go next" className="flex flex-wrap gap-inline-roomy">
              {props.actions.map((action) => (
                <Link key={action.href} href={action.href}>
                  {action.label}
                </Link>
              ))}
            </nav>
          ) : null}
        </header>

        <Region label="Retro section" sectionStyle="retro">
          <Intro section={props.retro} />
          <Points section={props.retro} columns="three" />
          {controls}
        </Region>

        <Region label="Split section">
          <Heading>Two styles, side by side</Heading>
          <Grid columns="two">
            <Region label="Split left, retro" sectionStyle="retro">
              <Intro section={props.splitRetro} />
              <Points section={props.splitRetro} columns="two" />
              {controls}
            </Region>
            <Region label="Split right, glass" sectionStyle="glass">
              <Intro section={props.splitGlass} />
              <Points section={props.splitGlass} columns="two" />
              {controls}
            </Region>
          </Grid>
        </Region>

        <Region label="Flat section" sectionStyle="flat">
          <Intro section={props.flat} />
          <Points section={props.flat} columns="three" />
          {controls}
        </Region>
      </div>
    </Page>
  );
}

const example: Section = {
  heading: "A section",
  lead: "What this section is about.",
  points: [{ title: "A point", body: "One thing worth knowing." }],
};

/** A whole page that shows one set of kinds in three section styles: retro, a retro and glass split, and flat. */
export const showcaseUi = defineUi({
  name: "Showcase",
  props: Props,
  render: ShowcaseView,
  examples: [
    {
      title: "A showcase",
      lead: "One set of components in three styles.",
      actions: [{ label: "Somewhere", href: "/" }],
      retro: example,
      splitRetro: example,
      splitGlass: example,
      flat: example,
      choiceLabel: "Size",
      choices: [
        { id: "small", label: "Small" },
        { id: "large", label: "Large" },
      ],
    },
  ],
});
export const Showcase = showcaseUi.Component;
