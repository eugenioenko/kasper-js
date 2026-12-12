import type { Component, ComponentClass, ComponentRegistry } from "./component";
import { TemplateParser } from "./template-parser";

export function parseComponent(cls: ComponentClass) {
  return new TemplateParser().parse((cls as typeof Component).template ?? "");
}

type Entry = ComponentRegistry[string];
type Host = {
  owner: object;
  mount: (cls: ComponentClass) => void;
  report: (error: unknown, silent?: boolean) => void;
};
type Attempt = Set<Host>;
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
async function load(entry: Entry, hosts: Attempt) {
  let cls: ComponentClass, failure: unknown;
  try {
    const loaded = await (entry.component as () => Promise<ComponentClass>)();
    entry.nodes = parseComponent(loaded);
    entry.component = loaded;
    delete entry.lazy;
    cls = loaded;
  } catch (error) {
    // A synchronous throw must still let the parent finish mounting first.
    await Promise.resolve();
    failure = error;
  }
  // A handler can now start a new attempt with a fresh set of hosts.
  pending.delete(entry);
  for (const host of hosts) {
    if (!cls) host.report(failure, repeated(entry, host.owner, hosts));
    else {
      try { host.mount(cls); } catch (error) { host.report(error); }
    }
  }
  hosts.clear();
}

export function subscribe(entry: Entry, host: Host) {
  let hosts = pending.get(entry);
  if (hosts) hosts.add(host);
  else {
    hosts = new Set([host]);
    pending.set(entry, hosts);
    void load(entry, hosts);
  }
  // Do not close over the first host in a pending async loader frame.
  return hosts.delete.bind(hosts, host);
}
