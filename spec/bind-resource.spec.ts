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

it("binds boolean, radio, numeric and select controls", () => {
  const root = document.createElement("div");
  const flags = signal(["a"]);
  const choice = signal("b");
  const amount = signal(3);
  const checked = signal(false);
  transpile('<input type="checkbox" @bind="checked" /><input type="radio" value="a" @bind="choice" /><input type="number" @bind="amount" /><select @bind="choice"><option>a</option><option>b</option></select><select multiple @bind="flags"><option>a</option><option>b</option></select>', { flags, choice, amount, checked }, root);
  const [box, radio, number] = root.querySelectorAll("input");
  const [single, multi] = root.querySelectorAll("select");
  expect(single.value).toBe("b");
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

it("rejects binding read-only values", () => {
  expect(() => transpile('<input @bind="name" />', { name: computed(() => "test") }, document.createElement("div"))).toThrow(/writable signal/);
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
  jobs[1].resolve(2);
  await Promise.resolve();
  jobs[0].resolve(1);
  await Promise.resolve();
  expect(request.value).toBe(2);
  request.refetch();
  owner.$abortController.abort();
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

it("reports a failing resource observer without changing the result", async () => {
  const owner = new Component();
  owner.onError = vi.fn();
  const request = owner.resource(() => 42);
  owner.computed(() => { if (request.value) throw Error("observer"); });
  await Promise.resolve();
  await Promise.resolve();
  expect(owner.onError).toHaveBeenCalledWith(expect.objectContaining({ message: "observer" }), "watcher");
  expect([request.value, request.error]).toEqual([42, undefined]);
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
