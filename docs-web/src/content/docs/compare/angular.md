---
title: Kasper.js vs Angular
description: Compare Angular and Kasper using the same interactive quantity button, state model and integration tradeoffs.
---

Each button starts at **Total 4** and adds four per click. These excerpts focus on component code. [See the Angular API](https://angular.dev/guide/signals) for its conventions.

## Angular

```ts
import { Component, signal } from '@angular/core';

@Component({
  selector: 'app-quantity',
  template: '<button (click)="add()">Total {{ qty() * 4 }}</button>'
})
export class Quantity {
  qty = signal(1);
  add() { this.qty.update(n => n + 1); }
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

Both use classes and reactive state. Angular reads a signal by calling it. Kasper tracks reads through a value property, and registers components explicitly.

## Which fits your project?

Keep Angular when the feature relies on injected services, reactive forms or application-wide framework conventions. Budget for replacing those integration points in a port.

Kasper fits independently mounted widgets. A small class and a registry are enough to start, though the team has to choose its own service and validation conventions.

[Practice a computed total](/playground/?lesson=3) · [Read the benchmark methodology](/compare/benchmarks/)
