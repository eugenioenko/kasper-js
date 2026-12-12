import { expect, it, vi } from "vitest";
import { App, batch, Component, type ComponentClass, lazy, nextTick, signal, transpile } from "../src";

it("makes refs available on mount and releases previous apps on replacement", () => {
  const root = document.body.appendChild(document.createElement("div"));
  const mounted: boolean[] = [];
  const destroyed = vi.fn();
  class Child extends Component {
    static template = '<input @ref="field" />';
    field!: HTMLInputElement;
    onMount() { mounted.push(this.field?.isConnected); }
    onDestroy() { destroyed(); }
  }
  class Parent extends Child {
    static template = '<input @ref="field" /><x-child />';
  }
  const config = { root, registry: { "kasper-app": { component: Parent }, "x-child": { component: Child } } };
  const first = App(config);
  expect(mounted).toEqual([true, true]);
  App(config);
  expect(first.$abortController.signal.aborted).toBe(true);
  expect(destroyed).toHaveBeenCalledTimes(2);
  root.remove();
});

it("detaches nested structural subscriptions and cancels queued renders", async () => {
  const visible = signal(true);
  const inner = signal(true);
  const rows = signal([1]);
  const check = vi.fn((v: unknown) => v);
  const root = document.createElement("div");
  transpile('<div @if="visible.value"><span @if="check(inner.value)">x</span><p @each="row of check(rows.value)">{{row}}</p></div>',
    { visible, inner, rows, check }, root);
  visible.value = false;
  rows.value = [2];
  await nextTick();
  check.mockClear();
  inner.value = false;
  rows.value = [];
  await nextTick();
  expect(check).not.toHaveBeenCalled();
  expect(root.textContent).toBe("");
});

it("lets a pending condition retire bindings before they read stale data", async () => {
  const data = signal({ name: "Ada" }), visible = signal(true), errors = vi.fn();
  class Parent extends Component {
    static template = '<void @if="visible.value"><input @title="data.value.name">{{data.value.name}}</void>';
    visible = visible;
    data = data;
  }
  const root = document.createElement("div");
  App({ root, registry: { "kasper-app": { component: Parent } }, onError: errors });
  expect(root.textContent).toBe("Ada");
  batch(() => { data.value = null; visible.value = false; });
  await nextTick();
  expect(root.textContent).toBe("");
  expect(errors).not.toHaveBeenCalled();
});

it("switches keyed component dependencies and preserves snapshot arguments", async () => {
  const root = document.createElement("div");
  const old = signal(1), next = signal(10), seen: number[][] = [];
  const rows = signal([{ id: 1, n: old }]);
  class Row extends Component {
    static template = '<x-detail @:snap="args.snap" @:n="args.n" @:double="double"/>';
    double = this.computed(() => this.args.n.value * 2);
  }
  class Detail extends Component {
    static template = '<span title="{{args.snap}}">{{args.n.value}}/{{args.double.value}}</span>';
    onMount() { this.effect(() => seen.push([this.args.n.value, this.args.double.value])); }
  }
  transpile('<x-row @each="r of rows.value" @key="r.id" @:n="r.n" @:snap="r.n.value" />',
    { rows }, root, { "x-row": { component: Row }, "x-detail": { component: Detail } });
  const span = root.querySelector("span")!;
  old.value++;
  await nextTick();
  expect(span.title).toBe("1");
  rows.value = [{ id: 1, n: next }];
  await nextTick();
  expect(root.querySelector("span")).toBe(span);
  expect([span.title, span.textContent]).toEqual(["10", "10/20"]);
  old.value++;
  next.value++;
  await nextTick();
  expect(span.textContent).toBe("11/22");
  expect(seen).toEqual([[1, 2], [2, 4], [10, 20], [11, 22]]);
});

