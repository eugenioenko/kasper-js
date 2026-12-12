// Browser only. Shared by the Vite dev server and the sandboxed playground.
// No registration hooks or tracking code are included in the production core.
const modules = new Map();
const contexts = new WeakMap();
const instrumented = new WeakSet();
const edited = new WeakSet();
const controlled = new WeakSet();

// Only form hosts use a separate record. Other nodes, including hosts
// mounted by earlier runtimes, keep their original instance property.
const formBindings = Symbol.for("kasper.bindings");

function bindings(host) {
  return host?.[formBindings] ?? host;
}

function mountedInstance(host) {
  const instance = bindings(host)?.$kasperInstance;
  return instance?.ref === host ? instance : undefined;
}

function detached(host) {
  return bindings(host).$kasperEffects === null || !Reflect.get(Node.prototype, "parentNode", host);
}

function checkable(element) {
  return element.type === "checkbox" || element.type === "radio";
}

function observe(transpiler) {
  if (instrumented.has(transpiler)) return;
  instrumented.add(transpiler);
  // Restore drafts on plain controls only. Bindings may now read a new
  // model, including a changed import, even if the markup is identical.
  const create = transpiler.createElement;
  transpiler.createElement = function (node, parent) {
    const element = create.call(this, node, parent);
    if (element && ["input", "textarea", "select"].includes(node.name)) {
      const field = checkable(element) ? "checked" : "value";
      if (node.attributes.some(a => a.name === "@bind" || a.name === "@" + field ||
          (a.name === "@attr" && element.hasAttribute(field)))) controlled.add(element);
    }
    return element;
  };
  const render = transpiler.renderComponentInstance;
  transpiler.renderComponentInstance = function (instance, nodes, host, scope, slots, branch = this.branch) {
    if (contexts.has(instance)) contexts.set(instance, { scope, slots, branch });
    return render.call(this, instance, nodes, host, scope, slots, branch);
  };
  // A component can be absent during an edit (e.g. hidden by @if).
  const resolve = transpiler.resolveNodes;
  const versions = new Map();
  transpiler.resolveNodes = function (tag) {
    const entry = this.registry[tag];
    const source = entry.component.template;
    // A lazy import can populate entry.nodes before the first resolve.
    if (versions.has(tag) ? versions.get(tag) !== source : edited.has(entry.component)) delete entry.nodes;
    versions.set(tag, source);
    return resolve.call(this, tag);
  };
}

function compatible(a, b) {
  return typeof a === typeof b && Array.isArray(a) === Array.isArray(b)
    && (a === null) === (b === null);
}

// Do not evaluate application getters while inspecting component fields.
function ownValue(object, key) {
  return Object.getOwnPropertyDescriptor(object, key)?.value;
}

function exactSignal(value, K) {
  return typeof value === "object" && value !== null && Object.getPrototypeOf(value) === K.Signal.prototype;
}

function copySignals(previous, next, K) {
  let borrowed;
  for (const key of Object.keys(previous)) {
    const input = ownValue(previous, key);
    if (!exactSignal(input, K)) continue;
    const output = ownValue(next, key);
    if (!exactSignal(output, K) || input === output || !compatible(input.peek(), output.peek())) continue;
    // Direct arguments and imports are owned outside the component.
    // Only keyed children have framework-installed argument accessors.
    if (!borrowed) {
      const args = ownValue(next, "args") ?? {};
      const keyed = bindings(next.ref)?.$kasperRefresh;
      borrowed = new Set(Object.values(ownValue(next.constructor, "$imports") ?? {}));
      for (const name of Object.keys(args)) borrowed.add(keyed ? args[name] : ownValue(args, name));
    }
    if (!borrowed.has(output)) output.value = input.peek();
  }
}

