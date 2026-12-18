// `bun run bebop`: runs BeBop from the project root and exits non-zero when anything is found.
import { runBebop } from "./run";

const result = runBebop({ cwd: process.cwd() });
if (result.ok) {
  console.log("BeBop: no findings.");
} else {
  console.error(result.xml);
  process.exitCode = 1;
}
