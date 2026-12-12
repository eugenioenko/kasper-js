import type { Component, ComponentClass, ComponentRegistry } from "./component";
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
    private mounting = false;
    private inputs: Record<string, Signal<string | null>> = Object.create(null);

    connectedCallback() {
      if (this.mounting || !this.isConnected) return;
      if (retiring.includes(this)) return queueMicrotask(() => this.connectedCallback());
      // An enclosing app can tear down our host before disconnect settles.
      if (this.app && !this.app.$abortController.signal.aborted) return;
      this.mounting = true;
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
        this.mounting = false;
      }
    }

    attributeChangedCallback(name: string, _oldValue: string | null, value: string | null) {
      if (this.inputs[name]) this.inputs[name].value = value;
    }

    disconnectedCallback() {
      // A synchronous DOM move also triggers disconnect and reconnect.
      const previous = this.app;
      queueMicrotask(() => {
        const app = this.app;
        if (!app) return;
        if (this.isConnected) {
          if (app === previous && app.$abortController.signal.aborted) this.connectedCallback();
          return;
        }
        this.app = undefined;
        this.inputs = Object.create(null);
        app.transpiler?.destroy(this);
        // A destroy hook may have reconnected and mounted a successor.
        if (!this.app) this.replaceChildren();
      });
    }
  };
}
