import { type } from "arktype";
import { defineUi } from "@/core/contracts";
import { Button, Cluster, Region, Stack, Table, Text } from "@/lib/coldlight/components";
import { SECTION_STYLES } from "@/lib/coldlight/generated/section-styles";
import { SET_COLUMNS, SectionStyleFile } from "../schema";
import { setRows } from "../utils";

// The authored section-style files, read through the bundler.
const FILES = Object.values(
  import.meta.glob("/tokens/section-styles/*.json", { eager: true, import: "default" }),
).map((file) => SectionStyleFile.assert(file));

const Props = type({
  /** Left out, every section style the token build wrote. */
  "styles?": type.enumerated(...SECTION_STYLES).array(),
});

function SectionInspectorView({ styles = [...SECTION_STYLES] }: typeof Props.infer) {
  return (
    <Stack gap="base" align="stretch">
      <Text level="caption" tone="muted">
        A section style restyles everything inside it. Each sample below is the same text and
        button.
      </Text>
      {styles.map((style) => {
        const file = FILES.find((candidate) => candidate.style === style);
        return (
          <Region key={style} label={`${style} section`} sectionStyle={style}>
            <Text level="heading">{style}</Text>
            <Cluster justify="start">
              <Text>{`tokens/section-styles/${style}.json`}</Text>
              <Button>Sample</Button>
            </Cluster>
            {file ? (
              <Table label={`Tokens ${style} sets`} columns={SET_COLUMNS} rows={setRows.fn(file)} />
            ) : (
              <Text tone="warning">This style has no authored file.</Text>
            )}
          </Region>
        );
      })}
    </Stack>
  );
}

/** The Section styles tab: each style on a sample, with the tokens it sets. */
export const SectionInspector = defineUi({
  name: "SectionInspector",
  props: Props,
  render: SectionInspectorView,
  examples: [{}, { styles: ["glass"] }],
});
