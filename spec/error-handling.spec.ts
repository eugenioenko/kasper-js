import { describe, it, expect, vi, afterEach } from "vitest";
import { Component } from "../src/component";
import { signal } from "../src/signal";
import { queueUpdate, nextTick } from "../src/scheduler";
import { setErrorHandler, type ErrorHandlerFn } from "../src/error-handler";
import { Scanner } from "../src/scanner";
import { TemplateParser } from "../src/template-parser";
import { Transpiler } from "../src/transpiler";
import { App, KasperError } from "../src/index";

afterEach(() => {
  setErrorHandler(undefined);
  vi.restoreAllMocks();
});

function makeTranspiler(registry: any = {}) {
  return new Transpiler({ registry });
}

describe("Error handling: global handler", () => {
  it("is called with phase='render' when a render task throws", async () => {
    const handler = vi.fn();
    setErrorHandler(handler);

    const instance = new Component() as any;
    instance.onChanges = () => { throw new Error("render boom"); };

    queueUpdate(instance, vi.fn());
    await nextTick();

    expect(handler).toHaveBeenCalledOnce();
    const [err, ctx] = handler.mock.calls[0];
    expect(err.message).toBe("render boom");
    expect(ctx.phase).toBe("render");
    expect(ctx.component).toBe(instance);
  });

  it("is called with phase='watcher' when a watch callback throws", async () => {
    const handler = vi.fn();
    setErrorHandler(handler);

    const count = signal(0);
    count.onChange(() => { throw new Error("watcher boom"); });

    count.value = 1;

    expect(handler).toHaveBeenCalledOnce();
    const [err, ctx] = handler.mock.calls[0];
    expect(err.message).toBe("watcher boom");
    expect(ctx.phase).toBe("watcher");
    expect(ctx.component).toBeUndefined();
  });

  it("receives the Error object even when a non-Error is thrown", async () => {
    const handler = vi.fn();
    setErrorHandler(handler);

    const instance = new Component() as any;
    instance.onChanges = () => { throw "string error"; };

    queueUpdate(instance, vi.fn());
    await nextTick();

    const [err] = handler.mock.calls[0];
    expect(err).toBeInstanceOf(Error);
    expect(err.message).toBe("string error");
  });

  it("keeps other renders and ticks running when reporting a failure fails", async () => {
    const bad = new Component(), good = vi.fn(), tick = vi.fn(), fallback = vi.fn();
    setErrorHandler(fallback);
    bad.onChanges = () => { throw Object.create(null); };
    bad.onError = async () => { throw Error("handler failed"); };
    queueUpdate(bad, vi.fn());
    queueUpdate(new Component(), good);
    nextTick(() => { throw Object.create(null); });
    nextTick(tick);
    await Promise.resolve();
    await Promise.resolve();
    expect(good).toHaveBeenCalledOnce();
    expect(tick).toHaveBeenCalledOnce();
    expect(fallback).toHaveBeenCalledTimes(2);
  });

  it("falls back to console.error when no handler is registered", async () => {
    const consoleSpy = vi.spyOn(console, "error").mockImplementation(() => {});

    const instance = new Component() as any;
    instance.onChanges = () => { throw new Error("unhandled"); };

    queueUpdate(instance, vi.fn());
    await nextTick();

    expect(consoleSpy).toHaveBeenCalledOnce();
    expect(consoleSpy.mock.calls[0][0]).toContain("[Kasper]");
  });

  it("routes events, render tasks and component watches to their own app", async () => {
    const shared = signal(0);
    class Broken extends Component {
      static template = '<button @on:click="fail()">test</button>';
      fail() { throw Error("boom"); }
      onMount() { this.watch(shared, this.fail); }
    }
    const registry = { "kasper-app": { component: Broken } };
    const mount = (onError: ErrorHandlerFn) =>
      App({ root: document.createElement("div"), registry, onError });
    const first = vi.fn(), second = vi.fn();
    const a = mount(first), b = mount(second);
    a.effect(() => { if (shared.value) throw Error("effect"); });
    b.watch(shared, async () => { throw Error("async"); });
    (a.ref as Element).querySelector("button")!.click();
    shared.value++;
    queueUpdate(b, () => { throw Error("render"); });
    await nextTick();
    expect(first.mock.calls.map(([, ctx]) => ctx.phase)).toEqual(["event", "watcher", "watcher"]);
    expect(second.mock.calls.map(([, ctx]) => ctx.phase)).toEqual(["watcher", "watcher", "render"]);
    expect(first.mock.calls[1][1].component).toBe(a);
    expect(second.mock.calls[0][1].component).toBe(b);
  });
});

