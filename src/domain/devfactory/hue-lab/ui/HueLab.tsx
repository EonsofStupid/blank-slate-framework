import { type } from "arktype";
import { useState } from "react";
import { defineUi } from "@/core/contracts";
import {
  CHROMA,
  type ChromaCurve,
  LIGHTNESS,
  type LightnessCurve,
} from "@/lib/coldlight/color/chroma";
import { NEAR_HUE_DEGREES, nearHues } from "@/lib/coldlight/color/hue-spacing";
import {
  Button,
  ColorWheel,
  Grid,
  GridArea,
  Region,
  Select,
  Text,
  TextField,
} from "@/lib/coldlight/components";
import { HUE_REGISTRY } from "@/lib/coldlight/generated/hues";
import { HuePreview } from "@/lib/coldlight/patterns";
import { CHROMA_STEP, MAX_CHROMA } from "../schema";
import { angleOf, chromaOf, nearestHue, proposedEntry, refusal } from "../utils";

const Props = type({});

const NEW = "(new hue)";
const HUE_OPTIONS = [
  { id: NEW, label: "New hue" },
  ...Object.keys(HUE_REGISTRY).map((name) => ({ id: name, label: name })),
];
const optionsOf = (table: object) => Object.keys(table).map((id) => ({ id, label: id }));
const LIGHTNESS_OPTIONS = optionsOf(LIGHTNESS);
const CHROMA_OPTIONS = optionsOf(CHROMA);

function HueLabView() {
  const [picked, setPicked] = useState(NEW);
  const [newName, setNewName] = useState("new-hue");
  const [angle, setAngle] = useState("210");
  const [chromaText, setChromaText] = useState("0.15");
  const [lightness, setLightness] = useState<LightnessCurve>("brand");
  const [chroma, setChroma] = useState<ChromaCurve>("linear-to-500");
  const [copied, setCopied] = useState(false);

  const pick = (id: string) => {
    setPicked(id);
    setCopied(false);
    const registered = HUE_REGISTRY[id];
    if (!registered) return;
    setAngle(String(registered.hue));
    setChromaText(String(registered.maxChroma));
    setLightness(registered.lightness ?? "brand");
    setChroma(registered.chroma ?? "linear-to-500");
  };
  const edit =
    <T,>(set: (value: T) => void) =>
    (value: T) => {
      set(value);
      setCopied(false);
    };

  const isNew = picked === NEW;
  const name = isNew ? newName.trim() : picked;
  const hue = angleOf.fn(angle);
  const spec = { hue, maxChroma: chromaOf.fn(chromaText), lightness, chroma };
  const near = nearHues(spec, HUE_REGISTRY, isNew ? undefined : picked);
  const proposal = proposedEntry.fn({ name, spec });
  // The token build would refuse this entry, so it is not offered for copying.
  const refused = refusal.fn({ name, spec });

  return (
    <div className="mx-auto flex max-w-wide flex-col gap-block-roomy">
      <header className="flex flex-col gap-block-tight">
        <Text level="title">Hue lab</Text>
        <Text tone="muted">
          Pick or edit a hue and see what the token build would write. Nothing is saved from here.
        </Text>
      </header>
      {/* The controls take the figure column; the preview and the proposal stack beside them. */}
      <Grid template="media">
        <GridArea place="figure">
          <Region label="Hue">
            <div className="flex w-full flex-col gap-block-base">
              <Select label="Hue to edit" options={HUE_OPTIONS} selected={picked} onSelect={pick} />
              {isNew ? (
                <TextField label="Name" value={newName} onChange={edit(setNewName)} />
              ) : null}
              <div className="flex justify-center">
                <ColorWheel
                  label="Hue"
                  hue={hue}
                  valueText={`${hue}°, nearest ${nearestHue.fn(hue, HUE_REGISTRY)}`}
                  onHueChange={(next) => edit(setAngle)(String(next))}
                />
              </div>
              <TextField
                label="Hue angle"
                value={angle}
                onChange={edit(setAngle)}
                numeric
                min={0}
                max={360}
                step={0.5}
              />
              <TextField
                label="Maximum chroma"
                value={chromaText}
                onChange={edit(setChromaText)}
                numeric
                min={0}
                max={MAX_CHROMA}
                step={CHROMA_STEP}
              />
              <Select
                label="Lightness curve"
                options={LIGHTNESS_OPTIONS}
                selected={lightness}
                onSelect={(id) => edit(setLightness)(id as LightnessCurve)}
              />
              <Select
                label="Chroma curve"
                options={CHROMA_OPTIONS}
                selected={chroma}
                onSelect={(id) => edit(setChroma)(id as ChromaCurve)}
              />
              {near.length > 0 ? (
                <Text level="label" tone="warning" live>
                  {`Within ${NEAR_HUE_DEGREES}° of ${near
                    .map((other) => `${other.name} at ${other.hue}°`)
                    .join(" and ")}`}
                </Text>
              ) : null}
            </div>
          </Region>
        </GridArea>
        <GridArea place="lead">
          <HuePreview name={name || "unnamed"} spec={spec} />
        </GridArea>
        <GridArea place="main">
          <Region label="Proposed change">
            <Text level="heading">Proposed change</Text>
            <Text tone="muted">An entry for the hues in tokens/scale/chroma.json.</Text>
            {refused ? (
              <Text level="label" tone="warning" live>
                {refused}
              </Text>
            ) : (
              <Text level="code">{proposal}</Text>
            )}
            <div className="flex items-center gap-inline-base">
              <Button
                isDisabled={refused !== null}
                onPress={() => {
                  void navigator.clipboard.writeText(proposal).then(() => setCopied(true));
                }}
              >
                Copy
              </Button>
              {copied ? (
                <Text level="label" live>
                  Copied
                </Text>
              ) : null}
            </div>
          </Region>
        </GridArea>
      </Grid>
    </div>
  );
}

/** The hue lab screen. It holds its own state and takes no props. */
export const HueLab = defineUi({
  name: "HueLab",
  props: Props,
  render: HueLabView,
  examples: [{}],
});