it("updates dirty form properties and selects an initial option", async () => {
  const root = document.createElement("div");
  const text = signal("b");
  const checked = signal(true);
  transpile('<input @value="text.value" /><textarea @value="text.value"></textarea><input type="checkbox" @checked="checked.value" /><select @value="text.value"><option value="a">A</option><option value="b">B</option></select>',
    { text, checked }, root);
  const [input, box] = root.querySelectorAll("input");
  const area = root.querySelector("textarea")!;
  expect(root.querySelector("select")!.value).toBe("b");
  input.value = area.value = "edited";
  box.checked = true;
  text.value = "";
  checked.value = false;
  await nextTick();
  expect([input.value, area.value, box.checked]).toEqual(["", "", false]);
});

it.each([true, false])("disposes lazy fallbacks once, removed early = %s", async removed => {
  const root = document.createElement("div");
  const visible = signal(true);
  const mount = vi.fn();
  const destroy = vi.fn();
  class Fallback extends Component {
    onDestroy() { destroy(this); }
  }
  class Loaded extends Component { onMount() { mount(); } }
  let finish!: (module: { Loaded: typeof Loaded }) => void;
  const pending = new Promise<{ Loaded: typeof Loaded }>(resolve => { finish = resolve; });
  transpile('<x-lazy @if="visible.value" />', { visible }, root,
    { "x-lazy": { ...lazy(() => pending), fallback: Fallback } });
  if (removed) visible.value = false;
  await nextTick();
  finish({ Loaded });
  await new Promise(resolve => setTimeout(resolve, 0));
  expect(destroy).toHaveBeenCalledOnce();
  const fallback = destroy.mock.calls[0][0];
  expect(fallback.$abortController.signal.reason.name).toBe("AbortError");
  expect(fallback.$slots.default).not.toHaveProperty("scope");
  expect(mount).toHaveBeenCalledTimes(removed ? 0 : 1);
});

it("evaluates cached method calls with the current row as receiver", async () => {
  const root = document.createElement("div");
  const format = function (this: { label: string }, suffix: string) { return this.label + suffix; };
  const rows = signal([{ id: 1, label: "A", format }, { id: 2, label: "B", format }]);
  transpile(`<p @each="row of rows.value" @key="row.id">{{ row.format('!') }}</p>`, { rows }, root);
  expect(root.textContent).toBe("A!B!");
  rows.value = [{ id: 2, label: "C", format }, { id: 1, label: "D", format }];
  await nextTick();
  expect(root.textContent).toBe("C!D!");
});

it("rolls back a failed mount including children and reactive subscriptions", () => {
  const root = document.createElement("div"), tick = signal(0);
  const seen = vi.fn(), destroyed = vi.fn();
  class Child extends Component {
    onMount() { this.watch(tick, seen); }
    onDestroy() { destroyed(); }
  }
  class Parent extends Child {
    static template = "<x-child />";
    onMount() { super.onMount(); throw Error("mount failed"); }
  }
  const registry = { "kasper-app": { component: Parent }, "x-child": { component: Child } };
  expect(() => App({ root, registry })).toThrow("mount failed");
  tick.value++;
  expect(seen).not.toHaveBeenCalled();
  expect(destroyed).toHaveBeenCalledTimes(2);
  expect(root.childNodes).toHaveLength(0);

  class Incomplete extends Child {
    subscription = this.watch(tick, seen);
    invalid = (() => { throw Error("bad initializer"); })();
  }
  expect(() => App({ root, registry: { "kasper-app": { component: Incomplete } } })).toThrow("bad initializer");
  tick.value++;
  expect(seen).not.toHaveBeenCalled();
  expect(destroyed).toHaveBeenCalledTimes(2);
});

it("keeps reads inside child mount hooks out of the parent's condition", async () => {
  const side = signal(0), mounted = vi.fn();
  class Child extends Component {
    initial = side.value;
    onMount() { mounted(this.initial + side.value); }
  }
  transpile('<x-child @if="true" />', {}, document.createElement("div"), { "x-child": { component: Child } });
  side.value++;
  await nextTick();
  expect(mounted).toHaveBeenCalledOnce();
});

