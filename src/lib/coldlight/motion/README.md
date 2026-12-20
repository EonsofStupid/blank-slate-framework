# src/lib/coldlight/motion/

Job: ColdLight's own motion engine, for what generated CSS transitions cannot play. No animation library is used.

- `spring.ts`: the spring in closed form, from the two numbers the tokens give it (seconds and bounce), sampled into a CSS `linear()` curve. No imports and only TypeScript Node can strip: the token build loads it too.
- `flip.ts`: layout moves by FLIP (measure first, measure last, invert, play home).
- `presence.ts`: enter and exit as states and looks; a leaving element stays mounted until its exit has played.
- `play.ts`: plays a motion with the Web Animations API; under `prefers-reduced-motion` nothing moves, and with the reduced-motion time at zero the result is instant.
- `react.tsx`: `SpringPresence`, `LayoutScope`, `LayoutItem`, `usePrefersReducedMotion`.

It holds no value: every time, bounce and look is handed in from generated tokens by [the motion primitives](../primitives/README.md). Back to [ColdLight](../README.md).
