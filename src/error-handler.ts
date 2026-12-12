/// <reference lib="es2021.weakref" />

import type { Component } from "./component";

export type ErrorPhase = 'render' | 'watcher' | 'event';

export type ErrorHandlerFn = (
  error: Error,
  context: { component?: any; phase: ErrorPhase }
) => void;

let globalHandler: ErrorHandlerFn | null = null;

export function setErrorHandler(handler: ErrorHandlerFn | undefined): void {
  globalHandler = handler ?? null;
}

// Thrown values may lack a prototype or throw during conversion.
function normalize(error: unknown) {
  try { return error instanceof Error ? error : new Error(String(error)); }
  catch { return new Error("Unknown error"); }
}

type Report = (error: unknown) => void;
// Consumers targeting ES2020 need no ambient WeakRef declaration.
type Reference<T> = { deref(): T | undefined };
const handlers = /* @__PURE__ */ new WeakMap<object, WeakMap<Reference<object>, Report>>();

export function weak<T extends object>(owner: T): Reference<T> | false {
  return typeof WeakRef !== "undefined" && new WeakRef(owner);
}

// A pending promise can outlive an entire app. Keep the reporter alive only
// while both its owner and this particular promise reaction are reachable.
function reject(ref: Reference<object>, error: unknown) {
  const owner = ref.deref();
  if (owner) handlers.get(owner)?.get(ref)?.(error);
}

// Keep await in its own frame so a suspended continuation cannot retain the
// owner. Native assimilation also handles thenables without reading then twice.
async function settle(result: unknown, report: Report) {
  try { await result; } catch (error) { report(error); }
}

function renderFailure(owner: object | undefined, error: unknown) {
  handleError(error, "render", owner);
}

export function observeResult(result: unknown, owner?: object, report?: Report) {
  if (!result || (typeof result !== "object" && typeof result !== "function")) return;
  // Avoid scheduling work for synchronous object results. For a custom
  // thenable, read the method once and keep only its adopted promise.
  try {
    if (!(result instanceof Promise)) {
      const then = (result as PromiseLike<unknown>).then;
      if (typeof then !== "function") return;
      result = Promise.resolve({ then: Function.prototype.bind.call(then, result) });
    }
  } catch (error) {
    result = Promise.reject(error);
  }
  report ??= renderFailure.bind(null, owner);
  const ref = owner && weak(owner);
  if (ref) {
    let pending = handlers.get(owner);
    if (!pending) handlers.set(owner, pending = new WeakMap());
    pending.set(ref, report);
    // A closure here can capture owner after minifier inlining.
    report = reject.bind(null, ref);
  }
  void settle(result, report);
}

export function runTask(instance: Component | undefined, task: (() => void) | "onChanges" | "onRender" | "onDestroy") {
  try {
    observeResult(typeof task === "function" ? task() : instance[task]?.(), instance);
  } catch (error) {
    handleError(error, "render", instance);
  }
}

export function handleError(error: unknown, phase: ErrorPhase, component?: any): void {
  const err = normalize(error);
  const log = () => {
    try { console.error(`[Kasper] Error during ${phase}:`, err); }
    catch { /* a broken logger must not interrupt other applications */ }
  };
  const fallback = () => {
    try {
      const handler = component?.transpiler?.onError ?? globalHandler;
      if (handler) return observeResult(handler(err, { component: component, phase: phase }), component, log);
    } catch { /* log the original failure */ }
    log();
  };
  try {
    const local = component?.onError;
    if (typeof local === "function") return observeResult(Reflect.apply(local, component, [err, phase]), component, fallback);
  } catch { /* try the application handler */ }
  fallback();
}
