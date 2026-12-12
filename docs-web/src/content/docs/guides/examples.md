---
title: Examples
description: Run selected Kasper.js demos in the playground or open all 15 examples on StackBlitz.
---

[Try seven demos in the showcase](/guides/showcase/) or [open all 15 on StackBlitz](https://stackblitz.com/github/eugenioenko/kasper-js/tree/main/demos). Each example below links to its `.kasper` source in the Vite project.

If a StackBlitz preview gets stuck loading, refresh the tab.

---

## Counter

[Open in StackBlitz](https://stackblitz.com/github/eugenioenko/kasper-js/tree/main/demos?file=src/components/CounterExample.kasper&initialpath=%2Fcounter) · [View source](https://github.com/eugenioenko/kasper-js/blob/main/demos/src/components/CounterExample.kasper)

Change the count and compare two child components. One receives the signal and updates with it. The other receives a snapshot of its value.

**Showcases:** `signal`, component args (`@:`), template interpolation `{{}}`, event handling.

---

## Todo App

[Open in StackBlitz](https://stackblitz.com/github/eugenioenko/kasper-js/tree/main/demos?file=src/components/TodoApp.kasper&initialpath=%2Ftodo) · [View source](https://github.com/eugenioenko/kasper-js/blob/main/demos/src/components/TodoApp.kasper)

Classic todo list with add, complete, and delete. Demonstrates `@each` over a signal array and conditional rendering with `@if`.

**Showcases:** `@each`, `@if`, `@else`, signal arrays, event handling.

---

## Kanban Board

[Open in StackBlitz](https://stackblitz.com/github/eugenioenko/kasper-js/tree/main/demos?file=src/components/KanbanBoard.kasper&initialpath=%2Fkanban) · [View source](https://github.com/eugenioenko/kasper-js/blob/main/demos/src/components/KanbanBoard.kasper)

Drag-and-drop task board with columns and cards. Multiple components communicating via shared signals and component args (`@:`).

**Showcases:** multi-component architecture, `@:` props, shared state, `@each` with `@key`.

---

## Product Catalog

[Open in StackBlitz](https://stackblitz.com/github/eugenioenko/kasper-js/tree/main/demos?file=src/components/Products/ProductCatalog.kasper&initialpath=%2Fproducts) · [View source](https://github.com/eugenioenko/kasper-js/blob/main/demos/src/components/Products/ProductCatalog.kasper)

Filterable product grid with a detail form. Shows list filtering via `computed` and a form bound to signals.

**Showcases:** `computed` for derived lists, form inputs, component slots.

---

## Shopping Cart

[Run in the playground](/playground/?guide=CartPage) · [View source](https://github.com/eugenioenko/kasper-js/blob/main/demos/src/components/Cart/CartPage.kasper)

Product grid with a cart panel and running total. State lives in a shared store module (plain signal exports), consumed by two sibling components.

**Showcases:** external signal store, cross-component state, `computed` aggregation.

---

## Data Table

[Run in the playground](/playground/?guide=DataTable) · [View source](https://github.com/eugenioenko/kasper-js/blob/main/demos/src/components/DataTable.kasper)

Sortable, paginated table over a dataset. All sort/page state is signals; the displayed rows are a `computed` slice.

**Showcases:** `computed` for derived data, `@each` with `@key`, stateful UI without a library.

---

## Signup Form

[Open in StackBlitz](https://stackblitz.com/github/eugenioenko/kasper-js/tree/main/demos?file=src/components/Form/SignupForm.kasper&initialpath=%2Fform) · [View source](https://github.com/eugenioenko/kasper-js/blob/main/demos/src/components/Form/SignupForm.kasper)

Multi-field form with validation. A `use-form.ts` helper manages field state and error signals.

**Showcases:** form validation pattern, reusable non-component logic, Zod schemas.

---

## Dashboard

[Run in the playground](/playground/?guide=Dashboard) · [View source](https://github.com/eugenioenko/kasper-js/blob/main/demos/src/components/Dashboard/Dashboard.kasper)

Metrics panel that polls a simulated API and updates charts. Uses `onMount` / `onDestroy` for polling lifecycle and a shared metrics store.

**Showcases:** `onMount`, `onDestroy`, async data fetching, signal store.

---

## Toast Notifications

[Open in StackBlitz](https://stackblitz.com/github/eugenioenko/kasper-js/tree/main/demos?file=src/components/Toast/ToastPage.kasper&initialpath=%2Ftoast) · [View source](https://github.com/eugenioenko/kasper-js/blob/main/demos/src/components/Toast/ToastPage.kasper)

Global toast system triggered from anywhere in the app. The store exposes `addToast` and `removeToast` functions that mutate a signal array.

**Showcases:** global event-driven store, `@each` with `@key`, programmatic component interaction.

---

## Tree View

[Run in the playground](/playground/?guide=TreeView) · [View source](https://github.com/eugenioenko/kasper-js/blob/main/demos/src/components/TreeView/TreeView.kasper)

Recursive collapsible tree rendered from nested data. Each `TreeNode` renders its own children, demonstrating recursive component composition.

**Showcases:** recursive components, `@if`/`@each` nesting, tree data structures.

---

## Markdown Editor

[Open in StackBlitz](https://stackblitz.com/github/eugenioenko/kasper-js/tree/main/demos?file=src/components/MarkdownEditor.kasper&initialpath=%2Fmarkdown) · [View source](https://github.com/eugenioenko/kasper-js/blob/main/demos/src/components/MarkdownEditor.kasper)

Split-pane editor with live preview. An effect renders the preview while computed signals track the word and character counts.

**Showcases:** `computed`, `effect`, `@ref`, two-pane layout.

---

## Wizard

[Open in StackBlitz](https://stackblitz.com/github/eugenioenko/kasper-js/tree/main/demos?file=src/components/WizardPage.kasper&initialpath=%2Fwizard) · [View source](https://github.com/eugenioenko/kasper-js/blob/main/demos/src/components/WizardPage.kasper)

Multi-step form with back/next navigation and per-step validation. A signal tracks the current step and `@if` selects the visible panel.

**Showcases:** step-based navigation, conditional component rendering, shared wizard state.

---

## Game of Life

[Run in the playground](/playground/?guide=GameOfLife) · [View source](https://github.com/eugenioenko/kasper-js/blob/main/demos/src/components/GameOfLife.kasper)

Conway's Game of Life running in a Kasper component. Press Start to advance the grid on a timer or Step to advance one generation.

**Showcases:** `onMount`, `onDestroy` cleanup, high-frequency signal updates, `@each` grid rendering.

---

## Hex Explorer

[Run in the playground](/playground/?guide=HexExplorer) · [View source](https://github.com/eugenioenko/kasper-js/blob/main/demos/src/components/HexExplorer.kasper)

Explore a grid of hexadecimal values that renders only the visible rows.

**Showcases:** virtual scrolling, a signal-backed window of rows and keyed rendering.

---

## Pipeline Demo

[Run in the playground](/playground/?guide=PipelineDemo) · [View source](https://github.com/eugenioenko/kasper-js/blob/main/demos/src/components/PipelineDemo.kasper)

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
