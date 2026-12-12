import type { Component, ComponentClass, ComponentRegistry } from "./component";
import { ExpressionParser } from "./expression-parser";
import { Interpreter } from "./interpreter";
import { Router, RouteConfig } from "./router";
import { Scanner } from "./scanner";
import { Scope } from "./scope";
import { effect, Signal, untracked } from "./signal";
import { Boundary } from "./boundary";
import { TemplateParser } from "./template-parser";
import { queueUpdate, flushSync } from "./scheduler";
import { KasperError, KErrorCode, KErrorCodeType } from "./types/error";
import { handleError, type ErrorHandlerFn } from "./error-handler";
import { isBatching } from "./scheduler";
import * as KNode from "./types/nodes";

const KEY_MAP: Record<string, string[]> = {
  esc: ["Escape", "Esc"],
  escape: ["Escape", "Esc"],
  space: [" ", "Spacebar"],
  up: ["ArrowUp", "Up"],
  down: ["ArrowDown", "Down"],
  left: ["ArrowLeft", "Left"],
  right: ["ArrowRight", "Right"],
  del: ["Delete", "Del"],
  delete: ["Delete", "Del"],
  ins: ["Insert"],
  dot: ["."],
  comma: [","],
  slash: ["/"],
  backslash: ["\\"],
  plus: ["+"],
  minus: ["-"],
  equal: ["="],
};

type IfElseNode = [KNode.Element, KNode.Attribute];

