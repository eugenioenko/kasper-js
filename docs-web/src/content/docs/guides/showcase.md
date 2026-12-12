---
title: Built with Kasper
description: Edit seven Kasper apps in the browser, from a shared shopping cart to a live dashboard and a recursive file explorer.
---

These examples come from the framework repository. The playground loads the same source files linked below. Open the inspector to watch state change, or export the project for local development.

## Shopping cart

Add a product, change its quantity in the cart, then check out. The product grid and cart panel share a store. Open `cart-store.ts` to see how they calculate the item count and total.

[Try the cart](/playground/?guide=CartPage) · [Read the cart source](https://github.com/eugenioenko/kasper-js/tree/main/demos/src/components/Cart)

## Game of Life

Clear the grid, click three cells in a row and press **Step** twice. The line flips between horizontal and vertical. Turn off `@key` to see what happens when Kasper rebuilds all 2,500 cells each generation.

[Run the simulation](/playground/?guide=GameOfLife) · [Read GameOfLife.kasper](https://github.com/eugenioenko/kasper-js/blob/main/demos/src/components/GameOfLife.kasper)

## File explorer

Expand `kasper-js`, open `src` and select a file. Each folder renders another level of `TreeNode` components. They share the selection while each folder tracks its own open state.

[Browse the tree](/playground/?guide=TreeView) · [Read the tree source](https://github.com/eugenioenko/kasper-js/tree/main/demos/src/components/TreeView)

## System dashboard

Watch five simulated metrics and an event log update every two seconds. Open `metrics-store.ts` to see how the dashboard batches the results, then check the mount and cleanup hooks in `App.kasper`.

[Watch the dashboard](/playground/?guide=Dashboard) · [Read the dashboard source](https://github.com/eugenioenko/kasper-js/tree/main/demos/src/components/Dashboard)

## Employee directory

Search for a role, switch departments, sort a column and move between pages. Inspect the computed rows and the button component that controls pagination.

[Run the directory](/playground/?guide=DataTable) · [Read DataTable.kasper](https://github.com/eugenioenko/kasper-js/blob/main/demos/src/components/DataTable.kasper)

## Hex explorer

Scroll through a large grid with a window of mounted rows. Compare the visible range with the full dataset as you scroll.

[Explore the grid](/playground/?guide=HexExplorer) · [Read HexExplorer.kasper](https://github.com/eugenioenko/kasper-js/blob/main/demos/src/components/HexExplorer.kasper)

## Pipeline workshop

Follow how a value changes through chained formatters. Edit a function in the script block and observe the result in the template.

[Try the transformations](/playground/?guide=PipelineDemo) · [Read PipelineDemo.kasper](https://github.com/eugenioenko/kasper-js/blob/main/demos/src/components/PipelineDemo.kasper)

## Share a community project

[Propose an addition on GitHub](https://github.com/eugenioenko/kasper-js/issues/new?title=Showcase%20submission). Include a live URL, a public source link, the use case, and a short note about a design decision. Confirm that visitors can try the example without credentials.
