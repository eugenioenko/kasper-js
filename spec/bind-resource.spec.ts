import { expect, it, vi } from "vitest";
import { Component, nextTick, computed, resource, signal, transpile } from "../src";

it("binds a text control in both directions and waits for composition", async () => {
  const root = document.createElement("div");
  const text = signal("first");
  const show = signal(true);
  transpile('<textarea @if="show.value" @bind="text"></textarea>', { text, show }, root);
  const field = root.querySelector("textarea")!;
  expect(field.value).toBe("first");
  field.dispatchEvent(new Event("compositionstart"));
  field.value = "字";
  field.dispatchEvent(new Event("input"));
  expect(text.value).toBe("first");
  field.dispatchEvent(new Event("compositionend"));
  expect(text.value).toBe("字");
  text.value = "after";
  expect(field.value).toBe("after");
  show.value = false;
  await nextTick();
  field.value = "detached";
  field.dispatchEvent(new Event("input"));
  expect(text.value).toBe("after");
});

it("binds boolean, radio, numeric and dynamic select controls", async () => {
  const root = document.createElement("div");
  const flags = signal(["a"]);
  const options = signal<string[]>([]), first = signal("initial");
  const renders: string[] = [];
  const onRender = () => renders.push(root.querySelector("select")!.value);
  const choice = signal("b");
  const amount = signal(3);
  const checked = signal(false);
  transpile(`
    <input type="checkbox" @bind="checked"/>
    <input type="radio" value="a" @bind="choice"/>
    <input type="number" @bind="amount"/>
    <select @bind="choice">
      <option value="{{first.value}}">first</option>
      <option @each="o of options.value">{{o}}</option>
    </select>
    <select multiple @bind="flags">
      <option @each="o of options.value" @key="o" @value="o"/>
    </select>
  `, { flags, choice, amount, checked, options, first, onRender }, root);
  first.value = "changed";
  options.value = ["a", "b"];
  await nextTick();
  const [box, radio, number] = root.querySelectorAll("input");
  const [single, multi] = root.querySelectorAll("select");
  expect(renders).toEqual(["b"]);
  box.checked = true;
  box.dispatchEvent(new Event("change"));
  expect(checked.value).toBe(true);
  radio.checked = true;
  radio.dispatchEvent(new Event("change"));
  expect(single.value).toBe("a");
  multi.options[1].selected = true;
  multi.dispatchEvent(new Event("change"));
  expect(flags.value).toEqual(["a","b"]);
  number.value = "7";
  number.dispatchEvent(new Event("input"));
  expect(amount.value).toBe(7);
  number.value = "";
  number.dispatchEvent(new Event("input"));
  expect(amount.value).toBeNull();
});

it("reapplies selection when an option remounts or the mode changes", async () => {
  let child: Label;
  class Label extends Component {
    static template = "{{label}}";
    label = "before";
    onMount() { child = this; }
  }
  const root = document.createElement("div");
  const choice = signal<string | string[]>("after"), many = signal(false);
  transpile('<select @multiple="many.value" @bind="choice"><option><x-label/></option><option>b</option></select>',
    { choice, many }, root, { "x-label": { component: Label } });
  child.label = "after";
  child.render();
  const select = root.querySelector("select")!;
  expect(select.value).toBe("after");
  many.value = true;
  choice.value = ["after", "b"];
  await nextTick();
  expect(select.selectedOptions).toHaveLength(2);
});

it("rejects read-only targets and stops writes until a binding is valid again", () => {
  const root = document.createElement("div"), onError = vi.fn();
  const outside = { value: "unchanged" }, name = signal("first");
  const model = signal<typeof outside>(name);
  transpile('<input @bind="model.value"/>', { model, onError }, root);
  const input = root.querySelector("input")!;
  model.value = outside;
  input.value = "edit";
  input.dispatchEvent(new Event("input"));
  expect([name.value, outside.value]).toEqual(["first", "unchanged"]);
  expect(onError).toHaveBeenCalledOnce();
  model.value = name;
  expect(input.value).toBe("first");
  input.dispatchEvent(new Event("compositionstart"));
  input.value = "pending";
  const other = signal("second");
  model.value = other;
  input.dispatchEvent(new Event("compositionend"));
  expect([input.value, other.value]).toEqual(["second", "second"]);
  expect(() => transpile('<input @bind="name" />', { name: computed(() => "test") }, document.createElement("div"))).toThrow(/writable signal/);
});

it("keeps failed keyed declarations from redirecting input to a parent", async () => {
  const root = document.createElement("div"), name = signal("parent"), old = signal("row");
  const rows = signal([{ field: { name: old } }]);
  transpile('<div @each="r of rows.value" @key="1"><input @let="name = r.field.name" @bind="name"/></div>',
    { rows, name, onError: vi.fn() }, root);
  const input = root.querySelector("input")!;
  rows.value = [{ field: null }];
  await nextTick();
  input.value = "edit";
  input.dispatchEvent(new Event("input"));
  expect([name.value, old.value]).toEqual(["parent", "row"]);
  rows.value = [{ field: { name: signal("next") } }];
  await nextTick();
  expect(input.value).toBe("next");
});

