import type { Component } from "./component";
import type { Boundary } from "./boundary";
import { handleError } from "./error-handler";

type Binding = (() => void) & { run?: () => void };
export interface BoundNode extends Node {
  $kasperEffects?: Binding[];
  $kasperRefresh?: () => void;
  $kasperEnd?: Comment;
  $kasperInstance?: Component;
}

export function trackEffect(node: BoundNode, stop: Binding) {
  (node.$kasperEffects ??= []).push(stop);
}

export function trackBoundary(boundary: Boundary, stop: Binding) {
  // Key reuse must re-collect dependencies in the new row's scope.
  const start: BoundNode = boundary.start;
  start.$kasperRefresh = stop.run;
  start.$kasperEnd = boundary.end;
  trackEffect(start, () => {
    boundary.disposed = true;
    stop();
  });
}

export function refreshNode(node: BoundNode) {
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
    instance.onDestroy?.();
  } catch (error) {
    handleError(error, "render", instance);
  } finally {
    instance.$abortController?.abort();
  }
}

export function destroyNode(node: BoundNode) {
  // Hooks may remove their own host or siblings from a live NodeList.
  const children = node.firstChild && Array.from(node.childNodes);
  destroyInstance(node);
  const effects = node.$kasperEffects;
  if (effects) {
    delete node.$kasperEffects;
    for (const stop of effects) stop();
  }
  if (node.$kasperRefresh) delete node.$kasperRefresh;
  if (node.$kasperEnd) delete node.$kasperEnd;
  children?.forEach(destroyNode);
}
