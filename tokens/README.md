# tokens/

Job: the authored design values, as DTCG JSON. This is the only place a design value is written by hand.

Rules:

- Values are platform-neutral. CSS-only syntax is produced by the build, never stored here.
- Nothing here is imported by app code. Style Dictionary reads it and writes the outputs.
- Empty until Pass 3.

See [`.ai/specs/layout.md`](../.ai/specs/layout.md).