it("retires a keyed control when a sibling argument fails, then retries", async () => {
  class Field extends Component { static template = '<input @bind="args.name"/>'; }
  const root = document.createElement("div"), old = signal("old"), next = signal("next");
  const rows = signal([{ name: old, info: { id: 1 } }]), onError = vi.fn();
  transpile('<x-field @each="r of rows.value" @key="1" @:name="r.name" @:id="r.info.id"/>',
    { rows, onError }, root, { "x-field": { component: Field } });
  const input = root.querySelector("input")!;
  rows.value = [{ name: next, info: null }];
  await nextTick();
  input.value = "stale";
  input.dispatchEvent(new Event("input"));
  expect([old.value, next.value]).toEqual(["old", "next"]);
  expect(onError).toHaveBeenCalledOnce();
  rows.value = [{ name: next, info: { id: 2 } }];
  await nextTick();
  expect(root.querySelector("input")!.value).toBe("next");
});

it("resolves alternate branch declarations before binding a reused control", async () => {
  const root = document.createElement("div"), name = signal("outer"), first = signal("A"), next = signal("B");
  const rows = signal([first]);
  transpile('<void @each="r of rows.value" @key="1"><i @if="false"/>' +
    '<input @elseif="name.value" @let="name = r" @bind="name"/><b @else @let="name = 0">{{name}}</b></void>',
    { rows, name }, root);
  const input = root.querySelector("input")!;
  rows.value = [next];
  await nextTick();
  input.value = "";
  input.dispatchEvent(new Event("input"));
  await nextTick();
  expect([name.value, first.value, next.value, root.textContent]).toEqual(["outer", "A", "", "0"]);
});

it("aborts stale requests and ignores late completion after teardown", async () => {
  const id = signal(1);
  const jobs: { abort: AbortSignal; resolve: (n: number) => void }[] = [];
  const owner = new Component();
  const request = owner.resource(abort => new Promise<number>(resolve => {
    if (id.value) jobs.push({abort,resolve});
  }));
  expect(request.loading).toBe(true);
  id.value++;
  expect(jobs[0].abort.aborted).toBe(true);
  expect(jobs[0].abort.reason.name).toBe("AbortError");
  jobs[1].resolve(2);
  await Promise.resolve();
  jobs[0].resolve(1);
  await Promise.resolve();
  expect(request.value).toBe(2);
  request.refetch();
  const seen: boolean[] = [];
  jobs[2].abort.addEventListener("abort", () => id.value++);
  id.onChange(() => seen.push(false), owner.$abortController);
  owner.effect(() => { seen.push(request.loading); });
  owner.$abortController.abort();
  expect(seen).toEqual([true]);
  expect(jobs[2].abort.aborted).toBe(true);
  jobs[2].resolve(3);
  id.value++;
  await Promise.resolve();
  expect(request.value).toBe(2);
  expect(request.loading).toBe(false);
  expect(jobs).toHaveLength(3);
});

it("honors disposal during the first load and while replacing a request", async () => {
  const owner = new AbortController();
  const load = vi.fn(() => { owner.abort(); return 1; });
  const first = resource(load, owner);
  first.retry();
  const next = vi.fn((abort: AbortSignal) => {
    abort.addEventListener("abort", () => second.dispose());
    return 2;
  });
  const second = resource(next);
  second.refetch();
  await Promise.resolve();
  expect([load.mock.calls.length, next.mock.calls.length]).toEqual([1, 1]);
  for (const request of [first, second]) {
    expect(request.loading).toBe(false);
    expect(request.value).toBeUndefined();
  }
});

it("keeps a single live request when an abort handler retries", () => {
  const jobs: AbortSignal[] = [];
  const id = signal(0);
  const request = resource(abort => { jobs.push(abort); return id.value; });
  jobs[0].addEventListener("abort", request.retry);
  request.refetch();
  expect(jobs.filter(job => !job.aborted)).toEqual([jobs.at(-1)]);
  jobs.at(-1)!.addEventListener("abort", request.cancel);
  id.value++;
  id.value++;
  expect(request.loading).toBe(true);
  expect(jobs.at(-1)!.aborted).toBe(false);
  request.dispose();
});

it("reports resource observer errors once to the reader", async () => {
  const owner = new Component(), reader = new Component();
  owner.onError = vi.fn();
  reader.onError = vi.fn();
  const request = owner.resource(() => 42);
  const result = reader.computed(() => { if (!request.loading) throw Error("observer"); });
  await Promise.resolve();
  expect(reader.onError).toHaveBeenCalledWith(expect.objectContaining({ message: "observer" }), "watcher");
  request.refetch();
  reader.effect(() => { void result.value; });
  await Promise.resolve();
  expect(reader.onError).toHaveBeenCalledTimes(2);
  expect(owner.onError).not.toHaveBeenCalled();
  expect([request.value, request.error]).toEqual([42, undefined]);
  reader.$abortController.abort();
  owner.$abortController.abort();
});

it("recovers from failure, cancels and stops", async () => {
  const load = vi.fn().mockRejectedValueOnce("offline").mockResolvedValue(22);
  const request = resource(load);
  await Promise.resolve();
  expect(request.error).toBe("offline");
  request.retry();
  await Promise.resolve();
  expect(request.value).toBe(22);
  expect(request.error).toBeUndefined();
  request.refetch();
  request.cancel();
  expect(request.loading).toBe(false);
  request.dispose();
  request.retry();
  expect(load).toHaveBeenCalledTimes(3);
});
