import type { Component, ComponentClass, ComponentRegistry } from "./component";
import { TemplateParser } from "./template-parser";

type Entry = ComponentRegistry[string];
type Host = { mount: (cls: ComponentClass) => void; report: (error: unknown) => void };
const pending = new WeakMap<Entry, Set<Host>>();

// A pending import belongs to the registry entry. Detached hosts unsubscribe
// immediately, even when the loader never settles.
async function load(entry: Entry, hosts: Set<Host>) {
  let cls: ComponentClass;
  try {
    cls = await (entry.component as () => Promise<ComponentClass>)();
    entry.nodes = new TemplateParser().parse((cls as typeof Component).template ?? "");
    entry.component = cls;
    delete entry.lazy;
  } catch (error) {
    // Even a synchronous importer failure must let the parent finish mounting
    // before an error handler can request a fresh render.
    await Promise.resolve();
    // Clear once before a handler can start a retry.
    pending.delete(entry);
    for (const host of hosts) host.report(error);
    hosts.clear();
    return;
  }
  pending.delete(entry);
  for (const host of hosts) {
    try { host.mount(cls); } catch (error) { host.report(error); }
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
  return () => hosts.delete(host);
}
