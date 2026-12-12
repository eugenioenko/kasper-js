import type { Component, ComponentClass, ComponentRegistry } from "./component";
import { clear } from "./mount";
import { retiring } from "./dom-lifecycle";
import { bootstrap } from "./kasper";
import { signal, type Signal } from "./signal";

export interface ElementOptions {
  attributes?: readonly string[];
  registry?: ComponentRegistry;
  mode?: "development" | "production";
}

/** Adapt a component to the native Custom Elements registry in a browser. */
export function kasperElement(component: ComponentClass, options: ElementOptions = {}): typeof HTMLElement {
  const names = [...new Set(options.attributes)];
  return class extends HTMLElement {
    static observedAttributes = names;
    private app?: Component;
    private retrying?: boolean;
    private inputs?: Record<string, Signal<string | null>>;

    connectedCallback() {
      if (!this.isConnected) return;
      // An enclosing app can tear down our host before disconnect settles.
      // An input map with no app means setup or teardown is in progress.
      if (this.inputs && !this.app?.$abortController.signal.aborted) return;
      if (retiring.includes(this)) return queueMicrotask(() => this.connectedCallback());
      this.app = undefined;
      this.inputs = Object.create(null);
      try {
        for (const name of names) this.inputs[name] = signal(this.getAttribute(name));
        this.app = bootstrap({
          root: this,
          entry: "kasper",
          registry: { ...options.registry, kasper: { component: component } },
          args: this.inputs,
          mode: options.mode,
        });
      } finally {
        if (!this.app) this.inputs = undefined;
      }
    }

    attributeChangedCallback(name: string, _oldValue: string | null, value: string | null) {
      const input = this.inputs?.[name];
      if (input) input.value = value;
    }

    disconnectedCallback() {
      // A synchronous DOM move also triggers disconnect and reconnect.
      // Inputs exist before bootstrap returns, even during onMount.
      // A retry that retires itself again must not loop in microtasks.
      const previous = this.inputs;
      const retry = !this.retrying;
      queueMicrotask(() => {
        const app = this.app;
        if (!app || previous !== this.inputs) return;
        if (!this.isConnected) {
          // Disconnect attribute writers before teardown. A synchronous move
          // from onDestroy will be handled by the same retry below.
          this.app = undefined;
          this.inputs = Object.create(null);
          try {
            if (!clear(app.transpiler, this)) return;
          } finally { this.inputs = undefined; }
        }
        if (retry && this.isConnected && app.$abortController.signal.aborted) {
          this.retrying = true;
          try { this.connectedCallback(); } finally { this.retrying = false; }
        }
      });
    }
  };
}
