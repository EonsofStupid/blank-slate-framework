// Primitives: behavior and accessibility, no styling. Each takes the data attributes and CSS
// variables the resolver returned and a class name for layout, and paints nothing itself.
import { createElement, type ReactNode } from "react";
import {
  AriaButton,
  AriaColorWheel,
  AriaInput,
  type AriaKey,
  AriaLabel,
  AriaLink,
  AriaListBox,
  AriaListBoxItem,
  AriaPopover,
  AriaRouterProvider,
  AriaSelect,
  AriaSelectValue,
  AriaTextField,
  AriaWheelThumb,
  AriaWheelTrack,
  wheelAngle,
  wheelValue,
} from "@/adapters/aria";
import type { ClVars, Resolved } from "../resolver";
import { clStyle } from "./style";

export { PortraitPrimitive, ValuePrimitive } from "./catalog";
export {
  HIDDEN,
  LAYOUT_SPRING,
  LayoutItemPrimitive,
  LayoutScopePrimitive,
  PRESENCE_SPRING,
  PresencePrimitive,
  REDUCED_SECONDS,
  SHOWN,
} from "./motion";
export { SectionStyleScope, useSectionStyle } from "./section-scope";
export { clStyle };

/** What the resolver returned, spread onto an element. */
export const paint = (resolved: Resolved) => ({
  ...resolved.dataAttrs,
  style: clStyle(resolved.cssVars),
});

type Tag =
  | "div"
  | "section"
  | "main"
  | "header"
  | "nav"
  | "aside"
  | "article"
  | "p"
  | "span"
  | "h1"
  | "h2"
  | "h3"
  | "pre"
  | "ul"
  | "ol"
  | "li"
  | "hr"
  | "figure"
  | "figcaption"
  | "blockquote"
  | "kbd"
  | "code";

/** Roles a plain element may take when its tag alone does not say what it is. */
export type BoxRole = "status" | "list" | "img" | "separator" | "note" | "region";

/** A plain element with a resolved look. */
export function Box({
  as: Element = "div",
  look,
  vars,
  layout,
  label,
  title,
  role,
  id,
  labelledBy,
  hidden,
  orientation,
  current,
  cite,
  focusable,
  children,
}: {
  as?: Tag;
  look: Resolved;
  /** Values computed at run time, as ColdLight variables. */
  vars?: ClVars | undefined;
  layout?: string | undefined;
  label?: string | undefined;
  title?: string | undefined;
  role?: BoxRole | undefined;
  id?: string | undefined;
  /** The id of the element whose text names this one. */
  labelledBy?: string | undefined;
  /** Hidden from screen readers: decoration, or a stand-in for content still loading. */
  hidden?: boolean | undefined;
  orientation?: "horizontal" | "vertical" | undefined;
  /** Marks the page the element stands for, such as the last step of a breadcrumb. */
  current?: boolean | undefined;
  /** Where a quotation comes from, as an address. */
  cite?: string | undefined;
  /** Reachable by Tab, for a region that scrolls and must be scrolled by keyboard. */
  focusable?: boolean | undefined;
  children?: ReactNode;
}) {
  return (
    <Element
      {...look.dataAttrs}
      style={clStyle(look.cssVars, vars)}
      className={layout}
      aria-label={label}
      title={title}
      role={role}
      id={id}
      aria-labelledby={labelledBy}
      {...(hidden ? { "aria-hidden": true } : {})}
      aria-orientation={orientation}
      {...(current ? { "aria-current": "page" as const } : {})}
      {...(cite ? { cite } : {})}
      {...(focusable ? { tabIndex: 0 } : {})}
    >
      {children}
    </Element>
  );
}

export function ButtonPrimitive({
  look,
  layout,
  onPress,
  isDisabled,
  children,
}: {
  look: Resolved;
  layout: string;
  onPress?: (() => void) | undefined;
  isDisabled?: boolean | undefined;
  children: ReactNode;
}) {
  return (
    <AriaButton
      {...paint(look)}
      className={layout}
      isDisabled={isDisabled ?? false}
      {...(onPress ? { onPress } : {})}
    >
      {children}
    </AriaButton>
  );
}

/** A wheel that reports an angle, 0 to 360. The angle is read as an OKLCH hue. */
export function ColorWheelPrimitive({
  look,
  track,
  thumb,
  label,
  angle,
  valueText,
  outerRadius,
  innerRadius,
  onAngleChange,
}: {
  look: Resolved;
  track: Resolved;
  thumb: Resolved;
  label: string;
  angle: number;
  valueText: string;
  outerRadius: number;
  innerRadius: number;
  onAngleChange: (angle: number) => void;
}) {
  return (
    <AriaColorWheel
      {...paint(look)}
      aria-label={label}
      outerRadius={outerRadius}
      innerRadius={innerRadius}
      value={wheelValue(angle)}
      onChange={(value) => onAngleChange(wheelAngle(value))}
    >
      <AriaWheelTrack {...track.dataAttrs} />
      <AriaWheelThumb {...thumb.dataAttrs} valueText={valueText} />
    </AriaColorWheel>
  );
}

