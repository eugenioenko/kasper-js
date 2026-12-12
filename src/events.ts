import type { Component } from "./component";
import type { TemplateInterpreter } from "./interpreter";
import type { Transpiler } from "./transpiler";
import type { Attribute } from "./types/nodes";
import { CallbackScope } from "./scope";
import { bindingError } from "./diagnostics";
import { handleError, observeResult } from "./error-handler";
import { trackEffect } from "./dom-lifecycle";

// Literal key matching already covers aliases such as Up and Esc.
const KEY_MAP: Record<string, string[]> = {
  esc: ["Escape"], escape: ["Esc"], space: [" ", "Spacebar"],
  up: ["ArrowUp"], down: ["ArrowDown"], left: ["ArrowLeft"], right: ["ArrowRight"],
  del: ["Delete"], delete: ["Del"], ins: ["Insert"],
  dot: ["."], comma: [","], slash: ["/"], backslash: ["\\"],
  plus: ["+"], minus: ["-"], equal: ["="],
};

const system = ["ctrl", "shift", "alt", "meta"] as const;

// Parse modifiers once per template attribute. Only the returned listener
// installer receives a concrete node, its scope and rendering context.
export function eventBinding(attr: Attribute) {
  const [name, ...flags] = attr.name.slice(4).split(".");
  // Consume known flags, leaving just the accepted key names.
  const keys = new Set(flags.map(m => m.toLowerCase()));
  const capture = keys.delete("capture");
  const once = keys.delete("once");
  const prevent = keys.delete("prevent");
  const stop = keys.delete("stop");
  const passive = keys.delete("passive");
  const required = system.filter(m => keys.delete(m)).map(m => `${m}Key` as const);
  const names = [...keys];

  return (element: Node, interpreter: TemplateInterpreter, renderer: Transpiler) => {
    const owner = interpreter.scope;
    const instance = owner.get("$instance");
    const remove = () => Node.prototype.removeEventListener.call(element, name, listener, capture);

    function listener(event: Event & Partial<KeyboardEvent>) {
      if (names.length && !names.some(key =>
        key === event.key?.toLowerCase() || KEY_MAP[key]?.includes?.(event.key)
      )) return;
      for (const key of required) if (!event[key]) return;

      // Native once would consume the listener on the first unmatched key.
      // Remove before dispatch so a synchronous nested event cannot re-enter.
      if (once) remove();
      if (prevent) event.preventDefault();
      if (stop) event.stopPropagation();
      const listenerScope = new CallbackScope(owner);
      listenerScope.values.$event = event;
      const report = reportEvent.bind(null, renderer, instance, attr);
      try {
        interpreter.execute(attr.value, listenerScope, false, result => observeResult(result, instance, report));
      } catch (error) {
        report(error);
      }
    }

    element.addEventListener(name, listener, {
      capture: capture,
      passive: passive,
      signal: instance?.$abortController?.signal,
    });
    trackEffect(element, remove);
  };
}

// Bind only the diagnostic context. An inlined closure can keep the
// listener (including a removed row and its DOM node) until settlement.
function reportEvent(renderer: Transpiler, instance: Component, attr: Attribute, error: unknown) {
  handleError(bindingError(error, instance, attr, renderer.mode), "event", instance);
}
