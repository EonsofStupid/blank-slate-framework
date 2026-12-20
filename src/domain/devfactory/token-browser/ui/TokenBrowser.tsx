import { type } from "arktype";
import { useState } from "react";
import { defineUi } from "@/core/contracts";
import { Button, Cluster, Stack, Text, TextField } from "@/lib/coldlight/components";
import { useCopy } from "../hooks";
import { SHOWN_AT_ONCE, TokenEntry, TokenManifest } from "../schema";
import { searchTokens } from "../utils";

// The generated manifest, read through the bundler so no JSON-module setting is needed.
const FILES = import.meta.glob("/src/lib/coldlight/generated/manifest.json", {
  eager: true,
  import: "default",
});
const ALL = TokenManifest.assert(Object.values(FILES)[0]).tokens;

const Props = type({
  /** Left out, every token in the generated manifest. */
  "tokens?": TokenEntry.array(),
});

function TokenBrowserView({ tokens = ALL }: typeof Props.infer) {
  const [query, setQuery] = useState("");
  const { message, copy } = useCopy.use();
  const { shown, total } = searchTokens.fn(tokens, query, SHOWN_AT_ONCE);
  return (
    <Stack gap="snug" align="stretch">
      <TextField label="Search tokens" value={query} onChange={setQuery} />
      <Text level="caption" tone="muted">
        {`${total} of ${tokens.length} tokens match; ${shown.length} shown. Press a name or a variable to copy it.`}
      </Text>
      <Text level="label" live>
        {message}
      </Text>
      <ul aria-label="Tokens" className="flex w-full flex-col gap-block-base">
        {shown.map((token) => (
          <li key={token.name} className="flex flex-col gap-block-tight">
            <Cluster gap="tight" justify="start">
              <Button onPress={() => copy(token.name)}>{token.name}</Button>
              <Button onPress={() => copy(`var(${token.cssVar})`)}>{`var(${token.cssVar})`}</Button>
            </Cluster>
            <Text level="caption" tone="muted">
              {`${token.tier} · ${token.type} · ${token.source}`}
            </Text>
          </li>
        ))}
      </ul>
    </Stack>
  );
}

/** The Tokens tab: search every token, copy a name or a CSS variable. */
export const TokenBrowser = defineUi({
  name: "TokenBrowser",
  props: Props,
  render: TokenBrowserView,
  examples: [
    {
      tokens: [
        {
          name: "cl-accent-base",
          cssVar: "--cl-accent-base",
          type: "color",
          tier: "semantic",
          path: "accent.base",
          source: "tokens/semantic/surface.json",
        },
      ],
    },
  ],
});
