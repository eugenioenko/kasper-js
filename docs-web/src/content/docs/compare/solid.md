---
title: Kasper.js vs Solid
description: Compare Solid and Kasper using the same interactive quantity button, state model and integration tradeoffs.
---

Each button starts at **Total 4** and adds four per click. These excerpts focus on component code. [See the Solid API](https://docs.solidjs.com/tutorial/signals/) for its conventions.

## Solid

```jsx
import { createSignal } from 'solid-js';

export function Quantity() {
  const [qty, set] = createSignal(1);
  return <button onClick={() => set(n => n + 1)}>Total {qty() * 4}</button>;
}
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

Both track reactive reads. Solid splits a signal into a getter and setter. Kasper passes one signal object and uses a value property. The view here changes from JSX to an HTML template.

## Which fits your project?

Solid is a good fit for teams that want JSX composition and separate read and write capabilities. Its examples assume a JSX transform.

Kasper works with plain browser classes and directives. The tradeoff is that custom control flow must fit its template syntax or move into methods.

[Practice a computed total](/playground/?lesson=3) · [Read the benchmark methodology](/compare/benchmarks/)
