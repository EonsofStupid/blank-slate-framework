import { type } from "arktype";
import { defineUi } from "@/core/contracts";
import { Box, LinkPrimitive } from "../primitives";
import { renderForge } from "../resolver";

const Step = type({ label: "string > 0", href: "string > 0" });

const Props = type({
  /** The way down to this screen, from the top. The last step is the screen being shown. */
  steps: Step.array().atLeastLength(1),
  /** The navigation's name. */
  "label?": "string > 0",
});

const look = (part: string) => renderForge({ kind: "breadcrumb", part });

/**
 * Where this screen sits, as links up the way it was reached (WAI-ARIA breadcrumb pattern): a
 * named navigation holding an ordered list, the last step marked as the current page.
 */
export const breadcrumbUi = defineUi({
  name: "Breadcrumb",
  props: Props,
  render: ({ steps, label = "Breadcrumb" }) => (
    <Box as="nav" look={renderForge({ kind: "breadcrumb" })} label={label}>
      <Box as="ol" look={look("list")} layout="flex flex-wrap items-center">
        {steps.map((step, index) => {
          const last = index === steps.length - 1;
          return (
            <Box as="li" key={step.href} look={look("item")} layout="inline-flex items-center">
              {last ? (
                <Box as="span" look={look("current")} current>
                  {step.label}
                </Box>
              ) : (
                <>
                  <LinkPrimitive look={look("link")} href={step.href}>
                    {step.label}
                  </LinkPrimitive>
                  <Box as="span" look={look("separator")} hidden>
                    /
                  </Box>
                </>
              )}
            </Box>
          );
        })}
      </Box>
    </Box>
  ),
  examples: [
    {
      steps: [
        { label: "Home", href: "/" },
        { label: "Developer", href: "/dev" },
        { label: "Kinds", href: "/dev/kinds" },
      ],
    },
    { steps: [{ label: "Home", href: "/" }], label: "You are here" },
  ],
});
export const Breadcrumb = breadcrumbUi.Component;