// Writing even an unchanged value to a pristine field can stop the browser
// from reflecting future changes to its default. Restore only visible edits.
function hasDraft(el) {
  if (checkable(el)) return el.checked !== el.defaultChecked;
  if (el instanceof HTMLSelectElement) {
    if (el.multiple) return [...el.options].some(o => o.selected !== o.defaultSelected);
    let selected = -1;
    for (const option of el.options) {
      // Last declared default wins, otherwise use the first enabled option.
      if (option.defaultSelected || (selected < 0 && el.size <= 1 &&
          !option.disabled && !option.closest("optgroup[disabled]"))) selected = option.index;
    }
    return el.selectedIndex !== selected;
  }
  if (el.value === el.defaultValue || el.type === "file") return false;
  if (!(el instanceof HTMLInputElement)) return true;
  // Native normalization (range, email, dates) can change a pristine value.
  // A shallow clone keeps the dirty flag. Probe it without touching the field.
  const copy = el.cloneNode(false);
  copy.type = "text";
  copy.defaultValue = copy.value ? "" : "x";
  return copy.value !== copy.defaultValue;
}

function remember(host) {
  const descendants = selector => [...Element.prototype.querySelectorAll.call(host, selector)];
  const controls = () => descendants("input,textarea,select");
  const fields = controls().map(el => ({
    key: [el.tagName, el.type, el.name, el.id].join("/"),
    options: el.type === "select-multiple" ? [...el.options].map(o => [o.value, o.selected]) : null,
    value: el.value, checked: el.checked, active: el === document.activeElement,
    dirty: hasDraft(el),
    start: el.selectionStart, end: el.selectionEnd,
  }));
  const scroll = [window.scrollX, window.scrollY];
  const elements = descendants("*");
  const scrolled = elements.map((el, i) => {
    const top = Reflect.get(Element.prototype, "scrollTop", el);
    const left = Reflect.get(Element.prototype, "scrollLeft", el);
    return top || left ? [i, left, top] : null;
  }).filter(Boolean);
  const children = elements.map(mountedInstance).filter(Boolean);
  return K => {
    const nodes = descendants("*");
    const mounted = nodes.map(mountedInstance).filter(Boolean);
    mounted.forEach((child, i) => {
      if (children[i]?.constructor === child.constructor) copySignals(children[i], child, K);
    });
    controls().forEach((el, i) => {
      const field = fields[i];
      if (!field || el.type === "file" || field.key !== [el.tagName, el.type, el.name, el.id].join("/")) return;
      if (!controlled.has(el) && field.dirty) {
        // Assigning a scalar value to a multiple select clears other selections.
        if (checkable(el)) el.checked = field.checked;
        else if (field.options) {
          field.options.forEach(([value, selected], index) => {
            const option = el.options[index];
            if (option?.value === value) option.selected = selected;
          });
        } else el.value = field.value;
      }
      if (field.active) {
        el.focus({ preventScroll: true });
        if (field.start != null) el.setSelectionRange(field.start, field.end);
      }
    });
    for (const [index, x, y] of scrolled) {
      if (nodes[index]) Element.prototype.scrollTo.call(nodes[index], x, y);
    }
    window.scrollTo(...scroll);
  };
}

function track(record, instance) {
  observe(instance.transpiler);
  record.instances.add(instance);
  contexts.set(instance, null);
  instance.$abortController.signal.addEventListener("abort", () => {
    record.instances.delete(instance);
    contexts.delete(instance);
  }, { once: true });
}

