---
title: Kasper.js vs Vue
description: Compare Vue and Kasper using the same interactive quantity button, state model and integration tradeoffs.
---

Each button starts at **Total 4** and adds four per click. These excerpts focus on component code. [See the Vue API](https://vuejs.org/guide/essentials/reactivity-fundamentals.html) for its conventions.

## Vue

```html
<script setup>
import { ref } from 'vue'
const qty = ref(1)
</script>
<template><button @click="qty++">Total {{ qty * 4 }}</button></template>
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

Both support single-file components with HTML templates. Vue unwraps the top-level ref here. Kasper templates name the signal value explicitly. Kasper uses a named class and registry to connect a tag to a component.

## Which fits your project?

Stay with Vue when your component library, composables and build conventions depend on its compiler. Its ref shorthand can make this kind of small form concise.

Choose Kasper if explicit signal reads and a class per instance fit your team. Its runtime parses template expressions, which adds work at mount and limits which JavaScript syntax fits in a binding.

[Practice a computed total](/playground/?lesson=3) · [Read the benchmark methodology](/compare/benchmarks/)
