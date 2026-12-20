import { type } from "arktype";
import type { ReactNode } from "react";
import { defineUi } from "@/core/contracts";
import { Button, Frame, Heading, Link, Text } from "@/lib/coldlight/components";
import { useFramePanel } from "../hooks";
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
  const panel = useFramePanel.use();
  const shown = screens.find((screen) => screen.path === current);
  return (
    <Frame
      {...(embedded ? { embedded } : {})}
      header={
        <>
          <Text level="label">ColdLight developer screens</Text>
          <Button onPress={panel.toggle}>{panel.open ? "Hide panel" : "Show panel"}</Button>
        </>
      }
      navigationLabel="Developer screens"
      navigation={
        <>
          <Link href="/" standing="navigation">
            The site
          </Link>
          <Link href="/dev/showcase" standing="navigation" current={current === "/dev/showcase"}>
            Showcase
          </Link>
          {screens.map((screen) => (
            <Link
              key={screen.path}
              href={screen.path}
              standing="navigation"
              current={screen.path === current}
            >
              {screen.title}
            </Link>
          ))}
        </>
      }
      {...(panel.open
        ? {
            sideLabel: "About this screen",
            side: (
              <>
                <Heading level="section">{shown?.title ?? "Developer screens"}</Heading>
                <Text>{shown?.summary ?? "Pick a screen from the navigation."}</Text>
                <Text level="caption">{`Stage: ${stage}`}</Text>
              </>
            ),
          }
        : {})}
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
