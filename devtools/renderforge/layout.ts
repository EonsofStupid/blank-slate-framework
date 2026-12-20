// Layout for recipes: the words and functions that arrange parts, and the container condition
// a part may answer to. A recipe still holds names only: every length and count reaches the
// stylesheet as a reference to a component token, and the CSS syntax is written here.

/** Layout words a recipe may use as they are: how parts flow, never how big they are. */
export const LAYOUT_KEYWORDS = [
  "grid",
  "flex",
  "row",
  "column",
  "wrap",
  "start",
  "center",
  "end",
  "stretch",
  "baseline",
  "space-between",
  "inline-size",
  "auto",
] as const;

const NAME = /^[a-z][a-z0-9]*(-[a-z0-9]+)*$/;

/** Turns `{kind.token}` into `var(--name)`, or undefined when it is not this kind's token. */
type Reference = (text: string) => string | undefined;

/** How a track is sized when it is not a token: `fill` takes what is left, `fit` hugs. */
const TRACK_WORDS: Record<string, string> = { fill: "minmax(0, 1fr)", fit: "auto" };

const list = (inner: string) => inner.split(",").map((item) => item.trim());

/**
 * Layout functions. Each takes the text between its brackets and returns CSS, or undefined
 * when an argument is not a reference to the kind's own token or one of the function's words.
 */
export const LAYOUT_FUNCTIONS: Record<
  string,
  (inner: string, reference: Reference) => string | undefined
> = {
  // Named areas, one row per `/`: areas(header header / navigation main). `.` leaves a cell empty.
  areas: (inner) => {
    const rows = inner.split("/").map((row) => row.trim().split(/\s+/));
    const width = rows[0]?.length ?? 0;
    const valid = rows.every(
      (row) => row.length === width && row.every((cell) => cell === "." || NAME.test(cell)),
    );
    return valid && width > 0 ? rows.map((row) => `"${row.join(" ")}"`).join(" ") : undefined;
  },
  // Every track of an axis, so an element covers the whole grid: grid-row: whole().
  whole: (inner) => (inner.trim() === "" ? "1 / -1" : undefined),
  // The named area an element sits in: area(main).
  area: (inner) => (NAME.test(inner.trim()) ? inner.trim() : undefined),
  // A list of tracks, each a token, `fill` or `fit`: tracks({frame.rail-width}, fill).
  tracks: (inner, reference) => {
    const tracks = list(inner).map((item) => TRACK_WORDS[item] ?? reference(item));
    return tracks.every((track) => track !== undefined) ? tracks.join(" ") : undefined;
  },
  // At most `count` equal columns; fewer once a column would be narrower than `floor`.
  columns: (inner, reference) => {
    const [count, floor, gap, ...rest] = list(inner).map(reference);
    return count && floor && gap && rest.length === 0
      ? `repeat(auto-fill, minmax(min(100%, max(${floor}, (100% - (${count} - 1) * ${gap}) / ${count})), 1fr))`
      : undefined;
  },
  // As many equal columns as fit, none narrower than `floor`.
  fit: (inner, reference) => {
    const [floor, ...rest] = list(inner).map(reference);
    return floor && rest.length === 0
      ? `repeat(auto-fit, minmax(min(100%, ${floor}), 1fr))`
      : undefined;
  },
};

const LENGTH = /^(0|[0-9]+(\.[0-9]+)?)rem$/;

/**
 * The at-rule for a condition: the nearest container is narrower than a length. A query
 * cannot read a variable, so the build writes the token's own value into it.
 */
export function containerBelow(length: unknown): string | undefined {
  return typeof length === "string" && LENGTH.test(length)
    ? `@container (inline-size < ${length})`
    : undefined;
}
