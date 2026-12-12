import { rowTemplate } from "./row-template";
import { descriptor } from "./utils";
import { claim, clear } from "./mount";
import { abortOwner } from "./abort";
import { bindingError, elementError } from "./diagnostics";
import { type BoundNode, mounts, destroyChildren, bindingsFor, replaceChildren, firstChild, detach, trackEffect, refreshChildren, destroyInstance, destroyNode, removeNode } from "./dom-lifecycle";
import { bindingFailed } from "./owned-updates";
import type { Component, ComponentClass, ComponentRegistry } from "./component";
import { TemplateInterpreter } from "./interpreter";
import { Router, RouteConfig, templateRoutes } from "./router";
import { Scope, LocalScope, keyedArgs } from "./scope";
import { attributeWriter } from "./attributes";
import { bindControl, selection, optionsChanged, syncControl, valueChanged } from "./controls";
import { observe, retainDependencies, untracked } from "./signal";
import { parseComponent, mountLazy } from "./lazy";
import { reconcile, trackRowBinding, useDOMRefresh, type ReuseOwner, type Row } from "./keyed";
import { append, Boundary, type RenderParent } from "./boundary";
import { bindings, captureSlots } from "./template-bindings";
import { queueUpdate, inMount, syncMount, updating, isPending } from "./scheduler";
import * as KErrorCode from "./types/codes";
import { KasperError, KErrorCodeType } from "./types/error";
import { observeResult, handleError, type ErrorHandlerFn } from "./error-handler";
import * as KNode from "./types/nodes";

function instanceScope(entity: object, parent?: Scope) {
  const scope = new Scope(parent, entity);
  scope.caller = parent;
  scope.set("$instance", entity);
  return scope;
}

function queueStructure(boundary: Boundary, task: () => void) {
  const instance = boundary.owner;
  queueUpdate(instance, () => {
    if (boundary.disposed || boundary.outer?.blocker) return;
    task();
    if (!boundary.disposed) optionsChanged(boundary.parent, instance);
  }, boundary);
}

function disposed(parent?: BoundNode | Boundary, mount?: object) {
  return (parent instanceof Boundary ? parent.disposed : parent && bindingsFor(parent).$kasperEffects === null) ||
    (mount !== undefined && mounts.get(parent) !== mount);
}

function insert(parent: RenderParent, child: BoundNode, token?: object) {
  // A binding or component argument can replace its own mount before the
  // new child has been inserted and become visible to normal teardown.
  if (disposed(parent, token)) {
    destroyNode(child);
    return false;
  }
  append(parent, child);
  return bindingsFor(child).$kasperEffects !== null;
}

type IfElseNode = [KNode.Element<RenderParent>, KNode.Attribute, KNode.Attribute?];
type Branch = ReuseOwner & { scope: Scope; match: IfElseNode };

export class Transpiler implements KNode.KNodeVisitor<void, RenderParent> {
  private branch?: ReuseOwner;
  private interpreter = new TemplateInterpreter();
  public registry: ComponentRegistry;
  public mode: "development" | "production" = "development";

  readonly onError?: ErrorHandlerFn;

  constructor(options?: { registry: ComponentRegistry; onError?: ErrorHandlerFn }) {
    this.onError = options?.onError;
    this.registry = { router: { component: Router }, ...options?.registry };
  }

