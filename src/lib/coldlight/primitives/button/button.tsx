import type { ReactNode } from "react";
import { AriaButton } from "@/adapters/aria";
import type { Resolved } from "../../resolver";
import { paint } from "../style";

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
  return (
    <AriaButton
      {...paint(look)}
      className={layout}
      isDisabled={isDisabled ?? false}
      {...(onPress ? { onPress } : {})}
    >
      {children}
    </AriaButton>
  );
}
