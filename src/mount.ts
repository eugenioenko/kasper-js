import type { Transpiler } from "./transpiler";
import type { RenderParent } from "./boundary";
import { type BoundNode, retiring, destroyChildren, bindingsFor, replaceChildren, destroyInstance } from "./dom-lifecycle";

// Different apps can synchronously claim the same root during construction
// or teardown. Only the latest mount may replace its children.
export const mounts = new WeakMap<RenderParent, object>();

export function claim(container: BoundNode) {
  if (retiring.includes(container)) return;
  if (container.$kasperEffects === null) delete container.$kasperEffects;
  const bindings = bindingsFor(container);
  if (bindings.$kasperEffects === null) delete bindings.$kasperEffects;
  const token = {};
  mounts.set(container, token);
  return token;
}

// Hooks can synchronously claim the live parent while children retire.
// Only clear the DOM if the same mount still owns it after teardown.
export function clear(renderer: Transpiler | undefined, container: Element, signal?: AbortSignal, release = false) {
  const mount = mounts.get(container);
  const owned = () => mounts.get(container) === mount && !signal?.aborted;
  if (release) destroyInstance(container);
  if (owned()) {
    if (renderer) renderer.destroy(container);
    else destroyChildren(container);
  }
  if (owned()) replaceChildren(container);
  return owned();
}
