import { eventBinding } from "./events";
import type { Attribute, Element, KNode } from "./types/nodes";

const reserved = new Set(["@if", "@elseif", "@else", "@each", "@let", "@key", "@ref", "@bind", "@slot"]);

class Bindings {
  private source: Attribute[];
  private names: string[];

  constructor(private tag: string, attributes: Attribute[]) {
    this.source = attributes.slice();
    this.names = attributes.map(attr => {
      const name = attr.name;
      if (!name.startsWith("@")) this.plain.push(attr);
      else if (name.startsWith("@on:")) this.events.push(eventBinding(attr));
      else if (name.startsWith("@:")) this.args.push(attr);
      else if (reserved.has(name) || (tag === "slot" && name === "@name")) {
        this.directives[name] ??= attr;
      } else this.shorthand.push(attr);
      return name;
    });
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

// Template nodes are shared across rows and instances. Only classify syntax
// here. Scopes, expression results and disposers belong to individual mounts.
export function bindings(node: Element) {
  if (!node.attributes.length) return empty;
  let result = cache.get(node);
  if (result?.matches(node)) return result;
  result = new Bindings(node.name, node.attributes as Attribute[]);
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
