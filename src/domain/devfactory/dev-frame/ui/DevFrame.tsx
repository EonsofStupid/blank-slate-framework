import { type } from "arktype";
import type { ReactNode } from "react";
import { defineUi } from "@/core/contracts";
import { Frame, Heading, markOf, Text } from "@/lib/coldlight/components";
import { useFrameState } from "@/lib/coldlight/primitives";
import { DevScreen } from "../schema";

const Props = type({
  screens: DevScreen.array(),
  /** The path being shown, to mark its link. */
  current: "string",
  /** The stage this build runs as. */
  stage: "string > 0",
  children: type("unknown").as<ReactNode>(),
  /** Drawn inside another screen: no page landmarks. */
  "embedded?": "boolean",
});

function DevFrameView({ screens, current, stage, children, embedded }: typeof Props.infer) {
  const frame = useFrameState();
  const shown = screens.find((screen) => screen.path === current);
  return (
    <Frame
      {...(embedded ? { embedded } : {})}
      title={<Text level="label">ColdLight developer screens</Text>}
      railLabel="Developer screens"
      rail={[
        { href: "/", label: "The site", mark: "↖" },
        {
          href: "/dev/showcase",
          label: "Showcase",
          mark: markOf("Showcase"),
          current: current === "/dev/showcase",
        },
        ...screens.map((screen) => ({
          href: screen.path,
          label: screen.title,
          mark: markOf(screen.title),
          current: screen.path === current,
        })),
      ]}
      railMode={frame.railMode}
      onRailModeChange={frame.onRailModeChange}
      panelLabel="About this screen"
      panel={
        <>
          <Heading level="section">{shown?.title ?? "Developer screens"}</Heading>
          <Text>{shown?.summary ?? "Pick a screen from the navigation."}</Text>
          <Text level="caption">{`Stage: ${stage}`}</Text>
        </>
      }
      panelOpen={frame.panelOpen}
      onPanelOpenChange={frame.onPanelOpenChange}
      bottom={`${screens.length} developer screens. Off in production.`}
    >
      {children}
    </Frame>
  );
}

/** The app frame around a developer screen: its navigation comes from the feature registry. */
export const DevFrame = defineUi({
  name: "DevFrame",
  props: Props,
  render: DevFrameView,
  examples: [
    {
      screens: [
        { path: "/dev", title: "Overview", summary: "Lists the screens." },
        { path: "/dev/hues", title: "Hue lab", summary: "Previews a hue." },
      ],
      current: "/dev/hues",
      stage: "development",
      children: "A screen",
      embedded: true,
    },
  ],
});
