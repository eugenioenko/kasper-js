// Browser only. Shared by the Vite dev server and the sandboxed playground.
// No registration hooks or tracking code are included in the production core.
const modules = new Map();
const contexts = new WeakMap();
const instrumented = new WeakSet();
const edited = new WeakSet();

function observe(transpiler) {
  if (instrumented.has(transpiler)) return;
  instrumented.add(transpiler);
  const render = transpiler.renderComponentInstance;
  transpiler.renderComponentInstance = function (instance, nodes, host, scope, slots, branch = this.branch) {
    contexts.set(instance, { scope, slots, branch });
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

function copySignals(previous, next, K) {
  for (const [key, input] of Object.entries(previous)) {
    const output = next[key];
    if (input?.constructor !== K.Signal || output?.constructor !== K.Signal) continue;
    if (compatible(input.peek(), output.peek())) output.value = input.peek();
  }
}

function remember(host) {
  const controls = () => [...host.querySelectorAll("input,textarea,select")];
  const fields = controls().map(el => ({
    key: [el.tagName, el.type, el.name, el.id].join("/"),
    value: el.value, checked: el.checked, active: el === document.activeElement,
    start: el.selectionStart, end: el.selectionEnd,
  }));
  const scroll = [window.scrollX, window.scrollY];
  const scrolled = [...host.querySelectorAll("*")].map((el, i) =>
    el.scrollTop || el.scrollLeft ? [i, el.scrollLeft, el.scrollTop] : null).filter(Boolean);
  const children = [...host.querySelectorAll("*")].map(el => el.$kasperInstance).filter(Boolean);
  return K => {
    const nodes = [...host.querySelectorAll("*")];
    const mounted = nodes.map(el => el.$kasperInstance).filter(Boolean);
    mounted.forEach((child, i) => {
      if (children[i]?.constructor === child.constructor) copySignals(children[i], child, K);
    });
    controls().forEach((el, i) => {
      const field = fields[i];
      if (!field || el.type === "file" || field.key !== [el.tagName, el.type, el.name, el.id].join("/")) return;
      el.value = field.value;
      if (el.type === "checkbox" || el.type === "radio") el.checked = field.checked;
      if (field.active) {
        el.focus({ preventScroll: true });
        if (field.start != null) el.setSelectionRange(field.start, field.end);
      }
    });
    for (const [index, x, y] of scrolled) nodes[index]?.scrollTo(x, y);
    window.scrollTo(...scroll);
  };
}

function track(record, instance) {
  observe(instance.transpiler);
  record.instances.add(instance);
  instance.$abortController.signal.addEventListener("abort", () => record.instances.delete(instance), { once: true });
}

function replace(record, old, K) {
  const { ref: host, args, transpiler } = old;
  if (!host || host.$kasperInstance !== old) return;
  const context = contexts.get(old);
  const restore = remember(host);
  const nodes = new K.TemplateParser().parse(record.current.template ?? "");
  const next = new record.live({ ref: host, args, transpiler });
  copySignals(old, next, K);
  transpiler.destroyInstance(host);
  transpiler.destroy(host);
  host.replaceChildren();
  host.$kasperInstance = next;
  if (context) {
    try {
      transpiler.bindMethods(next);
      transpiler.renderComponentInstance(next, nodes, host, context.scope, context.slots, context.branch);
    } catch (error) {
      // A failed mount was disposed. Restore the last working class so the
      // next edit still has a live target and the user's state survives.
      if (next.$abortController.signal.aborted && host.parentNode && !host.$kasperInstance) {
        const previous = new old.constructor({ ref: host, args, transpiler });
        track(record, previous);
        copySignals(old, previous, K);
        host.$kasperInstance = previous;
        transpiler.bindMethods(previous);
        const priorNodes = new K.TemplateParser().parse(old.constructor.template ?? "");
        transpiler.renderComponentInstance(previous, priorNodes, host, context.scope, context.slots, context.branch);
        restore(K);
      }
      throw error;
    }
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
  restore(K);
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
  const changed = record.current?.$scope !== component.$scope || record.script !== script || record.current?.template !== component.template;
  if (changed && record.current) edited.add(record.live);
  record.current = component;
  record.script = script;
  if (record.style.textContent !== css) record.style.textContent = css;
  if (changed) {
    for (const instance of [...record.instances]) replace(record, instance, K);
  }
  return record.live;
}

export function prune(id) {
  const record = modules.get(id);
  if (!record) return;
  record.style.remove();
  modules.delete(id);
}
