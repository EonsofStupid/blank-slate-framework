# src/adapters/aria/

Library adapter for `react-aria-components`. Keyboard, pointer, focus and screen-reader behavior for ColdLight's primitives. It carries no style: the two colors React Aria paints inline on the color wheel are removed here, so the generated stylesheet paints them.

Nothing outside this folder imports the package; lint rule `boundary/library-owner` fails the build otherwise. Back to [adapters](../README.md).
