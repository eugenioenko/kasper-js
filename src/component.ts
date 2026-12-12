import { handleError } from "./error-handler";
import { createResource } from "./resource";
import { Signal, effect as rawEffect, computed as rawComputed, untracked } from "./signal";
import { Transpiler } from "./transpiler";
import { KNode } from "./types/nodes";

type Watcher<T> = (newValue: T, oldValue: T) => void;

// Shared signals can be written by another application. Report failures to
// the observer's owner, including rejections after the initiating event ends.
function ownedCallback<Args extends unknown[]>(owner: Component, fn: (...args: Args) => unknown) {
  const report = (error: unknown) => untracked(() => handleError(error, "watcher", owner));
  return (...args: Args) => {
    try {
      const result = fn(...args);
      if (typeof (result as PromiseLike<unknown>)?.then === "function") Promise.resolve(result).catch(report);
    } catch (error) {
      report(error);
    }
  };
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
    rawEffect(ownedCallback(this, fn), { signal: this.$abortController.signal });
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
    return rawComputed(fn, { signal: this.$abortController.signal });
  }

  resource<T>(load: (abort: AbortSignal) => PromiseLike<T> | T) {
    return createResource(load, { signal: this.$abortController.signal }, this);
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