  // All mount paths, including dev hot replacement, enter here. The lexical
  // parent can differ from the active scope when a lazy import resolves.
  private renderComponentInstance(
    instance: Component & { $slots?: Record<string, unknown> },
    nodes: KNode.KNode[],
    element: HTMLElement,
    parent?: Scope,
    slots?: Record<string, unknown>,
    branch = this.branch
  ): void {
    let rendering = false, pending = false;
    // A page may mount during a keyed row's render. Only lexical children
    // inherit that row's blockers and its synchronous mount.
    const createdIn = parent && syncMount;
    const render = (initial: boolean) => untracked(() => this.renderIn(this.interpreter.scope, parent && branch, () => {
      const signal = instance.$abortController?.signal;
      if (rendering) {
        pending = true;
        return;
      }
      rendering = true;
      try {
        for (let pass = 0; !signal?.aborted; pass++) {
          if (pass === 100) throw Error("Recursive component update limit exceeded");
          if ((!initial || pass) && !clear(this, element, signal)) return;
          // Requests from onDestroy are satisfied by the render about to run.
          pending = false;
          if (slots) instance.$slots = slots;
          this.interpreter.scope = instanceScope(instance, parent);
          // A sibling can request render() during setup. Share its mount
          // only while that original render is still in progress.
          const mount = createdIn && createdIn === syncMount ? createdIn : undefined;
          inMount(() => this.createSiblings(nodes, element), mount);
          // A lazy or manual render can change the text of an option.
          if (!mount) optionsChanged(element);
          if (initial && !pass && !signal?.aborted) observeResult(instance.onMount?.(), instance);
          if (!pending && !signal?.aborted && updating !== instance) observeResult(instance.onRender?.(), instance);
          if (!pending) return;
        }
      } catch (error) {
        if (bindingsFor(element).$kasperInstance === instance) {
          // The caller owns the host. Hot replacement can reuse it after
          // a failed edit; manual render() can retry with the same instance.
          clear(this, element, undefined, initial);
        }
        throw error;
      } finally {
        rendering = false;
      }
    }));
    instance.$render = () => render(false);
    render(true);
  }

  public resolveNodes(tag: string): KNode.KNode[] {
    const entry = this.registry[tag];
    return entry.nodes ??= parseComponent(entry.component as ComponentClass);
  }

  // A nearer accessor or field masks an inherited method without reading it.
  private bindMethods(entity: any): void {
    const seen = new Set(["constructor"]);
    for (let proto = Object.getPrototypeOf(entity); proto && proto !== Object.prototype; proto = Object.getPrototypeOf(proto)) {
      for (const key of Object.getOwnPropertyNames(proto)) {
        if (seen.has(key) || descriptor(entity, key)) continue;
        seen.add(key);
        const value = !descriptor(proto, key)?.get && entity[key];
        if (typeof value === "function") entity[key] = value.bind(entity);
      }
    }
  }

  // Capture scope and branch for queued effects and direct keyed refreshes.
  // Passing a template node installs an effect with source diagnostics.
  // Pass the target alongside the existing diagnostic node so repeated
  // text bindings can share one callback instead of closing over both.
  private binding<N extends KNode.KNode, T = void>(
    node: N, fn: (node: N, target: T) => void, target?: T,
  ): () => void {
    const scope = this.interpreter.scope;
    const mount = syncMount;
    const branch = this.branch;
    const refresh = (): void => {
      // A hook in another mount may write one of our signals. Preserve
      // this binding's queued update order and its own error handling.
      if (syncMount && syncMount !== mount) return inMount(refresh, null);
      if (node && branch?.boundary.blocker) return retainDependencies();
      try {
        this.renderIn(scope, branch, fn, node, target);
      } catch (cause) {
        const instance = scope.get("$instance");
        const error = node ? bindingError(cause, instance, node, this.mode) : cause;
        if (node && syncMount) throw error;
        bindingFailed(cause);
        untracked(() => handleError(error, "render", instance));
      }
    };
    if (!node) return refresh;
    const stop = observe(refresh);
    trackRowBinding(branch, stop);
    return stop;
  }

  public transpile(
    nodes: KNode.KNode[],
    entity: any,
    container: Element
  ): Node {
    const mount = claim(container);
    if (!mount || !clear(this, container)) return container;
    if (entity && typeof entity === "object") this.bindMethods(entity);
    const scope = instanceScope(entity);
    try {
      this.renderIn(scope, undefined, () => inMount(() => this.createSiblings(nodes, container, mount), mount));
      optionsChanged(container);
      return container;
    } catch (error) {
      if (mounts.get(container) === mount) clear(this, container);
      throw error;
    }
  }

  // Keep the public DOM visitor signatures. Internal visits can also
  // target the comment range of a structural directive.
  public visitElementKNode(node: KNode.Element, parent?: Node): void;
  public visitElementKNode(node: KNode.Element, parent?: RenderParent): void {
    this.createElement(node, parent);
  }

  public visitTextKNode(node: KNode.Text, parent?: Node): void;
  public visitTextKNode(node: KNode.Text, parent?: RenderParent): void {
    const dynamic = node.value.includes("{{");
    if (disposed(parent)) return;
    const text: Text & BoundNode = document.createTextNode(dynamic ? "" : node.value);
    append(parent, text);
    if (!dynamic || text.$kasperEffects === null) return;
    this.bindText(node, text);
  }

