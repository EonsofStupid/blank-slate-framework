import { AriaButton } from "@/adapters/aria";
import type { Resolved } from "../../resolver";
import { paint } from "../style";

export interface TableHeader {
  id: string;
  label: string;
  direction: "ascending" | "descending" | "none";
}

export interface TableLine {
  id: string;
  cells: readonly { id: string; text: string }[];
}

const SORT_MARK = { ascending: "▲", descending: "▼", none: "" } as const;

/** A data table whose column headers are buttons that change the order. */
export function TablePrimitive({
  look,
  headerLook,
  sortLook,
  cellLook,
  emptyLook,
  label,
  headers,
  lines,
  empty,
  onSort,
}: {
  look: Resolved;
  headerLook: Resolved;
  sortLook: Resolved;
  cellLook: Resolved;
  emptyLook: Resolved;
  label: string;
  headers: readonly TableHeader[];
  lines: readonly TableLine[];
  /** Shown in place of the rows when there are none. */
  empty: string;
  onSort: (column: string) => void;
}) {
  return (
    <div {...paint(look)} className="w-full overflow-x-auto">
      <table aria-label={label} className="w-full border-collapse text-left">
        <thead>
          <tr>
            {headers.map((header) => (
              <th
                key={header.id}
                scope="col"
                aria-sort={header.direction}
                {...headerLook.dataAttrs}
              >
                <AriaButton
                  {...sortLook.dataAttrs}
                  className="inline-flex items-center gap-2"
                  onPress={() => onSort(header.id)}
                >
                  {header.label}
                  <span aria-hidden="true">{SORT_MARK[header.direction]}</span>
                </AriaButton>
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {lines.length === 0 ? (
            <tr>
              <td colSpan={headers.length} {...emptyLook.dataAttrs}>
                {empty}
              </td>
            </tr>
          ) : (
            lines.map((line) => (
              <tr key={line.id}>
                {line.cells.map((cell) => (
                  <td key={cell.id} {...cellLook.dataAttrs}>
                    {cell.text}
                  </td>
                ))}
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  );
}
