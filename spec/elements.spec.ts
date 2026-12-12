import { expect, it, vi } from "vitest";
import { Component, kasperElement, nextTick, type Signal } from "../src";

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
