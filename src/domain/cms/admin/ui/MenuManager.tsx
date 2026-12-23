import { type } from "arktype";
import { useState } from "react";
import { defineUi } from "@/core/contracts";
import { Button, Heading, List, Notice, Region, Text, TextField } from "@/lib/coldlight/components";
import { MenuView } from "../../content";
import { Callback } from "../schema";

const Props = type({
  menus: MenuView.array(),
  message: "string",
  busy: "boolean",
  onSave: Callback.as<(menu: MenuView) => void>(),
});
type Props = typeof Props.infer;

function MenuForm({ menu, busy, onSave }: { menu: MenuView } & Pick<Props, "busy" | "onSave">) {
  // Each link keeps a number of its own so a field stays the same field when links move.
  const [links, setLinks] = useState(() => menu.items.map((item, key) => ({ ...item, key })));
  const [next, setNext] = useState(menu.items.length);
  const change = (key: number, patch: { label?: string; url?: string }) =>
    setLinks(links.map((link) => (link.key === key ? { ...link, ...patch } : link)));
  const moveUp = (index: number) => {
    const moved = [...links];
    const [link] = moved.splice(index, 1);
    if (link) moved.splice(index - 1, 0, link);
    setLinks(moved);
  };
  return (
    <Region label={menu.name}>
      <Heading level="section">{menu.name}</Heading>
      <List
        label={`${menu.name} links`}
        items={links.map((link, index) => ({
          id: String(link.key),
          label: link.label || `Link ${index + 1}`,
          body: (
            <div key={link.key} className="flex w-full flex-wrap items-end gap-3">
              <TextField
                label={`Link ${index + 1} name`}
                value={link.label}
                onChange={(label) => change(link.key, { label })}
              />
              <TextField
                label={`Link ${index + 1} address`}
                value={link.url}
                onChange={(url) => change(link.key, { url })}
              />
              <Button isDisabled={index === 0} onPress={() => moveUp(index)}>
                {`Move ${link.label || "link"} up`}
              </Button>
              <Button onPress={() => setLinks(links.filter((one) => one.key !== link.key))}>
                {`Remove ${link.label || "link"}`}
              </Button>
            </div>
          ),
        }))}
      />
      <div className="flex flex-wrap gap-3">
        <Button
          onPress={() => {
            setLinks([...links, { label: "", url: "/", key: next }]);
            setNext(next + 1);
          }}
        >
          Add a link
        </Button>
        <Button
          tone="accent"
          isDisabled={busy}
          onPress={() =>
            onSave({ ...menu, items: links.map(({ label, url }) => ({ label, url })) })
          }
        >
          {`Save ${menu.name.toLowerCase()}`}
        </Button>
      </div>
    </Region>
  );
}

/** The site's menus: the links in each, in order. */
export const MenuManager = defineUi({
  name: "MenuManager",
  props: Props,
  render: ({ menus, message, busy, onSave }) => (
    <>
      <Heading level="display">Menus</Heading>
      <Text>An address starts with / for a page on this site, or https:// for another site.</Text>
      {menus.map((menu) => (
        <MenuForm key={menu.slug} menu={menu} busy={busy} onSave={onSave} />
      ))}
      {message ? (
        <Notice title="Update" tone="info">
          {message}
        </Notice>
      ) : null}
    </>
  ),
  examples: [
    {
      menus: [{ slug: "main", name: "Main menu", items: [{ label: "Home", url: "/" }] }],
      message: "",
      busy: false,
      onSave: () => {},
    },
  ],
});