describe("Error handling: component onError hook", () => {
  it("is called before the global handler", async () => {
    const order: string[] = [];
    setErrorHandler(() => order.push("global"));

    const instance = new Component() as any;
    instance.onError = () => order.push("component");
    instance.onChanges = () => { throw new Error("boom"); };

    queueUpdate(instance, vi.fn());
    await nextTick();

    expect(order).toEqual(["component"]);
  });

  it("suppresses the global handler when it handles the error normally", async () => {
    const globalHandler = vi.fn();
    setErrorHandler(globalHandler);

    const instance = new Component() as any;
    instance.onError = vi.fn();
    instance.onChanges = () => { throw new Error("boom"); };

    queueUpdate(instance, vi.fn());
    await nextTick();

    expect(instance.onError).toHaveBeenCalledOnce();
    expect(globalHandler).not.toHaveBeenCalled();
  });

  it("reaches the global handler when component onError re-throws", async () => {
    const globalHandler = vi.fn();
    setErrorHandler(globalHandler);

    const instance = new Component() as any;
    instance.onError = (err: Error) => { throw err; };
    instance.onChanges = () => { throw new Error("rethrown"); };

    queueUpdate(instance, vi.fn());
    await nextTick();

    expect(globalHandler).toHaveBeenCalledOnce();
    expect(globalHandler.mock.calls[0][0].message).toBe("rethrown");
  });

  it("receives the correct error and phase", async () => {
    const instance = new Component() as any;
    const onError = vi.fn();
    instance.onError = onError;
    instance.onChanges = () => { throw new Error("phase-check"); };

    queueUpdate(instance, vi.fn());
    await nextTick();

    expect(onError).toHaveBeenCalledWith(
      expect.objectContaining({ message: "phase-check" }),
      "render"
    );
  });

  it("falls back to console.error when component onError itself throws and no global handler", async () => {
    const consoleSpy = vi.spyOn(console, "error").mockImplementation(() => {});

    const instance = new Component() as any;
    instance.onError = () => { throw new Error("handler exploded"); };
    instance.onChanges = () => { throw new Error("original"); };

    queueUpdate(instance, vi.fn());
    await nextTick();

    expect(consoleSpy).toHaveBeenCalledOnce();
  });
});

describe("Error handling: reactive template errors", () => {
  it("calls the global handler when a template expression throws during reactive update", async () => {
    const side = signal(0);
    const handler = vi.fn((_error: Error, _context: { phase: string }) => { void side.value; });
    setErrorHandler(handler);

    class BrokenComp extends Component {
      static template = "<span>{{ data.value.name }}</span>";
      data = signal<any>({ name: "Alice" });
    }

    const transpiler = makeTranspiler({ "broken-comp": { component: BrokenComp } });
    const container = document.createElement("div");
    transpiler.transpile(
      new TemplateParser().parse("<broken-comp></broken-comp>"),
      {},
      container
    );

    const comp = (container.querySelector("broken-comp") as any)?.$kasperInstance as BrokenComp;

    comp.data.value = null;
    side.value++;
    expect(handler).toHaveBeenCalledOnce();
    expect(handler.mock.calls[0][1].phase).toBe("render");
  });

  it("component onError can set a fallback signal to show error UI", async () => {
    class SafeComp extends Component {
      static template = `
        <div @if="!broken.value">{{ data.value.name }}</div>
        <div @if="broken.value" class="fallback">Error occurred</div>
      `;
      data = signal<any>({ name: "Alice" });
      broken = signal(false);

      onError() {
        this.broken.value = true;
      }
    }

    const transpiler = makeTranspiler({ "safe-comp": { component: SafeComp } });
    const container = document.createElement("div");
    transpiler.transpile(
      new TemplateParser().parse("<safe-comp></safe-comp>"),
      {},
      container
    );

    const comp = (container.querySelector("safe-comp") as any)?.$kasperInstance as SafeComp;

    expect(container.textContent).toContain("Alice");
    expect(container.querySelector(".fallback")).toBeNull();

    comp.data.value = null;
    await nextTick();

    expect(comp.broken.value).toBe(true);
    expect(container.querySelector(".fallback")).not.toBeNull();
  });
});

