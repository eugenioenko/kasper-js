---
title: UI components and testing
description: Use Kasper's native form controls, dialog, tabs and table, and test them with scoped DOM queries.
---

The workspace includes [@kasper/ui](https://github.com/eugenioenko/kasper-js/tree/main/packages/kasper-ui) and [@kasper/testing](https://github.com/eugenioenko/kasper-js/tree/main/packages/kasper-testing). Use matching local builds while these packages await release. From the repository root run `pnpm build`, then `npm pack` in each package directory. Install the resulting tarballs in a project using the same core build.

## Register controls

```ts
import { App } from 'kasper-js';
import { ui } from '@kasper/ui';
import { Profile } from './Profile.kasper';

App({ root: '#app', registry: { ...ui, 'kasper-app': { component: Profile } } });
```

Use a signal for editable data. A submit handler receives FormData, including named fields projected into the form.

```html
<template>
  <k-form @:label="'Profile'" @:submitLabel="'Save'" @:onSubmit="save">
    <k-field @:name="'name'" @:label="'Name'" @:value="name" @:required="true" />
  </k-form>
  <p role="status">{{message.value}}</p>
</template>
<script>
import { Component, signal } from 'kasper-js';
export class Profile extends Component {
  name = signal('');
  message = signal('');
  save(data: FormData) {
    this.message.value = 'Saved ' + data.get('name');
  }
}
</script>
```

The [component reference](https://github.com/eugenioenko/kasper-js/tree/main/packages/kasper-ui) lists all seven controls. Supply labels and captions. Test your final theme for contrast and keyboard focus. Native dropdowns and dialogs use browser behavior. Tabs support Left, Right, Home and End.

## Test the form

Run Vitest with a DOM environment and the Kasper Vite plugin. Each render returns queries scoped to its own root.

```ts
import { afterEach, expect, it } from 'vitest';
import { cleanup, render, click, input } from '@kasper/testing';
import { ui } from '@kasper/ui';
import { Profile } from './Profile.kasper';

afterEach(cleanup);
it('saves the entered name', async () => {
  const view = render(Profile, { registry: ui });
  await input(view.getByLabelText<HTMLInputElement>('Name'), 'Eli');
  await click(view.getByRole('button', { name: 'Save' }));
  expect(view.getByText('Saved Eli').textContent).toContain('Saved Eli');
});
```

For direct state changes, use `await act(() => view.instance.name.value = 'Jo')`. Use a findBy query when waiting for a network result. The [browser checks](https://github.com/eugenioenko/kasper-js/blob/main/spec/ui.mjs) also verify keyboard navigation, Escape and focus restoration.
