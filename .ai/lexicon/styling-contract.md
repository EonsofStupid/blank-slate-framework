<!-- kind: lexicon | parent: README.md | owner: owner | status: guidance -->

# Lexicon: styling contract

From the owner's ColdLight lexicon of 2026-12-17. The words for what a component looks like, from one value to the whole site. A word already in [the main lexicon](README.md) keeps the meaning given there, and where an entry here and an accepted decision disagree, the decision wins.

These are the terms for what a component looks like, ordered from one value to the whole site. Each level references the level below by name.

| Term            | Definition                                                                                       | Industry equivalent                                                                         | Replaces              |
| --------------- | ------------------------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------- | --------------------- |
| Axis            | One styleable dimension. Axis name, CSS custom property name and token name are the same string. | Style property                                                                              |                       |
| Token category  | The six groups an axis belongs to: Color, Type, Shape, Depth, Material, Motion                   | Token type                                                                                  |                       |
| Kind            | A component type, carried on `data-cl-component`; a part of it on `data-cl-part`                 | Component                                                                                   |                       |
| Family          | A group of kinds that share axes: surface, text, frame, interactive, layout, overlay             | Component category                                                                          |                       |
| State           | default, hover, pressed, focus-visible, disabled                                                 | Interaction state                                                                           |                       |
| Intent          | A semantic role such as primary or danger that resolves to a preset                              | Semantic variant                                                                            |                       |
| Preset          | A named bundle of axis values, such as `glass-deep`                                              | Variant                                                                                     |                       |
| Trait           | A stackable modifier applied over a base preset. Order matters.                                  | Modifier                                                                                    |                       |
| Recipe          | One kind with its base preset, traits and variants                                               | Recipe ([Panda CSS](https://panda-css.com/docs/concepts/recipes))                           |                       |
| Slot recipe     | A recipe for a kind with several parts, one variant set styling every part                       | Slot recipe                                                                                 | New term              |
| Section style   | The recipes and tokens chosen for one region of a page and everything nested in it               | Section style ([WordPress 6.6](https://make.wordpress.org/core/2024/06/24/section-styles/)) | "style composition"   |
| Theme           | The full set of token values, swapped as a unit                                                  | Theme                                                                                       | "baseline theme"      |
| Style variation | An alternate theme file shipped beside the default                                               | Style variation                                                                             |                       |
| Variant matrix  | Kind by preset by state by axis. Any single cell can be overridden.                              | Variant matrix                                                                              | "hypermodular matrix" |
| Resolver        | RenderForge's pure function: kind, preset and state in, data attributes and CSS variables out    | Style macro                                                                                 | StyleMacro            |
