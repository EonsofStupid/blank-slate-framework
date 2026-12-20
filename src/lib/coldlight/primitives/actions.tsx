// Things a person presses: a button, and a link to another screen. Behaviour comes from
// ColdLight's interaction core; the look comes from the resolver and the generated stylesheet.
import { createContext, type MouseEvent, type ReactNode, useContext } from "react";
import type { Resolved } from "../resolver";
import { mergeProps, stateAttrs, useControl, useFocus, useHover, usePress } from "./interactions";
import { clStyle } from "./style";

const paint = (resolved: Resolved) => ({
  ...resolved.dataAttrs,
  style: clStyle(resolved.cssVars),
});

export function ButtonPrimitive({
  look,
  layout,
  onPress,
  isDisabled,
  children,
}: {
  look: Resolved;
  layout: string;
  onPress?: (() => void) | undefined;
  isDisabled?: boolean | undefined;
  children: ReactNode;
}) {
  const disabled = isDisabled ?? false;
  const control = useControl({
    onPress: onPress ? () => onPress() : undefined,
    isDisabled: disabled,
  });
  return (
    <button
      type="button"
      {...control.props}
      {...paint(look)}
      {...control.attrs}
      className={layout}
      disabled={disabled}
    >
      {children}
    </button>
  );
}

const NavigationContext = createContext<((href: string) => void) | undefined>(undefined);

/** Tells every link inside how to move between screens without reloading the page. */
export function NavigationProvider({
  navigate,
  children,
}: {
  navigate: (href: string) => void;
  children: ReactNode;
}) {
  return <NavigationContext.Provider value={navigate}>{children}</NavigationContext.Provider>;
}

/**
 * Whether a click on a link should move inside the app: the address is on this site, the link
 * opens in the same tab, and no key asks the browser for a new tab, a window or a download.
 */
export function movesInsideApp(event: MouseEvent<HTMLAnchorElement>): boolean {
  const link = event.currentTarget;
  if (event.defaultPrevented || event.button !== 0) return false;
  if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return false;
  if (link.hasAttribute("download")) return false;
  if (link.target && link.target !== "_self") return false;
  return link.origin === window.location.origin;
}

/** A link to another screen or another site. `current` marks the screen being shown. */
export function LinkPrimitive({
  look,
  layout,
  href,
  current,
  children,
}: {
  look: Resolved;
  layout?: string | undefined;
  href: string;
  current?: boolean | undefined;
  children: ReactNode;
}) {
  const navigate = useContext(NavigationContext);
  // A link activates itself on Enter; the key only shows the pressed look.
  const { pressProps, isPressed } = usePress({ keys: ["Enter"], nativeKeyboard: true });
  const { hoverProps, isHovered } = useHover();
  const { focusProps, isFocused, isFocusVisible } = useFocus();
  const onClick = (event: MouseEvent<HTMLAnchorElement>) => {
    if (!navigate || !movesInsideApp(event)) return;
    event.preventDefault();
    const target = event.currentTarget;
    navigate(`${target.pathname}${target.search}${target.hash}`);
  };
  return (
    <a
      {...mergeProps(pressProps, hoverProps, focusProps, { onClick })}
      {...paint(look)}
      {...stateAttrs({
        pressed: isPressed,
        hovered: isHovered,
        focused: isFocused,
        focusVisible: isFocusVisible,
        current,
      })}
      {...(layout ? { className: layout } : {})}
      href={href}
      {...(current ? { "aria-current": "page" as const } : {})}
    >
      {children}
    </a>
  );
}
