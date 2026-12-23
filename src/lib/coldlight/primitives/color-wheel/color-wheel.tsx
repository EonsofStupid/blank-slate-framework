import {
  AriaColorWheel,
  AriaWheelThumb,
  AriaWheelTrack,
  wheelAngle,
  wheelValue,
} from "@/adapters/aria";
import type { Resolved } from "../../resolver";
import { paint } from "../style";

/** A wheel that reports an angle, 0 to 360. The angle is read as an OKLCH hue. */
export function ColorWheelPrimitive({
  look,
  track,
  thumb,
  label,
  angle,
  valueText,
  outerRadius,
  innerRadius,
  onAngleChange,
}: {
  look: Resolved;
  track: Resolved;
  thumb: Resolved;
  label: string;
  angle: number;
  valueText: string;
  outerRadius: number;
  innerRadius: number;
  onAngleChange: (angle: number) => void;
}) {
  return (
    <AriaColorWheel
      {...paint(look)}
      aria-label={label}
      outerRadius={outerRadius}
      innerRadius={innerRadius}
      value={wheelValue(angle)}
      onChange={(value) => onAngleChange(wheelAngle(value))}
    >
      <AriaWheelTrack {...track.dataAttrs} />
      <AriaWheelThumb {...thumb.dataAttrs} valueText={valueText} />
    </AriaColorWheel>
  );
}