// Both the edit and its rollback read from the original host snapshot.
// The attempted template may have removed fields, inputs or entire children.
function replace(record, snapshot, K) {
  const { old, restore, context } = snapshot;
  const { ref: host, args, transpiler } = old;
  const nodes = new K.TemplateParser().parse(record.current.template ?? "");
  const scope = Element.prototype.getAttribute.call(host, "data-k-scope");
  const state = bindings(host);
  const occupant = state.$kasperInstance;
  const stale = expected => detached(host) || state.$kasperInstance !== expected;
  // Field initializers can subscribe even when construction fails.
  const owner = new AbortController();
  let next;
  try {
    next = new record.live({ ref: host, args, transpiler, $abortController: owner });
    copySignals(old, next, K);
    if (context) transpiler.bindMethods(next);
  } catch (error) {
    owner.abort();
    if (!stale(occupant)) {
      if (scope === null) Element.prototype.removeAttribute.call(host, "data-k-scope");
      else Element.prototype.setAttribute.call(host, "data-k-scope", scope);
    }
    throw error;
  }
  // Constructors and destruction hooks can synchronously replace the app.
  if (stale(occupant)) return owner.abort();
  transpiler.destroyInstance(host);
  if (stale()) return owner.abort();
  transpiler.destroy(host);
  if (stale()) return owner.abort();
  Element.prototype.replaceChildren.call(host);
  if (stale()) return owner.abort();
  snapshot.next = state.$kasperInstance = next;
  if (context) {
    transpiler.renderComponentInstance(next, nodes, host, context.scope, context.slots, context.branch);
  } else {
    // Isolate routed components from the scope of the application root.
    const renderer = transpiler.interpreter.scope.get("$instance") === old
      ? transpiler : new K.Transpiler({ registry: transpiler.registry });
    observe(renderer);
    next.transpiler = renderer;
    renderer.transpile(nodes, next, host);
    next.onMount?.();
    next.onRender?.();
  }
  if (!stale(next)) restore(K);
}

// Vite may invalidate a component through an imported helper even when
// its script text is unchanged. Each transform creates a new import table.
function sameImports(a = {}, b = {}) {
  const keys = Object.keys(a);
  return keys.length === Object.keys(b).length &&
    keys.every(key => Object.prototype.hasOwnProperty.call(b, key) && Object.is(a[key], b[key]));
}

export function register(K, id, component, script, css) {
  let record = modules.get(id);
  if (!record) {
    record = { instances: new Set(), style: document.createElement("style") };
    record.style.dataset.kasper = id;
    document.head.append(record.style);
    record.live = new Proxy(component, {
      get(target, key) {
        if (key === "prototype") return target.prototype;
        if (key === Symbol.hasInstance) return value => value instanceof record.current;
        return record.current[key];
      },
      construct(_target, args) {
        const instance = new record.current(...args);
        if (instance.transpiler && instance.ref) {
          track(record, instance);
        }
        return instance;
      },
    });
    modules.set(id, record);
  }
  const previous = record.current;
  const previousScript = record.script;
  const previousStyle = record.style.textContent;
  if (previousStyle !== css) record.style.textContent = css;
  // Keep class identity across style-only edits so descendant signals can
  // still be matched when an enclosing component remounts.
  if (previous && previousScript === script && previous.template === component.template &&
      previous.$scope === component.$scope && sameImports(previous.$imports, component.$imports)) {
    previous.$source = component.$source;
    return record.live;
  }
  record.current = component;
  record.script = script;
  if (previous) {
    edited.add(record.live);
    const snapshots = [];
    try {
      for (const old of [...record.instances]) {
        if (mountedInstance(old.ref) !== old) continue;
        const snapshot = { old, context: contexts.get(old), restore: remember(old.ref) };
        snapshots.push(snapshot);
        replace(record, snapshot, K);
      }
    } catch (error) {
      // Restore the live export first. Remounts and earlier successful
      // replacements must see the last working module too.
      record.current = previous;
      record.script = previousScript;
      record.style.textContent = previousStyle;
      for (const snapshot of snapshots) {
        const host = snapshot.old.ref;
        // A failed mount can leave a vacant host. Do not replace a newer
        // occupant or revive a child removed by a parent's rollback.
        if (!snapshot.next || detached(host)) continue;
        const occupant = mountedInstance(host);
        if (occupant && occupant !== snapshot.next) continue;
        try { replace(record, snapshot, K); }
        catch (failure) { console.error("Kasper hot rollback failed", failure); }
      }
      throw error;
    }
  }
  return record.live;
}

export function prune(id) {
  const record = modules.get(id);
  if (!record) return;
  record.style.remove();
  modules.delete(id);
}
