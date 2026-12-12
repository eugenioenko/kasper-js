import type { Component } from "./component";
import type { Scope } from "./scope";
import type { Boundary } from "./boundary";
import { handleError } from "./error-handler";

type Binding = (() => void) & { run?: () => void };
export interface BoundNode extends Node {
  $kasperEffects?: Binding[];
  $kasperRefresh?: () => void;
  $kasperScope?: Scope;
  $kasperInstance?: Component;
}

export function trackEffect(node: BoundNode, stop: Binding) {
  (node.$kasperEffects ??= []).push(stop);
}

export function trackBoundary(boundary: Boundary, stop: Binding) {
  // Key reuse must re-collect dependencies in the new row's scope.
  const start: BoundNode = boundary.start;
  start.$kasperRefresh = stop.run;
  trackEffect(start, () => {
    boundary.disposed = true;
    stop();
  });
}

export function refreshNode(node: BoundNode) {
  node.$kasperRefresh?.();
  node.$kasperEffects?.forEach(stop => stop.run?.());
  node.childNodes.forEach(refreshNode);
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
  delete node.$kasperRefresh;
  delete node.$kasperScope;
  children?.forEach(destroyNode);
}
