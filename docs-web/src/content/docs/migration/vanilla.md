---
title: From vanilla JavaScript
description: Move a DOM widget to a reactive class and mount it progressively on an existing page.
---

## Replace one listener and its DOM write

```js
const button = document.querySelector('#vote');
let votes = 0;
button.textContent = '0';
button.addEventListener('click', () => {
  button.textContent = String(++votes);
});
```

Keep a stable container. Remove the old button initialization and let Kasper own only the contents of that container. The following uses a bundler with kasper-js installed. See the [standalone module example](/guides/without-a-build/) for a plain HTML page.

```js
import { App, Component, signal } from 'kasper-js';

class Vote extends Component {
  static template = '<button @on:click="votes.value++">{{votes.value}}</button>';
  votes = signal(0);
}

App({ root: '#vote-widget', registry: { 'kasper-app': { component: Vote } } });
```

## Keep the integration small

1. Leave existing page navigation and unrelated DOM scripts in place. Remove selectors that reach into the widget.
2. Replace manual text writes with interpolation. Put imperative focus and measurement behind `@ref` and use onMount or await nextTick after reactive changes.
3. Register the [custom element adapter](/guides/custom-elements/) for a host that removes widgets dynamically. Disconnecting the element triggers cleanup.
4. Compare keyboard activation, starting value and repeated mounting. Check for duplicate listeners before migrating another section.

[Try a shared vote counter](/playground/?example=store)
