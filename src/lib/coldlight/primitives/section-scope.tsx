// The section style in force where a component is drawn. A part drawn outside its section, such
// as a popover at the end of the page, reads the name here and carries the style itself.
import { createContext, type ReactNode, useContext } from "react";

const SectionStyleContext = createContext<string | undefined>(undefined);

/** Names the section style for everything rendered inside. */
export function SectionStyleScope({ name, children }: { name: string; children: ReactNode }) {
  return <SectionStyleContext.Provider value={name}>{children}</SectionStyleContext.Provider>;
}

/** The nearest section style, or undefined outside any section. */
export const useSectionStyle = () => useContext(SectionStyleContext);
