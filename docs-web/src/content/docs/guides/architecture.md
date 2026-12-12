---
title: Production architecture
description: Organize Kasper routes, services, state and component lifetimes in a production application.
---

## Start with a boundary

Consider an orders dashboard. A customer can navigate between orders, refresh results or sign out while a request is pending. Give each value an owner and a lifetime.

| Location | Responsibility | Lifetime |
| --- | --- | --- |
| `src/main.ts` | Mount App, choose mode, install error reporting and register shared components | Application |
| `src/features/orders/api.ts` | Convert API responses to typed data and errors | One request |
| `src/features/orders/Orders.kasper` | Query, pagination, resource, selection | Route |
| `src/shared/OrderRow.kasper` | Render a row and call a passed action | Row ID |
| `src/session.ts` | Create user-scoped signals and expose reset | Signed-in session |

Start with route-local fields. Move state into a separate module only when siblings need to share it. Prefer a factory when multiple widgets can be mounted on the same page. A module singleton shares state between all importers.

## Isolate the transport

```ts
// features/orders/api.ts
export async function listOrders(query: string, abort: AbortSignal) {
  const params = new URLSearchParams({ query });
  const r = await fetch('/api/orders?' + params, { signal: abort });
  if (!r.ok) throw new Error('Orders unavailable');
  const rows: unknown = await r.json();
  if (!Array.isArray(rows) || !rows.every(row =>
    row && typeof row.id === 'string' && typeof row.title === 'string'
  )) throw new Error('Unexpected order format');
  return rows as Array<{ id: string; title: string }>;
}
```

Keep the URL, response checks and mapping in the service. Pass an abort signal from the route. Check authorization on the server for each request. Route guards control navigation.

## Own request state in the route

```html
<template>
  <label>Find an order <input @bind="query" /></label>
  <p role="status" @if="orders.loading">Refreshing…</p>
  <button @if="orders.error" @on:click="orders.retry()">Retry</button>
  <ul>
    <li @each="order of orders.value || []" @key="order.id">{{order.title}}</li>
  </ul>
</template>
<script>
import { Component, signal } from 'kasper-js';
import { listOrders } from './api';

export class Orders extends Component {
  query = signal('');
  orders = this.resource(abort => listOrders(this.query.value, abort));
}
</script>
```

A retry keeps the previous rows visible. If a user signs out, destroy the previous route and clear session state before showing the next account. Review [slow request cancellation](/playground/?recipe=abort), [debouncing](/playground/?recipe=debounce) and [keyed updates](/playground/?recipe=keyed).

## Load and release

Register [routes](/guides/routing/) once at the shell. Split large panels at a [lazy component boundary](/guides/lazy-loading/) and test both loading and rejected imports. Use component-bound effects and watchers. For subscriptions owned by another library, retain the unsubscribe function and call it in onDestroy. Use the component abort signal for native events.

## Release checklist

1. Pin compatible framework and plugin builds. Run `kasper-check --warnings src`, type checks, tests and a production Vite build in CI. Pass `mode: 'production'` to App for the deployed build.
2. Verify deep links on the actual host. Serve static assets directly and fall back to the app shell for client routes. Leave API paths outside that fallback.
3. Test empty data, failed responses, changing queries, a stale response, keyboard navigation and teardown while loading. Run these against a cold reload too. Hot updates can preserve state across code edits.
4. Record the build ID, route pattern, phase and error code in [error reporting](/reference/errors/). Exclude raw query strings and customer data. Track failed requests separately from render failures.
5. Ship versioned assets together. Keep the previous asset set available until old sessions finish. Roll back the shell and matching assets as a unit if the smoke test fails.
