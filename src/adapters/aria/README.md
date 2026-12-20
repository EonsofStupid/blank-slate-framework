# src/adapters/aria/

Library adapter for `react-aria-components`. Keyboard, pointer, focus and screen-reader behavior for the ColdLight primitives not yet written natively: button, link and router, text field and label, and the color wheel. Overlays and the select left it for [ColdLight's own overlay layer](../../lib/coldlight/primitives/overlay/README.md). It carries no style: the two colors React Aria paints inline on the color wheel are removed here, so the generated stylesheet paints them.

Nothing outside this folder imports the package; lint rule `boundary/library-owner` fails the build otherwise. Back to [adapters](../README.md).
