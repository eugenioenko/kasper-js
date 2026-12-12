import type { Component } from "./component";
import { trackEffect } from "./dom-lifecycle";
import { syncMount, queueCommit } from "./scheduler";
import { Signal } from "./signal";

const updates = new WeakMap<Node, () => void>();

export function syncControl(element: Node) {
  updates.get(element)?.();
}

export function valueChanged(element: Element, owner: Component) {
  if (element instanceof HTMLOptionElement) optionsChanged(element, owner);
  else if (element instanceof HTMLInputElement) syncControl(element);
}

export function watchControl(element: Node, sync: () => void, fallback = false) {
  if (fallback && updates.has(element)) return;
  updates.set(element, sync);
  trackEffect(element, () => updates.delete(element));
}

// Mark select descendants once. Unrelated text and structural updates
// should not walk the entire DOM ancestry looking for a select.
export const selection = new WeakSet<Node>();

// Reapply the model once the option list, labels and values have settled.
// Initial mounting already sets the value after rendering children.
export function optionsChanged(parent: Node, instance: Component) {
  if (syncMount || !selection.has(parent) || !instance) return;
  const select = Element.prototype.closest.call(parent, "select");
  if (updates.has(select)) queueCommit(instance, select, () => syncControl(select));
}

export function controlValue(element: HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement, value: unknown) {
  if (element instanceof HTMLSelectElement && element.multiple && Array.isArray(value)) {
    const selected = new Set(value);
    for (const option of Array.from(element.options)) option.selected = selected.has(option.value);
  } else {
    const next = String(value ?? "");
    if ((element instanceof HTMLSelectElement || element.value !== next) &&
        !(element instanceof HTMLInputElement && element.type === "file" && next)) {
      element.value = next;
    }
  }
}

export function bindControl(element: Node, read: () => unknown, observe: (fn: () => void) => () => void) {
  const input = element instanceof HTMLInputElement;
  const select = element instanceof HTMLSelectElement;
  if ((!input && !select && !(element instanceof HTMLTextAreaElement)) || (input && element.type === "file")) {
    throw new Error("@bind requires a non-file input, textarea or select");
  }
  let target: Signal<any>;
  let composing = false;
  let initial: Signal<unknown> | undefined;
  const sync = (value: unknown) => {
    if (input && element.type === "checkbox") element.checked = !!value;
    else if (input && element.type === "radio") element.checked = element.value === String(value);
    else if (!composing) controlValue(element, select && element.multiple && !Array.isArray(value) ? [] : value);
  };
  const stop = observe(() => {
    // A failed expression must not leave a stale or non-signal write target.
    target = undefined;
    const next = read();
    if (!(next instanceof Signal) || !next.writable) {
      throw new Error("@bind expects a writable signal. Use @bind=\"name\" instead of name.value");
    }
    target = next;
    sync(target.value);
  });
  trackEffect(element, stop);
  if (select || (input && element.type === "radio")) {
    watchControl(element, () => { if (target) sync(target.peek()); });
  }
  const update = (event: Event) => {
    if (event.type === "compositionstart") {
      composing = true;
      initial = target;
    }
    if (event.type === "compositionend") {
      composing = false;
      const changed = initial !== target;
      initial = undefined;
      if (changed && target) return sync(target.peek());
    }
    if (!target || composing || (event as InputEvent).isComposing) return;
    if (input && element.type === "radio" && !element.checked) return;
    if (input && element.type === "checkbox") target.value = element.checked;
    else if (input && ["number", "range"].includes(element.type)) target.value = element.value === "" ? null : Number(element.value);
    else if (select && element.multiple) target.value = Array.from(element.selectedOptions, option => option.value);
    else target.value = element.value;
  };
  const events = select || (input && ["checkbox", "radio"].includes(element.type))
    ? ["change"] : ["input", "compositionstart", "compositionend"];
  for (const name of events) {
    element.addEventListener(name, update);
    trackEffect(element, () => element.removeEventListener(name, update));
  }
}
