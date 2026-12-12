import { trackEffect } from "./dom-lifecycle";

const KEY_MAP: Record<string, string[]> = {
  esc: ["Escape", "Esc"],
  escape: ["Escape", "Esc"],
  space: [" ", "Spacebar"],
  up: ["ArrowUp", "Up"],
  down: ["ArrowDown", "Down"],
  left: ["ArrowLeft", "Left"],
  right: ["ArrowRight", "Right"],
  del: ["Delete", "Del"],
  delete: ["Delete", "Del"],
  ins: ["Insert"],
  dot: ["."],
  comma: [","],
  slash: ["/"],
  backslash: ["\\"],
  plus: ["+"],
  minus: ["-"],
  equal: ["="],
};

const controls = ["prevent", "stop", "once", "passive", "capture", "ctrl", "shift", "alt", "meta"];

export function bindEvent(
  element: Node,
  directive: string,
  signal: AbortSignal | undefined,
  dispatch: (event: Event) => void
) {
  const [name, ...flags] = directive.slice(4).split(".");
  const modifiers = flags.map(m => m.toLowerCase());
  const capture = modifiers.includes("capture");
  const keys = modifiers.filter(m => !controls.includes(m));
  const remove = () => Node.prototype.removeEventListener.call(element, name, listener, capture);

  function listener(event: Event & Partial<KeyboardEvent>) {
    if (keys.length && !keys.some(key =>
      key === event.key?.toLowerCase() || KEY_MAP[key]?.includes?.(event.key)
    )) return;
    if (modifiers.includes("ctrl") && !event.ctrlKey) return;
    if (modifiers.includes("shift") && !event.shiftKey) return;
    if (modifiers.includes("alt") && !event.altKey) return;
    if (modifiers.includes("meta") && !event.metaKey) return;

    // Native once would consume the listener on the first unmatched key.
    // Remove before dispatch so a synchronous nested event cannot re-enter.
    if (modifiers.includes("once")) remove();
    if (modifiers.includes("prevent")) event.preventDefault();
    if (modifiers.includes("stop")) event.stopPropagation();
    dispatch(event);
  }

  element.addEventListener(name, listener, {
    capture: capture,
    passive: modifiers.includes("passive"),
    signal: signal,
  });
  trackEffect(element, remove);
}
