import { type } from "arktype";
import { SECTION_STYLES } from "@/lib/coldlight/generated/section-styles";

/** One panel of the screen: the section style it shows and the heading it carries. */
export const SectionPanel = type({
  sectionStyle: type.enumerated(...SECTION_STYLES),
  heading: "string > 0",
});
export type SectionPanel = typeof SectionPanel.infer;

/** The sizes the sample select offers. */
export const SIZES = [
  { id: "small", label: "Small" },
  { id: "medium", label: "Medium" },
  { id: "large", label: "Large" },
];

/** The size chosen when the screen opens. */
export const DEFAULT_SIZE = "medium";
