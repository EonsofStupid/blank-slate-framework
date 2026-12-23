import type { NoticeProps } from "./notice";
export const examples: readonly NoticeProps[] = [
  {
    children: "Your changes have been saved.",
    tone: "info",
    title: "Notice: info",
  },
  {
    children: "Your changes have been saved.",
    tone: "positive",
    title: "Notice: positive",
  },
  {
    children: "Your changes have been saved.",
    tone: "caution",
    title: "Notice: caution",
  },
  {
    children: "Your changes have been saved.",
    tone: "critical",
    title: "Notice: critical",
  },
];
