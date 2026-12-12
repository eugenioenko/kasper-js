import { type BoundNode, trackEffect, trackBoundary, clearBoundary, refreshChildren, destroyInstance, destroyNode } from "./dom-lifecycle";
import { bindingFailed, keyedArgs, type Component, type ComponentClass, type ComponentRegistry } from "./component";
import { TemplateInterpreter } from "./interpreter";
import { Router, RouteConfig, templateRoutes } from "./router";
import { Scope, CallbackScope, LocalScope } from "./scope";
import { bindEvent } from "./events";
import { attributeWriter } from "./attributes";
import { bindControl, optionsChanged, syncControl } from "./controls";
import { effect, untracked } from "./signal";
import { subscribe } from "./lazy";
import { reconcile, type Row } from "./keyed";
import { Boundary } from "./boundary";
import { bindings, captureSlots } from "./template-bindings";
import { TemplateParser } from "./template-parser";
import { queueUpdate, flushSync, isBatching, isUpdating } from "./scheduler";
import { KasperError, KErrorCode, KErrorCodeType } from "./types/error";
import { handleError, type ErrorHandlerFn } from "./error-handler";
import * as KNode from "./types/nodes";

// Different apps can synchronously claim the same root during construction
// or teardown. Only the latest mount may replace its children.
const mounts = new WeakMap<Node, object>();

function claim(container: BoundNode) {
  if (container.$kasperEffects === null) delete container.$kasperEffects;
  const token = {};
  mounts.set(container, token);
  return token;
}

function disposed(parent?: BoundNode | Boundary) {
  return parent instanceof Boundary ? parent.disposed : parent?.$kasperEffects === null;
}

function insert(parent: Node | Boundary, child: BoundNode, token?: object) {
  // A binding or component argument can replace its own mount before the
  // new child has been inserted and become visible to normal teardown.
  if (disposed(parent) || (token && mounts.get(parent as Node) !== token)) {
    destroyNode(child);
    return false;
  }
  if (parent instanceof Boundary) parent.insert(child);
  else parent?.appendChild(child);
  return child.$kasperEffects !== null;
}

type IfElseNode = [KNode.Element, KNode.Attribute, KNode.Attribute?];
type Branch = { match: IfElseNode; scope: Scope; failed?: boolean };

export class Transpiler implements KNode.KNodeVisitor<void> {
  private branch?: Branch;
  private templateParser = new TemplateParser();
  private interpreter = new TemplateInterpreter();
  public registry: ComponentRegistry = {};
  public mode: "development" | "production" = "development";

  readonly onError?: ErrorHandlerFn;

  constructor(options?: { registry: ComponentRegistry; onError?: ErrorHandlerFn }) {
    this.onError = options?.onError;
    this.registry["router"] = { component: Router };
    if (!options) return;
    if (options.registry) {
      this.registry = { ...this.registry, ...options.registry };
    }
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
    const render = (initial: boolean) => untracked(() => {
      const signal = instance.$abortController?.signal;
      if (signal?.aborted) return;
      if (rendering) {
        pending = true;
        return;
      }
      rendering = true;
      const previous = this.interpreter.scope;
      const enclosing = this.branch;
      this.branch = branch;
      try {
        let pass = 0;
        do {
          if (pass === 100) throw Error("Recursive component update limit exceeded");
          if (!initial || pass) {
            this.destroy(element);
            if (signal?.aborted) return;
            element.replaceChildren();
          }
          // Requests from onDestroy are satisfied by the render about to run.
          pending = false;
          if (slots) instance.$slots = slots;
          const scope = this.interpreter.scope = new Scope(parent, instance);
          scope.set("$instance", instance);
          flushSync(() => this.createSiblings(nodes, element));
          if (initial && !pass && !signal?.aborted) instance.onMount?.();
          if (!pending && !signal?.aborted && !isUpdating(instance)) instance.onRender?.();
          pass++;
        } while (pending && !signal?.aborted);
      } catch (error) {
        if ((element as BoundNode).$kasperInstance === instance) {
          // The caller owns the host. Hot replacement can reuse it after
          // a failed edit; manual render() can retry with the same instance.
          if (initial) this.destroyInstance(element);
          this.destroy(element);
          element.replaceChildren();
        }
        throw error;
      } finally {
        rendering = false;
        this.branch = enclosing;
        this.interpreter.scope = previous;
      }
    });
    instance.$render = () => render(false);
    render(true);
  }