describe("Error message format", () => {
  it("scanner: error message contains the source line in the snippet", () => {
    expect(() => new Scanner().scan("let x = @;")).toThrow(/>\s+\|/);
  });

  it("template parser: error message contains the source markup in the snippet", () => {
    expect(() => new TemplateParser().parse("<div>\n  </wrong>\n</div>")).toThrow(/>\s+\|/);
  });

  it("transpiler: error message contains the tag name", () => {
    const nodes = new TemplateParser().parse('<div @else></div>');
    expect(() => new Transpiler().transpile(nodes, {}, document.createElement("div"))).toThrow(/at <div>/);
  });
});

describe("Runtime binding diagnostics", () => {
  it("keeps unprintable binding failures with the reader when another app writes", () => {
    const shared = signal(false), failure = Object.create(null), handler = vi.fn();
    class Reader extends Component {
      static template = "{{read()}}";
      read() { if (shared.value) throw failure; }
    }
    class Writer extends Component {
      static template = '<button @on:click="write()"/>';
      write() { shared.value = true; }
    }
    const root = document.createElement("div");
    const reader = App({ root, registry: { "kasper-app": { component: Reader } }, onError: handler });
    const writer = App({ root: document.createElement("div"), registry: { "kasper-app": { component: Writer } }, onError: handler });
    writer.ref!.firstChild!.dispatchEvent(new Event("click"));
    expect(handler).toHaveBeenCalledOnce();
    expect(handler.mock.calls[0][0]).toMatchObject({ directive: "{{ }}", line: 1 });
    expect(handler.mock.calls[0][0].cause).toBe(failure);
    expect(handler.mock.calls[0][1]).toEqual({ component: reader, phase: "render" });
  });

  it("suggests a method, reports the original SFC location and recovers", () => {
    const handler = vi.fn();
    const increment = vi.fn();
    class Counter extends Component {
      static $source = { file: "Counter.kasper", offset: 3 };
      static template = '<div>\n<button @on:click="incremnt()">Bad</button>\n<button @on:click="increment()">Good</button></div>';
      increment() { increment(); }
    }
    const root = document.createElement("div");
    App({ root, registry: { "kasper-app": { component: Counter } }, onError: handler });
    const [bad, good] = root.querySelectorAll("button");
    bad.click();
    good.click();
    expect(increment).toHaveBeenCalledOnce();
    expect(handler).toHaveBeenCalledOnce();
    const [err, ctx] = handler.mock.calls[0];
    expect(ctx.phase).toBe("event");
    expect(JSON.parse(JSON.stringify(err))).toMatchObject({
      code: "K005-5", component: "Counter", file: "Counter.kasper", line: 5,
      directive: "@on:click", hint: 'Did you mean "increment"?'
    });
    expect(err.message).toContain("incremnt is not a function");
  });

  it("routes rejected event and lifecycle promises to the owning component", async () => {
    const handler = vi.fn();
    const failure = new KasperError("K007-1", { message: "offline" }, { tag: "form" });
    class Form extends Component {
      static template = '<button @on:click="send(); 1" @on:focus="send()">Send</button>';
      onError = handler;
      async onMount() { throw failure; }
      async send() { throw failure; }
      async onDestroy() { throw failure; }
    }
    const root = document.createElement("div");
    const form = App({ root, registry: { "kasper-app": { component: Form } } });
    const button = root.querySelector("button")!;
    button.click();
    button.dispatchEvent(new Event("focus"));
    form.transpiler!.destroy(root);
    await nextTick();
    expect(handler.mock.calls.map(([error, phase]) => [phase, error.directive])).toEqual([
      ["render", undefined], ["event", "@on:click"], ["event", "@on:focus"], ["render", undefined],
    ]);
    expect(handler.mock.calls[1][0].cause).toBe(failure);
    expect(failure.directive).toBeUndefined();
  });
});

it("excludes circular arguments and causes from JSON and omits production suggestions", () => {
  const handler = vi.fn();
  class Counter extends Component {
    static template = '<button @on:click="incremnt()">Run</button>';
    increment() {}
  }
  const root = document.createElement("div");
  App({ root, registry: { "kasper-app": { component: Counter } }, mode: "production", onError: handler });
  root.querySelector("button")!.click();
  const [err] = handler.mock.calls[0];
  err.args.loop = err;
  err.cause = err;
  const serialized = JSON.parse(JSON.stringify(err));
  expect(serialized.code).toBe("K005-5");
  expect(serialized).not.toHaveProperty("args");
  expect(serialized).not.toHaveProperty("hint");
  expect(serialized).not.toHaveProperty("cause");
});
