import { type } from "arktype";
import type { ReactNode } from "react";
import { defineUi } from "@/core/contracts";
import { ButtonPrimitive } from "../../primitives";
import { renderForge } from "../../resolver";
import { examples } from "./button.examples";

const Props = type({
  children: type("unknown").as<ReactNode>(),
  "tone?": "'neutral' | 'accent'",
  "onPress?": type("Function").as<() => void>(),
  "isDisabled?": "boolean",
});
export type ButtonProps = typeof Props.infer;

/** A button. `accent` takes its colors from the accent in force where it is drawn. */
export const buttonUi = defineUi({
  name: "Button",
  props: Props,
  render: ({ children, tone = "neutral", onPress, isDisabled }) => (
    <ButtonPrimitive
      look={renderForge({ kind: "button", preset: tone })}
      layout="inline-flex items-center justify-center"
      onPress={onPress}
      isDisabled={isDisabled}
    >
      {children}
    </ButtonPrimitive>
  ),
  examples,
});
export const Button = buttonUi.Component;
