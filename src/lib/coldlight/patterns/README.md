# src/lib/coldlight/patterns/

Patterns: section-sized compositions of components, built with `defineUi` like a component. Each sits in its own folder with the same three files as a component; `index.ts` here and in each folder is generated.

Today:

- `story-list`, `lead-story`, `topic-rail`: the magazine's sections. They take plain data, so the site maps its posts onto them and ColdLight never learns what a post is.
- `hue-preview`: what one hue becomes. It computes the ramp with the color module and hands it down as ColdLight variables: [ColdLight color](../../../../.ai/specs/coldlight-color.md#the-hue-lab).
- `long-text-field`, `secret-field`: two fields drawn as the `text-field` kind until kinds exist for them.

A new pattern is made with `bun run new:pattern <name>`: [kinds, units and the frame](../../../../.ai/specs/coldlight-kinds.md#making-one). Every pattern is drawn inside each section style at `/dev/patterns`. Back to [ColdLight](../README.md).
