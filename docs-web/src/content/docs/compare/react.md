---
title: Kasper.js vs React
description: Compare React and Kasper using the same interactive quantity button, state model and integration tradeoffs.
---

Each button starts at **Total 4** and adds four per click. These excerpts focus on component code. [See the React API](https://react.dev/reference/react/useState) for its conventions.

## React

```jsx
import { useState } from 'react';

export function Quantity() {
  const [qty, set] = useState(1);
  return <button onClick={() => set(n => n + 1)}>Total {qty * 4}</button>;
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

React passes a state snapshot to the component on each render. The setter can receive a function that computes the next value. Kasper keeps an instance and tracks signal reads in template bindings.

## Which fits your project?

A team that already shares React components, JSX tooling or hooks can reuse those investments. A Kasper widget needs an adapter or a rewrite to reuse that UI.

Try Kasper when a small widget needs a reactive HTML template and a native custom element boundary. Move derived state to a computed field and check code that expects a render snapshot.

[Practice a computed total](/playground/?lesson=3) · [Read the benchmark methodology](/compare/benchmarks/)
