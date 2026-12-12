---
title: Kasper.js vs Svelte
description: Compare Svelte and Kasper using the same interactive quantity button, state model and integration tradeoffs.
---

Each button starts at **Total 4** and adds four per click. These excerpts focus on component code. [See the Svelte API](https://svelte.dev/docs/svelte/$state) for its conventions.

## Svelte

```html
<script>
  let qty = $state(1)
</script>
<button onclick={() => qty++}>Total {qty * 4}</button>
```

## Kasper

```html
<template>
  <button @on:click="qty.value++">Total {{qty.value * 4}}</button>
</template>
<script>
import { Component, signal } from 'kasper-js';
export class Quantity extends Component {
  qty = signal(1);
}
</script>
```

Svelte 5 uses a compiler rune for this local state. The variable can participate in arithmetic directly. Kasper uses a JavaScript signal object and evaluates an HTML binding at runtime.

## Which fits your project?

Svelte fits when you prefer a concise compiler-driven component format and use its tooling already. The rune syntax belongs to the Svelte compilation pipeline.

Kasper can mount a class with an inline static template from a browser ES module. You pay for a runtime parser, and .kasper files still need the Vite plugin.

[Practice a computed total](/playground/?lesson=3) · [Read the benchmark methodology](/compare/benchmarks/)
