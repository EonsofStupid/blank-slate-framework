// The React side of ColdLight's motion engine: keeps a leaving element mounted until its exit has
// played, and moves laid-out elements from their old box to their new one. The maths is in
// spring.ts, flip.ts and presence.ts; this file only measures, schedules and mounts. Every time,
// bounce and look is handed in by the caller from generated tokens.
import {
  Component,
  createContext,
  type ReactNode,
  useContext,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";
import { type Box, flipMotion, invertBox, isStill } from "./flip";
import { type Playing, planMotion, play, prefersReducedMotion, watchReducedMotion } from "./play";
import { type PresenceLook, presenceMotion } from "./presence";
import type { SpringTiming } from "./spring";

type DataAttrs = Record<`data-${string}`, string>;

// Layout effects warn during server rendering; there is no layout to measure there anyway.
const useMeasureEffect = typeof window === "undefined" ? useEffect : useLayoutEffect;

/** True when the person has asked their system for less motion; follows the setting live. */
export function usePrefersReducedMotion(): boolean {
  return useSyncExternalStore(watchReducedMotion, prefersReducedMotion, () => false);
}

/**
 * Shows its child while `show` is true. It springs from `hidden` to `shown` and back out to
 * `hidden`, staying in the page until it has left. A child present on first render does not
 * play its entry.
 */
export function SpringPresence({
  show,
  timing,
  reducedSeconds,
  hidden,
  shown,
  attrs,
  className,
  children,
}: {
  show: boolean;
  timing: SpringTiming;
  reducedSeconds: number;
  /** Before it has entered and once it has left. */
  hidden: PresenceLook;
  /** While it is present. */
  shown: PresenceLook;
  attrs?: DataAttrs | undefined;
  className?: string | undefined;
  children: ReactNode;
}) {
  const reduce = usePrefersReducedMotion();
  const [mounted, setMounted] = useState(show);
  if (show && !mounted) setMounted(true);
  const element = useRef<HTMLDivElement>(null);
  const shownBefore = useRef(show);
  const playing = useRef<Playing | undefined>(undefined);

  useMeasureEffect(() => {
    if (shownBefore.current === show) return;
    shownBefore.current = show;
    playing.current?.cancel();
    const node = element.current;
    if (!node) return;
    const plan = planMotion(timing, reducedSeconds, reduce);
    if (show) {
      playing.current = play(node, presenceMotion(hidden, shown), plan);
      return;
    }
    const leaving = play(node, presenceMotion(shown, hidden), plan, "forwards");
    playing.current = leaving;
    void leaving.finished.then((ended) => {
      if (ended && playing.current === leaving) {
        playing.current = undefined;
        setMounted(false);
      }
    });
  }, [show, timing, reducedSeconds, reduce, hidden, shown]);

  useEffect(() => () => playing.current?.cancel(), []);

  if (!mounted) return null;
  return (
    <div ref={element} {...attrs} className={className}>
      {children}
    </div>
  );
}

/** One element a layout scope moves: it is measured before a change and settled after. */
interface LayoutMember {
  measure: () => Box | undefined;
  settle: (before: Box | undefined) => void;
}

interface Registry {
  add: (member: LayoutMember) => () => void;
}

const ScopeContext = createContext<Registry | undefined>(undefined);

const boxOf = (node: Element): Box => {
  const rect = node.getBoundingClientRect();
  return { x: rect.left, y: rect.top, width: rect.width, height: rect.height };
};

/**
 * Ties the layout moves of the items inside together: whenever the scope re-renders, every item
 * is measured before the change (where it is seen, mid-move included) and moved after it.
 */
export class LayoutScope extends Component<{
  /** Names the group, for reading the tree; it changes nothing. */
  id: string;
  children: ReactNode;
}> {
  private readonly members = new Set<LayoutMember>();
  private readonly registry: Registry = {
    add: (member) => {
      this.members.add(member);
      return () => this.members.delete(member);
    },
  };

  override getSnapshotBeforeUpdate(): Map<LayoutMember, Box | undefined> {
    return new Map([...this.members].map((member) => [member, member.measure()]));
  }

  override componentDidUpdate(
    _props: unknown,
    _state: unknown,
    before: Map<LayoutMember, Box | undefined>,
  ) {
    for (const member of this.members) member.settle(before.get(member));
  }

  override render() {
    return (
      <ScopeContext.Provider value={this.registry}>{this.props.children}</ScopeContext.Provider>
    );
  }
}

/**
 * An element that glides from its old place to its new one when layout moves it. Inside a
 * `LayoutScope` the scope decides when; alone, it compares with where it was at its last render.
 */
export function LayoutItem({
  timing,
  reducedSeconds,
  attrs,
  className,
  children,
}: {
  timing: SpringTiming;
  reducedSeconds: number;
  attrs?: DataAttrs | undefined;
  className?: string | undefined;
  children: ReactNode;
}) {
  const scope = useContext(ScopeContext);
  const reduce = usePrefersReducedMotion();
  const element = useRef<HTMLDivElement>(null);
  const playing = useRef<Playing | undefined>(undefined);
  const lastBox = useRef<Box | undefined>(undefined);
  const plan = planMotion(timing, reducedSeconds, reduce);
  const planRef = useRef(plan);
  planRef.current = plan;

  const member = useRef<LayoutMember>({
    measure: () => (element.current ? boxOf(element.current) : undefined),
    settle: (before) => {
      const node = element.current;
      if (!node) return;
      playing.current?.cancel();
      playing.current = undefined;
      const after = boxOf(node);
      lastBox.current = after;
      if (!before || isStill(invertBox(before, after), after)) return;
      playing.current = play(node, flipMotion(before, after), planRef.current);
    },
  });

  useMeasureEffect(() => scope?.add(member.current), [scope]);

  // Alone, every commit is a possible move: compare with the box from the last one.
  useMeasureEffect(() => {
    if (!scope) member.current.settle(lastBox.current);
  });

  useEffect(() => () => playing.current?.cancel(), []);

  return (
    <div ref={element} {...attrs} className={className}>
      {children}
    </div>
  );
}
