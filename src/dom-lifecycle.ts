import { abortOwner } from "./abort";
import { refreshComponent, type Component } from "./component";
import type { Boundary } from "./boundary";
import { observeResult, handleError } from "./error-handler";

type Binding = (() => void) & { run?: () => void };
export interface BoundNode extends Node {
  $kasperEffects?: Binding[] | null;
  $kasperRefresh?: () => void;
  $kasperEnd?: Comment;
  $kasperInstance?: Component;
}

export function trackEffect(node: BoundNode, stop: Binding) {
  // Initial evaluation can synchronously replace the containing app.
  if (node.$kasperEffects === null) return stop();
  (node.$kasperEffects ??= []).push(stop);
}

export function trackBoundary(boundary: Boundary, setup: () => Binding) {
  // A child mount can synchronously tear down the list before setup returns.
  const start: BoundNode = boundary.start;
  let stop: Binding | undefined = undefined;
  trackEffect(start, () => {
    boundary.disposed = true;
    stop?.();
  });
  stop = setup();
  if (boundary.disposed) return stop();
  start.$kasperRefresh = stop.run;
  start.$kasperEnd = boundary.end;
}

export function refreshNode(node: BoundNode) {
  if (node.$kasperInstance && node.$kasperRefresh) {
    refreshComponent(node.$kasperInstance, () => refreshBindings(node));
  } else refreshBindings(node);
}

function refreshBindings(node: BoundNode) {
  node.$kasperRefresh?.();
  node.$kasperEffects?.forEach(stop => stop.run?.());
  if (node.firstChild) refreshChildren(node.firstChild);
}

export function refreshChildren(child: BoundNode | null, end?: Node) {
  while (child && child !== end) {
    // The structural effect refreshes its own range. Visiting it here too
    // would run bindings with stale loop variables before reconciliation.
    const next = (child.$kasperEnd ?? child).nextSibling;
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
    observeResult(instance.onDestroy?.(), instance);
  } catch (error) {
    handleError(error, "render", instance);
  } finally {
    abortOwner(instance.$abortController);
  }
}

// Named form controls can shadow methods on their parent.
export function detach(node: Node) {
  const parent = node.parentNode;
  if (parent) Node.prototype.removeChild.call(parent, node);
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
  const children = node.firstChild && Array.from(node.childNodes);
  destroyInstance(node);
  if (effects) for (const stop of effects) stop();
  if (node.$kasperRefresh) delete node.$kasperRefresh;
  if (node.$kasperEnd) delete node.$kasperEnd;
  // V8 can retain a forEach receiver in the stack of an abort reason.
  if (children) for (const child of children) destroyNode(child);
}
