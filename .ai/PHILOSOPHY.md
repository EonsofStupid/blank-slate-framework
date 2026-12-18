<!-- kind: principles | parent: MAP.md | owner: owner | status: guidance -->

# Philosophy

The principles that settle a tie. When two rules pull apart, the earlier principle wins.

1. **Blank by default.** Every file is here because a decision put it there. Nothing is inherited.
2. **The platform's convention first.** Where Lovable, TanStack Start, Biome, ArkType or Style Dictionary has a convention, it is used unchanged. Our own name or folder exists only where no standard one does.
3. **A rule is a check.** A rule that no tool can fail is guidance, and is labelled so. Memory and habit enforce nothing.
4. **One fact, one file.** Everything else links to it. A copy is a future contradiction.
5. **Author the minimum.** A person writes what only a person can decide. Plumbing is generated, committed and checked for drift.
6. **Contracts before code.** Each kind of unit has one base file. A change to a kind is one edit, and the checks list what no longer fits.
7. **Dependencies are replaceable.** App code talks to an adapter's contract. A vendor name appears in one folder.
8. **Platform before products.** Contracts carry no product names. A product is something the platform deploys.
9. **Small files, short hops.** A file over its cap is split, never trimmed. Any fact is three hops or fewer from the root rules.
10. **History is appended.** A decision is never rewritten to mean something else, and the ledger only grows.
11. **Fix the code, not the rule.** When a check fails, the code changes. A rule changes only through a decision.
12. **Built to be taught.** Each choice is explained where it is made, so the project can be read as a lesson.

How these are enforced: [`.ai/specs/knowledge-base.md`](specs/knowledge-base.md) and [`.ai/specs/architecture.md`](specs/architecture.md).
