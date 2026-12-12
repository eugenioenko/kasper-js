---
title: Vite Integration
description: Using Kasper.js with Vite and single-file components.
---

`vite-plugin-kasper` transforms `.kasper` single-file components at build time.

## Setup

```bash
npm install -D vite-plugin-kasper
```

```ts
// vite.config.ts
import { defineConfig } from 'vite';
import kasper from 'vite-plugin-kasper';

export default defineConfig({
  plugins: [kasper()],
});
```

## SFC format

A `.kasper` file has three optional sections:

```html
<template>
  <!-- HTML template -->
</template>

<script>
// TypeScript class
export class MyComponent extends Component { ... }
</script>

<style>
/* CSS — injected globally into <head> */
</style>
```

### Rules

- One component per file
- The class must be a named `export class` — the name is used to attach the template
- The `<script>` block is always treated as TypeScript
- Use `<style>` for global rules or [`<style scoped>`](/guides/styling/) for a component boundary.

## Importing components

```ts
import { Counter } from './Counter.kasper';
import { Greeting } from './Greeting.kasper';
```

## TypeScript declarations

Run `npm run type-check` in the starter. For a manual setup with a version of
`vite-plugin-kasper` that includes `kasper-types`, add these settings to
`tsconfig.json` and run `npx kasper-types && npx tsc --noEmit` after edits.

```json
{
  "compilerOptions": {
    "module": "ESNext",
    "moduleResolution": "bundler",
    "types": ["vite/client"],
    "rootDirs": ["src", "node_modules/.kasper"]
  },
  "include": ["src", "node_modules/.kasper/**/*.ts"]
}
```

The command mirrors the script blocks under `src` into an editor cache.
TypeScript checks named imports, fields and methods at their original line
numbers. Template expressions are outside this check. Remove any old
`declare module '*.kasper'` shim so misspelled imports produce errors.

## Template scope — using imports in templates

Any name imported in the `<script>` block is automatically available in the template. No need to re-declare imports as class fields.

```html
<template>
  <p>{{formatDate(createdAt)}}</p>
  <user-card @:user="currentUser.value" />
</template>

<script>
import { Component, signal } from 'kasper-js';
import { UserCard } from './UserCard.kasper';
import { formatDate } from '../utils/date';

export class ProfilePage extends Component {
  createdAt = signal(new Date());
  currentUser = signal({ name: 'Ada' });
}
</script>
```

`formatDate` and `UserCard` are imported at module level — the plugin makes them available in the template automatically.

## How it works

The plugin transforms a `.kasper` file into a TypeScript module:

1. Extracts the `<template>` block and assigns it as `ClassName.template = "..."`
2. Collects all imported names from the `<script>` block and assigns them as `ClassName.$imports = { ... }`
3. Passes the `<script>` block through esbuild as TypeScript
4. Injects `<style>` as a self-executing style tag

At runtime, the scope resolver checks `$imports` as a fallback when a name is not found on the component instance — making imported functions, classes, and constants available in template expressions.

The output is a standard ES module — no runtime overhead, no custom loader.

## Checking components from a terminal

With a plugin build that ships `kasper-check`, run these commands from the app directory.

```sh
npx kasper-check
npx kasper-check src/components/Counter.kasper
npx kasper-check --json src
```

The checker reads files without running component code. It checks named class exports,
script syntax, template structure, interpolations and directive syntax. Run
`npm run type-check` separately for TypeScript semantics. Dynamic names and method
availability still depend on runtime scope.

The JSON command prints an array of diagnostics with `file`, one-based `line`
and `column`, `code`, `message`, `excerpt` and `hint`. An empty list means the
check passed. Errors set exit status 1. Vite reports the first template error
in the overlay with the same code and hint.

## Hot module replacement

The development server accepts edits to individual `.kasper` files. Styles
update in place. A template or script edit remounts the affected component
and migrates compatible writable signals by field name. Nested state and
form controls are matched in document order. A change to a field's type,
an incompatible subtree or a page reload can reset state. File inputs,
private fields and external resources are never copied. Use `onDestroy`
for external subscriptions and timers.

Syntax errors leave the last working component visible under Vite's overlay.
Save a correction to resume. To opt out, use `kasper({ hmr: false })` in
the Vite plugin list. Production builds exclude the hot replacement engine.

## Development warnings

The dev server and playground surface possible mistakes without stopping the preview. Run `kasper-check --warnings --json src` for the same locations, source excerpts and suggestions in scripts. Only errors set a failing status. Omit `--warnings` to request errors alone.

| Code | What to check |
| --- | --- |
| W001 | A template name has no matching local, field, method or import. Check spelling first. Inherited fields, parent scope and custom globals can still resolve at runtime. |
| W002 | An imported value appears unused in both the script and template. Check registration and side effects before removing it. |
| W003 | Pass a signal directly to @bind and remove overlapping @value or @checked bindings. |

## VS Code

[Build the Kasper extension from source](https://github.com/eugenioenko/kasper-js/tree/main/packages/kasper-vscode) and install its VSIX. Open a .kasper file and type `ksfc` to insert a runnable counter. Use **F12** on a template method to jump to its definition. Type `@` for directive suggestions. The Problems panel shows diagnostics for unsaved files with links to the [error lab](/reference/error-lab/).

The extension bundles the component checker. Rebuild it alongside the plugin when updating a checkout. Continue running the project type checker for cross-file types.
