import { type } from "arktype";
import type { ReactNode } from "react";
import { defineUi } from "@/core/contracts";
import { Box } from "../primitives";
import { renderForge } from "../resolver";
import { sampleCards } from "./samples";

const Node = type("unknown").as<ReactNode>();
const Props = type({
  children: Node,
  /**
   * At most this many equal columns; fewer when the grid is too narrow for them. `fit` puts
   * as many columns as fit, none narrower than `itemWidth`.
   */
  "columns?": "'two' | 'three' | 'four' | 'fit'",
  /** With `fit`: the narrowest a column may be. */
  "itemWidth?": "'narrow' | 'medium' | 'wide'",
  /** Named areas in place of columns. Children are placed with GridArea; folds when narrow. */
  "template?": "'split' | 'media'",
  "density?": "'roomy' | 'snug'",
});

const AreaProps = type({
  children: Node,
  /** The named area of the grid's template this child fills. */
  place: "'lead' | 'main' | 'aside' | 'figure'",
});

/** One child of a templated grid, placed in a named area. */
export const gridAreaUi = defineUi({
  name: "GridArea",
  props: AreaProps,
  render: ({ children, place }) => (
    <Box look={renderForge({ kind: "grid", part: "area", variants: { place } })}>{children}</Box>
  ),
  examples: [{ children: sampleCards(["Main area"]), place: "main" }],
});
export const GridArea = gridAreaUi.Component;

/**
 * Columns or named areas with a fluid gap. The grid is its own container, so it folds by its
 * own width, not the screen's.
 */
export const gridUi = defineUi({
  name: "Grid",
  props: Props,
  render: ({ children, columns = "two", itemWidth = "medium", template, density = "roomy" }) => {
    const variants =
      template !== undefined ? { template } : columns === "fit" ? { item: itemWidth } : { columns };
    return (
      <Box look={renderForge({ kind: "grid" })} layout="w-full">
        <Box look={renderForge({ kind: "grid", part: "cells", preset: density, variants })}>
          {children}
        </Box>
      </Box>
    );
  },
  examples: [
    { children: sampleCards(["One", "Two", "Three", "Four"]) },
    { children: sampleCards(["One", "Two", "Three"]), columns: "three", density: "snug" },
    {
      children: sampleCards(["A", "B", "C", "D", "E", "F", "G"]),
      columns: "fit",
      itemWidth: "narrow",
    },
    {
      template: "split",
      children: [
        <GridArea key="lead" place="lead">
          {sampleCards(["Lead, across the top"])}
        </GridArea>,
        <GridArea key="main" place="main">
          {sampleCards(["Main"])}
        </GridArea>,
        <GridArea key="aside" place="aside">
          {sampleCards(["Aside; below main when narrow"])}
        </GridArea>,
      ],
    },
  ],
});
export const Grid = gridUi.Component;
