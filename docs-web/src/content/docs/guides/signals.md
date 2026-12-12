---
title: Signals & Reactivity
description: Learn JavaScript signals with a runnable Kasper counter, computed values, watchers and cancellable requests.
---

Kasper's reactivity system is built on **Signals** — reactive primitives that track their dependencies automatically. Unlike frameworks that re-render entire components, Kasper uses signals to perform surgical updates directly to the specific text nodes or attributes that changed.

## signal()

A `signal` is a writable piece of state. In a component, you declare signals as class fields.

```html
<!-- Counter.kasper -->
<template>
  <div class="counter">
    <p>Count: {{count}}</p>
    <button @on:click="increment()">+</button>
  </div>
</template>

<script>
import { Component, signal } from 'kasper-js';

export class Counter extends Component {
  count = signal(0);

  increment() {
    this.count.value++;
  }
}
</script>
```

[Run this component in the playground →](/playground/?guide=signals)

In templates, `{{ count }}` displays the current number and `count++` updates it. JavaScript methods still use `this.count.value`. See [signals in templates](/guides/templates/#signals-in-templates) for passing references, binding inputs and updating existing code.

### peek()

Sometimes you want to read a signal's value without subscribing to it (so the effect doesn't re-run when the signal changes). Use `peek()`.

```ts
const val = this.count.peek();
```

## Component Reactivity (Auto-Cleaning)

Kasper provides built-in methods on the `Component` class that automatically clean up when the component is destroyed. This is the **recommended** way to use reactivity inside components.

### this.effect()

Creates a reactive effect tied to the component's lifecycle. It runs immediately and re-runs whenever any signal it "touches" changes.

```ts
onMount() {
  this.effect(() => {
    console.log('Syncing count:', this.count.value);
  });
}
```

### this.watch()

Watches a specific signal for changes. Unlike `effect()`, it does **not** run immediately and provides the previous value.

```ts
onMount() {
  this.watch(this.count, (newVal, oldVal) => {
    console.log(`Changed from ${oldVal} to ${newVal}`);
  });
}
```

### this.computed()

A `computed` signal is a derived value. When created via `this.computed()`, the internal effect is automatically stopped when the component dies.

```ts
export class Sidebar extends Component {
  isExpanded = this.computed(() => globalState.sidebarOpen.value);
}
```

## Global Reactivity (Manual Cleaning)

If you use `effect()` or `watch()` as standalone functions (without `this.`), they are not tied to any component lifecycle and **must be cleaned up manually** to prevent memory leaks.

```ts
import { effect, watch } from 'kasper-js';

// Returns a stop function
const stopEffect = effect(() => { ... });
const stopWatch = watch(sig, (n, o) => { ... });

// Later, you must call them manually
stopEffect();
stopWatch();
```

Use standalone reactivity for global state stores or logic that exists outside of the component tree.

## Reactivity Rules

1. **Reference Equality**: Signals use strict equality (`===`). Only reassigning the `.value` triggers an update.
2. **Immutability for Objects/Arrays**: Mutating a property inside an object or pushing to an array will **not** trigger reactivity. You must reassign the value.

```ts
// ✗ Won't trigger update
this.items.value.push(newItem);

// ✓ Will trigger update
this.items.value = [...this.items.value, newItem];
```
## Async resources

Use `this.resource` in a component for requests that depend on signals. Read dependencies before the first await. A change cancels the previous request, starts a new one and ignores late results. The last successful value stays available while loading.

```ts
query = signal("tea");
items = this.resource(async abort => {
  const url = "/api/items?q=" + encodeURIComponent(this.query.value);
  const response = await fetch(url, { signal: abort });
  if (!response.ok) throw new Error("Could not load items");
  return response.json();
});
```

Read `items.loading`, `items.error` and `items.value` in the template. Call `items.retry()` after an error or `items.refetch()` to refresh. Both start a fresh attempt. Use `items.cancel()` to stop the current request while keeping automatic updates. Component teardown calls `dispose()` automatically. Outside a component, import `resource` from kasper-js and call `dispose()` when finished, or pass a second argument of `{ signal: controller.signal }`.

[Experiment with cancellation and retry](/playground/?example=request)
