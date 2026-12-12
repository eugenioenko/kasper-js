---
title: From React
description: Move a React component to Kasper using signals, computed state, callbacks and lifecycle cleanup.
---

Start with a leaf component whose inputs and events you can write down. Keep your React router and data layer running until the replacement passes the same interaction tests.

## Replace the render function

In [React useState](https://react.dev/reference/react/useState), a setter schedules a render. A Kasper field keeps the signal for the lifetime of the instance. Read its current value where it belongs in the template.

```jsx
function Quantity() {
  const [qty, setQty] = useState(1);
  return <button onClick={() => setQty(q => q + 1)}>Total {qty * 4}</button>;
}
```

```html
<template>
  <button @on:click="qty.value++">Total {{total.value}}</button>
</template>
<script>
import { Component, signal } from 'kasper-js';
export class Quantity extends Component {
  qty = signal(1);
  total = this.computed(() => this.qty.value * 4);
}
</script>
```

- Move props to `this.args`. Pass a writable signal if both sides need to observe the same changing value. Pass callbacks as references with `@:onSave="save"`.
- Replace a memoized calculation with `this.computed`. Move external subscriptions to `onMount` and unsubscribe in `onDestroy`. A component effect runs immediately and tracks its signal reads.
- Replace JSX map keys with `@each="item of items.value" @key="item.id"`. Preserve IDs across refetches.

## Cut over

[Expose the widget as a custom element](/guides/custom-elements/) and render that tag in React. Test two rapid clicks, a parent update and unmount. Confirm that a global listener fires only once after remounting. Keep the old implementation available behind a feature switch through the first rollout.

[Practice the computed update](/playground/?lesson=3)
