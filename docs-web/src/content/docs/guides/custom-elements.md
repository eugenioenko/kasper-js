---
title: Custom elements
description: Embed a Kasper component on an existing page and communicate through attributes and DOM events.
---

Use `kasperElement` to expose a component as a standard HTML tag. This works
with plain HTML, server-rendered pages and other frameworks that support
custom elements. Register the tag once, in the browser.

Save this example beside a local build of `kasper.min.js` and serve the
directory over HTTP. In a bundled project, import from `kasper-js`.

```html
<!doctype html>
<html lang="en">
  <meta charset="utf-8">
  <title>Order quantity</title>
  <order-quantity product="Tea"></order-quantity>
  <output aria-live="polite"></output>
  <script type="module">
    import { Component, kasperElement, signal } from './kasper.min.js';

    class Quantity extends Component {
      static template = `
        <button @on:click="add()">Add {{args.product.value ?? 'item'}}</button>
      `;
      count = signal(0);
      add() {
        this.count.value++;
        this.ref.dispatchEvent(new CustomEvent('quantity-change', {
          bubbles: true,
          detail: { product: this.args.product.value, count: this.count.value }
        }));
      }
    }

    customElements.define('order-quantity',
      kasperElement(Quantity, { attributes: ['product'] }));

    const widget = document.querySelector('order-quantity');
    widget.addEventListener('quantity-change', ({ detail }) => {
      document.querySelector('output').textContent = detail.product + ' × ' + detail.count;
    });
  </script>
</html>
```

Change the product from the host page with
`widget.setAttribute('product', 'Coffee')`. Each declared lowercase attribute
becomes a separate `Signal<string | null>` on `this.args`. Missing or removed
attributes read as `null`. Parse numbers and booleans explicitly.

The component owns and replaces the tag's light DOM children. Page styles apply.
The adapter reserves the internal tag `kasper`. Pass a `registry` option for
nested components. A synchronous move preserves state. If the tag is still
detached after a microtask, Kasper runs cleanup and removes its rendered children.
Connecting it later creates a fresh instance.
