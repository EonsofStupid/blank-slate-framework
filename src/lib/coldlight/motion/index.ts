// ColdLight's motion engine: springs, presence and layout moves, played natively with the Web
// Animations API. Timing comes from generated tokens, handed in by the motion primitives.
export {
  applyInversion,
  type Box,
  flipMotion,
  type Inversion,
  inversionTransform,
  invertBox,
  isStill,
  mixInversion,
} from "./flip";
export {
  frames,
  type Motion,
  type MotionPlan,
  type Playing,
  planMotion,
  play,
  prefersReducedMotion,
  supportsLinearCurve,
  watchReducedMotion,
} from "./play";
export {
  isMounted,
  lookKeyframe,
  mixLook,
  nextPresence,
  type PresenceEvent,
  type PresenceLook,
  type PresenceState,
  presenceMotion,
} from "./presence";
export { LayoutItem, LayoutScope, SpringPresence, usePrefersReducedMotion } from "./react";
export {
  linearCurve,
  POINTS_PER_SECOND,
  REST,
  type SampledSpring,
  type SpringShape,
  type SpringTiming,
  sampleSpring,
  springCurve,
  springOvershoot,
  springProgress,
  springRemainder,
  springSettle,
  springShape,
} from "./spring";
