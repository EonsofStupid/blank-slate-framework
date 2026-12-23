// `node devtools/scaffold/cli.ts gen [--check] [--sarif]`, `... new <domain>/<feature> [--root <path>]`
// and `... new-unit <type> <name>`.
import { generate, scaffoldFeature, scaffoldUnit, toSarif } from "./run.ts";
import { ScaffoldError } from "./schema.ts";

const [command, ...args] = process.argv.slice(2);
const cwd = process.cwd();

function gen() {
  const sarif = args.includes("--sarif");
  const check = sarif || args.includes("--check");
  const result = generate({ cwd, write: !check });
  for (const note of result.notChecked) console.error(`not checked: ${note}`);
  if (sarif) {
    // Always exits zero so BeBop reads the result; BeBop fails the build.
    console.log(JSON.stringify(toSarif(result.drift)));
    return;
  }
  for (const item of result.drift) console.log(`${check ? item.problem : "wrote"}  ${item.file}`);
  console.log(
    check
      ? `${result.drift.length} generated file(s) out of date.`
      : `${result.drift.length} file(s) updated.`,
  );
  if (check && result.drift.length > 0) process.exitCode = 1;
}

try {
  if (command === "gen") gen();
  else if (command === "new") {
    const rootAt = args.indexOf("--root");
    const root = rootAt >= 0 ? args[rootAt + 1] : undefined;
    // Without --root there is no value to skip, so the first plain argument is the target.
    const target = args.find(
      (arg, index) => !arg.startsWith("--") && (rootAt < 0 || index !== rootAt + 1),
    );
    if (!target) throw new ScaffoldError("Usage: new <domain>/<feature> [--root <path>]");
    for (const file of scaffoldFeature({ cwd, target, ...(root ? { root } : {}) }))
      console.log(`wrote  ${file}`);
  } else if (command === "new-unit") {
    const [type, name] = args;
    if (!type || !name) throw new ScaffoldError("Usage: new-unit <type> <name>");
    for (const file of scaffoldUnit({ cwd, type, name })) console.log(`wrote  ${file}`);
  } else
    throw new ScaffoldError(
      "Usage: gen [--check] [--sarif] | new <domain>/<feature> | new-unit <type> <name>",
    );
} catch (error) {
  if (!(error instanceof ScaffoldError)) throw error;
  console.error(error.message);
  process.exitCode = 2;
}
