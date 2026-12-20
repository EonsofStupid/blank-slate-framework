// The spring, solved in closed form. ColdLight's tokens describe a spring by two numbers a
// person can judge by eye: how long it appears to take (seconds) and how far it overshoots
// (bounce, 0 to 1). This file turns those into the physics of a unit mass on a spring, then
// samples the motion into points a browser can play as a `linear()` curve or as keyframes.
// No imports and no TypeScript that Node cannot strip: the token build loads this file too.

/** A spring as the tokens describe it. */
export interface SpringTiming {
  /** How long the spring appears to take, in seconds. */
  seconds: number;
  /** 0 never overshoots; 1 is very bouncy. */
  bounce: number;
}

/** The physics behind a spring: natural angular frequency and the ratio of friction to critical. */
export interface SpringShape {
  /** Radians per second. */
  omega: number;
  /** 1 settles as fast as possible without overshoot; below 1 overshoots. */
  zeta: number;
}

/** A spring sampled for playing: how long it runs until it rests, and progress at even steps. */
export interface SampledSpring {
  /** Seconds until the spring is within `REST` of its target and stays there. */
  seconds: number;
  /** Progress from 0 to 1 at even steps over `seconds`; may pass 1 when the spring overshoots. */
  points: number[];
}

/**
 * The seen length of a spring is one period of its undamped swing divided by this factor, so a
 * spring with no bounce looks finished at `seconds`. The same reading of "duration and bounce"
 * is used by the popular web animation libraries, so tokens carry over unchanged.
 */
const PERIOD_PER_SECOND = 1.2;

/** The least friction a spring keeps, so even bounce 1 comes to rest. */
const LEAST_ZETA = 0.05;

/** How close to the target, as a share of the distance, counts as resting. */
export const REST = 0.001;

/** How many points a sampled spring holds per second of motion. */
export const POINTS_PER_SECOND = 60;

/** The most points a sampled spring holds, whatever its length. */
const MOST_POINTS = 240;

const clamp = (low: number, high: number, value: number) => Math.min(high, Math.max(low, value));

/** The physics of a spring from its seen length and its bounce. */
export function springShape(timing: SpringTiming): SpringShape {
  const seconds = Math.max(timing.seconds, Number.EPSILON);
  const omega = (2 * Math.PI) / (seconds * PERIOD_PER_SECOND);
  const zeta = clamp(LEAST_ZETA, 1, 1 - (timing.bounce || 0));
  return { omega, zeta };
}

/** What is left of the distance at time `t` (seconds): 1 at the start, 0 at the target. */
export function springRemainder(shape: SpringShape, t: number): number {
  const { omega, zeta } = shape;
  if (t <= 0) return 1;
  const decay = Math.exp(-zeta * omega * t);
  if (zeta < 1) {
    const swing = omega * Math.sqrt(1 - zeta * zeta);
    return decay * (Math.cos(swing * t) + ((zeta * omega) / swing) * Math.sin(swing * t));
  }
  if (zeta === 1) return decay * (1 + omega * t);
  const spread = omega * Math.sqrt(zeta * zeta - 1);
  return decay * (Math.cosh(spread * t) + ((zeta * omega) / spread) * Math.sinh(spread * t));
}

/** Progress from 0 to 1 at time `t` (seconds). */
export function springProgress(shape: SpringShape, t: number): number {
  return 1 - springRemainder(shape, t);
}

/** How far past the target the spring swings at its peak, as a share of the distance. */
export function springOvershoot(timing: SpringTiming): number {
  const { zeta } = springShape(timing);
  if (zeta >= 1) return 0;
  return Math.exp((-zeta * Math.PI) / Math.sqrt(1 - zeta * zeta));
}

/** Seconds until the spring is within `rest` of its target and never leaves it again. */
export function springSettle(timing: SpringTiming, rest = REST): number {
  const shape = springShape(timing);
  const { omega, zeta } = shape;
  if (zeta < 1) {
    // The swing never exceeds its envelope, which falls as e^(-zeta omega t) / sqrt(1 - zeta^2).
    const reach = 1 / Math.sqrt(1 - zeta * zeta);
    return Math.log(reach / rest) / (zeta * omega);
  }
  // Without overshoot the remainder only falls: step until it is under `rest`, then refine.
  let low = 0;
  let high = 1 / omega;
  while (springRemainder(shape, high) > rest) high *= 2;
  for (let step = 0; step < 50; step += 1) {
    const middle = (low + high) / 2;
    if (springRemainder(shape, middle) > rest) low = middle;
    else high = middle;
  }
  return high;
}

/** The spring sampled at even steps from start to rest; the last point is exactly 1. */
export function sampleSpring(timing: SpringTiming, perSecond = POINTS_PER_SECOND): SampledSpring {
  const shape = springShape(timing);
  const seconds = springSettle(timing);
  const count = clamp(2, MOST_POINTS, Math.ceil(seconds * perSecond) + 1);
  const points: number[] = [];
  for (let index = 0; index < count; index += 1) {
    const t = (seconds * index) / (count - 1);
    points.push(index === count - 1 ? 1 : springProgress(shape, t));
  }
  return { seconds, points };
}

const round = (value: number) => Number(value.toFixed(4));

/** A CSS `linear()` curve through the points, evenly spaced. */
export function linearCurve(points: readonly number[]): string {
  return `linear(${points.map(round).join(", ")})`;
}

/** A spring as a CSS curve and the length it must play for. */
export function springCurve(timing: SpringTiming): { seconds: number; curve: string } {
  const sampled = sampleSpring(timing);
  return { seconds: round(sampled.seconds), curve: linearCurve(sampled.points) };
}
