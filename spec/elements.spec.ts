import { expect, it, vi } from "vitest";
import { Component, kasperElement, nextTick, transpile, type Signal } from "../src";

it("isolates instances, handles attribute removal and disposes on disconnect", async () => {
  const destroy = vi.fn();
  class Label extends Component<{ label: Signal<string | null> }> {
    static template = "<strong>{{args.label.value ?? 'empty'}}</strong>";
    onDestroy() { destroy(); }
  }
  customElements.define("test-label", kasperElement(Label, { attributes: ["label"] }));
  const a = document.createElement("test-label");
  const b = document.createElement("test-label");
  a.setAttribute("label", "first");
  document.body.append(a, b);
  expect(a.textContent).toBe("first");
  b.setAttribute("label", "second");
  a.removeAttribute("label");
  await nextTick();
  expect([a.textContent, b.textContent]).toEqual(["empty", "second"]);
  const original = a.firstChild;
  document.body.append(a);
  await nextTick();
  expect(a.firstChild).toBe(original);
  expect(destroy).not.toHaveBeenCalled();
  a.remove();
  await nextTick();
  expect(a.childNodes.length).toBe(0);
  expect(destroy).toHaveBeenCalledOnce();
  a.setAttribute("label", "again");
  document.body.append(a);
  expect(a.textContent).toBe("again");
  expect(a.firstChild).not.toBe(original);
  a.remove();
  b.remove();
  await nextTick();
  expect(destroy).toHaveBeenCalledTimes(3);
});

it("remounts after outer teardown and preserves a destroy-hook reconnection", async () => {
  let reconnect = false, mounts = 0;
  class Widget extends Component {
    static template = "<b>{{args.label.value}}</b>";
    onMount() { mounts++; }
    onDestroy() {
      if (reconnect) document.body.append(this.ref.parentNode);
    }
  }
  customElements.define("test-reconnect", kasperElement(Widget, { attributes: ["label"] }));
  const root = document.body.appendChild(document.createElement("div"));
  transpile('<test-reconnect label="first"/>', {}, root);
  const el = root.firstElementChild!;
  transpile("<p/>", {}, root);
  document.body.append(el);
  el.setAttribute("label", "second");
  await nextTick();
  expect([el.textContent, mounts]).toEqual(["second", 2]);
  reconnect = true;
  el.remove();
  await nextTick();
  expect([el.textContent, mounts]).toEqual(["second", 3]);
  reconnect = false;
  el.remove();
  root.remove();
  await nextTick();
});

it("recovers a custom element moved out of a retiring app during its own mount", async () => {
  const root = document.body.appendChild(document.createElement("div"));
  class Widget extends Component {
    static template = "{{args.label.value}}";
    onMount() {
      const host = this.ref.parentNode;
      if (host.parentNode !== root) return;
      transpile("", {}, root);
      document.body.append(host);
    }
  }
  customElements.define("test-moving", kasperElement(Widget, { attributes: ["label"] }));
  transpile('<test-moving label="first"/>', {}, root);
  await nextTick();
  const el = document.querySelector("test-moving")!;
  el.setAttribute("label", "second");
  await nextTick();
  expect(el.textContent).toBe("second");
  el.remove();
  root.remove();
  await nextTick();
});