  private bindText(node: KNode.Text, text: Text & BoundNode) {
    const stop = this.binding(node, this.updateText, text);
    // Text cannot have named form controls and owns only this binding.
    // Evaluation itself can unmount the text before the disposer is ready.
    if (text.$kasperEffects === null) stop();
    else text.$kasperEffects = [stop];
  }

  private updateText = (node: KNode.Text, text: Text & BoundNode) => {
    const boundary = this.branch?.boundary;
    const newValue = this.interpreter.render(node);
    const instance = this.interpreter.scope.get("$instance");
    // Structural refresh must re-read mutable rows, but unchanged text
    // needs no new commit. Always supersede an earlier pending write.
    if (updating && updating === instance && text.data === newValue && !isPending(instance, text)) return;
    queueUpdate(instance, () => {
      if (text.$kasperEffects !== null && !boundary?.blocker && text.data !== newValue) {
        text.data = newValue;
        optionsChanged(text.parentNode, instance);
      }
    }, text);
  };

  public visitAttributeKNode(node: KNode.Attribute, parent?: Node): void {
    if (!parent) return;
    const element = parent as Element;
    if (!node.value.includes("{{")) {
      element.setAttribute(node.name, node.value);
      return;
    }
    // Attributes can be replaced independently of their element.
    trackEffect(element, this.binding(node, () => {
      Element.prototype.setAttribute.call(element, node.name, this.interpreter.render(node));
      if (node.name === "value") valueChanged(element, this.interpreter.scope.get("$instance"));
    }));
  }

  public visitCommentKNode(_node: KNode.Comment, _parent?: Node): void {
    // template comments are stripped from DOM output
  }

  // Slot contents have the caller's lexical scope but belong to the branch
  // that rendered them. Carry both through nested structural updates.
  private renderIn<T, N = void, V = void>(
    scope: Scope, branch: ReuseOwner | undefined,
    render: (node: N, target: V) => T, node?: N, target?: V,
  ): T {
    const previous = this.interpreter.scope;
    const enclosing = this.branch;
    this.interpreter.scope = scope;
    this.branch = branch;
    try {
      return render(node, target);
    } finally {
      this.branch = enclosing;
      this.interpreter.scope = previous;
    }
  }

  private doIf(expressions: IfElseNode[], parent: RenderParent): void {
    const boundary = new Boundary(parent, "if", this.branch?.boundary, this.interpreter.scope.get("$instance"));
    let active: Branch | undefined;

    boundary.track(this.binding(expressions[0][1], () => {
      const parent = new Scope(this.interpreter.scope);
      let scope = parent;
      let match: IfElseNode | undefined;
      let source: KNode.Attribute;
      try {
        // Alternate declarations are local to their own condition and body.
        match = expressions.find(([, attr, local]) => {
          scope = local ? new LocalScope(parent) : parent;
          if (local) {
            source = local;
            this.interpreter.execute(local.value, scope);
          }
          source = attr;
          return attr.name === "@else" || this.interpreter.execute(attr.value, scope);
        });
      } catch (error) {
        // A failed branch must not leave controls bound to a previous item.
        queueStructure(boundary, () => {
          active = undefined;
          boundary.clear();
        });
        bindingFailed(error);
        throw bindingError(error, boundary.owner, source, this.mode);
      }
      queueStructure(boundary, () => {
        const first = boundary.start.nextSibling;
        if (active && active.match === match && !active.failed) {
          // Refresh condition assignments without losing the mounted reference.
          scope.set("$ref", active.scope.values.$ref);
          active.scope.parent = scope.parent;
          active.scope.init(scope.values);
          refreshChildren(first, boundary.end);
          return;
        }
        active = undefined;
        boundary.clear();
        if (!match || boundary.disposed) return;
        const branch = { match: match, scope: scope, boundary: boundary };
        try {
          this.renderIn(scope, branch, () => match[0].accept(this, boundary));
          if (scope.keyed) active = branch;
        } catch (error) {
          // A fragment may already have mounted siblings before a child failed.
          boundary.clear();
          throw error;
        }
      });
    }));
  }

