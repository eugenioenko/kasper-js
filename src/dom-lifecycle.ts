import { abortOwner } from "./abort";
import { refreshComponent, type Component } from "./component";
import { runTask } from "./error-handler";

export type Binding = (() => void) & { run?: () => void };
export interface BoundNode extends Node {
  $kasperEffects?: Binding[] | null;
  $kasperRefresh?: () => void;
  $kasperEnd?: Comment;
  $kasperInstance?: Component;
}

// A form control named after a DOM property shadows the native getter.
function native<K extends keyof Node>(key: K) {
  let get: () => Node[K];
  return (node: Node): Node[K] => (get ??= Object.getOwnPropertyDescriptor(Node.prototype, key).get).call(node);
}

export const nextSibling = /* @__PURE__ */ native("nextSibling");
export const firstChild = /* @__PURE__ */ native("firstChild");
export const parentNode = /* @__PURE__ */ native("parentNode");
export const childNodes = /* @__PURE__ */ native("childNodes");

export function trackEffect(node: BoundNode, stop: Binding) {
  // Initial evaluation can synchronously replace the containing app.
  const effects = node.$kasperEffects;
  if (effects === null) return stop();
  if (effects) effects.push(stop);
  else node.$kasperEffects = [stop];
}

export function refreshNode(node: BoundNode) {
  if (node.$kasperInstance && node.$kasperRefresh) {
    refreshComponent(node.$kasperInstance, () => refreshBindings(node));
  } else refreshBindings(node);
}

function refreshBindings(node: BoundNode) {
  node.$kasperRefresh?.();
  node.$kasperEffects?.forEach(stop => stop.run?.());
  refreshChildren(firstChild(node));
}

export function refreshChildren(child: BoundNode | null, end?: Node) {
  while (child && child !== end) {
    // The structural effect refreshes its own range. Visiting it here too
    // would run bindings with stale loop variables before reconciliation.
    const next = nextSibling(child.$kasperEnd ?? child);
    refreshNode(child);
    child = next;
  }
}

export function destroyInstance(node: BoundNode) {
  const instance = node.$kasperInstance;
  if (!instance) return;
  delete node.$kasperInstance;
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

export function destroyNode(node: BoundNode) {
  const effects = node.$kasperEffects;
  if (effects === null) return;
  node.$kasperEffects = null;
  // Hooks may remove their own host or siblings from a live NodeList.
  const children = firstChild(node) && Array.from(childNodes(node));
  destroyInstance(node);
  if (effects) for (const stop of effects) stop();
  if (node.$kasperRefresh) delete node.$kasperRefresh;
  if (node.$kasperEnd) delete node.$kasperEnd;
  // V8 can retain a forEach receiver in the stack of an abort reason.
  if (children) for (const child of children) destroyNode(child);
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
