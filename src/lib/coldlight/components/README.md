# src/lib/coldlight/components/

Components: a primitive with a recipe applied through the resolver. Each is a kind, in its own folder: `<kind>.tsx` (the props schema and the unit, built with `defineUi`), `<kind>.examples.ts` (example props that must render) and a generated `index.ts`. This folder's `index.ts` is generated too; it exports every component and `UNITS`, which puts every one under the contract suite.

Today: Page, Frame, Text (the `text-block` kind), Heading, Link, Button, Card, Grid, Region, Table, ColorWheel, TextField, Select. Batch one adds TextArea, SecretField, Switch, Checkbox, CheckboxGroup, Badge, Notice and List. All of them are drawn from their examples at `/dev/kinds`, and inside each section style at `/dev/patterns`.

A new kind is made with `bun run new:kind <name>`, never by hand: [kinds, units and the frame](../../../../.ai/specs/coldlight-kinds.md#the-file-set). Back to [ColdLight](../README.md).
