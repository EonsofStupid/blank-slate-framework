import { type } from "arktype";
import {
  type KeyboardEvent,
  type ReactNode,
  useCallback,
  useEffect,
  useId,
  useRef,
  useState,
} from "react";
import { defineUi } from "@/core/contracts";
import { Button, Cluster, Region, Stack, Text } from "@/lib/coldlight/components";
import { DependencyRegister } from "../../dependency-register";
import { KindInspector } from "../../kind-inspector";
import { RuleBrowser } from "../../rule-browser";
import { SectionInspector } from "../../section-inspector";
import { StageRoutes } from "../../stage-routes";
import { TokenBrowser } from "../../token-browser";
import { useToggleKey } from "../hooks";
import { SHORTCUT_LABEL, StageName, type TabId, ViewerRole } from "../schema";
import { mayOpen, tabsFor } from "../utils";
import { DevtoolsTabs } from "./DevtoolsTabs";

const Props = type({
  stage: StageName,
  viewerRole: ViewerRole,
  /** The raw stage setting, for the Stage tab. */
  "setting?": "string",
  /** Every full path in the route tree, for the Stage tab. */
  "routes?": "string[]",
  /** Open from the start (previews and tests). */
  "initialOpen?": "boolean",
});

function panelFor(tab: TabId, props: typeof Props.infer): ReactNode {
  switch (tab) {
    case "tokens":
      return <TokenBrowser.Component />;
    case "kinds":
      return <KindInspector.Component />;
    case "sections":
      return <SectionInspector.Component />;
    case "rules":
      return <RuleBrowser.Component />;
    case "stage":
      return (
        <StageRoutes.Component
          stage={props.stage}
          setting={props.setting ?? ""}
          developerScreens={props.stage !== "production"}
          viewerRole={props.viewerRole}
          routes={props.routes ?? []}
        />
      );
    case "dependencies":
      return <DependencyRegister.Component />;
  }
}

function DevtoolsOverlayView(props: typeof Props.infer) {
  const { stage, viewerRole: role, initialOpen = false } = props;
  const allowed = mayOpen.fn(stage, role);
  const tabs = tabsFor.fn(role);
  const [open, setOpen] = useState(initialOpen);
  const [chosen, setChosen] = useState<TabId | undefined>(undefined);
  const selected = chosen !== undefined && tabs.includes(chosen) ? chosen : tabs[0];
  const dialog = useRef<HTMLDivElement>(null);
  // Where focus was before the overlay opened, so closing can put it back.
  const before = useRef<Element | null>(null);
  const idBase = useId().replace(/:/g, "");

  const close = useCallback(() => {
    setOpen(false);
    const back = before.current;
    before.current = null;
    if (back instanceof HTMLElement && back.isConnected) back.focus();
  }, []);
  const toggle = useCallback(() => {
    if (open) return close();
    before.current = document.activeElement;
    setOpen(true);
  }, [open, close]);
  useToggleKey.use(toggle, allowed);

  // TO SWAP: focus handling stays this simple until the overlay primitives land. On open,
  // focus moves to the selected tab.
  useEffect(() => {
    if (!open) return;
    dialog.current?.querySelector<HTMLElement>('[role="tab"][aria-selected="true"]')?.focus();
  }, [open]);

  if (!allowed || !open || selected === undefined) return null;
  const onKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    // A control inside (a select's list) that handles Escape itself marks the event as done.
    if (event.key !== "Escape" || event.defaultPrevented) return;
    event.preventDefault();
    close();
  };
  return (
    <div
      ref={dialog}
      role="dialog"
      aria-modal="false"
      aria-label="ColdLight devtools"
      onKeyDown={onKeyDown}
      className="fixed inset-x-inline-base bottom-block-base z-50 mx-auto max-h-dvh max-w-wide overflow-y-auto"
      data-testid="devtools-overlay"
    >
      <Region label="Devtools" material="flat">
        <div className="w-full">
          <Stack gap="base" align="stretch">
            <Cluster justify="space-between">
              <Text level="label">{`ColdLight devtools · ${stage} · ${role}`}</Text>
              <Cluster gap="tight">
                <Text level="caption" tone="muted">{`${SHORTCUT_LABEL} or Escape closes`}</Text>
                <Button onPress={close}>Close</Button>
              </Cluster>
            </Cluster>
            <DevtoolsTabs.Component
              label="Devtools tabs"
              tabs={tabs}
              selected={selected}
              onSelect={setChosen}
              idBase={idBase}
            />
            <div
              role="tabpanel"
              id={`${idBase}-panel-${selected}`}
              aria-labelledby={`${idBase}-tab-${selected}`}
              className="w-full"
            >
              {panelFor(selected, props)}
            </div>
          </Stack>
        </div>
      </Region>
    </div>
  );
}

/**
 * The devtools overlay. Draws nothing, and listens for nothing, unless the stage is not
 * production and the role has tabs; then Ctrl+Shift+Q (Cmd+Shift+Q) opens and closes it.
 */
export const DevtoolsOverlay = defineUi({
  name: "DevtoolsOverlay",
  props: Props,
  render: DevtoolsOverlayView,
  // Every example must draw something, so none shows the hidden cases (production, anonymous);
  // the overlay test covers those.
  examples: [
    { stage: "development", viewerRole: "editor", initialOpen: true },
    { stage: "staging", viewerRole: "admin", initialOpen: true },
  ],
});
