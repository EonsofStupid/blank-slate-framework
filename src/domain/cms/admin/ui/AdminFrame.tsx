import { type } from "arktype";
import type { ReactNode } from "react";
import { defineUi } from "@/core/contracts";
import { Button, Frame, markOf, Text } from "@/lib/coldlight/components";
import { useFrameState } from "@/lib/coldlight/primitives";
import { ADMIN_SCREENS, Callback } from "../schema";

const Props = type({
  /** Who is signed in. */
  email: "string",
  /** The path being shown, to mark its link. */
  current: "string",
  onSignOut: Callback.as<() => void>(),
  children: type("unknown").as<ReactNode>(),
  /** Drawn inside another screen: no page landmarks. */
  "embedded?": "boolean",
});

const isCurrent = (href: string, current: string) =>
  href === "/admin" ? current === href : current === href || current.startsWith(`${href}/`);

function AdminFrameView({ email, current, onSignOut, children, embedded }: typeof Props.infer) {
  const frame = useFrameState();
  return (
    <Frame
      {...(embedded ? { embedded } : {})}
      title={<Text level="label">{`Site admin · ${email}`}</Text>}
      actions={<Button onPress={onSignOut}>Sign out</Button>}
      railLabel="Admin screens"
      rail={[
        ...ADMIN_SCREENS.map((screen) => ({
          href: screen.href,
          label: screen.label,
          mark: markOf(screen.label),
          current: isCurrent(screen.href, current),
        })),
        { href: "/", label: "View the site", mark: "↗" },
      ]}
      railMode={frame.railMode}
      onRailModeChange={frame.onRailModeChange}
    >
      <div className="flex max-w-4xl flex-col gap-6">{children}</div>
    </Frame>
  );
}

/** The frame around every admin screen: who is signed in, and the list of screens. */
export const AdminFrame = defineUi({
  name: "AdminFrame",
  props: Props,
  render: AdminFrameView,
  examples: [
    {
      email: "editor@example.com",
      current: "/admin/content/posts",
      onSignOut: () => {},
      children: "A screen",
      embedded: true,
    },
  ],
});
