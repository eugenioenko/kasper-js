import { bindingsKey, type BoundNode, parentNode, replaceChildren, destroyInstance, destroyNode, removeNode, trackEffect } from "./dom-lifecycle";
import { handleError } from "./error-handler";
import type { ReuseOwner } from "./keyed";
import type { Scope } from "./scope";
import { nextTick } from "./scheduler";
import type { Transpiler } from "./transpiler";
import type { Component, ComponentClass, ComponentRegistry } from "./component";
import { TemplateParser } from "./template-parser";

export function parseComponent(cls: ComponentClass) {
  return new TemplateParser().parse((cls as typeof Component).template ?? "");
}

type Entry = ComponentRegistry[string];
type Finish = (cls: ComponentClass | undefined, failure: unknown, silent: boolean) => void;
const pending = new WeakMap<Entry, Attempt>();

// A handler can rewrite the same list after every rejection. Count attempts
// rather than hosts, isolating different apps and different imports. Stop
// feeding a loop for this turn but keep each row eligible for a later retry.
const failures = new WeakMap<Entry, WeakMap<object, Set<Attempt>>>();
function repeated(entry: Entry, owner: object, attempt: Attempt) {
  let apps = failures.get(entry);
  if (!apps) {
    failures.set(entry, apps = new WeakMap());
    setTimeout(() => failures.delete(entry));
  }
  let attempts = apps.get(owner);
  if (!attempts) apps.set(owner, attempts = new Set());
  return attempts.add(attempt).size > 100;
}

// A pending import belongs to the registry entry. Detached hosts unsubscribe
// immediately, even when the loader never settles.
class Attempt extends Map<Finish, Transpiler> {
  // Only live registry entries or hosts keep the subscriber map reachable.
  // Keep the suspended frame separate from the host and its render closure.
  static async load(entry: Entry) {
    let cls: ComponentClass, failure: unknown;
    // The public registry can drop its last reference while the import is pending.
    const ref = typeof WeakRef !== "undefined" && new WeakRef(entry);
    try {
      const request = (entry.component as () => Promise<ComponentClass>)();
      if (ref) entry = undefined;
      const loaded = await request;
      if (ref) entry = ref.deref();
      if (!entry) return;
      entry.nodes = parseComponent(loaded);
      entry.component = loaded;
      delete entry.lazy;
      cls = loaded;
    } catch (error) {
      if (ref) entry = ref.deref();
      if (!entry) return;
      // A synchronous throw must still let the parent finish mounting first.
      await undefined;
      failure = error;
    }
    // A handler can now start a new attempt with a fresh set of hosts.
    const hosts = pending.get(entry);
    pending.delete(entry);
    for (const [finish, owner] of hosts) finish(cls, failure, !cls && repeated(entry, owner, hosts));
    hosts.clear();
  }
}

// A fallback and its replacement share one host, but only the resolved
// component can invalidate the owning row on a failed mount.
export function mountLazy(
  owner: Transpiler, element: HTMLElement & BoundNode, entry: Entry, scope: Scope,
  branch: ReuseOwner | undefined,
  render: (cls: ComponentClass, fallback: boolean, attached: () => boolean) => void
) {
  const attached = () => {
    if (element[bindingsKey] !== null && parentNode(element)) return true;
    destroyNode(element);
    return false;
  };
  if (entry.fallback) render(entry.fallback, true, attached);
  if (!attached()) return;

  // A queued structural update can retire this host or replace its arguments.
  const finish: Finish = (cls, error, silent) => {
    if (!attached()) return;
    const blocker = branch?.boundary.blocker;
    if (blocker) {
      // Join a retry already queued by another host. Once the loop limit
      // trips, wait for that update to finish before allowing a new retry.
      if (!cls && !silent) branch.failed = true;
      if (!blocker.disposed) nextTick(() => finish(cls, error, silent));
      return;
    }
    if (cls) {
      try {
        destroyInstance(element);
        owner.destroy(element);
        replaceChildren(element);
        if (!attached()) return;
        render(cls, false, attached);
        attached();
        return;
      } catch (cause) {
        removeNode(element);
        error = cause;
      }
    }
    if (branch) branch.failed = true;
    if (!silent) handleError(error, "render", scope.get("$instance"));
  };
  const current = pending.get(entry);
  const hosts = current ?? new Attempt();
  hosts.set(finish, owner);
  if (!current) {
    pending.set(entry, hosts);
    void Attempt.load(entry);
  }
  trackEffect(element, hosts.delete.bind(hosts, finish));
}
