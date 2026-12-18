// Emits the one message shape BeBop uses, whichever tool found the problem.
import type { Finding, Rule } from "./schema";

export interface Resolved {
  finding: Finding;
  /** Undefined when the registry has no entry for the finding's rule. */
  rule: Rule | undefined;
}

export interface ToolFailure {
  tool: string;
  reason: string;
}

const esc = (value: string | number) =>
  String(value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");

function findingXml({ finding, rule }: Resolved): string {
  const head =
    `  <finding tool="${esc(finding.tool)}" rule="${esc(finding.ruleId)}" ` +
    `tool-rule="${esc(finding.toolRuleId)}" registered="${rule ? "true" : "false"}"` +
    (rule
      ? ` rule-version="${rule.version}" scope="${esc(rule.scope)}" author="${esc(rule.author)}"`
      : "") +
    ">";
  const location = `    <location file="${esc(finding.file)}" line="${finding.line}" column="${finding.column}"/>`;
  const body = rule
    ? [
        `    <problem>${esc(rule.problem)}</problem>`,
        `    <tool-message>${esc(finding.message)}</tool-message>`,
        `    <pattern ref="${esc(rule.pattern.ref)}">${esc(rule.pattern.summary)}</pattern>`,
        `    <remediation>${esc(rule.remediation)}</remediation>`,
        `    <extend>${esc(rule.extend)}</extend>`,
      ]
    : [
        `    <problem>${esc(finding.message)}</problem>`,
        "    <remediation>Fix the code the tool points at. This rule has no registry entry, so no pattern is attached.</remediation>",
      ];
  return [head, location, ...body, "  </finding>"].join("\n");
}

export function toXml(resolved: Resolved[], failures: ToolFailure[]): string {
  return [
    `<bebop version="1" findings="${resolved.length}" tool-failures="${failures.length}">`,
    "  <instruction>Fix the code at each location. Do not edit the rule, its configuration or the registry to make this pass.</instruction>",
    ...failures.map(
      (failure) =>
        `  <tool-failure tool="${esc(failure.tool)}">${esc(failure.reason)}</tool-failure>`,
    ),
    ...resolved.map(findingXml),
    "</bebop>",
  ].join("\n");
}