  public resolveNodes(tag: string): KNode.KNode[] {
    const entry = this.registry[tag];
    if (entry.nodes !== undefined) return entry.nodes;
    const source = (entry.component as any).template;
    if (!source) {
      entry.nodes = [];
      return entry.nodes;
    }
    entry.nodes = this.templateParser.parse(source);
    return entry.nodes;
  }

  private bindMethods(entity: any): void {
    if (!entity || typeof entity !== "object") return;

    let proto = Object.getPrototypeOf(entity);
    while (proto && proto !== Object.prototype) {
      for (const key of Object.getOwnPropertyNames(proto)) {
        if (Object.getOwnPropertyDescriptor(proto, key)?.get) continue;
        if (
          typeof entity[key] === "function" &&
          key !== "constructor" &&
          !Object.prototype.hasOwnProperty.call(entity, key)
        ) {
          entity[key] = entity[key].bind(entity);
        }
      }
      proto = Object.getPrototypeOf(proto);
    }
  }

  private bindingError(error: unknown, instance: any, node: KNode.KNode) {
    const err = error instanceof KasperError ? error : new KasperError(
      KErrorCode.RUNTIME_ERROR, { message: error instanceof Error ? error.message : String(error) }
    );
    if (err !== error) err.cause = error;
    if (err.directive) return err;

    const source = instance?.constructor?.$source;
    err.component = instance?.constructor?.name;
    err.file = source?.file;
    err.line = (source?.offset ?? 0) + node.line;
    err.directive = node.type === "attribute" ? (node as KNode.Attribute).name : "{{ }}";
    err.message += `\n  at ${err.file ?? err.component ?? "template"}:${err.line} (${err.directive})`;

    const name = err.code === KErrorCode.NOT_A_FUNCTION && err.args.name;
    if (name && instance && this.mode === "development") {
      // Suggest a method one insertion, deletion or substitution away.
      const similar = Object.keys(instance).find(key => {
        if (key === name || Math.abs(key.length - name.length) > 1 ||
            typeof Object.getOwnPropertyDescriptor(instance, key)?.value !== "function") return false;
        let i = 0;
        while (key[i] === name[i]) i++;
        return key.slice(i + Number(key.length >= name.length)) === name.slice(i + Number(name.length >= key.length));
      });
      err.hint = similar ? `Did you mean "${similar}"?` : "Check the method name and template imports.";
      err.message += "\n  " + err.hint;
    }
    return err;
  }

  // Creates an effect that restores the current scope on every re-run,
  // so effects set up inside @each always evaluate in their item scope.
  private scopedEffect(node: KNode.KNode, fn: () => void): () => void {
    const scope = this.interpreter.scope;
    return effect(() => {
      const prev = this.interpreter.scope;
      this.interpreter.scope = scope;
      try {
        fn();
      } catch (e) {
        const instance = scope.get("$instance");
        const error = this.bindingError(e, instance, node);
        if (!isBatching()) throw error;
        bindingFailed(e);
        untracked(() => handleError(error, "render", instance));
      } finally {
        this.interpreter.scope = prev;
      }
    });
  }

  // Wraps a refresh function so it restores the correct scope when called
  // directly by refreshNode (outside of the signal effect machinery).
  private scopedRefresh(fn: () => void): () => void {
    const scope = this.interpreter.scope;
    return () => {
      const prev = this.interpreter.scope;
      this.interpreter.scope = scope;
      try {
        fn();
      } catch (error) {
        bindingFailed(error);
        handleError(error, "render", scope.get("$instance"));
      } finally {
        this.interpreter.scope = prev;
      }
    };
  }

  public transpile(
    nodes: KNode.KNode[],
    entity: any,
    container: Element
  ): Node {
    const mount = claim(container);
    this.destroy(container);
    if (mounts.get(container) !== mount) return container;
    container.replaceChildren();
    this.bindMethods(entity);
    this.interpreter.scope = new Scope(null, entity);
    this.interpreter.scope.set("$instance", entity);
    try {
      flushSync(() => this.createSiblings(nodes, container, mount));
      return container;
    } catch (error) {
      if (mounts.get(container) === mount) this.destroy(container);
      if (mounts.get(container) === mount) container.replaceChildren();
      throw error;
    }
  }

