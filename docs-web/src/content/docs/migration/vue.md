---
title: From Vue
description: Port Vue refs, directives, model bindings and slots to Kasper single-file components.
---

## Move one form

Vue [unwraps refs in common template contexts](https://vuejs.org/guide/essentials/reactivity-fundamentals.html). Kasper also unwraps signals in template expressions. Keep `.value` in JavaScript. Pass the signal itself to two-way bindings.

```html
<script setup>
import { ref } from 'vue'
const name = ref('')
</script>
<template>
  <label>Name <input v-model="name" /></label>
  <p v-if="name">Hello {{ name }}</p>
</template>
```

```html
<template>
  <label>Name <input @bind="name" /></label>
  <p @if="name">Hello {{name}}</p>
</template>
<script>
import { Component, signal } from 'kasper-js';
export class Greeting extends Component {
  name = signal('');
}
</script>
```

## Port the surrounding view

1. Replace `v-for="row in rows"` and `:key="row.id"` with `@each="row of rows"` and `@key="row.id"`. Replace arrays after edits so subscribers see a new reference.
2. Convert `@click="save"` to `@on:click="save()"`. Convert emitted events to callbacks received in args. Use [slots](/guides/slots/) for caller-provided content.
3. Register the named class under a tag in the Kasper registry. A file import alone does not register the tag. Review [scoped styling](/guides/styling/) before reusing selectors.
4. Run the two forms side by side. Compare initial input, clearing, keyboard submission and validation errors before removing the Vue component.

[Try binding a form](/playground/?example=binding)
