import { eventBinding } from "./events";
import type { Attribute, Element, KNode } from "./types/nodes";

class Bindings {
  private source: Attribute[];
  private names: string[];

  constructor(private tag: string, attributes: Attribute[]) {
    this.source = attributes.slice();
    this.names = attributes.map(attr => attr.name);
  }

  // TemplateParser exposes mutable nodes. Values can change in place, but
  // changing a directive name or replacing an attribute needs a new plan.
  matches(node: Element) {
    if (node.name !== this.tag || this.source.length !== node.attributes.length) return false;
    for (let i = 0; i < this.source.length; i++) {
      if (this.source[i] !== node.attributes[i] || this.names[i] !== this.source[i].name) return false;
    }
    return true;
  }

  plain: Attribute[] = [];
  shorthand: Attribute[] = [];
  events: ReturnType<typeof eventBinding>[] = [];
  args: Attribute[] = [];
  directives: Record<string, Attribute> = Object.create(null);
}

const empty = new Bindings("", []);
const cache = new WeakMap<Element, Bindings>();
const reserved = new Set(["@if", "@elseif", "@else", "@each", "@let", "@key", "@ref", "@bind", "@slot"]);

// Template nodes are shared across rows and instances. Only classify syntax
// here. Scopes, expression results and disposers belong to individual mounts.
export function bindings(node: Element) {
  if (!node.attributes.length) return empty;
  let result = cache.get(node);
  if (result?.matches(node)) return result;
  result = new Bindings(node.name, node.attributes as Attribute[]);
  for (const attr of node.attributes as Attribute[]) {
    const name = attr.name;
    if (!name.startsWith("@")) result.plain.push(attr);
    else if (name.startsWith("@on:")) result.events.push(eventBinding(attr));
    else if (name.startsWith("@:")) result.args.push(attr);
    else if (reserved.has(name) || (node.name === "slot" && name === "@name")) {
      result.directives[name] ??= attr;
    } else result.shorthand.push(attr);
  }
  cache.set(node, result);
  return result;
}

export function captureSlots(children: KNode[]) {
  const slots: Record<string, KNode[]> = Object.create(null);
  slots.default = [];
  for (const child of children) {
    const attr = child.type === "element" && bindings(child as Element).directives["@slot"];
    const name = attr ? attr.value : "default";
    (slots[name] ??= []).push(child);
  }
  return slots;
}
