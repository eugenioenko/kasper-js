import { bindings } from "./template-bindings";
import * as KNode from "./types/nodes";
import type { ComponentRegistry } from "./component";
import { append, type RenderParent } from "./boundary";
import { mounts, removeNode, type BoundNode } from "./dom-lifecycle";
import { elementError } from "./diagnostics";
import type { Transpiler } from "./transpiler";
import type { TemplateInterpreter } from "./interpreter";

const simple = /^(?:div|span|p|b|i|small|strong|em|li|ul|ol|section|article|header|footer|h[1-6]|tr|td|th|button)$/;

interface RowTemplate {
  base: HTMLElement;
  inner: boolean;
  events: ReturnType<typeof bindings>["events"];
  children: RowTemplate[];
  text?: KNode.Text;
}

// Compile only plain native trees. Stop at every dynamic text binding so a
// getter sees exactly the siblings already installed by the normal visitor.
function prepare(node: KNode.Element, registry: ComponentRegistry, root = true): RowTemplate | undefined {
  if ((node.self && node.children.length) || !simple.test(node.name) || node.name in registry) return;
  for (const attr of node.attributes as KNode.Attribute[]) {
    if (root && (attr.name === "@key" || attr.name === "@each")) continue;
    if (attr.name.startsWith("@on:")) continue;
    if (!/^(?:class|title|id|data-[\w-]+|aria-[\w-]+)$/.test(attr.name) || attr.value.includes("{{")) return;
  }
  const base = document.createElement(node.name);
  const attrs = bindings(node);
  for (const attr of attrs.plain) base.setAttribute(attr.name, attr.value);
  const children: RowTemplate[] = [];
  let text: KNode.Text;
  for (const child of node.children) {
    if (child instanceof KNode.Text && node.children.length === 1) {
      if (child.value.includes("{{")) text = child;
      base.appendChild(document.createTextNode(text ? "" : child.value));
    } else if (child instanceof KNode.Element) {
      const plan = prepare(child, registry, false);
      if (!plan) return;
      children.push(plan);
    } else return;
  }
  // The first leaf can be cloned along with its parent. No user code
  // runs between the two insertions, and its later siblings still wait.
  const first = children[0];
  if (!attrs.events.length && first && !first.inner && !first.children.length) {
    base.appendChild(first.base);
    children.shift();
    return { base: base, inner: true, events: first.events, children: children, text: first.text };
  }
  return { base: base, inner: false, events: attrs.events, children: children, text: text };
}

export function rowTemplate(
  node: KNode.Element, renderer: Transpiler, interpreter: TemplateInterpreter,
  bind: (node: KNode.Text, text: Text) => void, signal?: AbortSignal,
) {
  const plan = prepare(node, renderer.registry);
  if (!plan) return null;
  return (parent: RenderParent) => mount(plan, parent);

  function mount(part: RowTemplate, parent: RenderParent) {
    const el = part.base.cloneNode(true) as HTMLElement & BoundNode;
    const target = part.inner ? el.firstChild : el;
    try {
      interpreter.scope.set("$ref", target);
      for (const listen of part.events) listen(target, interpreter, renderer);
      append(parent, el);
      if (part.text && !signal?.aborted) bind(part.text, target.firstChild as Text);
      for (const child of part.children) {
        if (signal?.aborted || el.$kasperEffects === null || mounts.has(el)) break;
        mount(child, el);
      }
      return el;
    } catch (error) {
      removeNode(el);
      throw elementError(error, (target as Element).localName);
    }
  }
}
