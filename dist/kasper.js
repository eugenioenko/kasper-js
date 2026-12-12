let globalHandler = null;
function normalize(error2) {
  try {
    return error2 instanceof Error ? error2 : new Error(String(error2));
  } catch {
    return new Error("Unknown error");
  }
}
const handlers = /* @__PURE__ */ new WeakMap();
function weak(owner) {
  return typeof WeakRef !== "undefined" && new WeakRef(owner);
}
function reject(ref, error2) {
  const owner = ref.deref();
  if (owner) handlers.get(owner)?.get(ref)?.(error2);
}
async function settle$1(result, report) {
  try {
    await result;
  } catch (error2) {
    report(error2);
  }
}
function renderFailure(owner, error2) {
  handleError(error2, "render", owner);
}
function observeResult(result, owner, report) {
  if (!result || typeof result !== "object" && typeof result !== "function") return;
  try {
    if (!(result instanceof Promise)) {
      const then = result.then;
      if (typeof then !== "function") return;
      result = Promise.resolve({ then: Function.prototype.bind.call(then, result) });
    }
  } catch (error2) {
    result = Promise.reject(error2);
  }
  report ?? (report = renderFailure.bind(null, owner));
  const ref = owner && weak(owner);
  if (ref) {
    let pending2 = handlers.get(owner);
    if (!pending2) handlers.set(owner, pending2 = /* @__PURE__ */ new WeakMap());
    pending2.set(ref, report);
    report = reject.bind(null, ref);
  }
  void settle$1(result, report);
}
function runTask(instance, task) {
  try {
    observeResult(typeof task === "function" ? task() : instance[task]?.(), instance);
  } catch (error2) {
    handleError(error2, "render", instance);
  }
}
function handleError(error2, phase, component) {
  const err = normalize(error2);
  const log = () => {
    try {
      console.error(`[Kasper] Error during ${phase}:`, err);
    } catch {
    }
  };
  const fallback = () => {
    try {
      const handler = component?.transpiler?.onError ?? globalHandler;
      if (handler) return observeResult(handler(err, { component, phase }), component, log);
    } catch {
    }
    log();
  };
  try {
    const local = component?.onError;
    if (typeof local === "function") return observeResult(Reflect.apply(local, component, [err, phase]), component, fallback);
  } catch {
  }
  fallback();
}
function abortOwner(owner) {
  if (!owner) return;
  const reason = new DOMException("Operation aborted", "AbortError");
  try {
    void reason.stack;
  } catch {
  }
  owner.abort(reason);
}
function onAbort(signal2, stop) {
  if (signal2?.aborted) stop();
  else signal2?.addEventListener("abort", stop, { once: true });
}
const ROOT_ELEMENT_NOT_FOUND = "K001-1";
const ENTRY_COMPONENT_NOT_FOUND = "K001-2";
const UNTERMINATED_COMMENT = "K002-1";
const UNTERMINATED_STRING = "K002-2";
const UNEXPECTED_CHARACTER = "K002-3";
const UNEXPECTED_EOF = "K003-1";
const UNEXPECTED_CLOSING_TAG = "K003-2";
const EXPECTED_TAG_NAME = "K003-3";
const EXPECTED_CLOSING_BRACKET = "K003-4";
const EXPECTED_CLOSING_TAG = "K003-5";
const BLANK_ATTRIBUTE_NAME = "K003-6";
const MISPLACED_CONDITIONAL = "K003-7";
const MULTIPLE_STRUCTURAL_DIRECTIVES = "K003-9";
const UNEXPECTED_TOKEN = "K004-1";
const INVALID_LVALUE = "K004-2";
const EXPECTED_EXPRESSION = "K004-3";
const INVALID_DICTIONARY_KEY = "K004-4";
const INVALID_POSTFIX_LVALUE = "K005-1";
const UNKNOWN_BINARY_OPERATOR = "K005-2";
const INVALID_PREFIX_RVALUE = "K005-3";
const UNKNOWN_UNARY_OPERATOR = "K005-4";
const NOT_A_FUNCTION = "K005-5";
const NOT_A_CLASS = "K005-6";
const CIRCULAR_COMPUTED = "K006-1";
const RUNTIME_ERROR = "K007-1";
const MISSING_REQUIRED_ATTR = "K007-2";
const KErrorCode = {
  // Bootstrap
  ROOT_ELEMENT_NOT_FOUND: "K001-1",
  ENTRY_COMPONENT_NOT_FOUND: "K001-2",
  // Scanner
  UNTERMINATED_COMMENT: "K002-1",
  UNTERMINATED_STRING: "K002-2",
  UNEXPECTED_CHARACTER: "K002-3",
  // Template Parser
  UNEXPECTED_EOF: "K003-1",
  UNEXPECTED_CLOSING_TAG: "K003-2",
  EXPECTED_TAG_NAME: "K003-3",
  EXPECTED_CLOSING_BRACKET: "K003-4",
  EXPECTED_CLOSING_TAG: "K003-5",
  BLANK_ATTRIBUTE_NAME: "K003-6",
  MISPLACED_CONDITIONAL: "K003-7",
  DUPLICATE_IF: "K003-8",
  MULTIPLE_STRUCTURAL_DIRECTIVES: "K003-9",
  // Expression Parser
  UNEXPECTED_TOKEN: "K004-1",
  INVALID_LVALUE: "K004-2",
  EXPECTED_EXPRESSION: "K004-3",
  INVALID_DICTIONARY_KEY: "K004-4",
  // Interpreter
  INVALID_POSTFIX_LVALUE: "K005-1",
  UNKNOWN_BINARY_OPERATOR: "K005-2",
  INVALID_PREFIX_RVALUE: "K005-3",
  UNKNOWN_UNARY_OPERATOR: "K005-4",
  NOT_A_FUNCTION: "K005-5",
  NOT_A_CLASS: "K005-6",
  // Reactivity
  CIRCULAR_COMPUTED: "K006-1",
  // Runtime
  RUNTIME_ERROR: "K007-1",
  MISSING_REQUIRED_ATTR: "K007-2"
};
const ErrorTemplates = {
  "K001-1": (a) => `Root element not found: ${a.root}`,
  "K001-2": (a) => `Entry component <${a.tag}> not found in registry.`,
  "K002-1": () => 'Unterminated comment. Expected "*/"',
  "K002-2": (a) => `Unterminated string. Expected ${a.quote}`,
  "K002-3": (a) => `Unexpected character '${a.char}'`,
  "K003-1": (a) => `Unexpected end of file. ${a.eofError}`,
  "K003-2": () => "Unexpected closing tag",
  "K003-3": () => "Expected a tag name",
  "K003-4": () => "Expected closing tag >",
  "K003-5": (a) => `Expected </${a.name}>`,
  "K003-6": () => "Blank attribute name",
  "K003-7": (a) => `@${a.name} must be preceded by an @if or @elseif block.`,
  "K003-8": () => "Use only one of @if, @elseif or @else per element.",
  "K003-9": () => "Multiple structural directives. Nest @if and @each using <void>.",
  "K004-1": (a) => `${a.message}, unexpected token "${a.token}"`,
  "K004-2": () => "Invalid assignment target.",
  "K004-3": (a) => `Expected expression, unexpected token "${a.token}"`,
  "K004-4": (a) => `Expected a string, number or identifier as key, unexpected token ${a.token}`,
  "K005-1": (a) => `Invalid postfix target: ${a.entity}`,
  "K005-2": (a) => `Unknown binary operator ${a.operator}`,
  "K005-3": (a) => `Invalid prefix target: ${a.right}`,
  "K005-4": (a) => `Unknown unary operator ${a.operator}`,
  "K005-5": (a) => `${a.callee} is not a function`,
  "K005-6": (a) => `'${a.clazz}' is not a constructor.`,
  "K006-1": () => "Circular dependency detected in computed signal",
  "K007-1": (a) => a.message,
  "K007-2": (a) => a.message
};
function codeSnippet(source, line, col) {
  const lines = source.split("\n", Math.max(0, line + 2));
  const start = Math.max(1, line - 2);
  let result = "";
  for (let i = start; i <= lines.length; i++) {
    result += `
  ${i === line ? ">" : " "} | ${lines[i - 1]}`;
    if (i === line && col > 0) result += "\n" + " ".repeat(5 + col) + "^";
  }
  return result;
}
class KasperError extends Error {
  constructor(code, args = {}, options = {}) {
    const { line, col, tag, source } = options;
    const isDev = typeof process === "undefined" || process.env?.NODE_ENV !== "production";
    const template = ErrorTemplates[code];
    const message = template ? template(args) : typeof args === "string" ? args : "Unknown error";
    let text2 = `[${code}] ${message}`;
    if (tag) text2 += `
  at <${tag}>`;
    if (line !== void 0 && source) text2 += codeSnippet(source, line, col);
    if (isDev) text2 += `

See: https://kasperjs.top/reference/errors#${code.toLowerCase().replace(".", "")}
`;
    super(text2);
    this.code = code;
    this.args = args;
    this.name = "KasperError";
    this.line = line;
    this.col = col;
    this.tagName = tag;
  }
  toJSON() {
    const { code, message, file, line, col, component, tagName, directive, hint } = this;
    return {
      code,
      message,
      file,
      line,
      column: col,
      component,
      tag: tagName,
      directive,
      hint
    };
  }
  withTag(tagName) {
    if (!this.tagName) {
      this.tagName = tagName;
      this.message += `
  at <${tagName}>`;
    }
    return this;
  }
}
function isQueued(run) {
  return run?.cause !== void 0;
}
let activeEffect;
function retainDependencies() {
  if (activeEffect) activeEffect.cursor = activeEffect.deps.length;
}
function trim(observer, length) {
  while (observer.deps.length > length) observer.deps.pop().unsubscribe(observer);
}
function untracked(fn) {
  const parent = activeEffect;
  activeEffect = void 0;
  try {
    return fn();
  } finally {
    activeEffect = parent;
  }
}
let batching = false;
let flushing = false;
const computedQueue = [];
let generation = 1;
let markIndex = 0;
let settling = false;
let nesting = 0;
let limit;
let settlement = 0;
let failure;
const effects = [];
const notifications = [];
let cause = null;
let destinations;
let runs;
let watcher;
let blocked;
function firstWrite(target, link, history2) {
  let first;
  let middle = link, step = false;
  for (; link && !history2?.has(link); link = link.parent) {
    if (link.target === target) first = link;
    if (step) middle = middle.parent;
    step = !step;
  }
  if (!first) history2?.add(middle);
  return first;
}
function traceWrite(target) {
  if (!flushing && !settling) return null;
  const link = { target, parent: cause };
  if (!cause || destinations?.target === target || destinations?.others?.has(target)) return link;
  runs ?? (runs = /* @__PURE__ */ new Map());
  const history2 = runs.get(target) ?? 0;
  if (typeof history2 === "number") {
    runs.set(target, history2 < 99 ? history2 + 1 : /* @__PURE__ */ new WeakSet());
  } else {
    const first = firstWrite(target, cause, history2);
    if (first && (first.replays = (first.replays ?? 0) + 1) >= 100) {
      if (watcher) (blocked ?? (blocked = /* @__PURE__ */ new Map())).set(watcher, first);
      throw Error("Recursive signal update limit exceeded");
    }
  }
  if (!destinations) destinations = link;
  else (destinations.others ?? (destinations.others = /* @__PURE__ */ new Set())).add(target);
  return link;
}
function settle(target) {
  while (markIndex < computedQueue.length) computedQueue[markIndex++].markDependents();
  let needed;
  if (target) {
    if (target.marked !== generation) return;
    needed = /* @__PURE__ */ new Set([target]);
    for (const node of needed) {
      for (const input of node.run.deps) {
        if (input instanceof ComputedSignal && input.marked === generation) needed.add(input);
      }
    }
  }
  settling = true;
  settlement++;
  for (const item of computedQueue) {
    if (!item.dirty || needed && !needed.has(item)) continue;
    try {
      item.refresh();
    } catch (error2) {
      failure ?? (failure = { error: error2 });
    }
  }
  settling = false;
  if (!target) {
    markIndex = computedQueue.length = 0;
    generation++;
  }
}
function flush$1() {
  if (batching || flushing) return;
  flushing = true;
  const parent = activeEffect;
  activeEffect = void 0;
  let effectIndex = 0, index = 0;
  try {
    while (true) {
      if (computedQueue.length) settle();
      if (effectIndex < effects.length) {
        const run = effects[effectIndex++];
        watcher = destinations = void 0;
        cause = run.cause;
        run.cause = void 0;
        try {
          run();
        } catch (error2) {
          failure ?? (failure = { error: error2 });
        }
      } else if (index < notifications.length) {
        try {
          notifications[index++]();
        } catch (error2) {
          watcherError(error2);
        }
      } else break;
    }
  } finally {
    cause = null;
    watcher = destinations = runs = blocked = void 0;
    effects.length = notifications.length = 0;
    activeEffect = parent;
    flushing = false;
  }
  if (failure) {
    const { error: error2 } = failure;
    failure = void 0;
    throw error2;
  }
}
function watcherError(error2) {
  handleError(error2, "watcher");
}
class Signal {
  constructor(initialValue) {
    this.subscribers = void 0;
    this._value = initialValue;
  }
  track() {
    const observer = activeEffect;
    if (!observer || observer.stopped) return;
    if (observer.deps[observer.cursor] !== this) {
      const index = this.subscribers?.get(observer);
      if (index !== void 0 && index < observer.cursor) return;
      if (!observer.deps.length) observer.deps = [this];
      else {
        trim(observer, observer.cursor);
        observer.deps.push(this);
      }
      (this.subscribers ?? (this.subscribers = /* @__PURE__ */ new Map())).set(observer, observer.cursor);
    }
    observer.cursor++;
  }
  get value() {
    this.track();
    return this._value;
  }
  notify(markOnly = false, source = cause) {
    if (!this.subscribers) return;
    for (const [sub, index] of this.subscribers) {
      if (index >= sub.cursor) continue;
      const item = sub.derived;
      if (item) {
        if (markOnly ? item.marked === generation : item.dirty) continue;
        if (!markOnly) {
          item.dirty = true;
          item.cause = source;
        }
        item.marked = generation;
        computedQueue.push(item);
      } else if (!markOnly && sub.cause === void 0) {
        sub.cause = source;
        effects.push(sub);
      }
    }
  }
  set value(newValue) {
    if (this._value !== newValue) {
      if (!this.subscribers && !this.watchers) {
        this._value = newValue;
        return;
      }
      let source = cause;
      if (this.writable) {
        if (activeEffect?.derived && (this.subscribers?.get(activeEffect) ?? Infinity) < activeEffect.cursor) {
          throw new KasperError(CIRCULAR_COMPUTED);
        }
        source = traceWrite(this);
        if (!source && this.watchers) source = { target: this, parent: null };
      }
      const oldValue = this._value;
      this._value = newValue;
      this.notify(false, source);
      if (this.watchers) for (const fn of this.watchers) {
        notifications.push(() => {
          if (!this.watchers?.has(fn)) return;
          const loop = blocked?.get(fn);
          if (loop && firstWrite(loop.target, source) === loop) return;
          watcher = fn;
          destinations = void 0;
          cause = source;
          fn(newValue, oldValue);
        });
      }
      flush$1();
    }
  }
  onChange(fn, options) {
    let abort = options?.signal;
    let source = this;
    const watch2 = (value, old) => observeResult(fn(value, old), void 0, watcherError);
    (this.watchers ?? (this.watchers = /* @__PURE__ */ new Set())).add(watch2);
    const stop = () => {
      if (!source) return;
      source.watchers.delete(watch2);
      if (!source.watchers.size) source.watchers = void 0;
      abort?.removeEventListener("abort", stop);
      source = fn = abort = void 0;
    };
    onAbort(abort, stop);
    return stop;
  }
  unsubscribe(fn) {
    if (this.subscribers?.delete(fn) && !this.subscribers.size) this.subscribers = void 0;
  }
  get writable() {
    return true;
  }
  toString() {
    return String(this.value);
  }
  peek() {
    return this._value;
  }
}
class ComputedSignal extends Signal {
  constructor(fn, options) {
    super(void 0);
    this.marked = 0;
    this.dirty = false;
    this.cause = null;
    this.computing = false;
    observe(() => {
      this.computing = true;
      try {
        const next = fn();
        if (limit) throw limit;
        if (this.failure && next === this._value) this.notify();
        this.failure = void 0;
        super.value = next;
      } catch (error2) {
        if (limit) {
          this.failure = { error: limit, pass: -1 };
          throw limit;
        }
        if (this.failure?.pass !== settlement) this.notify();
        this.failure = { error: error2, pass: settlement };
        throw error2;
      } finally {
        this.computing = false;
      }
    }, options?.signal, this);
  }
  get writable() {
    return false;
  }
  markDependents() {
    this.notify(true);
  }
  // Walk potentially stale inputs without using the JavaScript call stack.
  // As soon as an input changes, run the callback. Its new branch decides
  // which edges are still live and whether there is a real cycle.
  validate() {
    const path = [{ node: this, index: 0 }];
    while (path.length) {
      const frame = path[path.length - 1];
      const node = frame.node;
      if (!node.dirty && frame.index < node.run.deps.length) {
        const input = node.run.deps[frame.index++];
        if (input instanceof ComputedSignal) {
          if (input.computing) node.dirty = true;
          else if (input.marked === generation) {
            input.marked = 0;
            path.push({ node: input, index: 0 });
          }
        }
        continue;
      }
      path.pop();
      if (path.length && node.dirty) {
        try {
          node.refresh();
        } catch {
          path[path.length - 1].node.dirty = true;
        }
      }
    }
  }
  refresh() {
    if (!this.dirty) {
      this.marked = 0;
      this.validate();
      if (!this.dirty) return;
    }
    if (this.computing) throw new KasperError(CIRCULAR_COMPUTED);
    if (nesting >= 512) {
      const error2 = limit = Error("Nested computed read limit exceeded");
      this.failure = { error: error2, pass: -1 };
      throw error2;
    }
    this.marked = 0;
    this.dirty = false;
    const previous = cause, previousWatcher = watcher;
    const previousDestinations = destinations;
    watcher = destinations = void 0;
    cause = this.cause;
    this.cause = null;
    nesting++;
    try {
      this.run();
    } finally {
      nesting--;
      if (!nesting) limit = void 0;
      cause = previous;
      watcher = previousWatcher;
      destinations = previousDestinations;
    }
  }
  peek() {
    if (this.computing) throw new KasperError(CIRCULAR_COMPUTED);
    if (computedQueue.length) {
      if (!settling) settle(this);
      else if (this.marked === generation) this.refresh();
    }
    if (this.failure) {
      if (nesting && this.failure.pass < 0) limit = this.failure.error;
      throw this.failure.error;
    }
    return this._value;
  }
  get value() {
    try {
      return this.peek();
    } finally {
      this.track();
    }
  }
  set value(_v) {
  }
}
function effect(fn, options) {
  return observe(fn, options?.signal);
}
function observe(fn, abort, derived) {
  let running = false;
  const observer = () => {
    if (observer.stopped || isQueued(observer)) return;
    if (running) throw Error("Recursive effect");
    observer.cursor = 0;
    running = true;
    const parent = activeEffect;
    activeEffect = observer;
    try {
      const result = fn();
      if (result) {
        activeEffect = void 0;
        observeResult(result, void 0, watcherError);
      }
    } finally {
      running = false;
      activeEffect = parent;
      trim(observer, observer.cursor);
    }
  };
  observer.deps = [];
  observer.derived = derived;
  if (derived) derived.run = observer;
  const stop = () => {
    observer.stopped = true;
    fn = void 0;
    trim(observer, 0);
    abort?.removeEventListener("abort", stop);
    abort = void 0;
  };
  stop.run = observer;
  onAbort(abort, stop);
  try {
    observer();
  } catch (error2) {
    stop();
    throw error2;
  }
  return stop;
}
function signal(initialValue) {
  return new Signal(initialValue);
}
function watch(sig, fn, options) {
  return sig.onChange(fn, options);
}
function batch(fn) {
  if (batching) {
    fn();
    return;
  }
  batching = true;
  try {
    fn();
  } finally {
    batching = false;
    flush$1();
  }
}
function computed(fn, options) {
  return new ComputedSignal(fn, options);
}
class Request {
  constructor() {
    this.controller = new AbortController();
  }
  abort() {
    this.commit = void 0;
    abortOwner(this.controller);
    this.controller = void 0;
  }
  async listen(promise) {
    let result;
    try {
      result = { value: await promise };
    } catch (error2) {
      result = { error: error2 };
    }
    this.commit?.(result);
    this.commit = void 0;
  }
}
function resource(load, options) {
  return createResource(load, options);
}
function createResource(load, options, owner) {
  let abort = options?.signal;
  const revision = signal(0);
  let disposed2 = false;
  const state = signal({ loading: false });
  let current;
  const publish = (next) => {
    try {
      state.value = next;
    } catch (error2) {
      handleError(error2, "watcher", owner);
    }
  };
  const cancel = () => untracked(() => {
    const request = current;
    request?.abort();
    if (request === current && state.peek().loading) publish({ value: state.peek().value, loading: false });
  });
  const stop = observe(() => {
    void revision.value;
    const prior = current;
    if (prior) untracked(() => prior.abort());
    if (disposed2) return;
    const request = current = new Request();
    const previous = state.peek().value;
    publish({ value: previous, loading: true });
    if (!request.controller) return;
    request.commit = (result) => publish({ value: previous, ...result, loading: false });
    try {
      void request.listen(load(request.controller.signal));
    } catch (error2) {
      request.commit?.({ error: error2 });
    }
  }, abort);
  const dispose = () => {
    disposed2 = true;
    abort?.removeEventListener("abort", dispose);
    stop();
    cancel();
    load = owner = abort = void 0;
  };
  onAbort(abort, dispose);
  const refetch = () => {
    revision.value = revision.peek() + 1;
  };
  return {
    get value() {
      return state.value.value;
    },
    get loading() {
      return state.value.loading;
    },
    get error() {
      return state.value.error;
    },
    cancel,
    refetch,
    retry: refetch,
    dispose
  };
}
function reportWatcher(owner, error2) {
  untracked(() => handleError(error2, "watcher", owner));
}
function ownedCallback(owner, fn) {
  const report = reportWatcher.bind(null, owner);
  return (...args) => {
    try {
      const result = fn(...args);
      if (result) untracked(() => observeResult(result, owner, report));
    } catch (error2) {
      bindingFailed(error2);
      report(error2);
    }
  };
}
const keyedArgs = /* @__PURE__ */ new WeakSet();
function lifetime(owner) {
  const args = owner.args;
  if (keyedArgs.delete(args)) {
    for (const key of Object.keys(args)) {
      const slot = signal(args[key]);
      Object.defineProperty(args, key, {
        get: () => slot.value,
        set: (value) => {
          slot.value = value;
        }
      });
    }
  }
  return owner.$abortController;
}
let failures$1;
function bindingFailed(error2) {
  failures$1?.set(error2, null);
}
function refreshComponent(owner, refresh) {
  if (failures$1) return refresh();
  failures$1 = /* @__PURE__ */ new Map();
  try {
    batch(refresh);
  } catch (error2) {
    const source = failures$1.get(error2);
    if (source !== null) handleError(error2, "render", source ?? owner);
  } finally {
    failures$1 = void 0;
  }
}
class Component {
  constructor(props) {
    this.$abortController = props?.$abortController ?? new AbortController();
    this.args = props?.args ?? {};
    if (props?.ref) {
      this.ref = props.ref;
      const scope = this.constructor.$scope;
      if (scope !== void 0 && this.ref instanceof Element) Element.prototype.setAttribute.call(this.ref, "data-k-scope", scope);
    }
    if (props?.transpiler) {
      this.transpiler = props.transpiler;
    }
  }
  /**
   * Creates a reactive effect tied to the component's lifecycle.
   * Runs immediately and re-runs when any signal dependency changes.
   */
  effect(fn) {
    effect(ownedCallback(this, fn), lifetime(this));
  }
  /**
   * Watches a specific signal for changes.
   * Does NOT run immediately.
   */
  watch(sig, fn) {
    sig.onChange(ownedCallback(this, fn), { signal: this.$abortController.signal });
  }
  /**
   * Creates a computed signal tied to the component's lifecycle.
   * The internal effect is automatically cleaned up when the component is destroyed.
   */
  computed(fn) {
    return computed(() => {
      try {
        return fn();
      } catch (error2) {
        if (failures$1 && !failures$1.has(error2)) failures$1.set(error2, this);
        throw error2;
      }
    }, lifetime(this));
  }
  resource(load) {
    return createResource(load, lifetime(this), this);
  }
  onMount() {
  }
  onRender() {
  }
  onChanges() {
  }
  onDestroy() {
  }
  render() {
    this.$render?.();
  }
}
class Expr {
  // tslint:disable-next-line
  constructor() {
  }
}
class ArrowFunction extends Expr {
  constructor(params, body, line) {
    super();
    this.params = params;
    this.body = body;
    this.line = line;
  }
  accept(visitor) {
    return visitor.visitArrowFunctionExpr(this);
  }
  toString() {
    return "Expr.ArrowFunction";
  }
}
class Assign extends Expr {
  constructor(name, value, line) {
    super();
    this.name = name;
    this.value = value;
    this.line = line;
  }
  accept(visitor) {
    return visitor.visitAssignExpr(this);
  }
  toString() {
    return "Expr.Assign";
  }
}
class Binary extends Expr {
  constructor(left, operator, right, line) {
    super();
    this.left = left;
    this.operator = operator;
    this.right = right;
    this.line = line;
  }
  accept(visitor) {
    return visitor.visitBinaryExpr(this);
  }
  toString() {
    return "Expr.Binary";
  }
}
class Call extends Expr {
  constructor(callee, paren, args, line, optional = false) {
    super();
    this.callee = callee;
    this.paren = paren;
    this.args = args;
    this.line = line;
    this.optional = optional;
  }
  accept(visitor) {
    return visitor.visitCallExpr(this);
  }
  toString() {
    return "Expr.Call";
  }
}
let Debug$1 = class Debug extends Expr {
  constructor(value, line) {
    super();
    this.value = value;
    this.line = line;
  }
  accept(visitor) {
    return visitor.visitDebugExpr(this);
  }
  toString() {
    return "Expr.Debug";
  }
};
class Dictionary extends Expr {
  constructor(properties, line) {
    super();
    this.properties = properties;
    this.line = line;
  }
  accept(visitor) {
    return visitor.visitDictionaryExpr(this);
  }
  toString() {
    return "Expr.Dictionary";
  }
}
class Each extends Expr {
  constructor(name, key, iterable, line) {
    super();
    this.name = name;
    this.key = key;
    this.iterable = iterable;
    this.line = line;
  }
  accept(visitor) {
    return visitor.visitEachExpr(this);
  }
  toString() {
    return "Expr.Each";
  }
}
class Get extends Expr {
  constructor(entity, key, type, line) {
    super();
    this.entity = entity;
    this.key = key;
    this.type = type;
    this.line = line;
  }
  accept(visitor) {
    return visitor.visitGetExpr(this);
  }
  toString() {
    return "Expr.Get";
  }
}
class Grouping extends Expr {
  constructor(expression, line) {
    super();
    this.expression = expression;
    this.line = line;
  }
  accept(visitor) {
    return visitor.visitGroupingExpr(this);
  }
  toString() {
    return "Expr.Grouping";
  }
}
class Key extends Expr {
  constructor(name, line) {
    super();
    this.name = name;
    this.line = line;
  }
  accept(visitor) {
    return visitor.visitKeyExpr(this);
  }
  toString() {
    return "Expr.Key";
  }
}
class Logical extends Expr {
  constructor(left, operator, right, line) {
    super();
    this.left = left;
    this.operator = operator;
    this.right = right;
    this.line = line;
  }
  accept(visitor) {
    return visitor.visitLogicalExpr(this);
  }
  toString() {
    return "Expr.Logical";
  }
}
class List extends Expr {
  constructor(value, line) {
    super();
    this.value = value;
    this.line = line;
  }
  accept(visitor) {
    return visitor.visitListExpr(this);
  }
  toString() {
    return "Expr.List";
  }
}
class Literal extends Expr {
  constructor(value, line) {
    super();
    this.value = value;
    this.line = line;
  }
  accept(visitor) {
    return visitor.visitLiteralExpr(this);
  }
  toString() {
    return "Expr.Literal";
  }
}
let New$1 = class New extends Expr {
  constructor(clazz, args, line) {
    super();
    this.clazz = clazz;
    this.args = args;
    this.line = line;
  }
  accept(visitor) {
    return visitor.visitNewExpr(this);
  }
  toString() {
    return "Expr.New";
  }
};
class NullCoalescing extends Expr {
  constructor(left, right, line) {
    super();
    this.left = left;
    this.right = right;
    this.line = line;
  }
  accept(visitor) {
    return visitor.visitNullCoalescingExpr(this);
  }
  toString() {
    return "Expr.NullCoalescing";
  }
}
class Postfix extends Expr {
  constructor(entity, increment, line) {
    super();
    this.entity = entity;
    this.increment = increment;
    this.line = line;
  }
  accept(visitor) {
    return visitor.visitPostfixExpr(this);
  }
  toString() {
    return "Expr.Postfix";
  }
}
let Set$1 = class Set2 extends Expr {
  constructor(entity, key, value, line) {
    super();
    this.entity = entity;
    this.key = key;
    this.value = value;
    this.line = line;
  }
  accept(visitor) {
    return visitor.visitSetExpr(this);
  }
  toString() {
    return "Expr.Set";
  }
};
let Pipeline$1 = class Pipeline extends Expr {
  constructor(left, right, line) {
    super();
    this.left = left;
    this.right = right;
    this.line = line;
  }
  accept(visitor) {
    return visitor.visitPipelineExpr(this);
  }
  toString() {
    return "Expr.Pipeline";
  }
};
class Spread extends Expr {
  constructor(value, line) {
    super();
    this.value = value;
    this.line = line;
  }
  accept(visitor) {
    return visitor.visitSpreadExpr(this);
  }
  toString() {
    return "Expr.Spread";
  }
}
let Template$1 = class Template extends Expr {
  constructor(value, line) {
    super();
    this.value = value;
    this.line = line;
  }
  accept(visitor) {
    return visitor.visitTemplateExpr(this);
  }
  toString() {
    return "Expr.Template";
  }
};
class Ternary extends Expr {
  constructor(condition, thenExpr, elseExpr, line) {
    super();
    this.condition = condition;
    this.thenExpr = thenExpr;
    this.elseExpr = elseExpr;
    this.line = line;
  }
  accept(visitor) {
    return visitor.visitTernaryExpr(this);
  }
  toString() {
    return "Expr.Ternary";
  }
}
let Typeof$1 = class Typeof extends Expr {
  constructor(value, line) {
    super();
    this.value = value;
    this.line = line;
  }
  accept(visitor) {
    return visitor.visitTypeofExpr(this);
  }
  toString() {
    return "Expr.Typeof";
  }
};
class Unary extends Expr {
  constructor(operator, right, line) {
    super();
    this.operator = operator;
    this.right = right;
    this.line = line;
  }
  accept(visitor) {
    return visitor.visitUnaryExpr(this);
  }
  toString() {
    return "Expr.Unary";
  }
}
class Variable extends Expr {
  constructor(name, line) {
    super();
    this.name = name;
    this.line = line;
  }
  accept(visitor) {
    return visitor.visitVariableExpr(this);
  }
  toString() {
    return "Expr.Variable";
  }
}
let Void$1 = class Void extends Expr {
  constructor(value, line) {
    super();
    this.value = value;
    this.line = line;
  }
  accept(visitor) {
    return visitor.visitVoidExpr(this);
  }
  toString() {
    return "Expr.Void";
  }
};
const ASSIGNMENT = 1;
const LOGICAL_OR = 2;
const LOGICAL_AND = 3;
const BITWISE_OR = 4;
const BITWISE_XOR = 5;
const EQUALITY = 6;
const RELATIONAL = 7;
const SHIFT = 8;
const ADDITIVE = 9;
const MULTIPLICATIVE = 10;
const definitions = [
  // Parser Tokens
  ["Eof"],
  ["Panic"],
  // Single Character Tokens
  ["Ampersand", 0, "&"],
  ["AtSign"],
  ["Caret", BITWISE_XOR, "^"],
  ["Comma", 0, ","],
  ["Dollar"],
  ["Dot", 0, "."],
  ["Hash", 0, "#"],
  ["LeftBrace", 0, "{"],
  ["LeftBracket", 0, "["],
  ["LeftParen", 0, "("],
  ["Percent", MULTIPLICATIVE, "%"],
  ["Pipe", BITWISE_OR, "|"],
  ["RightBrace", 0, "}"],
  ["RightBracket", 0, "]"],
  ["RightParen", 0, ")"],
  ["Semicolon", 0, ";"],
  ["Slash", MULTIPLICATIVE, "/"],
  ["Star", MULTIPLICATIVE, "*"],
  // Operators and their prefixes
  ["Arrow", 0, "=>", ":="],
  ["Bang", 0, "!"],
  ["BangEqual", EQUALITY, "!="],
  ["BangEqualEqual", EQUALITY, "!=="],
  ["Colon", 0, ":"],
  ["Equal", ASSIGNMENT, "="],
  ["EqualEqual", EQUALITY, "=="],
  ["EqualEqualEqual", EQUALITY, "==="],
  ["Greater", RELATIONAL, ">"],
  ["GreaterEqual", RELATIONAL, ">="],
  ["Less", RELATIONAL, "<"],
  ["LessEqual", RELATIONAL, "<="],
  ["Minus", ADDITIVE, "-"],
  ["MinusEqual", ASSIGNMENT, "-="],
  ["MinusMinus", 0, "--"],
  ["PercentEqual", ASSIGNMENT, "%="],
  ["Plus", ADDITIVE, "+"],
  ["PlusEqual", ASSIGNMENT, "+="],
  ["PlusPlus", 0, "++"],
  ["Question", 0, "?"],
  ["QuestionDot", 0, "?."],
  ["QuestionQuestion", 0, "??"],
  ["SlashEqual", ASSIGNMENT, "/="],
  ["StarEqual", ASSIGNMENT, "*="],
  ["DotDot", 0, ".."],
  ["DotDotDot", 0, "..."],
  ["LessEqualGreater", 0, "<=>"],
  // Literals
  ["Identifier"],
  ["Template"],
  ["String"],
  ["Number"],
  // Shifts, pipeline and bitwise complement
  ["LeftShift", SHIFT, "<<"],
  ["RightShift", SHIFT, ">>"],
  ["Pipeline", 0, "|>"],
  ["Tilde", 0, "~"],
  // Keywords
  ["And", LOGICAL_AND, "&&"],
  ["Const"],
  ["Debug"],
  ["False"],
  ["In", RELATIONAL],
  ["Instanceof", RELATIONAL],
  ["New"],
  ["Null"],
  ["Undefined"],
  ["Of"],
  ["Or", LOGICAL_OR, "||"],
  ["True"],
  ["Typeof"],
  ["Void"],
  ["With"]
];
function precedence(type) {
  return definitions[type]?.[1] ?? 0;
}
class Token {
  constructor(type, lexeme, literal, line, col) {
    this.name = definitions[type]?.[0];
    this.type = type;
    this.lexeme = lexeme;
    this.literal = literal;
    this.line = line;
    this.col = col;
  }
  toString() {
    return `[(${this.line}):"${this.lexeme}"]`;
  }
}
const WhiteSpaces = [" ", "\n", "	", "\r"];
const SelfClosingTags = [
  "area",
  "base",
  "br",
  "col",
  "embed",
  "hr",
  "img",
  "input",
  "link",
  "meta",
  "param",
  "source",
  "track",
  "wbr"
];
const Eof = 0;
const Caret = 4;
const Comma = 5;
const Dollar = 6;
const Dot = 7;
const LeftBrace = 9;
const LeftBracket = 10;
const LeftParen = 11;
const Percent = 12;
const Pipe = 13;
const RightBrace = 14;
const RightBracket = 15;
const RightParen = 16;
const Semicolon = 17;
const Slash = 18;
const Star = 19;
const Arrow = 20;
const Bang = 21;
const BangEqual = 22;
const BangEqualEqual = 23;
const Colon = 24;
const Equal = 25;
const EqualEqual = 26;
const EqualEqualEqual = 27;
const Greater = 28;
const GreaterEqual = 29;
const Less = 30;
const LessEqual = 31;
const Minus = 32;
const MinusEqual = 33;
const MinusMinus = 34;
const PercentEqual = 35;
const Plus = 36;
const PlusEqual = 37;
const PlusPlus = 38;
const Question = 39;
const QuestionDot = 40;
const QuestionQuestion = 41;
const SlashEqual = 42;
const StarEqual = 43;
const DotDotDot = 45;
const Identifier = 47;
const Template2 = 48;
const String$1 = 49;
const Number$1 = 50;
const LeftShift = 51;
const RightShift = 52;
const Pipeline2 = 53;
const Tilde = 54;
const And = 55;
const Debug2 = 57;
const False = 58;
const In = 59;
const Instanceof = 60;
const New2 = 61;
const Null = 62;
const Undefined = 63;
const Of = 64;
const Or = 65;
const True = 66;
const Typeof2 = 67;
const Void2 = 68;
const With = 69;
class ExpressionParser {
  parse(tokens, source = "") {
    this.current = 0;
    this.tokens = tokens;
    this.source = source;
    const expressions = [];
    while (!this.eof()) {
      expressions.push(this.expression());
    }
    return expressions;
  }
  match(...types) {
    for (const type of types) {
      if (this.check(type)) return this.advance();
    }
  }
  advance() {
    const token = this.peek();
    if (token.type !== Eof) this.current++;
    return token;
  }
  peek() {
    return this.tokens[this.current];
  }
  previous() {
    return this.tokens[this.current - 1];
  }
  check(type) {
    return this.peek().type === type;
  }
  eof() {
    return this.check(Eof);
  }
  consume(type, message) {
    const token = this.peek();
    if (token.type === type) return this.advance();
    return this.error(UNEXPECTED_TOKEN, token, { message, token: token.lexeme });
  }
  error(code, token, args = {}) {
    throw new KasperError(code, args, { line: token.line, col: token.col, source: this.source });
  }
  foreach(tokens, source = "") {
    this.source = source;
    this.current = 0;
    this.tokens = tokens;
    const name = this.consume(Identifier, "Expected an @each variable");
    const key = this.match(With) ? this.consume(Identifier, 'Expected a name after "with"') : null;
    this.consume(Of, 'Expected "of" in @each');
    const iterable = this.expression();
    this.consume(Eof, "Expected end of @each");
    return new Each(name, key, iterable, name.line);
  }
  expression() {
    const expression = this.assignment();
    while (this.match(Semicolon)) {
    }
    return expression;
  }
  assignment() {
    const expr = this.pipeline();
    if (precedence(this.peek().type) === ASSIGNMENT) {
      const operator = this.advance();
      const right = this.assignment();
      const value = operator.type === Equal ? right : new Binary(expr, operator, right, operator.line);
      if (expr instanceof Variable) return new Assign(expr.name, value, expr.line);
      if (expr instanceof Get) return new Set$1(expr.entity, expr.key, value, expr.line);
      this.error(INVALID_LVALUE, operator);
    }
    return expr;
  }
  pipeline() {
    let expr = this.ternary();
    while (this.match(Pipeline2)) {
      const right = this.ternary();
      expr = new Pipeline$1(expr, right, expr.line);
    }
    return expr;
  }
  ternary() {
    const expr = this.nullCoalescing();
    if (this.match(Question)) {
      const thenExpr = this.ternary();
      this.consume(Colon, `Expected ":" after ternary ? expression`);
      const elseExpr = this.ternary();
      return new Ternary(expr, thenExpr, elseExpr, expr.line);
    }
    return expr;
  }
  nullCoalescing() {
    const expr = this.binary();
    if (this.match(QuestionQuestion)) {
      const rightExpr = this.nullCoalescing();
      return new NullCoalescing(expr, rightExpr, expr.line);
    }
    return expr;
  }
  // Binary operators associate to the left.
  binary(min = ASSIGNMENT + 1) {
    let left = this.unary();
    while (true) {
      const rank = precedence(this.peek().type);
      if (rank < min) return left;
      const operator = this.advance();
      const right = this.binary(rank + 1);
      const Node2 = operator.type === And || operator.type === Or ? Logical : Binary;
      left = new Node2(left, operator, right, operator.line);
    }
  }
  unary() {
    const operator = this.match(
      Typeof2,
      Minus,
      Bang,
      Tilde,
      Dollar,
      PlusPlus,
      MinusMinus
    );
    if (operator) {
      const right = this.unary();
      return operator.type === Typeof2 ? new Typeof$1(right, operator.line) : new Unary(operator, right, operator.line);
    }
    const expr = this.call();
    const postfix = this.match(PlusPlus, MinusMinus);
    return postfix ? new Postfix(expr, postfix.type === PlusPlus ? 1 : -1, expr.line) : expr;
  }
  call() {
    let construct = this.match(New2);
    let expr = this.primary();
    while (true) {
      const optional = this.match(QuestionDot);
      if (this.match(LeftParen)) {
        const args = this.entries(RightParen, 'Expected ")" after arguments');
        const close = this.previous();
        expr = construct ? new New$1(expr, args, construct.line) : new Call(expr, close, args, close.line, !!optional);
        construct = void 0;
      } else if (this.match(LeftBracket)) {
        const operator = optional ?? this.previous();
        const key = this.expression();
        this.consume(RightBracket, 'Expected "]" after an index');
        expr = new Get(expr, key, operator.type, operator.line);
      } else if (optional || this.match(Dot)) {
        const operator = this.previous();
        const name = this.propertyName() ? this.advance() : this.consume(Identifier, "Expect property name after '.'");
        expr = new Get(expr, new Key(name, name.line), operator.type, name.line);
      } else {
        return construct ? new New$1(expr, [], construct.line) : expr;
      }
    }
  }
  // Restore the opening position when the parentheses are a grouping.
  arrowParams() {
    const start = this.current;
    const params = [];
    if (!this.check(RightParen)) {
      do {
        const param = this.match(Identifier);
        if (!param) {
          this.current = start;
          return;
        }
        params.push(param);
      } while (this.match(Comma));
    }
    if (this.match(RightParen) && this.match(Arrow)) return params;
    this.current = start;
  }
  // Calls, lists and dictionaries share separator and spread syntax.
  entries(close, message) {
    const values = [];
    if (!this.check(close)) {
      do {
        if (this.match(DotDotDot)) {
          values.push(new Spread(this.expression(), this.previous().line));
        } else if (close === RightBrace) {
          const key = this.propertyKey();
          const value = this.match(Colon) ? this.expression() : new Variable(key, key.line);
          values.push(new Set$1(null, new Key(key, key.line), value, key.line));
        } else values.push(this.expression());
      } while (this.match(Comma));
    }
    this.consume(close, message);
    return values;
  }
  propertyName() {
    const token = this.peek();
    return token.type === Identifier || token.type >= And && token.literal != null;
  }
  primary() {
    const token = this.advance();
    const line = token.line;
    switch (token.type) {
      case False:
        return new Literal(false, line);
      case True:
        return new Literal(true, line);
      case Null:
        return new Literal(null, line);
      case Undefined:
        return new Literal(void 0, line);
      case Number$1:
      case String$1:
        return new Literal(token.literal, line);
      case Template2:
        return new Template$1(token.literal, line);
      case Identifier:
        if (this.match(Arrow)) return new ArrowFunction([token], this.expression(), line);
        return new Variable(token, line);
      case LeftParen: {
        const params = this.arrowParams();
        if (params) return new ArrowFunction(params, this.expression(), this.previous().line);
        const expr = this.expression();
        this.consume(RightParen, 'Expected ")" after expression');
        return new Grouping(expr, expr.line);
      }
      case LeftBrace:
        return this.dictionary();
      case LeftBracket: {
        const values = this.entries(RightBracket, 'Expected "]" after array');
        return new List(values, values.length ? line : this.previous().line);
      }
      case Void2:
        return new Void$1(this.expression(), this.previous().line);
      case Debug2:
        return new Debug$1(this.expression(), this.previous().line);
      default:
        return this.error(EXPECTED_EXPRESSION, token, { token: token.lexeme });
    }
  }
  dictionary() {
    const line = this.previous().line;
    const properties = this.entries(RightBrace, 'Expected "}" after object');
    return new Dictionary(properties, properties.length ? line : this.previous().line);
  }
  propertyKey() {
    const key = this.peek();
    const named = this.propertyName() && this.tokens[this.current + 1].type === Colon;
    if (!named && key.type !== Identifier && key.type !== String$1 && key.type !== Number$1) {
      this.error(INVALID_DICTIONARY_KEY, key, { token: key.lexeme });
    }
    return this.advance();
  }
}
function commentEnd(text2, slash) {
  const kind = text2[slash + 1];
  if (kind !== "/" && kind !== "*") return 0;
  const line = kind === "/";
  const end = text2.indexOf(line ? "\n" : "*/", slash + 2);
  return end < 0 ? line ? text2.length : -1 : end + (line ? 1 : 2);
}
function interpolationEnd(text2, start, raw) {
  let depth = 0, quote = "";
  for (let i = start; i < text2.length; i++) {
    let c = text2[i];
    if (raw && c === "&") {
      if (text2.startsWith("&quot;", i)) c = '"';
      if (text2.startsWith("&apos;", i)) c = "'";
    }
    if (quote) {
      if (c === quote) quote = "";
    } else if (c === '"' || c === "'" || c === "`") quote = c;
    else if (c === "{") depth++;
    else if (c === "}") {
      if (depth) depth--;
      else if (text2[start - 2] === "$" || text2[i + 1] === "}") return i;
    } else if (c === "/") {
      const end = commentEnd(text2, i);
      if (end < 0) throw new KasperError(UNTERMINATED_COMMENT, {}, raw);
      if (end) i = end - 1;
    }
  }
  if (quote) throw new KasperError(UNTERMINATED_STRING, { quote }, raw);
  throw new KasperError(UNEXPECTED_EOF, { eofError: "Unclosed interpolation" }, raw);
}
function isDigit(char) {
  return char >= "0" && char <= "9";
}
function isAlpha(char) {
  return char >= "a" && char <= "z" || char >= "A" && char <= "Z" || char === "$" || char === "_";
}
function isAlphaNumeric(char) {
  return isAlpha(char) || isDigit(char);
}
function lookupTables() {
  const words = /* @__PURE__ */ Object.create(null);
  const root = [];
  definitions.forEach(([name, , ...symbols], index) => {
    var _a;
    const type = index;
    if (type >= And) words[name.toLowerCase()] = type;
    for (const symbol of symbols) {
      let node = root;
      for (const char of symbol) {
        node = node[_a = char.charCodeAt(0)] ?? (node[_a] = []);
      }
      node.type = type;
    }
  });
  return { words, operators: root };
}
const tables = /* @__PURE__ */ lookupTables();
function numberEnd(source, current) {
  while (isDigit(source.charAt(current))) current++;
  if (source[current] === "." && isDigit(source.charAt(current + 1))) {
    current++;
    while (isDigit(source.charAt(current))) current++;
  }
  if (source[current] === "e" || source[current] === "E") {
    current++;
    if (source[current] === "-" || source[current] === "+") current++;
    while (isDigit(source.charAt(current))) current++;
  }
  return current;
}
class Scanner {
  scan(source) {
    this.source = source;
    const tokens = [];
    this.tokens = tokens;
    let current = 0, line = 1, lineStart = 0;
    while (current < source.length) {
      const start = current;
      const char = source[current++];
      if (char === "\n") {
        line++;
        lineStart = current;
        continue;
      }
      if (char === " " || char === "	" || char === "\r") continue;
      const comment = char === "/" && commentEnd(source, start);
      let type, text2, literal = null;
      if (comment || char === "'" || char === '"' || char === "`") {
        const end = comment || source.indexOf(char, current);
        while (current < (end < 0 ? source.length : end)) {
          if (source[current++] === "\n") {
            line++;
            lineStart = current;
          }
        }
        if (end < 0) {
          const location = { source, line, col: current - lineStart + 1 };
          if (comment) throw new KasperError(UNTERMINATED_COMMENT, {}, location);
          throw new KasperError(UNTERMINATED_STRING, { quote: char }, location);
        }
        if (comment) continue;
        type = char === "`" ? Template2 : String$1;
        current++;
        text2 = source.slice(start, current);
        literal = text2.slice(1, -1);
      } else if (isAlpha(char)) {
        while (isAlphaNumeric(source.charAt(current))) current++;
        text2 = source.slice(start, current);
        type = tables.words[text2.toLowerCase()] ?? Identifier;
        literal = text2;
      } else if (isDigit(char)) {
        current = numberEnd(source, current);
        text2 = source.slice(start, current);
        type = Number$1;
        literal = Number(text2);
      } else {
        let op = tables.operators[char.charCodeAt(0)];
        if (!op) {
          throw new KasperError(
            UNEXPECTED_CHARACTER,
            { char },
            { source, line, col: current - lineStart + 1 }
          );
        }
        while (op.length) {
          const longer = op[source.charCodeAt(current)];
          if (!longer) break;
          current++;
          op = longer;
        }
        type = op.type;
        text2 = source.slice(start, current);
      }
      tokens.push(new Token(type, text2, literal, line, current - lineStart + 1));
    }
    tokens.push(new Token(Eof, "", null, line, 0));
    return tokens;
  }
}
class Scope {
  constructor(parent, entity, keyed = parent?.keyed ?? false) {
    this.keyed = keyed;
    this.parent = parent ?? null;
    this.caller = parent?.caller;
    this.values = entity ?? {};
  }
  init(entity) {
    this.values = entity ?? {};
  }
  set(name, value) {
    this.values[name] = value;
  }
  get(key) {
    const value = this.values[key];
    if (value !== void 0) return value;
    const imported2 = this.values.constructor?.$imports?.[key];
    if (imported2 !== void 0) return imported2;
    if (this.parent !== null) {
      return this.parent.get(key);
    }
    return window[key];
  }
}
class LocalScope extends Scope {
  get(key) {
    return key in this.values ? this.values[key] : this.parent.get(key);
  }
}
class CallbackScope extends LocalScope {
  set(name, value) {
    if (name in this.values) return super.set(name, value);
    for (let scope = this.parent; scope; scope = scope.parent) {
      if (name in scope.values) {
        scope.values[name] = value;
        return;
      }
      if ("$instance" in scope.values) break;
    }
    super.set(name, value);
  }
}
const skipped = Symbol();
const unwrap = (value) => value === skipped ? void 0 : value;
class Interpreter {
  // Cached trees must never retain component instances or event objects.
  constructor(recordResults = true) {
    this.recordResults = recordResults;
    this.scope = new Scope();
    this.scanner = new Scanner();
    this.parser = new ExpressionParser();
  }
  /** Evaluate one expression. A continuous member/call chain resolves as a unit. */
  evaluate(expr) {
    const result = expr.accept(this);
    if (this.recordResults) expr.result = result;
    return result;
  }
  member(expr, ref) {
    const receiver = expr.entity instanceof Variable ? this.evaluate(expr.entity) : this.chain(expr.entity);
    if (ref) ref.receiver = receiver;
    if (receiver === skipped || receiver == null && expr.type === QuestionDot) return skipped;
    return receiver[this.evaluate(expr.key)];
  }
  chain(expr, ref) {
    let value;
    if (expr instanceof Get) {
      value = this.member(expr, ref);
    } else if (expr instanceof Call) {
      value = this.invoke(expr.callee, expr.args, expr.optional);
    } else if (ref && expr instanceof Grouping) {
      value = unwrap(this.chain(expr.expression, ref));
    } else {
      return this.evaluate(expr);
    }
    if (this.recordResults) expr.result = unwrap(value);
    return value;
  }
  invoke(target, args, optional, initial = []) {
    const ref = {};
    const fn = this.chain(target, ref);
    if (fn === skipped || optional && fn == null) return skipped;
    const values = this.values(args, initial);
    if (typeof fn !== "function") {
      const name = target instanceof Variable ? target.name.lexeme : void 0;
      this.error(NOT_A_FUNCTION, { callee: name ?? fn, name }, target.line);
    }
    return Reflect.apply(fn, ref.receiver, values);
  }
  visitPipelineExpr(expr) {
    const args = [this.evaluate(expr.left)];
    const right = expr.right;
    return unwrap(right instanceof Call ? this.invoke(right.callee, right.args, right.optional, args) : this.invoke(right, [], false, args));
  }
  visitArrowFunctionExpr(expr) {
    const capturedScope = this.scope;
    return (...args) => {
      const prev = this.scope;
      const locals = /* @__PURE__ */ Object.create(null);
      for (let i = 0; i < expr.params.length; i++) {
        locals[expr.params[i].lexeme] = args[i];
      }
      this.scope = new CallbackScope(capturedScope, locals);
      try {
        return this.evaluate(expr.body);
      } finally {
        this.scope = prev;
      }
    };
  }
  error(code, args = {}, line, col) {
    throw new KasperError(code, args, { line, col });
  }
  visitVariableExpr(expr) {
    return this.scope.get(expr.name.lexeme);
  }
  visitAssignExpr(expr) {
    const value = this.evaluate(expr.value);
    this.scope.set(expr.name.lexeme, value);
    return value;
  }
  visitKeyExpr(expr) {
    return expr.name.literal;
  }
  visitGetExpr(expr) {
    return unwrap(this.member(expr));
  }
  visitSetExpr(expr) {
    const entity = this.evaluate(expr.entity);
    const key = this.evaluate(expr.key);
    const rhs = expr.value;
    if (rhs instanceof Binary && rhs.left instanceof Get && rhs.left.entity === expr.entity && rhs.left.key === expr.key) {
      const left = entity[key];
      if (this.recordResults) rhs.left.result = left;
      const value = this.binary(rhs, left);
      if (this.recordResults) rhs.result = value;
      return entity[key] = value;
    }
    return entity[key] = this.evaluate(rhs);
  }
  update(target, increment, prefix) {
    let receiver, key, value;
    if (target instanceof Variable) {
      value = this.evaluate(target);
    } else if (target instanceof Get) {
      receiver = this.evaluate(target.entity);
      key = this.evaluate(target.key);
      value = receiver[key];
      if (this.recordResults) target.result = value;
    } else if (prefix) {
      return this.error(INVALID_PREFIX_RVALUE, { right: target }, target.line);
    } else {
      return this.error(INVALID_POSTFIX_LVALUE, { entity: target }, target.line);
    }
    const previous = increment === 1 ? value++ : value--;
    if (target instanceof Variable) this.scope.set(target.name.lexeme, value);
    else receiver[key] = value;
    return prefix ? value : previous;
  }
  visitPostfixExpr(expr) {
    return this.update(expr.entity, expr.increment, false);
  }
  values(expressions, values = []) {
    for (const expr of expressions) {
      if (expr instanceof Spread) values.push(...this.evaluate(expr.value));
      else values.push(this.evaluate(expr));
    }
    return values;
  }
  visitListExpr(expr) {
    return this.values(expr.value);
  }
  visitSpreadExpr(expr) {
    return this.evaluate(expr.value);
  }
  templateParse(source, each = false) {
    const tokens = this.scanner.scan(source);
    return each ? [this.parser.foreach(tokens, source)] : this.parser.parse(tokens, source);
  }
  static interpolate(text2, resolve, literal = false) {
    const open = literal ? /\{\{|\$\{(?!\{)/g : /\{\{/g;
    let result = "", cursor = 0;
    while (open.test(text2)) {
      const start = open.lastIndex;
      const end = interpolationEnd(text2, start);
      if (end === start) continue;
      result += text2.slice(cursor, start - 2) + resolve(text2.slice(start, end), start);
      cursor = open.lastIndex = end + (text2[start - 2] === "$" ? 1 : 2);
    }
    return result + text2.slice(cursor);
  }
  interpolateTemplate(text2, literal = false) {
    return Interpreter.interpolate(text2, (source) => {
      let result = "";
      for (const expression of this.templateParse(source)) result += String(this.evaluate(expression));
      return result;
    }, literal);
  }
  visitTemplateExpr(expr) {
    return this.interpolateTemplate(expr.value, true);
  }
  visitBinaryExpr(expr) {
    return this.binary(expr, this.evaluate(expr.left));
  }
  binary(expr, left) {
    const right = this.evaluate(expr.right);
    switch (expr.operator.type) {
      case Minus:
      case MinusEqual:
        return left - right;
      case Slash:
      case SlashEqual:
        return left / right;
      case Star:
      case StarEqual:
        return left * right;
      case Percent:
      case PercentEqual:
        return left % right;
      case Plus:
      case PlusEqual:
        return left + right;
      case Pipe:
        return left | right;
      case Caret:
        return left ^ right;
      case Greater:
        return left > right;
      case GreaterEqual:
        return left >= right;
      case Less:
        return left < right;
      case LessEqual:
        return left <= right;
      case EqualEqual:
      case EqualEqualEqual:
        return left === right;
      case BangEqual:
      case BangEqualEqual:
        return left !== right;
      case Instanceof:
        return left instanceof right;
      case In:
        return left in right;
      case LeftShift:
        return left << right;
      case RightShift:
        return left >> right;
      default:
        this.error(UNKNOWN_BINARY_OPERATOR, { operator: expr.operator }, expr.line);
        return null;
    }
  }
  visitLogicalExpr(expr) {
    const left = this.evaluate(expr.left);
    return expr.operator.type === Or ? left || this.evaluate(expr.right) : left && this.evaluate(expr.right);
  }
  visitTernaryExpr(expr) {
    return this.evaluate(expr.condition) ? this.evaluate(expr.thenExpr) : this.evaluate(expr.elseExpr);
  }
  visitNullCoalescingExpr(expr) {
    const left = this.evaluate(expr.left);
    if (left == null) {
      return this.evaluate(expr.right);
    }
    return left;
  }
  visitGroupingExpr(expr) {
    return this.evaluate(expr.expression);
  }
  visitLiteralExpr(expr) {
    return expr.value;
  }
  visitUnaryExpr(expr) {
    switch (expr.operator.type) {
      case Minus:
        return -this.evaluate(expr.right);
      case Bang:
        return !this.evaluate(expr.right);
      case Tilde:
        return ~this.evaluate(expr.right);
      case PlusPlus:
      case MinusMinus:
        return this.update(expr.right, expr.operator.type === PlusPlus ? 1 : -1, true);
      default:
        this.error(UNKNOWN_UNARY_OPERATOR, { operator: expr.operator }, expr.line);
        return null;
    }
  }
  visitCallExpr(expr) {
    return unwrap(this.invoke(expr.callee, expr.args, expr.optional));
  }
  visitNewExpr(expr) {
    const clazz = this.evaluate(expr.clazz);
    if (typeof clazz !== "function") {
      this.error(
        NOT_A_CLASS,
        { clazz },
        expr.line
      );
    }
    return new clazz(...this.values(expr.args));
  }
  visitDictionaryExpr(expr) {
    const dict = {};
    for (const property of expr.properties) {
      if (property instanceof Spread) {
        Object.assign(dict, this.evaluate(property.value));
      } else {
        const key = this.evaluate(property.key);
        const value = this.evaluate(property.value);
        dict[key] = value;
      }
    }
    return dict;
  }
  visitTypeofExpr(expr) {
    return typeof this.evaluate(expr.value);
  }
  visitEachExpr(expr) {
    return [
      expr.name.lexeme,
      expr.key ? expr.key.lexeme : null,
      this.evaluate(expr.iterable)
    ];
  }
  visitVoidExpr(expr) {
    this.evaluate(expr.value);
    return "";
  }
  visitDebugExpr(expr) {
    const result = this.evaluate(expr.value);
    console.log(result);
    return "";
  }
}
class TemplateInterpreter extends Interpreter {
  constructor() {
    super(false);
    this.expressions = /* @__PURE__ */ new Map();
  }
  templateParse(source, each = false) {
    const key = (each ? "each:" : "expr:") + source;
    const cached = this.expressions.get(key);
    if (cached) return cached;
    const expressions = super.templateParse(source, each);
    if (this.expressions.size >= 512) this.expressions.delete(this.expressions.keys().next().value);
    this.expressions.set(key, expressions);
    return expressions;
  }
  execute(source, scope = this.scope, each = false, observe2) {
    const previous = this.scope;
    this.scope = scope;
    try {
      let result;
      for (const expression of this.templateParse(source, each)) {
        result = this.evaluate(expression);
        observe2?.(result);
      }
      return result;
    } finally {
      this.scope = previous;
    }
  }
  render(text2) {
    return this.interpolateTemplate(text2);
  }
}
class KNode {
}
let Element$1 = class Element2 extends KNode {
  constructor(name, attributes2, children2, self, line = 0) {
    super();
    this.type = "element";
    this.name = name;
    this.attributes = attributes2;
    this.children = children2;
    this.self = self;
    this.line = line;
  }
  accept(visitor, parent) {
    return visitor.visitElementKNode(this, parent);
  }
  toString() {
    return "KNode.Element";
  }
};
class Attribute extends KNode {
  constructor(name, value, line = 0) {
    super();
    this.type = "attribute";
    this.name = name;
    this.value = value;
    this.line = line;
  }
  accept(visitor, parent) {
    return visitor.visitAttributeKNode(this, parent);
  }
  toString() {
    return "KNode.Attribute";
  }
}
class Text extends KNode {
  constructor(value, line = 0) {
    super();
    this.type = "text";
    this.value = value;
    this.line = line;
  }
  accept(visitor, parent) {
    return visitor.visitTextKNode(this, parent);
  }
  toString() {
    return "KNode.Text";
  }
}
class Doctype extends KNode {
  constructor(value, line = 0) {
    super();
    this.type = "doctype";
    this.value = value;
    this.line = line;
  }
  accept(visitor, parent) {
    return visitor.visitDoctypeKNode(this, parent);
  }
  toString() {
    return "KNode.Doctype";
  }
}
class TemplateParser {
  parse(source) {
    this.current = 0;
    this.line = 1;
    this.col = 1;
    this.source = source;
    this.nodes = [];
    children(this, this.nodes);
    this.source = "";
    return this.nodes;
  }
}
function match(cursor, text2) {
  if (!check(cursor, text2)) return false;
  cursor.current += text2.length;
  cursor.col += text2.length;
  return true;
}
function advance(cursor, closing) {
  if (eof(cursor)) {
    error(cursor, UNEXPECTED_EOF, { eofError: `Expected closing ${closing}` });
  }
  if (cursor.source[cursor.current] === "\n") {
    cursor.line += 1;
    cursor.col = 0;
  }
  cursor.current++;
  cursor.col++;
}
function check(cursor, text2) {
  return cursor.source.startsWith(text2, cursor.current);
}
function eof(cursor) {
  return cursor.current >= cursor.source.length;
}
function error(cursor, code, args = {}) {
  throw new KasperError(code, args, cursor);
}
function children(cursor, nodes, name) {
  while (true) {
    whitespace(cursor);
    if (eof(cursor)) break;
    if (match(cursor, "</")) {
      if (!name) error(cursor, UNEXPECTED_CLOSING_TAG);
      if (match(cursor, name)) {
        whitespace(cursor);
        if (match(cursor, ">")) return;
      }
      break;
    }
    if (match(cursor, "<!--")) until(cursor, "-->");
    else if (match(cursor, "<!doctype") || match(cursor, "<!DOCTYPE")) {
      nodes.push(new Doctype(until(cursor, ">").trim(), cursor.line));
    } else if (match(cursor, "<")) nodes.push(element(cursor));
    else text(cursor, nodes);
  }
  if (name) error(cursor, EXPECTED_CLOSING_TAG, { name });
}
function element(cursor) {
  const line = cursor.line;
  const name = identifier(cursor, "/", ">");
  if (!name) {
    error(cursor, EXPECTED_TAG_NAME);
  }
  const attrs = attributes(cursor);
  const explicit = match(cursor, "/>");
  const self = explicit || SelfClosingTags.includes(name);
  if (!explicit && !match(cursor, ">")) {
    error(cursor, EXPECTED_CLOSING_BRACKET);
  }
  const contents = [];
  if (!self) children(cursor, contents, name);
  return new Element$1(name, attrs, contents, self, line);
}
function attributes(cursor) {
  const attributes2 = [];
  while (!check(cursor, ">") && !check(cursor, "/>") && !eof(cursor)) {
    const line = cursor.line;
    const name = identifier(cursor, "=", ">", "/>");
    if (!name) error(cursor, BLANK_ATTRIBUTE_NAME);
    let value = "";
    if (match(cursor, "=")) {
      whitespace(cursor);
      const quote = cursor.source[cursor.current];
      if (match(cursor, "'") || match(cursor, '"')) value = until(cursor, quote);
      else value = identifier(cursor, ">", "/>");
      whitespace(cursor);
    }
    attributes2.push(new Attribute(name, decodeEntities(value), line));
  }
  return attributes2;
}
function text(cursor, nodes) {
  const start = cursor.current;
  const line = cursor.line;
  while (!eof(cursor) && !check(cursor, "<")) {
    if (match(cursor, "{{")) {
      const end = interpolationEnd(cursor.source, cursor.current, cursor);
      while (cursor.current < end + 2) advance(cursor);
    } else advance(cursor);
  }
  const raw = cursor.source.slice(start, cursor.current).trim();
  if (raw) nodes.push(new Text(decodeEntities(raw), line));
}
function decodeEntities(text2) {
  if (!text2.includes("&")) return text2;
  return text2.replace(/&nbsp;/g, " ").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, '"').replace(/&apos;/g, "'").replace(/&amp;/g, "&");
}
function isSpace(cursor) {
  return WhiteSpaces.includes(cursor.source[cursor.current]);
}
function whitespace(cursor) {
  while (isSpace(cursor)) advance(cursor);
}
function identifier(cursor, ...closing) {
  whitespace(cursor);
  const start = cursor.current;
  while (!isSpace(cursor)) {
    const c = cursor.source[cursor.current];
    if (c === ">" || c === closing[0] || c === "/" && check(cursor, "/>")) break;
    advance(cursor, closing);
  }
  const name = cursor.source.slice(start, cursor.current).trim();
  whitespace(cursor);
  return name;
}
function until(cursor, closing) {
  const start = cursor.current;
  while (!match(cursor, closing)) advance(cursor, closing);
  return cursor.source.slice(start, cursor.current - closing.length);
}
function runtimeError(cause2, message = "Unknown error") {
  const error2 = new KasperError(RUNTIME_ERROR, { message });
  error2.cause = cause2;
  return error2;
}
function diagnostic(cause2, tag) {
  try {
    if (cause2 instanceof KasperError) {
      if (cause2.directive || tag && cause2.tagName) return cause2;
      const copy = new KasperError(cause2.code);
      copy.line = cause2.line;
      copy.col = cause2.col;
      copy.args = cause2.args;
      copy.tagName = cause2.tagName;
      copy.message = cause2.message;
      copy.cause = cause2;
      return copy;
    }
    return runtimeError(cause2, String(cause2?.message ?? cause2));
  } catch {
    return runtimeError(cause2);
  }
}
function bindingError(cause2, instance, node, mode) {
  return untracked(() => {
    const err = diagnostic(cause2);
    try {
      if (err.directive) return err;
      const source = instance?.constructor?.$source;
      err.component = instance?.constructor?.name;
      err.file = source?.file;
      err.line = (source?.offset ?? 0) + node.line;
      err.directive = node.type === "attribute" ? node.name : "{{ }}";
      err.message += `
  at ${err.file ?? err.component ?? "template"}:${err.line} (${err.directive})`;
      const name = mode === "development" && err.code === NOT_A_FUNCTION && Object.getOwnPropertyDescriptor(err.args, "name")?.value;
      if (typeof name === "string" && name && instance) {
        const similar = Object.keys(instance).find((key) => {
          if (key === name) return false;
          let i = 0;
          while (key[i] === name[i]) i++;
          return key.slice(i + Number(key.length >= name.length)) === name.slice(i + Number(name.length >= key.length)) && typeof Object.getOwnPropertyDescriptor(instance, key)?.value === "function";
        });
        err.hint = similar ? `Did you mean "${similar}"?` : "Check the method name and template imports.";
        err.message += "\n  " + err.hint;
      }
      return err;
    } catch {
      return runtimeError(cause2);
    }
  });
}
function elementError(cause2, tag) {
  try {
    return diagnostic(cause2, tag).withTag(tag);
  } catch {
    return runtimeError(cause2).withTag(tag);
  }
}
const form = /* @__PURE__ */ Symbol.for("kasper.bindings");
const nodeName = /* @__PURE__ */ native("nodeName");
function bindingsFor(node) {
  if (nodeName(node) !== "FORM") return node;
  if (!node[form]) {
    if (node.$kasperEffects === null || Array.isArray(node.$kasperEffects) || node.$kasperInstance?.ref === node) return node;
    node[form] = {};
    if (!node.$kasperEffects) node.$kasperEffects = [() => destroyNode(node)];
  }
  return node[form];
}
function native(key) {
  let get;
  return (node) => (get ?? (get = Object.getOwnPropertyDescriptor(Node.prototype, key).get)).call(node);
}
const nextSibling = /* @__PURE__ */ native("nextSibling");
const firstChild = /* @__PURE__ */ native("firstChild");
const parentNode = /* @__PURE__ */ native("parentNode");
const childNodes = /* @__PURE__ */ native("childNodes");
function trackEffect(node, stop) {
  const bindings2 = bindingsFor(node);
  const effects2 = bindings2.$kasperEffects;
  if (effects2 === null) return stop();
  if (effects2) effects2.push(stop);
  else bindings2.$kasperEffects = [stop];
}
function refreshNode(node, bindings2 = bindingsFor(node)) {
  if (bindings2.$kasperInstance && bindings2.$kasperRefresh) {
    refreshComponent(bindings2.$kasperInstance, () => refreshBindings(node, bindings2));
  } else refreshBindings(node, bindings2);
}
function refreshBindings(node, bindings2) {
  bindings2.$kasperRefresh?.();
  bindings2.$kasperEffects?.forEach((stop) => stop.run?.());
  refreshChildren(firstChild(node));
}
function refreshChildren(child, end) {
  while (child && child !== end) {
    const bindings2 = bindingsFor(child);
    const next = nextSibling(bindings2.$kasperEnd ?? child);
    refreshNode(child, bindings2);
    child = next;
  }
}
function destroyInstance(node, bindings2 = bindingsFor(node)) {
  const instance = bindings2.$kasperInstance;
  if (!instance) return;
  delete bindings2.$kasperInstance;
  instance.$render = void 0;
  try {
    runTask(instance, "onDestroy");
  } finally {
    abortOwner(instance.$abortController);
  }
}
function detach(node, expected) {
  const parent = parentNode(node);
  if (parent && (expected === void 0 || parent === expected)) Node.prototype.removeChild.call(parent, node);
}
function removeNode(node) {
  destroyNode(node);
  detach(node);
}
function destroyNode(node) {
  const bindings2 = bindingsFor(node);
  const effects2 = bindings2.$kasperEffects;
  if (effects2 === null && (bindings2 === node || node.$kasperEffects !== void 0)) return;
  bindings2.$kasperEffects = null;
  if (bindings2 !== node) Reflect.set(node, "$kasperEffects", null);
  const children2 = firstChild(node) && Array.from(childNodes(node));
  destroyInstance(node, bindings2);
  if (effects2) for (const stop of effects2) stop();
  if (bindings2.$kasperRefresh) delete bindings2.$kasperRefresh;
  if (bindings2.$kasperEnd) delete bindings2.$kasperEnd;
  if (children2) for (const child of children2) destroyNode(child);
}
function parentMethods(node) {
  return "tagName" in node ? Element.prototype : node;
}
function replaceChildren(container, ...nodes) {
  parentMethods(container).replaceChildren.apply(container, nodes);
}
function templateRoutes(children2, resolve, parents = []) {
  const routes = [];
  const guardFor = (attr) => {
    const guard = resolve(attr.value);
    if (typeof guard !== "function") {
      throw new KasperError(RUNTIME_ERROR, { message: `Expected a function for ${attr.name}="${attr.value}"` });
    }
    return guard;
  };
  for (const child of children2) {
    if (child.type !== "element") continue;
    const node = child;
    const attr = (name) => node.attributes.find((a) => a.name === name);
    if (node.name === "guard") {
      const check2 = attr("@check");
      if (!check2) throw new KasperError(MISSING_REQUIRED_ATTR, { message: "<guard> requires @check attribute." });
      routes.push(...templateRoutes(node.children, resolve, [...parents, guardFor(check2)]));
    } else if (node.name === "route") {
      const path = attr("@path"), component = attr("@component"), guard = attr("@guard");
      if (!path || !component) throw new KasperError(MISSING_REQUIRED_ATTR, { message: "<route> requires @path and @component attributes." });
      routes.push({
        path: path.value,
        component: resolve(component.value),
        parentGuards: guard ? parents : parents.slice(0, -1),
        guard: guard ? guardFor(guard) : parents[parents.length - 1]
      });
    }
  }
  return routes;
}
function navigate(path) {
  history.pushState(null, "", path);
  window.dispatchEvent(new PopStateEvent("popstate"));
}
function segments(path) {
  return path.split("/").filter(Boolean);
}
function matchPath(pattern, pathname) {
  if (pattern === "*") return {};
  const patternParts = segments(pattern);
  const pathParts = segments(pathname);
  if (patternParts.length !== pathParts.length) return null;
  const params = {};
  for (let i = 0; i < patternParts.length; i++) {
    const part = patternParts[i];
    if (part[0] === ":") params[part.slice(1)] = pathParts[i];
    else if (part !== pathParts[i]) return null;
  }
  return params;
}
class Visit {
  constructor(router, routes) {
    this.router = router;
    this.routes = routes;
  }
  cancel() {
    this.router = this.routes = this.route = this.parents = void 0;
  }
  async follow() {
    const current = () => !!this.router && !this.router.$abortController.signal.aborted;
    try {
      const pathname = window.location.pathname;
      let params;
      this.route = this.routes.find((route) => params = matchPath(route.path, pathname));
      if (!this.route || !current()) return;
      this.parents = this.route.parentGuards;
      if (!current()) return;
      for (let i = 0; i < (this.parents?.length ?? 0); i++) {
        if (!await Reflect.apply(this.parents[i], void 0, []) || !current()) return;
      }
      if (this.route?.guard && !await this.route.guard()) return;
      if (current() && this.router.ref) {
        this.router.transpiler?.mountComponent(this.route.component, this.router.ref, params, current);
      }
    } catch (error2) {
      if (current()) handleError(error2, "render", this.router);
    } finally {
      this.cancel();
    }
  }
}
class Router extends Component {
  constructor() {
    super(...arguments);
    this.routes = [];
  }
  setRoutes(routes) {
    this.routes = routes;
  }
  onMount() {
    const { signal: signal2 } = this.$abortController;
    if (signal2.aborted) return;
    const cancel = () => this.navigation?.cancel();
    const go = () => {
      cancel();
      this.navigation = new Visit(this, this.routes);
      void this.navigation.follow();
    };
    window.addEventListener("popstate", go, { signal: signal2 });
    signal2.addEventListener("abort", cancel, { once: true });
    go();
  }
  onDestroy() {
    this.navigation?.cancel();
  }
}
const queue = /* @__PURE__ */ new Map();
const nextTickCallbacks = [];
let updating;
let currentTasks;
let commits;
let isScheduled = false;
let syncMount = null;
function flush() {
  const passes = /* @__PURE__ */ new Map();
  for (const [instance, tasks] of queue) {
    queue.delete(instance);
    const count = (passes.get(instance) ?? 0) + 1;
    passes.set(instance, count);
    if (count > 100) {
      if (count === 101) handleError(new Error("Recursive component update limit exceeded"), "render", instance);
      continue;
    }
    try {
      if (instance.$abortController?.signal.aborted) continue;
      updating = instance;
      currentTasks = tasks;
      runTask(instance, "onChanges");
      for (const [binding, task] of tasks) {
        if (instance.$abortController?.signal.aborted) break;
        tasks.set(binding, null);
        runTask(instance, task);
      }
      updating = void 0;
      if (commits) {
        for (const task of commits.values()) {
          if (instance.$abortController?.signal.aborted) break;
          runTask(instance, task);
        }
      }
      if (!instance.$abortController?.signal.aborted) runTask(instance, "onRender");
    } catch (error2) {
      handleError(error2, "render", instance);
    } finally {
      commits = void 0;
      updating = void 0;
      currentTasks = void 0;
    }
  }
  isScheduled = false;
  for (const cb of nextTickCallbacks.splice(0)) runTask(void 0, cb);
}
function schedule() {
  if (isScheduled) return;
  isScheduled = true;
  queueMicrotask(flush);
}
function queueUpdate(instance, task, binding) {
  if (syncMount || !instance) {
    task();
    return;
  }
  if (binding && updating === instance && currentTasks.get(binding) !== null) {
    currentTasks.set(binding, task);
    return;
  }
  let pending2 = queue.get(instance);
  if (!pending2) queue.set(instance, pending2 = /* @__PURE__ */ new Map());
  pending2.set(binding ?? {}, task);
  schedule();
}
function queueCommit(instance, key, task) {
  if (syncMount) task();
  else if (updating === instance) (commits ?? (commits = /* @__PURE__ */ new Map())).set(key, task);
  else queueUpdate(instance, () => queueCommit(instance, key, task), key);
}
function isPending(instance, binding) {
  return !!(currentTasks?.get(binding) || queue.get(instance)?.has(binding));
}
function inMount(fn, mount = {}) {
  const prev = syncMount;
  syncMount = mount;
  try {
    fn();
  } finally {
    syncMount = prev;
  }
}
function nextTick(cb) {
  if (!cb) return new Promise((resolve) => nextTick(resolve));
  nextTickCallbacks.push(cb);
  schedule();
}
const updates = /* @__PURE__ */ new WeakMap();
function syncControl(element2) {
  updates.get(element2)?.();
}
function valueChanged(element2, owner) {
  if (element2 instanceof HTMLOptionElement) optionsChanged(element2, owner);
  else if (element2 instanceof HTMLInputElement) syncControl(element2);
}
function watchControl(element2, sync, fallback = false) {
  if (fallback && updates.has(element2)) return;
  updates.set(element2, sync);
  trackEffect(element2, () => updates.delete(element2));
}
const selection = /* @__PURE__ */ new WeakSet();
function optionsChanged(parent, instance) {
  if (syncMount || !selection.has(parent) || !instance) return;
  const select = Element.prototype.closest.call(parent, "select");
  if (updates.has(select)) queueCommit(instance, select, () => syncControl(select));
}
function controlValue(element2, value) {
  if (element2 instanceof HTMLSelectElement && element2.multiple && Array.isArray(value)) {
    const selected = new Set(value);
    for (const option of Array.from(element2.options)) option.selected = selected.has(option.value);
  } else {
    const next = String(value ?? "");
    if ((element2 instanceof HTMLSelectElement || element2.value !== next) && !(element2 instanceof HTMLInputElement && element2.type === "file" && next)) {
      element2.value = next;
    }
  }
}
function bindControl(element2, read, observe2) {
  const input = element2 instanceof HTMLInputElement;
  const select = element2 instanceof HTMLSelectElement;
  if (!input && !select && !(element2 instanceof HTMLTextAreaElement) || input && element2.type === "file") {
    throw new Error("@bind requires a non-file input, textarea or select");
  }
  let target;
  let composing = false;
  let initial;
  const sync = (value) => {
    if (input && element2.type === "checkbox") element2.checked = !!value;
    else if (input && element2.type === "radio") element2.checked = element2.value === String(value);
    else if (!composing) controlValue(element2, select && element2.multiple && !Array.isArray(value) ? [] : value);
  };
  const stop = observe2(() => {
    target = void 0;
    const next = read();
    if (!(next instanceof Signal) || !next.writable) {
      throw new Error('@bind expects a writable signal. Use @bind="name" instead of name.value');
    }
    target = next;
    sync(target.value);
  });
  trackEffect(element2, stop);
  if (select || input && element2.type === "radio") {
    watchControl(element2, () => {
      if (target) sync(target.peek());
    });
  }
  const update = (event) => {
    if (event.type === "compositionstart") {
      composing = true;
      initial = target;
    }
    if (event.type === "compositionend") {
      composing = false;
      const changed = initial !== target;
      initial = void 0;
      if (changed && target) return sync(target.peek());
    }
    if (!target || composing || event.isComposing) return;
    if (input && element2.type === "radio" && !element2.checked) return;
    if (input && element2.type === "checkbox") target.value = element2.checked;
    else if (input && ["number", "range"].includes(element2.type)) target.value = element2.value === "" ? null : Number(element2.value);
    else if (select && element2.multiple) target.value = Array.from(element2.selectedOptions, (option) => option.value);
    else target.value = element2.value;
  };
  const events = select || input && ["checkbox", "radio"].includes(element2.type) ? ["change"] : ["input", "compositionstart", "compositionend"];
  for (const name of events) {
    element2.addEventListener(name, update);
    trackEffect(element2, () => element2.removeEventListener(name, update));
  }
}
function set(element2, key, value) {
  if (value == null) Element.prototype.removeAttribute.call(element2, key);
  else Element.prototype.setAttribute.call(element2, key, value);
}
function attributeWriter(element2, name, owner) {
  const bases = name === "attr" ? /* @__PURE__ */ new Map() : void 0;
  const style = name === "style" ? Element.prototype.getAttribute.call(element2, name) : null;
  let selected;
  if ((name === "value" || bases) && element2 instanceof HTMLSelectElement) {
    watchControl(element2, () => {
      if (!bases || bases.has("value")) controlValue(element2, selected);
    }, !!bases);
  }
  function write(key, value, base) {
    if (value === false) value = key.startsWith("aria-") ? "false" : null;
    if (key === "style") {
      if (value == null) value = base;
      else if (typeof value === "object") {
        set(element2, key, base);
        const declaration = Reflect.get(HTMLElement.prototype, "style", element2);
        for (const [property, css] of Object.entries(value)) {
          if (css == null || css === false) continue;
          const prop = property.startsWith("--") ? property : property.replace(/[A-Z]/g, (c) => "-" + c.toLowerCase());
          declaration.setProperty(prop, String(css));
        }
        return;
      } else if (base) value = base + "; " + value;
    } else if (key === "class" && base) {
      value = value ? base + " " + value : base;
    }
    if (key === "checked" && element2 instanceof HTMLInputElement) element2.checked = value != null;
    if (key === "value" && (element2 instanceof HTMLInputElement || element2 instanceof HTMLTextAreaElement || element2 instanceof HTMLSelectElement)) {
      selected = value == null ? "" : value;
      controlValue(element2, selected);
    }
    const text2 = value == null ? null : String(value);
    if (Element.prototype.getAttribute.call(element2, key) !== text2) set(element2, key, text2);
    if (key === "value") valueChanged(element2, owner);
  }
  return (value) => {
    if (!bases) return write(name, value, style);
    const attrs = value && typeof value === "object" ? value : {};
    for (const [key, base] of bases) {
      if (!Object.prototype.hasOwnProperty.call(attrs, key)) {
        write(key, base);
        bases.delete(key);
        if (key === "value" && base == null) {
          if (element2 instanceof HTMLTextAreaElement) element2.value = element2.defaultValue;
          if (element2 instanceof HTMLSelectElement) {
            element2.selectedIndex = -1;
            for (const option of Array.from(element2.options)) {
              if (option.defaultSelected || !element2.multiple && element2.size <= 1 && element2.selectedIndex < 0 && !option.disabled && !option.closest("optgroup[disabled]")) {
                option.selected = true;
              }
            }
          }
        }
      }
    }
    for (const [key, next] of Object.entries(attrs)) {
      if (/^on/i.test(key)) continue;
      if (!bases.has(key)) bases.set(key, Element.prototype.getAttribute.call(element2, key));
      write(key, next, bases.get(key));
    }
  };
}
function parseComponent(cls) {
  return new TemplateParser().parse(cls.template ?? "");
}
const pending = /* @__PURE__ */ new WeakMap();
const failures = /* @__PURE__ */ new WeakMap();
function repeated(entry, owner, attempt) {
  let apps = failures.get(entry);
  if (!apps) {
    failures.set(entry, apps = /* @__PURE__ */ new WeakMap());
    setTimeout(() => failures.delete(entry));
  }
  let attempts = apps.get(owner);
  if (!attempts) apps.set(owner, attempts = /* @__PURE__ */ new Set());
  return attempts.add(attempt).size > 100;
}
class Attempt extends Map {
  // Only live registry entries or hosts keep the subscriber map reachable.
  // Keep the suspended frame separate from the host and its render closure.
  static async load(entry) {
    let cls, failure2;
    const ref = weak(entry);
    try {
      const request = entry.component();
      if (ref) entry = void 0;
      const loaded = await request;
      if (ref) entry = ref.deref();
      if (!entry) return;
      entry.nodes = parseComponent(loaded);
      entry.component = loaded;
      delete entry.lazy;
      cls = loaded;
    } catch (error2) {
      if (ref) entry = ref.deref();
      if (!entry) return;
      await void 0;
      failure2 = error2;
    }
    const hosts = pending.get(entry);
    pending.delete(entry);
    for (const [finish, owner] of hosts) finish(cls, failure2, !cls && repeated(entry, owner, hosts));
    hosts.clear();
  }
}
function mountLazy(owner, element2, entry, scope, branch, render) {
  const attached = () => {
    if (bindingsFor(element2).$kasperEffects !== null && parentNode(element2)) return true;
    destroyNode(element2);
    return false;
  };
  if (entry.fallback) render(entry.fallback, true, attached);
  if (!attached()) return;
  const finish = (cls, error2, silent) => {
    if (!attached()) return;
    const blocker = branch?.boundary.blocker;
    if (blocker) {
      if (!cls && !silent) branch.failed = true;
      if (!blocker.disposed) nextTick(() => finish(cls, error2, silent));
      return;
    }
    if (cls) {
      try {
        destroyInstance(element2);
        owner.destroy(element2);
        replaceChildren(element2);
        if (!attached()) return;
        render(cls, false, attached);
        attached();
        return;
      } catch (cause2) {
        removeNode(element2);
        error2 = cause2;
      }
    }
    if (branch) branch.failed = true;
    if (!silent) handleError(error2, "render", scope.get("$instance"));
  };
  const current = pending.get(entry);
  const hosts = current ?? new Attempt();
  hosts.set(finish, owner);
  if (!current) {
    pending.set(entry, hosts);
    void Attempt.load(entry);
  }
  trackEffect(element2, hosts.delete.bind(hosts, finish));
}
function append(parent, node) {
  const boundary = parent instanceof Boundary;
  const target = boundary ? parent.parent : parent;
  if (target) Node.prototype.insertBefore.call(target, node, boundary ? parent.end : null);
}
class Boundary {
  constructor(parent, label = "boundary", outer, owner) {
    this.outer = outer;
    this.owner = owner;
    this.clearing = false;
    this.start = document.createComment(`${label}-start`);
    this.end = document.createComment(`${label}-end`);
    append(parent, this.start);
    append(parent, this.end);
  }
  get disposed() {
    return this.start.$kasperEffects === null;
  }
  // A child mount can tear down the entire range before setup returns.
  // Use the marker's normal binding list for both refresh and disposal.
  track(stop) {
    if (this.disposed) return stop();
    this.start.$kasperEnd = this.end;
    this.refresh = stop.run;
    trackEffect(this.start, stop);
  }
  // A structural update may still be in the signal queue (including an
  // earlier write in the same batch) or waiting for its DOM commit.
  get blocker() {
    if (this.disposed || this.clearing) return this;
    if (syncMount) return;
    if (isPending(this.owner, this) || isQueued(this.refresh)) return this;
    return this.outer?.blocker;
  }
  // Hooks may write signals read by the subtree being removed. Keyed
  // rows that survive will be refreshed after the removal pass.
  removing(remove2) {
    this.clearing = true;
    try {
      remove2();
    } finally {
      this.clearing = false;
    }
  }
  clear() {
    this.removing(() => {
      const nodes = this.nodes();
      const parent = this.parent;
      for (const child of nodes) destroyNode(child);
      for (const child of nodes) detach(child, parent);
    });
  }
  nodes() {
    const result = [];
    let current = this.start.nextSibling;
    while (current && current !== this.end) {
      result.push(current);
      current = nextSibling(current);
    }
    return result;
  }
  get parent() {
    return this.start.parentNode;
  }
}
function move(parent, node, before) {
  const moveBefore = parentMethods(parent).moveBefore;
  if (parentNode(node) === parent && typeof moveBefore === "function") {
    moveBefore.call(parent, node, before);
  } else Node.prototype.insertBefore.call(parent, node, before);
}
function remove(content) {
  if (content instanceof Boundary) {
    content.clear();
    content.start.remove();
    content.end.remove();
  } else removeNode(content);
}
function reconcile(boundary, mounted, pending2, grouped, render) {
  boundary.removing(() => {
    for (const [key, row] of mounted) {
      if (boundary.disposed) return;
      if (row.failed || !pending2.has(key) || !(row.content instanceof Boundary) && !parentNode(row.content)) {
        mounted.delete(key);
        remove(row.content);
      }
    }
  });
  let failure2;
  let cursor = boundary.start;
  for (const [key, scope] of pending2) {
    if (boundary.disposed) return;
    let row = mounted.get(key);
    if (row) {
      Object.assign(row.scope.values, scope.values);
      const content2 = row.content;
      if (content2 instanceof Boundary) refreshChildren(content2.start.nextSibling, content2.end);
      else refreshNode(content2);
    } else {
      const target = grouped ? new Boundary(boundary, "row") : boundary;
      try {
        row = { scope, content: target, boundary };
        const node = render(scope, target, row);
        if (!grouped) row.content = node;
        mounted.set(key, row);
      } catch (error2) {
        if (grouped) remove(target);
        if (syncMount) throw error2;
        failure2 ?? (failure2 = { error: error2 });
        continue;
      }
    }
    if (boundary.disposed) return;
    const content = row.content;
    const before = nextSibling(cursor);
    if (content instanceof Boundary) {
      if (before !== content.start) {
        for (const node of [content.start, ...content.nodes(), content.end]) {
          if (boundary.disposed) return;
          move(boundary.parent, node, before);
        }
      }
      cursor = content.end;
    } else {
      if (before !== content) move(boundary.parent, content, before);
      cursor = content;
    }
  }
  if (failure2) throw failure2.error;
}
const KEY_MAP = {
  esc: ["Escape"],
  escape: ["Esc"],
  space: [" ", "Spacebar"],
  up: ["ArrowUp"],
  down: ["ArrowDown"],
  left: ["ArrowLeft"],
  right: ["ArrowRight"],
  del: ["Delete"],
  delete: ["Del"],
  ins: ["Insert"],
  dot: ["."],
  comma: [","],
  slash: ["/"],
  backslash: ["\\"],
  plus: ["+"],
  minus: ["-"],
  equal: ["="]
};
const system = ["ctrl", "shift", "alt", "meta"];
function eventBinding(attr) {
  const [name, ...flags] = attr.name.slice(4).split(".");
  const keys = new Set(flags.map((m) => m.toLowerCase()));
  const capture = keys.delete("capture");
  const once = keys.delete("once");
  const prevent = keys.delete("prevent");
  const stop = keys.delete("stop");
  const passive = keys.delete("passive");
  const required = system.filter((m) => keys.delete(m)).map((m) => `${m}Key`);
  const names = [...keys];
  return (element2, interpreter, renderer) => {
    const owner = interpreter.scope;
    const instance = owner.get("$instance");
    const remove2 = () => Node.prototype.removeEventListener.call(element2, name, listener, capture);
    function listener(event) {
      if (names.length && !names.some(
        (key) => key === event.key?.toLowerCase() || KEY_MAP[key]?.includes?.(event.key)
      )) return;
      for (const key of required) if (!event[key]) return;
      if (once) remove2();
      if (prevent) event.preventDefault();
      if (stop) event.stopPropagation();
      const listenerScope = new CallbackScope(owner, { $event: event });
      const report = reportEvent.bind(null, renderer, instance, attr);
      try {
        interpreter.execute(attr.value, listenerScope, false, (result) => observeResult(result, instance, report));
      } catch (error2) {
        report(error2);
      }
    }
    element2.addEventListener(name, listener, {
      capture,
      passive,
      signal: instance?.$abortController?.signal
    });
    trackEffect(element2, remove2);
  };
}
function reportEvent(renderer, instance, attr, error2) {
  handleError(bindingError(error2, instance, attr, renderer.mode), "event", instance);
}
class Bindings {
  constructor(tag, attributes2) {
    this.tag = tag;
    this.plain = [];
    this.shorthand = [];
    this.events = [];
    this.args = [];
    this.directives = /* @__PURE__ */ Object.create(null);
    this.source = attributes2.slice();
    this.names = attributes2.map((attr) => attr.name);
  }
  // TemplateParser exposes mutable nodes. Values can change in place, but
  // changing a directive name or replacing an attribute needs a new plan.
  matches(node) {
    if (node.name !== this.tag || this.source.length !== node.attributes.length) return false;
    for (let i = 0; i < this.source.length; i++) {
      if (this.source[i] !== node.attributes[i] || this.names[i] !== this.source[i].name) return false;
    }
    return true;
  }
}
const empty = new Bindings("", []);
const cache = /* @__PURE__ */ new WeakMap();
const reserved = /* @__PURE__ */ new Set(["@if", "@elseif", "@else", "@each", "@let", "@key", "@ref", "@bind", "@slot"]);
function bindings(node) {
  var _a;
  if (!node.attributes.length) return empty;
  let result = cache.get(node);
  if (result?.matches(node)) return result;
  result = new Bindings(node.name, node.attributes);
  for (const attr of node.attributes) {
    const name = attr.name;
    if (!name.startsWith("@")) result.plain.push(attr);
    else if (name.startsWith("@on:")) result.events.push(eventBinding(attr));
    else if (name.startsWith("@:")) result.args.push(attr);
    else if (reserved.has(name) || node.name === "slot" && name === "@name") {
      (_a = result.directives)[name] ?? (_a[name] = attr);
    } else result.shorthand.push(attr);
  }
  cache.set(node, result);
  return result;
}
function captureSlots(children2) {
  const slots = /* @__PURE__ */ Object.create(null);
  slots.default = [];
  for (const child of children2) {
    const attr = child.type === "element" && bindings(child).directives["@slot"];
    const name = attr ? attr.value : "default";
    (slots[name] ?? (slots[name] = [])).push(child);
  }
  return slots;
}
const mounts = /* @__PURE__ */ new WeakMap();
function instanceScope(entity, parent) {
  const scope = new Scope(parent, entity);
  scope.caller = parent;
  scope.set("$instance", entity);
  return scope;
}
function queueStructure(boundary, task) {
  const instance = boundary.owner;
  queueUpdate(instance, () => {
    if (boundary.disposed || boundary.outer?.blocker) return;
    task();
    if (!boundary.disposed) optionsChanged(boundary.parent, instance);
  }, boundary);
}
function claim(container) {
  if (container.$kasperEffects === null) delete container.$kasperEffects;
  const bindings2 = bindingsFor(container);
  if (bindings2.$kasperEffects === null) delete bindings2.$kasperEffects;
  const token = {};
  mounts.set(container, token);
  return token;
}
function disposed(parent, mount) {
  return (parent instanceof Boundary ? parent.disposed : parent && bindingsFor(parent).$kasperEffects === null) || mount !== void 0 && mounts.get(parent) !== mount;
}
function insert(parent, child, token) {
  if (disposed(parent, token)) {
    destroyNode(child);
    return false;
  }
  append(parent, child);
  return bindingsFor(child).$kasperEffects !== null;
}
class Transpiler {
  constructor(options) {
    this.interpreter = new TemplateInterpreter();
    this.mode = "development";
    this.onError = options?.onError;
    this.registry = { router: { component: Router }, ...options?.registry };
  }
  // All mount paths, including dev hot replacement, enter here. The lexical
  // parent can differ from the active scope when a lazy import resolves.
  renderComponentInstance(instance, nodes, element2, parent, slots, branch = this.branch) {
    let rendering = false, pending2 = false;
    const createdIn = parent && syncMount;
    const render = (initial) => untracked(() => this.renderIn(this.interpreter.scope, branch, () => {
      const signal2 = instance.$abortController?.signal;
      if (signal2?.aborted) return;
      if (rendering) {
        pending2 = true;
        return;
      }
      rendering = true;
      try {
        let pass = 0;
        do {
          if (pass === 100) throw Error("Recursive component update limit exceeded");
          if (!initial || pass) {
            this.destroy(element2);
            if (signal2?.aborted) return;
            replaceChildren(element2);
          }
          pending2 = false;
          if (slots) instance.$slots = slots;
          this.interpreter.scope = instanceScope(instance, parent);
          const mount = createdIn && createdIn === syncMount ? createdIn : void 0;
          inMount(() => this.createSiblings(nodes, element2), mount);
          if (initial && !pass && !signal2?.aborted) observeResult(instance.onMount?.(), instance);
          if (!pending2 && !signal2?.aborted && updating !== instance) observeResult(instance.onRender?.(), instance);
          pass++;
        } while (pending2 && !signal2?.aborted);
      } catch (error2) {
        if (bindingsFor(element2).$kasperInstance === instance) {
          if (initial) this.destroyInstance(element2);
          this.destroy(element2);
          replaceChildren(element2);
        }
        throw error2;
      } finally {
        rendering = false;
      }
    }));
    instance.$render = () => render(false);
    render(true);
  }
  resolveNodes(tag) {
    const entry = this.registry[tag];
    return entry.nodes ?? (entry.nodes = parseComponent(entry.component));
  }
  bindMethods(entity) {
    if (!entity || typeof entity !== "object") return;
    let proto = Object.getPrototypeOf(entity);
    while (proto && proto !== Object.prototype) {
      for (const key of Object.getOwnPropertyNames(proto)) {
        if (Object.getOwnPropertyDescriptor(proto, key)?.get) continue;
        if (typeof entity[key] === "function" && key !== "constructor" && !Object.prototype.hasOwnProperty.call(entity, key)) {
          entity[key] = entity[key].bind(entity);
        }
      }
      proto = Object.getPrototypeOf(proto);
    }
  }
  // Capture scope and branch for queued effects and direct keyed refreshes.
  // Passing a template node installs an effect with source diagnostics.
  binding(node, fn) {
    const scope = this.interpreter.scope;
    const mount = syncMount;
    const branch = this.branch;
    const refresh = () => {
      if (syncMount && syncMount !== mount) return inMount(refresh, null);
      if (node && branch?.boundary.blocker) return retainDependencies();
      try {
        this.renderIn(scope, branch, fn);
      } catch (cause2) {
        const instance = scope.get("$instance");
        const error2 = node ? bindingError(cause2, instance, node, this.mode) : cause2;
        if (node && syncMount) throw error2;
        bindingFailed(cause2);
        untracked(() => handleError(error2, "render", instance));
      }
    };
    return node ? effect(refresh) : refresh;
  }
  transpile(nodes, entity, container) {
    const mount = claim(container);
    this.destroy(container);
    if (mounts.get(container) !== mount) return container;
    replaceChildren(container);
    this.bindMethods(entity);
    const scope = instanceScope(entity);
    try {
      this.renderIn(scope, void 0, () => inMount(() => this.createSiblings(nodes, container, mount), mount));
      return container;
    } catch (error2) {
      if (mounts.get(container) === mount) this.destroy(container);
      if (mounts.get(container) === mount) replaceChildren(container);
      throw error2;
    }
  }
  visitElementKNode(node, parent) {
    this.createElement(node, parent);
  }
  visitTextKNode(node, parent) {
    const dynamic = node.value.includes("{{");
    const text2 = document.createTextNode(dynamic ? "" : node.value);
    if (!insert(parent, text2) || !dynamic) return;
    const boundary = this.branch?.boundary;
    const stop = this.binding(node, () => {
      const newValue = this.interpreter.render(node.value);
      const instance = this.interpreter.scope.get("$instance");
      queueUpdate(instance, () => {
        if (!disposed(text2) && !boundary?.blocker && text2.data !== newValue) {
          text2.data = newValue;
          optionsChanged(text2.parentNode, instance);
        }
      }, text2);
    });
    trackEffect(text2, stop);
  }
  visitAttributeKNode(node, parent) {
    if (!parent) return;
    const element2 = parent;
    if (!node.value.includes("{{")) {
      element2.setAttribute(node.name, node.value);
      return;
    }
    trackEffect(element2, this.binding(node, () => {
      Element.prototype.setAttribute.call(element2, node.name, this.interpreter.render(node.value));
      if (node.name === "value") valueChanged(element2, this.interpreter.scope.get("$instance"));
    }));
  }
  visitCommentKNode(_node, _parent) {
  }
  // Slot contents have the caller's lexical scope but belong to the branch
  // that rendered them. Carry both through nested structural updates.
  renderIn(scope, branch, render) {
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
  doIf(expressions, parent) {
    const boundary = new Boundary(parent, "if", this.branch?.boundary, this.interpreter.scope.get("$instance"));
    let active;
    boundary.track(this.binding(expressions[0][1], () => {
      const parent2 = new Scope(this.interpreter.scope);
      let scope = parent2;
      let match2;
      let source;
      try {
        match2 = expressions.find(([, attr, local]) => {
          scope = local ? new LocalScope(parent2) : parent2;
          if (local) {
            source = local;
            this.interpreter.execute(local.value, scope);
          }
          source = attr;
          return attr.name === "@else" || this.interpreter.execute(attr.value, scope);
        });
      } catch (error2) {
        queueStructure(boundary, () => {
          active = void 0;
          boundary.clear();
        });
        bindingFailed(error2);
        throw bindingError(error2, boundary.owner, source, this.mode);
      }
      queueStructure(boundary, () => {
        const first = boundary.start.nextSibling;
        if (active && active.match === match2 && !active.failed) {
          scope.set("$ref", active.scope.values.$ref);
          active.scope.parent = scope.parent;
          active.scope.init(scope.values);
          refreshChildren(first, boundary.end);
          return;
        }
        active = void 0;
        boundary.clear();
        if (!match2 || boundary.disposed) return;
        const branch = { match: match2, scope, boundary };
        try {
          this.renderIn(scope, branch, () => match2[0].accept(this, boundary));
          if (scope.keyed) active = branch;
        } catch (error2) {
          boundary.clear();
          throw error2;
        }
      });
    }));
  }
  doEach(each, node, parent) {
    const keyAttr = bindings(node).directives["@key"];
    const originalScope = this.interpreter.scope;
    const boundary = new Boundary(parent, "each", this.branch?.boundary, originalScope.get("$instance"));
    const mounted = keyAttr && /* @__PURE__ */ new Map();
    const branch = { boundary };
    const render = (scope, target, owner = branch) => this.renderIn(scope, owner, () => this.createElement(node, target));
    boundary.track(this.binding(each, () => {
      let task;
      try {
        const [name, indexKey, iterable] = this.interpreter.execute(each.value, originalScope, true);
        let index = 0;
        const rowScope = (item) => {
          const scope = new LocalScope(originalScope, { [name]: item }, !!keyAttr);
          if (indexKey) scope.set(indexKey, index++);
          return scope;
        };
        if (keyAttr) {
          const pending2 = /* @__PURE__ */ new Map();
          for (const item of iterable) {
            const scope = rowScope(item);
            const key = this.interpreter.execute(keyAttr.value, scope);
            if (this.mode === "development" && pending2.has(key)) {
              console.warn(`[Kasper] Duplicate key detected in @each: "${key}". Use unique keys.`);
            }
            pending2.set(key, scope);
          }
          task = () => reconcile(boundary, mounted, pending2, node.name === "void" || node.name === "slot", render);
        } else {
          task = () => {
            boundary.clear();
            for (const item of iterable) {
              if (boundary.disposed) break;
              render(rowScope(item), boundary);
            }
          };
        }
      } catch (error2) {
        queueStructure(boundary, () => {
          mounted?.clear();
          boundary.clear();
        });
        throw error2;
      }
      queueStructure(boundary, task);
    }));
  }
  createSiblings(nodes, parent, mount = mounts.get(parent)) {
    let current = 0;
    const initialScope = this.interpreter.scope;
    const owner = initialScope.get("$instance")?.$abortController?.signal;
    while (current < nodes.length && !owner?.aborted) {
      if (disposed(parent, mount)) break;
      const node = nodes[current++];
      if (node.type === "element") {
        const el = node;
        const directives = bindings(el).directives;
        const $let = directives["@let"];
        if ($let) {
          const scope = this.interpreter.scope = new LocalScope(this.interpreter.scope);
          if (initialScope.keyed) {
            const marker = document.createComment("let");
            marker.$kasperRefresh = this.binding(void 0, () => {
              const old = scope.values;
              scope.init();
              try {
                this.interpreter.execute($let.value);
              } finally {
                for (const key of Object.keys(old)) {
                  if (!(key in scope.values)) scope.set(key, key === "$ref" ? old[key] : void 0);
                }
              }
            });
            if (!insert(parent, marker, mount)) break;
            untracked(() => this.interpreter.execute($let.value));
          } else this.interpreter.execute($let.value);
        }
        const ifAttr = directives["@if"];
        const elseifAttr = directives["@elseif"];
        const elseAttr = directives["@else"];
        const $each = directives["@each"];
        if (this.mode === "development") {
          const structuralCount = [ifAttr, elseifAttr, elseAttr, $each].filter((a) => a).length;
          if (structuralCount > 1) {
            this.error(MULTIPLE_STRUCTURAL_DIRECTIVES, {}, el.name);
          }
        }
        if ($each) {
          this.doEach($each, el, parent);
          continue;
        }
        if (ifAttr) {
          const expressions = [[el, ifAttr]];
          while (current < nodes.length) {
            const next = nodes[current];
            if (next.type !== "element") break;
            const attrs = bindings(next).directives;
            const attr = attrs["@elseif"] ?? attrs["@else"];
            if (attr) {
              expressions.push([next, attr, attrs["@let"]]);
              current += 1;
            } else {
              break;
            }
          }
          this.doIf(expressions, parent);
          continue;
        }
        const misplaced = elseifAttr ?? elseAttr;
        if (misplaced) {
          this.error(MISPLACED_CONDITIONAL, { name: misplaced.name.slice(1) }, el.name);
        }
      }
      node.accept(this, parent);
    }
    this.interpreter.scope = initialScope;
  }
  createInstance(Class, host, args) {
    const owner = new AbortController();
    try {
      const instance = untracked(() => new Class({
        args,
        ref: host,
        transpiler: this,
        $abortController: owner
      }));
      this.bindMethods(instance);
      const bindings2 = bindingsFor(host);
      bindings2.$kasperInstance = instance;
      if (bindings2.$kasperEffects === null) destroyInstance(host);
      return instance;
    } catch (error2) {
      abortOwner(owner);
      throw error2;
    }
  }
  createElement(node, parent) {
    let element2;
    const mount = mounts.get(parent);
    const restoreScope = this.interpreter.scope;
    try {
      const attrs = bindings(node);
      if (node.name === "slot") {
        const name = attrs.directives["@name"]?.value ?? "default";
        const slot = restoreScope.get("$slots")?.[name];
        if (slot) {
          this.interpreter.scope = restoreScope.caller ?? restoreScope;
          this.createSiblings(slot, parent);
        }
        return void 0;
      }
      if (node.name === "void") {
        if (!node.self) this.createSiblings(node.children, parent);
        return;
      }
      element2 = document.createElement(node.name);
      if (element2 instanceof HTMLSelectElement || selection.has(parent instanceof Boundary ? parent.parent : parent)) {
        selection.add(element2);
      }
      restoreScope.set("$ref", element2);
      if (this.registry[node.name]) {
        const argsAttr = attrs.args;
        const args = untracked(() => this.createComponentArgs(argsAttr));
        const slots = captureSlots(node.children);
        if (!insert(parent, element2, mount)) return;
        if (argsAttr.length && restoreScope.keyed) {
          keyedArgs.add(args);
          bindingsFor(element2).$kasperRefresh = this.binding(void 0, () => {
            Object.assign(args, this.createComponentArgs(argsAttr));
          });
        }
        const entry = this.registry[node.name];
        if (entry?.lazy) {
          const branch = this.branch;
          mountLazy(this, element2, entry, restoreScope, branch, (cls, fallback, attached) => {
            const nodes = fallback ? parseComponent(cls) : entry.nodes;
            const owner = fallback && branch ? { boundary: branch.boundary } : branch;
            const instance = this.createInstance(cls, element2, fallback ? {} : args);
            if (attached()) this.renderComponentInstance(instance, nodes, element2, restoreScope, slots, owner);
          });
          return element2;
        }
        if (entry?.component) {
          const component = this.createInstance(entry.component, element2, args);
          if (node.name === "router" && component instanceof Router) {
            const routeScope = new Scope(restoreScope, component);
            component.setRoutes(this.extractRoutes(node.children, void 0, routeScope));
          }
          this.renderComponentInstance(component, this.resolveNodes(node.name), element2, restoreScope, slots);
        }
        return element2;
      }
      for (const listen of attrs.events) listen(element2, this.interpreter, this);
      for (const attr of attrs.plain) attr.accept(this, element2);
      for (const attr of attrs.shorthand) {
        const instance = restoreScope.get("$instance");
        const boundary = this.branch?.boundary;
        const write = attributeWriter(element2, attr.name.slice(1), instance);
        trackEffect(element2, this.binding(attr, () => {
          const value = this.interpreter.execute(attr.value);
          queueUpdate(instance, () => {
            if (!disposed(element2) && !boundary?.blocker) write(value);
          }, write);
        }));
      }
      if (!insert(parent, element2, mount)) return;
      const refAttr = attrs.directives["@ref"];
      if (refAttr) {
        const propName = refAttr.value.trim();
        const instance = this.interpreter.scope.get("$instance");
        if (instance) {
          instance[propName] = element2;
          trackEffect(element2, () => {
            try {
              if (instance[propName] === element2) instance[propName] = void 0;
            } catch (error2) {
              handleError(error2, "render", instance);
            }
          });
        } else {
          this.interpreter.scope.set(propName, element2);
        }
      }
      if (!node.self) this.createSiblings(node.children, element2);
      const binding = attrs.directives["@bind"];
      if (binding) {
        bindControl(element2, () => this.interpreter.execute(binding.value), (fn) => this.binding(binding, fn));
      }
      if (!binding && element2 instanceof HTMLSelectElement) syncControl(element2);
      return element2;
    } catch (e) {
      if (element2) removeNode(element2);
      throw elementError(e, node.name);
    } finally {
      this.interpreter.scope = restoreScope;
    }
  }
  createComponentArgs(args) {
    const result = {};
    for (const arg of args) {
      const key = arg.name.split(":")[1];
      if (this.mode === "development" && /^on/i.test(key) && /^\s*[\w$.]+\s*\(.*\)\s*$/.test(arg.value) && !arg.value.includes("=>")) {
        console.warn(`[Kasper] @:${key}="${arg.value}" runs during render. Pass a handler.`);
      }
      result[key] = this.interpreter.execute(arg.value);
    }
    return result;
  }
  // The development hot-replacement engine disposes a host independently.
  destroyInstance(node) {
    destroyInstance(node);
  }
  destroy(container) {
    for (const child of Array.from(childNodes(container))) destroyNode(child);
  }
  mountRoot(container, tag, args = {}) {
    const nodes = this.resolveNodes(tag);
    const Class = this.registry[tag].component;
    return this.mountHost(container, tag, Class, args, nodes);
  }
  mountComponent(Class, container, params = {}, current) {
    const nodes = parseComponent(Class);
    this.mountHost(container, "div", Class, { params }, nodes, current);
  }
  mountHost(container, tag, Class, args, nodes, current) {
    const host = document.createElement(tag);
    const mount = claim(container);
    const stale = () => mounts.get(container) !== mount || current && !current();
    const instance = this.createInstance(Class, host, args);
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
    try {
      this.renderComponentInstance(instance, nodes, host);
      return instance;
    } catch (error2) {
      detach(host);
      throw error2;
    }
  }
  extractRoutes(children2, parentGuard, scope) {
    return templateRoutes(children2, (source) => this.interpreter.execute(source, scope), parentGuard ? [parentGuard] : []);
  }
  visitDoctypeKNode(_node) {
    return;
  }
  error(code, args, tagName) {
    if (typeof args === "string") args = { message: args.replace("Runtime Error: ", "") };
    throw new KasperError(code, args, { tag: tagName });
  }
}
function imported(m) {
  return Object.values(m)[0];
}
function lazy(importer) {
  return {
    lazy: true,
    component: () => importer().then(imported)
  };
}
function execute(source) {
  const parser = new TemplateParser();
  try {
    const nodes = parser.parse(source);
    return JSON.stringify(nodes);
  } catch (e) {
    return JSON.stringify([e instanceof Error ? e.message : String(e)]);
  }
}
function transpile(source, entity, container, registry) {
  const parser = new TemplateParser();
  const nodes = parser.parse(source);
  const transpiler = new Transpiler({ registry });
  const result = transpiler.transpile(nodes, entity || {}, container);
  return result;
}
function bootstrap(config) {
  const root = typeof config.root === "string" ? document.querySelector(config.root) : config.root;
  if (!root) {
    throw new KasperError(
      ROOT_ELEMENT_NOT_FOUND,
      { root: config.root }
    );
  }
  const entryTag = config.entry || "kasper-app";
  if (!config.registry[entryTag]) {
    throw new KasperError(
      ENTRY_COMPONENT_NOT_FOUND,
      { tag: entryTag }
    );
  }
  const transpiler = new Transpiler({ registry: config.registry, onError: config.onError });
  if (config.mode) {
    transpiler.mode = config.mode;
  }
  return transpiler.mountRoot(root, entryTag, config.args);
}
function kasperElement(component, options = {}) {
  var _a;
  const names = [...new Set(options.attributes ?? [])];
  return _a = class extends HTMLElement {
    constructor() {
      super(...arguments);
      this.mounting = false;
      this.inputs = /* @__PURE__ */ Object.create(null);
    }
    connectedCallback() {
      if (this.mounting || !this.isConnected) return;
      if (this.app && !this.app.$abortController.signal.aborted) return;
      this.mounting = true;
      this.app = void 0;
      this.inputs = /* @__PURE__ */ Object.create(null);
      try {
        for (const name of names) this.inputs[name] = signal(this.getAttribute(name));
        this.app = bootstrap({
          root: this,
          entry: "kasper",
          registry: { ...options.registry, kasper: { component } },
          args: this.inputs,
          mode: options.mode
        });
      } finally {
        this.mounting = false;
      }
    }
    attributeChangedCallback(name, _oldValue, value) {
      if (this.inputs[name]) this.inputs[name].value = value;
    }
    disconnectedCallback() {
      const previous = this.app;
      queueMicrotask(() => {
        const app = this.app;
        if (!app) return;
        if (this.isConnected) {
          if (app === previous && app.$abortController.signal.aborted) this.connectedCallback();
          return;
        }
        this.app = void 0;
        this.inputs = /* @__PURE__ */ Object.create(null);
        app.transpiler?.destroy(this);
        if (!this.app) this.replaceChildren();
      });
    }
  }, _a.observedAttributes = names, _a;
}
export {
  bootstrap as App,
  Component,
  ExpressionParser,
  Interpreter,
  KErrorCode,
  KasperError,
  Router,
  Scanner,
  Signal,
  TemplateParser,
  Transpiler,
  batch,
  computed,
  effect,
  execute,
  kasperElement,
  lazy,
  navigate,
  nextTick,
  resource,
  signal,
  transpile,
  watch
};
//# sourceMappingURL=data:application/json;charset=utf-8;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoia2FzcGVyLmpzIiwic291cmNlcyI6WyIuLi9zcmMvZXJyb3ItaGFuZGxlci50cyIsIi4uL3NyYy9hYm9ydC50cyIsIi4uL3NyYy90eXBlcy9jb2Rlcy50cyIsIi4uL3NyYy90eXBlcy9lcnJvci1jb2Rlcy50cyIsIi4uL3NyYy90eXBlcy9lcnJvci50cyIsIi4uL3NyYy9zaWduYWwudHMiLCIuLi9zcmMvcmVzb3VyY2UudHMiLCIuLi9zcmMvY29tcG9uZW50LnRzIiwiLi4vc3JjL3R5cGVzL2V4cHJlc3Npb25zLnRzIiwiLi4vc3JjL3R5cGVzL3Rva2VuLnRzIiwiLi4vc3JjL3R5cGVzL3Rva2VuLWlkcy50cyIsIi4uL3NyYy9leHByZXNzaW9uLXBhcnNlci50cyIsIi4uL3NyYy9pbnRlcnBvbGF0aW9uLnRzIiwiLi4vc3JjL3V0aWxzLnRzIiwiLi4vc3JjL3NjYW5uZXIudHMiLCIuLi9zcmMvc2NvcGUudHMiLCIuLi9zcmMvaW50ZXJwcmV0ZXIudHMiLCIuLi9zcmMvdHlwZXMvbm9kZXMudHMiLCIuLi9zcmMvdGVtcGxhdGUtcGFyc2VyLnRzIiwiLi4vc3JjL2RpYWdub3N0aWNzLnRzIiwiLi4vc3JjL2RvbS1saWZlY3ljbGUudHMiLCIuLi9zcmMvcm91dGVyLnRzIiwiLi4vc3JjL3NjaGVkdWxlci50cyIsIi4uL3NyYy9jb250cm9scy50cyIsIi4uL3NyYy9hdHRyaWJ1dGVzLnRzIiwiLi4vc3JjL2xhenkudHMiLCIuLi9zcmMvYm91bmRhcnkudHMiLCIuLi9zcmMva2V5ZWQudHMiLCIuLi9zcmMvZXZlbnRzLnRzIiwiLi4vc3JjL3RlbXBsYXRlLWJpbmRpbmdzLnRzIiwiLi4vc3JjL3RyYW5zcGlsZXIudHMiLCIuLi9zcmMva2FzcGVyLnRzIiwiLi4vc3JjL2VsZW1lbnRzLnRzIl0sInNvdXJjZXNDb250ZW50IjpbIi8vLyA8cmVmZXJlbmNlIGxpYj1cImVzMjAyMS53ZWFrcmVmXCIgLz5cblxuaW1wb3J0IHR5cGUgeyBDb21wb25lbnQgfSBmcm9tIFwiLi9jb21wb25lbnRcIjtcblxuZXhwb3J0IHR5cGUgRXJyb3JQaGFzZSA9ICdyZW5kZXInIHwgJ3dhdGNoZXInIHwgJ2V2ZW50JztcblxuZXhwb3J0IHR5cGUgRXJyb3JIYW5kbGVyRm4gPSAoXG4gIGVycm9yOiBFcnJvcixcbiAgY29udGV4dDogeyBjb21wb25lbnQ/OiBhbnk7IHBoYXNlOiBFcnJvclBoYXNlIH1cbikgPT4gdm9pZDtcblxubGV0IGdsb2JhbEhhbmRsZXI6IEVycm9ySGFuZGxlckZuIHwgbnVsbCA9IG51bGw7XG5cbmV4cG9ydCBmdW5jdGlvbiBzZXRFcnJvckhhbmRsZXIoaGFuZGxlcjogRXJyb3JIYW5kbGVyRm4gfCB1bmRlZmluZWQpOiB2b2lkIHtcbiAgZ2xvYmFsSGFuZGxlciA9IGhhbmRsZXIgPz8gbnVsbDtcbn1cblxuLy8gVGhyb3duIHZhbHVlcyBtYXkgbGFjayBhIHByb3RvdHlwZSBvciB0aHJvdyBkdXJpbmcgY29udmVyc2lvbi5cbmZ1bmN0aW9uIG5vcm1hbGl6ZShlcnJvcjogdW5rbm93bikge1xuICB0cnkgeyByZXR1cm4gZXJyb3IgaW5zdGFuY2VvZiBFcnJvciA/IGVycm9yIDogbmV3IEVycm9yKFN0cmluZyhlcnJvcikpOyB9XG4gIGNhdGNoIHsgcmV0dXJuIG5ldyBFcnJvcihcIlVua25vd24gZXJyb3JcIik7IH1cbn1cblxudHlwZSBSZXBvcnQgPSAoZXJyb3I6IHVua25vd24pID0+IHZvaWQ7XG4vLyBDb25zdW1lcnMgdGFyZ2V0aW5nIEVTMjAyMCBuZWVkIG5vIGFtYmllbnQgV2Vha1JlZiBkZWNsYXJhdGlvbi5cbnR5cGUgUmVmZXJlbmNlPFQ+ID0geyBkZXJlZigpOiBUIHwgdW5kZWZpbmVkIH07XG5jb25zdCBoYW5kbGVycyA9IC8qIEBfX1BVUkVfXyAqLyBuZXcgV2Vha01hcDxvYmplY3QsIFdlYWtNYXA8UmVmZXJlbmNlPG9iamVjdD4sIFJlcG9ydD4+KCk7XG5cbmV4cG9ydCBmdW5jdGlvbiB3ZWFrPFQgZXh0ZW5kcyBvYmplY3Q+KG93bmVyOiBUKTogUmVmZXJlbmNlPFQ+IHwgZmFsc2Uge1xuICByZXR1cm4gdHlwZW9mIFdlYWtSZWYgIT09IFwidW5kZWZpbmVkXCIgJiYgbmV3IFdlYWtSZWYob3duZXIpO1xufVxuXG4vLyBBIHBlbmRpbmcgcHJvbWlzZSBjYW4gb3V0bGl2ZSBhbiBlbnRpcmUgYXBwLiBLZWVwIHRoZSByZXBvcnRlciBhbGl2ZSBvbmx5XG4vLyB3aGlsZSBib3RoIGl0cyBvd25lciBhbmQgdGhpcyBwYXJ0aWN1bGFyIHByb21pc2UgcmVhY3Rpb24gYXJlIHJlYWNoYWJsZS5cbmZ1bmN0aW9uIHJlamVjdChyZWY6IFJlZmVyZW5jZTxvYmplY3Q+LCBlcnJvcjogdW5rbm93bikge1xuICBjb25zdCBvd25lciA9IHJlZi5kZXJlZigpO1xuICBpZiAob3duZXIpIGhhbmRsZXJzLmdldChvd25lcik/LmdldChyZWYpPy4oZXJyb3IpO1xufVxuXG4vLyBLZWVwIGF3YWl0IGluIGl0cyBvd24gZnJhbWUgc28gYSBzdXNwZW5kZWQgY29udGludWF0aW9uIGNhbm5vdCByZXRhaW4gdGhlXG4vLyBvd25lci4gTmF0aXZlIGFzc2ltaWxhdGlvbiBhbHNvIGhhbmRsZXMgdGhlbmFibGVzIHdpdGhvdXQgcmVhZGluZyB0aGVuIHR3aWNlLlxuYXN5bmMgZnVuY3Rpb24gc2V0dGxlKHJlc3VsdDogdW5rbm93biwgcmVwb3J0OiBSZXBvcnQpIHtcbiAgdHJ5IHsgYXdhaXQgcmVzdWx0OyB9IGNhdGNoIChlcnJvcikgeyByZXBvcnQoZXJyb3IpOyB9XG59XG5cbmZ1bmN0aW9uIHJlbmRlckZhaWx1cmUob3duZXI6IG9iamVjdCB8IHVuZGVmaW5lZCwgZXJyb3I6IHVua25vd24pIHtcbiAgaGFuZGxlRXJyb3IoZXJyb3IsIFwicmVuZGVyXCIsIG93bmVyKTtcbn1cblxuZXhwb3J0IGZ1bmN0aW9uIG9ic2VydmVSZXN1bHQocmVzdWx0OiB1bmtub3duLCBvd25lcj86IG9iamVjdCwgcmVwb3J0PzogUmVwb3J0KSB7XG4gIGlmICghcmVzdWx0IHx8ICh0eXBlb2YgcmVzdWx0ICE9PSBcIm9iamVjdFwiICYmIHR5cGVvZiByZXN1bHQgIT09IFwiZnVuY3Rpb25cIikpIHJldHVybjtcbiAgLy8gQXZvaWQgc2NoZWR1bGluZyB3b3JrIGZvciBzeW5jaHJvbm91cyBvYmplY3QgcmVzdWx0cy4gRm9yIGEgY3VzdG9tXG4gIC8vIHRoZW5hYmxlLCByZWFkIHRoZSBtZXRob2Qgb25jZSBhbmQga2VlcCBvbmx5IGl0cyBhZG9wdGVkIHByb21pc2UuXG4gIHRyeSB7XG4gICAgaWYgKCEocmVzdWx0IGluc3RhbmNlb2YgUHJvbWlzZSkpIHtcbiAgICAgIGNvbnN0IHRoZW4gPSAocmVzdWx0IGFzIFByb21pc2VMaWtlPHVua25vd24+KS50aGVuO1xuICAgICAgaWYgKHR5cGVvZiB0aGVuICE9PSBcImZ1bmN0aW9uXCIpIHJldHVybjtcbiAgICAgIHJlc3VsdCA9IFByb21pc2UucmVzb2x2ZSh7IHRoZW46IEZ1bmN0aW9uLnByb3RvdHlwZS5iaW5kLmNhbGwodGhlbiwgcmVzdWx0KSB9KTtcbiAgICB9XG4gIH0gY2F0Y2ggKGVycm9yKSB7XG4gICAgcmVzdWx0ID0gUHJvbWlzZS5yZWplY3QoZXJyb3IpO1xuICB9XG4gIHJlcG9ydCA/Pz0gcmVuZGVyRmFpbHVyZS5iaW5kKG51bGwsIG93bmVyKTtcbiAgY29uc3QgcmVmID0gb3duZXIgJiYgd2Vhayhvd25lcik7XG4gIGlmIChyZWYpIHtcbiAgICBsZXQgcGVuZGluZyA9IGhhbmRsZXJzLmdldChvd25lcik7XG4gICAgaWYgKCFwZW5kaW5nKSBoYW5kbGVycy5zZXQob3duZXIsIHBlbmRpbmcgPSBuZXcgV2Vha01hcCgpKTtcbiAgICBwZW5kaW5nLnNldChyZWYsIHJlcG9ydCk7XG4gICAgLy8gQSBjbG9zdXJlIGhlcmUgY2FuIGNhcHR1cmUgb3duZXIgYWZ0ZXIgbWluaWZpZXIgaW5saW5pbmcuXG4gICAgcmVwb3J0ID0gcmVqZWN0LmJpbmQobnVsbCwgcmVmKTtcbiAgfVxuICB2b2lkIHNldHRsZShyZXN1bHQsIHJlcG9ydCk7XG59XG5cbmV4cG9ydCBmdW5jdGlvbiBydW5UYXNrKGluc3RhbmNlOiBDb21wb25lbnQgfCB1bmRlZmluZWQsIHRhc2s6ICgoKSA9PiB2b2lkKSB8IFwib25DaGFuZ2VzXCIgfCBcIm9uUmVuZGVyXCIgfCBcIm9uRGVzdHJveVwiKSB7XG4gIHRyeSB7XG4gICAgb2JzZXJ2ZVJlc3VsdCh0eXBlb2YgdGFzayA9PT0gXCJmdW5jdGlvblwiID8gdGFzaygpIDogaW5zdGFuY2VbdGFza10/LigpLCBpbnN0YW5jZSk7XG4gIH0gY2F0Y2ggKGVycm9yKSB7XG4gICAgaGFuZGxlRXJyb3IoZXJyb3IsIFwicmVuZGVyXCIsIGluc3RhbmNlKTtcbiAgfVxufVxuXG5leHBvcnQgZnVuY3Rpb24gaGFuZGxlRXJyb3IoZXJyb3I6IHVua25vd24sIHBoYXNlOiBFcnJvclBoYXNlLCBjb21wb25lbnQ/OiBhbnkpOiB2b2lkIHtcbiAgY29uc3QgZXJyID0gbm9ybWFsaXplKGVycm9yKTtcbiAgY29uc3QgbG9nID0gKCkgPT4ge1xuICAgIHRyeSB7IGNvbnNvbGUuZXJyb3IoYFtLYXNwZXJdIEVycm9yIGR1cmluZyAke3BoYXNlfTpgLCBlcnIpOyB9XG4gICAgY2F0Y2ggeyAvKiBhIGJyb2tlbiBsb2dnZXIgbXVzdCBub3QgaW50ZXJydXB0IG90aGVyIGFwcGxpY2F0aW9ucyAqLyB9XG4gIH07XG4gIGNvbnN0IGZhbGxiYWNrID0gKCkgPT4ge1xuICAgIHRyeSB7XG4gICAgICBjb25zdCBoYW5kbGVyID0gY29tcG9uZW50Py50cmFuc3BpbGVyPy5vbkVycm9yID8/IGdsb2JhbEhhbmRsZXI7XG4gICAgICBpZiAoaGFuZGxlcikgcmV0dXJuIG9ic2VydmVSZXN1bHQoaGFuZGxlcihlcnIsIHsgY29tcG9uZW50OiBjb21wb25lbnQsIHBoYXNlOiBwaGFzZSB9KSwgY29tcG9uZW50LCBsb2cpO1xuICAgIH0gY2F0Y2ggeyAvKiBsb2cgdGhlIG9yaWdpbmFsIGZhaWx1cmUgKi8gfVxuICAgIGxvZygpO1xuICB9O1xuICB0cnkge1xuICAgIGNvbnN0IGxvY2FsID0gY29tcG9uZW50Py5vbkVycm9yO1xuICAgIGlmICh0eXBlb2YgbG9jYWwgPT09IFwiZnVuY3Rpb25cIikgcmV0dXJuIG9ic2VydmVSZXN1bHQoUmVmbGVjdC5hcHBseShsb2NhbCwgY29tcG9uZW50LCBbZXJyLCBwaGFzZV0pLCBjb21wb25lbnQsIGZhbGxiYWNrKTtcbiAgfSBjYXRjaCB7IC8qIHRyeSB0aGUgYXBwbGljYXRpb24gaGFuZGxlciAqLyB9XG4gIGZhbGxiYWNrKCk7XG59XG4iLCIvLyBWOCBtYXkga2VlcCBldmVyeSByZWNlaXZlciBvbiB0aGUgY2FsbCBzdGFjayByZWFjaGFibGUgdmlhIHNpZ25hbC5yZWFzb24uXG4vLyBSZXNvbHZlIHRoZSBsYXp5IHN0YWNrIGJlZm9yZSBzaGFyaW5nIGEgZnJlc2ggY2FuY2VsbGF0aW9uIHdpdGggbGlzdGVuZXJzLlxuZXhwb3J0IGZ1bmN0aW9uIGFib3J0T3duZXIob3duZXI/OiBBYm9ydENvbnRyb2xsZXIpIHtcbiAgaWYgKCFvd25lcikgcmV0dXJuO1xuICBjb25zdCByZWFzb24gPSBuZXcgRE9NRXhjZXB0aW9uKFwiT3BlcmF0aW9uIGFib3J0ZWRcIiwgXCJBYm9ydEVycm9yXCIpO1xuICB0cnkgeyB2b2lkIHJlYXNvbi5zdGFjazsgfSBjYXRjaCB7IC8qIGN1c3RvbSBzdGFjayBmb3JtYXR0ZXIgKi8gfVxuICBvd25lci5hYm9ydChyZWFzb24pO1xufVxuXG5leHBvcnQgZnVuY3Rpb24gb25BYm9ydChzaWduYWw6IEFib3J0U2lnbmFsIHwgdW5kZWZpbmVkLCBzdG9wOiAoKSA9PiB2b2lkKSB7XG4gIGlmIChzaWduYWw/LmFib3J0ZWQpIHN0b3AoKTtcbiAgZWxzZSBzaWduYWw/LmFkZEV2ZW50TGlzdGVuZXIoXCJhYm9ydFwiLCBzdG9wLCB7IG9uY2U6IHRydWUgfSk7XG59XG4iLCIvLyBHZW5lcmF0ZWQgZnJvbSBlcnJvci1jb2Rlcy50cyBieSBwbnBtIGdlbmVyYXRvci5cbmV4cG9ydCBjb25zdCBST09UX0VMRU1FTlRfTk9UX0ZPVU5EID0gXCJLMDAxLTFcIjtcbmV4cG9ydCBjb25zdCBFTlRSWV9DT01QT05FTlRfTk9UX0ZPVU5EID0gXCJLMDAxLTJcIjtcbmV4cG9ydCBjb25zdCBVTlRFUk1JTkFURURfQ09NTUVOVCA9IFwiSzAwMi0xXCI7XG5leHBvcnQgY29uc3QgVU5URVJNSU5BVEVEX1NUUklORyA9IFwiSzAwMi0yXCI7XG5leHBvcnQgY29uc3QgVU5FWFBFQ1RFRF9DSEFSQUNURVIgPSBcIkswMDItM1wiO1xuZXhwb3J0IGNvbnN0IFVORVhQRUNURURfRU9GID0gXCJLMDAzLTFcIjtcbmV4cG9ydCBjb25zdCBVTkVYUEVDVEVEX0NMT1NJTkdfVEFHID0gXCJLMDAzLTJcIjtcbmV4cG9ydCBjb25zdCBFWFBFQ1RFRF9UQUdfTkFNRSA9IFwiSzAwMy0zXCI7XG5leHBvcnQgY29uc3QgRVhQRUNURURfQ0xPU0lOR19CUkFDS0VUID0gXCJLMDAzLTRcIjtcbmV4cG9ydCBjb25zdCBFWFBFQ1RFRF9DTE9TSU5HX1RBRyA9IFwiSzAwMy01XCI7XG5leHBvcnQgY29uc3QgQkxBTktfQVRUUklCVVRFX05BTUUgPSBcIkswMDMtNlwiO1xuZXhwb3J0IGNvbnN0IE1JU1BMQUNFRF9DT05ESVRJT05BTCA9IFwiSzAwMy03XCI7XG5leHBvcnQgY29uc3QgRFVQTElDQVRFX0lGID0gXCJLMDAzLThcIjtcbmV4cG9ydCBjb25zdCBNVUxUSVBMRV9TVFJVQ1RVUkFMX0RJUkVDVElWRVMgPSBcIkswMDMtOVwiO1xuZXhwb3J0IGNvbnN0IFVORVhQRUNURURfVE9LRU4gPSBcIkswMDQtMVwiO1xuZXhwb3J0IGNvbnN0IElOVkFMSURfTFZBTFVFID0gXCJLMDA0LTJcIjtcbmV4cG9ydCBjb25zdCBFWFBFQ1RFRF9FWFBSRVNTSU9OID0gXCJLMDA0LTNcIjtcbmV4cG9ydCBjb25zdCBJTlZBTElEX0RJQ1RJT05BUllfS0VZID0gXCJLMDA0LTRcIjtcbmV4cG9ydCBjb25zdCBJTlZBTElEX1BPU1RGSVhfTFZBTFVFID0gXCJLMDA1LTFcIjtcbmV4cG9ydCBjb25zdCBVTktOT1dOX0JJTkFSWV9PUEVSQVRPUiA9IFwiSzAwNS0yXCI7XG5leHBvcnQgY29uc3QgSU5WQUxJRF9QUkVGSVhfUlZBTFVFID0gXCJLMDA1LTNcIjtcbmV4cG9ydCBjb25zdCBVTktOT1dOX1VOQVJZX09QRVJBVE9SID0gXCJLMDA1LTRcIjtcbmV4cG9ydCBjb25zdCBOT1RfQV9GVU5DVElPTiA9IFwiSzAwNS01XCI7XG5leHBvcnQgY29uc3QgTk9UX0FfQ0xBU1MgPSBcIkswMDUtNlwiO1xuZXhwb3J0IGNvbnN0IENJUkNVTEFSX0NPTVBVVEVEID0gXCJLMDA2LTFcIjtcbmV4cG9ydCBjb25zdCBSVU5USU1FX0VSUk9SID0gXCJLMDA3LTFcIjtcbmV4cG9ydCBjb25zdCBNSVNTSU5HX1JFUVVJUkVEX0FUVFIgPSBcIkswMDctMlwiO1xuIiwiLy8gUHVibGljIG5hbWVzLCB2YWx1ZXMgYW5kIGVudW1lcmF0aW9uIG9yZGVyLiBSdW4gcG5wbSBnZW5lcmF0b3IgYWZ0ZXIgZWRpdGluZy5cbmV4cG9ydCBjb25zdCBLRXJyb3JDb2RlID0ge1xuICAvLyBCb290c3RyYXBcbiAgUk9PVF9FTEVNRU5UX05PVF9GT1VORDogXCJLMDAxLTFcIixcbiAgRU5UUllfQ09NUE9ORU5UX05PVF9GT1VORDogXCJLMDAxLTJcIixcbiAgLy8gU2Nhbm5lclxuICBVTlRFUk1JTkFURURfQ09NTUVOVDogXCJLMDAyLTFcIixcbiAgVU5URVJNSU5BVEVEX1NUUklORzogXCJLMDAyLTJcIixcbiAgVU5FWFBFQ1RFRF9DSEFSQUNURVI6IFwiSzAwMi0zXCIsXG4gIC8vIFRlbXBsYXRlIFBhcnNlclxuICBVTkVYUEVDVEVEX0VPRjogXCJLMDAzLTFcIixcbiAgVU5FWFBFQ1RFRF9DTE9TSU5HX1RBRzogXCJLMDAzLTJcIixcbiAgRVhQRUNURURfVEFHX05BTUU6IFwiSzAwMy0zXCIsXG4gIEVYUEVDVEVEX0NMT1NJTkdfQlJBQ0tFVDogXCJLMDAzLTRcIixcbiAgRVhQRUNURURfQ0xPU0lOR19UQUc6IFwiSzAwMy01XCIsXG4gIEJMQU5LX0FUVFJJQlVURV9OQU1FOiBcIkswMDMtNlwiLFxuICBNSVNQTEFDRURfQ09ORElUSU9OQUw6IFwiSzAwMy03XCIsXG4gIERVUExJQ0FURV9JRjogXCJLMDAzLThcIixcbiAgTVVMVElQTEVfU1RSVUNUVVJBTF9ESVJFQ1RJVkVTOiBcIkswMDMtOVwiLFxuICAvLyBFeHByZXNzaW9uIFBhcnNlclxuICBVTkVYUEVDVEVEX1RPS0VOOiBcIkswMDQtMVwiLFxuICBJTlZBTElEX0xWQUxVRTogXCJLMDA0LTJcIixcbiAgRVhQRUNURURfRVhQUkVTU0lPTjogXCJLMDA0LTNcIixcbiAgSU5WQUxJRF9ESUNUSU9OQVJZX0tFWTogXCJLMDA0LTRcIixcbiAgLy8gSW50ZXJwcmV0ZXJcbiAgSU5WQUxJRF9QT1NURklYX0xWQUxVRTogXCJLMDA1LTFcIixcbiAgVU5LTk9XTl9CSU5BUllfT1BFUkFUT1I6IFwiSzAwNS0yXCIsXG4gIElOVkFMSURfUFJFRklYX1JWQUxVRTogXCJLMDA1LTNcIixcbiAgVU5LTk9XTl9VTkFSWV9PUEVSQVRPUjogXCJLMDA1LTRcIixcbiAgTk9UX0FfRlVOQ1RJT046IFwiSzAwNS01XCIsXG4gIE5PVF9BX0NMQVNTOiBcIkswMDUtNlwiLFxuICAvLyBSZWFjdGl2aXR5XG4gIENJUkNVTEFSX0NPTVBVVEVEOiBcIkswMDYtMVwiLFxuICAvLyBSdW50aW1lXG4gIFJVTlRJTUVfRVJST1I6IFwiSzAwNy0xXCIsXG4gIE1JU1NJTkdfUkVRVUlSRURfQVRUUjogXCJLMDA3LTJcIixcbn0gYXMgY29uc3Q7XG4iLCJpbXBvcnQgdHlwZSB7IEtFcnJvckNvZGUgfSBmcm9tIFwiLi9lcnJvci1jb2Rlc1wiO1xuZXhwb3J0IHsgS0Vycm9yQ29kZSB9IGZyb20gXCIuL2Vycm9yLWNvZGVzXCI7XG5cbmV4cG9ydCB0eXBlIEtFcnJvckNvZGVUeXBlID0gKHR5cGVvZiBLRXJyb3JDb2RlKVtrZXlvZiB0eXBlb2YgS0Vycm9yQ29kZV07XG5cbmV4cG9ydCBjb25zdCBFcnJvclRlbXBsYXRlczogUmVjb3JkPEtFcnJvckNvZGVUeXBlLCAoYXJnczogYW55KSA9PiBzdHJpbmc+ID0ge1xuICBcIkswMDEtMVwiOiAoYSkgPT4gYFJvb3QgZWxlbWVudCBub3QgZm91bmQ6ICR7YS5yb290fWAsXG4gIFwiSzAwMS0yXCI6IChhKSA9PiBgRW50cnkgY29tcG9uZW50IDwke2EudGFnfT4gbm90IGZvdW5kIGluIHJlZ2lzdHJ5LmAsXG4gIFxuICBcIkswMDItMVwiOiAoKSA9PiAnVW50ZXJtaW5hdGVkIGNvbW1lbnQuIEV4cGVjdGVkIFwiKi9cIicsXG4gIFwiSzAwMi0yXCI6IChhKSA9PiBgVW50ZXJtaW5hdGVkIHN0cmluZy4gRXhwZWN0ZWQgJHthLnF1b3RlfWAsXG4gIFwiSzAwMi0zXCI6IChhKSA9PiBgVW5leHBlY3RlZCBjaGFyYWN0ZXIgJyR7YS5jaGFyfSdgLFxuXG4gIFwiSzAwMy0xXCI6IChhKSA9PiBgVW5leHBlY3RlZCBlbmQgb2YgZmlsZS4gJHthLmVvZkVycm9yfWAsXG4gIFwiSzAwMy0yXCI6ICgpID0+IFwiVW5leHBlY3RlZCBjbG9zaW5nIHRhZ1wiLFxuICBcIkswMDMtM1wiOiAoKSA9PiBcIkV4cGVjdGVkIGEgdGFnIG5hbWVcIixcbiAgXCJLMDAzLTRcIjogKCkgPT4gXCJFeHBlY3RlZCBjbG9zaW5nIHRhZyA+XCIsXG4gIFwiSzAwMy01XCI6IChhKSA9PiBgRXhwZWN0ZWQgPC8ke2EubmFtZX0+YCxcbiAgXCJLMDAzLTZcIjogKCkgPT4gXCJCbGFuayBhdHRyaWJ1dGUgbmFtZVwiLFxuICBcIkswMDMtN1wiOiAoYSkgPT4gYEAke2EubmFtZX0gbXVzdCBiZSBwcmVjZWRlZCBieSBhbiBAaWYgb3IgQGVsc2VpZiBibG9jay5gLFxuICBcIkswMDMtOFwiOiAoKSA9PiBcIlVzZSBvbmx5IG9uZSBvZiBAaWYsIEBlbHNlaWYgb3IgQGVsc2UgcGVyIGVsZW1lbnQuXCIsXG4gIFwiSzAwMy05XCI6ICgpID0+IFwiTXVsdGlwbGUgc3RydWN0dXJhbCBkaXJlY3RpdmVzLiBOZXN0IEBpZiBhbmQgQGVhY2ggdXNpbmcgPHZvaWQ+LlwiLFxuXG4gIFwiSzAwNC0xXCI6IChhKSA9PiBgJHthLm1lc3NhZ2V9LCB1bmV4cGVjdGVkIHRva2VuIFwiJHthLnRva2VufVwiYCxcbiAgXCJLMDA0LTJcIjogKCkgPT4gXCJJbnZhbGlkIGFzc2lnbm1lbnQgdGFyZ2V0LlwiLFxuICBcIkswMDQtM1wiOiAoYSkgPT4gYEV4cGVjdGVkIGV4cHJlc3Npb24sIHVuZXhwZWN0ZWQgdG9rZW4gXCIke2EudG9rZW59XCJgLFxuICBcIkswMDQtNFwiOiAoYSkgPT4gYEV4cGVjdGVkIGEgc3RyaW5nLCBudW1iZXIgb3IgaWRlbnRpZmllciBhcyBrZXksIHVuZXhwZWN0ZWQgdG9rZW4gJHthLnRva2VufWAsXG5cbiAgXCJLMDA1LTFcIjogKGEpID0+IGBJbnZhbGlkIHBvc3RmaXggdGFyZ2V0OiAke2EuZW50aXR5fWAsXG4gIFwiSzAwNS0yXCI6IChhKSA9PiBgVW5rbm93biBiaW5hcnkgb3BlcmF0b3IgJHthLm9wZXJhdG9yfWAsXG4gIFwiSzAwNS0zXCI6IChhKSA9PiBgSW52YWxpZCBwcmVmaXggdGFyZ2V0OiAke2EucmlnaHR9YCxcbiAgXCJLMDA1LTRcIjogKGEpID0+IGBVbmtub3duIHVuYXJ5IG9wZXJhdG9yICR7YS5vcGVyYXRvcn1gLFxuICBcIkswMDUtNVwiOiAoYSkgPT4gYCR7YS5jYWxsZWV9IGlzIG5vdCBhIGZ1bmN0aW9uYCxcbiAgXCJLMDA1LTZcIjogKGEpID0+IGAnJHthLmNsYXp6fScgaXMgbm90IGEgY29uc3RydWN0b3IuYCxcblxuICBcIkswMDYtMVwiOiAoKSA9PiBcIkNpcmN1bGFyIGRlcGVuZGVuY3kgZGV0ZWN0ZWQgaW4gY29tcHV0ZWQgc2lnbmFsXCIsXG5cbiAgXCJLMDA3LTFcIjogKGEpID0+IGEubWVzc2FnZSxcbiAgXCJLMDA3LTJcIjogKGEpID0+IGEubWVzc2FnZSxcbn07XG5cbmZ1bmN0aW9uIGNvZGVTbmlwcGV0KHNvdXJjZTogc3RyaW5nLCBsaW5lOiBudW1iZXIsIGNvbD86IG51bWJlcik6IHN0cmluZyB7XG4gIGNvbnN0IGxpbmVzID0gc291cmNlLnNwbGl0KFwiXFxuXCIsIE1hdGgubWF4KDAsIGxpbmUgKyAyKSk7XG4gIGNvbnN0IHN0YXJ0ID0gTWF0aC5tYXgoMSwgbGluZSAtIDIpO1xuXG4gIGxldCByZXN1bHQgPSBcIlwiO1xuICBmb3IgKGxldCBpID0gc3RhcnQ7IGkgPD0gbGluZXMubGVuZ3RoOyBpKyspIHtcbiAgICByZXN1bHQgKz0gYFxcbiAgJHtpID09PSBsaW5lID8gXCI+XCIgOiBcIiBcIn0gfCAke2xpbmVzW2kgLSAxXX1gO1xuICAgIGlmIChpID09PSBsaW5lICYmIGNvbCA+IDApIHJlc3VsdCArPSBcIlxcblwiICsgXCIgXCIucmVwZWF0KDUgKyBjb2wpICsgXCJeXCI7XG4gIH1cbiAgcmV0dXJuIHJlc3VsdDtcbn1cblxuZXhwb3J0IGludGVyZmFjZSBLYXNwZXJFcnJvck9wdGlvbnMge1xuICBsaW5lPzogbnVtYmVyO1xuICBjb2w/OiBudW1iZXI7XG4gIHRhZz86IHN0cmluZztcbiAgc291cmNlPzogc3RyaW5nO1xufVxuXG5leHBvcnQgaW50ZXJmYWNlIEthc3BlckRpYWdub3N0aWMge1xuICBjb2RlOiBLRXJyb3JDb2RlVHlwZTtcbiAgbWVzc2FnZTogc3RyaW5nO1xuICBmaWxlPzogc3RyaW5nO1xuICBsaW5lPzogbnVtYmVyO1xuICBjb2x1bW4/OiBudW1iZXI7XG4gIGNvbXBvbmVudD86IHN0cmluZztcbiAgdGFnPzogc3RyaW5nO1xuICBkaXJlY3RpdmU/OiBzdHJpbmc7XG4gIGhpbnQ/OiBzdHJpbmc7XG59XG5cbmV4cG9ydCBjbGFzcyBLYXNwZXJFcnJvciBleHRlbmRzIEVycm9yIHtcbiAgcHVibGljIGxpbmU/OiBudW1iZXI7XG4gIHB1YmxpYyBjb2w/OiBudW1iZXI7XG4gIHB1YmxpYyB0YWdOYW1lPzogc3RyaW5nO1xuICBwdWJsaWMgZmlsZT86IHN0cmluZztcbiAgcHVibGljIGNvbXBvbmVudD86IHN0cmluZztcbiAgcHVibGljIGRpcmVjdGl2ZT86IHN0cmluZztcbiAgcHVibGljIGhpbnQ/OiBzdHJpbmc7XG4gIHB1YmxpYyBjYXVzZT86IHVua25vd247XG5cbiAgY29uc3RydWN0b3IoXG4gICAgcHVibGljIGNvZGU6IEtFcnJvckNvZGVUeXBlLFxuICAgIHB1YmxpYyBhcmdzOiBhbnkgPSB7fSxcbiAgICBvcHRpb25zOiBLYXNwZXJFcnJvck9wdGlvbnMgPSB7fVxuICApIHtcbiAgICBjb25zdCB7IGxpbmUsIGNvbCwgdGFnLCBzb3VyY2UgfSA9IG9wdGlvbnM7XG5cbiAgICBjb25zdCBpc0RldiA9XG4gICAgICAoaW1wb3J0Lm1ldGEgYXMgYW55KS5lbnY/Lk1PREUgIT09IFwicHJvZHVjdGlvblwiICYmXG4gICAgICAodHlwZW9mIHByb2Nlc3MgPT09IFwidW5kZWZpbmVkXCIgfHwgcHJvY2Vzcy5lbnY/Lk5PREVfRU5WICE9PSBcInByb2R1Y3Rpb25cIik7XG5cbiAgICBjb25zdCB0ZW1wbGF0ZSA9IEVycm9yVGVtcGxhdGVzW2NvZGVdO1xuICAgIGNvbnN0IG1lc3NhZ2UgPSB0ZW1wbGF0ZVxuICAgICAgPyB0ZW1wbGF0ZShhcmdzKVxuICAgICAgOiAodHlwZW9mIGFyZ3MgPT09ICdzdHJpbmcnID8gYXJncyA6IFwiVW5rbm93biBlcnJvclwiKTtcblxuICAgIGxldCB0ZXh0ID0gYFske2NvZGV9XSAke21lc3NhZ2V9YDtcbiAgICBpZiAodGFnKSB0ZXh0ICs9IGBcXG4gIGF0IDwke3RhZ30+YDtcbiAgICBpZiAobGluZSAhPT0gdW5kZWZpbmVkICYmIHNvdXJjZSkgdGV4dCArPSBjb2RlU25pcHBldChzb3VyY2UsIGxpbmUsIGNvbCk7XG4gICAgaWYgKGlzRGV2KSB0ZXh0ICs9IGBcXG5cXG5TZWU6IGh0dHBzOi8va2FzcGVyanMudG9wL3JlZmVyZW5jZS9lcnJvcnMjJHtjb2RlLnRvTG93ZXJDYXNlKCkucmVwbGFjZShcIi5cIiwgXCJcIil9XFxuYDtcbiAgICBzdXBlcih0ZXh0KTtcbiAgICB0aGlzLm5hbWUgPSBcIkthc3BlckVycm9yXCI7XG4gICAgdGhpcy5saW5lID0gbGluZTtcbiAgICB0aGlzLmNvbCA9IGNvbDtcbiAgICB0aGlzLnRhZ05hbWUgPSB0YWc7XG4gIH1cblxuICBwdWJsaWMgdG9KU09OKCk6IEthc3BlckRpYWdub3N0aWMge1xuICAgIGNvbnN0IHsgY29kZSwgbWVzc2FnZSwgZmlsZSwgbGluZSwgY29sLCBjb21wb25lbnQsIHRhZ05hbWUsIGRpcmVjdGl2ZSwgaGludCB9ID0gdGhpcztcbiAgICAvLyBEbyBub3Qgc2VyaWFsaXplIHVzZXIgYXJndW1lbnRzLCBET00gb2JqZWN0cyBvciBjaXJjdWxhciBlcnJvciBjYXVzZXMuXG4gICAgcmV0dXJuIHsgY29kZTogY29kZSwgbWVzc2FnZTogbWVzc2FnZSwgZmlsZTogZmlsZSwgbGluZTogbGluZSwgY29sdW1uOiBjb2wsXG4gICAgICBjb21wb25lbnQ6IGNvbXBvbmVudCwgdGFnOiB0YWdOYW1lLCBkaXJlY3RpdmU6IGRpcmVjdGl2ZSwgaGludDogaGludCB9O1xuICB9XG5cbiAgcHVibGljIHdpdGhUYWcodGFnTmFtZTogc3RyaW5nKTogdGhpcyB7XG4gICAgaWYgKCF0aGlzLnRhZ05hbWUpIHtcbiAgICAgIHRoaXMudGFnTmFtZSA9IHRhZ05hbWU7XG4gICAgICB0aGlzLm1lc3NhZ2UgKz0gYFxcbiAgYXQgPCR7dGFnTmFtZX0+YDtcbiAgICB9XG4gICAgcmV0dXJuIHRoaXM7XG4gIH1cbn1cbiIsImltcG9ydCB7IG9uQWJvcnQgfSBmcm9tIFwiLi9hYm9ydFwiO1xuaW1wb3J0ICogYXMgS0Vycm9yQ29kZSBmcm9tIFwiLi90eXBlcy9jb2Rlc1wiO1xuaW1wb3J0IHsgS2FzcGVyRXJyb3IgfSBmcm9tIFwiLi90eXBlcy9lcnJvclwiO1xuaW1wb3J0IHsgb2JzZXJ2ZVJlc3VsdCwgaGFuZGxlRXJyb3IgfSBmcm9tIFwiLi9lcnJvci1oYW5kbGVyXCI7XG5cbnR5cGUgTGlzdGVuZXIgPSAoKSA9PiB2b2lkO1xuLy8gVGhlIHNhbWUgY2FsbGFibGUgb3ducyBpdHMgcmVhZCBjdXJzb3IsIGRlcGVuZGVuY2llcyBhbmQgcXVldWUgZW50cnkuXG50eXBlIFN1YnNjcmliZXIgPSBMaXN0ZW5lciAmIHtcbiAgZGVyaXZlZD86IENvbXB1dGVkU2lnbmFsPGFueT47XG4gIGNhdXNlPzogV3JpdGUgfCBudWxsO1xuICBjdXJzb3I/OiBudW1iZXI7XG4gIGRlcHM/OiBTaWduYWw8YW55PltdO1xuICBzdG9wcGVkPzogYm9vbGVhbjtcbn07XG5cbmV4cG9ydCBmdW5jdGlvbiBpc1F1ZXVlZChydW4/OiBTdWJzY3JpYmVyKSB7XG4gIHJldHVybiBydW4/LmNhdXNlICE9PSB1bmRlZmluZWQ7XG59XG5cbmxldCBhY3RpdmVFZmZlY3Q6IFN1YnNjcmliZXIgfCB1bmRlZmluZWQ7XG5cbi8vIEEgc3RydWN0dXJhbCByZW5kZXIgbWF5IGJlIGNhbmNlbGVkLiBMZWF2ZSB0aGUgY3VycmVudCBiaW5kaW5nJ3Ncbi8vIHN1YnNjcmlwdGlvbnMgaW50YWN0IHVudGlsIGl0IGlzIGFjdHVhbGx5IHJlZnJlc2hlZCBvciBkaXNwb3NlZC5cbmV4cG9ydCBmdW5jdGlvbiByZXRhaW5EZXBlbmRlbmNpZXMoKSB7XG4gIGlmIChhY3RpdmVFZmZlY3QpIGFjdGl2ZUVmZmVjdC5jdXJzb3IgPSBhY3RpdmVFZmZlY3QuZGVwcy5sZW5ndGg7XG59XG5cbmZ1bmN0aW9uIHRyaW0ob2JzZXJ2ZXI6IFN1YnNjcmliZXIsIGxlbmd0aDogbnVtYmVyKSB7XG4gIHdoaWxlIChvYnNlcnZlci5kZXBzLmxlbmd0aCA+IGxlbmd0aCkgb2JzZXJ2ZXIuZGVwcy5wb3AoKSEudW5zdWJzY3JpYmUob2JzZXJ2ZXIpO1xufVxuXG5leHBvcnQgZnVuY3Rpb24gdW50cmFja2VkPFQ+KGZuOiAoKSA9PiBUKTogVCB7XG4gIGNvbnN0IHBhcmVudCA9IGFjdGl2ZUVmZmVjdDtcbiAgYWN0aXZlRWZmZWN0ID0gdW5kZWZpbmVkO1xuICB0cnkgeyByZXR1cm4gZm4oKTsgfSBmaW5hbGx5IHsgYWN0aXZlRWZmZWN0ID0gcGFyZW50OyB9XG59XG5cbmxldCBiYXRjaGluZyA9IGZhbHNlO1xubGV0IGZsdXNoaW5nID0gZmFsc2U7XG5jb25zdCBjb21wdXRlZFF1ZXVlOiBDb21wdXRlZFNpZ25hbDxhbnk+W10gPSBbXTtcbmxldCBnZW5lcmF0aW9uID0gMTtcbmxldCBtYXJrSW5kZXggPSAwO1xubGV0IHNldHRsaW5nID0gZmFsc2U7XG5sZXQgbmVzdGluZyA9IDA7XG5sZXQgbGltaXQ6IEVycm9yIHwgdW5kZWZpbmVkO1xubGV0IHNldHRsZW1lbnQgPSAwO1xuLy8gRGlyZWN0IHJlYWRzIGNhbiB0aHJvdyBpbW1lZGlhdGVseS4gU3VyZmFjZSB0aGUgZmlyc3QgcXVldWVkIGZhaWx1cmUgYWZ0ZXJcbi8vIGFsbCBvdGhlciBzdWJzY3JpYmVycyBoYXZlIGhhZCBhIGNoYW5jZSB0byBydW4uXG5sZXQgZmFpbHVyZTogeyBlcnJvcjogdW5rbm93biB9IHwgdW5kZWZpbmVkO1xuY29uc3QgZWZmZWN0czogU3Vic2NyaWJlcltdID0gW107XG5jb25zdCBub3RpZmljYXRpb25zOiBMaXN0ZW5lcltdID0gW107XG4vLyBQdXJlIGNvbXB1dGVkIHByb3BhZ2F0aW9uIHBhc3NlcyB0aGUgaW5jb21pbmcgbGluayB0aHJvdWdoIHVuY2hhbmdlZC5cbi8vIENvdW50IGVhY2ggZGVzdGluYXRpb24gb25jZSBwZXIgcnVuLCBrZWVwaW5nIGluZGl2aWR1YWwgbm90aWZpY2F0aW9ucyBkaXN0aW5jdC5cbnR5cGUgV3JpdGUgPSB7IHRhcmdldDogU2lnbmFsPGFueT47IHBhcmVudDogV3JpdGUgfCBudWxsOyByZXBsYXlzPzogbnVtYmVyIH07XG5sZXQgY2F1c2U6IFdyaXRlIHwgbnVsbCA9IG51bGw7XG5sZXQgZGVzdGluYXRpb25zOiAoV3JpdGUgJiB7IG90aGVycz86IFNldDxTaWduYWw8YW55Pj4gfSkgfCB1bmRlZmluZWQ7XG50eXBlIEFuY2VzdHJ5ID0gV2Vha1NldDxXcml0ZT47XG5sZXQgcnVuczogTWFwPFNpZ25hbDxhbnk+LCBudW1iZXIgfCBBbmNlc3RyeT4gfCB1bmRlZmluZWQ7XG5sZXQgd2F0Y2hlcjogV2F0Y2hlcjxhbnk+IHwgdW5kZWZpbmVkO1xubGV0IGJsb2NrZWQ6IE1hcDxXYXRjaGVyPGFueT4sIFdyaXRlPiB8IHVuZGVmaW5lZDtcblxuZnVuY3Rpb24gZmlyc3RXcml0ZSh0YXJnZXQ6IFNpZ25hbDxhbnk+LCBsaW5rOiBXcml0ZSB8IG51bGwsIGhpc3Rvcnk/OiBBbmNlc3RyeSkge1xuICAvLyBBIG1pc3MgcnVsZXMgb3V0IGV2ZXJ5IGFuY2VzdG9yIHZpc2l0ZWQuIENhY2hlIGp1c3QgdGhlIG1pZHBvaW50IHNvXG4gIC8vIHNpYmxpbmcgcmVsYXlzIHNoYXJlIHByb2dyZXNzIHdpdGhvdXQgcmV0YWluaW5nIHRoZSBlbnRpcmUgcGF0aC5cbiAgbGV0IGZpcnN0OiBXcml0ZSB8IHVuZGVmaW5lZDtcbiAgbGV0IG1pZGRsZSA9IGxpbmssIHN0ZXAgPSBmYWxzZTtcbiAgZm9yICg7IGxpbmsgJiYgIWhpc3Rvcnk/LmhhcyhsaW5rKTsgbGluayA9IGxpbmsucGFyZW50KSB7XG4gICAgaWYgKGxpbmsudGFyZ2V0ID09PSB0YXJnZXQpIGZpcnN0ID0gbGluaztcbiAgICBpZiAoc3RlcCkgbWlkZGxlID0gbWlkZGxlLnBhcmVudDtcbiAgICBzdGVwID0gIXN0ZXA7XG4gIH1cbiAgaWYgKCFmaXJzdCkgaGlzdG9yeT8uYWRkKG1pZGRsZSk7XG4gIHJldHVybiBmaXJzdDtcbn1cblxuZnVuY3Rpb24gdHJhY2VXcml0ZSh0YXJnZXQ6IFNpZ25hbDxhbnk+KSB7XG4gIGlmICghZmx1c2hpbmcgJiYgIXNldHRsaW5nKSByZXR1cm4gbnVsbDtcbiAgY29uc3QgbGluazogV3JpdGUgPSB7IHRhcmdldDogdGFyZ2V0LCBwYXJlbnQ6IGNhdXNlIH07XG4gIGlmICghY2F1c2UgfHwgZGVzdGluYXRpb25zPy50YXJnZXQgPT09IHRhcmdldCB8fCBkZXN0aW5hdGlvbnM/Lm90aGVycz8uaGFzKHRhcmdldCkpIHJldHVybiBsaW5rO1xuICBydW5zID8/PSBuZXcgTWFwKCk7XG4gIGNvbnN0IGhpc3RvcnkgPSBydW5zLmdldCh0YXJnZXQpID8/IDA7XG4gIC8vIE9ubHkgY2hlY2sgYW5jZXN0cnkgb25jZSBhIHNpZ25hbCBpcyB3cml0dGVuIGZyZXF1ZW50bHkgaW4gdGhpcyBmbHVzaC5cbiAgaWYgKHR5cGVvZiBoaXN0b3J5ID09PSBcIm51bWJlclwiKSB7XG4gICAgcnVucy5zZXQodGFyZ2V0LCBoaXN0b3J5IDwgOTkgPyBoaXN0b3J5ICsgMSA6IG5ldyBXZWFrU2V0KCkpO1xuICB9IGVsc2Uge1xuICAgIGNvbnN0IGZpcnN0ID0gZmlyc3RXcml0ZSh0YXJnZXQsIGNhdXNlLCBoaXN0b3J5KTtcbiAgICBpZiAoZmlyc3QgJiYgKGZpcnN0LnJlcGxheXMgPSAoZmlyc3QucmVwbGF5cyA/PyAwKSArIDEpID49IDEwMCkge1xuICAgICAgaWYgKHdhdGNoZXIpIChibG9ja2VkID8/PSBuZXcgTWFwKCkpLnNldCh3YXRjaGVyLCBmaXJzdCk7XG4gICAgICB0aHJvdyBFcnJvcihcIlJlY3Vyc2l2ZSBzaWduYWwgdXBkYXRlIGxpbWl0IGV4Y2VlZGVkXCIpO1xuICAgIH1cbiAgfVxuICBpZiAoIWRlc3RpbmF0aW9ucykgZGVzdGluYXRpb25zID0gbGluaztcbiAgZWxzZSAoZGVzdGluYXRpb25zLm90aGVycyA/Pz0gbmV3IFNldCgpKS5hZGQodGFyZ2V0KTtcbiAgcmV0dXJuIGxpbms7XG59XG5cbi8vIERyYWluIG9ubHkgZGVyaXZlZCB2YWx1ZXMuIEEgcmVhZCBpbnNpZGUgYSBiYXRjaCBtdXN0IG5vdCByZWxlYXNlIHBlbmRpbmdcbi8vIGVmZmVjdHMgb3Igd2F0Y2hlcnMuIEl0ZXJhdGlvbiBpbmNsdWRlcyBuZXcgd29yayBhcHBlbmRlZCBieSBlYXJsaWVyIGl0ZW1zLlxuZnVuY3Rpb24gc2V0dGxlKHRhcmdldD86IENvbXB1dGVkU2lnbmFsPGFueT4pIHtcbiAgd2hpbGUgKG1hcmtJbmRleCA8IGNvbXB1dGVkUXVldWUubGVuZ3RoKSBjb21wdXRlZFF1ZXVlW21hcmtJbmRleCsrXS5tYXJrRGVwZW5kZW50cygpO1xuICAvLyBBbiBleHBsaWNpdCByZWFkIGluc2lkZSBhIGJhdGNoIHNob3VsZCBub3QgZXhwb3NlIGludGVybWVkaWF0ZSB2YWx1ZXNcbiAgLy8gZnJvbSB1bnJlbGF0ZWQgYnJhbmNoZXMuIFdhbGsgb25seSB0aGUgcmVxdWVzdGVkIGlucHV0cywgd2l0aG91dCByZWN1cnNpb24uXG4gIGxldCBuZWVkZWQ6IFNldDxDb21wdXRlZFNpZ25hbDxhbnk+PiB8IHVuZGVmaW5lZDtcbiAgaWYgKHRhcmdldCkge1xuICAgIGlmICh0YXJnZXQubWFya2VkICE9PSBnZW5lcmF0aW9uKSByZXR1cm47XG4gICAgbmVlZGVkID0gbmV3IFNldChbdGFyZ2V0XSk7XG4gICAgZm9yIChjb25zdCBub2RlIG9mIG5lZWRlZCkge1xuICAgICAgZm9yIChjb25zdCBpbnB1dCBvZiBub2RlLnJ1bi5kZXBzKSB7XG4gICAgICAgIGlmIChpbnB1dCBpbnN0YW5jZW9mIENvbXB1dGVkU2lnbmFsICYmIGlucHV0Lm1hcmtlZCA9PT0gZ2VuZXJhdGlvbikgbmVlZGVkLmFkZChpbnB1dCk7XG4gICAgICB9XG4gICAgfVxuICB9XG4gIHNldHRsaW5nID0gdHJ1ZTtcbiAgc2V0dGxlbWVudCsrO1xuICBmb3IgKGNvbnN0IGl0ZW0gb2YgY29tcHV0ZWRRdWV1ZSkge1xuICAgIGlmICghaXRlbS5kaXJ0eSB8fCAobmVlZGVkICYmICFuZWVkZWQuaGFzKGl0ZW0pKSkgY29udGludWU7XG4gICAgdHJ5IHsgaXRlbS5yZWZyZXNoKCk7IH0gY2F0Y2ggKGVycm9yKSB7XG4gICAgICBmYWlsdXJlID8/PSB7IGVycm9yOiBlcnJvciB9O1xuICAgIH1cbiAgfVxuICBzZXR0bGluZyA9IGZhbHNlO1xuICBpZiAoIXRhcmdldCkge1xuICAgIG1hcmtJbmRleCA9IGNvbXB1dGVkUXVldWUubGVuZ3RoID0gMDtcbiAgICBnZW5lcmF0aW9uKys7XG4gIH1cbn1cblxuZnVuY3Rpb24gZmx1c2goKSB7XG4gIGlmIChiYXRjaGluZyB8fCBmbHVzaGluZykgcmV0dXJuO1xuICBmbHVzaGluZyA9IHRydWU7XG4gIGNvbnN0IHBhcmVudCA9IGFjdGl2ZUVmZmVjdDtcbiAgYWN0aXZlRWZmZWN0ID0gdW5kZWZpbmVkO1xuICBsZXQgZWZmZWN0SW5kZXggPSAwLCBpbmRleCA9IDA7XG4gIHRyeSB7XG4gICAgd2hpbGUgKHRydWUpIHtcbiAgICAgIGlmIChjb21wdXRlZFF1ZXVlLmxlbmd0aCkgc2V0dGxlKCk7XG4gICAgICBpZiAoZWZmZWN0SW5kZXggPCBlZmZlY3RzLmxlbmd0aCkge1xuICAgICAgICBjb25zdCBydW4gPSBlZmZlY3RzW2VmZmVjdEluZGV4KytdO1xuICAgICAgICB3YXRjaGVyID0gZGVzdGluYXRpb25zID0gdW5kZWZpbmVkO1xuICAgICAgICBjYXVzZSA9IHJ1bi5jYXVzZSE7XG4gICAgICAgIHJ1bi5jYXVzZSA9IHVuZGVmaW5lZDtcbiAgICAgICAgdHJ5IHsgcnVuKCk7IH0gY2F0Y2ggKGVycm9yKSB7XG4gICAgICAgICAgZmFpbHVyZSA/Pz0geyBlcnJvcjogZXJyb3IgfTtcbiAgICAgICAgfVxuICAgICAgfSBlbHNlIGlmIChpbmRleCA8IG5vdGlmaWNhdGlvbnMubGVuZ3RoKSB7XG4gICAgICAgIHRyeSB7IG5vdGlmaWNhdGlvbnNbaW5kZXgrK10oKTsgfSBjYXRjaCAoZXJyb3IpIHsgd2F0Y2hlckVycm9yKGVycm9yKTsgfVxuICAgICAgfSBlbHNlIGJyZWFrO1xuICAgIH1cbiAgfSBmaW5hbGx5IHtcbiAgICBjYXVzZSA9IG51bGw7XG4gICAgd2F0Y2hlciA9IGRlc3RpbmF0aW9ucyA9IHJ1bnMgPSBibG9ja2VkID0gdW5kZWZpbmVkO1xuICAgIGVmZmVjdHMubGVuZ3RoID0gbm90aWZpY2F0aW9ucy5sZW5ndGggPSAwO1xuICAgIGFjdGl2ZUVmZmVjdCA9IHBhcmVudDtcbiAgICBmbHVzaGluZyA9IGZhbHNlO1xuICB9XG4gIGlmIChmYWlsdXJlKSB7XG4gICAgY29uc3QgeyBlcnJvciB9ID0gZmFpbHVyZTtcbiAgICBmYWlsdXJlID0gdW5kZWZpbmVkO1xuICAgIHRocm93IGVycm9yO1xuICB9XG59XG5cbmZ1bmN0aW9uIHdhdGNoZXJFcnJvcihlcnJvcjogdW5rbm93bikge1xuICBoYW5kbGVFcnJvcihlcnJvciwgXCJ3YXRjaGVyXCIpO1xufVxuXG50eXBlIFdhdGNoZXI8VD4gPSAobmV3VmFsdWU6IFQsIG9sZFZhbHVlOiBUKSA9PiB2b2lkO1xuXG5leHBvcnQgaW50ZXJmYWNlIFNpZ25hbE9wdGlvbnMge1xuICBzaWduYWw/OiBBYm9ydFNpZ25hbDtcbn1cblxuZXhwb3J0IGNsYXNzIFNpZ25hbDxUPiB7XG4gIHByb3RlY3RlZCBfdmFsdWU6IFQ7XG4gIHByaXZhdGUgc3Vic2NyaWJlcnM6IE1hcDxTdWJzY3JpYmVyLCBudW1iZXI+IHwgdW5kZWZpbmVkID0gdW5kZWZpbmVkO1xuICBwcml2YXRlIHdhdGNoZXJzPzogU2V0PFdhdGNoZXI8VD4+O1xuXG4gIGNvbnN0cnVjdG9yKGluaXRpYWxWYWx1ZTogVCkge1xuICAgIHRoaXMuX3ZhbHVlID0gaW5pdGlhbFZhbHVlO1xuICB9XG5cbiAgcHJvdGVjdGVkIHRyYWNrKCkge1xuICAgIGNvbnN0IG9ic2VydmVyID0gYWN0aXZlRWZmZWN0O1xuICAgIGlmICghb2JzZXJ2ZXIgfHwgb2JzZXJ2ZXIuc3RvcHBlZCkgcmV0dXJuO1xuICAgIC8vIE1vc3QgcnVucyByZWFkIHRoZSBzYW1lIHNpZ25hbHMgaW4gb3JkZXIuIEtlZXAgdGhhdCBwcmVmaXggc3Vic2NyaWJlZFxuICAgIC8vIGFuZCBvbmx5IHJlcGxhY2UgdGhlIHRhaWwgd2hlbiBhIGJyYW5jaCBjaGFuZ2VzLlxuICAgIGlmIChvYnNlcnZlci5kZXBzW29ic2VydmVyLmN1cnNvcl0gIT09IHRoaXMpIHtcbiAgICAgIGNvbnN0IGluZGV4ID0gdGhpcy5zdWJzY3JpYmVycz8uZ2V0KG9ic2VydmVyKTtcbiAgICAgIGlmIChpbmRleCAhPT0gdW5kZWZpbmVkICYmIGluZGV4IDwgb2JzZXJ2ZXIuY3Vyc29yKSByZXR1cm47XG4gICAgICAvLyBBIHNpbmdsZSBkZXBlbmRlbmN5IGlzIGNvbW1vbi4gU3RhcnQgd2l0aCBvbmUgc2xvdCBhbmQgcmV1c2UgdGhlXG4gICAgICAvLyBzYW1lIGFycmF5IHdoZW4gbGF0ZXIgcnVucyBjaGFuZ2UgdGhlIGZpcnN0IGRlcGVuZGVuY3kuXG4gICAgICBpZiAoIW9ic2VydmVyLmRlcHMubGVuZ3RoKSBvYnNlcnZlci5kZXBzID0gW3RoaXNdO1xuICAgICAgZWxzZSB7XG4gICAgICAgIHRyaW0ob2JzZXJ2ZXIsIG9ic2VydmVyLmN1cnNvcik7XG4gICAgICAgIG9ic2VydmVyLmRlcHMucHVzaCh0aGlzKTtcbiAgICAgIH1cbiAgICAgICh0aGlzLnN1YnNjcmliZXJzID8/PSBuZXcgTWFwKCkpLnNldChvYnNlcnZlciwgb2JzZXJ2ZXIuY3Vyc29yKTtcbiAgICB9XG4gICAgb2JzZXJ2ZXIuY3Vyc29yKys7XG4gIH1cblxuICBnZXQgdmFsdWUoKTogVCB7XG4gICAgdGhpcy50cmFjaygpO1xuICAgIHJldHVybiB0aGlzLl92YWx1ZTtcbiAgfVxuXG4gIHByb3RlY3RlZCBub3RpZnkobWFya09ubHkgPSBmYWxzZSwgc291cmNlID0gY2F1c2UpIHtcbiAgICBpZiAoIXRoaXMuc3Vic2NyaWJlcnMpIHJldHVybjtcbiAgICBmb3IgKGNvbnN0IFtzdWIsIGluZGV4XSBvZiB0aGlzLnN1YnNjcmliZXJzKSB7XG4gICAgICAvLyBEdXJpbmcgZXZhbHVhdGlvbiBvbmx5IHRoZSBhbHJlYWR5LXJlYWQgcHJlZml4IGlzIGxpdmUuIFRoaXMgYWxzb1xuICAgICAgLy8gYXBwbGllcyB3aGVuIGEgbmVzdGVkIG9ic2VydmVyIGlzIHJ1bm5pbmcgb24gYmVoYWxmIG9mIGl0cyBwYXJlbnQuXG4gICAgICBpZiAoaW5kZXggPj0gc3ViLmN1cnNvcikgY29udGludWU7XG4gICAgICBjb25zdCBpdGVtID0gc3ViLmRlcml2ZWQ7XG4gICAgICBpZiAoaXRlbSkge1xuICAgICAgICBpZiAobWFya09ubHkgPyBpdGVtLm1hcmtlZCA9PT0gZ2VuZXJhdGlvbiA6IGl0ZW0uZGlydHkpIGNvbnRpbnVlO1xuICAgICAgICBpZiAoIW1hcmtPbmx5KSB7XG4gICAgICAgICAgaXRlbS5kaXJ0eSA9IHRydWU7XG4gICAgICAgICAgaXRlbS5jYXVzZSA9IHNvdXJjZTtcbiAgICAgICAgfVxuICAgICAgICBpdGVtLm1hcmtlZCA9IGdlbmVyYXRpb247XG4gICAgICAgIGNvbXB1dGVkUXVldWUucHVzaChpdGVtKTtcbiAgICAgIH0gZWxzZSBpZiAoIW1hcmtPbmx5ICYmIHN1Yi5jYXVzZSA9PT0gdW5kZWZpbmVkKSB7XG4gICAgICAgIHN1Yi5jYXVzZSA9IHNvdXJjZTtcbiAgICAgICAgZWZmZWN0cy5wdXNoKHN1Yik7XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgc2V0IHZhbHVlKG5ld1ZhbHVlOiBUKSB7XG4gICAgaWYgKHRoaXMuX3ZhbHVlICE9PSBuZXdWYWx1ZSkge1xuICAgICAgaWYgKCF0aGlzLnN1YnNjcmliZXJzICYmICF0aGlzLndhdGNoZXJzKSB7XG4gICAgICAgIHRoaXMuX3ZhbHVlID0gbmV3VmFsdWU7XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cbiAgICAgIGxldCBzb3VyY2UgPSBjYXVzZTtcbiAgICAgIGlmICh0aGlzLndyaXRhYmxlKSB7XG4gICAgICAgIGlmIChhY3RpdmVFZmZlY3Q/LmRlcml2ZWQgJiYgKHRoaXMuc3Vic2NyaWJlcnM/LmdldChhY3RpdmVFZmZlY3QpID8/IEluZmluaXR5KSA8IGFjdGl2ZUVmZmVjdC5jdXJzb3IpIHtcbiAgICAgICAgICB0aHJvdyBuZXcgS2FzcGVyRXJyb3IoS0Vycm9yQ29kZS5DSVJDVUxBUl9DT01QVVRFRCk7XG4gICAgICAgIH1cbiAgICAgICAgc291cmNlID0gdHJhY2VXcml0ZSh0aGlzKTtcbiAgICAgICAgaWYgKCFzb3VyY2UgJiYgdGhpcy53YXRjaGVycykgc291cmNlID0geyB0YXJnZXQ6IHRoaXMsIHBhcmVudDogbnVsbCB9O1xuICAgICAgfVxuICAgICAgY29uc3Qgb2xkVmFsdWUgPSB0aGlzLl92YWx1ZTtcbiAgICAgIHRoaXMuX3ZhbHVlID0gbmV3VmFsdWU7XG4gICAgICB0aGlzLm5vdGlmeShmYWxzZSwgc291cmNlKTtcbiAgICAgIGlmICh0aGlzLndhdGNoZXJzKSBmb3IgKGNvbnN0IGZuIG9mIHRoaXMud2F0Y2hlcnMpIHtcbiAgICAgICAgbm90aWZpY2F0aW9ucy5wdXNoKCgpID0+IHtcbiAgICAgICAgICBpZiAoIXRoaXMud2F0Y2hlcnM/LmhhcyhmbikpIHJldHVybjtcbiAgICAgICAgICBjb25zdCBsb29wID0gYmxvY2tlZD8uZ2V0KGZuKTtcbiAgICAgICAgICBpZiAobG9vcCAmJiBmaXJzdFdyaXRlKGxvb3AudGFyZ2V0LCBzb3VyY2UpID09PSBsb29wKSByZXR1cm47XG4gICAgICAgICAgd2F0Y2hlciA9IGZuO1xuICAgICAgICAgIGRlc3RpbmF0aW9ucyA9IHVuZGVmaW5lZDtcbiAgICAgICAgICBjYXVzZSA9IHNvdXJjZTtcbiAgICAgICAgICBmbihuZXdWYWx1ZSwgb2xkVmFsdWUpO1xuICAgICAgICB9KTtcbiAgICAgIH1cbiAgICAgIGZsdXNoKCk7XG4gICAgfVxuICB9XG5cbiAgb25DaGFuZ2UoZm46IFdhdGNoZXI8VD4sIG9wdGlvbnM/OiBTaWduYWxPcHRpb25zKTogKCkgPT4gdm9pZCB7XG4gICAgbGV0IGFib3J0ID0gb3B0aW9ucz8uc2lnbmFsO1xuICAgIC8vIFJldGFpbmluZyBhIHN0b3BwZWQgaGFuZGxlIG11c3Qgbm90IHBpbiB0aGUgc2lnbmFsIG9yIGNhbGxiYWNrLlxuICAgIC8vIGVzbGludC1kaXNhYmxlLW5leHQtbGluZSBAdHlwZXNjcmlwdC1lc2xpbnQvbm8tdGhpcy1hbGlhcyAtLSBjbGVhciB0aGUgcmVmZXJlbmNlIG9uIHN0b3BcbiAgICBsZXQgc291cmNlOiB0aGlzIHwgdW5kZWZpbmVkID0gdGhpcztcbiAgICBjb25zdCB3YXRjaDogV2F0Y2hlcjxUPiA9ICh2YWx1ZSwgb2xkKSA9PiBvYnNlcnZlUmVzdWx0KGZuKHZhbHVlLCBvbGQpLCB1bmRlZmluZWQsIHdhdGNoZXJFcnJvcik7XG4gICAgKHRoaXMud2F0Y2hlcnMgPz89IG5ldyBTZXQoKSkuYWRkKHdhdGNoKTtcbiAgICBjb25zdCBzdG9wID0gKCkgPT4ge1xuICAgICAgaWYgKCFzb3VyY2UpIHJldHVybjtcbiAgICAgIHNvdXJjZS53YXRjaGVycyEuZGVsZXRlKHdhdGNoKTtcbiAgICAgIGlmICghc291cmNlLndhdGNoZXJzIS5zaXplKSBzb3VyY2Uud2F0Y2hlcnMgPSB1bmRlZmluZWQ7XG4gICAgICBhYm9ydD8ucmVtb3ZlRXZlbnRMaXN0ZW5lcihcImFib3J0XCIsIHN0b3ApO1xuICAgICAgc291cmNlID0gZm4gPSBhYm9ydCA9IHVuZGVmaW5lZDtcbiAgICB9O1xuICAgIG9uQWJvcnQoYWJvcnQsIHN0b3ApO1xuICAgIHJldHVybiBzdG9wO1xuICB9XG5cbiAgdW5zdWJzY3JpYmUoZm46IExpc3RlbmVyKSB7XG4gICAgaWYgKHRoaXMuc3Vic2NyaWJlcnM/LmRlbGV0ZShmbikgJiYgIXRoaXMuc3Vic2NyaWJlcnMuc2l6ZSkgdGhpcy5zdWJzY3JpYmVycyA9IHVuZGVmaW5lZDtcbiAgfVxuXG4gIGdldCB3cml0YWJsZSgpOiBib29sZWFuIHsgcmV0dXJuIHRydWU7IH1cbiAgdG9TdHJpbmcoKSB7IHJldHVybiBTdHJpbmcodGhpcy52YWx1ZSk7IH1cbiAgcGVlaygpIHsgcmV0dXJuIHRoaXMuX3ZhbHVlOyB9XG59XG5cbmNsYXNzIENvbXB1dGVkU2lnbmFsPFQ+IGV4dGVuZHMgU2lnbmFsPFQ+IHtcbiAgZ2V0IHdyaXRhYmxlKCk6IGJvb2xlYW4geyByZXR1cm4gZmFsc2U7IH1cbiAgcnVuOiBTdWJzY3JpYmVyO1xuICBtYXJrZWQgPSAwO1xuICBkaXJ0eSA9IGZhbHNlO1xuICBjYXVzZTogV3JpdGUgfCBudWxsID0gbnVsbDtcbiAgcHJpdmF0ZSBjb21wdXRpbmcgPSBmYWxzZTtcbiAgcHJpdmF0ZSBmYWlsdXJlPzogeyBlcnJvcjogdW5rbm93bjsgcGFzczogbnVtYmVyIH07XG5cbiAgY29uc3RydWN0b3IoZm46ICgpID0+IFQsIG9wdGlvbnM/OiBTaWduYWxPcHRpb25zKSB7XG4gICAgc3VwZXIodW5kZWZpbmVkIGFzIFQpO1xuICAgIG9ic2VydmUoKCkgPT4ge1xuICAgICAgdGhpcy5jb21wdXRpbmcgPSB0cnVlO1xuICAgICAgdHJ5IHtcbiAgICAgICAgY29uc3QgbmV4dCA9IGZuKCk7XG4gICAgICAgIGlmIChsaW1pdCkgdGhyb3cgbGltaXQ7XG4gICAgICAgIC8vIEEgZmFpbGVkIHJlYWQgY2FuIHJlY292ZXIgdG8gaXRzIHByZXZpb3VzIHZhbHVlLiBSZXRyeSBkZXBlbmRlbnRzXG4gICAgICAgIC8vIHdpdGhvdXQgZmFicmljYXRpbmcgYSB2YWx1ZSBjaGFuZ2UgZm9yIHdhdGNoZXJzLlxuICAgICAgICBpZiAodGhpcy5mYWlsdXJlICYmIG5leHQgPT09IHRoaXMuX3ZhbHVlKSB0aGlzLm5vdGlmeSgpO1xuICAgICAgICB0aGlzLmZhaWx1cmUgPSB1bmRlZmluZWQ7XG4gICAgICAgIHN1cGVyLnZhbHVlID0gbmV4dDtcbiAgICAgIH0gY2F0Y2ggKGVycm9yKSB7XG4gICAgICAgIGlmIChsaW1pdCkge1xuICAgICAgICAgIHRoaXMuZmFpbHVyZSA9IHsgZXJyb3I6IGxpbWl0LCBwYXNzOiAtMSB9O1xuICAgICAgICAgIHRocm93IGxpbWl0O1xuICAgICAgICB9XG4gICAgICAgIC8vIFJlZnJlc2ggZXJyb3IgY29uc3VtZXJzIG9uY2UgcGVyIHBhc3MsIGV2ZW4gb24gY29uc2VjdXRpdmUgZmFpbHVyZXMuXG4gICAgICAgIGlmICh0aGlzLmZhaWx1cmU/LnBhc3MgIT09IHNldHRsZW1lbnQpIHRoaXMubm90aWZ5KCk7XG4gICAgICAgIHRoaXMuZmFpbHVyZSA9IHsgZXJyb3I6IGVycm9yLCBwYXNzOiBzZXR0bGVtZW50IH07XG4gICAgICAgIHRocm93IGVycm9yO1xuICAgICAgfSBmaW5hbGx5IHtcbiAgICAgICAgdGhpcy5jb21wdXRpbmcgPSBmYWxzZTtcbiAgICAgIH1cbiAgICB9LCBvcHRpb25zPy5zaWduYWwsIHRoaXMpO1xuICB9XG5cbiAgbWFya0RlcGVuZGVudHMoKSB7XG4gICAgdGhpcy5ub3RpZnkodHJ1ZSk7XG4gIH1cblxuICAvLyBXYWxrIHBvdGVudGlhbGx5IHN0YWxlIGlucHV0cyB3aXRob3V0IHVzaW5nIHRoZSBKYXZhU2NyaXB0IGNhbGwgc3RhY2suXG4gIC8vIEFzIHNvb24gYXMgYW4gaW5wdXQgY2hhbmdlcywgcnVuIHRoZSBjYWxsYmFjay4gSXRzIG5ldyBicmFuY2ggZGVjaWRlc1xuICAvLyB3aGljaCBlZGdlcyBhcmUgc3RpbGwgbGl2ZSBhbmQgd2hldGhlciB0aGVyZSBpcyBhIHJlYWwgY3ljbGUuXG4gIHByaXZhdGUgdmFsaWRhdGUoKSB7XG4gICAgY29uc3QgcGF0aCA9IFt7IG5vZGU6IHRoaXMgYXMgQ29tcHV0ZWRTaWduYWw8YW55PiwgaW5kZXg6IDAgfV07XG4gICAgd2hpbGUgKHBhdGgubGVuZ3RoKSB7XG4gICAgICBjb25zdCBmcmFtZSA9IHBhdGhbcGF0aC5sZW5ndGggLSAxXTtcbiAgICAgIGNvbnN0IG5vZGUgPSBmcmFtZS5ub2RlO1xuICAgICAgaWYgKCFub2RlLmRpcnR5ICYmIGZyYW1lLmluZGV4IDwgbm9kZS5ydW4uZGVwcy5sZW5ndGgpIHtcbiAgICAgICAgY29uc3QgaW5wdXQgPSBub2RlLnJ1bi5kZXBzW2ZyYW1lLmluZGV4KytdO1xuICAgICAgICBpZiAoaW5wdXQgaW5zdGFuY2VvZiBDb21wdXRlZFNpZ25hbCkge1xuICAgICAgICAgIGlmIChpbnB1dC5jb21wdXRpbmcpIG5vZGUuZGlydHkgPSB0cnVlO1xuICAgICAgICAgIGVsc2UgaWYgKGlucHV0Lm1hcmtlZCA9PT0gZ2VuZXJhdGlvbikge1xuICAgICAgICAgICAgaW5wdXQubWFya2VkID0gMDtcbiAgICAgICAgICAgIHBhdGgucHVzaCh7IG5vZGU6IGlucHV0LCBpbmRleDogMCB9KTtcbiAgICAgICAgICB9XG4gICAgICAgIH1cbiAgICAgICAgY29udGludWU7XG4gICAgICB9XG4gICAgICBwYXRoLnBvcCgpO1xuICAgICAgaWYgKHBhdGgubGVuZ3RoICYmIG5vZGUuZGlydHkpIHtcbiAgICAgICAgLy8gVGhlIGRlcGVuZGVudCBtYXkgY2F0Y2ggYW5kIHJlY292ZXIgZnJvbSB0aGlzIGZhaWxlZCByZWFkLlxuICAgICAgICB0cnkgeyBub2RlLnJlZnJlc2goKTsgfSBjYXRjaCB7IHBhdGhbcGF0aC5sZW5ndGggLSAxXS5ub2RlLmRpcnR5ID0gdHJ1ZTsgfVxuICAgICAgfVxuICAgIH1cbiAgfVxuXG4gIHJlZnJlc2goKSB7XG4gICAgaWYgKCF0aGlzLmRpcnR5KSB7XG4gICAgICB0aGlzLm1hcmtlZCA9IDA7XG4gICAgICB0aGlzLnZhbGlkYXRlKCk7XG4gICAgICBpZiAoIXRoaXMuZGlydHkpIHJldHVybjtcbiAgICB9XG4gICAgaWYgKHRoaXMuY29tcHV0aW5nKSB0aHJvdyBuZXcgS2FzcGVyRXJyb3IoS0Vycm9yQ29kZS5DSVJDVUxBUl9DT01QVVRFRCk7XG4gICAgLy8gTmV3IGJyYW5jaGVzIGNhbiBvbmx5IGJlIGRpc2NvdmVyZWQgaW5zaWRlIHVzZXIgY2FsbGJhY2tzLiBLZWVwIHRoZVxuICAgIC8vIG5leHQgbm9kZSBxdWV1ZWQgaWYgYSBuZXN0ZWQgcHVsbCBhcHByb2FjaGVzIG5hdGl2ZSBzdGFjayBsaW1pdHMuXG4gICAgaWYgKG5lc3RpbmcgPj0gNTEyKSB7XG4gICAgICBjb25zdCBlcnJvciA9IGxpbWl0ID0gRXJyb3IoXCJOZXN0ZWQgY29tcHV0ZWQgcmVhZCBsaW1pdCBleGNlZWRlZFwiKTtcbiAgICAgIC8vIFJldHJ5IGZhaWxlZCByZWFkZXJzIGV2ZW4gaWYgdGhpcyBpbnB1dCBzZXR0bGVzIHRvIHRoZSBzYW1lIHZhbHVlLlxuICAgICAgdGhpcy5mYWlsdXJlID0geyBlcnJvcjogZXJyb3IsIHBhc3M6IC0xIH07XG4gICAgICB0aHJvdyBlcnJvcjtcbiAgICB9XG4gICAgdGhpcy5tYXJrZWQgPSAwO1xuICAgIHRoaXMuZGlydHkgPSBmYWxzZTtcbiAgICBjb25zdCBwcmV2aW91cyA9IGNhdXNlLCBwcmV2aW91c1dhdGNoZXIgPSB3YXRjaGVyO1xuICAgIGNvbnN0IHByZXZpb3VzRGVzdGluYXRpb25zID0gZGVzdGluYXRpb25zO1xuICAgIHdhdGNoZXIgPSBkZXN0aW5hdGlvbnMgPSB1bmRlZmluZWQ7XG4gICAgY2F1c2UgPSB0aGlzLmNhdXNlO1xuICAgIHRoaXMuY2F1c2UgPSBudWxsO1xuICAgIG5lc3RpbmcrKztcbiAgICB0cnkge1xuICAgICAgdGhpcy5ydW4oKTtcbiAgICB9IGZpbmFsbHkge1xuICAgICAgbmVzdGluZy0tO1xuICAgICAgaWYgKCFuZXN0aW5nKSBsaW1pdCA9IHVuZGVmaW5lZDtcbiAgICAgIGNhdXNlID0gcHJldmlvdXM7XG4gICAgICB3YXRjaGVyID0gcHJldmlvdXNXYXRjaGVyO1xuICAgICAgZGVzdGluYXRpb25zID0gcHJldmlvdXNEZXN0aW5hdGlvbnM7XG4gICAgfVxuICB9XG5cbiAgcGVlaygpOiBUIHtcbiAgICBpZiAodGhpcy5jb21wdXRpbmcpIHRocm93IG5ldyBLYXNwZXJFcnJvcihLRXJyb3JDb2RlLkNJUkNVTEFSX0NPTVBVVEVEKTtcbiAgICBpZiAoY29tcHV0ZWRRdWV1ZS5sZW5ndGgpIHtcbiAgICAgIGlmICghc2V0dGxpbmcpIHNldHRsZSh0aGlzKTtcbiAgICAgIGVsc2UgaWYgKHRoaXMubWFya2VkID09PSBnZW5lcmF0aW9uKSB0aGlzLnJlZnJlc2goKTtcbiAgICB9XG4gICAgaWYgKHRoaXMuZmFpbHVyZSkge1xuICAgICAgaWYgKG5lc3RpbmcgJiYgdGhpcy5mYWlsdXJlLnBhc3MgPCAwKSBsaW1pdCA9IHRoaXMuZmFpbHVyZS5lcnJvciBhcyBFcnJvcjtcbiAgICAgIHRocm93IHRoaXMuZmFpbHVyZS5lcnJvcjtcbiAgICB9XG4gICAgcmV0dXJuIHRoaXMuX3ZhbHVlO1xuICB9XG5cbiAgZ2V0IHZhbHVlKCk6IFQge1xuICAgIC8vIFRyYWNrIGFmdGVyIHB1bGxpbmcsIGluY2x1ZGluZyBmYWlsZWQgcmVhZHMgdGhhdCBtYXkgbGF0ZXIgcmVjb3Zlci5cbiAgICB0cnkgeyByZXR1cm4gdGhpcy5wZWVrKCk7IH0gZmluYWxseSB7IHRoaXMudHJhY2soKTsgfVxuICB9XG5cbiAgc2V0IHZhbHVlKF92OiBUKSB7XG4gICAgLy8gQ29tcHV0ZWQgc2lnbmFscyBhcmUgcmVhZC1vbmx5IGZyb20gb3V0c2lkZVxuICB9XG59XG5cbmV4cG9ydCBmdW5jdGlvbiBlZmZlY3QoZm46IExpc3RlbmVyLCBvcHRpb25zPzogU2lnbmFsT3B0aW9ucyk6ICgpID0+IHZvaWQge1xuICByZXR1cm4gb2JzZXJ2ZShmbiwgb3B0aW9ucz8uc2lnbmFsKTtcbn1cblxuZXhwb3J0IGZ1bmN0aW9uIG9ic2VydmUoZm46IExpc3RlbmVyLCBhYm9ydD86IEFib3J0U2lnbmFsLCBkZXJpdmVkPzogQ29tcHV0ZWRTaWduYWw8YW55Pikge1xuICBsZXQgcnVubmluZyA9IGZhbHNlO1xuICBjb25zdCBvYnNlcnZlcjogU3Vic2NyaWJlciA9ICgpID0+IHtcbiAgICAvLyBBIGtleWVkIHJlZnJlc2ggbWF5IHJlcXVlc3QgYSBiaW5kaW5nIGFscmVhZHkgcXVldWVkIGJ5IGEgbmV3IHByb3AuXG4gICAgaWYgKG9ic2VydmVyLnN0b3BwZWQgfHwgaXNRdWV1ZWQob2JzZXJ2ZXIpKSByZXR1cm47XG4gICAgaWYgKHJ1bm5pbmcpIHRocm93IEVycm9yKFwiUmVjdXJzaXZlIGVmZmVjdFwiKTtcbiAgICBvYnNlcnZlci5jdXJzb3IgPSAwO1xuICAgIHJ1bm5pbmcgPSB0cnVlO1xuICAgIGNvbnN0IHBhcmVudCA9IGFjdGl2ZUVmZmVjdDtcbiAgICBhY3RpdmVFZmZlY3QgPSBvYnNlcnZlcjtcbiAgICB0cnkge1xuICAgICAgY29uc3QgcmVzdWx0OiB1bmtub3duID0gZm4oKTtcbiAgICAgIGlmIChyZXN1bHQpIHtcbiAgICAgICAgLy8gQSByZXR1cm5lZCB0aGVuYWJsZSdzIGdldHRlcnMgYXJlIG5vdCBwYXJ0IG9mIHRoZSBlZmZlY3QuXG4gICAgICAgIGFjdGl2ZUVmZmVjdCA9IHVuZGVmaW5lZDtcbiAgICAgICAgb2JzZXJ2ZVJlc3VsdChyZXN1bHQsIHVuZGVmaW5lZCwgd2F0Y2hlckVycm9yKTtcbiAgICAgIH1cbiAgICB9IGZpbmFsbHkge1xuICAgICAgcnVubmluZyA9IGZhbHNlO1xuICAgICAgYWN0aXZlRWZmZWN0ID0gcGFyZW50O1xuICAgICAgdHJpbShvYnNlcnZlciwgb2JzZXJ2ZXIuY3Vyc29yKTtcbiAgICB9XG4gIH07XG4gIG9ic2VydmVyLmRlcHMgPSBbXTtcbiAgb2JzZXJ2ZXIuZGVyaXZlZCA9IGRlcml2ZWQ7XG4gIGlmIChkZXJpdmVkKSBkZXJpdmVkLnJ1biA9IG9ic2VydmVyO1xuICBjb25zdCBzdG9wID0gKCkgPT4ge1xuICAgIG9ic2VydmVyLnN0b3BwZWQgPSB0cnVlO1xuICAgIC8vIEEgcmV0YWluZWQgY29tcHV0ZWQgb3IgZGlzcG9zZXIgbXVzdCByZWxlYXNlIHRoZSBvd25lcidzIGNhbGxiYWNrLlxuICAgIGZuID0gdW5kZWZpbmVkO1xuICAgIHRyaW0ob2JzZXJ2ZXIsIDApO1xuICAgIGFib3J0Py5yZW1vdmVFdmVudExpc3RlbmVyKFwiYWJvcnRcIiwgc3RvcCk7XG4gICAgYWJvcnQgPSB1bmRlZmluZWQ7XG4gIH07XG4gIHN0b3AucnVuID0gb2JzZXJ2ZXI7XG4gIG9uQWJvcnQoYWJvcnQsIHN0b3ApO1xuICB0cnkge1xuICAgIG9ic2VydmVyKCk7XG4gIH0gY2F0Y2ggKGVycm9yKSB7XG4gICAgLy8gQSBmYWlsZWQgZmlyc3QgcnVuIG5ldmVyIHJldHVybnMgaXRzIGRpc3Bvc2VyIHRvIHRoZSBjYWxsZXIuXG4gICAgc3RvcCgpO1xuICAgIHRocm93IGVycm9yO1xuICB9XG4gIHJldHVybiBzdG9wO1xufVxuXG5leHBvcnQgZnVuY3Rpb24gc2lnbmFsPFQ+KGluaXRpYWxWYWx1ZTogVCk6IFNpZ25hbDxUPiB7XG4gIHJldHVybiBuZXcgU2lnbmFsKGluaXRpYWxWYWx1ZSk7XG59XG5cbi8qKlxuICogRnVuY3Rpb25hbCBhbGlhcyBmb3IgU2lnbmFsLm9uQ2hhbmdlKClcbiAqL1xuZXhwb3J0IGZ1bmN0aW9uIHdhdGNoPFQ+KHNpZzogU2lnbmFsPFQ+LCBmbjogV2F0Y2hlcjxUPiwgb3B0aW9ucz86IFNpZ25hbE9wdGlvbnMpOiAoKSA9PiB2b2lkIHtcbiAgcmV0dXJuIHNpZy5vbkNoYW5nZShmbiwgb3B0aW9ucyk7XG59XG5cbmV4cG9ydCBmdW5jdGlvbiBiYXRjaChmbjogKCkgPT4gdm9pZCk6IHZvaWQge1xuICBpZiAoYmF0Y2hpbmcpIHtcbiAgICBmbigpO1xuICAgIHJldHVybjtcbiAgfVxuICBiYXRjaGluZyA9IHRydWU7XG4gIHRyeSB7XG4gICAgZm4oKTtcbiAgfSBmaW5hbGx5IHtcbiAgICBiYXRjaGluZyA9IGZhbHNlO1xuICAgIGZsdXNoKCk7XG4gIH1cbn1cblxuZXhwb3J0IGZ1bmN0aW9uIGNvbXB1dGVkPFQ+KGZuOiAoKSA9PiBULCBvcHRpb25zPzogU2lnbmFsT3B0aW9ucyk6IFNpZ25hbDxUPiB7XG4gIHJldHVybiBuZXcgQ29tcHV0ZWRTaWduYWwoZm4sIG9wdGlvbnMpO1xufVxuIiwiaW1wb3J0IHsgYWJvcnRPd25lciwgb25BYm9ydCB9IGZyb20gXCIuL2Fib3J0XCI7XG5pbXBvcnQgdHlwZSB7IENvbXBvbmVudCB9IGZyb20gXCIuL2NvbXBvbmVudFwiO1xuaW1wb3J0IHsgaGFuZGxlRXJyb3IgfSBmcm9tIFwiLi9lcnJvci1oYW5kbGVyXCI7XG5pbXBvcnQgeyBvYnNlcnZlLCBzaWduYWwsIFNpZ25hbE9wdGlvbnMsIHVudHJhY2tlZCB9IGZyb20gXCIuL3NpZ25hbFwiO1xuXG50eXBlIFJlc3VsdDxUPiA9IHsgdmFsdWU6IFQgfSB8IHsgZXJyb3I6IHVua25vd24gfTtcblxuLy8gQSBwcm9taXNlIGNhbiBvdXRsaXZlIGV2ZXJ5IGNvbXBvbmVudCB0aGF0IHVzZWQgaXQuIEdpdmUgaXQgb25seSBhXG4vLyBkZXRhY2hhYmxlIGNhbGxiYWNrLCBuZXZlciBhIGNsb3N1cmUgb3ZlciB0aGUgbG9hZGVyIG9yIHByZXZpb3VzIHZhbHVlLlxuY2xhc3MgUmVxdWVzdDxUPiB7XG4gIGNvbnRyb2xsZXIgPSBuZXcgQWJvcnRDb250cm9sbGVyKCk7XG4gIGNvbW1pdD86IChyZXN1bHQ6IFJlc3VsdDxUPikgPT4gdm9pZDtcblxuICBhYm9ydCgpIHtcbiAgICB0aGlzLmNvbW1pdCA9IHVuZGVmaW5lZDtcbiAgICBhYm9ydE93bmVyKHRoaXMuY29udHJvbGxlcik7XG4gICAgdGhpcy5jb250cm9sbGVyID0gdW5kZWZpbmVkO1xuICB9XG5cbiAgYXN5bmMgbGlzdGVuKHByb21pc2U6IFByb21pc2VMaWtlPFQ+IHwgVCkge1xuICAgIGxldCByZXN1bHQ6IFJlc3VsdDxUPjtcbiAgICB0cnkgeyByZXN1bHQgPSB7IHZhbHVlOiBhd2FpdCBwcm9taXNlIH07IH1cbiAgICBjYXRjaCAoZXJyb3IpIHsgcmVzdWx0ID0geyBlcnJvcjogZXJyb3IgfTsgfVxuICAgIHRoaXMuY29tbWl0Py4ocmVzdWx0KTtcbiAgICB0aGlzLmNvbW1pdCA9IHVuZGVmaW5lZDtcbiAgfVxufVxuXG4vKiogRGVwZW5kZW5jaWVzIHJlYWQgc3luY2hyb25vdXNseSBieSBsb2FkIHJlc3RhcnQgdGhlIHJlcXVlc3QuICovXG5leHBvcnQgZnVuY3Rpb24gcmVzb3VyY2U8VD4obG9hZDogKGFib3J0OiBBYm9ydFNpZ25hbCkgPT4gUHJvbWlzZUxpa2U8VD4gfCBULCBvcHRpb25zPzogU2lnbmFsT3B0aW9ucykge1xuICByZXR1cm4gY3JlYXRlUmVzb3VyY2UobG9hZCwgb3B0aW9ucyk7XG59XG5cbmV4cG9ydCBmdW5jdGlvbiBjcmVhdGVSZXNvdXJjZTxUPihcbiAgbG9hZDogKGFib3J0OiBBYm9ydFNpZ25hbCkgPT4gUHJvbWlzZUxpa2U8VD4gfCBULCBvcHRpb25zPzogU2lnbmFsT3B0aW9ucywgb3duZXI/OiBDb21wb25lbnRcbikge1xuICBsZXQgYWJvcnQgPSBvcHRpb25zPy5zaWduYWw7XG4gIGNvbnN0IHJldmlzaW9uID0gc2lnbmFsKDApO1xuICBsZXQgZGlzcG9zZWQgPSBmYWxzZTtcbiAgY29uc3Qgc3RhdGUgPSBzaWduYWw8eyB2YWx1ZT86IFQ7IGxvYWRpbmc6IGJvb2xlYW47IGVycm9yPzogdW5rbm93biB9Pih7IGxvYWRpbmc6IGZhbHNlIH0pO1xuICBsZXQgY3VycmVudDogUmVxdWVzdDxUPiB8IHVuZGVmaW5lZDtcbiAgY29uc3QgcHVibGlzaCA9IChuZXh0OiB0eXBlb2Ygc3RhdGUudmFsdWUpID0+IHtcbiAgICB0cnkgeyBzdGF0ZS52YWx1ZSA9IG5leHQ7IH0gY2F0Y2ggKGVycm9yKSB7XG4gICAgICAvLyBBbiBvYnNlcnZlciBmYWlsdXJlIHNob3VsZCBub3QgdHVybiBhIHN1Y2Nlc3NmdWwgbG9hZCBpbnRvIGEgZmFpbHVyZS5cbiAgICAgIGhhbmRsZUVycm9yKGVycm9yLCBcIndhdGNoZXJcIiwgb3duZXIpO1xuICAgIH1cbiAgfTtcbiAgY29uc3QgY2FuY2VsID0gKCkgPT4gdW50cmFja2VkKCgpID0+IHtcbiAgICBjb25zdCByZXF1ZXN0ID0gY3VycmVudDtcbiAgICByZXF1ZXN0Py5hYm9ydCgpO1xuICAgIGlmIChyZXF1ZXN0ID09PSBjdXJyZW50ICYmIHN0YXRlLnBlZWsoKS5sb2FkaW5nKSBwdWJsaXNoKHsgdmFsdWU6IHN0YXRlLnBlZWsoKS52YWx1ZSwgbG9hZGluZzogZmFsc2UgfSk7XG4gIH0pO1xuICBjb25zdCBzdG9wID0gb2JzZXJ2ZSgoKSA9PiB7XG4gICAgdm9pZCByZXZpc2lvbi52YWx1ZTtcbiAgICBjb25zdCBwcmlvciA9IGN1cnJlbnQ7XG4gICAgLy8gRHVyaW5nIGFib3J0IGNhbGxiYWNrcyBjYW5jZWwoKSBzdGlsbCByZWZlcnMgdG8gdGhlIG9sZCByZXF1ZXN0LiBJZlxuICAgIC8vIGl0IGFib3J0ZWQgdGhlIHJlcGxhY2VtZW50LCBsb2FkIHdvdWxkIG5ldmVyIHJlLXJlYWQgaXRzIGRlcGVuZGVuY2llcy5cbiAgICBpZiAocHJpb3IpIHVudHJhY2tlZCgoKSA9PiBwcmlvci5hYm9ydCgpKTtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybjtcbiAgICBjb25zdCByZXF1ZXN0ID0gY3VycmVudCA9IG5ldyBSZXF1ZXN0PFQ+KCk7XG4gICAgY29uc3QgcHJldmlvdXMgPSBzdGF0ZS5wZWVrKCkudmFsdWU7XG4gICAgcHVibGlzaCh7IHZhbHVlOiBwcmV2aW91cywgbG9hZGluZzogdHJ1ZSB9KTtcbiAgICBpZiAoIXJlcXVlc3QuY29udHJvbGxlcikgcmV0dXJuO1xuICAgIHJlcXVlc3QuY29tbWl0ID0gcmVzdWx0ID0+IHB1Ymxpc2goeyB2YWx1ZTogcHJldmlvdXMsIC4uLnJlc3VsdCwgbG9hZGluZzogZmFsc2UgfSk7XG4gICAgdHJ5IHtcbiAgICAgIHZvaWQgcmVxdWVzdC5saXN0ZW4obG9hZChyZXF1ZXN0LmNvbnRyb2xsZXIuc2lnbmFsKSk7XG4gICAgfSBjYXRjaCAoZXJyb3IpIHtcbiAgICAgIHJlcXVlc3QuY29tbWl0Py4oeyBlcnJvcjogZXJyb3IgfSk7XG4gICAgfVxuICB9LCBhYm9ydCk7XG4gIGNvbnN0IGRpc3Bvc2UgPSAoKSA9PiB7XG4gICAgZGlzcG9zZWQgPSB0cnVlO1xuICAgIGFib3J0Py5yZW1vdmVFdmVudExpc3RlbmVyKFwiYWJvcnRcIiwgZGlzcG9zZSk7XG4gICAgc3RvcCgpO1xuICAgIGNhbmNlbCgpO1xuICAgIC8vIEEgcmV0YWluZWQgcmVxdWVzdCBoYW5kbGUgc2hvdWxkIHJlbGVhc2UgaXRzIGxvYWRlciBhbmQgb3duZXIgdG9vLlxuICAgIGxvYWQgPSBvd25lciA9IGFib3J0ID0gdW5kZWZpbmVkO1xuICB9O1xuICBvbkFib3J0KGFib3J0LCBkaXNwb3NlKTtcbiAgY29uc3QgcmVmZXRjaCA9ICgpID0+IHsgcmV2aXNpb24udmFsdWUgPSByZXZpc2lvbi5wZWVrKCkgKyAxOyB9O1xuICByZXR1cm4ge1xuICAgIGdldCB2YWx1ZSgpIHsgcmV0dXJuIHN0YXRlLnZhbHVlLnZhbHVlOyB9LFxuICAgIGdldCBsb2FkaW5nKCkgeyByZXR1cm4gc3RhdGUudmFsdWUubG9hZGluZzsgfSxcbiAgICBnZXQgZXJyb3IoKSB7IHJldHVybiBzdGF0ZS52YWx1ZS5lcnJvcjsgfSxcbiAgICBjYW5jZWw6IGNhbmNlbCwgcmVmZXRjaDogcmVmZXRjaCwgcmV0cnk6IHJlZmV0Y2gsIGRpc3Bvc2U6IGRpc3Bvc2UsXG4gIH07XG59XG4iLCJpbXBvcnQgeyBvYnNlcnZlUmVzdWx0LCBoYW5kbGVFcnJvciB9IGZyb20gXCIuL2Vycm9yLWhhbmRsZXJcIjtcbmltcG9ydCB7IGNyZWF0ZVJlc291cmNlIH0gZnJvbSBcIi4vcmVzb3VyY2VcIjtcbmltcG9ydCB7IGJhdGNoLCBzaWduYWwsIFNpZ25hbCwgZWZmZWN0IGFzIHJhd0VmZmVjdCwgY29tcHV0ZWQgYXMgcmF3Q29tcHV0ZWQsIHVudHJhY2tlZCB9IGZyb20gXCIuL3NpZ25hbFwiO1xuaW1wb3J0IHsgVHJhbnNwaWxlciB9IGZyb20gXCIuL3RyYW5zcGlsZXJcIjtcbmltcG9ydCB7IEtOb2RlIH0gZnJvbSBcIi4vdHlwZXMvbm9kZXNcIjtcblxudHlwZSBXYXRjaGVyPFQ+ID0gKG5ld1ZhbHVlOiBULCBvbGRWYWx1ZTogVCkgPT4gdm9pZDtcblxuZnVuY3Rpb24gcmVwb3J0V2F0Y2hlcihvd25lcjogQ29tcG9uZW50LCBlcnJvcjogdW5rbm93bikge1xuICB1bnRyYWNrZWQoKCkgPT4gaGFuZGxlRXJyb3IoZXJyb3IsIFwid2F0Y2hlclwiLCBvd25lcikpO1xufVxuXG4vLyBTaGFyZWQgc2lnbmFscyBjYW4gYmUgd3JpdHRlbiBieSBhbm90aGVyIGFwcGxpY2F0aW9uLiBSZXBvcnQgZmFpbHVyZXMgdG9cbi8vIHRoZSBvYnNlcnZlcidzIG93bmVyLCBpbmNsdWRpbmcgcmVqZWN0aW9ucyBhZnRlciB0aGUgaW5pdGlhdGluZyBldmVudCBlbmRzLlxuZnVuY3Rpb24gb3duZWRDYWxsYmFjazxBcmdzIGV4dGVuZHMgdW5rbm93bltdPihvd25lcjogQ29tcG9uZW50LCBmbjogKC4uLmFyZ3M6IEFyZ3MpID0+IHVua25vd24pIHtcbiAgY29uc3QgcmVwb3J0ID0gcmVwb3J0V2F0Y2hlci5iaW5kKG51bGwsIG93bmVyKTtcbiAgcmV0dXJuICguLi5hcmdzOiBBcmdzKSA9PiB7XG4gICAgdHJ5IHtcbiAgICAgIGNvbnN0IHJlc3VsdCA9IGZuKC4uLmFyZ3MpO1xuICAgICAgaWYgKHJlc3VsdCkgdW50cmFja2VkKCgpID0+IG9ic2VydmVSZXN1bHQocmVzdWx0LCBvd25lciwgcmVwb3J0KSk7XG4gICAgfSBjYXRjaCAoZXJyb3IpIHtcbiAgICAgIGJpbmRpbmdGYWlsZWQoZXJyb3IpO1xuICAgICAgcmVwb3J0KGVycm9yKTtcbiAgICB9XG4gIH07XG59XG5cbi8vIE1vc3QgcHJvcHMgYXJlIHNuYXBzaG90cy4gT25seSByZXVzZWQgaG9zdHMgd2l0aCBjb21wb25lbnQtb3duZWRcbi8vIG9ic2VydmVycyBuZWVkIHRvIHRyYWNrIHJlcGxhY2VtZW50IG9mIGluZGl2aWR1YWwgYXJndW1lbnQgdmFsdWVzLlxuZXhwb3J0IGNvbnN0IGtleWVkQXJncyA9IC8qIEBfX1BVUkVfXyAqLyBuZXcgV2Vha1NldDxvYmplY3Q+KCk7XG5mdW5jdGlvbiBsaWZldGltZShvd25lcjogQ29tcG9uZW50KSB7XG4gIGNvbnN0IGFyZ3MgPSBvd25lci5hcmdzO1xuICBpZiAoa2V5ZWRBcmdzLmRlbGV0ZShhcmdzKSkge1xuICAgIGZvciAoY29uc3Qga2V5IG9mIE9iamVjdC5rZXlzKGFyZ3MpKSB7XG4gICAgICBjb25zdCBzbG90ID0gc2lnbmFsKGFyZ3Nba2V5XSk7XG4gICAgICBPYmplY3QuZGVmaW5lUHJvcGVydHkoYXJncywga2V5LCB7XG4gICAgICAgIGdldDogKCkgPT4gc2xvdC52YWx1ZSxcbiAgICAgICAgc2V0OiB2YWx1ZSA9PiB7IHNsb3QudmFsdWUgPSB2YWx1ZTsgfSxcbiAgICAgIH0pO1xuICAgIH1cbiAgfVxuICByZXR1cm4gb3duZXIuJGFib3J0Q29udHJvbGxlcjtcbn1cblxuLy8gQSBrZXllZCBzdWJ0cmVlIHNoYXJlcyBvbmUgc2lnbmFsIGJhdGNoIHNvIGZvcndhcmRlZCBwcm9wcyBhbmQgY29tcHV0ZWRcbi8vIHBhcmVudHMgc2V0dGxlIHRvZ2V0aGVyLiBPbmx5IHVuaGFuZGxlZCBlcnJvcnMgbmVlZCBhIGZpbmFsIG93bmVyIGxvb2t1cC5cbmxldCBmYWlsdXJlczogTWFwPHVua25vd24sIENvbXBvbmVudCB8IG51bGw+IHwgdW5kZWZpbmVkO1xuXG5leHBvcnQgZnVuY3Rpb24gYmluZGluZ0ZhaWxlZChlcnJvcjogdW5rbm93bikge1xuICBmYWlsdXJlcz8uc2V0KGVycm9yLCBudWxsKTtcbn1cblxuZXhwb3J0IGZ1bmN0aW9uIHJlZnJlc2hDb21wb25lbnQob3duZXI6IENvbXBvbmVudCwgcmVmcmVzaDogKCkgPT4gdm9pZCkge1xuICBpZiAoZmFpbHVyZXMpIHJldHVybiByZWZyZXNoKCk7XG4gIGZhaWx1cmVzID0gbmV3IE1hcCgpO1xuICB0cnkgeyBiYXRjaChyZWZyZXNoKTsgfVxuICBjYXRjaCAoZXJyb3IpIHtcbiAgICBjb25zdCBzb3VyY2UgPSBmYWlsdXJlcy5nZXQoZXJyb3IpO1xuICAgIGlmIChzb3VyY2UgIT09IG51bGwpIGhhbmRsZUVycm9yKGVycm9yLCBcInJlbmRlclwiLCBzb3VyY2UgPz8gb3duZXIpO1xuICB9IGZpbmFsbHkge1xuICAgIGZhaWx1cmVzID0gdW5kZWZpbmVkO1xuICB9XG59XG5cbmludGVyZmFjZSBDb21wb25lbnRBcmdzPFRBcmdzIGV4dGVuZHMgUmVjb3JkPHN0cmluZywgYW55PiA9IFJlY29yZDxzdHJpbmcsIGFueT4+IHtcbiAgYXJnczogVEFyZ3M7XG4gICRhYm9ydENvbnRyb2xsZXI/OiBBYm9ydENvbnRyb2xsZXI7XG4gIHJlZj86IE5vZGU7XG4gIHRyYW5zcGlsZXI/OiBUcmFuc3BpbGVyO1xufVxuXG5leHBvcnQgY2xhc3MgQ29tcG9uZW50PFRBcmdzIGV4dGVuZHMgUmVjb3JkPHN0cmluZywgYW55PiA9IFJlY29yZDxzdHJpbmcsIGFueT4+IHtcbiAgc3RhdGljIHRlbXBsYXRlPzogc3RyaW5nO1xuICBhcmdzOiBUQXJncztcbiAgcmVmPzogTm9kZTtcbiAgdHJhbnNwaWxlcj86IFRyYW5zcGlsZXI7XG4gICRhYm9ydENvbnRyb2xsZXI6IEFib3J0Q29udHJvbGxlcjtcbiAgJHJlbmRlcj86ICgpID0+IHZvaWQ7XG5cbiAgY29uc3RydWN0b3IocHJvcHM/OiBDb21wb25lbnRBcmdzPFRBcmdzPikge1xuICAgIHRoaXMuJGFib3J0Q29udHJvbGxlciA9IHByb3BzPy4kYWJvcnRDb250cm9sbGVyID8/IG5ldyBBYm9ydENvbnRyb2xsZXIoKTtcbiAgICB0aGlzLmFyZ3MgPSBwcm9wcz8uYXJncyA/PyB7fSBhcyBUQXJncztcbiAgICBpZiAocHJvcHM/LnJlZikge1xuICAgICAgdGhpcy5yZWYgPSBwcm9wcy5yZWY7XG4gICAgICBjb25zdCBzY29wZSA9ICh0aGlzLmNvbnN0cnVjdG9yIGFzIGFueSkuJHNjb3BlO1xuICAgICAgaWYgKHNjb3BlICE9PSB1bmRlZmluZWQgJiYgdGhpcy5yZWYgaW5zdGFuY2VvZiBFbGVtZW50KSBFbGVtZW50LnByb3RvdHlwZS5zZXRBdHRyaWJ1dGUuY2FsbCh0aGlzLnJlZiwgXCJkYXRhLWstc2NvcGVcIiwgc2NvcGUpO1xuICAgIH1cbiAgICBpZiAocHJvcHM/LnRyYW5zcGlsZXIpIHtcbiAgICAgIHRoaXMudHJhbnNwaWxlciA9IHByb3BzLnRyYW5zcGlsZXI7XG4gICAgfVxuICB9XG5cbiAgLyoqXG4gICAqIENyZWF0ZXMgYSByZWFjdGl2ZSBlZmZlY3QgdGllZCB0byB0aGUgY29tcG9uZW50J3MgbGlmZWN5Y2xlLlxuICAgKiBSdW5zIGltbWVkaWF0ZWx5IGFuZCByZS1ydW5zIHdoZW4gYW55IHNpZ25hbCBkZXBlbmRlbmN5IGNoYW5nZXMuXG4gICAqL1xuICBlZmZlY3QoZm46ICgpID0+IHZvaWQpOiB2b2lkIHtcbiAgICByYXdFZmZlY3Qob3duZWRDYWxsYmFjayh0aGlzLCBmbiksIGxpZmV0aW1lKHRoaXMpKTtcbiAgfVxuXG4gIC8qKlxuICAgKiBXYXRjaGVzIGEgc3BlY2lmaWMgc2lnbmFsIGZvciBjaGFuZ2VzLlxuICAgKiBEb2VzIE5PVCBydW4gaW1tZWRpYXRlbHkuXG4gICAqL1xuICB3YXRjaDxUPihzaWc6IFNpZ25hbDxUPiwgZm46IFdhdGNoZXI8VD4pOiB2b2lkIHtcbiAgICBzaWcub25DaGFuZ2Uob3duZWRDYWxsYmFjayh0aGlzLCBmbiksIHsgc2lnbmFsOiB0aGlzLiRhYm9ydENvbnRyb2xsZXIuc2lnbmFsIH0pO1xuICB9XG5cbiAgLyoqXG4gICAqIENyZWF0ZXMgYSBjb21wdXRlZCBzaWduYWwgdGllZCB0byB0aGUgY29tcG9uZW50J3MgbGlmZWN5Y2xlLlxuICAgKiBUaGUgaW50ZXJuYWwgZWZmZWN0IGlzIGF1dG9tYXRpY2FsbHkgY2xlYW5lZCB1cCB3aGVuIHRoZSBjb21wb25lbnQgaXMgZGVzdHJveWVkLlxuICAgKi9cbiAgY29tcHV0ZWQ8VD4oZm46ICgpID0+IFQpOiBTaWduYWw8VD4ge1xuICAgIHJldHVybiByYXdDb21wdXRlZCgoKSA9PiB7XG4gICAgICB0cnkgeyByZXR1cm4gZm4oKTsgfVxuICAgICAgY2F0Y2ggKGVycm9yKSB7XG4gICAgICAgIGlmIChmYWlsdXJlcyAmJiAhZmFpbHVyZXMuaGFzKGVycm9yKSkgZmFpbHVyZXMuc2V0KGVycm9yLCB0aGlzKTtcbiAgICAgICAgdGhyb3cgZXJyb3I7XG4gICAgICB9XG4gICAgfSwgbGlmZXRpbWUodGhpcykpO1xuICB9XG5cbiAgcmVzb3VyY2U8VD4obG9hZDogKGFib3J0OiBBYm9ydFNpZ25hbCkgPT4gUHJvbWlzZUxpa2U8VD4gfCBUKSB7XG4gICAgcmV0dXJuIGNyZWF0ZVJlc291cmNlKGxvYWQsIGxpZmV0aW1lKHRoaXMpLCB0aGlzKTtcbiAgfVxuXG4gIG9uTW91bnQoKSB7IH1cbiAgb25SZW5kZXIoKSB7IH1cbiAgb25DaGFuZ2VzKCkgeyB9XG4gIG9uRGVzdHJveSgpIHsgfVxuICBvbkVycm9yPyhlcnJvcjogRXJyb3IsIHBoYXNlOiBzdHJpbmcpOiB2b2lkO1xuXG4gIHJlbmRlcigpIHtcbiAgICB0aGlzLiRyZW5kZXI/LigpO1xuICB9XG59XG5cbmV4cG9ydCB0eXBlIEthc3BlckVudGl0eSA9IENvbXBvbmVudCB8IFJlY29yZDxzdHJpbmcsIGFueT4gfCBudWxsIHwgdW5kZWZpbmVkO1xuXG5leHBvcnQgdHlwZSBDb21wb25lbnRDbGFzcyA9IHsgbmV3KGFyZ3M/OiBDb21wb25lbnRBcmdzPGFueT4pOiBDb21wb25lbnQgfTtcbmV4cG9ydCBpbnRlcmZhY2UgQ29tcG9uZW50UmVnaXN0cnkge1xuICBbdGFnTmFtZTogc3RyaW5nXToge1xuICAgIGNvbXBvbmVudDogQ29tcG9uZW50Q2xhc3MgfCAoKCkgPT4gUHJvbWlzZTxDb21wb25lbnRDbGFzcz4pO1xuICAgIG5vZGVzPzogS05vZGVbXTtcbiAgICBsYXp5PzogYm9vbGVhbjtcbiAgICBmYWxsYmFjaz86IENvbXBvbmVudENsYXNzO1xuICB9O1xufVxuIiwiaW1wb3J0IHsgVG9rZW4sIFRva2VuVHlwZSB9IGZyb20gJy4vdG9rZW4nO1xuXG5leHBvcnQgYWJzdHJhY3QgY2xhc3MgRXhwciB7XG4gIHB1YmxpYyByZXN1bHQ6IGFueTtcbiAgcHVibGljIGxpbmU6IG51bWJlcjtcbiAgLy8gdHNsaW50OmRpc2FibGUtbmV4dC1saW5lXG4gIGNvbnN0cnVjdG9yKCkgeyB9XG4gIHB1YmxpYyBhYnN0cmFjdCBhY2NlcHQ8Uj4odmlzaXRvcjogRXhwclZpc2l0b3I8Uj4pOiBSO1xufVxuXG4vLyB0c2xpbnQ6ZGlzYWJsZS1uZXh0LWxpbmVcbmV4cG9ydCBpbnRlcmZhY2UgRXhwclZpc2l0b3I8Uj4ge1xuICAgIHZpc2l0QXJyb3dGdW5jdGlvbkV4cHIoZXhwcjogQXJyb3dGdW5jdGlvbik6IFI7XG4gICAgdmlzaXRBc3NpZ25FeHByKGV4cHI6IEFzc2lnbik6IFI7XG4gICAgdmlzaXRCaW5hcnlFeHByKGV4cHI6IEJpbmFyeSk6IFI7XG4gICAgdmlzaXRDYWxsRXhwcihleHByOiBDYWxsKTogUjtcbiAgICB2aXNpdERlYnVnRXhwcihleHByOiBEZWJ1Zyk6IFI7XG4gICAgdmlzaXREaWN0aW9uYXJ5RXhwcihleHByOiBEaWN0aW9uYXJ5KTogUjtcbiAgICB2aXNpdEVhY2hFeHByKGV4cHI6IEVhY2gpOiBSO1xuICAgIHZpc2l0R2V0RXhwcihleHByOiBHZXQpOiBSO1xuICAgIHZpc2l0R3JvdXBpbmdFeHByKGV4cHI6IEdyb3VwaW5nKTogUjtcbiAgICB2aXNpdEtleUV4cHIoZXhwcjogS2V5KTogUjtcbiAgICB2aXNpdExvZ2ljYWxFeHByKGV4cHI6IExvZ2ljYWwpOiBSO1xuICAgIHZpc2l0TGlzdEV4cHIoZXhwcjogTGlzdCk6IFI7XG4gICAgdmlzaXRMaXRlcmFsRXhwcihleHByOiBMaXRlcmFsKTogUjtcbiAgICB2aXNpdE5ld0V4cHIoZXhwcjogTmV3KTogUjtcbiAgICB2aXNpdE51bGxDb2FsZXNjaW5nRXhwcihleHByOiBOdWxsQ29hbGVzY2luZyk6IFI7XG4gICAgdmlzaXRQb3N0Zml4RXhwcihleHByOiBQb3N0Zml4KTogUjtcbiAgICB2aXNpdFNldEV4cHIoZXhwcjogU2V0KTogUjtcbiAgICB2aXNpdFBpcGVsaW5lRXhwcihleHByOiBQaXBlbGluZSk6IFI7XG4gICAgdmlzaXRTcHJlYWRFeHByKGV4cHI6IFNwcmVhZCk6IFI7XG4gICAgdmlzaXRUZW1wbGF0ZUV4cHIoZXhwcjogVGVtcGxhdGUpOiBSO1xuICAgIHZpc2l0VGVybmFyeUV4cHIoZXhwcjogVGVybmFyeSk6IFI7XG4gICAgdmlzaXRUeXBlb2ZFeHByKGV4cHI6IFR5cGVvZik6IFI7XG4gICAgdmlzaXRVbmFyeUV4cHIoZXhwcjogVW5hcnkpOiBSO1xuICAgIHZpc2l0VmFyaWFibGVFeHByKGV4cHI6IFZhcmlhYmxlKTogUjtcbiAgICB2aXNpdFZvaWRFeHByKGV4cHI6IFZvaWQpOiBSO1xufVxuXG5leHBvcnQgY2xhc3MgQXJyb3dGdW5jdGlvbiBleHRlbmRzIEV4cHIge1xuICAgIHB1YmxpYyBwYXJhbXM6IFRva2VuW107XG4gICAgcHVibGljIGJvZHk6IEV4cHI7XG5cbiAgICBjb25zdHJ1Y3RvcihwYXJhbXM6IFRva2VuW10sIGJvZHk6IEV4cHIsIGxpbmU6IG51bWJlcikge1xuICAgICAgICBzdXBlcigpO1xuICAgICAgICB0aGlzLnBhcmFtcyA9IHBhcmFtcztcbiAgICAgICAgdGhpcy5ib2R5ID0gYm9keTtcbiAgICAgICAgdGhpcy5saW5lID0gbGluZTtcbiAgICB9XG5cbiAgcHVibGljIGFjY2VwdDxSPih2aXNpdG9yOiBFeHByVmlzaXRvcjxSPik6IFIge1xuICAgICAgcmV0dXJuIHZpc2l0b3IudmlzaXRBcnJvd0Z1bmN0aW9uRXhwcih0aGlzKTtcbiAgfVxuXG4gIHB1YmxpYyB0b1N0cmluZygpOiBzdHJpbmcge1xuICAgICAgcmV0dXJuICdFeHByLkFycm93RnVuY3Rpb24nO1xuICB9XG59XG5cbmV4cG9ydCBjbGFzcyBBc3NpZ24gZXh0ZW5kcyBFeHByIHtcbiAgICBwdWJsaWMgbmFtZTogVG9rZW47XG4gICAgcHVibGljIHZhbHVlOiBFeHByO1xuXG4gICAgY29uc3RydWN0b3IobmFtZTogVG9rZW4sIHZhbHVlOiBFeHByLCBsaW5lOiBudW1iZXIpIHtcbiAgICAgICAgc3VwZXIoKTtcbiAgICAgICAgdGhpcy5uYW1lID0gbmFtZTtcbiAgICAgICAgdGhpcy52YWx1ZSA9IHZhbHVlO1xuICAgICAgICB0aGlzLmxpbmUgPSBsaW5lO1xuICAgIH1cblxuICBwdWJsaWMgYWNjZXB0PFI+KHZpc2l0b3I6IEV4cHJWaXNpdG9yPFI+KTogUiB7XG4gICAgICByZXR1cm4gdmlzaXRvci52aXNpdEFzc2lnbkV4cHIodGhpcyk7XG4gIH1cblxuICBwdWJsaWMgdG9TdHJpbmcoKTogc3RyaW5nIHtcbiAgICAgIHJldHVybiAnRXhwci5Bc3NpZ24nO1xuICB9XG59XG5cbmV4cG9ydCBjbGFzcyBCaW5hcnkgZXh0ZW5kcyBFeHByIHtcbiAgICBwdWJsaWMgbGVmdDogRXhwcjtcbiAgICBwdWJsaWMgb3BlcmF0b3I6IFRva2VuO1xuICAgIHB1YmxpYyByaWdodDogRXhwcjtcblxuICAgIGNvbnN0cnVjdG9yKGxlZnQ6IEV4cHIsIG9wZXJhdG9yOiBUb2tlbiwgcmlnaHQ6IEV4cHIsIGxpbmU6IG51bWJlcikge1xuICAgICAgICBzdXBlcigpO1xuICAgICAgICB0aGlzLmxlZnQgPSBsZWZ0O1xuICAgICAgICB0aGlzLm9wZXJhdG9yID0gb3BlcmF0b3I7XG4gICAgICAgIHRoaXMucmlnaHQgPSByaWdodDtcbiAgICAgICAgdGhpcy5saW5lID0gbGluZTtcbiAgICB9XG5cbiAgcHVibGljIGFjY2VwdDxSPih2aXNpdG9yOiBFeHByVmlzaXRvcjxSPik6IFIge1xuICAgICAgcmV0dXJuIHZpc2l0b3IudmlzaXRCaW5hcnlFeHByKHRoaXMpO1xuICB9XG5cbiAgcHVibGljIHRvU3RyaW5nKCk6IHN0cmluZyB7XG4gICAgICByZXR1cm4gJ0V4cHIuQmluYXJ5JztcbiAgfVxufVxuXG5leHBvcnQgY2xhc3MgQ2FsbCBleHRlbmRzIEV4cHIge1xuICAgIHB1YmxpYyBjYWxsZWU6IEV4cHI7XG4gICAgcHVibGljIHBhcmVuOiBUb2tlbjtcbiAgICBwdWJsaWMgYXJnczogRXhwcltdO1xuICAgIHB1YmxpYyBvcHRpb25hbDogYm9vbGVhbjtcblxuICAgIGNvbnN0cnVjdG9yKGNhbGxlZTogRXhwciwgcGFyZW46IFRva2VuLCBhcmdzOiBFeHByW10sIGxpbmU6IG51bWJlciwgb3B0aW9uYWwgPSBmYWxzZSkge1xuICAgICAgICBzdXBlcigpO1xuICAgICAgICB0aGlzLmNhbGxlZSA9IGNhbGxlZTtcbiAgICAgICAgdGhpcy5wYXJlbiA9IHBhcmVuO1xuICAgICAgICB0aGlzLmFyZ3MgPSBhcmdzO1xuICAgICAgICB0aGlzLmxpbmUgPSBsaW5lO1xuICAgICAgICB0aGlzLm9wdGlvbmFsID0gb3B0aW9uYWw7XG4gICAgfVxuXG4gIHB1YmxpYyBhY2NlcHQ8Uj4odmlzaXRvcjogRXhwclZpc2l0b3I8Uj4pOiBSIHtcbiAgICAgIHJldHVybiB2aXNpdG9yLnZpc2l0Q2FsbEV4cHIodGhpcyk7XG4gIH1cblxuICBwdWJsaWMgdG9TdHJpbmcoKTogc3RyaW5nIHtcbiAgICAgIHJldHVybiAnRXhwci5DYWxsJztcbiAgfVxufVxuXG5leHBvcnQgY2xhc3MgRGVidWcgZXh0ZW5kcyBFeHByIHtcbiAgICBwdWJsaWMgdmFsdWU6IEV4cHI7XG5cbiAgICBjb25zdHJ1Y3Rvcih2YWx1ZTogRXhwciwgbGluZTogbnVtYmVyKSB7XG4gICAgICAgIHN1cGVyKCk7XG4gICAgICAgIHRoaXMudmFsdWUgPSB2YWx1ZTtcbiAgICAgICAgdGhpcy5saW5lID0gbGluZTtcbiAgICB9XG5cbiAgcHVibGljIGFjY2VwdDxSPih2aXNpdG9yOiBFeHByVmlzaXRvcjxSPik6IFIge1xuICAgICAgcmV0dXJuIHZpc2l0b3IudmlzaXREZWJ1Z0V4cHIodGhpcyk7XG4gIH1cblxuICBwdWJsaWMgdG9TdHJpbmcoKTogc3RyaW5nIHtcbiAgICAgIHJldHVybiAnRXhwci5EZWJ1Zyc7XG4gIH1cbn1cblxuZXhwb3J0IGNsYXNzIERpY3Rpb25hcnkgZXh0ZW5kcyBFeHByIHtcbiAgICBwdWJsaWMgcHJvcGVydGllczogRXhwcltdO1xuXG4gICAgY29uc3RydWN0b3IocHJvcGVydGllczogRXhwcltdLCBsaW5lOiBudW1iZXIpIHtcbiAgICAgICAgc3VwZXIoKTtcbiAgICAgICAgdGhpcy5wcm9wZXJ0aWVzID0gcHJvcGVydGllcztcbiAgICAgICAgdGhpcy5saW5lID0gbGluZTtcbiAgICB9XG5cbiAgcHVibGljIGFjY2VwdDxSPih2aXNpdG9yOiBFeHByVmlzaXRvcjxSPik6IFIge1xuICAgICAgcmV0dXJuIHZpc2l0b3IudmlzaXREaWN0aW9uYXJ5RXhwcih0aGlzKTtcbiAgfVxuXG4gIHB1YmxpYyB0b1N0cmluZygpOiBzdHJpbmcge1xuICAgICAgcmV0dXJuICdFeHByLkRpY3Rpb25hcnknO1xuICB9XG59XG5cbmV4cG9ydCBjbGFzcyBFYWNoIGV4dGVuZHMgRXhwciB7XG4gICAgcHVibGljIG5hbWU6IFRva2VuO1xuICAgIHB1YmxpYyBrZXk6IFRva2VuO1xuICAgIHB1YmxpYyBpdGVyYWJsZTogRXhwcjtcblxuICAgIGNvbnN0cnVjdG9yKG5hbWU6IFRva2VuLCBrZXk6IFRva2VuLCBpdGVyYWJsZTogRXhwciwgbGluZTogbnVtYmVyKSB7XG4gICAgICAgIHN1cGVyKCk7XG4gICAgICAgIHRoaXMubmFtZSA9IG5hbWU7XG4gICAgICAgIHRoaXMua2V5ID0ga2V5O1xuICAgICAgICB0aGlzLml0ZXJhYmxlID0gaXRlcmFibGU7XG4gICAgICAgIHRoaXMubGluZSA9IGxpbmU7XG4gICAgfVxuXG4gIHB1YmxpYyBhY2NlcHQ8Uj4odmlzaXRvcjogRXhwclZpc2l0b3I8Uj4pOiBSIHtcbiAgICAgIHJldHVybiB2aXNpdG9yLnZpc2l0RWFjaEV4cHIodGhpcyk7XG4gIH1cblxuICBwdWJsaWMgdG9TdHJpbmcoKTogc3RyaW5nIHtcbiAgICAgIHJldHVybiAnRXhwci5FYWNoJztcbiAgfVxufVxuXG5leHBvcnQgY2xhc3MgR2V0IGV4dGVuZHMgRXhwciB7XG4gICAgcHVibGljIGVudGl0eTogRXhwcjtcbiAgICBwdWJsaWMga2V5OiBFeHByO1xuICAgIHB1YmxpYyB0eXBlOiBUb2tlblR5cGU7XG5cbiAgICBjb25zdHJ1Y3RvcihlbnRpdHk6IEV4cHIsIGtleTogRXhwciwgdHlwZTogVG9rZW5UeXBlLCBsaW5lOiBudW1iZXIpIHtcbiAgICAgICAgc3VwZXIoKTtcbiAgICAgICAgdGhpcy5lbnRpdHkgPSBlbnRpdHk7XG4gICAgICAgIHRoaXMua2V5ID0ga2V5O1xuICAgICAgICB0aGlzLnR5cGUgPSB0eXBlO1xuICAgICAgICB0aGlzLmxpbmUgPSBsaW5lO1xuICAgIH1cblxuICBwdWJsaWMgYWNjZXB0PFI+KHZpc2l0b3I6IEV4cHJWaXNpdG9yPFI+KTogUiB7XG4gICAgICByZXR1cm4gdmlzaXRvci52aXNpdEdldEV4cHIodGhpcyk7XG4gIH1cblxuICBwdWJsaWMgdG9TdHJpbmcoKTogc3RyaW5nIHtcbiAgICAgIHJldHVybiAnRXhwci5HZXQnO1xuICB9XG59XG5cbmV4cG9ydCBjbGFzcyBHcm91cGluZyBleHRlbmRzIEV4cHIge1xuICAgIHB1YmxpYyBleHByZXNzaW9uOiBFeHByO1xuXG4gICAgY29uc3RydWN0b3IoZXhwcmVzc2lvbjogRXhwciwgbGluZTogbnVtYmVyKSB7XG4gICAgICAgIHN1cGVyKCk7XG4gICAgICAgIHRoaXMuZXhwcmVzc2lvbiA9IGV4cHJlc3Npb247XG4gICAgICAgIHRoaXMubGluZSA9IGxpbmU7XG4gICAgfVxuXG4gIHB1YmxpYyBhY2NlcHQ8Uj4odmlzaXRvcjogRXhwclZpc2l0b3I8Uj4pOiBSIHtcbiAgICAgIHJldHVybiB2aXNpdG9yLnZpc2l0R3JvdXBpbmdFeHByKHRoaXMpO1xuICB9XG5cbiAgcHVibGljIHRvU3RyaW5nKCk6IHN0cmluZyB7XG4gICAgICByZXR1cm4gJ0V4cHIuR3JvdXBpbmcnO1xuICB9XG59XG5cbmV4cG9ydCBjbGFzcyBLZXkgZXh0ZW5kcyBFeHByIHtcbiAgICBwdWJsaWMgbmFtZTogVG9rZW47XG5cbiAgICBjb25zdHJ1Y3RvcihuYW1lOiBUb2tlbiwgbGluZTogbnVtYmVyKSB7XG4gICAgICAgIHN1cGVyKCk7XG4gICAgICAgIHRoaXMubmFtZSA9IG5hbWU7XG4gICAgICAgIHRoaXMubGluZSA9IGxpbmU7XG4gICAgfVxuXG4gIHB1YmxpYyBhY2NlcHQ8Uj4odmlzaXRvcjogRXhwclZpc2l0b3I8Uj4pOiBSIHtcbiAgICAgIHJldHVybiB2aXNpdG9yLnZpc2l0S2V5RXhwcih0aGlzKTtcbiAgfVxuXG4gIHB1YmxpYyB0b1N0cmluZygpOiBzdHJpbmcge1xuICAgICAgcmV0dXJuICdFeHByLktleSc7XG4gIH1cbn1cblxuZXhwb3J0IGNsYXNzIExvZ2ljYWwgZXh0ZW5kcyBFeHByIHtcbiAgICBwdWJsaWMgbGVmdDogRXhwcjtcbiAgICBwdWJsaWMgb3BlcmF0b3I6IFRva2VuO1xuICAgIHB1YmxpYyByaWdodDogRXhwcjtcblxuICAgIGNvbnN0cnVjdG9yKGxlZnQ6IEV4cHIsIG9wZXJhdG9yOiBUb2tlbiwgcmlnaHQ6IEV4cHIsIGxpbmU6IG51bWJlcikge1xuICAgICAgICBzdXBlcigpO1xuICAgICAgICB0aGlzLmxlZnQgPSBsZWZ0O1xuICAgICAgICB0aGlzLm9wZXJhdG9yID0gb3BlcmF0b3I7XG4gICAgICAgIHRoaXMucmlnaHQgPSByaWdodDtcbiAgICAgICAgdGhpcy5saW5lID0gbGluZTtcbiAgICB9XG5cbiAgcHVibGljIGFjY2VwdDxSPih2aXNpdG9yOiBFeHByVmlzaXRvcjxSPik6IFIge1xuICAgICAgcmV0dXJuIHZpc2l0b3IudmlzaXRMb2dpY2FsRXhwcih0aGlzKTtcbiAgfVxuXG4gIHB1YmxpYyB0b1N0cmluZygpOiBzdHJpbmcge1xuICAgICAgcmV0dXJuICdFeHByLkxvZ2ljYWwnO1xuICB9XG59XG5cbmV4cG9ydCBjbGFzcyBMaXN0IGV4dGVuZHMgRXhwciB7XG4gICAgcHVibGljIHZhbHVlOiBFeHByW107XG5cbiAgICBjb25zdHJ1Y3Rvcih2YWx1ZTogRXhwcltdLCBsaW5lOiBudW1iZXIpIHtcbiAgICAgICAgc3VwZXIoKTtcbiAgICAgICAgdGhpcy52YWx1ZSA9IHZhbHVlO1xuICAgICAgICB0aGlzLmxpbmUgPSBsaW5lO1xuICAgIH1cblxuICBwdWJsaWMgYWNjZXB0PFI+KHZpc2l0b3I6IEV4cHJWaXNpdG9yPFI+KTogUiB7XG4gICAgICByZXR1cm4gdmlzaXRvci52aXNpdExpc3RFeHByKHRoaXMpO1xuICB9XG5cbiAgcHVibGljIHRvU3RyaW5nKCk6IHN0cmluZyB7XG4gICAgICByZXR1cm4gJ0V4cHIuTGlzdCc7XG4gIH1cbn1cblxuZXhwb3J0IGNsYXNzIExpdGVyYWwgZXh0ZW5kcyBFeHByIHtcbiAgICBwdWJsaWMgdmFsdWU6IGFueTtcblxuICAgIGNvbnN0cnVjdG9yKHZhbHVlOiBhbnksIGxpbmU6IG51bWJlcikge1xuICAgICAgICBzdXBlcigpO1xuICAgICAgICB0aGlzLnZhbHVlID0gdmFsdWU7XG4gICAgICAgIHRoaXMubGluZSA9IGxpbmU7XG4gICAgfVxuXG4gIHB1YmxpYyBhY2NlcHQ8Uj4odmlzaXRvcjogRXhwclZpc2l0b3I8Uj4pOiBSIHtcbiAgICAgIHJldHVybiB2aXNpdG9yLnZpc2l0TGl0ZXJhbEV4cHIodGhpcyk7XG4gIH1cblxuICBwdWJsaWMgdG9TdHJpbmcoKTogc3RyaW5nIHtcbiAgICAgIHJldHVybiAnRXhwci5MaXRlcmFsJztcbiAgfVxufVxuXG5leHBvcnQgY2xhc3MgTmV3IGV4dGVuZHMgRXhwciB7XG4gICAgcHVibGljIGNsYXp6OiBFeHByO1xuICAgIHB1YmxpYyBhcmdzOiBFeHByW107XG5cbiAgICBjb25zdHJ1Y3RvcihjbGF6ejogRXhwciwgYXJnczogRXhwcltdLCBsaW5lOiBudW1iZXIpIHtcbiAgICAgICAgc3VwZXIoKTtcbiAgICAgICAgdGhpcy5jbGF6eiA9IGNsYXp6O1xuICAgICAgICB0aGlzLmFyZ3MgPSBhcmdzO1xuICAgICAgICB0aGlzLmxpbmUgPSBsaW5lO1xuICAgIH1cblxuICBwdWJsaWMgYWNjZXB0PFI+KHZpc2l0b3I6IEV4cHJWaXNpdG9yPFI+KTogUiB7XG4gICAgICByZXR1cm4gdmlzaXRvci52aXNpdE5ld0V4cHIodGhpcyk7XG4gIH1cblxuICBwdWJsaWMgdG9TdHJpbmcoKTogc3RyaW5nIHtcbiAgICAgIHJldHVybiAnRXhwci5OZXcnO1xuICB9XG59XG5cbmV4cG9ydCBjbGFzcyBOdWxsQ29hbGVzY2luZyBleHRlbmRzIEV4cHIge1xuICAgIHB1YmxpYyBsZWZ0OiBFeHByO1xuICAgIHB1YmxpYyByaWdodDogRXhwcjtcblxuICAgIGNvbnN0cnVjdG9yKGxlZnQ6IEV4cHIsIHJpZ2h0OiBFeHByLCBsaW5lOiBudW1iZXIpIHtcbiAgICAgICAgc3VwZXIoKTtcbiAgICAgICAgdGhpcy5sZWZ0ID0gbGVmdDtcbiAgICAgICAgdGhpcy5yaWdodCA9IHJpZ2h0O1xuICAgICAgICB0aGlzLmxpbmUgPSBsaW5lO1xuICAgIH1cblxuICBwdWJsaWMgYWNjZXB0PFI+KHZpc2l0b3I6IEV4cHJWaXNpdG9yPFI+KTogUiB7XG4gICAgICByZXR1cm4gdmlzaXRvci52aXNpdE51bGxDb2FsZXNjaW5nRXhwcih0aGlzKTtcbiAgfVxuXG4gIHB1YmxpYyB0b1N0cmluZygpOiBzdHJpbmcge1xuICAgICAgcmV0dXJuICdFeHByLk51bGxDb2FsZXNjaW5nJztcbiAgfVxufVxuXG5leHBvcnQgY2xhc3MgUG9zdGZpeCBleHRlbmRzIEV4cHIge1xuICAgIHB1YmxpYyBlbnRpdHk6IEV4cHI7XG4gICAgcHVibGljIGluY3JlbWVudDogbnVtYmVyO1xuXG4gICAgY29uc3RydWN0b3IoZW50aXR5OiBFeHByLCBpbmNyZW1lbnQ6IG51bWJlciwgbGluZTogbnVtYmVyKSB7XG4gICAgICAgIHN1cGVyKCk7XG4gICAgICAgIHRoaXMuZW50aXR5ID0gZW50aXR5O1xuICAgICAgICB0aGlzLmluY3JlbWVudCA9IGluY3JlbWVudDtcbiAgICAgICAgdGhpcy5saW5lID0gbGluZTtcbiAgICB9XG5cbiAgcHVibGljIGFjY2VwdDxSPih2aXNpdG9yOiBFeHByVmlzaXRvcjxSPik6IFIge1xuICAgICAgcmV0dXJuIHZpc2l0b3IudmlzaXRQb3N0Zml4RXhwcih0aGlzKTtcbiAgfVxuXG4gIHB1YmxpYyB0b1N0cmluZygpOiBzdHJpbmcge1xuICAgICAgcmV0dXJuICdFeHByLlBvc3RmaXgnO1xuICB9XG59XG5cbmV4cG9ydCBjbGFzcyBTZXQgZXh0ZW5kcyBFeHByIHtcbiAgICBwdWJsaWMgZW50aXR5OiBFeHByO1xuICAgIHB1YmxpYyBrZXk6IEV4cHI7XG4gICAgcHVibGljIHZhbHVlOiBFeHByO1xuXG4gICAgY29uc3RydWN0b3IoZW50aXR5OiBFeHByLCBrZXk6IEV4cHIsIHZhbHVlOiBFeHByLCBsaW5lOiBudW1iZXIpIHtcbiAgICAgICAgc3VwZXIoKTtcbiAgICAgICAgdGhpcy5lbnRpdHkgPSBlbnRpdHk7XG4gICAgICAgIHRoaXMua2V5ID0ga2V5O1xuICAgICAgICB0aGlzLnZhbHVlID0gdmFsdWU7XG4gICAgICAgIHRoaXMubGluZSA9IGxpbmU7XG4gICAgfVxuXG4gIHB1YmxpYyBhY2NlcHQ8Uj4odmlzaXRvcjogRXhwclZpc2l0b3I8Uj4pOiBSIHtcbiAgICAgIHJldHVybiB2aXNpdG9yLnZpc2l0U2V0RXhwcih0aGlzKTtcbiAgfVxuXG4gIHB1YmxpYyB0b1N0cmluZygpOiBzdHJpbmcge1xuICAgICAgcmV0dXJuICdFeHByLlNldCc7XG4gIH1cbn1cblxuZXhwb3J0IGNsYXNzIFBpcGVsaW5lIGV4dGVuZHMgRXhwciB7XG4gICAgcHVibGljIGxlZnQ6IEV4cHI7XG4gICAgcHVibGljIHJpZ2h0OiBFeHByO1xuXG4gICAgY29uc3RydWN0b3IobGVmdDogRXhwciwgcmlnaHQ6IEV4cHIsIGxpbmU6IG51bWJlcikge1xuICAgICAgICBzdXBlcigpO1xuICAgICAgICB0aGlzLmxlZnQgPSBsZWZ0O1xuICAgICAgICB0aGlzLnJpZ2h0ID0gcmlnaHQ7XG4gICAgICAgIHRoaXMubGluZSA9IGxpbmU7XG4gICAgfVxuXG4gIHB1YmxpYyBhY2NlcHQ8Uj4odmlzaXRvcjogRXhwclZpc2l0b3I8Uj4pOiBSIHtcbiAgICAgIHJldHVybiB2aXNpdG9yLnZpc2l0UGlwZWxpbmVFeHByKHRoaXMpO1xuICB9XG5cbiAgcHVibGljIHRvU3RyaW5nKCk6IHN0cmluZyB7XG4gICAgICByZXR1cm4gJ0V4cHIuUGlwZWxpbmUnO1xuICB9XG59XG5cbmV4cG9ydCBjbGFzcyBTcHJlYWQgZXh0ZW5kcyBFeHByIHtcbiAgICBwdWJsaWMgdmFsdWU6IEV4cHI7XG5cbiAgICBjb25zdHJ1Y3Rvcih2YWx1ZTogRXhwciwgbGluZTogbnVtYmVyKSB7XG4gICAgICAgIHN1cGVyKCk7XG4gICAgICAgIHRoaXMudmFsdWUgPSB2YWx1ZTtcbiAgICAgICAgdGhpcy5saW5lID0gbGluZTtcbiAgICB9XG5cbiAgcHVibGljIGFjY2VwdDxSPih2aXNpdG9yOiBFeHByVmlzaXRvcjxSPik6IFIge1xuICAgICAgcmV0dXJuIHZpc2l0b3IudmlzaXRTcHJlYWRFeHByKHRoaXMpO1xuICB9XG5cbiAgcHVibGljIHRvU3RyaW5nKCk6IHN0cmluZyB7XG4gICAgICByZXR1cm4gJ0V4cHIuU3ByZWFkJztcbiAgfVxufVxuXG5leHBvcnQgY2xhc3MgVGVtcGxhdGUgZXh0ZW5kcyBFeHByIHtcbiAgICBwdWJsaWMgdmFsdWU6IHN0cmluZztcblxuICAgIGNvbnN0cnVjdG9yKHZhbHVlOiBzdHJpbmcsIGxpbmU6IG51bWJlcikge1xuICAgICAgICBzdXBlcigpO1xuICAgICAgICB0aGlzLnZhbHVlID0gdmFsdWU7XG4gICAgICAgIHRoaXMubGluZSA9IGxpbmU7XG4gICAgfVxuXG4gIHB1YmxpYyBhY2NlcHQ8Uj4odmlzaXRvcjogRXhwclZpc2l0b3I8Uj4pOiBSIHtcbiAgICAgIHJldHVybiB2aXNpdG9yLnZpc2l0VGVtcGxhdGVFeHByKHRoaXMpO1xuICB9XG5cbiAgcHVibGljIHRvU3RyaW5nKCk6IHN0cmluZyB7XG4gICAgICByZXR1cm4gJ0V4cHIuVGVtcGxhdGUnO1xuICB9XG59XG5cbmV4cG9ydCBjbGFzcyBUZXJuYXJ5IGV4dGVuZHMgRXhwciB7XG4gICAgcHVibGljIGNvbmRpdGlvbjogRXhwcjtcbiAgICBwdWJsaWMgdGhlbkV4cHI6IEV4cHI7XG4gICAgcHVibGljIGVsc2VFeHByOiBFeHByO1xuXG4gICAgY29uc3RydWN0b3IoY29uZGl0aW9uOiBFeHByLCB0aGVuRXhwcjogRXhwciwgZWxzZUV4cHI6IEV4cHIsIGxpbmU6IG51bWJlcikge1xuICAgICAgICBzdXBlcigpO1xuICAgICAgICB0aGlzLmNvbmRpdGlvbiA9IGNvbmRpdGlvbjtcbiAgICAgICAgdGhpcy50aGVuRXhwciA9IHRoZW5FeHByO1xuICAgICAgICB0aGlzLmVsc2VFeHByID0gZWxzZUV4cHI7XG4gICAgICAgIHRoaXMubGluZSA9IGxpbmU7XG4gICAgfVxuXG4gIHB1YmxpYyBhY2NlcHQ8Uj4odmlzaXRvcjogRXhwclZpc2l0b3I8Uj4pOiBSIHtcbiAgICAgIHJldHVybiB2aXNpdG9yLnZpc2l0VGVybmFyeUV4cHIodGhpcyk7XG4gIH1cblxuICBwdWJsaWMgdG9TdHJpbmcoKTogc3RyaW5nIHtcbiAgICAgIHJldHVybiAnRXhwci5UZXJuYXJ5JztcbiAgfVxufVxuXG5leHBvcnQgY2xhc3MgVHlwZW9mIGV4dGVuZHMgRXhwciB7XG4gICAgcHVibGljIHZhbHVlOiBFeHByO1xuXG4gICAgY29uc3RydWN0b3IodmFsdWU6IEV4cHIsIGxpbmU6IG51bWJlcikge1xuICAgICAgICBzdXBlcigpO1xuICAgICAgICB0aGlzLnZhbHVlID0gdmFsdWU7XG4gICAgICAgIHRoaXMubGluZSA9IGxpbmU7XG4gICAgfVxuXG4gIHB1YmxpYyBhY2NlcHQ8Uj4odmlzaXRvcjogRXhwclZpc2l0b3I8Uj4pOiBSIHtcbiAgICAgIHJldHVybiB2aXNpdG9yLnZpc2l0VHlwZW9mRXhwcih0aGlzKTtcbiAgfVxuXG4gIHB1YmxpYyB0b1N0cmluZygpOiBzdHJpbmcge1xuICAgICAgcmV0dXJuICdFeHByLlR5cGVvZic7XG4gIH1cbn1cblxuZXhwb3J0IGNsYXNzIFVuYXJ5IGV4dGVuZHMgRXhwciB7XG4gICAgcHVibGljIG9wZXJhdG9yOiBUb2tlbjtcbiAgICBwdWJsaWMgcmlnaHQ6IEV4cHI7XG5cbiAgICBjb25zdHJ1Y3RvcihvcGVyYXRvcjogVG9rZW4sIHJpZ2h0OiBFeHByLCBsaW5lOiBudW1iZXIpIHtcbiAgICAgICAgc3VwZXIoKTtcbiAgICAgICAgdGhpcy5vcGVyYXRvciA9IG9wZXJhdG9yO1xuICAgICAgICB0aGlzLnJpZ2h0ID0gcmlnaHQ7XG4gICAgICAgIHRoaXMubGluZSA9IGxpbmU7XG4gICAgfVxuXG4gIHB1YmxpYyBhY2NlcHQ8Uj4odmlzaXRvcjogRXhwclZpc2l0b3I8Uj4pOiBSIHtcbiAgICAgIHJldHVybiB2aXNpdG9yLnZpc2l0VW5hcnlFeHByKHRoaXMpO1xuICB9XG5cbiAgcHVibGljIHRvU3RyaW5nKCk6IHN0cmluZyB7XG4gICAgICByZXR1cm4gJ0V4cHIuVW5hcnknO1xuICB9XG59XG5cbmV4cG9ydCBjbGFzcyBWYXJpYWJsZSBleHRlbmRzIEV4cHIge1xuICAgIHB1YmxpYyBuYW1lOiBUb2tlbjtcblxuICAgIGNvbnN0cnVjdG9yKG5hbWU6IFRva2VuLCBsaW5lOiBudW1iZXIpIHtcbiAgICAgICAgc3VwZXIoKTtcbiAgICAgICAgdGhpcy5uYW1lID0gbmFtZTtcbiAgICAgICAgdGhpcy5saW5lID0gbGluZTtcbiAgICB9XG5cbiAgcHVibGljIGFjY2VwdDxSPih2aXNpdG9yOiBFeHByVmlzaXRvcjxSPik6IFIge1xuICAgICAgcmV0dXJuIHZpc2l0b3IudmlzaXRWYXJpYWJsZUV4cHIodGhpcyk7XG4gIH1cblxuICBwdWJsaWMgdG9TdHJpbmcoKTogc3RyaW5nIHtcbiAgICAgIHJldHVybiAnRXhwci5WYXJpYWJsZSc7XG4gIH1cbn1cblxuZXhwb3J0IGNsYXNzIFZvaWQgZXh0ZW5kcyBFeHByIHtcbiAgICBwdWJsaWMgdmFsdWU6IEV4cHI7XG5cbiAgICBjb25zdHJ1Y3Rvcih2YWx1ZTogRXhwciwgbGluZTogbnVtYmVyKSB7XG4gICAgICAgIHN1cGVyKCk7XG4gICAgICAgIHRoaXMudmFsdWUgPSB2YWx1ZTtcbiAgICAgICAgdGhpcy5saW5lID0gbGluZTtcbiAgICB9XG5cbiAgcHVibGljIGFjY2VwdDxSPih2aXNpdG9yOiBFeHByVmlzaXRvcjxSPik6IFIge1xuICAgICAgcmV0dXJuIHZpc2l0b3IudmlzaXRWb2lkRXhwcih0aGlzKTtcbiAgfVxuXG4gIHB1YmxpYyB0b1N0cmluZygpOiBzdHJpbmcge1xuICAgICAgcmV0dXJuICdFeHByLlZvaWQnO1xuICB9XG59XG5cbiIsIi8vIEFzc2lnbm1lbnQgaXMgd2Vha2VzdC4gQmluYXJ5IG9wZXJhdG9ycyBmb2xsb3cgaW4gaW5jcmVhc2luZyBwcmVjZWRlbmNlLlxuLy8gT3RoZXIgdG9rZW5zLCBpbmNsdWRpbmcgcGlwZWxpbmUsIHRlcm5hcnkgYW5kID8/LCBoYXZlIHRoZWlyIG93biBncmFtbWFyLlxuZXhwb3J0IGNvbnN0IEFTU0lHTk1FTlQgPSAxO1xuY29uc3QgTE9HSUNBTF9PUiA9IDI7XG5jb25zdCBMT0dJQ0FMX0FORCA9IDM7XG5jb25zdCBCSVRXSVNFX09SID0gNDtcbmNvbnN0IEJJVFdJU0VfWE9SID0gNTtcbmNvbnN0IEVRVUFMSVRZID0gNjtcbmNvbnN0IFJFTEFUSU9OQUwgPSA3O1xuY29uc3QgU0hJRlQgPSA4O1xuY29uc3QgQURESVRJVkUgPSA5O1xuY29uc3QgTVVMVElQTElDQVRJVkUgPSAxMDtcblxuLy8gRW50cmllcyBnaXZlIHRoZSBwdWJsaWMgdG9rZW4gbmFtZSwgb3B0aW9uYWwgcHJlY2VkZW5jZSBhbmQgb3BlcmF0b3Igc3BlbGxpbmdzLlxuLy8gT3JkZXIgZGVmaW5lcyB0aGUgbnVtZXJpYyBJRHMgZXhwb3NlZCBieSBTY2FubmVyLiBLZWVwIGtleXdvcmRzIGxhc3QuXG5leHBvcnQgY29uc3QgZGVmaW5pdGlvbnMgPSBbXG4gIC8vIFBhcnNlciBUb2tlbnNcbiAgW1wiRW9mXCJdLFxuICBbXCJQYW5pY1wiXSxcblxuICAvLyBTaW5nbGUgQ2hhcmFjdGVyIFRva2Vuc1xuICBbXCJBbXBlcnNhbmRcIiwgMCwgXCImXCJdLFxuICBbXCJBdFNpZ25cIl0sXG4gIFtcIkNhcmV0XCIsIEJJVFdJU0VfWE9SLCBcIl5cIl0sXG4gIFtcIkNvbW1hXCIsIDAsIFwiLFwiXSxcbiAgW1wiRG9sbGFyXCJdLFxuICBbXCJEb3RcIiwgMCwgXCIuXCJdLFxuICBbXCJIYXNoXCIsIDAsIFwiI1wiXSxcbiAgW1wiTGVmdEJyYWNlXCIsIDAsIFwie1wiXSxcbiAgW1wiTGVmdEJyYWNrZXRcIiwgMCwgXCJbXCJdLFxuICBbXCJMZWZ0UGFyZW5cIiwgMCwgXCIoXCJdLFxuICBbXCJQZXJjZW50XCIsIE1VTFRJUExJQ0FUSVZFLCBcIiVcIl0sXG4gIFtcIlBpcGVcIiwgQklUV0lTRV9PUiwgXCJ8XCJdLFxuICBbXCJSaWdodEJyYWNlXCIsIDAsIFwifVwiXSxcbiAgW1wiUmlnaHRCcmFja2V0XCIsIDAsIFwiXVwiXSxcbiAgW1wiUmlnaHRQYXJlblwiLCAwLCBcIilcIl0sXG4gIFtcIlNlbWljb2xvblwiLCAwLCBcIjtcIl0sXG4gIFtcIlNsYXNoXCIsIE1VTFRJUExJQ0FUSVZFLCBcIi9cIl0sXG4gIFtcIlN0YXJcIiwgTVVMVElQTElDQVRJVkUsIFwiKlwiXSxcblxuICAvLyBPcGVyYXRvcnMgYW5kIHRoZWlyIHByZWZpeGVzXG4gIFtcIkFycm93XCIsIDAsIFwiPT5cIiwgXCI6PVwiXSxcbiAgW1wiQmFuZ1wiLCAwLCBcIiFcIl0sXG4gIFtcIkJhbmdFcXVhbFwiLCBFUVVBTElUWSwgXCIhPVwiXSxcbiAgW1wiQmFuZ0VxdWFsRXF1YWxcIiwgRVFVQUxJVFksIFwiIT09XCJdLFxuICBbXCJDb2xvblwiLCAwLCBcIjpcIl0sXG4gIFtcIkVxdWFsXCIsIEFTU0lHTk1FTlQsIFwiPVwiXSxcbiAgW1wiRXF1YWxFcXVhbFwiLCBFUVVBTElUWSwgXCI9PVwiXSxcbiAgW1wiRXF1YWxFcXVhbEVxdWFsXCIsIEVRVUFMSVRZLCBcIj09PVwiXSxcbiAgW1wiR3JlYXRlclwiLCBSRUxBVElPTkFMLCBcIj5cIl0sXG4gIFtcIkdyZWF0ZXJFcXVhbFwiLCBSRUxBVElPTkFMLCBcIj49XCJdLFxuICBbXCJMZXNzXCIsIFJFTEFUSU9OQUwsIFwiPFwiXSxcbiAgW1wiTGVzc0VxdWFsXCIsIFJFTEFUSU9OQUwsIFwiPD1cIl0sXG4gIFtcIk1pbnVzXCIsIEFERElUSVZFLCBcIi1cIl0sXG4gIFtcIk1pbnVzRXF1YWxcIiwgQVNTSUdOTUVOVCwgXCItPVwiXSxcbiAgW1wiTWludXNNaW51c1wiLCAwLCBcIi0tXCJdLFxuICBbXCJQZXJjZW50RXF1YWxcIiwgQVNTSUdOTUVOVCwgXCIlPVwiXSxcbiAgW1wiUGx1c1wiLCBBRERJVElWRSwgXCIrXCJdLFxuICBbXCJQbHVzRXF1YWxcIiwgQVNTSUdOTUVOVCwgXCIrPVwiXSxcbiAgW1wiUGx1c1BsdXNcIiwgMCwgXCIrK1wiXSxcbiAgW1wiUXVlc3Rpb25cIiwgMCwgXCI/XCJdLFxuICBbXCJRdWVzdGlvbkRvdFwiLCAwLCBcIj8uXCJdLFxuICBbXCJRdWVzdGlvblF1ZXN0aW9uXCIsIDAsIFwiPz9cIl0sXG4gIFtcIlNsYXNoRXF1YWxcIiwgQVNTSUdOTUVOVCwgXCIvPVwiXSxcbiAgW1wiU3RhckVxdWFsXCIsIEFTU0lHTk1FTlQsIFwiKj1cIl0sXG4gIFtcIkRvdERvdFwiLCAwLCBcIi4uXCJdLFxuICBbXCJEb3REb3REb3RcIiwgMCwgXCIuLi5cIl0sXG4gIFtcIkxlc3NFcXVhbEdyZWF0ZXJcIiwgMCwgXCI8PT5cIl0sXG5cbiAgLy8gTGl0ZXJhbHNcbiAgW1wiSWRlbnRpZmllclwiXSxcbiAgW1wiVGVtcGxhdGVcIl0sXG4gIFtcIlN0cmluZ1wiXSxcbiAgW1wiTnVtYmVyXCJdLFxuXG4gIC8vIFNoaWZ0cywgcGlwZWxpbmUgYW5kIGJpdHdpc2UgY29tcGxlbWVudFxuICBbXCJMZWZ0U2hpZnRcIiwgU0hJRlQsIFwiPDxcIl0sXG4gIFtcIlJpZ2h0U2hpZnRcIiwgU0hJRlQsIFwiPj5cIl0sXG4gIFtcIlBpcGVsaW5lXCIsIDAsIFwifD5cIl0sXG4gIFtcIlRpbGRlXCIsIDAsIFwiflwiXSxcblxuICAvLyBLZXl3b3Jkc1xuICBbXCJBbmRcIiwgTE9HSUNBTF9BTkQsIFwiJiZcIl0sXG4gIFtcIkNvbnN0XCJdLFxuICBbXCJEZWJ1Z1wiXSxcbiAgW1wiRmFsc2VcIl0sXG4gIFtcIkluXCIsIFJFTEFUSU9OQUxdLFxuICBbXCJJbnN0YW5jZW9mXCIsIFJFTEFUSU9OQUxdLFxuICBbXCJOZXdcIl0sXG4gIFtcIk51bGxcIl0sXG4gIFtcIlVuZGVmaW5lZFwiXSxcbiAgW1wiT2ZcIl0sXG4gIFtcIk9yXCIsIExPR0lDQUxfT1IsIFwifHxcIl0sXG4gIFtcIlRydWVcIl0sXG4gIFtcIlR5cGVvZlwiXSxcbiAgW1wiVm9pZFwiXSxcbiAgW1wiV2l0aFwiXSxcbl0gYXMgY29uc3Qgc2F0aXNmaWVzIHJlYWRvbmx5IChyZWFkb25seSBbbmFtZTogc3RyaW5nLCByYW5rPzogbnVtYmVyLCAuLi5zeW1ib2xzOiBzdHJpbmdbXV0pW107XG5cbmV4cG9ydCBmdW5jdGlvbiBwcmVjZWRlbmNlKHR5cGU6IFRva2VuVHlwZSkge1xuICByZXR1cm4gZGVmaW5pdGlvbnNbdHlwZV0/LlsxXSA/PyAwO1xufVxuXG50eXBlIEluZGV4ID0gRXh0cmFjdDxrZXlvZiB0eXBlb2YgZGVmaW5pdGlvbnMsIGAke251bWJlcn1gPjtcbnR5cGUgVG9rZW5JZHMgPSB7XG4gIFtJIGluIEluZGV4IGFzIHR5cGVvZiBkZWZpbml0aW9uc1tJXVswXV06IEkgZXh0ZW5kcyBgJHtpbmZlciBOIGV4dGVuZHMgbnVtYmVyfWAgPyBOIDogbmV2ZXI7XG59O1xuZXhwb3J0IHR5cGUgVG9rZW5OYW1lID0ga2V5b2YgVG9rZW5JZHM7XG5leHBvcnQgdHlwZSBUb2tlblR5cGUgPSBUb2tlbklkc1tUb2tlbk5hbWVdO1xuXG4vLyBLZWVwIGJvdGggZW51bSBsb29rdXBzIHdpdGhvdXQgZW1pdHRpbmcgYSBzZXBhcmF0ZSBhc3NpZ25tZW50IHBlciB0b2tlbi5cbmZ1bmN0aW9uIHRva2VuVGFibGUoKSB7XG4gIGNvbnN0IHRhYmxlOiBSZWNvcmQ8c3RyaW5nLCBzdHJpbmcgfCBudW1iZXI+ID0ge307XG4gIGRlZmluaXRpb25zLmZvckVhY2goKFtuYW1lXSwgaSkgPT4ge1xuICAgIHRhYmxlW25hbWVdID0gaTtcbiAgICB0YWJsZVtpXSA9IG5hbWU7XG4gIH0pO1xuICByZXR1cm4gdGFibGUgYXMgVG9rZW5JZHMgJiBSZWNvcmQ8bnVtYmVyLCBUb2tlbk5hbWU+O1xufVxuZXhwb3J0IGNvbnN0IFRva2VuVHlwZSA9IC8qIEBfX1BVUkVfXyAqLyB0b2tlblRhYmxlKCk7XG5cbmV4cG9ydCBjbGFzcyBUb2tlbiB7XG4gIHB1YmxpYyBuYW1lOiBzdHJpbmc7XG4gIHB1YmxpYyBsaW5lOiBudW1iZXI7XG4gIHB1YmxpYyBjb2w6IG51bWJlcjtcbiAgcHVibGljIHR5cGU6IFRva2VuVHlwZTtcbiAgcHVibGljIGxpdGVyYWw6IGFueTtcbiAgcHVibGljIGxleGVtZTogc3RyaW5nO1xuXG4gIGNvbnN0cnVjdG9yKFxuICAgIHR5cGU6IFRva2VuVHlwZSxcbiAgICBsZXhlbWU6IHN0cmluZyxcbiAgICBsaXRlcmFsOiBhbnksXG4gICAgbGluZTogbnVtYmVyLFxuICAgIGNvbDogbnVtYmVyXG4gICkge1xuICAgIHRoaXMubmFtZSA9IGRlZmluaXRpb25zW3R5cGVdPy5bMF07XG4gICAgdGhpcy50eXBlID0gdHlwZTtcbiAgICB0aGlzLmxleGVtZSA9IGxleGVtZTtcbiAgICB0aGlzLmxpdGVyYWwgPSBsaXRlcmFsO1xuICAgIHRoaXMubGluZSA9IGxpbmU7XG4gICAgdGhpcy5jb2wgPSBjb2w7XG4gIH1cblxuICBwdWJsaWMgdG9TdHJpbmcoKSB7XG4gICAgcmV0dXJuIGBbKCR7dGhpcy5saW5lfSk6XCIke3RoaXMubGV4ZW1lfVwiXWA7XG4gIH1cbn1cblxuZXhwb3J0IGNvbnN0IFdoaXRlU3BhY2VzID0gW1wiIFwiLCBcIlxcblwiLCBcIlxcdFwiLCBcIlxcclwiXSBhcyBjb25zdDtcblxuZXhwb3J0IGNvbnN0IFNlbGZDbG9zaW5nVGFncyA9IFtcbiAgXCJhcmVhXCIsXG4gIFwiYmFzZVwiLFxuICBcImJyXCIsXG4gIFwiY29sXCIsXG4gIFwiZW1iZWRcIixcbiAgXCJoclwiLFxuICBcImltZ1wiLFxuICBcImlucHV0XCIsXG4gIFwibGlua1wiLFxuICBcIm1ldGFcIixcbiAgXCJwYXJhbVwiLFxuICBcInNvdXJjZVwiLFxuICBcInRyYWNrXCIsXG4gIFwid2JyXCIsXG5dO1xuIiwiLy8gR2VuZXJhdGVkIGZyb20gdG9rZW4udHMgYnkgcG5wbSBnZW5lcmF0b3IuXG5leHBvcnQgY29uc3QgRW9mID0gMDtcbmV4cG9ydCBjb25zdCBQYW5pYyA9IDE7XG5leHBvcnQgY29uc3QgQW1wZXJzYW5kID0gMjtcbmV4cG9ydCBjb25zdCBBdFNpZ24gPSAzO1xuZXhwb3J0IGNvbnN0IENhcmV0ID0gNDtcbmV4cG9ydCBjb25zdCBDb21tYSA9IDU7XG5leHBvcnQgY29uc3QgRG9sbGFyID0gNjtcbmV4cG9ydCBjb25zdCBEb3QgPSA3O1xuZXhwb3J0IGNvbnN0IEhhc2ggPSA4O1xuZXhwb3J0IGNvbnN0IExlZnRCcmFjZSA9IDk7XG5leHBvcnQgY29uc3QgTGVmdEJyYWNrZXQgPSAxMDtcbmV4cG9ydCBjb25zdCBMZWZ0UGFyZW4gPSAxMTtcbmV4cG9ydCBjb25zdCBQZXJjZW50ID0gMTI7XG5leHBvcnQgY29uc3QgUGlwZSA9IDEzO1xuZXhwb3J0IGNvbnN0IFJpZ2h0QnJhY2UgPSAxNDtcbmV4cG9ydCBjb25zdCBSaWdodEJyYWNrZXQgPSAxNTtcbmV4cG9ydCBjb25zdCBSaWdodFBhcmVuID0gMTY7XG5leHBvcnQgY29uc3QgU2VtaWNvbG9uID0gMTc7XG5leHBvcnQgY29uc3QgU2xhc2ggPSAxODtcbmV4cG9ydCBjb25zdCBTdGFyID0gMTk7XG5leHBvcnQgY29uc3QgQXJyb3cgPSAyMDtcbmV4cG9ydCBjb25zdCBCYW5nID0gMjE7XG5leHBvcnQgY29uc3QgQmFuZ0VxdWFsID0gMjI7XG5leHBvcnQgY29uc3QgQmFuZ0VxdWFsRXF1YWwgPSAyMztcbmV4cG9ydCBjb25zdCBDb2xvbiA9IDI0O1xuZXhwb3J0IGNvbnN0IEVxdWFsID0gMjU7XG5leHBvcnQgY29uc3QgRXF1YWxFcXVhbCA9IDI2O1xuZXhwb3J0IGNvbnN0IEVxdWFsRXF1YWxFcXVhbCA9IDI3O1xuZXhwb3J0IGNvbnN0IEdyZWF0ZXIgPSAyODtcbmV4cG9ydCBjb25zdCBHcmVhdGVyRXF1YWwgPSAyOTtcbmV4cG9ydCBjb25zdCBMZXNzID0gMzA7XG5leHBvcnQgY29uc3QgTGVzc0VxdWFsID0gMzE7XG5leHBvcnQgY29uc3QgTWludXMgPSAzMjtcbmV4cG9ydCBjb25zdCBNaW51c0VxdWFsID0gMzM7XG5leHBvcnQgY29uc3QgTWludXNNaW51cyA9IDM0O1xuZXhwb3J0IGNvbnN0IFBlcmNlbnRFcXVhbCA9IDM1O1xuZXhwb3J0IGNvbnN0IFBsdXMgPSAzNjtcbmV4cG9ydCBjb25zdCBQbHVzRXF1YWwgPSAzNztcbmV4cG9ydCBjb25zdCBQbHVzUGx1cyA9IDM4O1xuZXhwb3J0IGNvbnN0IFF1ZXN0aW9uID0gMzk7XG5leHBvcnQgY29uc3QgUXVlc3Rpb25Eb3QgPSA0MDtcbmV4cG9ydCBjb25zdCBRdWVzdGlvblF1ZXN0aW9uID0gNDE7XG5leHBvcnQgY29uc3QgU2xhc2hFcXVhbCA9IDQyO1xuZXhwb3J0IGNvbnN0IFN0YXJFcXVhbCA9IDQzO1xuZXhwb3J0IGNvbnN0IERvdERvdCA9IDQ0O1xuZXhwb3J0IGNvbnN0IERvdERvdERvdCA9IDQ1O1xuZXhwb3J0IGNvbnN0IExlc3NFcXVhbEdyZWF0ZXIgPSA0NjtcbmV4cG9ydCBjb25zdCBJZGVudGlmaWVyID0gNDc7XG5leHBvcnQgY29uc3QgVGVtcGxhdGUgPSA0ODtcbmV4cG9ydCBjb25zdCBTdHJpbmcgPSA0OTtcbmV4cG9ydCBjb25zdCBOdW1iZXIgPSA1MDtcbmV4cG9ydCBjb25zdCBMZWZ0U2hpZnQgPSA1MTtcbmV4cG9ydCBjb25zdCBSaWdodFNoaWZ0ID0gNTI7XG5leHBvcnQgY29uc3QgUGlwZWxpbmUgPSA1MztcbmV4cG9ydCBjb25zdCBUaWxkZSA9IDU0O1xuZXhwb3J0IGNvbnN0IEFuZCA9IDU1O1xuZXhwb3J0IGNvbnN0IENvbnN0ID0gNTY7XG5leHBvcnQgY29uc3QgRGVidWcgPSA1NztcbmV4cG9ydCBjb25zdCBGYWxzZSA9IDU4O1xuZXhwb3J0IGNvbnN0IEluID0gNTk7XG5leHBvcnQgY29uc3QgSW5zdGFuY2VvZiA9IDYwO1xuZXhwb3J0IGNvbnN0IE5ldyA9IDYxO1xuZXhwb3J0IGNvbnN0IE51bGwgPSA2MjtcbmV4cG9ydCBjb25zdCBVbmRlZmluZWQgPSA2MztcbmV4cG9ydCBjb25zdCBPZiA9IDY0O1xuZXhwb3J0IGNvbnN0IE9yID0gNjU7XG5leHBvcnQgY29uc3QgVHJ1ZSA9IDY2O1xuZXhwb3J0IGNvbnN0IFR5cGVvZiA9IDY3O1xuZXhwb3J0IGNvbnN0IFZvaWQgPSA2ODtcbmV4cG9ydCBjb25zdCBXaXRoID0gNjk7XG4iLCJpbXBvcnQgKiBhcyBLRXJyb3JDb2RlIGZyb20gXCIuL3R5cGVzL2NvZGVzXCI7XG5pbXBvcnQgeyBLYXNwZXJFcnJvciwgS0Vycm9yQ29kZVR5cGUgfSBmcm9tIFwiLi90eXBlcy9lcnJvclwiO1xuaW1wb3J0ICogYXMgRXhwciBmcm9tIFwiLi90eXBlcy9leHByZXNzaW9uc1wiO1xuaW1wb3J0IHsgQVNTSUdOTUVOVCwgcHJlY2VkZW5jZSwgVG9rZW4sIHR5cGUgVG9rZW5UeXBlIGFzIFRva2VuSWQgfSBmcm9tIFwiLi90eXBlcy90b2tlblwiO1xuaW1wb3J0ICogYXMgVG9rZW5UeXBlIGZyb20gXCIuL3R5cGVzL3Rva2VuLWlkc1wiO1xuXG5leHBvcnQgY2xhc3MgRXhwcmVzc2lvblBhcnNlciB7XG4gIHByaXZhdGUgY3VycmVudDogbnVtYmVyO1xuICBwcml2YXRlIHRva2VuczogVG9rZW5bXTtcbiAgcHJpdmF0ZSBzb3VyY2U6IHN0cmluZztcblxuICBwdWJsaWMgcGFyc2UodG9rZW5zOiBUb2tlbltdLCBzb3VyY2UgPSBcIlwiKTogRXhwci5FeHByW10ge1xuICAgIHRoaXMuY3VycmVudCA9IDA7XG4gICAgdGhpcy50b2tlbnMgPSB0b2tlbnM7XG4gICAgdGhpcy5zb3VyY2UgPSBzb3VyY2U7XG4gICAgY29uc3QgZXhwcmVzc2lvbnM6IEV4cHIuRXhwcltdID0gW107XG4gICAgd2hpbGUgKCF0aGlzLmVvZigpKSB7XG4gICAgICBleHByZXNzaW9ucy5wdXNoKHRoaXMuZXhwcmVzc2lvbigpKTtcbiAgICB9XG4gICAgcmV0dXJuIGV4cHJlc3Npb25zO1xuICB9XG5cbiAgcHJpdmF0ZSBtYXRjaCguLi50eXBlczogVG9rZW5JZFtdKTogVG9rZW4gfCB1bmRlZmluZWQge1xuICAgIGZvciAoY29uc3QgdHlwZSBvZiB0eXBlcykge1xuICAgICAgaWYgKHRoaXMuY2hlY2sodHlwZSkpIHJldHVybiB0aGlzLmFkdmFuY2UoKTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIGFkdmFuY2UoKTogVG9rZW4ge1xuICAgIGNvbnN0IHRva2VuID0gdGhpcy5wZWVrKCk7XG4gICAgaWYgKHRva2VuLnR5cGUgIT09IFRva2VuVHlwZS5Fb2YpIHRoaXMuY3VycmVudCsrO1xuICAgIHJldHVybiB0b2tlbjtcbiAgfVxuXG4gIHByaXZhdGUgcGVlaygpOiBUb2tlbiB7XG4gICAgcmV0dXJuIHRoaXMudG9rZW5zW3RoaXMuY3VycmVudF07XG4gIH1cblxuICBwcml2YXRlIHByZXZpb3VzKCk6IFRva2VuIHtcbiAgICByZXR1cm4gdGhpcy50b2tlbnNbdGhpcy5jdXJyZW50IC0gMV07XG4gIH1cblxuICBwcml2YXRlIGNoZWNrKHR5cGU6IFRva2VuSWQpOiBib29sZWFuIHtcbiAgICByZXR1cm4gdGhpcy5wZWVrKCkudHlwZSA9PT0gdHlwZTtcbiAgfVxuXG4gIHByaXZhdGUgZW9mKCk6IGJvb2xlYW4ge1xuICAgIHJldHVybiB0aGlzLmNoZWNrKFRva2VuVHlwZS5Fb2YpO1xuICB9XG5cbiAgcHJpdmF0ZSBjb25zdW1lKHR5cGU6IFRva2VuSWQsIG1lc3NhZ2U6IHN0cmluZyk6IFRva2VuIHtcbiAgICBjb25zdCB0b2tlbiA9IHRoaXMucGVlaygpO1xuICAgIGlmICh0b2tlbi50eXBlID09PSB0eXBlKSByZXR1cm4gdGhpcy5hZHZhbmNlKCk7XG4gICAgcmV0dXJuIHRoaXMuZXJyb3IoS0Vycm9yQ29kZS5VTkVYUEVDVEVEX1RPS0VOLCB0b2tlbiwgeyBtZXNzYWdlOiBtZXNzYWdlLCB0b2tlbjogdG9rZW4ubGV4ZW1lIH0pO1xuICB9XG5cbiAgcHJpdmF0ZSBlcnJvcihjb2RlOiBLRXJyb3JDb2RlVHlwZSwgdG9rZW46IFRva2VuLCBhcmdzOiBhbnkgPSB7fSk6IGFueSB7XG4gICAgdGhyb3cgbmV3IEthc3BlckVycm9yKGNvZGUsIGFyZ3MsIHsgbGluZTogdG9rZW4ubGluZSwgY29sOiB0b2tlbi5jb2wsIHNvdXJjZTogdGhpcy5zb3VyY2UgfSk7XG4gIH1cblxuICBwdWJsaWMgZm9yZWFjaCh0b2tlbnM6IFRva2VuW10sIHNvdXJjZSA9IFwiXCIpOiBFeHByLkV4cHIge1xuICAgIHRoaXMuc291cmNlID0gc291cmNlO1xuICAgIHRoaXMuY3VycmVudCA9IDA7XG4gICAgdGhpcy50b2tlbnMgPSB0b2tlbnM7XG5cbiAgICBjb25zdCBuYW1lID0gdGhpcy5jb25zdW1lKFRva2VuVHlwZS5JZGVudGlmaWVyLCBcIkV4cGVjdGVkIGFuIEBlYWNoIHZhcmlhYmxlXCIpO1xuICAgIGNvbnN0IGtleSA9IHRoaXMubWF0Y2goVG9rZW5UeXBlLldpdGgpXG4gICAgICA/IHRoaXMuY29uc3VtZShUb2tlblR5cGUuSWRlbnRpZmllciwgJ0V4cGVjdGVkIGEgbmFtZSBhZnRlciBcIndpdGhcIicpIDogbnVsbDtcbiAgICB0aGlzLmNvbnN1bWUoVG9rZW5UeXBlLk9mLCAnRXhwZWN0ZWQgXCJvZlwiIGluIEBlYWNoJyk7XG4gICAgY29uc3QgaXRlcmFibGUgPSB0aGlzLmV4cHJlc3Npb24oKTtcbiAgICB0aGlzLmNvbnN1bWUoVG9rZW5UeXBlLkVvZiwgXCJFeHBlY3RlZCBlbmQgb2YgQGVhY2hcIik7XG5cbiAgICByZXR1cm4gbmV3IEV4cHIuRWFjaChuYW1lLCBrZXksIGl0ZXJhYmxlLCBuYW1lLmxpbmUpO1xuICB9XG5cbiAgcHJpdmF0ZSBleHByZXNzaW9uKCk6IEV4cHIuRXhwciB7XG4gICAgY29uc3QgZXhwcmVzc2lvbiA9IHRoaXMuYXNzaWdubWVudCgpO1xuICAgIHdoaWxlICh0aGlzLm1hdGNoKFRva2VuVHlwZS5TZW1pY29sb24pKSB7IC8qIHNraXAgc2VwYXJhdG9ycyAqLyB9XG4gICAgcmV0dXJuIGV4cHJlc3Npb247XG4gIH1cblxuICBwcml2YXRlIGFzc2lnbm1lbnQoKTogRXhwci5FeHByIHtcbiAgICBjb25zdCBleHByOiBFeHByLkV4cHIgPSB0aGlzLnBpcGVsaW5lKCk7XG4gICAgaWYgKHByZWNlZGVuY2UodGhpcy5wZWVrKCkudHlwZSkgPT09IEFTU0lHTk1FTlQpIHtcbiAgICAgIGNvbnN0IG9wZXJhdG9yID0gdGhpcy5hZHZhbmNlKCk7XG4gICAgICBjb25zdCByaWdodCA9IHRoaXMuYXNzaWdubWVudCgpO1xuICAgICAgLy8gS2VlcCB0aGUgb3JpZ2luYWwgdGFyZ2V0IGluIHRoZSBjb21wb3VuZCBvcGVyYXRpb24uIFRoZSBpbnRlcnByZXRlclxuICAgICAgLy8gY2FuIHRoZW4gcmV1c2UgaXRzIHJlc29sdmVkIHJlY2VpdmVyIGFuZCBpbmRleCBmb3IgdGhlIHdyaXRlLlxuICAgICAgY29uc3QgdmFsdWUgPSBvcGVyYXRvci50eXBlID09PSBUb2tlblR5cGUuRXF1YWxcbiAgICAgICAgPyByaWdodCA6IG5ldyBFeHByLkJpbmFyeShleHByLCBvcGVyYXRvciwgcmlnaHQsIG9wZXJhdG9yLmxpbmUpO1xuICAgICAgaWYgKGV4cHIgaW5zdGFuY2VvZiBFeHByLlZhcmlhYmxlKSByZXR1cm4gbmV3IEV4cHIuQXNzaWduKGV4cHIubmFtZSwgdmFsdWUsIGV4cHIubGluZSk7XG4gICAgICBpZiAoZXhwciBpbnN0YW5jZW9mIEV4cHIuR2V0KSByZXR1cm4gbmV3IEV4cHIuU2V0KGV4cHIuZW50aXR5LCBleHByLmtleSwgdmFsdWUsIGV4cHIubGluZSk7XG4gICAgICB0aGlzLmVycm9yKEtFcnJvckNvZGUuSU5WQUxJRF9MVkFMVUUsIG9wZXJhdG9yKTtcbiAgICB9XG4gICAgcmV0dXJuIGV4cHI7XG4gIH1cblxuICBwcml2YXRlIHBpcGVsaW5lKCk6IEV4cHIuRXhwciB7XG4gICAgbGV0IGV4cHIgPSB0aGlzLnRlcm5hcnkoKTtcbiAgICB3aGlsZSAodGhpcy5tYXRjaChUb2tlblR5cGUuUGlwZWxpbmUpKSB7XG4gICAgICBjb25zdCByaWdodCA9IHRoaXMudGVybmFyeSgpO1xuICAgICAgZXhwciA9IG5ldyBFeHByLlBpcGVsaW5lKGV4cHIsIHJpZ2h0LCBleHByLmxpbmUpO1xuICAgIH1cbiAgICByZXR1cm4gZXhwcjtcbiAgfVxuXG4gIHByaXZhdGUgdGVybmFyeSgpOiBFeHByLkV4cHIge1xuICAgIGNvbnN0IGV4cHIgPSB0aGlzLm51bGxDb2FsZXNjaW5nKCk7XG4gICAgaWYgKHRoaXMubWF0Y2goVG9rZW5UeXBlLlF1ZXN0aW9uKSkge1xuICAgICAgY29uc3QgdGhlbkV4cHI6IEV4cHIuRXhwciA9IHRoaXMudGVybmFyeSgpO1xuICAgICAgdGhpcy5jb25zdW1lKFRva2VuVHlwZS5Db2xvbiwgYEV4cGVjdGVkIFwiOlwiIGFmdGVyIHRlcm5hcnkgPyBleHByZXNzaW9uYCk7XG4gICAgICBjb25zdCBlbHNlRXhwcjogRXhwci5FeHByID0gdGhpcy50ZXJuYXJ5KCk7XG4gICAgICByZXR1cm4gbmV3IEV4cHIuVGVybmFyeShleHByLCB0aGVuRXhwciwgZWxzZUV4cHIsIGV4cHIubGluZSk7XG4gICAgfVxuICAgIHJldHVybiBleHByO1xuICB9XG5cbiAgcHJpdmF0ZSBudWxsQ29hbGVzY2luZygpOiBFeHByLkV4cHIge1xuICAgIGNvbnN0IGV4cHIgPSB0aGlzLmJpbmFyeSgpO1xuICAgIGlmICh0aGlzLm1hdGNoKFRva2VuVHlwZS5RdWVzdGlvblF1ZXN0aW9uKSkge1xuICAgICAgY29uc3QgcmlnaHRFeHByOiBFeHByLkV4cHIgPSB0aGlzLm51bGxDb2FsZXNjaW5nKCk7XG4gICAgICByZXR1cm4gbmV3IEV4cHIuTnVsbENvYWxlc2NpbmcoZXhwciwgcmlnaHRFeHByLCBleHByLmxpbmUpO1xuICAgIH1cbiAgICByZXR1cm4gZXhwcjtcbiAgfVxuXG4gIC8vIEJpbmFyeSBvcGVyYXRvcnMgYXNzb2NpYXRlIHRvIHRoZSBsZWZ0LlxuICBwcml2YXRlIGJpbmFyeShtaW4gPSBBU1NJR05NRU5UICsgMSk6IEV4cHIuRXhwciB7XG4gICAgbGV0IGxlZnQgPSB0aGlzLnVuYXJ5KCk7XG4gICAgd2hpbGUgKHRydWUpIHtcbiAgICAgIGNvbnN0IHJhbmsgPSBwcmVjZWRlbmNlKHRoaXMucGVlaygpLnR5cGUpO1xuICAgICAgaWYgKHJhbmsgPCBtaW4pIHJldHVybiBsZWZ0O1xuICAgICAgY29uc3Qgb3BlcmF0b3IgPSB0aGlzLmFkdmFuY2UoKTtcbiAgICAgIGNvbnN0IHJpZ2h0ID0gdGhpcy5iaW5hcnkocmFuayArIDEpO1xuICAgICAgY29uc3QgTm9kZSA9IG9wZXJhdG9yLnR5cGUgPT09IFRva2VuVHlwZS5BbmQgfHwgb3BlcmF0b3IudHlwZSA9PT0gVG9rZW5UeXBlLk9yXG4gICAgICAgID8gRXhwci5Mb2dpY2FsIDogRXhwci5CaW5hcnk7XG4gICAgICBsZWZ0ID0gbmV3IE5vZGUobGVmdCwgb3BlcmF0b3IsIHJpZ2h0LCBvcGVyYXRvci5saW5lKTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHVuYXJ5KCk6IEV4cHIuRXhwciB7XG4gICAgY29uc3Qgb3BlcmF0b3IgPSB0aGlzLm1hdGNoKFxuICAgICAgVG9rZW5UeXBlLlR5cGVvZixcbiAgICAgIFRva2VuVHlwZS5NaW51cyxcbiAgICAgIFRva2VuVHlwZS5CYW5nLFxuICAgICAgVG9rZW5UeXBlLlRpbGRlLFxuICAgICAgVG9rZW5UeXBlLkRvbGxhcixcbiAgICAgIFRva2VuVHlwZS5QbHVzUGx1cyxcbiAgICAgIFRva2VuVHlwZS5NaW51c01pbnVzXG4gICAgKTtcbiAgICBpZiAob3BlcmF0b3IpIHtcbiAgICAgIGNvbnN0IHJpZ2h0OiBFeHByLkV4cHIgPSB0aGlzLnVuYXJ5KCk7XG4gICAgICByZXR1cm4gb3BlcmF0b3IudHlwZSA9PT0gVG9rZW5UeXBlLlR5cGVvZlxuICAgICAgICA/IG5ldyBFeHByLlR5cGVvZihyaWdodCwgb3BlcmF0b3IubGluZSkgOiBuZXcgRXhwci5VbmFyeShvcGVyYXRvciwgcmlnaHQsIG9wZXJhdG9yLmxpbmUpO1xuICAgIH1cbiAgICBjb25zdCBleHByID0gdGhpcy5jYWxsKCk7XG4gICAgY29uc3QgcG9zdGZpeCA9IHRoaXMubWF0Y2goVG9rZW5UeXBlLlBsdXNQbHVzLCBUb2tlblR5cGUuTWludXNNaW51cyk7XG4gICAgcmV0dXJuIHBvc3RmaXhcbiAgICAgID8gbmV3IEV4cHIuUG9zdGZpeChleHByLCBwb3N0Zml4LnR5cGUgPT09IFRva2VuVHlwZS5QbHVzUGx1cyA/IDEgOiAtMSwgZXhwci5saW5lKSA6IGV4cHI7XG4gIH1cblxuICBwcml2YXRlIGNhbGwoKTogRXhwci5FeHByIHtcbiAgICBsZXQgY29uc3RydWN0ID0gdGhpcy5tYXRjaChUb2tlblR5cGUuTmV3KTtcbiAgICBsZXQgZXhwciA9IHRoaXMucHJpbWFyeSgpO1xuICAgIHdoaWxlICh0cnVlKSB7XG4gICAgICBjb25zdCBvcHRpb25hbCA9IHRoaXMubWF0Y2goVG9rZW5UeXBlLlF1ZXN0aW9uRG90KTtcbiAgICAgIGlmICh0aGlzLm1hdGNoKFRva2VuVHlwZS5MZWZ0UGFyZW4pKSB7XG4gICAgICAgIC8vIE9ubHkgdGhlIGZpcnN0IGFyZ3VtZW50IGxpc3QgYmVsb25ncyB0byB0aGUgY29uc3RydWN0b3IuXG4gICAgICAgIGNvbnN0IGFyZ3MgPSB0aGlzLmVudHJpZXMoVG9rZW5UeXBlLlJpZ2h0UGFyZW4sICdFeHBlY3RlZCBcIilcIiBhZnRlciBhcmd1bWVudHMnKTtcbiAgICAgICAgY29uc3QgY2xvc2UgPSB0aGlzLnByZXZpb3VzKCk7XG4gICAgICAgIGV4cHIgPSBjb25zdHJ1Y3QgPyBuZXcgRXhwci5OZXcoZXhwciwgYXJncywgY29uc3RydWN0LmxpbmUpXG4gICAgICAgICAgOiBuZXcgRXhwci5DYWxsKGV4cHIsIGNsb3NlLCBhcmdzLCBjbG9zZS5saW5lLCAhIW9wdGlvbmFsKTtcbiAgICAgICAgY29uc3RydWN0ID0gdW5kZWZpbmVkO1xuICAgICAgfSBlbHNlIGlmICh0aGlzLm1hdGNoKFRva2VuVHlwZS5MZWZ0QnJhY2tldCkpIHtcbiAgICAgICAgY29uc3Qgb3BlcmF0b3IgPSBvcHRpb25hbCA/PyB0aGlzLnByZXZpb3VzKCk7XG4gICAgICAgIGNvbnN0IGtleSA9IHRoaXMuZXhwcmVzc2lvbigpO1xuICAgICAgICB0aGlzLmNvbnN1bWUoVG9rZW5UeXBlLlJpZ2h0QnJhY2tldCwgJ0V4cGVjdGVkIFwiXVwiIGFmdGVyIGFuIGluZGV4Jyk7XG4gICAgICAgIGV4cHIgPSBuZXcgRXhwci5HZXQoZXhwciwga2V5LCBvcGVyYXRvci50eXBlLCBvcGVyYXRvci5saW5lKTtcbiAgICAgIH0gZWxzZSBpZiAob3B0aW9uYWwgfHwgdGhpcy5tYXRjaChUb2tlblR5cGUuRG90KSkge1xuICAgICAgICBjb25zdCBvcGVyYXRvciA9IHRoaXMucHJldmlvdXMoKTtcbiAgICAgICAgY29uc3QgbmFtZSA9IHRoaXMucHJvcGVydHlOYW1lKCkgPyB0aGlzLmFkdmFuY2UoKVxuICAgICAgICAgIDogdGhpcy5jb25zdW1lKFRva2VuVHlwZS5JZGVudGlmaWVyLCBcIkV4cGVjdCBwcm9wZXJ0eSBuYW1lIGFmdGVyICcuJ1wiKTtcbiAgICAgICAgZXhwciA9IG5ldyBFeHByLkdldChleHByLCBuZXcgRXhwci5LZXkobmFtZSwgbmFtZS5saW5lKSwgb3BlcmF0b3IudHlwZSwgbmFtZS5saW5lKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIHJldHVybiBjb25zdHJ1Y3QgPyBuZXcgRXhwci5OZXcoZXhwciwgW10sIGNvbnN0cnVjdC5saW5lKSA6IGV4cHI7XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgLy8gUmVzdG9yZSB0aGUgb3BlbmluZyBwb3NpdGlvbiB3aGVuIHRoZSBwYXJlbnRoZXNlcyBhcmUgYSBncm91cGluZy5cbiAgcHJpdmF0ZSBhcnJvd1BhcmFtcygpOiBUb2tlbltdIHwgdW5kZWZpbmVkIHtcbiAgICBjb25zdCBzdGFydCA9IHRoaXMuY3VycmVudDtcbiAgICBjb25zdCBwYXJhbXM6IFRva2VuW10gPSBbXTtcbiAgICBpZiAoIXRoaXMuY2hlY2soVG9rZW5UeXBlLlJpZ2h0UGFyZW4pKSB7XG4gICAgICBkbyB7XG4gICAgICAgIGNvbnN0IHBhcmFtID0gdGhpcy5tYXRjaChUb2tlblR5cGUuSWRlbnRpZmllcik7XG4gICAgICAgIGlmICghcGFyYW0pIHtcbiAgICAgICAgICB0aGlzLmN1cnJlbnQgPSBzdGFydDtcbiAgICAgICAgICByZXR1cm47XG4gICAgICAgIH1cbiAgICAgICAgcGFyYW1zLnB1c2gocGFyYW0pO1xuICAgICAgfSB3aGlsZSAodGhpcy5tYXRjaChUb2tlblR5cGUuQ29tbWEpKTtcbiAgICB9XG4gICAgaWYgKHRoaXMubWF0Y2goVG9rZW5UeXBlLlJpZ2h0UGFyZW4pICYmIHRoaXMubWF0Y2goVG9rZW5UeXBlLkFycm93KSkgcmV0dXJuIHBhcmFtcztcbiAgICB0aGlzLmN1cnJlbnQgPSBzdGFydDtcbiAgfVxuXG4gIC8vIENhbGxzLCBsaXN0cyBhbmQgZGljdGlvbmFyaWVzIHNoYXJlIHNlcGFyYXRvciBhbmQgc3ByZWFkIHN5bnRheC5cbiAgcHJpdmF0ZSBlbnRyaWVzKGNsb3NlOiBUb2tlbklkLCBtZXNzYWdlOiBzdHJpbmcpOiBFeHByLkV4cHJbXSB7XG4gICAgY29uc3QgdmFsdWVzOiBFeHByLkV4cHJbXSA9IFtdO1xuICAgIGlmICghdGhpcy5jaGVjayhjbG9zZSkpIHtcbiAgICAgIGRvIHtcbiAgICAgICAgaWYgKHRoaXMubWF0Y2goVG9rZW5UeXBlLkRvdERvdERvdCkpIHtcbiAgICAgICAgICB2YWx1ZXMucHVzaChuZXcgRXhwci5TcHJlYWQodGhpcy5leHByZXNzaW9uKCksIHRoaXMucHJldmlvdXMoKS5saW5lKSk7XG4gICAgICAgIH0gZWxzZSBpZiAoY2xvc2UgPT09IFRva2VuVHlwZS5SaWdodEJyYWNlKSB7XG4gICAgICAgICAgY29uc3Qga2V5ID0gdGhpcy5wcm9wZXJ0eUtleSgpO1xuICAgICAgICAgIGNvbnN0IHZhbHVlID0gdGhpcy5tYXRjaChUb2tlblR5cGUuQ29sb24pID8gdGhpcy5leHByZXNzaW9uKCkgOiBuZXcgRXhwci5WYXJpYWJsZShrZXksIGtleS5saW5lKTtcbiAgICAgICAgICB2YWx1ZXMucHVzaChuZXcgRXhwci5TZXQobnVsbCwgbmV3IEV4cHIuS2V5KGtleSwga2V5LmxpbmUpLCB2YWx1ZSwga2V5LmxpbmUpKTtcbiAgICAgICAgfSBlbHNlIHZhbHVlcy5wdXNoKHRoaXMuZXhwcmVzc2lvbigpKTtcbiAgICAgIH0gd2hpbGUgKHRoaXMubWF0Y2goVG9rZW5UeXBlLkNvbW1hKSk7XG4gICAgfVxuICAgIHRoaXMuY29uc3VtZShjbG9zZSwgbWVzc2FnZSk7XG4gICAgcmV0dXJuIHZhbHVlcztcbiAgfVxuXG4gIHByaXZhdGUgcHJvcGVydHlOYW1lKCkge1xuICAgIGNvbnN0IHRva2VuID0gdGhpcy5wZWVrKCk7XG4gICAgLy8gVGhlIHN5bWJvbGljICYmIGFuZCB8fCB0b2tlbnMgc2hhcmUgSURzIHdpdGgga2V5d29yZCBhbGlhc2VzLlxuICAgIHJldHVybiB0b2tlbi50eXBlID09PSBUb2tlblR5cGUuSWRlbnRpZmllciB8fCAodG9rZW4udHlwZSA+PSBUb2tlblR5cGUuQW5kICYmIHRva2VuLmxpdGVyYWwgIT0gbnVsbCk7XG4gIH1cblxuICBwcml2YXRlIHByaW1hcnkoKTogRXhwci5FeHByIHtcbiAgICBjb25zdCB0b2tlbiA9IHRoaXMuYWR2YW5jZSgpO1xuICAgIGNvbnN0IGxpbmUgPSB0b2tlbi5saW5lO1xuICAgIHN3aXRjaCAodG9rZW4udHlwZSkge1xuICAgICAgY2FzZSBUb2tlblR5cGUuRmFsc2U6IHJldHVybiBuZXcgRXhwci5MaXRlcmFsKGZhbHNlLCBsaW5lKTtcbiAgICAgIGNhc2UgVG9rZW5UeXBlLlRydWU6IHJldHVybiBuZXcgRXhwci5MaXRlcmFsKHRydWUsIGxpbmUpO1xuICAgICAgY2FzZSBUb2tlblR5cGUuTnVsbDogcmV0dXJuIG5ldyBFeHByLkxpdGVyYWwobnVsbCwgbGluZSk7XG4gICAgICBjYXNlIFRva2VuVHlwZS5VbmRlZmluZWQ6IHJldHVybiBuZXcgRXhwci5MaXRlcmFsKHVuZGVmaW5lZCwgbGluZSk7XG4gICAgICBjYXNlIFRva2VuVHlwZS5OdW1iZXI6XG4gICAgICBjYXNlIFRva2VuVHlwZS5TdHJpbmc6IHJldHVybiBuZXcgRXhwci5MaXRlcmFsKHRva2VuLmxpdGVyYWwsIGxpbmUpO1xuICAgICAgY2FzZSBUb2tlblR5cGUuVGVtcGxhdGU6IHJldHVybiBuZXcgRXhwci5UZW1wbGF0ZSh0b2tlbi5saXRlcmFsLCBsaW5lKTtcbiAgICAgIGNhc2UgVG9rZW5UeXBlLklkZW50aWZpZXI6XG4gICAgICAgIGlmICh0aGlzLm1hdGNoKFRva2VuVHlwZS5BcnJvdykpIHJldHVybiBuZXcgRXhwci5BcnJvd0Z1bmN0aW9uKFt0b2tlbl0sIHRoaXMuZXhwcmVzc2lvbigpLCBsaW5lKTtcbiAgICAgICAgcmV0dXJuIG5ldyBFeHByLlZhcmlhYmxlKHRva2VuLCBsaW5lKTtcbiAgICAgIGNhc2UgVG9rZW5UeXBlLkxlZnRQYXJlbjoge1xuICAgICAgICBjb25zdCBwYXJhbXMgPSB0aGlzLmFycm93UGFyYW1zKCk7XG4gICAgICAgIGlmIChwYXJhbXMpIHJldHVybiBuZXcgRXhwci5BcnJvd0Z1bmN0aW9uKHBhcmFtcywgdGhpcy5leHByZXNzaW9uKCksIHRoaXMucHJldmlvdXMoKS5saW5lKTtcbiAgICAgICAgY29uc3QgZXhwciA9IHRoaXMuZXhwcmVzc2lvbigpO1xuICAgICAgICB0aGlzLmNvbnN1bWUoVG9rZW5UeXBlLlJpZ2h0UGFyZW4sICdFeHBlY3RlZCBcIilcIiBhZnRlciBleHByZXNzaW9uJyk7XG4gICAgICAgIHJldHVybiBuZXcgRXhwci5Hcm91cGluZyhleHByLCBleHByLmxpbmUpO1xuICAgICAgfVxuICAgICAgY2FzZSBUb2tlblR5cGUuTGVmdEJyYWNlOiByZXR1cm4gdGhpcy5kaWN0aW9uYXJ5KCk7XG4gICAgICBjYXNlIFRva2VuVHlwZS5MZWZ0QnJhY2tldDoge1xuICAgICAgICBjb25zdCB2YWx1ZXMgPSB0aGlzLmVudHJpZXMoVG9rZW5UeXBlLlJpZ2h0QnJhY2tldCwgJ0V4cGVjdGVkIFwiXVwiIGFmdGVyIGFycmF5Jyk7XG4gICAgICAgIHJldHVybiBuZXcgRXhwci5MaXN0KHZhbHVlcywgdmFsdWVzLmxlbmd0aCA/IGxpbmUgOiB0aGlzLnByZXZpb3VzKCkubGluZSk7XG4gICAgICB9XG4gICAgICBjYXNlIFRva2VuVHlwZS5Wb2lkOiByZXR1cm4gbmV3IEV4cHIuVm9pZCh0aGlzLmV4cHJlc3Npb24oKSwgdGhpcy5wcmV2aW91cygpLmxpbmUpO1xuICAgICAgY2FzZSBUb2tlblR5cGUuRGVidWc6IHJldHVybiBuZXcgRXhwci5EZWJ1Zyh0aGlzLmV4cHJlc3Npb24oKSwgdGhpcy5wcmV2aW91cygpLmxpbmUpO1xuICAgICAgZGVmYXVsdDogcmV0dXJuIHRoaXMuZXJyb3IoS0Vycm9yQ29kZS5FWFBFQ1RFRF9FWFBSRVNTSU9OLCB0b2tlbiwgeyB0b2tlbjogdG9rZW4ubGV4ZW1lIH0pO1xuICAgIH1cbiAgfVxuXG4gIHB1YmxpYyBkaWN0aW9uYXJ5KCk6IEV4cHIuRXhwciB7XG4gICAgY29uc3QgbGluZSA9IHRoaXMucHJldmlvdXMoKS5saW5lO1xuICAgIGNvbnN0IHByb3BlcnRpZXMgPSB0aGlzLmVudHJpZXMoVG9rZW5UeXBlLlJpZ2h0QnJhY2UsICdFeHBlY3RlZCBcIn1cIiBhZnRlciBvYmplY3QnKTtcbiAgICByZXR1cm4gbmV3IEV4cHIuRGljdGlvbmFyeShwcm9wZXJ0aWVzLCBwcm9wZXJ0aWVzLmxlbmd0aCA/IGxpbmUgOiB0aGlzLnByZXZpb3VzKCkubGluZSk7XG4gIH1cblxuICBwcml2YXRlIHByb3BlcnR5S2V5KCk6IFRva2VuIHtcbiAgICBjb25zdCBrZXkgPSB0aGlzLnBlZWsoKTtcbiAgICBjb25zdCBuYW1lZCA9IHRoaXMucHJvcGVydHlOYW1lKCkgJiYgdGhpcy50b2tlbnNbdGhpcy5jdXJyZW50ICsgMV0udHlwZSA9PT0gVG9rZW5UeXBlLkNvbG9uO1xuICAgIGlmICghbmFtZWQgJiYga2V5LnR5cGUgIT09IFRva2VuVHlwZS5JZGVudGlmaWVyICYmIGtleS50eXBlICE9PSBUb2tlblR5cGUuU3RyaW5nICYmIGtleS50eXBlICE9PSBUb2tlblR5cGUuTnVtYmVyKSB7XG4gICAgICB0aGlzLmVycm9yKEtFcnJvckNvZGUuSU5WQUxJRF9ESUNUSU9OQVJZX0tFWSwga2V5LCB7IHRva2VuOiBrZXkubGV4ZW1lIH0pO1xuICAgIH1cbiAgICByZXR1cm4gdGhpcy5hZHZhbmNlKCk7XG4gIH1cbn1cbiIsImltcG9ydCB7IFVORVhQRUNURURfRU9GLCBVTlRFUk1JTkFURURfQ09NTUVOVCwgVU5URVJNSU5BVEVEX1NUUklORyB9IGZyb20gXCIuL3R5cGVzL2NvZGVzXCI7XG5pbXBvcnQgeyBLYXNwZXJFcnJvciwgdHlwZSBLYXNwZXJFcnJvck9wdGlvbnMgfSBmcm9tIFwiLi90eXBlcy9lcnJvclwiO1xuXG4vLyBFbmQgb2Zmc2V0IGFmdGVyIGEgY29tbWVudCBzdGFydGluZyBhdCB0aGUgc2xhc2gsIHplcm8gZm9yIGRpdmlzaW9uLFxuLy8gb3IgLTEgZm9yIGFuIHVudGVybWluYXRlZCBibG9jay4gTGluZSBjb21tZW50cyBjYW4gZW5kIGF0IEVPRi5cbmV4cG9ydCBmdW5jdGlvbiBjb21tZW50RW5kKHRleHQ6IHN0cmluZywgc2xhc2g6IG51bWJlcikge1xuICBjb25zdCBraW5kID0gdGV4dFtzbGFzaCArIDFdO1xuICBpZiAoa2luZCAhPT0gXCIvXCIgJiYga2luZCAhPT0gXCIqXCIpIHJldHVybiAwO1xuICBjb25zdCBsaW5lID0ga2luZCA9PT0gXCIvXCI7XG4gIGNvbnN0IGVuZCA9IHRleHQuaW5kZXhPZihsaW5lID8gXCJcXG5cIiA6IFwiKi9cIiwgc2xhc2ggKyAyKTtcbiAgcmV0dXJuIGVuZCA8IDAgPyAobGluZSA/IHRleHQubGVuZ3RoIDogLTEpIDogZW5kICsgKGxpbmUgPyAxIDogMik7XG59XG5cbi8vIHN0YXJ0IHBvaW50cyBqdXN0IHBhc3QgdGhlIG9wZW5lci4gQ291bnQgaW5kaXZpZHVhbCBvYmplY3QgYnJhY2VzLCBpZ25vcmluZ1xuLy8gZGVsaW1pdGVycyBpbnNpZGUgdGhlIHN0cmluZyBhbmQgY29tbWVudCBmb3JtcyBhY2NlcHRlZCBieSBTY2FubmVyLlxuZXhwb3J0IGZ1bmN0aW9uIGludGVycG9sYXRpb25FbmQodGV4dDogc3RyaW5nLCBzdGFydDogbnVtYmVyLCByYXc/OiBLYXNwZXJFcnJvck9wdGlvbnMpIHtcbiAgbGV0IGRlcHRoID0gMCwgcXVvdGUgPSBcIlwiO1xuICBmb3IgKGxldCBpID0gc3RhcnQ7IGkgPCB0ZXh0Lmxlbmd0aDsgaSsrKSB7XG4gICAgbGV0IGMgPSB0ZXh0W2ldO1xuICAgIGlmIChyYXcgJiYgYyA9PT0gXCImXCIpIHtcbiAgICAgIGlmICh0ZXh0LnN0YXJ0c1dpdGgoXCImcXVvdDtcIiwgaSkpIGMgPSAnXCInO1xuICAgICAgaWYgKHRleHQuc3RhcnRzV2l0aChcIiZhcG9zO1wiLCBpKSkgYyA9IFwiJ1wiO1xuICAgIH1cbiAgICBpZiAocXVvdGUpIHtcbiAgICAgIGlmIChjID09PSBxdW90ZSkgcXVvdGUgPSBcIlwiO1xuICAgIH0gZWxzZSBpZiAoYyA9PT0gJ1wiJyB8fCBjID09PSBcIidcIiB8fCBjID09PSBcImBcIikgcXVvdGUgPSBjO1xuICAgIGVsc2UgaWYgKGMgPT09IFwie1wiKSBkZXB0aCsrO1xuICAgIGVsc2UgaWYgKGMgPT09IFwifVwiKSB7XG4gICAgICBpZiAoZGVwdGgpIGRlcHRoLS07XG4gICAgICBlbHNlIGlmICh0ZXh0W3N0YXJ0IC0gMl0gPT09IFwiJFwiIHx8IHRleHRbaSArIDFdID09PSBcIn1cIikgcmV0dXJuIGk7XG4gICAgfSBlbHNlIGlmIChjID09PSBcIi9cIikge1xuICAgICAgY29uc3QgZW5kID0gY29tbWVudEVuZCh0ZXh0LCBpKTtcbiAgICAgIGlmIChlbmQgPCAwKSB0aHJvdyBuZXcgS2FzcGVyRXJyb3IoVU5URVJNSU5BVEVEX0NPTU1FTlQsIHt9LCByYXcpO1xuICAgICAgaWYgKGVuZCkgaSA9IGVuZCAtIDE7XG4gICAgfVxuICB9XG4gIGlmIChxdW90ZSkgdGhyb3cgbmV3IEthc3BlckVycm9yKFVOVEVSTUlOQVRFRF9TVFJJTkcsIHsgcXVvdGU6IHF1b3RlIH0sIHJhdyk7XG4gIHRocm93IG5ldyBLYXNwZXJFcnJvcihVTkVYUEVDVEVEX0VPRiwgeyBlb2ZFcnJvcjogXCJVbmNsb3NlZCBpbnRlcnBvbGF0aW9uXCIgfSwgcmF3KTtcbn1cbiIsImV4cG9ydCBmdW5jdGlvbiBpc0RpZ2l0KGNoYXI6IHN0cmluZyk6IGJvb2xlYW4ge1xuICByZXR1cm4gY2hhciA+PSBcIjBcIiAmJiBjaGFyIDw9IFwiOVwiO1xufVxuXG5leHBvcnQgZnVuY3Rpb24gaXNBbHBoYShjaGFyOiBzdHJpbmcpOiBib29sZWFuIHtcbiAgcmV0dXJuIChcbiAgICAoY2hhciA+PSBcImFcIiAmJiBjaGFyIDw9IFwielwiKSB8fCAoY2hhciA+PSBcIkFcIiAmJiBjaGFyIDw9IFwiWlwiKSB8fCBjaGFyID09PSBcIiRcIiB8fCBjaGFyID09PSBcIl9cIlxuICApO1xufVxuXG5leHBvcnQgZnVuY3Rpb24gaXNBbHBoYU51bWVyaWMoY2hhcjogc3RyaW5nKTogYm9vbGVhbiB7XG4gIHJldHVybiBpc0FscGhhKGNoYXIpIHx8IGlzRGlnaXQoY2hhcik7XG59XG4iLCJpbXBvcnQgeyBpc0FscGhhLCBpc0FscGhhTnVtZXJpYywgaXNEaWdpdCB9IGZyb20gXCIuL3V0aWxzXCI7XG5pbXBvcnQgeyBjb21tZW50RW5kIH0gZnJvbSBcIi4vaW50ZXJwb2xhdGlvblwiO1xuaW1wb3J0IHsgZGVmaW5pdGlvbnMsIFRva2VuLCB0eXBlIFRva2VuVHlwZSBhcyBUb2tlbklkIH0gZnJvbSBcIi4vdHlwZXMvdG9rZW5cIjtcbmltcG9ydCAqIGFzIFRva2VuVHlwZSBmcm9tIFwiLi90eXBlcy90b2tlbi1pZHNcIjtcbmltcG9ydCAqIGFzIEtFcnJvckNvZGUgZnJvbSBcIi4vdHlwZXMvY29kZXNcIjtcbmltcG9ydCB7IEthc3BlckVycm9yIH0gZnJvbSBcIi4vdHlwZXMvZXJyb3JcIjtcblxuLy8gSW5kZXggY2hpbGRyZW4gYnkgY2hhcmFjdGVyIGNvZGUuIEEgbGVhZiBoYXMgbGVuZ3RoIHplcm8uXG5pbnRlcmZhY2UgT3BlcmF0b3IgZXh0ZW5kcyBBcnJheTxPcGVyYXRvcj4ge1xuICB0eXBlPzogVG9rZW5JZDtcbn1cblxuLy8gRWFjaCBwcmVmaXggb2YgYSBtdWx0aS1jaGFyYWN0ZXIgb3BlcmF0b3IgaXMgaXRzZWxmIGEgdmFsaWQgdG9rZW4uXG4vLyBCdWlsZCBhIHByZWZpeCB0cmVlIG9uY2UgdG8gbWF0Y2ggdGhlIGxvbmdlc3Qgc3BlbGxpbmcgd2l0aG91dCBtYWtpbmdcbi8vIHRlbXBvcmFyeSBzdWJzdHJpbmdzIG9uIGVhY2ggc2Nhbi5cbmZ1bmN0aW9uIGxvb2t1cFRhYmxlcygpIHtcbiAgY29uc3Qgd29yZHM6IFJlY29yZDxzdHJpbmcsIFRva2VuSWQ+ID0gT2JqZWN0LmNyZWF0ZShudWxsKTtcbiAgY29uc3Qgcm9vdDogT3BlcmF0b3IgPSBbXTtcbiAgZGVmaW5pdGlvbnMuZm9yRWFjaCgoW25hbWUsICwgLi4uc3ltYm9sc10sIGluZGV4KSA9PiB7XG4gICAgY29uc3QgdHlwZSA9IGluZGV4IGFzIFRva2VuSWQ7XG4gICAgaWYgKHR5cGUgPj0gVG9rZW5UeXBlLkFuZCkgd29yZHNbbmFtZS50b0xvd2VyQ2FzZSgpXSA9IHR5cGU7XG4gICAgZm9yIChjb25zdCBzeW1ib2wgb2Ygc3ltYm9scykge1xuICAgICAgbGV0IG5vZGUgPSByb290O1xuICAgICAgZm9yIChjb25zdCBjaGFyIG9mIHN5bWJvbCkge1xuICAgICAgICBub2RlID0gbm9kZVtjaGFyLmNoYXJDb2RlQXQoMCldID8/PSBbXTtcbiAgICAgIH1cbiAgICAgIG5vZGUudHlwZSA9IHR5cGU7XG4gICAgfVxuICB9KTtcbiAgcmV0dXJuIHsgd29yZHM6IHdvcmRzLCBvcGVyYXRvcnM6IHJvb3QgfTtcbn1cbmNvbnN0IHRhYmxlcyA9IC8qIEBfX1BVUkVfXyAqLyBsb29rdXBUYWJsZXMoKTtcblxuZnVuY3Rpb24gbnVtYmVyRW5kKHNvdXJjZTogc3RyaW5nLCBjdXJyZW50OiBudW1iZXIpIHtcbiAgd2hpbGUgKGlzRGlnaXQoc291cmNlLmNoYXJBdChjdXJyZW50KSkpIGN1cnJlbnQrKztcbiAgaWYgKHNvdXJjZVtjdXJyZW50XSA9PT0gXCIuXCIgJiYgaXNEaWdpdChzb3VyY2UuY2hhckF0KGN1cnJlbnQgKyAxKSkpIHtcbiAgICBjdXJyZW50Kys7XG4gICAgd2hpbGUgKGlzRGlnaXQoc291cmNlLmNoYXJBdChjdXJyZW50KSkpIGN1cnJlbnQrKztcbiAgfVxuICBpZiAoc291cmNlW2N1cnJlbnRdID09PSBcImVcIiB8fCBzb3VyY2VbY3VycmVudF0gPT09IFwiRVwiKSB7XG4gICAgY3VycmVudCsrO1xuICAgIGlmIChzb3VyY2VbY3VycmVudF0gPT09IFwiLVwiIHx8IHNvdXJjZVtjdXJyZW50XSA9PT0gXCIrXCIpIGN1cnJlbnQrKztcbiAgICB3aGlsZSAoaXNEaWdpdChzb3VyY2UuY2hhckF0KGN1cnJlbnQpKSkgY3VycmVudCsrO1xuICB9XG4gIHJldHVybiBjdXJyZW50O1xufVxuXG5leHBvcnQgY2xhc3MgU2Nhbm5lciB7XG4gIC8qKiBTb3VyY2UgZnJvbSB0aGUgbW9zdCByZWNlbnQgc2Nhbi4gKi9cbiAgcHVibGljIHNvdXJjZTogc3RyaW5nO1xuICAvKiogVG9rZW5zIGVtaXR0ZWQgc28gZmFyLCBpbmNsdWRpbmcgYSBwYXJ0aWFsIHJlc3VsdCBpZiBzY2FubmluZyBmYWlscy4gKi9cbiAgcHVibGljIHRva2VuczogVG9rZW5bXTtcblxuICBwdWJsaWMgc2Nhbihzb3VyY2U6IHN0cmluZyk6IFRva2VuW10ge1xuICAgIHRoaXMuc291cmNlID0gc291cmNlO1xuICAgIGNvbnN0IHRva2VuczogVG9rZW5bXSA9IFtdO1xuICAgIHRoaXMudG9rZW5zID0gdG9rZW5zO1xuICAgIC8vIENvbHVtbnMgY291bnQgZnJvbSB0aGUgbW9zdCByZWNlbnQgbmV3bGluZSB0byB0aGUgZW5kIG9mIGVhY2ggdG9rZW4uXG4gICAgbGV0IGN1cnJlbnQgPSAwLCBsaW5lID0gMSwgbGluZVN0YXJ0ID0gMDtcblxuICAgIHdoaWxlIChjdXJyZW50IDwgc291cmNlLmxlbmd0aCkge1xuICAgICAgY29uc3Qgc3RhcnQgPSBjdXJyZW50O1xuICAgICAgY29uc3QgY2hhciA9IHNvdXJjZVtjdXJyZW50KytdO1xuICAgICAgaWYgKGNoYXIgPT09IFwiXFxuXCIpIHtcbiAgICAgICAgbGluZSsrO1xuICAgICAgICBsaW5lU3RhcnQgPSBjdXJyZW50O1xuICAgICAgICBjb250aW51ZTtcbiAgICAgIH1cbiAgICAgIGlmIChjaGFyID09PSBcIiBcIiB8fCBjaGFyID09PSBcIlxcdFwiIHx8IGNoYXIgPT09IFwiXFxyXCIpIGNvbnRpbnVlO1xuXG4gICAgICBjb25zdCBjb21tZW50ID0gY2hhciA9PT0gXCIvXCIgJiYgY29tbWVudEVuZChzb3VyY2UsIHN0YXJ0KTtcbiAgICAgIGxldCB0eXBlOiBUb2tlbklkLCB0ZXh0OiBzdHJpbmcsIGxpdGVyYWw6IHN0cmluZyB8IG51bWJlciB8IG51bGwgPSBudWxsO1xuICAgICAgaWYgKGNvbW1lbnQgfHwgY2hhciA9PT0gXCInXCIgfHwgY2hhciA9PT0gJ1wiJyB8fCBjaGFyID09PSBcImBcIikge1xuICAgICAgICAvLyBPbmx5IHN0cmluZ3MgYW5kIGNvbW1lbnRzIGNhbiBzcGFuIGxpbmVzLiBBIG1pc3NpbmcgdGVybWluYXRvclxuICAgICAgICAvLyBzdGlsbCBhZHZhbmNlcyB0byBFT0Ygc28gdGhlIGRpYWdub3N0aWMgaGFzIHRoZSByaWdodCBsb2NhdGlvbi5cbiAgICAgICAgY29uc3QgZW5kID0gY29tbWVudCB8fCBzb3VyY2UuaW5kZXhPZihjaGFyLCBjdXJyZW50KTtcbiAgICAgICAgd2hpbGUgKGN1cnJlbnQgPCAoZW5kIDwgMCA/IHNvdXJjZS5sZW5ndGggOiBlbmQpKSB7XG4gICAgICAgICAgaWYgKHNvdXJjZVtjdXJyZW50KytdID09PSBcIlxcblwiKSB7XG4gICAgICAgICAgICBsaW5lKys7XG4gICAgICAgICAgICBsaW5lU3RhcnQgPSBjdXJyZW50O1xuICAgICAgICAgIH1cbiAgICAgICAgfVxuICAgICAgICBpZiAoZW5kIDwgMCkge1xuICAgICAgICAgIGNvbnN0IGxvY2F0aW9uID0geyBzb3VyY2U6IHNvdXJjZSwgbGluZTogbGluZSwgY29sOiBjdXJyZW50IC0gbGluZVN0YXJ0ICsgMSB9O1xuICAgICAgICAgIGlmIChjb21tZW50KSB0aHJvdyBuZXcgS2FzcGVyRXJyb3IoS0Vycm9yQ29kZS5VTlRFUk1JTkFURURfQ09NTUVOVCwge30sIGxvY2F0aW9uKTtcbiAgICAgICAgICB0aHJvdyBuZXcgS2FzcGVyRXJyb3IoS0Vycm9yQ29kZS5VTlRFUk1JTkFURURfU1RSSU5HLCB7IHF1b3RlOiBjaGFyIH0sIGxvY2F0aW9uKTtcbiAgICAgICAgfVxuICAgICAgICBpZiAoY29tbWVudCkgY29udGludWU7XG4gICAgICAgIHR5cGUgPSBjaGFyID09PSBcImBcIiA/IFRva2VuVHlwZS5UZW1wbGF0ZSA6IFRva2VuVHlwZS5TdHJpbmc7XG4gICAgICAgIGN1cnJlbnQrKztcbiAgICAgICAgdGV4dCA9IHNvdXJjZS5zbGljZShzdGFydCwgY3VycmVudCk7XG4gICAgICAgIGxpdGVyYWwgPSB0ZXh0LnNsaWNlKDEsIC0xKTtcbiAgICAgIH0gZWxzZSBpZiAoaXNBbHBoYShjaGFyKSkge1xuICAgICAgICB3aGlsZSAoaXNBbHBoYU51bWVyaWMoc291cmNlLmNoYXJBdChjdXJyZW50KSkpIGN1cnJlbnQrKztcbiAgICAgICAgdGV4dCA9IHNvdXJjZS5zbGljZShzdGFydCwgY3VycmVudCk7XG4gICAgICAgIHR5cGUgPSB0YWJsZXMud29yZHNbdGV4dC50b0xvd2VyQ2FzZSgpXSA/PyBUb2tlblR5cGUuSWRlbnRpZmllcjtcbiAgICAgICAgbGl0ZXJhbCA9IHRleHQ7XG4gICAgICB9IGVsc2UgaWYgKGlzRGlnaXQoY2hhcikpIHtcbiAgICAgICAgY3VycmVudCA9IG51bWJlckVuZChzb3VyY2UsIGN1cnJlbnQpO1xuICAgICAgICB0ZXh0ID0gc291cmNlLnNsaWNlKHN0YXJ0LCBjdXJyZW50KTtcbiAgICAgICAgdHlwZSA9IFRva2VuVHlwZS5OdW1iZXI7XG4gICAgICAgIGxpdGVyYWwgPSBOdW1iZXIodGV4dCk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICBsZXQgb3AgPSB0YWJsZXMub3BlcmF0b3JzW2NoYXIuY2hhckNvZGVBdCgwKV07XG4gICAgICAgIGlmICghb3ApIHtcbiAgICAgICAgICB0aHJvdyBuZXcgS2FzcGVyRXJyb3IoS0Vycm9yQ29kZS5VTkVYUEVDVEVEX0NIQVJBQ1RFUiwgeyBjaGFyOiBjaGFyIH0sXG4gICAgICAgICAgICB7IHNvdXJjZTogc291cmNlLCBsaW5lOiBsaW5lLCBjb2w6IGN1cnJlbnQgLSBsaW5lU3RhcnQgKyAxIH0pO1xuICAgICAgICB9XG4gICAgICAgIHdoaWxlIChvcC5sZW5ndGgpIHtcbiAgICAgICAgICBjb25zdCBsb25nZXIgPSBvcFtzb3VyY2UuY2hhckNvZGVBdChjdXJyZW50KV07XG4gICAgICAgICAgaWYgKCFsb25nZXIpIGJyZWFrO1xuICAgICAgICAgIGN1cnJlbnQrKztcbiAgICAgICAgICBvcCA9IGxvbmdlcjtcbiAgICAgICAgfVxuICAgICAgICB0eXBlID0gb3AudHlwZTtcbiAgICAgICAgdGV4dCA9IHNvdXJjZS5zbGljZShzdGFydCwgY3VycmVudCk7XG4gICAgICB9XG4gICAgICB0b2tlbnMucHVzaChuZXcgVG9rZW4odHlwZSwgdGV4dCwgbGl0ZXJhbCwgbGluZSwgY3VycmVudCAtIGxpbmVTdGFydCArIDEpKTtcbiAgICB9XG4gICAgdG9rZW5zLnB1c2gobmV3IFRva2VuKFRva2VuVHlwZS5Fb2YsIFwiXCIsIG51bGwsIGxpbmUsIDApKTtcbiAgICByZXR1cm4gdG9rZW5zO1xuICB9XG59XG4iLCJleHBvcnQgY2xhc3MgU2NvcGUge1xuICBwdWJsaWMgdmFsdWVzOiBSZWNvcmQ8c3RyaW5nLCBhbnk+O1xuICBwdWJsaWMgcGFyZW50OiBTY29wZTtcbiAgLy8gUHJvamVjdGlvbiBiZWxvbmdzIHRvIHRoZSBsaXZlIHJlbmRlciwgbmV2ZXIgdG8gcmV0YWluZWQgc2xvdCBhcnJheXMuXG4gIHB1YmxpYyBjYWxsZXI/OiBTY29wZTtcblxuICBjb25zdHJ1Y3RvcihwYXJlbnQ/OiBTY29wZSwgZW50aXR5PzogUmVjb3JkPHN0cmluZywgYW55PiwgcHVibGljIGtleWVkOiBib29sZWFuID0gcGFyZW50Py5rZXllZCA/PyBmYWxzZSkge1xuICAgIHRoaXMucGFyZW50ID0gcGFyZW50ID8/IG51bGw7XG4gICAgdGhpcy5jYWxsZXIgPSBwYXJlbnQ/LmNhbGxlcjtcbiAgICB0aGlzLnZhbHVlcyA9IGVudGl0eSA/PyB7fTtcbiAgfVxuXG4gIHB1YmxpYyBpbml0KGVudGl0eT86IFJlY29yZDxzdHJpbmcsIGFueT4pOiB2b2lkIHtcbiAgICB0aGlzLnZhbHVlcyA9IGVudGl0eSA/PyB7fTtcbiAgfVxuXG4gIHB1YmxpYyBzZXQobmFtZTogc3RyaW5nLCB2YWx1ZTogYW55KSB7XG4gICAgdGhpcy52YWx1ZXNbbmFtZV0gPSB2YWx1ZTtcbiAgfVxuXG4gIHB1YmxpYyBnZXQoa2V5OiBzdHJpbmcpOiBhbnkge1xuICAgIGNvbnN0IHZhbHVlID0gdGhpcy52YWx1ZXNba2V5XTtcbiAgICBpZiAodmFsdWUgIT09IHVuZGVmaW5lZCkgcmV0dXJuIHZhbHVlO1xuXG4gICAgY29uc3QgaW1wb3J0ZWQgPSAodGhpcy52YWx1ZXMuY29uc3RydWN0b3IgYXMgYW55KT8uJGltcG9ydHM/LltrZXldO1xuICAgIGlmIChpbXBvcnRlZCAhPT0gdW5kZWZpbmVkKSByZXR1cm4gaW1wb3J0ZWQ7XG5cbiAgICBpZiAodGhpcy5wYXJlbnQgIT09IG51bGwpIHtcbiAgICAgIHJldHVybiB0aGlzLnBhcmVudC5nZXQoa2V5KTtcbiAgICB9XG5cbiAgICByZXR1cm4gd2luZG93W2tleSBhcyBrZXlvZiB0eXBlb2Ygd2luZG93XTtcbiAgfVxufVxuXG4vLyBBbiB1bmRlZmluZWQgYmluZGluZyBzdGlsbCBzaGFkb3dzIHRoZSBvdXRlciBuYW1lLlxuZXhwb3J0IGNsYXNzIExvY2FsU2NvcGUgZXh0ZW5kcyBTY29wZSB7XG4gIHB1YmxpYyBnZXQoa2V5OiBzdHJpbmcpOiBhbnkge1xuICAgIHJldHVybiBrZXkgaW4gdGhpcy52YWx1ZXMgPyB0aGlzLnZhbHVlc1trZXldIDogdGhpcy5wYXJlbnQuZ2V0KGtleSk7XG4gIH1cbn1cblxuLy8gRXZlbnRzIGFuZCBhcnJvd3MgaW50cm9kdWNlIHRlbXBvcmFyeSBiaW5kaW5ncy4gRXhpc3RpbmcgbmFtZXMgYmVsb25nIHRvXG4vLyB0aGVpciBuZWFyZXN0IGxleGljYWwgc2NvcGUuIE5ldmVyIGFzc2lnbiB0aHJvdWdoIGEgY29tcG9uZW50IGJvdW5kYXJ5LlxuZXhwb3J0IGNsYXNzIENhbGxiYWNrU2NvcGUgZXh0ZW5kcyBMb2NhbFNjb3BlIHtcbiAgcHVibGljIHNldChuYW1lOiBzdHJpbmcsIHZhbHVlOiBhbnkpIHtcbiAgICBpZiAobmFtZSBpbiB0aGlzLnZhbHVlcykgcmV0dXJuIHN1cGVyLnNldChuYW1lLCB2YWx1ZSk7XG4gICAgZm9yIChsZXQgc2NvcGUgPSB0aGlzLnBhcmVudDsgc2NvcGU7IHNjb3BlID0gc2NvcGUucGFyZW50KSB7XG4gICAgICBpZiAobmFtZSBpbiBzY29wZS52YWx1ZXMpIHtcbiAgICAgICAgc2NvcGUudmFsdWVzW25hbWVdID0gdmFsdWU7XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cbiAgICAgIGlmIChcIiRpbnN0YW5jZVwiIGluIHNjb3BlLnZhbHVlcykgYnJlYWs7XG4gICAgfVxuICAgIHN1cGVyLnNldChuYW1lLCB2YWx1ZSk7XG4gIH1cbn1cbiIsImltcG9ydCB7IGludGVycG9sYXRpb25FbmQgfSBmcm9tIFwiLi9pbnRlcnBvbGF0aW9uXCI7XG5pbXBvcnQgKiBhcyBFeHByIGZyb20gXCIuL3R5cGVzL2V4cHJlc3Npb25zXCI7XG5pbXBvcnQgeyBTY2FubmVyIH0gZnJvbSBcIi4vc2Nhbm5lclwiO1xuaW1wb3J0IHsgRXhwcmVzc2lvblBhcnNlciBhcyBQYXJzZXIgfSBmcm9tIFwiLi9leHByZXNzaW9uLXBhcnNlclwiO1xuaW1wb3J0IHsgU2NvcGUsIENhbGxiYWNrU2NvcGUgfSBmcm9tIFwiLi9zY29wZVwiO1xuaW1wb3J0ICogYXMgVG9rZW5UeXBlIGZyb20gXCIuL3R5cGVzL3Rva2VuLWlkc1wiO1xuaW1wb3J0ICogYXMgS0Vycm9yQ29kZSBmcm9tIFwiLi90eXBlcy9jb2Rlc1wiO1xuaW1wb3J0IHsgS2FzcGVyRXJyb3IsIEtFcnJvckNvZGVUeXBlIH0gZnJvbSBcIi4vdHlwZXMvZXJyb3JcIjtcblxuLy8gT25seSBhbiB1bmJyb2tlbiBtZW1iZXIvY2FsbCBjaGFpbiBwcm9wYWdhdGVzIGEgc2hvcnQgY2lyY3VpdC4gQSBub3JtYWxcbi8vIHVuZGVmaW5lZCByZXN1bHQgKGluY2x1ZGluZyBvbmUgZnJvbSBhIG1ldGhvZCkgc3RpbGwgcmVxdWlyZXMgYSBuZXcgPy5cbmNvbnN0IHNraXBwZWQgPSBTeW1ib2woKTtcbmNvbnN0IHVud3JhcCA9ICh2YWx1ZTogYW55KSA9PiB2YWx1ZSA9PT0gc2tpcHBlZCA/IHVuZGVmaW5lZCA6IHZhbHVlO1xuXG5leHBvcnQgY2xhc3MgSW50ZXJwcmV0ZXIgaW1wbGVtZW50cyBFeHByLkV4cHJWaXNpdG9yPGFueT4ge1xuICBwdWJsaWMgc2NvcGUgPSBuZXcgU2NvcGUoKTtcbiAgcHJpdmF0ZSBzY2FubmVyID0gbmV3IFNjYW5uZXIoKTtcbiAgcHJpdmF0ZSBwYXJzZXIgPSBuZXcgUGFyc2VyKCk7XG5cbiAgLy8gQ2FjaGVkIHRyZWVzIG11c3QgbmV2ZXIgcmV0YWluIGNvbXBvbmVudCBpbnN0YW5jZXMgb3IgZXZlbnQgb2JqZWN0cy5cbiAgY29uc3RydWN0b3IocHJpdmF0ZSByZWNvcmRSZXN1bHRzID0gdHJ1ZSkge31cblxuICAvKiogRXZhbHVhdGUgb25lIGV4cHJlc3Npb24uIEEgY29udGludW91cyBtZW1iZXIvY2FsbCBjaGFpbiByZXNvbHZlcyBhcyBhIHVuaXQuICovXG4gIHB1YmxpYyBldmFsdWF0ZShleHByOiBFeHByLkV4cHIpOiBhbnkge1xuICAgIGNvbnN0IHJlc3VsdCA9IGV4cHIuYWNjZXB0KHRoaXMpO1xuICAgIGlmICh0aGlzLnJlY29yZFJlc3VsdHMpIGV4cHIucmVzdWx0ID0gcmVzdWx0O1xuICAgIHJldHVybiByZXN1bHQ7XG4gIH1cblxuICBwcml2YXRlIG1lbWJlcihleHByOiBFeHByLkdldCwgcmVmPzogeyByZWNlaXZlcj86IGFueSB9KSB7XG4gICAgY29uc3QgcmVjZWl2ZXIgPSBleHByLmVudGl0eSBpbnN0YW5jZW9mIEV4cHIuVmFyaWFibGUgPyB0aGlzLmV2YWx1YXRlKGV4cHIuZW50aXR5KSA6IHRoaXMuY2hhaW4oZXhwci5lbnRpdHkpO1xuICAgIGlmIChyZWYpIHJlZi5yZWNlaXZlciA9IHJlY2VpdmVyO1xuICAgIGlmIChyZWNlaXZlciA9PT0gc2tpcHBlZCB8fCAocmVjZWl2ZXIgPT0gbnVsbCAmJiBleHByLnR5cGUgPT09IFRva2VuVHlwZS5RdWVzdGlvbkRvdCkpIHJldHVybiBza2lwcGVkO1xuICAgIHJldHVybiByZWNlaXZlclt0aGlzLmV2YWx1YXRlKGV4cHIua2V5KV07XG4gIH1cblxuICBwcml2YXRlIGNoYWluKGV4cHI6IEV4cHIuRXhwciwgcmVmPzogeyByZWNlaXZlcj86IGFueSB9KTogYW55IHtcbiAgICBsZXQgdmFsdWU7XG4gICAgaWYgKGV4cHIgaW5zdGFuY2VvZiBFeHByLkdldCkge1xuICAgICAgdmFsdWUgPSB0aGlzLm1lbWJlcihleHByLCByZWYpO1xuICAgIH0gZWxzZSBpZiAoZXhwciBpbnN0YW5jZW9mIEV4cHIuQ2FsbCkge1xuICAgICAgdmFsdWUgPSB0aGlzLmludm9rZShleHByLmNhbGxlZSwgZXhwci5hcmdzLCBleHByLm9wdGlvbmFsKTtcbiAgICB9IGVsc2UgaWYgKHJlZiAmJiBleHByIGluc3RhbmNlb2YgRXhwci5Hcm91cGluZykge1xuICAgICAgLy8gUGFyZW50aGVzZXMgZW5kIG9wdGlvbmFsIGNoYWluaW5nIGJ1dCBwcmVzZXJ2ZSBhIG1ldGhvZCByZWNlaXZlci5cbiAgICAgIHZhbHVlID0gdW53cmFwKHRoaXMuY2hhaW4oZXhwci5leHByZXNzaW9uLCByZWYpKTtcbiAgICB9IGVsc2Uge1xuICAgICAgcmV0dXJuIHRoaXMuZXZhbHVhdGUoZXhwcik7XG4gICAgfVxuICAgIGlmICh0aGlzLnJlY29yZFJlc3VsdHMpIGV4cHIucmVzdWx0ID0gdW53cmFwKHZhbHVlKTtcbiAgICByZXR1cm4gdmFsdWU7XG4gIH1cblxuICBwcml2YXRlIGludm9rZSh0YXJnZXQ6IEV4cHIuRXhwciwgYXJnczogRXhwci5FeHByW10sIG9wdGlvbmFsOiBib29sZWFuLCBpbml0aWFsOiBhbnlbXSA9IFtdKSB7XG4gICAgY29uc3QgcmVmOiB7IHJlY2VpdmVyPzogYW55IH0gPSB7fTtcbiAgICBjb25zdCBmbiA9IHRoaXMuY2hhaW4odGFyZ2V0LCByZWYpO1xuICAgIGlmIChmbiA9PT0gc2tpcHBlZCB8fCAob3B0aW9uYWwgJiYgZm4gPT0gbnVsbCkpIHJldHVybiBza2lwcGVkO1xuICAgIGNvbnN0IHZhbHVlcyA9IHRoaXMudmFsdWVzKGFyZ3MsIGluaXRpYWwpO1xuICAgIGlmICh0eXBlb2YgZm4gIT09IFwiZnVuY3Rpb25cIikge1xuICAgICAgY29uc3QgbmFtZSA9IHRhcmdldCBpbnN0YW5jZW9mIEV4cHIuVmFyaWFibGUgPyB0YXJnZXQubmFtZS5sZXhlbWUgOiB1bmRlZmluZWQ7XG4gICAgICB0aGlzLmVycm9yKEtFcnJvckNvZGUuTk9UX0FfRlVOQ1RJT04sIHsgY2FsbGVlOiBuYW1lID8/IGZuLCBuYW1lOiBuYW1lIH0sIHRhcmdldC5saW5lKTtcbiAgICB9XG4gICAgcmV0dXJuIFJlZmxlY3QuYXBwbHkoZm4sIHJlZi5yZWNlaXZlciwgdmFsdWVzKTtcbiAgfVxuXG4gIHB1YmxpYyB2aXNpdFBpcGVsaW5lRXhwcihleHByOiBFeHByLlBpcGVsaW5lKTogYW55IHtcbiAgICBjb25zdCBhcmdzID0gW3RoaXMuZXZhbHVhdGUoZXhwci5sZWZ0KV07XG4gICAgY29uc3QgcmlnaHQgPSBleHByLnJpZ2h0O1xuICAgIHJldHVybiB1bndyYXAocmlnaHQgaW5zdGFuY2VvZiBFeHByLkNhbGxcbiAgICAgID8gdGhpcy5pbnZva2UocmlnaHQuY2FsbGVlLCByaWdodC5hcmdzLCByaWdodC5vcHRpb25hbCwgYXJncylcbiAgICAgIDogdGhpcy5pbnZva2UocmlnaHQsIFtdLCBmYWxzZSwgYXJncykpO1xuICB9XG5cbiAgcHVibGljIHZpc2l0QXJyb3dGdW5jdGlvbkV4cHIoZXhwcjogRXhwci5BcnJvd0Z1bmN0aW9uKTogYW55IHtcbiAgICBjb25zdCBjYXB0dXJlZFNjb3BlID0gdGhpcy5zY29wZTtcbiAgICByZXR1cm4gKC4uLmFyZ3M6IGFueVtdKSA9PiB7XG4gICAgICBjb25zdCBwcmV2ID0gdGhpcy5zY29wZTtcbiAgICAgIGNvbnN0IGxvY2FscyA9IE9iamVjdC5jcmVhdGUobnVsbCk7XG4gICAgICBmb3IgKGxldCBpID0gMDsgaSA8IGV4cHIucGFyYW1zLmxlbmd0aDsgaSsrKSB7XG4gICAgICAgIGxvY2Fsc1tleHByLnBhcmFtc1tpXS5sZXhlbWVdID0gYXJnc1tpXTtcbiAgICAgIH1cbiAgICAgIHRoaXMuc2NvcGUgPSBuZXcgQ2FsbGJhY2tTY29wZShjYXB0dXJlZFNjb3BlLCBsb2NhbHMpO1xuICAgICAgdHJ5IHtcbiAgICAgICAgcmV0dXJuIHRoaXMuZXZhbHVhdGUoZXhwci5ib2R5KTtcbiAgICAgIH0gZmluYWxseSB7XG4gICAgICAgIHRoaXMuc2NvcGUgPSBwcmV2O1xuICAgICAgfVxuICAgIH07XG4gIH1cblxuICBwdWJsaWMgZXJyb3IoY29kZTogS0Vycm9yQ29kZVR5cGUsIGFyZ3M6IGFueSA9IHt9LCBsaW5lPzogbnVtYmVyLCBjb2w/OiBudW1iZXIpOiB2b2lkIHtcbiAgICB0aHJvdyBuZXcgS2FzcGVyRXJyb3IoY29kZSwgYXJncywgeyBsaW5lOiBsaW5lLCBjb2w6IGNvbCB9KTtcbiAgfVxuXG4gIHB1YmxpYyB2aXNpdFZhcmlhYmxlRXhwcihleHByOiBFeHByLlZhcmlhYmxlKTogYW55IHtcbiAgICByZXR1cm4gdGhpcy5zY29wZS5nZXQoZXhwci5uYW1lLmxleGVtZSk7XG4gIH1cblxuICBwdWJsaWMgdmlzaXRBc3NpZ25FeHByKGV4cHI6IEV4cHIuQXNzaWduKTogYW55IHtcbiAgICBjb25zdCB2YWx1ZSA9IHRoaXMuZXZhbHVhdGUoZXhwci52YWx1ZSk7XG4gICAgdGhpcy5zY29wZS5zZXQoZXhwci5uYW1lLmxleGVtZSwgdmFsdWUpO1xuICAgIHJldHVybiB2YWx1ZTtcbiAgfVxuXG4gIHB1YmxpYyB2aXNpdEtleUV4cHIoZXhwcjogRXhwci5LZXkpOiBhbnkge1xuICAgIHJldHVybiBleHByLm5hbWUubGl0ZXJhbDtcbiAgfVxuXG4gIHB1YmxpYyB2aXNpdEdldEV4cHIoZXhwcjogRXhwci5HZXQpOiBhbnkge1xuICAgIHJldHVybiB1bndyYXAodGhpcy5tZW1iZXIoZXhwcikpO1xuICB9XG5cbiAgcHVibGljIHZpc2l0U2V0RXhwcihleHByOiBFeHByLlNldCk6IGFueSB7XG4gICAgY29uc3QgZW50aXR5ID0gdGhpcy5ldmFsdWF0ZShleHByLmVudGl0eSk7XG4gICAgY29uc3Qga2V5ID0gdGhpcy5ldmFsdWF0ZShleHByLmtleSk7XG4gICAgY29uc3QgcmhzID0gZXhwci52YWx1ZTtcbiAgICAvLyBDb21wb3VuZCBhc3NpZ25tZW50cyBzaGFyZSB0aGUgc2FtZSB0YXJnZXQgbm9kZXMgd2l0aCB0aGUgYmluYXJ5XG4gICAgLy8gZXhwcmVzc2lvbi4gQW4gaW5kZXBlbmRlbnQgUkhTIG11c3Qgc3RpbGwgZXZhbHVhdGUgaXRzIG93biBvcGVyYW5kcy5cbiAgICBpZiAocmhzIGluc3RhbmNlb2YgRXhwci5CaW5hcnkgJiYgcmhzLmxlZnQgaW5zdGFuY2VvZiBFeHByLkdldCAmJlxuICAgICAgICByaHMubGVmdC5lbnRpdHkgPT09IGV4cHIuZW50aXR5ICYmIHJocy5sZWZ0LmtleSA9PT0gZXhwci5rZXkpIHtcbiAgICAgIGNvbnN0IGxlZnQgPSBlbnRpdHlba2V5XTtcbiAgICAgIGlmICh0aGlzLnJlY29yZFJlc3VsdHMpIHJocy5sZWZ0LnJlc3VsdCA9IGxlZnQ7XG4gICAgICBjb25zdCB2YWx1ZSA9IHRoaXMuYmluYXJ5KHJocywgbGVmdCk7XG4gICAgICBpZiAodGhpcy5yZWNvcmRSZXN1bHRzKSByaHMucmVzdWx0ID0gdmFsdWU7XG4gICAgICByZXR1cm4gZW50aXR5W2tleV0gPSB2YWx1ZTtcbiAgICB9XG4gICAgcmV0dXJuIGVudGl0eVtrZXldID0gdGhpcy5ldmFsdWF0ZShyaHMpO1xuICB9XG5cbiAgcHJpdmF0ZSB1cGRhdGUodGFyZ2V0OiBFeHByLkV4cHIsIGluY3JlbWVudDogbnVtYmVyLCBwcmVmaXg6IGJvb2xlYW4pIHtcbiAgICBsZXQgcmVjZWl2ZXI6IGFueSwga2V5OiBQcm9wZXJ0eUtleSwgdmFsdWU6IGFueTtcbiAgICBpZiAodGFyZ2V0IGluc3RhbmNlb2YgRXhwci5WYXJpYWJsZSkge1xuICAgICAgdmFsdWUgPSB0aGlzLmV2YWx1YXRlKHRhcmdldCk7XG4gICAgfSBlbHNlIGlmICh0YXJnZXQgaW5zdGFuY2VvZiBFeHByLkdldCkge1xuICAgICAgcmVjZWl2ZXIgPSB0aGlzLmV2YWx1YXRlKHRhcmdldC5lbnRpdHkpO1xuICAgICAga2V5ID0gdGhpcy5ldmFsdWF0ZSh0YXJnZXQua2V5KTtcbiAgICAgIHZhbHVlID0gcmVjZWl2ZXJba2V5XTtcbiAgICAgIGlmICh0aGlzLnJlY29yZFJlc3VsdHMpIHRhcmdldC5yZXN1bHQgPSB2YWx1ZTtcbiAgICB9IGVsc2UgaWYgKHByZWZpeCkge1xuICAgICAgcmV0dXJuIHRoaXMuZXJyb3IoS0Vycm9yQ29kZS5JTlZBTElEX1BSRUZJWF9SVkFMVUUsIHsgcmlnaHQ6IHRhcmdldCB9LCB0YXJnZXQubGluZSk7XG4gICAgfSBlbHNlIHtcbiAgICAgIHJldHVybiB0aGlzLmVycm9yKEtFcnJvckNvZGUuSU5WQUxJRF9QT1NURklYX0xWQUxVRSwgeyBlbnRpdHk6IHRhcmdldCB9LCB0YXJnZXQubGluZSk7XG4gICAgfVxuXG4gICAgY29uc3QgcHJldmlvdXMgPSBpbmNyZW1lbnQgPT09IDEgPyB2YWx1ZSsrIDogdmFsdWUtLTtcbiAgICBpZiAodGFyZ2V0IGluc3RhbmNlb2YgRXhwci5WYXJpYWJsZSkgdGhpcy5zY29wZS5zZXQodGFyZ2V0Lm5hbWUubGV4ZW1lLCB2YWx1ZSk7XG4gICAgZWxzZSByZWNlaXZlcltrZXldID0gdmFsdWU7XG4gICAgcmV0dXJuIHByZWZpeCA/IHZhbHVlIDogcHJldmlvdXM7XG4gIH1cblxuICBwdWJsaWMgdmlzaXRQb3N0Zml4RXhwcihleHByOiBFeHByLlBvc3RmaXgpOiBhbnkge1xuICAgIHJldHVybiB0aGlzLnVwZGF0ZShleHByLmVudGl0eSwgZXhwci5pbmNyZW1lbnQsIGZhbHNlKTtcbiAgfVxuXG4gIHByaXZhdGUgdmFsdWVzKGV4cHJlc3Npb25zOiBFeHByLkV4cHJbXSwgdmFsdWVzOiBhbnlbXSA9IFtdKSB7XG4gICAgZm9yIChjb25zdCBleHByIG9mIGV4cHJlc3Npb25zKSB7XG4gICAgICBpZiAoZXhwciBpbnN0YW5jZW9mIEV4cHIuU3ByZWFkKSB2YWx1ZXMucHVzaCguLi50aGlzLmV2YWx1YXRlKGV4cHIudmFsdWUpKTtcbiAgICAgIGVsc2UgdmFsdWVzLnB1c2godGhpcy5ldmFsdWF0ZShleHByKSk7XG4gICAgfVxuICAgIHJldHVybiB2YWx1ZXM7XG4gIH1cblxuICBwdWJsaWMgdmlzaXRMaXN0RXhwcihleHByOiBFeHByLkxpc3QpOiBhbnkge1xuICAgIHJldHVybiB0aGlzLnZhbHVlcyhleHByLnZhbHVlKTtcbiAgfVxuXG4gIHB1YmxpYyB2aXNpdFNwcmVhZEV4cHIoZXhwcjogRXhwci5TcHJlYWQpOiBhbnkge1xuICAgIHJldHVybiB0aGlzLmV2YWx1YXRlKGV4cHIudmFsdWUpO1xuICB9XG5cbiAgcHJvdGVjdGVkIHRlbXBsYXRlUGFyc2Uoc291cmNlOiBzdHJpbmcsIGVhY2ggPSBmYWxzZSkge1xuICAgIGNvbnN0IHRva2VucyA9IHRoaXMuc2Nhbm5lci5zY2FuKHNvdXJjZSk7XG4gICAgcmV0dXJuIGVhY2ggPyBbdGhpcy5wYXJzZXIuZm9yZWFjaCh0b2tlbnMsIHNvdXJjZSldIDogdGhpcy5wYXJzZXIucGFyc2UodG9rZW5zLCBzb3VyY2UpO1xuICB9XG5cbiAgcHJvdGVjdGVkIHN0YXRpYyBpbnRlcnBvbGF0ZSh0ZXh0OiBzdHJpbmcsIHJlc29sdmU6IChzb3VyY2U6IHN0cmluZywgb2Zmc2V0OiBudW1iZXIpID0+IHN0cmluZywgbGl0ZXJhbCA9IGZhbHNlKSB7XG4gICAgLy8gSW4gYCR7e25hbWV9fWAgdGhlIGRvbGxhciBpcyBhIGN1cnJlbmN5IHByZWZpeCBvbiBhIGxlZ2FjeSBwbGFjZWhvbGRlci5cbiAgICBjb25zdCBvcGVuID0gbGl0ZXJhbCA/IC9cXHtcXHt8XFwkXFx7KD8hXFx7KS9nIDogL1xce1xcey9nO1xuICAgIGxldCByZXN1bHQgPSBcIlwiLCBjdXJzb3IgPSAwO1xuICAgIHdoaWxlIChvcGVuLnRlc3QodGV4dCkpIHtcbiAgICAgIGNvbnN0IHN0YXJ0ID0gb3Blbi5sYXN0SW5kZXg7XG4gICAgICBjb25zdCBlbmQgPSBpbnRlcnBvbGF0aW9uRW5kKHRleHQsIHN0YXJ0KTtcbiAgICAgIGlmIChlbmQgPT09IHN0YXJ0KSBjb250aW51ZTtcbiAgICAgIHJlc3VsdCArPSB0ZXh0LnNsaWNlKGN1cnNvciwgc3RhcnQgLSAyKSArIHJlc29sdmUodGV4dC5zbGljZShzdGFydCwgZW5kKSwgc3RhcnQpO1xuICAgICAgY3Vyc29yID0gb3Blbi5sYXN0SW5kZXggPSBlbmQgKyAodGV4dFtzdGFydCAtIDJdID09PSBcIiRcIiA/IDEgOiAyKTtcbiAgICB9XG4gICAgcmV0dXJuIHJlc3VsdCArIHRleHQuc2xpY2UoY3Vyc29yKTtcbiAgfVxuXG4gIHByb3RlY3RlZCBpbnRlcnBvbGF0ZVRlbXBsYXRlKHRleHQ6IHN0cmluZywgbGl0ZXJhbCA9IGZhbHNlKTogc3RyaW5nIHtcbiAgICByZXR1cm4gSW50ZXJwcmV0ZXIuaW50ZXJwb2xhdGUodGV4dCwgc291cmNlID0+IHtcbiAgICAgIGxldCByZXN1bHQgPSBcIlwiO1xuICAgICAgZm9yIChjb25zdCBleHByZXNzaW9uIG9mIHRoaXMudGVtcGxhdGVQYXJzZShzb3VyY2UpKSByZXN1bHQgKz0gU3RyaW5nKHRoaXMuZXZhbHVhdGUoZXhwcmVzc2lvbikpO1xuICAgICAgcmV0dXJuIHJlc3VsdDtcbiAgICB9LCBsaXRlcmFsKTtcbiAgfVxuXG4gIHB1YmxpYyB2aXNpdFRlbXBsYXRlRXhwcihleHByOiBFeHByLlRlbXBsYXRlKTogYW55IHtcbiAgICByZXR1cm4gdGhpcy5pbnRlcnBvbGF0ZVRlbXBsYXRlKGV4cHIudmFsdWUsIHRydWUpO1xuICB9XG5cbiAgcHVibGljIHZpc2l0QmluYXJ5RXhwcihleHByOiBFeHByLkJpbmFyeSk6IGFueSB7XG4gICAgcmV0dXJuIHRoaXMuYmluYXJ5KGV4cHIsIHRoaXMuZXZhbHVhdGUoZXhwci5sZWZ0KSk7XG4gIH1cblxuICBwcml2YXRlIGJpbmFyeShleHByOiBFeHByLkJpbmFyeSwgbGVmdDogYW55KSB7XG4gICAgY29uc3QgcmlnaHQgPSB0aGlzLmV2YWx1YXRlKGV4cHIucmlnaHQpO1xuXG4gICAgc3dpdGNoIChleHByLm9wZXJhdG9yLnR5cGUpIHtcbiAgICAgIGNhc2UgVG9rZW5UeXBlLk1pbnVzOlxuICAgICAgY2FzZSBUb2tlblR5cGUuTWludXNFcXVhbDpcbiAgICAgICAgcmV0dXJuIGxlZnQgLSByaWdodDtcbiAgICAgIGNhc2UgVG9rZW5UeXBlLlNsYXNoOlxuICAgICAgY2FzZSBUb2tlblR5cGUuU2xhc2hFcXVhbDpcbiAgICAgICAgcmV0dXJuIGxlZnQgLyByaWdodDtcbiAgICAgIGNhc2UgVG9rZW5UeXBlLlN0YXI6XG4gICAgICBjYXNlIFRva2VuVHlwZS5TdGFyRXF1YWw6XG4gICAgICAgIHJldHVybiBsZWZ0ICogcmlnaHQ7XG4gICAgICBjYXNlIFRva2VuVHlwZS5QZXJjZW50OlxuICAgICAgY2FzZSBUb2tlblR5cGUuUGVyY2VudEVxdWFsOlxuICAgICAgICByZXR1cm4gbGVmdCAlIHJpZ2h0O1xuICAgICAgY2FzZSBUb2tlblR5cGUuUGx1czpcbiAgICAgIGNhc2UgVG9rZW5UeXBlLlBsdXNFcXVhbDpcbiAgICAgICAgcmV0dXJuIGxlZnQgKyByaWdodDtcbiAgICAgIGNhc2UgVG9rZW5UeXBlLlBpcGU6XG4gICAgICAgIHJldHVybiBsZWZ0IHwgcmlnaHQ7XG4gICAgICBjYXNlIFRva2VuVHlwZS5DYXJldDpcbiAgICAgICAgcmV0dXJuIGxlZnQgXiByaWdodDtcbiAgICAgIGNhc2UgVG9rZW5UeXBlLkdyZWF0ZXI6XG4gICAgICAgIHJldHVybiBsZWZ0ID4gcmlnaHQ7XG4gICAgICBjYXNlIFRva2VuVHlwZS5HcmVhdGVyRXF1YWw6XG4gICAgICAgIHJldHVybiBsZWZ0ID49IHJpZ2h0O1xuICAgICAgY2FzZSBUb2tlblR5cGUuTGVzczpcbiAgICAgICAgcmV0dXJuIGxlZnQgPCByaWdodDtcbiAgICAgIGNhc2UgVG9rZW5UeXBlLkxlc3NFcXVhbDpcbiAgICAgICAgcmV0dXJuIGxlZnQgPD0gcmlnaHQ7XG4gICAgICBjYXNlIFRva2VuVHlwZS5FcXVhbEVxdWFsOlxuICAgICAgY2FzZSBUb2tlblR5cGUuRXF1YWxFcXVhbEVxdWFsOlxuICAgICAgICByZXR1cm4gbGVmdCA9PT0gcmlnaHQ7XG4gICAgICBjYXNlIFRva2VuVHlwZS5CYW5nRXF1YWw6XG4gICAgICBjYXNlIFRva2VuVHlwZS5CYW5nRXF1YWxFcXVhbDpcbiAgICAgICAgcmV0dXJuIGxlZnQgIT09IHJpZ2h0O1xuICAgICAgY2FzZSBUb2tlblR5cGUuSW5zdGFuY2VvZjpcbiAgICAgICAgcmV0dXJuIGxlZnQgaW5zdGFuY2VvZiByaWdodDtcbiAgICAgIGNhc2UgVG9rZW5UeXBlLkluOlxuICAgICAgICByZXR1cm4gbGVmdCBpbiByaWdodDtcbiAgICAgIGNhc2UgVG9rZW5UeXBlLkxlZnRTaGlmdDpcbiAgICAgICAgcmV0dXJuIGxlZnQgPDwgcmlnaHQ7XG4gICAgICBjYXNlIFRva2VuVHlwZS5SaWdodFNoaWZ0OlxuICAgICAgICByZXR1cm4gbGVmdCA+PiByaWdodDtcbiAgICAgIGRlZmF1bHQ6XG4gICAgICAgIHRoaXMuZXJyb3IoS0Vycm9yQ29kZS5VTktOT1dOX0JJTkFSWV9PUEVSQVRPUiwgeyBvcGVyYXRvcjogZXhwci5vcGVyYXRvciB9LCBleHByLmxpbmUpO1xuICAgICAgICByZXR1cm4gbnVsbDsgLy8gdW5yZWFjaGFibGVcbiAgICB9XG4gIH1cblxuICBwdWJsaWMgdmlzaXRMb2dpY2FsRXhwcihleHByOiBFeHByLkxvZ2ljYWwpOiBhbnkge1xuICAgIGNvbnN0IGxlZnQgPSB0aGlzLmV2YWx1YXRlKGV4cHIubGVmdCk7XG5cbiAgICByZXR1cm4gZXhwci5vcGVyYXRvci50eXBlID09PSBUb2tlblR5cGUuT3JcbiAgICAgID8gbGVmdCB8fCB0aGlzLmV2YWx1YXRlKGV4cHIucmlnaHQpXG4gICAgICA6IGxlZnQgJiYgdGhpcy5ldmFsdWF0ZShleHByLnJpZ2h0KTtcbiAgfVxuXG4gIHB1YmxpYyB2aXNpdFRlcm5hcnlFeHByKGV4cHI6IEV4cHIuVGVybmFyeSk6IGFueSB7XG4gICAgcmV0dXJuIHRoaXMuZXZhbHVhdGUoZXhwci5jb25kaXRpb24pXG4gICAgICA/IHRoaXMuZXZhbHVhdGUoZXhwci50aGVuRXhwcilcbiAgICAgIDogdGhpcy5ldmFsdWF0ZShleHByLmVsc2VFeHByKTtcbiAgfVxuXG4gIHB1YmxpYyB2aXNpdE51bGxDb2FsZXNjaW5nRXhwcihleHByOiBFeHByLk51bGxDb2FsZXNjaW5nKTogYW55IHtcbiAgICBjb25zdCBsZWZ0ID0gdGhpcy5ldmFsdWF0ZShleHByLmxlZnQpO1xuICAgIGlmIChsZWZ0ID09IG51bGwpIHtcbiAgICAgIHJldHVybiB0aGlzLmV2YWx1YXRlKGV4cHIucmlnaHQpO1xuICAgIH1cbiAgICByZXR1cm4gbGVmdDtcbiAgfVxuXG4gIHB1YmxpYyB2aXNpdEdyb3VwaW5nRXhwcihleHByOiBFeHByLkdyb3VwaW5nKTogYW55IHtcbiAgICByZXR1cm4gdGhpcy5ldmFsdWF0ZShleHByLmV4cHJlc3Npb24pO1xuICB9XG5cbiAgcHVibGljIHZpc2l0TGl0ZXJhbEV4cHIoZXhwcjogRXhwci5MaXRlcmFsKTogYW55IHtcbiAgICByZXR1cm4gZXhwci52YWx1ZTtcbiAgfVxuXG4gIHB1YmxpYyB2aXNpdFVuYXJ5RXhwcihleHByOiBFeHByLlVuYXJ5KTogYW55IHtcbiAgICBzd2l0Y2ggKGV4cHIub3BlcmF0b3IudHlwZSkge1xuICAgICAgY2FzZSBUb2tlblR5cGUuTWludXM6XG4gICAgICAgIHJldHVybiAtdGhpcy5ldmFsdWF0ZShleHByLnJpZ2h0KTtcbiAgICAgIGNhc2UgVG9rZW5UeXBlLkJhbmc6XG4gICAgICAgIHJldHVybiAhdGhpcy5ldmFsdWF0ZShleHByLnJpZ2h0KTtcbiAgICAgIGNhc2UgVG9rZW5UeXBlLlRpbGRlOlxuICAgICAgICByZXR1cm4gfnRoaXMuZXZhbHVhdGUoZXhwci5yaWdodCk7XG4gICAgICBjYXNlIFRva2VuVHlwZS5QbHVzUGx1czpcbiAgICAgIGNhc2UgVG9rZW5UeXBlLk1pbnVzTWludXM6XG4gICAgICAgIHJldHVybiB0aGlzLnVwZGF0ZShleHByLnJpZ2h0LCBleHByLm9wZXJhdG9yLnR5cGUgPT09IFRva2VuVHlwZS5QbHVzUGx1cyA/IDEgOiAtMSwgdHJ1ZSk7XG4gICAgICBkZWZhdWx0OlxuICAgICAgICB0aGlzLmVycm9yKEtFcnJvckNvZGUuVU5LTk9XTl9VTkFSWV9PUEVSQVRPUiwgeyBvcGVyYXRvcjogZXhwci5vcGVyYXRvciB9LCBleHByLmxpbmUpO1xuICAgICAgICByZXR1cm4gbnVsbDsgLy8gc2hvdWxkIGJlIHVucmVhY2hhYmxlXG4gICAgfVxuICB9XG5cbiAgcHVibGljIHZpc2l0Q2FsbEV4cHIoZXhwcjogRXhwci5DYWxsKTogYW55IHtcbiAgICByZXR1cm4gdW53cmFwKHRoaXMuaW52b2tlKGV4cHIuY2FsbGVlLCBleHByLmFyZ3MsIGV4cHIub3B0aW9uYWwpKTtcbiAgfVxuXG4gIHB1YmxpYyB2aXNpdE5ld0V4cHIoZXhwcjogRXhwci5OZXcpOiBhbnkge1xuICAgIGNvbnN0IGNsYXp6ID0gdGhpcy5ldmFsdWF0ZShleHByLmNsYXp6KTtcblxuICAgIGlmICh0eXBlb2YgY2xhenogIT09IFwiZnVuY3Rpb25cIikge1xuICAgICAgdGhpcy5lcnJvcihcbiAgICAgICAgS0Vycm9yQ29kZS5OT1RfQV9DTEFTUyxcbiAgICAgICAgeyBjbGF6ejogY2xhenogfSxcbiAgICAgICAgZXhwci5saW5lXG4gICAgICApO1xuICAgIH1cblxuICAgIHJldHVybiBuZXcgY2xhenooLi4udGhpcy52YWx1ZXMoZXhwci5hcmdzKSk7XG4gIH1cblxuICBwdWJsaWMgdmlzaXREaWN0aW9uYXJ5RXhwcihleHByOiBFeHByLkRpY3Rpb25hcnkpOiBhbnkge1xuICAgIGNvbnN0IGRpY3Q6IGFueSA9IHt9O1xuICAgIGZvciAoY29uc3QgcHJvcGVydHkgb2YgZXhwci5wcm9wZXJ0aWVzKSB7XG4gICAgICBpZiAocHJvcGVydHkgaW5zdGFuY2VvZiBFeHByLlNwcmVhZCkge1xuICAgICAgICBPYmplY3QuYXNzaWduKGRpY3QsIHRoaXMuZXZhbHVhdGUoKHByb3BlcnR5IGFzIEV4cHIuU3ByZWFkKS52YWx1ZSkpO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgY29uc3Qga2V5ID0gdGhpcy5ldmFsdWF0ZSgocHJvcGVydHkgYXMgRXhwci5TZXQpLmtleSk7XG4gICAgICAgIGNvbnN0IHZhbHVlID0gdGhpcy5ldmFsdWF0ZSgocHJvcGVydHkgYXMgRXhwci5TZXQpLnZhbHVlKTtcbiAgICAgICAgZGljdFtrZXldID0gdmFsdWU7XG4gICAgICB9XG4gICAgfVxuICAgIHJldHVybiBkaWN0O1xuICB9XG5cbiAgcHVibGljIHZpc2l0VHlwZW9mRXhwcihleHByOiBFeHByLlR5cGVvZik6IGFueSB7XG4gICAgcmV0dXJuIHR5cGVvZiB0aGlzLmV2YWx1YXRlKGV4cHIudmFsdWUpO1xuICB9XG5cbiAgcHVibGljIHZpc2l0RWFjaEV4cHIoZXhwcjogRXhwci5FYWNoKTogYW55IHtcbiAgICByZXR1cm4gW1xuICAgICAgZXhwci5uYW1lLmxleGVtZSxcbiAgICAgIGV4cHIua2V5ID8gZXhwci5rZXkubGV4ZW1lIDogbnVsbCxcbiAgICAgIHRoaXMuZXZhbHVhdGUoZXhwci5pdGVyYWJsZSksXG4gICAgXTtcbiAgfVxuXG4gIHZpc2l0Vm9pZEV4cHIoZXhwcjogRXhwci5Wb2lkKTogYW55IHtcbiAgICB0aGlzLmV2YWx1YXRlKGV4cHIudmFsdWUpO1xuICAgIHJldHVybiBcIlwiO1xuICB9XG5cbiAgdmlzaXREZWJ1Z0V4cHIoZXhwcjogRXhwci5Wb2lkKTogYW55IHtcbiAgICBjb25zdCByZXN1bHQgPSB0aGlzLmV2YWx1YXRlKGV4cHIudmFsdWUpO1xuICAgIGNvbnNvbGUubG9nKHJlc3VsdCk7XG4gICAgcmV0dXJuIFwiXCI7XG4gIH1cbn1cblxuLy8gVGhlIHJlbmRlcmVyIHJldXNlcyBzeW50YXggdHJlZXMgYWNyb3NzIHNjb3Blcy4gU3RhbmRhbG9uZSBpbnRlcnByZXRlcnNcbi8vIGNhbiByZWNvcmQgcmVzdWx0cyBvbiB0aG9zZSB0cmVlcywgc28gb25seSBjYWNoZSBpbiB0aGlzIGltcGxlbWVudGF0aW9uLlxuZXhwb3J0IGNsYXNzIFRlbXBsYXRlSW50ZXJwcmV0ZXIgZXh0ZW5kcyBJbnRlcnByZXRlciB7XG4gIHByaXZhdGUgZXhwcmVzc2lvbnMgPSBuZXcgTWFwPHN0cmluZywgRXhwci5FeHByW10+KCk7XG5cbiAgY29uc3RydWN0b3IoKSB7IHN1cGVyKGZhbHNlKTsgfVxuXG4gIHByb3RlY3RlZCB0ZW1wbGF0ZVBhcnNlKHNvdXJjZTogc3RyaW5nLCBlYWNoID0gZmFsc2UpIHtcbiAgICBjb25zdCBrZXkgPSAoZWFjaCA/IFwiZWFjaDpcIiA6IFwiZXhwcjpcIikgKyBzb3VyY2U7XG4gICAgY29uc3QgY2FjaGVkID0gdGhpcy5leHByZXNzaW9ucy5nZXQoa2V5KTtcbiAgICBpZiAoY2FjaGVkKSByZXR1cm4gY2FjaGVkO1xuICAgIGNvbnN0IGV4cHJlc3Npb25zID0gc3VwZXIudGVtcGxhdGVQYXJzZShzb3VyY2UsIGVhY2gpO1xuICAgIGlmICh0aGlzLmV4cHJlc3Npb25zLnNpemUgPj0gNTEyKSB0aGlzLmV4cHJlc3Npb25zLmRlbGV0ZSh0aGlzLmV4cHJlc3Npb25zLmtleXMoKS5uZXh0KCkudmFsdWUhKTtcbiAgICB0aGlzLmV4cHJlc3Npb25zLnNldChrZXksIGV4cHJlc3Npb25zKTtcbiAgICByZXR1cm4gZXhwcmVzc2lvbnM7XG4gIH1cblxuICBwdWJsaWMgZXhlY3V0ZShzb3VyY2U6IHN0cmluZywgc2NvcGUgPSB0aGlzLnNjb3BlLCBlYWNoID0gZmFsc2UsIG9ic2VydmU/OiAodmFsdWU6IHVua25vd24pID0+IHZvaWQpIHtcbiAgICBjb25zdCBwcmV2aW91cyA9IHRoaXMuc2NvcGU7XG4gICAgdGhpcy5zY29wZSA9IHNjb3BlO1xuICAgIHRyeSB7XG4gICAgICBsZXQgcmVzdWx0O1xuICAgICAgZm9yIChjb25zdCBleHByZXNzaW9uIG9mIHRoaXMudGVtcGxhdGVQYXJzZShzb3VyY2UsIGVhY2gpKSB7XG4gICAgICAgIHJlc3VsdCA9IHRoaXMuZXZhbHVhdGUoZXhwcmVzc2lvbik7XG4gICAgICAgIC8vIEEgbGF0ZXIgc3RhdGVtZW50IGNhbiB0aHJvdyBiZWZvcmUgdGhlIGV2ZW50IGhhbmRsZXIgcmV0dXJucy5cbiAgICAgICAgb2JzZXJ2ZT8uKHJlc3VsdCk7XG4gICAgICB9XG4gICAgICByZXR1cm4gcmVzdWx0O1xuICAgIH0gZmluYWxseSB7XG4gICAgICB0aGlzLnNjb3BlID0gcHJldmlvdXM7XG4gICAgfVxuICB9XG5cbiAgcHVibGljIHJlbmRlcih0ZXh0OiBzdHJpbmcpIHtcbiAgICByZXR1cm4gdGhpcy5pbnRlcnBvbGF0ZVRlbXBsYXRlKHRleHQpO1xuICB9XG59XG4iLCJleHBvcnQgYWJzdHJhY3QgY2xhc3MgS05vZGU8UGFyZW50ID0gTm9kZT4ge1xuICAgIHB1YmxpYyBsaW5lOiBudW1iZXI7XG4gICAgcHVibGljIHR5cGU6IHN0cmluZztcbiAgICBwdWJsaWMgYWJzdHJhY3QgYWNjZXB0PFI+KHZpc2l0b3I6IEtOb2RlVmlzaXRvcjxSLCBQYXJlbnQ+LCBwYXJlbnQ/OiBQYXJlbnQpOiBSO1xufVxuXG5leHBvcnQgaW50ZXJmYWNlIEtOb2RlVmlzaXRvcjxSLCBQYXJlbnQgPSBOb2RlPiB7XG4gICAgdmlzaXRFbGVtZW50S05vZGUoa25vZGU6IEVsZW1lbnQ8UGFyZW50PiwgcGFyZW50PzogUGFyZW50KTogUjtcbiAgICB2aXNpdEF0dHJpYnV0ZUtOb2RlKGtub2RlOiBBdHRyaWJ1dGU8UGFyZW50PiwgcGFyZW50PzogUGFyZW50KTogUjtcbiAgICB2aXNpdFRleHRLTm9kZShrbm9kZTogVGV4dDxQYXJlbnQ+LCBwYXJlbnQ/OiBQYXJlbnQpOiBSO1xuICAgIHZpc2l0Q29tbWVudEtOb2RlKGtub2RlOiBDb21tZW50PFBhcmVudD4sIHBhcmVudD86IFBhcmVudCk6IFI7XG4gICAgdmlzaXREb2N0eXBlS05vZGUoa25vZGU6IERvY3R5cGU8UGFyZW50PiwgcGFyZW50PzogUGFyZW50KTogUjtcbn1cblxuZXhwb3J0IGNsYXNzIEVsZW1lbnQ8UGFyZW50ID0gTm9kZT4gZXh0ZW5kcyBLTm9kZTxQYXJlbnQ+IHtcbiAgICBwdWJsaWMgbmFtZTogc3RyaW5nO1xuICAgIHB1YmxpYyBhdHRyaWJ1dGVzOiBLTm9kZVtdO1xuICAgIHB1YmxpYyBjaGlsZHJlbjogS05vZGVbXTtcbiAgICBwdWJsaWMgc2VsZjogYm9vbGVhbjtcblxuICAgIGNvbnN0cnVjdG9yKG5hbWU6IHN0cmluZywgYXR0cmlidXRlczogS05vZGVbXSwgY2hpbGRyZW46IEtOb2RlW10sIHNlbGY6IGJvb2xlYW4sIGxpbmU6IG51bWJlciA9IDApIHtcbiAgICAgICAgc3VwZXIoKTtcbiAgICAgICAgdGhpcy50eXBlID0gJ2VsZW1lbnQnO1xuICAgICAgICB0aGlzLm5hbWUgPSBuYW1lO1xuICAgICAgICB0aGlzLmF0dHJpYnV0ZXMgPSBhdHRyaWJ1dGVzO1xuICAgICAgICB0aGlzLmNoaWxkcmVuID0gY2hpbGRyZW47XG4gICAgICAgIHRoaXMuc2VsZiA9IHNlbGY7XG4gICAgICAgIHRoaXMubGluZSA9IGxpbmU7XG4gICAgfVxuXG4gICAgcHVibGljIGFjY2VwdDxSPih2aXNpdG9yOiBLTm9kZVZpc2l0b3I8UiwgUGFyZW50PiwgcGFyZW50PzogUGFyZW50KTogUiB7XG4gICAgICAgIHJldHVybiB2aXNpdG9yLnZpc2l0RWxlbWVudEtOb2RlKHRoaXMsIHBhcmVudCk7XG4gICAgfVxuXG4gICAgcHVibGljIHRvU3RyaW5nKCk6IHN0cmluZyB7XG4gICAgICAgIHJldHVybiAnS05vZGUuRWxlbWVudCc7XG4gICAgfVxufVxuXG5leHBvcnQgY2xhc3MgQXR0cmlidXRlPFBhcmVudCA9IE5vZGU+IGV4dGVuZHMgS05vZGU8UGFyZW50PiB7XG4gICAgcHVibGljIG5hbWU6IHN0cmluZztcbiAgICBwdWJsaWMgdmFsdWU6IHN0cmluZztcblxuICAgIGNvbnN0cnVjdG9yKG5hbWU6IHN0cmluZywgdmFsdWU6IHN0cmluZywgbGluZTogbnVtYmVyID0gMCkge1xuICAgICAgICBzdXBlcigpO1xuICAgICAgICB0aGlzLnR5cGUgPSAnYXR0cmlidXRlJztcbiAgICAgICAgdGhpcy5uYW1lID0gbmFtZTtcbiAgICAgICAgdGhpcy52YWx1ZSA9IHZhbHVlO1xuICAgICAgICB0aGlzLmxpbmUgPSBsaW5lO1xuICAgIH1cblxuICAgIHB1YmxpYyBhY2NlcHQ8Uj4odmlzaXRvcjogS05vZGVWaXNpdG9yPFIsIFBhcmVudD4sIHBhcmVudD86IFBhcmVudCk6IFIge1xuICAgICAgICByZXR1cm4gdmlzaXRvci52aXNpdEF0dHJpYnV0ZUtOb2RlKHRoaXMsIHBhcmVudCk7XG4gICAgfVxuXG4gICAgcHVibGljIHRvU3RyaW5nKCk6IHN0cmluZyB7XG4gICAgICAgIHJldHVybiAnS05vZGUuQXR0cmlidXRlJztcbiAgICB9XG59XG5cbmV4cG9ydCBjbGFzcyBUZXh0PFBhcmVudCA9IE5vZGU+IGV4dGVuZHMgS05vZGU8UGFyZW50PiB7XG4gICAgcHVibGljIHZhbHVlOiBzdHJpbmc7XG5cbiAgICBjb25zdHJ1Y3Rvcih2YWx1ZTogc3RyaW5nLCBsaW5lOiBudW1iZXIgPSAwKSB7XG4gICAgICAgIHN1cGVyKCk7XG4gICAgICAgIHRoaXMudHlwZSA9ICd0ZXh0JztcbiAgICAgICAgdGhpcy52YWx1ZSA9IHZhbHVlO1xuICAgICAgICB0aGlzLmxpbmUgPSBsaW5lO1xuICAgIH1cblxuICAgIHB1YmxpYyBhY2NlcHQ8Uj4odmlzaXRvcjogS05vZGVWaXNpdG9yPFIsIFBhcmVudD4sIHBhcmVudD86IFBhcmVudCk6IFIge1xuICAgICAgICByZXR1cm4gdmlzaXRvci52aXNpdFRleHRLTm9kZSh0aGlzLCBwYXJlbnQpO1xuICAgIH1cblxuICAgIHB1YmxpYyB0b1N0cmluZygpOiBzdHJpbmcge1xuICAgICAgICByZXR1cm4gJ0tOb2RlLlRleHQnO1xuICAgIH1cbn1cblxuZXhwb3J0IGNsYXNzIENvbW1lbnQ8UGFyZW50ID0gTm9kZT4gZXh0ZW5kcyBLTm9kZTxQYXJlbnQ+IHtcbiAgICBwdWJsaWMgdmFsdWU6IHN0cmluZztcblxuICAgIGNvbnN0cnVjdG9yKHZhbHVlOiBzdHJpbmcsIGxpbmU6IG51bWJlciA9IDApIHtcbiAgICAgICAgc3VwZXIoKTtcbiAgICAgICAgdGhpcy50eXBlID0gJ2NvbW1lbnQnO1xuICAgICAgICB0aGlzLnZhbHVlID0gdmFsdWU7XG4gICAgICAgIHRoaXMubGluZSA9IGxpbmU7XG4gICAgfVxuXG4gICAgcHVibGljIGFjY2VwdDxSPih2aXNpdG9yOiBLTm9kZVZpc2l0b3I8UiwgUGFyZW50PiwgcGFyZW50PzogUGFyZW50KTogUiB7XG4gICAgICAgIHJldHVybiB2aXNpdG9yLnZpc2l0Q29tbWVudEtOb2RlKHRoaXMsIHBhcmVudCk7XG4gICAgfVxuXG4gICAgcHVibGljIHRvU3RyaW5nKCk6IHN0cmluZyB7XG4gICAgICAgIHJldHVybiAnS05vZGUuQ29tbWVudCc7XG4gICAgfVxufVxuXG5leHBvcnQgY2xhc3MgRG9jdHlwZTxQYXJlbnQgPSBOb2RlPiBleHRlbmRzIEtOb2RlPFBhcmVudD4ge1xuICAgIHB1YmxpYyB2YWx1ZTogc3RyaW5nO1xuXG4gICAgY29uc3RydWN0b3IodmFsdWU6IHN0cmluZywgbGluZTogbnVtYmVyID0gMCkge1xuICAgICAgICBzdXBlcigpO1xuICAgICAgICB0aGlzLnR5cGUgPSAnZG9jdHlwZSc7XG4gICAgICAgIHRoaXMudmFsdWUgPSB2YWx1ZTtcbiAgICAgICAgdGhpcy5saW5lID0gbGluZTtcbiAgICB9XG5cbiAgICBwdWJsaWMgYWNjZXB0PFI+KHZpc2l0b3I6IEtOb2RlVmlzaXRvcjxSLCBQYXJlbnQ+LCBwYXJlbnQ/OiBQYXJlbnQpOiBSIHtcbiAgICAgICAgcmV0dXJuIHZpc2l0b3IudmlzaXREb2N0eXBlS05vZGUodGhpcywgcGFyZW50KTtcbiAgICB9XG5cbiAgICBwdWJsaWMgdG9TdHJpbmcoKTogc3RyaW5nIHtcbiAgICAgICAgcmV0dXJuICdLTm9kZS5Eb2N0eXBlJztcbiAgICB9XG59XG5cbiIsImltcG9ydCB7IGludGVycG9sYXRpb25FbmQgfSBmcm9tIFwiLi9pbnRlcnBvbGF0aW9uXCI7XG5pbXBvcnQgKiBhcyBLRXJyb3JDb2RlIGZyb20gXCIuL3R5cGVzL2NvZGVzXCI7XG5pbXBvcnQgeyBLYXNwZXJFcnJvciwgS0Vycm9yQ29kZVR5cGUgfSBmcm9tIFwiLi90eXBlcy9lcnJvclwiO1xuaW1wb3J0ICogYXMgTm9kZSBmcm9tIFwiLi90eXBlcy9ub2Rlc1wiO1xuaW1wb3J0IHsgU2VsZkNsb3NpbmdUYWdzLCBXaGl0ZVNwYWNlcyB9IGZyb20gXCIuL3R5cGVzL3Rva2VuXCI7XG5cbmV4cG9ydCBjbGFzcyBUZW1wbGF0ZVBhcnNlciB7XG4gIHB1YmxpYyBjdXJyZW50OiBudW1iZXI7XG4gIHB1YmxpYyBsaW5lOiBudW1iZXI7XG4gIHB1YmxpYyBjb2w6IG51bWJlcjtcbiAgcHVibGljIHNvdXJjZTogc3RyaW5nO1xuICBwdWJsaWMgbm9kZXM6IE5vZGUuS05vZGVbXTtcblxuICBwdWJsaWMgcGFyc2Uoc291cmNlOiBzdHJpbmcpOiBOb2RlLktOb2RlW10ge1xuICAgIHRoaXMuY3VycmVudCA9IDA7XG4gICAgdGhpcy5saW5lID0gMTtcbiAgICB0aGlzLmNvbCA9IDE7XG4gICAgdGhpcy5zb3VyY2UgPSBzb3VyY2U7XG4gICAgdGhpcy5ub2RlcyA9IFtdO1xuXG4gICAgY2hpbGRyZW4odGhpcywgdGhpcy5ub2Rlcyk7XG4gICAgdGhpcy5zb3VyY2UgPSBcIlwiO1xuICAgIHJldHVybiB0aGlzLm5vZGVzO1xuICB9XG59XG5cbmZ1bmN0aW9uIG1hdGNoKGN1cnNvcjogVGVtcGxhdGVQYXJzZXIsIHRleHQ6IHN0cmluZyk6IGJvb2xlYW4ge1xuICBpZiAoIWNoZWNrKGN1cnNvciwgdGV4dCkpIHJldHVybiBmYWxzZTtcbiAgY3Vyc29yLmN1cnJlbnQgKz0gdGV4dC5sZW5ndGg7XG4gIGN1cnNvci5jb2wgKz0gdGV4dC5sZW5ndGg7XG4gIHJldHVybiB0cnVlO1xufVxuXG5mdW5jdGlvbiBhZHZhbmNlKGN1cnNvcjogVGVtcGxhdGVQYXJzZXIsIGNsb3Npbmc/OiBzdHJpbmcgfCBzdHJpbmdbXSk6IHZvaWQge1xuICBpZiAoZW9mKGN1cnNvcikpIHtcbiAgICBlcnJvcihjdXJzb3IsIEtFcnJvckNvZGUuVU5FWFBFQ1RFRF9FT0YsIHsgZW9mRXJyb3I6IGBFeHBlY3RlZCBjbG9zaW5nICR7Y2xvc2luZ31gIH0pO1xuICB9XG4gIGlmIChjdXJzb3Iuc291cmNlW2N1cnNvci5jdXJyZW50XSA9PT0gXCJcXG5cIikge1xuICAgIGN1cnNvci5saW5lICs9IDE7XG4gICAgY3Vyc29yLmNvbCA9IDA7XG4gIH1cbiAgY3Vyc29yLmN1cnJlbnQrKztcbiAgY3Vyc29yLmNvbCsrO1xufVxuXG5mdW5jdGlvbiBjaGVjayhjdXJzb3I6IFRlbXBsYXRlUGFyc2VyLCB0ZXh0OiBzdHJpbmcpOiBib29sZWFuIHtcbiAgcmV0dXJuIGN1cnNvci5zb3VyY2Uuc3RhcnRzV2l0aCh0ZXh0LCBjdXJzb3IuY3VycmVudCk7XG59XG5cbmZ1bmN0aW9uIGVvZihjdXJzb3I6IFRlbXBsYXRlUGFyc2VyKTogYm9vbGVhbiB7XG4gIHJldHVybiBjdXJzb3IuY3VycmVudCA+PSBjdXJzb3Iuc291cmNlLmxlbmd0aDtcbn1cblxuZnVuY3Rpb24gZXJyb3IoY3Vyc29yOiBUZW1wbGF0ZVBhcnNlciwgY29kZTogS0Vycm9yQ29kZVR5cGUsIGFyZ3M6IHVua25vd24gPSB7fSk6IG5ldmVyIHtcbiAgdGhyb3cgbmV3IEthc3BlckVycm9yKGNvZGUsIGFyZ3MsIGN1cnNvcik7XG59XG5cbmZ1bmN0aW9uIGNoaWxkcmVuKGN1cnNvcjogVGVtcGxhdGVQYXJzZXIsIG5vZGVzOiBOb2RlLktOb2RlW10sIG5hbWU/OiBzdHJpbmcpIHtcbiAgd2hpbGUgKHRydWUpIHtcbiAgICB3aGl0ZXNwYWNlKGN1cnNvcik7XG4gICAgaWYgKGVvZihjdXJzb3IpKSBicmVhaztcbiAgICBpZiAobWF0Y2goY3Vyc29yLCBcIjwvXCIpKSB7XG4gICAgICBpZiAoIW5hbWUpIGVycm9yKGN1cnNvciwgS0Vycm9yQ29kZS5VTkVYUEVDVEVEX0NMT1NJTkdfVEFHKTtcbiAgICAgIGlmIChtYXRjaChjdXJzb3IsIG5hbWUpKSB7XG4gICAgICAgIHdoaXRlc3BhY2UoY3Vyc29yKTtcbiAgICAgICAgaWYgKG1hdGNoKGN1cnNvciwgXCI+XCIpKSByZXR1cm47XG4gICAgICB9XG4gICAgICBicmVhaztcbiAgICB9XG4gICAgaWYgKG1hdGNoKGN1cnNvciwgXCI8IS0tXCIpKSB1bnRpbChjdXJzb3IsIFwiLS0+XCIpO1xuICAgIGVsc2UgaWYgKG1hdGNoKGN1cnNvciwgXCI8IWRvY3R5cGVcIikgfHwgbWF0Y2goY3Vyc29yLCBcIjwhRE9DVFlQRVwiKSkge1xuICAgICAgbm9kZXMucHVzaChuZXcgTm9kZS5Eb2N0eXBlKHVudGlsKGN1cnNvciwgXCI+XCIpLnRyaW0oKSwgY3Vyc29yLmxpbmUpKTtcbiAgICB9IGVsc2UgaWYgKG1hdGNoKGN1cnNvciwgXCI8XCIpKSBub2Rlcy5wdXNoKGVsZW1lbnQoY3Vyc29yKSk7XG4gICAgZWxzZSB0ZXh0KGN1cnNvciwgbm9kZXMpO1xuICB9XG4gIGlmIChuYW1lKSBlcnJvcihjdXJzb3IsIEtFcnJvckNvZGUuRVhQRUNURURfQ0xPU0lOR19UQUcsIHsgbmFtZTogbmFtZSB9KTtcbn1cblxuZnVuY3Rpb24gZWxlbWVudChjdXJzb3I6IFRlbXBsYXRlUGFyc2VyKTogTm9kZS5LTm9kZSB7XG4gIGNvbnN0IGxpbmUgPSBjdXJzb3IubGluZTtcbiAgY29uc3QgbmFtZSA9IGlkZW50aWZpZXIoY3Vyc29yLCBcIi9cIiwgXCI+XCIpO1xuICBpZiAoIW5hbWUpIHtcbiAgICBlcnJvcihjdXJzb3IsIEtFcnJvckNvZGUuRVhQRUNURURfVEFHX05BTUUpO1xuICB9XG5cbiAgY29uc3QgYXR0cnMgPSBhdHRyaWJ1dGVzKGN1cnNvcik7XG5cbiAgY29uc3QgZXhwbGljaXQgPSBtYXRjaChjdXJzb3IsIFwiLz5cIik7XG4gIGNvbnN0IHNlbGYgPSBleHBsaWNpdCB8fCBTZWxmQ2xvc2luZ1RhZ3MuaW5jbHVkZXMobmFtZSk7XG4gIGlmICghZXhwbGljaXQgJiYgIW1hdGNoKGN1cnNvciwgXCI+XCIpKSB7XG4gICAgZXJyb3IoY3Vyc29yLCBLRXJyb3JDb2RlLkVYUEVDVEVEX0NMT1NJTkdfQlJBQ0tFVCk7XG4gIH1cbiAgY29uc3QgY29udGVudHM6IE5vZGUuS05vZGVbXSA9IFtdO1xuICBpZiAoIXNlbGYpIGNoaWxkcmVuKGN1cnNvciwgY29udGVudHMsIG5hbWUpO1xuICByZXR1cm4gbmV3IE5vZGUuRWxlbWVudChuYW1lLCBhdHRycywgY29udGVudHMsIHNlbGYsIGxpbmUpO1xufVxuXG5mdW5jdGlvbiBhdHRyaWJ1dGVzKGN1cnNvcjogVGVtcGxhdGVQYXJzZXIpOiBOb2RlLkF0dHJpYnV0ZVtdIHtcbiAgY29uc3QgYXR0cmlidXRlczogTm9kZS5BdHRyaWJ1dGVbXSA9IFtdO1xuICB3aGlsZSAoIWNoZWNrKGN1cnNvciwgXCI+XCIpICYmICFjaGVjayhjdXJzb3IsIFwiLz5cIikgJiYgIWVvZihjdXJzb3IpKSB7XG4gICAgY29uc3QgbGluZSA9IGN1cnNvci5saW5lO1xuICAgIGNvbnN0IG5hbWUgPSBpZGVudGlmaWVyKGN1cnNvciwgXCI9XCIsIFwiPlwiLCBcIi8+XCIpO1xuICAgIGlmICghbmFtZSkgZXJyb3IoY3Vyc29yLCBLRXJyb3JDb2RlLkJMQU5LX0FUVFJJQlVURV9OQU1FKTtcbiAgICBsZXQgdmFsdWUgPSBcIlwiO1xuICAgIGlmIChtYXRjaChjdXJzb3IsIFwiPVwiKSkge1xuICAgICAgd2hpdGVzcGFjZShjdXJzb3IpO1xuICAgICAgY29uc3QgcXVvdGUgPSBjdXJzb3Iuc291cmNlW2N1cnNvci5jdXJyZW50XTtcbiAgICAgIGlmIChtYXRjaChjdXJzb3IsIFwiJ1wiKSB8fCBtYXRjaChjdXJzb3IsICdcIicpKSB2YWx1ZSA9IHVudGlsKGN1cnNvciwgcXVvdGUpO1xuICAgICAgZWxzZSB2YWx1ZSA9IGlkZW50aWZpZXIoY3Vyc29yLCBcIj5cIiwgXCIvPlwiKTtcbiAgICAgIHdoaXRlc3BhY2UoY3Vyc29yKTtcbiAgICB9XG4gICAgYXR0cmlidXRlcy5wdXNoKG5ldyBOb2RlLkF0dHJpYnV0ZShuYW1lLCBkZWNvZGVFbnRpdGllcyh2YWx1ZSksIGxpbmUpKTtcbiAgfVxuICByZXR1cm4gYXR0cmlidXRlcztcbn1cblxuZnVuY3Rpb24gdGV4dChjdXJzb3I6IFRlbXBsYXRlUGFyc2VyLCBub2RlczogTm9kZS5LTm9kZVtdKSB7XG4gIGNvbnN0IHN0YXJ0ID0gY3Vyc29yLmN1cnJlbnQ7XG4gIGNvbnN0IGxpbmUgPSBjdXJzb3IubGluZTtcbiAgd2hpbGUgKCFlb2YoY3Vyc29yKSAmJiAhY2hlY2soY3Vyc29yLCBcIjxcIikpIHtcbiAgICBpZiAobWF0Y2goY3Vyc29yLCBcInt7XCIpKSB7XG4gICAgICBjb25zdCBlbmQgPSBpbnRlcnBvbGF0aW9uRW5kKGN1cnNvci5zb3VyY2UsIGN1cnNvci5jdXJyZW50LCBjdXJzb3IpO1xuICAgICAgd2hpbGUgKGN1cnNvci5jdXJyZW50IDwgZW5kICsgMikgYWR2YW5jZShjdXJzb3IpO1xuICAgIH0gZWxzZSBhZHZhbmNlKGN1cnNvcik7XG4gIH1cbiAgY29uc3QgcmF3ID0gY3Vyc29yLnNvdXJjZS5zbGljZShzdGFydCwgY3Vyc29yLmN1cnJlbnQpLnRyaW0oKTtcbiAgaWYgKHJhdykgbm9kZXMucHVzaChuZXcgTm9kZS5UZXh0KGRlY29kZUVudGl0aWVzKHJhdyksIGxpbmUpKTtcbn1cblxuZnVuY3Rpb24gZGVjb2RlRW50aXRpZXModGV4dDogc3RyaW5nKTogc3RyaW5nIHtcbiAgaWYgKCF0ZXh0LmluY2x1ZGVzKFwiJlwiKSkgcmV0dXJuIHRleHQ7XG4gIHJldHVybiB0ZXh0XG4gICAgLnJlcGxhY2UoLyZuYnNwOy9nLCBcIlxcdTAwYTBcIilcbiAgICAucmVwbGFjZSgvJmx0Oy9nLCBcIjxcIilcbiAgICAucmVwbGFjZSgvJmd0Oy9nLCBcIj5cIilcbiAgICAucmVwbGFjZSgvJnF1b3Q7L2csICdcIicpXG4gICAgLnJlcGxhY2UoLyZhcG9zOy9nLCBcIidcIilcbiAgICAucmVwbGFjZSgvJmFtcDsvZywgXCImXCIpOyAvLyBtdXN0IGJlIGxhc3QgdG8gYXZvaWQgZG91YmxlLWRlY29kaW5nXG59XG5cbmZ1bmN0aW9uIGlzU3BhY2UoY3Vyc29yOiBUZW1wbGF0ZVBhcnNlcikge1xuICByZXR1cm4gKFdoaXRlU3BhY2VzIGFzIHJlYWRvbmx5IHN0cmluZ1tdKS5pbmNsdWRlcyhjdXJzb3Iuc291cmNlW2N1cnNvci5jdXJyZW50XSk7XG59XG5cbmZ1bmN0aW9uIHdoaXRlc3BhY2UoY3Vyc29yOiBUZW1wbGF0ZVBhcnNlcik6IHZvaWQge1xuICB3aGlsZSAoaXNTcGFjZShjdXJzb3IpKSBhZHZhbmNlKGN1cnNvcik7XG59XG5cbi8vIFRoZSBmaXJzdCBkZWxpbWl0ZXIgdmFyaWVzIGJ5IGNvbnRleHQuIEFsbCBpZGVudGlmaWVycyBlbmQgYXQgPiBvciAvPi5cbi8vIEtlZXAgdGhlIGZ1bGwgbGlzdCBmb3IgdW5maW5pc2hlZC1pbnB1dCBkaWFnbm9zdGljcy5cbnR5cGUgRGVsaW1pdGVycyA9IFtcIi9cIiwgXCI+XCJdIHwgW1wiPVwiLCBcIj5cIiwgXCIvPlwiXSB8IFtcIj5cIiwgXCIvPlwiXTtcblxuZnVuY3Rpb24gaWRlbnRpZmllcihjdXJzb3I6IFRlbXBsYXRlUGFyc2VyLCAuLi5jbG9zaW5nOiBEZWxpbWl0ZXJzKTogc3RyaW5nIHtcbiAgd2hpdGVzcGFjZShjdXJzb3IpO1xuICBjb25zdCBzdGFydCA9IGN1cnNvci5jdXJyZW50O1xuICB3aGlsZSAoIWlzU3BhY2UoY3Vyc29yKSkge1xuICAgIGNvbnN0IGMgPSBjdXJzb3Iuc291cmNlW2N1cnNvci5jdXJyZW50XTtcbiAgICBpZiAoYyA9PT0gXCI+XCIgfHwgYyA9PT0gY2xvc2luZ1swXSB8fCAoYyA9PT0gXCIvXCIgJiYgY2hlY2soY3Vyc29yLCBcIi8+XCIpKSkgYnJlYWs7XG4gICAgYWR2YW5jZShjdXJzb3IsIGNsb3NpbmcpO1xuICB9XG4gIGNvbnN0IG5hbWUgPSBjdXJzb3Iuc291cmNlLnNsaWNlKHN0YXJ0LCBjdXJzb3IuY3VycmVudCkudHJpbSgpO1xuICB3aGl0ZXNwYWNlKGN1cnNvcik7XG4gIHJldHVybiBuYW1lO1xufVxuXG5mdW5jdGlvbiB1bnRpbChjdXJzb3I6IFRlbXBsYXRlUGFyc2VyLCBjbG9zaW5nOiBzdHJpbmcpOiBzdHJpbmcge1xuICBjb25zdCBzdGFydCA9IGN1cnNvci5jdXJyZW50O1xuICB3aGlsZSAoIW1hdGNoKGN1cnNvciwgY2xvc2luZykpIGFkdmFuY2UoY3Vyc29yLCBjbG9zaW5nKTtcbiAgcmV0dXJuIGN1cnNvci5zb3VyY2Uuc2xpY2Uoc3RhcnQsIGN1cnNvci5jdXJyZW50IC0gY2xvc2luZy5sZW5ndGgpO1xufVxuIiwiaW1wb3J0ICogYXMgS0Vycm9yQ29kZSBmcm9tIFwiLi90eXBlcy9jb2Rlc1wiO1xuaW1wb3J0IHsgS2FzcGVyRXJyb3IgfSBmcm9tIFwiLi90eXBlcy9lcnJvclwiO1xuaW1wb3J0IHsgdW50cmFja2VkIH0gZnJvbSBcIi4vc2lnbmFsXCI7XG5pbXBvcnQgdHlwZSB7IEF0dHJpYnV0ZSwgS05vZGUgfSBmcm9tIFwiLi90eXBlcy9ub2Rlc1wiO1xuXG5mdW5jdGlvbiBydW50aW1lRXJyb3IoY2F1c2U6IHVua25vd24sIG1lc3NhZ2UgPSBcIlVua25vd24gZXJyb3JcIikge1xuICBjb25zdCBlcnJvciA9IG5ldyBLYXNwZXJFcnJvcihLRXJyb3JDb2RlLlJVTlRJTUVfRVJST1IsIHsgbWVzc2FnZTogbWVzc2FnZSB9KTtcbiAgZXJyb3IuY2F1c2UgPSBjYXVzZTtcbiAgcmV0dXJuIGVycm9yO1xufVxuXG5mdW5jdGlvbiBkaWFnbm9zdGljKGNhdXNlOiB1bmtub3duLCB0YWc/OiBzdHJpbmcpIHtcbiAgdHJ5IHtcbiAgICBpZiAoY2F1c2UgaW5zdGFuY2VvZiBLYXNwZXJFcnJvcikge1xuICAgICAgLy8gUHJlc2VydmUgaW5uZXIgbG9jYXRpb25zIHdoaWxlIGFubm90YXRpbmcgYSBmcmVzaCBjb3B5IG9mIGFcbiAgICAgIC8vIHNoYXJlZCBlcnJvci4gRm9ybWF0dGluZyBpdHMgYXJndW1lbnRzIHR3aWNlIGNvdWxkIGludm9rZSBnZXR0ZXJzLlxuICAgICAgaWYgKGNhdXNlLmRpcmVjdGl2ZSB8fCAodGFnICYmIGNhdXNlLnRhZ05hbWUpKSByZXR1cm4gY2F1c2U7XG4gICAgICBjb25zdCBjb3B5ID0gbmV3IEthc3BlckVycm9yKGNhdXNlLmNvZGUpO1xuICAgICAgY29weS5saW5lID0gY2F1c2UubGluZTtcbiAgICAgIGNvcHkuY29sID0gY2F1c2UuY29sO1xuICAgICAgY29weS5hcmdzID0gY2F1c2UuYXJncztcbiAgICAgIGNvcHkudGFnTmFtZSA9IGNhdXNlLnRhZ05hbWU7XG4gICAgICBjb3B5Lm1lc3NhZ2UgPSBjYXVzZS5tZXNzYWdlO1xuICAgICAgY29weS5jYXVzZSA9IGNhdXNlO1xuICAgICAgcmV0dXJuIGNvcHk7XG4gICAgfVxuICAgIHJldHVybiBydW50aW1lRXJyb3IoY2F1c2UsIFN0cmluZygoY2F1c2UgYXMgRXJyb3IpPy5tZXNzYWdlID8/IGNhdXNlKSk7XG4gIH0gY2F0Y2gge1xuICAgIHJldHVybiBydW50aW1lRXJyb3IoY2F1c2UpO1xuICB9XG59XG5cbi8vIEZvcm1hdHRpbmcsIG1ldGFkYXRhIGdldHRlcnMgYW5kIGV2ZW4gaW5zdGFuY2VvZiBjYW4gZmFpbCBmb3IgdXNlciB2YWx1ZXMuXG4vLyBLZWVwIHRoZSBvcmlnaW5hbCBjYXVzZSBhbmQgbmV2ZXIgdGhyb3cgYSBkaWFnbm9zdGljIGludG8gdGhlIHdyaXRpbmcgYXBwLlxuZXhwb3J0IGZ1bmN0aW9uIGJpbmRpbmdFcnJvcihjYXVzZTogdW5rbm93biwgaW5zdGFuY2U6IGFueSwgbm9kZTogS05vZGUsIG1vZGU6IHN0cmluZykge1xuICByZXR1cm4gdW50cmFja2VkKCgpID0+IHtcbiAgICBjb25zdCBlcnIgPSBkaWFnbm9zdGljKGNhdXNlKTtcbiAgICB0cnkge1xuICAgICAgaWYgKGVyci5kaXJlY3RpdmUpIHJldHVybiBlcnI7XG5cbiAgICAgIGNvbnN0IHNvdXJjZSA9IGluc3RhbmNlPy5jb25zdHJ1Y3Rvcj8uJHNvdXJjZTtcbiAgICAgIGVyci5jb21wb25lbnQgPSBpbnN0YW5jZT8uY29uc3RydWN0b3I/Lm5hbWU7XG4gICAgICBlcnIuZmlsZSA9IHNvdXJjZT8uZmlsZTtcbiAgICAgIGVyci5saW5lID0gKHNvdXJjZT8ub2Zmc2V0ID8/IDApICsgbm9kZS5saW5lO1xuICAgICAgZXJyLmRpcmVjdGl2ZSA9IG5vZGUudHlwZSA9PT0gXCJhdHRyaWJ1dGVcIiA/IChub2RlIGFzIEF0dHJpYnV0ZSkubmFtZSA6IFwie3sgfX1cIjtcbiAgICAgIGVyci5tZXNzYWdlICs9IGBcXG4gIGF0ICR7ZXJyLmZpbGUgPz8gZXJyLmNvbXBvbmVudCA/PyBcInRlbXBsYXRlXCJ9OiR7ZXJyLmxpbmV9ICgke2Vyci5kaXJlY3RpdmV9KWA7XG5cbiAgICAgIGNvbnN0IG5hbWUgPSBtb2RlID09PSBcImRldmVsb3BtZW50XCIgJiYgZXJyLmNvZGUgPT09IEtFcnJvckNvZGUuTk9UX0FfRlVOQ1RJT04gJiZcbiAgICAgICAgT2JqZWN0LmdldE93blByb3BlcnR5RGVzY3JpcHRvcihlcnIuYXJncywgXCJuYW1lXCIpPy52YWx1ZTtcbiAgICAgIGlmICh0eXBlb2YgbmFtZSA9PT0gXCJzdHJpbmdcIiAmJiBuYW1lICYmIGluc3RhbmNlKSB7XG4gICAgICAgIC8vIFN1Z2dlc3QgYSBtZXRob2Qgb25lIGluc2VydGlvbiwgZGVsZXRpb24gb3Igc3Vic3RpdHV0aW9uIGF3YXkuXG4gICAgICAgIGNvbnN0IHNpbWlsYXIgPSBPYmplY3Qua2V5cyhpbnN0YW5jZSkuZmluZChrZXkgPT4ge1xuICAgICAgICAgIGlmIChrZXkgPT09IG5hbWUpIHJldHVybiBmYWxzZTtcbiAgICAgICAgICBsZXQgaSA9IDA7XG4gICAgICAgICAgd2hpbGUgKGtleVtpXSA9PT0gbmFtZVtpXSkgaSsrO1xuICAgICAgICAgIHJldHVybiBrZXkuc2xpY2UoaSArIE51bWJlcihrZXkubGVuZ3RoID49IG5hbWUubGVuZ3RoKSkgPT09IG5hbWUuc2xpY2UoaSArIE51bWJlcihuYW1lLmxlbmd0aCA+PSBrZXkubGVuZ3RoKSkgJiZcbiAgICAgICAgICAgIHR5cGVvZiBPYmplY3QuZ2V0T3duUHJvcGVydHlEZXNjcmlwdG9yKGluc3RhbmNlLCBrZXkpPy52YWx1ZSA9PT0gXCJmdW5jdGlvblwiO1xuICAgICAgICB9KTtcbiAgICAgICAgZXJyLmhpbnQgPSBzaW1pbGFyID8gYERpZCB5b3UgbWVhbiBcIiR7c2ltaWxhcn1cIj9gIDogXCJDaGVjayB0aGUgbWV0aG9kIG5hbWUgYW5kIHRlbXBsYXRlIGltcG9ydHMuXCI7XG4gICAgICAgIGVyci5tZXNzYWdlICs9IFwiXFxuICBcIiArIGVyci5oaW50O1xuICAgICAgfVxuICAgICAgcmV0dXJuIGVycjtcbiAgICB9IGNhdGNoIHtcbiAgICAgIHJldHVybiBydW50aW1lRXJyb3IoY2F1c2UpO1xuICAgIH1cbiAgfSk7XG59XG5cbmV4cG9ydCBmdW5jdGlvbiBlbGVtZW50RXJyb3IoY2F1c2U6IHVua25vd24sIHRhZzogc3RyaW5nKSB7XG4gIHRyeSB7IHJldHVybiBkaWFnbm9zdGljKGNhdXNlLCB0YWcpLndpdGhUYWcodGFnKTsgfVxuICBjYXRjaCB7IHJldHVybiBydW50aW1lRXJyb3IoY2F1c2UpLndpdGhUYWcodGFnKTsgfVxufVxuIiwiaW1wb3J0IHsgYWJvcnRPd25lciB9IGZyb20gXCIuL2Fib3J0XCI7XG5pbXBvcnQgeyByZWZyZXNoQ29tcG9uZW50LCB0eXBlIENvbXBvbmVudCB9IGZyb20gXCIuL2NvbXBvbmVudFwiO1xuaW1wb3J0IHsgcnVuVGFzayB9IGZyb20gXCIuL2Vycm9yLWhhbmRsZXJcIjtcblxuZXhwb3J0IHR5cGUgQmluZGluZyA9ICgoKSA9PiB2b2lkKSAmIHsgcnVuPzogKCkgPT4gdm9pZCB9O1xuaW50ZXJmYWNlIEJpbmRpbmdzIHtcbiAgJGthc3BlckVmZmVjdHM/OiBCaW5kaW5nW10gfCBudWxsO1xuICAka2FzcGVyUmVmcmVzaD86ICgpID0+IHZvaWQ7XG4gICRrYXNwZXJFbmQ/OiBDb21tZW50O1xuICAka2FzcGVySW5zdGFuY2U/OiBDb21wb25lbnQ7XG59XG5cbmNvbnN0IGZvcm0gPSAvKiBAX19QVVJFX18gKi8gU3ltYm9sLmZvcihcImthc3Blci5iaW5kaW5nc1wiKTtcbmNvbnN0IG5vZGVOYW1lID0gLyogQF9fUFVSRV9fICovIG5hdGl2ZShcIm5vZGVOYW1lXCIpO1xuZXhwb3J0IGludGVyZmFjZSBCb3VuZE5vZGUgZXh0ZW5kcyBOb2RlLCBCaW5kaW5ncyB7XG4gIFtmb3JtXT86IEJpbmRpbmdzO1xufVxuXG4vLyBBIG5hbWVkIGNvbnRyb2wgY2FuIGhpZGUgZXZlbiBhbiBvd24gcHJvcGVydHkgb24gaXRzIGZvcm0uIE9ubHkgZm9ybXNcbi8vIG5lZWQgYSBzZXBhcmF0ZSByZWNvcmQuIFNoYXJlIGl0cyBrZXkgd2l0aCBob3QgcmVsb2FkIGFuZCBvdGhlciBjb3BpZXMuXG5leHBvcnQgZnVuY3Rpb24gYmluZGluZ3NGb3Iobm9kZTogQm91bmROb2RlKTogQmluZGluZ3Mge1xuICBpZiAobm9kZU5hbWUobm9kZSkgIT09IFwiRk9STVwiKSByZXR1cm4gbm9kZTtcbiAgaWYgKCFub2RlW2Zvcm1dKSB7XG4gICAgLy8gUmV1c2UgYW4gZWFybGllciBydW50aW1lJ3MgYmluZGluZ3MuIFdoZW4gaXQgdGVhcnMgZG93biBhIG5ld2VyXG4gICAgLy8gZm9ybSBpdCBjYW4gaW52b2tlIHRoaXMgb25lIGRpc3Bvc2VyIHdpdGhvdXQgcmV0YWluaW5nIGl0cyBvd25lci5cbiAgICBpZiAobm9kZS4ka2FzcGVyRWZmZWN0cyA9PT0gbnVsbCB8fCBBcnJheS5pc0FycmF5KG5vZGUuJGthc3BlckVmZmVjdHMpIHx8IG5vZGUuJGthc3Blckluc3RhbmNlPy5yZWYgPT09IG5vZGUpIHJldHVybiBub2RlO1xuICAgIG5vZGVbZm9ybV0gPSB7fTtcbiAgICBpZiAoIW5vZGUuJGthc3BlckVmZmVjdHMpIG5vZGUuJGthc3BlckVmZmVjdHMgPSBbKCkgPT4gZGVzdHJveU5vZGUobm9kZSldO1xuICB9XG4gIHJldHVybiBub2RlW2Zvcm1dO1xufVxuXG4vLyBBIGZvcm0gY29udHJvbCBuYW1lZCBhZnRlciBhIERPTSBwcm9wZXJ0eSBzaGFkb3dzIHRoZSBuYXRpdmUgZ2V0dGVyLlxuZnVuY3Rpb24gbmF0aXZlPEsgZXh0ZW5kcyBrZXlvZiBOb2RlPihrZXk6IEspIHtcbiAgbGV0IGdldDogKCkgPT4gTm9kZVtLXTtcbiAgcmV0dXJuIChub2RlOiBOb2RlKTogTm9kZVtLXSA9PiAoZ2V0ID8/PSBPYmplY3QuZ2V0T3duUHJvcGVydHlEZXNjcmlwdG9yKE5vZGUucHJvdG90eXBlLCBrZXkpLmdldCkuY2FsbChub2RlKTtcbn1cblxuZXhwb3J0IGNvbnN0IG5leHRTaWJsaW5nID0gLyogQF9fUFVSRV9fICovIG5hdGl2ZShcIm5leHRTaWJsaW5nXCIpO1xuZXhwb3J0IGNvbnN0IGZpcnN0Q2hpbGQgPSAvKiBAX19QVVJFX18gKi8gbmF0aXZlKFwiZmlyc3RDaGlsZFwiKTtcbmV4cG9ydCBjb25zdCBwYXJlbnROb2RlID0gLyogQF9fUFVSRV9fICovIG5hdGl2ZShcInBhcmVudE5vZGVcIik7XG5leHBvcnQgY29uc3QgY2hpbGROb2RlcyA9IC8qIEBfX1BVUkVfXyAqLyBuYXRpdmUoXCJjaGlsZE5vZGVzXCIpO1xuXG5leHBvcnQgZnVuY3Rpb24gdHJhY2tFZmZlY3Qobm9kZTogQm91bmROb2RlLCBzdG9wOiBCaW5kaW5nKSB7XG4gIC8vIEluaXRpYWwgZXZhbHVhdGlvbiBjYW4gc3luY2hyb25vdXNseSByZXBsYWNlIHRoZSBjb250YWluaW5nIGFwcC5cbiAgY29uc3QgYmluZGluZ3MgPSBiaW5kaW5nc0Zvcihub2RlKTtcbiAgY29uc3QgZWZmZWN0cyA9IGJpbmRpbmdzLiRrYXNwZXJFZmZlY3RzO1xuICBpZiAoZWZmZWN0cyA9PT0gbnVsbCkgcmV0dXJuIHN0b3AoKTtcbiAgaWYgKGVmZmVjdHMpIGVmZmVjdHMucHVzaChzdG9wKTtcbiAgZWxzZSBiaW5kaW5ncy4ka2FzcGVyRWZmZWN0cyA9IFtzdG9wXTtcbn1cblxuZXhwb3J0IGZ1bmN0aW9uIHJlZnJlc2hOb2RlKG5vZGU6IEJvdW5kTm9kZSwgYmluZGluZ3MgPSBiaW5kaW5nc0Zvcihub2RlKSkge1xuICBpZiAoYmluZGluZ3MuJGthc3Blckluc3RhbmNlICYmIGJpbmRpbmdzLiRrYXNwZXJSZWZyZXNoKSB7XG4gICAgcmVmcmVzaENvbXBvbmVudChiaW5kaW5ncy4ka2FzcGVySW5zdGFuY2UsICgpID0+IHJlZnJlc2hCaW5kaW5ncyhub2RlLCBiaW5kaW5ncykpO1xuICB9IGVsc2UgcmVmcmVzaEJpbmRpbmdzKG5vZGUsIGJpbmRpbmdzKTtcbn1cblxuZnVuY3Rpb24gcmVmcmVzaEJpbmRpbmdzKG5vZGU6IEJvdW5kTm9kZSwgYmluZGluZ3M6IEJpbmRpbmdzKSB7XG4gIGJpbmRpbmdzLiRrYXNwZXJSZWZyZXNoPy4oKTtcbiAgYmluZGluZ3MuJGthc3BlckVmZmVjdHM/LmZvckVhY2goc3RvcCA9PiBzdG9wLnJ1bj8uKCkpO1xuICByZWZyZXNoQ2hpbGRyZW4oZmlyc3RDaGlsZChub2RlKSk7XG59XG5cbmV4cG9ydCBmdW5jdGlvbiByZWZyZXNoQ2hpbGRyZW4oY2hpbGQ6IEJvdW5kTm9kZSB8IG51bGwsIGVuZD86IE5vZGUpIHtcbiAgd2hpbGUgKGNoaWxkICYmIGNoaWxkICE9PSBlbmQpIHtcbiAgICAvLyBUaGUgc3RydWN0dXJhbCBlZmZlY3QgcmVmcmVzaGVzIGl0cyBvd24gcmFuZ2UuIFZpc2l0aW5nIGl0IGhlcmUgdG9vXG4gICAgLy8gd291bGQgcnVuIGJpbmRpbmdzIHdpdGggc3RhbGUgbG9vcCB2YXJpYWJsZXMgYmVmb3JlIHJlY29uY2lsaWF0aW9uLlxuICAgIGNvbnN0IGJpbmRpbmdzID0gYmluZGluZ3NGb3IoY2hpbGQpO1xuICAgIGNvbnN0IG5leHQgPSBuZXh0U2libGluZyhiaW5kaW5ncy4ka2FzcGVyRW5kID8/IGNoaWxkKTtcbiAgICByZWZyZXNoTm9kZShjaGlsZCwgYmluZGluZ3MpO1xuICAgIGNoaWxkID0gbmV4dDtcbiAgfVxufVxuXG5leHBvcnQgZnVuY3Rpb24gZGVzdHJveUluc3RhbmNlKG5vZGU6IEJvdW5kTm9kZSwgYmluZGluZ3MgPSBiaW5kaW5nc0Zvcihub2RlKSkge1xuICBjb25zdCBpbnN0YW5jZSA9IGJpbmRpbmdzLiRrYXNwZXJJbnN0YW5jZTtcbiAgaWYgKCFpbnN0YW5jZSkgcmV0dXJuO1xuICBkZWxldGUgYmluZGluZ3MuJGthc3Blckluc3RhbmNlO1xuICBpbnN0YW5jZS4kcmVuZGVyID0gdW5kZWZpbmVkO1xuICB0cnkge1xuICAgIHJ1blRhc2soaW5zdGFuY2UsIFwib25EZXN0cm95XCIpO1xuICB9IGZpbmFsbHkge1xuICAgIGFib3J0T3duZXIoaW5zdGFuY2UuJGFib3J0Q29udHJvbGxlcik7XG4gIH1cbn1cblxuLy8gTmFtZWQgZm9ybSBjb250cm9scyBjYW4gc2hhZG93IG1ldGhvZHMgb24gdGhlaXIgcGFyZW50LlxuZXhwb3J0IGZ1bmN0aW9uIGRldGFjaChub2RlOiBOb2RlLCBleHBlY3RlZD86IE5vZGUpIHtcbiAgY29uc3QgcGFyZW50ID0gcGFyZW50Tm9kZShub2RlKTtcbiAgaWYgKHBhcmVudCAmJiAoZXhwZWN0ZWQgPT09IHVuZGVmaW5lZCB8fCBwYXJlbnQgPT09IGV4cGVjdGVkKSkgTm9kZS5wcm90b3R5cGUucmVtb3ZlQ2hpbGQuY2FsbChwYXJlbnQsIG5vZGUpO1xufVxuXG5leHBvcnQgZnVuY3Rpb24gcmVtb3ZlTm9kZShub2RlOiBOb2RlKSB7XG4gIGRlc3Ryb3lOb2RlKG5vZGUpO1xuICBkZXRhY2gobm9kZSk7XG59XG5cbmV4cG9ydCBmdW5jdGlvbiBkZXN0cm95Tm9kZShub2RlOiBCb3VuZE5vZGUpIHtcbiAgY29uc3QgYmluZGluZ3MgPSBiaW5kaW5nc0Zvcihub2RlKTtcbiAgY29uc3QgZWZmZWN0cyA9IGJpbmRpbmdzLiRrYXNwZXJFZmZlY3RzO1xuICAvLyBBIGxlZ2FjeSBydW50aW1lIGNsZWFycyB0aGUgc3RyaW5nIG1hcmtlciB3aGVuIGl0IHJlY2xhaW1zIGEgZm9ybS5cbiAgLy8gSW4gdGhhdCBjYXNlIGl0cyBuZXcgZGVzY2VuZGFudHMgc3RpbGwgbmVlZCBhIHZpc2l0LlxuICBpZiAoZWZmZWN0cyA9PT0gbnVsbCAmJiAoYmluZGluZ3MgPT09IG5vZGUgfHwgbm9kZS4ka2FzcGVyRWZmZWN0cyAhPT0gdW5kZWZpbmVkKSkgcmV0dXJuO1xuICBiaW5kaW5ncy4ka2FzcGVyRWZmZWN0cyA9IG51bGw7XG4gIC8vIE5hbWVkIGNvbnRyb2xzIGNhbiBzaWxlbnRseSBtYXNrIGEgc3VjY2Vzc2Z1bCB3cml0ZS4gS2VlcCB0aGUgc3ltYm9sLlxuICBpZiAoYmluZGluZ3MgIT09IG5vZGUpIFJlZmxlY3Quc2V0KG5vZGUsIFwiJGthc3BlckVmZmVjdHNcIiwgbnVsbCk7XG4gIC8vIEhvb2tzIG1heSByZW1vdmUgdGhlaXIgb3duIGhvc3Qgb3Igc2libGluZ3MgZnJvbSBhIGxpdmUgTm9kZUxpc3QuXG4gIGNvbnN0IGNoaWxkcmVuID0gZmlyc3RDaGlsZChub2RlKSAmJiBBcnJheS5mcm9tKGNoaWxkTm9kZXMobm9kZSkpO1xuICBkZXN0cm95SW5zdGFuY2Uobm9kZSwgYmluZGluZ3MpO1xuICBpZiAoZWZmZWN0cykgZm9yIChjb25zdCBzdG9wIG9mIGVmZmVjdHMpIHN0b3AoKTtcbiAgaWYgKGJpbmRpbmdzLiRrYXNwZXJSZWZyZXNoKSBkZWxldGUgYmluZGluZ3MuJGthc3BlclJlZnJlc2g7XG4gIGlmIChiaW5kaW5ncy4ka2FzcGVyRW5kKSBkZWxldGUgYmluZGluZ3MuJGthc3BlckVuZDtcbiAgLy8gVjggY2FuIHJldGFpbiBhIGZvckVhY2ggcmVjZWl2ZXIgaW4gdGhlIHN0YWNrIG9mIGFuIGFib3J0IHJlYXNvbi5cbiAgaWYgKGNoaWxkcmVuKSBmb3IgKGNvbnN0IGNoaWxkIG9mIGNoaWxkcmVuKSBkZXN0cm95Tm9kZShjaGlsZCk7XG59XG5cbi8vIEtlZXAgRG9jdW1lbnRGcmFnbWVudCBhbmQgU2hhZG93Um9vdCBtZXRob2RzIG9uIHRoZWlyIG93biByZWNlaXZlci5cbmV4cG9ydCBmdW5jdGlvbiBwYXJlbnRNZXRob2RzKG5vZGU6IE5vZGUpIHtcbiAgcmV0dXJuIChcInRhZ05hbWVcIiBpbiBub2RlID8gRWxlbWVudC5wcm90b3R5cGUgOiBub2RlKSBhcyBQYXJlbnROb2RlICYge1xuICAgIG1vdmVCZWZvcmU/KGNoaWxkOiBOb2RlLCBiZWZvcmU6IE5vZGUgfCBudWxsKTogdm9pZDtcbiAgfTtcbn1cblxuZXhwb3J0IGZ1bmN0aW9uIHJlcGxhY2VDaGlsZHJlbihjb250YWluZXI6IEVsZW1lbnQsIC4uLm5vZGVzOiBOb2RlW10pIHtcbiAgcGFyZW50TWV0aG9kcyhjb250YWluZXIpLnJlcGxhY2VDaGlsZHJlbi5hcHBseShjb250YWluZXIsIG5vZGVzKTtcbn1cbiIsImltcG9ydCB7IENvbXBvbmVudCwgQ29tcG9uZW50Q2xhc3MgfSBmcm9tIFwiLi9jb21wb25lbnRcIjtcbmltcG9ydCB7IGhhbmRsZUVycm9yIH0gZnJvbSBcIi4vZXJyb3ItaGFuZGxlclwiO1xuaW1wb3J0ICogYXMgS0Vycm9yQ29kZSBmcm9tIFwiLi90eXBlcy9jb2Rlc1wiO1xuaW1wb3J0IHsgS2FzcGVyRXJyb3IgfSBmcm9tIFwiLi90eXBlcy9lcnJvclwiO1xuaW1wb3J0IHR5cGUgeyBLTm9kZSwgRWxlbWVudCwgQXR0cmlidXRlIH0gZnJvbSBcIi4vdHlwZXMvbm9kZXNcIjtcblxudHlwZSBHdWFyZCA9ICgpID0+IFByb21pc2U8Ym9vbGVhbj47XG5cbmV4cG9ydCBpbnRlcmZhY2UgUm91dGVDb25maWcge1xuICBwYXRoOiBzdHJpbmc7XG4gIGNvbXBvbmVudDogQ29tcG9uZW50Q2xhc3M7XG4gIGd1YXJkPzogR3VhcmQ7XG4gIHBhcmVudEd1YXJkcz86IHJlYWRvbmx5IEd1YXJkW107XG59XG5cbmV4cG9ydCBmdW5jdGlvbiB0ZW1wbGF0ZVJvdXRlcyhjaGlsZHJlbjogS05vZGVbXSwgcmVzb2x2ZTogKHNvdXJjZTogc3RyaW5nKSA9PiBhbnksIHBhcmVudHM6IEd1YXJkW10gPSBbXSk6IFJvdXRlQ29uZmlnW10ge1xuICBjb25zdCByb3V0ZXM6IFJvdXRlQ29uZmlnW10gPSBbXTtcbiAgY29uc3QgZ3VhcmRGb3IgPSAoYXR0cjogQXR0cmlidXRlKTogR3VhcmQgPT4ge1xuICAgIGNvbnN0IGd1YXJkID0gcmVzb2x2ZShhdHRyLnZhbHVlKTtcbiAgICBpZiAodHlwZW9mIGd1YXJkICE9PSBcImZ1bmN0aW9uXCIpIHtcbiAgICAgIHRocm93IG5ldyBLYXNwZXJFcnJvcihLRXJyb3JDb2RlLlJVTlRJTUVfRVJST1IsIHsgbWVzc2FnZTogYEV4cGVjdGVkIGEgZnVuY3Rpb24gZm9yICR7YXR0ci5uYW1lfT1cIiR7YXR0ci52YWx1ZX1cImAgfSk7XG4gICAgfVxuICAgIHJldHVybiBndWFyZDtcbiAgfTtcbiAgZm9yIChjb25zdCBjaGlsZCBvZiBjaGlsZHJlbikge1xuICAgIGlmIChjaGlsZC50eXBlICE9PSBcImVsZW1lbnRcIikgY29udGludWU7XG4gICAgY29uc3Qgbm9kZSA9IGNoaWxkIGFzIEVsZW1lbnQ7XG4gICAgY29uc3QgYXR0ciA9IChuYW1lOiBzdHJpbmcpID0+IChub2RlLmF0dHJpYnV0ZXMgYXMgQXR0cmlidXRlW10pLmZpbmQoYSA9PiBhLm5hbWUgPT09IG5hbWUpO1xuICAgIGlmIChub2RlLm5hbWUgPT09IFwiZ3VhcmRcIikge1xuICAgICAgY29uc3QgY2hlY2sgPSBhdHRyKFwiQGNoZWNrXCIpO1xuICAgICAgaWYgKCFjaGVjaykgdGhyb3cgbmV3IEthc3BlckVycm9yKEtFcnJvckNvZGUuTUlTU0lOR19SRVFVSVJFRF9BVFRSLCB7IG1lc3NhZ2U6IFwiPGd1YXJkPiByZXF1aXJlcyBAY2hlY2sgYXR0cmlidXRlLlwiIH0pO1xuICAgICAgcm91dGVzLnB1c2goLi4udGVtcGxhdGVSb3V0ZXMobm9kZS5jaGlsZHJlbiwgcmVzb2x2ZSwgWy4uLnBhcmVudHMsIGd1YXJkRm9yKGNoZWNrKV0pKTtcbiAgICB9IGVsc2UgaWYgKG5vZGUubmFtZSA9PT0gXCJyb3V0ZVwiKSB7XG4gICAgICBjb25zdCBwYXRoID0gYXR0cihcIkBwYXRoXCIpLCBjb21wb25lbnQgPSBhdHRyKFwiQGNvbXBvbmVudFwiKSwgZ3VhcmQgPSBhdHRyKFwiQGd1YXJkXCIpO1xuICAgICAgaWYgKCFwYXRoIHx8ICFjb21wb25lbnQpIHRocm93IG5ldyBLYXNwZXJFcnJvcihLRXJyb3JDb2RlLk1JU1NJTkdfUkVRVUlSRURfQVRUUiwgeyBtZXNzYWdlOiBcIjxyb3V0ZT4gcmVxdWlyZXMgQHBhdGggYW5kIEBjb21wb25lbnQgYXR0cmlidXRlcy5cIiB9KTtcbiAgICAgIHJvdXRlcy5wdXNoKHtcbiAgICAgICAgcGF0aDogcGF0aC52YWx1ZSwgY29tcG9uZW50OiByZXNvbHZlKGNvbXBvbmVudC52YWx1ZSksXG4gICAgICAgIHBhcmVudEd1YXJkczogZ3VhcmQgPyBwYXJlbnRzIDogcGFyZW50cy5zbGljZSgwLCAtMSksXG4gICAgICAgIGd1YXJkOiBndWFyZCA/IGd1YXJkRm9yKGd1YXJkKSA6IHBhcmVudHNbcGFyZW50cy5sZW5ndGggLSAxXSxcbiAgICAgIH0pO1xuICAgIH1cbiAgfVxuICByZXR1cm4gcm91dGVzO1xufVxuXG5leHBvcnQgZnVuY3Rpb24gbmF2aWdhdGUocGF0aDogc3RyaW5nKTogdm9pZCB7XG4gIGhpc3RvcnkucHVzaFN0YXRlKG51bGwsIFwiXCIsIHBhdGgpO1xuICB3aW5kb3cuZGlzcGF0Y2hFdmVudChuZXcgUG9wU3RhdGVFdmVudChcInBvcHN0YXRlXCIpKTtcbn1cblxuZnVuY3Rpb24gc2VnbWVudHMocGF0aDogc3RyaW5nKSB7XG4gIHJldHVybiBwYXRoLnNwbGl0KFwiL1wiKS5maWx0ZXIoQm9vbGVhbik7XG59XG5cbmV4cG9ydCBmdW5jdGlvbiBtYXRjaFBhdGgocGF0dGVybjogc3RyaW5nLCBwYXRobmFtZTogc3RyaW5nKTogUmVjb3JkPHN0cmluZywgc3RyaW5nPiB8IG51bGwge1xuICBpZiAocGF0dGVybiA9PT0gXCIqXCIpIHJldHVybiB7fTtcbiAgY29uc3QgcGF0dGVyblBhcnRzID0gc2VnbWVudHMocGF0dGVybik7XG4gIGNvbnN0IHBhdGhQYXJ0cyA9IHNlZ21lbnRzKHBhdGhuYW1lKTtcbiAgaWYgKHBhdHRlcm5QYXJ0cy5sZW5ndGggIT09IHBhdGhQYXJ0cy5sZW5ndGgpIHJldHVybiBudWxsO1xuICBjb25zdCBwYXJhbXM6IFJlY29yZDxzdHJpbmcsIHN0cmluZz4gPSB7fTtcbiAgZm9yIChsZXQgaSA9IDA7IGkgPCBwYXR0ZXJuUGFydHMubGVuZ3RoOyBpKyspIHtcbiAgICBjb25zdCBwYXJ0ID0gcGF0dGVyblBhcnRzW2ldO1xuICAgIGlmIChwYXJ0WzBdID09PSBcIjpcIikgcGFyYW1zW3BhcnQuc2xpY2UoMSldID0gcGF0aFBhcnRzW2ldO1xuICAgIGVsc2UgaWYgKHBhcnQgIT09IHBhdGhQYXJ0c1tpXSkgcmV0dXJuIG51bGw7XG4gIH1cbiAgcmV0dXJuIHBhcmFtcztcbn1cblxuLy8gU3RhbGxlZCBndWFyZHMgbWF5IG91dGxpdmUgdGhlIHJvdXRlci4gT25seSB0aGlzIGRldGFjaGVkIHZpc2l0IHNob3VsZFxuLy8gcmVtYWluIHJlYWNoYWJsZSBmcm9tIGEgZ3VhcmQncyBwcm9taXNlIGFmdGVyIGNhbmNlbGxhdGlvbi5cbmNsYXNzIFZpc2l0IHtcbiAgcHJpdmF0ZSByb3V0ZT86IFJvdXRlQ29uZmlnO1xuICBwcml2YXRlIHBhcmVudHM/OiByZWFkb25seSBHdWFyZFtdO1xuXG4gIGNvbnN0cnVjdG9yKHByaXZhdGUgcm91dGVyOiBSb3V0ZXIsIHByaXZhdGUgcm91dGVzOiBSb3V0ZUNvbmZpZ1tdKSB7fVxuXG4gIGNhbmNlbCgpIHtcbiAgICB0aGlzLnJvdXRlciA9IHRoaXMucm91dGVzID0gdGhpcy5yb3V0ZSA9IHRoaXMucGFyZW50cyA9IHVuZGVmaW5lZDtcbiAgfVxuXG4gIGFzeW5jIGZvbGxvdygpIHtcbiAgICBjb25zdCBjdXJyZW50ID0gKCkgPT4gISF0aGlzLnJvdXRlciAmJiAhdGhpcy5yb3V0ZXIuJGFib3J0Q29udHJvbGxlci5zaWduYWwuYWJvcnRlZDtcbiAgICB0cnkge1xuICAgICAgY29uc3QgcGF0aG5hbWUgPSB3aW5kb3cubG9jYXRpb24ucGF0aG5hbWU7XG4gICAgICBsZXQgcGFyYW1zOiBSZWNvcmQ8c3RyaW5nLCBzdHJpbmc+O1xuICAgICAgdGhpcy5yb3V0ZSA9IHRoaXMucm91dGVzLmZpbmQocm91dGUgPT4gKHBhcmFtcyA9IG1hdGNoUGF0aChyb3V0ZS5wYXRoLCBwYXRobmFtZSkpKTtcbiAgICAgIGlmICghdGhpcy5yb3V0ZSB8fCAhY3VycmVudCgpKSByZXR1cm47XG4gICAgICB0aGlzLnBhcmVudHMgPSB0aGlzLnJvdXRlLnBhcmVudEd1YXJkcztcbiAgICAgIGlmICghY3VycmVudCgpKSByZXR1cm47XG4gICAgICBmb3IgKGxldCBpID0gMDsgaSA8ICh0aGlzLnBhcmVudHM/Lmxlbmd0aCA/PyAwKTsgaSsrKSB7XG4gICAgICAgIC8vIEtlZXAgdGhlIGd1YXJkIGl0c2VsZiBvdXQgb2YgdGhlIHN1c3BlbmRlZCBmcmFtZSwgdG9vLlxuICAgICAgICBpZiAoIWF3YWl0IFJlZmxlY3QuYXBwbHkodGhpcy5wYXJlbnRzW2ldLCB1bmRlZmluZWQsIFtdKSB8fCAhY3VycmVudCgpKSByZXR1cm47XG4gICAgICB9XG4gICAgICBpZiAodGhpcy5yb3V0ZT8uZ3VhcmQgJiYgIWF3YWl0IHRoaXMucm91dGUuZ3VhcmQoKSkgcmV0dXJuO1xuICAgICAgaWYgKGN1cnJlbnQoKSAmJiB0aGlzLnJvdXRlci5yZWYpIHtcbiAgICAgICAgdGhpcy5yb3V0ZXIudHJhbnNwaWxlcj8ubW91bnRDb21wb25lbnQodGhpcy5yb3V0ZS5jb21wb25lbnQsIHRoaXMucm91dGVyLnJlZiBhcyBIVE1MRWxlbWVudCwgcGFyYW1zLCBjdXJyZW50KTtcbiAgICAgIH1cbiAgICB9IGNhdGNoIChlcnJvcikge1xuICAgICAgaWYgKGN1cnJlbnQoKSkgaGFuZGxlRXJyb3IoZXJyb3IsIFwicmVuZGVyXCIsIHRoaXMucm91dGVyKTtcbiAgICB9IGZpbmFsbHkgeyB0aGlzLmNhbmNlbCgpOyB9XG4gIH1cbn1cblxuZXhwb3J0IGNsYXNzIFJvdXRlciBleHRlbmRzIENvbXBvbmVudCB7XG4gIHByaXZhdGUgbmF2aWdhdGlvbj86IFZpc2l0O1xuICBwcml2YXRlIHJvdXRlczogUm91dGVDb25maWdbXSA9IFtdO1xuXG4gIHNldFJvdXRlcyhyb3V0ZXM6IFJvdXRlQ29uZmlnW10pOiB2b2lkIHtcbiAgICB0aGlzLnJvdXRlcyA9IHJvdXRlcztcbiAgfVxuXG4gIG9uTW91bnQoKTogdm9pZCB7XG4gICAgY29uc3QgeyBzaWduYWwgfSA9IHRoaXMuJGFib3J0Q29udHJvbGxlcjtcbiAgICBpZiAoc2lnbmFsLmFib3J0ZWQpIHJldHVybjtcbiAgICBjb25zdCBjYW5jZWwgPSAoKSA9PiB0aGlzLm5hdmlnYXRpb24/LmNhbmNlbCgpO1xuICAgIGNvbnN0IGdvID0gKCkgPT4ge1xuICAgICAgY2FuY2VsKCk7XG4gICAgICAvLyBDbGFpbSB0aGUgdmlzaXQgYmVmb3JlIGFueSByb3V0ZSBnZXR0ZXIgY2FuIHJlZGlyZWN0LlxuICAgICAgdGhpcy5uYXZpZ2F0aW9uID0gbmV3IFZpc2l0KHRoaXMsIHRoaXMucm91dGVzKTtcbiAgICAgIHZvaWQgdGhpcy5uYXZpZ2F0aW9uLmZvbGxvdygpO1xuICAgIH07XG4gICAgd2luZG93LmFkZEV2ZW50TGlzdGVuZXIoXCJwb3BzdGF0ZVwiLCBnbywgeyBzaWduYWw6IHNpZ25hbCB9KTtcbiAgICBzaWduYWwuYWRkRXZlbnRMaXN0ZW5lcihcImFib3J0XCIsIGNhbmNlbCwgeyBvbmNlOiB0cnVlIH0pO1xuICAgIGdvKCk7XG4gIH1cblxuICBvbkRlc3Ryb3koKSB7XG4gICAgdGhpcy5uYXZpZ2F0aW9uPy5jYW5jZWwoKTtcbiAgfVxufVxuIiwiaW1wb3J0IHR5cGUgeyBDb21wb25lbnQgfSBmcm9tIFwiLi9jb21wb25lbnRcIjtcbmltcG9ydCB7IHJ1blRhc2ssIGhhbmRsZUVycm9yIH0gZnJvbSBcIi4vZXJyb3ItaGFuZGxlclwiO1xuXG50eXBlIFRhc2sgPSAoKSA9PiB2b2lkO1xuXG50eXBlIFRhc2tzID0gTWFwPG9iamVjdCwgVGFzayB8IG51bGw+O1xuY29uc3QgcXVldWUgPSBuZXcgTWFwPENvbXBvbmVudCwgVGFza3M+KCk7XG5jb25zdCBuZXh0VGlja0NhbGxiYWNrczogVGFza1tdID0gW107XG5leHBvcnQgbGV0IHVwZGF0aW5nOiBDb21wb25lbnQgfCB1bmRlZmluZWQ7XG5sZXQgY3VycmVudFRhc2tzOiBUYXNrcyB8IHVuZGVmaW5lZDtcbmxldCBjb21taXRzOiBNYXA8b2JqZWN0LCBUYXNrPiB8IHVuZGVmaW5lZDtcbmxldCBpc1NjaGVkdWxlZCA9IGZhbHNlO1xuZXhwb3J0IGxldCBzeW5jTW91bnQ6IG9iamVjdCB8IG51bGwgPSBudWxsO1xuXG5mdW5jdGlvbiBmbHVzaCgpIHtcbiAgLy8gRGVsZXRlIGVhY2ggYnVja2V0IGJlZm9yZSBydW5uaW5nIGl0LiBBIGhvb2sgbWF5IGVucXVldWUgYW5vdGhlciB1cGRhdGVcbiAgLy8gZm9yIHRoaXMgY29tcG9uZW50LCB3aGljaCBtdXN0IGZpbmlzaCBiZWZvcmUgbmV4dFRpY2sgcmVzb2x2ZXMuXG4gIGNvbnN0IHBhc3NlcyA9IG5ldyBNYXA8Q29tcG9uZW50LCBudW1iZXI+KCk7XG4gIGZvciAoY29uc3QgW2luc3RhbmNlLCB0YXNrc10gb2YgcXVldWUpIHtcbiAgICBxdWV1ZS5kZWxldGUoaW5zdGFuY2UpO1xuICAgIGNvbnN0IGNvdW50ID0gKHBhc3Nlcy5nZXQoaW5zdGFuY2UpID8/IDApICsgMTtcbiAgICBwYXNzZXMuc2V0KGluc3RhbmNlLCBjb3VudCk7XG4gICAgaWYgKGNvdW50ID4gMTAwKSB7XG4gICAgICBpZiAoY291bnQgPT09IDEwMSkgaGFuZGxlRXJyb3IobmV3IEVycm9yKFwiUmVjdXJzaXZlIGNvbXBvbmVudCB1cGRhdGUgbGltaXQgZXhjZWVkZWRcIiksIFwicmVuZGVyXCIsIGluc3RhbmNlKTtcbiAgICAgIGNvbnRpbnVlO1xuICAgIH1cbiAgICB0cnkge1xuICAgICAgaWYgKGluc3RhbmNlLiRhYm9ydENvbnRyb2xsZXI/LnNpZ25hbC5hYm9ydGVkKSBjb250aW51ZTtcbiAgICAgIHVwZGF0aW5nID0gaW5zdGFuY2U7XG4gICAgICBjdXJyZW50VGFza3MgPSB0YXNrcztcbiAgICAgIHJ1blRhc2soaW5zdGFuY2UsIFwib25DaGFuZ2VzXCIpO1xuICAgICAgZm9yIChjb25zdCBbYmluZGluZywgdGFza10gb2YgdGFza3MpIHtcbiAgICAgICAgaWYgKGluc3RhbmNlLiRhYm9ydENvbnRyb2xsZXI/LnNpZ25hbC5hYm9ydGVkKSBicmVhaztcbiAgICAgICAgLy8gQSBudWxsIGVudHJ5IG1hcmtzIGEgY29uc3VtZWQgYmluZGluZy4gUmVwbGFjaW5nIGFuIGV4aXN0aW5nXG4gICAgICAgIC8vIE1hcCB2YWx1ZSBkb2VzIG5vdCBjaGFuZ2UgaXRlcmF0aW9uIG9yZGVyLlxuICAgICAgICB0YXNrcy5zZXQoYmluZGluZywgbnVsbCk7XG4gICAgICAgIHJ1blRhc2soaW5zdGFuY2UsIHRhc2spO1xuICAgICAgfVxuICAgICAgLy8gQSBwcm9wZXJ0eSBzZXR0ZXIgY2FuIHNjaGVkdWxlIGFub3RoZXIgcmVuZGVyLiBUaGUgY3VycmVudCB0YXNrXG4gICAgICAvLyBpdGVyYXRvciBpcyBleGhhdXN0ZWQsIHNvIHNlbmQgYW55IG5ldyB3b3JrIHRvIHRoZSBuZXh0IHBhc3MuXG4gICAgICB1cGRhdGluZyA9IHVuZGVmaW5lZDtcbiAgICAgIGlmIChjb21taXRzKSB7XG4gICAgICAgIGZvciAoY29uc3QgdGFzayBvZiBjb21taXRzLnZhbHVlcygpKSB7XG4gICAgICAgICAgaWYgKGluc3RhbmNlLiRhYm9ydENvbnRyb2xsZXI/LnNpZ25hbC5hYm9ydGVkKSBicmVhaztcbiAgICAgICAgICBydW5UYXNrKGluc3RhbmNlLCB0YXNrKTtcbiAgICAgICAgfVxuICAgICAgfVxuICAgICAgaWYgKCFpbnN0YW5jZS4kYWJvcnRDb250cm9sbGVyPy5zaWduYWwuYWJvcnRlZCkgcnVuVGFzayhpbnN0YW5jZSwgXCJvblJlbmRlclwiKTtcbiAgICB9IGNhdGNoIChlcnJvcikge1xuICAgICAgLy8gRXZlbiBhIHRocm93aW5nIGxpZmVjeWNsZSBwcm9wZXJ0eSBtdXN0IG5vdCBzdHJhbmQgdGhlIHJlc3Qgb2YgdGhlIHF1ZXVlLlxuICAgICAgaGFuZGxlRXJyb3IoZXJyb3IsIFwicmVuZGVyXCIsIGluc3RhbmNlKTtcbiAgICB9IGZpbmFsbHkge1xuICAgICAgY29tbWl0cyA9IHVuZGVmaW5lZDtcbiAgICAgIHVwZGF0aW5nID0gdW5kZWZpbmVkO1xuICAgICAgY3VycmVudFRhc2tzID0gdW5kZWZpbmVkO1xuICAgIH1cbiAgfVxuICBpc1NjaGVkdWxlZCA9IGZhbHNlO1xuXG4gIGZvciAoY29uc3QgY2Igb2YgbmV4dFRpY2tDYWxsYmFja3Muc3BsaWNlKDApKSBydW5UYXNrKHVuZGVmaW5lZCwgY2IpO1xufVxuXG5mdW5jdGlvbiBzY2hlZHVsZSgpIHtcbiAgaWYgKGlzU2NoZWR1bGVkKSByZXR1cm47XG4gIGlzU2NoZWR1bGVkID0gdHJ1ZTtcbiAgcXVldWVNaWNyb3Rhc2soZmx1c2gpO1xufVxuXG5leHBvcnQgZnVuY3Rpb24gcXVldWVVcGRhdGUoaW5zdGFuY2U6IENvbXBvbmVudCwgdGFzazogVGFzaywgYmluZGluZz86IG9iamVjdCkge1xuICAvLyBEaXJlY3QgdmlzaXRvciBjYWxscyBtYXkgaGF2ZSBubyBjb21wb25lbnQgdG8gc2NoZWR1bGUuXG4gIGlmIChzeW5jTW91bnQgfHwgIWluc3RhbmNlKSB7XG4gICAgdGFzaygpO1xuICAgIC8vIER1cmluZyBzeW5jIG1vdW50LCB3ZSBkb24ndCBjYWxsIG9uQ2hhbmdlcyBvciBvblJlbmRlciBoZXJlLlxuICAgIC8vIG9uUmVuZGVyIGlzIGNhbGxlZCBtYW51YWxseSBhdCB0aGUgZW5kIG9mIHRyYW5zcGlsZS9ib290c3RyYXAuXG4gICAgcmV0dXJuO1xuICB9XG5cbiAgLy8gTmV3IGJpbmRpbmdzIGNyZWF0ZWQgYnkgYSBzdHJ1Y3R1cmFsIGRpcmVjdGl2ZSBiZWxvbmcgdG8gaXRzIHJlbmRlci5cbiAgaWYgKGJpbmRpbmcgJiYgdXBkYXRpbmcgPT09IGluc3RhbmNlICYmIGN1cnJlbnRUYXNrcy5nZXQoYmluZGluZykgIT09IG51bGwpIHtcbiAgICBjdXJyZW50VGFza3Muc2V0KGJpbmRpbmcsIHRhc2spO1xuICAgIHJldHVybjtcbiAgfVxuICBsZXQgcGVuZGluZyA9IHF1ZXVlLmdldChpbnN0YW5jZSk7XG4gIGlmICghcGVuZGluZykgcXVldWUuc2V0KGluc3RhbmNlLCBwZW5kaW5nID0gbmV3IE1hcCgpKTtcbiAgcGVuZGluZy5zZXQoYmluZGluZyA/PyB7fSwgdGFzayk7XG5cbiAgc2NoZWR1bGUoKTtcbn1cblxuLy8gRE9NIHdyaXRlcyB0aGF0IGRlcGVuZCBvbiB0aGUgZmluYWwgY2hpbGQgbGlzdCAoc3VjaCBhcyBzZWxlY3Rpb24pXG4vLyBtdXN0IGZpbmlzaCBiZWZvcmUgb25SZW5kZXIsIGV2ZW4gd2hlbiBvcHRpb24gdXBkYXRlcyBlbnF1ZXVlIG1vcmUgd29yay5cbmV4cG9ydCBmdW5jdGlvbiBxdWV1ZUNvbW1pdChpbnN0YW5jZTogQ29tcG9uZW50LCBrZXk6IG9iamVjdCwgdGFzazogVGFzaykge1xuICBpZiAoc3luY01vdW50KSB0YXNrKCk7XG4gIGVsc2UgaWYgKHVwZGF0aW5nID09PSBpbnN0YW5jZSkgKGNvbW1pdHMgPz89IG5ldyBNYXAoKSkuc2V0KGtleSwgdGFzayk7XG4gIGVsc2UgcXVldWVVcGRhdGUoaW5zdGFuY2UsICgpID0+IHF1ZXVlQ29tbWl0KGluc3RhbmNlLCBrZXksIHRhc2spLCBrZXkpO1xufVxuXG5leHBvcnQgZnVuY3Rpb24gaXNQZW5kaW5nKGluc3RhbmNlOiBDb21wb25lbnQsIGJpbmRpbmc6IG9iamVjdCkge1xuICAvLyBDb25zdWx0IHRoZSBhY3R1YWwgcXVldWVzIHNvIGRyb3BwZWQgd29yayBjYW5ub3QgYmxvY2sgZnV0dXJlIHJlbmRlcnMuXG4gIHJldHVybiAhIShjdXJyZW50VGFza3M/LmdldChiaW5kaW5nKSB8fCBxdWV1ZS5nZXQoaW5zdGFuY2UpPy5oYXMoYmluZGluZykpO1xufVxuXG4vLyBOZXN0ZWQgY29tcG9uZW50cyBzaGFyZSB0aGUgaW5pdGlhbCBzeW5jaHJvbm91cyByZW5kZXIuIEEgbnVsbCBtb3VudFxuLy8gcmVzdG9yZXMgbm9ybWFsIHNjaGVkdWxpbmcgZm9yIGVmZmVjdHMgY3JlYXRlZCBvdXRzaWRlIHRoYXQgcmVuZGVyLlxuZXhwb3J0IGZ1bmN0aW9uIGluTW91bnQoZm46ICgpID0+IHZvaWQsIG1vdW50OiBvYmplY3QgfCBudWxsID0ge30pIHtcbiAgY29uc3QgcHJldiA9IHN5bmNNb3VudDtcbiAgc3luY01vdW50ID0gbW91bnQ7XG4gIHRyeSB7IGZuKCk7IH0gZmluYWxseSB7IHN5bmNNb3VudCA9IHByZXY7IH1cbn1cblxuLyoqXG4gKiBSZXR1cm5zIGEgcHJvbWlzZSB0aGF0IHJlc29sdmVzIGFmdGVyIHRoZSBuZXh0IGZyYW1ld29yayB1cGRhdGUgY3ljbGUuXG4gKi9cbmV4cG9ydCBmdW5jdGlvbiBuZXh0VGljaygpOiBQcm9taXNlPHZvaWQ+O1xuZXhwb3J0IGZ1bmN0aW9uIG5leHRUaWNrKGNiOiBUYXNrKTogdm9pZDtcbmV4cG9ydCBmdW5jdGlvbiBuZXh0VGljayhjYj86IFRhc2spOiBQcm9taXNlPHZvaWQ+IHwgdm9pZCB7XG4gIGlmICghY2IpIHJldHVybiBuZXcgUHJvbWlzZTx2b2lkPihyZXNvbHZlID0+IG5leHRUaWNrKHJlc29sdmUpKTtcbiAgbmV4dFRpY2tDYWxsYmFja3MucHVzaChjYik7XG4gIHNjaGVkdWxlKCk7XG59XG4iLCJpbXBvcnQgdHlwZSB7IENvbXBvbmVudCB9IGZyb20gXCIuL2NvbXBvbmVudFwiO1xuaW1wb3J0IHsgdHJhY2tFZmZlY3QgfSBmcm9tIFwiLi9kb20tbGlmZWN5Y2xlXCI7XG5pbXBvcnQgeyBzeW5jTW91bnQsIHF1ZXVlQ29tbWl0IH0gZnJvbSBcIi4vc2NoZWR1bGVyXCI7XG5pbXBvcnQgeyBTaWduYWwgfSBmcm9tIFwiLi9zaWduYWxcIjtcblxuY29uc3QgdXBkYXRlcyA9IG5ldyBXZWFrTWFwPE5vZGUsICgpID0+IHZvaWQ+KCk7XG5cbmV4cG9ydCBmdW5jdGlvbiBzeW5jQ29udHJvbChlbGVtZW50OiBOb2RlKSB7XG4gIHVwZGF0ZXMuZ2V0KGVsZW1lbnQpPy4oKTtcbn1cblxuZXhwb3J0IGZ1bmN0aW9uIHZhbHVlQ2hhbmdlZChlbGVtZW50OiBFbGVtZW50LCBvd25lcjogQ29tcG9uZW50KSB7XG4gIGlmIChlbGVtZW50IGluc3RhbmNlb2YgSFRNTE9wdGlvbkVsZW1lbnQpIG9wdGlvbnNDaGFuZ2VkKGVsZW1lbnQsIG93bmVyKTtcbiAgZWxzZSBpZiAoZWxlbWVudCBpbnN0YW5jZW9mIEhUTUxJbnB1dEVsZW1lbnQpIHN5bmNDb250cm9sKGVsZW1lbnQpO1xufVxuXG5leHBvcnQgZnVuY3Rpb24gd2F0Y2hDb250cm9sKGVsZW1lbnQ6IE5vZGUsIHN5bmM6ICgpID0+IHZvaWQsIGZhbGxiYWNrID0gZmFsc2UpIHtcbiAgaWYgKGZhbGxiYWNrICYmIHVwZGF0ZXMuaGFzKGVsZW1lbnQpKSByZXR1cm47XG4gIHVwZGF0ZXMuc2V0KGVsZW1lbnQsIHN5bmMpO1xuICB0cmFja0VmZmVjdChlbGVtZW50LCAoKSA9PiB1cGRhdGVzLmRlbGV0ZShlbGVtZW50KSk7XG59XG5cbi8vIE1hcmsgc2VsZWN0IGRlc2NlbmRhbnRzIG9uY2UuIFVucmVsYXRlZCB0ZXh0IGFuZCBzdHJ1Y3R1cmFsIHVwZGF0ZXNcbi8vIHNob3VsZCBub3Qgd2FsayB0aGUgZW50aXJlIERPTSBhbmNlc3RyeSBsb29raW5nIGZvciBhIHNlbGVjdC5cbmV4cG9ydCBjb25zdCBzZWxlY3Rpb24gPSBuZXcgV2Vha1NldDxOb2RlPigpO1xuXG4vLyBSZWFwcGx5IHRoZSBtb2RlbCBvbmNlIHRoZSBvcHRpb24gbGlzdCwgbGFiZWxzIGFuZCB2YWx1ZXMgaGF2ZSBzZXR0bGVkLlxuLy8gSW5pdGlhbCBtb3VudGluZyBhbHJlYWR5IHNldHMgdGhlIHZhbHVlIGFmdGVyIHJlbmRlcmluZyBjaGlsZHJlbi5cbmV4cG9ydCBmdW5jdGlvbiBvcHRpb25zQ2hhbmdlZChwYXJlbnQ6IE5vZGUsIGluc3RhbmNlOiBDb21wb25lbnQpIHtcbiAgaWYgKHN5bmNNb3VudCB8fCAhc2VsZWN0aW9uLmhhcyhwYXJlbnQpIHx8ICFpbnN0YW5jZSkgcmV0dXJuO1xuICBjb25zdCBzZWxlY3QgPSBFbGVtZW50LnByb3RvdHlwZS5jbG9zZXN0LmNhbGwocGFyZW50LCBcInNlbGVjdFwiKTtcbiAgaWYgKHVwZGF0ZXMuaGFzKHNlbGVjdCkpIHF1ZXVlQ29tbWl0KGluc3RhbmNlLCBzZWxlY3QsICgpID0+IHN5bmNDb250cm9sKHNlbGVjdCkpO1xufVxuXG5leHBvcnQgZnVuY3Rpb24gY29udHJvbFZhbHVlKGVsZW1lbnQ6IEhUTUxJbnB1dEVsZW1lbnQgfCBIVE1MVGV4dEFyZWFFbGVtZW50IHwgSFRNTFNlbGVjdEVsZW1lbnQsIHZhbHVlOiB1bmtub3duKSB7XG4gIGlmIChlbGVtZW50IGluc3RhbmNlb2YgSFRNTFNlbGVjdEVsZW1lbnQgJiYgZWxlbWVudC5tdWx0aXBsZSAmJiBBcnJheS5pc0FycmF5KHZhbHVlKSkge1xuICAgIGNvbnN0IHNlbGVjdGVkID0gbmV3IFNldCh2YWx1ZSk7XG4gICAgZm9yIChjb25zdCBvcHRpb24gb2YgQXJyYXkuZnJvbShlbGVtZW50Lm9wdGlvbnMpKSBvcHRpb24uc2VsZWN0ZWQgPSBzZWxlY3RlZC5oYXMob3B0aW9uLnZhbHVlKTtcbiAgfSBlbHNlIHtcbiAgICBjb25zdCBuZXh0ID0gU3RyaW5nKHZhbHVlID8/IFwiXCIpO1xuICAgIGlmICgoZWxlbWVudCBpbnN0YW5jZW9mIEhUTUxTZWxlY3RFbGVtZW50IHx8IGVsZW1lbnQudmFsdWUgIT09IG5leHQpICYmXG4gICAgICAgICEoZWxlbWVudCBpbnN0YW5jZW9mIEhUTUxJbnB1dEVsZW1lbnQgJiYgZWxlbWVudC50eXBlID09PSBcImZpbGVcIiAmJiBuZXh0KSkge1xuICAgICAgZWxlbWVudC52YWx1ZSA9IG5leHQ7XG4gICAgfVxuICB9XG59XG5cbmV4cG9ydCBmdW5jdGlvbiBiaW5kQ29udHJvbChlbGVtZW50OiBOb2RlLCByZWFkOiAoKSA9PiB1bmtub3duLCBvYnNlcnZlOiAoZm46ICgpID0+IHZvaWQpID0+ICgpID0+IHZvaWQpIHtcbiAgY29uc3QgaW5wdXQgPSBlbGVtZW50IGluc3RhbmNlb2YgSFRNTElucHV0RWxlbWVudDtcbiAgY29uc3Qgc2VsZWN0ID0gZWxlbWVudCBpbnN0YW5jZW9mIEhUTUxTZWxlY3RFbGVtZW50O1xuICBpZiAoKCFpbnB1dCAmJiAhc2VsZWN0ICYmICEoZWxlbWVudCBpbnN0YW5jZW9mIEhUTUxUZXh0QXJlYUVsZW1lbnQpKSB8fCAoaW5wdXQgJiYgZWxlbWVudC50eXBlID09PSBcImZpbGVcIikpIHtcbiAgICB0aHJvdyBuZXcgRXJyb3IoXCJAYmluZCByZXF1aXJlcyBhIG5vbi1maWxlIGlucHV0LCB0ZXh0YXJlYSBvciBzZWxlY3RcIik7XG4gIH1cbiAgbGV0IHRhcmdldDogU2lnbmFsPGFueT47XG4gIGxldCBjb21wb3NpbmcgPSBmYWxzZTtcbiAgbGV0IGluaXRpYWw6IFNpZ25hbDx1bmtub3duPiB8IHVuZGVmaW5lZDtcbiAgY29uc3Qgc3luYyA9ICh2YWx1ZTogdW5rbm93bikgPT4ge1xuICAgIGlmIChpbnB1dCAmJiBlbGVtZW50LnR5cGUgPT09IFwiY2hlY2tib3hcIikgZWxlbWVudC5jaGVja2VkID0gISF2YWx1ZTtcbiAgICBlbHNlIGlmIChpbnB1dCAmJiBlbGVtZW50LnR5cGUgPT09IFwicmFkaW9cIikgZWxlbWVudC5jaGVja2VkID0gZWxlbWVudC52YWx1ZSA9PT0gU3RyaW5nKHZhbHVlKTtcbiAgICBlbHNlIGlmICghY29tcG9zaW5nKSBjb250cm9sVmFsdWUoZWxlbWVudCwgc2VsZWN0ICYmIGVsZW1lbnQubXVsdGlwbGUgJiYgIUFycmF5LmlzQXJyYXkodmFsdWUpID8gW10gOiB2YWx1ZSk7XG4gIH07XG4gIGNvbnN0IHN0b3AgPSBvYnNlcnZlKCgpID0+IHtcbiAgICAvLyBBIGZhaWxlZCBleHByZXNzaW9uIG11c3Qgbm90IGxlYXZlIGEgc3RhbGUgb3Igbm9uLXNpZ25hbCB3cml0ZSB0YXJnZXQuXG4gICAgdGFyZ2V0ID0gdW5kZWZpbmVkO1xuICAgIGNvbnN0IG5leHQgPSByZWFkKCk7XG4gICAgaWYgKCEobmV4dCBpbnN0YW5jZW9mIFNpZ25hbCkgfHwgIW5leHQud3JpdGFibGUpIHtcbiAgICAgIHRocm93IG5ldyBFcnJvcihcIkBiaW5kIGV4cGVjdHMgYSB3cml0YWJsZSBzaWduYWwuIFVzZSBAYmluZD1cXFwibmFtZVxcXCIgaW5zdGVhZCBvZiBuYW1lLnZhbHVlXCIpO1xuICAgIH1cbiAgICB0YXJnZXQgPSBuZXh0O1xuICAgIHN5bmModGFyZ2V0LnZhbHVlKTtcbiAgfSk7XG4gIHRyYWNrRWZmZWN0KGVsZW1lbnQsIHN0b3ApO1xuICBpZiAoc2VsZWN0IHx8IChpbnB1dCAmJiBlbGVtZW50LnR5cGUgPT09IFwicmFkaW9cIikpIHtcbiAgICB3YXRjaENvbnRyb2woZWxlbWVudCwgKCkgPT4geyBpZiAodGFyZ2V0KSBzeW5jKHRhcmdldC5wZWVrKCkpOyB9KTtcbiAgfVxuICBjb25zdCB1cGRhdGUgPSAoZXZlbnQ6IEV2ZW50KSA9PiB7XG4gICAgaWYgKGV2ZW50LnR5cGUgPT09IFwiY29tcG9zaXRpb25zdGFydFwiKSB7XG4gICAgICBjb21wb3NpbmcgPSB0cnVlO1xuICAgICAgaW5pdGlhbCA9IHRhcmdldDtcbiAgICB9XG4gICAgaWYgKGV2ZW50LnR5cGUgPT09IFwiY29tcG9zaXRpb25lbmRcIikge1xuICAgICAgY29tcG9zaW5nID0gZmFsc2U7XG4gICAgICBjb25zdCBjaGFuZ2VkID0gaW5pdGlhbCAhPT0gdGFyZ2V0O1xuICAgICAgaW5pdGlhbCA9IHVuZGVmaW5lZDtcbiAgICAgIGlmIChjaGFuZ2VkICYmIHRhcmdldCkgcmV0dXJuIHN5bmModGFyZ2V0LnBlZWsoKSk7XG4gICAgfVxuICAgIGlmICghdGFyZ2V0IHx8IGNvbXBvc2luZyB8fCAoZXZlbnQgYXMgSW5wdXRFdmVudCkuaXNDb21wb3NpbmcpIHJldHVybjtcbiAgICBpZiAoaW5wdXQgJiYgZWxlbWVudC50eXBlID09PSBcInJhZGlvXCIgJiYgIWVsZW1lbnQuY2hlY2tlZCkgcmV0dXJuO1xuICAgIGlmIChpbnB1dCAmJiBlbGVtZW50LnR5cGUgPT09IFwiY2hlY2tib3hcIikgdGFyZ2V0LnZhbHVlID0gZWxlbWVudC5jaGVja2VkO1xuICAgIGVsc2UgaWYgKGlucHV0ICYmIFtcIm51bWJlclwiLCBcInJhbmdlXCJdLmluY2x1ZGVzKGVsZW1lbnQudHlwZSkpIHRhcmdldC52YWx1ZSA9IGVsZW1lbnQudmFsdWUgPT09IFwiXCIgPyBudWxsIDogTnVtYmVyKGVsZW1lbnQudmFsdWUpO1xuICAgIGVsc2UgaWYgKHNlbGVjdCAmJiBlbGVtZW50Lm11bHRpcGxlKSB0YXJnZXQudmFsdWUgPSBBcnJheS5mcm9tKGVsZW1lbnQuc2VsZWN0ZWRPcHRpb25zLCBvcHRpb24gPT4gb3B0aW9uLnZhbHVlKTtcbiAgICBlbHNlIHRhcmdldC52YWx1ZSA9IGVsZW1lbnQudmFsdWU7XG4gIH07XG4gIGNvbnN0IGV2ZW50cyA9IHNlbGVjdCB8fCAoaW5wdXQgJiYgW1wiY2hlY2tib3hcIiwgXCJyYWRpb1wiXS5pbmNsdWRlcyhlbGVtZW50LnR5cGUpKVxuICAgID8gW1wiY2hhbmdlXCJdIDogW1wiaW5wdXRcIiwgXCJjb21wb3NpdGlvbnN0YXJ0XCIsIFwiY29tcG9zaXRpb25lbmRcIl07XG4gIGZvciAoY29uc3QgbmFtZSBvZiBldmVudHMpIHtcbiAgICBlbGVtZW50LmFkZEV2ZW50TGlzdGVuZXIobmFtZSwgdXBkYXRlKTtcbiAgICB0cmFja0VmZmVjdChlbGVtZW50LCAoKSA9PiBlbGVtZW50LnJlbW92ZUV2ZW50TGlzdGVuZXIobmFtZSwgdXBkYXRlKSk7XG4gIH1cbn1cbiIsImltcG9ydCB0eXBlIHsgQ29tcG9uZW50IH0gZnJvbSBcIi4vY29tcG9uZW50XCI7XG5pbXBvcnQgeyB2YWx1ZUNoYW5nZWQsIGNvbnRyb2xWYWx1ZSwgd2F0Y2hDb250cm9sIH0gZnJvbSBcIi4vY29udHJvbHNcIjtcblxuZnVuY3Rpb24gc2V0KGVsZW1lbnQ6IEhUTUxFbGVtZW50LCBrZXk6IHN0cmluZywgdmFsdWU6IHN0cmluZyB8IG51bGwpIHtcbiAgaWYgKHZhbHVlID09IG51bGwpIEVsZW1lbnQucHJvdG90eXBlLnJlbW92ZUF0dHJpYnV0ZS5jYWxsKGVsZW1lbnQsIGtleSk7XG4gIGVsc2UgRWxlbWVudC5wcm90b3R5cGUuc2V0QXR0cmlidXRlLmNhbGwoZWxlbWVudCwga2V5LCB2YWx1ZSk7XG59XG5cbi8vIEEgd3JpdGVyIGJlbG9uZ3MgdG8gb25lIG1vdW50ZWQgYXR0cmlidXRlLiBLZWVwIHRoZSBvcmlnaW5hbCBtYXJrdXBcbi8vIHNlcGFyYXRlIGZyb20gdGhlIHByZXZpb3VzIGR5bmFtaWMgb3V0cHV0IHNvIHVwZGF0ZXMgY2Fubm90IGFjY3VtdWxhdGUuXG5leHBvcnQgZnVuY3Rpb24gYXR0cmlidXRlV3JpdGVyKGVsZW1lbnQ6IEhUTUxFbGVtZW50LCBuYW1lOiBzdHJpbmcsIG93bmVyOiBDb21wb25lbnQpIHtcbiAgY29uc3QgYmFzZXMgPSBuYW1lID09PSBcImF0dHJcIiA/IG5ldyBNYXA8c3RyaW5nLCBzdHJpbmcgfCBudWxsPigpIDogdW5kZWZpbmVkO1xuICBjb25zdCBzdHlsZSA9IG5hbWUgPT09IFwic3R5bGVcIiA/IEVsZW1lbnQucHJvdG90eXBlLmdldEF0dHJpYnV0ZS5jYWxsKGVsZW1lbnQsIG5hbWUpIDogbnVsbDtcbiAgbGV0IHNlbGVjdGVkOiB1bmtub3duO1xuICBpZiAoKG5hbWUgPT09IFwidmFsdWVcIiB8fCBiYXNlcykgJiYgZWxlbWVudCBpbnN0YW5jZW9mIEhUTUxTZWxlY3RFbGVtZW50KSB7XG4gICAgd2F0Y2hDb250cm9sKGVsZW1lbnQsICgpID0+IHtcbiAgICAgIGlmICghYmFzZXMgfHwgYmFzZXMuaGFzKFwidmFsdWVcIikpIGNvbnRyb2xWYWx1ZShlbGVtZW50LCBzZWxlY3RlZCk7XG4gICAgfSwgISFiYXNlcyk7XG4gIH1cblxuICBmdW5jdGlvbiB3cml0ZShrZXk6IHN0cmluZywgdmFsdWU6IHVua25vd24sIGJhc2U/OiBzdHJpbmcgfCBudWxsKSB7XG4gICAgaWYgKHZhbHVlID09PSBmYWxzZSkgdmFsdWUgPSBrZXkuc3RhcnRzV2l0aChcImFyaWEtXCIpID8gXCJmYWxzZVwiIDogbnVsbDtcbiAgICBpZiAoa2V5ID09PSBcInN0eWxlXCIpIHtcbiAgICAgIGlmICh2YWx1ZSA9PSBudWxsKSB2YWx1ZSA9IGJhc2U7XG4gICAgICBlbHNlIGlmICh0eXBlb2YgdmFsdWUgPT09IFwib2JqZWN0XCIpIHtcbiAgICAgICAgc2V0KGVsZW1lbnQsIGtleSwgYmFzZSk7XG4gICAgICAgIGNvbnN0IGRlY2xhcmF0aW9uID0gUmVmbGVjdC5nZXQoSFRNTEVsZW1lbnQucHJvdG90eXBlLCBcInN0eWxlXCIsIGVsZW1lbnQpO1xuICAgICAgICBmb3IgKGNvbnN0IFtwcm9wZXJ0eSwgY3NzXSBvZiBPYmplY3QuZW50cmllcyh2YWx1ZSkpIHtcbiAgICAgICAgICBpZiAoY3NzID09IG51bGwgfHwgY3NzID09PSBmYWxzZSkgY29udGludWU7XG4gICAgICAgICAgY29uc3QgcHJvcCA9IHByb3BlcnR5LnN0YXJ0c1dpdGgoXCItLVwiKSA/IHByb3BlcnR5IDogcHJvcGVydHkucmVwbGFjZSgvW0EtWl0vZywgYyA9PiBcIi1cIiArIGMudG9Mb3dlckNhc2UoKSk7XG4gICAgICAgICAgZGVjbGFyYXRpb24uc2V0UHJvcGVydHkocHJvcCwgU3RyaW5nKGNzcykpO1xuICAgICAgICB9XG4gICAgICAgIHJldHVybjtcbiAgICAgIH0gZWxzZSBpZiAoYmFzZSkgdmFsdWUgPSBiYXNlICsgXCI7IFwiICsgdmFsdWU7XG4gICAgfSBlbHNlIGlmIChrZXkgPT09IFwiY2xhc3NcIiAmJiBiYXNlKSB7XG4gICAgICB2YWx1ZSA9IHZhbHVlID8gYmFzZSArIFwiIFwiICsgdmFsdWUgOiBiYXNlO1xuICAgIH1cblxuICAgIGlmIChrZXkgPT09IFwiY2hlY2tlZFwiICYmIGVsZW1lbnQgaW5zdGFuY2VvZiBIVE1MSW5wdXRFbGVtZW50KSBlbGVtZW50LmNoZWNrZWQgPSB2YWx1ZSAhPSBudWxsO1xuICAgIGlmIChrZXkgPT09IFwidmFsdWVcIiAmJiAoZWxlbWVudCBpbnN0YW5jZW9mIEhUTUxJbnB1dEVsZW1lbnQgfHxcbiAgICAgICAgZWxlbWVudCBpbnN0YW5jZW9mIEhUTUxUZXh0QXJlYUVsZW1lbnQgfHwgZWxlbWVudCBpbnN0YW5jZW9mIEhUTUxTZWxlY3RFbGVtZW50KSkge1xuICAgICAgc2VsZWN0ZWQgPSB2YWx1ZSA9PSBudWxsID8gXCJcIiA6IHZhbHVlO1xuICAgICAgY29udHJvbFZhbHVlKGVsZW1lbnQsIHNlbGVjdGVkKTtcbiAgICB9XG4gICAgY29uc3QgdGV4dCA9IHZhbHVlID09IG51bGwgPyBudWxsIDogU3RyaW5nKHZhbHVlKTtcbiAgICBpZiAoRWxlbWVudC5wcm90b3R5cGUuZ2V0QXR0cmlidXRlLmNhbGwoZWxlbWVudCwga2V5KSAhPT0gdGV4dCkgc2V0KGVsZW1lbnQsIGtleSwgdGV4dCk7XG4gICAgaWYgKGtleSA9PT0gXCJ2YWx1ZVwiKSB2YWx1ZUNoYW5nZWQoZWxlbWVudCwgb3duZXIpO1xuICB9XG5cbiAgcmV0dXJuICh2YWx1ZTogdW5rbm93bikgPT4ge1xuICAgIGlmICghYmFzZXMpIHJldHVybiB3cml0ZShuYW1lLCB2YWx1ZSwgc3R5bGUpO1xuICAgIGNvbnN0IGF0dHJzID0gdmFsdWUgJiYgdHlwZW9mIHZhbHVlID09PSBcIm9iamVjdFwiID8gdmFsdWUgOiB7fTtcbiAgICBmb3IgKGNvbnN0IFtrZXksIGJhc2VdIG9mIGJhc2VzKSB7XG4gICAgICBpZiAoIU9iamVjdC5wcm90b3R5cGUuaGFzT3duUHJvcGVydHkuY2FsbChhdHRycywga2V5KSkge1xuICAgICAgICB3cml0ZShrZXksIGJhc2UpO1xuICAgICAgICBiYXNlcy5kZWxldGUoa2V5KTtcbiAgICAgICAgaWYgKGtleSA9PT0gXCJ2YWx1ZVwiICYmIGJhc2UgPT0gbnVsbCkge1xuICAgICAgICAgIGlmIChlbGVtZW50IGluc3RhbmNlb2YgSFRNTFRleHRBcmVhRWxlbWVudCkgZWxlbWVudC52YWx1ZSA9IGVsZW1lbnQuZGVmYXVsdFZhbHVlO1xuICAgICAgICAgIGlmIChlbGVtZW50IGluc3RhbmNlb2YgSFRNTFNlbGVjdEVsZW1lbnQpIHtcbiAgICAgICAgICAgIGVsZW1lbnQuc2VsZWN0ZWRJbmRleCA9IC0xO1xuICAgICAgICAgICAgZm9yIChjb25zdCBvcHRpb24gb2YgQXJyYXkuZnJvbShlbGVtZW50Lm9wdGlvbnMpKSB7XG4gICAgICAgICAgICAgIGlmIChvcHRpb24uZGVmYXVsdFNlbGVjdGVkIHx8ICghZWxlbWVudC5tdWx0aXBsZSAmJiBlbGVtZW50LnNpemUgPD0gMSAmJlxuICAgICAgICAgICAgICAgICAgZWxlbWVudC5zZWxlY3RlZEluZGV4IDwgMCAmJiAhb3B0aW9uLmRpc2FibGVkICYmICFvcHRpb24uY2xvc2VzdChcIm9wdGdyb3VwW2Rpc2FibGVkXVwiKSkpIHtcbiAgICAgICAgICAgICAgICBvcHRpb24uc2VsZWN0ZWQgPSB0cnVlO1xuICAgICAgICAgICAgICB9XG4gICAgICAgICAgICB9XG4gICAgICAgICAgfVxuICAgICAgICB9XG4gICAgICB9XG4gICAgfVxuICAgIGZvciAoY29uc3QgW2tleSwgbmV4dF0gb2YgT2JqZWN0LmVudHJpZXMoYXR0cnMpKSB7XG4gICAgICBpZiAoL15vbi9pLnRlc3Qoa2V5KSkgY29udGludWU7XG4gICAgICBpZiAoIWJhc2VzLmhhcyhrZXkpKSBiYXNlcy5zZXQoa2V5LCBFbGVtZW50LnByb3RvdHlwZS5nZXRBdHRyaWJ1dGUuY2FsbChlbGVtZW50LCBrZXkpKTtcbiAgICAgIHdyaXRlKGtleSwgbmV4dCwgYmFzZXMuZ2V0KGtleSkpO1xuICAgIH1cbiAgfTtcbn1cbiIsImltcG9ydCB7IHR5cGUgQm91bmROb2RlLCBiaW5kaW5nc0ZvciwgcGFyZW50Tm9kZSwgcmVwbGFjZUNoaWxkcmVuLCBkZXN0cm95SW5zdGFuY2UsIGRlc3Ryb3lOb2RlLCByZW1vdmVOb2RlLCB0cmFja0VmZmVjdCB9IGZyb20gXCIuL2RvbS1saWZlY3ljbGVcIjtcbmltcG9ydCB7IHdlYWssIGhhbmRsZUVycm9yIH0gZnJvbSBcIi4vZXJyb3ItaGFuZGxlclwiO1xuaW1wb3J0IHR5cGUgeyBSZXVzZU93bmVyIH0gZnJvbSBcIi4va2V5ZWRcIjtcbmltcG9ydCB0eXBlIHsgU2NvcGUgfSBmcm9tIFwiLi9zY29wZVwiO1xuaW1wb3J0IHsgbmV4dFRpY2sgfSBmcm9tIFwiLi9zY2hlZHVsZXJcIjtcbmltcG9ydCB0eXBlIHsgVHJhbnNwaWxlciB9IGZyb20gXCIuL3RyYW5zcGlsZXJcIjtcbmltcG9ydCB0eXBlIHsgQ29tcG9uZW50LCBDb21wb25lbnRDbGFzcywgQ29tcG9uZW50UmVnaXN0cnkgfSBmcm9tIFwiLi9jb21wb25lbnRcIjtcbmltcG9ydCB7IFRlbXBsYXRlUGFyc2VyIH0gZnJvbSBcIi4vdGVtcGxhdGUtcGFyc2VyXCI7XG5cbmV4cG9ydCBmdW5jdGlvbiBwYXJzZUNvbXBvbmVudChjbHM6IENvbXBvbmVudENsYXNzKSB7XG4gIHJldHVybiBuZXcgVGVtcGxhdGVQYXJzZXIoKS5wYXJzZSgoY2xzIGFzIHR5cGVvZiBDb21wb25lbnQpLnRlbXBsYXRlID8/IFwiXCIpO1xufVxuXG50eXBlIEVudHJ5ID0gQ29tcG9uZW50UmVnaXN0cnlbc3RyaW5nXTtcbnR5cGUgRmluaXNoID0gKGNsczogQ29tcG9uZW50Q2xhc3MgfCB1bmRlZmluZWQsIGZhaWx1cmU6IHVua25vd24sIHNpbGVudDogYm9vbGVhbikgPT4gdm9pZDtcbmNvbnN0IHBlbmRpbmcgPSBuZXcgV2Vha01hcDxFbnRyeSwgQXR0ZW1wdD4oKTtcblxuLy8gQSBoYW5kbGVyIGNhbiByZXdyaXRlIHRoZSBzYW1lIGxpc3QgYWZ0ZXIgZXZlcnkgcmVqZWN0aW9uLiBDb3VudCBhdHRlbXB0c1xuLy8gcmF0aGVyIHRoYW4gaG9zdHMsIGlzb2xhdGluZyBkaWZmZXJlbnQgYXBwcyBhbmQgZGlmZmVyZW50IGltcG9ydHMuIFN0b3Bcbi8vIGZlZWRpbmcgYSBsb29wIGZvciB0aGlzIHR1cm4gYnV0IGtlZXAgZWFjaCByb3cgZWxpZ2libGUgZm9yIGEgbGF0ZXIgcmV0cnkuXG5jb25zdCBmYWlsdXJlcyA9IG5ldyBXZWFrTWFwPEVudHJ5LCBXZWFrTWFwPG9iamVjdCwgU2V0PEF0dGVtcHQ+Pj4oKTtcbmZ1bmN0aW9uIHJlcGVhdGVkKGVudHJ5OiBFbnRyeSwgb3duZXI6IG9iamVjdCwgYXR0ZW1wdDogQXR0ZW1wdCkge1xuICBsZXQgYXBwcyA9IGZhaWx1cmVzLmdldChlbnRyeSk7XG4gIGlmICghYXBwcykge1xuICAgIGZhaWx1cmVzLnNldChlbnRyeSwgYXBwcyA9IG5ldyBXZWFrTWFwKCkpO1xuICAgIHNldFRpbWVvdXQoKCkgPT4gZmFpbHVyZXMuZGVsZXRlKGVudHJ5KSk7XG4gIH1cbiAgbGV0IGF0dGVtcHRzID0gYXBwcy5nZXQob3duZXIpO1xuICBpZiAoIWF0dGVtcHRzKSBhcHBzLnNldChvd25lciwgYXR0ZW1wdHMgPSBuZXcgU2V0KCkpO1xuICByZXR1cm4gYXR0ZW1wdHMuYWRkKGF0dGVtcHQpLnNpemUgPiAxMDA7XG59XG5cbi8vIEEgcGVuZGluZyBpbXBvcnQgYmVsb25ncyB0byB0aGUgcmVnaXN0cnkgZW50cnkuIERldGFjaGVkIGhvc3RzIHVuc3Vic2NyaWJlXG4vLyBpbW1lZGlhdGVseSwgZXZlbiB3aGVuIHRoZSBsb2FkZXIgbmV2ZXIgc2V0dGxlcy5cbmNsYXNzIEF0dGVtcHQgZXh0ZW5kcyBNYXA8RmluaXNoLCBUcmFuc3BpbGVyPiB7XG4gIC8vIE9ubHkgbGl2ZSByZWdpc3RyeSBlbnRyaWVzIG9yIGhvc3RzIGtlZXAgdGhlIHN1YnNjcmliZXIgbWFwIHJlYWNoYWJsZS5cbiAgLy8gS2VlcCB0aGUgc3VzcGVuZGVkIGZyYW1lIHNlcGFyYXRlIGZyb20gdGhlIGhvc3QgYW5kIGl0cyByZW5kZXIgY2xvc3VyZS5cbiAgc3RhdGljIGFzeW5jIGxvYWQoZW50cnk6IEVudHJ5KSB7XG4gICAgbGV0IGNsczogQ29tcG9uZW50Q2xhc3MsIGZhaWx1cmU6IHVua25vd247XG4gICAgLy8gVGhlIHB1YmxpYyByZWdpc3RyeSBjYW4gZHJvcCBpdHMgbGFzdCByZWZlcmVuY2Ugd2hpbGUgdGhlIGltcG9ydCBpcyBwZW5kaW5nLlxuICAgIGNvbnN0IHJlZiA9IHdlYWsoZW50cnkpO1xuICAgIHRyeSB7XG4gICAgICBjb25zdCByZXF1ZXN0ID0gKGVudHJ5LmNvbXBvbmVudCBhcyAoKSA9PiBQcm9taXNlPENvbXBvbmVudENsYXNzPikoKTtcbiAgICAgIGlmIChyZWYpIGVudHJ5ID0gdW5kZWZpbmVkO1xuICAgICAgY29uc3QgbG9hZGVkID0gYXdhaXQgcmVxdWVzdDtcbiAgICAgIGlmIChyZWYpIGVudHJ5ID0gcmVmLmRlcmVmKCk7XG4gICAgICBpZiAoIWVudHJ5KSByZXR1cm47XG4gICAgICBlbnRyeS5ub2RlcyA9IHBhcnNlQ29tcG9uZW50KGxvYWRlZCk7XG4gICAgICBlbnRyeS5jb21wb25lbnQgPSBsb2FkZWQ7XG4gICAgICBkZWxldGUgZW50cnkubGF6eTtcbiAgICAgIGNscyA9IGxvYWRlZDtcbiAgICB9IGNhdGNoIChlcnJvcikge1xuICAgICAgaWYgKHJlZikgZW50cnkgPSByZWYuZGVyZWYoKTtcbiAgICAgIGlmICghZW50cnkpIHJldHVybjtcbiAgICAgIC8vIEEgc3luY2hyb25vdXMgdGhyb3cgbXVzdCBzdGlsbCBsZXQgdGhlIHBhcmVudCBmaW5pc2ggbW91bnRpbmcgZmlyc3QuXG4gICAgICBhd2FpdCB1bmRlZmluZWQ7XG4gICAgICBmYWlsdXJlID0gZXJyb3I7XG4gICAgfVxuICAgIC8vIEEgaGFuZGxlciBjYW4gbm93IHN0YXJ0IGEgbmV3IGF0dGVtcHQgd2l0aCBhIGZyZXNoIHNldCBvZiBob3N0cy5cbiAgICBjb25zdCBob3N0cyA9IHBlbmRpbmcuZ2V0KGVudHJ5KTtcbiAgICBwZW5kaW5nLmRlbGV0ZShlbnRyeSk7XG4gICAgZm9yIChjb25zdCBbZmluaXNoLCBvd25lcl0gb2YgaG9zdHMpIGZpbmlzaChjbHMsIGZhaWx1cmUsICFjbHMgJiYgcmVwZWF0ZWQoZW50cnksIG93bmVyLCBob3N0cykpO1xuICAgIGhvc3RzLmNsZWFyKCk7XG4gIH1cbn1cblxuLy8gQSBmYWxsYmFjayBhbmQgaXRzIHJlcGxhY2VtZW50IHNoYXJlIG9uZSBob3N0LCBidXQgb25seSB0aGUgcmVzb2x2ZWRcbi8vIGNvbXBvbmVudCBjYW4gaW52YWxpZGF0ZSB0aGUgb3duaW5nIHJvdyBvbiBhIGZhaWxlZCBtb3VudC5cbmV4cG9ydCBmdW5jdGlvbiBtb3VudExhenkoXG4gIG93bmVyOiBUcmFuc3BpbGVyLCBlbGVtZW50OiBIVE1MRWxlbWVudCAmIEJvdW5kTm9kZSwgZW50cnk6IEVudHJ5LCBzY29wZTogU2NvcGUsXG4gIGJyYW5jaDogUmV1c2VPd25lciB8IHVuZGVmaW5lZCxcbiAgcmVuZGVyOiAoY2xzOiBDb21wb25lbnRDbGFzcywgZmFsbGJhY2s6IGJvb2xlYW4sIGF0dGFjaGVkOiAoKSA9PiBib29sZWFuKSA9PiB2b2lkXG4pIHtcbiAgY29uc3QgYXR0YWNoZWQgPSAoKSA9PiB7XG4gICAgaWYgKGJpbmRpbmdzRm9yKGVsZW1lbnQpLiRrYXNwZXJFZmZlY3RzICE9PSBudWxsICYmIHBhcmVudE5vZGUoZWxlbWVudCkpIHJldHVybiB0cnVlO1xuICAgIGRlc3Ryb3lOb2RlKGVsZW1lbnQpO1xuICAgIHJldHVybiBmYWxzZTtcbiAgfTtcbiAgaWYgKGVudHJ5LmZhbGxiYWNrKSByZW5kZXIoZW50cnkuZmFsbGJhY2ssIHRydWUsIGF0dGFjaGVkKTtcbiAgaWYgKCFhdHRhY2hlZCgpKSByZXR1cm47XG5cbiAgLy8gQSBxdWV1ZWQgc3RydWN0dXJhbCB1cGRhdGUgY2FuIHJldGlyZSB0aGlzIGhvc3Qgb3IgcmVwbGFjZSBpdHMgYXJndW1lbnRzLlxuICBjb25zdCBmaW5pc2g6IEZpbmlzaCA9IChjbHMsIGVycm9yLCBzaWxlbnQpID0+IHtcbiAgICBpZiAoIWF0dGFjaGVkKCkpIHJldHVybjtcbiAgICBjb25zdCBibG9ja2VyID0gYnJhbmNoPy5ib3VuZGFyeS5ibG9ja2VyO1xuICAgIGlmIChibG9ja2VyKSB7XG4gICAgICAvLyBKb2luIGEgcmV0cnkgYWxyZWFkeSBxdWV1ZWQgYnkgYW5vdGhlciBob3N0LiBPbmNlIHRoZSBsb29wIGxpbWl0XG4gICAgICAvLyB0cmlwcywgd2FpdCBmb3IgdGhhdCB1cGRhdGUgdG8gZmluaXNoIGJlZm9yZSBhbGxvd2luZyBhIG5ldyByZXRyeS5cbiAgICAgIGlmICghY2xzICYmICFzaWxlbnQpIGJyYW5jaC5mYWlsZWQgPSB0cnVlO1xuICAgICAgaWYgKCFibG9ja2VyLmRpc3Bvc2VkKSBuZXh0VGljaygoKSA9PiBmaW5pc2goY2xzLCBlcnJvciwgc2lsZW50KSk7XG4gICAgICByZXR1cm47XG4gICAgfVxuICAgIGlmIChjbHMpIHtcbiAgICAgIHRyeSB7XG4gICAgICAgIGRlc3Ryb3lJbnN0YW5jZShlbGVtZW50KTtcbiAgICAgICAgb3duZXIuZGVzdHJveShlbGVtZW50KTtcbiAgICAgICAgcmVwbGFjZUNoaWxkcmVuKGVsZW1lbnQpO1xuICAgICAgICBpZiAoIWF0dGFjaGVkKCkpIHJldHVybjtcbiAgICAgICAgcmVuZGVyKGNscywgZmFsc2UsIGF0dGFjaGVkKTtcbiAgICAgICAgYXR0YWNoZWQoKTtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfSBjYXRjaCAoY2F1c2UpIHtcbiAgICAgICAgcmVtb3ZlTm9kZShlbGVtZW50KTtcbiAgICAgICAgZXJyb3IgPSBjYXVzZTtcbiAgICAgIH1cbiAgICB9XG4gICAgaWYgKGJyYW5jaCkgYnJhbmNoLmZhaWxlZCA9IHRydWU7XG4gICAgaWYgKCFzaWxlbnQpIGhhbmRsZUVycm9yKGVycm9yLCBcInJlbmRlclwiLCBzY29wZS5nZXQoXCIkaW5zdGFuY2VcIikpO1xuICB9O1xuICBjb25zdCBjdXJyZW50ID0gcGVuZGluZy5nZXQoZW50cnkpO1xuICBjb25zdCBob3N0cyA9IGN1cnJlbnQgPz8gbmV3IEF0dGVtcHQoKTtcbiAgaG9zdHMuc2V0KGZpbmlzaCwgb3duZXIpO1xuICBpZiAoIWN1cnJlbnQpIHtcbiAgICBwZW5kaW5nLnNldChlbnRyeSwgaG9zdHMpO1xuICAgIHZvaWQgQXR0ZW1wdC5sb2FkKGVudHJ5KTtcbiAgfVxuICB0cmFja0VmZmVjdChlbGVtZW50LCBob3N0cy5kZWxldGUuYmluZChob3N0cywgZmluaXNoKSk7XG59XG4iLCJpbXBvcnQgdHlwZSB7IENvbXBvbmVudCB9IGZyb20gXCIuL2NvbXBvbmVudFwiO1xuaW1wb3J0IHsgc3luY01vdW50LCBpc1BlbmRpbmcgfSBmcm9tIFwiLi9zY2hlZHVsZXJcIjtcbmltcG9ydCB7IGlzUXVldWVkIH0gZnJvbSBcIi4vc2lnbmFsXCI7XG5pbXBvcnQgeyBkZXRhY2gsIGRlc3Ryb3lOb2RlLCBuZXh0U2libGluZywgdHJhY2tFZmZlY3QsIHR5cGUgQmluZGluZywgdHlwZSBCb3VuZE5vZGUgfSBmcm9tIFwiLi9kb20tbGlmZWN5Y2xlXCI7XG5cbi8vIFN0cnVjdHVyYWwgZGlyZWN0aXZlcyByZW5kZXIgaW50byBhIHJhbmdlIGJldHdlZW4gY29tbWVudHMsIHdoaWxlXG4vLyBvcmRpbmFyeSBjaGlsZHJlbiByZW5kZXIgaW50byBhIERPTSBub2RlLlxuZXhwb3J0IHR5cGUgUmVuZGVyUGFyZW50ID0gTm9kZSB8IEJvdW5kYXJ5O1xuXG4vLyBOYW1lZCBjb250cm9scyBjYW4gc2hhZG93IGFwcGVuZENoaWxkIGFuZCBpbnNlcnRCZWZvcmUgb24gYSBmb3JtLlxuZXhwb3J0IGZ1bmN0aW9uIGFwcGVuZChwYXJlbnQ6IFJlbmRlclBhcmVudCwgbm9kZTogTm9kZSkge1xuICBjb25zdCBib3VuZGFyeSA9IHBhcmVudCBpbnN0YW5jZW9mIEJvdW5kYXJ5O1xuICBjb25zdCB0YXJnZXQgPSBib3VuZGFyeSA/IHBhcmVudC5wYXJlbnQgOiBwYXJlbnQ7XG4gIGlmICh0YXJnZXQpIE5vZGUucHJvdG90eXBlLmluc2VydEJlZm9yZS5jYWxsKHRhcmdldCwgbm9kZSwgYm91bmRhcnkgPyBwYXJlbnQuZW5kIDogbnVsbCk7XG59XG5cbmV4cG9ydCBjbGFzcyBCb3VuZGFyeSB7XG4gIHJlYWRvbmx5IHN0YXJ0OiBDb21tZW50ICYgQm91bmROb2RlO1xuICBwcml2YXRlIHJlZnJlc2g/OiAoKSA9PiB2b2lkO1xuICBwcml2YXRlIGNsZWFyaW5nID0gZmFsc2U7XG4gIHJlYWRvbmx5IGVuZDogQ29tbWVudDtcblxuICBnZXQgZGlzcG9zZWQoKSB7IHJldHVybiB0aGlzLnN0YXJ0LiRrYXNwZXJFZmZlY3RzID09PSBudWxsOyB9XG5cbiAgLy8gQSBjaGlsZCBtb3VudCBjYW4gdGVhciBkb3duIHRoZSBlbnRpcmUgcmFuZ2UgYmVmb3JlIHNldHVwIHJldHVybnMuXG4gIC8vIFVzZSB0aGUgbWFya2VyJ3Mgbm9ybWFsIGJpbmRpbmcgbGlzdCBmb3IgYm90aCByZWZyZXNoIGFuZCBkaXNwb3NhbC5cbiAgdHJhY2soc3RvcDogQmluZGluZykge1xuICAgIGlmICh0aGlzLmRpc3Bvc2VkKSByZXR1cm4gc3RvcCgpO1xuICAgIHRoaXMuc3RhcnQuJGthc3BlckVuZCA9IHRoaXMuZW5kO1xuICAgIHRoaXMucmVmcmVzaCA9IHN0b3AucnVuO1xuICAgIHRyYWNrRWZmZWN0KHRoaXMuc3RhcnQsIHN0b3ApO1xuICB9XG5cbiAgLy8gQSBzdHJ1Y3R1cmFsIHVwZGF0ZSBtYXkgc3RpbGwgYmUgaW4gdGhlIHNpZ25hbCBxdWV1ZSAoaW5jbHVkaW5nIGFuXG4gIC8vIGVhcmxpZXIgd3JpdGUgaW4gdGhlIHNhbWUgYmF0Y2gpIG9yIHdhaXRpbmcgZm9yIGl0cyBET00gY29tbWl0LlxuICBnZXQgYmxvY2tlcigpOiBCb3VuZGFyeSB8IHVuZGVmaW5lZCB7XG4gICAgLy8gQ2hpbGQgbW91bnQgaG9va3MgbmVlZCBhIGNvbXBsZXRlIGZpcnN0IHJlbmRlciwgZXZlbiBpZiBhbiBvdXRlclxuICAgIC8vIHVwZGF0ZSBpcyBhbHJlYWR5IHdhaXRpbmcgdG8gcmVwbGFjZSBpdC5cbiAgICBpZiAodGhpcy5kaXNwb3NlZCB8fCB0aGlzLmNsZWFyaW5nKSByZXR1cm4gdGhpcztcbiAgICBpZiAoc3luY01vdW50KSByZXR1cm47XG4gICAgaWYgKGlzUGVuZGluZyh0aGlzLm93bmVyLCB0aGlzKSB8fCBpc1F1ZXVlZCh0aGlzLnJlZnJlc2gpKSByZXR1cm4gdGhpcztcbiAgICByZXR1cm4gdGhpcy5vdXRlcj8uYmxvY2tlcjtcbiAgfVxuXG4gIGNvbnN0cnVjdG9yKHBhcmVudDogUmVuZGVyUGFyZW50LCBsYWJlbDogc3RyaW5nID0gXCJib3VuZGFyeVwiLCByZWFkb25seSBvdXRlcj86IEJvdW5kYXJ5LCByZWFkb25seSBvd25lcj86IENvbXBvbmVudCkge1xuICAgIHRoaXMuc3RhcnQgPSBkb2N1bWVudC5jcmVhdGVDb21tZW50KGAke2xhYmVsfS1zdGFydGApO1xuICAgIHRoaXMuZW5kID0gZG9jdW1lbnQuY3JlYXRlQ29tbWVudChgJHtsYWJlbH0tZW5kYCk7XG4gICAgYXBwZW5kKHBhcmVudCwgdGhpcy5zdGFydCk7XG4gICAgYXBwZW5kKHBhcmVudCwgdGhpcy5lbmQpO1xuICB9XG5cbiAgLy8gSG9va3MgbWF5IHdyaXRlIHNpZ25hbHMgcmVhZCBieSB0aGUgc3VidHJlZSBiZWluZyByZW1vdmVkLiBLZXllZFxuICAvLyByb3dzIHRoYXQgc3Vydml2ZSB3aWxsIGJlIHJlZnJlc2hlZCBhZnRlciB0aGUgcmVtb3ZhbCBwYXNzLlxuICByZW1vdmluZyhyZW1vdmU6ICgpID0+IHZvaWQpIHtcbiAgICB0aGlzLmNsZWFyaW5nID0gdHJ1ZTtcbiAgICB0cnkgeyByZW1vdmUoKTsgfSBmaW5hbGx5IHsgdGhpcy5jbGVhcmluZyA9IGZhbHNlOyB9XG4gIH1cblxuICBwdWJsaWMgY2xlYXIoKTogdm9pZCB7XG4gICAgdGhpcy5yZW1vdmluZygoKSA9PiB7XG4gICAgICAvLyBBIGRpc2Nvbm5lY3RlZENhbGxiYWNrIGNhbiByZWluc2VydCBpdHNlbGYgYmVmb3JlIHRoZSBzYW1lIG1hcmtlci5cbiAgICAgIGNvbnN0IG5vZGVzID0gdGhpcy5ub2RlcygpO1xuICAgICAgY29uc3QgcGFyZW50ID0gdGhpcy5wYXJlbnQ7XG4gICAgICBmb3IgKGNvbnN0IGNoaWxkIG9mIG5vZGVzKSBkZXN0cm95Tm9kZShjaGlsZCk7XG4gICAgICBmb3IgKGNvbnN0IGNoaWxkIG9mIG5vZGVzKSBkZXRhY2goY2hpbGQsIHBhcmVudCk7XG4gICAgfSk7XG4gIH1cblxuICBwdWJsaWMgbm9kZXMoKTogTm9kZVtdIHtcbiAgICBjb25zdCByZXN1bHQ6IE5vZGVbXSA9IFtdO1xuICAgIGxldCBjdXJyZW50ID0gdGhpcy5zdGFydC5uZXh0U2libGluZztcbiAgICB3aGlsZSAoY3VycmVudCAmJiBjdXJyZW50ICE9PSB0aGlzLmVuZCkge1xuICAgICAgcmVzdWx0LnB1c2goY3VycmVudCk7XG4gICAgICBjdXJyZW50ID0gbmV4dFNpYmxpbmcoY3VycmVudCk7XG4gICAgfVxuICAgIHJldHVybiByZXN1bHQ7XG4gIH1cblxuICBwdWJsaWMgZ2V0IHBhcmVudCgpOiBOb2RlIHwgbnVsbCB7XG4gICAgcmV0dXJuIHRoaXMuc3RhcnQucGFyZW50Tm9kZTtcbiAgfVxufVxuIiwiaW1wb3J0IHsgc3luY01vdW50IH0gZnJvbSBcIi4vc2NoZWR1bGVyXCI7XG5pbXBvcnQgeyBCb3VuZGFyeSB9IGZyb20gXCIuL2JvdW5kYXJ5XCI7XG5pbXBvcnQgeyBuZXh0U2libGluZywgcGFyZW50Tm9kZSwgcGFyZW50TWV0aG9kcywgcmVtb3ZlTm9kZSwgcmVmcmVzaE5vZGUsIHJlZnJlc2hDaGlsZHJlbiB9IGZyb20gXCIuL2RvbS1saWZlY3ljbGVcIjtcbmltcG9ydCB0eXBlIHsgU2NvcGUgfSBmcm9tIFwiLi9zY29wZVwiO1xuXG4vLyBUaGUgbmVhcmVzdCByZXVzYWJsZSByb3cgb3IgY29uZGl0aW9uYWwgb3ducyByZXRyaWVzIG9mIGxhenkgZGVzY2VuZGFudHMuXG5leHBvcnQgdHlwZSBSZXVzZU93bmVyID0geyBib3VuZGFyeTogQm91bmRhcnk7IGZhaWxlZD86IGJvb2xlYW4gfTtcbmV4cG9ydCB0eXBlIFJvdyA9IFJldXNlT3duZXIgJiB7IHNjb3BlOiBTY29wZTsgY29udGVudDogTm9kZSB8IEJvdW5kYXJ5IH07XG5cbi8vIE5hdGl2ZSBtb3ZlcyBwcmVzZXJ2ZSBsaXZlIGlucHV0IGZvY3VzIGFuZCBpZnJhbWUgc3RhdGUgb24gcmVvcmRlci5cbmZ1bmN0aW9uIG1vdmUocGFyZW50OiBOb2RlLCBub2RlOiBOb2RlLCBiZWZvcmU6IE5vZGUpIHtcbiAgY29uc3QgbW92ZUJlZm9yZSA9IHBhcmVudE1ldGhvZHMocGFyZW50KS5tb3ZlQmVmb3JlO1xuICBpZiAocGFyZW50Tm9kZShub2RlKSA9PT0gcGFyZW50ICYmIHR5cGVvZiBtb3ZlQmVmb3JlID09PSBcImZ1bmN0aW9uXCIpIHtcbiAgICBtb3ZlQmVmb3JlLmNhbGwocGFyZW50LCBub2RlLCBiZWZvcmUpO1xuICB9IGVsc2UgTm9kZS5wcm90b3R5cGUuaW5zZXJ0QmVmb3JlLmNhbGwocGFyZW50LCBub2RlLCBiZWZvcmUpO1xufVxuXG5mdW5jdGlvbiByZW1vdmUoY29udGVudDogUm93W1wiY29udGVudFwiXSkge1xuICBpZiAoY29udGVudCBpbnN0YW5jZW9mIEJvdW5kYXJ5KSB7XG4gICAgY29udGVudC5jbGVhcigpO1xuICAgIGNvbnRlbnQuc3RhcnQucmVtb3ZlKCk7XG4gICAgY29udGVudC5lbmQucmVtb3ZlKCk7XG4gIH0gZWxzZSByZW1vdmVOb2RlKGNvbnRlbnQpO1xufVxuXG4vLyBBIG5vcm1hbCByb3cgb3ducyBvbmUgbm9kZS4gV3JhcHBlcmxlc3Mgcm93cyBvd24gYSByYW5nZSwgaW5jbHVkaW5nIGFueVxuLy8gbWFya2VycyBhZGRlZCBieSBuZXN0ZWQgc3RydWN0dXJhbCBkaXJlY3RpdmVzIGFmdGVyIHRoZSBpbml0aWFsIHJlbmRlci5cbmV4cG9ydCBmdW5jdGlvbiByZWNvbmNpbGUoXG4gIGJvdW5kYXJ5OiBCb3VuZGFyeSxcbiAgbW91bnRlZDogTWFwPHVua25vd24sIFJvdz4sXG4gIHBlbmRpbmc6IE1hcDx1bmtub3duLCBTY29wZT4sXG4gIGdyb3VwZWQ6IGJvb2xlYW4sXG4gIHJlbmRlcjogKHNjb3BlOiBTY29wZSwgcGFyZW50OiBCb3VuZGFyeSwgcm93OiBSb3cpID0+IE5vZGVcbikge1xuICBib3VuZGFyeS5yZW1vdmluZygoKSA9PiB7XG4gICAgZm9yIChjb25zdCBba2V5LCByb3ddIG9mIG1vdW50ZWQpIHtcbiAgICAgIGlmIChib3VuZGFyeS5kaXNwb3NlZCkgcmV0dXJuO1xuICAgICAgLy8gQSByZWplY3RlZCBsYXp5IG1vdW50IGNhbiByZW1vdmUgYSBob3N0IGJldHdlZW4gbGlzdCB1cGRhdGVzLlxuICAgICAgaWYgKHJvdy5mYWlsZWQgfHwgIXBlbmRpbmcuaGFzKGtleSkgfHwgKCEocm93LmNvbnRlbnQgaW5zdGFuY2VvZiBCb3VuZGFyeSkgJiYgIXBhcmVudE5vZGUocm93LmNvbnRlbnQpKSkge1xuICAgICAgICBtb3VudGVkLmRlbGV0ZShrZXkpO1xuICAgICAgICByZW1vdmUocm93LmNvbnRlbnQpO1xuICAgICAgfVxuICAgIH1cbiAgfSk7XG5cbiAgbGV0IGZhaWx1cmU6IHsgZXJyb3I6IHVua25vd24gfSB8IHVuZGVmaW5lZDtcbiAgbGV0IGN1cnNvcjogTm9kZSA9IGJvdW5kYXJ5LnN0YXJ0O1xuICBmb3IgKGNvbnN0IFtrZXksIHNjb3BlXSBvZiBwZW5kaW5nKSB7XG4gICAgaWYgKGJvdW5kYXJ5LmRpc3Bvc2VkKSByZXR1cm47XG4gICAgbGV0IHJvdyA9IG1vdW50ZWQuZ2V0KGtleSk7XG4gICAgaWYgKHJvdykge1xuICAgICAgT2JqZWN0LmFzc2lnbihyb3cuc2NvcGUudmFsdWVzLCBzY29wZS52YWx1ZXMpO1xuICAgICAgY29uc3QgY29udGVudCA9IHJvdy5jb250ZW50O1xuICAgICAgaWYgKGNvbnRlbnQgaW5zdGFuY2VvZiBCb3VuZGFyeSkgcmVmcmVzaENoaWxkcmVuKGNvbnRlbnQuc3RhcnQubmV4dFNpYmxpbmcsIGNvbnRlbnQuZW5kKTtcbiAgICAgIGVsc2UgcmVmcmVzaE5vZGUoY29udGVudCk7XG4gICAgfSBlbHNlIHtcbiAgICAgIGNvbnN0IHRhcmdldCA9IGdyb3VwZWQgPyBuZXcgQm91bmRhcnkoYm91bmRhcnksIFwicm93XCIpIDogYm91bmRhcnk7XG4gICAgICB0cnkge1xuICAgICAgICByb3cgPSB7IHNjb3BlOiBzY29wZSwgY29udGVudDogdGFyZ2V0LCBib3VuZGFyeTogYm91bmRhcnkgfTtcbiAgICAgICAgY29uc3Qgbm9kZSA9IHJlbmRlcihzY29wZSwgdGFyZ2V0LCByb3cpO1xuICAgICAgICBpZiAoIWdyb3VwZWQpIHJvdy5jb250ZW50ID0gbm9kZTtcbiAgICAgICAgbW91bnRlZC5zZXQoa2V5LCByb3cpO1xuICAgICAgfSBjYXRjaCAoZXJyb3IpIHtcbiAgICAgICAgaWYgKGdyb3VwZWQpIHJlbW92ZSh0YXJnZXQpO1xuICAgICAgICBpZiAoc3luY01vdW50KSB0aHJvdyBlcnJvcjtcbiAgICAgICAgLy8gQSBmYWlsZWQgcmV0cnkgbXVzdCBub3Qgc3RyYW5kIGxhdGVyIHJvd3Mgd2l0aCBzdGFsZSBzY29wZXMuXG4gICAgICAgIGZhaWx1cmUgPz89IHsgZXJyb3I6IGVycm9yIH07XG4gICAgICAgIGNvbnRpbnVlO1xuICAgICAgfVxuICAgIH1cbiAgICBpZiAoYm91bmRhcnkuZGlzcG9zZWQpIHJldHVybjtcblxuICAgIGNvbnN0IGNvbnRlbnQgPSByb3cuY29udGVudDtcbiAgICBjb25zdCBiZWZvcmUgPSBuZXh0U2libGluZyhjdXJzb3IpO1xuICAgIGlmIChjb250ZW50IGluc3RhbmNlb2YgQm91bmRhcnkpIHtcbiAgICAgIGlmIChiZWZvcmUgIT09IGNvbnRlbnQuc3RhcnQpIHtcbiAgICAgICAgZm9yIChjb25zdCBub2RlIG9mIFtjb250ZW50LnN0YXJ0LCAuLi5jb250ZW50Lm5vZGVzKCksIGNvbnRlbnQuZW5kXSkge1xuICAgICAgICAgIGlmIChib3VuZGFyeS5kaXNwb3NlZCkgcmV0dXJuO1xuICAgICAgICAgIG1vdmUoYm91bmRhcnkucGFyZW50LCBub2RlLCBiZWZvcmUpO1xuICAgICAgICB9XG4gICAgICB9XG4gICAgICBjdXJzb3IgPSBjb250ZW50LmVuZDtcbiAgICB9IGVsc2Uge1xuICAgICAgaWYgKGJlZm9yZSAhPT0gY29udGVudCkgbW92ZShib3VuZGFyeS5wYXJlbnQsIGNvbnRlbnQsIGJlZm9yZSk7XG4gICAgICBjdXJzb3IgPSBjb250ZW50O1xuICAgIH1cbiAgfVxuICBpZiAoZmFpbHVyZSkgdGhyb3cgZmFpbHVyZS5lcnJvcjtcbn1cbiIsImltcG9ydCB0eXBlIHsgQ29tcG9uZW50IH0gZnJvbSBcIi4vY29tcG9uZW50XCI7XG5pbXBvcnQgdHlwZSB7IFRlbXBsYXRlSW50ZXJwcmV0ZXIgfSBmcm9tIFwiLi9pbnRlcnByZXRlclwiO1xuaW1wb3J0IHR5cGUgeyBUcmFuc3BpbGVyIH0gZnJvbSBcIi4vdHJhbnNwaWxlclwiO1xuaW1wb3J0IHR5cGUgeyBBdHRyaWJ1dGUgfSBmcm9tIFwiLi90eXBlcy9ub2Rlc1wiO1xuaW1wb3J0IHsgQ2FsbGJhY2tTY29wZSB9IGZyb20gXCIuL3Njb3BlXCI7XG5pbXBvcnQgeyBiaW5kaW5nRXJyb3IgfSBmcm9tIFwiLi9kaWFnbm9zdGljc1wiO1xuaW1wb3J0IHsgaGFuZGxlRXJyb3IsIG9ic2VydmVSZXN1bHQgfSBmcm9tIFwiLi9lcnJvci1oYW5kbGVyXCI7XG5pbXBvcnQgeyB0cmFja0VmZmVjdCB9IGZyb20gXCIuL2RvbS1saWZlY3ljbGVcIjtcblxuLy8gTGl0ZXJhbCBrZXkgbWF0Y2hpbmcgYWxyZWFkeSBjb3ZlcnMgYWxpYXNlcyBzdWNoIGFzIFVwIGFuZCBFc2MuXG5jb25zdCBLRVlfTUFQOiBSZWNvcmQ8c3RyaW5nLCBzdHJpbmdbXT4gPSB7XG4gIGVzYzogW1wiRXNjYXBlXCJdLCBlc2NhcGU6IFtcIkVzY1wiXSwgc3BhY2U6IFtcIiBcIiwgXCJTcGFjZWJhclwiXSxcbiAgdXA6IFtcIkFycm93VXBcIl0sIGRvd246IFtcIkFycm93RG93blwiXSwgbGVmdDogW1wiQXJyb3dMZWZ0XCJdLCByaWdodDogW1wiQXJyb3dSaWdodFwiXSxcbiAgZGVsOiBbXCJEZWxldGVcIl0sIGRlbGV0ZTogW1wiRGVsXCJdLCBpbnM6IFtcIkluc2VydFwiXSxcbiAgZG90OiBbXCIuXCJdLCBjb21tYTogW1wiLFwiXSwgc2xhc2g6IFtcIi9cIl0sIGJhY2tzbGFzaDogW1wiXFxcXFwiXSxcbiAgcGx1czogW1wiK1wiXSwgbWludXM6IFtcIi1cIl0sIGVxdWFsOiBbXCI9XCJdLFxufTtcblxuY29uc3Qgc3lzdGVtID0gW1wiY3RybFwiLCBcInNoaWZ0XCIsIFwiYWx0XCIsIFwibWV0YVwiXSBhcyBjb25zdDtcblxuLy8gUGFyc2UgbW9kaWZpZXJzIG9uY2UgcGVyIHRlbXBsYXRlIGF0dHJpYnV0ZS4gT25seSB0aGUgcmV0dXJuZWQgbGlzdGVuZXJcbi8vIGluc3RhbGxlciByZWNlaXZlcyBhIGNvbmNyZXRlIG5vZGUsIGl0cyBzY29wZSBhbmQgcmVuZGVyaW5nIGNvbnRleHQuXG5leHBvcnQgZnVuY3Rpb24gZXZlbnRCaW5kaW5nKGF0dHI6IEF0dHJpYnV0ZSkge1xuICBjb25zdCBbbmFtZSwgLi4uZmxhZ3NdID0gYXR0ci5uYW1lLnNsaWNlKDQpLnNwbGl0KFwiLlwiKTtcbiAgLy8gQ29uc3VtZSBrbm93biBmbGFncywgbGVhdmluZyBqdXN0IHRoZSBhY2NlcHRlZCBrZXkgbmFtZXMuXG4gIGNvbnN0IGtleXMgPSBuZXcgU2V0KGZsYWdzLm1hcChtID0+IG0udG9Mb3dlckNhc2UoKSkpO1xuICBjb25zdCBjYXB0dXJlID0ga2V5cy5kZWxldGUoXCJjYXB0dXJlXCIpO1xuICBjb25zdCBvbmNlID0ga2V5cy5kZWxldGUoXCJvbmNlXCIpO1xuICBjb25zdCBwcmV2ZW50ID0ga2V5cy5kZWxldGUoXCJwcmV2ZW50XCIpO1xuICBjb25zdCBzdG9wID0ga2V5cy5kZWxldGUoXCJzdG9wXCIpO1xuICBjb25zdCBwYXNzaXZlID0ga2V5cy5kZWxldGUoXCJwYXNzaXZlXCIpO1xuICBjb25zdCByZXF1aXJlZCA9IHN5c3RlbS5maWx0ZXIobSA9PiBrZXlzLmRlbGV0ZShtKSkubWFwKG0gPT4gYCR7bX1LZXlgIGFzIGNvbnN0KTtcbiAgY29uc3QgbmFtZXMgPSBbLi4ua2V5c107XG5cbiAgcmV0dXJuIChlbGVtZW50OiBOb2RlLCBpbnRlcnByZXRlcjogVGVtcGxhdGVJbnRlcnByZXRlciwgcmVuZGVyZXI6IFRyYW5zcGlsZXIpID0+IHtcbiAgICBjb25zdCBvd25lciA9IGludGVycHJldGVyLnNjb3BlO1xuICAgIGNvbnN0IGluc3RhbmNlID0gb3duZXIuZ2V0KFwiJGluc3RhbmNlXCIpO1xuICAgIGNvbnN0IHJlbW92ZSA9ICgpID0+IE5vZGUucHJvdG90eXBlLnJlbW92ZUV2ZW50TGlzdGVuZXIuY2FsbChlbGVtZW50LCBuYW1lLCBsaXN0ZW5lciwgY2FwdHVyZSk7XG5cbiAgICBmdW5jdGlvbiBsaXN0ZW5lcihldmVudDogRXZlbnQgJiBQYXJ0aWFsPEtleWJvYXJkRXZlbnQ+KSB7XG4gICAgICBpZiAobmFtZXMubGVuZ3RoICYmICFuYW1lcy5zb21lKGtleSA9PlxuICAgICAgICBrZXkgPT09IGV2ZW50LmtleT8udG9Mb3dlckNhc2UoKSB8fCBLRVlfTUFQW2tleV0/LmluY2x1ZGVzPy4oZXZlbnQua2V5KVxuICAgICAgKSkgcmV0dXJuO1xuICAgICAgZm9yIChjb25zdCBrZXkgb2YgcmVxdWlyZWQpIGlmICghZXZlbnRba2V5XSkgcmV0dXJuO1xuXG4gICAgICAvLyBOYXRpdmUgb25jZSB3b3VsZCBjb25zdW1lIHRoZSBsaXN0ZW5lciBvbiB0aGUgZmlyc3QgdW5tYXRjaGVkIGtleS5cbiAgICAgIC8vIFJlbW92ZSBiZWZvcmUgZGlzcGF0Y2ggc28gYSBzeW5jaHJvbm91cyBuZXN0ZWQgZXZlbnQgY2Fubm90IHJlLWVudGVyLlxuICAgICAgaWYgKG9uY2UpIHJlbW92ZSgpO1xuICAgICAgaWYgKHByZXZlbnQpIGV2ZW50LnByZXZlbnREZWZhdWx0KCk7XG4gICAgICBpZiAoc3RvcCkgZXZlbnQuc3RvcFByb3BhZ2F0aW9uKCk7XG4gICAgICBjb25zdCBsaXN0ZW5lclNjb3BlID0gbmV3IENhbGxiYWNrU2NvcGUob3duZXIsIHsgJGV2ZW50OiBldmVudCB9KTtcbiAgICAgIGNvbnN0IHJlcG9ydCA9IHJlcG9ydEV2ZW50LmJpbmQobnVsbCwgcmVuZGVyZXIsIGluc3RhbmNlLCBhdHRyKTtcbiAgICAgIHRyeSB7XG4gICAgICAgIGludGVycHJldGVyLmV4ZWN1dGUoYXR0ci52YWx1ZSwgbGlzdGVuZXJTY29wZSwgZmFsc2UsIHJlc3VsdCA9PiBvYnNlcnZlUmVzdWx0KHJlc3VsdCwgaW5zdGFuY2UsIHJlcG9ydCkpO1xuICAgICAgfSBjYXRjaCAoZXJyb3IpIHtcbiAgICAgICAgcmVwb3J0KGVycm9yKTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICBlbGVtZW50LmFkZEV2ZW50TGlzdGVuZXIobmFtZSwgbGlzdGVuZXIsIHtcbiAgICAgIGNhcHR1cmU6IGNhcHR1cmUsXG4gICAgICBwYXNzaXZlOiBwYXNzaXZlLFxuICAgICAgc2lnbmFsOiBpbnN0YW5jZT8uJGFib3J0Q29udHJvbGxlcj8uc2lnbmFsLFxuICAgIH0pO1xuICAgIHRyYWNrRWZmZWN0KGVsZW1lbnQsIHJlbW92ZSk7XG4gIH07XG59XG5cbi8vIEJpbmQgb25seSB0aGUgZGlhZ25vc3RpYyBjb250ZXh0LiBBbiBpbmxpbmVkIGNsb3N1cmUgY2FuIGtlZXAgdGhlXG4vLyBsaXN0ZW5lciAoaW5jbHVkaW5nIGEgcmVtb3ZlZCByb3cgYW5kIGl0cyBET00gbm9kZSkgdW50aWwgc2V0dGxlbWVudC5cbmZ1bmN0aW9uIHJlcG9ydEV2ZW50KHJlbmRlcmVyOiBUcmFuc3BpbGVyLCBpbnN0YW5jZTogQ29tcG9uZW50LCBhdHRyOiBBdHRyaWJ1dGUsIGVycm9yOiB1bmtub3duKSB7XG4gIGhhbmRsZUVycm9yKGJpbmRpbmdFcnJvcihlcnJvciwgaW5zdGFuY2UsIGF0dHIsIHJlbmRlcmVyLm1vZGUpLCBcImV2ZW50XCIsIGluc3RhbmNlKTtcbn1cbiIsImltcG9ydCB7IGV2ZW50QmluZGluZyB9IGZyb20gXCIuL2V2ZW50c1wiO1xuaW1wb3J0IHR5cGUgeyBBdHRyaWJ1dGUsIEVsZW1lbnQsIEtOb2RlIH0gZnJvbSBcIi4vdHlwZXMvbm9kZXNcIjtcblxuY2xhc3MgQmluZGluZ3Mge1xuICBwcml2YXRlIHNvdXJjZTogQXR0cmlidXRlW107XG4gIHByaXZhdGUgbmFtZXM6IHN0cmluZ1tdO1xuXG4gIGNvbnN0cnVjdG9yKHByaXZhdGUgdGFnOiBzdHJpbmcsIGF0dHJpYnV0ZXM6IEF0dHJpYnV0ZVtdKSB7XG4gICAgdGhpcy5zb3VyY2UgPSBhdHRyaWJ1dGVzLnNsaWNlKCk7XG4gICAgdGhpcy5uYW1lcyA9IGF0dHJpYnV0ZXMubWFwKGF0dHIgPT4gYXR0ci5uYW1lKTtcbiAgfVxuXG4gIC8vIFRlbXBsYXRlUGFyc2VyIGV4cG9zZXMgbXV0YWJsZSBub2Rlcy4gVmFsdWVzIGNhbiBjaGFuZ2UgaW4gcGxhY2UsIGJ1dFxuICAvLyBjaGFuZ2luZyBhIGRpcmVjdGl2ZSBuYW1lIG9yIHJlcGxhY2luZyBhbiBhdHRyaWJ1dGUgbmVlZHMgYSBuZXcgcGxhbi5cbiAgbWF0Y2hlcyhub2RlOiBFbGVtZW50KSB7XG4gICAgaWYgKG5vZGUubmFtZSAhPT0gdGhpcy50YWcgfHwgdGhpcy5zb3VyY2UubGVuZ3RoICE9PSBub2RlLmF0dHJpYnV0ZXMubGVuZ3RoKSByZXR1cm4gZmFsc2U7XG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCB0aGlzLnNvdXJjZS5sZW5ndGg7IGkrKykge1xuICAgICAgaWYgKHRoaXMuc291cmNlW2ldICE9PSBub2RlLmF0dHJpYnV0ZXNbaV0gfHwgdGhpcy5uYW1lc1tpXSAhPT0gdGhpcy5zb3VyY2VbaV0ubmFtZSkgcmV0dXJuIGZhbHNlO1xuICAgIH1cbiAgICByZXR1cm4gdHJ1ZTtcbiAgfVxuXG4gIHBsYWluOiBBdHRyaWJ1dGVbXSA9IFtdO1xuICBzaG9ydGhhbmQ6IEF0dHJpYnV0ZVtdID0gW107XG4gIGV2ZW50czogUmV0dXJuVHlwZTx0eXBlb2YgZXZlbnRCaW5kaW5nPltdID0gW107XG4gIGFyZ3M6IEF0dHJpYnV0ZVtdID0gW107XG4gIGRpcmVjdGl2ZXM6IFJlY29yZDxzdHJpbmcsIEF0dHJpYnV0ZT4gPSBPYmplY3QuY3JlYXRlKG51bGwpO1xufVxuXG5jb25zdCBlbXB0eSA9IG5ldyBCaW5kaW5ncyhcIlwiLCBbXSk7XG5jb25zdCBjYWNoZSA9IG5ldyBXZWFrTWFwPEVsZW1lbnQsIEJpbmRpbmdzPigpO1xuY29uc3QgcmVzZXJ2ZWQgPSBuZXcgU2V0KFtcIkBpZlwiLCBcIkBlbHNlaWZcIiwgXCJAZWxzZVwiLCBcIkBlYWNoXCIsIFwiQGxldFwiLCBcIkBrZXlcIiwgXCJAcmVmXCIsIFwiQGJpbmRcIiwgXCJAc2xvdFwiXSk7XG5cbi8vIFRlbXBsYXRlIG5vZGVzIGFyZSBzaGFyZWQgYWNyb3NzIHJvd3MgYW5kIGluc3RhbmNlcy4gT25seSBjbGFzc2lmeSBzeW50YXhcbi8vIGhlcmUuIFNjb3BlcywgZXhwcmVzc2lvbiByZXN1bHRzIGFuZCBkaXNwb3NlcnMgYmVsb25nIHRvIGluZGl2aWR1YWwgbW91bnRzLlxuZXhwb3J0IGZ1bmN0aW9uIGJpbmRpbmdzKG5vZGU6IEVsZW1lbnQpIHtcbiAgaWYgKCFub2RlLmF0dHJpYnV0ZXMubGVuZ3RoKSByZXR1cm4gZW1wdHk7XG4gIGxldCByZXN1bHQgPSBjYWNoZS5nZXQobm9kZSk7XG4gIGlmIChyZXN1bHQ/Lm1hdGNoZXMobm9kZSkpIHJldHVybiByZXN1bHQ7XG4gIHJlc3VsdCA9IG5ldyBCaW5kaW5ncyhub2RlLm5hbWUsIG5vZGUuYXR0cmlidXRlcyBhcyBBdHRyaWJ1dGVbXSk7XG4gIGZvciAoY29uc3QgYXR0ciBvZiBub2RlLmF0dHJpYnV0ZXMgYXMgQXR0cmlidXRlW10pIHtcbiAgICBjb25zdCBuYW1lID0gYXR0ci5uYW1lO1xuICAgIGlmICghbmFtZS5zdGFydHNXaXRoKFwiQFwiKSkgcmVzdWx0LnBsYWluLnB1c2goYXR0cik7XG4gICAgZWxzZSBpZiAobmFtZS5zdGFydHNXaXRoKFwiQG9uOlwiKSkgcmVzdWx0LmV2ZW50cy5wdXNoKGV2ZW50QmluZGluZyhhdHRyKSk7XG4gICAgZWxzZSBpZiAobmFtZS5zdGFydHNXaXRoKFwiQDpcIikpIHJlc3VsdC5hcmdzLnB1c2goYXR0cik7XG4gICAgZWxzZSBpZiAocmVzZXJ2ZWQuaGFzKG5hbWUpIHx8IChub2RlLm5hbWUgPT09IFwic2xvdFwiICYmIG5hbWUgPT09IFwiQG5hbWVcIikpIHtcbiAgICAgIHJlc3VsdC5kaXJlY3RpdmVzW25hbWVdID8/PSBhdHRyO1xuICAgIH0gZWxzZSByZXN1bHQuc2hvcnRoYW5kLnB1c2goYXR0cik7XG4gIH1cbiAgY2FjaGUuc2V0KG5vZGUsIHJlc3VsdCk7XG4gIHJldHVybiByZXN1bHQ7XG59XG5cbmV4cG9ydCBmdW5jdGlvbiBjYXB0dXJlU2xvdHMoY2hpbGRyZW46IEtOb2RlW10pIHtcbiAgY29uc3Qgc2xvdHM6IFJlY29yZDxzdHJpbmcsIEtOb2RlW10+ID0gT2JqZWN0LmNyZWF0ZShudWxsKTtcbiAgc2xvdHMuZGVmYXVsdCA9IFtdO1xuICBmb3IgKGNvbnN0IGNoaWxkIG9mIGNoaWxkcmVuKSB7XG4gICAgY29uc3QgYXR0ciA9IGNoaWxkLnR5cGUgPT09IFwiZWxlbWVudFwiICYmIGJpbmRpbmdzKGNoaWxkIGFzIEVsZW1lbnQpLmRpcmVjdGl2ZXNbXCJAc2xvdFwiXTtcbiAgICBjb25zdCBuYW1lID0gYXR0ciA/IGF0dHIudmFsdWUgOiBcImRlZmF1bHRcIjtcbiAgICAoc2xvdHNbbmFtZV0gPz89IFtdKS5wdXNoKGNoaWxkKTtcbiAgfVxuICByZXR1cm4gc2xvdHM7XG59XG4iLCJpbXBvcnQgeyBhYm9ydE93bmVyIH0gZnJvbSBcIi4vYWJvcnRcIjtcbmltcG9ydCB7IGJpbmRpbmdFcnJvciwgZWxlbWVudEVycm9yIH0gZnJvbSBcIi4vZGlhZ25vc3RpY3NcIjtcbmltcG9ydCB7IHR5cGUgQm91bmROb2RlLCBiaW5kaW5nc0ZvciwgcmVwbGFjZUNoaWxkcmVuLCBmaXJzdENoaWxkLCBjaGlsZE5vZGVzLCBkZXRhY2gsIHRyYWNrRWZmZWN0LCByZWZyZXNoQ2hpbGRyZW4sIGRlc3Ryb3lJbnN0YW5jZSwgZGVzdHJveU5vZGUsIHJlbW92ZU5vZGUgfSBmcm9tIFwiLi9kb20tbGlmZWN5Y2xlXCI7XG5pbXBvcnQgeyBiaW5kaW5nRmFpbGVkLCBrZXllZEFyZ3MsIHR5cGUgQ29tcG9uZW50LCB0eXBlIENvbXBvbmVudENsYXNzLCB0eXBlIENvbXBvbmVudFJlZ2lzdHJ5IH0gZnJvbSBcIi4vY29tcG9uZW50XCI7XG5pbXBvcnQgeyBUZW1wbGF0ZUludGVycHJldGVyIH0gZnJvbSBcIi4vaW50ZXJwcmV0ZXJcIjtcbmltcG9ydCB7IFJvdXRlciwgUm91dGVDb25maWcsIHRlbXBsYXRlUm91dGVzIH0gZnJvbSBcIi4vcm91dGVyXCI7XG5pbXBvcnQgeyBTY29wZSwgTG9jYWxTY29wZSB9IGZyb20gXCIuL3Njb3BlXCI7XG5pbXBvcnQgeyBhdHRyaWJ1dGVXcml0ZXIgfSBmcm9tIFwiLi9hdHRyaWJ1dGVzXCI7XG5pbXBvcnQgeyBiaW5kQ29udHJvbCwgc2VsZWN0aW9uLCBvcHRpb25zQ2hhbmdlZCwgc3luY0NvbnRyb2wsIHZhbHVlQ2hhbmdlZCB9IGZyb20gXCIuL2NvbnRyb2xzXCI7XG5pbXBvcnQgeyBlZmZlY3QsIHJldGFpbkRlcGVuZGVuY2llcywgdW50cmFja2VkIH0gZnJvbSBcIi4vc2lnbmFsXCI7XG5pbXBvcnQgeyBwYXJzZUNvbXBvbmVudCwgbW91bnRMYXp5IH0gZnJvbSBcIi4vbGF6eVwiO1xuaW1wb3J0IHsgcmVjb25jaWxlLCB0eXBlIFJldXNlT3duZXIsIHR5cGUgUm93IH0gZnJvbSBcIi4va2V5ZWRcIjtcbmltcG9ydCB7IGFwcGVuZCwgQm91bmRhcnksIHR5cGUgUmVuZGVyUGFyZW50IH0gZnJvbSBcIi4vYm91bmRhcnlcIjtcbmltcG9ydCB7IGJpbmRpbmdzLCBjYXB0dXJlU2xvdHMgfSBmcm9tIFwiLi90ZW1wbGF0ZS1iaW5kaW5nc1wiO1xuaW1wb3J0IHsgcXVldWVVcGRhdGUsIGluTW91bnQsIHN5bmNNb3VudCwgdXBkYXRpbmcgfSBmcm9tIFwiLi9zY2hlZHVsZXJcIjtcbmltcG9ydCAqIGFzIEtFcnJvckNvZGUgZnJvbSBcIi4vdHlwZXMvY29kZXNcIjtcbmltcG9ydCB7IEthc3BlckVycm9yLCBLRXJyb3JDb2RlVHlwZSB9IGZyb20gXCIuL3R5cGVzL2Vycm9yXCI7XG5pbXBvcnQgeyBvYnNlcnZlUmVzdWx0LCBoYW5kbGVFcnJvciwgdHlwZSBFcnJvckhhbmRsZXJGbiB9IGZyb20gXCIuL2Vycm9yLWhhbmRsZXJcIjtcbmltcG9ydCAqIGFzIEtOb2RlIGZyb20gXCIuL3R5cGVzL25vZGVzXCI7XG5cbi8vIERpZmZlcmVudCBhcHBzIGNhbiBzeW5jaHJvbm91c2x5IGNsYWltIHRoZSBzYW1lIHJvb3QgZHVyaW5nIGNvbnN0cnVjdGlvblxuLy8gb3IgdGVhcmRvd24uIE9ubHkgdGhlIGxhdGVzdCBtb3VudCBtYXkgcmVwbGFjZSBpdHMgY2hpbGRyZW4uXG5jb25zdCBtb3VudHMgPSBuZXcgV2Vha01hcDxSZW5kZXJQYXJlbnQsIG9iamVjdD4oKTtcblxuZnVuY3Rpb24gaW5zdGFuY2VTY29wZShlbnRpdHk6IG9iamVjdCwgcGFyZW50PzogU2NvcGUpIHtcbiAgY29uc3Qgc2NvcGUgPSBuZXcgU2NvcGUocGFyZW50LCBlbnRpdHkpO1xuICBzY29wZS5jYWxsZXIgPSBwYXJlbnQ7XG4gIHNjb3BlLnNldChcIiRpbnN0YW5jZVwiLCBlbnRpdHkpO1xuICByZXR1cm4gc2NvcGU7XG59XG5cbmZ1bmN0aW9uIHF1ZXVlU3RydWN0dXJlKGJvdW5kYXJ5OiBCb3VuZGFyeSwgdGFzazogKCkgPT4gdm9pZCkge1xuICBjb25zdCBpbnN0YW5jZSA9IGJvdW5kYXJ5Lm93bmVyO1xuICBxdWV1ZVVwZGF0ZShpbnN0YW5jZSwgKCkgPT4ge1xuICAgIGlmIChib3VuZGFyeS5kaXNwb3NlZCB8fCBib3VuZGFyeS5vdXRlcj8uYmxvY2tlcikgcmV0dXJuO1xuICAgIHRhc2soKTtcbiAgICBpZiAoIWJvdW5kYXJ5LmRpc3Bvc2VkKSBvcHRpb25zQ2hhbmdlZChib3VuZGFyeS5wYXJlbnQsIGluc3RhbmNlKTtcbiAgfSwgYm91bmRhcnkpO1xufVxuXG5mdW5jdGlvbiBjbGFpbShjb250YWluZXI6IEJvdW5kTm9kZSkge1xuICBpZiAoY29udGFpbmVyLiRrYXNwZXJFZmZlY3RzID09PSBudWxsKSBkZWxldGUgY29udGFpbmVyLiRrYXNwZXJFZmZlY3RzO1xuICBjb25zdCBiaW5kaW5ncyA9IGJpbmRpbmdzRm9yKGNvbnRhaW5lcik7XG4gIGlmIChiaW5kaW5ncy4ka2FzcGVyRWZmZWN0cyA9PT0gbnVsbCkgZGVsZXRlIGJpbmRpbmdzLiRrYXNwZXJFZmZlY3RzO1xuICBjb25zdCB0b2tlbiA9IHt9O1xuICBtb3VudHMuc2V0KGNvbnRhaW5lciwgdG9rZW4pO1xuICByZXR1cm4gdG9rZW47XG59XG5cbmZ1bmN0aW9uIGRpc3Bvc2VkKHBhcmVudD86IEJvdW5kTm9kZSB8IEJvdW5kYXJ5LCBtb3VudD86IG9iamVjdCkge1xuICByZXR1cm4gKHBhcmVudCBpbnN0YW5jZW9mIEJvdW5kYXJ5ID8gcGFyZW50LmRpc3Bvc2VkIDogcGFyZW50ICYmIGJpbmRpbmdzRm9yKHBhcmVudCkuJGthc3BlckVmZmVjdHMgPT09IG51bGwpIHx8XG4gICAgKG1vdW50ICE9PSB1bmRlZmluZWQgJiYgbW91bnRzLmdldChwYXJlbnQpICE9PSBtb3VudCk7XG59XG5cbmZ1bmN0aW9uIGluc2VydChwYXJlbnQ6IFJlbmRlclBhcmVudCwgY2hpbGQ6IEJvdW5kTm9kZSwgdG9rZW4/OiBvYmplY3QpIHtcbiAgLy8gQSBiaW5kaW5nIG9yIGNvbXBvbmVudCBhcmd1bWVudCBjYW4gcmVwbGFjZSBpdHMgb3duIG1vdW50IGJlZm9yZSB0aGVcbiAgLy8gbmV3IGNoaWxkIGhhcyBiZWVuIGluc2VydGVkIGFuZCBiZWNvbWUgdmlzaWJsZSB0byBub3JtYWwgdGVhcmRvd24uXG4gIGlmIChkaXNwb3NlZChwYXJlbnQsIHRva2VuKSkge1xuICAgIGRlc3Ryb3lOb2RlKGNoaWxkKTtcbiAgICByZXR1cm4gZmFsc2U7XG4gIH1cbiAgYXBwZW5kKHBhcmVudCwgY2hpbGQpO1xuICByZXR1cm4gYmluZGluZ3NGb3IoY2hpbGQpLiRrYXNwZXJFZmZlY3RzICE9PSBudWxsO1xufVxuXG50eXBlIElmRWxzZU5vZGUgPSBbS05vZGUuRWxlbWVudDxSZW5kZXJQYXJlbnQ+LCBLTm9kZS5BdHRyaWJ1dGUsIEtOb2RlLkF0dHJpYnV0ZT9dO1xudHlwZSBCcmFuY2ggPSBSZXVzZU93bmVyICYgeyBzY29wZTogU2NvcGU7IG1hdGNoOiBJZkVsc2VOb2RlIH07XG5cbmV4cG9ydCBjbGFzcyBUcmFuc3BpbGVyIGltcGxlbWVudHMgS05vZGUuS05vZGVWaXNpdG9yPHZvaWQsIFJlbmRlclBhcmVudD4ge1xuICBwcml2YXRlIGJyYW5jaD86IFJldXNlT3duZXI7XG4gIHByaXZhdGUgaW50ZXJwcmV0ZXIgPSBuZXcgVGVtcGxhdGVJbnRlcnByZXRlcigpO1xuICBwdWJsaWMgcmVnaXN0cnk6IENvbXBvbmVudFJlZ2lzdHJ5O1xuICBwdWJsaWMgbW9kZTogXCJkZXZlbG9wbWVudFwiIHwgXCJwcm9kdWN0aW9uXCIgPSBcImRldmVsb3BtZW50XCI7XG5cbiAgcmVhZG9ubHkgb25FcnJvcj86IEVycm9ySGFuZGxlckZuO1xuXG4gIGNvbnN0cnVjdG9yKG9wdGlvbnM/OiB7IHJlZ2lzdHJ5OiBDb21wb25lbnRSZWdpc3RyeTsgb25FcnJvcj86IEVycm9ySGFuZGxlckZuIH0pIHtcbiAgICB0aGlzLm9uRXJyb3IgPSBvcHRpb25zPy5vbkVycm9yO1xuICAgIHRoaXMucmVnaXN0cnkgPSB7IHJvdXRlcjogeyBjb21wb25lbnQ6IFJvdXRlciB9LCAuLi5vcHRpb25zPy5yZWdpc3RyeSB9O1xuICB9XG5cbiAgLy8gQWxsIG1vdW50IHBhdGhzLCBpbmNsdWRpbmcgZGV2IGhvdCByZXBsYWNlbWVudCwgZW50ZXIgaGVyZS4gVGhlIGxleGljYWxcbiAgLy8gcGFyZW50IGNhbiBkaWZmZXIgZnJvbSB0aGUgYWN0aXZlIHNjb3BlIHdoZW4gYSBsYXp5IGltcG9ydCByZXNvbHZlcy5cbiAgcHJpdmF0ZSByZW5kZXJDb21wb25lbnRJbnN0YW5jZShcbiAgICBpbnN0YW5jZTogQ29tcG9uZW50ICYgeyAkc2xvdHM/OiBSZWNvcmQ8c3RyaW5nLCB1bmtub3duPiB9LFxuICAgIG5vZGVzOiBLTm9kZS5LTm9kZVtdLFxuICAgIGVsZW1lbnQ6IEhUTUxFbGVtZW50LFxuICAgIHBhcmVudD86IFNjb3BlLFxuICAgIHNsb3RzPzogUmVjb3JkPHN0cmluZywgdW5rbm93bj4sXG4gICAgYnJhbmNoID0gdGhpcy5icmFuY2hcbiAgKTogdm9pZCB7XG4gICAgbGV0IHJlbmRlcmluZyA9IGZhbHNlLCBwZW5kaW5nID0gZmFsc2U7XG4gICAgY29uc3QgY3JlYXRlZEluID0gcGFyZW50ICYmIHN5bmNNb3VudDtcbiAgICBjb25zdCByZW5kZXIgPSAoaW5pdGlhbDogYm9vbGVhbikgPT4gdW50cmFja2VkKCgpID0+IHRoaXMucmVuZGVySW4odGhpcy5pbnRlcnByZXRlci5zY29wZSwgYnJhbmNoLCAoKSA9PiB7XG4gICAgICBjb25zdCBzaWduYWwgPSBpbnN0YW5jZS4kYWJvcnRDb250cm9sbGVyPy5zaWduYWw7XG4gICAgICBpZiAoc2lnbmFsPy5hYm9ydGVkKSByZXR1cm47XG4gICAgICBpZiAocmVuZGVyaW5nKSB7XG4gICAgICAgIHBlbmRpbmcgPSB0cnVlO1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG4gICAgICByZW5kZXJpbmcgPSB0cnVlO1xuICAgICAgdHJ5IHtcbiAgICAgICAgbGV0IHBhc3MgPSAwO1xuICAgICAgICBkbyB7XG4gICAgICAgICAgaWYgKHBhc3MgPT09IDEwMCkgdGhyb3cgRXJyb3IoXCJSZWN1cnNpdmUgY29tcG9uZW50IHVwZGF0ZSBsaW1pdCBleGNlZWRlZFwiKTtcbiAgICAgICAgICBpZiAoIWluaXRpYWwgfHwgcGFzcykge1xuICAgICAgICAgICAgdGhpcy5kZXN0cm95KGVsZW1lbnQpO1xuICAgICAgICAgICAgaWYgKHNpZ25hbD8uYWJvcnRlZCkgcmV0dXJuO1xuICAgICAgICAgICAgcmVwbGFjZUNoaWxkcmVuKGVsZW1lbnQpO1xuICAgICAgICAgIH1cbiAgICAgICAgICAvLyBSZXF1ZXN0cyBmcm9tIG9uRGVzdHJveSBhcmUgc2F0aXNmaWVkIGJ5IHRoZSByZW5kZXIgYWJvdXQgdG8gcnVuLlxuICAgICAgICAgIHBlbmRpbmcgPSBmYWxzZTtcbiAgICAgICAgICBpZiAoc2xvdHMpIGluc3RhbmNlLiRzbG90cyA9IHNsb3RzO1xuICAgICAgICAgIHRoaXMuaW50ZXJwcmV0ZXIuc2NvcGUgPSBpbnN0YW5jZVNjb3BlKGluc3RhbmNlLCBwYXJlbnQpO1xuICAgICAgICAgIC8vIEEgc2libGluZyBjYW4gcmVxdWVzdCByZW5kZXIoKSBkdXJpbmcgc2V0dXAuIFNoYXJlIGl0cyBtb3VudFxuICAgICAgICAgIC8vIG9ubHkgd2hpbGUgdGhhdCBvcmlnaW5hbCByZW5kZXIgaXMgc3RpbGwgaW4gcHJvZ3Jlc3MuXG4gICAgICAgICAgY29uc3QgbW91bnQgPSBjcmVhdGVkSW4gJiYgY3JlYXRlZEluID09PSBzeW5jTW91bnQgPyBjcmVhdGVkSW4gOiB1bmRlZmluZWQ7XG4gICAgICAgICAgaW5Nb3VudCgoKSA9PiB0aGlzLmNyZWF0ZVNpYmxpbmdzKG5vZGVzLCBlbGVtZW50KSwgbW91bnQpO1xuICAgICAgICAgIGlmIChpbml0aWFsICYmICFwYXNzICYmICFzaWduYWw/LmFib3J0ZWQpIG9ic2VydmVSZXN1bHQoaW5zdGFuY2Uub25Nb3VudD8uKCksIGluc3RhbmNlKTtcbiAgICAgICAgICBpZiAoIXBlbmRpbmcgJiYgIXNpZ25hbD8uYWJvcnRlZCAmJiB1cGRhdGluZyAhPT0gaW5zdGFuY2UpIG9ic2VydmVSZXN1bHQoaW5zdGFuY2Uub25SZW5kZXI/LigpLCBpbnN0YW5jZSk7XG4gICAgICAgICAgcGFzcysrO1xuICAgICAgICB9IHdoaWxlIChwZW5kaW5nICYmICFzaWduYWw/LmFib3J0ZWQpO1xuICAgICAgfSBjYXRjaCAoZXJyb3IpIHtcbiAgICAgICAgaWYgKGJpbmRpbmdzRm9yKGVsZW1lbnQpLiRrYXNwZXJJbnN0YW5jZSA9PT0gaW5zdGFuY2UpIHtcbiAgICAgICAgICAvLyBUaGUgY2FsbGVyIG93bnMgdGhlIGhvc3QuIEhvdCByZXBsYWNlbWVudCBjYW4gcmV1c2UgaXQgYWZ0ZXJcbiAgICAgICAgICAvLyBhIGZhaWxlZCBlZGl0OyBtYW51YWwgcmVuZGVyKCkgY2FuIHJldHJ5IHdpdGggdGhlIHNhbWUgaW5zdGFuY2UuXG4gICAgICAgICAgaWYgKGluaXRpYWwpIHRoaXMuZGVzdHJveUluc3RhbmNlKGVsZW1lbnQpO1xuICAgICAgICAgIHRoaXMuZGVzdHJveShlbGVtZW50KTtcbiAgICAgICAgICByZXBsYWNlQ2hpbGRyZW4oZWxlbWVudCk7XG4gICAgICAgIH1cbiAgICAgICAgdGhyb3cgZXJyb3I7XG4gICAgICB9IGZpbmFsbHkge1xuICAgICAgICByZW5kZXJpbmcgPSBmYWxzZTtcbiAgICAgIH1cbiAgICB9KSk7XG4gICAgaW5zdGFuY2UuJHJlbmRlciA9ICgpID0+IHJlbmRlcihmYWxzZSk7XG4gICAgcmVuZGVyKHRydWUpO1xuICB9XG5cbiAgcHVibGljIHJlc29sdmVOb2Rlcyh0YWc6IHN0cmluZyk6IEtOb2RlLktOb2RlW10ge1xuICAgIGNvbnN0IGVudHJ5ID0gdGhpcy5yZWdpc3RyeVt0YWddO1xuICAgIHJldHVybiBlbnRyeS5ub2RlcyA/Pz0gcGFyc2VDb21wb25lbnQoZW50cnkuY29tcG9uZW50IGFzIENvbXBvbmVudENsYXNzKTtcbiAgfVxuXG4gIHByaXZhdGUgYmluZE1ldGhvZHMoZW50aXR5OiBhbnkpOiB2b2lkIHtcbiAgICBpZiAoIWVudGl0eSB8fCB0eXBlb2YgZW50aXR5ICE9PSBcIm9iamVjdFwiKSByZXR1cm47XG5cbiAgICBsZXQgcHJvdG8gPSBPYmplY3QuZ2V0UHJvdG90eXBlT2YoZW50aXR5KTtcbiAgICB3aGlsZSAocHJvdG8gJiYgcHJvdG8gIT09IE9iamVjdC5wcm90b3R5cGUpIHtcbiAgICAgIGZvciAoY29uc3Qga2V5IG9mIE9iamVjdC5nZXRPd25Qcm9wZXJ0eU5hbWVzKHByb3RvKSkge1xuICAgICAgICBpZiAoT2JqZWN0LmdldE93blByb3BlcnR5RGVzY3JpcHRvcihwcm90bywga2V5KT8uZ2V0KSBjb250aW51ZTtcbiAgICAgICAgaWYgKFxuICAgICAgICAgIHR5cGVvZiBlbnRpdHlba2V5XSA9PT0gXCJmdW5jdGlvblwiICYmXG4gICAgICAgICAga2V5ICE9PSBcImNvbnN0cnVjdG9yXCIgJiZcbiAgICAgICAgICAhT2JqZWN0LnByb3RvdHlwZS5oYXNPd25Qcm9wZXJ0eS5jYWxsKGVudGl0eSwga2V5KVxuICAgICAgICApIHtcbiAgICAgICAgICBlbnRpdHlba2V5XSA9IGVudGl0eVtrZXldLmJpbmQoZW50aXR5KTtcbiAgICAgICAgfVxuICAgICAgfVxuICAgICAgcHJvdG8gPSBPYmplY3QuZ2V0UHJvdG90eXBlT2YocHJvdG8pO1xuICAgIH1cbiAgfVxuXG4gIC8vIENhcHR1cmUgc2NvcGUgYW5kIGJyYW5jaCBmb3IgcXVldWVkIGVmZmVjdHMgYW5kIGRpcmVjdCBrZXllZCByZWZyZXNoZXMuXG4gIC8vIFBhc3NpbmcgYSB0ZW1wbGF0ZSBub2RlIGluc3RhbGxzIGFuIGVmZmVjdCB3aXRoIHNvdXJjZSBkaWFnbm9zdGljcy5cbiAgcHJpdmF0ZSBiaW5kaW5nKG5vZGU6IEtOb2RlLktOb2RlIHwgdW5kZWZpbmVkLCBmbjogKCkgPT4gdm9pZCk6ICgpID0+IHZvaWQge1xuICAgIGNvbnN0IHNjb3BlID0gdGhpcy5pbnRlcnByZXRlci5zY29wZTtcbiAgICBjb25zdCBtb3VudCA9IHN5bmNNb3VudDtcbiAgICBjb25zdCBicmFuY2ggPSB0aGlzLmJyYW5jaDtcbiAgICBjb25zdCByZWZyZXNoID0gKCk6IHZvaWQgPT4ge1xuICAgICAgLy8gQSBob29rIGluIGFub3RoZXIgbW91bnQgbWF5IHdyaXRlIG9uZSBvZiBvdXIgc2lnbmFscy4gUHJlc2VydmVcbiAgICAgIC8vIHRoaXMgYmluZGluZydzIHF1ZXVlZCB1cGRhdGUgb3JkZXIgYW5kIGl0cyBvd24gZXJyb3IgaGFuZGxpbmcuXG4gICAgICBpZiAoc3luY01vdW50ICYmIHN5bmNNb3VudCAhPT0gbW91bnQpIHJldHVybiBpbk1vdW50KHJlZnJlc2gsIG51bGwpO1xuICAgICAgaWYgKG5vZGUgJiYgYnJhbmNoPy5ib3VuZGFyeS5ibG9ja2VyKSByZXR1cm4gcmV0YWluRGVwZW5kZW5jaWVzKCk7XG4gICAgICB0cnkge1xuICAgICAgICB0aGlzLnJlbmRlckluKHNjb3BlLCBicmFuY2gsIGZuKTtcbiAgICAgIH0gY2F0Y2ggKGNhdXNlKSB7XG4gICAgICAgIGNvbnN0IGluc3RhbmNlID0gc2NvcGUuZ2V0KFwiJGluc3RhbmNlXCIpO1xuICAgICAgICBjb25zdCBlcnJvciA9IG5vZGUgPyBiaW5kaW5nRXJyb3IoY2F1c2UsIGluc3RhbmNlLCBub2RlLCB0aGlzLm1vZGUpIDogY2F1c2U7XG4gICAgICAgIGlmIChub2RlICYmIHN5bmNNb3VudCkgdGhyb3cgZXJyb3I7XG4gICAgICAgIGJpbmRpbmdGYWlsZWQoY2F1c2UpO1xuICAgICAgICB1bnRyYWNrZWQoKCkgPT4gaGFuZGxlRXJyb3IoZXJyb3IsIFwicmVuZGVyXCIsIGluc3RhbmNlKSk7XG4gICAgICB9XG4gICAgfTtcbiAgICByZXR1cm4gbm9kZSA/IGVmZmVjdChyZWZyZXNoKSA6IHJlZnJlc2g7XG4gIH1cblxuICBwdWJsaWMgdHJhbnNwaWxlKFxuICAgIG5vZGVzOiBLTm9kZS5LTm9kZVtdLFxuICAgIGVudGl0eTogYW55LFxuICAgIGNvbnRhaW5lcjogRWxlbWVudFxuICApOiBOb2RlIHtcbiAgICBjb25zdCBtb3VudCA9IGNsYWltKGNvbnRhaW5lcik7XG4gICAgdGhpcy5kZXN0cm95KGNvbnRhaW5lcik7XG4gICAgaWYgKG1vdW50cy5nZXQoY29udGFpbmVyKSAhPT0gbW91bnQpIHJldHVybiBjb250YWluZXI7XG4gICAgcmVwbGFjZUNoaWxkcmVuKGNvbnRhaW5lcik7XG4gICAgdGhpcy5iaW5kTWV0aG9kcyhlbnRpdHkpO1xuICAgIGNvbnN0IHNjb3BlID0gaW5zdGFuY2VTY29wZShlbnRpdHkpO1xuICAgIHRyeSB7XG4gICAgICB0aGlzLnJlbmRlckluKHNjb3BlLCB1bmRlZmluZWQsICgpID0+IGluTW91bnQoKCkgPT4gdGhpcy5jcmVhdGVTaWJsaW5ncyhub2RlcywgY29udGFpbmVyLCBtb3VudCksIG1vdW50KSk7XG4gICAgICByZXR1cm4gY29udGFpbmVyO1xuICAgIH0gY2F0Y2ggKGVycm9yKSB7XG4gICAgICBpZiAobW91bnRzLmdldChjb250YWluZXIpID09PSBtb3VudCkgdGhpcy5kZXN0cm95KGNvbnRhaW5lcik7XG4gICAgICBpZiAobW91bnRzLmdldChjb250YWluZXIpID09PSBtb3VudCkgcmVwbGFjZUNoaWxkcmVuKGNvbnRhaW5lcik7XG4gICAgICB0aHJvdyBlcnJvcjtcbiAgICB9XG4gIH1cblxuICAvLyBLZWVwIHRoZSBwdWJsaWMgRE9NIHZpc2l0b3Igc2lnbmF0dXJlcy4gSW50ZXJuYWwgdmlzaXRzIGNhbiBhbHNvXG4gIC8vIHRhcmdldCB0aGUgY29tbWVudCByYW5nZSBvZiBhIHN0cnVjdHVyYWwgZGlyZWN0aXZlLlxuICBwdWJsaWMgdmlzaXRFbGVtZW50S05vZGUobm9kZTogS05vZGUuRWxlbWVudCwgcGFyZW50PzogTm9kZSk6IHZvaWQ7XG4gIHB1YmxpYyB2aXNpdEVsZW1lbnRLTm9kZShub2RlOiBLTm9kZS5FbGVtZW50LCBwYXJlbnQ/OiBSZW5kZXJQYXJlbnQpOiB2b2lkIHtcbiAgICB0aGlzLmNyZWF0ZUVsZW1lbnQobm9kZSwgcGFyZW50KTtcbiAgfVxuXG4gIHB1YmxpYyB2aXNpdFRleHRLTm9kZShub2RlOiBLTm9kZS5UZXh0LCBwYXJlbnQ/OiBOb2RlKTogdm9pZDtcbiAgcHVibGljIHZpc2l0VGV4dEtOb2RlKG5vZGU6IEtOb2RlLlRleHQsIHBhcmVudD86IFJlbmRlclBhcmVudCk6IHZvaWQge1xuICAgIGNvbnN0IGR5bmFtaWMgPSBub2RlLnZhbHVlLmluY2x1ZGVzKFwie3tcIik7XG4gICAgY29uc3QgdGV4dCA9IGRvY3VtZW50LmNyZWF0ZVRleHROb2RlKGR5bmFtaWMgPyBcIlwiIDogbm9kZS52YWx1ZSk7XG4gICAgaWYgKCFpbnNlcnQocGFyZW50LCB0ZXh0KSB8fCAhZHluYW1pYykgcmV0dXJuO1xuICAgIGNvbnN0IGJvdW5kYXJ5ID0gdGhpcy5icmFuY2g/LmJvdW5kYXJ5O1xuICAgIGNvbnN0IHN0b3AgPSB0aGlzLmJpbmRpbmcobm9kZSwgKCkgPT4ge1xuICAgICAgY29uc3QgbmV3VmFsdWUgPSB0aGlzLmludGVycHJldGVyLnJlbmRlcihub2RlLnZhbHVlKTtcbiAgICAgIGNvbnN0IGluc3RhbmNlID0gdGhpcy5pbnRlcnByZXRlci5zY29wZS5nZXQoXCIkaW5zdGFuY2VcIik7XG4gICAgICBxdWV1ZVVwZGF0ZShpbnN0YW5jZSwgKCkgPT4ge1xuICAgICAgICBpZiAoIWRpc3Bvc2VkKHRleHQpICYmICFib3VuZGFyeT8uYmxvY2tlciAmJiB0ZXh0LmRhdGEgIT09IG5ld1ZhbHVlKSB7XG4gICAgICAgICAgdGV4dC5kYXRhID0gbmV3VmFsdWU7XG4gICAgICAgICAgb3B0aW9uc0NoYW5nZWQodGV4dC5wYXJlbnROb2RlLCBpbnN0YW5jZSk7XG4gICAgICAgIH1cbiAgICAgIH0sIHRleHQpO1xuICAgIH0pO1xuICAgIHRyYWNrRWZmZWN0KHRleHQsIHN0b3ApO1xuICB9XG5cbiAgcHVibGljIHZpc2l0QXR0cmlidXRlS05vZGUobm9kZTogS05vZGUuQXR0cmlidXRlLCBwYXJlbnQ/OiBOb2RlKTogdm9pZCB7XG4gICAgaWYgKCFwYXJlbnQpIHJldHVybjtcbiAgICBjb25zdCBlbGVtZW50ID0gcGFyZW50IGFzIEVsZW1lbnQ7XG4gICAgaWYgKCFub2RlLnZhbHVlLmluY2x1ZGVzKFwie3tcIikpIHtcbiAgICAgIGVsZW1lbnQuc2V0QXR0cmlidXRlKG5vZGUubmFtZSwgbm9kZS52YWx1ZSk7XG4gICAgICByZXR1cm47XG4gICAgfVxuICAgIC8vIEF0dHJpYnV0ZXMgY2FuIGJlIHJlcGxhY2VkIGluZGVwZW5kZW50bHkgb2YgdGhlaXIgZWxlbWVudC5cbiAgICB0cmFja0VmZmVjdChlbGVtZW50LCB0aGlzLmJpbmRpbmcobm9kZSwgKCkgPT4ge1xuICAgICAgRWxlbWVudC5wcm90b3R5cGUuc2V0QXR0cmlidXRlLmNhbGwoZWxlbWVudCwgbm9kZS5uYW1lLCB0aGlzLmludGVycHJldGVyLnJlbmRlcihub2RlLnZhbHVlKSk7XG4gICAgICBpZiAobm9kZS5uYW1lID09PSBcInZhbHVlXCIpIHZhbHVlQ2hhbmdlZChlbGVtZW50LCB0aGlzLmludGVycHJldGVyLnNjb3BlLmdldChcIiRpbnN0YW5jZVwiKSk7XG4gICAgfSkpO1xuICB9XG5cbiAgcHVibGljIHZpc2l0Q29tbWVudEtOb2RlKF9ub2RlOiBLTm9kZS5Db21tZW50LCBfcGFyZW50PzogTm9kZSk6IHZvaWQge1xuICAgIC8vIHRlbXBsYXRlIGNvbW1lbnRzIGFyZSBzdHJpcHBlZCBmcm9tIERPTSBvdXRwdXRcbiAgfVxuXG4gIC8vIFNsb3QgY29udGVudHMgaGF2ZSB0aGUgY2FsbGVyJ3MgbGV4aWNhbCBzY29wZSBidXQgYmVsb25nIHRvIHRoZSBicmFuY2hcbiAgLy8gdGhhdCByZW5kZXJlZCB0aGVtLiBDYXJyeSBib3RoIHRocm91Z2ggbmVzdGVkIHN0cnVjdHVyYWwgdXBkYXRlcy5cbiAgcHJpdmF0ZSByZW5kZXJJbjxUPihzY29wZTogU2NvcGUsIGJyYW5jaDogUmV1c2VPd25lciB8IHVuZGVmaW5lZCwgcmVuZGVyOiAoKSA9PiBUKTogVCB7XG4gICAgY29uc3QgcHJldmlvdXMgPSB0aGlzLmludGVycHJldGVyLnNjb3BlO1xuICAgIGNvbnN0IGVuY2xvc2luZyA9IHRoaXMuYnJhbmNoO1xuICAgIHRoaXMuaW50ZXJwcmV0ZXIuc2NvcGUgPSBzY29wZTtcbiAgICB0aGlzLmJyYW5jaCA9IGJyYW5jaDtcbiAgICB0cnkge1xuICAgICAgcmV0dXJuIHJlbmRlcigpO1xuICAgIH0gZmluYWxseSB7XG4gICAgICB0aGlzLmJyYW5jaCA9IGVuY2xvc2luZztcbiAgICAgIHRoaXMuaW50ZXJwcmV0ZXIuc2NvcGUgPSBwcmV2aW91cztcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIGRvSWYoZXhwcmVzc2lvbnM6IElmRWxzZU5vZGVbXSwgcGFyZW50OiBSZW5kZXJQYXJlbnQpOiB2b2lkIHtcbiAgICBjb25zdCBib3VuZGFyeSA9IG5ldyBCb3VuZGFyeShwYXJlbnQsIFwiaWZcIiwgdGhpcy5icmFuY2g/LmJvdW5kYXJ5LCB0aGlzLmludGVycHJldGVyLnNjb3BlLmdldChcIiRpbnN0YW5jZVwiKSk7XG4gICAgbGV0IGFjdGl2ZTogQnJhbmNoIHwgdW5kZWZpbmVkO1xuXG4gICAgYm91bmRhcnkudHJhY2sodGhpcy5iaW5kaW5nKGV4cHJlc3Npb25zWzBdWzFdLCAoKSA9PiB7XG4gICAgICBjb25zdCBwYXJlbnQgPSBuZXcgU2NvcGUodGhpcy5pbnRlcnByZXRlci5zY29wZSk7XG4gICAgICBsZXQgc2NvcGUgPSBwYXJlbnQ7XG4gICAgICBsZXQgbWF0Y2g6IElmRWxzZU5vZGUgfCB1bmRlZmluZWQ7XG4gICAgICBsZXQgc291cmNlOiBLTm9kZS5BdHRyaWJ1dGU7XG4gICAgICB0cnkge1xuICAgICAgICAvLyBBbHRlcm5hdGUgZGVjbGFyYXRpb25zIGFyZSBsb2NhbCB0byB0aGVpciBvd24gY29uZGl0aW9uIGFuZCBib2R5LlxuICAgICAgICBtYXRjaCA9IGV4cHJlc3Npb25zLmZpbmQoKFssIGF0dHIsIGxvY2FsXSkgPT4ge1xuICAgICAgICAgIHNjb3BlID0gbG9jYWwgPyBuZXcgTG9jYWxTY29wZShwYXJlbnQpIDogcGFyZW50O1xuICAgICAgICAgIGlmIChsb2NhbCkge1xuICAgICAgICAgICAgc291cmNlID0gbG9jYWw7XG4gICAgICAgICAgICB0aGlzLmludGVycHJldGVyLmV4ZWN1dGUobG9jYWwudmFsdWUsIHNjb3BlKTtcbiAgICAgICAgICB9XG4gICAgICAgICAgc291cmNlID0gYXR0cjtcbiAgICAgICAgICByZXR1cm4gYXR0ci5uYW1lID09PSBcIkBlbHNlXCIgfHwgdGhpcy5pbnRlcnByZXRlci5leGVjdXRlKGF0dHIudmFsdWUsIHNjb3BlKTtcbiAgICAgICAgfSk7XG4gICAgICB9IGNhdGNoIChlcnJvcikge1xuICAgICAgICAvLyBBIGZhaWxlZCBicmFuY2ggbXVzdCBub3QgbGVhdmUgY29udHJvbHMgYm91bmQgdG8gYSBwcmV2aW91cyBpdGVtLlxuICAgICAgICBxdWV1ZVN0cnVjdHVyZShib3VuZGFyeSwgKCkgPT4ge1xuICAgICAgICAgIGFjdGl2ZSA9IHVuZGVmaW5lZDtcbiAgICAgICAgICBib3VuZGFyeS5jbGVhcigpO1xuICAgICAgICB9KTtcbiAgICAgICAgYmluZGluZ0ZhaWxlZChlcnJvcik7XG4gICAgICAgIHRocm93IGJpbmRpbmdFcnJvcihlcnJvciwgYm91bmRhcnkub3duZXIsIHNvdXJjZSwgdGhpcy5tb2RlKTtcbiAgICAgIH1cbiAgICAgIHF1ZXVlU3RydWN0dXJlKGJvdW5kYXJ5LCAoKSA9PiB7XG4gICAgICAgIGNvbnN0IGZpcnN0ID0gYm91bmRhcnkuc3RhcnQubmV4dFNpYmxpbmc7XG4gICAgICAgIGlmIChhY3RpdmUgJiYgYWN0aXZlLm1hdGNoID09PSBtYXRjaCAmJiAhYWN0aXZlLmZhaWxlZCkge1xuICAgICAgICAgIC8vIFJlZnJlc2ggY29uZGl0aW9uIGFzc2lnbm1lbnRzIHdpdGhvdXQgbG9zaW5nIHRoZSBtb3VudGVkIHJlZmVyZW5jZS5cbiAgICAgICAgICBzY29wZS5zZXQoXCIkcmVmXCIsIGFjdGl2ZS5zY29wZS52YWx1ZXMuJHJlZik7XG4gICAgICAgICAgYWN0aXZlLnNjb3BlLnBhcmVudCA9IHNjb3BlLnBhcmVudDtcbiAgICAgICAgICBhY3RpdmUuc2NvcGUuaW5pdChzY29wZS52YWx1ZXMpO1xuICAgICAgICAgIHJlZnJlc2hDaGlsZHJlbihmaXJzdCwgYm91bmRhcnkuZW5kKTtcbiAgICAgICAgICByZXR1cm47XG4gICAgICAgIH1cbiAgICAgICAgYWN0aXZlID0gdW5kZWZpbmVkO1xuICAgICAgICBib3VuZGFyeS5jbGVhcigpO1xuICAgICAgICBpZiAoIW1hdGNoIHx8IGJvdW5kYXJ5LmRpc3Bvc2VkKSByZXR1cm47XG4gICAgICAgIGNvbnN0IGJyYW5jaCA9IHsgbWF0Y2g6IG1hdGNoLCBzY29wZTogc2NvcGUsIGJvdW5kYXJ5OiBib3VuZGFyeSB9O1xuICAgICAgICB0cnkge1xuICAgICAgICAgIHRoaXMucmVuZGVySW4oc2NvcGUsIGJyYW5jaCwgKCkgPT4gbWF0Y2hbMF0uYWNjZXB0KHRoaXMsIGJvdW5kYXJ5KSk7XG4gICAgICAgICAgaWYgKHNjb3BlLmtleWVkKSBhY3RpdmUgPSBicmFuY2g7XG4gICAgICAgIH0gY2F0Y2ggKGVycm9yKSB7XG4gICAgICAgICAgLy8gQSBmcmFnbWVudCBtYXkgYWxyZWFkeSBoYXZlIG1vdW50ZWQgc2libGluZ3MgYmVmb3JlIGEgY2hpbGQgZmFpbGVkLlxuICAgICAgICAgIGJvdW5kYXJ5LmNsZWFyKCk7XG4gICAgICAgICAgdGhyb3cgZXJyb3I7XG4gICAgICAgIH1cbiAgICAgIH0pO1xuICAgIH0pKTtcbiAgfVxuXG4gIHByaXZhdGUgZG9FYWNoKGVhY2g6IEtOb2RlLkF0dHJpYnV0ZSwgbm9kZTogS05vZGUuRWxlbWVudCwgcGFyZW50OiBSZW5kZXJQYXJlbnQpIHtcbiAgICBjb25zdCBrZXlBdHRyID0gYmluZGluZ3Mobm9kZSkuZGlyZWN0aXZlc1tcIkBrZXlcIl07XG4gICAgY29uc3Qgb3JpZ2luYWxTY29wZSA9IHRoaXMuaW50ZXJwcmV0ZXIuc2NvcGU7XG4gICAgY29uc3QgYm91bmRhcnkgPSBuZXcgQm91bmRhcnkocGFyZW50LCBcImVhY2hcIiwgdGhpcy5icmFuY2g/LmJvdW5kYXJ5LCBvcmlnaW5hbFNjb3BlLmdldChcIiRpbnN0YW5jZVwiKSk7XG4gICAgY29uc3QgbW91bnRlZCA9IGtleUF0dHIgJiYgbmV3IE1hcDx1bmtub3duLCBSb3c+KCk7XG5cbiAgICBjb25zdCBicmFuY2ggPSB7IGJvdW5kYXJ5OiBib3VuZGFyeSB9O1xuICAgIGNvbnN0IHJlbmRlciA9IChzY29wZTogU2NvcGUsIHRhcmdldDogQm91bmRhcnksIG93bmVyID0gYnJhbmNoKSA9PlxuICAgICAgdGhpcy5yZW5kZXJJbihzY29wZSwgb3duZXIsICgpID0+IHRoaXMuY3JlYXRlRWxlbWVudChub2RlLCB0YXJnZXQpKTtcblxuICAgIGJvdW5kYXJ5LnRyYWNrKHRoaXMuYmluZGluZyhlYWNoLCAoKSA9PiB7XG4gICAgICBsZXQgdGFzazogKCkgPT4gdm9pZDtcbiAgICAgIHRyeSB7XG4gICAgICAgIGNvbnN0IFtuYW1lLCBpbmRleEtleSwgaXRlcmFibGVdID0gdGhpcy5pbnRlcnByZXRlci5leGVjdXRlKGVhY2gudmFsdWUsIG9yaWdpbmFsU2NvcGUsIHRydWUpO1xuICAgICAgICBsZXQgaW5kZXggPSAwO1xuICAgICAgICBjb25zdCByb3dTY29wZSA9IChpdGVtOiB1bmtub3duKSA9PiB7XG4gICAgICAgICAgY29uc3Qgc2NvcGUgPSBuZXcgTG9jYWxTY29wZShvcmlnaW5hbFNjb3BlLCB7IFtuYW1lXTogaXRlbSB9LCAhIWtleUF0dHIpO1xuICAgICAgICAgIGlmIChpbmRleEtleSkgc2NvcGUuc2V0KGluZGV4S2V5LCBpbmRleCsrKTtcbiAgICAgICAgICByZXR1cm4gc2NvcGU7XG4gICAgICAgIH07XG5cbiAgICAgICAgLy8gRXZhbHVhdGUga2V5cyB3aGlsZSB0aGUgbG9vcCBlZmZlY3QgaXMgYWN0aXZlIHNvIHNpZ25hbCByZWFkcyBhcmUgdHJhY2tlZC5cbiAgICAgICAgaWYgKGtleUF0dHIpIHtcbiAgICAgICAgICBjb25zdCBwZW5kaW5nID0gbmV3IE1hcDx1bmtub3duLCBTY29wZT4oKTtcbiAgICAgICAgICBmb3IgKGNvbnN0IGl0ZW0gb2YgaXRlcmFibGUpIHtcbiAgICAgICAgICAgIGNvbnN0IHNjb3BlID0gcm93U2NvcGUoaXRlbSk7XG4gICAgICAgICAgICBjb25zdCBrZXkgPSB0aGlzLmludGVycHJldGVyLmV4ZWN1dGUoa2V5QXR0ci52YWx1ZSwgc2NvcGUpO1xuICAgICAgICAgICAgaWYgKHRoaXMubW9kZSA9PT0gXCJkZXZlbG9wbWVudFwiICYmIHBlbmRpbmcuaGFzKGtleSkpIHtcbiAgICAgICAgICAgICAgY29uc29sZS53YXJuKGBbS2FzcGVyXSBEdXBsaWNhdGUga2V5IGRldGVjdGVkIGluIEBlYWNoOiBcIiR7a2V5fVwiLiBVc2UgdW5pcXVlIGtleXMuYCk7XG4gICAgICAgICAgICB9XG4gICAgICAgICAgICBwZW5kaW5nLnNldChrZXksIHNjb3BlKTtcbiAgICAgICAgICB9XG4gICAgICAgICAgdGFzayA9ICgpID0+IHJlY29uY2lsZShib3VuZGFyeSwgbW91bnRlZCwgcGVuZGluZywgbm9kZS5uYW1lID09PSBcInZvaWRcIiB8fCBub2RlLm5hbWUgPT09IFwic2xvdFwiLCByZW5kZXIpO1xuICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgIHRhc2sgPSAoKSA9PiB7XG4gICAgICAgICAgICBib3VuZGFyeS5jbGVhcigpO1xuICAgICAgICAgICAgZm9yIChjb25zdCBpdGVtIG9mIGl0ZXJhYmxlKSB7XG4gICAgICAgICAgICAgIGlmIChib3VuZGFyeS5kaXNwb3NlZCkgYnJlYWs7XG4gICAgICAgICAgICAgIHJlbmRlcihyb3dTY29wZShpdGVtKSwgYm91bmRhcnkpO1xuICAgICAgICAgICAgfVxuICAgICAgICAgIH07XG4gICAgICAgIH1cbiAgICAgIH0gY2F0Y2ggKGVycm9yKSB7XG4gICAgICAgIHF1ZXVlU3RydWN0dXJlKGJvdW5kYXJ5LCAoKSA9PiB7XG4gICAgICAgICAgbW91bnRlZD8uY2xlYXIoKTtcbiAgICAgICAgICBib3VuZGFyeS5jbGVhcigpO1xuICAgICAgICB9KTtcbiAgICAgICAgdGhyb3cgZXJyb3I7XG4gICAgICB9XG4gICAgICBxdWV1ZVN0cnVjdHVyZShib3VuZGFyeSwgdGFzayk7XG4gICAgfSkpO1xuICB9XG5cbiAgcHJpdmF0ZSBjcmVhdGVTaWJsaW5ncyhub2RlczogS05vZGUuS05vZGU8UmVuZGVyUGFyZW50PltdLCBwYXJlbnQ/OiBSZW5kZXJQYXJlbnQsIG1vdW50ID0gbW91bnRzLmdldChwYXJlbnQpKTogdm9pZCB7XG4gICAgbGV0IGN1cnJlbnQgPSAwO1xuICAgIGNvbnN0IGluaXRpYWxTY29wZSA9IHRoaXMuaW50ZXJwcmV0ZXIuc2NvcGU7XG5cbiAgICBjb25zdCBvd25lciA9IGluaXRpYWxTY29wZS5nZXQoXCIkaW5zdGFuY2VcIik/LiRhYm9ydENvbnRyb2xsZXI/LnNpZ25hbDtcbiAgICB3aGlsZSAoY3VycmVudCA8IG5vZGVzLmxlbmd0aCAmJiAhb3duZXI/LmFib3J0ZWQpIHtcbiAgICAgIGlmIChkaXNwb3NlZChwYXJlbnQsIG1vdW50KSkgYnJlYWs7XG4gICAgICBjb25zdCBub2RlID0gbm9kZXNbY3VycmVudCsrXTtcbiAgICAgIGlmIChub2RlLnR5cGUgPT09IFwiZWxlbWVudFwiKSB7XG4gICAgICAgIGNvbnN0IGVsID0gbm9kZSBhcyBLTm9kZS5FbGVtZW50O1xuXG4gICAgICAgIC8vIDEuIFByb2Nlc3MgQGxldCAobGVha3MgdG8gc2libGluZ3MgYW5kIGF2YWlsYWJsZSB0byBvdGhlciBkaXJlY3RpdmVzIG9uIHRoaXMgbm9kZSlcbiAgICAgICAgY29uc3QgZGlyZWN0aXZlcyA9IGJpbmRpbmdzKGVsKS5kaXJlY3RpdmVzO1xuICAgICAgICBjb25zdCAkbGV0ID0gZGlyZWN0aXZlc1tcIkBsZXRcIl07XG4gICAgICAgIGlmICgkbGV0KSB7XG4gICAgICAgICAgY29uc3Qgc2NvcGUgPSB0aGlzLmludGVycHJldGVyLnNjb3BlID0gbmV3IExvY2FsU2NvcGUodGhpcy5pbnRlcnByZXRlci5zY29wZSk7XG4gICAgICAgICAgaWYgKGluaXRpYWxTY29wZS5rZXllZCkge1xuICAgICAgICAgICAgLy8gQSBkZWNsYXJhdGlvbiBjYW4gcHJlY2VkZSBhIGZyYWdtZW50IG9yIGFuIGVtcHR5IGNvbmRpdGlvbmFsLlxuICAgICAgICAgICAgLy8gS2VlcCBpdHMgcmVmcmVzaCBpbiBkb2N1bWVudCBvcmRlciBiZWZvcmUgYW55IGRlcGVuZGVudCBiaW5kaW5nLlxuICAgICAgICAgICAgY29uc3QgbWFya2VyOiBCb3VuZE5vZGUgPSBkb2N1bWVudC5jcmVhdGVDb21tZW50KFwibGV0XCIpO1xuICAgICAgICAgICAgbWFya2VyLiRrYXNwZXJSZWZyZXNoID0gdGhpcy5iaW5kaW5nKHVuZGVmaW5lZCwgKCkgPT4ge1xuICAgICAgICAgICAgICBjb25zdCBvbGQgPSBzY29wZS52YWx1ZXM7XG4gICAgICAgICAgICAgIHNjb3BlLmluaXQoKTtcbiAgICAgICAgICAgICAgdHJ5IHsgdGhpcy5pbnRlcnByZXRlci5leGVjdXRlKCRsZXQudmFsdWUpOyB9XG4gICAgICAgICAgICAgIGZpbmFsbHkge1xuICAgICAgICAgICAgICAgIC8vIEEgZmFpbGVkIGluaXRpYWxpemVyIG11c3Qgbm90IGV4cG9zZSBhIHNhbWUtbmFtZWQgcGFyZW50XG4gICAgICAgICAgICAgICAgLy8gYmluZGluZyB0byBhbiBpbnB1dC4gUHJlc2VydmUgdGhlIGVsZW1lbnQncyBvd24gcmVmZXJlbmNlLlxuICAgICAgICAgICAgICAgIGZvciAoY29uc3Qga2V5IG9mIE9iamVjdC5rZXlzKG9sZCkpIHtcbiAgICAgICAgICAgICAgICAgIGlmICghKGtleSBpbiBzY29wZS52YWx1ZXMpKSBzY29wZS5zZXQoa2V5LCBrZXkgPT09IFwiJHJlZlwiID8gb2xkW2tleV0gOiB1bmRlZmluZWQpO1xuICAgICAgICAgICAgICAgIH1cbiAgICAgICAgICAgICAgfVxuICAgICAgICAgICAgfSk7XG4gICAgICAgICAgICBpZiAoIWluc2VydChwYXJlbnQsIG1hcmtlciwgbW91bnQpKSBicmVhaztcbiAgICAgICAgICAgIHVudHJhY2tlZCgoKSA9PiB0aGlzLmludGVycHJldGVyLmV4ZWN1dGUoJGxldC52YWx1ZSkpO1xuICAgICAgICAgIH0gZWxzZSB0aGlzLmludGVycHJldGVyLmV4ZWN1dGUoJGxldC52YWx1ZSk7XG4gICAgICAgIH1cblxuICAgICAgICAvLyAyLiBWYWxpZGF0aW9uOiBTdHJ1Y3R1cmFsIGRpcmVjdGl2ZXMgYXJlIG11dHVhbGx5IGV4Y2x1c2l2ZVxuICAgICAgICBjb25zdCBpZkF0dHIgPSBkaXJlY3RpdmVzW1wiQGlmXCJdO1xuICAgICAgICBjb25zdCBlbHNlaWZBdHRyID0gZGlyZWN0aXZlc1tcIkBlbHNlaWZcIl07XG4gICAgICAgIGNvbnN0IGVsc2VBdHRyID0gZGlyZWN0aXZlc1tcIkBlbHNlXCJdO1xuICAgICAgICBjb25zdCAkZWFjaCA9IGRpcmVjdGl2ZXNbXCJAZWFjaFwiXTtcblxuICAgICAgICBpZiAodGhpcy5tb2RlID09PSBcImRldmVsb3BtZW50XCIpIHtcbiAgICAgICAgICBjb25zdCBzdHJ1Y3R1cmFsQ291bnQgPSBbaWZBdHRyLCBlbHNlaWZBdHRyLCBlbHNlQXR0ciwgJGVhY2hdLmZpbHRlcihhID0+IGEpLmxlbmd0aDtcbiAgICAgICAgICBpZiAoc3RydWN0dXJhbENvdW50ID4gMSkge1xuICAgICAgICAgICAgdGhpcy5lcnJvcihLRXJyb3JDb2RlLk1VTFRJUExFX1NUUlVDVFVSQUxfRElSRUNUSVZFUywge30sIGVsLm5hbWUpO1xuICAgICAgICAgIH1cbiAgICAgICAgfVxuXG4gICAgICAgIC8vIDMuIFByb2Nlc3Mgc3RydWN0dXJhbCBkaXJlY3RpdmVzIChvbmUgd2lsbCBtYXRjaCBhbmQgY29udGludWUpXG4gICAgICAgIGlmICgkZWFjaCkge1xuICAgICAgICAgIHRoaXMuZG9FYWNoKCRlYWNoLCBlbCwgcGFyZW50ISk7XG4gICAgICAgICAgY29udGludWU7XG4gICAgICAgIH1cblxuICAgICAgICBpZiAoaWZBdHRyKSB7XG4gICAgICAgICAgY29uc3QgZXhwcmVzc2lvbnM6IElmRWxzZU5vZGVbXSA9IFtbZWwsIGlmQXR0cl1dO1xuXG4gICAgICAgICAgd2hpbGUgKGN1cnJlbnQgPCBub2Rlcy5sZW5ndGgpIHtcbiAgICAgICAgICAgIGNvbnN0IG5leHQgPSBub2Rlc1tjdXJyZW50XTtcbiAgICAgICAgICAgIGlmIChuZXh0LnR5cGUgIT09IFwiZWxlbWVudFwiKSBicmVhaztcbiAgICAgICAgICAgIGNvbnN0IGF0dHJzID0gYmluZGluZ3MobmV4dCBhcyBLTm9kZS5FbGVtZW50KS5kaXJlY3RpdmVzO1xuICAgICAgICAgICAgY29uc3QgYXR0ciA9IGF0dHJzW1wiQGVsc2VpZlwiXSA/PyBhdHRyc1tcIkBlbHNlXCJdO1xuICAgICAgICAgICAgaWYgKGF0dHIpIHtcbiAgICAgICAgICAgICAgZXhwcmVzc2lvbnMucHVzaChbbmV4dCBhcyBLTm9kZS5FbGVtZW50LCBhdHRyLCBhdHRyc1tcIkBsZXRcIl1dKTtcbiAgICAgICAgICAgICAgY3VycmVudCArPSAxO1xuICAgICAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICAgICAgYnJlYWs7XG4gICAgICAgICAgICB9XG4gICAgICAgICAgfVxuXG4gICAgICAgICAgdGhpcy5kb0lmKGV4cHJlc3Npb25zLCBwYXJlbnQhKTtcbiAgICAgICAgICBjb250aW51ZTtcbiAgICAgICAgfVxuICAgICAgICBjb25zdCBtaXNwbGFjZWQgPSBlbHNlaWZBdHRyID8/IGVsc2VBdHRyO1xuICAgICAgICBpZiAobWlzcGxhY2VkKSB7XG4gICAgICAgICAgdGhpcy5lcnJvcihLRXJyb3JDb2RlLk1JU1BMQUNFRF9DT05ESVRJT05BTCwgeyBuYW1lOiBtaXNwbGFjZWQubmFtZS5zbGljZSgxKSB9LCBlbC5uYW1lKTtcbiAgICAgICAgfVxuICAgICAgfVxuICAgICAgbm9kZS5hY2NlcHQodGhpcywgcGFyZW50KTtcbiAgICB9XG5cbiAgICB0aGlzLmludGVycHJldGVyLnNjb3BlID0gaW5pdGlhbFNjb3BlO1xuICB9XG5cbiAgcHJpdmF0ZSBjcmVhdGVJbnN0YW5jZShDbGFzczogQ29tcG9uZW50Q2xhc3MsIGhvc3Q6IE5vZGUsIGFyZ3M6IFJlY29yZDxzdHJpbmcsIHVua25vd24+KSB7XG4gICAgLy8gRmllbGQgaW5pdGlhbGl6ZXJzIGNhbiBzdWJzY3JpYmUgYmVmb3JlIHRoZSBjb25zdHJ1Y3RvciByZXR1cm5zLlxuICAgIGNvbnN0IG93bmVyID0gbmV3IEFib3J0Q29udHJvbGxlcigpO1xuICAgIHRyeSB7XG4gICAgICBjb25zdCBpbnN0YW5jZSA9IHVudHJhY2tlZCgoKSA9PiBuZXcgQ2xhc3Moe1xuICAgICAgICBhcmdzOiBhcmdzLCByZWY6IGhvc3QsIHRyYW5zcGlsZXI6IHRoaXMsICRhYm9ydENvbnRyb2xsZXI6IG93bmVyLFxuICAgICAgfSkpO1xuICAgICAgdGhpcy5iaW5kTWV0aG9kcyhpbnN0YW5jZSk7XG4gICAgICBjb25zdCBiaW5kaW5ncyA9IGJpbmRpbmdzRm9yKGhvc3QpO1xuICAgICAgYmluZGluZ3MuJGthc3Blckluc3RhbmNlID0gaW5zdGFuY2U7XG4gICAgICBpZiAoYmluZGluZ3MuJGthc3BlckVmZmVjdHMgPT09IG51bGwpIGRlc3Ryb3lJbnN0YW5jZShob3N0KTtcbiAgICAgIHJldHVybiBpbnN0YW5jZTtcbiAgICB9IGNhdGNoIChlcnJvcikge1xuICAgICAgYWJvcnRPd25lcihvd25lcik7XG4gICAgICB0aHJvdyBlcnJvcjtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIGNyZWF0ZUVsZW1lbnQobm9kZTogS05vZGUuRWxlbWVudCwgcGFyZW50PzogUmVuZGVyUGFyZW50KTogTm9kZSB8IHVuZGVmaW5lZCB7XG4gICAgbGV0IGVsZW1lbnQ6IEhUTUxFbGVtZW50O1xuICAgIGNvbnN0IG1vdW50ID0gbW91bnRzLmdldChwYXJlbnQpO1xuICAgIGNvbnN0IHJlc3RvcmVTY29wZSA9IHRoaXMuaW50ZXJwcmV0ZXIuc2NvcGU7XG4gICAgdHJ5IHtcbiAgICAgIGNvbnN0IGF0dHJzID0gYmluZGluZ3Mobm9kZSk7XG4gICAgICBpZiAobm9kZS5uYW1lID09PSBcInNsb3RcIikge1xuICAgICAgICAvLyBQcm9qZWN0IGluIHRoZSBjYWxsZXIncyBsZXhpY2FsIHNjb3BlLiBUaGUgc2FtZSBmaW5hbGx5IGJsb2NrXG4gICAgICAgIC8vIHJlc3RvcmVzIG91ciBzY29wZSBmb3Igc2xvdHMsIGVsZW1lbnRzIGFuZCBjb21wb25lbnRzLlxuICAgICAgICBjb25zdCBuYW1lID0gYXR0cnMuZGlyZWN0aXZlc1tcIkBuYW1lXCJdPy52YWx1ZSA/PyBcImRlZmF1bHRcIjtcbiAgICAgICAgY29uc3Qgc2xvdCA9IHJlc3RvcmVTY29wZS5nZXQoXCIkc2xvdHNcIik/LltuYW1lXTtcbiAgICAgICAgaWYgKHNsb3QpIHtcbiAgICAgICAgICB0aGlzLmludGVycHJldGVyLnNjb3BlID0gcmVzdG9yZVNjb3BlLmNhbGxlciA/PyByZXN0b3JlU2NvcGU7XG4gICAgICAgICAgdGhpcy5jcmVhdGVTaWJsaW5ncyhzbG90LCBwYXJlbnQpO1xuICAgICAgICB9XG4gICAgICAgIHJldHVybiB1bmRlZmluZWQ7XG4gICAgICB9XG5cbiAgICAgIGlmIChub2RlLm5hbWUgPT09IFwidm9pZFwiKSB7XG4gICAgICAgIGlmICghbm9kZS5zZWxmKSB0aGlzLmNyZWF0ZVNpYmxpbmdzKG5vZGUuY2hpbGRyZW4sIHBhcmVudCk7XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cblxuICAgICAgZWxlbWVudCA9IGRvY3VtZW50LmNyZWF0ZUVsZW1lbnQobm9kZS5uYW1lKTtcbiAgICAgIGlmIChlbGVtZW50IGluc3RhbmNlb2YgSFRNTFNlbGVjdEVsZW1lbnQgfHwgc2VsZWN0aW9uLmhhcyhwYXJlbnQgaW5zdGFuY2VvZiBCb3VuZGFyeSA/IHBhcmVudC5wYXJlbnQgOiBwYXJlbnQpKSB7XG4gICAgICAgIHNlbGVjdGlvbi5hZGQoZWxlbWVudCk7XG4gICAgICB9XG4gICAgICByZXN0b3JlU2NvcGUuc2V0KFwiJHJlZlwiLCBlbGVtZW50KTtcblxuICAgICAgaWYgKHRoaXMucmVnaXN0cnlbbm9kZS5uYW1lXSkge1xuICAgICAgICBjb25zdCBhcmdzQXR0ciA9IGF0dHJzLmFyZ3M7XG4gICAgICAgIGNvbnN0IGFyZ3MgPSB1bnRyYWNrZWQoKCkgPT4gdGhpcy5jcmVhdGVDb21wb25lbnRBcmdzKGFyZ3NBdHRyKSk7XG4gICAgICAgIGNvbnN0IHNsb3RzID0gY2FwdHVyZVNsb3RzKG5vZGUuY2hpbGRyZW4pO1xuXG4gICAgICAgIGlmICghaW5zZXJ0KHBhcmVudCwgZWxlbWVudCwgbW91bnQpKSByZXR1cm47XG5cbiAgICAgICAgaWYgKGFyZ3NBdHRyLmxlbmd0aCAmJiByZXN0b3JlU2NvcGUua2V5ZWQpIHtcbiAgICAgICAgICBrZXllZEFyZ3MuYWRkKGFyZ3MpO1xuICAgICAgICAgIGJpbmRpbmdzRm9yKGVsZW1lbnQpLiRrYXNwZXJSZWZyZXNoID0gdGhpcy5iaW5kaW5nKHVuZGVmaW5lZCwgKCkgPT4ge1xuICAgICAgICAgICAgT2JqZWN0LmFzc2lnbihhcmdzLCB0aGlzLmNyZWF0ZUNvbXBvbmVudEFyZ3MoYXJnc0F0dHIpKTtcbiAgICAgICAgICB9KTtcbiAgICAgICAgfVxuXG4gICAgICAgIGNvbnN0IGVudHJ5ID0gdGhpcy5yZWdpc3RyeVtub2RlLm5hbWVdO1xuICAgICAgICBpZiAoZW50cnk/LmxhenkpIHtcbiAgICAgICAgICBjb25zdCBicmFuY2ggPSB0aGlzLmJyYW5jaDtcbiAgICAgICAgICBtb3VudExhenkodGhpcywgZWxlbWVudCwgZW50cnksIHJlc3RvcmVTY29wZSwgYnJhbmNoLCAoY2xzLCBmYWxsYmFjaywgYXR0YWNoZWQpID0+IHtcbiAgICAgICAgICAgIGNvbnN0IG5vZGVzID0gZmFsbGJhY2sgPyBwYXJzZUNvbXBvbmVudChjbHMpIDogZW50cnkubm9kZXM7XG4gICAgICAgICAgICBjb25zdCBvd25lciA9IGZhbGxiYWNrICYmIGJyYW5jaCA/IHsgYm91bmRhcnk6IGJyYW5jaC5ib3VuZGFyeSB9IDogYnJhbmNoO1xuICAgICAgICAgICAgY29uc3QgaW5zdGFuY2UgPSB0aGlzLmNyZWF0ZUluc3RhbmNlKGNscywgZWxlbWVudCwgZmFsbGJhY2sgPyB7fSA6IGFyZ3MpO1xuICAgICAgICAgICAgaWYgKGF0dGFjaGVkKCkpIHRoaXMucmVuZGVyQ29tcG9uZW50SW5zdGFuY2UoaW5zdGFuY2UsIG5vZGVzLCBlbGVtZW50LCByZXN0b3JlU2NvcGUsIHNsb3RzLCBvd25lcik7XG4gICAgICAgICAgfSk7XG4gICAgICAgICAgcmV0dXJuIGVsZW1lbnQ7XG4gICAgICAgIH1cblxuICAgICAgICBpZiAoZW50cnk/LmNvbXBvbmVudCkge1xuICAgICAgICAgIGNvbnN0IGNvbXBvbmVudCA9IHRoaXMuY3JlYXRlSW5zdGFuY2UoZW50cnkuY29tcG9uZW50IGFzIENvbXBvbmVudENsYXNzLCBlbGVtZW50LCBhcmdzKTtcbiAgICAgICAgICBpZiAobm9kZS5uYW1lID09PSBcInJvdXRlclwiICYmIGNvbXBvbmVudCBpbnN0YW5jZW9mIFJvdXRlcikge1xuICAgICAgICAgICAgY29uc3Qgcm91dGVTY29wZSA9IG5ldyBTY29wZShyZXN0b3JlU2NvcGUsIGNvbXBvbmVudCk7XG4gICAgICAgICAgICBjb21wb25lbnQuc2V0Um91dGVzKHRoaXMuZXh0cmFjdFJvdXRlcyhub2RlLmNoaWxkcmVuLCB1bmRlZmluZWQsIHJvdXRlU2NvcGUpKTtcbiAgICAgICAgICB9XG5cbiAgICAgICAgICB0aGlzLnJlbmRlckNvbXBvbmVudEluc3RhbmNlKGNvbXBvbmVudCwgdGhpcy5yZXNvbHZlTm9kZXMobm9kZS5uYW1lKSwgZWxlbWVudCwgcmVzdG9yZVNjb3BlLCBzbG90cyk7XG4gICAgICAgIH1cbiAgICAgICAgcmV0dXJuIGVsZW1lbnQ7XG4gICAgICB9XG5cbiAgICAgIGZvciAoY29uc3QgbGlzdGVuIG9mIGF0dHJzLmV2ZW50cykgbGlzdGVuKGVsZW1lbnQsIHRoaXMuaW50ZXJwcmV0ZXIsIHRoaXMpO1xuICAgICAgZm9yIChjb25zdCBhdHRyIG9mIGF0dHJzLnBsYWluKSBhdHRyLmFjY2VwdCh0aGlzLCBlbGVtZW50KTtcbiAgICAgIGZvciAoY29uc3QgYXR0ciBvZiBhdHRycy5zaG9ydGhhbmQpIHtcbiAgICAgICAgY29uc3QgaW5zdGFuY2UgPSByZXN0b3JlU2NvcGUuZ2V0KFwiJGluc3RhbmNlXCIpO1xuICAgICAgICBjb25zdCBib3VuZGFyeSA9IHRoaXMuYnJhbmNoPy5ib3VuZGFyeTtcbiAgICAgICAgY29uc3Qgd3JpdGUgPSBhdHRyaWJ1dGVXcml0ZXIoZWxlbWVudCwgYXR0ci5uYW1lLnNsaWNlKDEpLCBpbnN0YW5jZSk7XG4gICAgICAgIHRyYWNrRWZmZWN0KGVsZW1lbnQsIHRoaXMuYmluZGluZyhhdHRyLCAoKSA9PiB7XG4gICAgICAgICAgY29uc3QgdmFsdWUgPSB0aGlzLmludGVycHJldGVyLmV4ZWN1dGUoYXR0ci52YWx1ZSk7XG4gICAgICAgICAgcXVldWVVcGRhdGUoaW5zdGFuY2UsICgpID0+IHtcbiAgICAgICAgICAgIGlmICghZGlzcG9zZWQoZWxlbWVudCkgJiYgIWJvdW5kYXJ5Py5ibG9ja2VyKSB3cml0ZSh2YWx1ZSk7XG4gICAgICAgICAgfSwgd3JpdGUpO1xuICAgICAgICB9KSk7XG4gICAgICB9XG5cbiAgICAgIGlmICghaW5zZXJ0KHBhcmVudCwgZWxlbWVudCwgbW91bnQpKSByZXR1cm47XG5cbiAgICAgIGNvbnN0IHJlZkF0dHIgPSBhdHRycy5kaXJlY3RpdmVzW1wiQHJlZlwiXTtcbiAgICAgIGlmIChyZWZBdHRyKSB7XG4gICAgICAgIGNvbnN0IHByb3BOYW1lID0gcmVmQXR0ci52YWx1ZS50cmltKCk7XG4gICAgICAgIGNvbnN0IGluc3RhbmNlID0gdGhpcy5pbnRlcnByZXRlci5zY29wZS5nZXQoXCIkaW5zdGFuY2VcIik7XG4gICAgICAgIGlmIChpbnN0YW5jZSkge1xuICAgICAgICAgIGluc3RhbmNlW3Byb3BOYW1lXSA9IGVsZW1lbnQ7XG4gICAgICAgICAgdHJhY2tFZmZlY3QoZWxlbWVudCwgKCkgPT4ge1xuICAgICAgICAgICAgdHJ5IHtcbiAgICAgICAgICAgICAgaWYgKGluc3RhbmNlW3Byb3BOYW1lXSA9PT0gZWxlbWVudCkgaW5zdGFuY2VbcHJvcE5hbWVdID0gdW5kZWZpbmVkO1xuICAgICAgICAgICAgfSBjYXRjaCAoZXJyb3IpIHtcbiAgICAgICAgICAgICAgaGFuZGxlRXJyb3IoZXJyb3IsIFwicmVuZGVyXCIsIGluc3RhbmNlKTtcbiAgICAgICAgICAgIH1cbiAgICAgICAgICB9KTtcbiAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICB0aGlzLmludGVycHJldGVyLnNjb3BlLnNldChwcm9wTmFtZSwgZWxlbWVudCk7XG4gICAgICAgIH1cbiAgICAgIH1cblxuICAgICAgaWYgKCFub2RlLnNlbGYpIHRoaXMuY3JlYXRlU2libGluZ3Mobm9kZS5jaGlsZHJlbiwgZWxlbWVudCk7XG4gICAgICBjb25zdCBiaW5kaW5nID0gYXR0cnMuZGlyZWN0aXZlc1tcIkBiaW5kXCJdO1xuICAgICAgaWYgKGJpbmRpbmcpIHtcbiAgICAgICAgYmluZENvbnRyb2woZWxlbWVudCwgKCkgPT4gdGhpcy5pbnRlcnByZXRlci5leGVjdXRlKGJpbmRpbmcudmFsdWUpLCBmbiA9PiB0aGlzLmJpbmRpbmcoYmluZGluZywgZm4pKTtcbiAgICAgIH1cbiAgICAgIC8vIFNlbGVjdHMgY2Fubm90IGFwcGx5IHRoZSBpbml0aWFsIHZhbHVlIHVudGlsIHRoZWlyIG9wdGlvbnMgZXhpc3QuXG4gICAgICBpZiAoIWJpbmRpbmcgJiYgZWxlbWVudCBpbnN0YW5jZW9mIEhUTUxTZWxlY3RFbGVtZW50KSBzeW5jQ29udHJvbChlbGVtZW50KTtcbiAgICAgIHJldHVybiBlbGVtZW50O1xuICAgIH0gY2F0Y2ggKGUpIHtcbiAgICAgIC8vIEF0dHJpYnV0ZSBiaW5kaW5ncyBtYXkgYWxyZWFkeSBleGlzdCBiZWZvcmUgdGhlIGVsZW1lbnQgaXMgaW5zZXJ0ZWQuXG4gICAgICBpZiAoZWxlbWVudCkgcmVtb3ZlTm9kZShlbGVtZW50KTtcbiAgICAgIHRocm93IGVsZW1lbnRFcnJvcihlLCBub2RlLm5hbWUpO1xuICAgIH0gZmluYWxseSB7XG4gICAgICB0aGlzLmludGVycHJldGVyLnNjb3BlID0gcmVzdG9yZVNjb3BlO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgY3JlYXRlQ29tcG9uZW50QXJncyhhcmdzOiBLTm9kZS5BdHRyaWJ1dGVbXSk6IFJlY29yZDxzdHJpbmcsIGFueT4ge1xuICAgIGNvbnN0IHJlc3VsdDogUmVjb3JkPHN0cmluZywgYW55PiA9IHt9O1xuICAgIGZvciAoY29uc3QgYXJnIG9mIGFyZ3MpIHtcbiAgICAgIGNvbnN0IGtleSA9IGFyZy5uYW1lLnNwbGl0KFwiOlwiKVsxXTtcbiAgICAgIGlmICh0aGlzLm1vZGUgPT09IFwiZGV2ZWxvcG1lbnRcIiAmJiAvXm9uL2kudGVzdChrZXkpICYmXG4gICAgICAgICAgL15cXHMqW1xcdyQuXStcXHMqXFwoLipcXClcXHMqJC8udGVzdChhcmcudmFsdWUpICYmICFhcmcudmFsdWUuaW5jbHVkZXMoXCI9PlwiKSkge1xuICAgICAgICBjb25zb2xlLndhcm4oYFtLYXNwZXJdIEA6JHtrZXl9PVwiJHthcmcudmFsdWV9XCIgcnVucyBkdXJpbmcgcmVuZGVyLiBQYXNzIGEgaGFuZGxlci5gKTtcbiAgICAgIH1cbiAgICAgIHJlc3VsdFtrZXldID0gdGhpcy5pbnRlcnByZXRlci5leGVjdXRlKGFyZy52YWx1ZSk7XG4gICAgfVxuICAgIHJldHVybiByZXN1bHQ7XG4gIH1cblxuICAvLyBUaGUgZGV2ZWxvcG1lbnQgaG90LXJlcGxhY2VtZW50IGVuZ2luZSBkaXNwb3NlcyBhIGhvc3QgaW5kZXBlbmRlbnRseS5cbiAgcHJpdmF0ZSBkZXN0cm95SW5zdGFuY2Uobm9kZTogTm9kZSkgeyBkZXN0cm95SW5zdGFuY2Uobm9kZSk7IH1cblxuICBwdWJsaWMgZGVzdHJveShjb250YWluZXI6IEVsZW1lbnQpOiB2b2lkIHtcbiAgICBmb3IgKGNvbnN0IGNoaWxkIG9mIEFycmF5LmZyb20oY2hpbGROb2Rlcyhjb250YWluZXIpKSkgZGVzdHJveU5vZGUoY2hpbGQpO1xuICB9XG5cbiAgcHVibGljIG1vdW50Um9vdChjb250YWluZXI6IEVsZW1lbnQsIHRhZzogc3RyaW5nLCBhcmdzOiBSZWNvcmQ8c3RyaW5nLCB1bmtub3duPiA9IHt9KSB7XG4gICAgY29uc3Qgbm9kZXMgPSB0aGlzLnJlc29sdmVOb2Rlcyh0YWcpO1xuICAgIGNvbnN0IENsYXNzID0gdGhpcy5yZWdpc3RyeVt0YWddLmNvbXBvbmVudCBhcyBDb21wb25lbnRDbGFzcztcbiAgICByZXR1cm4gdGhpcy5tb3VudEhvc3QoY29udGFpbmVyLCB0YWcsIENsYXNzLCBhcmdzLCBub2Rlcyk7XG4gIH1cblxuICBwdWJsaWMgbW91bnRDb21wb25lbnQoQ2xhc3M6IENvbXBvbmVudENsYXNzLCBjb250YWluZXI6IEhUTUxFbGVtZW50LCBwYXJhbXM6IFJlY29yZDxzdHJpbmcsIHN0cmluZz4gPSB7fSwgY3VycmVudD86ICgpID0+IGJvb2xlYW4pOiB2b2lkIHtcbiAgICBjb25zdCBub2RlcyA9IHBhcnNlQ29tcG9uZW50KENsYXNzKTtcbiAgICB0aGlzLm1vdW50SG9zdChjb250YWluZXIsIFwiZGl2XCIsIENsYXNzLCB7IHBhcmFtczogcGFyYW1zIH0sIG5vZGVzLCBjdXJyZW50KTtcbiAgfVxuXG4gIHByaXZhdGUgbW91bnRIb3N0KGNvbnRhaW5lcjogRWxlbWVudCwgdGFnOiBzdHJpbmcsIENsYXNzOiBDb21wb25lbnRDbGFzcywgYXJnczogUmVjb3JkPHN0cmluZywgdW5rbm93bj4sIG5vZGVzOiBLTm9kZS5LTm9kZVtdLCBjdXJyZW50PzogKCkgPT4gYm9vbGVhbikge1xuICAgIGNvbnN0IGhvc3QgPSBkb2N1bWVudC5jcmVhdGVFbGVtZW50KHRhZyk7XG4gICAgY29uc3QgbW91bnQgPSBjbGFpbShjb250YWluZXIpO1xuICAgIGNvbnN0IHN0YWxlID0gKCkgPT4gbW91bnRzLmdldChjb250YWluZXIpICE9PSBtb3VudCB8fCAoY3VycmVudCAmJiAhY3VycmVudCgpKTtcbiAgICBjb25zdCBpbnN0YW5jZSA9IHRoaXMuY3JlYXRlSW5zdGFuY2UoQ2xhc3MsIGhvc3QsIGFyZ3MpO1xuICAgIC8vIEEgY29uc3RydWN0b3Igb3Igb25EZXN0cm95IGhvb2sgY2FuIHN5bmNocm9ub3VzbHkgbmF2aWdhdGUgYWdhaW4uXG4gICAgaWYgKHN0YWxlKCkpIHtcbiAgICAgIHRoaXMuZGVzdHJveUluc3RhbmNlKGhvc3QpO1xuICAgICAgcmV0dXJuO1xuICAgIH1cbiAgICBjb25zdCBwcmV2aW91cyA9IGZpcnN0Q2hpbGQoY29udGFpbmVyKTtcbiAgICB0aGlzLmRlc3Ryb3koY29udGFpbmVyKTtcbiAgICBpZiAoc3RhbGUoKSkge1xuICAgICAgaWYgKHByZXZpb3VzKSBkZXRhY2gocHJldmlvdXMsIGNvbnRhaW5lcik7XG4gICAgICB0aGlzLmRlc3Ryb3lJbnN0YW5jZShob3N0KTtcbiAgICAgIHJldHVybjtcbiAgICB9XG4gICAgcmVwbGFjZUNoaWxkcmVuKGNvbnRhaW5lciwgaG9zdCk7XG4gICAgdHJ5IHtcbiAgICAgIHRoaXMucmVuZGVyQ29tcG9uZW50SW5zdGFuY2UoaW5zdGFuY2UsIG5vZGVzLCBob3N0KTtcbiAgICAgIHJldHVybiBpbnN0YW5jZTtcbiAgICB9IGNhdGNoIChlcnJvcikge1xuICAgICAgZGV0YWNoKGhvc3QpO1xuICAgICAgdGhyb3cgZXJyb3I7XG4gICAgfVxuICB9XG5cbiAgcHVibGljIGV4dHJhY3RSb3V0ZXMoY2hpbGRyZW46IEtOb2RlLktOb2RlW10sIHBhcmVudEd1YXJkPzogKCkgPT4gUHJvbWlzZTxib29sZWFuPiwgc2NvcGU/OiBTY29wZSk6IFJvdXRlQ29uZmlnW10ge1xuICAgIHJldHVybiB0ZW1wbGF0ZVJvdXRlcyhjaGlsZHJlbiwgc291cmNlID0+IHRoaXMuaW50ZXJwcmV0ZXIuZXhlY3V0ZShzb3VyY2UsIHNjb3BlKSwgcGFyZW50R3VhcmQgPyBbcGFyZW50R3VhcmRdIDogW10pO1xuICB9XG5cbiAgcHVibGljIHZpc2l0RG9jdHlwZUtOb2RlKF9ub2RlOiBLTm9kZS5Eb2N0eXBlKTogdm9pZCB7XG4gICAgcmV0dXJuO1xuICAgIC8vIHJldHVybiBkb2N1bWVudC5pbXBsZW1lbnRhdGlvbi5jcmVhdGVEb2N1bWVudFR5cGUoXCJodG1sXCIsIFwiXCIsIFwiXCIpO1xuICB9XG5cbiAgcHVibGljIGVycm9yKGNvZGU6IEtFcnJvckNvZGVUeXBlLCBhcmdzOiBhbnksIHRhZ05hbWU/OiBzdHJpbmcpOiB2b2lkIHtcbiAgICBpZiAodHlwZW9mIGFyZ3MgPT09IFwic3RyaW5nXCIpIGFyZ3MgPSB7IG1lc3NhZ2U6IGFyZ3MucmVwbGFjZShcIlJ1bnRpbWUgRXJyb3I6IFwiLCBcIlwiKSB9O1xuICAgIHRocm93IG5ldyBLYXNwZXJFcnJvcihjb2RlLCBhcmdzLCB7IHRhZzogdGFnTmFtZSB9KTtcbiAgfVxufVxuIiwiaW1wb3J0IHsgQ29tcG9uZW50Q2xhc3MsIENvbXBvbmVudFJlZ2lzdHJ5IH0gZnJvbSBcIi4vY29tcG9uZW50XCI7XG5pbXBvcnQgeyBUZW1wbGF0ZVBhcnNlciB9IGZyb20gXCIuL3RlbXBsYXRlLXBhcnNlclwiO1xuaW1wb3J0IHsgVHJhbnNwaWxlciB9IGZyb20gXCIuL3RyYW5zcGlsZXJcIjtcbmltcG9ydCAqIGFzIEtFcnJvckNvZGUgZnJvbSBcIi4vdHlwZXMvY29kZXNcIjtcbmltcG9ydCB7IEthc3BlckVycm9yIH0gZnJvbSBcIi4vdHlwZXMvZXJyb3JcIjtcbmltcG9ydCB0eXBlIHsgRXJyb3JIYW5kbGVyRm4gfSBmcm9tIFwiLi9lcnJvci1oYW5kbGVyXCI7XG5cbmZ1bmN0aW9uIGltcG9ydGVkKG06IFJlY29yZDxzdHJpbmcsIENvbXBvbmVudENsYXNzPikge1xuICByZXR1cm4gT2JqZWN0LnZhbHVlcyhtKVswXTtcbn1cblxuZXhwb3J0IGZ1bmN0aW9uIGxhenkoXG4gIGltcG9ydGVyOiAoKSA9PiBQcm9taXNlPFJlY29yZDxzdHJpbmcsIENvbXBvbmVudENsYXNzPj5cbik6IHsgY29tcG9uZW50OiAoKSA9PiBQcm9taXNlPENvbXBvbmVudENsYXNzPjsgbGF6eTogdHJ1ZSB9IHtcbiAgcmV0dXJuIHtcbiAgICBsYXp5OiB0cnVlLFxuICAgIGNvbXBvbmVudDogKCkgPT4gaW1wb3J0ZXIoKS50aGVuKGltcG9ydGVkKSxcbiAgfTtcbn1cblxuZXhwb3J0IGZ1bmN0aW9uIGV4ZWN1dGUoc291cmNlOiBzdHJpbmcpOiBzdHJpbmcge1xuICBjb25zdCBwYXJzZXIgPSBuZXcgVGVtcGxhdGVQYXJzZXIoKTtcbiAgdHJ5IHtcbiAgICBjb25zdCBub2RlcyA9IHBhcnNlci5wYXJzZShzb3VyY2UpO1xuICAgIHJldHVybiBKU09OLnN0cmluZ2lmeShub2Rlcyk7XG4gIH0gY2F0Y2ggKGUpIHtcbiAgICByZXR1cm4gSlNPTi5zdHJpbmdpZnkoW2UgaW5zdGFuY2VvZiBFcnJvciA/IGUubWVzc2FnZSA6IFN0cmluZyhlKV0pO1xuICB9XG59XG5cbmV4cG9ydCBmdW5jdGlvbiB0cmFuc3BpbGUoXG4gIHNvdXJjZTogc3RyaW5nLFxuICBlbnRpdHk/OiB7IFtrZXk6IHN0cmluZ106IGFueSB9LFxuICBjb250YWluZXI/OiBIVE1MRWxlbWVudCxcbiAgcmVnaXN0cnk/OiBDb21wb25lbnRSZWdpc3RyeVxuKTogTm9kZSB7XG4gIGNvbnN0IHBhcnNlciA9IG5ldyBUZW1wbGF0ZVBhcnNlcigpO1xuICBjb25zdCBub2RlcyA9IHBhcnNlci5wYXJzZShzb3VyY2UpO1xuICBjb25zdCB0cmFuc3BpbGVyID0gbmV3IFRyYW5zcGlsZXIoeyByZWdpc3RyeTogcmVnaXN0cnkgfSk7XG4gIGNvbnN0IHJlc3VsdCA9IHRyYW5zcGlsZXIudHJhbnNwaWxlKG5vZGVzLCBlbnRpdHkgfHwge30sIGNvbnRhaW5lcik7XG4gIHJldHVybiByZXN1bHQ7XG59XG5cbmV4cG9ydCBpbnRlcmZhY2UgS2FzcGVyQ29uZmlnIHtcbiAgcm9vdD86IHN0cmluZyB8IEhUTUxFbGVtZW50O1xuICBlbnRyeT86IHN0cmluZztcbiAgYXJncz86IFJlY29yZDxzdHJpbmcsIHVua25vd24+O1xuICByZWdpc3RyeTogQ29tcG9uZW50UmVnaXN0cnk7XG4gIG1vZGU/OiBcImRldmVsb3BtZW50XCIgfCBcInByb2R1Y3Rpb25cIjtcbiAgb25FcnJvcj86IEVycm9ySGFuZGxlckZuO1xufVxuXG5leHBvcnQgZnVuY3Rpb24gYm9vdHN0cmFwKGNvbmZpZzogS2FzcGVyQ29uZmlnKSB7XG4gIGNvbnN0IHJvb3QgPVxuICAgIHR5cGVvZiBjb25maWcucm9vdCA9PT0gXCJzdHJpbmdcIlxuICAgICAgPyBkb2N1bWVudC5xdWVyeVNlbGVjdG9yKGNvbmZpZy5yb290KVxuICAgICAgOiBjb25maWcucm9vdDtcblxuICBpZiAoIXJvb3QpIHtcbiAgICB0aHJvdyBuZXcgS2FzcGVyRXJyb3IoXG4gICAgICBLRXJyb3JDb2RlLlJPT1RfRUxFTUVOVF9OT1RfRk9VTkQsXG4gICAgICB7IHJvb3Q6IGNvbmZpZy5yb290IH1cbiAgICApO1xuICB9XG5cbiAgY29uc3QgZW50cnlUYWcgPSBjb25maWcuZW50cnkgfHwgXCJrYXNwZXItYXBwXCI7XG4gIGlmICghY29uZmlnLnJlZ2lzdHJ5W2VudHJ5VGFnXSkge1xuICAgIHRocm93IG5ldyBLYXNwZXJFcnJvcihcbiAgICAgIEtFcnJvckNvZGUuRU5UUllfQ09NUE9ORU5UX05PVF9GT1VORCxcbiAgICAgIHsgdGFnOiBlbnRyeVRhZyB9XG4gICAgKTtcbiAgfVxuXG4gIGNvbnN0IHRyYW5zcGlsZXIgPSBuZXcgVHJhbnNwaWxlcih7IHJlZ2lzdHJ5OiBjb25maWcucmVnaXN0cnksIG9uRXJyb3I6IGNvbmZpZy5vbkVycm9yIH0pO1xuXG4gIGlmIChjb25maWcubW9kZSkge1xuICAgIHRyYW5zcGlsZXIubW9kZSA9IGNvbmZpZy5tb2RlO1xuICB9XG5cbiAgcmV0dXJuIHRyYW5zcGlsZXIubW91bnRSb290KHJvb3QsIGVudHJ5VGFnLCBjb25maWcuYXJncyk7XG59XG4iLCJpbXBvcnQgdHlwZSB7IENvbXBvbmVudCwgQ29tcG9uZW50Q2xhc3MsIENvbXBvbmVudFJlZ2lzdHJ5IH0gZnJvbSBcIi4vY29tcG9uZW50XCI7XG5pbXBvcnQgeyBib290c3RyYXAgfSBmcm9tIFwiLi9rYXNwZXJcIjtcbmltcG9ydCB7IHNpZ25hbCwgdHlwZSBTaWduYWwgfSBmcm9tIFwiLi9zaWduYWxcIjtcblxuZXhwb3J0IGludGVyZmFjZSBFbGVtZW50T3B0aW9ucyB7XG4gIGF0dHJpYnV0ZXM/OiByZWFkb25seSBzdHJpbmdbXTtcbiAgcmVnaXN0cnk/OiBDb21wb25lbnRSZWdpc3RyeTtcbiAgbW9kZT86IFwiZGV2ZWxvcG1lbnRcIiB8IFwicHJvZHVjdGlvblwiO1xufVxuXG4vKiogQWRhcHQgYSBjb21wb25lbnQgdG8gdGhlIG5hdGl2ZSBDdXN0b20gRWxlbWVudHMgcmVnaXN0cnkgaW4gYSBicm93c2VyLiAqL1xuZXhwb3J0IGZ1bmN0aW9uIGthc3BlckVsZW1lbnQoY29tcG9uZW50OiBDb21wb25lbnRDbGFzcywgb3B0aW9uczogRWxlbWVudE9wdGlvbnMgPSB7fSk6IHR5cGVvZiBIVE1MRWxlbWVudCB7XG4gIGNvbnN0IG5hbWVzID0gWy4uLm5ldyBTZXQob3B0aW9ucy5hdHRyaWJ1dGVzID8/IFtdKV07XG4gIHJldHVybiBjbGFzcyBleHRlbmRzIEhUTUxFbGVtZW50IHtcbiAgICBzdGF0aWMgb2JzZXJ2ZWRBdHRyaWJ1dGVzID0gbmFtZXM7XG4gICAgcHJpdmF0ZSBhcHA/OiBDb21wb25lbnQ7XG4gICAgcHJpdmF0ZSBtb3VudGluZyA9IGZhbHNlO1xuICAgIHByaXZhdGUgaW5wdXRzOiBSZWNvcmQ8c3RyaW5nLCBTaWduYWw8c3RyaW5nIHwgbnVsbD4+ID0gT2JqZWN0LmNyZWF0ZShudWxsKTtcblxuICAgIGNvbm5lY3RlZENhbGxiYWNrKCkge1xuICAgICAgaWYgKHRoaXMubW91bnRpbmcgfHwgIXRoaXMuaXNDb25uZWN0ZWQpIHJldHVybjtcbiAgICAgIC8vIEFuIGVuY2xvc2luZyBhcHAgY2FuIHRlYXIgZG93biBvdXIgaG9zdCBiZWZvcmUgZGlzY29ubmVjdCBzZXR0bGVzLlxuICAgICAgaWYgKHRoaXMuYXBwICYmICF0aGlzLmFwcC4kYWJvcnRDb250cm9sbGVyLnNpZ25hbC5hYm9ydGVkKSByZXR1cm47XG4gICAgICB0aGlzLm1vdW50aW5nID0gdHJ1ZTtcbiAgICAgIHRoaXMuYXBwID0gdW5kZWZpbmVkO1xuICAgICAgdGhpcy5pbnB1dHMgPSBPYmplY3QuY3JlYXRlKG51bGwpO1xuICAgICAgdHJ5IHtcbiAgICAgICAgZm9yIChjb25zdCBuYW1lIG9mIG5hbWVzKSB0aGlzLmlucHV0c1tuYW1lXSA9IHNpZ25hbCh0aGlzLmdldEF0dHJpYnV0ZShuYW1lKSk7XG4gICAgICAgIHRoaXMuYXBwID0gYm9vdHN0cmFwKHtcbiAgICAgICAgICByb290OiB0aGlzLFxuICAgICAgICAgIGVudHJ5OiBcImthc3BlclwiLFxuICAgICAgICAgIHJlZ2lzdHJ5OiB7IC4uLm9wdGlvbnMucmVnaXN0cnksIGthc3BlcjogeyBjb21wb25lbnQ6IGNvbXBvbmVudCB9IH0sXG4gICAgICAgICAgYXJnczogdGhpcy5pbnB1dHMsXG4gICAgICAgICAgbW9kZTogb3B0aW9ucy5tb2RlLFxuICAgICAgICB9KTtcbiAgICAgIH0gZmluYWxseSB7XG4gICAgICAgIHRoaXMubW91bnRpbmcgPSBmYWxzZTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICBhdHRyaWJ1dGVDaGFuZ2VkQ2FsbGJhY2sobmFtZTogc3RyaW5nLCBfb2xkVmFsdWU6IHN0cmluZyB8IG51bGwsIHZhbHVlOiBzdHJpbmcgfCBudWxsKSB7XG4gICAgICBpZiAodGhpcy5pbnB1dHNbbmFtZV0pIHRoaXMuaW5wdXRzW25hbWVdLnZhbHVlID0gdmFsdWU7XG4gICAgfVxuXG4gICAgZGlzY29ubmVjdGVkQ2FsbGJhY2soKSB7XG4gICAgICAvLyBBIHN5bmNocm9ub3VzIERPTSBtb3ZlIGFsc28gdHJpZ2dlcnMgZGlzY29ubmVjdCBhbmQgcmVjb25uZWN0LlxuICAgICAgY29uc3QgcHJldmlvdXMgPSB0aGlzLmFwcDtcbiAgICAgIHF1ZXVlTWljcm90YXNrKCgpID0+IHtcbiAgICAgICAgY29uc3QgYXBwID0gdGhpcy5hcHA7XG4gICAgICAgIGlmICghYXBwKSByZXR1cm47XG4gICAgICAgIGlmICh0aGlzLmlzQ29ubmVjdGVkKSB7XG4gICAgICAgICAgaWYgKGFwcCA9PT0gcHJldmlvdXMgJiYgYXBwLiRhYm9ydENvbnRyb2xsZXIuc2lnbmFsLmFib3J0ZWQpIHRoaXMuY29ubmVjdGVkQ2FsbGJhY2soKTtcbiAgICAgICAgICByZXR1cm47XG4gICAgICAgIH1cbiAgICAgICAgdGhpcy5hcHAgPSB1bmRlZmluZWQ7XG4gICAgICAgIHRoaXMuaW5wdXRzID0gT2JqZWN0LmNyZWF0ZShudWxsKTtcbiAgICAgICAgYXBwLnRyYW5zcGlsZXI/LmRlc3Ryb3kodGhpcyk7XG4gICAgICAgIC8vIEEgZGVzdHJveSBob29rIG1heSBoYXZlIHJlY29ubmVjdGVkIGFuZCBtb3VudGVkIGEgc3VjY2Vzc29yLlxuICAgICAgICBpZiAoIXRoaXMuYXBwKSB0aGlzLnJlcGxhY2VDaGlsZHJlbigpO1xuICAgICAgfSk7XG4gICAgfVxuICB9O1xufVxuIl0sIm5hbWVzIjpbImVycm9yIiwic2V0dGxlIiwicGVuZGluZyIsInNpZ25hbCIsInRleHQiLCJoaXN0b3J5IiwiZmx1c2giLCJLRXJyb3JDb2RlLkNJUkNVTEFSX0NPTVBVVEVEIiwid2F0Y2giLCJkaXNwb3NlZCIsImZhaWx1cmVzIiwicmF3RWZmZWN0IiwicmF3Q29tcHV0ZWQiLCJTZXQiLCJUZW1wbGF0ZSIsIlN0cmluZyIsIk51bWJlciIsIlBpcGVsaW5lIiwiRGVidWciLCJOZXciLCJUeXBlb2YiLCJWb2lkIiwiVG9rZW5UeXBlLkVvZiIsIktFcnJvckNvZGUuVU5FWFBFQ1RFRF9UT0tFTiIsIlRva2VuVHlwZS5JZGVudGlmaWVyIiwiVG9rZW5UeXBlLldpdGgiLCJUb2tlblR5cGUuT2YiLCJFeHByLkVhY2giLCJUb2tlblR5cGUuU2VtaWNvbG9uIiwiVG9rZW5UeXBlLkVxdWFsIiwiRXhwci5CaW5hcnkiLCJFeHByLlZhcmlhYmxlIiwiRXhwci5Bc3NpZ24iLCJFeHByLkdldCIsIkV4cHIuU2V0IiwiS0Vycm9yQ29kZS5JTlZBTElEX0xWQUxVRSIsIlRva2VuVHlwZS5QaXBlbGluZSIsIkV4cHIuUGlwZWxpbmUiLCJUb2tlblR5cGUuUXVlc3Rpb24iLCJUb2tlblR5cGUuQ29sb24iLCJFeHByLlRlcm5hcnkiLCJUb2tlblR5cGUuUXVlc3Rpb25RdWVzdGlvbiIsIkV4cHIuTnVsbENvYWxlc2NpbmciLCJOb2RlIiwiVG9rZW5UeXBlLkFuZCIsIlRva2VuVHlwZS5PciIsIkV4cHIuTG9naWNhbCIsIlRva2VuVHlwZS5UeXBlb2YiLCJUb2tlblR5cGUuTWludXMiLCJUb2tlblR5cGUuQmFuZyIsIlRva2VuVHlwZS5UaWxkZSIsIlRva2VuVHlwZS5Eb2xsYXIiLCJUb2tlblR5cGUuUGx1c1BsdXMiLCJUb2tlblR5cGUuTWludXNNaW51cyIsIkV4cHIuVHlwZW9mIiwiRXhwci5VbmFyeSIsIkV4cHIuUG9zdGZpeCIsIlRva2VuVHlwZS5OZXciLCJUb2tlblR5cGUuUXVlc3Rpb25Eb3QiLCJUb2tlblR5cGUuTGVmdFBhcmVuIiwiVG9rZW5UeXBlLlJpZ2h0UGFyZW4iLCJFeHByLk5ldyIsIkV4cHIuQ2FsbCIsIlRva2VuVHlwZS5MZWZ0QnJhY2tldCIsIlRva2VuVHlwZS5SaWdodEJyYWNrZXQiLCJUb2tlblR5cGUuRG90IiwiRXhwci5LZXkiLCJUb2tlblR5cGUuQ29tbWEiLCJUb2tlblR5cGUuQXJyb3ciLCJUb2tlblR5cGUuRG90RG90RG90IiwiRXhwci5TcHJlYWQiLCJUb2tlblR5cGUuUmlnaHRCcmFjZSIsIlRva2VuVHlwZS5GYWxzZSIsIkV4cHIuTGl0ZXJhbCIsIlRva2VuVHlwZS5UcnVlIiwiVG9rZW5UeXBlLk51bGwiLCJUb2tlblR5cGUuVW5kZWZpbmVkIiwiVG9rZW5UeXBlLk51bWJlciIsIlRva2VuVHlwZS5TdHJpbmciLCJUb2tlblR5cGUuVGVtcGxhdGUiLCJFeHByLlRlbXBsYXRlIiwiRXhwci5BcnJvd0Z1bmN0aW9uIiwiRXhwci5Hcm91cGluZyIsIlRva2VuVHlwZS5MZWZ0QnJhY2UiLCJFeHByLkxpc3QiLCJUb2tlblR5cGUuVm9pZCIsIkV4cHIuVm9pZCIsIlRva2VuVHlwZS5EZWJ1ZyIsIkV4cHIuRGVidWciLCJLRXJyb3JDb2RlLkVYUEVDVEVEX0VYUFJFU1NJT04iLCJFeHByLkRpY3Rpb25hcnkiLCJLRXJyb3JDb2RlLklOVkFMSURfRElDVElPTkFSWV9LRVkiLCJLRXJyb3JDb2RlLlVOVEVSTUlOQVRFRF9DT01NRU5UIiwiS0Vycm9yQ29kZS5VTlRFUk1JTkFURURfU1RSSU5HIiwiS0Vycm9yQ29kZS5VTkVYUEVDVEVEX0NIQVJBQ1RFUiIsImltcG9ydGVkIiwiUGFyc2VyIiwiS0Vycm9yQ29kZS5OT1RfQV9GVU5DVElPTiIsIktFcnJvckNvZGUuSU5WQUxJRF9QUkVGSVhfUlZBTFVFIiwiS0Vycm9yQ29kZS5JTlZBTElEX1BPU1RGSVhfTFZBTFVFIiwiVG9rZW5UeXBlLk1pbnVzRXF1YWwiLCJUb2tlblR5cGUuU2xhc2giLCJUb2tlblR5cGUuU2xhc2hFcXVhbCIsIlRva2VuVHlwZS5TdGFyIiwiVG9rZW5UeXBlLlN0YXJFcXVhbCIsIlRva2VuVHlwZS5QZXJjZW50IiwiVG9rZW5UeXBlLlBlcmNlbnRFcXVhbCIsIlRva2VuVHlwZS5QbHVzIiwiVG9rZW5UeXBlLlBsdXNFcXVhbCIsIlRva2VuVHlwZS5QaXBlIiwiVG9rZW5UeXBlLkNhcmV0IiwiVG9rZW5UeXBlLkdyZWF0ZXIiLCJUb2tlblR5cGUuR3JlYXRlckVxdWFsIiwiVG9rZW5UeXBlLkxlc3MiLCJUb2tlblR5cGUuTGVzc0VxdWFsIiwiVG9rZW5UeXBlLkVxdWFsRXF1YWwiLCJUb2tlblR5cGUuRXF1YWxFcXVhbEVxdWFsIiwiVG9rZW5UeXBlLkJhbmdFcXVhbCIsIlRva2VuVHlwZS5CYW5nRXF1YWxFcXVhbCIsIlRva2VuVHlwZS5JbnN0YW5jZW9mIiwiVG9rZW5UeXBlLkluIiwiVG9rZW5UeXBlLkxlZnRTaGlmdCIsIlRva2VuVHlwZS5SaWdodFNoaWZ0IiwiS0Vycm9yQ29kZS5VTktOT1dOX0JJTkFSWV9PUEVSQVRPUiIsIktFcnJvckNvZGUuVU5LTk9XTl9VTkFSWV9PUEVSQVRPUiIsIktFcnJvckNvZGUuTk9UX0FfQ0xBU1MiLCJvYnNlcnZlIiwiRWxlbWVudCIsImF0dHJpYnV0ZXMiLCJjaGlsZHJlbiIsIktFcnJvckNvZGUuVU5FWFBFQ1RFRF9FT0YiLCJLRXJyb3JDb2RlLlVORVhQRUNURURfQ0xPU0lOR19UQUciLCJOb2RlLkRvY3R5cGUiLCJLRXJyb3JDb2RlLkVYUEVDVEVEX0NMT1NJTkdfVEFHIiwiS0Vycm9yQ29kZS5FWFBFQ1RFRF9UQUdfTkFNRSIsIktFcnJvckNvZGUuRVhQRUNURURfQ0xPU0lOR19CUkFDS0VUIiwiTm9kZS5FbGVtZW50IiwiS0Vycm9yQ29kZS5CTEFOS19BVFRSSUJVVEVfTkFNRSIsIk5vZGUuQXR0cmlidXRlIiwiTm9kZS5UZXh0IiwiY2F1c2UiLCJLRXJyb3JDb2RlLlJVTlRJTUVfRVJST1IiLCJiaW5kaW5ncyIsImVmZmVjdHMiLCJjaGVjayIsIktFcnJvckNvZGUuTUlTU0lOR19SRVFVSVJFRF9BVFRSIiwiZWxlbWVudCIsImZhaWx1cmUiLCJyZW1vdmUiLCJjb250ZW50IiwicGFyZW50IiwibWF0Y2giLCJLRXJyb3JDb2RlLk1VTFRJUExFX1NUUlVDVFVSQUxfRElSRUNUSVZFUyIsIktFcnJvckNvZGUuTUlTUExBQ0VEX0NPTkRJVElPTkFMIiwiS0Vycm9yQ29kZS5ST09UX0VMRU1FTlRfTk9UX0ZPVU5EIiwiS0Vycm9yQ29kZS5FTlRSWV9DT01QT05FTlRfTk9UX0ZPVU5EIl0sIm1hcHBpbmdzIjoiQUFXQSxJQUFJLGdCQUF1QztBQU8zQyxTQUFTLFVBQVVBLFFBQWdCO0FBQ2pDLE1BQUk7QUFBRSxXQUFPQSxrQkFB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
