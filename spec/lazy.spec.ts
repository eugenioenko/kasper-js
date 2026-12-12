import { describe, it, expect, vi } from "vitest";
import { Component, nextTick, signal, transpile, type ComponentClass, type ComponentRegistry } from "../src";

function mount(entry: ComponentRegistry[string], html = "<x-lazy/>", scope = {}) {
  const root = document.createElement("div");
  transpile(html, scope, root, { "x-lazy": entry });
  return root;
}

class Loaded extends Component {
  static template = "<b>{{args.label ?? 'done'}}</b><slot/>";
}

describe("Lazy loading", () => {
  it("shares the import, then renders eagerly with arguments and slots", async () => {
    const count = signal(1);
    class Skeleton extends Component {
      static template = "{{count.value}}<slot/>";
      count = count;
      onMount() { count.value++; }
    }
    const component = vi.fn(async () => Loaded);
    const entry = { component, lazy: true, fallback: Skeleton };
    const root = mount(entry, '<x-lazy @:label="title">!</x-lazy><x-lazy/>', { title: "hello" });
    expect(root.textContent).toBe("3!3");
    await nextTick();
    expect(root.textContent).toBe("hello!done");
    expect(mount(entry).textContent).toBe("done");
    expect(component).toHaveBeenCalledOnce();
  });

  it("does not mount after a fallback or a constructor removes the host", async () => {
    const mounted = vi.fn(), changed = vi.fn();
    const source = signal(0);
    let root = document.createElement("div");
    const clear = () => transpile("", {}, root);
    class Fallback extends Component { onMount() { clear(); } }
    class Real extends Component {
      constructor(props: any) {
        super(props);
        this.watch(source, changed);
        clear();
      }
      onMount() { mounted(); }
    }
    for (const fallback of [Fallback, undefined]) {
      root = document.createElement("div");
      transpile("<x-lazy/>", {}, root, { "x-lazy": { component: async () => Real, lazy: true, fallback } });
      await nextTick();
    }
    source.value++;
    expect(mounted).not.toHaveBeenCalled();
    expect(changed).not.toHaveBeenCalled();
  });

  it("keeps a retry started by the first host when a shared import fails", async () => {
    let retry!: HTMLElement;
    const component = vi.fn<() => Promise<ComponentClass>>()
      .mockRejectedValueOnce(Error("offline"))
      .mockReturnValue(new Promise(() => {}));
    const entry = { component, lazy: true };
    const onError = vi.fn(() => { retry ??= mount(entry); });
    mount(entry, "<x-lazy/><x-lazy/>", { onError });
    await nextTick();
    await nextTick();
    expect(onError).toHaveBeenCalledTimes(2);
    mount(entry);
    expect(component).toHaveBeenCalledTimes(2);
  });

  it("retries all failed rows when the first error refreshes a shared list", async () => {
    const rows = signal([1, 2]);
    const component = vi.fn(async () => Loaded).mockRejectedValueOnce(Error("offline"));
    const root = mount({ component, lazy: true }, '<x-lazy @each="r of rows.value" @key="r"/>',
      { rows, onError: vi.fn().mockImplementationOnce(() => { rows.value = [1, 2]; }) });
    await nextTick();
    await nextTick();
    expect(root.textContent).toBe("donedone");
    expect(component).toHaveBeenCalledTimes(2);
  });

  it.each(["load", "mount"])("retries a failed %s on the next keyed update", async failure => {
    class Row extends Loaded {
      onMount() { if (!this.args.label) throw Error("empty"); }
    }
    const rows = signal([""]);
    const onError = vi.fn();
    const component = vi.fn(async () => Row);
    if (failure === "load") component.mockRejectedValueOnce(Error("offline"));
    const root = mount({ component, lazy: true, fallback: Loaded },
      '<x-lazy @each="r of rows.value" @key="1" @:label="r"/>' +
      '<void @each="r of rows.value" @key="1"><x-lazy @:label="r"/></void>' +
      '<void @each="r of rows.value" @key="1"><div @if="true"><x-lazy @:label="r"/></div></void>', { rows, onError });
    await nextTick();
    expect(onError).toHaveBeenCalledTimes(3);
    rows.value = ["ok"];
    await nextTick();
    expect(root.textContent).toBe("okokok");
  });
});
