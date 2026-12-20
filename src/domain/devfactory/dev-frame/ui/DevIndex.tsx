import { type } from "arktype";
import { defineUi } from "@/core/contracts";
import { Card, Grid, Heading, Link, Text } from "@/lib/coldlight/components";
import { DevScreen } from "../schema";

const Props = type({ screens: DevScreen.array() });

/** The overview: one card per developer screen, each linking to it. */
export const DevIndex = defineUi({
  name: "DevIndex",
  props: Props,
  render: ({ screens }) => (
    <div className="mx-auto flex max-w-wide flex-col gap-block-roomy">
      <div className="flex flex-col gap-block-tight">
        <Heading level="display">Developer screens</Heading>
        <Text tone="muted">
          Screens for the people building ColdLight. They are off in production.
        </Text>
      </div>
      <Grid columns="three">
        {screens
          .filter((screen) => screen.path !== "/dev")
          .map((screen) => (
            <Card key={screen.path} label={screen.title}>
              <Heading level="section">{screen.title}</Heading>
              <Text>{screen.summary}</Text>
              <Link href={screen.path}>{`Open ${screen.title}`}</Link>
            </Card>
          ))}
      </Grid>
    </div>
  ),
  examples: [
    {
      screens: [
        { path: "/dev", title: "Overview", summary: "Lists the screens." },
        { path: "/dev/hues", title: "Hue lab", summary: "Previews a hue." },
      ],
    },
  ],
});
