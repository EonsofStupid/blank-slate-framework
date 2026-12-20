// The live announcer: says a message through a screen reader without moving focus. Two hidden
// live regions sit at the end of the page, one polite (waits for a pause) and one assertive
// (interrupts). Each message is a new node, so the same words said twice are heard twice.
// The regions are hidden by Tailwind's `sr-only`, a layout class, so no style is written here.

export type Politeness = "polite" | "assertive";

const REGION_ATTRIBUTE = "data-cl-announcer";
/** How long a message stays in the region before it is cleared. */
export const ANNOUNCEMENT_MS = 7000;

function region(politeness: Politeness): HTMLElement | null {
  if (typeof document === "undefined") return null;
  const existing = document.querySelector<HTMLElement>(`[${REGION_ATTRIBUTE}="${politeness}"]`);
  if (existing) return existing;
  const element = document.createElement("div");
  element.setAttribute(REGION_ATTRIBUTE, politeness);
  element.setAttribute("aria-live", politeness);
  element.setAttribute("aria-atomic", "false");
  element.setAttribute("aria-relevant", "additions");
  element.setAttribute("role", politeness === "assertive" ? "alert" : "status");
  element.className = "sr-only";
  document.body.append(element);
  return element;
}

/** Says `message` to screen readers. Polite unless the message cannot wait. */
export function announce(message: string, politeness: Politeness = "polite"): void {
  const target = region(politeness);
  if (!target || message.trim() === "") return;
  const node = document.createElement("div");
  node.textContent = message;
  target.append(node);
  setTimeout(() => node.remove(), ANNOUNCEMENT_MS);
}

/** Empties both regions, and removes them: for tests and for a page that is torn down. */
export function clearAnnouncer(): void {
  if (typeof document === "undefined") return;
  for (const element of document.querySelectorAll(`[${REGION_ATTRIBUTE}]`)) element.remove();
}