  private doEach(each: KNode.Attribute, node: KNode.Element, parent: RenderParent, keyAttr?: KNode.Attribute) {
    const originalScope = this.interpreter.scope;
    const boundary = new Boundary(parent, "each", this.branch?.boundary, originalScope.get("$instance"));
    const mounted = keyAttr && new Map<unknown, Row>();

    const branch = { boundary: boundary };

    boundary.track(this.binding(each, () => {
      try {
        const [name, indexKey, iterable] = this.interpreter.execute(each.value, originalScope, "each");
        // Both iterators and keys may read signals. Resolve them under
        // the loop effect before scheduling any DOM changes.
        const pending = keyAttr && new Map<unknown, Scope>();
        const items: unknown[] = [];
        let index = 0;
        const rowScope = (item: unknown) => {
          const scope = new LocalScope(originalScope, undefined, !!keyAttr);
          scope.set(name, item);
          if (indexKey) scope.set(indexKey, index++);
          return scope;
        };
        for (const item of iterable) {
          if (boundary.disposed) return;
          if (keyAttr) {
            const scope = rowScope(item);
            const key = this.interpreter.execute(keyAttr.value, scope);
            if (this.mode === "development" && pending.has(key)) {
              console.warn(`[Kasper] Duplicate key detected in @each: "${key}". Use unique keys.`);
            }
            pending.set(key, scope);
          } else items.push(item);
        }
        queueStructure(boundary, () => {
          // Build once on demand. Pure reorders need no template, and edits
          // to public nodes between list updates must affect new rows.
          let template: ReturnType<typeof rowTemplate> | null;
          const render = (scope: Scope, target: Boundary, owner = branch) =>
            this.renderIn(scope, owner, () => {
              if (template === undefined) {
                const repeated = (pending?.size ?? items.length) > 1;
                template = repeated && !selection.has(boundary.parent) && this.constructor === Transpiler
                  ? rowTemplate(node, this, this.interpreter, this.bindText.bind(this), boundary.owner?.$abortController?.signal)
                  : null;
              }
              return template && !boundary.owner?.$abortController?.signal.aborted
                ? template(target) : this.createElement(node, target);
            });
          if (pending) return reconcile(boundary, mounted, pending, node.name === "void" || node.name === "slot", render);
          boundary.clear();
          for (const item of items) {
            if (boundary.disposed) break;
            render(rowScope(item), boundary);
          }
        });
      } catch (error) {
        queueStructure(boundary, () => {
          mounted?.clear();
          boundary.clear();
        });
        throw error;
      }
    }));
  }

  private createSiblings(nodes: KNode.KNode<RenderParent>[], parent?: RenderParent, mount = mounts.get(parent)): void {
    let current = 0;
    const initialScope = this.interpreter.scope;

    const owner = initialScope.get("$instance")?.$abortController?.signal;
    while (current < nodes.length && !owner?.aborted) {
      if (disposed(parent, mount)) break;
      const node = nodes[current++];
      if (node.type === "element") {
        const el = node as KNode.Element;

        const attrs = bindings(el, this);
        const attr = attrs.structures[0];
        if (attr || attrs.directives["@let"]) useDOMRefresh(this.branch);
        if (attr?.name.startsWith("@else")) {
          this.error(KErrorCode.MISPLACED_CONDITIONAL, { name: attr.name.slice(1) }, el.name);
        }

        // @let applies to this element and later siblings.
        const $let = attrs.directives["@let"];
        if ($let) {
          const scope = this.interpreter.scope = new LocalScope(this.interpreter.scope);
          if (initialScope.keyed) {
            // A declaration can precede a fragment or an empty conditional.
            // Keep its refresh in document order before any dependent binding.
            const marker: BoundNode = document.createComment("let");
            marker.$kasperRefresh = this.binding(undefined, () => {
              const old = scope.values;
              scope.init();
              try { this.interpreter.execute($let.value); }
              finally {
                // A failed initializer must not expose a same-named parent
                // binding to an input. Preserve the element's own reference.
                for (const key of Object.keys(old)) {
                  if (!(key in scope.values)) scope.set(key, key === "$ref" ? old[key] : undefined);
                }
              }
            });
            if (!insert(parent, marker, mount)) break;
            untracked(() => this.interpreter.execute($let.value));
          } else this.interpreter.execute($let.value);
        }

        if (attr?.name === "@each") {
          this.doEach(attr, el, parent, attrs.directives["@key"]);
          continue;
        }
        if (attr) {
          const expressions: IfElseNode[] = [[el, attr]];
          while (nodes[current]?.type === "element") {
            const next = nodes[current] as KNode.Element;
            const plan = bindings(next, this);
            const branch = plan.structures[0];
            if (!branch?.name.startsWith("@else")) break;
            expressions.push([next, branch, plan.directives["@let"]]);
            current++;
            if (branch.name === "@else") break;
          }
          this.doIf(expressions, parent);
          continue;
        }
      }
      node.accept(this, parent);
    }

    this.interpreter.scope = initialScope;
  }

