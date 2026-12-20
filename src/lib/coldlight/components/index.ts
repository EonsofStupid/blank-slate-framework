// ColdLight's components. Each is a primitive with a recipe applied, built with defineUi, so
// its props are checked and its examples render. `UNITS` puts every one under the contract suite.
import { alertDialogUi } from "./alert-dialog";
import { buttonUi } from "./button";
import { cardUi } from "./card";
import { clusterUi } from "./cluster";
import { colorWheelUi } from "./color-wheel";
import { dialogUi } from "./dialog";
import { frameUi } from "./frame";
import { gridAreaUi, gridUi } from "./grid";
import { headingUi } from "./heading";
import { iconUi } from "./icon";
import { imageUi } from "./image";
import { layerUi } from "./layer";
import { linkUi } from "./link";
import { menuUi } from "./menu";
import { pageUi } from "./page";
import { popoverUi } from "./popover";
import { regionUi } from "./region";
import { selectUi } from "./select";
import { stackUi } from "./stack";
import { tableUi } from "./table";
import { textUi } from "./text";
import { textFieldUi } from "./text-field";
import { toasterUi } from "./toast";
import { tooltipUi } from "./tooltip";

export { AlertDialog } from "./alert-dialog";
export { Button } from "./button";
export { Card } from "./card";
export { Cluster } from "./cluster";
export { ColorWheel } from "./color-wheel";
export { Dialog } from "./dialog";
export { Frame } from "./frame";
export { Grid, GridArea } from "./grid";
export { Heading } from "./heading";
export { Icon } from "./icon";
export { Image } from "./image";
export { Layer } from "./layer";
export { Link } from "./link";
export { Menu } from "./menu";
export { Page } from "./page";
export { Popover } from "./popover";
export { Region } from "./region";
export { Select } from "./select";
export { Stack } from "./stack";
export { Table } from "./table";
export { Text } from "./text";
export { TextField } from "./text-field";
export { Toaster, toasts } from "./toast";
export { Tooltip } from "./tooltip";

export const UNITS = {
  alertDialogUi,
  buttonUi,
  cardUi,
  clusterUi,
  colorWheelUi,
  dialogUi,
  frameUi,
  gridAreaUi,
  gridUi,
  headingUi,
  iconUi,
  imageUi,
  layerUi,
  linkUi,
  menuUi,
  pageUi,
  popoverUi,
  regionUi,
  selectUi,
  stackUi,
  tableUi,
  textUi,
  textFieldUi,
  toasterUi,
  tooltipUi,
};
