import type { Component } from "./component";
import { handleError } from "./error-handler";
import { batch } from "./signal";

// Both keyed refreshes and asynchronous resources publish into shared
// graphs. The first failing computed owns its error. A binding or effect
// that already reported it leaves a null entry to prevent a second report.
let failures: Map<unknown, Component | null> | undefined;

export function bindingFailed(error: unknown) {
  failures?.set(error, null);
}

export function publish(owner: Component | undefined, phase: "render" | "watcher", refresh: () => void) {
  if (failures) return refresh();
  failures = new Map();
  try { batch(refresh); }
  catch (error) {
    const source = failures.get(error);
    // A handler can synchronously start an independent publication.
    failures = undefined;
    if (source !== null) handleError(error, phase, source ?? owner);
    return;
  }
  failures = undefined;
}

export function ownedComputation<T>(owner: Component, fn: () => T) {
  return () => {
    try { return fn(); }
    catch (error) {
      if (failures && !failures.has(error)) failures.set(error, owner);
      throw error;
    }
  };
}