export function TextFieldPrimitive({
  look,
  labelLook,
  controlLook,
  layout,
  label,
  value,
  onChange,
  type,
  inputMode,
  min,
  max,
  step,
}: {
  look: Resolved;
  labelLook: Resolved;
  controlLook: Resolved;
  layout: string;
  label: string;
  value: string;
  onChange: (value: string) => void;
  type?: "text" | "number" | undefined;
  inputMode?: "text" | "decimal" | undefined;
  min?: number | undefined;
  max?: number | undefined;
  step?: number | undefined;
}) {
  return (
    <AriaTextField {...paint(look)} className={layout} value={value} onChange={onChange}>
      <AriaLabel {...labelLook.dataAttrs}>{label}</AriaLabel>
      <AriaInput
        {...controlLook.dataAttrs}
        className="w-full"
        type={type ?? "text"}
        inputMode={inputMode ?? "text"}
        min={min}
        max={max}
        step={step}
      />
    </AriaTextField>
  );
}

export interface Option {
  id: string;
  label: string;
}

export function SelectPrimitive({
  look,
  labelLook,
  controlLook,
  popoverLook,
  itemLook,
  layout,
  label,
  options,
  selected,
  onSelect,
}: {
  look: Resolved;
  labelLook: Resolved;
  controlLook: Resolved;
  popoverLook: Resolved;
  itemLook: Resolved;
  layout: string;
  label: string;
  options: readonly Option[];
  selected: string;
  onSelect: (id: string) => void;
}) {
  return (
    <AriaSelect
      {...paint(look)}
      className={layout}
      selectedKey={selected}
      onSelectionChange={(key: AriaKey | null) => {
        if (key !== null) onSelect(String(key));
      }}
    >
      <AriaLabel {...labelLook.dataAttrs}>{label}</AriaLabel>
      <AriaButton {...controlLook.dataAttrs} className="flex w-full items-center justify-between">
        <AriaSelectValue />
        <span aria-hidden="true">▾</span>
      </AriaButton>
      <AriaPopover {...paint(popoverLook)} className="min-w-(--trigger-width) overflow-auto">
        <AriaListBox className="flex flex-col outline-hidden">
          {options.map((option) => (
            <AriaListBoxItem key={option.id} id={option.id} {...paint(itemLook)}>
              {option.label}
            </AriaListBoxItem>
          ))}
        </AriaListBox>
      </AriaPopover>
    </AriaSelect>
  );
}

/** Tells every link inside how to move between screens without reloading the page. */
export function NavigationProvider({
  navigate,
  children,
}: {
  navigate: (href: string) => void;
  children: ReactNode;
}) {
  return <AriaRouterProvider navigate={navigate}>{children}</AriaRouterProvider>;
}

/** A link to another screen or another site. `current` marks the screen being shown. */
export function LinkPrimitive({
  look,
  layout,
  href,
  current,
  children,
}: {
  look: Resolved;
  layout?: string | undefined;
  href: string;
  current?: boolean | undefined;
  children: ReactNode;
}) {
  return (
    <AriaLink
      {...paint(look)}
      {...(layout ? { className: layout } : {})}
      href={href}
      {...(current ? { "aria-current": "page" as const } : {})}
    >
      {children}
    </AriaLink>
  );
}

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
                  className="inline-flex items-center gap-inline-snug"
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

/** One shape of a drawing: an SVG tag and its geometry. */
export type Shape = readonly [tag: string, attributes: Readonly<Record<string, string>>];

/**
 * A line drawing. With no label it is decoration and hidden from screen readers; with one it is
 * an image with that name. Its colour is the text colour around it and its size is the recipe's.
 */
export function IconPrimitive({
  look,
  box,
  shapes,
  label,
}: {
  look: Resolved;
  box: number;
  shapes: readonly Shape[];
  label?: string | undefined;
}) {
  // A drawing's shapes are a fixed list, so their order is their identity.
  const drawn = shapes.map(([tag, attributes], index) =>
    createElement(tag, { key: `${tag}-${index}`, ...attributes }),
  );
  const viewBox = `0 0 ${box} ${box}`;
  return label ? (
    <svg {...paint(look)} viewBox={viewBox} focusable="false" role="img" aria-label={label}>
      {drawn}
    </svg>
  ) : (
    <svg {...paint(look)} viewBox={viewBox} focusable="false" aria-hidden="true">
      {drawn}
    </svg>
  );
}

/** One modern encoding of a picture, offered before the fallback. */
export interface PictureSource {
  type: string;
  srcSet: string;
}

/**
 * A picture: each modern source in order, then a plain image every browser reads. Width and
 * height are always set so the page keeps the space before the file arrives.
 */
export function PicturePrimitive({
  look,
  layout,
  sources,
  src,
  srcSet,
  sizes,
  width,
  height,
  alt,
  eager,
}: {
  look: Resolved;
  layout?: string | undefined;
  sources: readonly PictureSource[];
  src: string;
  srcSet?: string | undefined;
  sizes?: string | undefined;
  width: number;
  height: number;
  alt: string;
  eager?: boolean | undefined;
}) {
  return (
    <picture>
      {sources.map((source) => (
        <source
          key={source.type}
          type={source.type}
          srcSet={source.srcSet}
          {...(sizes ? { sizes } : {})}
        />
      ))}
      <img
        {...paint(look)}
        {...(layout ? { className: layout } : {})}
        src={src}
        {...(srcSet ? { srcSet } : {})}
        {...(sizes ? { sizes } : {})}
        width={width}
        height={height}
        alt={alt}
        loading={eager ? "eager" : "lazy"}
        decoding={eager ? "auto" : "async"}
        {...(eager ? { fetchPriority: "high" as const } : {})}
      />
    </picture>
  );
}
