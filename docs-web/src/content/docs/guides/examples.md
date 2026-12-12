---
title: Examples
description: Run selected Kasper.js demos in the playground or open all 15 examples on StackBlitz.
---

[Try selected apps immediately in the Kasper showcase](/guides/showcase/).

Open seven demos directly in the playground or use StackBlitz for the full collection. **If the preview gets stuck on loading, refresh the browser tab** — StackBlitz requires a one-time Service Worker boot that occasionally needs a second load.

All examples use the `.kasper` single-file component format with `vite-plugin-kasper`.

[Open all examples on StackBlitz](https://stackblitz.com/github/eugenioenko/kasper-js/tree/main/demos)

---

## Counter

Basic signal usage with `signal()`, `computed()`, and `@on:click`. A good first component to read if you're new to Kasper.

**Showcases:** `signal`, `computed`, template interpolation `{{}}`, event handling.

---

## Todo App

Classic todo list with add, complete, and delete. Demonstrates `@each` over a signal array and conditional rendering with `@if`.

**Showcases:** `@each`, `@if`, `@else`, signal arrays, event handling.

---

## Kanban Board

Drag-and-drop task board with columns and cards. Multiple components communicating via shared signals and component args (`@:`).

**Showcases:** multi-component architecture, `@:` props, shared state, `@each` with `@key`.

---

## Product Catalog

Filterable product grid with a detail form. Shows list filtering via `computed` and a form bound to signals.

**Showcases:** `computed` for derived lists, form inputs, component slots.

---

## Shopping Cart

[Run in the playground](/playground/?guide=CartPage)

Product grid with a cart panel and running total. State lives in a shared store module (plain signal exports), consumed by two sibling components.

**Showcases:** external signal store, cross-component state, `computed` aggregation.

---

## Data Table

[Run in the playground](/playground/?guide=DataTable)

Sortable, paginated table over a dataset. All sort/page state is signals; the displayed rows are a `computed` slice.

**Showcases:** `computed` for derived data, `@each` with `@key`, stateful UI without a library.

---

## Signup Form

Multi-field form with validation. A `use-form.ts` helper manages field state and error signals.

**Showcases:** form validation pattern, reusable non-component logic, signal-per-field approach.

---

## Dashboard

[Run in the playground](/playground/?guide=Dashboard)

Metrics panel that polls a simulated API and updates charts. Uses `onMount` / `onDestroy` for polling lifecycle and a shared metrics store.

**Showcases:** `onMount`, `onDestroy`, async data fetching, signal store.

---

## Toast Notifications

Global toast system triggered from anywhere in the app. The store exposes `push` / `dismiss` functions that mutate a signal array.

**Showcases:** global event-driven store, `@each` with `@key`, programmatic component interaction.

---

## Tree View

[Run in the playground](/playground/?guide=TreeView)

Recursive collapsible tree rendered from nested data. Each `TreeNode` renders its own children, demonstrating recursive component composition.

**Showcases:** recursive components, `@if`/`@each` nesting, tree data structures.

---

## Markdown Editor

Split-pane editor with live preview. The rendered HTML is a `computed` from the raw markdown signal.

**Showcases:** `computed` for transformations, `innerHTML` binding, two-pane layout.

---

## Wizard

Multi-step form with back/next navigation and per-step validation. Step index is a signal; each step is a separate component.

**Showcases:** step-based navigation, conditional component rendering, shared wizard state.

---

## Game of Life

[Run in the playground](/playground/?guide=GameOfLife)

Conway's Game of Life running in a Kasper component. Press Start to advance the grid on a timer or Step to advance one generation.

**Showcases:** `onMount`, `onDestroy` cleanup, high-frequency signal updates, `@each` grid rendering.

---

## Hex Explorer

[Run in the playground](/playground/?guide=HexExplorer)

Explore a grid of hexadecimal values that renders only the visible rows.

**Showcases:** virtual scrolling, a signal-backed window of rows and keyed rendering.

---

## Pipeline Demo

[Run in the playground](/playground/?guide=PipelineDemo)

Demonstrates the `|>` pipeline operator in template expressions, chaining transformation functions inline.

**Showcases:** pipeline operator `|>`, expression language depth, functional data transformations.

## Playground

Open the [playground](/playground/) to edit a project in your browser. Start
with **Examples**, edit a file, and watch **Signals** or **Console**. Add a
file with **+** and import it from a component or `main.ts`. Projects support
up to 40 sibling files and 250 KB of source. The sandbox supports local
TypeScript, JavaScript, CSS, Kasper components and `kasper-js`. It blocks
network requests. Download the ZIP and run `npm install` and `npm run dev`
for external packages or network access.

Component edits preserve compatible signals when **Hot updates** is on.
Editing a script module, changing the file list or pressing **Run** starts a
new preview. Save a named copy under **Projects** before switching examples.
Up to eight recent projects are kept in this browser. **Share** encodes
the files into the URL fragment. Review shared source before pressing **Run**.
Never include credentials in shared code.