it("releases a removed node's captured events, ref and replaced attribute", async () => {
  const root = document.createElement("div"), show = signal(true), text = signal("a");
  const entity = { show, text, button: undefined as HTMLButtonElement | undefined, click: vi.fn(), read: vi.fn(() => text.value) };
  transpile('<button @if="show.value" @ref="button" @on:click.capture="click()" title="{{read()}}" />', entity, root);
  const button = entity.button!;
  button.click();
  button.removeAttribute("title");
  show.value = false;
  await nextTick();
  button.click();
  text.value = "b";
  expect(entity.click).toHaveBeenCalledOnce();
  expect(entity.button).toBeUndefined();
  expect(entity.read).toHaveBeenCalledOnce();
});

it("tracks the replacement row's nested condition when a key is reused", async () => {
  const root = document.createElement("div"), active = signal(true);
  const rows = signal([{id: 1, active: signal(true)}]);
  transpile('<p @each="row of rows.value" @key="row.id"><i @if="row.active.value">active</i></p>', { rows }, root);
  rows.value = [{ id: 1, active }];
  await nextTick();
  active.value = false;
  await nextTick();
  expect(root.textContent).toBe("");
});

it("coalesces a parent render requested during child setup or teardown", () => {
  const root = document.createElement("div"), tick = signal(0), seen = vi.fn();
  let mounted = false, destroyed = false;
  class Row extends Component {
    onMount() {
      this.watch(tick, seen);
      if (!mounted) { mounted = true; this.args.refresh(); }
    }
    onDestroy() {
      if (!destroyed) { destroyed = true; this.args.refresh(); }
    }
  }
  class Parent extends Component {
    static template = '<x-row @:refresh="render"/><i>tail</i>';
  }
  const parent = App({ root, registry: { "kasper-app": { component: Parent }, "x-row": { component: Row } } });
  expect(root.textContent).toBe("tail");
  parent.render();
  tick.value++;
  expect(seen).toHaveBeenCalledOnce();
});

it("keeps the latest root mounted from a teardown hook", () => {
  const root = document.createElement("div"), tick = signal(0), calls: string[] = [];
  const show = (component: ComponentClass) => App({ root, registry: { "kasper-app": { component } } });
  class Last extends Component {
    static template = "last";
    onMount() { this.watch(tick, () => calls.push(this.ref!.textContent)); }
  }
  class First extends Component { onDestroy() { show(Last); } }
  class Stale extends Last { static template = "stale"; }
  show(First);
  show(Stale);
  tick.value++;
  expect([root.textContent, ...calls]).toEqual(["last", "last"]);
});

it("allows a takeover of a live parent without reviving retiring hosts", () => {
  const root = document.createElement("div"), tick = signal(0), seen = vi.fn();
  class Next extends Component {
    static template = "new";
    onMount() { this.watch(tick, seen); }
  }
  class Child extends Component {
    onDestroy() {
      for (const target of [this.ref, this.ref.previousSibling, this.ref.parentNode]) {
        App({ root: target as HTMLElement, registry: { "kasper-app": { component: Next } } });
      }
    }
  }
  class Parent extends Component { static template = "<i/><x-child/>old"; }
  const registry = { "kasper-app": { component: Parent }, "x-child": { component: Child } };
  App({ root, registry }).render();
  expect(root.textContent).toBe("new");
  App({ root, registry });
  transpile("", {}, root);
  tick.value++;
  expect(seen).not.toHaveBeenCalled();
});

it("keeps pending DOM writes and failures in their own app during another mount", async () => {
  const n = signal(0), failed = vi.fn();
  class Reader extends Component {
    n = n;
    static template = '<b>{{n.value}}</b><i @if="n.value == 1">stale</i>{{check()}}';
    check() { if (n.value === 2) throw Error("reader"); return ""; }
  }
  class Writer extends Component { onMount() { n.value = 2; } }
  const root = document.createElement("div");
  App({ root, registry: { "kasper-app": { component: Reader } }, onError: failed });
  n.value = 1;
  transpile("<x-writer/>", {}, document.createElement("div"), { "x-writer": { component: Writer } });
  await nextTick();
  expect(root.textContent).toBe("2");
  expect(failed).toHaveBeenCalledOnce();
});
