import { type } from "arktype";
import type { ReactNode } from "react";
import { defineUi } from "@/core/contracts";
import { Button, Frame, Link, Text } from "@/lib/coldlight/components";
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

/** The frame around every admin screen: who is signed in, and the list of screens. */
export const AdminFrame = defineUi({
  name: "AdminFrame",
  props: Props,
  render: ({ email, current, onSignOut, children, embedded }) => (
    <Frame
      {...(embedded ? { embedded } : {})}
      header={
        <>
          <Text level="label">{`Site admin · ${email}`}</Text>
          <Button onPress={onSignOut}>Sign out</Button>
        </>
      }
      navigationLabel="Admin screens"
      navigation={
        <>
          {ADMIN_SCREENS.map((screen) => (
            <Link
              key={screen.href}
              href={screen.href}
              standing="navigation"
              current={isCurrent(screen.href, current)}
            >
              {screen.label}
            </Link>
          ))}
          <Link href="/" standing="navigation">
            View the site
          </Link>
        </>
      }
    >
      <div className="flex max-w-wide flex-col gap-block-roomy">{children}</div>
    </Frame>
  ),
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
