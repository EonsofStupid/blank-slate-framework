# Rules inside devtools/

Adds to the root rules; repeats none of them. Overview: [README.md](README.md).

- A tool imports nothing from `src/`. That is what makes it extractable.
- A tool's schemas live in the tool's folder, not in [`src/lib/schemas/`](../src/lib/schemas/).
- Project data stays outside the tool's folder: the rule registry, templates and the `*.config.json` files at the root.
- A tool that BeBop starts is run with `node` and imports its own files with the `.ts` extension, so it needs no bundler.
- A tool that reports problems writes SARIF to stdout. BeBop attaches the remediation; the tool never prints its own advice. One exception: RenderForge's rules ship with the tool, so it prints their fix when run by hand, and a test keeps that text equal to the registry's. One exception: RenderForge's rules ship with the tool, so it prints their fix when run by hand, and a test keeps that text equal to the registry's.
- A check that could not run is reported as not checked, never as passed.