  public visitElementKNode(node: KNode.Element, parent?: Node): void {
    this.createElement(node, parent);
  }

  public visitTextKNode(node: KNode.Text, parent?: Node): void {
    const dynamic = node.value.includes("{{");
    const text = document.createTextNode(dynamic ? "" : node.value);
    if (!insert(parent, text) || !dynamic) return;
    const option = parent instanceof HTMLOptionElement ? parent : null;
    const stop = this.scopedEffect(node, () => {
      const newValue = this.interpreter.render(node.value);
      const instance = this.interpreter.scope.get("$instance");
      if (instance) {
        queueUpdate(instance, () => {
          if (text.data !== newValue) {
            text.data = newValue;
            if (option) optionsChanged(option.parentNode, instance);
          }
        }, text);
      } else {
        text.textContent = newValue;
      }
    });
    trackEffect(text, stop);
  }

  public visitAttributeKNode(node: KNode.Attribute, parent?: Node): void {
    if (!parent) return;
    const element = parent as Element;
    if (!node.value.includes("{{")) {
      element.setAttribute(node.name, node.value);
      return;
    }
    // Attributes can be replaced independently of their element.
    trackEffect(element, this.scopedEffect(node, () => {
      Element.prototype.setAttribute.call(element, node.name, this.interpreter.render(node.value));
      if (node.name === "value") {
        if (element instanceof HTMLOptionElement) optionsChanged(element.parentNode, this.interpreter.scope.get("$instance"));
        else if (element instanceof HTMLInputElement) syncControl(element);
      }
    }));
  }

  public visitCommentKNode(_node: KNode.Comment, _parent?: Node): void {
    // template comments are stripped from DOM output
  }

  private queueStructure(instance: Component, boundary: Boundary, task: () => void) {
    if (!instance) return task();
    queueUpdate(instance, () => {
      task();
      if (!boundary.disposed) optionsChanged(boundary.parent, instance);
    }, boundary);
  }

  // Slot contents have the caller's lexical scope but belong to the branch
  // that rendered them. Carry both through nested structural updates.
  private renderIn<T>(scope: Scope, branch: Branch | undefined, render: () => T): T {
    const previous = this.interpreter.scope;
    const enclosing = this.branch;
    this.interpreter.scope = scope;
    this.branch = branch;
    try {
      return render();
    } finally {
      this.branch = enclosing;
      this.interpreter.scope = previous;
    }
  }

