import { type } from "arktype";
import { useState } from "react";
import { defineUi } from "@/core/contracts";
import { Button, Heading, Notice, Region, TextField } from "@/lib/coldlight/components";
import { SiteSettings } from "../../content";
import { Callback } from "../schema";

const Props = type({
  settings: SiteSettings,
  message: "string",
  busy: "boolean",
  onSave: Callback.as<(settings: SiteSettings) => void>(),
});

function SettingsView({ settings, message, busy, onSave }: typeof Props.infer) {
  const [draft, setDraft] = useState(settings);
  const [perPage, setPerPage] = useState(String(settings.postsPerPage));
  return (
    <>
      <Heading level="display">Settings</Heading>
      <Region label="Site settings">
        <TextField
          label="Site name"
          value={draft.siteName}
          onChange={(siteName) => setDraft({ ...draft, siteName })}
        />
        <TextField
          label="Tagline, shown under the name"
          value={draft.tagline}
          onChange={(tagline) => setDraft({ ...draft, tagline })}
        />
        <TextField
          label="Footer text"
          value={draft.footerText}
          onChange={(footerText) => setDraft({ ...draft, footerText })}
        />
        <TextField
          label="Posts on a list page"
          value={perPage}
          onChange={setPerPage}
          numeric
          min={1}
          max={50}
          step={1}
        />
        <div className="flex flex-wrap items-center gap-3">
          <Button
            tone="accent"
            isDisabled={busy}
            onPress={() => onSave({ ...draft, postsPerPage: Number(perPage) })}
          >
            Save settings
          </Button>
          {message ? (
            <Notice title="Update" tone="info">
              {message}
            </Notice>
          ) : null}
        </div>
      </Region>
    </>
  );
}

/** The site's name, tagline, footer text and how many posts a list shows. */
export const SettingsForm = defineUi({
  name: "SettingsForm",
  props: Props,
  render: SettingsView,
  examples: [
    {
      settings: { siteName: "A magazine", tagline: "", footerText: "", postsPerPage: 10 },
      message: "Saved.",
      busy: false,
      onSave: () => {},
    },
  ],
});
