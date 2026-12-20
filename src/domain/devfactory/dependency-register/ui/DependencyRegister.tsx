import { type } from "arktype";
import { defineUi } from "@/core/contracts";
import { Stack, Table, Text } from "@/lib/coldlight/components";
import { PACKAGE_COLUMNS } from "../schema";
import { parseRegister } from "../utils";

// The generated register, read as text through the bundler. `bun run gen` rewrites it.
const REGISTER = String(
  Object.values(
    import.meta.glob("/.ai/reference/dependencies.md", {
      eager: true,
      query: "?raw",
      import: "default",
    }),
  )[0] ?? "",
);

const Props = type({
  /** Left out, the generated register. */
  "register?": "string",
});

/** The Dependencies tab: the generated register as a table. */
export const DependencyRegister = defineUi({
  name: "DependencyRegister",
  props: Props,
  render: ({ register = REGISTER }) => {
    const rows = parseRegister.fn(register);
    return (
      <Stack gap="base" align="stretch">
        <Text level="caption" tone="muted">
          {`${rows.length} packages, from .ai/reference/dependencies.md (written by bun run gen).`}
        </Text>
        {rows.length > 0 ? (
          <Table
            label="Dependencies"
            columns={PACKAGE_COLUMNS}
            rows={rows}
            filterLabel="Filter packages"
          />
        ) : (
          <Text tone="warning">The register could not be read. Run bun run gen.</Text>
        )}
      </Stack>
    );
  },
  examples: [
    {
      register:
        "| Package | Kind | Listed as | Installed | Licence | May be imported in | Files | Plan | Why |\n| - | - | - | - | - | - | - | - | - |\n| `jotai` | runtime | 3.1.0 | 3.1.0 | MIT | src/adapters/state/ | 1 | keep | Atoms. |",
    },
  ],
});
