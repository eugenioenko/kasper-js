---
name: kasper-js
description: Build, debug, and test Kasper.js components, signals, routing and .kasper files in browser or Vite projects. Use for kasper-js and vite-plugin-kasper diagnostics.
---

# Kasper.js

Check the project's installed runtime and plugin first. Features on main can precede the npm release. Preserve the existing setup. Plain browser modules use a static template on a class. Vite single-file components use one named class export and an HTML template.

```html
<template>
  <button @on:click="add()">Total {{total}}</button>
</template>
<script>
import { Component, signal } from 'kasper-js';
export class Basket extends Component {
  qty = signal(1);
  total = this.computed(() => this.qty.value * 4);
  add() { this.qty.value++; }
}
</script>
```

## Make the change

- Register each child tag in the App registry as `'order-row': { component: OrderRow }`. Import route classes in the script owning the router. Template expressions can access runtime imports.
- Templates unwrap signals in expressions on current builds. Use `{{total}}` and `@on:click="qty++"`. Keep `.value` in scripts and in templates targeting older runtimes. Replace signal arrays and objects on edit. Use `@each="row of rows" @key="row.id"` and place a second structural directive on a wrapping `<void>`.
- Bind native events with `@on:click="save()"`. Pass a callback with `@:onSave="save"`. Use `@:count="count"` to share a signal with a child, which reads `{{args.count}}` in its template and `this.args.count.value` in JavaScript.
- On supporting builds, pass a writable signal directly to `@bind="name"`. For custom conversions use `@value="name"` and `@on:input="name = $event.target.value"`.
- Use component-bound computed values, watchers and effects. Read dependencies before the first await in `this.resource(abort => ...)` and forward abort to fetch. Release external subscriptions and timers in onDestroy.

## Diagnose and verify

Use the project's local `kasper-check --json src` when available. Add `--warnings` for advisory checks on newer builds. Start with the first error, inspect the named file at its one-based line and column, fix the original .kasper file and run the check again. Generated files in node_modules/.kasper are disposable. For runtime errors, inspect the phase, code and hint. Look up one [error and its correction](https://kasperjs.top/reference/error-lab/) as needed.

Run the project's type checks and relevant tests. Wait for nextTick before asserting a DOM update. Reproduce changed behavior after a full reload because HMR can preserve old values. For new examples, check [the cookbook](https://kasperjs.top/guides/cookbook/) by topic.