  private createInstance(Class: ComponentClass, host: Node, args: Record<string, unknown>) {
    // Field initializers can subscribe before the constructor returns.
    const owner = new AbortController();
    try {
      const instance = untracked(() => new Class({
        args: args, ref: host, transpiler: this, $abortController: owner,
      }));
      this.bindMethods(instance);
      const bindings = bindingsFor(host);
      bindings.$kasperInstance = instance;
      if (bindings.$kasperEffects === null) destroyInstance(host);
      return instance;
    } catch (error) {
      abortOwner(owner);
      throw error;
    }
  }

  private createElement(node: KNode.Element, parent?: RenderParent): Node | undefined {
    let element: HTMLElement;
    const mount = mounts.get(parent);
    const restoreScope = this.interpreter.scope;
    try {
      const attrs = bindings(node);
      if (node.name === "slot" || attrs.directives["@bind"] || node.name.includes("-")) useDOMRefresh(this.branch);
      if (node.name === "slot") {
        // Project in the caller's lexical scope. The same finally block
        // restores our scope for slots, elements and components.
        const name = attrs.directives["@name"]?.value ?? "default";
        const slot = restoreScope.get("$slots")?.[name];
        if (slot) {
          this.interpreter.scope = restoreScope.caller ?? restoreScope;
          this.createSiblings(slot, parent);
        }
        return undefined;
      }

      if (node.name === "void") {
        if (!node.self) this.createSiblings(node.children, parent);
        return;
      }

      element = document.createElement(node.name);
      if (element instanceof HTMLSelectElement || selection.has(parent instanceof Boundary ? parent.parent : parent)) {
        selection.add(element);
      }
      restoreScope.set("$ref", element);

      // Compare against an empty registry without reading a lazy component getter.
      const candidate = this.registry[node.name];
      if (candidate && candidate !== ({} as ComponentRegistry)[node.name]) {
        useDOMRefresh(this.branch);
        const argsAttr = attrs.args;
        const args = untracked(() => this.createComponentArgs(argsAttr));
        const slots = captureSlots(node.children);

        if (!insert(parent, element, mount)) return;

        if (argsAttr.length && restoreScope.keyed) {
          keyedArgs.set(args, false);
          bindingsFor(element).$kasperRefresh = this.binding(undefined, () => {
            try { Object.assign(args, this.createComponentArgs(argsAttr)); }
            catch (error) {
              // Keep the host in the list until retry, but retire controls
              // and handlers before they can write to the previous record.
              if (this.branch) this.branch.failed = true;
              destroyNode(element);
              replaceChildren(element);
              throw error;
            }
          });
        }

        const entry = this.registry[node.name];
        if (entry?.lazy) {
          const branch = this.branch;
          mountLazy(this, element, entry, restoreScope, branch, (cls, fallback, attached) => {
            const nodes = fallback ? parseComponent(cls) : entry.nodes;
            const owner = fallback && branch ? { boundary: branch.boundary } : branch;
            const instance = this.createInstance(cls, element, fallback ? {} : args);
            if (attached()) this.renderComponentInstance(instance, nodes, element, restoreScope, slots, owner);
          });
          return element;
        }

        if (entry?.component) {
          const component = this.createInstance(entry.component as ComponentClass, element, args);
          if (node.name === "router" && component instanceof Router) {
            const routeScope = new Scope(restoreScope, component);
            component.setRoutes(this.extractRoutes(node.children, undefined, routeScope));
          }

          this.renderComponentInstance(component, this.resolveNodes(node.name), element, restoreScope, slots);
        }
        return element;
      }

      for (const listen of attrs.events) listen(element, this.interpreter, this);
      for (const attr of attrs.plain) attr.accept(this, element);
      for (const attr of attrs.shorthand) {
        const instance = restoreScope.get("$instance");
        const boundary = this.branch?.boundary;
        const write = attributeWriter(element, attr.name.slice(1), instance);
        trackEffect(element, this.binding(attr, () => {
          const value = this.interpreter.execute(attr.value);
          queueUpdate(instance, () => {
            if (!disposed(element) && !boundary?.blocker) write(value);
          }, write);
        }));
      }

      if (!insert(parent, element, mount)) return;

      const refAttr = attrs.directives["@ref"];
      if (refAttr) {
        const propName = refAttr.value.trim();
        const instance = restoreScope.get("$instance");
        if (instance) {
          instance[propName] = element;
          trackEffect(element, () => {
            try {
              if (instance[propName] === element) instance[propName] = undefined;
            } catch (error) {
              handleError(error, "render", instance);
            }
          });
        } else {
          restoreScope.set(propName, element);
        }
      }

      if (!node.self) this.createSiblings(node.children, element);
      const binding = attrs.directives["@bind"];
      if (binding) {
        bindControl(element, () => this.interpreter.execute(binding.value, undefined, "reference"), fn => this.binding(binding, fn));
      } else syncControl(element);
      return element;
    } catch (e) {
      // Attribute bindings may already exist before the element is inserted.
      if (element) removeNode(element);
      throw elementError(e, node.name);
    } finally {
      this.interpreter.scope = restoreScope;
    }
  }

