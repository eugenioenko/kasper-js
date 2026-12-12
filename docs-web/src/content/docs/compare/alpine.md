---
title: Kasper.js vs Alpine
description: Compare Alpine and Kasper using the same interactive quantity button, state model and integration tradeoffs.
---

Each button starts at **Total 4** and adds four per click. These excerpts focus on component code. [See the Alpine API](https://alpinejs.dev/directives/data) for its conventions.

## Alpine

```html
<div x-data="{ qty: 1 }">
  <button @click="qty++" x-text="'Total ' + qty * 4"></button>
</div>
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

Alpine puts state and handlers on existing HTML through x-data. Kasper mounts a component into a chosen container and creates its template nodes. Both can run without a bundler.

## Which fits your project?

Choose Alpine for small behaviors on server-rendered markup that should remain in place. A short inline expression avoids defining a component and registry.

Kasper is useful when fields, methods, lifecycle-bound effects and a shared router belong together. Plan a clear mount boundary because Kasper takes ownership of its content.

[Practice a computed total](/playground/?lesson=3) · [Read the benchmark methodology](/compare/benchmarks/)
