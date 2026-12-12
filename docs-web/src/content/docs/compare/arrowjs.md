---
title: Kasper.js vs ArrowJS
description: Compare ArrowJS and Kasper using the same interactive quantity button, state model and integration tradeoffs.
---

Each button starts at **Total 4** and adds four per click. These excerpts focus on component code. [See the ArrowJS API](https://arrow-js.com/api/) for its conventions.

## ArrowJS

```js
import { reactive, html } from '@arrow-js/core';

const cart = reactive({ qty: 1 });
html`<button @click="${() => cart.qty++}">
  Total ${() => cart.qty * 4}
</button>`(document.querySelector('#app'));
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

ArrowJS uses reactive object properties and tagged template functions. Kasper uses signal fields and HTML expressions. Both can work from browser modules.

## Which fits your project?

Choose ArrowJS if you like ordinary JavaScript closures for dynamic markup and prefer working in one JavaScript file. Remember to make dynamic expressions reactive.

Kasper is a fit for teams that want HTML blocks, a class lifecycle and dedicated directives. Its expression language is smaller than JavaScript and methods carry complex logic.

[Practice a computed total](/playground/?lesson=3) · [Read the benchmark methodology](/compare/benchmarks/)