export class Transpiler implements KNode.KNodeVisitor<void> {
  private scanner = new Scanner();
  private parser = new ExpressionParser();
  private templateParser = new TemplateParser();
  private interpreter = new Interpreter(false);
  private expressions = new Map<string, ReturnType<ExpressionParser["parse"]>>();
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
    slots?: Record<string, unknown>
  ): void {
    const render = (initial: boolean) => untracked(() => {
      if (instance.$abortController?.signal.aborted) return;
      const previous = this.interpreter.scope;
      try {
        if (!initial) {
          this.destroy(element);
          element.replaceChildren();
        }
        if (slots) instance.$slots = slots;
        const scope = this.interpreter.scope = new Scope(parent, instance);
        scope.set("$instance", instance);
        flushSync(() => this.createSiblings(nodes, element));
        if (initial && !instance.$abortController?.signal.aborted) instance.onMount?.();
        if (!instance.$abortController?.signal.aborted) instance.onRender?.();
      } catch (error) {
        if ((element as any).$kasperInstance === instance) {
          // The caller owns the host. Hot replacement can reuse it after
          // a failed edit; manual render() can retry with the same instance.
          if (initial) this.destroyInstance(element);
          this.destroy(element);
          element.replaceChildren();
        }
        throw error;
      } finally {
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

  private evaluate(node: KNode.KNode, parent?: Node): void {
    if (node.type === "element") {
      const el = node as KNode.Element;
      const misplaced = this.findAttr(el, ["@elseif", "@else"]);
      if (misplaced) {
        // These are handled by doIf, if we reach them here it's an error
        const name = misplaced.name.startsWith("@") ? misplaced.name.slice(1) : misplaced.name;
        this.error(KErrorCode.MISPLACED_CONDITIONAL, { name: name }, el.name);
      }
    }
    node.accept(this, parent);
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
        handleError(error, "render", instance);
      } finally {
        this.interpreter.scope = prev;
      }
    });
  }

  // Wraps a refresh function so it restores the correct scope when called
  // directly by triggerRefresh (outside of the signal effect machinery).
  private scopedRefresh(fn: () => void): () => void {
    const scope = this.interpreter.scope;
    return () => {
      const prev = this.interpreter.scope;
      this.interpreter.scope = scope;
      try {
        fn();
      } finally {
        this.interpreter.scope = prev;
      }
    };
  }

  private parseExpressions(source: string, each = false) {
    const key = (each ? "each:" : "expr:") + source;
    const cached = this.expressions.get(key);
    if (cached) return cached;
    const tokens = this.scanner.scan(source);
    const expressions = each ? [this.parser.foreach(tokens)] : this.parser.parse(tokens, source);
    if (this.expressions.size >= 512) this.expressions.delete(this.expressions.keys().next().value!);
    this.expressions.set(key, expressions);
    return expressions;
  }

  // evaluates expressions and returns the result of the first evaluation
  private execute(source: string, overrideScope?: Scope): any {
    const expressions = this.parseExpressions(source);

    const restoreScope = this.interpreter.scope;
    if (overrideScope) {
      this.interpreter.scope = overrideScope;
    }
    try {
      let result;
      for (const expression of expressions) result = this.interpreter.evaluate(expression);
      return result;
    } finally {
      this.interpreter.scope = restoreScope;
    }
  }

  public transpile(
    nodes: KNode.KNode[],
    entity: any,
    container: Element
  ): Node {
    this.destroy(container);
    container.replaceChildren();
    this.bindMethods(entity);
    this.interpreter.scope = new Scope(null, entity);
    this.interpreter.scope.set("$instance", entity);
    try {
      flushSync(() => this.createSiblings(nodes, container));
      return container;
    } catch (error) {
      this.destroy(container);
      container.replaceChildren();
      throw error;
    }
  }

  public visitElementKNode(node: KNode.Element, parent?: Node): void {
    this.createElement(node, parent);
  }

  public visitTextKNode(node: KNode.Text, parent?: Node): void {
    const text = document.createTextNode("");
    if (parent) {
      if ((parent as any).insert && typeof (parent as any).insert === "function") {
        (parent as any).insert(text);
      } else {
        parent.appendChild(text);
      }
    }

    const stop = this.scopedEffect(node, () => {
      const newValue = this.evaluateTemplateString(node.value);
      const instance = this.interpreter.scope.get("$instance");
      if (instance) {
        queueUpdate(instance, () => {
          if (text.data !== newValue) text.data = newValue;
        }, text);
      } else {
        text.textContent = newValue;
      }
    });
    this.trackEffect(text, stop);
  }

  public visitAttributeKNode(node: KNode.Attribute, parent?: Node): void {
    const attr = document.createAttribute(node.name);

    const stop = this.scopedEffect(node, () => {
      attr.value = this.evaluateTemplateString(node.value);
    });
    this.trackEffect(attr, stop);

    if (parent) {
      (parent as HTMLElement).setAttributeNode(attr);
    }
  }

  public visitCommentKNode(_node: KNode.Comment, _parent?: Node): void {
    // template comments are stripped from DOM output
  }

  private trackEffect(target: any, stop: any) {
    if (!target.$kasperEffects) target.$kasperEffects = [];
    target.$kasperEffects.push(stop);
  }

  private findAttr(
    node: KNode.Element,
    name: string[]
  ): KNode.Attribute | null {
    if (!node || !node.attributes || !node.attributes.length) {
      return null;
    }

    const attrib = node.attributes.find((attr) =>
      name.includes((attr as KNode.Attribute).name)
    );
    if (attrib) {
      return attrib as KNode.Attribute;
    }
    return null;
  }

  private doIf(expressions: IfElseNode[], parent: Node): void {
    const boundary = new Boundary(parent, "if");

    const run = () => {
      const instance = this.interpreter.scope.get("$instance");

      const trackingScope = instance ? new Scope(this.interpreter.scope) : this.interpreter.scope;
      const prevScope = this.interpreter.scope;
      this.interpreter.scope = trackingScope;

      // Evaluate conditions synchronously to ensure signal tracking
      const results: boolean[] = [];
      results.push(!!this.execute((expressions[0][1] as KNode.Attribute).value));

      if (!results[0]) {
        for (const expression of expressions.slice(1)) {
          if (this.findAttr(expression[0] as KNode.Element, ["@elseif"])) {
            const val = !!this.execute((expression[1] as KNode.Attribute).value);
            results.push(val);
            if (val) break;
          } else if (this.findAttr(expression[0] as KNode.Element, ["@else"])) {
            results.push(true);
            break;
          }
        }
      }
      this.interpreter.scope = prevScope;

      const task = () => {
        if (boundary.disposed) return;
        boundary.nodes().forEach((n) => this.destroyNode(n));
        boundary.clear();

        const restoreScope = this.interpreter.scope;
        this.interpreter.scope = trackingScope;
        try {
          if (results[0]) {
            expressions[0][0].accept(this, boundary as any);
            return;
          }

          for (let i = 1; i < results.length; i++) {
            if (results[i]) {
              expressions[i][0].accept(this, boundary as any);
              return;
            }
          }
        } finally {
          this.interpreter.scope = restoreScope;
        }
      };

      if (instance) {
        queueUpdate(instance, task, boundary);
      } else {
        task();
      }
    };

    (boundary as any).start.$kasperRefresh = this.scopedRefresh(run);

    const stop = this.scopedEffect(expressions[0][1], run);
    this.trackEffect(boundary.start, () => {
      boundary.disposed = true;
      stop();
    });
  }

  private doEach(each: KNode.Attribute, node: KNode.Element, parent: Node) {
    const keyAttr = this.findAttr(node, ["@key"]);
    if (keyAttr) {
      this.doEachKeyed(each, node, parent, keyAttr);
    } else {
      this.doEachUnkeyed(each, node, parent);
    }
  }

  private doEachUnkeyed(each: KNode.Attribute, node: KNode.Element, parent: Node) {
    const boundary = new Boundary(parent, "each");
    const originalScope = this.interpreter.scope;

    const run = () => {
      const [name, key, iterable] = this.interpreter.evaluate(
        this.parseExpressions(each.value, true)[0]
      );
      const instance = this.interpreter.scope.get("$instance");

      const task = () => {
        if (boundary.disposed) return;
        boundary.nodes().forEach((n) => this.destroyNode(n));
        boundary.clear();

        let index = 0;
        for (const item of iterable) {
          const scopeValues: any = { [name]: item };
          if (key) scopeValues[key] = index;

          this.interpreter.scope = new Scope(originalScope, scopeValues);
          this.createElement(node, boundary as any);
          index += 1;
        }
        this.interpreter.scope = originalScope;
      };

      if (instance) {
        queueUpdate(instance, task, boundary);
      } else {
        task();
      }
    };

    (boundary as any).start.$kasperRefresh = this.scopedRefresh(run);

    const stop = this.scopedEffect(each, run);
    this.trackEffect(boundary.start, () => {
      boundary.disposed = true;
      stop();
    });
  }

  private triggerRefresh(node: Node): void {
    // 1. Re-run structural logic (if/each/while)
    if ((node as any).$kasperRefresh) {
      (node as any).$kasperRefresh();
    }

    // 2. Re-run all surgical effects (text interpolation, attributes, etc.)
    if ((node as any).$kasperEffects) {
      (node as any).$kasperEffects.forEach((stop: any) => {
        if (typeof stop.run === "function") {
          stop.run();
        }
      });
    }

    if (node instanceof Element) {
      for (const attr of Array.from(node.attributes)) this.triggerRefresh(attr);
    }
    // 3. Recurse
    node.childNodes?.forEach((child) => this.triggerRefresh(child));
  }

  private doEachKeyed(each: KNode.Attribute, node: KNode.Element, parent: Node, keyAttr: KNode.Attribute) {
    const boundary = new Boundary(parent, "each");
    const originalScope = this.interpreter.scope;
    const keyedNodes = new Map<any, Node>();

    const run = () => {
      const [name, indexKey, iterable] = this.interpreter.evaluate(
        this.parseExpressions(each.value, true)[0]
      );
      const instance = this.interpreter.scope.get("$instance");

      // Compute new items and their keys immediately
      const newItems: Array<{ item: any; idx: number; key: any }> = [];
      const seenKeys = new Set();
      let index = 0;
      for (const item of iterable) {
        const scopeValues: any = { [name]: item };
        if (indexKey) scopeValues[indexKey] = index;
        this.interpreter.scope = new Scope(originalScope, scopeValues);
        const key = this.execute(keyAttr.value);

        if (this.mode === "development" && seenKeys.has(key)) {
          console.warn(`[Kasper] Duplicate key detected in @each: "${key}". Keys must be unique to ensure correct reconciliation.`);
        }
        seenKeys.add(key);

        newItems.push({ item: item, idx: index, key: key });
        index++;
      }

      const task = () => {
        if (boundary.disposed) return;
        // Destroy nodes whose keys are no longer present
        const newKeySet = new Set(newItems.map((i) => i.key));
        for (const [key, domNode] of keyedNodes) {
          if (!newKeySet.has(key)) {
            this.destroyNode(domNode);
            domNode.parentNode?.removeChild(domNode);
            keyedNodes.delete(key);
          }
        }

        // Insert/reuse nodes in new order using a cursor to avoid unnecessary moves
        const parent = (boundary as any).end.parentNode as Node;
        let lastInserted: Node = (boundary as any).start;

        for (const { item, idx, key } of newItems) {
          const scopeValues: any = { [name]: item };
          if (indexKey) scopeValues[indexKey] = idx;
          this.interpreter.scope = new Scope(originalScope, scopeValues);

          if (keyedNodes.has(key)) {
            const domNode = keyedNodes.get(key)!;

            // Only move the node if it's not already in the correct position
            if (lastInserted.nextSibling !== domNode) {
              parent.insertBefore(domNode, lastInserted.nextSibling);
            }
            lastInserted = domNode;

            // Update scope and trigger re-render of nested structural directives
            const nodeScope = (domNode as any).$kasperScope;
            if (nodeScope) {
              nodeScope.set(name, item);
              if (indexKey) nodeScope.set(indexKey, idx);

              // If it has its own render logic (nested each/if), trigger it recursively
              this.triggerRefresh(domNode);
            }
          } else {
            const created = this.createElement(node, boundary as any);
            if (created) {
              // createElement inserts before end; move to correct position if needed
              if (lastInserted.nextSibling !== created) {
                parent.insertBefore(created, lastInserted.nextSibling);
              }
              lastInserted = created;
              keyedNodes.set(key, created);
              // Store the scope on the DOM node so we can update it later
              (created as any).$kasperScope = this.interpreter.scope;
            }
          }
        }
        this.interpreter.scope = originalScope;
      };

      if (instance) {
        queueUpdate(instance, task, boundary);
      } else {
        task();
      }
    };

    (boundary as any).start.$kasperRefresh = this.scopedRefresh(run);

    const stop = this.scopedEffect(each, run);
    this.trackEffect(boundary.start, () => {
      boundary.disposed = true;
      stop();
    });
  }


  private createSiblings(nodes: KNode.KNode[], parent?: Node): void {
    let current = 0;
    const initialScope = this.interpreter.scope;
    let groupScope: Scope | null = null;

    while (current < nodes.length) {
      const node = nodes[current++];
      if (node.type === "element") {
        const el = node as KNode.Element;

        // 1. Process @let (leaks to siblings and available to other directives on this node)
        const $let = this.findAttr(el, ["@let"]);
        if ($let) {
          if (!groupScope) {
            groupScope = new Scope(initialScope);
            this.interpreter.scope = groupScope;
          }
          this.execute($let.value);
        }

        // 2. Validation: Structural directives are mutually exclusive
        const ifAttr = this.findAttr(el, ["@if"]);
        const elseifAttr = this.findAttr(el, ["@elseif"]);
        const elseAttr = this.findAttr(el, ["@else"]);
        const $each = this.findAttr(el, ["@each"]);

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
            const attr = this.findAttr(next as KNode.Element, [
              "@else",
              "@elseif",
            ]);
            if (attr) {
              expressions.push([next as KNode.Element, attr]);
              current += 1;
            } else {
              break;
            }
          }

          this.doIf(expressions, parent!);
          continue;
        }
      }

      this.evaluate(node, parent);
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
      (host as any).$kasperInstance = instance;
      return instance;
    } catch (error) {
      owner.abort();
      throw error;
    }
  }

  private createElement(node: KNode.Element, parent?: Node): Node | undefined {
    let element: Node;
    const restoreScope = this.interpreter.scope;
    try {
      if (node.name === "slot") {
        const nameAttr = this.findAttr(node, ["@name"]);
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
        const argsAttr = node.attributes.filter((attr) =>
          (attr as KNode.Attribute).name.startsWith("@:")
        );
        const args = this.createComponentArgs(argsAttr as KNode.Attribute[]);

        // Capture children for slots. 
        // We use a plain object keyed by slot name. Each value is an Array of KNodes.
        // To support lexical scoping, we attach the current scope to the Array instance.
        const slots: Record<string, any> = { default: [] };
        slots.default.scope = this.interpreter.scope;
        for (const child of node.children) {
          if (child.type === "element") {
            const slotAttr = this.findAttr(child as KNode.Element, ["@slot"]);
            if (slotAttr) {
              const name = slotAttr.value;
              if (!slots[name]) {
                slots[name] = [];
                slots[name].scope = this.interpreter.scope;
              }
              slots[name].push(child);
              continue;
            }
          }
          slots.default.push(child);
        }

        if (parent instanceof Boundary) parent.insert(element);
        else parent?.appendChild(element);

        if (argsAttr.length) {
          (element as any).$kasperRefresh = this.scopedRefresh(() => {
            Object.assign(args, this.createComponentArgs(argsAttr as KNode.Attribute[]));
          });
        }

        if (this.registry[node.name]?.lazy) {
          const entry = this.registry[node.name];

          if (entry.fallback) {
            const fallbackNodes = this.templateParser.parse((entry.fallback as any).template ?? "");
            const fallbackInstance = this.createInstance(entry.fallback, element, {});
            this.renderComponentInstance(fallbackInstance, fallbackNodes, element as HTMLElement, restoreScope);
          }

          if (!(entry as any)._promise) {
            (entry as any)._promise = (entry.component as () => Promise<ComponentClass>)().then((cls) => {
              entry.nodes = this.templateParser.parse((cls as any).template ?? "");
              entry.component = cls;
              delete entry.lazy;
              delete (entry as any)._promise;
            });
          }

          let active = true;
          const report = (error: unknown) => handleError(error, "render", restoreScope.get("$instance"));
          this.trackEffect(element, () => { active = false; });
          (entry as any)._promise.then(() => {
            if (!active) return;
            this.destroyInstance(element);
            this.destroy(element as HTMLElement);
            (element as HTMLElement).innerHTML = "";
            if (!active) return;
            try {
              const instance = this.createInstance(entry.component as ComponentClass, element, args);
              this.renderComponentInstance(instance, entry.nodes!, element as HTMLElement, restoreScope, slots);
            } catch (error) {
              this.destroyNode(element);
              element.parentNode?.removeChild(element);
              report(error);
            }
          }).catch((error: unknown) => {
            delete (entry as any)._promise;
            if (active) report(error);
          });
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
        // event binding
        const events = node.attributes.filter((attr) =>
          (attr as KNode.Attribute).name.startsWith("@on:")
        );

        for (const event of events) {
          this.createEventListener(element, event as KNode.Attribute);
        }

        // regular attributes (processed first)
        const attributes = node.attributes.filter(
          (attr) => !(attr as KNode.Attribute).name.startsWith("@")
        );

        for (const attr of attributes) {
          this.evaluate(attr, element);
        }

        // shorthand attributes (processed second, allows merging)
        const shorthandAttributes = node.attributes.filter((attr) => {
          const name = (attr as KNode.Attribute).name;
          return (
            name.startsWith("@") &&
            !["@if", "@elseif", "@else", "@each", "@let", "@key", "@ref", "@bind"].includes(
              name
            ) &&
            !name.startsWith("@on:") &&
            !name.startsWith("@:")
          );
        });

        for (const attr of shorthandAttributes) {
          const realName = (attr as KNode.Attribute).name.slice(1);

          if (realName === "class") {
            const stop = this.scopedEffect(attr, () => {
              const value = this.execute((attr as KNode.Attribute).value);
              const instance = this.interpreter.scope.get("$instance");
              const task = () => {
                (element as HTMLElement).setAttribute("class", value);
              };

              if (instance) {
                queueUpdate(instance, task);
              } else {
                task();
              }
            });
            this.trackEffect(element, stop);
          } else {
            const stop = this.scopedEffect(attr, () => {
              const value = this.execute((attr as KNode.Attribute).value);
              const instance = this.interpreter.scope.get("$instance");
              const task = () => {
                if (realName === "checked" && element instanceof HTMLInputElement) {
                  element.checked = value != null && value !== false;
                }
                if (realName === "value" && (
                  element instanceof HTMLInputElement ||
                  element instanceof HTMLTextAreaElement ||
                  element instanceof HTMLSelectElement
                )) {
                  const next = value == null || value === false ? "" : String(value);
                  if (element.value !== next && !(element instanceof HTMLInputElement && element.type === "file" && next)) {
                    element.value = next;
                  }
                }
                if (value === false || value === null || value === undefined) {
                  if (realName !== "style") {
                    (element as HTMLElement).removeAttribute(realName);
                  }
                } else {
                  if (realName === "style") {
                    const existing = (element as HTMLElement).getAttribute("style");
                    const newValue = existing && !existing.includes(value)
                      ? `${existing.endsWith(";") ? existing : existing + ";"} ${value}`
                      : value;
                    (element as HTMLElement).setAttribute("style", newValue);
                  } else {
                    (element as HTMLElement).setAttribute(realName, value);
                  }
                }
              };

              if (instance) {
                queueUpdate(instance, task);
              } else {
                task();
              }
            });
            this.trackEffect(element, stop);
          }
        }
      }

      if (parent && !isVoid) {
        if ((parent as any).insert && typeof (parent as any).insert === "function") {
          (parent as any).insert(element);
        } else {
          parent.appendChild(element);
        }
      }

      const refAttr = this.findAttr(node, ["@ref"]);
      if (refAttr && !isVoid) {
        const propName = refAttr.value.trim();
        const instance = this.interpreter.scope.get("$instance");
        if (instance) {
          instance[propName] = element;
        } else {
          this.interpreter.scope.set(propName, element);
        }
      }

      if (!node.self) this.createSiblings(node.children, element);
      const binding = this.findAttr(node, ["@bind"]);
      if (binding && !isVoid) this.bindControl(element, binding);
      // Selects cannot apply the initial value until their options exist.
      if (element instanceof HTMLSelectElement && this.findAttr(node, ["@value"])) {
        element.value = element.getAttribute("value") ?? "";
      }
      return element;
    } catch (e: any) {
      // Attribute bindings may already exist before the element is inserted.
      if (element && element !== parent) {
        this.destroyNode(element);
        element.parentNode?.removeChild(element);
      }
      if (e instanceof KasperError) throw e.withTag(node.name);
      this.error(KErrorCode.RUNTIME_ERROR, { message: e?.message || String(e) }, node.name);
    } finally {
      this.interpreter.scope = restoreScope;
    }
  }

  private bindControl(element: Node, attr: KNode.Attribute): void {
    const input = element instanceof HTMLInputElement;
    const select = element instanceof HTMLSelectElement;
    if ((!input && !select && !(element instanceof HTMLTextAreaElement)) || (input && element.type === "file")) {
      throw new Error("@bind requires a non-file input, textarea or select");
    }
    let target: Signal<any>;
    let composing = false;
    const stop = this.scopedEffect(attr, () => {
      target = this.execute(attr.value);
      if (!(target instanceof Signal) || !target.writable) {
        throw new Error("@bind expects a writable signal. Use @bind=\"name\" instead of name.value");
      }
      const value = target.value;
      if (input && element.type === "checkbox") element.checked = !!value;
      else if (input && element.type === "radio") element.checked = element.value === String(value);
      else if (select && element.multiple) {
        const selected = new Set(Array.isArray(value) ? value : []);
        Array.from(element.options).forEach(option => { option.selected = selected.has(option.value); });
      } else if (!composing && element.value !== String(value ?? "")) {
        element.value = value ?? "";
      }
    });
    this.trackEffect(element, stop);
    const update = (event: Event) => {
      if (event.type === "compositionstart") composing = true;
      if (event.type === "compositionend") composing = false;
      if (composing || (event as InputEvent).isComposing) return;
      if (input && element.type === "radio" && !element.checked) return;
      if (input && element.type === "checkbox") target.value = element.checked;
      else if (input && ["number", "range"].includes(element.type)) target.value = element.value === "" ? null : Number(element.value);
      else if (select && element.multiple) target.value = Array.from(element.selectedOptions, option => option.value);
      else target.value = element.value;
    };
    const events = select || (input && ["checkbox", "radio"].includes(element.type))
      ? ["change"] : ["input", "compositionstart", "compositionend"];
    for (const name of events) {
      element.addEventListener(name, update);
      this.trackEffect(element, () => element.removeEventListener(name, update));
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
            `[Kasper] @:${key}="${arg.value}" — the expression is called during render and its return value is passed as the prop. ` +
            `If it returns a function, that function becomes the handler (factory pattern). ` +
            `If it returns undefined, the prop receives undefined. ` +
            `If the function has reactive side effects, ensure it does not both read and write the same signal.`
          );
        }
      }
      result[key] = this.execute(arg.value);
    }
    return result;
  }

  private createEventListener(element: Node, attr: KNode.Attribute): void {
    const [eventName, ...modifiers] = attr.name.split(":")[1].split(".");
    const listenerScope = new Scope(this.interpreter.scope);
    const instance = this.interpreter.scope.get("$instance");

    const options: any = {};
    if (instance && instance.$abortController) {
      options.signal = instance.$abortController.signal;
    }
    if (modifiers.includes("once")) options.once = true;
    if (modifiers.includes("passive")) options.passive = true;
    if (modifiers.includes("capture")) options.capture = true;

    // Anything not in this list is treated as a potential key modifier
    const controlModifiers = ["prevent", "stop", "once", "passive", "capture", "ctrl", "shift", "alt", "meta"];
    const potentialKeyModifiers = modifiers.filter((m) => !controlModifiers.includes(m.toLowerCase()));

    element.addEventListener(
      eventName,
      (event: any) => {
        if (potentialKeyModifiers.length > 0) {
          const matched = potentialKeyModifiers.some((m) => {
            const lowerM = m.toLowerCase();
            if (KEY_MAP[lowerM] && KEY_MAP[lowerM].includes(event.key)) return true;
            if (lowerM === event.key?.toLowerCase()) return true;
            return false;
          });
          if (!matched) {
            return;
          }
        }

        if (modifiers.includes("ctrl") && !event.ctrlKey) return;
        if (modifiers.includes("shift") && !event.shiftKey) return;
        if (modifiers.includes("alt") && !event.altKey) return;
        if (modifiers.includes("meta") && !event.metaKey) return;

        if (modifiers.includes("prevent")) event.preventDefault();
        if (modifiers.includes("stop")) event.stopPropagation();
        listenerScope.set("$event", event);
        const report = (error: unknown) => {
          handleError(this.bindingError(error, instance, attr), "event", instance);
        };
        try {
          const result = this.execute(attr.value, listenerScope);
          if (typeof result?.then === "function") Promise.resolve(result).catch(report);
        } catch (error) {
          report(error);
        }
      },
      options
    );
  }

  private evaluateTemplateString(text: string): string {
    if (!text) {
      return text;
    }
    const regex = /\{\{.+\}\}/ms;
    if (regex.test(text)) {
      return text.replace(/\{\{([\s\S]+?)\}\}/g, (m, placeholder) => {
        return this.evaluateExpression(placeholder);
      });
    }
    return text;
  }

  private evaluateExpression(source: string): string {
    const expressions = this.parseExpressions(source);

    let result = "";
    for (const expression of expressions) {
      result += `${this.interpreter.evaluate(expression)}`;
    }
    return result;
  }

  private destroyInstance(node: any): void {
    const instance = node.$kasperInstance;
    if (!instance) return;
    delete node.$kasperInstance;
    instance.$render = undefined;
    try {
      instance.onDestroy?.();
    } catch (error) {
      handleError(error, "render", instance);
    } finally {
      instance.$abortController?.abort();
    }
  }

  private destroyNode(node: any): void {
    // Hooks can remove their host or siblings from a live NodeList.
    const children = node.firstChild && Array.from(node.childNodes);
    this.destroyInstance(node);

    // 2. Cleanup effects attached to the node
    if (node.$kasperEffects) {
      node.$kasperEffects.forEach((stop: () => void) => stop());
      node.$kasperEffects = [];
    }

    // 3. Cleanup effects on attributes
    if (node.attributes) {
      for (let i = 0; i < node.attributes.length; i++) {
        const attr = node.attributes[i];
        if (attr.$kasperEffects) {
          attr.$kasperEffects.forEach((stop: () => void) => stop());
          attr.$kasperEffects = [];
        }
      }
    }

    // 4. Recurse
    children?.forEach(child => this.destroyNode(child));
  }

  public destroy(container: Element): void {
    for (const child of Array.from(container.childNodes)) this.destroyNode(child);
  }

  public mountRoot(container: Element, tag: string, args: Record<string, unknown> = {}) {
    const nodes = this.resolveNodes(tag);
    const Class = this.registry[tag].component as ComponentClass;
    return this.mountHost(container, tag, Class, args, nodes);
  }

  public mountComponent(Class: ComponentClass, container: HTMLElement, params: Record<string, string> = {}): void {
    const template = (Class as typeof Component).template;
    const nodes = this.templateParser.parse(template ?? "");
    this.mountHost(container, "div", Class, { params: params }, nodes);
  }

  private mountHost(container: Element, tag: string, Class: ComponentClass, args: Record<string, unknown>, nodes: KNode.KNode[]) {
    const host = document.createElement(tag);
    const instance = this.createInstance(Class, host, args);
    this.destroy(container);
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
    const routes: RouteConfig[] = [];
    const prevScope = scope ? this.interpreter.scope : undefined;
    if (scope) this.interpreter.scope = scope;
    for (const child of children) {
      if (child.type !== "element") continue;
      const el = child as KNode.Element;
      if (el.name === "route") {
        const pathAttr = this.findAttr(el, ["@path"]);
        const componentAttr = this.findAttr(el, ["@component"]);
        const guardAttr = this.findAttr(el, ["@guard"]);

        if (!pathAttr || !componentAttr) {
          this.error(KErrorCode.MISSING_REQUIRED_ATTR, { message: "<route> requires @path and @component attributes." }, el.name);
        }

        const path = pathAttr!.value;
        const component = this.execute(componentAttr!.value);
        const guard = guardAttr ? this.execute(guardAttr.value) : parentGuard;
        routes.push({ path: path, component: component, guard: guard });
      } else if (el.name === "guard") {
        const checkAttr = this.findAttr(el, ["@check"]);
        if (!checkAttr) {
          this.error(KErrorCode.MISSING_REQUIRED_ATTR, { message: "<guard> requires @check attribute." }, el.name);
        }

        if (!checkAttr) continue;
        const check = this.execute(checkAttr.value);
        routes.push(...this.extractRoutes(el.children, check));
      }
    }
    if (scope) this.interpreter.scope = prevScope;
    return routes;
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
