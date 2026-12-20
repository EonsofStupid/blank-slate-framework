import { defineUi } from "@/core/contracts";
import { Stack, Table, Text } from "@/lib/coldlight/components";
import { STAGE_SETTING } from "@/lib/stage";
import { FACT_COLUMNS, ROUTE_COLUMNS, StageFacts } from "../schema";
import { routeRows } from "../utils";

/** The Stage and routes tab. */
export const StageRoutes = defineUi({
  name: "StageRoutes",
  props: StageFacts,
  render: ({ stage, setting, developerScreens, viewerRole, routes }) => {
    const facts = [
      { id: "stage", cells: { fact: "Stage", value: stage } },
      { id: "setting", cells: { fact: STAGE_SETTING, value: setting || "(unset)" } },
      {
        id: "screens",
        cells: { fact: "Developer screens", value: developerScreens ? "on" : "off" },
      },
      { id: "role", cells: { fact: "Your role here", value: viewerRole } },
    ];
    return (
      <Stack gap="base" align="stretch">
        <Table label="Stage" columns={FACT_COLUMNS} rows={facts} />
        <Text level="caption" tone="muted">
          The stage is fixed when the app is built (.ai/decisions/0023-stages.md).
        </Text>
        <Table
          label="Routes"
          columns={ROUTE_COLUMNS}
          rows={routeRows.fn(routes)}
          filterLabel="Filter routes"
        />
      </Stack>
    );
  },
  examples: [
    {
      stage: "development",
      setting: "",
      developerScreens: true,
      viewerRole: "admin",
      routes: ["/", "/dev", "/dev/kinds"],
    },
  ],
});
