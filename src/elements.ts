import type { Component, ComponentClass, ComponentRegistry } from "./component";
import { bootstrap } from "./kasper";
import { signal, type Signal } from "./signal";

export interface ElementOptions {
  attributes?: readonly string[];
  registry?: ComponentRegistry;
  mode?: "development" | "production";
}

/** Adapt a component to the native Custom Elements registry in a browser. */
export function kasperElement(component: ComponentClass, options: ElementOptions = {}): typeof HTMLElement {
  const names = [...new Set(options.attributes ?? [])];
  return class extends HTMLElement {
    static observedAttributes = names;
    private app?: Component;
    private inputs: Record<string, Signal<string | null>> = Object.create(null);

    connectedCallback() {
      if (this.app || !this.isConnected) return;
      for (const name of names) this.inputs[name] = signal(this.getAttribute(name));
      this.app = bootstrap({
        root: this,
        entry: "kasper",
        registry: { ...options.registry, kasper: { component: component } },
        args: this.inputs,
        mode: options.mode,
      });
    }

    attributeChangedCallback(name: string, _oldValue: string | null, value: string | null) {
      if (this.inputs[name]) this.inputs[name].value = value;
    }

    disconnectedCallback() {
      // A synchronous DOM move also triggers disconnect and reconnect.
      queueMicrotask(() => {
        if (this.isConnected || !this.app) return;
        const app = this.app;
        this.app = undefined;
        this.inputs = Object.create(null);
        app.transpiler?.destroy(this);
        this.replaceChildren();
      });
    }
  };
}
