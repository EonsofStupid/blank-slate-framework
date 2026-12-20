// A stack of cards that shows the motion CSS cannot play. "Move the first card last" makes
// every card glide to its new place; "Hide the note" springs a card out and back in. Each card
// still enters with the fade its recipe generates; the spring and the glide come from the
// motion adapter, timed by the same tokens.
import { type } from "arktype";
import { useState } from "react";
import { defineUi } from "@/core/contracts";
import { Button, Card, Text } from "../components";
import { LayoutItemPrimitive, LayoutScopePrimitive, PresencePrimitive } from "../primitives";

const Props = type({
  /** The cards, by title. Each title is shown once. */
  items: "string[] > 0",
  /** The note that springs in and out. */
  note: "string > 0",
});

function MotionStackView({ items, note }: typeof Props.infer) {
  const [order, setOrder] = useState(items);
  const [noted, setNoted] = useState(true);
  return (
    <div className="flex w-full flex-col gap-block-base">
      <div className="flex flex-wrap gap-inline-snug">
        <Button onPress={() => setOrder(([first, ...rest]) => (first ? [...rest, first] : rest))}>
          Move the first card last
        </Button>
        <Button tone="accent" onPress={() => setNoted((shown) => !shown)}>
          {noted ? "Hide the note" : "Show the note"}
        </Button>
      </div>
      <PresencePrimitive show={noted} layout="w-full">
        <Card label="Note">
          <Text>{note}</Text>
        </Card>
      </PresencePrimitive>
      <LayoutScopePrimitive id="motion-stack">
        <ul className="flex w-full flex-col gap-block-base" aria-label="Cards">
          {order.map((title) => (
            <li key={title}>
              <LayoutItemPrimitive layout="w-full">
                <Card label={title}>
                  <Text>{title}</Text>
                </Card>
              </LayoutItemPrimitive>
            </li>
          ))}
        </ul>
      </LayoutScopePrimitive>
    </div>
  );
}

export const motionStackUi = defineUi({
  name: "MotionStack",
  props: Props,
  render: MotionStackView,
  examples: [
    {
      items: ["First", "Second", "Third"],
      note: "This note springs in and out. Under reduced motion it appears at once.",
    },
  ],
});
export const MotionStack = motionStackUi.Component;
