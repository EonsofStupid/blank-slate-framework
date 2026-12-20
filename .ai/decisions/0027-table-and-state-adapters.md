<!-- kind: decision | parent: README.md | owner: owner | status: accepted -->

# 0027: The table and state adapters are written (ADR-ADAPTER-004)

Date: 2026-12-20
Status: accepted, by the owner's build brief of 2026-12-20

## Decision

- `src/adapters/table/` wraps `@tanstack/react-table` as `useTableView`: columns, rows, one sort and a filter text go in; plain headers and rows come out. The caller owns the state.
- `src/adapters/state/` wraps both state libraries. Global state is Zustand, through `createGlobalState`. Component state is Jotai, through `componentState`, `useComponentState` and `ComponentStateScope`, which gives each instance its own copy.
- First uses: the frame's side panel is global state (`devfactory/dev-frame`); a `Table`'s filter and order are component state.
- `src/adapters/aria/` also hands out React Aria's link and its router provider.

## Why

[0013](0013-library-adapters.md) said a wrapper is written when the first component needs it. The table kind and the frame are those components.

## What it costs

The table adapter sorts by one column and filters across all of them. Paging, column filters and multi-sort are not wrapped until something needs them.

## Checks

Lint rule `boundary/library-owner`; `src/test/coldlight/kinds.test.tsx` (table), `src/test/domain/dev-frame.test.tsx` (panel).

## Supersedes

Nothing. It carries out [0013](0013-library-adapters.md) for two of its folders.