  private createComponentArgs(args: KNode.Attribute[]): Record<string, any> {
    const result: Record<string, any> = {};
    for (const arg of args) {
      const key = arg.name.split(":")[1];
      if (this.mode === "development" && /^on/i.test(key) &&
          /^\s*[\w$.]+\s*\(.*\)\s*$/.test(arg.value) && !arg.value.includes("=>")) {
        console.warn(`[Kasper] @:${key}="${arg.value}" runs during render. Pass a handler.`);
      }
      result[key] = this.interpreter.execute(arg.value, undefined, "reference");
    }
    return result;
  }

  // The development hot-replacement engine disposes a host independently.
  private destroyInstance(node: Node) { destroyInstance(node); }

  public destroy(container: Element): void {
    destroyChildren(container);
  }

  public mountRoot(container: Element, tag: string, args: Record<string, unknown> = {}) {
    const nodes = this.resolveNodes(tag);
    const Class = this.registry[tag].component as ComponentClass;
    return this.mountHost(container, tag, Class, args, nodes);
  }

  public mountComponent(Class: ComponentClass, container: HTMLElement, params: Record<string, string> = {}, current?: () => boolean): void {
    const nodes = parseComponent(Class);
    this.mountHost(container, "div", Class, { params: params }, nodes, current);
  }

  private mountHost(container: Element, tag: string, Class: ComponentClass, args: Record<string, unknown>, nodes: KNode.KNode[], current?: () => boolean) {
    const host = document.createElement(tag);
    const mount = claim(container);
    if (!mount) return;
    const stale = () => mounts.get(container) !== mount || (current && !current());
    const instance = this.createInstance(Class, host, args);
    // A constructor or onDestroy hook can synchronously navigate again.
    if (stale()) {
      this.destroyInstance(host);
      return;
    }
    const previous = firstChild(container);
    this.destroy(container);
    if (stale()) {
      if (previous) detach(previous, container);
      this.destroyInstance(host);
      return;
    }
    replaceChildren(container, host);
    if (stale()) { removeNode(host); return; }
    try {
      this.renderComponentInstance(instance, nodes, host);
      return instance;
    } catch (error) {
      removeNode(host);
      throw error;
    }
  }

  public extractRoutes(children: KNode.KNode[], parentGuard?: () => Promise<boolean>, scope?: Scope): RouteConfig[] {
    return templateRoutes(children, source => this.interpreter.execute(source, scope), parentGuard ? [parentGuard] : []);
  }

  public visitDoctypeKNode(_node: KNode.Doctype): void {
    return;
    // return document.implementation.createDocumentType("html", "", "");
  }

  public error(code: KErrorCodeType, args: any, tagName?: string): void {
    if (typeof args === "string") args = { message: args.replace("Runtime Error: ", "") };
    throw new KasperError(code, args, { tag: tagName });
  }
}
