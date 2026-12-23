import { type } from "arktype";
import { ComponentStateScope, componentState, useComponentState } from "@/adapters/state";
import { nextSort, type TableSort, useTableView } from "@/adapters/table";
import { defineUi } from "@/core/contracts";
import { Box, TablePrimitive } from "../../primitives";
import { renderForge } from "../../resolver";
import { TextField } from "../text-field";
import { examples } from "./table.examples";

const Props = type({
  /** The table's name, read by screen readers. */
  label: "string > 0",
  columns: type({ id: "string > 0", label: "string > 0" }).array().atLeastLength(1),
  /** One entry per row: its id and a value for each column id. */
  rows: type({ id: "string > 0", cells: { "[string]": "string | number" } }).array(),
  /** The label of the filter field. */
  "filterLabel?": "string > 0",
});
export type TableProps = typeof Props.infer;

// Component state: each table on a screen holds its own filter text and its own order.
const filterState = componentState("");
const sortState = componentState<TableSort>(null);

function TableView({ label, columns, rows, filterLabel = "Filter" }: typeof Props.infer) {
  const [filter, setFilter] = useComponentState(filterState);
  const [sort, setSort] = useComponentState(sortState);
  const view = useTableView({ columns, rows, sort, filter });
  const part = (name: "header" | "sort" | "cell" | "empty") =>
    renderForge({ kind: "table", part: name });
  return (
    <div className="flex w-full flex-col gap-3">
      <TextField label={filterLabel} value={filter} onChange={setFilter} />
      <TablePrimitive
        look={renderForge({ kind: "table" })}
        headerLook={part("header")}
        sortLook={part("sort")}
        cellLook={part("cell")}
        emptyLook={part("empty")}
        label={label}
        headers={view.headers}
        lines={view.rows}
        empty="No rows match the filter."
        onSort={(column) => setSort(nextSort(sort, column))}
      />
      <div role="status">
        <Box as="span" look={renderForge({ kind: "text-block", preset: "caption" })}>
          {`${view.rows.length} of ${view.total} rows`}
        </Box>
      </div>
    </div>
  );
}

/** A table a person can filter by text and order by any column. */
export const tableUi = defineUi({
  name: "Table",
  props: Props,
  render: (props) => (
    <ComponentStateScope>
      <TableView {...props} />
    </ComponentStateScope>
  ),
  examples,
});
export const Table = tableUi.Component;
