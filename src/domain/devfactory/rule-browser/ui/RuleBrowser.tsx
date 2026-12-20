import { type } from "arktype";
import { useState } from "react";
import { defineUi } from "@/core/contracts";
import { Region, Stack, Table, Text, TextField } from "@/lib/coldlight/components";
import { useFindings } from "../hooks";
import { FINDINGS_URL, type FindingsState, RuleEntry, RuleRegistry } from "../schema";
import { filterRules } from "../utils";

// BeBop's registry, read through the bundler. The overlay never edits it.
const REGISTRY = Object.values(
  import.meta.glob("/devtools/rules/registry.json", { eager: true, import: "default" }),
)[0];
const ALL = RuleRegistry.assert(REGISTRY).rules;

const FINDING_COLUMNS = [
  { id: "rule", label: "Rule" },
  { id: "where", label: "Where" },
  { id: "tool", label: "Tool" },
];

const Props = type({
  /** Left out, every rule in the registry. */
  "rules?": RuleEntry.array(),
  /** Where to ask for the last run's findings. */
  "findingsUrl?": "string",
});

function Findings({ state }: { state: FindingsState }) {
  if (state.status === "loading") return <Text tone="muted">Asking the dev server…</Text>;
  if (state.status === "unavailable")
    return (
      <Text tone="muted">
        Recent findings are served by the dev server only (bun run dev), from BeBop's event log.
        This build does not serve them.
      </Text>
    );
  const { run } = state;
  if (run.at === null)
    return <Text tone="muted">BeBop has not run here yet. Run bun run bebop.</Text>;
  const rows = run.findings.map((finding, index) => ({
    id: `${index}`,
    cells: { rule: finding.ruleId, where: `${finding.file}:${finding.line}`, tool: finding.tool },
  }));
  return (
    <Stack gap="snug" align="stretch">
      <Text level="caption">{`Last run ${run.at}: ${run.ok ? "passed" : "failed"}, ${run.findings.length} findings.`}</Text>
      {rows.length > 0 ? (
        <Table label="Last run's findings" columns={FINDING_COLUMNS} rows={rows} />
      ) : null}
    </Stack>
  );
}

function RuleBrowserView({ rules = ALL, findingsUrl = FINDINGS_URL }: typeof Props.infer) {
  const [query, setQuery] = useState("");
  const findings = useFindings.use(findingsUrl);
  const shown = filterRules.fn(rules, query);
  return (
    <Stack gap="base" align="stretch">
      <Region label="Recent findings">
        <Text level="heading">Recent findings</Text>
        <Findings state={findings} />
      </Region>
      <TextField label="Filter rules" value={query} onChange={setQuery} />
      <Text level="caption" tone="muted">{`${shown.length} of ${rules.length} rules.`}</Text>
      <ul aria-label="Rules" className="flex w-full flex-col gap-block-base">
        {shown.map((rule) => (
          <li key={rule.id} className="flex flex-col gap-block-tight">
            <Text level="label">{rule.id}</Text>
            <Text level="caption" tone="muted">{`${rule.source} · ${rule.scope}`}</Text>
            <Text>{rule.problem}</Text>
            <Text>{`Fix: ${rule.remediation}`}</Text>
          </li>
        ))}
      </ul>
    </Stack>
  );
}

/** The Rules tab: BeBop's rules with their fix text, and the last run's findings. */
export const RuleBrowser = defineUi({
  name: "RuleBrowser",
  props: Props,
  render: RuleBrowserView,
  examples: [
    {
      rules: [
        {
          id: "RF001",
          source: "renderforge",
          scope: "tokens/**",
          problem: "A bad name.",
          remediation: "Rename it.",
        },
      ],
    },
  ],
});
