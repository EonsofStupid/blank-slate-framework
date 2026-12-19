// ColdLight's components. Each is a primitive with a recipe applied, built with defineUi, so
// its props are checked and its examples render. `UNITS` puts every one under the contract suite.
import { buttonUi } from "./button";
import { colorWheelUi } from "./color-wheel";
import { pageUi } from "./page";
import { regionUi } from "./region";
import { selectUi } from "./select";
import { textUi } from "./text";
import { textFieldUi } from "./text-field";

export { Button } from "./button";
export { ColorWheel } from "./color-wheel";
export { Page } from "./page";
export { Region } from "./region";
export { Select } from "./select";
export { Text } from "./text";
export { TextField } from "./text-field";

export const UNITS = { buttonUi, colorWheelUi, pageUi, regionUi, selectUi, textUi, textFieldUi };
