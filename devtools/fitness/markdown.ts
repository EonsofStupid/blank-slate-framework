// The small part of markdown the knowledge-base checks read: links, headings, pointers, tables.

export interface Link {
  line: number;
  target: string;
}

const LINK = /\[(?:[^\]]*)\]\(([^)\s]+)(?:\s+"[^"]*")?\)/g;
const POINTER = /(?<!\[)`([A-Za-z0-9_.@/-]+\.md)`/g;
export const FIELDS = /^<!-- kind: (\S+) \| parent: (\S+) \| owner: (\S+) \| status: (\S+) -->$/;

/** Lines outside fenced code blocks, with their 1-based line numbers. */
export function prose(text: string): { line: number; text: string }[] {
  const lines: { line: number; text: string }[] = [];
  let fenced = false;
  text.split("\n").forEach((raw, index) => {
    if (/^\s*(```|~~~)/.test(raw)) fenced = !fenced;
    else if (!fenced) lines.push({ line: index + 1, text: raw });
  });
  return lines;
}

export function links(text: string): Link[] {
  const found: Link[] = [];
  for (const { line, text: content } of prose(text)) {
    for (const match of content.matchAll(LINK)) found.push({ line, target: match[1] ?? "" });
  }
  return found;
}

/** Backticked paths to markdown files that are not already the text of a link. */
export function pointers(text: string): Link[] {
  const found: Link[] = [];
  for (const { line, text: content } of prose(text)) {
    for (const match of content.matchAll(POINTER)) found.push({ line, target: match[1] ?? "" });
  }
  return found;
}

/** The anchors a file's headings produce, the way GitHub and most renderers slug them. */
export function anchors(text: string): Set<string> {
  const found = new Set<string>();
  for (const { text: content } of prose(text)) {
    const heading = /^#{1,6}\s+(.*)$/.exec(content);
    if (!heading) continue;
    const slug = (heading[1] ?? "")
      .replace(/\[([^\]]*)\]\([^)]*\)/g, "$1")
      .toLowerCase()
      .replace(/[^\p{L}\p{N}\s_-]/gu, "")
      .trim()
      .replace(/\s/g, "-");
    found.add(slug);
  }
  return found;
}

export interface Row {
  line: number;
  cells: string[];
}

/** Body rows of the first table in a file: header and separator rows are dropped. */
export function tableRows(text: string): Row[] {
  const rows = prose(text)
    .filter(({ text: content }) => content.trim().startsWith("|"))
    .map(({ line, text: content }) => ({
      line,
      cells: content
        .trim()
        .replace(/^\|/, "")
        .replace(/\|$/, "")
        .split("|")
        .map((cell) => cell.trim()),
    }));
  return rows.filter(
    (row, index) => index > 0 && !row.cells.every((cell) => /^:?-+:?$/.test(cell)),
  );
}

export const isExternal = (target: string) => /^[a-z][a-z0-9+.-]*:/i.test(target);
