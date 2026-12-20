# src/adapters/motion/

Library adapter for `motion`. CSS plays ColdLight's transitions, generated from recipes; this folder is for what CSS cannot do well: a spring (`SpringPresence`) and a layout move (`LayoutScope`, `LayoutItem`). Timing values are tokens; the library only plays them. Every time, bounce and hidden look is handed in by the caller from generated tokens, and under `prefers-reduced-motion` the reduced time is played instead. ColdLight reaches it through its motion primitives.

Nothing outside this folder imports the package; lint rule `boundary/library-owner` fails the build otherwise. Back to [adapters](../README.md).