  private doIf(expressions: IfElseNode[], parent: Node): void {
    const boundary = new Boundary(parent, "if");
    let active: Branch | undefined;

    trackBoundary(boundary, () => this.scopedEffect(expressions[0][1], () => {
      const instance = this.interpreter.scope.get("$instance");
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
        this.queueStructure(instance, boundary, () => {
          active = undefined;
          if (!boundary.disposed) clearBoundary(boundary);
        });
        bindingFailed(error);
        throw this.bindingError(error, instance, source);
      }
      this.queueStructure(instance, boundary, () => {
        if (boundary.disposed) return;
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
        clearBoundary(boundary);
        if (!match || boundary.disposed) return;
        const branch = scope.keyed ? { match: match, scope: scope } : undefined;
        try {
          this.renderIn(scope, branch, () => match[0].accept(this, boundary as unknown as Node));
          active = branch;
        } catch (error) {
          // A fragment may already have mounted siblings before a child failed.
          clearBoundary(boundary);
          throw error;
        }
      });
    }));
  }

  private doEach(each: KNode.Attribute, node: KNode.Element, parent: Node) {
    const keyAttr = bindings(node).directives["@key"];
    const boundary = new Boundary(parent, "each");
    const originalScope = this.interpreter.scope;
    const instance = originalScope.get("$instance");
    const mounted = keyAttr && new Map<unknown, Row>();

    const branch = this.branch;
    const render = (scope: Scope, target: Boundary) =>
      this.renderIn(scope, branch, () => this.createElement(node, target as unknown as Node));

    trackBoundary(boundary, () => this.scopedEffect(each, () => {
      const [name, indexKey, iterable] = this.interpreter.execute(each.value, originalScope, true);
      let index = 0;
      const rowScope = (item: unknown) => {
        const scope = new Scope(originalScope, { [name]: item }, !!keyAttr);
        if (indexKey) scope.set(indexKey, index++);
        return scope;
      };

      // Evaluate keys while the loop effect is active so signal reads are tracked.
      let task: () => void;
      if (keyAttr) {
        const pending = new Map<unknown, Scope>();
        for (const item of iterable) {
          const scope = rowScope(item);
          const key = this.interpreter.execute(keyAttr.value, scope);
          if (this.mode === "development" && pending.has(key)) {
            console.warn(`[Kasper] Duplicate key detected in @each: "${key}". Keys must be unique to ensure correct reconciliation.`);
          }
          pending.set(key, scope);
        }
        task = () => reconcile(boundary, mounted, pending, node.name === "void" || node.name === "slot", render);
      } else {
        task = () => {
          if (boundary.disposed) return;
          clearBoundary(boundary);
          for (const item of iterable) {
            if (boundary.disposed) break;
            render(rowScope(item), boundary);
          }
        };
      }
      this.queueStructure(instance, boundary, task);
    }));
  }

  private createSiblings(nodes: KNode.KNode[], parent?: Node, mount = mounts.get(parent)): void {
    let current = 0;
    const initialScope = this.interpreter.scope;

    const owner = initialScope.get("$instance")?.$abortController?.signal;
    while (current < nodes.length && !owner?.aborted) {
      if (disposed(parent) || (mount && mounts.get(parent) !== mount)) break;
      const node = nodes[current++];
      if (node.type === "element") {
        const el = node as KNode.Element;

        // 1. Process @let (leaks to siblings and available to other directives on this node)
        const directives = bindings(el).directives;
        const $let = directives["@let"];
        if ($let) {
          const scope = this.interpreter.scope = new LocalScope(this.interpreter.scope);
          if (initialScope.keyed) {
            // A declaration can precede a fragment or an empty conditional.
            // Keep its refresh in document order before any dependent binding.
            const marker: BoundNode = document.createComment("let");
            marker.$kasperRefresh = this.scopedRefresh(() => {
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

        // 2. Validation: Structural directives are mutually exclusive
        const ifAttr = directives["@if"];
        const elseifAttr = directives["@elseif"];
        const elseAttr = directives["@else"];
        const $each = directives["@each"];

        if (this.mode === "development") {
          const structuralCount = [ifAttr, elseifAttr, elseAttr, $each].filter(a => a).length;
          if (structuralCount > 1) {
            this.error(KErrorCode.MULTIPLE_STRUCTURAL_DIRECTIVES, {}, el.name);
          }
        }

        // 3. Process structural directives (one will match and continue)
        if ($each) {
          this.doEach($each, el, parent!);
          continue;
        }

        if (ifAttr) {
          const expressions: IfElseNode[] = [[el, ifAttr]];

          while (current < nodes.length) {
            const next = nodes[current];
            if (next.type !== "element") break;
            const attrs = bindings(next as KNode.Element).directives;
            const attr = attrs["@elseif"] ?? attrs["@else"];
            if (attr) {
              expressions.push([next as KNode.Element, attr, attrs["@let"]]);
              current += 1;
            } else {
              break;
            }
          }

          this.doIf(expressions, parent!);
          continue;
        }
        const misplaced = elseifAttr ?? elseAttr;
        if (misplaced) {
          this.error(KErrorCode.MISPLACED_CONDITIONAL, { name: misplaced.name.slice(1) }, el.name);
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
      (host as BoundNode).$kasperInstance = instance;
      if ((host as BoundNode).$kasperEffects === null) destroyInstance(host);
      return instance;
    } catch (error) {
      owner.abort();
      throw error;
    }
  }

  private createElement(node: KNode.Element, parent?: Node): Node | undefined {
    let element: Node;
    const mount = mounts.get(parent);
    const restoreScope = this.interpreter.scope;
    try {
      const attrs = bindings(node);
      if (node.name === "slot") {
        const nameAttr = attrs.directives["@name"];
        const name = nameAttr ? nameAttr.value : "default";
        const slots = this.interpreter.scope.get("$slots");
        if (slots && slots[name]) {
          const prev = this.interpreter.scope;
          // Restore the scope where the slot content was defined (Lexical Scoping).
          // We store the scope reference directly on the Array instance to avoid changing signatures.
          if (slots[name].scope) this.interpreter.scope = slots[name].scope;
          this.createSiblings(slots[name], parent);
          this.interpreter.scope = prev;
        }
        return undefined;
      }

      const isVoid = node.name === "void";
      const isComponent = !!this.registry[node.name];

      element = isVoid ? parent : document.createElement(node.name);

      if (element && element !== parent) {
        this.interpreter.scope.set("$ref", element);
      }

      if (isComponent) {
        const argsAttr = attrs.args;
        const args = untracked(() => this.createComponentArgs(argsAttr));
        const slots = captureSlots(node.children, restoreScope);

        if (!insert(parent, element, mount)) return;

        if (argsAttr.length && restoreScope.keyed) {
          keyedArgs.add(args);
          (element as BoundNode).$kasperRefresh = this.scopedRefresh(() => {
            Object.assign(args, this.createComponentArgs(argsAttr));
          });
        }

        if (this.registry[node.name]?.lazy) {
          const entry = this.registry[node.name];
          const branch = this.branch;

          let active = true;
          let unsubscribe: (() => void) | undefined;
          trackEffect(element, () => {
            active = false;
            unsubscribe?.();
          });

          const attached = () => {
            if (active && element.parentNode) return true;
            destroyNode(element);
            return false;
          };
          const mount = (cls: ComponentClass, nodes: KNode.KNode[], props: Record<string, unknown>) => {
            const instance = this.createInstance(cls, element, props);
            if (!attached()) return;
            this.renderComponentInstance(instance, nodes, element as HTMLElement, restoreScope, slots, branch);
            attached();
          };
          if (entry.fallback) {
            const template = (entry.fallback as typeof Component).template;
            mount(entry.fallback, this.templateParser.parse(template ?? ""), {});
          }

          if (active) {
            unsubscribe = subscribe(entry, {
              report: error => {
                // Mount failures already disposed their host. For import
                // failures also check for removal outside framework teardown.
                if (active && !attached()) return;
                // Retry partial branches, including imports that left a fallback.
                if (branch) branch.failed = true;
                handleError(error, "render", restoreScope.get("$instance"));
              },
              mount: cls => {
                if (!attached()) return;
                this.destroyInstance(element);
                this.destroy(element as HTMLElement);
                (element as HTMLElement).replaceChildren();
                if (!attached()) return;
                try {
                  mount(cls, entry.nodes!, args);
                } catch (error) {
                  destroyNode(element);
                  element.parentNode?.removeChild(element);
                  throw error;
                }
              },
            });
            if (!active) unsubscribe();
          }
          return element;
        }

        if (this.registry[node.name]?.component) {
          const component = this.createInstance(this.registry[node.name].component as ComponentClass, element, args);
          if (node.name === "router" && component instanceof Router) {
            const routeScope = new Scope(restoreScope, component);
            component.setRoutes(this.extractRoutes(node.children, undefined, routeScope));
          }

          this.renderComponentInstance(component, this.resolveNodes(node.name), element as HTMLElement, restoreScope, slots);
        }
        return element;
      }

      if (!isVoid) {
        for (const event of attrs.events) this.createEventListener(element, event);
        for (const attr of attrs.plain) attr.accept(this, element);
        for (const attr of attrs.shorthand) {
          const instance = restoreScope.get("$instance");
          const write = attributeWriter(element as HTMLElement, attr.name.slice(1), instance);
          trackEffect(element, this.scopedEffect(attr, () => {
            const value = this.interpreter.execute(attr.value);
            if (instance) queueUpdate(instance, () => write(value), write);
            else write(value);
          }));
        }
      }

      if (!isVoid && !insert(parent, element, mount)) return;

      const refAttr = attrs.directives["@ref"];
      if (refAttr && !isVoid) {
        const propName = refAttr.value.trim();
        const instance = this.interpreter.scope.get("$instance");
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
          this.interpreter.scope.set(propName, element);
        }
      }

      if (!node.self) this.createSiblings(node.children, element);
      const binding = attrs.directives["@bind"];
      if (binding && !isVoid) {
        bindControl(element, () => this.interpreter.execute(binding.value), fn => this.scopedEffect(binding, fn));
      }
      // Selects cannot apply the initial value until their options exist.
      if (!binding && element instanceof HTMLSelectElement) syncControl(element);
      return element;
    } catch (e: any) {
      // Attribute bindings may already exist before the element is inserted.
      if (element && element !== parent) {
        destroyNode(element);
        element.parentNode?.removeChild(element);
      }
      if (e instanceof KasperError) throw e.withTag(node.name);
      this.error(KErrorCode.RUNTIME_ERROR, { message: e?.message || String(e) }, node.name);
    } finally {
      this.interpreter.scope = restoreScope;
    }
  }

  private createComponentArgs(args: KNode.Attribute[]): Record<string, any> {
    if (!args.length) {
      return {};
    }
    const result: Record<string, any> = {};
    for (const arg of args) {
      const key = arg.name.split(":")[1];
      if (this.mode === "development" && key.toLowerCase().startsWith("on")) {
        const trimmed = arg.value.trim();
        const isCallExpr = /^[\w$.][\w$.]*\s*\(.*\)\s*$/.test(trimmed) && !trimmed.includes("=>");
        if (isCallExpr) {
          console.warn(
            `[Kasper] @:${key}="${arg.value}" runs during render. Return a handler or pass a function reference. ` +
            `Avoid reading and writing the same signal.`
          );
        }
      }
      result[key] = this.interpreter.execute(arg.value);
    }
    return result;
  }

  private createEventListener(element: Node, attr: KNode.Attribute): void {
    const owner = this.interpreter.scope;
    const instance = owner.get("$instance");
    bindEvent(element, attr.name, instance?.$abortController?.signal, event => {
      const listenerScope = new CallbackScope(owner, { $event: event });
      const report = (error: unknown) => {
        handleError(this.bindingError(error, instance, attr), "event", instance);
      };
      try {
        const result = this.interpreter.execute(attr.value, listenerScope);
        if (typeof result?.then === "function") Promise.resolve(result).catch(report);
      } catch (error) {
        report(error);
      }
    });
  }

  // The development hot-replacement engine disposes a host independently.
  private destroyInstance(node: Node) { destroyInstance(node); }

  public destroy(container: Element): void {
    for (const child of Array.from(container.childNodes)) destroyNode(child);
  }

  public mountRoot(container: Element, tag: string, args: Record<string, unknown> = {}) {
    const nodes = this.resolveNodes(tag);
    const Class = this.registry[tag].component as ComponentClass;
    return this.mountHost(container, tag, Class, args, nodes);
  }

  public mountComponent(Class: ComponentClass, container: HTMLElement, params: Record<string, string> = {}, current?: () => boolean): void {
    const template = (Class as typeof Component).template;
    const nodes = this.templateParser.parse(template ?? "");
    this.mountHost(container, "div", Class, { params: params }, nodes, current);
  }

  private mountHost(container: Element, tag: string, Class: ComponentClass, args: Record<string, unknown>, nodes: KNode.KNode[], current?: () => boolean) {
    const host = document.createElement(tag);
    const mount = claim(container);
    const stale = () => mounts.get(container) !== mount || (current && !current());
    const instance = this.createInstance(Class, host, args);
    // A constructor or onDestroy hook can synchronously navigate again.
    if (stale()) {
      this.destroyInstance(host);
      return;
    }
    const previous = container.firstChild;
    this.destroy(container);
    if (stale()) {
      if (previous?.parentNode === container) previous.remove();
      this.destroyInstance(host);
      return;
    }
    container.replaceChildren(host);
    try {
      this.renderComponentInstance(instance, nodes, host);
      return instance;
    } catch (error) {
      host.remove();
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
    let finalArgs = args;
    if (typeof args === "string") {
      const cleanMessage = args.includes("Runtime Error")
        ? args.replace("Runtime Error: ", "")
        : args;
      finalArgs = { message: cleanMessage };
    }

    throw new KasperError(code, finalArgs, { tag: tagName });
  }

}
