import type { RenderParent } from "./boundary";
import { descriptor } from "./utils";
import { abortOwner } from "./abort";
import { publish } from "./owned-updates";
import type { Component } from "./component";
import { runTask } from "./error-handler";

// An independently mounted app owns its children. The enclosing keyed row
// still owns any bindings it installed on the host itself.
export const mounts = new WeakMap<RenderParent, object>();

export type Binding = (() => void) & { run?: () => void };
interface Bindings {
  $kasperEffects?: Binding[] | null;
  $kasperRefresh?: () => void;
  $kasperEnd?: Comment;
  $kasperInstance?: Component;
}

const form = /* @__PURE__ */ Symbol.for("kasper.bindings");
const nodeName = /* @__PURE__ */ native("nodeName");
export interface BoundNode extends Node, Bindings {
  [form]?: Bindings;
}

// A named control can hide even an own property on its form. Only forms
// need a separate record. Share its key with hot reload and other copies.
export function bindingsFor(node: BoundNode): Bindings {
  if (nodeName(node) !== "FORM") return node;
  if (!node[form]) {
    // Reuse an earlier runtime's bindings. When it tears down a newer
    // form it can invoke this one disposer without retaining its owner.
    if (node.$kasperEffects === null || Array.isArray(node.$kasperEffects) || node.$kasperInstance?.ref === node) return node;
    node[form] = {};
    if (!node.$kasperEffects) node.$kasperEffects = [() => destroyNode(node)];
  }
  return node[form];
}

// A form control named after a DOM property shadows the native getter.
function native<K extends keyof Node>(key: K) {
  let get: () => Node[K];
  return (node: Node): Node[K] => (get ??= descriptor(Node.prototype, key).get).call(node);
}

export const nextSibling = /* @__PURE__ */ native("nextSibling");
export const firstChild = /* @__PURE__ */ native("firstChild");
export const parentNode = /* @__PURE__ */ native("parentNode");
const lastChild = /* @__PURE__ */ native("lastChild");
const previousSibling = /* @__PURE__ */ native("previousSibling");
export const childNodes = /* @__PURE__ */ native("childNodes");

export function trackEffect(node: BoundNode, stop: Binding) {
  // Initial evaluation can synchronously replace the containing app.
  const bindings = bindingsFor(node);
  const effects = bindings.$kasperEffects;
  if (effects === null) return stop();
  if (effects) effects.push(stop);
  else bindings.$kasperEffects = [stop];
}

export function refreshNode(node: BoundNode, bindings = bindingsFor(node)) {
  if (bindings.$kasperInstance && bindings.$kasperRefresh) {
    publish(bindings.$kasperInstance, "render", () => refreshBindings(node, bindings));
  } else refreshBindings(node, bindings);
}

function refreshBindings(node: BoundNode, bindings: Bindings) {
  bindings.$kasperRefresh?.();
  bindings.$kasperEffects?.forEach(stop => stop.run?.());
  if (!mounts.has(node)) refreshChildren(firstChild(node));
}

export function refreshChildren(child: BoundNode | null, end?: Node) {
  while (child && child !== end) {
    // The structural effect refreshes its own range. Visiting it here too
    // would run bindings with stale loop variables before reconciliation.
    const bindings = bindingsFor(child);
    const next = nextSibling(bindings.$kasperEnd ?? child);
    refreshNode(child, bindings);
    child = next;
  }
}

export function destroyInstance(node: BoundNode, bindings = bindingsFor(node)) {
  const instance = bindings.$kasperInstance;
  if (!instance) return;
  delete bindings.$kasperInstance;
  instance.$render = undefined;
  try {
    runTask(instance, "onDestroy");
  } finally {
    abortOwner(instance.$abortController);
  }
}

// Named form controls can shadow methods on their parent.
export function detach(node: Node, expected?: Node) {
  const parent = parentNode(node);
  if (parent && (expected === undefined || parent === expected)) Node.prototype.removeChild.call(parent, node);
}

export function removeNode(node: Node) {
  destroyNode(node);
  detach(node);
}

// Keep disposed nodes reserved through every sibling hook. A caller can
// explicitly reuse the container again once this teardown has finished.
export const retiring: Node[] = [];

// Snapshot siblings before any hook can mutate the live NodeList. Stack
// them in reverse so disposal visits each subtree in document order.
function pushNodes(stack: BoundNode[], nodes: ArrayLike<BoundNode>) {
  for (let i = nodes.length; i;) stack.push(nodes[--i]);
}

export function destroyNodes(nodes: ArrayLike<BoundNode>) {
  const start = retiring.length;
  const stack: BoundNode[] = [];
  pushNodes(stack, nodes);
  try {
    while (stack.length) {
      const node = stack.pop()!;
      retiring.push(node);
      const bindings = bindingsFor(node);
      const effects = bindings.$kasperEffects;
      // A legacy runtime clears the string marker when it reclaims a form.
      // In that case its new descendants still need a visit.
      if (effects === null && node.$kasperEffects !== undefined) continue;
      bindings.$kasperEffects = null;
      // Named controls can silently mask a successful write. Keep the symbol.
      if (bindings !== node) Reflect.set(node, "$kasperEffects", null);
      // Snapshot descendants before invoking hooks, without materializing a
      // live NodeList for each element in the retiring subtree.
      for (let child = lastChild(node); child; child = previousSibling(child)) stack.push(child);
      destroyInstance(node, bindings);
      if (effects) for (const stop of effects) stop();
      if (bindings.$kasperRefresh) delete bindings.$kasperRefresh;
      if (bindings.$kasperEnd) delete bindings.$kasperEnd;
    }
  } finally {
    retiring.length = start;
  }
}

export function destroyChildren(container: Element) {
  destroyNodes(childNodes(container));
}

export function destroyNode(node: BoundNode) {
  destroyNodes([node]);
}

// Keep DocumentFragment and ShadowRoot methods on their own receiver.
export function parentMethods(node: Node) {
  return ("tagName" in node ? Element.prototype : node) as ParentNode & {
    moveBefore?(child: Node, before: Node | null): void;
  };
}

export function replaceChildren(container: Element, ...nodes: Node[]) {
  parentMethods(container).replaceChildren.apply(container, nodes);
}
