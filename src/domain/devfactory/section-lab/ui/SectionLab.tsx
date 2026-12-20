import { type } from "arktype";
import { useState } from "react";
import { defineUi } from "@/core/contracts";
import { Button, Page, Region, Select, Text, TextField } from "@/lib/coldlight/components";
import { DEFAULT_SIZE, SectionPanel, SIZES } from "../schema";

const Props = type({});

const RETRO = SectionPanel.assert({ sectionStyle: "retro", heading: "Retro" });
const SPLIT_LEFT = SectionPanel.assert({ sectionStyle: "retro", heading: "Retro half" });
const SPLIT_RIGHT = SectionPanel.assert({ sectionStyle: "glass", heading: "Glass half" });
const FLAT = SectionPanel.assert({ sectionStyle: "flat", heading: "Flat" });

/** The same components every time, so only the section style differs between panels. */
function Sample({ heading }: { heading: string }) {
  const [name, setName] = useState("Ada");
  const [size, setSize] = useState(DEFAULT_SIZE);
  const [saved, setSaved] = useState(0);
  return (
    <div className="flex w-full flex-col gap-4">
      <Text level="heading">{heading}</Text>
      <Text>The same text, field, select and buttons are drawn in every section.</Text>
      <TextField label="Name" value={name} onChange={setName} />
      <Select label="Size" options={SIZES} selected={size} onSelect={setSize} />
      <div className="flex flex-wrap items-center gap-3">
        <Button onPress={() => setSaved((count) => count + 1)}>Save</Button>
        <Button tone="accent">Publish</Button>
        <Text level="label" live>{`Saved ${saved} times`}</Text>
      </div>
    </div>
  );
}

function Panel({ panel, label }: { panel: SectionPanel; label: string }) {
  return (
    <Region label={label} sectionStyle={panel.sectionStyle}>
      <Sample heading={panel.heading} />
    </Region>
  );
}

function SectionLabView() {
  return (
    <Page>
      <div className="mx-auto flex max-w-5xl flex-col gap-8">
        <header className="flex flex-col gap-1">
          <Text level="title">Section styles</Text>
          <Text tone="muted">
            One set of components, restyled by the section it sits in. Nothing is saved from here.
          </Text>
        </header>
        <Panel panel={RETRO} label="Retro section" />
        <Region label="Split section">
          <Text level="heading">Split</Text>
          <div className="grid w-full items-start gap-6 md:grid-cols-2">
            <Panel panel={SPLIT_LEFT} label="Split left, retro" />
            <Panel panel={SPLIT_RIGHT} label="Split right, glass" />
          </div>
        </Region>
        <Panel panel={FLAT} label="Flat section" />
      </div>
    </Page>
  );
}

/** The section lab screen. It holds its own state and takes no props. */
export const SectionLab = defineUi({
  name: "SectionLab",
  props: Props,
  render: SectionLabView,
  examples: [{}],
});
