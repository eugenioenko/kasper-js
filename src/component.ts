import { observeResult, handleError } from "./error-handler";
import { createResource } from "./resource";
import { batch, signal, Signal, effect as rawEffect, computed as rawComputed, untracked } from "./signal";
import { Transpiler } from "./transpiler";
import { KNode } from "./types/nodes";

type Watcher<T> = (newValue: T, oldValue: T) => void;

function reportWatcher(owner: Component, error: unknown) {
  untracked(() => handleError(error, "watcher", owner));
}

// Shared signals can be written by another application. Report failures to
// the observer's owner, including rejections after the initiating event ends.
function ownedCallback<Args extends unknown[]>(owner: Component, fn: (...args: Args) => unknown) {
  const report = reportWatcher.bind(null, owner);
  return (...args: Args) => {
    try {
      const result = fn(...args);
      if (result) untracked(() => observeResult(result, owner, report));
    } catch (error) {
      bindingFailed(error);
      report(error);
    }
  };
}

// Most props are snapshots. Only reused hosts with component-owned
// observers need to track replacement of individual argument values.
export const keyedArgs = /* @__PURE__ */ new WeakSet<object>();
function lifetime(owner: Component) {
  const args = owner.args;
  if (keyedArgs.delete(args)) {
    for (const key of Object.keys(args)) {
      const slot = signal(args[key]);
      Object.defineProperty(args, key, {
        get: () => slot.value,
        set: value => { slot.value = value; },
      });
    }
  }
  return { signal: owner.$abortController.signal };
}

// A keyed subtree shares one signal batch so forwarded props and computed
// parents settle together. Only unhandled errors need a final owner lookup.
let failures: Map<unknown, Component | null> | undefined;

export function bindingFailed(error: unknown) {
  failures?.set(error, null);
}

export function refreshComponent(owner: Component, refresh: () => void) {
  if (failures) return refresh();
  failures = new Map();
  try { batch(refresh); }
  catch (error) {
    const source = failures.get(error);
    if (source !== null) handleError(error, "render", source ?? owner);
  } finally {
    failures = undefined;
  }
}

interface ComponentArgs<TArgs extends Record<string, any> = Record<string, any>> {
  args: TArgs;
  $abortController?: AbortController;
  ref?: Node;
  transpiler?: Transpiler;
}

export class Component<TArgs extends Record<string, any> = Record<string, any>> {
  static template?: string;
  args: TArgs = {} as TArgs;
  ref?: Node;
  transpiler?: Transpiler;
  $abortController: AbortController;
  $render?: () => void;

  constructor(props?: ComponentArgs<TArgs>) {
    this.$abortController = props?.$abortController ?? new AbortController();
    if (!props) {
      this.args = {} as TArgs;
      return;
    }
    if (props.args) {
      this.args = props.args;
    }
    if (props.ref) {
      this.ref = props.ref;
      const scope = (this.constructor as any).$scope;
      if (scope !== undefined && this.ref instanceof Element) this.ref.setAttribute("data-k-scope", scope);
    }
    if (props.transpiler) {
      this.transpiler = props.transpiler;
    }
  }

  /**
   * Creates a reactive effect tied to the component's lifecycle.
   * Runs immediately and re-runs when any signal dependency changes.
   */
  effect(fn: () => void): void {
    rawEffect(ownedCallback(this, fn), lifetime(this));
  }

  /**
   * Watches a specific signal for changes.
   * Does NOT run immediately.
   */
  watch<T>(sig: Signal<T>, fn: Watcher<T>): void {
    sig.onChange(ownedCallback(this, fn), { signal: this.$abortController.signal });
  }

  /**
   * Creates a computed signal tied to the component's lifecycle.
   * The internal effect is automatically cleaned up when the component is destroyed.
   */
  computed<T>(fn: () => T): Signal<T> {
    return rawComputed(() => {
      try { return fn(); }
      catch (error) {
        if (failures && !failures.has(error)) failures.set(error, this);
        throw error;
      }
    }, lifetime(this));
  }

  resource<T>(load: (abort: AbortSignal) => PromiseLike<T> | T) {
    return createResource(load, lifetime(this), this);
  }

  onMount() { }
  onRender() { }
  onChanges() { }
  onDestroy() { }
  onError?(error: Error, phase: string): void;

  render() {
    this.$render?.();
  }
}

export type KasperEntity = Component | Record<string, any> | null | undefined;

export type ComponentClass = { new(args?: ComponentArgs<any>): Component };
export interface ComponentRegistry {
  [tagName: string]: {
    component: ComponentClass | (() => Promise<ComponentClass>);
    nodes?: KNode[];
    lazy?: boolean;
    fallback?: ComponentClass;
  };
}
