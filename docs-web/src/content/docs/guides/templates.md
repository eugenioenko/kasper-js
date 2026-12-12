---
title: Template Syntax
description: Kasper.js template syntax reference.
---

Kasper templates are valid HTML. Directives are standard attributes prefixed with `@`. Expressions use `{{ }}` for interpolation.

## Interpolation

```html
<p>{{message}}</p>
<p>{{count * 2}}</p>
<p>{{user.firstName + ' ' + user.lastName}}</p>
```

Kasper updates the text node when a signal in the expression changes.

## Signals in templates

Use the signal name to read its current value. The [playground](/playground/) and its ZIP exports support this shorthand. On earlier npm builds, use explicit `.value` for signal reads and writes.

With `count = signal(0)`, the first click changes the count to 1 and reveals the list.

```html
<button @on:click="count++">Count {{ count }}</button>
<button @disabled="count === 0" @on:click="count = 0">Reset</button>
<ul @if="count">
  <li @each="item of items" @key="item.id">{{ item.name }}</li>
</ul>
```

This works for computed values, object properties and arguments to functions. In `format(count)`, the function receives a number. In JavaScript and TypeScript, keep reading and writing `this.count.value`.

### Passing a signal

| Template | Meaning |
| --- | --- |
| `{{ count + 1 }}` | Read the number and track changes. |
| `{{ count.peek() }}` | Read once without tracking. |
| `@bind="count"` | Let a form control read and write the signal. |
| `@:qty="count"` | Give the child the live signal. |
| `@:qty="count.value"` | Pass the current number when the argument is evaluated. |
| `@let="qty = count"` | Keep a local reference to the signal. |

Event assignments such as `count++` and `args.qty += 2` update writable signals. Computed signals remain read-only. Replacing an object or array triggers updates. Mutating a field inside its current value still needs a new object or array to notify subscribers.

### Updating existing templates

Explicit `.value` still works. If a signal holds an object with its own `value` property, use `field.value.value` to read that property. Resources keep their `.loading`, `.error` and `.value` fields.

Check calls that previously sent a signal object to a JavaScript function. To share a reference, pass it as a component argument or access the signal in a component method. For example, change `@on:click="watchField(name)"` to `@on:click="watchName()"` and call `watchField(this.name)` inside that method.

## Expressions

The expression language is a subset of JavaScript with a few extras:

```html
<!-- Ternary -->
<p>{{isOnline ? 'Online' : 'Offline'}}</p>

<!-- Null coalescing -->
<p>{{user.name ?? 'Anonymous'}}</p>

<!-- Optional chaining -->
<p>{{user?.address?.city}}</p>

<!-- Template strings -->
<p>{{'Hello, ' + name + '!'}}</p>

<!-- Pipeline operator -->
<p>{{items |> filter(x => x.active) |> length}}</p>
```

## Event binding

```html
<button @on:click="increment()">+</button>
<input @on:input="handleInput($event)" />
```

### Modifiers

```html
<form @on:submit.prevent="handleSubmit()">...</form>
<button @on:click.stop="handleClick()">...</button>
<button @on:click.once="handleOnce()">...</button>
```

## Dynamic attributes

```html
<!-- Object merge -->
<div @attr="{ class: isActive ? 'active' : '', disabled: isDisabled }"></div>

<!-- Shorthand class binding -->
<div @class="isActive ? 'active' : ''"></div>

<!-- Shorthand style binding -->
<div @style="{ color: textColor, fontSize: size + 'px' }"></div>
```

## Local variables

```html
<div @let="total = price * quantity">
  <p>Total: {{total}}</p>
</div>
```

## DOM refs

Capture an element reference into a component property:

```html
<input @ref="inputEl" type="text" />
```

```ts
export class MyForm extends Component {
  inputEl: HTMLInputElement;

  onRender() {
    this.inputEl.focus();
  }
}
```
