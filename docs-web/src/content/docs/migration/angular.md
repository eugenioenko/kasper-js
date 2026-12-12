---
title: From Angular
description: Adapt Angular signals, service boundaries, templates and teardown to a Kasper component.
---

## Move a signal-based view

[Angular signals](https://angular.dev/guide/signals) use a getter function and methods such as update. Kasper signals expose a value property.

```ts
// Angular component fields
count = signal(0);
add() { this.count.update(n => n + 1); }
// Template · <button (click)="add()">{{ count() }}</button>
```

```html
<template><button @on:click="add()">{{count.value}}</button></template>
<script>
import { Component, signal } from 'kasper-js';
export class Counter extends Component {
  count = signal(0);
  add() { this.count.value++; }
}
</script>
```

## Preserve service lifetimes

- Keep an existing service behind an adapter exposing a plain function such as `listOrders(query, abort)`. Pass dependencies through args or a factory. Angular injector scopes need an explicit owner outside Angular.
- For a stream, subscribe in onMount, write each emission into a signal and unsubscribe in onDestroy. For a request, use [this.resource](/guides/signals/#async-resources). Test navigation while a response is delayed.
- Convert control flow to `@if` and `@each`, mapping track expressions to `@key`. Translate form validators separately. A binding synchronizes a native control, while validation and touched state remain application code.

Keep the old router responsible for navigation until the feature is independent. Verify that returning to it creates one subscription and that sign-out clears cached rows. [Try a cancellable loader](/playground/?recipe=abort).
