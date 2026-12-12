let globalHandler = null;
function normalize(error2) {
  try {
    return error2 instanceof Error ? error2 : new Error(String(error2));
  } catch {
    return new Error("Unknown error");
  }
}
const handlers = /* @__PURE__ */ new WeakMap();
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
  if (owner && typeof WeakRef !== "undefined") {
    let pending2 = handlers.get(owner);
    if (!pending2) handlers.set(owner, pending2 = /* @__PURE__ */ new WeakMap());
    const ref = new WeakRef(owner);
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
  const lines = source.split("\n");
  const errorLine = line - 1;
  const start = Math.max(0, errorLine - 2);
  let result = "";
  for (let i = start; i < lines.length && i <= errorLine + 2; i++) {
    result += `
  ${i === errorLine ? ">" : " "} | ${lines[i]}`;
    if (i === errorLine && col > 0) result += "\n" + " ".repeat(5 + col) + "^";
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
    if (line !== void 0 && source) text2 += codeSnippet(source, line, col ?? 0);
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
      if (scope !== void 0 && this.ref instanceof Element) this.ref.setAttribute("data-k-scope", scope);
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
function native(key) {
  let get;
  return (node) => (get ?? (get = Object.getOwnPropertyDescriptor(Node.prototype, key).get)).call(node);
}
const nextSibling = /* @__PURE__ */ native("nextSibling");
const firstChild = /* @__PURE__ */ native("firstChild");
const parentNode = /* @__PURE__ */ native("parentNode");
const childNodes = /* @__PURE__ */ native("childNodes");
function trackEffect(node, stop) {
  const effects2 = node.$kasperEffects;
  if (effects2 === null) return stop();
  if (effects2) effects2.push(stop);
  else node.$kasperEffects = [stop];
}
function refreshNode(node) {
  if (node.$kasperInstance && node.$kasperRefresh) {
    refreshComponent(node.$kasperInstance, () => refreshBindings(node));
  } else refreshBindings(node);
}
function refreshBindings(node) {
  node.$kasperRefresh?.();
  node.$kasperEffects?.forEach((stop) => stop.run?.());
  refreshChildren(firstChild(node));
}
function refreshChildren(child, end) {
  while (child && child !== end) {
    const next = nextSibling(child.$kasperEnd ?? child);
    refreshNode(child);
    child = next;
  }
}
function destroyInstance(node) {
  const instance = node.$kasperInstance;
  if (!instance) return;
  delete node.$kasperInstance;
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
  const effects2 = node.$kasperEffects;
  if (effects2 === null) return;
  node.$kasperEffects = null;
  const children2 = firstChild(node) && Array.from(childNodes(node));
  destroyInstance(node);
  if (effects2) for (const stop of effects2) stop();
  if (node.$kasperRefresh) delete node.$kasperRefresh;
  if (node.$kasperEnd) delete node.$kasperEnd;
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
const controls = ["prevent", "stop", "once", "passive", "capture", "ctrl", "shift", "alt", "meta"];
function bindEvent(element2, directive, signal2, dispatch) {
  const [name, ...flags] = directive.slice(4).split(".");
  const modifiers = flags.map((m) => m.toLowerCase());
  const capture = modifiers.includes("capture");
  const keys = modifiers.filter((m) => !controls.includes(m));
  const remove2 = () => Node.prototype.removeEventListener.call(element2, name, listener, capture);
  function listener(event) {
    if (keys.length && !keys.some(
      (key) => key === event.key?.toLowerCase() || KEY_MAP[key]?.includes?.(event.key)
    )) return;
    if (modifiers.includes("ctrl") && !event.ctrlKey) return;
    if (modifiers.includes("shift") && !event.shiftKey) return;
    if (modifiers.includes("alt") && !event.altKey) return;
    if (modifiers.includes("meta") && !event.metaKey) return;
    if (modifiers.includes("once")) remove2();
    if (modifiers.includes("prevent")) event.preventDefault();
    if (modifiers.includes("stop")) event.stopPropagation();
    dispatch(event);
  }
  element2.addEventListener(name, listener, {
    capture,
    passive: modifiers.includes("passive"),
    signal: signal2
  });
  trackEffect(element2, remove2);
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
    if (key.startsWith("aria-") && value === false) value = "false";
    const absent = value == null || value === false;
    if (key === "style") {
      if (absent) value = base;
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
      value = absent || !value ? base : base + " " + value;
    }
    if (key === "checked" && element2 instanceof HTMLInputElement) element2.checked = !absent;
    if (key === "value" && (element2 instanceof HTMLInputElement || element2 instanceof HTMLTextAreaElement || element2 instanceof HTMLSelectElement)) {
      selected = absent ? "" : value;
      controlValue(element2, selected);
    }
    const text2 = value == null || value === false ? null : String(value);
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
    const ref = typeof WeakRef !== "undefined" && new WeakRef(entry);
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
    if (element2.$kasperEffects !== null && parentNode(element2)) return true;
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
  if (parent instanceof Boundary) {
    const target = parent.parent;
    if (target) Node.prototype.insertBefore.call(target, node, parent.end);
  } else if (parent) Node.prototype.appendChild.call(parent, node);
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
      const group = grouped && new Boundary(boundary, "row");
      try {
        const target = group || boundary;
        row = { scope, content: target, boundary };
        const node = render(scope, target, row);
        if (!group) row.content = node;
        mounted.set(key, row);
      } catch (error2) {
        if (group) remove(group);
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
    else if (name.startsWith("@on:")) result.events.push(attr);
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
  const token = {};
  mounts.set(container, token);
  return token;
}
function disposed(parent) {
  return parent instanceof Boundary ? parent.disposed : parent?.$kasperEffects === null;
}
function insert(parent, child, token) {
  if (disposed(parent) || token && mounts.get(parent) !== token) {
    destroyNode(child);
    return false;
  }
  append(parent, child);
  return child.$kasperEffects !== null;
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
        if (element2.$kasperInstance === instance) {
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
  scopedEffect(node, fn) {
    return effect(this.scopedRefresh(fn, node));
  }
  // Both direct keyed refreshes and effects run in their captured scope.
  // A synchronous failure during effect setup must roll back the mount.
  scopedRefresh(fn, node) {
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
    return refresh;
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
    const stop = this.scopedEffect(node, () => {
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
    trackEffect(element2, this.scopedEffect(node, () => {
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
    boundary.track(this.scopedEffect(expressions[0][1], () => {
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
    boundary.track(this.scopedEffect(each, () => {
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
      if (disposed(parent) || mount && mounts.get(parent) !== mount) break;
      const node = nodes[current++];
      if (node.type === "element") {
        const el = node;
        const directives = bindings(el).directives;
        const $let = directives["@let"];
        if ($let) {
          const scope = this.interpreter.scope = new LocalScope(this.interpreter.scope);
          if (initialScope.keyed) {
            const marker = document.createComment("let");
            marker.$kasperRefresh = this.scopedRefresh(() => {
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
      host.$kasperInstance = instance;
      if (host.$kasperEffects === null) destroyInstance(host);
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
          element2.$kasperRefresh = this.scopedRefresh(() => {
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
      for (const event of attrs.events) this.createEventListener(element2, event);
      for (const attr of attrs.plain) attr.accept(this, element2);
      for (const attr of attrs.shorthand) {
        const instance = restoreScope.get("$instance");
        const boundary = this.branch?.boundary;
        const write = attributeWriter(element2, attr.name.slice(1), instance);
        trackEffect(element2, this.scopedEffect(attr, () => {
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
        bindControl(element2, () => this.interpreter.execute(binding.value), (fn) => this.scopedEffect(binding, fn));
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
  // A pending result must not hold the event's row scope after removal.
  eventReporter(instance, attr) {
    return (error2) => handleError(bindingError(error2, instance, attr, this.mode), "event", instance);
  }
  createEventListener(element2, attr) {
    const owner = this.interpreter.scope;
    const instance = owner.get("$instance");
    bindEvent(element2, attr.name, instance?.$abortController?.signal, (event) => {
      const listenerScope = new CallbackScope(owner, { $event: event });
      const report = this.eventReporter(instance, attr);
      try {
        this.interpreter.execute(attr.value, listenerScope, false, (result) => observeResult(result, instance, report));
      } catch (error2) {
        report(error2);
      }
    });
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
  const transpiler = new Transpiler({ registry: registry || {} });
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
//# sourceMappingURL=data:application/json;charset=utf-8;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoia2FzcGVyLmpzIiwic291cmNlcyI6WyIuLi9zcmMvZXJyb3ItaGFuZGxlci50cyIsIi4uL3NyYy9hYm9ydC50cyIsIi4uL3NyYy90eXBlcy9jb2Rlcy50cyIsIi4uL3NyYy90eXBlcy9lcnJvci1jb2Rlcy50cyIsIi4uL3NyYy90eXBlcy9lcnJvci50cyIsIi4uL3NyYy9zaWduYWwudHMiLCIuLi9zcmMvcmVzb3VyY2UudHMiLCIuLi9zcmMvY29tcG9uZW50LnRzIiwiLi4vc3JjL3R5cGVzL2V4cHJlc3Npb25zLnRzIiwiLi4vc3JjL3R5cGVzL3Rva2VuLnRzIiwiLi4vc3JjL3R5cGVzL3Rva2VuLWlkcy50cyIsIi4uL3NyYy9leHByZXNzaW9uLXBhcnNlci50cyIsIi4uL3NyYy9pbnRlcnBvbGF0aW9uLnRzIiwiLi4vc3JjL3V0aWxzLnRzIiwiLi4vc3JjL3NjYW5uZXIudHMiLCIuLi9zcmMvc2NvcGUudHMiLCIuLi9zcmMvaW50ZXJwcmV0ZXIudHMiLCIuLi9zcmMvdHlwZXMvbm9kZXMudHMiLCIuLi9zcmMvdGVtcGxhdGUtcGFyc2VyLnRzIiwiLi4vc3JjL2RpYWdub3N0aWNzLnRzIiwiLi4vc3JjL2RvbS1saWZlY3ljbGUudHMiLCIuLi9zcmMvcm91dGVyLnRzIiwiLi4vc3JjL2V2ZW50cy50cyIsIi4uL3NyYy9zY2hlZHVsZXIudHMiLCIuLi9zcmMvY29udHJvbHMudHMiLCIuLi9zcmMvYXR0cmlidXRlcy50cyIsIi4uL3NyYy9sYXp5LnRzIiwiLi4vc3JjL2JvdW5kYXJ5LnRzIiwiLi4vc3JjL2tleWVkLnRzIiwiLi4vc3JjL3RlbXBsYXRlLWJpbmRpbmdzLnRzIiwiLi4vc3JjL3RyYW5zcGlsZXIudHMiLCIuLi9zcmMva2FzcGVyLnRzIiwiLi4vc3JjL2VsZW1lbnRzLnRzIl0sInNvdXJjZXNDb250ZW50IjpbIi8vLyA8cmVmZXJlbmNlIGxpYj1cImVzMjAyMS53ZWFrcmVmXCIgLz5cblxuaW1wb3J0IHR5cGUgeyBDb21wb25lbnQgfSBmcm9tIFwiLi9jb21wb25lbnRcIjtcblxuZXhwb3J0IHR5cGUgRXJyb3JQaGFzZSA9ICdyZW5kZXInIHwgJ3dhdGNoZXInIHwgJ2V2ZW50JztcblxuZXhwb3J0IHR5cGUgRXJyb3JIYW5kbGVyRm4gPSAoXG4gIGVycm9yOiBFcnJvcixcbiAgY29udGV4dDogeyBjb21wb25lbnQ/OiBhbnk7IHBoYXNlOiBFcnJvclBoYXNlIH1cbikgPT4gdm9pZDtcblxubGV0IGdsb2JhbEhhbmRsZXI6IEVycm9ySGFuZGxlckZuIHwgbnVsbCA9IG51bGw7XG5cbmV4cG9ydCBmdW5jdGlvbiBzZXRFcnJvckhhbmRsZXIoaGFuZGxlcjogRXJyb3JIYW5kbGVyRm4gfCB1bmRlZmluZWQpOiB2b2lkIHtcbiAgZ2xvYmFsSGFuZGxlciA9IGhhbmRsZXIgPz8gbnVsbDtcbn1cblxuLy8gVGhyb3duIHZhbHVlcyBtYXkgbGFjayBhIHByb3RvdHlwZSBvciB0aHJvdyBkdXJpbmcgY29udmVyc2lvbi5cbmZ1bmN0aW9uIG5vcm1hbGl6ZShlcnJvcjogdW5rbm93bikge1xuICB0cnkgeyByZXR1cm4gZXJyb3IgaW5zdGFuY2VvZiBFcnJvciA/IGVycm9yIDogbmV3IEVycm9yKFN0cmluZyhlcnJvcikpOyB9XG4gIGNhdGNoIHsgcmV0dXJuIG5ldyBFcnJvcihcIlVua25vd24gZXJyb3JcIik7IH1cbn1cblxudHlwZSBSZXBvcnQgPSAoZXJyb3I6IHVua25vd24pID0+IHZvaWQ7XG5jb25zdCBoYW5kbGVycyA9IC8qIEBfX1BVUkVfXyAqLyBuZXcgV2Vha01hcDxvYmplY3QsIFdlYWtNYXA8V2Vha1JlZjxvYmplY3Q+LCBSZXBvcnQ+PigpO1xuXG4vLyBBIHBlbmRpbmcgcHJvbWlzZSBjYW4gb3V0bGl2ZSBhbiBlbnRpcmUgYXBwLiBLZWVwIHRoZSByZXBvcnRlciBhbGl2ZSBvbmx5XG4vLyB3aGlsZSBib3RoIGl0cyBvd25lciBhbmQgdGhpcyBwYXJ0aWN1bGFyIHByb21pc2UgcmVhY3Rpb24gYXJlIHJlYWNoYWJsZS5cbmZ1bmN0aW9uIHJlamVjdChyZWY6IFdlYWtSZWY8b2JqZWN0PiwgZXJyb3I6IHVua25vd24pIHtcbiAgY29uc3Qgb3duZXIgPSByZWYuZGVyZWYoKTtcbiAgaWYgKG93bmVyKSBoYW5kbGVycy5nZXQob3duZXIpPy5nZXQocmVmKT8uKGVycm9yKTtcbn1cblxuLy8gS2VlcCBhd2FpdCBpbiBpdHMgb3duIGZyYW1lIHNvIGEgc3VzcGVuZGVkIGNvbnRpbnVhdGlvbiBjYW5ub3QgcmV0YWluIHRoZVxuLy8gb3duZXIuIE5hdGl2ZSBhc3NpbWlsYXRpb24gYWxzbyBoYW5kbGVzIHRoZW5hYmxlcyB3aXRob3V0IHJlYWRpbmcgdGhlbiB0d2ljZS5cbmFzeW5jIGZ1bmN0aW9uIHNldHRsZShyZXN1bHQ6IHVua25vd24sIHJlcG9ydDogUmVwb3J0KSB7XG4gIHRyeSB7IGF3YWl0IHJlc3VsdDsgfSBjYXRjaCAoZXJyb3IpIHsgcmVwb3J0KGVycm9yKTsgfVxufVxuXG5mdW5jdGlvbiByZW5kZXJGYWlsdXJlKG93bmVyOiBvYmplY3QgfCB1bmRlZmluZWQsIGVycm9yOiB1bmtub3duKSB7XG4gIGhhbmRsZUVycm9yKGVycm9yLCBcInJlbmRlclwiLCBvd25lcik7XG59XG5cbmV4cG9ydCBmdW5jdGlvbiBvYnNlcnZlUmVzdWx0KHJlc3VsdDogdW5rbm93biwgb3duZXI/OiBvYmplY3QsIHJlcG9ydD86IFJlcG9ydCkge1xuICBpZiAoIXJlc3VsdCB8fCAodHlwZW9mIHJlc3VsdCAhPT0gXCJvYmplY3RcIiAmJiB0eXBlb2YgcmVzdWx0ICE9PSBcImZ1bmN0aW9uXCIpKSByZXR1cm47XG4gIC8vIEF2b2lkIHNjaGVkdWxpbmcgd29yayBmb3Igc3luY2hyb25vdXMgb2JqZWN0IHJlc3VsdHMuIEZvciBhIGN1c3RvbVxuICAvLyB0aGVuYWJsZSwgcmVhZCB0aGUgbWV0aG9kIG9uY2UgYW5kIGtlZXAgb25seSBpdHMgYWRvcHRlZCBwcm9taXNlLlxuICB0cnkge1xuICAgIGlmICghKHJlc3VsdCBpbnN0YW5jZW9mIFByb21pc2UpKSB7XG4gICAgICBjb25zdCB0aGVuID0gKHJlc3VsdCBhcyBQcm9taXNlTGlrZTx1bmtub3duPikudGhlbjtcbiAgICAgIGlmICh0eXBlb2YgdGhlbiAhPT0gXCJmdW5jdGlvblwiKSByZXR1cm47XG4gICAgICByZXN1bHQgPSBQcm9taXNlLnJlc29sdmUoeyB0aGVuOiBGdW5jdGlvbi5wcm90b3R5cGUuYmluZC5jYWxsKHRoZW4sIHJlc3VsdCkgfSk7XG4gICAgfVxuICB9IGNhdGNoIChlcnJvcikge1xuICAgIHJlc3VsdCA9IFByb21pc2UucmVqZWN0KGVycm9yKTtcbiAgfVxuICByZXBvcnQgPz89IHJlbmRlckZhaWx1cmUuYmluZChudWxsLCBvd25lcik7XG4gIGlmIChvd25lciAmJiB0eXBlb2YgV2Vha1JlZiAhPT0gXCJ1bmRlZmluZWRcIikge1xuICAgIGxldCBwZW5kaW5nID0gaGFuZGxlcnMuZ2V0KG93bmVyKTtcbiAgICBpZiAoIXBlbmRpbmcpIGhhbmRsZXJzLnNldChvd25lciwgcGVuZGluZyA9IG5ldyBXZWFrTWFwKCkpO1xuICAgIGNvbnN0IHJlZiA9IG5ldyBXZWFrUmVmKG93bmVyKTtcbiAgICBwZW5kaW5nLnNldChyZWYsIHJlcG9ydCk7XG4gICAgLy8gQSBjbG9zdXJlIGhlcmUgY2FuIGNhcHR1cmUgb3duZXIgYWZ0ZXIgbWluaWZpZXIgaW5saW5pbmcuXG4gICAgcmVwb3J0ID0gcmVqZWN0LmJpbmQobnVsbCwgcmVmKTtcbiAgfVxuICB2b2lkIHNldHRsZShyZXN1bHQsIHJlcG9ydCk7XG59XG5cbmV4cG9ydCBmdW5jdGlvbiBydW5UYXNrKGluc3RhbmNlOiBDb21wb25lbnQgfCB1bmRlZmluZWQsIHRhc2s6ICgoKSA9PiB2b2lkKSB8IFwib25DaGFuZ2VzXCIgfCBcIm9uUmVuZGVyXCIgfCBcIm9uRGVzdHJveVwiKSB7XG4gIHRyeSB7XG4gICAgb2JzZXJ2ZVJlc3VsdCh0eXBlb2YgdGFzayA9PT0gXCJmdW5jdGlvblwiID8gdGFzaygpIDogaW5zdGFuY2VbdGFza10/LigpLCBpbnN0YW5jZSk7XG4gIH0gY2F0Y2ggKGVycm9yKSB7XG4gICAgaGFuZGxlRXJyb3IoZXJyb3IsIFwicmVuZGVyXCIsIGluc3RhbmNlKTtcbiAgfVxufVxuXG5leHBvcnQgZnVuY3Rpb24gaGFuZGxlRXJyb3IoZXJyb3I6IHVua25vd24sIHBoYXNlOiBFcnJvclBoYXNlLCBjb21wb25lbnQ/OiBhbnkpOiB2b2lkIHtcbiAgY29uc3QgZXJyID0gbm9ybWFsaXplKGVycm9yKTtcbiAgY29uc3QgbG9nID0gKCkgPT4ge1xuICAgIHRyeSB7IGNvbnNvbGUuZXJyb3IoYFtLYXNwZXJdIEVycm9yIGR1cmluZyAke3BoYXNlfTpgLCBlcnIpOyB9XG4gICAgY2F0Y2ggeyAvKiBhIGJyb2tlbiBsb2dnZXIgbXVzdCBub3QgaW50ZXJydXB0IG90aGVyIGFwcGxpY2F0aW9ucyAqLyB9XG4gIH07XG4gIGNvbnN0IGZhbGxiYWNrID0gKCkgPT4ge1xuICAgIHRyeSB7XG4gICAgICBjb25zdCBoYW5kbGVyID0gY29tcG9uZW50Py50cmFuc3BpbGVyPy5vbkVycm9yID8/IGdsb2JhbEhhbmRsZXI7XG4gICAgICBpZiAoaGFuZGxlcikgcmV0dXJuIG9ic2VydmVSZXN1bHQoaGFuZGxlcihlcnIsIHsgY29tcG9uZW50OiBjb21wb25lbnQsIHBoYXNlOiBwaGFzZSB9KSwgY29tcG9uZW50LCBsb2cpO1xuICAgIH0gY2F0Y2ggeyAvKiBsb2cgdGhlIG9yaWdpbmFsIGZhaWx1cmUgKi8gfVxuICAgIGxvZygpO1xuICB9O1xuICB0cnkge1xuICAgIGNvbnN0IGxvY2FsID0gY29tcG9uZW50Py5vbkVycm9yO1xuICAgIGlmICh0eXBlb2YgbG9jYWwgPT09IFwiZnVuY3Rpb25cIikgcmV0dXJuIG9ic2VydmVSZXN1bHQoUmVmbGVjdC5hcHBseShsb2NhbCwgY29tcG9uZW50LCBbZXJyLCBwaGFzZV0pLCBjb21wb25lbnQsIGZhbGxiYWNrKTtcbiAgfSBjYXRjaCB7IC8qIHRyeSB0aGUgYXBwbGljYXRpb24gaGFuZGxlciAqLyB9XG4gIGZhbGxiYWNrKCk7XG59XG4iLCIvLyBWOCBtYXkga2VlcCBldmVyeSByZWNlaXZlciBvbiB0aGUgY2FsbCBzdGFjayByZWFjaGFibGUgdmlhIHNpZ25hbC5yZWFzb24uXG4vLyBSZXNvbHZlIHRoZSBsYXp5IHN0YWNrIGJlZm9yZSBzaGFyaW5nIGEgZnJlc2ggY2FuY2VsbGF0aW9uIHdpdGggbGlzdGVuZXJzLlxuZXhwb3J0IGZ1bmN0aW9uIGFib3J0T3duZXIob3duZXI/OiBBYm9ydENvbnRyb2xsZXIpIHtcbiAgaWYgKCFvd25lcikgcmV0dXJuO1xuICBjb25zdCByZWFzb24gPSBuZXcgRE9NRXhjZXB0aW9uKFwiT3BlcmF0aW9uIGFib3J0ZWRcIiwgXCJBYm9ydEVycm9yXCIpO1xuICB0cnkgeyB2b2lkIHJlYXNvbi5zdGFjazsgfSBjYXRjaCB7IC8qIGN1c3RvbSBzdGFjayBmb3JtYXR0ZXIgKi8gfVxuICBvd25lci5hYm9ydChyZWFzb24pO1xufVxuXG5leHBvcnQgZnVuY3Rpb24gb25BYm9ydChzaWduYWw6IEFib3J0U2lnbmFsIHwgdW5kZWZpbmVkLCBzdG9wOiAoKSA9PiB2b2lkKSB7XG4gIGlmIChzaWduYWw/LmFib3J0ZWQpIHN0b3AoKTtcbiAgZWxzZSBzaWduYWw/LmFkZEV2ZW50TGlzdGVuZXIoXCJhYm9ydFwiLCBzdG9wLCB7IG9uY2U6IHRydWUgfSk7XG59XG4iLCIvLyBHZW5lcmF0ZWQgZnJvbSBlcnJvci1jb2Rlcy50cyBieSBwbnBtIGdlbmVyYXRvci5cbmV4cG9ydCBjb25zdCBST09UX0VMRU1FTlRfTk9UX0ZPVU5EID0gXCJLMDAxLTFcIjtcbmV4cG9ydCBjb25zdCBFTlRSWV9DT01QT05FTlRfTk9UX0ZPVU5EID0gXCJLMDAxLTJcIjtcbmV4cG9ydCBjb25zdCBVTlRFUk1JTkFURURfQ09NTUVOVCA9IFwiSzAwMi0xXCI7XG5leHBvcnQgY29uc3QgVU5URVJNSU5BVEVEX1NUUklORyA9IFwiSzAwMi0yXCI7XG5leHBvcnQgY29uc3QgVU5FWFBFQ1RFRF9DSEFSQUNURVIgPSBcIkswMDItM1wiO1xuZXhwb3J0IGNvbnN0IFVORVhQRUNURURfRU9GID0gXCJLMDAzLTFcIjtcbmV4cG9ydCBjb25zdCBVTkVYUEVDVEVEX0NMT1NJTkdfVEFHID0gXCJLMDAzLTJcIjtcbmV4cG9ydCBjb25zdCBFWFBFQ1RFRF9UQUdfTkFNRSA9IFwiSzAwMy0zXCI7XG5leHBvcnQgY29uc3QgRVhQRUNURURfQ0xPU0lOR19CUkFDS0VUID0gXCJLMDAzLTRcIjtcbmV4cG9ydCBjb25zdCBFWFBFQ1RFRF9DTE9TSU5HX1RBRyA9IFwiSzAwMy01XCI7XG5leHBvcnQgY29uc3QgQkxBTktfQVRUUklCVVRFX05BTUUgPSBcIkswMDMtNlwiO1xuZXhwb3J0IGNvbnN0IE1JU1BMQUNFRF9DT05ESVRJT05BTCA9IFwiSzAwMy03XCI7XG5leHBvcnQgY29uc3QgRFVQTElDQVRFX0lGID0gXCJLMDAzLThcIjtcbmV4cG9ydCBjb25zdCBNVUxUSVBMRV9TVFJVQ1RVUkFMX0RJUkVDVElWRVMgPSBcIkswMDMtOVwiO1xuZXhwb3J0IGNvbnN0IFVORVhQRUNURURfVE9LRU4gPSBcIkswMDQtMVwiO1xuZXhwb3J0IGNvbnN0IElOVkFMSURfTFZBTFVFID0gXCJLMDA0LTJcIjtcbmV4cG9ydCBjb25zdCBFWFBFQ1RFRF9FWFBSRVNTSU9OID0gXCJLMDA0LTNcIjtcbmV4cG9ydCBjb25zdCBJTlZBTElEX0RJQ1RJT05BUllfS0VZID0gXCJLMDA0LTRcIjtcbmV4cG9ydCBjb25zdCBJTlZBTElEX1BPU1RGSVhfTFZBTFVFID0gXCJLMDA1LTFcIjtcbmV4cG9ydCBjb25zdCBVTktOT1dOX0JJTkFSWV9PUEVSQVRPUiA9IFwiSzAwNS0yXCI7XG5leHBvcnQgY29uc3QgSU5WQUxJRF9QUkVGSVhfUlZBTFVFID0gXCJLMDA1LTNcIjtcbmV4cG9ydCBjb25zdCBVTktOT1dOX1VOQVJZX09QRVJBVE9SID0gXCJLMDA1LTRcIjtcbmV4cG9ydCBjb25zdCBOT1RfQV9GVU5DVElPTiA9IFwiSzAwNS01XCI7XG5leHBvcnQgY29uc3QgTk9UX0FfQ0xBU1MgPSBcIkswMDUtNlwiO1xuZXhwb3J0IGNvbnN0IENJUkNVTEFSX0NPTVBVVEVEID0gXCJLMDA2LTFcIjtcbmV4cG9ydCBjb25zdCBSVU5USU1FX0VSUk9SID0gXCJLMDA3LTFcIjtcbmV4cG9ydCBjb25zdCBNSVNTSU5HX1JFUVVJUkVEX0FUVFIgPSBcIkswMDctMlwiO1xuIiwiLy8gUHVibGljIG5hbWVzLCB2YWx1ZXMgYW5kIGVudW1lcmF0aW9uIG9yZGVyLiBSdW4gcG5wbSBnZW5lcmF0b3IgYWZ0ZXIgZWRpdGluZy5cbmV4cG9ydCBjb25zdCBLRXJyb3JDb2RlID0ge1xuICAvLyBCb290c3RyYXBcbiAgUk9PVF9FTEVNRU5UX05PVF9GT1VORDogXCJLMDAxLTFcIixcbiAgRU5UUllfQ09NUE9ORU5UX05PVF9GT1VORDogXCJLMDAxLTJcIixcbiAgLy8gU2Nhbm5lclxuICBVTlRFUk1JTkFURURfQ09NTUVOVDogXCJLMDAyLTFcIixcbiAgVU5URVJNSU5BVEVEX1NUUklORzogXCJLMDAyLTJcIixcbiAgVU5FWFBFQ1RFRF9DSEFSQUNURVI6IFwiSzAwMi0zXCIsXG4gIC8vIFRlbXBsYXRlIFBhcnNlclxuICBVTkVYUEVDVEVEX0VPRjogXCJLMDAzLTFcIixcbiAgVU5FWFBFQ1RFRF9DTE9TSU5HX1RBRzogXCJLMDAzLTJcIixcbiAgRVhQRUNURURfVEFHX05BTUU6IFwiSzAwMy0zXCIsXG4gIEVYUEVDVEVEX0NMT1NJTkdfQlJBQ0tFVDogXCJLMDAzLTRcIixcbiAgRVhQRUNURURfQ0xPU0lOR19UQUc6IFwiSzAwMy01XCIsXG4gIEJMQU5LX0FUVFJJQlVURV9OQU1FOiBcIkswMDMtNlwiLFxuICBNSVNQTEFDRURfQ09ORElUSU9OQUw6IFwiSzAwMy03XCIsXG4gIERVUExJQ0FURV9JRjogXCJLMDAzLThcIixcbiAgTVVMVElQTEVfU1RSVUNUVVJBTF9ESVJFQ1RJVkVTOiBcIkswMDMtOVwiLFxuICAvLyBFeHByZXNzaW9uIFBhcnNlclxuICBVTkVYUEVDVEVEX1RPS0VOOiBcIkswMDQtMVwiLFxuICBJTlZBTElEX0xWQUxVRTogXCJLMDA0LTJcIixcbiAgRVhQRUNURURfRVhQUkVTU0lPTjogXCJLMDA0LTNcIixcbiAgSU5WQUxJRF9ESUNUSU9OQVJZX0tFWTogXCJLMDA0LTRcIixcbiAgLy8gSW50ZXJwcmV0ZXJcbiAgSU5WQUxJRF9QT1NURklYX0xWQUxVRTogXCJLMDA1LTFcIixcbiAgVU5LTk9XTl9CSU5BUllfT1BFUkFUT1I6IFwiSzAwNS0yXCIsXG4gIElOVkFMSURfUFJFRklYX1JWQUxVRTogXCJLMDA1LTNcIixcbiAgVU5LTk9XTl9VTkFSWV9PUEVSQVRPUjogXCJLMDA1LTRcIixcbiAgTk9UX0FfRlVOQ1RJT046IFwiSzAwNS01XCIsXG4gIE5PVF9BX0NMQVNTOiBcIkswMDUtNlwiLFxuICAvLyBSZWFjdGl2aXR5XG4gIENJUkNVTEFSX0NPTVBVVEVEOiBcIkswMDYtMVwiLFxuICAvLyBSdW50aW1lXG4gIFJVTlRJTUVfRVJST1I6IFwiSzAwNy0xXCIsXG4gIE1JU1NJTkdfUkVRVUlSRURfQVRUUjogXCJLMDA3LTJcIixcbn0gYXMgY29uc3Q7XG4iLCJpbXBvcnQgdHlwZSB7IEtFcnJvckNvZGUgfSBmcm9tIFwiLi9lcnJvci1jb2Rlc1wiO1xuZXhwb3J0IHsgS0Vycm9yQ29kZSB9IGZyb20gXCIuL2Vycm9yLWNvZGVzXCI7XG5cbmV4cG9ydCB0eXBlIEtFcnJvckNvZGVUeXBlID0gKHR5cGVvZiBLRXJyb3JDb2RlKVtrZXlvZiB0eXBlb2YgS0Vycm9yQ29kZV07XG5cbmV4cG9ydCBjb25zdCBFcnJvclRlbXBsYXRlczogUmVjb3JkPEtFcnJvckNvZGVUeXBlLCAoYXJnczogYW55KSA9PiBzdHJpbmc+ID0ge1xuICBcIkswMDEtMVwiOiAoYSkgPT4gYFJvb3QgZWxlbWVudCBub3QgZm91bmQ6ICR7YS5yb290fWAsXG4gIFwiSzAwMS0yXCI6IChhKSA9PiBgRW50cnkgY29tcG9uZW50IDwke2EudGFnfT4gbm90IGZvdW5kIGluIHJlZ2lzdHJ5LmAsXG4gIFxuICBcIkswMDItMVwiOiAoKSA9PiAnVW50ZXJtaW5hdGVkIGNvbW1lbnQuIEV4cGVjdGVkIFwiKi9cIicsXG4gIFwiSzAwMi0yXCI6IChhKSA9PiBgVW50ZXJtaW5hdGVkIHN0cmluZy4gRXhwZWN0ZWQgJHthLnF1b3RlfWAsXG4gIFwiSzAwMi0zXCI6IChhKSA9PiBgVW5leHBlY3RlZCBjaGFyYWN0ZXIgJyR7YS5jaGFyfSdgLFxuXG4gIFwiSzAwMy0xXCI6IChhKSA9PiBgVW5leHBlY3RlZCBlbmQgb2YgZmlsZS4gJHthLmVvZkVycm9yfWAsXG4gIFwiSzAwMy0yXCI6ICgpID0+IFwiVW5leHBlY3RlZCBjbG9zaW5nIHRhZ1wiLFxuICBcIkswMDMtM1wiOiAoKSA9PiBcIkV4cGVjdGVkIGEgdGFnIG5hbWVcIixcbiAgXCJLMDAzLTRcIjogKCkgPT4gXCJFeHBlY3RlZCBjbG9zaW5nIHRhZyA+XCIsXG4gIFwiSzAwMy01XCI6IChhKSA9PiBgRXhwZWN0ZWQgPC8ke2EubmFtZX0+YCxcbiAgXCJLMDAzLTZcIjogKCkgPT4gXCJCbGFuayBhdHRyaWJ1dGUgbmFtZVwiLFxuICBcIkswMDMtN1wiOiAoYSkgPT4gYEAke2EubmFtZX0gbXVzdCBiZSBwcmVjZWRlZCBieSBhbiBAaWYgb3IgQGVsc2VpZiBibG9jay5gLFxuICBcIkswMDMtOFwiOiAoKSA9PiBcIlVzZSBvbmx5IG9uZSBvZiBAaWYsIEBlbHNlaWYgb3IgQGVsc2UgcGVyIGVsZW1lbnQuXCIsXG4gIFwiSzAwMy05XCI6ICgpID0+IFwiTXVsdGlwbGUgc3RydWN0dXJhbCBkaXJlY3RpdmVzLiBOZXN0IEBpZiBhbmQgQGVhY2ggdXNpbmcgPHZvaWQ+LlwiLFxuXG4gIFwiSzAwNC0xXCI6IChhKSA9PiBgJHthLm1lc3NhZ2V9LCB1bmV4cGVjdGVkIHRva2VuIFwiJHthLnRva2VufVwiYCxcbiAgXCJLMDA0LTJcIjogKCkgPT4gXCJJbnZhbGlkIGFzc2lnbm1lbnQgdGFyZ2V0LlwiLFxuICBcIkswMDQtM1wiOiAoYSkgPT4gYEV4cGVjdGVkIGV4cHJlc3Npb24sIHVuZXhwZWN0ZWQgdG9rZW4gXCIke2EudG9rZW59XCJgLFxuICBcIkswMDQtNFwiOiAoYSkgPT4gYEV4cGVjdGVkIGEgc3RyaW5nLCBudW1iZXIgb3IgaWRlbnRpZmllciBhcyBrZXksIHVuZXhwZWN0ZWQgdG9rZW4gJHthLnRva2VufWAsXG5cbiAgXCJLMDA1LTFcIjogKGEpID0+IGBJbnZhbGlkIHBvc3RmaXggdGFyZ2V0OiAke2EuZW50aXR5fWAsXG4gIFwiSzAwNS0yXCI6IChhKSA9PiBgVW5rbm93biBiaW5hcnkgb3BlcmF0b3IgJHthLm9wZXJhdG9yfWAsXG4gIFwiSzAwNS0zXCI6IChhKSA9PiBgSW52YWxpZCBwcmVmaXggdGFyZ2V0OiAke2EucmlnaHR9YCxcbiAgXCJLMDA1LTRcIjogKGEpID0+IGBVbmtub3duIHVuYXJ5IG9wZXJhdG9yICR7YS5vcGVyYXRvcn1gLFxuICBcIkswMDUtNVwiOiAoYSkgPT4gYCR7YS5jYWxsZWV9IGlzIG5vdCBhIGZ1bmN0aW9uYCxcbiAgXCJLMDA1LTZcIjogKGEpID0+IGAnJHthLmNsYXp6fScgaXMgbm90IGEgY29uc3RydWN0b3IuYCxcblxuICBcIkswMDYtMVwiOiAoKSA9PiBcIkNpcmN1bGFyIGRlcGVuZGVuY3kgZGV0ZWN0ZWQgaW4gY29tcHV0ZWQgc2lnbmFsXCIsXG5cbiAgXCJLMDA3LTFcIjogKGEpID0+IGEubWVzc2FnZSxcbiAgXCJLMDA3LTJcIjogKGEpID0+IGEubWVzc2FnZSxcbn07XG5cbmZ1bmN0aW9uIGNvZGVTbmlwcGV0KHNvdXJjZTogc3RyaW5nLCBsaW5lOiBudW1iZXIsIGNvbDogbnVtYmVyKTogc3RyaW5nIHtcbiAgY29uc3QgbGluZXMgPSBzb3VyY2Uuc3BsaXQoXCJcXG5cIik7XG4gIGNvbnN0IGVycm9yTGluZSA9IGxpbmUgLSAxO1xuICBjb25zdCBzdGFydCA9IE1hdGgubWF4KDAsIGVycm9yTGluZSAtIDIpO1xuXG4gIGxldCByZXN1bHQgPSBcIlwiO1xuICBmb3IgKGxldCBpID0gc3RhcnQ7IGkgPCBsaW5lcy5sZW5ndGggJiYgaSA8PSBlcnJvckxpbmUgKyAyOyBpKyspIHtcbiAgICByZXN1bHQgKz0gYFxcbiAgJHtpID09PSBlcnJvckxpbmUgPyBcIj5cIiA6IFwiIFwifSB8ICR7bGluZXNbaV19YDtcbiAgICBpZiAoaSA9PT0gZXJyb3JMaW5lICYmIGNvbCA+IDApIHJlc3VsdCArPSBcIlxcblwiICsgXCIgXCIucmVwZWF0KDUgKyBjb2wpICsgXCJeXCI7XG4gIH1cbiAgcmV0dXJuIHJlc3VsdDtcbn1cblxuZXhwb3J0IGludGVyZmFjZSBLYXNwZXJFcnJvck9wdGlvbnMge1xuICBsaW5lPzogbnVtYmVyO1xuICBjb2w/OiBudW1iZXI7XG4gIHRhZz86IHN0cmluZztcbiAgc291cmNlPzogc3RyaW5nO1xufVxuXG5leHBvcnQgaW50ZXJmYWNlIEthc3BlckRpYWdub3N0aWMge1xuICBjb2RlOiBLRXJyb3JDb2RlVHlwZTtcbiAgbWVzc2FnZTogc3RyaW5nO1xuICBmaWxlPzogc3RyaW5nO1xuICBsaW5lPzogbnVtYmVyO1xuICBjb2x1bW4/OiBudW1iZXI7XG4gIGNvbXBvbmVudD86IHN0cmluZztcbiAgdGFnPzogc3RyaW5nO1xuICBkaXJlY3RpdmU/OiBzdHJpbmc7XG4gIGhpbnQ/OiBzdHJpbmc7XG59XG5cbmV4cG9ydCBjbGFzcyBLYXNwZXJFcnJvciBleHRlbmRzIEVycm9yIHtcbiAgcHVibGljIGxpbmU/OiBudW1iZXI7XG4gIHB1YmxpYyBjb2w/OiBudW1iZXI7XG4gIHB1YmxpYyB0YWdOYW1lPzogc3RyaW5nO1xuICBwdWJsaWMgZmlsZT86IHN0cmluZztcbiAgcHVibGljIGNvbXBvbmVudD86IHN0cmluZztcbiAgcHVibGljIGRpcmVjdGl2ZT86IHN0cmluZztcbiAgcHVibGljIGhpbnQ/OiBzdHJpbmc7XG4gIHB1YmxpYyBjYXVzZT86IHVua25vd247XG5cbiAgY29uc3RydWN0b3IoXG4gICAgcHVibGljIGNvZGU6IEtFcnJvckNvZGVUeXBlLFxuICAgIHB1YmxpYyBhcmdzOiBhbnkgPSB7fSxcbiAgICBvcHRpb25zOiBLYXNwZXJFcnJvck9wdGlvbnMgPSB7fVxuICApIHtcbiAgICBjb25zdCB7IGxpbmUsIGNvbCwgdGFnLCBzb3VyY2UgfSA9IG9wdGlvbnM7XG5cbiAgICBjb25zdCBpc0RldiA9XG4gICAgICAoaW1wb3J0Lm1ldGEgYXMgYW55KS5lbnY/Lk1PREUgIT09IFwicHJvZHVjdGlvblwiICYmXG4gICAgICAodHlwZW9mIHByb2Nlc3MgPT09IFwidW5kZWZpbmVkXCIgfHwgcHJvY2Vzcy5lbnY/Lk5PREVfRU5WICE9PSBcInByb2R1Y3Rpb25cIik7XG5cbiAgICBjb25zdCB0ZW1wbGF0ZSA9IEVycm9yVGVtcGxhdGVzW2NvZGVdO1xuICAgIGNvbnN0IG1lc3NhZ2UgPSB0ZW1wbGF0ZVxuICAgICAgPyB0ZW1wbGF0ZShhcmdzKVxuICAgICAgOiAodHlwZW9mIGFyZ3MgPT09ICdzdHJpbmcnID8gYXJncyA6IFwiVW5rbm93biBlcnJvclwiKTtcblxuICAgIGxldCB0ZXh0ID0gYFske2NvZGV9XSAke21lc3NhZ2V9YDtcbiAgICBpZiAodGFnKSB0ZXh0ICs9IGBcXG4gIGF0IDwke3RhZ30+YDtcbiAgICBpZiAobGluZSAhPT0gdW5kZWZpbmVkICYmIHNvdXJjZSkgdGV4dCArPSBjb2RlU25pcHBldChzb3VyY2UsIGxpbmUsIGNvbCA/PyAwKTtcbiAgICBpZiAoaXNEZXYpIHRleHQgKz0gYFxcblxcblNlZTogaHR0cHM6Ly9rYXNwZXJqcy50b3AvcmVmZXJlbmNlL2Vycm9ycyMke2NvZGUudG9Mb3dlckNhc2UoKS5yZXBsYWNlKFwiLlwiLCBcIlwiKX1cXG5gO1xuICAgIHN1cGVyKHRleHQpO1xuICAgIHRoaXMubmFtZSA9IFwiS2FzcGVyRXJyb3JcIjtcbiAgICB0aGlzLmxpbmUgPSBsaW5lO1xuICAgIHRoaXMuY29sID0gY29sO1xuICAgIHRoaXMudGFnTmFtZSA9IHRhZztcbiAgfVxuXG4gIHB1YmxpYyB0b0pTT04oKTogS2FzcGVyRGlhZ25vc3RpYyB7XG4gICAgY29uc3QgeyBjb2RlLCBtZXNzYWdlLCBmaWxlLCBsaW5lLCBjb2wsIGNvbXBvbmVudCwgdGFnTmFtZSwgZGlyZWN0aXZlLCBoaW50IH0gPSB0aGlzO1xuICAgIC8vIERvIG5vdCBzZXJpYWxpemUgdXNlciBhcmd1bWVudHMsIERPTSBvYmplY3RzIG9yIGNpcmN1bGFyIGVycm9yIGNhdXNlcy5cbiAgICByZXR1cm4geyBjb2RlOiBjb2RlLCBtZXNzYWdlOiBtZXNzYWdlLCBmaWxlOiBmaWxlLCBsaW5lOiBsaW5lLCBjb2x1bW46IGNvbCxcbiAgICAgIGNvbXBvbmVudDogY29tcG9uZW50LCB0YWc6IHRhZ05hbWUsIGRpcmVjdGl2ZTogZGlyZWN0aXZlLCBoaW50OiBoaW50IH07XG4gIH1cblxuICBwdWJsaWMgd2l0aFRhZyh0YWdOYW1lOiBzdHJpbmcpOiB0aGlzIHtcbiAgICBpZiAoIXRoaXMudGFnTmFtZSkge1xuICAgICAgdGhpcy50YWdOYW1lID0gdGFnTmFtZTtcbiAgICAgIHRoaXMubWVzc2FnZSArPSBgXFxuICBhdCA8JHt0YWdOYW1lfT5gO1xuICAgIH1cbiAgICByZXR1cm4gdGhpcztcbiAgfVxufVxuIiwiaW1wb3J0IHsgb25BYm9ydCB9IGZyb20gXCIuL2Fib3J0XCI7XG5pbXBvcnQgKiBhcyBLRXJyb3JDb2RlIGZyb20gXCIuL3R5cGVzL2NvZGVzXCI7XG5pbXBvcnQgeyBLYXNwZXJFcnJvciB9IGZyb20gXCIuL3R5cGVzL2Vycm9yXCI7XG5pbXBvcnQgeyBvYnNlcnZlUmVzdWx0LCBoYW5kbGVFcnJvciB9IGZyb20gXCIuL2Vycm9yLWhhbmRsZXJcIjtcblxudHlwZSBMaXN0ZW5lciA9ICgpID0+IHZvaWQ7XG4vLyBUaGUgc2FtZSBjYWxsYWJsZSBvd25zIGl0cyByZWFkIGN1cnNvciwgZGVwZW5kZW5jaWVzIGFuZCBxdWV1ZSBlbnRyeS5cbnR5cGUgU3Vic2NyaWJlciA9IExpc3RlbmVyICYge1xuICBkZXJpdmVkPzogQ29tcHV0ZWRTaWduYWw8YW55PjtcbiAgY2F1c2U/OiBXcml0ZSB8IG51bGw7XG4gIGN1cnNvcj86IG51bWJlcjtcbiAgZGVwcz86IFNpZ25hbDxhbnk+W107XG4gIHN0b3BwZWQ/OiBib29sZWFuO1xufTtcblxuZXhwb3J0IGZ1bmN0aW9uIGlzUXVldWVkKHJ1bj86IFN1YnNjcmliZXIpIHtcbiAgcmV0dXJuIHJ1bj8uY2F1c2UgIT09IHVuZGVmaW5lZDtcbn1cblxubGV0IGFjdGl2ZUVmZmVjdDogU3Vic2NyaWJlciB8IHVuZGVmaW5lZDtcblxuLy8gQSBzdHJ1Y3R1cmFsIHJlbmRlciBtYXkgYmUgY2FuY2VsZWQuIExlYXZlIHRoZSBjdXJyZW50IGJpbmRpbmcnc1xuLy8gc3Vic2NyaXB0aW9ucyBpbnRhY3QgdW50aWwgaXQgaXMgYWN0dWFsbHkgcmVmcmVzaGVkIG9yIGRpc3Bvc2VkLlxuZXhwb3J0IGZ1bmN0aW9uIHJldGFpbkRlcGVuZGVuY2llcygpIHtcbiAgaWYgKGFjdGl2ZUVmZmVjdCkgYWN0aXZlRWZmZWN0LmN1cnNvciA9IGFjdGl2ZUVmZmVjdC5kZXBzLmxlbmd0aDtcbn1cblxuZnVuY3Rpb24gdHJpbShvYnNlcnZlcjogU3Vic2NyaWJlciwgbGVuZ3RoOiBudW1iZXIpIHtcbiAgd2hpbGUgKG9ic2VydmVyLmRlcHMubGVuZ3RoID4gbGVuZ3RoKSBvYnNlcnZlci5kZXBzLnBvcCgpIS51bnN1YnNjcmliZShvYnNlcnZlcik7XG59XG5cbmV4cG9ydCBmdW5jdGlvbiB1bnRyYWNrZWQ8VD4oZm46ICgpID0+IFQpOiBUIHtcbiAgY29uc3QgcGFyZW50ID0gYWN0aXZlRWZmZWN0O1xuICBhY3RpdmVFZmZlY3QgPSB1bmRlZmluZWQ7XG4gIHRyeSB7IHJldHVybiBmbigpOyB9IGZpbmFsbHkgeyBhY3RpdmVFZmZlY3QgPSBwYXJlbnQ7IH1cbn1cblxubGV0IGJhdGNoaW5nID0gZmFsc2U7XG5sZXQgZmx1c2hpbmcgPSBmYWxzZTtcbmNvbnN0IGNvbXB1dGVkUXVldWU6IENvbXB1dGVkU2lnbmFsPGFueT5bXSA9IFtdO1xubGV0IGdlbmVyYXRpb24gPSAxO1xubGV0IG1hcmtJbmRleCA9IDA7XG5sZXQgc2V0dGxpbmcgPSBmYWxzZTtcbmxldCBuZXN0aW5nID0gMDtcbmxldCBsaW1pdDogRXJyb3IgfCB1bmRlZmluZWQ7XG5sZXQgc2V0dGxlbWVudCA9IDA7XG4vLyBEaXJlY3QgcmVhZHMgY2FuIHRocm93IGltbWVkaWF0ZWx5LiBTdXJmYWNlIHRoZSBmaXJzdCBxdWV1ZWQgZmFpbHVyZSBhZnRlclxuLy8gYWxsIG90aGVyIHN1YnNjcmliZXJzIGhhdmUgaGFkIGEgY2hhbmNlIHRvIHJ1bi5cbmxldCBmYWlsdXJlOiB7IGVycm9yOiB1bmtub3duIH0gfCB1bmRlZmluZWQ7XG5jb25zdCBlZmZlY3RzOiBTdWJzY3JpYmVyW10gPSBbXTtcbmNvbnN0IG5vdGlmaWNhdGlvbnM6IExpc3RlbmVyW10gPSBbXTtcbi8vIFB1cmUgY29tcHV0ZWQgcHJvcGFnYXRpb24gcGFzc2VzIHRoZSBpbmNvbWluZyBsaW5rIHRocm91Z2ggdW5jaGFuZ2VkLlxuLy8gQ291bnQgZWFjaCBkZXN0aW5hdGlvbiBvbmNlIHBlciBydW4sIGtlZXBpbmcgaW5kaXZpZHVhbCBub3RpZmljYXRpb25zIGRpc3RpbmN0LlxudHlwZSBXcml0ZSA9IHsgdGFyZ2V0OiBTaWduYWw8YW55PjsgcGFyZW50OiBXcml0ZSB8IG51bGw7IHJlcGxheXM/OiBudW1iZXIgfTtcbmxldCBjYXVzZTogV3JpdGUgfCBudWxsID0gbnVsbDtcbmxldCBkZXN0aW5hdGlvbnM6IChXcml0ZSAmIHsgb3RoZXJzPzogU2V0PFNpZ25hbDxhbnk+PiB9KSB8IHVuZGVmaW5lZDtcbnR5cGUgQW5jZXN0cnkgPSBXZWFrU2V0PFdyaXRlPjtcbmxldCBydW5zOiBNYXA8U2lnbmFsPGFueT4sIG51bWJlciB8IEFuY2VzdHJ5PiB8IHVuZGVmaW5lZDtcbmxldCB3YXRjaGVyOiBXYXRjaGVyPGFueT4gfCB1bmRlZmluZWQ7XG5sZXQgYmxvY2tlZDogTWFwPFdhdGNoZXI8YW55PiwgV3JpdGU+IHwgdW5kZWZpbmVkO1xuXG5mdW5jdGlvbiBmaXJzdFdyaXRlKHRhcmdldDogU2lnbmFsPGFueT4sIGxpbms6IFdyaXRlIHwgbnVsbCwgaGlzdG9yeT86IEFuY2VzdHJ5KSB7XG4gIC8vIEEgbWlzcyBydWxlcyBvdXQgZXZlcnkgYW5jZXN0b3IgdmlzaXRlZC4gQ2FjaGUganVzdCB0aGUgbWlkcG9pbnQgc29cbiAgLy8gc2libGluZyByZWxheXMgc2hhcmUgcHJvZ3Jlc3Mgd2l0aG91dCByZXRhaW5pbmcgdGhlIGVudGlyZSBwYXRoLlxuICBsZXQgZmlyc3Q6IFdyaXRlIHwgdW5kZWZpbmVkO1xuICBsZXQgbWlkZGxlID0gbGluaywgc3RlcCA9IGZhbHNlO1xuICBmb3IgKDsgbGluayAmJiAhaGlzdG9yeT8uaGFzKGxpbmspOyBsaW5rID0gbGluay5wYXJlbnQpIHtcbiAgICBpZiAobGluay50YXJnZXQgPT09IHRhcmdldCkgZmlyc3QgPSBsaW5rO1xuICAgIGlmIChzdGVwKSBtaWRkbGUgPSBtaWRkbGUucGFyZW50O1xuICAgIHN0ZXAgPSAhc3RlcDtcbiAgfVxuICBpZiAoIWZpcnN0KSBoaXN0b3J5Py5hZGQobWlkZGxlKTtcbiAgcmV0dXJuIGZpcnN0O1xufVxuXG5mdW5jdGlvbiB0cmFjZVdyaXRlKHRhcmdldDogU2lnbmFsPGFueT4pIHtcbiAgaWYgKCFmbHVzaGluZyAmJiAhc2V0dGxpbmcpIHJldHVybiBudWxsO1xuICBjb25zdCBsaW5rOiBXcml0ZSA9IHsgdGFyZ2V0OiB0YXJnZXQsIHBhcmVudDogY2F1c2UgfTtcbiAgaWYgKCFjYXVzZSB8fCBkZXN0aW5hdGlvbnM/LnRhcmdldCA9PT0gdGFyZ2V0IHx8IGRlc3RpbmF0aW9ucz8ub3RoZXJzPy5oYXModGFyZ2V0KSkgcmV0dXJuIGxpbms7XG4gIHJ1bnMgPz89IG5ldyBNYXAoKTtcbiAgY29uc3QgaGlzdG9yeSA9IHJ1bnMuZ2V0KHRhcmdldCkgPz8gMDtcbiAgLy8gT25seSBjaGVjayBhbmNlc3RyeSBvbmNlIGEgc2lnbmFsIGlzIHdyaXR0ZW4gZnJlcXVlbnRseSBpbiB0aGlzIGZsdXNoLlxuICBpZiAodHlwZW9mIGhpc3RvcnkgPT09IFwibnVtYmVyXCIpIHtcbiAgICBydW5zLnNldCh0YXJnZXQsIGhpc3RvcnkgPCA5OSA/IGhpc3RvcnkgKyAxIDogbmV3IFdlYWtTZXQoKSk7XG4gIH0gZWxzZSB7XG4gICAgY29uc3QgZmlyc3QgPSBmaXJzdFdyaXRlKHRhcmdldCwgY2F1c2UsIGhpc3RvcnkpO1xuICAgIGlmIChmaXJzdCAmJiAoZmlyc3QucmVwbGF5cyA9IChmaXJzdC5yZXBsYXlzID8/IDApICsgMSkgPj0gMTAwKSB7XG4gICAgICBpZiAod2F0Y2hlcikgKGJsb2NrZWQgPz89IG5ldyBNYXAoKSkuc2V0KHdhdGNoZXIsIGZpcnN0KTtcbiAgICAgIHRocm93IEVycm9yKFwiUmVjdXJzaXZlIHNpZ25hbCB1cGRhdGUgbGltaXQgZXhjZWVkZWRcIik7XG4gICAgfVxuICB9XG4gIGlmICghZGVzdGluYXRpb25zKSBkZXN0aW5hdGlvbnMgPSBsaW5rO1xuICBlbHNlIChkZXN0aW5hdGlvbnMub3RoZXJzID8/PSBuZXcgU2V0KCkpLmFkZCh0YXJnZXQpO1xuICByZXR1cm4gbGluaztcbn1cblxuLy8gRHJhaW4gb25seSBkZXJpdmVkIHZhbHVlcy4gQSByZWFkIGluc2lkZSBhIGJhdGNoIG11c3Qgbm90IHJlbGVhc2UgcGVuZGluZ1xuLy8gZWZmZWN0cyBvciB3YXRjaGVycy4gSXRlcmF0aW9uIGluY2x1ZGVzIG5ldyB3b3JrIGFwcGVuZGVkIGJ5IGVhcmxpZXIgaXRlbXMuXG5mdW5jdGlvbiBzZXR0bGUodGFyZ2V0PzogQ29tcHV0ZWRTaWduYWw8YW55Pikge1xuICB3aGlsZSAobWFya0luZGV4IDwgY29tcHV0ZWRRdWV1ZS5sZW5ndGgpIGNvbXB1dGVkUXVldWVbbWFya0luZGV4KytdLm1hcmtEZXBlbmRlbnRzKCk7XG4gIC8vIEFuIGV4cGxpY2l0IHJlYWQgaW5zaWRlIGEgYmF0Y2ggc2hvdWxkIG5vdCBleHBvc2UgaW50ZXJtZWRpYXRlIHZhbHVlc1xuICAvLyBmcm9tIHVucmVsYXRlZCBicmFuY2hlcy4gV2FsayBvbmx5IHRoZSByZXF1ZXN0ZWQgaW5wdXRzLCB3aXRob3V0IHJlY3Vyc2lvbi5cbiAgbGV0IG5lZWRlZDogU2V0PENvbXB1dGVkU2lnbmFsPGFueT4+IHwgdW5kZWZpbmVkO1xuICBpZiAodGFyZ2V0KSB7XG4gICAgaWYgKHRhcmdldC5tYXJrZWQgIT09IGdlbmVyYXRpb24pIHJldHVybjtcbiAgICBuZWVkZWQgPSBuZXcgU2V0KFt0YXJnZXRdKTtcbiAgICBmb3IgKGNvbnN0IG5vZGUgb2YgbmVlZGVkKSB7XG4gICAgICBmb3IgKGNvbnN0IGlucHV0IG9mIG5vZGUucnVuLmRlcHMpIHtcbiAgICAgICAgaWYgKGlucHV0IGluc3RhbmNlb2YgQ29tcHV0ZWRTaWduYWwgJiYgaW5wdXQubWFya2VkID09PSBnZW5lcmF0aW9uKSBuZWVkZWQuYWRkKGlucHV0KTtcbiAgICAgIH1cbiAgICB9XG4gIH1cbiAgc2V0dGxpbmcgPSB0cnVlO1xuICBzZXR0bGVtZW50Kys7XG4gIGZvciAoY29uc3QgaXRlbSBvZiBjb21wdXRlZFF1ZXVlKSB7XG4gICAgaWYgKCFpdGVtLmRpcnR5IHx8IChuZWVkZWQgJiYgIW5lZWRlZC5oYXMoaXRlbSkpKSBjb250aW51ZTtcbiAgICB0cnkgeyBpdGVtLnJlZnJlc2goKTsgfSBjYXRjaCAoZXJyb3IpIHtcbiAgICAgIGZhaWx1cmUgPz89IHsgZXJyb3I6IGVycm9yIH07XG4gICAgfVxuICB9XG4gIHNldHRsaW5nID0gZmFsc2U7XG4gIGlmICghdGFyZ2V0KSB7XG4gICAgbWFya0luZGV4ID0gY29tcHV0ZWRRdWV1ZS5sZW5ndGggPSAwO1xuICAgIGdlbmVyYXRpb24rKztcbiAgfVxufVxuXG5mdW5jdGlvbiBmbHVzaCgpIHtcbiAgaWYgKGJhdGNoaW5nIHx8IGZsdXNoaW5nKSByZXR1cm47XG4gIGZsdXNoaW5nID0gdHJ1ZTtcbiAgY29uc3QgcGFyZW50ID0gYWN0aXZlRWZmZWN0O1xuICBhY3RpdmVFZmZlY3QgPSB1bmRlZmluZWQ7XG4gIGxldCBlZmZlY3RJbmRleCA9IDAsIGluZGV4ID0gMDtcbiAgdHJ5IHtcbiAgICB3aGlsZSAodHJ1ZSkge1xuICAgICAgaWYgKGNvbXB1dGVkUXVldWUubGVuZ3RoKSBzZXR0bGUoKTtcbiAgICAgIGlmIChlZmZlY3RJbmRleCA8IGVmZmVjdHMubGVuZ3RoKSB7XG4gICAgICAgIGNvbnN0IHJ1biA9IGVmZmVjdHNbZWZmZWN0SW5kZXgrK107XG4gICAgICAgIHdhdGNoZXIgPSBkZXN0aW5hdGlvbnMgPSB1bmRlZmluZWQ7XG4gICAgICAgIGNhdXNlID0gcnVuLmNhdXNlITtcbiAgICAgICAgcnVuLmNhdXNlID0gdW5kZWZpbmVkO1xuICAgICAgICB0cnkgeyBydW4oKTsgfSBjYXRjaCAoZXJyb3IpIHtcbiAgICAgICAgICBmYWlsdXJlID8/PSB7IGVycm9yOiBlcnJvciB9O1xuICAgICAgICB9XG4gICAgICB9IGVsc2UgaWYgKGluZGV4IDwgbm90aWZpY2F0aW9ucy5sZW5ndGgpIHtcbiAgICAgICAgdHJ5IHsgbm90aWZpY2F0aW9uc1tpbmRleCsrXSgpOyB9IGNhdGNoIChlcnJvcikgeyB3YXRjaGVyRXJyb3IoZXJyb3IpOyB9XG4gICAgICB9IGVsc2UgYnJlYWs7XG4gICAgfVxuICB9IGZpbmFsbHkge1xuICAgIGNhdXNlID0gbnVsbDtcbiAgICB3YXRjaGVyID0gZGVzdGluYXRpb25zID0gcnVucyA9IGJsb2NrZWQgPSB1bmRlZmluZWQ7XG4gICAgZWZmZWN0cy5sZW5ndGggPSBub3RpZmljYXRpb25zLmxlbmd0aCA9IDA7XG4gICAgYWN0aXZlRWZmZWN0ID0gcGFyZW50O1xuICAgIGZsdXNoaW5nID0gZmFsc2U7XG4gIH1cbiAgaWYgKGZhaWx1cmUpIHtcbiAgICBjb25zdCB7IGVycm9yIH0gPSBmYWlsdXJlO1xuICAgIGZhaWx1cmUgPSB1bmRlZmluZWQ7XG4gICAgdGhyb3cgZXJyb3I7XG4gIH1cbn1cblxuZnVuY3Rpb24gd2F0Y2hlckVycm9yKGVycm9yOiB1bmtub3duKSB7XG4gIGhhbmRsZUVycm9yKGVycm9yLCBcIndhdGNoZXJcIik7XG59XG5cbnR5cGUgV2F0Y2hlcjxUPiA9IChuZXdWYWx1ZTogVCwgb2xkVmFsdWU6IFQpID0+IHZvaWQ7XG5cbmV4cG9ydCBpbnRlcmZhY2UgU2lnbmFsT3B0aW9ucyB7XG4gIHNpZ25hbD86IEFib3J0U2lnbmFsO1xufVxuXG5leHBvcnQgY2xhc3MgU2lnbmFsPFQ+IHtcbiAgcHJvdGVjdGVkIF92YWx1ZTogVDtcbiAgcHJpdmF0ZSBzdWJzY3JpYmVyczogTWFwPFN1YnNjcmliZXIsIG51bWJlcj4gfCB1bmRlZmluZWQgPSB1bmRlZmluZWQ7XG4gIHByaXZhdGUgd2F0Y2hlcnM/OiBTZXQ8V2F0Y2hlcjxUPj47XG5cbiAgY29uc3RydWN0b3IoaW5pdGlhbFZhbHVlOiBUKSB7XG4gICAgdGhpcy5fdmFsdWUgPSBpbml0aWFsVmFsdWU7XG4gIH1cblxuICBwcm90ZWN0ZWQgdHJhY2soKSB7XG4gICAgY29uc3Qgb2JzZXJ2ZXIgPSBhY3RpdmVFZmZlY3Q7XG4gICAgaWYgKCFvYnNlcnZlciB8fCBvYnNlcnZlci5zdG9wcGVkKSByZXR1cm47XG4gICAgLy8gTW9zdCBydW5zIHJlYWQgdGhlIHNhbWUgc2lnbmFscyBpbiBvcmRlci4gS2VlcCB0aGF0IHByZWZpeCBzdWJzY3JpYmVkXG4gICAgLy8gYW5kIG9ubHkgcmVwbGFjZSB0aGUgdGFpbCB3aGVuIGEgYnJhbmNoIGNoYW5nZXMuXG4gICAgaWYgKG9ic2VydmVyLmRlcHNbb2JzZXJ2ZXIuY3Vyc29yXSAhPT0gdGhpcykge1xuICAgICAgY29uc3QgaW5kZXggPSB0aGlzLnN1YnNjcmliZXJzPy5nZXQob2JzZXJ2ZXIpO1xuICAgICAgaWYgKGluZGV4ICE9PSB1bmRlZmluZWQgJiYgaW5kZXggPCBvYnNlcnZlci5jdXJzb3IpIHJldHVybjtcbiAgICAgIC8vIEEgc2luZ2xlIGRlcGVuZGVuY3kgaXMgY29tbW9uLiBTdGFydCB3aXRoIG9uZSBzbG90IGFuZCByZXVzZSB0aGVcbiAgICAgIC8vIHNhbWUgYXJyYXkgd2hlbiBsYXRlciBydW5zIGNoYW5nZSB0aGUgZmlyc3QgZGVwZW5kZW5jeS5cbiAgICAgIGlmICghb2JzZXJ2ZXIuZGVwcy5sZW5ndGgpIG9ic2VydmVyLmRlcHMgPSBbdGhpc107XG4gICAgICBlbHNlIHtcbiAgICAgICAgdHJpbShvYnNlcnZlciwgb2JzZXJ2ZXIuY3Vyc29yKTtcbiAgICAgICAgb2JzZXJ2ZXIuZGVwcy5wdXNoKHRoaXMpO1xuICAgICAgfVxuICAgICAgKHRoaXMuc3Vic2NyaWJlcnMgPz89IG5ldyBNYXAoKSkuc2V0KG9ic2VydmVyLCBvYnNlcnZlci5jdXJzb3IpO1xuICAgIH1cbiAgICBvYnNlcnZlci5jdXJzb3IrKztcbiAgfVxuXG4gIGdldCB2YWx1ZSgpOiBUIHtcbiAgICB0aGlzLnRyYWNrKCk7XG4gICAgcmV0dXJuIHRoaXMuX3ZhbHVlO1xuICB9XG5cbiAgcHJvdGVjdGVkIG5vdGlmeShtYXJrT25seSA9IGZhbHNlLCBzb3VyY2UgPSBjYXVzZSkge1xuICAgIGlmICghdGhpcy5zdWJzY3JpYmVycykgcmV0dXJuO1xuICAgIGZvciAoY29uc3QgW3N1YiwgaW5kZXhdIG9mIHRoaXMuc3Vic2NyaWJlcnMpIHtcbiAgICAgIC8vIER1cmluZyBldmFsdWF0aW9uIG9ubHkgdGhlIGFscmVhZHktcmVhZCBwcmVmaXggaXMgbGl2ZS4gVGhpcyBhbHNvXG4gICAgICAvLyBhcHBsaWVzIHdoZW4gYSBuZXN0ZWQgb2JzZXJ2ZXIgaXMgcnVubmluZyBvbiBiZWhhbGYgb2YgaXRzIHBhcmVudC5cbiAgICAgIGlmIChpbmRleCA+PSBzdWIuY3Vyc29yKSBjb250aW51ZTtcbiAgICAgIGNvbnN0IGl0ZW0gPSBzdWIuZGVyaXZlZDtcbiAgICAgIGlmIChpdGVtKSB7XG4gICAgICAgIGlmIChtYXJrT25seSA/IGl0ZW0ubWFya2VkID09PSBnZW5lcmF0aW9uIDogaXRlbS5kaXJ0eSkgY29udGludWU7XG4gICAgICAgIGlmICghbWFya09ubHkpIHtcbiAgICAgICAgICBpdGVtLmRpcnR5ID0gdHJ1ZTtcbiAgICAgICAgICBpdGVtLmNhdXNlID0gc291cmNlO1xuICAgICAgICB9XG4gICAgICAgIGl0ZW0ubWFya2VkID0gZ2VuZXJhdGlvbjtcbiAgICAgICAgY29tcHV0ZWRRdWV1ZS5wdXNoKGl0ZW0pO1xuICAgICAgfSBlbHNlIGlmICghbWFya09ubHkgJiYgc3ViLmNhdXNlID09PSB1bmRlZmluZWQpIHtcbiAgICAgICAgc3ViLmNhdXNlID0gc291cmNlO1xuICAgICAgICBlZmZlY3RzLnB1c2goc3ViKTtcbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICBzZXQgdmFsdWUobmV3VmFsdWU6IFQpIHtcbiAgICBpZiAodGhpcy5fdmFsdWUgIT09IG5ld1ZhbHVlKSB7XG4gICAgICBpZiAoIXRoaXMuc3Vic2NyaWJlcnMgJiYgIXRoaXMud2F0Y2hlcnMpIHtcbiAgICAgICAgdGhpcy5fdmFsdWUgPSBuZXdWYWx1ZTtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuICAgICAgbGV0IHNvdXJjZSA9IGNhdXNlO1xuICAgICAgaWYgKHRoaXMud3JpdGFibGUpIHtcbiAgICAgICAgaWYgKGFjdGl2ZUVmZmVjdD8uZGVyaXZlZCAmJiAodGhpcy5zdWJzY3JpYmVycz8uZ2V0KGFjdGl2ZUVmZmVjdCkgPz8gSW5maW5pdHkpIDwgYWN0aXZlRWZmZWN0LmN1cnNvcikge1xuICAgICAgICAgIHRocm93IG5ldyBLYXNwZXJFcnJvcihLRXJyb3JDb2RlLkNJUkNVTEFSX0NPTVBVVEVEKTtcbiAgICAgICAgfVxuICAgICAgICBzb3VyY2UgPSB0cmFjZVdyaXRlKHRoaXMpO1xuICAgICAgICBpZiAoIXNvdXJjZSAmJiB0aGlzLndhdGNoZXJzKSBzb3VyY2UgPSB7IHRhcmdldDogdGhpcywgcGFyZW50OiBudWxsIH07XG4gICAgICB9XG4gICAgICBjb25zdCBvbGRWYWx1ZSA9IHRoaXMuX3ZhbHVlO1xuICAgICAgdGhpcy5fdmFsdWUgPSBuZXdWYWx1ZTtcbiAgICAgIHRoaXMubm90aWZ5KGZhbHNlLCBzb3VyY2UpO1xuICAgICAgaWYgKHRoaXMud2F0Y2hlcnMpIGZvciAoY29uc3QgZm4gb2YgdGhpcy53YXRjaGVycykge1xuICAgICAgICBub3RpZmljYXRpb25zLnB1c2goKCkgPT4ge1xuICAgICAgICAgIGlmICghdGhpcy53YXRjaGVycz8uaGFzKGZuKSkgcmV0dXJuO1xuICAgICAgICAgIGNvbnN0IGxvb3AgPSBibG9ja2VkPy5nZXQoZm4pO1xuICAgICAgICAgIGlmIChsb29wICYmIGZpcnN0V3JpdGUobG9vcC50YXJnZXQsIHNvdXJjZSkgPT09IGxvb3ApIHJldHVybjtcbiAgICAgICAgICB3YXRjaGVyID0gZm47XG4gICAgICAgICAgZGVzdGluYXRpb25zID0gdW5kZWZpbmVkO1xuICAgICAgICAgIGNhdXNlID0gc291cmNlO1xuICAgICAgICAgIGZuKG5ld1ZhbHVlLCBvbGRWYWx1ZSk7XG4gICAgICAgIH0pO1xuICAgICAgfVxuICAgICAgZmx1c2goKTtcbiAgICB9XG4gIH1cblxuICBvbkNoYW5nZShmbjogV2F0Y2hlcjxUPiwgb3B0aW9ucz86IFNpZ25hbE9wdGlvbnMpOiAoKSA9PiB2b2lkIHtcbiAgICBsZXQgYWJvcnQgPSBvcHRpb25zPy5zaWduYWw7XG4gICAgLy8gUmV0YWluaW5nIGEgc3RvcHBlZCBoYW5kbGUgbXVzdCBub3QgcGluIHRoZSBzaWduYWwgb3IgY2FsbGJhY2suXG4gICAgLy8gZXNsaW50LWRpc2FibGUtbmV4dC1saW5lIEB0eXBlc2NyaXB0LWVzbGludC9uby10aGlzLWFsaWFzIC0tIGNsZWFyIHRoZSByZWZlcmVuY2Ugb24gc3RvcFxuICAgIGxldCBzb3VyY2U6IHRoaXMgfCB1bmRlZmluZWQgPSB0aGlzO1xuICAgIGNvbnN0IHdhdGNoOiBXYXRjaGVyPFQ+ID0gKHZhbHVlLCBvbGQpID0+IG9ic2VydmVSZXN1bHQoZm4odmFsdWUsIG9sZCksIHVuZGVmaW5lZCwgd2F0Y2hlckVycm9yKTtcbiAgICAodGhpcy53YXRjaGVycyA/Pz0gbmV3IFNldCgpKS5hZGQod2F0Y2gpO1xuICAgIGNvbnN0IHN0b3AgPSAoKSA9PiB7XG4gICAgICBpZiAoIXNvdXJjZSkgcmV0dXJuO1xuICAgICAgc291cmNlLndhdGNoZXJzIS5kZWxldGUod2F0Y2gpO1xuICAgICAgaWYgKCFzb3VyY2Uud2F0Y2hlcnMhLnNpemUpIHNvdXJjZS53YXRjaGVycyA9IHVuZGVmaW5lZDtcbiAgICAgIGFib3J0Py5yZW1vdmVFdmVudExpc3RlbmVyKFwiYWJvcnRcIiwgc3RvcCk7XG4gICAgICBzb3VyY2UgPSBmbiA9IGFib3J0ID0gdW5kZWZpbmVkO1xuICAgIH07XG4gICAgb25BYm9ydChhYm9ydCwgc3RvcCk7XG4gICAgcmV0dXJuIHN0b3A7XG4gIH1cblxuICB1bnN1YnNjcmliZShmbjogTGlzdGVuZXIpIHtcbiAgICBpZiAodGhpcy5zdWJzY3JpYmVycz8uZGVsZXRlKGZuKSAmJiAhdGhpcy5zdWJzY3JpYmVycy5zaXplKSB0aGlzLnN1YnNjcmliZXJzID0gdW5kZWZpbmVkO1xuICB9XG5cbiAgZ2V0IHdyaXRhYmxlKCk6IGJvb2xlYW4geyByZXR1cm4gdHJ1ZTsgfVxuICB0b1N0cmluZygpIHsgcmV0dXJuIFN0cmluZyh0aGlzLnZhbHVlKTsgfVxuICBwZWVrKCkgeyByZXR1cm4gdGhpcy5fdmFsdWU7IH1cbn1cblxuY2xhc3MgQ29tcHV0ZWRTaWduYWw8VD4gZXh0ZW5kcyBTaWduYWw8VD4ge1xuICBnZXQgd3JpdGFibGUoKTogYm9vbGVhbiB7IHJldHVybiBmYWxzZTsgfVxuICBydW46IFN1YnNjcmliZXI7XG4gIG1hcmtlZCA9IDA7XG4gIGRpcnR5ID0gZmFsc2U7XG4gIGNhdXNlOiBXcml0ZSB8IG51bGwgPSBudWxsO1xuICBwcml2YXRlIGNvbXB1dGluZyA9IGZhbHNlO1xuICBwcml2YXRlIGZhaWx1cmU/OiB7IGVycm9yOiB1bmtub3duOyBwYXNzOiBudW1iZXIgfTtcblxuICBjb25zdHJ1Y3RvcihmbjogKCkgPT4gVCwgb3B0aW9ucz86IFNpZ25hbE9wdGlvbnMpIHtcbiAgICBzdXBlcih1bmRlZmluZWQgYXMgVCk7XG4gICAgb2JzZXJ2ZSgoKSA9PiB7XG4gICAgICB0aGlzLmNvbXB1dGluZyA9IHRydWU7XG4gICAgICB0cnkge1xuICAgICAgICBjb25zdCBuZXh0ID0gZm4oKTtcbiAgICAgICAgaWYgKGxpbWl0KSB0aHJvdyBsaW1pdDtcbiAgICAgICAgLy8gQSBmYWlsZWQgcmVhZCBjYW4gcmVjb3ZlciB0byBpdHMgcHJldmlvdXMgdmFsdWUuIFJldHJ5IGRlcGVuZGVudHNcbiAgICAgICAgLy8gd2l0aG91dCBmYWJyaWNhdGluZyBhIHZhbHVlIGNoYW5nZSBmb3Igd2F0Y2hlcnMuXG4gICAgICAgIGlmICh0aGlzLmZhaWx1cmUgJiYgbmV4dCA9PT0gdGhpcy5fdmFsdWUpIHRoaXMubm90aWZ5KCk7XG4gICAgICAgIHRoaXMuZmFpbHVyZSA9IHVuZGVmaW5lZDtcbiAgICAgICAgc3VwZXIudmFsdWUgPSBuZXh0O1xuICAgICAgfSBjYXRjaCAoZXJyb3IpIHtcbiAgICAgICAgaWYgKGxpbWl0KSB7XG4gICAgICAgICAgdGhpcy5mYWlsdXJlID0geyBlcnJvcjogbGltaXQsIHBhc3M6IC0xIH07XG4gICAgICAgICAgdGhyb3cgbGltaXQ7XG4gICAgICAgIH1cbiAgICAgICAgLy8gUmVmcmVzaCBlcnJvciBjb25zdW1lcnMgb25jZSBwZXIgcGFzcywgZXZlbiBvbiBjb25zZWN1dGl2ZSBmYWlsdXJlcy5cbiAgICAgICAgaWYgKHRoaXMuZmFpbHVyZT8ucGFzcyAhPT0gc2V0dGxlbWVudCkgdGhpcy5ub3RpZnkoKTtcbiAgICAgICAgdGhpcy5mYWlsdXJlID0geyBlcnJvcjogZXJyb3IsIHBhc3M6IHNldHRsZW1lbnQgfTtcbiAgICAgICAgdGhyb3cgZXJyb3I7XG4gICAgICB9IGZpbmFsbHkge1xuICAgICAgICB0aGlzLmNvbXB1dGluZyA9IGZhbHNlO1xuICAgICAgfVxuICAgIH0sIG9wdGlvbnM/LnNpZ25hbCwgdGhpcyk7XG4gIH1cblxuICBtYXJrRGVwZW5kZW50cygpIHtcbiAgICB0aGlzLm5vdGlmeSh0cnVlKTtcbiAgfVxuXG4gIC8vIFdhbGsgcG90ZW50aWFsbHkgc3RhbGUgaW5wdXRzIHdpdGhvdXQgdXNpbmcgdGhlIEphdmFTY3JpcHQgY2FsbCBzdGFjay5cbiAgLy8gQXMgc29vbiBhcyBhbiBpbnB1dCBjaGFuZ2VzLCBydW4gdGhlIGNhbGxiYWNrLiBJdHMgbmV3IGJyYW5jaCBkZWNpZGVzXG4gIC8vIHdoaWNoIGVkZ2VzIGFyZSBzdGlsbCBsaXZlIGFuZCB3aGV0aGVyIHRoZXJlIGlzIGEgcmVhbCBjeWNsZS5cbiAgcHJpdmF0ZSB2YWxpZGF0ZSgpIHtcbiAgICBjb25zdCBwYXRoID0gW3sgbm9kZTogdGhpcyBhcyBDb21wdXRlZFNpZ25hbDxhbnk+LCBpbmRleDogMCB9XTtcbiAgICB3aGlsZSAocGF0aC5sZW5ndGgpIHtcbiAgICAgIGNvbnN0IGZyYW1lID0gcGF0aFtwYXRoLmxlbmd0aCAtIDFdO1xuICAgICAgY29uc3Qgbm9kZSA9IGZyYW1lLm5vZGU7XG4gICAgICBpZiAoIW5vZGUuZGlydHkgJiYgZnJhbWUuaW5kZXggPCBub2RlLnJ1bi5kZXBzLmxlbmd0aCkge1xuICAgICAgICBjb25zdCBpbnB1dCA9IG5vZGUucnVuLmRlcHNbZnJhbWUuaW5kZXgrK107XG4gICAgICAgIGlmIChpbnB1dCBpbnN0YW5jZW9mIENvbXB1dGVkU2lnbmFsKSB7XG4gICAgICAgICAgaWYgKGlucHV0LmNvbXB1dGluZykgbm9kZS5kaXJ0eSA9IHRydWU7XG4gICAgICAgICAgZWxzZSBpZiAoaW5wdXQubWFya2VkID09PSBnZW5lcmF0aW9uKSB7XG4gICAgICAgICAgICBpbnB1dC5tYXJrZWQgPSAwO1xuICAgICAgICAgICAgcGF0aC5wdXNoKHsgbm9kZTogaW5wdXQsIGluZGV4OiAwIH0pO1xuICAgICAgICAgIH1cbiAgICAgICAgfVxuICAgICAgICBjb250aW51ZTtcbiAgICAgIH1cbiAgICAgIHBhdGgucG9wKCk7XG4gICAgICBpZiAocGF0aC5sZW5ndGggJiYgbm9kZS5kaXJ0eSkge1xuICAgICAgICAvLyBUaGUgZGVwZW5kZW50IG1heSBjYXRjaCBhbmQgcmVjb3ZlciBmcm9tIHRoaXMgZmFpbGVkIHJlYWQuXG4gICAgICAgIHRyeSB7IG5vZGUucmVmcmVzaCgpOyB9IGNhdGNoIHsgcGF0aFtwYXRoLmxlbmd0aCAtIDFdLm5vZGUuZGlydHkgPSB0cnVlOyB9XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgcmVmcmVzaCgpIHtcbiAgICBpZiAoIXRoaXMuZGlydHkpIHtcbiAgICAgIHRoaXMubWFya2VkID0gMDtcbiAgICAgIHRoaXMudmFsaWRhdGUoKTtcbiAgICAgIGlmICghdGhpcy5kaXJ0eSkgcmV0dXJuO1xuICAgIH1cbiAgICBpZiAodGhpcy5jb21wdXRpbmcpIHRocm93IG5ldyBLYXNwZXJFcnJvcihLRXJyb3JDb2RlLkNJUkNVTEFSX0NPTVBVVEVEKTtcbiAgICAvLyBOZXcgYnJhbmNoZXMgY2FuIG9ubHkgYmUgZGlzY292ZXJlZCBpbnNpZGUgdXNlciBjYWxsYmFja3MuIEtlZXAgdGhlXG4gICAgLy8gbmV4dCBub2RlIHF1ZXVlZCBpZiBhIG5lc3RlZCBwdWxsIGFwcHJvYWNoZXMgbmF0aXZlIHN0YWNrIGxpbWl0cy5cbiAgICBpZiAobmVzdGluZyA+PSA1MTIpIHtcbiAgICAgIGNvbnN0IGVycm9yID0gbGltaXQgPSBFcnJvcihcIk5lc3RlZCBjb21wdXRlZCByZWFkIGxpbWl0IGV4Y2VlZGVkXCIpO1xuICAgICAgLy8gUmV0cnkgZmFpbGVkIHJlYWRlcnMgZXZlbiBpZiB0aGlzIGlucHV0IHNldHRsZXMgdG8gdGhlIHNhbWUgdmFsdWUuXG4gICAgICB0aGlzLmZhaWx1cmUgPSB7IGVycm9yOiBlcnJvciwgcGFzczogLTEgfTtcbiAgICAgIHRocm93IGVycm9yO1xuICAgIH1cbiAgICB0aGlzLm1hcmtlZCA9IDA7XG4gICAgdGhpcy5kaXJ0eSA9IGZhbHNlO1xuICAgIGNvbnN0IHByZXZpb3VzID0gY2F1c2UsIHByZXZpb3VzV2F0Y2hlciA9IHdhdGNoZXI7XG4gICAgY29uc3QgcHJldmlvdXNEZXN0aW5hdGlvbnMgPSBkZXN0aW5hdGlvbnM7XG4gICAgd2F0Y2hlciA9IGRlc3RpbmF0aW9ucyA9IHVuZGVmaW5lZDtcbiAgICBjYXVzZSA9IHRoaXMuY2F1c2U7XG4gICAgdGhpcy5jYXVzZSA9IG51bGw7XG4gICAgbmVzdGluZysrO1xuICAgIHRyeSB7XG4gICAgICB0aGlzLnJ1bigpO1xuICAgIH0gZmluYWxseSB7XG4gICAgICBuZXN0aW5nLS07XG4gICAgICBpZiAoIW5lc3RpbmcpIGxpbWl0ID0gdW5kZWZpbmVkO1xuICAgICAgY2F1c2UgPSBwcmV2aW91cztcbiAgICAgIHdhdGNoZXIgPSBwcmV2aW91c1dhdGNoZXI7XG4gICAgICBkZXN0aW5hdGlvbnMgPSBwcmV2aW91c0Rlc3RpbmF0aW9ucztcbiAgICB9XG4gIH1cblxuICBwZWVrKCk6IFQge1xuICAgIGlmICh0aGlzLmNvbXB1dGluZykgdGhyb3cgbmV3IEthc3BlckVycm9yKEtFcnJvckNvZGUuQ0lSQ1VMQVJfQ09NUFVURUQpO1xuICAgIGlmIChjb21wdXRlZFF1ZXVlLmxlbmd0aCkge1xuICAgICAgaWYgKCFzZXR0bGluZykgc2V0dGxlKHRoaXMpO1xuICAgICAgZWxzZSBpZiAodGhpcy5tYXJrZWQgPT09IGdlbmVyYXRpb24pIHRoaXMucmVmcmVzaCgpO1xuICAgIH1cbiAgICBpZiAodGhpcy5mYWlsdXJlKSB7XG4gICAgICBpZiAobmVzdGluZyAmJiB0aGlzLmZhaWx1cmUucGFzcyA8IDApIGxpbWl0ID0gdGhpcy5mYWlsdXJlLmVycm9yIGFzIEVycm9yO1xuICAgICAgdGhyb3cgdGhpcy5mYWlsdXJlLmVycm9yO1xuICAgIH1cbiAgICByZXR1cm4gdGhpcy5fdmFsdWU7XG4gIH1cblxuICBnZXQgdmFsdWUoKTogVCB7XG4gICAgLy8gVHJhY2sgYWZ0ZXIgcHVsbGluZywgaW5jbHVkaW5nIGZhaWxlZCByZWFkcyB0aGF0IG1heSBsYXRlciByZWNvdmVyLlxuICAgIHRyeSB7IHJldHVybiB0aGlzLnBlZWsoKTsgfSBmaW5hbGx5IHsgdGhpcy50cmFjaygpOyB9XG4gIH1cblxuICBzZXQgdmFsdWUoX3Y6IFQpIHtcbiAgICAvLyBDb21wdXRlZCBzaWduYWxzIGFyZSByZWFkLW9ubHkgZnJvbSBvdXRzaWRlXG4gIH1cbn1cblxuZXhwb3J0IGZ1bmN0aW9uIGVmZmVjdChmbjogTGlzdGVuZXIsIG9wdGlvbnM/OiBTaWduYWxPcHRpb25zKTogKCkgPT4gdm9pZCB7XG4gIHJldHVybiBvYnNlcnZlKGZuLCBvcHRpb25zPy5zaWduYWwpO1xufVxuXG5leHBvcnQgZnVuY3Rpb24gb2JzZXJ2ZShmbjogTGlzdGVuZXIsIGFib3J0PzogQWJvcnRTaWduYWwsIGRlcml2ZWQ/OiBDb21wdXRlZFNpZ25hbDxhbnk+KSB7XG4gIGxldCBydW5uaW5nID0gZmFsc2U7XG4gIGNvbnN0IG9ic2VydmVyOiBTdWJzY3JpYmVyID0gKCkgPT4ge1xuICAgIC8vIEEga2V5ZWQgcmVmcmVzaCBtYXkgcmVxdWVzdCBhIGJpbmRpbmcgYWxyZWFkeSBxdWV1ZWQgYnkgYSBuZXcgcHJvcC5cbiAgICBpZiAob2JzZXJ2ZXIuc3RvcHBlZCB8fCBpc1F1ZXVlZChvYnNlcnZlcikpIHJldHVybjtcbiAgICBpZiAocnVubmluZykgdGhyb3cgRXJyb3IoXCJSZWN1cnNpdmUgZWZmZWN0XCIpO1xuICAgIG9ic2VydmVyLmN1cnNvciA9IDA7XG4gICAgcnVubmluZyA9IHRydWU7XG4gICAgY29uc3QgcGFyZW50ID0gYWN0aXZlRWZmZWN0O1xuICAgIGFjdGl2ZUVmZmVjdCA9IG9ic2VydmVyO1xuICAgIHRyeSB7XG4gICAgICBjb25zdCByZXN1bHQ6IHVua25vd24gPSBmbigpO1xuICAgICAgaWYgKHJlc3VsdCkge1xuICAgICAgICAvLyBBIHJldHVybmVkIHRoZW5hYmxlJ3MgZ2V0dGVycyBhcmUgbm90IHBhcnQgb2YgdGhlIGVmZmVjdC5cbiAgICAgICAgYWN0aXZlRWZmZWN0ID0gdW5kZWZpbmVkO1xuICAgICAgICBvYnNlcnZlUmVzdWx0KHJlc3VsdCwgdW5kZWZpbmVkLCB3YXRjaGVyRXJyb3IpO1xuICAgICAgfVxuICAgIH0gZmluYWxseSB7XG4gICAgICBydW5uaW5nID0gZmFsc2U7XG4gICAgICBhY3RpdmVFZmZlY3QgPSBwYXJlbnQ7XG4gICAgICB0cmltKG9ic2VydmVyLCBvYnNlcnZlci5jdXJzb3IpO1xuICAgIH1cbiAgfTtcbiAgb2JzZXJ2ZXIuZGVwcyA9IFtdO1xuICBvYnNlcnZlci5kZXJpdmVkID0gZGVyaXZlZDtcbiAgaWYgKGRlcml2ZWQpIGRlcml2ZWQucnVuID0gb2JzZXJ2ZXI7XG4gIGNvbnN0IHN0b3AgPSAoKSA9PiB7XG4gICAgb2JzZXJ2ZXIuc3RvcHBlZCA9IHRydWU7XG4gICAgLy8gQSByZXRhaW5lZCBjb21wdXRlZCBvciBkaXNwb3NlciBtdXN0IHJlbGVhc2UgdGhlIG93bmVyJ3MgY2FsbGJhY2suXG4gICAgZm4gPSB1bmRlZmluZWQ7XG4gICAgdHJpbShvYnNlcnZlciwgMCk7XG4gICAgYWJvcnQ/LnJlbW92ZUV2ZW50TGlzdGVuZXIoXCJhYm9ydFwiLCBzdG9wKTtcbiAgICBhYm9ydCA9IHVuZGVmaW5lZDtcbiAgfTtcbiAgc3RvcC5ydW4gPSBvYnNlcnZlcjtcbiAgb25BYm9ydChhYm9ydCwgc3RvcCk7XG4gIHRyeSB7XG4gICAgb2JzZXJ2ZXIoKTtcbiAgfSBjYXRjaCAoZXJyb3IpIHtcbiAgICAvLyBBIGZhaWxlZCBmaXJzdCBydW4gbmV2ZXIgcmV0dXJucyBpdHMgZGlzcG9zZXIgdG8gdGhlIGNhbGxlci5cbiAgICBzdG9wKCk7XG4gICAgdGhyb3cgZXJyb3I7XG4gIH1cbiAgcmV0dXJuIHN0b3A7XG59XG5cbmV4cG9ydCBmdW5jdGlvbiBzaWduYWw8VD4oaW5pdGlhbFZhbHVlOiBUKTogU2lnbmFsPFQ+IHtcbiAgcmV0dXJuIG5ldyBTaWduYWwoaW5pdGlhbFZhbHVlKTtcbn1cblxuLyoqXG4gKiBGdW5jdGlvbmFsIGFsaWFzIGZvciBTaWduYWwub25DaGFuZ2UoKVxuICovXG5leHBvcnQgZnVuY3Rpb24gd2F0Y2g8VD4oc2lnOiBTaWduYWw8VD4sIGZuOiBXYXRjaGVyPFQ+LCBvcHRpb25zPzogU2lnbmFsT3B0aW9ucyk6ICgpID0+IHZvaWQge1xuICByZXR1cm4gc2lnLm9uQ2hhbmdlKGZuLCBvcHRpb25zKTtcbn1cblxuZXhwb3J0IGZ1bmN0aW9uIGJhdGNoKGZuOiAoKSA9PiB2b2lkKTogdm9pZCB7XG4gIGlmIChiYXRjaGluZykge1xuICAgIGZuKCk7XG4gICAgcmV0dXJuO1xuICB9XG4gIGJhdGNoaW5nID0gdHJ1ZTtcbiAgdHJ5IHtcbiAgICBmbigpO1xuICB9IGZpbmFsbHkge1xuICAgIGJhdGNoaW5nID0gZmFsc2U7XG4gICAgZmx1c2goKTtcbiAgfVxufVxuXG5leHBvcnQgZnVuY3Rpb24gY29tcHV0ZWQ8VD4oZm46ICgpID0+IFQsIG9wdGlvbnM/OiBTaWduYWxPcHRpb25zKTogU2lnbmFsPFQ+IHtcbiAgcmV0dXJuIG5ldyBDb21wdXRlZFNpZ25hbChmbiwgb3B0aW9ucyk7XG59XG4iLCJpbXBvcnQgeyBhYm9ydE93bmVyLCBvbkFib3J0IH0gZnJvbSBcIi4vYWJvcnRcIjtcbmltcG9ydCB0eXBlIHsgQ29tcG9uZW50IH0gZnJvbSBcIi4vY29tcG9uZW50XCI7XG5pbXBvcnQgeyBoYW5kbGVFcnJvciB9IGZyb20gXCIuL2Vycm9yLWhhbmRsZXJcIjtcbmltcG9ydCB7IG9ic2VydmUsIHNpZ25hbCwgU2lnbmFsT3B0aW9ucywgdW50cmFja2VkIH0gZnJvbSBcIi4vc2lnbmFsXCI7XG5cbnR5cGUgUmVzdWx0PFQ+ID0geyB2YWx1ZTogVCB9IHwgeyBlcnJvcjogdW5rbm93biB9O1xuXG4vLyBBIHByb21pc2UgY2FuIG91dGxpdmUgZXZlcnkgY29tcG9uZW50IHRoYXQgdXNlZCBpdC4gR2l2ZSBpdCBvbmx5IGFcbi8vIGRldGFjaGFibGUgY2FsbGJhY2ssIG5ldmVyIGEgY2xvc3VyZSBvdmVyIHRoZSBsb2FkZXIgb3IgcHJldmlvdXMgdmFsdWUuXG5jbGFzcyBSZXF1ZXN0PFQ+IHtcbiAgY29udHJvbGxlciA9IG5ldyBBYm9ydENvbnRyb2xsZXIoKTtcbiAgY29tbWl0PzogKHJlc3VsdDogUmVzdWx0PFQ+KSA9PiB2b2lkO1xuXG4gIGFib3J0KCkge1xuICAgIHRoaXMuY29tbWl0ID0gdW5kZWZpbmVkO1xuICAgIGFib3J0T3duZXIodGhpcy5jb250cm9sbGVyKTtcbiAgICB0aGlzLmNvbnRyb2xsZXIgPSB1bmRlZmluZWQ7XG4gIH1cblxuICBhc3luYyBsaXN0ZW4ocHJvbWlzZTogUHJvbWlzZUxpa2U8VD4gfCBUKSB7XG4gICAgbGV0IHJlc3VsdDogUmVzdWx0PFQ+O1xuICAgIHRyeSB7IHJlc3VsdCA9IHsgdmFsdWU6IGF3YWl0IHByb21pc2UgfTsgfVxuICAgIGNhdGNoIChlcnJvcikgeyByZXN1bHQgPSB7IGVycm9yOiBlcnJvciB9OyB9XG4gICAgdGhpcy5jb21taXQ/LihyZXN1bHQpO1xuICAgIHRoaXMuY29tbWl0ID0gdW5kZWZpbmVkO1xuICB9XG59XG5cbi8qKiBEZXBlbmRlbmNpZXMgcmVhZCBzeW5jaHJvbm91c2x5IGJ5IGxvYWQgcmVzdGFydCB0aGUgcmVxdWVzdC4gKi9cbmV4cG9ydCBmdW5jdGlvbiByZXNvdXJjZTxUPihsb2FkOiAoYWJvcnQ6IEFib3J0U2lnbmFsKSA9PiBQcm9taXNlTGlrZTxUPiB8IFQsIG9wdGlvbnM/OiBTaWduYWxPcHRpb25zKSB7XG4gIHJldHVybiBjcmVhdGVSZXNvdXJjZShsb2FkLCBvcHRpb25zKTtcbn1cblxuZXhwb3J0IGZ1bmN0aW9uIGNyZWF0ZVJlc291cmNlPFQ+KFxuICBsb2FkOiAoYWJvcnQ6IEFib3J0U2lnbmFsKSA9PiBQcm9taXNlTGlrZTxUPiB8IFQsIG9wdGlvbnM/OiBTaWduYWxPcHRpb25zLCBvd25lcj86IENvbXBvbmVudFxuKSB7XG4gIGxldCBhYm9ydCA9IG9wdGlvbnM/LnNpZ25hbDtcbiAgY29uc3QgcmV2aXNpb24gPSBzaWduYWwoMCk7XG4gIGxldCBkaXNwb3NlZCA9IGZhbHNlO1xuICBjb25zdCBzdGF0ZSA9IHNpZ25hbDx7IHZhbHVlPzogVDsgbG9hZGluZzogYm9vbGVhbjsgZXJyb3I/OiB1bmtub3duIH0+KHsgbG9hZGluZzogZmFsc2UgfSk7XG4gIGxldCBjdXJyZW50OiBSZXF1ZXN0PFQ+IHwgdW5kZWZpbmVkO1xuICBjb25zdCBwdWJsaXNoID0gKG5leHQ6IHR5cGVvZiBzdGF0ZS52YWx1ZSkgPT4ge1xuICAgIHRyeSB7IHN0YXRlLnZhbHVlID0gbmV4dDsgfSBjYXRjaCAoZXJyb3IpIHtcbiAgICAgIC8vIEFuIG9ic2VydmVyIGZhaWx1cmUgc2hvdWxkIG5vdCB0dXJuIGEgc3VjY2Vzc2Z1bCBsb2FkIGludG8gYSBmYWlsdXJlLlxuICAgICAgaGFuZGxlRXJyb3IoZXJyb3IsIFwid2F0Y2hlclwiLCBvd25lcik7XG4gICAgfVxuICB9O1xuICBjb25zdCBjYW5jZWwgPSAoKSA9PiB1bnRyYWNrZWQoKCkgPT4ge1xuICAgIGNvbnN0IHJlcXVlc3QgPSBjdXJyZW50O1xuICAgIHJlcXVlc3Q/LmFib3J0KCk7XG4gICAgaWYgKHJlcXVlc3QgPT09IGN1cnJlbnQgJiYgc3RhdGUucGVlaygpLmxvYWRpbmcpIHB1Ymxpc2goeyB2YWx1ZTogc3RhdGUucGVlaygpLnZhbHVlLCBsb2FkaW5nOiBmYWxzZSB9KTtcbiAgfSk7XG4gIGNvbnN0IHN0b3AgPSBvYnNlcnZlKCgpID0+IHtcbiAgICB2b2lkIHJldmlzaW9uLnZhbHVlO1xuICAgIGNvbnN0IHByaW9yID0gY3VycmVudDtcbiAgICAvLyBEdXJpbmcgYWJvcnQgY2FsbGJhY2tzIGNhbmNlbCgpIHN0aWxsIHJlZmVycyB0byB0aGUgb2xkIHJlcXVlc3QuIElmXG4gICAgLy8gaXQgYWJvcnRlZCB0aGUgcmVwbGFjZW1lbnQsIGxvYWQgd291bGQgbmV2ZXIgcmUtcmVhZCBpdHMgZGVwZW5kZW5jaWVzLlxuICAgIGlmIChwcmlvcikgdW50cmFja2VkKCgpID0+IHByaW9yLmFib3J0KCkpO1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuO1xuICAgIGNvbnN0IHJlcXVlc3QgPSBjdXJyZW50ID0gbmV3IFJlcXVlc3Q8VD4oKTtcbiAgICBjb25zdCBwcmV2aW91cyA9IHN0YXRlLnBlZWsoKS52YWx1ZTtcbiAgICBwdWJsaXNoKHsgdmFsdWU6IHByZXZpb3VzLCBsb2FkaW5nOiB0cnVlIH0pO1xuICAgIGlmICghcmVxdWVzdC5jb250cm9sbGVyKSByZXR1cm47XG4gICAgcmVxdWVzdC5jb21taXQgPSByZXN1bHQgPT4gcHVibGlzaCh7IHZhbHVlOiBwcmV2aW91cywgLi4ucmVzdWx0LCBsb2FkaW5nOiBmYWxzZSB9KTtcbiAgICB0cnkge1xuICAgICAgdm9pZCByZXF1ZXN0Lmxpc3Rlbihsb2FkKHJlcXVlc3QuY29udHJvbGxlci5zaWduYWwpKTtcbiAgICB9IGNhdGNoIChlcnJvcikge1xuICAgICAgcmVxdWVzdC5jb21taXQ/Lih7IGVycm9yOiBlcnJvciB9KTtcbiAgICB9XG4gIH0sIGFib3J0KTtcbiAgY29uc3QgZGlzcG9zZSA9ICgpID0+IHtcbiAgICBkaXNwb3NlZCA9IHRydWU7XG4gICAgYWJvcnQ/LnJlbW92ZUV2ZW50TGlzdGVuZXIoXCJhYm9ydFwiLCBkaXNwb3NlKTtcbiAgICBzdG9wKCk7XG4gICAgY2FuY2VsKCk7XG4gICAgLy8gQSByZXRhaW5lZCByZXF1ZXN0IGhhbmRsZSBzaG91bGQgcmVsZWFzZSBpdHMgbG9hZGVyIGFuZCBvd25lciB0b28uXG4gICAgbG9hZCA9IG93bmVyID0gYWJvcnQgPSB1bmRlZmluZWQ7XG4gIH07XG4gIG9uQWJvcnQoYWJvcnQsIGRpc3Bvc2UpO1xuICBjb25zdCByZWZldGNoID0gKCkgPT4geyByZXZpc2lvbi52YWx1ZSA9IHJldmlzaW9uLnBlZWsoKSArIDE7IH07XG4gIHJldHVybiB7XG4gICAgZ2V0IHZhbHVlKCkgeyByZXR1cm4gc3RhdGUudmFsdWUudmFsdWU7IH0sXG4gICAgZ2V0IGxvYWRpbmcoKSB7IHJldHVybiBzdGF0ZS52YWx1ZS5sb2FkaW5nOyB9LFxuICAgIGdldCBlcnJvcigpIHsgcmV0dXJuIHN0YXRlLnZhbHVlLmVycm9yOyB9LFxuICAgIGNhbmNlbDogY2FuY2VsLCByZWZldGNoOiByZWZldGNoLCByZXRyeTogcmVmZXRjaCwgZGlzcG9zZTogZGlzcG9zZSxcbiAgfTtcbn1cbiIsImltcG9ydCB7IG9ic2VydmVSZXN1bHQsIGhhbmRsZUVycm9yIH0gZnJvbSBcIi4vZXJyb3ItaGFuZGxlclwiO1xuaW1wb3J0IHsgY3JlYXRlUmVzb3VyY2UgfSBmcm9tIFwiLi9yZXNvdXJjZVwiO1xuaW1wb3J0IHsgYmF0Y2gsIHNpZ25hbCwgU2lnbmFsLCBlZmZlY3QgYXMgcmF3RWZmZWN0LCBjb21wdXRlZCBhcyByYXdDb21wdXRlZCwgdW50cmFja2VkIH0gZnJvbSBcIi4vc2lnbmFsXCI7XG5pbXBvcnQgeyBUcmFuc3BpbGVyIH0gZnJvbSBcIi4vdHJhbnNwaWxlclwiO1xuaW1wb3J0IHsgS05vZGUgfSBmcm9tIFwiLi90eXBlcy9ub2Rlc1wiO1xuXG50eXBlIFdhdGNoZXI8VD4gPSAobmV3VmFsdWU6IFQsIG9sZFZhbHVlOiBUKSA9PiB2b2lkO1xuXG5mdW5jdGlvbiByZXBvcnRXYXRjaGVyKG93bmVyOiBDb21wb25lbnQsIGVycm9yOiB1bmtub3duKSB7XG4gIHVudHJhY2tlZCgoKSA9PiBoYW5kbGVFcnJvcihlcnJvciwgXCJ3YXRjaGVyXCIsIG93bmVyKSk7XG59XG5cbi8vIFNoYXJlZCBzaWduYWxzIGNhbiBiZSB3cml0dGVuIGJ5IGFub3RoZXIgYXBwbGljYXRpb24uIFJlcG9ydCBmYWlsdXJlcyB0b1xuLy8gdGhlIG9ic2VydmVyJ3Mgb3duZXIsIGluY2x1ZGluZyByZWplY3Rpb25zIGFmdGVyIHRoZSBpbml0aWF0aW5nIGV2ZW50IGVuZHMuXG5mdW5jdGlvbiBvd25lZENhbGxiYWNrPEFyZ3MgZXh0ZW5kcyB1bmtub3duW10+KG93bmVyOiBDb21wb25lbnQsIGZuOiAoLi4uYXJnczogQXJncykgPT4gdW5rbm93bikge1xuICBjb25zdCByZXBvcnQgPSByZXBvcnRXYXRjaGVyLmJpbmQobnVsbCwgb3duZXIpO1xuICByZXR1cm4gKC4uLmFyZ3M6IEFyZ3MpID0+IHtcbiAgICB0cnkge1xuICAgICAgY29uc3QgcmVzdWx0ID0gZm4oLi4uYXJncyk7XG4gICAgICBpZiAocmVzdWx0KSB1bnRyYWNrZWQoKCkgPT4gb2JzZXJ2ZVJlc3VsdChyZXN1bHQsIG93bmVyLCByZXBvcnQpKTtcbiAgICB9IGNhdGNoIChlcnJvcikge1xuICAgICAgYmluZGluZ0ZhaWxlZChlcnJvcik7XG4gICAgICByZXBvcnQoZXJyb3IpO1xuICAgIH1cbiAgfTtcbn1cblxuLy8gTW9zdCBwcm9wcyBhcmUgc25hcHNob3RzLiBPbmx5IHJldXNlZCBob3N0cyB3aXRoIGNvbXBvbmVudC1vd25lZFxuLy8gb2JzZXJ2ZXJzIG5lZWQgdG8gdHJhY2sgcmVwbGFjZW1lbnQgb2YgaW5kaXZpZHVhbCBhcmd1bWVudCB2YWx1ZXMuXG5leHBvcnQgY29uc3Qga2V5ZWRBcmdzID0gLyogQF9fUFVSRV9fICovIG5ldyBXZWFrU2V0PG9iamVjdD4oKTtcbmZ1bmN0aW9uIGxpZmV0aW1lKG93bmVyOiBDb21wb25lbnQpIHtcbiAgY29uc3QgYXJncyA9IG93bmVyLmFyZ3M7XG4gIGlmIChrZXllZEFyZ3MuZGVsZXRlKGFyZ3MpKSB7XG4gICAgZm9yIChjb25zdCBrZXkgb2YgT2JqZWN0LmtleXMoYXJncykpIHtcbiAgICAgIGNvbnN0IHNsb3QgPSBzaWduYWwoYXJnc1trZXldKTtcbiAgICAgIE9iamVjdC5kZWZpbmVQcm9wZXJ0eShhcmdzLCBrZXksIHtcbiAgICAgICAgZ2V0OiAoKSA9PiBzbG90LnZhbHVlLFxuICAgICAgICBzZXQ6IHZhbHVlID0+IHsgc2xvdC52YWx1ZSA9IHZhbHVlOyB9LFxuICAgICAgfSk7XG4gICAgfVxuICB9XG4gIHJldHVybiBvd25lci4kYWJvcnRDb250cm9sbGVyO1xufVxuXG4vLyBBIGtleWVkIHN1YnRyZWUgc2hhcmVzIG9uZSBzaWduYWwgYmF0Y2ggc28gZm9yd2FyZGVkIHByb3BzIGFuZCBjb21wdXRlZFxuLy8gcGFyZW50cyBzZXR0bGUgdG9nZXRoZXIuIE9ubHkgdW5oYW5kbGVkIGVycm9ycyBuZWVkIGEgZmluYWwgb3duZXIgbG9va3VwLlxubGV0IGZhaWx1cmVzOiBNYXA8dW5rbm93biwgQ29tcG9uZW50IHwgbnVsbD4gfCB1bmRlZmluZWQ7XG5cbmV4cG9ydCBmdW5jdGlvbiBiaW5kaW5nRmFpbGVkKGVycm9yOiB1bmtub3duKSB7XG4gIGZhaWx1cmVzPy5zZXQoZXJyb3IsIG51bGwpO1xufVxuXG5leHBvcnQgZnVuY3Rpb24gcmVmcmVzaENvbXBvbmVudChvd25lcjogQ29tcG9uZW50LCByZWZyZXNoOiAoKSA9PiB2b2lkKSB7XG4gIGlmIChmYWlsdXJlcykgcmV0dXJuIHJlZnJlc2goKTtcbiAgZmFpbHVyZXMgPSBuZXcgTWFwKCk7XG4gIHRyeSB7IGJhdGNoKHJlZnJlc2gpOyB9XG4gIGNhdGNoIChlcnJvcikge1xuICAgIGNvbnN0IHNvdXJjZSA9IGZhaWx1cmVzLmdldChlcnJvcik7XG4gICAgaWYgKHNvdXJjZSAhPT0gbnVsbCkgaGFuZGxlRXJyb3IoZXJyb3IsIFwicmVuZGVyXCIsIHNvdXJjZSA/PyBvd25lcik7XG4gIH0gZmluYWxseSB7XG4gICAgZmFpbHVyZXMgPSB1bmRlZmluZWQ7XG4gIH1cbn1cblxuaW50ZXJmYWNlIENvbXBvbmVudEFyZ3M8VEFyZ3MgZXh0ZW5kcyBSZWNvcmQ8c3RyaW5nLCBhbnk+ID0gUmVjb3JkPHN0cmluZywgYW55Pj4ge1xuICBhcmdzOiBUQXJncztcbiAgJGFib3J0Q29udHJvbGxlcj86IEFib3J0Q29udHJvbGxlcjtcbiAgcmVmPzogTm9kZTtcbiAgdHJhbnNwaWxlcj86IFRyYW5zcGlsZXI7XG59XG5cbmV4cG9ydCBjbGFzcyBDb21wb25lbnQ8VEFyZ3MgZXh0ZW5kcyBSZWNvcmQ8c3RyaW5nLCBhbnk+ID0gUmVjb3JkPHN0cmluZywgYW55Pj4ge1xuICBzdGF0aWMgdGVtcGxhdGU/OiBzdHJpbmc7XG4gIGFyZ3M6IFRBcmdzO1xuICByZWY/OiBOb2RlO1xuICB0cmFuc3BpbGVyPzogVHJhbnNwaWxlcjtcbiAgJGFib3J0Q29udHJvbGxlcjogQWJvcnRDb250cm9sbGVyO1xuICAkcmVuZGVyPzogKCkgPT4gdm9pZDtcblxuICBjb25zdHJ1Y3Rvcihwcm9wcz86IENvbXBvbmVudEFyZ3M8VEFyZ3M+KSB7XG4gICAgdGhpcy4kYWJvcnRDb250cm9sbGVyID0gcHJvcHM/LiRhYm9ydENvbnRyb2xsZXIgPz8gbmV3IEFib3J0Q29udHJvbGxlcigpO1xuICAgIHRoaXMuYXJncyA9IHByb3BzPy5hcmdzID8/IHt9IGFzIFRBcmdzO1xuICAgIGlmIChwcm9wcz8ucmVmKSB7XG4gICAgICB0aGlzLnJlZiA9IHByb3BzLnJlZjtcbiAgICAgIGNvbnN0IHNjb3BlID0gKHRoaXMuY29uc3RydWN0b3IgYXMgYW55KS4kc2NvcGU7XG4gICAgICBpZiAoc2NvcGUgIT09IHVuZGVmaW5lZCAmJiB0aGlzLnJlZiBpbnN0YW5jZW9mIEVsZW1lbnQpIHRoaXMucmVmLnNldEF0dHJpYnV0ZShcImRhdGEtay1zY29wZVwiLCBzY29wZSk7XG4gICAgfVxuICAgIGlmIChwcm9wcz8udHJhbnNwaWxlcikge1xuICAgICAgdGhpcy50cmFuc3BpbGVyID0gcHJvcHMudHJhbnNwaWxlcjtcbiAgICB9XG4gIH1cblxuICAvKipcbiAgICogQ3JlYXRlcyBhIHJlYWN0aXZlIGVmZmVjdCB0aWVkIHRvIHRoZSBjb21wb25lbnQncyBsaWZlY3ljbGUuXG4gICAqIFJ1bnMgaW1tZWRpYXRlbHkgYW5kIHJlLXJ1bnMgd2hlbiBhbnkgc2lnbmFsIGRlcGVuZGVuY3kgY2hhbmdlcy5cbiAgICovXG4gIGVmZmVjdChmbjogKCkgPT4gdm9pZCk6IHZvaWQge1xuICAgIHJhd0VmZmVjdChvd25lZENhbGxiYWNrKHRoaXMsIGZuKSwgbGlmZXRpbWUodGhpcykpO1xuICB9XG5cbiAgLyoqXG4gICAqIFdhdGNoZXMgYSBzcGVjaWZpYyBzaWduYWwgZm9yIGNoYW5nZXMuXG4gICAqIERvZXMgTk9UIHJ1biBpbW1lZGlhdGVseS5cbiAgICovXG4gIHdhdGNoPFQ+KHNpZzogU2lnbmFsPFQ+LCBmbjogV2F0Y2hlcjxUPik6IHZvaWQge1xuICAgIHNpZy5vbkNoYW5nZShvd25lZENhbGxiYWNrKHRoaXMsIGZuKSwgeyBzaWduYWw6IHRoaXMuJGFib3J0Q29udHJvbGxlci5zaWduYWwgfSk7XG4gIH1cblxuICAvKipcbiAgICogQ3JlYXRlcyBhIGNvbXB1dGVkIHNpZ25hbCB0aWVkIHRvIHRoZSBjb21wb25lbnQncyBsaWZlY3ljbGUuXG4gICAqIFRoZSBpbnRlcm5hbCBlZmZlY3QgaXMgYXV0b21hdGljYWxseSBjbGVhbmVkIHVwIHdoZW4gdGhlIGNvbXBvbmVudCBpcyBkZXN0cm95ZWQuXG4gICAqL1xuICBjb21wdXRlZDxUPihmbjogKCkgPT4gVCk6IFNpZ25hbDxUPiB7XG4gICAgcmV0dXJuIHJhd0NvbXB1dGVkKCgpID0+IHtcbiAgICAgIHRyeSB7IHJldHVybiBmbigpOyB9XG4gICAgICBjYXRjaCAoZXJyb3IpIHtcbiAgICAgICAgaWYgKGZhaWx1cmVzICYmICFmYWlsdXJlcy5oYXMoZXJyb3IpKSBmYWlsdXJlcy5zZXQoZXJyb3IsIHRoaXMpO1xuICAgICAgICB0aHJvdyBlcnJvcjtcbiAgICAgIH1cbiAgICB9LCBsaWZldGltZSh0aGlzKSk7XG4gIH1cblxuICByZXNvdXJjZTxUPihsb2FkOiAoYWJvcnQ6IEFib3J0U2lnbmFsKSA9PiBQcm9taXNlTGlrZTxUPiB8IFQpIHtcbiAgICByZXR1cm4gY3JlYXRlUmVzb3VyY2UobG9hZCwgbGlmZXRpbWUodGhpcyksIHRoaXMpO1xuICB9XG5cbiAgb25Nb3VudCgpIHsgfVxuICBvblJlbmRlcigpIHsgfVxuICBvbkNoYW5nZXMoKSB7IH1cbiAgb25EZXN0cm95KCkgeyB9XG4gIG9uRXJyb3I/KGVycm9yOiBFcnJvciwgcGhhc2U6IHN0cmluZyk6IHZvaWQ7XG5cbiAgcmVuZGVyKCkge1xuICAgIHRoaXMuJHJlbmRlcj8uKCk7XG4gIH1cbn1cblxuZXhwb3J0IHR5cGUgS2FzcGVyRW50aXR5ID0gQ29tcG9uZW50IHwgUmVjb3JkPHN0cmluZywgYW55PiB8IG51bGwgfCB1bmRlZmluZWQ7XG5cbmV4cG9ydCB0eXBlIENvbXBvbmVudENsYXNzID0geyBuZXcoYXJncz86IENvbXBvbmVudEFyZ3M8YW55Pik6IENvbXBvbmVudCB9O1xuZXhwb3J0IGludGVyZmFjZSBDb21wb25lbnRSZWdpc3RyeSB7XG4gIFt0YWdOYW1lOiBzdHJpbmddOiB7XG4gICAgY29tcG9uZW50OiBDb21wb25lbnRDbGFzcyB8ICgoKSA9PiBQcm9taXNlPENvbXBvbmVudENsYXNzPik7XG4gICAgbm9kZXM/OiBLTm9kZVtdO1xuICAgIGxhenk/OiBib29sZWFuO1xuICAgIGZhbGxiYWNrPzogQ29tcG9uZW50Q2xhc3M7XG4gIH07XG59XG4iLCJpbXBvcnQgeyBUb2tlbiwgVG9rZW5UeXBlIH0gZnJvbSAnLi90b2tlbic7XG5cbmV4cG9ydCBhYnN0cmFjdCBjbGFzcyBFeHByIHtcbiAgcHVibGljIHJlc3VsdDogYW55O1xuICBwdWJsaWMgbGluZTogbnVtYmVyO1xuICAvLyB0c2xpbnQ6ZGlzYWJsZS1uZXh0LWxpbmVcbiAgY29uc3RydWN0b3IoKSB7IH1cbiAgcHVibGljIGFic3RyYWN0IGFjY2VwdDxSPih2aXNpdG9yOiBFeHByVmlzaXRvcjxSPik6IFI7XG59XG5cbi8vIHRzbGludDpkaXNhYmxlLW5leHQtbGluZVxuZXhwb3J0IGludGVyZmFjZSBFeHByVmlzaXRvcjxSPiB7XG4gICAgdmlzaXRBcnJvd0Z1bmN0aW9uRXhwcihleHByOiBBcnJvd0Z1bmN0aW9uKTogUjtcbiAgICB2aXNpdEFzc2lnbkV4cHIoZXhwcjogQXNzaWduKTogUjtcbiAgICB2aXNpdEJpbmFyeUV4cHIoZXhwcjogQmluYXJ5KTogUjtcbiAgICB2aXNpdENhbGxFeHByKGV4cHI6IENhbGwpOiBSO1xuICAgIHZpc2l0RGVidWdFeHByKGV4cHI6IERlYnVnKTogUjtcbiAgICB2aXNpdERpY3Rpb25hcnlFeHByKGV4cHI6IERpY3Rpb25hcnkpOiBSO1xuICAgIHZpc2l0RWFjaEV4cHIoZXhwcjogRWFjaCk6IFI7XG4gICAgdmlzaXRHZXRFeHByKGV4cHI6IEdldCk6IFI7XG4gICAgdmlzaXRHcm91cGluZ0V4cHIoZXhwcjogR3JvdXBpbmcpOiBSO1xuICAgIHZpc2l0S2V5RXhwcihleHByOiBLZXkpOiBSO1xuICAgIHZpc2l0TG9naWNhbEV4cHIoZXhwcjogTG9naWNhbCk6IFI7XG4gICAgdmlzaXRMaXN0RXhwcihleHByOiBMaXN0KTogUjtcbiAgICB2aXNpdExpdGVyYWxFeHByKGV4cHI6IExpdGVyYWwpOiBSO1xuICAgIHZpc2l0TmV3RXhwcihleHByOiBOZXcpOiBSO1xuICAgIHZpc2l0TnVsbENvYWxlc2NpbmdFeHByKGV4cHI6IE51bGxDb2FsZXNjaW5nKTogUjtcbiAgICB2aXNpdFBvc3RmaXhFeHByKGV4cHI6IFBvc3RmaXgpOiBSO1xuICAgIHZpc2l0U2V0RXhwcihleHByOiBTZXQpOiBSO1xuICAgIHZpc2l0UGlwZWxpbmVFeHByKGV4cHI6IFBpcGVsaW5lKTogUjtcbiAgICB2aXNpdFNwcmVhZEV4cHIoZXhwcjogU3ByZWFkKTogUjtcbiAgICB2aXNpdFRlbXBsYXRlRXhwcihleHByOiBUZW1wbGF0ZSk6IFI7XG4gICAgdmlzaXRUZXJuYXJ5RXhwcihleHByOiBUZXJuYXJ5KTogUjtcbiAgICB2aXNpdFR5cGVvZkV4cHIoZXhwcjogVHlwZW9mKTogUjtcbiAgICB2aXNpdFVuYXJ5RXhwcihleHByOiBVbmFyeSk6IFI7XG4gICAgdmlzaXRWYXJpYWJsZUV4cHIoZXhwcjogVmFyaWFibGUpOiBSO1xuICAgIHZpc2l0Vm9pZEV4cHIoZXhwcjogVm9pZCk6IFI7XG59XG5cbmV4cG9ydCBjbGFzcyBBcnJvd0Z1bmN0aW9uIGV4dGVuZHMgRXhwciB7XG4gICAgcHVibGljIHBhcmFtczogVG9rZW5bXTtcbiAgICBwdWJsaWMgYm9keTogRXhwcjtcblxuICAgIGNvbnN0cnVjdG9yKHBhcmFtczogVG9rZW5bXSwgYm9keTogRXhwciwgbGluZTogbnVtYmVyKSB7XG4gICAgICAgIHN1cGVyKCk7XG4gICAgICAgIHRoaXMucGFyYW1zID0gcGFyYW1zO1xuICAgICAgICB0aGlzLmJvZHkgPSBib2R5O1xuICAgICAgICB0aGlzLmxpbmUgPSBsaW5lO1xuICAgIH1cblxuICBwdWJsaWMgYWNjZXB0PFI+KHZpc2l0b3I6IEV4cHJWaXNpdG9yPFI+KTogUiB7XG4gICAgICByZXR1cm4gdmlzaXRvci52aXNpdEFycm93RnVuY3Rpb25FeHByKHRoaXMpO1xuICB9XG5cbiAgcHVibGljIHRvU3RyaW5nKCk6IHN0cmluZyB7XG4gICAgICByZXR1cm4gJ0V4cHIuQXJyb3dGdW5jdGlvbic7XG4gIH1cbn1cblxuZXhwb3J0IGNsYXNzIEFzc2lnbiBleHRlbmRzIEV4cHIge1xuICAgIHB1YmxpYyBuYW1lOiBUb2tlbjtcbiAgICBwdWJsaWMgdmFsdWU6IEV4cHI7XG5cbiAgICBjb25zdHJ1Y3RvcihuYW1lOiBUb2tlbiwgdmFsdWU6IEV4cHIsIGxpbmU6IG51bWJlcikge1xuICAgICAgICBzdXBlcigpO1xuICAgICAgICB0aGlzLm5hbWUgPSBuYW1lO1xuICAgICAgICB0aGlzLnZhbHVlID0gdmFsdWU7XG4gICAgICAgIHRoaXMubGluZSA9IGxpbmU7XG4gICAgfVxuXG4gIHB1YmxpYyBhY2NlcHQ8Uj4odmlzaXRvcjogRXhwclZpc2l0b3I8Uj4pOiBSIHtcbiAgICAgIHJldHVybiB2aXNpdG9yLnZpc2l0QXNzaWduRXhwcih0aGlzKTtcbiAgfVxuXG4gIHB1YmxpYyB0b1N0cmluZygpOiBzdHJpbmcge1xuICAgICAgcmV0dXJuICdFeHByLkFzc2lnbic7XG4gIH1cbn1cblxuZXhwb3J0IGNsYXNzIEJpbmFyeSBleHRlbmRzIEV4cHIge1xuICAgIHB1YmxpYyBsZWZ0OiBFeHByO1xuICAgIHB1YmxpYyBvcGVyYXRvcjogVG9rZW47XG4gICAgcHVibGljIHJpZ2h0OiBFeHByO1xuXG4gICAgY29uc3RydWN0b3IobGVmdDogRXhwciwgb3BlcmF0b3I6IFRva2VuLCByaWdodDogRXhwciwgbGluZTogbnVtYmVyKSB7XG4gICAgICAgIHN1cGVyKCk7XG4gICAgICAgIHRoaXMubGVmdCA9IGxlZnQ7XG4gICAgICAgIHRoaXMub3BlcmF0b3IgPSBvcGVyYXRvcjtcbiAgICAgICAgdGhpcy5yaWdodCA9IHJpZ2h0O1xuICAgICAgICB0aGlzLmxpbmUgPSBsaW5lO1xuICAgIH1cblxuICBwdWJsaWMgYWNjZXB0PFI+KHZpc2l0b3I6IEV4cHJWaXNpdG9yPFI+KTogUiB7XG4gICAgICByZXR1cm4gdmlzaXRvci52aXNpdEJpbmFyeUV4cHIodGhpcyk7XG4gIH1cblxuICBwdWJsaWMgdG9TdHJpbmcoKTogc3RyaW5nIHtcbiAgICAgIHJldHVybiAnRXhwci5CaW5hcnknO1xuICB9XG59XG5cbmV4cG9ydCBjbGFzcyBDYWxsIGV4dGVuZHMgRXhwciB7XG4gICAgcHVibGljIGNhbGxlZTogRXhwcjtcbiAgICBwdWJsaWMgcGFyZW46IFRva2VuO1xuICAgIHB1YmxpYyBhcmdzOiBFeHByW107XG4gICAgcHVibGljIG9wdGlvbmFsOiBib29sZWFuO1xuXG4gICAgY29uc3RydWN0b3IoY2FsbGVlOiBFeHByLCBwYXJlbjogVG9rZW4sIGFyZ3M6IEV4cHJbXSwgbGluZTogbnVtYmVyLCBvcHRpb25hbCA9IGZhbHNlKSB7XG4gICAgICAgIHN1cGVyKCk7XG4gICAgICAgIHRoaXMuY2FsbGVlID0gY2FsbGVlO1xuICAgICAgICB0aGlzLnBhcmVuID0gcGFyZW47XG4gICAgICAgIHRoaXMuYXJncyA9IGFyZ3M7XG4gICAgICAgIHRoaXMubGluZSA9IGxpbmU7XG4gICAgICAgIHRoaXMub3B0aW9uYWwgPSBvcHRpb25hbDtcbiAgICB9XG5cbiAgcHVibGljIGFjY2VwdDxSPih2aXNpdG9yOiBFeHByVmlzaXRvcjxSPik6IFIge1xuICAgICAgcmV0dXJuIHZpc2l0b3IudmlzaXRDYWxsRXhwcih0aGlzKTtcbiAgfVxuXG4gIHB1YmxpYyB0b1N0cmluZygpOiBzdHJpbmcge1xuICAgICAgcmV0dXJuICdFeHByLkNhbGwnO1xuICB9XG59XG5cbmV4cG9ydCBjbGFzcyBEZWJ1ZyBleHRlbmRzIEV4cHIge1xuICAgIHB1YmxpYyB2YWx1ZTogRXhwcjtcblxuICAgIGNvbnN0cnVjdG9yKHZhbHVlOiBFeHByLCBsaW5lOiBudW1iZXIpIHtcbiAgICAgICAgc3VwZXIoKTtcbiAgICAgICAgdGhpcy52YWx1ZSA9IHZhbHVlO1xuICAgICAgICB0aGlzLmxpbmUgPSBsaW5lO1xuICAgIH1cblxuICBwdWJsaWMgYWNjZXB0PFI+KHZpc2l0b3I6IEV4cHJWaXNpdG9yPFI+KTogUiB7XG4gICAgICByZXR1cm4gdmlzaXRvci52aXNpdERlYnVnRXhwcih0aGlzKTtcbiAgfVxuXG4gIHB1YmxpYyB0b1N0cmluZygpOiBzdHJpbmcge1xuICAgICAgcmV0dXJuICdFeHByLkRlYnVnJztcbiAgfVxufVxuXG5leHBvcnQgY2xhc3MgRGljdGlvbmFyeSBleHRlbmRzIEV4cHIge1xuICAgIHB1YmxpYyBwcm9wZXJ0aWVzOiBFeHByW107XG5cbiAgICBjb25zdHJ1Y3Rvcihwcm9wZXJ0aWVzOiBFeHByW10sIGxpbmU6IG51bWJlcikge1xuICAgICAgICBzdXBlcigpO1xuICAgICAgICB0aGlzLnByb3BlcnRpZXMgPSBwcm9wZXJ0aWVzO1xuICAgICAgICB0aGlzLmxpbmUgPSBsaW5lO1xuICAgIH1cblxuICBwdWJsaWMgYWNjZXB0PFI+KHZpc2l0b3I6IEV4cHJWaXNpdG9yPFI+KTogUiB7XG4gICAgICByZXR1cm4gdmlzaXRvci52aXNpdERpY3Rpb25hcnlFeHByKHRoaXMpO1xuICB9XG5cbiAgcHVibGljIHRvU3RyaW5nKCk6IHN0cmluZyB7XG4gICAgICByZXR1cm4gJ0V4cHIuRGljdGlvbmFyeSc7XG4gIH1cbn1cblxuZXhwb3J0IGNsYXNzIEVhY2ggZXh0ZW5kcyBFeHByIHtcbiAgICBwdWJsaWMgbmFtZTogVG9rZW47XG4gICAgcHVibGljIGtleTogVG9rZW47XG4gICAgcHVibGljIGl0ZXJhYmxlOiBFeHByO1xuXG4gICAgY29uc3RydWN0b3IobmFtZTogVG9rZW4sIGtleTogVG9rZW4sIGl0ZXJhYmxlOiBFeHByLCBsaW5lOiBudW1iZXIpIHtcbiAgICAgICAgc3VwZXIoKTtcbiAgICAgICAgdGhpcy5uYW1lID0gbmFtZTtcbiAgICAgICAgdGhpcy5rZXkgPSBrZXk7XG4gICAgICAgIHRoaXMuaXRlcmFibGUgPSBpdGVyYWJsZTtcbiAgICAgICAgdGhpcy5saW5lID0gbGluZTtcbiAgICB9XG5cbiAgcHVibGljIGFjY2VwdDxSPih2aXNpdG9yOiBFeHByVmlzaXRvcjxSPik6IFIge1xuICAgICAgcmV0dXJuIHZpc2l0b3IudmlzaXRFYWNoRXhwcih0aGlzKTtcbiAgfVxuXG4gIHB1YmxpYyB0b1N0cmluZygpOiBzdHJpbmcge1xuICAgICAgcmV0dXJuICdFeHByLkVhY2gnO1xuICB9XG59XG5cbmV4cG9ydCBjbGFzcyBHZXQgZXh0ZW5kcyBFeHByIHtcbiAgICBwdWJsaWMgZW50aXR5OiBFeHByO1xuICAgIHB1YmxpYyBrZXk6IEV4cHI7XG4gICAgcHVibGljIHR5cGU6IFRva2VuVHlwZTtcblxuICAgIGNvbnN0cnVjdG9yKGVudGl0eTogRXhwciwga2V5OiBFeHByLCB0eXBlOiBUb2tlblR5cGUsIGxpbmU6IG51bWJlcikge1xuICAgICAgICBzdXBlcigpO1xuICAgICAgICB0aGlzLmVudGl0eSA9IGVudGl0eTtcbiAgICAgICAgdGhpcy5rZXkgPSBrZXk7XG4gICAgICAgIHRoaXMudHlwZSA9IHR5cGU7XG4gICAgICAgIHRoaXMubGluZSA9IGxpbmU7XG4gICAgfVxuXG4gIHB1YmxpYyBhY2NlcHQ8Uj4odmlzaXRvcjogRXhwclZpc2l0b3I8Uj4pOiBSIHtcbiAgICAgIHJldHVybiB2aXNpdG9yLnZpc2l0R2V0RXhwcih0aGlzKTtcbiAgfVxuXG4gIHB1YmxpYyB0b1N0cmluZygpOiBzdHJpbmcge1xuICAgICAgcmV0dXJuICdFeHByLkdldCc7XG4gIH1cbn1cblxuZXhwb3J0IGNsYXNzIEdyb3VwaW5nIGV4dGVuZHMgRXhwciB7XG4gICAgcHVibGljIGV4cHJlc3Npb246IEV4cHI7XG5cbiAgICBjb25zdHJ1Y3RvcihleHByZXNzaW9uOiBFeHByLCBsaW5lOiBudW1iZXIpIHtcbiAgICAgICAgc3VwZXIoKTtcbiAgICAgICAgdGhpcy5leHByZXNzaW9uID0gZXhwcmVzc2lvbjtcbiAgICAgICAgdGhpcy5saW5lID0gbGluZTtcbiAgICB9XG5cbiAgcHVibGljIGFjY2VwdDxSPih2aXNpdG9yOiBFeHByVmlzaXRvcjxSPik6IFIge1xuICAgICAgcmV0dXJuIHZpc2l0b3IudmlzaXRHcm91cGluZ0V4cHIodGhpcyk7XG4gIH1cblxuICBwdWJsaWMgdG9TdHJpbmcoKTogc3RyaW5nIHtcbiAgICAgIHJldHVybiAnRXhwci5Hcm91cGluZyc7XG4gIH1cbn1cblxuZXhwb3J0IGNsYXNzIEtleSBleHRlbmRzIEV4cHIge1xuICAgIHB1YmxpYyBuYW1lOiBUb2tlbjtcblxuICAgIGNvbnN0cnVjdG9yKG5hbWU6IFRva2VuLCBsaW5lOiBudW1iZXIpIHtcbiAgICAgICAgc3VwZXIoKTtcbiAgICAgICAgdGhpcy5uYW1lID0gbmFtZTtcbiAgICAgICAgdGhpcy5saW5lID0gbGluZTtcbiAgICB9XG5cbiAgcHVibGljIGFjY2VwdDxSPih2aXNpdG9yOiBFeHByVmlzaXRvcjxSPik6IFIge1xuICAgICAgcmV0dXJuIHZpc2l0b3IudmlzaXRLZXlFeHByKHRoaXMpO1xuICB9XG5cbiAgcHVibGljIHRvU3RyaW5nKCk6IHN0cmluZyB7XG4gICAgICByZXR1cm4gJ0V4cHIuS2V5JztcbiAgfVxufVxuXG5leHBvcnQgY2xhc3MgTG9naWNhbCBleHRlbmRzIEV4cHIge1xuICAgIHB1YmxpYyBsZWZ0OiBFeHByO1xuICAgIHB1YmxpYyBvcGVyYXRvcjogVG9rZW47XG4gICAgcHVibGljIHJpZ2h0OiBFeHByO1xuXG4gICAgY29uc3RydWN0b3IobGVmdDogRXhwciwgb3BlcmF0b3I6IFRva2VuLCByaWdodDogRXhwciwgbGluZTogbnVtYmVyKSB7XG4gICAgICAgIHN1cGVyKCk7XG4gICAgICAgIHRoaXMubGVmdCA9IGxlZnQ7XG4gICAgICAgIHRoaXMub3BlcmF0b3IgPSBvcGVyYXRvcjtcbiAgICAgICAgdGhpcy5yaWdodCA9IHJpZ2h0O1xuICAgICAgICB0aGlzLmxpbmUgPSBsaW5lO1xuICAgIH1cblxuICBwdWJsaWMgYWNjZXB0PFI+KHZpc2l0b3I6IEV4cHJWaXNpdG9yPFI+KTogUiB7XG4gICAgICByZXR1cm4gdmlzaXRvci52aXNpdExvZ2ljYWxFeHByKHRoaXMpO1xuICB9XG5cbiAgcHVibGljIHRvU3RyaW5nKCk6IHN0cmluZyB7XG4gICAgICByZXR1cm4gJ0V4cHIuTG9naWNhbCc7XG4gIH1cbn1cblxuZXhwb3J0IGNsYXNzIExpc3QgZXh0ZW5kcyBFeHByIHtcbiAgICBwdWJsaWMgdmFsdWU6IEV4cHJbXTtcblxuICAgIGNvbnN0cnVjdG9yKHZhbHVlOiBFeHByW10sIGxpbmU6IG51bWJlcikge1xuICAgICAgICBzdXBlcigpO1xuICAgICAgICB0aGlzLnZhbHVlID0gdmFsdWU7XG4gICAgICAgIHRoaXMubGluZSA9IGxpbmU7XG4gICAgfVxuXG4gIHB1YmxpYyBhY2NlcHQ8Uj4odmlzaXRvcjogRXhwclZpc2l0b3I8Uj4pOiBSIHtcbiAgICAgIHJldHVybiB2aXNpdG9yLnZpc2l0TGlzdEV4cHIodGhpcyk7XG4gIH1cblxuICBwdWJsaWMgdG9TdHJpbmcoKTogc3RyaW5nIHtcbiAgICAgIHJldHVybiAnRXhwci5MaXN0JztcbiAgfVxufVxuXG5leHBvcnQgY2xhc3MgTGl0ZXJhbCBleHRlbmRzIEV4cHIge1xuICAgIHB1YmxpYyB2YWx1ZTogYW55O1xuXG4gICAgY29uc3RydWN0b3IodmFsdWU6IGFueSwgbGluZTogbnVtYmVyKSB7XG4gICAgICAgIHN1cGVyKCk7XG4gICAgICAgIHRoaXMudmFsdWUgPSB2YWx1ZTtcbiAgICAgICAgdGhpcy5saW5lID0gbGluZTtcbiAgICB9XG5cbiAgcHVibGljIGFjY2VwdDxSPih2aXNpdG9yOiBFeHByVmlzaXRvcjxSPik6IFIge1xuICAgICAgcmV0dXJuIHZpc2l0b3IudmlzaXRMaXRlcmFsRXhwcih0aGlzKTtcbiAgfVxuXG4gIHB1YmxpYyB0b1N0cmluZygpOiBzdHJpbmcge1xuICAgICAgcmV0dXJuICdFeHByLkxpdGVyYWwnO1xuICB9XG59XG5cbmV4cG9ydCBjbGFzcyBOZXcgZXh0ZW5kcyBFeHByIHtcbiAgICBwdWJsaWMgY2xheno6IEV4cHI7XG4gICAgcHVibGljIGFyZ3M6IEV4cHJbXTtcblxuICAgIGNvbnN0cnVjdG9yKGNsYXp6OiBFeHByLCBhcmdzOiBFeHByW10sIGxpbmU6IG51bWJlcikge1xuICAgICAgICBzdXBlcigpO1xuICAgICAgICB0aGlzLmNsYXp6ID0gY2xheno7XG4gICAgICAgIHRoaXMuYXJncyA9IGFyZ3M7XG4gICAgICAgIHRoaXMubGluZSA9IGxpbmU7XG4gICAgfVxuXG4gIHB1YmxpYyBhY2NlcHQ8Uj4odmlzaXRvcjogRXhwclZpc2l0b3I8Uj4pOiBSIHtcbiAgICAgIHJldHVybiB2aXNpdG9yLnZpc2l0TmV3RXhwcih0aGlzKTtcbiAgfVxuXG4gIHB1YmxpYyB0b1N0cmluZygpOiBzdHJpbmcge1xuICAgICAgcmV0dXJuICdFeHByLk5ldyc7XG4gIH1cbn1cblxuZXhwb3J0IGNsYXNzIE51bGxDb2FsZXNjaW5nIGV4dGVuZHMgRXhwciB7XG4gICAgcHVibGljIGxlZnQ6IEV4cHI7XG4gICAgcHVibGljIHJpZ2h0OiBFeHByO1xuXG4gICAgY29uc3RydWN0b3IobGVmdDogRXhwciwgcmlnaHQ6IEV4cHIsIGxpbmU6IG51bWJlcikge1xuICAgICAgICBzdXBlcigpO1xuICAgICAgICB0aGlzLmxlZnQgPSBsZWZ0O1xuICAgICAgICB0aGlzLnJpZ2h0ID0gcmlnaHQ7XG4gICAgICAgIHRoaXMubGluZSA9IGxpbmU7XG4gICAgfVxuXG4gIHB1YmxpYyBhY2NlcHQ8Uj4odmlzaXRvcjogRXhwclZpc2l0b3I8Uj4pOiBSIHtcbiAgICAgIHJldHVybiB2aXNpdG9yLnZpc2l0TnVsbENvYWxlc2NpbmdFeHByKHRoaXMpO1xuICB9XG5cbiAgcHVibGljIHRvU3RyaW5nKCk6IHN0cmluZyB7XG4gICAgICByZXR1cm4gJ0V4cHIuTnVsbENvYWxlc2NpbmcnO1xuICB9XG59XG5cbmV4cG9ydCBjbGFzcyBQb3N0Zml4IGV4dGVuZHMgRXhwciB7XG4gICAgcHVibGljIGVudGl0eTogRXhwcjtcbiAgICBwdWJsaWMgaW5jcmVtZW50OiBudW1iZXI7XG5cbiAgICBjb25zdHJ1Y3RvcihlbnRpdHk6IEV4cHIsIGluY3JlbWVudDogbnVtYmVyLCBsaW5lOiBudW1iZXIpIHtcbiAgICAgICAgc3VwZXIoKTtcbiAgICAgICAgdGhpcy5lbnRpdHkgPSBlbnRpdHk7XG4gICAgICAgIHRoaXMuaW5jcmVtZW50ID0gaW5jcmVtZW50O1xuICAgICAgICB0aGlzLmxpbmUgPSBsaW5lO1xuICAgIH1cblxuICBwdWJsaWMgYWNjZXB0PFI+KHZpc2l0b3I6IEV4cHJWaXNpdG9yPFI+KTogUiB7XG4gICAgICByZXR1cm4gdmlzaXRvci52aXNpdFBvc3RmaXhFeHByKHRoaXMpO1xuICB9XG5cbiAgcHVibGljIHRvU3RyaW5nKCk6IHN0cmluZyB7XG4gICAgICByZXR1cm4gJ0V4cHIuUG9zdGZpeCc7XG4gIH1cbn1cblxuZXhwb3J0IGNsYXNzIFNldCBleHRlbmRzIEV4cHIge1xuICAgIHB1YmxpYyBlbnRpdHk6IEV4cHI7XG4gICAgcHVibGljIGtleTogRXhwcjtcbiAgICBwdWJsaWMgdmFsdWU6IEV4cHI7XG5cbiAgICBjb25zdHJ1Y3RvcihlbnRpdHk6IEV4cHIsIGtleTogRXhwciwgdmFsdWU6IEV4cHIsIGxpbmU6IG51bWJlcikge1xuICAgICAgICBzdXBlcigpO1xuICAgICAgICB0aGlzLmVudGl0eSA9IGVudGl0eTtcbiAgICAgICAgdGhpcy5rZXkgPSBrZXk7XG4gICAgICAgIHRoaXMudmFsdWUgPSB2YWx1ZTtcbiAgICAgICAgdGhpcy5saW5lID0gbGluZTtcbiAgICB9XG5cbiAgcHVibGljIGFjY2VwdDxSPih2aXNpdG9yOiBFeHByVmlzaXRvcjxSPik6IFIge1xuICAgICAgcmV0dXJuIHZpc2l0b3IudmlzaXRTZXRFeHByKHRoaXMpO1xuICB9XG5cbiAgcHVibGljIHRvU3RyaW5nKCk6IHN0cmluZyB7XG4gICAgICByZXR1cm4gJ0V4cHIuU2V0JztcbiAgfVxufVxuXG5leHBvcnQgY2xhc3MgUGlwZWxpbmUgZXh0ZW5kcyBFeHByIHtcbiAgICBwdWJsaWMgbGVmdDogRXhwcjtcbiAgICBwdWJsaWMgcmlnaHQ6IEV4cHI7XG5cbiAgICBjb25zdHJ1Y3RvcihsZWZ0OiBFeHByLCByaWdodDogRXhwciwgbGluZTogbnVtYmVyKSB7XG4gICAgICAgIHN1cGVyKCk7XG4gICAgICAgIHRoaXMubGVmdCA9IGxlZnQ7XG4gICAgICAgIHRoaXMucmlnaHQgPSByaWdodDtcbiAgICAgICAgdGhpcy5saW5lID0gbGluZTtcbiAgICB9XG5cbiAgcHVibGljIGFjY2VwdDxSPih2aXNpdG9yOiBFeHByVmlzaXRvcjxSPik6IFIge1xuICAgICAgcmV0dXJuIHZpc2l0b3IudmlzaXRQaXBlbGluZUV4cHIodGhpcyk7XG4gIH1cblxuICBwdWJsaWMgdG9TdHJpbmcoKTogc3RyaW5nIHtcbiAgICAgIHJldHVybiAnRXhwci5QaXBlbGluZSc7XG4gIH1cbn1cblxuZXhwb3J0IGNsYXNzIFNwcmVhZCBleHRlbmRzIEV4cHIge1xuICAgIHB1YmxpYyB2YWx1ZTogRXhwcjtcblxuICAgIGNvbnN0cnVjdG9yKHZhbHVlOiBFeHByLCBsaW5lOiBudW1iZXIpIHtcbiAgICAgICAgc3VwZXIoKTtcbiAgICAgICAgdGhpcy52YWx1ZSA9IHZhbHVlO1xuICAgICAgICB0aGlzLmxpbmUgPSBsaW5lO1xuICAgIH1cblxuICBwdWJsaWMgYWNjZXB0PFI+KHZpc2l0b3I6IEV4cHJWaXNpdG9yPFI+KTogUiB7XG4gICAgICByZXR1cm4gdmlzaXRvci52aXNpdFNwcmVhZEV4cHIodGhpcyk7XG4gIH1cblxuICBwdWJsaWMgdG9TdHJpbmcoKTogc3RyaW5nIHtcbiAgICAgIHJldHVybiAnRXhwci5TcHJlYWQnO1xuICB9XG59XG5cbmV4cG9ydCBjbGFzcyBUZW1wbGF0ZSBleHRlbmRzIEV4cHIge1xuICAgIHB1YmxpYyB2YWx1ZTogc3RyaW5nO1xuXG4gICAgY29uc3RydWN0b3IodmFsdWU6IHN0cmluZywgbGluZTogbnVtYmVyKSB7XG4gICAgICAgIHN1cGVyKCk7XG4gICAgICAgIHRoaXMudmFsdWUgPSB2YWx1ZTtcbiAgICAgICAgdGhpcy5saW5lID0gbGluZTtcbiAgICB9XG5cbiAgcHVibGljIGFjY2VwdDxSPih2aXNpdG9yOiBFeHByVmlzaXRvcjxSPik6IFIge1xuICAgICAgcmV0dXJuIHZpc2l0b3IudmlzaXRUZW1wbGF0ZUV4cHIodGhpcyk7XG4gIH1cblxuICBwdWJsaWMgdG9TdHJpbmcoKTogc3RyaW5nIHtcbiAgICAgIHJldHVybiAnRXhwci5UZW1wbGF0ZSc7XG4gIH1cbn1cblxuZXhwb3J0IGNsYXNzIFRlcm5hcnkgZXh0ZW5kcyBFeHByIHtcbiAgICBwdWJsaWMgY29uZGl0aW9uOiBFeHByO1xuICAgIHB1YmxpYyB0aGVuRXhwcjogRXhwcjtcbiAgICBwdWJsaWMgZWxzZUV4cHI6IEV4cHI7XG5cbiAgICBjb25zdHJ1Y3Rvcihjb25kaXRpb246IEV4cHIsIHRoZW5FeHByOiBFeHByLCBlbHNlRXhwcjogRXhwciwgbGluZTogbnVtYmVyKSB7XG4gICAgICAgIHN1cGVyKCk7XG4gICAgICAgIHRoaXMuY29uZGl0aW9uID0gY29uZGl0aW9uO1xuICAgICAgICB0aGlzLnRoZW5FeHByID0gdGhlbkV4cHI7XG4gICAgICAgIHRoaXMuZWxzZUV4cHIgPSBlbHNlRXhwcjtcbiAgICAgICAgdGhpcy5saW5lID0gbGluZTtcbiAgICB9XG5cbiAgcHVibGljIGFjY2VwdDxSPih2aXNpdG9yOiBFeHByVmlzaXRvcjxSPik6IFIge1xuICAgICAgcmV0dXJuIHZpc2l0b3IudmlzaXRUZXJuYXJ5RXhwcih0aGlzKTtcbiAgfVxuXG4gIHB1YmxpYyB0b1N0cmluZygpOiBzdHJpbmcge1xuICAgICAgcmV0dXJuICdFeHByLlRlcm5hcnknO1xuICB9XG59XG5cbmV4cG9ydCBjbGFzcyBUeXBlb2YgZXh0ZW5kcyBFeHByIHtcbiAgICBwdWJsaWMgdmFsdWU6IEV4cHI7XG5cbiAgICBjb25zdHJ1Y3Rvcih2YWx1ZTogRXhwciwgbGluZTogbnVtYmVyKSB7XG4gICAgICAgIHN1cGVyKCk7XG4gICAgICAgIHRoaXMudmFsdWUgPSB2YWx1ZTtcbiAgICAgICAgdGhpcy5saW5lID0gbGluZTtcbiAgICB9XG5cbiAgcHVibGljIGFjY2VwdDxSPih2aXNpdG9yOiBFeHByVmlzaXRvcjxSPik6IFIge1xuICAgICAgcmV0dXJuIHZpc2l0b3IudmlzaXRUeXBlb2ZFeHByKHRoaXMpO1xuICB9XG5cbiAgcHVibGljIHRvU3RyaW5nKCk6IHN0cmluZyB7XG4gICAgICByZXR1cm4gJ0V4cHIuVHlwZW9mJztcbiAgfVxufVxuXG5leHBvcnQgY2xhc3MgVW5hcnkgZXh0ZW5kcyBFeHByIHtcbiAgICBwdWJsaWMgb3BlcmF0b3I6IFRva2VuO1xuICAgIHB1YmxpYyByaWdodDogRXhwcjtcblxuICAgIGNvbnN0cnVjdG9yKG9wZXJhdG9yOiBUb2tlbiwgcmlnaHQ6IEV4cHIsIGxpbmU6IG51bWJlcikge1xuICAgICAgICBzdXBlcigpO1xuICAgICAgICB0aGlzLm9wZXJhdG9yID0gb3BlcmF0b3I7XG4gICAgICAgIHRoaXMucmlnaHQgPSByaWdodDtcbiAgICAgICAgdGhpcy5saW5lID0gbGluZTtcbiAgICB9XG5cbiAgcHVibGljIGFjY2VwdDxSPih2aXNpdG9yOiBFeHByVmlzaXRvcjxSPik6IFIge1xuICAgICAgcmV0dXJuIHZpc2l0b3IudmlzaXRVbmFyeUV4cHIodGhpcyk7XG4gIH1cblxuICBwdWJsaWMgdG9TdHJpbmcoKTogc3RyaW5nIHtcbiAgICAgIHJldHVybiAnRXhwci5VbmFyeSc7XG4gIH1cbn1cblxuZXhwb3J0IGNsYXNzIFZhcmlhYmxlIGV4dGVuZHMgRXhwciB7XG4gICAgcHVibGljIG5hbWU6IFRva2VuO1xuXG4gICAgY29uc3RydWN0b3IobmFtZTogVG9rZW4sIGxpbmU6IG51bWJlcikge1xuICAgICAgICBzdXBlcigpO1xuICAgICAgICB0aGlzLm5hbWUgPSBuYW1lO1xuICAgICAgICB0aGlzLmxpbmUgPSBsaW5lO1xuICAgIH1cblxuICBwdWJsaWMgYWNjZXB0PFI+KHZpc2l0b3I6IEV4cHJWaXNpdG9yPFI+KTogUiB7XG4gICAgICByZXR1cm4gdmlzaXRvci52aXNpdFZhcmlhYmxlRXhwcih0aGlzKTtcbiAgfVxuXG4gIHB1YmxpYyB0b1N0cmluZygpOiBzdHJpbmcge1xuICAgICAgcmV0dXJuICdFeHByLlZhcmlhYmxlJztcbiAgfVxufVxuXG5leHBvcnQgY2xhc3MgVm9pZCBleHRlbmRzIEV4cHIge1xuICAgIHB1YmxpYyB2YWx1ZTogRXhwcjtcblxuICAgIGNvbnN0cnVjdG9yKHZhbHVlOiBFeHByLCBsaW5lOiBudW1iZXIpIHtcbiAgICAgICAgc3VwZXIoKTtcbiAgICAgICAgdGhpcy52YWx1ZSA9IHZhbHVlO1xuICAgICAgICB0aGlzLmxpbmUgPSBsaW5lO1xuICAgIH1cblxuICBwdWJsaWMgYWNjZXB0PFI+KHZpc2l0b3I6IEV4cHJWaXNpdG9yPFI+KTogUiB7XG4gICAgICByZXR1cm4gdmlzaXRvci52aXNpdFZvaWRFeHByKHRoaXMpO1xuICB9XG5cbiAgcHVibGljIHRvU3RyaW5nKCk6IHN0cmluZyB7XG4gICAgICByZXR1cm4gJ0V4cHIuVm9pZCc7XG4gIH1cbn1cblxuIiwiLy8gQXNzaWdubWVudCBpcyB3ZWFrZXN0LiBCaW5hcnkgb3BlcmF0b3JzIGZvbGxvdyBpbiBpbmNyZWFzaW5nIHByZWNlZGVuY2UuXG4vLyBPdGhlciB0b2tlbnMsIGluY2x1ZGluZyBwaXBlbGluZSwgdGVybmFyeSBhbmQgPz8sIGhhdmUgdGhlaXIgb3duIGdyYW1tYXIuXG5leHBvcnQgY29uc3QgQVNTSUdOTUVOVCA9IDE7XG5jb25zdCBMT0dJQ0FMX09SID0gMjtcbmNvbnN0IExPR0lDQUxfQU5EID0gMztcbmNvbnN0IEJJVFdJU0VfT1IgPSA0O1xuY29uc3QgQklUV0lTRV9YT1IgPSA1O1xuY29uc3QgRVFVQUxJVFkgPSA2O1xuY29uc3QgUkVMQVRJT05BTCA9IDc7XG5jb25zdCBTSElGVCA9IDg7XG5jb25zdCBBRERJVElWRSA9IDk7XG5jb25zdCBNVUxUSVBMSUNBVElWRSA9IDEwO1xuXG4vLyBFbnRyaWVzIGdpdmUgdGhlIHB1YmxpYyB0b2tlbiBuYW1lLCBvcHRpb25hbCBwcmVjZWRlbmNlIGFuZCBvcGVyYXRvciBzcGVsbGluZ3MuXG4vLyBPcmRlciBkZWZpbmVzIHRoZSBudW1lcmljIElEcyBleHBvc2VkIGJ5IFNjYW5uZXIuIEtlZXAga2V5d29yZHMgbGFzdC5cbmV4cG9ydCBjb25zdCBkZWZpbml0aW9ucyA9IFtcbiAgLy8gUGFyc2VyIFRva2Vuc1xuICBbXCJFb2ZcIl0sXG4gIFtcIlBhbmljXCJdLFxuXG4gIC8vIFNpbmdsZSBDaGFyYWN0ZXIgVG9rZW5zXG4gIFtcIkFtcGVyc2FuZFwiLCAwLCBcIiZcIl0sXG4gIFtcIkF0U2lnblwiXSxcbiAgW1wiQ2FyZXRcIiwgQklUV0lTRV9YT1IsIFwiXlwiXSxcbiAgW1wiQ29tbWFcIiwgMCwgXCIsXCJdLFxuICBbXCJEb2xsYXJcIl0sXG4gIFtcIkRvdFwiLCAwLCBcIi5cIl0sXG4gIFtcIkhhc2hcIiwgMCwgXCIjXCJdLFxuICBbXCJMZWZ0QnJhY2VcIiwgMCwgXCJ7XCJdLFxuICBbXCJMZWZ0QnJhY2tldFwiLCAwLCBcIltcIl0sXG4gIFtcIkxlZnRQYXJlblwiLCAwLCBcIihcIl0sXG4gIFtcIlBlcmNlbnRcIiwgTVVMVElQTElDQVRJVkUsIFwiJVwiXSxcbiAgW1wiUGlwZVwiLCBCSVRXSVNFX09SLCBcInxcIl0sXG4gIFtcIlJpZ2h0QnJhY2VcIiwgMCwgXCJ9XCJdLFxuICBbXCJSaWdodEJyYWNrZXRcIiwgMCwgXCJdXCJdLFxuICBbXCJSaWdodFBhcmVuXCIsIDAsIFwiKVwiXSxcbiAgW1wiU2VtaWNvbG9uXCIsIDAsIFwiO1wiXSxcbiAgW1wiU2xhc2hcIiwgTVVMVElQTElDQVRJVkUsIFwiL1wiXSxcbiAgW1wiU3RhclwiLCBNVUxUSVBMSUNBVElWRSwgXCIqXCJdLFxuXG4gIC8vIE9wZXJhdG9ycyBhbmQgdGhlaXIgcHJlZml4ZXNcbiAgW1wiQXJyb3dcIiwgMCwgXCI9PlwiLCBcIjo9XCJdLFxuICBbXCJCYW5nXCIsIDAsIFwiIVwiXSxcbiAgW1wiQmFuZ0VxdWFsXCIsIEVRVUFMSVRZLCBcIiE9XCJdLFxuICBbXCJCYW5nRXF1YWxFcXVhbFwiLCBFUVVBTElUWSwgXCIhPT1cIl0sXG4gIFtcIkNvbG9uXCIsIDAsIFwiOlwiXSxcbiAgW1wiRXF1YWxcIiwgQVNTSUdOTUVOVCwgXCI9XCJdLFxuICBbXCJFcXVhbEVxdWFsXCIsIEVRVUFMSVRZLCBcIj09XCJdLFxuICBbXCJFcXVhbEVxdWFsRXF1YWxcIiwgRVFVQUxJVFksIFwiPT09XCJdLFxuICBbXCJHcmVhdGVyXCIsIFJFTEFUSU9OQUwsIFwiPlwiXSxcbiAgW1wiR3JlYXRlckVxdWFsXCIsIFJFTEFUSU9OQUwsIFwiPj1cIl0sXG4gIFtcIkxlc3NcIiwgUkVMQVRJT05BTCwgXCI8XCJdLFxuICBbXCJMZXNzRXF1YWxcIiwgUkVMQVRJT05BTCwgXCI8PVwiXSxcbiAgW1wiTWludXNcIiwgQURESVRJVkUsIFwiLVwiXSxcbiAgW1wiTWludXNFcXVhbFwiLCBBU1NJR05NRU5ULCBcIi09XCJdLFxuICBbXCJNaW51c01pbnVzXCIsIDAsIFwiLS1cIl0sXG4gIFtcIlBlcmNlbnRFcXVhbFwiLCBBU1NJR05NRU5ULCBcIiU9XCJdLFxuICBbXCJQbHVzXCIsIEFERElUSVZFLCBcIitcIl0sXG4gIFtcIlBsdXNFcXVhbFwiLCBBU1NJR05NRU5ULCBcIis9XCJdLFxuICBbXCJQbHVzUGx1c1wiLCAwLCBcIisrXCJdLFxuICBbXCJRdWVzdGlvblwiLCAwLCBcIj9cIl0sXG4gIFtcIlF1ZXN0aW9uRG90XCIsIDAsIFwiPy5cIl0sXG4gIFtcIlF1ZXN0aW9uUXVlc3Rpb25cIiwgMCwgXCI/P1wiXSxcbiAgW1wiU2xhc2hFcXVhbFwiLCBBU1NJR05NRU5ULCBcIi89XCJdLFxuICBbXCJTdGFyRXF1YWxcIiwgQVNTSUdOTUVOVCwgXCIqPVwiXSxcbiAgW1wiRG90RG90XCIsIDAsIFwiLi5cIl0sXG4gIFtcIkRvdERvdERvdFwiLCAwLCBcIi4uLlwiXSxcbiAgW1wiTGVzc0VxdWFsR3JlYXRlclwiLCAwLCBcIjw9PlwiXSxcblxuICAvLyBMaXRlcmFsc1xuICBbXCJJZGVudGlmaWVyXCJdLFxuICBbXCJUZW1wbGF0ZVwiXSxcbiAgW1wiU3RyaW5nXCJdLFxuICBbXCJOdW1iZXJcIl0sXG5cbiAgLy8gU2hpZnRzLCBwaXBlbGluZSBhbmQgYml0d2lzZSBjb21wbGVtZW50XG4gIFtcIkxlZnRTaGlmdFwiLCBTSElGVCwgXCI8PFwiXSxcbiAgW1wiUmlnaHRTaGlmdFwiLCBTSElGVCwgXCI+PlwiXSxcbiAgW1wiUGlwZWxpbmVcIiwgMCwgXCJ8PlwiXSxcbiAgW1wiVGlsZGVcIiwgMCwgXCJ+XCJdLFxuXG4gIC8vIEtleXdvcmRzXG4gIFtcIkFuZFwiLCBMT0dJQ0FMX0FORCwgXCImJlwiXSxcbiAgW1wiQ29uc3RcIl0sXG4gIFtcIkRlYnVnXCJdLFxuICBbXCJGYWxzZVwiXSxcbiAgW1wiSW5cIiwgUkVMQVRJT05BTF0sXG4gIFtcIkluc3RhbmNlb2ZcIiwgUkVMQVRJT05BTF0sXG4gIFtcIk5ld1wiXSxcbiAgW1wiTnVsbFwiXSxcbiAgW1wiVW5kZWZpbmVkXCJdLFxuICBbXCJPZlwiXSxcbiAgW1wiT3JcIiwgTE9HSUNBTF9PUiwgXCJ8fFwiXSxcbiAgW1wiVHJ1ZVwiXSxcbiAgW1wiVHlwZW9mXCJdLFxuICBbXCJWb2lkXCJdLFxuICBbXCJXaXRoXCJdLFxuXSBhcyBjb25zdCBzYXRpc2ZpZXMgcmVhZG9ubHkgKHJlYWRvbmx5IFtuYW1lOiBzdHJpbmcsIHJhbms/OiBudW1iZXIsIC4uLnN5bWJvbHM6IHN0cmluZ1tdXSlbXTtcblxuZXhwb3J0IGZ1bmN0aW9uIHByZWNlZGVuY2UodHlwZTogVG9rZW5UeXBlKSB7XG4gIHJldHVybiBkZWZpbml0aW9uc1t0eXBlXT8uWzFdID8/IDA7XG59XG5cbnR5cGUgSW5kZXggPSBFeHRyYWN0PGtleW9mIHR5cGVvZiBkZWZpbml0aW9ucywgYCR7bnVtYmVyfWA+O1xudHlwZSBUb2tlbklkcyA9IHtcbiAgW0kgaW4gSW5kZXggYXMgdHlwZW9mIGRlZmluaXRpb25zW0ldWzBdXTogSSBleHRlbmRzIGAke2luZmVyIE4gZXh0ZW5kcyBudW1iZXJ9YCA/IE4gOiBuZXZlcjtcbn07XG5leHBvcnQgdHlwZSBUb2tlbk5hbWUgPSBrZXlvZiBUb2tlbklkcztcbmV4cG9ydCB0eXBlIFRva2VuVHlwZSA9IFRva2VuSWRzW1Rva2VuTmFtZV07XG5cbi8vIEtlZXAgYm90aCBlbnVtIGxvb2t1cHMgd2l0aG91dCBlbWl0dGluZyBhIHNlcGFyYXRlIGFzc2lnbm1lbnQgcGVyIHRva2VuLlxuZnVuY3Rpb24gdG9rZW5UYWJsZSgpIHtcbiAgY29uc3QgdGFibGU6IFJlY29yZDxzdHJpbmcsIHN0cmluZyB8IG51bWJlcj4gPSB7fTtcbiAgZGVmaW5pdGlvbnMuZm9yRWFjaCgoW25hbWVdLCBpKSA9PiB7XG4gICAgdGFibGVbbmFtZV0gPSBpO1xuICAgIHRhYmxlW2ldID0gbmFtZTtcbiAgfSk7XG4gIHJldHVybiB0YWJsZSBhcyBUb2tlbklkcyAmIFJlY29yZDxudW1iZXIsIFRva2VuTmFtZT47XG59XG5leHBvcnQgY29uc3QgVG9rZW5UeXBlID0gLyogQF9fUFVSRV9fICovIHRva2VuVGFibGUoKTtcblxuZXhwb3J0IGNsYXNzIFRva2VuIHtcbiAgcHVibGljIG5hbWU6IHN0cmluZztcbiAgcHVibGljIGxpbmU6IG51bWJlcjtcbiAgcHVibGljIGNvbDogbnVtYmVyO1xuICBwdWJsaWMgdHlwZTogVG9rZW5UeXBlO1xuICBwdWJsaWMgbGl0ZXJhbDogYW55O1xuICBwdWJsaWMgbGV4ZW1lOiBzdHJpbmc7XG5cbiAgY29uc3RydWN0b3IoXG4gICAgdHlwZTogVG9rZW5UeXBlLFxuICAgIGxleGVtZTogc3RyaW5nLFxuICAgIGxpdGVyYWw6IGFueSxcbiAgICBsaW5lOiBudW1iZXIsXG4gICAgY29sOiBudW1iZXJcbiAgKSB7XG4gICAgdGhpcy5uYW1lID0gZGVmaW5pdGlvbnNbdHlwZV0/LlswXTtcbiAgICB0aGlzLnR5cGUgPSB0eXBlO1xuICAgIHRoaXMubGV4ZW1lID0gbGV4ZW1lO1xuICAgIHRoaXMubGl0ZXJhbCA9IGxpdGVyYWw7XG4gICAgdGhpcy5saW5lID0gbGluZTtcbiAgICB0aGlzLmNvbCA9IGNvbDtcbiAgfVxuXG4gIHB1YmxpYyB0b1N0cmluZygpIHtcbiAgICByZXR1cm4gYFsoJHt0aGlzLmxpbmV9KTpcIiR7dGhpcy5sZXhlbWV9XCJdYDtcbiAgfVxufVxuXG5leHBvcnQgY29uc3QgV2hpdGVTcGFjZXMgPSBbXCIgXCIsIFwiXFxuXCIsIFwiXFx0XCIsIFwiXFxyXCJdIGFzIGNvbnN0O1xuXG5leHBvcnQgY29uc3QgU2VsZkNsb3NpbmdUYWdzID0gW1xuICBcImFyZWFcIixcbiAgXCJiYXNlXCIsXG4gIFwiYnJcIixcbiAgXCJjb2xcIixcbiAgXCJlbWJlZFwiLFxuICBcImhyXCIsXG4gIFwiaW1nXCIsXG4gIFwiaW5wdXRcIixcbiAgXCJsaW5rXCIsXG4gIFwibWV0YVwiLFxuICBcInBhcmFtXCIsXG4gIFwic291cmNlXCIsXG4gIFwidHJhY2tcIixcbiAgXCJ3YnJcIixcbl07XG4iLCIvLyBHZW5lcmF0ZWQgZnJvbSB0b2tlbi50cyBieSBwbnBtIGdlbmVyYXRvci5cbmV4cG9ydCBjb25zdCBFb2YgPSAwO1xuZXhwb3J0IGNvbnN0IFBhbmljID0gMTtcbmV4cG9ydCBjb25zdCBBbXBlcnNhbmQgPSAyO1xuZXhwb3J0IGNvbnN0IEF0U2lnbiA9IDM7XG5leHBvcnQgY29uc3QgQ2FyZXQgPSA0O1xuZXhwb3J0IGNvbnN0IENvbW1hID0gNTtcbmV4cG9ydCBjb25zdCBEb2xsYXIgPSA2O1xuZXhwb3J0IGNvbnN0IERvdCA9IDc7XG5leHBvcnQgY29uc3QgSGFzaCA9IDg7XG5leHBvcnQgY29uc3QgTGVmdEJyYWNlID0gOTtcbmV4cG9ydCBjb25zdCBMZWZ0QnJhY2tldCA9IDEwO1xuZXhwb3J0IGNvbnN0IExlZnRQYXJlbiA9IDExO1xuZXhwb3J0IGNvbnN0IFBlcmNlbnQgPSAxMjtcbmV4cG9ydCBjb25zdCBQaXBlID0gMTM7XG5leHBvcnQgY29uc3QgUmlnaHRCcmFjZSA9IDE0O1xuZXhwb3J0IGNvbnN0IFJpZ2h0QnJhY2tldCA9IDE1O1xuZXhwb3J0IGNvbnN0IFJpZ2h0UGFyZW4gPSAxNjtcbmV4cG9ydCBjb25zdCBTZW1pY29sb24gPSAxNztcbmV4cG9ydCBjb25zdCBTbGFzaCA9IDE4O1xuZXhwb3J0IGNvbnN0IFN0YXIgPSAxOTtcbmV4cG9ydCBjb25zdCBBcnJvdyA9IDIwO1xuZXhwb3J0IGNvbnN0IEJhbmcgPSAyMTtcbmV4cG9ydCBjb25zdCBCYW5nRXF1YWwgPSAyMjtcbmV4cG9ydCBjb25zdCBCYW5nRXF1YWxFcXVhbCA9IDIzO1xuZXhwb3J0IGNvbnN0IENvbG9uID0gMjQ7XG5leHBvcnQgY29uc3QgRXF1YWwgPSAyNTtcbmV4cG9ydCBjb25zdCBFcXVhbEVxdWFsID0gMjY7XG5leHBvcnQgY29uc3QgRXF1YWxFcXVhbEVxdWFsID0gMjc7XG5leHBvcnQgY29uc3QgR3JlYXRlciA9IDI4O1xuZXhwb3J0IGNvbnN0IEdyZWF0ZXJFcXVhbCA9IDI5O1xuZXhwb3J0IGNvbnN0IExlc3MgPSAzMDtcbmV4cG9ydCBjb25zdCBMZXNzRXF1YWwgPSAzMTtcbmV4cG9ydCBjb25zdCBNaW51cyA9IDMyO1xuZXhwb3J0IGNvbnN0IE1pbnVzRXF1YWwgPSAzMztcbmV4cG9ydCBjb25zdCBNaW51c01pbnVzID0gMzQ7XG5leHBvcnQgY29uc3QgUGVyY2VudEVxdWFsID0gMzU7XG5leHBvcnQgY29uc3QgUGx1cyA9IDM2O1xuZXhwb3J0IGNvbnN0IFBsdXNFcXVhbCA9IDM3O1xuZXhwb3J0IGNvbnN0IFBsdXNQbHVzID0gMzg7XG5leHBvcnQgY29uc3QgUXVlc3Rpb24gPSAzOTtcbmV4cG9ydCBjb25zdCBRdWVzdGlvbkRvdCA9IDQwO1xuZXhwb3J0IGNvbnN0IFF1ZXN0aW9uUXVlc3Rpb24gPSA0MTtcbmV4cG9ydCBjb25zdCBTbGFzaEVxdWFsID0gNDI7XG5leHBvcnQgY29uc3QgU3RhckVxdWFsID0gNDM7XG5leHBvcnQgY29uc3QgRG90RG90ID0gNDQ7XG5leHBvcnQgY29uc3QgRG90RG90RG90ID0gNDU7XG5leHBvcnQgY29uc3QgTGVzc0VxdWFsR3JlYXRlciA9IDQ2O1xuZXhwb3J0IGNvbnN0IElkZW50aWZpZXIgPSA0NztcbmV4cG9ydCBjb25zdCBUZW1wbGF0ZSA9IDQ4O1xuZXhwb3J0IGNvbnN0IFN0cmluZyA9IDQ5O1xuZXhwb3J0IGNvbnN0IE51bWJlciA9IDUwO1xuZXhwb3J0IGNvbnN0IExlZnRTaGlmdCA9IDUxO1xuZXhwb3J0IGNvbnN0IFJpZ2h0U2hpZnQgPSA1MjtcbmV4cG9ydCBjb25zdCBQaXBlbGluZSA9IDUzO1xuZXhwb3J0IGNvbnN0IFRpbGRlID0gNTQ7XG5leHBvcnQgY29uc3QgQW5kID0gNTU7XG5leHBvcnQgY29uc3QgQ29uc3QgPSA1NjtcbmV4cG9ydCBjb25zdCBEZWJ1ZyA9IDU3O1xuZXhwb3J0IGNvbnN0IEZhbHNlID0gNTg7XG5leHBvcnQgY29uc3QgSW4gPSA1OTtcbmV4cG9ydCBjb25zdCBJbnN0YW5jZW9mID0gNjA7XG5leHBvcnQgY29uc3QgTmV3ID0gNjE7XG5leHBvcnQgY29uc3QgTnVsbCA9IDYyO1xuZXhwb3J0IGNvbnN0IFVuZGVmaW5lZCA9IDYzO1xuZXhwb3J0IGNvbnN0IE9mID0gNjQ7XG5leHBvcnQgY29uc3QgT3IgPSA2NTtcbmV4cG9ydCBjb25zdCBUcnVlID0gNjY7XG5leHBvcnQgY29uc3QgVHlwZW9mID0gNjc7XG5leHBvcnQgY29uc3QgVm9pZCA9IDY4O1xuZXhwb3J0IGNvbnN0IFdpdGggPSA2OTtcbiIsImltcG9ydCAqIGFzIEtFcnJvckNvZGUgZnJvbSBcIi4vdHlwZXMvY29kZXNcIjtcbmltcG9ydCB7IEthc3BlckVycm9yLCBLRXJyb3JDb2RlVHlwZSB9IGZyb20gXCIuL3R5cGVzL2Vycm9yXCI7XG5pbXBvcnQgKiBhcyBFeHByIGZyb20gXCIuL3R5cGVzL2V4cHJlc3Npb25zXCI7XG5pbXBvcnQgeyBBU1NJR05NRU5ULCBwcmVjZWRlbmNlLCBUb2tlbiwgdHlwZSBUb2tlblR5cGUgYXMgVG9rZW5JZCB9IGZyb20gXCIuL3R5cGVzL3Rva2VuXCI7XG5pbXBvcnQgKiBhcyBUb2tlblR5cGUgZnJvbSBcIi4vdHlwZXMvdG9rZW4taWRzXCI7XG5cbmV4cG9ydCBjbGFzcyBFeHByZXNzaW9uUGFyc2VyIHtcbiAgcHJpdmF0ZSBjdXJyZW50OiBudW1iZXI7XG4gIHByaXZhdGUgdG9rZW5zOiBUb2tlbltdO1xuICBwcml2YXRlIHNvdXJjZTogc3RyaW5nO1xuXG4gIHB1YmxpYyBwYXJzZSh0b2tlbnM6IFRva2VuW10sIHNvdXJjZSA9IFwiXCIpOiBFeHByLkV4cHJbXSB7XG4gICAgdGhpcy5jdXJyZW50ID0gMDtcbiAgICB0aGlzLnRva2VucyA9IHRva2VucztcbiAgICB0aGlzLnNvdXJjZSA9IHNvdXJjZTtcbiAgICBjb25zdCBleHByZXNzaW9uczogRXhwci5FeHByW10gPSBbXTtcbiAgICB3aGlsZSAoIXRoaXMuZW9mKCkpIHtcbiAgICAgIGV4cHJlc3Npb25zLnB1c2godGhpcy5leHByZXNzaW9uKCkpO1xuICAgIH1cbiAgICByZXR1cm4gZXhwcmVzc2lvbnM7XG4gIH1cblxuICBwcml2YXRlIG1hdGNoKC4uLnR5cGVzOiBUb2tlbklkW10pOiBUb2tlbiB8IHVuZGVmaW5lZCB7XG4gICAgZm9yIChjb25zdCB0eXBlIG9mIHR5cGVzKSB7XG4gICAgICBpZiAodGhpcy5jaGVjayh0eXBlKSkgcmV0dXJuIHRoaXMuYWR2YW5jZSgpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgYWR2YW5jZSgpOiBUb2tlbiB7XG4gICAgY29uc3QgdG9rZW4gPSB0aGlzLnBlZWsoKTtcbiAgICBpZiAodG9rZW4udHlwZSAhPT0gVG9rZW5UeXBlLkVvZikgdGhpcy5jdXJyZW50Kys7XG4gICAgcmV0dXJuIHRva2VuO1xuICB9XG5cbiAgcHJpdmF0ZSBwZWVrKCk6IFRva2VuIHtcbiAgICByZXR1cm4gdGhpcy50b2tlbnNbdGhpcy5jdXJyZW50XTtcbiAgfVxuXG4gIHByaXZhdGUgcHJldmlvdXMoKTogVG9rZW4ge1xuICAgIHJldHVybiB0aGlzLnRva2Vuc1t0aGlzLmN1cnJlbnQgLSAxXTtcbiAgfVxuXG4gIHByaXZhdGUgY2hlY2sodHlwZTogVG9rZW5JZCk6IGJvb2xlYW4ge1xuICAgIHJldHVybiB0aGlzLnBlZWsoKS50eXBlID09PSB0eXBlO1xuICB9XG5cbiAgcHJpdmF0ZSBlb2YoKTogYm9vbGVhbiB7XG4gICAgcmV0dXJuIHRoaXMuY2hlY2soVG9rZW5UeXBlLkVvZik7XG4gIH1cblxuICBwcml2YXRlIGNvbnN1bWUodHlwZTogVG9rZW5JZCwgbWVzc2FnZTogc3RyaW5nKTogVG9rZW4ge1xuICAgIGNvbnN0IHRva2VuID0gdGhpcy5wZWVrKCk7XG4gICAgaWYgKHRva2VuLnR5cGUgPT09IHR5cGUpIHJldHVybiB0aGlzLmFkdmFuY2UoKTtcbiAgICByZXR1cm4gdGhpcy5lcnJvcihLRXJyb3JDb2RlLlVORVhQRUNURURfVE9LRU4sIHRva2VuLCB7IG1lc3NhZ2U6IG1lc3NhZ2UsIHRva2VuOiB0b2tlbi5sZXhlbWUgfSk7XG4gIH1cblxuICBwcml2YXRlIGVycm9yKGNvZGU6IEtFcnJvckNvZGVUeXBlLCB0b2tlbjogVG9rZW4sIGFyZ3M6IGFueSA9IHt9KTogYW55IHtcbiAgICB0aHJvdyBuZXcgS2FzcGVyRXJyb3IoY29kZSwgYXJncywgeyBsaW5lOiB0b2tlbi5saW5lLCBjb2w6IHRva2VuLmNvbCwgc291cmNlOiB0aGlzLnNvdXJjZSB9KTtcbiAgfVxuXG4gIHB1YmxpYyBmb3JlYWNoKHRva2VuczogVG9rZW5bXSwgc291cmNlID0gXCJcIik6IEV4cHIuRXhwciB7XG4gICAgdGhpcy5zb3VyY2UgPSBzb3VyY2U7XG4gICAgdGhpcy5jdXJyZW50ID0gMDtcbiAgICB0aGlzLnRva2VucyA9IHRva2VucztcblxuICAgIGNvbnN0IG5hbWUgPSB0aGlzLmNvbnN1bWUoVG9rZW5UeXBlLklkZW50aWZpZXIsIFwiRXhwZWN0ZWQgYW4gQGVhY2ggdmFyaWFibGVcIik7XG4gICAgY29uc3Qga2V5ID0gdGhpcy5tYXRjaChUb2tlblR5cGUuV2l0aClcbiAgICAgID8gdGhpcy5jb25zdW1lKFRva2VuVHlwZS5JZGVudGlmaWVyLCAnRXhwZWN0ZWQgYSBuYW1lIGFmdGVyIFwid2l0aFwiJykgOiBudWxsO1xuICAgIHRoaXMuY29uc3VtZShUb2tlblR5cGUuT2YsICdFeHBlY3RlZCBcIm9mXCIgaW4gQGVhY2gnKTtcbiAgICBjb25zdCBpdGVyYWJsZSA9IHRoaXMuZXhwcmVzc2lvbigpO1xuICAgIHRoaXMuY29uc3VtZShUb2tlblR5cGUuRW9mLCBcIkV4cGVjdGVkIGVuZCBvZiBAZWFjaFwiKTtcblxuICAgIHJldHVybiBuZXcgRXhwci5FYWNoKG5hbWUsIGtleSwgaXRlcmFibGUsIG5hbWUubGluZSk7XG4gIH1cblxuICBwcml2YXRlIGV4cHJlc3Npb24oKTogRXhwci5FeHByIHtcbiAgICBjb25zdCBleHByZXNzaW9uID0gdGhpcy5hc3NpZ25tZW50KCk7XG4gICAgd2hpbGUgKHRoaXMubWF0Y2goVG9rZW5UeXBlLlNlbWljb2xvbikpIHsgLyogc2tpcCBzZXBhcmF0b3JzICovIH1cbiAgICByZXR1cm4gZXhwcmVzc2lvbjtcbiAgfVxuXG4gIHByaXZhdGUgYXNzaWdubWVudCgpOiBFeHByLkV4cHIge1xuICAgIGNvbnN0IGV4cHI6IEV4cHIuRXhwciA9IHRoaXMucGlwZWxpbmUoKTtcbiAgICBpZiAocHJlY2VkZW5jZSh0aGlzLnBlZWsoKS50eXBlKSA9PT0gQVNTSUdOTUVOVCkge1xuICAgICAgY29uc3Qgb3BlcmF0b3IgPSB0aGlzLmFkdmFuY2UoKTtcbiAgICAgIGNvbnN0IHJpZ2h0ID0gdGhpcy5hc3NpZ25tZW50KCk7XG4gICAgICAvLyBLZWVwIHRoZSBvcmlnaW5hbCB0YXJnZXQgaW4gdGhlIGNvbXBvdW5kIG9wZXJhdGlvbi4gVGhlIGludGVycHJldGVyXG4gICAgICAvLyBjYW4gdGhlbiByZXVzZSBpdHMgcmVzb2x2ZWQgcmVjZWl2ZXIgYW5kIGluZGV4IGZvciB0aGUgd3JpdGUuXG4gICAgICBjb25zdCB2YWx1ZSA9IG9wZXJhdG9yLnR5cGUgPT09IFRva2VuVHlwZS5FcXVhbFxuICAgICAgICA/IHJpZ2h0IDogbmV3IEV4cHIuQmluYXJ5KGV4cHIsIG9wZXJhdG9yLCByaWdodCwgb3BlcmF0b3IubGluZSk7XG4gICAgICBpZiAoZXhwciBpbnN0YW5jZW9mIEV4cHIuVmFyaWFibGUpIHJldHVybiBuZXcgRXhwci5Bc3NpZ24oZXhwci5uYW1lLCB2YWx1ZSwgZXhwci5saW5lKTtcbiAgICAgIGlmIChleHByIGluc3RhbmNlb2YgRXhwci5HZXQpIHJldHVybiBuZXcgRXhwci5TZXQoZXhwci5lbnRpdHksIGV4cHIua2V5LCB2YWx1ZSwgZXhwci5saW5lKTtcbiAgICAgIHRoaXMuZXJyb3IoS0Vycm9yQ29kZS5JTlZBTElEX0xWQUxVRSwgb3BlcmF0b3IpO1xuICAgIH1cbiAgICByZXR1cm4gZXhwcjtcbiAgfVxuXG4gIHByaXZhdGUgcGlwZWxpbmUoKTogRXhwci5FeHByIHtcbiAgICBsZXQgZXhwciA9IHRoaXMudGVybmFyeSgpO1xuICAgIHdoaWxlICh0aGlzLm1hdGNoKFRva2VuVHlwZS5QaXBlbGluZSkpIHtcbiAgICAgIGNvbnN0IHJpZ2h0ID0gdGhpcy50ZXJuYXJ5KCk7XG4gICAgICBleHByID0gbmV3IEV4cHIuUGlwZWxpbmUoZXhwciwgcmlnaHQsIGV4cHIubGluZSk7XG4gICAgfVxuICAgIHJldHVybiBleHByO1xuICB9XG5cbiAgcHJpdmF0ZSB0ZXJuYXJ5KCk6IEV4cHIuRXhwciB7XG4gICAgY29uc3QgZXhwciA9IHRoaXMubnVsbENvYWxlc2NpbmcoKTtcbiAgICBpZiAodGhpcy5tYXRjaChUb2tlblR5cGUuUXVlc3Rpb24pKSB7XG4gICAgICBjb25zdCB0aGVuRXhwcjogRXhwci5FeHByID0gdGhpcy50ZXJuYXJ5KCk7XG4gICAgICB0aGlzLmNvbnN1bWUoVG9rZW5UeXBlLkNvbG9uLCBgRXhwZWN0ZWQgXCI6XCIgYWZ0ZXIgdGVybmFyeSA/IGV4cHJlc3Npb25gKTtcbiAgICAgIGNvbnN0IGVsc2VFeHByOiBFeHByLkV4cHIgPSB0aGlzLnRlcm5hcnkoKTtcbiAgICAgIHJldHVybiBuZXcgRXhwci5UZXJuYXJ5KGV4cHIsIHRoZW5FeHByLCBlbHNlRXhwciwgZXhwci5saW5lKTtcbiAgICB9XG4gICAgcmV0dXJuIGV4cHI7XG4gIH1cblxuICBwcml2YXRlIG51bGxDb2FsZXNjaW5nKCk6IEV4cHIuRXhwciB7XG4gICAgY29uc3QgZXhwciA9IHRoaXMuYmluYXJ5KCk7XG4gICAgaWYgKHRoaXMubWF0Y2goVG9rZW5UeXBlLlF1ZXN0aW9uUXVlc3Rpb24pKSB7XG4gICAgICBjb25zdCByaWdodEV4cHI6IEV4cHIuRXhwciA9IHRoaXMubnVsbENvYWxlc2NpbmcoKTtcbiAgICAgIHJldHVybiBuZXcgRXhwci5OdWxsQ29hbGVzY2luZyhleHByLCByaWdodEV4cHIsIGV4cHIubGluZSk7XG4gICAgfVxuICAgIHJldHVybiBleHByO1xuICB9XG5cbiAgLy8gQmluYXJ5IG9wZXJhdG9ycyBhc3NvY2lhdGUgdG8gdGhlIGxlZnQuXG4gIHByaXZhdGUgYmluYXJ5KG1pbiA9IEFTU0lHTk1FTlQgKyAxKTogRXhwci5FeHByIHtcbiAgICBsZXQgbGVmdCA9IHRoaXMudW5hcnkoKTtcbiAgICB3aGlsZSAodHJ1ZSkge1xuICAgICAgY29uc3QgcmFuayA9IHByZWNlZGVuY2UodGhpcy5wZWVrKCkudHlwZSk7XG4gICAgICBpZiAocmFuayA8IG1pbikgcmV0dXJuIGxlZnQ7XG4gICAgICBjb25zdCBvcGVyYXRvciA9IHRoaXMuYWR2YW5jZSgpO1xuICAgICAgY29uc3QgcmlnaHQgPSB0aGlzLmJpbmFyeShyYW5rICsgMSk7XG4gICAgICBjb25zdCBOb2RlID0gb3BlcmF0b3IudHlwZSA9PT0gVG9rZW5UeXBlLkFuZCB8fCBvcGVyYXRvci50eXBlID09PSBUb2tlblR5cGUuT3JcbiAgICAgICAgPyBFeHByLkxvZ2ljYWwgOiBFeHByLkJpbmFyeTtcbiAgICAgIGxlZnQgPSBuZXcgTm9kZShsZWZ0LCBvcGVyYXRvciwgcmlnaHQsIG9wZXJhdG9yLmxpbmUpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgdW5hcnkoKTogRXhwci5FeHByIHtcbiAgICBjb25zdCBvcGVyYXRvciA9IHRoaXMubWF0Y2goXG4gICAgICBUb2tlblR5cGUuVHlwZW9mLFxuICAgICAgVG9rZW5UeXBlLk1pbnVzLFxuICAgICAgVG9rZW5UeXBlLkJhbmcsXG4gICAgICBUb2tlblR5cGUuVGlsZGUsXG4gICAgICBUb2tlblR5cGUuRG9sbGFyLFxuICAgICAgVG9rZW5UeXBlLlBsdXNQbHVzLFxuICAgICAgVG9rZW5UeXBlLk1pbnVzTWludXNcbiAgICApO1xuICAgIGlmIChvcGVyYXRvcikge1xuICAgICAgY29uc3QgcmlnaHQ6IEV4cHIuRXhwciA9IHRoaXMudW5hcnkoKTtcbiAgICAgIHJldHVybiBvcGVyYXRvci50eXBlID09PSBUb2tlblR5cGUuVHlwZW9mXG4gICAgICAgID8gbmV3IEV4cHIuVHlwZW9mKHJpZ2h0LCBvcGVyYXRvci5saW5lKSA6IG5ldyBFeHByLlVuYXJ5KG9wZXJhdG9yLCByaWdodCwgb3BlcmF0b3IubGluZSk7XG4gICAgfVxuICAgIGNvbnN0IGV4cHIgPSB0aGlzLmNhbGwoKTtcbiAgICBjb25zdCBwb3N0Zml4ID0gdGhpcy5tYXRjaChUb2tlblR5cGUuUGx1c1BsdXMsIFRva2VuVHlwZS5NaW51c01pbnVzKTtcbiAgICByZXR1cm4gcG9zdGZpeFxuICAgICAgPyBuZXcgRXhwci5Qb3N0Zml4KGV4cHIsIHBvc3RmaXgudHlwZSA9PT0gVG9rZW5UeXBlLlBsdXNQbHVzID8gMSA6IC0xLCBleHByLmxpbmUpIDogZXhwcjtcbiAgfVxuXG4gIHByaXZhdGUgY2FsbCgpOiBFeHByLkV4cHIge1xuICAgIGxldCBjb25zdHJ1Y3QgPSB0aGlzLm1hdGNoKFRva2VuVHlwZS5OZXcpO1xuICAgIGxldCBleHByID0gdGhpcy5wcmltYXJ5KCk7XG4gICAgd2hpbGUgKHRydWUpIHtcbiAgICAgIGNvbnN0IG9wdGlvbmFsID0gdGhpcy5tYXRjaChUb2tlblR5cGUuUXVlc3Rpb25Eb3QpO1xuICAgICAgaWYgKHRoaXMubWF0Y2goVG9rZW5UeXBlLkxlZnRQYXJlbikpIHtcbiAgICAgICAgLy8gT25seSB0aGUgZmlyc3QgYXJndW1lbnQgbGlzdCBiZWxvbmdzIHRvIHRoZSBjb25zdHJ1Y3Rvci5cbiAgICAgICAgY29uc3QgYXJncyA9IHRoaXMuZW50cmllcyhUb2tlblR5cGUuUmlnaHRQYXJlbiwgJ0V4cGVjdGVkIFwiKVwiIGFmdGVyIGFyZ3VtZW50cycpO1xuICAgICAgICBjb25zdCBjbG9zZSA9IHRoaXMucHJldmlvdXMoKTtcbiAgICAgICAgZXhwciA9IGNvbnN0cnVjdCA/IG5ldyBFeHByLk5ldyhleHByLCBhcmdzLCBjb25zdHJ1Y3QubGluZSlcbiAgICAgICAgICA6IG5ldyBFeHByLkNhbGwoZXhwciwgY2xvc2UsIGFyZ3MsIGNsb3NlLmxpbmUsICEhb3B0aW9uYWwpO1xuICAgICAgICBjb25zdHJ1Y3QgPSB1bmRlZmluZWQ7XG4gICAgICB9IGVsc2UgaWYgKHRoaXMubWF0Y2goVG9rZW5UeXBlLkxlZnRCcmFja2V0KSkge1xuICAgICAgICBjb25zdCBvcGVyYXRvciA9IG9wdGlvbmFsID8/IHRoaXMucHJldmlvdXMoKTtcbiAgICAgICAgY29uc3Qga2V5ID0gdGhpcy5leHByZXNzaW9uKCk7XG4gICAgICAgIHRoaXMuY29uc3VtZShUb2tlblR5cGUuUmlnaHRCcmFja2V0LCAnRXhwZWN0ZWQgXCJdXCIgYWZ0ZXIgYW4gaW5kZXgnKTtcbiAgICAgICAgZXhwciA9IG5ldyBFeHByLkdldChleHByLCBrZXksIG9wZXJhdG9yLnR5cGUsIG9wZXJhdG9yLmxpbmUpO1xuICAgICAgfSBlbHNlIGlmIChvcHRpb25hbCB8fCB0aGlzLm1hdGNoKFRva2VuVHlwZS5Eb3QpKSB7XG4gICAgICAgIGNvbnN0IG9wZXJhdG9yID0gdGhpcy5wcmV2aW91cygpO1xuICAgICAgICBjb25zdCBuYW1lID0gdGhpcy5wcm9wZXJ0eU5hbWUoKSA/IHRoaXMuYWR2YW5jZSgpXG4gICAgICAgICAgOiB0aGlzLmNvbnN1bWUoVG9rZW5UeXBlLklkZW50aWZpZXIsIFwiRXhwZWN0IHByb3BlcnR5IG5hbWUgYWZ0ZXIgJy4nXCIpO1xuICAgICAgICBleHByID0gbmV3IEV4cHIuR2V0KGV4cHIsIG5ldyBFeHByLktleShuYW1lLCBuYW1lLmxpbmUpLCBvcGVyYXRvci50eXBlLCBuYW1lLmxpbmUpO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgcmV0dXJuIGNvbnN0cnVjdCA/IG5ldyBFeHByLk5ldyhleHByLCBbXSwgY29uc3RydWN0LmxpbmUpIDogZXhwcjtcbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICAvLyBSZXN0b3JlIHRoZSBvcGVuaW5nIHBvc2l0aW9uIHdoZW4gdGhlIHBhcmVudGhlc2VzIGFyZSBhIGdyb3VwaW5nLlxuICBwcml2YXRlIGFycm93UGFyYW1zKCk6IFRva2VuW10gfCB1bmRlZmluZWQge1xuICAgIGNvbnN0IHN0YXJ0ID0gdGhpcy5jdXJyZW50O1xuICAgIGNvbnN0IHBhcmFtczogVG9rZW5bXSA9IFtdO1xuICAgIGlmICghdGhpcy5jaGVjayhUb2tlblR5cGUuUmlnaHRQYXJlbikpIHtcbiAgICAgIGRvIHtcbiAgICAgICAgY29uc3QgcGFyYW0gPSB0aGlzLm1hdGNoKFRva2VuVHlwZS5JZGVudGlmaWVyKTtcbiAgICAgICAgaWYgKCFwYXJhbSkge1xuICAgICAgICAgIHRoaXMuY3VycmVudCA9IHN0YXJ0O1xuICAgICAgICAgIHJldHVybjtcbiAgICAgICAgfVxuICAgICAgICBwYXJhbXMucHVzaChwYXJhbSk7XG4gICAgICB9IHdoaWxlICh0aGlzLm1hdGNoKFRva2VuVHlwZS5Db21tYSkpO1xuICAgIH1cbiAgICBpZiAodGhpcy5tYXRjaChUb2tlblR5cGUuUmlnaHRQYXJlbikgJiYgdGhpcy5tYXRjaChUb2tlblR5cGUuQXJyb3cpKSByZXR1cm4gcGFyYW1zO1xuICAgIHRoaXMuY3VycmVudCA9IHN0YXJ0O1xuICB9XG5cbiAgLy8gQ2FsbHMsIGxpc3RzIGFuZCBkaWN0aW9uYXJpZXMgc2hhcmUgc2VwYXJhdG9yIGFuZCBzcHJlYWQgc3ludGF4LlxuICBwcml2YXRlIGVudHJpZXMoY2xvc2U6IFRva2VuSWQsIG1lc3NhZ2U6IHN0cmluZyk6IEV4cHIuRXhwcltdIHtcbiAgICBjb25zdCB2YWx1ZXM6IEV4cHIuRXhwcltdID0gW107XG4gICAgaWYgKCF0aGlzLmNoZWNrKGNsb3NlKSkge1xuICAgICAgZG8ge1xuICAgICAgICBpZiAodGhpcy5tYXRjaChUb2tlblR5cGUuRG90RG90RG90KSkge1xuICAgICAgICAgIHZhbHVlcy5wdXNoKG5ldyBFeHByLlNwcmVhZCh0aGlzLmV4cHJlc3Npb24oKSwgdGhpcy5wcmV2aW91cygpLmxpbmUpKTtcbiAgICAgICAgfSBlbHNlIGlmIChjbG9zZSA9PT0gVG9rZW5UeXBlLlJpZ2h0QnJhY2UpIHtcbiAgICAgICAgICBjb25zdCBrZXkgPSB0aGlzLnByb3BlcnR5S2V5KCk7XG4gICAgICAgICAgY29uc3QgdmFsdWUgPSB0aGlzLm1hdGNoKFRva2VuVHlwZS5Db2xvbikgPyB0aGlzLmV4cHJlc3Npb24oKSA6IG5ldyBFeHByLlZhcmlhYmxlKGtleSwga2V5LmxpbmUpO1xuICAgICAgICAgIHZhbHVlcy5wdXNoKG5ldyBFeHByLlNldChudWxsLCBuZXcgRXhwci5LZXkoa2V5LCBrZXkubGluZSksIHZhbHVlLCBrZXkubGluZSkpO1xuICAgICAgICB9IGVsc2UgdmFsdWVzLnB1c2godGhpcy5leHByZXNzaW9uKCkpO1xuICAgICAgfSB3aGlsZSAodGhpcy5tYXRjaChUb2tlblR5cGUuQ29tbWEpKTtcbiAgICB9XG4gICAgdGhpcy5jb25zdW1lKGNsb3NlLCBtZXNzYWdlKTtcbiAgICByZXR1cm4gdmFsdWVzO1xuICB9XG5cbiAgcHJpdmF0ZSBwcm9wZXJ0eU5hbWUoKSB7XG4gICAgY29uc3QgdG9rZW4gPSB0aGlzLnBlZWsoKTtcbiAgICAvLyBUaGUgc3ltYm9saWMgJiYgYW5kIHx8IHRva2VucyBzaGFyZSBJRHMgd2l0aCBrZXl3b3JkIGFsaWFzZXMuXG4gICAgcmV0dXJuIHRva2VuLnR5cGUgPT09IFRva2VuVHlwZS5JZGVudGlmaWVyIHx8ICh0b2tlbi50eXBlID49IFRva2VuVHlwZS5BbmQgJiYgdG9rZW4ubGl0ZXJhbCAhPSBudWxsKTtcbiAgfVxuXG4gIHByaXZhdGUgcHJpbWFyeSgpOiBFeHByLkV4cHIge1xuICAgIGNvbnN0IHRva2VuID0gdGhpcy5hZHZhbmNlKCk7XG4gICAgY29uc3QgbGluZSA9IHRva2VuLmxpbmU7XG4gICAgc3dpdGNoICh0b2tlbi50eXBlKSB7XG4gICAgICBjYXNlIFRva2VuVHlwZS5GYWxzZTogcmV0dXJuIG5ldyBFeHByLkxpdGVyYWwoZmFsc2UsIGxpbmUpO1xuICAgICAgY2FzZSBUb2tlblR5cGUuVHJ1ZTogcmV0dXJuIG5ldyBFeHByLkxpdGVyYWwodHJ1ZSwgbGluZSk7XG4gICAgICBjYXNlIFRva2VuVHlwZS5OdWxsOiByZXR1cm4gbmV3IEV4cHIuTGl0ZXJhbChudWxsLCBsaW5lKTtcbiAgICAgIGNhc2UgVG9rZW5UeXBlLlVuZGVmaW5lZDogcmV0dXJuIG5ldyBFeHByLkxpdGVyYWwodW5kZWZpbmVkLCBsaW5lKTtcbiAgICAgIGNhc2UgVG9rZW5UeXBlLk51bWJlcjpcbiAgICAgIGNhc2UgVG9rZW5UeXBlLlN0cmluZzogcmV0dXJuIG5ldyBFeHByLkxpdGVyYWwodG9rZW4ubGl0ZXJhbCwgbGluZSk7XG4gICAgICBjYXNlIFRva2VuVHlwZS5UZW1wbGF0ZTogcmV0dXJuIG5ldyBFeHByLlRlbXBsYXRlKHRva2VuLmxpdGVyYWwsIGxpbmUpO1xuICAgICAgY2FzZSBUb2tlblR5cGUuSWRlbnRpZmllcjpcbiAgICAgICAgaWYgKHRoaXMubWF0Y2goVG9rZW5UeXBlLkFycm93KSkgcmV0dXJuIG5ldyBFeHByLkFycm93RnVuY3Rpb24oW3Rva2VuXSwgdGhpcy5leHByZXNzaW9uKCksIGxpbmUpO1xuICAgICAgICByZXR1cm4gbmV3IEV4cHIuVmFyaWFibGUodG9rZW4sIGxpbmUpO1xuICAgICAgY2FzZSBUb2tlblR5cGUuTGVmdFBhcmVuOiB7XG4gICAgICAgIGNvbnN0IHBhcmFtcyA9IHRoaXMuYXJyb3dQYXJhbXMoKTtcbiAgICAgICAgaWYgKHBhcmFtcykgcmV0dXJuIG5ldyBFeHByLkFycm93RnVuY3Rpb24ocGFyYW1zLCB0aGlzLmV4cHJlc3Npb24oKSwgdGhpcy5wcmV2aW91cygpLmxpbmUpO1xuICAgICAgICBjb25zdCBleHByID0gdGhpcy5leHByZXNzaW9uKCk7XG4gICAgICAgIHRoaXMuY29uc3VtZShUb2tlblR5cGUuUmlnaHRQYXJlbiwgJ0V4cGVjdGVkIFwiKVwiIGFmdGVyIGV4cHJlc3Npb24nKTtcbiAgICAgICAgcmV0dXJuIG5ldyBFeHByLkdyb3VwaW5nKGV4cHIsIGV4cHIubGluZSk7XG4gICAgICB9XG4gICAgICBjYXNlIFRva2VuVHlwZS5MZWZ0QnJhY2U6IHJldHVybiB0aGlzLmRpY3Rpb25hcnkoKTtcbiAgICAgIGNhc2UgVG9rZW5UeXBlLkxlZnRCcmFja2V0OiB7XG4gICAgICAgIGNvbnN0IHZhbHVlcyA9IHRoaXMuZW50cmllcyhUb2tlblR5cGUuUmlnaHRCcmFja2V0LCAnRXhwZWN0ZWQgXCJdXCIgYWZ0ZXIgYXJyYXknKTtcbiAgICAgICAgcmV0dXJuIG5ldyBFeHByLkxpc3QodmFsdWVzLCB2YWx1ZXMubGVuZ3RoID8gbGluZSA6IHRoaXMucHJldmlvdXMoKS5saW5lKTtcbiAgICAgIH1cbiAgICAgIGNhc2UgVG9rZW5UeXBlLlZvaWQ6IHJldHVybiBuZXcgRXhwci5Wb2lkKHRoaXMuZXhwcmVzc2lvbigpLCB0aGlzLnByZXZpb3VzKCkubGluZSk7XG4gICAgICBjYXNlIFRva2VuVHlwZS5EZWJ1ZzogcmV0dXJuIG5ldyBFeHByLkRlYnVnKHRoaXMuZXhwcmVzc2lvbigpLCB0aGlzLnByZXZpb3VzKCkubGluZSk7XG4gICAgICBkZWZhdWx0OiByZXR1cm4gdGhpcy5lcnJvcihLRXJyb3JDb2RlLkVYUEVDVEVEX0VYUFJFU1NJT04sIHRva2VuLCB7IHRva2VuOiB0b2tlbi5sZXhlbWUgfSk7XG4gICAgfVxuICB9XG5cbiAgcHVibGljIGRpY3Rpb25hcnkoKTogRXhwci5FeHByIHtcbiAgICBjb25zdCBsaW5lID0gdGhpcy5wcmV2aW91cygpLmxpbmU7XG4gICAgY29uc3QgcHJvcGVydGllcyA9IHRoaXMuZW50cmllcyhUb2tlblR5cGUuUmlnaHRCcmFjZSwgJ0V4cGVjdGVkIFwifVwiIGFmdGVyIG9iamVjdCcpO1xuICAgIHJldHVybiBuZXcgRXhwci5EaWN0aW9uYXJ5KHByb3BlcnRpZXMsIHByb3BlcnRpZXMubGVuZ3RoID8gbGluZSA6IHRoaXMucHJldmlvdXMoKS5saW5lKTtcbiAgfVxuXG4gIHByaXZhdGUgcHJvcGVydHlLZXkoKTogVG9rZW4ge1xuICAgIGNvbnN0IGtleSA9IHRoaXMucGVlaygpO1xuICAgIGNvbnN0IG5hbWVkID0gdGhpcy5wcm9wZXJ0eU5hbWUoKSAmJiB0aGlzLnRva2Vuc1t0aGlzLmN1cnJlbnQgKyAxXS50eXBlID09PSBUb2tlblR5cGUuQ29sb247XG4gICAgaWYgKCFuYW1lZCAmJiBrZXkudHlwZSAhPT0gVG9rZW5UeXBlLklkZW50aWZpZXIgJiYga2V5LnR5cGUgIT09IFRva2VuVHlwZS5TdHJpbmcgJiYga2V5LnR5cGUgIT09IFRva2VuVHlwZS5OdW1iZXIpIHtcbiAgICAgIHRoaXMuZXJyb3IoS0Vycm9yQ29kZS5JTlZBTElEX0RJQ1RJT05BUllfS0VZLCBrZXksIHsgdG9rZW46IGtleS5sZXhlbWUgfSk7XG4gICAgfVxuICAgIHJldHVybiB0aGlzLmFkdmFuY2UoKTtcbiAgfVxufVxuIiwiaW1wb3J0IHsgVU5FWFBFQ1RFRF9FT0YsIFVOVEVSTUlOQVRFRF9DT01NRU5ULCBVTlRFUk1JTkFURURfU1RSSU5HIH0gZnJvbSBcIi4vdHlwZXMvY29kZXNcIjtcbmltcG9ydCB7IEthc3BlckVycm9yLCB0eXBlIEthc3BlckVycm9yT3B0aW9ucyB9IGZyb20gXCIuL3R5cGVzL2Vycm9yXCI7XG5cbi8vIEVuZCBvZmZzZXQgYWZ0ZXIgYSBjb21tZW50IHN0YXJ0aW5nIGF0IHRoZSBzbGFzaCwgemVybyBmb3IgZGl2aXNpb24sXG4vLyBvciAtMSBmb3IgYW4gdW50ZXJtaW5hdGVkIGJsb2NrLiBMaW5lIGNvbW1lbnRzIGNhbiBlbmQgYXQgRU9GLlxuZXhwb3J0IGZ1bmN0aW9uIGNvbW1lbnRFbmQodGV4dDogc3RyaW5nLCBzbGFzaDogbnVtYmVyKSB7XG4gIGNvbnN0IGtpbmQgPSB0ZXh0W3NsYXNoICsgMV07XG4gIGlmIChraW5kICE9PSBcIi9cIiAmJiBraW5kICE9PSBcIipcIikgcmV0dXJuIDA7XG4gIGNvbnN0IGxpbmUgPSBraW5kID09PSBcIi9cIjtcbiAgY29uc3QgZW5kID0gdGV4dC5pbmRleE9mKGxpbmUgPyBcIlxcblwiIDogXCIqL1wiLCBzbGFzaCArIDIpO1xuICByZXR1cm4gZW5kIDwgMCA/IChsaW5lID8gdGV4dC5sZW5ndGggOiAtMSkgOiBlbmQgKyAobGluZSA/IDEgOiAyKTtcbn1cblxuLy8gc3RhcnQgcG9pbnRzIGp1c3QgcGFzdCB0aGUgb3BlbmVyLiBDb3VudCBpbmRpdmlkdWFsIG9iamVjdCBicmFjZXMsIGlnbm9yaW5nXG4vLyBkZWxpbWl0ZXJzIGluc2lkZSB0aGUgc3RyaW5nIGFuZCBjb21tZW50IGZvcm1zIGFjY2VwdGVkIGJ5IFNjYW5uZXIuXG5leHBvcnQgZnVuY3Rpb24gaW50ZXJwb2xhdGlvbkVuZCh0ZXh0OiBzdHJpbmcsIHN0YXJ0OiBudW1iZXIsIHJhdz86IEthc3BlckVycm9yT3B0aW9ucykge1xuICBsZXQgZGVwdGggPSAwLCBxdW90ZSA9IFwiXCI7XG4gIGZvciAobGV0IGkgPSBzdGFydDsgaSA8IHRleHQubGVuZ3RoOyBpKyspIHtcbiAgICBsZXQgYyA9IHRleHRbaV07XG4gICAgaWYgKHJhdyAmJiBjID09PSBcIiZcIikge1xuICAgICAgaWYgKHRleHQuc3RhcnRzV2l0aChcIiZxdW90O1wiLCBpKSkgYyA9ICdcIic7XG4gICAgICBpZiAodGV4dC5zdGFydHNXaXRoKFwiJmFwb3M7XCIsIGkpKSBjID0gXCInXCI7XG4gICAgfVxuICAgIGlmIChxdW90ZSkge1xuICAgICAgaWYgKGMgPT09IHF1b3RlKSBxdW90ZSA9IFwiXCI7XG4gICAgfSBlbHNlIGlmIChjID09PSAnXCInIHx8IGMgPT09IFwiJ1wiIHx8IGMgPT09IFwiYFwiKSBxdW90ZSA9IGM7XG4gICAgZWxzZSBpZiAoYyA9PT0gXCJ7XCIpIGRlcHRoKys7XG4gICAgZWxzZSBpZiAoYyA9PT0gXCJ9XCIpIHtcbiAgICAgIGlmIChkZXB0aCkgZGVwdGgtLTtcbiAgICAgIGVsc2UgaWYgKHRleHRbc3RhcnQgLSAyXSA9PT0gXCIkXCIgfHwgdGV4dFtpICsgMV0gPT09IFwifVwiKSByZXR1cm4gaTtcbiAgICB9IGVsc2UgaWYgKGMgPT09IFwiL1wiKSB7XG4gICAgICBjb25zdCBlbmQgPSBjb21tZW50RW5kKHRleHQsIGkpO1xuICAgICAgaWYgKGVuZCA8IDApIHRocm93IG5ldyBLYXNwZXJFcnJvcihVTlRFUk1JTkFURURfQ09NTUVOVCwge30sIHJhdyk7XG4gICAgICBpZiAoZW5kKSBpID0gZW5kIC0gMTtcbiAgICB9XG4gIH1cbiAgaWYgKHF1b3RlKSB0aHJvdyBuZXcgS2FzcGVyRXJyb3IoVU5URVJNSU5BVEVEX1NUUklORywgeyBxdW90ZTogcXVvdGUgfSwgcmF3KTtcbiAgdGhyb3cgbmV3IEthc3BlckVycm9yKFVORVhQRUNURURfRU9GLCB7IGVvZkVycm9yOiBcIlVuY2xvc2VkIGludGVycG9sYXRpb25cIiB9LCByYXcpO1xufVxuIiwiZXhwb3J0IGZ1bmN0aW9uIGlzRGlnaXQoY2hhcjogc3RyaW5nKTogYm9vbGVhbiB7XG4gIHJldHVybiBjaGFyID49IFwiMFwiICYmIGNoYXIgPD0gXCI5XCI7XG59XG5cbmV4cG9ydCBmdW5jdGlvbiBpc0FscGhhKGNoYXI6IHN0cmluZyk6IGJvb2xlYW4ge1xuICByZXR1cm4gKFxuICAgIChjaGFyID49IFwiYVwiICYmIGNoYXIgPD0gXCJ6XCIpIHx8IChjaGFyID49IFwiQVwiICYmIGNoYXIgPD0gXCJaXCIpIHx8IGNoYXIgPT09IFwiJFwiIHx8IGNoYXIgPT09IFwiX1wiXG4gICk7XG59XG5cbmV4cG9ydCBmdW5jdGlvbiBpc0FscGhhTnVtZXJpYyhjaGFyOiBzdHJpbmcpOiBib29sZWFuIHtcbiAgcmV0dXJuIGlzQWxwaGEoY2hhcikgfHwgaXNEaWdpdChjaGFyKTtcbn1cbiIsImltcG9ydCB7IGlzQWxwaGEsIGlzQWxwaGFOdW1lcmljLCBpc0RpZ2l0IH0gZnJvbSBcIi4vdXRpbHNcIjtcbmltcG9ydCB7IGNvbW1lbnRFbmQgfSBmcm9tIFwiLi9pbnRlcnBvbGF0aW9uXCI7XG5pbXBvcnQgeyBkZWZpbml0aW9ucywgVG9rZW4sIHR5cGUgVG9rZW5UeXBlIGFzIFRva2VuSWQgfSBmcm9tIFwiLi90eXBlcy90b2tlblwiO1xuaW1wb3J0ICogYXMgVG9rZW5UeXBlIGZyb20gXCIuL3R5cGVzL3Rva2VuLWlkc1wiO1xuaW1wb3J0ICogYXMgS0Vycm9yQ29kZSBmcm9tIFwiLi90eXBlcy9jb2Rlc1wiO1xuaW1wb3J0IHsgS2FzcGVyRXJyb3IgfSBmcm9tIFwiLi90eXBlcy9lcnJvclwiO1xuXG4vLyBJbmRleCBjaGlsZHJlbiBieSBjaGFyYWN0ZXIgY29kZS4gQSBsZWFmIGhhcyBsZW5ndGggemVyby5cbmludGVyZmFjZSBPcGVyYXRvciBleHRlbmRzIEFycmF5PE9wZXJhdG9yPiB7XG4gIHR5cGU/OiBUb2tlbklkO1xufVxuXG4vLyBFYWNoIHByZWZpeCBvZiBhIG11bHRpLWNoYXJhY3RlciBvcGVyYXRvciBpcyBpdHNlbGYgYSB2YWxpZCB0b2tlbi5cbi8vIEJ1aWxkIGEgcHJlZml4IHRyZWUgb25jZSB0byBtYXRjaCB0aGUgbG9uZ2VzdCBzcGVsbGluZyB3aXRob3V0IG1ha2luZ1xuLy8gdGVtcG9yYXJ5IHN1YnN0cmluZ3Mgb24gZWFjaCBzY2FuLlxuZnVuY3Rpb24gbG9va3VwVGFibGVzKCkge1xuICBjb25zdCB3b3JkczogUmVjb3JkPHN0cmluZywgVG9rZW5JZD4gPSBPYmplY3QuY3JlYXRlKG51bGwpO1xuICBjb25zdCByb290OiBPcGVyYXRvciA9IFtdO1xuICBkZWZpbml0aW9ucy5mb3JFYWNoKChbbmFtZSwgLCAuLi5zeW1ib2xzXSwgaW5kZXgpID0+IHtcbiAgICBjb25zdCB0eXBlID0gaW5kZXggYXMgVG9rZW5JZDtcbiAgICBpZiAodHlwZSA+PSBUb2tlblR5cGUuQW5kKSB3b3Jkc1tuYW1lLnRvTG93ZXJDYXNlKCldID0gdHlwZTtcbiAgICBmb3IgKGNvbnN0IHN5bWJvbCBvZiBzeW1ib2xzKSB7XG4gICAgICBsZXQgbm9kZSA9IHJvb3Q7XG4gICAgICBmb3IgKGNvbnN0IGNoYXIgb2Ygc3ltYm9sKSB7XG4gICAgICAgIG5vZGUgPSBub2RlW2NoYXIuY2hhckNvZGVBdCgwKV0gPz89IFtdO1xuICAgICAgfVxuICAgICAgbm9kZS50eXBlID0gdHlwZTtcbiAgICB9XG4gIH0pO1xuICByZXR1cm4geyB3b3Jkczogd29yZHMsIG9wZXJhdG9yczogcm9vdCB9O1xufVxuY29uc3QgdGFibGVzID0gLyogQF9fUFVSRV9fICovIGxvb2t1cFRhYmxlcygpO1xuXG5mdW5jdGlvbiBudW1iZXJFbmQoc291cmNlOiBzdHJpbmcsIGN1cnJlbnQ6IG51bWJlcikge1xuICB3aGlsZSAoaXNEaWdpdChzb3VyY2UuY2hhckF0KGN1cnJlbnQpKSkgY3VycmVudCsrO1xuICBpZiAoc291cmNlW2N1cnJlbnRdID09PSBcIi5cIiAmJiBpc0RpZ2l0KHNvdXJjZS5jaGFyQXQoY3VycmVudCArIDEpKSkge1xuICAgIGN1cnJlbnQrKztcbiAgICB3aGlsZSAoaXNEaWdpdChzb3VyY2UuY2hhckF0KGN1cnJlbnQpKSkgY3VycmVudCsrO1xuICB9XG4gIGlmIChzb3VyY2VbY3VycmVudF0gPT09IFwiZVwiIHx8IHNvdXJjZVtjdXJyZW50XSA9PT0gXCJFXCIpIHtcbiAgICBjdXJyZW50Kys7XG4gICAgaWYgKHNvdXJjZVtjdXJyZW50XSA9PT0gXCItXCIgfHwgc291cmNlW2N1cnJlbnRdID09PSBcIitcIikgY3VycmVudCsrO1xuICAgIHdoaWxlIChpc0RpZ2l0KHNvdXJjZS5jaGFyQXQoY3VycmVudCkpKSBjdXJyZW50Kys7XG4gIH1cbiAgcmV0dXJuIGN1cnJlbnQ7XG59XG5cbmV4cG9ydCBjbGFzcyBTY2FubmVyIHtcbiAgLyoqIFNvdXJjZSBmcm9tIHRoZSBtb3N0IHJlY2VudCBzY2FuLiAqL1xuICBwdWJsaWMgc291cmNlOiBzdHJpbmc7XG4gIC8qKiBUb2tlbnMgZW1pdHRlZCBzbyBmYXIsIGluY2x1ZGluZyBhIHBhcnRpYWwgcmVzdWx0IGlmIHNjYW5uaW5nIGZhaWxzLiAqL1xuICBwdWJsaWMgdG9rZW5zOiBUb2tlbltdO1xuXG4gIHB1YmxpYyBzY2FuKHNvdXJjZTogc3RyaW5nKTogVG9rZW5bXSB7XG4gICAgdGhpcy5zb3VyY2UgPSBzb3VyY2U7XG4gICAgY29uc3QgdG9rZW5zOiBUb2tlbltdID0gW107XG4gICAgdGhpcy50b2tlbnMgPSB0b2tlbnM7XG4gICAgLy8gQ29sdW1ucyBjb3VudCBmcm9tIHRoZSBtb3N0IHJlY2VudCBuZXdsaW5lIHRvIHRoZSBlbmQgb2YgZWFjaCB0b2tlbi5cbiAgICBsZXQgY3VycmVudCA9IDAsIGxpbmUgPSAxLCBsaW5lU3RhcnQgPSAwO1xuXG4gICAgd2hpbGUgKGN1cnJlbnQgPCBzb3VyY2UubGVuZ3RoKSB7XG4gICAgICBjb25zdCBzdGFydCA9IGN1cnJlbnQ7XG4gICAgICBjb25zdCBjaGFyID0gc291cmNlW2N1cnJlbnQrK107XG4gICAgICBpZiAoY2hhciA9PT0gXCJcXG5cIikge1xuICAgICAgICBsaW5lKys7XG4gICAgICAgIGxpbmVTdGFydCA9IGN1cnJlbnQ7XG4gICAgICAgIGNvbnRpbnVlO1xuICAgICAgfVxuICAgICAgaWYgKGNoYXIgPT09IFwiIFwiIHx8IGNoYXIgPT09IFwiXFx0XCIgfHwgY2hhciA9PT0gXCJcXHJcIikgY29udGludWU7XG5cbiAgICAgIGNvbnN0IGNvbW1lbnQgPSBjaGFyID09PSBcIi9cIiAmJiBjb21tZW50RW5kKHNvdXJjZSwgc3RhcnQpO1xuICAgICAgbGV0IHR5cGU6IFRva2VuSWQsIHRleHQ6IHN0cmluZywgbGl0ZXJhbDogc3RyaW5nIHwgbnVtYmVyIHwgbnVsbCA9IG51bGw7XG4gICAgICBpZiAoY29tbWVudCB8fCBjaGFyID09PSBcIidcIiB8fCBjaGFyID09PSAnXCInIHx8IGNoYXIgPT09IFwiYFwiKSB7XG4gICAgICAgIC8vIE9ubHkgc3RyaW5ncyBhbmQgY29tbWVudHMgY2FuIHNwYW4gbGluZXMuIEEgbWlzc2luZyB0ZXJtaW5hdG9yXG4gICAgICAgIC8vIHN0aWxsIGFkdmFuY2VzIHRvIEVPRiBzbyB0aGUgZGlhZ25vc3RpYyBoYXMgdGhlIHJpZ2h0IGxvY2F0aW9uLlxuICAgICAgICBjb25zdCBlbmQgPSBjb21tZW50IHx8IHNvdXJjZS5pbmRleE9mKGNoYXIsIGN1cnJlbnQpO1xuICAgICAgICB3aGlsZSAoY3VycmVudCA8IChlbmQgPCAwID8gc291cmNlLmxlbmd0aCA6IGVuZCkpIHtcbiAgICAgICAgICBpZiAoc291cmNlW2N1cnJlbnQrK10gPT09IFwiXFxuXCIpIHtcbiAgICAgICAgICAgIGxpbmUrKztcbiAgICAgICAgICAgIGxpbmVTdGFydCA9IGN1cnJlbnQ7XG4gICAgICAgICAgfVxuICAgICAgICB9XG4gICAgICAgIGlmIChlbmQgPCAwKSB7XG4gICAgICAgICAgY29uc3QgbG9jYXRpb24gPSB7IHNvdXJjZTogc291cmNlLCBsaW5lOiBsaW5lLCBjb2w6IGN1cnJlbnQgLSBsaW5lU3RhcnQgKyAxIH07XG4gICAgICAgICAgaWYgKGNvbW1lbnQpIHRocm93IG5ldyBLYXNwZXJFcnJvcihLRXJyb3JDb2RlLlVOVEVSTUlOQVRFRF9DT01NRU5ULCB7fSwgbG9jYXRpb24pO1xuICAgICAgICAgIHRocm93IG5ldyBLYXNwZXJFcnJvcihLRXJyb3JDb2RlLlVOVEVSTUlOQVRFRF9TVFJJTkcsIHsgcXVvdGU6IGNoYXIgfSwgbG9jYXRpb24pO1xuICAgICAgICB9XG4gICAgICAgIGlmIChjb21tZW50KSBjb250aW51ZTtcbiAgICAgICAgdHlwZSA9IGNoYXIgPT09IFwiYFwiID8gVG9rZW5UeXBlLlRlbXBsYXRlIDogVG9rZW5UeXBlLlN0cmluZztcbiAgICAgICAgY3VycmVudCsrO1xuICAgICAgICB0ZXh0ID0gc291cmNlLnNsaWNlKHN0YXJ0LCBjdXJyZW50KTtcbiAgICAgICAgbGl0ZXJhbCA9IHRleHQuc2xpY2UoMSwgLTEpO1xuICAgICAgfSBlbHNlIGlmIChpc0FscGhhKGNoYXIpKSB7XG4gICAgICAgIHdoaWxlIChpc0FscGhhTnVtZXJpYyhzb3VyY2UuY2hhckF0KGN1cnJlbnQpKSkgY3VycmVudCsrO1xuICAgICAgICB0ZXh0ID0gc291cmNlLnNsaWNlKHN0YXJ0LCBjdXJyZW50KTtcbiAgICAgICAgdHlwZSA9IHRhYmxlcy53b3Jkc1t0ZXh0LnRvTG93ZXJDYXNlKCldID8/IFRva2VuVHlwZS5JZGVudGlmaWVyO1xuICAgICAgICBsaXRlcmFsID0gdGV4dDtcbiAgICAgIH0gZWxzZSBpZiAoaXNEaWdpdChjaGFyKSkge1xuICAgICAgICBjdXJyZW50ID0gbnVtYmVyRW5kKHNvdXJjZSwgY3VycmVudCk7XG4gICAgICAgIHRleHQgPSBzb3VyY2Uuc2xpY2Uoc3RhcnQsIGN1cnJlbnQpO1xuICAgICAgICB0eXBlID0gVG9rZW5UeXBlLk51bWJlcjtcbiAgICAgICAgbGl0ZXJhbCA9IE51bWJlcih0ZXh0KTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIGxldCBvcCA9IHRhYmxlcy5vcGVyYXRvcnNbY2hhci5jaGFyQ29kZUF0KDApXTtcbiAgICAgICAgaWYgKCFvcCkge1xuICAgICAgICAgIHRocm93IG5ldyBLYXNwZXJFcnJvcihLRXJyb3JDb2RlLlVORVhQRUNURURfQ0hBUkFDVEVSLCB7IGNoYXI6IGNoYXIgfSxcbiAgICAgICAgICAgIHsgc291cmNlOiBzb3VyY2UsIGxpbmU6IGxpbmUsIGNvbDogY3VycmVudCAtIGxpbmVTdGFydCArIDEgfSk7XG4gICAgICAgIH1cbiAgICAgICAgd2hpbGUgKG9wLmxlbmd0aCkge1xuICAgICAgICAgIGNvbnN0IGxvbmdlciA9IG9wW3NvdXJjZS5jaGFyQ29kZUF0KGN1cnJlbnQpXTtcbiAgICAgICAgICBpZiAoIWxvbmdlcikgYnJlYWs7XG4gICAgICAgICAgY3VycmVudCsrO1xuICAgICAgICAgIG9wID0gbG9uZ2VyO1xuICAgICAgICB9XG4gICAgICAgIHR5cGUgPSBvcC50eXBlO1xuICAgICAgICB0ZXh0ID0gc291cmNlLnNsaWNlKHN0YXJ0LCBjdXJyZW50KTtcbiAgICAgIH1cbiAgICAgIHRva2Vucy5wdXNoKG5ldyBUb2tlbih0eXBlLCB0ZXh0LCBsaXRlcmFsLCBsaW5lLCBjdXJyZW50IC0gbGluZVN0YXJ0ICsgMSkpO1xuICAgIH1cbiAgICB0b2tlbnMucHVzaChuZXcgVG9rZW4oVG9rZW5UeXBlLkVvZiwgXCJcIiwgbnVsbCwgbGluZSwgMCkpO1xuICAgIHJldHVybiB0b2tlbnM7XG4gIH1cbn1cbiIsImV4cG9ydCBjbGFzcyBTY29wZSB7XG4gIHB1YmxpYyB2YWx1ZXM6IFJlY29yZDxzdHJpbmcsIGFueT47XG4gIHB1YmxpYyBwYXJlbnQ6IFNjb3BlO1xuICAvLyBQcm9qZWN0aW9uIGJlbG9uZ3MgdG8gdGhlIGxpdmUgcmVuZGVyLCBuZXZlciB0byByZXRhaW5lZCBzbG90IGFycmF5cy5cbiAgcHVibGljIGNhbGxlcj86IFNjb3BlO1xuXG4gIGNvbnN0cnVjdG9yKHBhcmVudD86IFNjb3BlLCBlbnRpdHk/OiBSZWNvcmQ8c3RyaW5nLCBhbnk+LCBwdWJsaWMga2V5ZWQ6IGJvb2xlYW4gPSBwYXJlbnQ/LmtleWVkID8/IGZhbHNlKSB7XG4gICAgdGhpcy5wYXJlbnQgPSBwYXJlbnQgPz8gbnVsbDtcbiAgICB0aGlzLmNhbGxlciA9IHBhcmVudD8uY2FsbGVyO1xuICAgIHRoaXMudmFsdWVzID0gZW50aXR5ID8/IHt9O1xuICB9XG5cbiAgcHVibGljIGluaXQoZW50aXR5PzogUmVjb3JkPHN0cmluZywgYW55Pik6IHZvaWQge1xuICAgIHRoaXMudmFsdWVzID0gZW50aXR5ID8/IHt9O1xuICB9XG5cbiAgcHVibGljIHNldChuYW1lOiBzdHJpbmcsIHZhbHVlOiBhbnkpIHtcbiAgICB0aGlzLnZhbHVlc1tuYW1lXSA9IHZhbHVlO1xuICB9XG5cbiAgcHVibGljIGdldChrZXk6IHN0cmluZyk6IGFueSB7XG4gICAgY29uc3QgdmFsdWUgPSB0aGlzLnZhbHVlc1trZXldO1xuICAgIGlmICh2YWx1ZSAhPT0gdW5kZWZpbmVkKSByZXR1cm4gdmFsdWU7XG5cbiAgICBjb25zdCBpbXBvcnRlZCA9ICh0aGlzLnZhbHVlcy5jb25zdHJ1Y3RvciBhcyBhbnkpPy4kaW1wb3J0cz8uW2tleV07XG4gICAgaWYgKGltcG9ydGVkICE9PSB1bmRlZmluZWQpIHJldHVybiBpbXBvcnRlZDtcblxuICAgIGlmICh0aGlzLnBhcmVudCAhPT0gbnVsbCkge1xuICAgICAgcmV0dXJuIHRoaXMucGFyZW50LmdldChrZXkpO1xuICAgIH1cblxuICAgIHJldHVybiB3aW5kb3dba2V5IGFzIGtleW9mIHR5cGVvZiB3aW5kb3ddO1xuICB9XG59XG5cbi8vIEFuIHVuZGVmaW5lZCBiaW5kaW5nIHN0aWxsIHNoYWRvd3MgdGhlIG91dGVyIG5hbWUuXG5leHBvcnQgY2xhc3MgTG9jYWxTY29wZSBleHRlbmRzIFNjb3BlIHtcbiAgcHVibGljIGdldChrZXk6IHN0cmluZyk6IGFueSB7XG4gICAgcmV0dXJuIGtleSBpbiB0aGlzLnZhbHVlcyA/IHRoaXMudmFsdWVzW2tleV0gOiB0aGlzLnBhcmVudC5nZXQoa2V5KTtcbiAgfVxufVxuXG4vLyBFdmVudHMgYW5kIGFycm93cyBpbnRyb2R1Y2UgdGVtcG9yYXJ5IGJpbmRpbmdzLiBFeGlzdGluZyBuYW1lcyBiZWxvbmcgdG9cbi8vIHRoZWlyIG5lYXJlc3QgbGV4aWNhbCBzY29wZS4gTmV2ZXIgYXNzaWduIHRocm91Z2ggYSBjb21wb25lbnQgYm91bmRhcnkuXG5leHBvcnQgY2xhc3MgQ2FsbGJhY2tTY29wZSBleHRlbmRzIExvY2FsU2NvcGUge1xuICBwdWJsaWMgc2V0KG5hbWU6IHN0cmluZywgdmFsdWU6IGFueSkge1xuICAgIGlmIChuYW1lIGluIHRoaXMudmFsdWVzKSByZXR1cm4gc3VwZXIuc2V0KG5hbWUsIHZhbHVlKTtcbiAgICBmb3IgKGxldCBzY29wZSA9IHRoaXMucGFyZW50OyBzY29wZTsgc2NvcGUgPSBzY29wZS5wYXJlbnQpIHtcbiAgICAgIGlmIChuYW1lIGluIHNjb3BlLnZhbHVlcykge1xuICAgICAgICBzY29wZS52YWx1ZXNbbmFtZV0gPSB2YWx1ZTtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuICAgICAgaWYgKFwiJGluc3RhbmNlXCIgaW4gc2NvcGUudmFsdWVzKSBicmVhaztcbiAgICB9XG4gICAgc3VwZXIuc2V0KG5hbWUsIHZhbHVlKTtcbiAgfVxufVxuIiwiaW1wb3J0IHsgaW50ZXJwb2xhdGlvbkVuZCB9IGZyb20gXCIuL2ludGVycG9sYXRpb25cIjtcbmltcG9ydCAqIGFzIEV4cHIgZnJvbSBcIi4vdHlwZXMvZXhwcmVzc2lvbnNcIjtcbmltcG9ydCB7IFNjYW5uZXIgfSBmcm9tIFwiLi9zY2FubmVyXCI7XG5pbXBvcnQgeyBFeHByZXNzaW9uUGFyc2VyIGFzIFBhcnNlciB9IGZyb20gXCIuL2V4cHJlc3Npb24tcGFyc2VyXCI7XG5pbXBvcnQgeyBTY29wZSwgQ2FsbGJhY2tTY29wZSB9IGZyb20gXCIuL3Njb3BlXCI7XG5pbXBvcnQgKiBhcyBUb2tlblR5cGUgZnJvbSBcIi4vdHlwZXMvdG9rZW4taWRzXCI7XG5pbXBvcnQgKiBhcyBLRXJyb3JDb2RlIGZyb20gXCIuL3R5cGVzL2NvZGVzXCI7XG5pbXBvcnQgeyBLYXNwZXJFcnJvciwgS0Vycm9yQ29kZVR5cGUgfSBmcm9tIFwiLi90eXBlcy9lcnJvclwiO1xuXG4vLyBPbmx5IGFuIHVuYnJva2VuIG1lbWJlci9jYWxsIGNoYWluIHByb3BhZ2F0ZXMgYSBzaG9ydCBjaXJjdWl0LiBBIG5vcm1hbFxuLy8gdW5kZWZpbmVkIHJlc3VsdCAoaW5jbHVkaW5nIG9uZSBmcm9tIGEgbWV0aG9kKSBzdGlsbCByZXF1aXJlcyBhIG5ldyA/LlxuY29uc3Qgc2tpcHBlZCA9IFN5bWJvbCgpO1xuY29uc3QgdW53cmFwID0gKHZhbHVlOiBhbnkpID0+IHZhbHVlID09PSBza2lwcGVkID8gdW5kZWZpbmVkIDogdmFsdWU7XG5cbmV4cG9ydCBjbGFzcyBJbnRlcnByZXRlciBpbXBsZW1lbnRzIEV4cHIuRXhwclZpc2l0b3I8YW55PiB7XG4gIHB1YmxpYyBzY29wZSA9IG5ldyBTY29wZSgpO1xuICBwcml2YXRlIHNjYW5uZXIgPSBuZXcgU2Nhbm5lcigpO1xuICBwcml2YXRlIHBhcnNlciA9IG5ldyBQYXJzZXIoKTtcblxuICAvLyBDYWNoZWQgdHJlZXMgbXVzdCBuZXZlciByZXRhaW4gY29tcG9uZW50IGluc3RhbmNlcyBvciBldmVudCBvYmplY3RzLlxuICBjb25zdHJ1Y3Rvcihwcml2YXRlIHJlY29yZFJlc3VsdHMgPSB0cnVlKSB7fVxuXG4gIC8qKiBFdmFsdWF0ZSBvbmUgZXhwcmVzc2lvbi4gQSBjb250aW51b3VzIG1lbWJlci9jYWxsIGNoYWluIHJlc29sdmVzIGFzIGEgdW5pdC4gKi9cbiAgcHVibGljIGV2YWx1YXRlKGV4cHI6IEV4cHIuRXhwcik6IGFueSB7XG4gICAgY29uc3QgcmVzdWx0ID0gZXhwci5hY2NlcHQodGhpcyk7XG4gICAgaWYgKHRoaXMucmVjb3JkUmVzdWx0cykgZXhwci5yZXN1bHQgPSByZXN1bHQ7XG4gICAgcmV0dXJuIHJlc3VsdDtcbiAgfVxuXG4gIHByaXZhdGUgbWVtYmVyKGV4cHI6IEV4cHIuR2V0LCByZWY/OiB7IHJlY2VpdmVyPzogYW55IH0pIHtcbiAgICBjb25zdCByZWNlaXZlciA9IGV4cHIuZW50aXR5IGluc3RhbmNlb2YgRXhwci5WYXJpYWJsZSA/IHRoaXMuZXZhbHVhdGUoZXhwci5lbnRpdHkpIDogdGhpcy5jaGFpbihleHByLmVudGl0eSk7XG4gICAgaWYgKHJlZikgcmVmLnJlY2VpdmVyID0gcmVjZWl2ZXI7XG4gICAgaWYgKHJlY2VpdmVyID09PSBza2lwcGVkIHx8IChyZWNlaXZlciA9PSBudWxsICYmIGV4cHIudHlwZSA9PT0gVG9rZW5UeXBlLlF1ZXN0aW9uRG90KSkgcmV0dXJuIHNraXBwZWQ7XG4gICAgcmV0dXJuIHJlY2VpdmVyW3RoaXMuZXZhbHVhdGUoZXhwci5rZXkpXTtcbiAgfVxuXG4gIHByaXZhdGUgY2hhaW4oZXhwcjogRXhwci5FeHByLCByZWY/OiB7IHJlY2VpdmVyPzogYW55IH0pOiBhbnkge1xuICAgIGxldCB2YWx1ZTtcbiAgICBpZiAoZXhwciBpbnN0YW5jZW9mIEV4cHIuR2V0KSB7XG4gICAgICB2YWx1ZSA9IHRoaXMubWVtYmVyKGV4cHIsIHJlZik7XG4gICAgfSBlbHNlIGlmIChleHByIGluc3RhbmNlb2YgRXhwci5DYWxsKSB7XG4gICAgICB2YWx1ZSA9IHRoaXMuaW52b2tlKGV4cHIuY2FsbGVlLCBleHByLmFyZ3MsIGV4cHIub3B0aW9uYWwpO1xuICAgIH0gZWxzZSBpZiAocmVmICYmIGV4cHIgaW5zdGFuY2VvZiBFeHByLkdyb3VwaW5nKSB7XG4gICAgICAvLyBQYXJlbnRoZXNlcyBlbmQgb3B0aW9uYWwgY2hhaW5pbmcgYnV0IHByZXNlcnZlIGEgbWV0aG9kIHJlY2VpdmVyLlxuICAgICAgdmFsdWUgPSB1bndyYXAodGhpcy5jaGFpbihleHByLmV4cHJlc3Npb24sIHJlZikpO1xuICAgIH0gZWxzZSB7XG4gICAgICByZXR1cm4gdGhpcy5ldmFsdWF0ZShleHByKTtcbiAgICB9XG4gICAgaWYgKHRoaXMucmVjb3JkUmVzdWx0cykgZXhwci5yZXN1bHQgPSB1bndyYXAodmFsdWUpO1xuICAgIHJldHVybiB2YWx1ZTtcbiAgfVxuXG4gIHByaXZhdGUgaW52b2tlKHRhcmdldDogRXhwci5FeHByLCBhcmdzOiBFeHByLkV4cHJbXSwgb3B0aW9uYWw6IGJvb2xlYW4sIGluaXRpYWw6IGFueVtdID0gW10pIHtcbiAgICBjb25zdCByZWY6IHsgcmVjZWl2ZXI/OiBhbnkgfSA9IHt9O1xuICAgIGNvbnN0IGZuID0gdGhpcy5jaGFpbih0YXJnZXQsIHJlZik7XG4gICAgaWYgKGZuID09PSBza2lwcGVkIHx8IChvcHRpb25hbCAmJiBmbiA9PSBudWxsKSkgcmV0dXJuIHNraXBwZWQ7XG4gICAgY29uc3QgdmFsdWVzID0gdGhpcy52YWx1ZXMoYXJncywgaW5pdGlhbCk7XG4gICAgaWYgKHR5cGVvZiBmbiAhPT0gXCJmdW5jdGlvblwiKSB7XG4gICAgICBjb25zdCBuYW1lID0gdGFyZ2V0IGluc3RhbmNlb2YgRXhwci5WYXJpYWJsZSA/IHRhcmdldC5uYW1lLmxleGVtZSA6IHVuZGVmaW5lZDtcbiAgICAgIHRoaXMuZXJyb3IoS0Vycm9yQ29kZS5OT1RfQV9GVU5DVElPTiwgeyBjYWxsZWU6IG5hbWUgPz8gZm4sIG5hbWU6IG5hbWUgfSwgdGFyZ2V0LmxpbmUpO1xuICAgIH1cbiAgICByZXR1cm4gUmVmbGVjdC5hcHBseShmbiwgcmVmLnJlY2VpdmVyLCB2YWx1ZXMpO1xuICB9XG5cbiAgcHVibGljIHZpc2l0UGlwZWxpbmVFeHByKGV4cHI6IEV4cHIuUGlwZWxpbmUpOiBhbnkge1xuICAgIGNvbnN0IGFyZ3MgPSBbdGhpcy5ldmFsdWF0ZShleHByLmxlZnQpXTtcbiAgICBjb25zdCByaWdodCA9IGV4cHIucmlnaHQ7XG4gICAgcmV0dXJuIHVud3JhcChyaWdodCBpbnN0YW5jZW9mIEV4cHIuQ2FsbFxuICAgICAgPyB0aGlzLmludm9rZShyaWdodC5jYWxsZWUsIHJpZ2h0LmFyZ3MsIHJpZ2h0Lm9wdGlvbmFsLCBhcmdzKVxuICAgICAgOiB0aGlzLmludm9rZShyaWdodCwgW10sIGZhbHNlLCBhcmdzKSk7XG4gIH1cblxuICBwdWJsaWMgdmlzaXRBcnJvd0Z1bmN0aW9uRXhwcihleHByOiBFeHByLkFycm93RnVuY3Rpb24pOiBhbnkge1xuICAgIGNvbnN0IGNhcHR1cmVkU2NvcGUgPSB0aGlzLnNjb3BlO1xuICAgIHJldHVybiAoLi4uYXJnczogYW55W10pID0+IHtcbiAgICAgIGNvbnN0IHByZXYgPSB0aGlzLnNjb3BlO1xuICAgICAgY29uc3QgbG9jYWxzID0gT2JqZWN0LmNyZWF0ZShudWxsKTtcbiAgICAgIGZvciAobGV0IGkgPSAwOyBpIDwgZXhwci5wYXJhbXMubGVuZ3RoOyBpKyspIHtcbiAgICAgICAgbG9jYWxzW2V4cHIucGFyYW1zW2ldLmxleGVtZV0gPSBhcmdzW2ldO1xuICAgICAgfVxuICAgICAgdGhpcy5zY29wZSA9IG5ldyBDYWxsYmFja1Njb3BlKGNhcHR1cmVkU2NvcGUsIGxvY2Fscyk7XG4gICAgICB0cnkge1xuICAgICAgICByZXR1cm4gdGhpcy5ldmFsdWF0ZShleHByLmJvZHkpO1xuICAgICAgfSBmaW5hbGx5IHtcbiAgICAgICAgdGhpcy5zY29wZSA9IHByZXY7XG4gICAgICB9XG4gICAgfTtcbiAgfVxuXG4gIHB1YmxpYyBlcnJvcihjb2RlOiBLRXJyb3JDb2RlVHlwZSwgYXJnczogYW55ID0ge30sIGxpbmU/OiBudW1iZXIsIGNvbD86IG51bWJlcik6IHZvaWQge1xuICAgIHRocm93IG5ldyBLYXNwZXJFcnJvcihjb2RlLCBhcmdzLCB7IGxpbmU6IGxpbmUsIGNvbDogY29sIH0pO1xuICB9XG5cbiAgcHVibGljIHZpc2l0VmFyaWFibGVFeHByKGV4cHI6IEV4cHIuVmFyaWFibGUpOiBhbnkge1xuICAgIHJldHVybiB0aGlzLnNjb3BlLmdldChleHByLm5hbWUubGV4ZW1lKTtcbiAgfVxuXG4gIHB1YmxpYyB2aXNpdEFzc2lnbkV4cHIoZXhwcjogRXhwci5Bc3NpZ24pOiBhbnkge1xuICAgIGNvbnN0IHZhbHVlID0gdGhpcy5ldmFsdWF0ZShleHByLnZhbHVlKTtcbiAgICB0aGlzLnNjb3BlLnNldChleHByLm5hbWUubGV4ZW1lLCB2YWx1ZSk7XG4gICAgcmV0dXJuIHZhbHVlO1xuICB9XG5cbiAgcHVibGljIHZpc2l0S2V5RXhwcihleHByOiBFeHByLktleSk6IGFueSB7XG4gICAgcmV0dXJuIGV4cHIubmFtZS5saXRlcmFsO1xuICB9XG5cbiAgcHVibGljIHZpc2l0R2V0RXhwcihleHByOiBFeHByLkdldCk6IGFueSB7XG4gICAgcmV0dXJuIHVud3JhcCh0aGlzLm1lbWJlcihleHByKSk7XG4gIH1cblxuICBwdWJsaWMgdmlzaXRTZXRFeHByKGV4cHI6IEV4cHIuU2V0KTogYW55IHtcbiAgICBjb25zdCBlbnRpdHkgPSB0aGlzLmV2YWx1YXRlKGV4cHIuZW50aXR5KTtcbiAgICBjb25zdCBrZXkgPSB0aGlzLmV2YWx1YXRlKGV4cHIua2V5KTtcbiAgICBjb25zdCByaHMgPSBleHByLnZhbHVlO1xuICAgIC8vIENvbXBvdW5kIGFzc2lnbm1lbnRzIHNoYXJlIHRoZSBzYW1lIHRhcmdldCBub2RlcyB3aXRoIHRoZSBiaW5hcnlcbiAgICAvLyBleHByZXNzaW9uLiBBbiBpbmRlcGVuZGVudCBSSFMgbXVzdCBzdGlsbCBldmFsdWF0ZSBpdHMgb3duIG9wZXJhbmRzLlxuICAgIGlmIChyaHMgaW5zdGFuY2VvZiBFeHByLkJpbmFyeSAmJiByaHMubGVmdCBpbnN0YW5jZW9mIEV4cHIuR2V0ICYmXG4gICAgICAgIHJocy5sZWZ0LmVudGl0eSA9PT0gZXhwci5lbnRpdHkgJiYgcmhzLmxlZnQua2V5ID09PSBleHByLmtleSkge1xuICAgICAgY29uc3QgbGVmdCA9IGVudGl0eVtrZXldO1xuICAgICAgaWYgKHRoaXMucmVjb3JkUmVzdWx0cykgcmhzLmxlZnQucmVzdWx0ID0gbGVmdDtcbiAgICAgIGNvbnN0IHZhbHVlID0gdGhpcy5iaW5hcnkocmhzLCBsZWZ0KTtcbiAgICAgIGlmICh0aGlzLnJlY29yZFJlc3VsdHMpIHJocy5yZXN1bHQgPSB2YWx1ZTtcbiAgICAgIHJldHVybiBlbnRpdHlba2V5XSA9IHZhbHVlO1xuICAgIH1cbiAgICByZXR1cm4gZW50aXR5W2tleV0gPSB0aGlzLmV2YWx1YXRlKHJocyk7XG4gIH1cblxuICBwcml2YXRlIHVwZGF0ZSh0YXJnZXQ6IEV4cHIuRXhwciwgaW5jcmVtZW50OiBudW1iZXIsIHByZWZpeDogYm9vbGVhbikge1xuICAgIGxldCByZWNlaXZlcjogYW55LCBrZXk6IFByb3BlcnR5S2V5LCB2YWx1ZTogYW55O1xuICAgIGlmICh0YXJnZXQgaW5zdGFuY2VvZiBFeHByLlZhcmlhYmxlKSB7XG4gICAgICB2YWx1ZSA9IHRoaXMuZXZhbHVhdGUodGFyZ2V0KTtcbiAgICB9IGVsc2UgaWYgKHRhcmdldCBpbnN0YW5jZW9mIEV4cHIuR2V0KSB7XG4gICAgICByZWNlaXZlciA9IHRoaXMuZXZhbHVhdGUodGFyZ2V0LmVudGl0eSk7XG4gICAgICBrZXkgPSB0aGlzLmV2YWx1YXRlKHRhcmdldC5rZXkpO1xuICAgICAgdmFsdWUgPSByZWNlaXZlcltrZXldO1xuICAgICAgaWYgKHRoaXMucmVjb3JkUmVzdWx0cykgdGFyZ2V0LnJlc3VsdCA9IHZhbHVlO1xuICAgIH0gZWxzZSBpZiAocHJlZml4KSB7XG4gICAgICByZXR1cm4gdGhpcy5lcnJvcihLRXJyb3JDb2RlLklOVkFMSURfUFJFRklYX1JWQUxVRSwgeyByaWdodDogdGFyZ2V0IH0sIHRhcmdldC5saW5lKTtcbiAgICB9IGVsc2Uge1xuICAgICAgcmV0dXJuIHRoaXMuZXJyb3IoS0Vycm9yQ29kZS5JTlZBTElEX1BPU1RGSVhfTFZBTFVFLCB7IGVudGl0eTogdGFyZ2V0IH0sIHRhcmdldC5saW5lKTtcbiAgICB9XG5cbiAgICBjb25zdCBwcmV2aW91cyA9IGluY3JlbWVudCA9PT0gMSA/IHZhbHVlKysgOiB2YWx1ZS0tO1xuICAgIGlmICh0YXJnZXQgaW5zdGFuY2VvZiBFeHByLlZhcmlhYmxlKSB0aGlzLnNjb3BlLnNldCh0YXJnZXQubmFtZS5sZXhlbWUsIHZhbHVlKTtcbiAgICBlbHNlIHJlY2VpdmVyW2tleV0gPSB2YWx1ZTtcbiAgICByZXR1cm4gcHJlZml4ID8gdmFsdWUgOiBwcmV2aW91cztcbiAgfVxuXG4gIHB1YmxpYyB2aXNpdFBvc3RmaXhFeHByKGV4cHI6IEV4cHIuUG9zdGZpeCk6IGFueSB7XG4gICAgcmV0dXJuIHRoaXMudXBkYXRlKGV4cHIuZW50aXR5LCBleHByLmluY3JlbWVudCwgZmFsc2UpO1xuICB9XG5cbiAgcHJpdmF0ZSB2YWx1ZXMoZXhwcmVzc2lvbnM6IEV4cHIuRXhwcltdLCB2YWx1ZXM6IGFueVtdID0gW10pIHtcbiAgICBmb3IgKGNvbnN0IGV4cHIgb2YgZXhwcmVzc2lvbnMpIHtcbiAgICAgIGlmIChleHByIGluc3RhbmNlb2YgRXhwci5TcHJlYWQpIHZhbHVlcy5wdXNoKC4uLnRoaXMuZXZhbHVhdGUoZXhwci52YWx1ZSkpO1xuICAgICAgZWxzZSB2YWx1ZXMucHVzaCh0aGlzLmV2YWx1YXRlKGV4cHIpKTtcbiAgICB9XG4gICAgcmV0dXJuIHZhbHVlcztcbiAgfVxuXG4gIHB1YmxpYyB2aXNpdExpc3RFeHByKGV4cHI6IEV4cHIuTGlzdCk6IGFueSB7XG4gICAgcmV0dXJuIHRoaXMudmFsdWVzKGV4cHIudmFsdWUpO1xuICB9XG5cbiAgcHVibGljIHZpc2l0U3ByZWFkRXhwcihleHByOiBFeHByLlNwcmVhZCk6IGFueSB7XG4gICAgcmV0dXJuIHRoaXMuZXZhbHVhdGUoZXhwci52YWx1ZSk7XG4gIH1cblxuICBwcm90ZWN0ZWQgdGVtcGxhdGVQYXJzZShzb3VyY2U6IHN0cmluZywgZWFjaCA9IGZhbHNlKSB7XG4gICAgY29uc3QgdG9rZW5zID0gdGhpcy5zY2FubmVyLnNjYW4oc291cmNlKTtcbiAgICByZXR1cm4gZWFjaCA/IFt0aGlzLnBhcnNlci5mb3JlYWNoKHRva2Vucywgc291cmNlKV0gOiB0aGlzLnBhcnNlci5wYXJzZSh0b2tlbnMsIHNvdXJjZSk7XG4gIH1cblxuICBwcm90ZWN0ZWQgc3RhdGljIGludGVycG9sYXRlKHRleHQ6IHN0cmluZywgcmVzb2x2ZTogKHNvdXJjZTogc3RyaW5nLCBvZmZzZXQ6IG51bWJlcikgPT4gc3RyaW5nLCBsaXRlcmFsID0gZmFsc2UpIHtcbiAgICAvLyBJbiBgJHt7bmFtZX19YCB0aGUgZG9sbGFyIGlzIGEgY3VycmVuY3kgcHJlZml4IG9uIGEgbGVnYWN5IHBsYWNlaG9sZGVyLlxuICAgIGNvbnN0IG9wZW4gPSBsaXRlcmFsID8gL1xce1xce3xcXCRcXHsoPyFcXHspL2cgOiAvXFx7XFx7L2c7XG4gICAgbGV0IHJlc3VsdCA9IFwiXCIsIGN1cnNvciA9IDA7XG4gICAgd2hpbGUgKG9wZW4udGVzdCh0ZXh0KSkge1xuICAgICAgY29uc3Qgc3RhcnQgPSBvcGVuLmxhc3RJbmRleDtcbiAgICAgIGNvbnN0IGVuZCA9IGludGVycG9sYXRpb25FbmQodGV4dCwgc3RhcnQpO1xuICAgICAgaWYgKGVuZCA9PT0gc3RhcnQpIGNvbnRpbnVlO1xuICAgICAgcmVzdWx0ICs9IHRleHQuc2xpY2UoY3Vyc29yLCBzdGFydCAtIDIpICsgcmVzb2x2ZSh0ZXh0LnNsaWNlKHN0YXJ0LCBlbmQpLCBzdGFydCk7XG4gICAgICBjdXJzb3IgPSBvcGVuLmxhc3RJbmRleCA9IGVuZCArICh0ZXh0W3N0YXJ0IC0gMl0gPT09IFwiJFwiID8gMSA6IDIpO1xuICAgIH1cbiAgICByZXR1cm4gcmVzdWx0ICsgdGV4dC5zbGljZShjdXJzb3IpO1xuICB9XG5cbiAgcHJvdGVjdGVkIGludGVycG9sYXRlVGVtcGxhdGUodGV4dDogc3RyaW5nLCBsaXRlcmFsID0gZmFsc2UpOiBzdHJpbmcge1xuICAgIHJldHVybiBJbnRlcnByZXRlci5pbnRlcnBvbGF0ZSh0ZXh0LCBzb3VyY2UgPT4ge1xuICAgICAgbGV0IHJlc3VsdCA9IFwiXCI7XG4gICAgICBmb3IgKGNvbnN0IGV4cHJlc3Npb24gb2YgdGhpcy50ZW1wbGF0ZVBhcnNlKHNvdXJjZSkpIHJlc3VsdCArPSBTdHJpbmcodGhpcy5ldmFsdWF0ZShleHByZXNzaW9uKSk7XG4gICAgICByZXR1cm4gcmVzdWx0O1xuICAgIH0sIGxpdGVyYWwpO1xuICB9XG5cbiAgcHVibGljIHZpc2l0VGVtcGxhdGVFeHByKGV4cHI6IEV4cHIuVGVtcGxhdGUpOiBhbnkge1xuICAgIHJldHVybiB0aGlzLmludGVycG9sYXRlVGVtcGxhdGUoZXhwci52YWx1ZSwgdHJ1ZSk7XG4gIH1cblxuICBwdWJsaWMgdmlzaXRCaW5hcnlFeHByKGV4cHI6IEV4cHIuQmluYXJ5KTogYW55IHtcbiAgICByZXR1cm4gdGhpcy5iaW5hcnkoZXhwciwgdGhpcy5ldmFsdWF0ZShleHByLmxlZnQpKTtcbiAgfVxuXG4gIHByaXZhdGUgYmluYXJ5KGV4cHI6IEV4cHIuQmluYXJ5LCBsZWZ0OiBhbnkpIHtcbiAgICBjb25zdCByaWdodCA9IHRoaXMuZXZhbHVhdGUoZXhwci5yaWdodCk7XG5cbiAgICBzd2l0Y2ggKGV4cHIub3BlcmF0b3IudHlwZSkge1xuICAgICAgY2FzZSBUb2tlblR5cGUuTWludXM6XG4gICAgICBjYXNlIFRva2VuVHlwZS5NaW51c0VxdWFsOlxuICAgICAgICByZXR1cm4gbGVmdCAtIHJpZ2h0O1xuICAgICAgY2FzZSBUb2tlblR5cGUuU2xhc2g6XG4gICAgICBjYXNlIFRva2VuVHlwZS5TbGFzaEVxdWFsOlxuICAgICAgICByZXR1cm4gbGVmdCAvIHJpZ2h0O1xuICAgICAgY2FzZSBUb2tlblR5cGUuU3RhcjpcbiAgICAgIGNhc2UgVG9rZW5UeXBlLlN0YXJFcXVhbDpcbiAgICAgICAgcmV0dXJuIGxlZnQgKiByaWdodDtcbiAgICAgIGNhc2UgVG9rZW5UeXBlLlBlcmNlbnQ6XG4gICAgICBjYXNlIFRva2VuVHlwZS5QZXJjZW50RXF1YWw6XG4gICAgICAgIHJldHVybiBsZWZ0ICUgcmlnaHQ7XG4gICAgICBjYXNlIFRva2VuVHlwZS5QbHVzOlxuICAgICAgY2FzZSBUb2tlblR5cGUuUGx1c0VxdWFsOlxuICAgICAgICByZXR1cm4gbGVmdCArIHJpZ2h0O1xuICAgICAgY2FzZSBUb2tlblR5cGUuUGlwZTpcbiAgICAgICAgcmV0dXJuIGxlZnQgfCByaWdodDtcbiAgICAgIGNhc2UgVG9rZW5UeXBlLkNhcmV0OlxuICAgICAgICByZXR1cm4gbGVmdCBeIHJpZ2h0O1xuICAgICAgY2FzZSBUb2tlblR5cGUuR3JlYXRlcjpcbiAgICAgICAgcmV0dXJuIGxlZnQgPiByaWdodDtcbiAgICAgIGNhc2UgVG9rZW5UeXBlLkdyZWF0ZXJFcXVhbDpcbiAgICAgICAgcmV0dXJuIGxlZnQgPj0gcmlnaHQ7XG4gICAgICBjYXNlIFRva2VuVHlwZS5MZXNzOlxuICAgICAgICByZXR1cm4gbGVmdCA8IHJpZ2h0O1xuICAgICAgY2FzZSBUb2tlblR5cGUuTGVzc0VxdWFsOlxuICAgICAgICByZXR1cm4gbGVmdCA8PSByaWdodDtcbiAgICAgIGNhc2UgVG9rZW5UeXBlLkVxdWFsRXF1YWw6XG4gICAgICBjYXNlIFRva2VuVHlwZS5FcXVhbEVxdWFsRXF1YWw6XG4gICAgICAgIHJldHVybiBsZWZ0ID09PSByaWdodDtcbiAgICAgIGNhc2UgVG9rZW5UeXBlLkJhbmdFcXVhbDpcbiAgICAgIGNhc2UgVG9rZW5UeXBlLkJhbmdFcXVhbEVxdWFsOlxuICAgICAgICByZXR1cm4gbGVmdCAhPT0gcmlnaHQ7XG4gICAgICBjYXNlIFRva2VuVHlwZS5JbnN0YW5jZW9mOlxuICAgICAgICByZXR1cm4gbGVmdCBpbnN0YW5jZW9mIHJpZ2h0O1xuICAgICAgY2FzZSBUb2tlblR5cGUuSW46XG4gICAgICAgIHJldHVybiBsZWZ0IGluIHJpZ2h0O1xuICAgICAgY2FzZSBUb2tlblR5cGUuTGVmdFNoaWZ0OlxuICAgICAgICByZXR1cm4gbGVmdCA8PCByaWdodDtcbiAgICAgIGNhc2UgVG9rZW5UeXBlLlJpZ2h0U2hpZnQ6XG4gICAgICAgIHJldHVybiBsZWZ0ID4+IHJpZ2h0O1xuICAgICAgZGVmYXVsdDpcbiAgICAgICAgdGhpcy5lcnJvcihLRXJyb3JDb2RlLlVOS05PV05fQklOQVJZX09QRVJBVE9SLCB7IG9wZXJhdG9yOiBleHByLm9wZXJhdG9yIH0sIGV4cHIubGluZSk7XG4gICAgICAgIHJldHVybiBudWxsOyAvLyB1bnJlYWNoYWJsZVxuICAgIH1cbiAgfVxuXG4gIHB1YmxpYyB2aXNpdExvZ2ljYWxFeHByKGV4cHI6IEV4cHIuTG9naWNhbCk6IGFueSB7XG4gICAgY29uc3QgbGVmdCA9IHRoaXMuZXZhbHVhdGUoZXhwci5sZWZ0KTtcblxuICAgIHJldHVybiBleHByLm9wZXJhdG9yLnR5cGUgPT09IFRva2VuVHlwZS5PclxuICAgICAgPyBsZWZ0IHx8IHRoaXMuZXZhbHVhdGUoZXhwci5yaWdodClcbiAgICAgIDogbGVmdCAmJiB0aGlzLmV2YWx1YXRlKGV4cHIucmlnaHQpO1xuICB9XG5cbiAgcHVibGljIHZpc2l0VGVybmFyeUV4cHIoZXhwcjogRXhwci5UZXJuYXJ5KTogYW55IHtcbiAgICByZXR1cm4gdGhpcy5ldmFsdWF0ZShleHByLmNvbmRpdGlvbilcbiAgICAgID8gdGhpcy5ldmFsdWF0ZShleHByLnRoZW5FeHByKVxuICAgICAgOiB0aGlzLmV2YWx1YXRlKGV4cHIuZWxzZUV4cHIpO1xuICB9XG5cbiAgcHVibGljIHZpc2l0TnVsbENvYWxlc2NpbmdFeHByKGV4cHI6IEV4cHIuTnVsbENvYWxlc2NpbmcpOiBhbnkge1xuICAgIGNvbnN0IGxlZnQgPSB0aGlzLmV2YWx1YXRlKGV4cHIubGVmdCk7XG4gICAgaWYgKGxlZnQgPT0gbnVsbCkge1xuICAgICAgcmV0dXJuIHRoaXMuZXZhbHVhdGUoZXhwci5yaWdodCk7XG4gICAgfVxuICAgIHJldHVybiBsZWZ0O1xuICB9XG5cbiAgcHVibGljIHZpc2l0R3JvdXBpbmdFeHByKGV4cHI6IEV4cHIuR3JvdXBpbmcpOiBhbnkge1xuICAgIHJldHVybiB0aGlzLmV2YWx1YXRlKGV4cHIuZXhwcmVzc2lvbik7XG4gIH1cblxuICBwdWJsaWMgdmlzaXRMaXRlcmFsRXhwcihleHByOiBFeHByLkxpdGVyYWwpOiBhbnkge1xuICAgIHJldHVybiBleHByLnZhbHVlO1xuICB9XG5cbiAgcHVibGljIHZpc2l0VW5hcnlFeHByKGV4cHI6IEV4cHIuVW5hcnkpOiBhbnkge1xuICAgIHN3aXRjaCAoZXhwci5vcGVyYXRvci50eXBlKSB7XG4gICAgICBjYXNlIFRva2VuVHlwZS5NaW51czpcbiAgICAgICAgcmV0dXJuIC10aGlzLmV2YWx1YXRlKGV4cHIucmlnaHQpO1xuICAgICAgY2FzZSBUb2tlblR5cGUuQmFuZzpcbiAgICAgICAgcmV0dXJuICF0aGlzLmV2YWx1YXRlKGV4cHIucmlnaHQpO1xuICAgICAgY2FzZSBUb2tlblR5cGUuVGlsZGU6XG4gICAgICAgIHJldHVybiB+dGhpcy5ldmFsdWF0ZShleHByLnJpZ2h0KTtcbiAgICAgIGNhc2UgVG9rZW5UeXBlLlBsdXNQbHVzOlxuICAgICAgY2FzZSBUb2tlblR5cGUuTWludXNNaW51czpcbiAgICAgICAgcmV0dXJuIHRoaXMudXBkYXRlKGV4cHIucmlnaHQsIGV4cHIub3BlcmF0b3IudHlwZSA9PT0gVG9rZW5UeXBlLlBsdXNQbHVzID8gMSA6IC0xLCB0cnVlKTtcbiAgICAgIGRlZmF1bHQ6XG4gICAgICAgIHRoaXMuZXJyb3IoS0Vycm9yQ29kZS5VTktOT1dOX1VOQVJZX09QRVJBVE9SLCB7IG9wZXJhdG9yOiBleHByLm9wZXJhdG9yIH0sIGV4cHIubGluZSk7XG4gICAgICAgIHJldHVybiBudWxsOyAvLyBzaG91bGQgYmUgdW5yZWFjaGFibGVcbiAgICB9XG4gIH1cblxuICBwdWJsaWMgdmlzaXRDYWxsRXhwcihleHByOiBFeHByLkNhbGwpOiBhbnkge1xuICAgIHJldHVybiB1bndyYXAodGhpcy5pbnZva2UoZXhwci5jYWxsZWUsIGV4cHIuYXJncywgZXhwci5vcHRpb25hbCkpO1xuICB9XG5cbiAgcHVibGljIHZpc2l0TmV3RXhwcihleHByOiBFeHByLk5ldyk6IGFueSB7XG4gICAgY29uc3QgY2xhenogPSB0aGlzLmV2YWx1YXRlKGV4cHIuY2xhenopO1xuXG4gICAgaWYgKHR5cGVvZiBjbGF6eiAhPT0gXCJmdW5jdGlvblwiKSB7XG4gICAgICB0aGlzLmVycm9yKFxuICAgICAgICBLRXJyb3JDb2RlLk5PVF9BX0NMQVNTLFxuICAgICAgICB7IGNsYXp6OiBjbGF6eiB9LFxuICAgICAgICBleHByLmxpbmVcbiAgICAgICk7XG4gICAgfVxuXG4gICAgcmV0dXJuIG5ldyBjbGF6eiguLi50aGlzLnZhbHVlcyhleHByLmFyZ3MpKTtcbiAgfVxuXG4gIHB1YmxpYyB2aXNpdERpY3Rpb25hcnlFeHByKGV4cHI6IEV4cHIuRGljdGlvbmFyeSk6IGFueSB7XG4gICAgY29uc3QgZGljdDogYW55ID0ge307XG4gICAgZm9yIChjb25zdCBwcm9wZXJ0eSBvZiBleHByLnByb3BlcnRpZXMpIHtcbiAgICAgIGlmIChwcm9wZXJ0eSBpbnN0YW5jZW9mIEV4cHIuU3ByZWFkKSB7XG4gICAgICAgIE9iamVjdC5hc3NpZ24oZGljdCwgdGhpcy5ldmFsdWF0ZSgocHJvcGVydHkgYXMgRXhwci5TcHJlYWQpLnZhbHVlKSk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICBjb25zdCBrZXkgPSB0aGlzLmV2YWx1YXRlKChwcm9wZXJ0eSBhcyBFeHByLlNldCkua2V5KTtcbiAgICAgICAgY29uc3QgdmFsdWUgPSB0aGlzLmV2YWx1YXRlKChwcm9wZXJ0eSBhcyBFeHByLlNldCkudmFsdWUpO1xuICAgICAgICBkaWN0W2tleV0gPSB2YWx1ZTtcbiAgICAgIH1cbiAgICB9XG4gICAgcmV0dXJuIGRpY3Q7XG4gIH1cblxuICBwdWJsaWMgdmlzaXRUeXBlb2ZFeHByKGV4cHI6IEV4cHIuVHlwZW9mKTogYW55IHtcbiAgICByZXR1cm4gdHlwZW9mIHRoaXMuZXZhbHVhdGUoZXhwci52YWx1ZSk7XG4gIH1cblxuICBwdWJsaWMgdmlzaXRFYWNoRXhwcihleHByOiBFeHByLkVhY2gpOiBhbnkge1xuICAgIHJldHVybiBbXG4gICAgICBleHByLm5hbWUubGV4ZW1lLFxuICAgICAgZXhwci5rZXkgPyBleHByLmtleS5sZXhlbWUgOiBudWxsLFxuICAgICAgdGhpcy5ldmFsdWF0ZShleHByLml0ZXJhYmxlKSxcbiAgICBdO1xuICB9XG5cbiAgdmlzaXRWb2lkRXhwcihleHByOiBFeHByLlZvaWQpOiBhbnkge1xuICAgIHRoaXMuZXZhbHVhdGUoZXhwci52YWx1ZSk7XG4gICAgcmV0dXJuIFwiXCI7XG4gIH1cblxuICB2aXNpdERlYnVnRXhwcihleHByOiBFeHByLlZvaWQpOiBhbnkge1xuICAgIGNvbnN0IHJlc3VsdCA9IHRoaXMuZXZhbHVhdGUoZXhwci52YWx1ZSk7XG4gICAgY29uc29sZS5sb2cocmVzdWx0KTtcbiAgICByZXR1cm4gXCJcIjtcbiAgfVxufVxuXG4vLyBUaGUgcmVuZGVyZXIgcmV1c2VzIHN5bnRheCB0cmVlcyBhY3Jvc3Mgc2NvcGVzLiBTdGFuZGFsb25lIGludGVycHJldGVyc1xuLy8gY2FuIHJlY29yZCByZXN1bHRzIG9uIHRob3NlIHRyZWVzLCBzbyBvbmx5IGNhY2hlIGluIHRoaXMgaW1wbGVtZW50YXRpb24uXG5leHBvcnQgY2xhc3MgVGVtcGxhdGVJbnRlcnByZXRlciBleHRlbmRzIEludGVycHJldGVyIHtcbiAgcHJpdmF0ZSBleHByZXNzaW9ucyA9IG5ldyBNYXA8c3RyaW5nLCBFeHByLkV4cHJbXT4oKTtcblxuICBjb25zdHJ1Y3RvcigpIHsgc3VwZXIoZmFsc2UpOyB9XG5cbiAgcHJvdGVjdGVkIHRlbXBsYXRlUGFyc2Uoc291cmNlOiBzdHJpbmcsIGVhY2ggPSBmYWxzZSkge1xuICAgIGNvbnN0IGtleSA9IChlYWNoID8gXCJlYWNoOlwiIDogXCJleHByOlwiKSArIHNvdXJjZTtcbiAgICBjb25zdCBjYWNoZWQgPSB0aGlzLmV4cHJlc3Npb25zLmdldChrZXkpO1xuICAgIGlmIChjYWNoZWQpIHJldHVybiBjYWNoZWQ7XG4gICAgY29uc3QgZXhwcmVzc2lvbnMgPSBzdXBlci50ZW1wbGF0ZVBhcnNlKHNvdXJjZSwgZWFjaCk7XG4gICAgaWYgKHRoaXMuZXhwcmVzc2lvbnMuc2l6ZSA+PSA1MTIpIHRoaXMuZXhwcmVzc2lvbnMuZGVsZXRlKHRoaXMuZXhwcmVzc2lvbnMua2V5cygpLm5leHQoKS52YWx1ZSEpO1xuICAgIHRoaXMuZXhwcmVzc2lvbnMuc2V0KGtleSwgZXhwcmVzc2lvbnMpO1xuICAgIHJldHVybiBleHByZXNzaW9ucztcbiAgfVxuXG4gIHB1YmxpYyBleGVjdXRlKHNvdXJjZTogc3RyaW5nLCBzY29wZSA9IHRoaXMuc2NvcGUsIGVhY2ggPSBmYWxzZSwgb2JzZXJ2ZT86ICh2YWx1ZTogdW5rbm93bikgPT4gdm9pZCkge1xuICAgIGNvbnN0IHByZXZpb3VzID0gdGhpcy5zY29wZTtcbiAgICB0aGlzLnNjb3BlID0gc2NvcGU7XG4gICAgdHJ5IHtcbiAgICAgIGxldCByZXN1bHQ7XG4gICAgICBmb3IgKGNvbnN0IGV4cHJlc3Npb24gb2YgdGhpcy50ZW1wbGF0ZVBhcnNlKHNvdXJjZSwgZWFjaCkpIHtcbiAgICAgICAgcmVzdWx0ID0gdGhpcy5ldmFsdWF0ZShleHByZXNzaW9uKTtcbiAgICAgICAgLy8gQSBsYXRlciBzdGF0ZW1lbnQgY2FuIHRocm93IGJlZm9yZSB0aGUgZXZlbnQgaGFuZGxlciByZXR1cm5zLlxuICAgICAgICBvYnNlcnZlPy4ocmVzdWx0KTtcbiAgICAgIH1cbiAgICAgIHJldHVybiByZXN1bHQ7XG4gICAgfSBmaW5hbGx5IHtcbiAgICAgIHRoaXMuc2NvcGUgPSBwcmV2aW91cztcbiAgICB9XG4gIH1cblxuICBwdWJsaWMgcmVuZGVyKHRleHQ6IHN0cmluZykge1xuICAgIHJldHVybiB0aGlzLmludGVycG9sYXRlVGVtcGxhdGUodGV4dCk7XG4gIH1cbn1cbiIsImV4cG9ydCBhYnN0cmFjdCBjbGFzcyBLTm9kZTxQYXJlbnQgPSBOb2RlPiB7XG4gICAgcHVibGljIGxpbmU6IG51bWJlcjtcbiAgICBwdWJsaWMgdHlwZTogc3RyaW5nO1xuICAgIHB1YmxpYyBhYnN0cmFjdCBhY2NlcHQ8Uj4odmlzaXRvcjogS05vZGVWaXNpdG9yPFIsIFBhcmVudD4sIHBhcmVudD86IFBhcmVudCk6IFI7XG59XG5cbmV4cG9ydCBpbnRlcmZhY2UgS05vZGVWaXNpdG9yPFIsIFBhcmVudCA9IE5vZGU+IHtcbiAgICB2aXNpdEVsZW1lbnRLTm9kZShrbm9kZTogRWxlbWVudDxQYXJlbnQ+LCBwYXJlbnQ/OiBQYXJlbnQpOiBSO1xuICAgIHZpc2l0QXR0cmlidXRlS05vZGUoa25vZGU6IEF0dHJpYnV0ZTxQYXJlbnQ+LCBwYXJlbnQ/OiBQYXJlbnQpOiBSO1xuICAgIHZpc2l0VGV4dEtOb2RlKGtub2RlOiBUZXh0PFBhcmVudD4sIHBhcmVudD86IFBhcmVudCk6IFI7XG4gICAgdmlzaXRDb21tZW50S05vZGUoa25vZGU6IENvbW1lbnQ8UGFyZW50PiwgcGFyZW50PzogUGFyZW50KTogUjtcbiAgICB2aXNpdERvY3R5cGVLTm9kZShrbm9kZTogRG9jdHlwZTxQYXJlbnQ+LCBwYXJlbnQ/OiBQYXJlbnQpOiBSO1xufVxuXG5leHBvcnQgY2xhc3MgRWxlbWVudDxQYXJlbnQgPSBOb2RlPiBleHRlbmRzIEtOb2RlPFBhcmVudD4ge1xuICAgIHB1YmxpYyBuYW1lOiBzdHJpbmc7XG4gICAgcHVibGljIGF0dHJpYnV0ZXM6IEtOb2RlW107XG4gICAgcHVibGljIGNoaWxkcmVuOiBLTm9kZVtdO1xuICAgIHB1YmxpYyBzZWxmOiBib29sZWFuO1xuXG4gICAgY29uc3RydWN0b3IobmFtZTogc3RyaW5nLCBhdHRyaWJ1dGVzOiBLTm9kZVtdLCBjaGlsZHJlbjogS05vZGVbXSwgc2VsZjogYm9vbGVhbiwgbGluZTogbnVtYmVyID0gMCkge1xuICAgICAgICBzdXBlcigpO1xuICAgICAgICB0aGlzLnR5cGUgPSAnZWxlbWVudCc7XG4gICAgICAgIHRoaXMubmFtZSA9IG5hbWU7XG4gICAgICAgIHRoaXMuYXR0cmlidXRlcyA9IGF0dHJpYnV0ZXM7XG4gICAgICAgIHRoaXMuY2hpbGRyZW4gPSBjaGlsZHJlbjtcbiAgICAgICAgdGhpcy5zZWxmID0gc2VsZjtcbiAgICAgICAgdGhpcy5saW5lID0gbGluZTtcbiAgICB9XG5cbiAgICBwdWJsaWMgYWNjZXB0PFI+KHZpc2l0b3I6IEtOb2RlVmlzaXRvcjxSLCBQYXJlbnQ+LCBwYXJlbnQ/OiBQYXJlbnQpOiBSIHtcbiAgICAgICAgcmV0dXJuIHZpc2l0b3IudmlzaXRFbGVtZW50S05vZGUodGhpcywgcGFyZW50KTtcbiAgICB9XG5cbiAgICBwdWJsaWMgdG9TdHJpbmcoKTogc3RyaW5nIHtcbiAgICAgICAgcmV0dXJuICdLTm9kZS5FbGVtZW50JztcbiAgICB9XG59XG5cbmV4cG9ydCBjbGFzcyBBdHRyaWJ1dGU8UGFyZW50ID0gTm9kZT4gZXh0ZW5kcyBLTm9kZTxQYXJlbnQ+IHtcbiAgICBwdWJsaWMgbmFtZTogc3RyaW5nO1xuICAgIHB1YmxpYyB2YWx1ZTogc3RyaW5nO1xuXG4gICAgY29uc3RydWN0b3IobmFtZTogc3RyaW5nLCB2YWx1ZTogc3RyaW5nLCBsaW5lOiBudW1iZXIgPSAwKSB7XG4gICAgICAgIHN1cGVyKCk7XG4gICAgICAgIHRoaXMudHlwZSA9ICdhdHRyaWJ1dGUnO1xuICAgICAgICB0aGlzLm5hbWUgPSBuYW1lO1xuICAgICAgICB0aGlzLnZhbHVlID0gdmFsdWU7XG4gICAgICAgIHRoaXMubGluZSA9IGxpbmU7XG4gICAgfVxuXG4gICAgcHVibGljIGFjY2VwdDxSPih2aXNpdG9yOiBLTm9kZVZpc2l0b3I8UiwgUGFyZW50PiwgcGFyZW50PzogUGFyZW50KTogUiB7XG4gICAgICAgIHJldHVybiB2aXNpdG9yLnZpc2l0QXR0cmlidXRlS05vZGUodGhpcywgcGFyZW50KTtcbiAgICB9XG5cbiAgICBwdWJsaWMgdG9TdHJpbmcoKTogc3RyaW5nIHtcbiAgICAgICAgcmV0dXJuICdLTm9kZS5BdHRyaWJ1dGUnO1xuICAgIH1cbn1cblxuZXhwb3J0IGNsYXNzIFRleHQ8UGFyZW50ID0gTm9kZT4gZXh0ZW5kcyBLTm9kZTxQYXJlbnQ+IHtcbiAgICBwdWJsaWMgdmFsdWU6IHN0cmluZztcblxuICAgIGNvbnN0cnVjdG9yKHZhbHVlOiBzdHJpbmcsIGxpbmU6IG51bWJlciA9IDApIHtcbiAgICAgICAgc3VwZXIoKTtcbiAgICAgICAgdGhpcy50eXBlID0gJ3RleHQnO1xuICAgICAgICB0aGlzLnZhbHVlID0gdmFsdWU7XG4gICAgICAgIHRoaXMubGluZSA9IGxpbmU7XG4gICAgfVxuXG4gICAgcHVibGljIGFjY2VwdDxSPih2aXNpdG9yOiBLTm9kZVZpc2l0b3I8UiwgUGFyZW50PiwgcGFyZW50PzogUGFyZW50KTogUiB7XG4gICAgICAgIHJldHVybiB2aXNpdG9yLnZpc2l0VGV4dEtOb2RlKHRoaXMsIHBhcmVudCk7XG4gICAgfVxuXG4gICAgcHVibGljIHRvU3RyaW5nKCk6IHN0cmluZyB7XG4gICAgICAgIHJldHVybiAnS05vZGUuVGV4dCc7XG4gICAgfVxufVxuXG5leHBvcnQgY2xhc3MgQ29tbWVudDxQYXJlbnQgPSBOb2RlPiBleHRlbmRzIEtOb2RlPFBhcmVudD4ge1xuICAgIHB1YmxpYyB2YWx1ZTogc3RyaW5nO1xuXG4gICAgY29uc3RydWN0b3IodmFsdWU6IHN0cmluZywgbGluZTogbnVtYmVyID0gMCkge1xuICAgICAgICBzdXBlcigpO1xuICAgICAgICB0aGlzLnR5cGUgPSAnY29tbWVudCc7XG4gICAgICAgIHRoaXMudmFsdWUgPSB2YWx1ZTtcbiAgICAgICAgdGhpcy5saW5lID0gbGluZTtcbiAgICB9XG5cbiAgICBwdWJsaWMgYWNjZXB0PFI+KHZpc2l0b3I6IEtOb2RlVmlzaXRvcjxSLCBQYXJlbnQ+LCBwYXJlbnQ/OiBQYXJlbnQpOiBSIHtcbiAgICAgICAgcmV0dXJuIHZpc2l0b3IudmlzaXRDb21tZW50S05vZGUodGhpcywgcGFyZW50KTtcbiAgICB9XG5cbiAgICBwdWJsaWMgdG9TdHJpbmcoKTogc3RyaW5nIHtcbiAgICAgICAgcmV0dXJuICdLTm9kZS5Db21tZW50JztcbiAgICB9XG59XG5cbmV4cG9ydCBjbGFzcyBEb2N0eXBlPFBhcmVudCA9IE5vZGU+IGV4dGVuZHMgS05vZGU8UGFyZW50PiB7XG4gICAgcHVibGljIHZhbHVlOiBzdHJpbmc7XG5cbiAgICBjb25zdHJ1Y3Rvcih2YWx1ZTogc3RyaW5nLCBsaW5lOiBudW1iZXIgPSAwKSB7XG4gICAgICAgIHN1cGVyKCk7XG4gICAgICAgIHRoaXMudHlwZSA9ICdkb2N0eXBlJztcbiAgICAgICAgdGhpcy52YWx1ZSA9IHZhbHVlO1xuICAgICAgICB0aGlzLmxpbmUgPSBsaW5lO1xuICAgIH1cblxuICAgIHB1YmxpYyBhY2NlcHQ8Uj4odmlzaXRvcjogS05vZGVWaXNpdG9yPFIsIFBhcmVudD4sIHBhcmVudD86IFBhcmVudCk6IFIge1xuICAgICAgICByZXR1cm4gdmlzaXRvci52aXNpdERvY3R5cGVLTm9kZSh0aGlzLCBwYXJlbnQpO1xuICAgIH1cblxuICAgIHB1YmxpYyB0b1N0cmluZygpOiBzdHJpbmcge1xuICAgICAgICByZXR1cm4gJ0tOb2RlLkRvY3R5cGUnO1xuICAgIH1cbn1cblxuIiwiaW1wb3J0IHsgaW50ZXJwb2xhdGlvbkVuZCB9IGZyb20gXCIuL2ludGVycG9sYXRpb25cIjtcbmltcG9ydCAqIGFzIEtFcnJvckNvZGUgZnJvbSBcIi4vdHlwZXMvY29kZXNcIjtcbmltcG9ydCB7IEthc3BlckVycm9yLCBLRXJyb3JDb2RlVHlwZSB9IGZyb20gXCIuL3R5cGVzL2Vycm9yXCI7XG5pbXBvcnQgKiBhcyBOb2RlIGZyb20gXCIuL3R5cGVzL25vZGVzXCI7XG5pbXBvcnQgeyBTZWxmQ2xvc2luZ1RhZ3MsIFdoaXRlU3BhY2VzIH0gZnJvbSBcIi4vdHlwZXMvdG9rZW5cIjtcblxuZXhwb3J0IGNsYXNzIFRlbXBsYXRlUGFyc2VyIHtcbiAgcHVibGljIGN1cnJlbnQ6IG51bWJlcjtcbiAgcHVibGljIGxpbmU6IG51bWJlcjtcbiAgcHVibGljIGNvbDogbnVtYmVyO1xuICBwdWJsaWMgc291cmNlOiBzdHJpbmc7XG4gIHB1YmxpYyBub2RlczogTm9kZS5LTm9kZVtdO1xuXG4gIHB1YmxpYyBwYXJzZShzb3VyY2U6IHN0cmluZyk6IE5vZGUuS05vZGVbXSB7XG4gICAgdGhpcy5jdXJyZW50ID0gMDtcbiAgICB0aGlzLmxpbmUgPSAxO1xuICAgIHRoaXMuY29sID0gMTtcbiAgICB0aGlzLnNvdXJjZSA9IHNvdXJjZTtcbiAgICB0aGlzLm5vZGVzID0gW107XG5cbiAgICBjaGlsZHJlbih0aGlzLCB0aGlzLm5vZGVzKTtcbiAgICB0aGlzLnNvdXJjZSA9IFwiXCI7XG4gICAgcmV0dXJuIHRoaXMubm9kZXM7XG4gIH1cbn1cblxuZnVuY3Rpb24gbWF0Y2goY3Vyc29yOiBUZW1wbGF0ZVBhcnNlciwgdGV4dDogc3RyaW5nKTogYm9vbGVhbiB7XG4gIGlmICghY2hlY2soY3Vyc29yLCB0ZXh0KSkgcmV0dXJuIGZhbHNlO1xuICBjdXJzb3IuY3VycmVudCArPSB0ZXh0Lmxlbmd0aDtcbiAgY3Vyc29yLmNvbCArPSB0ZXh0Lmxlbmd0aDtcbiAgcmV0dXJuIHRydWU7XG59XG5cbmZ1bmN0aW9uIGFkdmFuY2UoY3Vyc29yOiBUZW1wbGF0ZVBhcnNlciwgY2xvc2luZz86IHN0cmluZyB8IHN0cmluZ1tdKTogdm9pZCB7XG4gIGlmIChlb2YoY3Vyc29yKSkge1xuICAgIGVycm9yKGN1cnNvciwgS0Vycm9yQ29kZS5VTkVYUEVDVEVEX0VPRiwgeyBlb2ZFcnJvcjogYEV4cGVjdGVkIGNsb3NpbmcgJHtjbG9zaW5nfWAgfSk7XG4gIH1cbiAgaWYgKGN1cnNvci5zb3VyY2VbY3Vyc29yLmN1cnJlbnRdID09PSBcIlxcblwiKSB7XG4gICAgY3Vyc29yLmxpbmUgKz0gMTtcbiAgICBjdXJzb3IuY29sID0gMDtcbiAgfVxuICBjdXJzb3IuY3VycmVudCsrO1xuICBjdXJzb3IuY29sKys7XG59XG5cbmZ1bmN0aW9uIGNoZWNrKGN1cnNvcjogVGVtcGxhdGVQYXJzZXIsIHRleHQ6IHN0cmluZyk6IGJvb2xlYW4ge1xuICByZXR1cm4gY3Vyc29yLnNvdXJjZS5zdGFydHNXaXRoKHRleHQsIGN1cnNvci5jdXJyZW50KTtcbn1cblxuZnVuY3Rpb24gZW9mKGN1cnNvcjogVGVtcGxhdGVQYXJzZXIpOiBib29sZWFuIHtcbiAgcmV0dXJuIGN1cnNvci5jdXJyZW50ID49IGN1cnNvci5zb3VyY2UubGVuZ3RoO1xufVxuXG5mdW5jdGlvbiBlcnJvcihjdXJzb3I6IFRlbXBsYXRlUGFyc2VyLCBjb2RlOiBLRXJyb3JDb2RlVHlwZSwgYXJnczogdW5rbm93biA9IHt9KTogbmV2ZXIge1xuICB0aHJvdyBuZXcgS2FzcGVyRXJyb3IoY29kZSwgYXJncywgY3Vyc29yKTtcbn1cblxuZnVuY3Rpb24gY2hpbGRyZW4oY3Vyc29yOiBUZW1wbGF0ZVBhcnNlciwgbm9kZXM6IE5vZGUuS05vZGVbXSwgbmFtZT86IHN0cmluZykge1xuICB3aGlsZSAodHJ1ZSkge1xuICAgIHdoaXRlc3BhY2UoY3Vyc29yKTtcbiAgICBpZiAoZW9mKGN1cnNvcikpIGJyZWFrO1xuICAgIGlmIChtYXRjaChjdXJzb3IsIFwiPC9cIikpIHtcbiAgICAgIGlmICghbmFtZSkgZXJyb3IoY3Vyc29yLCBLRXJyb3JDb2RlLlVORVhQRUNURURfQ0xPU0lOR19UQUcpO1xuICAgICAgaWYgKG1hdGNoKGN1cnNvciwgbmFtZSkpIHtcbiAgICAgICAgd2hpdGVzcGFjZShjdXJzb3IpO1xuICAgICAgICBpZiAobWF0Y2goY3Vyc29yLCBcIj5cIikpIHJldHVybjtcbiAgICAgIH1cbiAgICAgIGJyZWFrO1xuICAgIH1cbiAgICBpZiAobWF0Y2goY3Vyc29yLCBcIjwhLS1cIikpIHVudGlsKGN1cnNvciwgXCItLT5cIik7XG4gICAgZWxzZSBpZiAobWF0Y2goY3Vyc29yLCBcIjwhZG9jdHlwZVwiKSB8fCBtYXRjaChjdXJzb3IsIFwiPCFET0NUWVBFXCIpKSB7XG4gICAgICBub2Rlcy5wdXNoKG5ldyBOb2RlLkRvY3R5cGUodW50aWwoY3Vyc29yLCBcIj5cIikudHJpbSgpLCBjdXJzb3IubGluZSkpO1xuICAgIH0gZWxzZSBpZiAobWF0Y2goY3Vyc29yLCBcIjxcIikpIG5vZGVzLnB1c2goZWxlbWVudChjdXJzb3IpKTtcbiAgICBlbHNlIHRleHQoY3Vyc29yLCBub2Rlcyk7XG4gIH1cbiAgaWYgKG5hbWUpIGVycm9yKGN1cnNvciwgS0Vycm9yQ29kZS5FWFBFQ1RFRF9DTE9TSU5HX1RBRywgeyBuYW1lOiBuYW1lIH0pO1xufVxuXG5mdW5jdGlvbiBlbGVtZW50KGN1cnNvcjogVGVtcGxhdGVQYXJzZXIpOiBOb2RlLktOb2RlIHtcbiAgY29uc3QgbGluZSA9IGN1cnNvci5saW5lO1xuICBjb25zdCBuYW1lID0gaWRlbnRpZmllcihjdXJzb3IsIFwiL1wiLCBcIj5cIik7XG4gIGlmICghbmFtZSkge1xuICAgIGVycm9yKGN1cnNvciwgS0Vycm9yQ29kZS5FWFBFQ1RFRF9UQUdfTkFNRSk7XG4gIH1cblxuICBjb25zdCBhdHRycyA9IGF0dHJpYnV0ZXMoY3Vyc29yKTtcblxuICBjb25zdCBleHBsaWNpdCA9IG1hdGNoKGN1cnNvciwgXCIvPlwiKTtcbiAgY29uc3Qgc2VsZiA9IGV4cGxpY2l0IHx8IFNlbGZDbG9zaW5nVGFncy5pbmNsdWRlcyhuYW1lKTtcbiAgaWYgKCFleHBsaWNpdCAmJiAhbWF0Y2goY3Vyc29yLCBcIj5cIikpIHtcbiAgICBlcnJvcihjdXJzb3IsIEtFcnJvckNvZGUuRVhQRUNURURfQ0xPU0lOR19CUkFDS0VUKTtcbiAgfVxuICBjb25zdCBjb250ZW50czogTm9kZS5LTm9kZVtdID0gW107XG4gIGlmICghc2VsZikgY2hpbGRyZW4oY3Vyc29yLCBjb250ZW50cywgbmFtZSk7XG4gIHJldHVybiBuZXcgTm9kZS5FbGVtZW50KG5hbWUsIGF0dHJzLCBjb250ZW50cywgc2VsZiwgbGluZSk7XG59XG5cbmZ1bmN0aW9uIGF0dHJpYnV0ZXMoY3Vyc29yOiBUZW1wbGF0ZVBhcnNlcik6IE5vZGUuQXR0cmlidXRlW10ge1xuICBjb25zdCBhdHRyaWJ1dGVzOiBOb2RlLkF0dHJpYnV0ZVtdID0gW107XG4gIHdoaWxlICghY2hlY2soY3Vyc29yLCBcIj5cIikgJiYgIWNoZWNrKGN1cnNvciwgXCIvPlwiKSAmJiAhZW9mKGN1cnNvcikpIHtcbiAgICBjb25zdCBsaW5lID0gY3Vyc29yLmxpbmU7XG4gICAgY29uc3QgbmFtZSA9IGlkZW50aWZpZXIoY3Vyc29yLCBcIj1cIiwgXCI+XCIsIFwiLz5cIik7XG4gICAgaWYgKCFuYW1lKSBlcnJvcihjdXJzb3IsIEtFcnJvckNvZGUuQkxBTktfQVRUUklCVVRFX05BTUUpO1xuICAgIGxldCB2YWx1ZSA9IFwiXCI7XG4gICAgaWYgKG1hdGNoKGN1cnNvciwgXCI9XCIpKSB7XG4gICAgICB3aGl0ZXNwYWNlKGN1cnNvcik7XG4gICAgICBjb25zdCBxdW90ZSA9IGN1cnNvci5zb3VyY2VbY3Vyc29yLmN1cnJlbnRdO1xuICAgICAgaWYgKG1hdGNoKGN1cnNvciwgXCInXCIpIHx8IG1hdGNoKGN1cnNvciwgJ1wiJykpIHZhbHVlID0gdW50aWwoY3Vyc29yLCBxdW90ZSk7XG4gICAgICBlbHNlIHZhbHVlID0gaWRlbnRpZmllcihjdXJzb3IsIFwiPlwiLCBcIi8+XCIpO1xuICAgICAgd2hpdGVzcGFjZShjdXJzb3IpO1xuICAgIH1cbiAgICBhdHRyaWJ1dGVzLnB1c2gobmV3IE5vZGUuQXR0cmlidXRlKG5hbWUsIGRlY29kZUVudGl0aWVzKHZhbHVlKSwgbGluZSkpO1xuICB9XG4gIHJldHVybiBhdHRyaWJ1dGVzO1xufVxuXG5mdW5jdGlvbiB0ZXh0KGN1cnNvcjogVGVtcGxhdGVQYXJzZXIsIG5vZGVzOiBOb2RlLktOb2RlW10pIHtcbiAgY29uc3Qgc3RhcnQgPSBjdXJzb3IuY3VycmVudDtcbiAgY29uc3QgbGluZSA9IGN1cnNvci5saW5lO1xuICB3aGlsZSAoIWVvZihjdXJzb3IpICYmICFjaGVjayhjdXJzb3IsIFwiPFwiKSkge1xuICAgIGlmIChtYXRjaChjdXJzb3IsIFwie3tcIikpIHtcbiAgICAgIGNvbnN0IGVuZCA9IGludGVycG9sYXRpb25FbmQoY3Vyc29yLnNvdXJjZSwgY3Vyc29yLmN1cnJlbnQsIGN1cnNvcik7XG4gICAgICB3aGlsZSAoY3Vyc29yLmN1cnJlbnQgPCBlbmQgKyAyKSBhZHZhbmNlKGN1cnNvcik7XG4gICAgfSBlbHNlIGFkdmFuY2UoY3Vyc29yKTtcbiAgfVxuICBjb25zdCByYXcgPSBjdXJzb3Iuc291cmNlLnNsaWNlKHN0YXJ0LCBjdXJzb3IuY3VycmVudCkudHJpbSgpO1xuICBpZiAocmF3KSBub2Rlcy5wdXNoKG5ldyBOb2RlLlRleHQoZGVjb2RlRW50aXRpZXMocmF3KSwgbGluZSkpO1xufVxuXG5mdW5jdGlvbiBkZWNvZGVFbnRpdGllcyh0ZXh0OiBzdHJpbmcpOiBzdHJpbmcge1xuICBpZiAoIXRleHQuaW5jbHVkZXMoXCImXCIpKSByZXR1cm4gdGV4dDtcbiAgcmV0dXJuIHRleHRcbiAgICAucmVwbGFjZSgvJm5ic3A7L2csIFwiXFx1MDBhMFwiKVxuICAgIC5yZXBsYWNlKC8mbHQ7L2csIFwiPFwiKVxuICAgIC5yZXBsYWNlKC8mZ3Q7L2csIFwiPlwiKVxuICAgIC5yZXBsYWNlKC8mcXVvdDsvZywgJ1wiJylcbiAgICAucmVwbGFjZSgvJmFwb3M7L2csIFwiJ1wiKVxuICAgIC5yZXBsYWNlKC8mYW1wOy9nLCBcIiZcIik7IC8vIG11c3QgYmUgbGFzdCB0byBhdm9pZCBkb3VibGUtZGVjb2Rpbmdcbn1cblxuZnVuY3Rpb24gaXNTcGFjZShjdXJzb3I6IFRlbXBsYXRlUGFyc2VyKSB7XG4gIHJldHVybiAoV2hpdGVTcGFjZXMgYXMgcmVhZG9ubHkgc3RyaW5nW10pLmluY2x1ZGVzKGN1cnNvci5zb3VyY2VbY3Vyc29yLmN1cnJlbnRdKTtcbn1cblxuZnVuY3Rpb24gd2hpdGVzcGFjZShjdXJzb3I6IFRlbXBsYXRlUGFyc2VyKTogdm9pZCB7XG4gIHdoaWxlIChpc1NwYWNlKGN1cnNvcikpIGFkdmFuY2UoY3Vyc29yKTtcbn1cblxuLy8gVGhlIGZpcnN0IGRlbGltaXRlciB2YXJpZXMgYnkgY29udGV4dC4gQWxsIGlkZW50aWZpZXJzIGVuZCBhdCA+IG9yIC8+LlxuLy8gS2VlcCB0aGUgZnVsbCBsaXN0IGZvciB1bmZpbmlzaGVkLWlucHV0IGRpYWdub3N0aWNzLlxudHlwZSBEZWxpbWl0ZXJzID0gW1wiL1wiLCBcIj5cIl0gfCBbXCI9XCIsIFwiPlwiLCBcIi8+XCJdIHwgW1wiPlwiLCBcIi8+XCJdO1xuXG5mdW5jdGlvbiBpZGVudGlmaWVyKGN1cnNvcjogVGVtcGxhdGVQYXJzZXIsIC4uLmNsb3Npbmc6IERlbGltaXRlcnMpOiBzdHJpbmcge1xuICB3aGl0ZXNwYWNlKGN1cnNvcik7XG4gIGNvbnN0IHN0YXJ0ID0gY3Vyc29yLmN1cnJlbnQ7XG4gIHdoaWxlICghaXNTcGFjZShjdXJzb3IpKSB7XG4gICAgY29uc3QgYyA9IGN1cnNvci5zb3VyY2VbY3Vyc29yLmN1cnJlbnRdO1xuICAgIGlmIChjID09PSBcIj5cIiB8fCBjID09PSBjbG9zaW5nWzBdIHx8IChjID09PSBcIi9cIiAmJiBjaGVjayhjdXJzb3IsIFwiLz5cIikpKSBicmVhaztcbiAgICBhZHZhbmNlKGN1cnNvciwgY2xvc2luZyk7XG4gIH1cbiAgY29uc3QgbmFtZSA9IGN1cnNvci5zb3VyY2Uuc2xpY2Uoc3RhcnQsIGN1cnNvci5jdXJyZW50KS50cmltKCk7XG4gIHdoaXRlc3BhY2UoY3Vyc29yKTtcbiAgcmV0dXJuIG5hbWU7XG59XG5cbmZ1bmN0aW9uIHVudGlsKGN1cnNvcjogVGVtcGxhdGVQYXJzZXIsIGNsb3Npbmc6IHN0cmluZyk6IHN0cmluZyB7XG4gIGNvbnN0IHN0YXJ0ID0gY3Vyc29yLmN1cnJlbnQ7XG4gIHdoaWxlICghbWF0Y2goY3Vyc29yLCBjbG9zaW5nKSkgYWR2YW5jZShjdXJzb3IsIGNsb3NpbmcpO1xuICByZXR1cm4gY3Vyc29yLnNvdXJjZS5zbGljZShzdGFydCwgY3Vyc29yLmN1cnJlbnQgLSBjbG9zaW5nLmxlbmd0aCk7XG59XG4iLCJpbXBvcnQgKiBhcyBLRXJyb3JDb2RlIGZyb20gXCIuL3R5cGVzL2NvZGVzXCI7XG5pbXBvcnQgeyBLYXNwZXJFcnJvciB9IGZyb20gXCIuL3R5cGVzL2Vycm9yXCI7XG5pbXBvcnQgeyB1bnRyYWNrZWQgfSBmcm9tIFwiLi9zaWduYWxcIjtcbmltcG9ydCB0eXBlIHsgQXR0cmlidXRlLCBLTm9kZSB9IGZyb20gXCIuL3R5cGVzL25vZGVzXCI7XG5cbmZ1bmN0aW9uIHJ1bnRpbWVFcnJvcihjYXVzZTogdW5rbm93biwgbWVzc2FnZSA9IFwiVW5rbm93biBlcnJvclwiKSB7XG4gIGNvbnN0IGVycm9yID0gbmV3IEthc3BlckVycm9yKEtFcnJvckNvZGUuUlVOVElNRV9FUlJPUiwgeyBtZXNzYWdlOiBtZXNzYWdlIH0pO1xuICBlcnJvci5jYXVzZSA9IGNhdXNlO1xuICByZXR1cm4gZXJyb3I7XG59XG5cbmZ1bmN0aW9uIGRpYWdub3N0aWMoY2F1c2U6IHVua25vd24sIHRhZz86IHN0cmluZykge1xuICB0cnkge1xuICAgIGlmIChjYXVzZSBpbnN0YW5jZW9mIEthc3BlckVycm9yKSB7XG4gICAgICAvLyBQcmVzZXJ2ZSBpbm5lciBsb2NhdGlvbnMgd2hpbGUgYW5ub3RhdGluZyBhIGZyZXNoIGNvcHkgb2YgYVxuICAgICAgLy8gc2hhcmVkIGVycm9yLiBGb3JtYXR0aW5nIGl0cyBhcmd1bWVudHMgdHdpY2UgY291bGQgaW52b2tlIGdldHRlcnMuXG4gICAgICBpZiAoY2F1c2UuZGlyZWN0aXZlIHx8ICh0YWcgJiYgY2F1c2UudGFnTmFtZSkpIHJldHVybiBjYXVzZTtcbiAgICAgIGNvbnN0IGNvcHkgPSBuZXcgS2FzcGVyRXJyb3IoY2F1c2UuY29kZSk7XG4gICAgICBjb3B5LmxpbmUgPSBjYXVzZS5saW5lO1xuICAgICAgY29weS5jb2wgPSBjYXVzZS5jb2w7XG4gICAgICBjb3B5LmFyZ3MgPSBjYXVzZS5hcmdzO1xuICAgICAgY29weS50YWdOYW1lID0gY2F1c2UudGFnTmFtZTtcbiAgICAgIGNvcHkubWVzc2FnZSA9IGNhdXNlLm1lc3NhZ2U7XG4gICAgICBjb3B5LmNhdXNlID0gY2F1c2U7XG4gICAgICByZXR1cm4gY29weTtcbiAgICB9XG4gICAgcmV0dXJuIHJ1bnRpbWVFcnJvcihjYXVzZSwgU3RyaW5nKChjYXVzZSBhcyBFcnJvcik/Lm1lc3NhZ2UgPz8gY2F1c2UpKTtcbiAgfSBjYXRjaCB7XG4gICAgcmV0dXJuIHJ1bnRpbWVFcnJvcihjYXVzZSk7XG4gIH1cbn1cblxuLy8gRm9ybWF0dGluZywgbWV0YWRhdGEgZ2V0dGVycyBhbmQgZXZlbiBpbnN0YW5jZW9mIGNhbiBmYWlsIGZvciB1c2VyIHZhbHVlcy5cbi8vIEtlZXAgdGhlIG9yaWdpbmFsIGNhdXNlIGFuZCBuZXZlciB0aHJvdyBhIGRpYWdub3N0aWMgaW50byB0aGUgd3JpdGluZyBhcHAuXG5leHBvcnQgZnVuY3Rpb24gYmluZGluZ0Vycm9yKGNhdXNlOiB1bmtub3duLCBpbnN0YW5jZTogYW55LCBub2RlOiBLTm9kZSwgbW9kZTogc3RyaW5nKSB7XG4gIHJldHVybiB1bnRyYWNrZWQoKCkgPT4ge1xuICAgIGNvbnN0IGVyciA9IGRpYWdub3N0aWMoY2F1c2UpO1xuICAgIHRyeSB7XG4gICAgICBpZiAoZXJyLmRpcmVjdGl2ZSkgcmV0dXJuIGVycjtcblxuICAgICAgY29uc3Qgc291cmNlID0gaW5zdGFuY2U/LmNvbnN0cnVjdG9yPy4kc291cmNlO1xuICAgICAgZXJyLmNvbXBvbmVudCA9IGluc3RhbmNlPy5jb25zdHJ1Y3Rvcj8ubmFtZTtcbiAgICAgIGVyci5maWxlID0gc291cmNlPy5maWxlO1xuICAgICAgZXJyLmxpbmUgPSAoc291cmNlPy5vZmZzZXQgPz8gMCkgKyBub2RlLmxpbmU7XG4gICAgICBlcnIuZGlyZWN0aXZlID0gbm9kZS50eXBlID09PSBcImF0dHJpYnV0ZVwiID8gKG5vZGUgYXMgQXR0cmlidXRlKS5uYW1lIDogXCJ7eyB9fVwiO1xuICAgICAgZXJyLm1lc3NhZ2UgKz0gYFxcbiAgYXQgJHtlcnIuZmlsZSA/PyBlcnIuY29tcG9uZW50ID8/IFwidGVtcGxhdGVcIn06JHtlcnIubGluZX0gKCR7ZXJyLmRpcmVjdGl2ZX0pYDtcblxuICAgICAgY29uc3QgbmFtZSA9IG1vZGUgPT09IFwiZGV2ZWxvcG1lbnRcIiAmJiBlcnIuY29kZSA9PT0gS0Vycm9yQ29kZS5OT1RfQV9GVU5DVElPTiAmJlxuICAgICAgICBPYmplY3QuZ2V0T3duUHJvcGVydHlEZXNjcmlwdG9yKGVyci5hcmdzLCBcIm5hbWVcIik/LnZhbHVlO1xuICAgICAgaWYgKHR5cGVvZiBuYW1lID09PSBcInN0cmluZ1wiICYmIG5hbWUgJiYgaW5zdGFuY2UpIHtcbiAgICAgICAgLy8gU3VnZ2VzdCBhIG1ldGhvZCBvbmUgaW5zZXJ0aW9uLCBkZWxldGlvbiBvciBzdWJzdGl0dXRpb24gYXdheS5cbiAgICAgICAgY29uc3Qgc2ltaWxhciA9IE9iamVjdC5rZXlzKGluc3RhbmNlKS5maW5kKGtleSA9PiB7XG4gICAgICAgICAgaWYgKGtleSA9PT0gbmFtZSkgcmV0dXJuIGZhbHNlO1xuICAgICAgICAgIGxldCBpID0gMDtcbiAgICAgICAgICB3aGlsZSAoa2V5W2ldID09PSBuYW1lW2ldKSBpKys7XG4gICAgICAgICAgcmV0dXJuIGtleS5zbGljZShpICsgTnVtYmVyKGtleS5sZW5ndGggPj0gbmFtZS5sZW5ndGgpKSA9PT0gbmFtZS5zbGljZShpICsgTnVtYmVyKG5hbWUubGVuZ3RoID49IGtleS5sZW5ndGgpKSAmJlxuICAgICAgICAgICAgdHlwZW9mIE9iamVjdC5nZXRPd25Qcm9wZXJ0eURlc2NyaXB0b3IoaW5zdGFuY2UsIGtleSk/LnZhbHVlID09PSBcImZ1bmN0aW9uXCI7XG4gICAgICAgIH0pO1xuICAgICAgICBlcnIuaGludCA9IHNpbWlsYXIgPyBgRGlkIHlvdSBtZWFuIFwiJHtzaW1pbGFyfVwiP2AgOiBcIkNoZWNrIHRoZSBtZXRob2QgbmFtZSBhbmQgdGVtcGxhdGUgaW1wb3J0cy5cIjtcbiAgICAgICAgZXJyLm1lc3NhZ2UgKz0gXCJcXG4gIFwiICsgZXJyLmhpbnQ7XG4gICAgICB9XG4gICAgICByZXR1cm4gZXJyO1xuICAgIH0gY2F0Y2gge1xuICAgICAgcmV0dXJuIHJ1bnRpbWVFcnJvcihjYXVzZSk7XG4gICAgfVxuICB9KTtcbn1cblxuZXhwb3J0IGZ1bmN0aW9uIGVsZW1lbnRFcnJvcihjYXVzZTogdW5rbm93biwgdGFnOiBzdHJpbmcpIHtcbiAgdHJ5IHsgcmV0dXJuIGRpYWdub3N0aWMoY2F1c2UsIHRhZykud2l0aFRhZyh0YWcpOyB9XG4gIGNhdGNoIHsgcmV0dXJuIHJ1bnRpbWVFcnJvcihjYXVzZSkud2l0aFRhZyh0YWcpOyB9XG59XG4iLCJpbXBvcnQgeyBhYm9ydE93bmVyIH0gZnJvbSBcIi4vYWJvcnRcIjtcbmltcG9ydCB7IHJlZnJlc2hDb21wb25lbnQsIHR5cGUgQ29tcG9uZW50IH0gZnJvbSBcIi4vY29tcG9uZW50XCI7XG5pbXBvcnQgeyBydW5UYXNrIH0gZnJvbSBcIi4vZXJyb3ItaGFuZGxlclwiO1xuXG5leHBvcnQgdHlwZSBCaW5kaW5nID0gKCgpID0+IHZvaWQpICYgeyBydW4/OiAoKSA9PiB2b2lkIH07XG5leHBvcnQgaW50ZXJmYWNlIEJvdW5kTm9kZSBleHRlbmRzIE5vZGUge1xuICAka2FzcGVyRWZmZWN0cz86IEJpbmRpbmdbXSB8IG51bGw7XG4gICRrYXNwZXJSZWZyZXNoPzogKCkgPT4gdm9pZDtcbiAgJGthc3BlckVuZD86IENvbW1lbnQ7XG4gICRrYXNwZXJJbnN0YW5jZT86IENvbXBvbmVudDtcbn1cblxuLy8gQSBmb3JtIGNvbnRyb2wgbmFtZWQgYWZ0ZXIgYSBET00gcHJvcGVydHkgc2hhZG93cyB0aGUgbmF0aXZlIGdldHRlci5cbmZ1bmN0aW9uIG5hdGl2ZTxLIGV4dGVuZHMga2V5b2YgTm9kZT4oa2V5OiBLKSB7XG4gIGxldCBnZXQ6ICgpID0+IE5vZGVbS107XG4gIHJldHVybiAobm9kZTogTm9kZSk6IE5vZGVbS10gPT4gKGdldCA/Pz0gT2JqZWN0LmdldE93blByb3BlcnR5RGVzY3JpcHRvcihOb2RlLnByb3RvdHlwZSwga2V5KS5nZXQpLmNhbGwobm9kZSk7XG59XG5cbmV4cG9ydCBjb25zdCBuZXh0U2libGluZyA9IC8qIEBfX1BVUkVfXyAqLyBuYXRpdmUoXCJuZXh0U2libGluZ1wiKTtcbmV4cG9ydCBjb25zdCBmaXJzdENoaWxkID0gLyogQF9fUFVSRV9fICovIG5hdGl2ZShcImZpcnN0Q2hpbGRcIik7XG5leHBvcnQgY29uc3QgcGFyZW50Tm9kZSA9IC8qIEBfX1BVUkVfXyAqLyBuYXRpdmUoXCJwYXJlbnROb2RlXCIpO1xuZXhwb3J0IGNvbnN0IGNoaWxkTm9kZXMgPSAvKiBAX19QVVJFX18gKi8gbmF0aXZlKFwiY2hpbGROb2Rlc1wiKTtcblxuZXhwb3J0IGZ1bmN0aW9uIHRyYWNrRWZmZWN0KG5vZGU6IEJvdW5kTm9kZSwgc3RvcDogQmluZGluZykge1xuICAvLyBJbml0aWFsIGV2YWx1YXRpb24gY2FuIHN5bmNocm9ub3VzbHkgcmVwbGFjZSB0aGUgY29udGFpbmluZyBhcHAuXG4gIGNvbnN0IGVmZmVjdHMgPSBub2RlLiRrYXNwZXJFZmZlY3RzO1xuICBpZiAoZWZmZWN0cyA9PT0gbnVsbCkgcmV0dXJuIHN0b3AoKTtcbiAgaWYgKGVmZmVjdHMpIGVmZmVjdHMucHVzaChzdG9wKTtcbiAgZWxzZSBub2RlLiRrYXNwZXJFZmZlY3RzID0gW3N0b3BdO1xufVxuXG5leHBvcnQgZnVuY3Rpb24gcmVmcmVzaE5vZGUobm9kZTogQm91bmROb2RlKSB7XG4gIGlmIChub2RlLiRrYXNwZXJJbnN0YW5jZSAmJiBub2RlLiRrYXNwZXJSZWZyZXNoKSB7XG4gICAgcmVmcmVzaENvbXBvbmVudChub2RlLiRrYXNwZXJJbnN0YW5jZSwgKCkgPT4gcmVmcmVzaEJpbmRpbmdzKG5vZGUpKTtcbiAgfSBlbHNlIHJlZnJlc2hCaW5kaW5ncyhub2RlKTtcbn1cblxuZnVuY3Rpb24gcmVmcmVzaEJpbmRpbmdzKG5vZGU6IEJvdW5kTm9kZSkge1xuICBub2RlLiRrYXNwZXJSZWZyZXNoPy4oKTtcbiAgbm9kZS4ka2FzcGVyRWZmZWN0cz8uZm9yRWFjaChzdG9wID0+IHN0b3AucnVuPy4oKSk7XG4gIHJlZnJlc2hDaGlsZHJlbihmaXJzdENoaWxkKG5vZGUpKTtcbn1cblxuZXhwb3J0IGZ1bmN0aW9uIHJlZnJlc2hDaGlsZHJlbihjaGlsZDogQm91bmROb2RlIHwgbnVsbCwgZW5kPzogTm9kZSkge1xuICB3aGlsZSAoY2hpbGQgJiYgY2hpbGQgIT09IGVuZCkge1xuICAgIC8vIFRoZSBzdHJ1Y3R1cmFsIGVmZmVjdCByZWZyZXNoZXMgaXRzIG93biByYW5nZS4gVmlzaXRpbmcgaXQgaGVyZSB0b29cbiAgICAvLyB3b3VsZCBydW4gYmluZGluZ3Mgd2l0aCBzdGFsZSBsb29wIHZhcmlhYmxlcyBiZWZvcmUgcmVjb25jaWxpYXRpb24uXG4gICAgY29uc3QgbmV4dCA9IG5leHRTaWJsaW5nKGNoaWxkLiRrYXNwZXJFbmQgPz8gY2hpbGQpO1xuICAgIHJlZnJlc2hOb2RlKGNoaWxkKTtcbiAgICBjaGlsZCA9IG5leHQ7XG4gIH1cbn1cblxuZXhwb3J0IGZ1bmN0aW9uIGRlc3Ryb3lJbnN0YW5jZShub2RlOiBCb3VuZE5vZGUpIHtcbiAgY29uc3QgaW5zdGFuY2UgPSBub2RlLiRrYXNwZXJJbnN0YW5jZTtcbiAgaWYgKCFpbnN0YW5jZSkgcmV0dXJuO1xuICBkZWxldGUgbm9kZS4ka2FzcGVySW5zdGFuY2U7XG4gIGluc3RhbmNlLiRyZW5kZXIgPSB1bmRlZmluZWQ7XG4gIHRyeSB7XG4gICAgcnVuVGFzayhpbnN0YW5jZSwgXCJvbkRlc3Ryb3lcIik7XG4gIH0gZmluYWxseSB7XG4gICAgYWJvcnRPd25lcihpbnN0YW5jZS4kYWJvcnRDb250cm9sbGVyKTtcbiAgfVxufVxuXG4vLyBOYW1lZCBmb3JtIGNvbnRyb2xzIGNhbiBzaGFkb3cgbWV0aG9kcyBvbiB0aGVpciBwYXJlbnQuXG5leHBvcnQgZnVuY3Rpb24gZGV0YWNoKG5vZGU6IE5vZGUsIGV4cGVjdGVkPzogTm9kZSkge1xuICBjb25zdCBwYXJlbnQgPSBwYXJlbnROb2RlKG5vZGUpO1xuICBpZiAocGFyZW50ICYmIChleHBlY3RlZCA9PT0gdW5kZWZpbmVkIHx8IHBhcmVudCA9PT0gZXhwZWN0ZWQpKSBOb2RlLnByb3RvdHlwZS5yZW1vdmVDaGlsZC5jYWxsKHBhcmVudCwgbm9kZSk7XG59XG5cbmV4cG9ydCBmdW5jdGlvbiByZW1vdmVOb2RlKG5vZGU6IE5vZGUpIHtcbiAgZGVzdHJveU5vZGUobm9kZSk7XG4gIGRldGFjaChub2RlKTtcbn1cblxuZXhwb3J0IGZ1bmN0aW9uIGRlc3Ryb3lOb2RlKG5vZGU6IEJvdW5kTm9kZSkge1xuICBjb25zdCBlZmZlY3RzID0gbm9kZS4ka2FzcGVyRWZmZWN0cztcbiAgaWYgKGVmZmVjdHMgPT09IG51bGwpIHJldHVybjtcbiAgbm9kZS4ka2FzcGVyRWZmZWN0cyA9IG51bGw7XG4gIC8vIEhvb2tzIG1heSByZW1vdmUgdGhlaXIgb3duIGhvc3Qgb3Igc2libGluZ3MgZnJvbSBhIGxpdmUgTm9kZUxpc3QuXG4gIGNvbnN0IGNoaWxkcmVuID0gZmlyc3RDaGlsZChub2RlKSAmJiBBcnJheS5mcm9tKGNoaWxkTm9kZXMobm9kZSkpO1xuICBkZXN0cm95SW5zdGFuY2Uobm9kZSk7XG4gIGlmIChlZmZlY3RzKSBmb3IgKGNvbnN0IHN0b3Agb2YgZWZmZWN0cykgc3RvcCgpO1xuICBpZiAobm9kZS4ka2FzcGVyUmVmcmVzaCkgZGVsZXRlIG5vZGUuJGthc3BlclJlZnJlc2g7XG4gIGlmIChub2RlLiRrYXNwZXJFbmQpIGRlbGV0ZSBub2RlLiRrYXNwZXJFbmQ7XG4gIC8vIFY4IGNhbiByZXRhaW4gYSBmb3JFYWNoIHJlY2VpdmVyIGluIHRoZSBzdGFjayBvZiBhbiBhYm9ydCByZWFzb24uXG4gIGlmIChjaGlsZHJlbikgZm9yIChjb25zdCBjaGlsZCBvZiBjaGlsZHJlbikgZGVzdHJveU5vZGUoY2hpbGQpO1xufVxuXG4vLyBLZWVwIERvY3VtZW50RnJhZ21lbnQgYW5kIFNoYWRvd1Jvb3QgbWV0aG9kcyBvbiB0aGVpciBvd24gcmVjZWl2ZXIuXG5leHBvcnQgZnVuY3Rpb24gcGFyZW50TWV0aG9kcyhub2RlOiBOb2RlKSB7XG4gIHJldHVybiAoXCJ0YWdOYW1lXCIgaW4gbm9kZSA/IEVsZW1lbnQucHJvdG90eXBlIDogbm9kZSkgYXMgUGFyZW50Tm9kZSAmIHtcbiAgICBtb3ZlQmVmb3JlPyhjaGlsZDogTm9kZSwgYmVmb3JlOiBOb2RlIHwgbnVsbCk6IHZvaWQ7XG4gIH07XG59XG5cbmV4cG9ydCBmdW5jdGlvbiByZXBsYWNlQ2hpbGRyZW4oY29udGFpbmVyOiBFbGVtZW50LCAuLi5ub2RlczogTm9kZVtdKSB7XG4gIHBhcmVudE1ldGhvZHMoY29udGFpbmVyKS5yZXBsYWNlQ2hpbGRyZW4uYXBwbHkoY29udGFpbmVyLCBub2Rlcyk7XG59XG4iLCJpbXBvcnQgeyBDb21wb25lbnQsIENvbXBvbmVudENsYXNzIH0gZnJvbSBcIi4vY29tcG9uZW50XCI7XG5pbXBvcnQgeyBoYW5kbGVFcnJvciB9IGZyb20gXCIuL2Vycm9yLWhhbmRsZXJcIjtcbmltcG9ydCAqIGFzIEtFcnJvckNvZGUgZnJvbSBcIi4vdHlwZXMvY29kZXNcIjtcbmltcG9ydCB7IEthc3BlckVycm9yIH0gZnJvbSBcIi4vdHlwZXMvZXJyb3JcIjtcbmltcG9ydCB0eXBlIHsgS05vZGUsIEVsZW1lbnQsIEF0dHJpYnV0ZSB9IGZyb20gXCIuL3R5cGVzL25vZGVzXCI7XG5cbnR5cGUgR3VhcmQgPSAoKSA9PiBQcm9taXNlPGJvb2xlYW4+O1xuXG5leHBvcnQgaW50ZXJmYWNlIFJvdXRlQ29uZmlnIHtcbiAgcGF0aDogc3RyaW5nO1xuICBjb21wb25lbnQ6IENvbXBvbmVudENsYXNzO1xuICBndWFyZD86IEd1YXJkO1xuICBwYXJlbnRHdWFyZHM/OiByZWFkb25seSBHdWFyZFtdO1xufVxuXG5leHBvcnQgZnVuY3Rpb24gdGVtcGxhdGVSb3V0ZXMoY2hpbGRyZW46IEtOb2RlW10sIHJlc29sdmU6IChzb3VyY2U6IHN0cmluZykgPT4gYW55LCBwYXJlbnRzOiBHdWFyZFtdID0gW10pOiBSb3V0ZUNvbmZpZ1tdIHtcbiAgY29uc3Qgcm91dGVzOiBSb3V0ZUNvbmZpZ1tdID0gW107XG4gIGNvbnN0IGd1YXJkRm9yID0gKGF0dHI6IEF0dHJpYnV0ZSk6IEd1YXJkID0+IHtcbiAgICBjb25zdCBndWFyZCA9IHJlc29sdmUoYXR0ci52YWx1ZSk7XG4gICAgaWYgKHR5cGVvZiBndWFyZCAhPT0gXCJmdW5jdGlvblwiKSB7XG4gICAgICB0aHJvdyBuZXcgS2FzcGVyRXJyb3IoS0Vycm9yQ29kZS5SVU5USU1FX0VSUk9SLCB7IG1lc3NhZ2U6IGBFeHBlY3RlZCBhIGZ1bmN0aW9uIGZvciAke2F0dHIubmFtZX09XCIke2F0dHIudmFsdWV9XCJgIH0pO1xuICAgIH1cbiAgICByZXR1cm4gZ3VhcmQ7XG4gIH07XG4gIGZvciAoY29uc3QgY2hpbGQgb2YgY2hpbGRyZW4pIHtcbiAgICBpZiAoY2hpbGQudHlwZSAhPT0gXCJlbGVtZW50XCIpIGNvbnRpbnVlO1xuICAgIGNvbnN0IG5vZGUgPSBjaGlsZCBhcyBFbGVtZW50O1xuICAgIGNvbnN0IGF0dHIgPSAobmFtZTogc3RyaW5nKSA9PiAobm9kZS5hdHRyaWJ1dGVzIGFzIEF0dHJpYnV0ZVtdKS5maW5kKGEgPT4gYS5uYW1lID09PSBuYW1lKTtcbiAgICBpZiAobm9kZS5uYW1lID09PSBcImd1YXJkXCIpIHtcbiAgICAgIGNvbnN0IGNoZWNrID0gYXR0cihcIkBjaGVja1wiKTtcbiAgICAgIGlmICghY2hlY2spIHRocm93IG5ldyBLYXNwZXJFcnJvcihLRXJyb3JDb2RlLk1JU1NJTkdfUkVRVUlSRURfQVRUUiwgeyBtZXNzYWdlOiBcIjxndWFyZD4gcmVxdWlyZXMgQGNoZWNrIGF0dHJpYnV0ZS5cIiB9KTtcbiAgICAgIHJvdXRlcy5wdXNoKC4uLnRlbXBsYXRlUm91dGVzKG5vZGUuY2hpbGRyZW4sIHJlc29sdmUsIFsuLi5wYXJlbnRzLCBndWFyZEZvcihjaGVjayldKSk7XG4gICAgfSBlbHNlIGlmIChub2RlLm5hbWUgPT09IFwicm91dGVcIikge1xuICAgICAgY29uc3QgcGF0aCA9IGF0dHIoXCJAcGF0aFwiKSwgY29tcG9uZW50ID0gYXR0cihcIkBjb21wb25lbnRcIiksIGd1YXJkID0gYXR0cihcIkBndWFyZFwiKTtcbiAgICAgIGlmICghcGF0aCB8fCAhY29tcG9uZW50KSB0aHJvdyBuZXcgS2FzcGVyRXJyb3IoS0Vycm9yQ29kZS5NSVNTSU5HX1JFUVVJUkVEX0FUVFIsIHsgbWVzc2FnZTogXCI8cm91dGU+IHJlcXVpcmVzIEBwYXRoIGFuZCBAY29tcG9uZW50IGF0dHJpYnV0ZXMuXCIgfSk7XG4gICAgICByb3V0ZXMucHVzaCh7XG4gICAgICAgIHBhdGg6IHBhdGgudmFsdWUsIGNvbXBvbmVudDogcmVzb2x2ZShjb21wb25lbnQudmFsdWUpLFxuICAgICAgICBwYXJlbnRHdWFyZHM6IGd1YXJkID8gcGFyZW50cyA6IHBhcmVudHMuc2xpY2UoMCwgLTEpLFxuICAgICAgICBndWFyZDogZ3VhcmQgPyBndWFyZEZvcihndWFyZCkgOiBwYXJlbnRzW3BhcmVudHMubGVuZ3RoIC0gMV0sXG4gICAgICB9KTtcbiAgICB9XG4gIH1cbiAgcmV0dXJuIHJvdXRlcztcbn1cblxuZXhwb3J0IGZ1bmN0aW9uIG5hdmlnYXRlKHBhdGg6IHN0cmluZyk6IHZvaWQge1xuICBoaXN0b3J5LnB1c2hTdGF0ZShudWxsLCBcIlwiLCBwYXRoKTtcbiAgd2luZG93LmRpc3BhdGNoRXZlbnQobmV3IFBvcFN0YXRlRXZlbnQoXCJwb3BzdGF0ZVwiKSk7XG59XG5cbmZ1bmN0aW9uIHNlZ21lbnRzKHBhdGg6IHN0cmluZykge1xuICByZXR1cm4gcGF0aC5zcGxpdChcIi9cIikuZmlsdGVyKEJvb2xlYW4pO1xufVxuXG5leHBvcnQgZnVuY3Rpb24gbWF0Y2hQYXRoKHBhdHRlcm46IHN0cmluZywgcGF0aG5hbWU6IHN0cmluZyk6IFJlY29yZDxzdHJpbmcsIHN0cmluZz4gfCBudWxsIHtcbiAgaWYgKHBhdHRlcm4gPT09IFwiKlwiKSByZXR1cm4ge307XG4gIGNvbnN0IHBhdHRlcm5QYXJ0cyA9IHNlZ21lbnRzKHBhdHRlcm4pO1xuICBjb25zdCBwYXRoUGFydHMgPSBzZWdtZW50cyhwYXRobmFtZSk7XG4gIGlmIChwYXR0ZXJuUGFydHMubGVuZ3RoICE9PSBwYXRoUGFydHMubGVuZ3RoKSByZXR1cm4gbnVsbDtcbiAgY29uc3QgcGFyYW1zOiBSZWNvcmQ8c3RyaW5nLCBzdHJpbmc+ID0ge307XG4gIGZvciAobGV0IGkgPSAwOyBpIDwgcGF0dGVyblBhcnRzLmxlbmd0aDsgaSsrKSB7XG4gICAgY29uc3QgcGFydCA9IHBhdHRlcm5QYXJ0c1tpXTtcbiAgICBpZiAocGFydFswXSA9PT0gXCI6XCIpIHBhcmFtc1twYXJ0LnNsaWNlKDEpXSA9IHBhdGhQYXJ0c1tpXTtcbiAgICBlbHNlIGlmIChwYXJ0ICE9PSBwYXRoUGFydHNbaV0pIHJldHVybiBudWxsO1xuICB9XG4gIHJldHVybiBwYXJhbXM7XG59XG5cbi8vIFN0YWxsZWQgZ3VhcmRzIG1heSBvdXRsaXZlIHRoZSByb3V0ZXIuIE9ubHkgdGhpcyBkZXRhY2hlZCB2aXNpdCBzaG91bGRcbi8vIHJlbWFpbiByZWFjaGFibGUgZnJvbSBhIGd1YXJkJ3MgcHJvbWlzZSBhZnRlciBjYW5jZWxsYXRpb24uXG5jbGFzcyBWaXNpdCB7XG4gIHByaXZhdGUgcm91dGU/OiBSb3V0ZUNvbmZpZztcbiAgcHJpdmF0ZSBwYXJlbnRzPzogcmVhZG9ubHkgR3VhcmRbXTtcblxuICBjb25zdHJ1Y3Rvcihwcml2YXRlIHJvdXRlcjogUm91dGVyLCBwcml2YXRlIHJvdXRlczogUm91dGVDb25maWdbXSkge31cblxuICBjYW5jZWwoKSB7XG4gICAgdGhpcy5yb3V0ZXIgPSB0aGlzLnJvdXRlcyA9IHRoaXMucm91dGUgPSB0aGlzLnBhcmVudHMgPSB1bmRlZmluZWQ7XG4gIH1cblxuICBhc3luYyBmb2xsb3coKSB7XG4gICAgY29uc3QgY3VycmVudCA9ICgpID0+ICEhdGhpcy5yb3V0ZXIgJiYgIXRoaXMucm91dGVyLiRhYm9ydENvbnRyb2xsZXIuc2lnbmFsLmFib3J0ZWQ7XG4gICAgdHJ5IHtcbiAgICAgIGNvbnN0IHBhdGhuYW1lID0gd2luZG93LmxvY2F0aW9uLnBhdGhuYW1lO1xuICAgICAgbGV0IHBhcmFtczogUmVjb3JkPHN0cmluZywgc3RyaW5nPjtcbiAgICAgIHRoaXMucm91dGUgPSB0aGlzLnJvdXRlcy5maW5kKHJvdXRlID0+IChwYXJhbXMgPSBtYXRjaFBhdGgocm91dGUucGF0aCwgcGF0aG5hbWUpKSk7XG4gICAgICBpZiAoIXRoaXMucm91dGUgfHwgIWN1cnJlbnQoKSkgcmV0dXJuO1xuICAgICAgdGhpcy5wYXJlbnRzID0gdGhpcy5yb3V0ZS5wYXJlbnRHdWFyZHM7XG4gICAgICBpZiAoIWN1cnJlbnQoKSkgcmV0dXJuO1xuICAgICAgZm9yIChsZXQgaSA9IDA7IGkgPCAodGhpcy5wYXJlbnRzPy5sZW5ndGggPz8gMCk7IGkrKykge1xuICAgICAgICAvLyBLZWVwIHRoZSBndWFyZCBpdHNlbGYgb3V0IG9mIHRoZSBzdXNwZW5kZWQgZnJhbWUsIHRvby5cbiAgICAgICAgaWYgKCFhd2FpdCBSZWZsZWN0LmFwcGx5KHRoaXMucGFyZW50c1tpXSwgdW5kZWZpbmVkLCBbXSkgfHwgIWN1cnJlbnQoKSkgcmV0dXJuO1xuICAgICAgfVxuICAgICAgaWYgKHRoaXMucm91dGU/Lmd1YXJkICYmICFhd2FpdCB0aGlzLnJvdXRlLmd1YXJkKCkpIHJldHVybjtcbiAgICAgIGlmIChjdXJyZW50KCkgJiYgdGhpcy5yb3V0ZXIucmVmKSB7XG4gICAgICAgIHRoaXMucm91dGVyLnRyYW5zcGlsZXI/Lm1vdW50Q29tcG9uZW50KHRoaXMucm91dGUuY29tcG9uZW50LCB0aGlzLnJvdXRlci5yZWYgYXMgSFRNTEVsZW1lbnQsIHBhcmFtcywgY3VycmVudCk7XG4gICAgICB9XG4gICAgfSBjYXRjaCAoZXJyb3IpIHtcbiAgICAgIGlmIChjdXJyZW50KCkpIGhhbmRsZUVycm9yKGVycm9yLCBcInJlbmRlclwiLCB0aGlzLnJvdXRlcik7XG4gICAgfSBmaW5hbGx5IHsgdGhpcy5jYW5jZWwoKTsgfVxuICB9XG59XG5cbmV4cG9ydCBjbGFzcyBSb3V0ZXIgZXh0ZW5kcyBDb21wb25lbnQge1xuICBwcml2YXRlIG5hdmlnYXRpb24/OiBWaXNpdDtcbiAgcHJpdmF0ZSByb3V0ZXM6IFJvdXRlQ29uZmlnW10gPSBbXTtcblxuICBzZXRSb3V0ZXMocm91dGVzOiBSb3V0ZUNvbmZpZ1tdKTogdm9pZCB7XG4gICAgdGhpcy5yb3V0ZXMgPSByb3V0ZXM7XG4gIH1cblxuICBvbk1vdW50KCk6IHZvaWQge1xuICAgIGNvbnN0IHsgc2lnbmFsIH0gPSB0aGlzLiRhYm9ydENvbnRyb2xsZXI7XG4gICAgaWYgKHNpZ25hbC5hYm9ydGVkKSByZXR1cm47XG4gICAgY29uc3QgY2FuY2VsID0gKCkgPT4gdGhpcy5uYXZpZ2F0aW9uPy5jYW5jZWwoKTtcbiAgICBjb25zdCBnbyA9ICgpID0+IHtcbiAgICAgIGNhbmNlbCgpO1xuICAgICAgLy8gQ2xhaW0gdGhlIHZpc2l0IGJlZm9yZSBhbnkgcm91dGUgZ2V0dGVyIGNhbiByZWRpcmVjdC5cbiAgICAgIHRoaXMubmF2aWdhdGlvbiA9IG5ldyBWaXNpdCh0aGlzLCB0aGlzLnJvdXRlcyk7XG4gICAgICB2b2lkIHRoaXMubmF2aWdhdGlvbi5mb2xsb3coKTtcbiAgICB9O1xuICAgIHdpbmRvdy5hZGRFdmVudExpc3RlbmVyKFwicG9wc3RhdGVcIiwgZ28sIHsgc2lnbmFsOiBzaWduYWwgfSk7XG4gICAgc2lnbmFsLmFkZEV2ZW50TGlzdGVuZXIoXCJhYm9ydFwiLCBjYW5jZWwsIHsgb25jZTogdHJ1ZSB9KTtcbiAgICBnbygpO1xuICB9XG5cbiAgb25EZXN0cm95KCkge1xuICAgIHRoaXMubmF2aWdhdGlvbj8uY2FuY2VsKCk7XG4gIH1cbn1cbiIsImltcG9ydCB7IHRyYWNrRWZmZWN0IH0gZnJvbSBcIi4vZG9tLWxpZmVjeWNsZVwiO1xuXG4vLyBMaXRlcmFsIGtleSBtYXRjaGluZyBhbHJlYWR5IGNvdmVycyBhbGlhc2VzIHN1Y2ggYXMgVXAgYW5kIEVzYy5cbmNvbnN0IEtFWV9NQVA6IFJlY29yZDxzdHJpbmcsIHN0cmluZ1tdPiA9IHtcbiAgZXNjOiBbXCJFc2NhcGVcIl0sIGVzY2FwZTogW1wiRXNjXCJdLCBzcGFjZTogW1wiIFwiLCBcIlNwYWNlYmFyXCJdLFxuICB1cDogW1wiQXJyb3dVcFwiXSwgZG93bjogW1wiQXJyb3dEb3duXCJdLCBsZWZ0OiBbXCJBcnJvd0xlZnRcIl0sIHJpZ2h0OiBbXCJBcnJvd1JpZ2h0XCJdLFxuICBkZWw6IFtcIkRlbGV0ZVwiXSwgZGVsZXRlOiBbXCJEZWxcIl0sIGluczogW1wiSW5zZXJ0XCJdLFxuICBkb3Q6IFtcIi5cIl0sIGNvbW1hOiBbXCIsXCJdLCBzbGFzaDogW1wiL1wiXSwgYmFja3NsYXNoOiBbXCJcXFxcXCJdLFxuICBwbHVzOiBbXCIrXCJdLCBtaW51czogW1wiLVwiXSwgZXF1YWw6IFtcIj1cIl0sXG59O1xuXG5jb25zdCBjb250cm9scyA9IFtcInByZXZlbnRcIiwgXCJzdG9wXCIsIFwib25jZVwiLCBcInBhc3NpdmVcIiwgXCJjYXB0dXJlXCIsIFwiY3RybFwiLCBcInNoaWZ0XCIsIFwiYWx0XCIsIFwibWV0YVwiXTtcblxuZXhwb3J0IGZ1bmN0aW9uIGJpbmRFdmVudChcbiAgZWxlbWVudDogTm9kZSxcbiAgZGlyZWN0aXZlOiBzdHJpbmcsXG4gIHNpZ25hbDogQWJvcnRTaWduYWwgfCB1bmRlZmluZWQsXG4gIGRpc3BhdGNoOiAoZXZlbnQ6IEV2ZW50KSA9PiB2b2lkXG4pIHtcbiAgY29uc3QgW25hbWUsIC4uLmZsYWdzXSA9IGRpcmVjdGl2ZS5zbGljZSg0KS5zcGxpdChcIi5cIik7XG4gIGNvbnN0IG1vZGlmaWVycyA9IGZsYWdzLm1hcChtID0+IG0udG9Mb3dlckNhc2UoKSk7XG4gIGNvbnN0IGNhcHR1cmUgPSBtb2RpZmllcnMuaW5jbHVkZXMoXCJjYXB0dXJlXCIpO1xuICBjb25zdCBrZXlzID0gbW9kaWZpZXJzLmZpbHRlcihtID0+ICFjb250cm9scy5pbmNsdWRlcyhtKSk7XG4gIGNvbnN0IHJlbW92ZSA9ICgpID0+IE5vZGUucHJvdG90eXBlLnJlbW92ZUV2ZW50TGlzdGVuZXIuY2FsbChlbGVtZW50LCBuYW1lLCBsaXN0ZW5lciwgY2FwdHVyZSk7XG5cbiAgZnVuY3Rpb24gbGlzdGVuZXIoZXZlbnQ6IEV2ZW50ICYgUGFydGlhbDxLZXlib2FyZEV2ZW50Pikge1xuICAgIGlmIChrZXlzLmxlbmd0aCAmJiAha2V5cy5zb21lKGtleSA9PlxuICAgICAga2V5ID09PSBldmVudC5rZXk/LnRvTG93ZXJDYXNlKCkgfHwgS0VZX01BUFtrZXldPy5pbmNsdWRlcz8uKGV2ZW50LmtleSlcbiAgICApKSByZXR1cm47XG4gICAgaWYgKG1vZGlmaWVycy5pbmNsdWRlcyhcImN0cmxcIikgJiYgIWV2ZW50LmN0cmxLZXkpIHJldHVybjtcbiAgICBpZiAobW9kaWZpZXJzLmluY2x1ZGVzKFwic2hpZnRcIikgJiYgIWV2ZW50LnNoaWZ0S2V5KSByZXR1cm47XG4gICAgaWYgKG1vZGlmaWVycy5pbmNsdWRlcyhcImFsdFwiKSAmJiAhZXZlbnQuYWx0S2V5KSByZXR1cm47XG4gICAgaWYgKG1vZGlmaWVycy5pbmNsdWRlcyhcIm1ldGFcIikgJiYgIWV2ZW50Lm1ldGFLZXkpIHJldHVybjtcblxuICAgIC8vIE5hdGl2ZSBvbmNlIHdvdWxkIGNvbnN1bWUgdGhlIGxpc3RlbmVyIG9uIHRoZSBmaXJzdCB1bm1hdGNoZWQga2V5LlxuICAgIC8vIFJlbW92ZSBiZWZvcmUgZGlzcGF0Y2ggc28gYSBzeW5jaHJvbm91cyBuZXN0ZWQgZXZlbnQgY2Fubm90IHJlLWVudGVyLlxuICAgIGlmIChtb2RpZmllcnMuaW5jbHVkZXMoXCJvbmNlXCIpKSByZW1vdmUoKTtcbiAgICBpZiAobW9kaWZpZXJzLmluY2x1ZGVzKFwicHJldmVudFwiKSkgZXZlbnQucHJldmVudERlZmF1bHQoKTtcbiAgICBpZiAobW9kaWZpZXJzLmluY2x1ZGVzKFwic3RvcFwiKSkgZXZlbnQuc3RvcFByb3BhZ2F0aW9uKCk7XG4gICAgZGlzcGF0Y2goZXZlbnQpO1xuICB9XG5cbiAgZWxlbWVudC5hZGRFdmVudExpc3RlbmVyKG5hbWUsIGxpc3RlbmVyLCB7XG4gICAgY2FwdHVyZTogY2FwdHVyZSxcbiAgICBwYXNzaXZlOiBtb2RpZmllcnMuaW5jbHVkZXMoXCJwYXNzaXZlXCIpLFxuICAgIHNpZ25hbDogc2lnbmFsLFxuICB9KTtcbiAgdHJhY2tFZmZlY3QoZWxlbWVudCwgcmVtb3ZlKTtcbn1cbiIsImltcG9ydCB0eXBlIHsgQ29tcG9uZW50IH0gZnJvbSBcIi4vY29tcG9uZW50XCI7XG5pbXBvcnQgeyBydW5UYXNrLCBoYW5kbGVFcnJvciB9IGZyb20gXCIuL2Vycm9yLWhhbmRsZXJcIjtcblxudHlwZSBUYXNrID0gKCkgPT4gdm9pZDtcblxudHlwZSBUYXNrcyA9IE1hcDxvYmplY3QsIFRhc2sgfCBudWxsPjtcbmNvbnN0IHF1ZXVlID0gbmV3IE1hcDxDb21wb25lbnQsIFRhc2tzPigpO1xuY29uc3QgbmV4dFRpY2tDYWxsYmFja3M6IFRhc2tbXSA9IFtdO1xuZXhwb3J0IGxldCB1cGRhdGluZzogQ29tcG9uZW50IHwgdW5kZWZpbmVkO1xubGV0IGN1cnJlbnRUYXNrczogVGFza3MgfCB1bmRlZmluZWQ7XG5sZXQgY29tbWl0czogTWFwPG9iamVjdCwgVGFzaz4gfCB1bmRlZmluZWQ7XG5sZXQgaXNTY2hlZHVsZWQgPSBmYWxzZTtcbmV4cG9ydCBsZXQgc3luY01vdW50OiBvYmplY3QgfCBudWxsID0gbnVsbDtcblxuZnVuY3Rpb24gZmx1c2goKSB7XG4gIC8vIERlbGV0ZSBlYWNoIGJ1Y2tldCBiZWZvcmUgcnVubmluZyBpdC4gQSBob29rIG1heSBlbnF1ZXVlIGFub3RoZXIgdXBkYXRlXG4gIC8vIGZvciB0aGlzIGNvbXBvbmVudCwgd2hpY2ggbXVzdCBmaW5pc2ggYmVmb3JlIG5leHRUaWNrIHJlc29sdmVzLlxuICBjb25zdCBwYXNzZXMgPSBuZXcgTWFwPENvbXBvbmVudCwgbnVtYmVyPigpO1xuICBmb3IgKGNvbnN0IFtpbnN0YW5jZSwgdGFza3NdIG9mIHF1ZXVlKSB7XG4gICAgcXVldWUuZGVsZXRlKGluc3RhbmNlKTtcbiAgICBjb25zdCBjb3VudCA9IChwYXNzZXMuZ2V0KGluc3RhbmNlKSA/PyAwKSArIDE7XG4gICAgcGFzc2VzLnNldChpbnN0YW5jZSwgY291bnQpO1xuICAgIGlmIChjb3VudCA+IDEwMCkge1xuICAgICAgaWYgKGNvdW50ID09PSAxMDEpIGhhbmRsZUVycm9yKG5ldyBFcnJvcihcIlJlY3Vyc2l2ZSBjb21wb25lbnQgdXBkYXRlIGxpbWl0IGV4Y2VlZGVkXCIpLCBcInJlbmRlclwiLCBpbnN0YW5jZSk7XG4gICAgICBjb250aW51ZTtcbiAgICB9XG4gICAgdHJ5IHtcbiAgICAgIGlmIChpbnN0YW5jZS4kYWJvcnRDb250cm9sbGVyPy5zaWduYWwuYWJvcnRlZCkgY29udGludWU7XG4gICAgICB1cGRhdGluZyA9IGluc3RhbmNlO1xuICAgICAgY3VycmVudFRhc2tzID0gdGFza3M7XG4gICAgICBydW5UYXNrKGluc3RhbmNlLCBcIm9uQ2hhbmdlc1wiKTtcbiAgICAgIGZvciAoY29uc3QgW2JpbmRpbmcsIHRhc2tdIG9mIHRhc2tzKSB7XG4gICAgICAgIGlmIChpbnN0YW5jZS4kYWJvcnRDb250cm9sbGVyPy5zaWduYWwuYWJvcnRlZCkgYnJlYWs7XG4gICAgICAgIC8vIEEgbnVsbCBlbnRyeSBtYXJrcyBhIGNvbnN1bWVkIGJpbmRpbmcuIFJlcGxhY2luZyBhbiBleGlzdGluZ1xuICAgICAgICAvLyBNYXAgdmFsdWUgZG9lcyBub3QgY2hhbmdlIGl0ZXJhdGlvbiBvcmRlci5cbiAgICAgICAgdGFza3Muc2V0KGJpbmRpbmcsIG51bGwpO1xuICAgICAgICBydW5UYXNrKGluc3RhbmNlLCB0YXNrKTtcbiAgICAgIH1cbiAgICAgIC8vIEEgcHJvcGVydHkgc2V0dGVyIGNhbiBzY2hlZHVsZSBhbm90aGVyIHJlbmRlci4gVGhlIGN1cnJlbnQgdGFza1xuICAgICAgLy8gaXRlcmF0b3IgaXMgZXhoYXVzdGVkLCBzbyBzZW5kIGFueSBuZXcgd29yayB0byB0aGUgbmV4dCBwYXNzLlxuICAgICAgdXBkYXRpbmcgPSB1bmRlZmluZWQ7XG4gICAgICBpZiAoY29tbWl0cykge1xuICAgICAgICBmb3IgKGNvbnN0IHRhc2sgb2YgY29tbWl0cy52YWx1ZXMoKSkge1xuICAgICAgICAgIGlmIChpbnN0YW5jZS4kYWJvcnRDb250cm9sbGVyPy5zaWduYWwuYWJvcnRlZCkgYnJlYWs7XG4gICAgICAgICAgcnVuVGFzayhpbnN0YW5jZSwgdGFzayk7XG4gICAgICAgIH1cbiAgICAgIH1cbiAgICAgIGlmICghaW5zdGFuY2UuJGFib3J0Q29udHJvbGxlcj8uc2lnbmFsLmFib3J0ZWQpIHJ1blRhc2soaW5zdGFuY2UsIFwib25SZW5kZXJcIik7XG4gICAgfSBjYXRjaCAoZXJyb3IpIHtcbiAgICAgIC8vIEV2ZW4gYSB0aHJvd2luZyBsaWZlY3ljbGUgcHJvcGVydHkgbXVzdCBub3Qgc3RyYW5kIHRoZSByZXN0IG9mIHRoZSBxdWV1ZS5cbiAgICAgIGhhbmRsZUVycm9yKGVycm9yLCBcInJlbmRlclwiLCBpbnN0YW5jZSk7XG4gICAgfSBmaW5hbGx5IHtcbiAgICAgIGNvbW1pdHMgPSB1bmRlZmluZWQ7XG4gICAgICB1cGRhdGluZyA9IHVuZGVmaW5lZDtcbiAgICAgIGN1cnJlbnRUYXNrcyA9IHVuZGVmaW5lZDtcbiAgICB9XG4gIH1cbiAgaXNTY2hlZHVsZWQgPSBmYWxzZTtcblxuICBmb3IgKGNvbnN0IGNiIG9mIG5leHRUaWNrQ2FsbGJhY2tzLnNwbGljZSgwKSkgcnVuVGFzayh1bmRlZmluZWQsIGNiKTtcbn1cblxuZnVuY3Rpb24gc2NoZWR1bGUoKSB7XG4gIGlmIChpc1NjaGVkdWxlZCkgcmV0dXJuO1xuICBpc1NjaGVkdWxlZCA9IHRydWU7XG4gIHF1ZXVlTWljcm90YXNrKGZsdXNoKTtcbn1cblxuZXhwb3J0IGZ1bmN0aW9uIHF1ZXVlVXBkYXRlKGluc3RhbmNlOiBDb21wb25lbnQsIHRhc2s6IFRhc2ssIGJpbmRpbmc/OiBvYmplY3QpIHtcbiAgLy8gRGlyZWN0IHZpc2l0b3IgY2FsbHMgbWF5IGhhdmUgbm8gY29tcG9uZW50IHRvIHNjaGVkdWxlLlxuICBpZiAoc3luY01vdW50IHx8ICFpbnN0YW5jZSkge1xuICAgIHRhc2soKTtcbiAgICAvLyBEdXJpbmcgc3luYyBtb3VudCwgd2UgZG9uJ3QgY2FsbCBvbkNoYW5nZXMgb3Igb25SZW5kZXIgaGVyZS5cbiAgICAvLyBvblJlbmRlciBpcyBjYWxsZWQgbWFudWFsbHkgYXQgdGhlIGVuZCBvZiB0cmFuc3BpbGUvYm9vdHN0cmFwLlxuICAgIHJldHVybjtcbiAgfVxuXG4gIC8vIE5ldyBiaW5kaW5ncyBjcmVhdGVkIGJ5IGEgc3RydWN0dXJhbCBkaXJlY3RpdmUgYmVsb25nIHRvIGl0cyByZW5kZXIuXG4gIGlmIChiaW5kaW5nICYmIHVwZGF0aW5nID09PSBpbnN0YW5jZSAmJiBjdXJyZW50VGFza3MuZ2V0KGJpbmRpbmcpICE9PSBudWxsKSB7XG4gICAgY3VycmVudFRhc2tzLnNldChiaW5kaW5nLCB0YXNrKTtcbiAgICByZXR1cm47XG4gIH1cbiAgbGV0IHBlbmRpbmcgPSBxdWV1ZS5nZXQoaW5zdGFuY2UpO1xuICBpZiAoIXBlbmRpbmcpIHF1ZXVlLnNldChpbnN0YW5jZSwgcGVuZGluZyA9IG5ldyBNYXAoKSk7XG4gIHBlbmRpbmcuc2V0KGJpbmRpbmcgPz8ge30sIHRhc2spO1xuXG4gIHNjaGVkdWxlKCk7XG59XG5cbi8vIERPTSB3cml0ZXMgdGhhdCBkZXBlbmQgb24gdGhlIGZpbmFsIGNoaWxkIGxpc3QgKHN1Y2ggYXMgc2VsZWN0aW9uKVxuLy8gbXVzdCBmaW5pc2ggYmVmb3JlIG9uUmVuZGVyLCBldmVuIHdoZW4gb3B0aW9uIHVwZGF0ZXMgZW5xdWV1ZSBtb3JlIHdvcmsuXG5leHBvcnQgZnVuY3Rpb24gcXVldWVDb21taXQoaW5zdGFuY2U6IENvbXBvbmVudCwga2V5OiBvYmplY3QsIHRhc2s6IFRhc2spIHtcbiAgaWYgKHN5bmNNb3VudCkgdGFzaygpO1xuICBlbHNlIGlmICh1cGRhdGluZyA9PT0gaW5zdGFuY2UpIChjb21taXRzID8/PSBuZXcgTWFwKCkpLnNldChrZXksIHRhc2spO1xuICBlbHNlIHF1ZXVlVXBkYXRlKGluc3RhbmNlLCAoKSA9PiBxdWV1ZUNvbW1pdChpbnN0YW5jZSwga2V5LCB0YXNrKSwga2V5KTtcbn1cblxuZXhwb3J0IGZ1bmN0aW9uIGlzUGVuZGluZyhpbnN0YW5jZTogQ29tcG9uZW50LCBiaW5kaW5nOiBvYmplY3QpIHtcbiAgLy8gQ29uc3VsdCB0aGUgYWN0dWFsIHF1ZXVlcyBzbyBkcm9wcGVkIHdvcmsgY2Fubm90IGJsb2NrIGZ1dHVyZSByZW5kZXJzLlxuICByZXR1cm4gISEoY3VycmVudFRhc2tzPy5nZXQoYmluZGluZykgfHwgcXVldWUuZ2V0KGluc3RhbmNlKT8uaGFzKGJpbmRpbmcpKTtcbn1cblxuLy8gTmVzdGVkIGNvbXBvbmVudHMgc2hhcmUgdGhlIGluaXRpYWwgc3luY2hyb25vdXMgcmVuZGVyLiBBIG51bGwgbW91bnRcbi8vIHJlc3RvcmVzIG5vcm1hbCBzY2hlZHVsaW5nIGZvciBlZmZlY3RzIGNyZWF0ZWQgb3V0c2lkZSB0aGF0IHJlbmRlci5cbmV4cG9ydCBmdW5jdGlvbiBpbk1vdW50KGZuOiAoKSA9PiB2b2lkLCBtb3VudDogb2JqZWN0IHwgbnVsbCA9IHt9KSB7XG4gIGNvbnN0IHByZXYgPSBzeW5jTW91bnQ7XG4gIHN5bmNNb3VudCA9IG1vdW50O1xuICB0cnkgeyBmbigpOyB9IGZpbmFsbHkgeyBzeW5jTW91bnQgPSBwcmV2OyB9XG59XG5cbi8qKlxuICogUmV0dXJucyBhIHByb21pc2UgdGhhdCByZXNvbHZlcyBhZnRlciB0aGUgbmV4dCBmcmFtZXdvcmsgdXBkYXRlIGN5Y2xlLlxuICovXG5leHBvcnQgZnVuY3Rpb24gbmV4dFRpY2soKTogUHJvbWlzZTx2b2lkPjtcbmV4cG9ydCBmdW5jdGlvbiBuZXh0VGljayhjYjogVGFzayk6IHZvaWQ7XG5leHBvcnQgZnVuY3Rpb24gbmV4dFRpY2soY2I/OiBUYXNrKTogUHJvbWlzZTx2b2lkPiB8IHZvaWQge1xuICBpZiAoIWNiKSByZXR1cm4gbmV3IFByb21pc2U8dm9pZD4ocmVzb2x2ZSA9PiBuZXh0VGljayhyZXNvbHZlKSk7XG4gIG5leHRUaWNrQ2FsbGJhY2tzLnB1c2goY2IpO1xuICBzY2hlZHVsZSgpO1xufVxuIiwiaW1wb3J0IHR5cGUgeyBDb21wb25lbnQgfSBmcm9tIFwiLi9jb21wb25lbnRcIjtcbmltcG9ydCB7IHRyYWNrRWZmZWN0IH0gZnJvbSBcIi4vZG9tLWxpZmVjeWNsZVwiO1xuaW1wb3J0IHsgc3luY01vdW50LCBxdWV1ZUNvbW1pdCB9IGZyb20gXCIuL3NjaGVkdWxlclwiO1xuaW1wb3J0IHsgU2lnbmFsIH0gZnJvbSBcIi4vc2lnbmFsXCI7XG5cbmNvbnN0IHVwZGF0ZXMgPSBuZXcgV2Vha01hcDxOb2RlLCAoKSA9PiB2b2lkPigpO1xuXG5leHBvcnQgZnVuY3Rpb24gc3luY0NvbnRyb2woZWxlbWVudDogTm9kZSkge1xuICB1cGRhdGVzLmdldChlbGVtZW50KT8uKCk7XG59XG5cbmV4cG9ydCBmdW5jdGlvbiB2YWx1ZUNoYW5nZWQoZWxlbWVudDogRWxlbWVudCwgb3duZXI6IENvbXBvbmVudCkge1xuICBpZiAoZWxlbWVudCBpbnN0YW5jZW9mIEhUTUxPcHRpb25FbGVtZW50KSBvcHRpb25zQ2hhbmdlZChlbGVtZW50LCBvd25lcik7XG4gIGVsc2UgaWYgKGVsZW1lbnQgaW5zdGFuY2VvZiBIVE1MSW5wdXRFbGVtZW50KSBzeW5jQ29udHJvbChlbGVtZW50KTtcbn1cblxuZXhwb3J0IGZ1bmN0aW9uIHdhdGNoQ29udHJvbChlbGVtZW50OiBOb2RlLCBzeW5jOiAoKSA9PiB2b2lkLCBmYWxsYmFjayA9IGZhbHNlKSB7XG4gIGlmIChmYWxsYmFjayAmJiB1cGRhdGVzLmhhcyhlbGVtZW50KSkgcmV0dXJuO1xuICB1cGRhdGVzLnNldChlbGVtZW50LCBzeW5jKTtcbiAgdHJhY2tFZmZlY3QoZWxlbWVudCwgKCkgPT4gdXBkYXRlcy5kZWxldGUoZWxlbWVudCkpO1xufVxuXG4vLyBNYXJrIHNlbGVjdCBkZXNjZW5kYW50cyBvbmNlLiBVbnJlbGF0ZWQgdGV4dCBhbmQgc3RydWN0dXJhbCB1cGRhdGVzXG4vLyBzaG91bGQgbm90IHdhbGsgdGhlIGVudGlyZSBET00gYW5jZXN0cnkgbG9va2luZyBmb3IgYSBzZWxlY3QuXG5leHBvcnQgY29uc3Qgc2VsZWN0aW9uID0gbmV3IFdlYWtTZXQ8Tm9kZT4oKTtcblxuLy8gUmVhcHBseSB0aGUgbW9kZWwgb25jZSB0aGUgb3B0aW9uIGxpc3QsIGxhYmVscyBhbmQgdmFsdWVzIGhhdmUgc2V0dGxlZC5cbi8vIEluaXRpYWwgbW91bnRpbmcgYWxyZWFkeSBzZXRzIHRoZSB2YWx1ZSBhZnRlciByZW5kZXJpbmcgY2hpbGRyZW4uXG5leHBvcnQgZnVuY3Rpb24gb3B0aW9uc0NoYW5nZWQocGFyZW50OiBOb2RlLCBpbnN0YW5jZTogQ29tcG9uZW50KSB7XG4gIGlmIChzeW5jTW91bnQgfHwgIXNlbGVjdGlvbi5oYXMocGFyZW50KSB8fCAhaW5zdGFuY2UpIHJldHVybjtcbiAgY29uc3Qgc2VsZWN0ID0gRWxlbWVudC5wcm90b3R5cGUuY2xvc2VzdC5jYWxsKHBhcmVudCwgXCJzZWxlY3RcIik7XG4gIGlmICh1cGRhdGVzLmhhcyhzZWxlY3QpKSBxdWV1ZUNvbW1pdChpbnN0YW5jZSwgc2VsZWN0LCAoKSA9PiBzeW5jQ29udHJvbChzZWxlY3QpKTtcbn1cblxuZXhwb3J0IGZ1bmN0aW9uIGNvbnRyb2xWYWx1ZShlbGVtZW50OiBIVE1MSW5wdXRFbGVtZW50IHwgSFRNTFRleHRBcmVhRWxlbWVudCB8IEhUTUxTZWxlY3RFbGVtZW50LCB2YWx1ZTogdW5rbm93bikge1xuICBpZiAoZWxlbWVudCBpbnN0YW5jZW9mIEhUTUxTZWxlY3RFbGVtZW50ICYmIGVsZW1lbnQubXVsdGlwbGUgJiYgQXJyYXkuaXNBcnJheSh2YWx1ZSkpIHtcbiAgICBjb25zdCBzZWxlY3RlZCA9IG5ldyBTZXQodmFsdWUpO1xuICAgIGZvciAoY29uc3Qgb3B0aW9uIG9mIEFycmF5LmZyb20oZWxlbWVudC5vcHRpb25zKSkgb3B0aW9uLnNlbGVjdGVkID0gc2VsZWN0ZWQuaGFzKG9wdGlvbi52YWx1ZSk7XG4gIH0gZWxzZSB7XG4gICAgY29uc3QgbmV4dCA9IFN0cmluZyh2YWx1ZSA/PyBcIlwiKTtcbiAgICBpZiAoKGVsZW1lbnQgaW5zdGFuY2VvZiBIVE1MU2VsZWN0RWxlbWVudCB8fCBlbGVtZW50LnZhbHVlICE9PSBuZXh0KSAmJlxuICAgICAgICAhKGVsZW1lbnQgaW5zdGFuY2VvZiBIVE1MSW5wdXRFbGVtZW50ICYmIGVsZW1lbnQudHlwZSA9PT0gXCJmaWxlXCIgJiYgbmV4dCkpIHtcbiAgICAgIGVsZW1lbnQudmFsdWUgPSBuZXh0O1xuICAgIH1cbiAgfVxufVxuXG5leHBvcnQgZnVuY3Rpb24gYmluZENvbnRyb2woZWxlbWVudDogTm9kZSwgcmVhZDogKCkgPT4gdW5rbm93biwgb2JzZXJ2ZTogKGZuOiAoKSA9PiB2b2lkKSA9PiAoKSA9PiB2b2lkKSB7XG4gIGNvbnN0IGlucHV0ID0gZWxlbWVudCBpbnN0YW5jZW9mIEhUTUxJbnB1dEVsZW1lbnQ7XG4gIGNvbnN0IHNlbGVjdCA9IGVsZW1lbnQgaW5zdGFuY2VvZiBIVE1MU2VsZWN0RWxlbWVudDtcbiAgaWYgKCghaW5wdXQgJiYgIXNlbGVjdCAmJiAhKGVsZW1lbnQgaW5zdGFuY2VvZiBIVE1MVGV4dEFyZWFFbGVtZW50KSkgfHwgKGlucHV0ICYmIGVsZW1lbnQudHlwZSA9PT0gXCJmaWxlXCIpKSB7XG4gICAgdGhyb3cgbmV3IEVycm9yKFwiQGJpbmQgcmVxdWlyZXMgYSBub24tZmlsZSBpbnB1dCwgdGV4dGFyZWEgb3Igc2VsZWN0XCIpO1xuICB9XG4gIGxldCB0YXJnZXQ6IFNpZ25hbDxhbnk+O1xuICBsZXQgY29tcG9zaW5nID0gZmFsc2U7XG4gIGxldCBpbml0aWFsOiBTaWduYWw8dW5rbm93bj4gfCB1bmRlZmluZWQ7XG4gIGNvbnN0IHN5bmMgPSAodmFsdWU6IHVua25vd24pID0+IHtcbiAgICBpZiAoaW5wdXQgJiYgZWxlbWVudC50eXBlID09PSBcImNoZWNrYm94XCIpIGVsZW1lbnQuY2hlY2tlZCA9ICEhdmFsdWU7XG4gICAgZWxzZSBpZiAoaW5wdXQgJiYgZWxlbWVudC50eXBlID09PSBcInJhZGlvXCIpIGVsZW1lbnQuY2hlY2tlZCA9IGVsZW1lbnQudmFsdWUgPT09IFN0cmluZyh2YWx1ZSk7XG4gICAgZWxzZSBpZiAoIWNvbXBvc2luZykgY29udHJvbFZhbHVlKGVsZW1lbnQsIHNlbGVjdCAmJiBlbGVtZW50Lm11bHRpcGxlICYmICFBcnJheS5pc0FycmF5KHZhbHVlKSA/IFtdIDogdmFsdWUpO1xuICB9O1xuICBjb25zdCBzdG9wID0gb2JzZXJ2ZSgoKSA9PiB7XG4gICAgLy8gQSBmYWlsZWQgZXhwcmVzc2lvbiBtdXN0IG5vdCBsZWF2ZSBhIHN0YWxlIG9yIG5vbi1zaWduYWwgd3JpdGUgdGFyZ2V0LlxuICAgIHRhcmdldCA9IHVuZGVmaW5lZDtcbiAgICBjb25zdCBuZXh0ID0gcmVhZCgpO1xuICAgIGlmICghKG5leHQgaW5zdGFuY2VvZiBTaWduYWwpIHx8ICFuZXh0LndyaXRhYmxlKSB7XG4gICAgICB0aHJvdyBuZXcgRXJyb3IoXCJAYmluZCBleHBlY3RzIGEgd3JpdGFibGUgc2lnbmFsLiBVc2UgQGJpbmQ9XFxcIm5hbWVcXFwiIGluc3RlYWQgb2YgbmFtZS52YWx1ZVwiKTtcbiAgICB9XG4gICAgdGFyZ2V0ID0gbmV4dDtcbiAgICBzeW5jKHRhcmdldC52YWx1ZSk7XG4gIH0pO1xuICB0cmFja0VmZmVjdChlbGVtZW50LCBzdG9wKTtcbiAgaWYgKHNlbGVjdCB8fCAoaW5wdXQgJiYgZWxlbWVudC50eXBlID09PSBcInJhZGlvXCIpKSB7XG4gICAgd2F0Y2hDb250cm9sKGVsZW1lbnQsICgpID0+IHsgaWYgKHRhcmdldCkgc3luYyh0YXJnZXQucGVlaygpKTsgfSk7XG4gIH1cbiAgY29uc3QgdXBkYXRlID0gKGV2ZW50OiBFdmVudCkgPT4ge1xuICAgIGlmIChldmVudC50eXBlID09PSBcImNvbXBvc2l0aW9uc3RhcnRcIikge1xuICAgICAgY29tcG9zaW5nID0gdHJ1ZTtcbiAgICAgIGluaXRpYWwgPSB0YXJnZXQ7XG4gICAgfVxuICAgIGlmIChldmVudC50eXBlID09PSBcImNvbXBvc2l0aW9uZW5kXCIpIHtcbiAgICAgIGNvbXBvc2luZyA9IGZhbHNlO1xuICAgICAgY29uc3QgY2hhbmdlZCA9IGluaXRpYWwgIT09IHRhcmdldDtcbiAgICAgIGluaXRpYWwgPSB1bmRlZmluZWQ7XG4gICAgICBpZiAoY2hhbmdlZCAmJiB0YXJnZXQpIHJldHVybiBzeW5jKHRhcmdldC5wZWVrKCkpO1xuICAgIH1cbiAgICBpZiAoIXRhcmdldCB8fCBjb21wb3NpbmcgfHwgKGV2ZW50IGFzIElucHV0RXZlbnQpLmlzQ29tcG9zaW5nKSByZXR1cm47XG4gICAgaWYgKGlucHV0ICYmIGVsZW1lbnQudHlwZSA9PT0gXCJyYWRpb1wiICYmICFlbGVtZW50LmNoZWNrZWQpIHJldHVybjtcbiAgICBpZiAoaW5wdXQgJiYgZWxlbWVudC50eXBlID09PSBcImNoZWNrYm94XCIpIHRhcmdldC52YWx1ZSA9IGVsZW1lbnQuY2hlY2tlZDtcbiAgICBlbHNlIGlmIChpbnB1dCAmJiBbXCJudW1iZXJcIiwgXCJyYW5nZVwiXS5pbmNsdWRlcyhlbGVtZW50LnR5cGUpKSB0YXJnZXQudmFsdWUgPSBlbGVtZW50LnZhbHVlID09PSBcIlwiID8gbnVsbCA6IE51bWJlcihlbGVtZW50LnZhbHVlKTtcbiAgICBlbHNlIGlmIChzZWxlY3QgJiYgZWxlbWVudC5tdWx0aXBsZSkgdGFyZ2V0LnZhbHVlID0gQXJyYXkuZnJvbShlbGVtZW50LnNlbGVjdGVkT3B0aW9ucywgb3B0aW9uID0+IG9wdGlvbi52YWx1ZSk7XG4gICAgZWxzZSB0YXJnZXQudmFsdWUgPSBlbGVtZW50LnZhbHVlO1xuICB9O1xuICBjb25zdCBldmVudHMgPSBzZWxlY3QgfHwgKGlucHV0ICYmIFtcImNoZWNrYm94XCIsIFwicmFkaW9cIl0uaW5jbHVkZXMoZWxlbWVudC50eXBlKSlcbiAgICA/IFtcImNoYW5nZVwiXSA6IFtcImlucHV0XCIsIFwiY29tcG9zaXRpb25zdGFydFwiLCBcImNvbXBvc2l0aW9uZW5kXCJdO1xuICBmb3IgKGNvbnN0IG5hbWUgb2YgZXZlbnRzKSB7XG4gICAgZWxlbWVudC5hZGRFdmVudExpc3RlbmVyKG5hbWUsIHVwZGF0ZSk7XG4gICAgdHJhY2tFZmZlY3QoZWxlbWVudCwgKCkgPT4gZWxlbWVudC5yZW1vdmVFdmVudExpc3RlbmVyKG5hbWUsIHVwZGF0ZSkpO1xuICB9XG59XG4iLCJpbXBvcnQgdHlwZSB7IENvbXBvbmVudCB9IGZyb20gXCIuL2NvbXBvbmVudFwiO1xuaW1wb3J0IHsgdmFsdWVDaGFuZ2VkLCBjb250cm9sVmFsdWUsIHdhdGNoQ29udHJvbCB9IGZyb20gXCIuL2NvbnRyb2xzXCI7XG5cbmZ1bmN0aW9uIHNldChlbGVtZW50OiBIVE1MRWxlbWVudCwga2V5OiBzdHJpbmcsIHZhbHVlOiBzdHJpbmcgfCBudWxsKSB7XG4gIGlmICh2YWx1ZSA9PSBudWxsKSBFbGVtZW50LnByb3RvdHlwZS5yZW1vdmVBdHRyaWJ1dGUuY2FsbChlbGVtZW50LCBrZXkpO1xuICBlbHNlIEVsZW1lbnQucHJvdG90eXBlLnNldEF0dHJpYnV0ZS5jYWxsKGVsZW1lbnQsIGtleSwgdmFsdWUpO1xufVxuXG4vLyBBIHdyaXRlciBiZWxvbmdzIHRvIG9uZSBtb3VudGVkIGF0dHJpYnV0ZS4gS2VlcCB0aGUgb3JpZ2luYWwgbWFya3VwXG4vLyBzZXBhcmF0ZSBmcm9tIHRoZSBwcmV2aW91cyBkeW5hbWljIG91dHB1dCBzbyB1cGRhdGVzIGNhbm5vdCBhY2N1bXVsYXRlLlxuZXhwb3J0IGZ1bmN0aW9uIGF0dHJpYnV0ZVdyaXRlcihlbGVtZW50OiBIVE1MRWxlbWVudCwgbmFtZTogc3RyaW5nLCBvd25lcjogQ29tcG9uZW50KSB7XG4gIGNvbnN0IGJhc2VzID0gbmFtZSA9PT0gXCJhdHRyXCIgPyBuZXcgTWFwPHN0cmluZywgc3RyaW5nIHwgbnVsbD4oKSA6IHVuZGVmaW5lZDtcbiAgY29uc3Qgc3R5bGUgPSBuYW1lID09PSBcInN0eWxlXCIgPyBFbGVtZW50LnByb3RvdHlwZS5nZXRBdHRyaWJ1dGUuY2FsbChlbGVtZW50LCBuYW1lKSA6IG51bGw7XG4gIGxldCBzZWxlY3RlZDogdW5rbm93bjtcbiAgaWYgKChuYW1lID09PSBcInZhbHVlXCIgfHwgYmFzZXMpICYmIGVsZW1lbnQgaW5zdGFuY2VvZiBIVE1MU2VsZWN0RWxlbWVudCkge1xuICAgIHdhdGNoQ29udHJvbChlbGVtZW50LCAoKSA9PiB7XG4gICAgICBpZiAoIWJhc2VzIHx8IGJhc2VzLmhhcyhcInZhbHVlXCIpKSBjb250cm9sVmFsdWUoZWxlbWVudCwgc2VsZWN0ZWQpO1xuICAgIH0sICEhYmFzZXMpO1xuICB9XG5cbiAgZnVuY3Rpb24gd3JpdGUoa2V5OiBzdHJpbmcsIHZhbHVlOiB1bmtub3duLCBiYXNlPzogc3RyaW5nIHwgbnVsbCkge1xuICAgIGlmIChrZXkuc3RhcnRzV2l0aChcImFyaWEtXCIpICYmIHZhbHVlID09PSBmYWxzZSkgdmFsdWUgPSBcImZhbHNlXCI7XG4gICAgY29uc3QgYWJzZW50ID0gdmFsdWUgPT0gbnVsbCB8fCB2YWx1ZSA9PT0gZmFsc2U7XG4gICAgaWYgKGtleSA9PT0gXCJzdHlsZVwiKSB7XG4gICAgICBpZiAoYWJzZW50KSB2YWx1ZSA9IGJhc2U7XG4gICAgICBlbHNlIGlmICh0eXBlb2YgdmFsdWUgPT09IFwib2JqZWN0XCIpIHtcbiAgICAgICAgc2V0KGVsZW1lbnQsIGtleSwgYmFzZSk7XG4gICAgICAgIGNvbnN0IGRlY2xhcmF0aW9uID0gUmVmbGVjdC5nZXQoSFRNTEVsZW1lbnQucHJvdG90eXBlLCBcInN0eWxlXCIsIGVsZW1lbnQpO1xuICAgICAgICBmb3IgKGNvbnN0IFtwcm9wZXJ0eSwgY3NzXSBvZiBPYmplY3QuZW50cmllcyh2YWx1ZSkpIHtcbiAgICAgICAgICBpZiAoY3NzID09IG51bGwgfHwgY3NzID09PSBmYWxzZSkgY29udGludWU7XG4gICAgICAgICAgY29uc3QgcHJvcCA9IHByb3BlcnR5LnN0YXJ0c1dpdGgoXCItLVwiKSA/IHByb3BlcnR5IDogcHJvcGVydHkucmVwbGFjZSgvW0EtWl0vZywgYyA9PiBcIi1cIiArIGMudG9Mb3dlckNhc2UoKSk7XG4gICAgICAgICAgZGVjbGFyYXRpb24uc2V0UHJvcGVydHkocHJvcCwgU3RyaW5nKGNzcykpO1xuICAgICAgICB9XG4gICAgICAgIHJldHVybjtcbiAgICAgIH0gZWxzZSBpZiAoYmFzZSkgdmFsdWUgPSBiYXNlICsgXCI7IFwiICsgdmFsdWU7XG4gICAgfSBlbHNlIGlmIChrZXkgPT09IFwiY2xhc3NcIiAmJiBiYXNlKSB7XG4gICAgICB2YWx1ZSA9IGFic2VudCB8fCAhdmFsdWUgPyBiYXNlIDogYmFzZSArIFwiIFwiICsgdmFsdWU7XG4gICAgfVxuXG4gICAgaWYgKGtleSA9PT0gXCJjaGVja2VkXCIgJiYgZWxlbWVudCBpbnN0YW5jZW9mIEhUTUxJbnB1dEVsZW1lbnQpIGVsZW1lbnQuY2hlY2tlZCA9ICFhYnNlbnQ7XG4gICAgaWYgKGtleSA9PT0gXCJ2YWx1ZVwiICYmIChlbGVtZW50IGluc3RhbmNlb2YgSFRNTElucHV0RWxlbWVudCB8fFxuICAgICAgICBlbGVtZW50IGluc3RhbmNlb2YgSFRNTFRleHRBcmVhRWxlbWVudCB8fCBlbGVtZW50IGluc3RhbmNlb2YgSFRNTFNlbGVjdEVsZW1lbnQpKSB7XG4gICAgICBzZWxlY3RlZCA9IGFic2VudCA/IFwiXCIgOiB2YWx1ZTtcbiAgICAgIGNvbnRyb2xWYWx1ZShlbGVtZW50LCBzZWxlY3RlZCk7XG4gICAgfVxuICAgIGNvbnN0IHRleHQgPSB2YWx1ZSA9PSBudWxsIHx8IHZhbHVlID09PSBmYWxzZSA/IG51bGwgOiBTdHJpbmcodmFsdWUpO1xuICAgIGlmIChFbGVtZW50LnByb3RvdHlwZS5nZXRBdHRyaWJ1dGUuY2FsbChlbGVtZW50LCBrZXkpICE9PSB0ZXh0KSBzZXQoZWxlbWVudCwga2V5LCB0ZXh0KTtcbiAgICBpZiAoa2V5ID09PSBcInZhbHVlXCIpIHZhbHVlQ2hhbmdlZChlbGVtZW50LCBvd25lcik7XG4gIH1cblxuICByZXR1cm4gKHZhbHVlOiB1bmtub3duKSA9PiB7XG4gICAgaWYgKCFiYXNlcykgcmV0dXJuIHdyaXRlKG5hbWUsIHZhbHVlLCBzdHlsZSk7XG4gICAgY29uc3QgYXR0cnMgPSB2YWx1ZSAmJiB0eXBlb2YgdmFsdWUgPT09IFwib2JqZWN0XCIgPyB2YWx1ZSA6IHt9O1xuICAgIGZvciAoY29uc3QgW2tleSwgYmFzZV0gb2YgYmFzZXMpIHtcbiAgICAgIGlmICghT2JqZWN0LnByb3RvdHlwZS5oYXNPd25Qcm9wZXJ0eS5jYWxsKGF0dHJzLCBrZXkpKSB7XG4gICAgICAgIHdyaXRlKGtleSwgYmFzZSk7XG4gICAgICAgIGJhc2VzLmRlbGV0ZShrZXkpO1xuICAgICAgICBpZiAoa2V5ID09PSBcInZhbHVlXCIgJiYgYmFzZSA9PSBudWxsKSB7XG4gICAgICAgICAgaWYgKGVsZW1lbnQgaW5zdGFuY2VvZiBIVE1MVGV4dEFyZWFFbGVtZW50KSBlbGVtZW50LnZhbHVlID0gZWxlbWVudC5kZWZhdWx0VmFsdWU7XG4gICAgICAgICAgaWYgKGVsZW1lbnQgaW5zdGFuY2VvZiBIVE1MU2VsZWN0RWxlbWVudCkge1xuICAgICAgICAgICAgZWxlbWVudC5zZWxlY3RlZEluZGV4ID0gLTE7XG4gICAgICAgICAgICBmb3IgKGNvbnN0IG9wdGlvbiBvZiBBcnJheS5mcm9tKGVsZW1lbnQub3B0aW9ucykpIHtcbiAgICAgICAgICAgICAgaWYgKG9wdGlvbi5kZWZhdWx0U2VsZWN0ZWQgfHwgKCFlbGVtZW50Lm11bHRpcGxlICYmIGVsZW1lbnQuc2l6ZSA8PSAxICYmXG4gICAgICAgICAgICAgICAgICBlbGVtZW50LnNlbGVjdGVkSW5kZXggPCAwICYmICFvcHRpb24uZGlzYWJsZWQgJiYgIW9wdGlvbi5jbG9zZXN0KFwib3B0Z3JvdXBbZGlzYWJsZWRdXCIpKSkge1xuICAgICAgICAgICAgICAgIG9wdGlvbi5zZWxlY3RlZCA9IHRydWU7XG4gICAgICAgICAgICAgIH1cbiAgICAgICAgICAgIH1cbiAgICAgICAgICB9XG4gICAgICAgIH1cbiAgICAgIH1cbiAgICB9XG4gICAgZm9yIChjb25zdCBba2V5LCBuZXh0XSBvZiBPYmplY3QuZW50cmllcyhhdHRycykpIHtcbiAgICAgIGlmICgvXm9uL2kudGVzdChrZXkpKSBjb250aW51ZTtcbiAgICAgIGlmICghYmFzZXMuaGFzKGtleSkpIGJhc2VzLnNldChrZXksIEVsZW1lbnQucHJvdG90eXBlLmdldEF0dHJpYnV0ZS5jYWxsKGVsZW1lbnQsIGtleSkpO1xuICAgICAgd3JpdGUoa2V5LCBuZXh0LCBiYXNlcy5nZXQoa2V5KSk7XG4gICAgfVxuICB9O1xufVxuIiwiaW1wb3J0IHsgdHlwZSBCb3VuZE5vZGUsIHBhcmVudE5vZGUsIHJlcGxhY2VDaGlsZHJlbiwgZGVzdHJveUluc3RhbmNlLCBkZXN0cm95Tm9kZSwgcmVtb3ZlTm9kZSwgdHJhY2tFZmZlY3QgfSBmcm9tIFwiLi9kb20tbGlmZWN5Y2xlXCI7XG5pbXBvcnQgeyBoYW5kbGVFcnJvciB9IGZyb20gXCIuL2Vycm9yLWhhbmRsZXJcIjtcbmltcG9ydCB0eXBlIHsgUmV1c2VPd25lciB9IGZyb20gXCIuL2tleWVkXCI7XG5pbXBvcnQgdHlwZSB7IFNjb3BlIH0gZnJvbSBcIi4vc2NvcGVcIjtcbmltcG9ydCB7IG5leHRUaWNrIH0gZnJvbSBcIi4vc2NoZWR1bGVyXCI7XG5pbXBvcnQgdHlwZSB7IFRyYW5zcGlsZXIgfSBmcm9tIFwiLi90cmFuc3BpbGVyXCI7XG5pbXBvcnQgdHlwZSB7IENvbXBvbmVudCwgQ29tcG9uZW50Q2xhc3MsIENvbXBvbmVudFJlZ2lzdHJ5IH0gZnJvbSBcIi4vY29tcG9uZW50XCI7XG5pbXBvcnQgeyBUZW1wbGF0ZVBhcnNlciB9IGZyb20gXCIuL3RlbXBsYXRlLXBhcnNlclwiO1xuXG5leHBvcnQgZnVuY3Rpb24gcGFyc2VDb21wb25lbnQoY2xzOiBDb21wb25lbnRDbGFzcykge1xuICByZXR1cm4gbmV3IFRlbXBsYXRlUGFyc2VyKCkucGFyc2UoKGNscyBhcyB0eXBlb2YgQ29tcG9uZW50KS50ZW1wbGF0ZSA/PyBcIlwiKTtcbn1cblxudHlwZSBFbnRyeSA9IENvbXBvbmVudFJlZ2lzdHJ5W3N0cmluZ107XG50eXBlIEZpbmlzaCA9IChjbHM6IENvbXBvbmVudENsYXNzIHwgdW5kZWZpbmVkLCBmYWlsdXJlOiB1bmtub3duLCBzaWxlbnQ6IGJvb2xlYW4pID0+IHZvaWQ7XG5jb25zdCBwZW5kaW5nID0gbmV3IFdlYWtNYXA8RW50cnksIEF0dGVtcHQ+KCk7XG5cbi8vIEEgaGFuZGxlciBjYW4gcmV3cml0ZSB0aGUgc2FtZSBsaXN0IGFmdGVyIGV2ZXJ5IHJlamVjdGlvbi4gQ291bnQgYXR0ZW1wdHNcbi8vIHJhdGhlciB0aGFuIGhvc3RzLCBpc29sYXRpbmcgZGlmZmVyZW50IGFwcHMgYW5kIGRpZmZlcmVudCBpbXBvcnRzLiBTdG9wXG4vLyBmZWVkaW5nIGEgbG9vcCBmb3IgdGhpcyB0dXJuIGJ1dCBrZWVwIGVhY2ggcm93IGVsaWdpYmxlIGZvciBhIGxhdGVyIHJldHJ5LlxuY29uc3QgZmFpbHVyZXMgPSBuZXcgV2Vha01hcDxFbnRyeSwgV2Vha01hcDxvYmplY3QsIFNldDxBdHRlbXB0Pj4+KCk7XG5mdW5jdGlvbiByZXBlYXRlZChlbnRyeTogRW50cnksIG93bmVyOiBvYmplY3QsIGF0dGVtcHQ6IEF0dGVtcHQpIHtcbiAgbGV0IGFwcHMgPSBmYWlsdXJlcy5nZXQoZW50cnkpO1xuICBpZiAoIWFwcHMpIHtcbiAgICBmYWlsdXJlcy5zZXQoZW50cnksIGFwcHMgPSBuZXcgV2Vha01hcCgpKTtcbiAgICBzZXRUaW1lb3V0KCgpID0+IGZhaWx1cmVzLmRlbGV0ZShlbnRyeSkpO1xuICB9XG4gIGxldCBhdHRlbXB0cyA9IGFwcHMuZ2V0KG93bmVyKTtcbiAgaWYgKCFhdHRlbXB0cykgYXBwcy5zZXQob3duZXIsIGF0dGVtcHRzID0gbmV3IFNldCgpKTtcbiAgcmV0dXJuIGF0dGVtcHRzLmFkZChhdHRlbXB0KS5zaXplID4gMTAwO1xufVxuXG4vLyBBIHBlbmRpbmcgaW1wb3J0IGJlbG9uZ3MgdG8gdGhlIHJlZ2lzdHJ5IGVudHJ5LiBEZXRhY2hlZCBob3N0cyB1bnN1YnNjcmliZVxuLy8gaW1tZWRpYXRlbHksIGV2ZW4gd2hlbiB0aGUgbG9hZGVyIG5ldmVyIHNldHRsZXMuXG5jbGFzcyBBdHRlbXB0IGV4dGVuZHMgTWFwPEZpbmlzaCwgVHJhbnNwaWxlcj4ge1xuICAvLyBPbmx5IGxpdmUgcmVnaXN0cnkgZW50cmllcyBvciBob3N0cyBrZWVwIHRoZSBzdWJzY3JpYmVyIG1hcCByZWFjaGFibGUuXG4gIC8vIEtlZXAgdGhlIHN1c3BlbmRlZCBmcmFtZSBzZXBhcmF0ZSBmcm9tIHRoZSBob3N0IGFuZCBpdHMgcmVuZGVyIGNsb3N1cmUuXG4gIHN0YXRpYyBhc3luYyBsb2FkKGVudHJ5OiBFbnRyeSkge1xuICAgIGxldCBjbHM6IENvbXBvbmVudENsYXNzLCBmYWlsdXJlOiB1bmtub3duO1xuICAgIC8vIFRoZSBwdWJsaWMgcmVnaXN0cnkgY2FuIGRyb3AgaXRzIGxhc3QgcmVmZXJlbmNlIHdoaWxlIHRoZSBpbXBvcnQgaXMgcGVuZGluZy5cbiAgICBjb25zdCByZWYgPSB0eXBlb2YgV2Vha1JlZiAhPT0gXCJ1bmRlZmluZWRcIiAmJiBuZXcgV2Vha1JlZihlbnRyeSk7XG4gICAgdHJ5IHtcbiAgICAgIGNvbnN0IHJlcXVlc3QgPSAoZW50cnkuY29tcG9uZW50IGFzICgpID0+IFByb21pc2U8Q29tcG9uZW50Q2xhc3M+KSgpO1xuICAgICAgaWYgKHJlZikgZW50cnkgPSB1bmRlZmluZWQ7XG4gICAgICBjb25zdCBsb2FkZWQgPSBhd2FpdCByZXF1ZXN0O1xuICAgICAgaWYgKHJlZikgZW50cnkgPSByZWYuZGVyZWYoKTtcbiAgICAgIGlmICghZW50cnkpIHJldHVybjtcbiAgICAgIGVudHJ5Lm5vZGVzID0gcGFyc2VDb21wb25lbnQobG9hZGVkKTtcbiAgICAgIGVudHJ5LmNvbXBvbmVudCA9IGxvYWRlZDtcbiAgICAgIGRlbGV0ZSBlbnRyeS5sYXp5O1xuICAgICAgY2xzID0gbG9hZGVkO1xuICAgIH0gY2F0Y2ggKGVycm9yKSB7XG4gICAgICBpZiAocmVmKSBlbnRyeSA9IHJlZi5kZXJlZigpO1xuICAgICAgaWYgKCFlbnRyeSkgcmV0dXJuO1xuICAgICAgLy8gQSBzeW5jaHJvbm91cyB0aHJvdyBtdXN0IHN0aWxsIGxldCB0aGUgcGFyZW50IGZpbmlzaCBtb3VudGluZyBmaXJzdC5cbiAgICAgIGF3YWl0IHVuZGVmaW5lZDtcbiAgICAgIGZhaWx1cmUgPSBlcnJvcjtcbiAgICB9XG4gICAgLy8gQSBoYW5kbGVyIGNhbiBub3cgc3RhcnQgYSBuZXcgYXR0ZW1wdCB3aXRoIGEgZnJlc2ggc2V0IG9mIGhvc3RzLlxuICAgIGNvbnN0IGhvc3RzID0gcGVuZGluZy5nZXQoZW50cnkpO1xuICAgIHBlbmRpbmcuZGVsZXRlKGVudHJ5KTtcbiAgICBmb3IgKGNvbnN0IFtmaW5pc2gsIG93bmVyXSBvZiBob3N0cykgZmluaXNoKGNscywgZmFpbHVyZSwgIWNscyAmJiByZXBlYXRlZChlbnRyeSwgb3duZXIsIGhvc3RzKSk7XG4gICAgaG9zdHMuY2xlYXIoKTtcbiAgfVxufVxuXG4vLyBBIGZhbGxiYWNrIGFuZCBpdHMgcmVwbGFjZW1lbnQgc2hhcmUgb25lIGhvc3QsIGJ1dCBvbmx5IHRoZSByZXNvbHZlZFxuLy8gY29tcG9uZW50IGNhbiBpbnZhbGlkYXRlIHRoZSBvd25pbmcgcm93IG9uIGEgZmFpbGVkIG1vdW50LlxuZXhwb3J0IGZ1bmN0aW9uIG1vdW50TGF6eShcbiAgb3duZXI6IFRyYW5zcGlsZXIsIGVsZW1lbnQ6IEhUTUxFbGVtZW50ICYgQm91bmROb2RlLCBlbnRyeTogRW50cnksIHNjb3BlOiBTY29wZSxcbiAgYnJhbmNoOiBSZXVzZU93bmVyIHwgdW5kZWZpbmVkLFxuICByZW5kZXI6IChjbHM6IENvbXBvbmVudENsYXNzLCBmYWxsYmFjazogYm9vbGVhbiwgYXR0YWNoZWQ6ICgpID0+IGJvb2xlYW4pID0+IHZvaWRcbikge1xuICBjb25zdCBhdHRhY2hlZCA9ICgpID0+IHtcbiAgICBpZiAoZWxlbWVudC4ka2FzcGVyRWZmZWN0cyAhPT0gbnVsbCAmJiBwYXJlbnROb2RlKGVsZW1lbnQpKSByZXR1cm4gdHJ1ZTtcbiAgICBkZXN0cm95Tm9kZShlbGVtZW50KTtcbiAgICByZXR1cm4gZmFsc2U7XG4gIH07XG4gIGlmIChlbnRyeS5mYWxsYmFjaykgcmVuZGVyKGVudHJ5LmZhbGxiYWNrLCB0cnVlLCBhdHRhY2hlZCk7XG4gIGlmICghYXR0YWNoZWQoKSkgcmV0dXJuO1xuXG4gIC8vIEEgcXVldWVkIHN0cnVjdHVyYWwgdXBkYXRlIGNhbiByZXRpcmUgdGhpcyBob3N0IG9yIHJlcGxhY2UgaXRzIGFyZ3VtZW50cy5cbiAgY29uc3QgZmluaXNoOiBGaW5pc2ggPSAoY2xzLCBlcnJvciwgc2lsZW50KSA9PiB7XG4gICAgaWYgKCFhdHRhY2hlZCgpKSByZXR1cm47XG4gICAgY29uc3QgYmxvY2tlciA9IGJyYW5jaD8uYm91bmRhcnkuYmxvY2tlcjtcbiAgICBpZiAoYmxvY2tlcikge1xuICAgICAgLy8gSm9pbiBhIHJldHJ5IGFscmVhZHkgcXVldWVkIGJ5IGFub3RoZXIgaG9zdC4gT25jZSB0aGUgbG9vcCBsaW1pdFxuICAgICAgLy8gdHJpcHMsIHdhaXQgZm9yIHRoYXQgdXBkYXRlIHRvIGZpbmlzaCBiZWZvcmUgYWxsb3dpbmcgYSBuZXcgcmV0cnkuXG4gICAgICBpZiAoIWNscyAmJiAhc2lsZW50KSBicmFuY2guZmFpbGVkID0gdHJ1ZTtcbiAgICAgIGlmICghYmxvY2tlci5kaXNwb3NlZCkgbmV4dFRpY2soKCkgPT4gZmluaXNoKGNscywgZXJyb3IsIHNpbGVudCkpO1xuICAgICAgcmV0dXJuO1xuICAgIH1cbiAgICBpZiAoY2xzKSB7XG4gICAgICB0cnkge1xuICAgICAgICBkZXN0cm95SW5zdGFuY2UoZWxlbWVudCk7XG4gICAgICAgIG93bmVyLmRlc3Ryb3koZWxlbWVudCk7XG4gICAgICAgIHJlcGxhY2VDaGlsZHJlbihlbGVtZW50KTtcbiAgICAgICAgaWYgKCFhdHRhY2hlZCgpKSByZXR1cm47XG4gICAgICAgIHJlbmRlcihjbHMsIGZhbHNlLCBhdHRhY2hlZCk7XG4gICAgICAgIGF0dGFjaGVkKCk7XG4gICAgICAgIHJldHVybjtcbiAgICAgIH0gY2F0Y2ggKGNhdXNlKSB7XG4gICAgICAgIHJlbW92ZU5vZGUoZWxlbWVudCk7XG4gICAgICAgIGVycm9yID0gY2F1c2U7XG4gICAgICB9XG4gICAgfVxuICAgIGlmIChicmFuY2gpIGJyYW5jaC5mYWlsZWQgPSB0cnVlO1xuICAgIGlmICghc2lsZW50KSBoYW5kbGVFcnJvcihlcnJvciwgXCJyZW5kZXJcIiwgc2NvcGUuZ2V0KFwiJGluc3RhbmNlXCIpKTtcbiAgfTtcbiAgY29uc3QgY3VycmVudCA9IHBlbmRpbmcuZ2V0KGVudHJ5KTtcbiAgY29uc3QgaG9zdHMgPSBjdXJyZW50ID8/IG5ldyBBdHRlbXB0KCk7XG4gIGhvc3RzLnNldChmaW5pc2gsIG93bmVyKTtcbiAgaWYgKCFjdXJyZW50KSB7XG4gICAgcGVuZGluZy5zZXQoZW50cnksIGhvc3RzKTtcbiAgICB2b2lkIEF0dGVtcHQubG9hZChlbnRyeSk7XG4gIH1cbiAgdHJhY2tFZmZlY3QoZWxlbWVudCwgaG9zdHMuZGVsZXRlLmJpbmQoaG9zdHMsIGZpbmlzaCkpO1xufVxuIiwiaW1wb3J0IHR5cGUgeyBDb21wb25lbnQgfSBmcm9tIFwiLi9jb21wb25lbnRcIjtcbmltcG9ydCB7IHN5bmNNb3VudCwgaXNQZW5kaW5nIH0gZnJvbSBcIi4vc2NoZWR1bGVyXCI7XG5pbXBvcnQgeyBpc1F1ZXVlZCB9IGZyb20gXCIuL3NpZ25hbFwiO1xuaW1wb3J0IHsgZGV0YWNoLCBkZXN0cm95Tm9kZSwgbmV4dFNpYmxpbmcsIHRyYWNrRWZmZWN0LCB0eXBlIEJpbmRpbmcsIHR5cGUgQm91bmROb2RlIH0gZnJvbSBcIi4vZG9tLWxpZmVjeWNsZVwiO1xuXG4vLyBTdHJ1Y3R1cmFsIGRpcmVjdGl2ZXMgcmVuZGVyIGludG8gYSByYW5nZSBiZXR3ZWVuIGNvbW1lbnRzLCB3aGlsZVxuLy8gb3JkaW5hcnkgY2hpbGRyZW4gcmVuZGVyIGludG8gYSBET00gbm9kZS5cbmV4cG9ydCB0eXBlIFJlbmRlclBhcmVudCA9IE5vZGUgfCBCb3VuZGFyeTtcblxuLy8gTmFtZWQgY29udHJvbHMgY2FuIHNoYWRvdyBhcHBlbmRDaGlsZCBhbmQgaW5zZXJ0QmVmb3JlIG9uIGEgZm9ybS5cbmV4cG9ydCBmdW5jdGlvbiBhcHBlbmQocGFyZW50OiBSZW5kZXJQYXJlbnQsIG5vZGU6IE5vZGUpIHtcbiAgaWYgKHBhcmVudCBpbnN0YW5jZW9mIEJvdW5kYXJ5KSB7XG4gICAgY29uc3QgdGFyZ2V0ID0gcGFyZW50LnBhcmVudDtcbiAgICBpZiAodGFyZ2V0KSBOb2RlLnByb3RvdHlwZS5pbnNlcnRCZWZvcmUuY2FsbCh0YXJnZXQsIG5vZGUsIHBhcmVudC5lbmQpO1xuICB9IGVsc2UgaWYgKHBhcmVudCkgTm9kZS5wcm90b3R5cGUuYXBwZW5kQ2hpbGQuY2FsbChwYXJlbnQsIG5vZGUpO1xufVxuXG5leHBvcnQgY2xhc3MgQm91bmRhcnkge1xuICByZWFkb25seSBzdGFydDogQ29tbWVudCAmIEJvdW5kTm9kZTtcbiAgcHJpdmF0ZSByZWZyZXNoPzogKCkgPT4gdm9pZDtcbiAgcHJpdmF0ZSBjbGVhcmluZyA9IGZhbHNlO1xuICByZWFkb25seSBlbmQ6IENvbW1lbnQ7XG5cbiAgZ2V0IGRpc3Bvc2VkKCkgeyByZXR1cm4gdGhpcy5zdGFydC4ka2FzcGVyRWZmZWN0cyA9PT0gbnVsbDsgfVxuXG4gIC8vIEEgY2hpbGQgbW91bnQgY2FuIHRlYXIgZG93biB0aGUgZW50aXJlIHJhbmdlIGJlZm9yZSBzZXR1cCByZXR1cm5zLlxuICAvLyBVc2UgdGhlIG1hcmtlcidzIG5vcm1hbCBiaW5kaW5nIGxpc3QgZm9yIGJvdGggcmVmcmVzaCBhbmQgZGlzcG9zYWwuXG4gIHRyYWNrKHN0b3A6IEJpbmRpbmcpIHtcbiAgICBpZiAodGhpcy5kaXNwb3NlZCkgcmV0dXJuIHN0b3AoKTtcbiAgICB0aGlzLnN0YXJ0LiRrYXNwZXJFbmQgPSB0aGlzLmVuZDtcbiAgICB0aGlzLnJlZnJlc2ggPSBzdG9wLnJ1bjtcbiAgICB0cmFja0VmZmVjdCh0aGlzLnN0YXJ0LCBzdG9wKTtcbiAgfVxuXG4gIC8vIEEgc3RydWN0dXJhbCB1cGRhdGUgbWF5IHN0aWxsIGJlIGluIHRoZSBzaWduYWwgcXVldWUgKGluY2x1ZGluZyBhblxuICAvLyBlYXJsaWVyIHdyaXRlIGluIHRoZSBzYW1lIGJhdGNoKSBvciB3YWl0aW5nIGZvciBpdHMgRE9NIGNvbW1pdC5cbiAgZ2V0IGJsb2NrZXIoKTogQm91bmRhcnkgfCB1bmRlZmluZWQge1xuICAgIC8vIENoaWxkIG1vdW50IGhvb2tzIG5lZWQgYSBjb21wbGV0ZSBmaXJzdCByZW5kZXIsIGV2ZW4gaWYgYW4gb3V0ZXJcbiAgICAvLyB1cGRhdGUgaXMgYWxyZWFkeSB3YWl0aW5nIHRvIHJlcGxhY2UgaXQuXG4gICAgaWYgKHRoaXMuZGlzcG9zZWQgfHwgdGhpcy5jbGVhcmluZykgcmV0dXJuIHRoaXM7XG4gICAgaWYgKHN5bmNNb3VudCkgcmV0dXJuO1xuICAgIGlmIChpc1BlbmRpbmcodGhpcy5vd25lciwgdGhpcykgfHwgaXNRdWV1ZWQodGhpcy5yZWZyZXNoKSkgcmV0dXJuIHRoaXM7XG4gICAgcmV0dXJuIHRoaXMub3V0ZXI/LmJsb2NrZXI7XG4gIH1cblxuICBjb25zdHJ1Y3RvcihwYXJlbnQ6IFJlbmRlclBhcmVudCwgbGFiZWw6IHN0cmluZyA9IFwiYm91bmRhcnlcIiwgcmVhZG9ubHkgb3V0ZXI/OiBCb3VuZGFyeSwgcmVhZG9ubHkgb3duZXI/OiBDb21wb25lbnQpIHtcbiAgICB0aGlzLnN0YXJ0ID0gZG9jdW1lbnQuY3JlYXRlQ29tbWVudChgJHtsYWJlbH0tc3RhcnRgKTtcbiAgICB0aGlzLmVuZCA9IGRvY3VtZW50LmNyZWF0ZUNvbW1lbnQoYCR7bGFiZWx9LWVuZGApO1xuICAgIGFwcGVuZChwYXJlbnQsIHRoaXMuc3RhcnQpO1xuICAgIGFwcGVuZChwYXJlbnQsIHRoaXMuZW5kKTtcbiAgfVxuXG4gIC8vIEhvb2tzIG1heSB3cml0ZSBzaWduYWxzIHJlYWQgYnkgdGhlIHN1YnRyZWUgYmVpbmcgcmVtb3ZlZC4gS2V5ZWRcbiAgLy8gcm93cyB0aGF0IHN1cnZpdmUgd2lsbCBiZSByZWZyZXNoZWQgYWZ0ZXIgdGhlIHJlbW92YWwgcGFzcy5cbiAgcmVtb3ZpbmcocmVtb3ZlOiAoKSA9PiB2b2lkKSB7XG4gICAgdGhpcy5jbGVhcmluZyA9IHRydWU7XG4gICAgdHJ5IHsgcmVtb3ZlKCk7IH0gZmluYWxseSB7IHRoaXMuY2xlYXJpbmcgPSBmYWxzZTsgfVxuICB9XG5cbiAgcHVibGljIGNsZWFyKCk6IHZvaWQge1xuICAgIHRoaXMucmVtb3ZpbmcoKCkgPT4ge1xuICAgICAgLy8gQSBkaXNjb25uZWN0ZWRDYWxsYmFjayBjYW4gcmVpbnNlcnQgaXRzZWxmIGJlZm9yZSB0aGUgc2FtZSBtYXJrZXIuXG4gICAgICBjb25zdCBub2RlcyA9IHRoaXMubm9kZXMoKTtcbiAgICAgIGNvbnN0IHBhcmVudCA9IHRoaXMucGFyZW50O1xuICAgICAgZm9yIChjb25zdCBjaGlsZCBvZiBub2RlcykgZGVzdHJveU5vZGUoY2hpbGQpO1xuICAgICAgZm9yIChjb25zdCBjaGlsZCBvZiBub2RlcykgZGV0YWNoKGNoaWxkLCBwYXJlbnQpO1xuICAgIH0pO1xuICB9XG5cbiAgcHVibGljIG5vZGVzKCk6IE5vZGVbXSB7XG4gICAgY29uc3QgcmVzdWx0OiBOb2RlW10gPSBbXTtcbiAgICBsZXQgY3VycmVudCA9IHRoaXMuc3RhcnQubmV4dFNpYmxpbmc7XG4gICAgd2hpbGUgKGN1cnJlbnQgJiYgY3VycmVudCAhPT0gdGhpcy5lbmQpIHtcbiAgICAgIHJlc3VsdC5wdXNoKGN1cnJlbnQpO1xuICAgICAgY3VycmVudCA9IG5leHRTaWJsaW5nKGN1cnJlbnQpO1xuICAgIH1cbiAgICByZXR1cm4gcmVzdWx0O1xuICB9XG5cbiAgcHVibGljIGdldCBwYXJlbnQoKTogTm9kZSB8IG51bGwge1xuICAgIHJldHVybiB0aGlzLnN0YXJ0LnBhcmVudE5vZGU7XG4gIH1cbn1cbiIsImltcG9ydCB7IHN5bmNNb3VudCB9IGZyb20gXCIuL3NjaGVkdWxlclwiO1xuaW1wb3J0IHsgQm91bmRhcnkgfSBmcm9tIFwiLi9ib3VuZGFyeVwiO1xuaW1wb3J0IHsgbmV4dFNpYmxpbmcsIHBhcmVudE5vZGUsIHBhcmVudE1ldGhvZHMsIHJlbW92ZU5vZGUsIHJlZnJlc2hOb2RlLCByZWZyZXNoQ2hpbGRyZW4gfSBmcm9tIFwiLi9kb20tbGlmZWN5Y2xlXCI7XG5pbXBvcnQgdHlwZSB7IFNjb3BlIH0gZnJvbSBcIi4vc2NvcGVcIjtcblxuLy8gVGhlIG5lYXJlc3QgcmV1c2FibGUgcm93IG9yIGNvbmRpdGlvbmFsIG93bnMgcmV0cmllcyBvZiBsYXp5IGRlc2NlbmRhbnRzLlxuZXhwb3J0IHR5cGUgUmV1c2VPd25lciA9IHsgYm91bmRhcnk6IEJvdW5kYXJ5OyBmYWlsZWQ/OiBib29sZWFuIH07XG5leHBvcnQgdHlwZSBSb3cgPSBSZXVzZU93bmVyICYgeyBzY29wZTogU2NvcGU7IGNvbnRlbnQ6IE5vZGUgfCBCb3VuZGFyeSB9O1xuXG4vLyBOYXRpdmUgbW92ZXMgcHJlc2VydmUgbGl2ZSBpbnB1dCBmb2N1cyBhbmQgaWZyYW1lIHN0YXRlIG9uIHJlb3JkZXIuXG5mdW5jdGlvbiBtb3ZlKHBhcmVudDogTm9kZSwgbm9kZTogTm9kZSwgYmVmb3JlOiBOb2RlKSB7XG4gIGNvbnN0IG1vdmVCZWZvcmUgPSBwYXJlbnRNZXRob2RzKHBhcmVudCkubW92ZUJlZm9yZTtcbiAgaWYgKHBhcmVudE5vZGUobm9kZSkgPT09IHBhcmVudCAmJiB0eXBlb2YgbW92ZUJlZm9yZSA9PT0gXCJmdW5jdGlvblwiKSB7XG4gICAgbW92ZUJlZm9yZS5jYWxsKHBhcmVudCwgbm9kZSwgYmVmb3JlKTtcbiAgfSBlbHNlIE5vZGUucHJvdG90eXBlLmluc2VydEJlZm9yZS5jYWxsKHBhcmVudCwgbm9kZSwgYmVmb3JlKTtcbn1cblxuZnVuY3Rpb24gcmVtb3ZlKGNvbnRlbnQ6IFJvd1tcImNvbnRlbnRcIl0pIHtcbiAgaWYgKGNvbnRlbnQgaW5zdGFuY2VvZiBCb3VuZGFyeSkge1xuICAgIGNvbnRlbnQuY2xlYXIoKTtcbiAgICBjb250ZW50LnN0YXJ0LnJlbW92ZSgpO1xuICAgIGNvbnRlbnQuZW5kLnJlbW92ZSgpO1xuICB9IGVsc2UgcmVtb3ZlTm9kZShjb250ZW50KTtcbn1cblxuLy8gQSBub3JtYWwgcm93IG93bnMgb25lIG5vZGUuIFdyYXBwZXJsZXNzIHJvd3Mgb3duIGEgcmFuZ2UsIGluY2x1ZGluZyBhbnlcbi8vIG1hcmtlcnMgYWRkZWQgYnkgbmVzdGVkIHN0cnVjdHVyYWwgZGlyZWN0aXZlcyBhZnRlciB0aGUgaW5pdGlhbCByZW5kZXIuXG5leHBvcnQgZnVuY3Rpb24gcmVjb25jaWxlKFxuICBib3VuZGFyeTogQm91bmRhcnksXG4gIG1vdW50ZWQ6IE1hcDx1bmtub3duLCBSb3c+LFxuICBwZW5kaW5nOiBNYXA8dW5rbm93biwgU2NvcGU+LFxuICBncm91cGVkOiBib29sZWFuLFxuICByZW5kZXI6IChzY29wZTogU2NvcGUsIHBhcmVudDogQm91bmRhcnksIHJvdzogUm93KSA9PiBOb2RlXG4pIHtcbiAgYm91bmRhcnkucmVtb3ZpbmcoKCkgPT4ge1xuICAgIGZvciAoY29uc3QgW2tleSwgcm93XSBvZiBtb3VudGVkKSB7XG4gICAgICBpZiAoYm91bmRhcnkuZGlzcG9zZWQpIHJldHVybjtcbiAgICAgIC8vIEEgcmVqZWN0ZWQgbGF6eSBtb3VudCBjYW4gcmVtb3ZlIGEgaG9zdCBiZXR3ZWVuIGxpc3QgdXBkYXRlcy5cbiAgICAgIGlmIChyb3cuZmFpbGVkIHx8ICFwZW5kaW5nLmhhcyhrZXkpIHx8ICghKHJvdy5jb250ZW50IGluc3RhbmNlb2YgQm91bmRhcnkpICYmICFwYXJlbnROb2RlKHJvdy5jb250ZW50KSkpIHtcbiAgICAgICAgbW91bnRlZC5kZWxldGUoa2V5KTtcbiAgICAgICAgcmVtb3ZlKHJvdy5jb250ZW50KTtcbiAgICAgIH1cbiAgICB9XG4gIH0pO1xuXG4gIGxldCBmYWlsdXJlOiB7IGVycm9yOiB1bmtub3duIH0gfCB1bmRlZmluZWQ7XG4gIGxldCBjdXJzb3I6IE5vZGUgPSBib3VuZGFyeS5zdGFydDtcbiAgZm9yIChjb25zdCBba2V5LCBzY29wZV0gb2YgcGVuZGluZykge1xuICAgIGlmIChib3VuZGFyeS5kaXNwb3NlZCkgcmV0dXJuO1xuICAgIGxldCByb3cgPSBtb3VudGVkLmdldChrZXkpO1xuICAgIGlmIChyb3cpIHtcbiAgICAgIE9iamVjdC5hc3NpZ24ocm93LnNjb3BlLnZhbHVlcywgc2NvcGUudmFsdWVzKTtcbiAgICAgIGNvbnN0IGNvbnRlbnQgPSByb3cuY29udGVudDtcbiAgICAgIGlmIChjb250ZW50IGluc3RhbmNlb2YgQm91bmRhcnkpIHJlZnJlc2hDaGlsZHJlbihjb250ZW50LnN0YXJ0Lm5leHRTaWJsaW5nLCBjb250ZW50LmVuZCk7XG4gICAgICBlbHNlIHJlZnJlc2hOb2RlKGNvbnRlbnQpO1xuICAgIH0gZWxzZSB7XG4gICAgICBjb25zdCBncm91cCA9IGdyb3VwZWQgJiYgbmV3IEJvdW5kYXJ5KGJvdW5kYXJ5LCBcInJvd1wiKTtcbiAgICAgIHRyeSB7XG4gICAgICAgIGNvbnN0IHRhcmdldCA9IGdyb3VwIHx8IGJvdW5kYXJ5O1xuICAgICAgICByb3cgPSB7IHNjb3BlOiBzY29wZSwgY29udGVudDogdGFyZ2V0LCBib3VuZGFyeTogYm91bmRhcnkgfTtcbiAgICAgICAgY29uc3Qgbm9kZSA9IHJlbmRlcihzY29wZSwgdGFyZ2V0LCByb3cpO1xuICAgICAgICBpZiAoIWdyb3VwKSByb3cuY29udGVudCA9IG5vZGU7XG4gICAgICAgIG1vdW50ZWQuc2V0KGtleSwgcm93KTtcbiAgICAgIH0gY2F0Y2ggKGVycm9yKSB7XG4gICAgICAgIGlmIChncm91cCkgcmVtb3ZlKGdyb3VwKTtcbiAgICAgICAgaWYgKHN5bmNNb3VudCkgdGhyb3cgZXJyb3I7XG4gICAgICAgIC8vIEEgZmFpbGVkIHJldHJ5IG11c3Qgbm90IHN0cmFuZCBsYXRlciByb3dzIHdpdGggc3RhbGUgc2NvcGVzLlxuICAgICAgICBmYWlsdXJlID8/PSB7IGVycm9yOiBlcnJvciB9O1xuICAgICAgICBjb250aW51ZTtcbiAgICAgIH1cbiAgICB9XG4gICAgaWYgKGJvdW5kYXJ5LmRpc3Bvc2VkKSByZXR1cm47XG5cbiAgICBjb25zdCBjb250ZW50ID0gcm93LmNvbnRlbnQ7XG4gICAgY29uc3QgYmVmb3JlID0gbmV4dFNpYmxpbmcoY3Vyc29yKTtcbiAgICBpZiAoY29udGVudCBpbnN0YW5jZW9mIEJvdW5kYXJ5KSB7XG4gICAgICBpZiAoYmVmb3JlICE9PSBjb250ZW50LnN0YXJ0KSB7XG4gICAgICAgIGZvciAoY29uc3Qgbm9kZSBvZiBbY29udGVudC5zdGFydCwgLi4uY29udGVudC5ub2RlcygpLCBjb250ZW50LmVuZF0pIHtcbiAgICAgICAgICBpZiAoYm91bmRhcnkuZGlzcG9zZWQpIHJldHVybjtcbiAgICAgICAgICBtb3ZlKGJvdW5kYXJ5LnBhcmVudCwgbm9kZSwgYmVmb3JlKTtcbiAgICAgICAgfVxuICAgICAgfVxuICAgICAgY3Vyc29yID0gY29udGVudC5lbmQ7XG4gICAgfSBlbHNlIHtcbiAgICAgIGlmIChiZWZvcmUgIT09IGNvbnRlbnQpIG1vdmUoYm91bmRhcnkucGFyZW50LCBjb250ZW50LCBiZWZvcmUpO1xuICAgICAgY3Vyc29yID0gY29udGVudDtcbiAgICB9XG4gIH1cbiAgaWYgKGZhaWx1cmUpIHRocm93IGZhaWx1cmUuZXJyb3I7XG59XG4iLCJpbXBvcnQgdHlwZSB7IEF0dHJpYnV0ZSwgRWxlbWVudCwgS05vZGUgfSBmcm9tIFwiLi90eXBlcy9ub2Rlc1wiO1xuXG5jbGFzcyBCaW5kaW5ncyB7XG4gIHByaXZhdGUgc291cmNlOiBBdHRyaWJ1dGVbXTtcbiAgcHJpdmF0ZSBuYW1lczogc3RyaW5nW107XG5cbiAgY29uc3RydWN0b3IocHJpdmF0ZSB0YWc6IHN0cmluZywgYXR0cmlidXRlczogQXR0cmlidXRlW10pIHtcbiAgICB0aGlzLnNvdXJjZSA9IGF0dHJpYnV0ZXMuc2xpY2UoKTtcbiAgICB0aGlzLm5hbWVzID0gYXR0cmlidXRlcy5tYXAoYXR0ciA9PiBhdHRyLm5hbWUpO1xuICB9XG5cbiAgLy8gVGVtcGxhdGVQYXJzZXIgZXhwb3NlcyBtdXRhYmxlIG5vZGVzLiBWYWx1ZXMgY2FuIGNoYW5nZSBpbiBwbGFjZSwgYnV0XG4gIC8vIGNoYW5naW5nIGEgZGlyZWN0aXZlIG5hbWUgb3IgcmVwbGFjaW5nIGFuIGF0dHJpYnV0ZSBuZWVkcyBhIG5ldyBwbGFuLlxuICBtYXRjaGVzKG5vZGU6IEVsZW1lbnQpIHtcbiAgICBpZiAobm9kZS5uYW1lICE9PSB0aGlzLnRhZyB8fCB0aGlzLnNvdXJjZS5sZW5ndGggIT09IG5vZGUuYXR0cmlidXRlcy5sZW5ndGgpIHJldHVybiBmYWxzZTtcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IHRoaXMuc291cmNlLmxlbmd0aDsgaSsrKSB7XG4gICAgICBpZiAodGhpcy5zb3VyY2VbaV0gIT09IG5vZGUuYXR0cmlidXRlc1tpXSB8fCB0aGlzLm5hbWVzW2ldICE9PSB0aGlzLnNvdXJjZVtpXS5uYW1lKSByZXR1cm4gZmFsc2U7XG4gICAgfVxuICAgIHJldHVybiB0cnVlO1xuICB9XG5cbiAgcGxhaW46IEF0dHJpYnV0ZVtdID0gW107XG4gIHNob3J0aGFuZDogQXR0cmlidXRlW10gPSBbXTtcbiAgZXZlbnRzOiBBdHRyaWJ1dGVbXSA9IFtdO1xuICBhcmdzOiBBdHRyaWJ1dGVbXSA9IFtdO1xuICBkaXJlY3RpdmVzOiBSZWNvcmQ8c3RyaW5nLCBBdHRyaWJ1dGU+ID0gT2JqZWN0LmNyZWF0ZShudWxsKTtcbn1cblxuY29uc3QgZW1wdHkgPSBuZXcgQmluZGluZ3MoXCJcIiwgW10pO1xuY29uc3QgY2FjaGUgPSBuZXcgV2Vha01hcDxFbGVtZW50LCBCaW5kaW5ncz4oKTtcbmNvbnN0IHJlc2VydmVkID0gbmV3IFNldChbXCJAaWZcIiwgXCJAZWxzZWlmXCIsIFwiQGVsc2VcIiwgXCJAZWFjaFwiLCBcIkBsZXRcIiwgXCJAa2V5XCIsIFwiQHJlZlwiLCBcIkBiaW5kXCIsIFwiQHNsb3RcIl0pO1xuXG4vLyBUZW1wbGF0ZSBub2RlcyBhcmUgc2hhcmVkIGFjcm9zcyByb3dzIGFuZCBpbnN0YW5jZXMuIE9ubHkgY2xhc3NpZnkgc3ludGF4XG4vLyBoZXJlLiBTY29wZXMsIGV4cHJlc3Npb24gcmVzdWx0cyBhbmQgZGlzcG9zZXJzIGJlbG9uZyB0byBpbmRpdmlkdWFsIG1vdW50cy5cbmV4cG9ydCBmdW5jdGlvbiBiaW5kaW5ncyhub2RlOiBFbGVtZW50KSB7XG4gIGlmICghbm9kZS5hdHRyaWJ1dGVzLmxlbmd0aCkgcmV0dXJuIGVtcHR5O1xuICBsZXQgcmVzdWx0ID0gY2FjaGUuZ2V0KG5vZGUpO1xuICBpZiAocmVzdWx0Py5tYXRjaGVzKG5vZGUpKSByZXR1cm4gcmVzdWx0O1xuICByZXN1bHQgPSBuZXcgQmluZGluZ3Mobm9kZS5uYW1lLCBub2RlLmF0dHJpYnV0ZXMgYXMgQXR0cmlidXRlW10pO1xuICBmb3IgKGNvbnN0IGF0dHIgb2Ygbm9kZS5hdHRyaWJ1dGVzIGFzIEF0dHJpYnV0ZVtdKSB7XG4gICAgY29uc3QgbmFtZSA9IGF0dHIubmFtZTtcbiAgICBpZiAoIW5hbWUuc3RhcnRzV2l0aChcIkBcIikpIHJlc3VsdC5wbGFpbi5wdXNoKGF0dHIpO1xuICAgIGVsc2UgaWYgKG5hbWUuc3RhcnRzV2l0aChcIkBvbjpcIikpIHJlc3VsdC5ldmVudHMucHVzaChhdHRyKTtcbiAgICBlbHNlIGlmIChuYW1lLnN0YXJ0c1dpdGgoXCJAOlwiKSkgcmVzdWx0LmFyZ3MucHVzaChhdHRyKTtcbiAgICBlbHNlIGlmIChyZXNlcnZlZC5oYXMobmFtZSkgfHwgKG5vZGUubmFtZSA9PT0gXCJzbG90XCIgJiYgbmFtZSA9PT0gXCJAbmFtZVwiKSkge1xuICAgICAgcmVzdWx0LmRpcmVjdGl2ZXNbbmFtZV0gPz89IGF0dHI7XG4gICAgfSBlbHNlIHJlc3VsdC5zaG9ydGhhbmQucHVzaChhdHRyKTtcbiAgfVxuICBjYWNoZS5zZXQobm9kZSwgcmVzdWx0KTtcbiAgcmV0dXJuIHJlc3VsdDtcbn1cblxuZXhwb3J0IGZ1bmN0aW9uIGNhcHR1cmVTbG90cyhjaGlsZHJlbjogS05vZGVbXSkge1xuICBjb25zdCBzbG90czogUmVjb3JkPHN0cmluZywgS05vZGVbXT4gPSBPYmplY3QuY3JlYXRlKG51bGwpO1xuICBzbG90cy5kZWZhdWx0ID0gW107XG4gIGZvciAoY29uc3QgY2hpbGQgb2YgY2hpbGRyZW4pIHtcbiAgICBjb25zdCBhdHRyID0gY2hpbGQudHlwZSA9PT0gXCJlbGVtZW50XCIgJiYgYmluZGluZ3MoY2hpbGQgYXMgRWxlbWVudCkuZGlyZWN0aXZlc1tcIkBzbG90XCJdO1xuICAgIGNvbnN0IG5hbWUgPSBhdHRyID8gYXR0ci52YWx1ZSA6IFwiZGVmYXVsdFwiO1xuICAgIChzbG90c1tuYW1lXSA/Pz0gW10pLnB1c2goY2hpbGQpO1xuICB9XG4gIHJldHVybiBzbG90cztcbn1cbiIsImltcG9ydCB7IGFib3J0T3duZXIgfSBmcm9tIFwiLi9hYm9ydFwiO1xuaW1wb3J0IHsgYmluZGluZ0Vycm9yLCBlbGVtZW50RXJyb3IgfSBmcm9tIFwiLi9kaWFnbm9zdGljc1wiO1xuaW1wb3J0IHsgdHlwZSBCb3VuZE5vZGUsIHJlcGxhY2VDaGlsZHJlbiwgZmlyc3RDaGlsZCwgY2hpbGROb2RlcywgZGV0YWNoLCB0cmFja0VmZmVjdCwgcmVmcmVzaENoaWxkcmVuLCBkZXN0cm95SW5zdGFuY2UsIGRlc3Ryb3lOb2RlLCByZW1vdmVOb2RlIH0gZnJvbSBcIi4vZG9tLWxpZmVjeWNsZVwiO1xuaW1wb3J0IHsgYmluZGluZ0ZhaWxlZCwga2V5ZWRBcmdzLCB0eXBlIENvbXBvbmVudCwgdHlwZSBDb21wb25lbnRDbGFzcywgdHlwZSBDb21wb25lbnRSZWdpc3RyeSB9IGZyb20gXCIuL2NvbXBvbmVudFwiO1xuaW1wb3J0IHsgVGVtcGxhdGVJbnRlcnByZXRlciB9IGZyb20gXCIuL2ludGVycHJldGVyXCI7XG5pbXBvcnQgeyBSb3V0ZXIsIFJvdXRlQ29uZmlnLCB0ZW1wbGF0ZVJvdXRlcyB9IGZyb20gXCIuL3JvdXRlclwiO1xuaW1wb3J0IHsgU2NvcGUsIENhbGxiYWNrU2NvcGUsIExvY2FsU2NvcGUgfSBmcm9tIFwiLi9zY29wZVwiO1xuaW1wb3J0IHsgYmluZEV2ZW50IH0gZnJvbSBcIi4vZXZlbnRzXCI7XG5pbXBvcnQgeyBhdHRyaWJ1dGVXcml0ZXIgfSBmcm9tIFwiLi9hdHRyaWJ1dGVzXCI7XG5pbXBvcnQgeyBiaW5kQ29udHJvbCwgc2VsZWN0aW9uLCBvcHRpb25zQ2hhbmdlZCwgc3luY0NvbnRyb2wsIHZhbHVlQ2hhbmdlZCB9IGZyb20gXCIuL2NvbnRyb2xzXCI7XG5pbXBvcnQgeyBlZmZlY3QsIHJldGFpbkRlcGVuZGVuY2llcywgdW50cmFja2VkIH0gZnJvbSBcIi4vc2lnbmFsXCI7XG5pbXBvcnQgeyBwYXJzZUNvbXBvbmVudCwgbW91bnRMYXp5IH0gZnJvbSBcIi4vbGF6eVwiO1xuaW1wb3J0IHsgcmVjb25jaWxlLCB0eXBlIFJldXNlT3duZXIsIHR5cGUgUm93IH0gZnJvbSBcIi4va2V5ZWRcIjtcbmltcG9ydCB7IGFwcGVuZCwgQm91bmRhcnksIHR5cGUgUmVuZGVyUGFyZW50IH0gZnJvbSBcIi4vYm91bmRhcnlcIjtcbmltcG9ydCB7IGJpbmRpbmdzLCBjYXB0dXJlU2xvdHMgfSBmcm9tIFwiLi90ZW1wbGF0ZS1iaW5kaW5nc1wiO1xuaW1wb3J0IHsgcXVldWVVcGRhdGUsIGluTW91bnQsIHN5bmNNb3VudCwgdXBkYXRpbmcgfSBmcm9tIFwiLi9zY2hlZHVsZXJcIjtcbmltcG9ydCAqIGFzIEtFcnJvckNvZGUgZnJvbSBcIi4vdHlwZXMvY29kZXNcIjtcbmltcG9ydCB7IEthc3BlckVycm9yLCBLRXJyb3JDb2RlVHlwZSB9IGZyb20gXCIuL3R5cGVzL2Vycm9yXCI7XG5pbXBvcnQgeyBvYnNlcnZlUmVzdWx0LCBoYW5kbGVFcnJvciwgdHlwZSBFcnJvckhhbmRsZXJGbiB9IGZyb20gXCIuL2Vycm9yLWhhbmRsZXJcIjtcbmltcG9ydCAqIGFzIEtOb2RlIGZyb20gXCIuL3R5cGVzL25vZGVzXCI7XG5cbi8vIERpZmZlcmVudCBhcHBzIGNhbiBzeW5jaHJvbm91c2x5IGNsYWltIHRoZSBzYW1lIHJvb3QgZHVyaW5nIGNvbnN0cnVjdGlvblxuLy8gb3IgdGVhcmRvd24uIE9ubHkgdGhlIGxhdGVzdCBtb3VudCBtYXkgcmVwbGFjZSBpdHMgY2hpbGRyZW4uXG5jb25zdCBtb3VudHMgPSBuZXcgV2Vha01hcDxSZW5kZXJQYXJlbnQsIG9iamVjdD4oKTtcblxuZnVuY3Rpb24gaW5zdGFuY2VTY29wZShlbnRpdHk6IG9iamVjdCwgcGFyZW50PzogU2NvcGUpIHtcbiAgY29uc3Qgc2NvcGUgPSBuZXcgU2NvcGUocGFyZW50LCBlbnRpdHkpO1xuICBzY29wZS5jYWxsZXIgPSBwYXJlbnQ7XG4gIHNjb3BlLnNldChcIiRpbnN0YW5jZVwiLCBlbnRpdHkpO1xuICByZXR1cm4gc2NvcGU7XG59XG5cbmZ1bmN0aW9uIHF1ZXVlU3RydWN0dXJlKGJvdW5kYXJ5OiBCb3VuZGFyeSwgdGFzazogKCkgPT4gdm9pZCkge1xuICBjb25zdCBpbnN0YW5jZSA9IGJvdW5kYXJ5Lm93bmVyO1xuICBxdWV1ZVVwZGF0ZShpbnN0YW5jZSwgKCkgPT4ge1xuICAgIGlmIChib3VuZGFyeS5kaXNwb3NlZCB8fCBib3VuZGFyeS5vdXRlcj8uYmxvY2tlcikgcmV0dXJuO1xuICAgIHRhc2soKTtcbiAgICBpZiAoIWJvdW5kYXJ5LmRpc3Bvc2VkKSBvcHRpb25zQ2hhbmdlZChib3VuZGFyeS5wYXJlbnQsIGluc3RhbmNlKTtcbiAgfSwgYm91bmRhcnkpO1xufVxuXG5mdW5jdGlvbiBjbGFpbShjb250YWluZXI6IEJvdW5kTm9kZSkge1xuICBpZiAoY29udGFpbmVyLiRrYXNwZXJFZmZlY3RzID09PSBudWxsKSBkZWxldGUgY29udGFpbmVyLiRrYXNwZXJFZmZlY3RzO1xuICBjb25zdCB0b2tlbiA9IHt9O1xuICBtb3VudHMuc2V0KGNvbnRhaW5lciwgdG9rZW4pO1xuICByZXR1cm4gdG9rZW47XG59XG5cbmZ1bmN0aW9uIGRpc3Bvc2VkKHBhcmVudD86IEJvdW5kTm9kZSB8IEJvdW5kYXJ5KSB7XG4gIHJldHVybiBwYXJlbnQgaW5zdGFuY2VvZiBCb3VuZGFyeSA/IHBhcmVudC5kaXNwb3NlZCA6IHBhcmVudD8uJGthc3BlckVmZmVjdHMgPT09IG51bGw7XG59XG5cbmZ1bmN0aW9uIGluc2VydChwYXJlbnQ6IFJlbmRlclBhcmVudCwgY2hpbGQ6IEJvdW5kTm9kZSwgdG9rZW4/OiBvYmplY3QpIHtcbiAgLy8gQSBiaW5kaW5nIG9yIGNvbXBvbmVudCBhcmd1bWVudCBjYW4gcmVwbGFjZSBpdHMgb3duIG1vdW50IGJlZm9yZSB0aGVcbiAgLy8gbmV3IGNoaWxkIGhhcyBiZWVuIGluc2VydGVkIGFuZCBiZWNvbWUgdmlzaWJsZSB0byBub3JtYWwgdGVhcmRvd24uXG4gIGlmIChkaXNwb3NlZChwYXJlbnQpIHx8ICh0b2tlbiAmJiBtb3VudHMuZ2V0KHBhcmVudCkgIT09IHRva2VuKSkge1xuICAgIGRlc3Ryb3lOb2RlKGNoaWxkKTtcbiAgICByZXR1cm4gZmFsc2U7XG4gIH1cbiAgYXBwZW5kKHBhcmVudCwgY2hpbGQpO1xuICByZXR1cm4gY2hpbGQuJGthc3BlckVmZmVjdHMgIT09IG51bGw7XG59XG5cbnR5cGUgSWZFbHNlTm9kZSA9IFtLTm9kZS5FbGVtZW50PFJlbmRlclBhcmVudD4sIEtOb2RlLkF0dHJpYnV0ZSwgS05vZGUuQXR0cmlidXRlP107XG50eXBlIEJyYW5jaCA9IFJldXNlT3duZXIgJiB7IHNjb3BlOiBTY29wZTsgbWF0Y2g6IElmRWxzZU5vZGUgfTtcblxuZXhwb3J0IGNsYXNzIFRyYW5zcGlsZXIgaW1wbGVtZW50cyBLTm9kZS5LTm9kZVZpc2l0b3I8dm9pZCwgUmVuZGVyUGFyZW50PiB7XG4gIHByaXZhdGUgYnJhbmNoPzogUmV1c2VPd25lcjtcbiAgcHJpdmF0ZSBpbnRlcnByZXRlciA9IG5ldyBUZW1wbGF0ZUludGVycHJldGVyKCk7XG4gIHB1YmxpYyByZWdpc3RyeTogQ29tcG9uZW50UmVnaXN0cnk7XG4gIHB1YmxpYyBtb2RlOiBcImRldmVsb3BtZW50XCIgfCBcInByb2R1Y3Rpb25cIiA9IFwiZGV2ZWxvcG1lbnRcIjtcblxuICByZWFkb25seSBvbkVycm9yPzogRXJyb3JIYW5kbGVyRm47XG5cbiAgY29uc3RydWN0b3Iob3B0aW9ucz86IHsgcmVnaXN0cnk6IENvbXBvbmVudFJlZ2lzdHJ5OyBvbkVycm9yPzogRXJyb3JIYW5kbGVyRm4gfSkge1xuICAgIHRoaXMub25FcnJvciA9IG9wdGlvbnM/Lm9uRXJyb3I7XG4gICAgdGhpcy5yZWdpc3RyeSA9IHsgcm91dGVyOiB7IGNvbXBvbmVudDogUm91dGVyIH0sIC4uLm9wdGlvbnM/LnJlZ2lzdHJ5IH07XG4gIH1cblxuICAvLyBBbGwgbW91bnQgcGF0aHMsIGluY2x1ZGluZyBkZXYgaG90IHJlcGxhY2VtZW50LCBlbnRlciBoZXJlLiBUaGUgbGV4aWNhbFxuICAvLyBwYXJlbnQgY2FuIGRpZmZlciBmcm9tIHRoZSBhY3RpdmUgc2NvcGUgd2hlbiBhIGxhenkgaW1wb3J0IHJlc29sdmVzLlxuICBwcml2YXRlIHJlbmRlckNvbXBvbmVudEluc3RhbmNlKFxuICAgIGluc3RhbmNlOiBDb21wb25lbnQgJiB7ICRzbG90cz86IFJlY29yZDxzdHJpbmcsIHVua25vd24+IH0sXG4gICAgbm9kZXM6IEtOb2RlLktOb2RlW10sXG4gICAgZWxlbWVudDogSFRNTEVsZW1lbnQsXG4gICAgcGFyZW50PzogU2NvcGUsXG4gICAgc2xvdHM/OiBSZWNvcmQ8c3RyaW5nLCB1bmtub3duPixcbiAgICBicmFuY2ggPSB0aGlzLmJyYW5jaFxuICApOiB2b2lkIHtcbiAgICBsZXQgcmVuZGVyaW5nID0gZmFsc2UsIHBlbmRpbmcgPSBmYWxzZTtcbiAgICBjb25zdCBjcmVhdGVkSW4gPSBwYXJlbnQgJiYgc3luY01vdW50O1xuICAgIGNvbnN0IHJlbmRlciA9IChpbml0aWFsOiBib29sZWFuKSA9PiB1bnRyYWNrZWQoKCkgPT4gdGhpcy5yZW5kZXJJbih0aGlzLmludGVycHJldGVyLnNjb3BlLCBicmFuY2gsICgpID0+IHtcbiAgICAgIGNvbnN0IHNpZ25hbCA9IGluc3RhbmNlLiRhYm9ydENvbnRyb2xsZXI/LnNpZ25hbDtcbiAgICAgIGlmIChzaWduYWw/LmFib3J0ZWQpIHJldHVybjtcbiAgICAgIGlmIChyZW5kZXJpbmcpIHtcbiAgICAgICAgcGVuZGluZyA9IHRydWU7XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cbiAgICAgIHJlbmRlcmluZyA9IHRydWU7XG4gICAgICB0cnkge1xuICAgICAgICBsZXQgcGFzcyA9IDA7XG4gICAgICAgIGRvIHtcbiAgICAgICAgICBpZiAocGFzcyA9PT0gMTAwKSB0aHJvdyBFcnJvcihcIlJlY3Vyc2l2ZSBjb21wb25lbnQgdXBkYXRlIGxpbWl0IGV4Y2VlZGVkXCIpO1xuICAgICAgICAgIGlmICghaW5pdGlhbCB8fCBwYXNzKSB7XG4gICAgICAgICAgICB0aGlzLmRlc3Ryb3koZWxlbWVudCk7XG4gICAgICAgICAgICBpZiAoc2lnbmFsPy5hYm9ydGVkKSByZXR1cm47XG4gICAgICAgICAgICByZXBsYWNlQ2hpbGRyZW4oZWxlbWVudCk7XG4gICAgICAgICAgfVxuICAgICAgICAgIC8vIFJlcXVlc3RzIGZyb20gb25EZXN0cm95IGFyZSBzYXRpc2ZpZWQgYnkgdGhlIHJlbmRlciBhYm91dCB0byBydW4uXG4gICAgICAgICAgcGVuZGluZyA9IGZhbHNlO1xuICAgICAgICAgIGlmIChzbG90cykgaW5zdGFuY2UuJHNsb3RzID0gc2xvdHM7XG4gICAgICAgICAgdGhpcy5pbnRlcnByZXRlci5zY29wZSA9IGluc3RhbmNlU2NvcGUoaW5zdGFuY2UsIHBhcmVudCk7XG4gICAgICAgICAgLy8gQSBzaWJsaW5nIGNhbiByZXF1ZXN0IHJlbmRlcigpIGR1cmluZyBzZXR1cC4gU2hhcmUgaXRzIG1vdW50XG4gICAgICAgICAgLy8gb25seSB3aGlsZSB0aGF0IG9yaWdpbmFsIHJlbmRlciBpcyBzdGlsbCBpbiBwcm9ncmVzcy5cbiAgICAgICAgICBjb25zdCBtb3VudCA9IGNyZWF0ZWRJbiAmJiBjcmVhdGVkSW4gPT09IHN5bmNNb3VudCA/IGNyZWF0ZWRJbiA6IHVuZGVmaW5lZDtcbiAgICAgICAgICBpbk1vdW50KCgpID0+IHRoaXMuY3JlYXRlU2libGluZ3Mobm9kZXMsIGVsZW1lbnQpLCBtb3VudCk7XG4gICAgICAgICAgaWYgKGluaXRpYWwgJiYgIXBhc3MgJiYgIXNpZ25hbD8uYWJvcnRlZCkgb2JzZXJ2ZVJlc3VsdChpbnN0YW5jZS5vbk1vdW50Py4oKSwgaW5zdGFuY2UpO1xuICAgICAgICAgIGlmICghcGVuZGluZyAmJiAhc2lnbmFsPy5hYm9ydGVkICYmIHVwZGF0aW5nICE9PSBpbnN0YW5jZSkgb2JzZXJ2ZVJlc3VsdChpbnN0YW5jZS5vblJlbmRlcj8uKCksIGluc3RhbmNlKTtcbiAgICAgICAgICBwYXNzKys7XG4gICAgICAgIH0gd2hpbGUgKHBlbmRpbmcgJiYgIXNpZ25hbD8uYWJvcnRlZCk7XG4gICAgICB9IGNhdGNoIChlcnJvcikge1xuICAgICAgICBpZiAoKGVsZW1lbnQgYXMgQm91bmROb2RlKS4ka2FzcGVySW5zdGFuY2UgPT09IGluc3RhbmNlKSB7XG4gICAgICAgICAgLy8gVGhlIGNhbGxlciBvd25zIHRoZSBob3N0LiBIb3QgcmVwbGFjZW1lbnQgY2FuIHJldXNlIGl0IGFmdGVyXG4gICAgICAgICAgLy8gYSBmYWlsZWQgZWRpdDsgbWFudWFsIHJlbmRlcigpIGNhbiByZXRyeSB3aXRoIHRoZSBzYW1lIGluc3RhbmNlLlxuICAgICAgICAgIGlmIChpbml0aWFsKSB0aGlzLmRlc3Ryb3lJbnN0YW5jZShlbGVtZW50KTtcbiAgICAgICAgICB0aGlzLmRlc3Ryb3koZWxlbWVudCk7XG4gICAgICAgICAgcmVwbGFjZUNoaWxkcmVuKGVsZW1lbnQpO1xuICAgICAgICB9XG4gICAgICAgIHRocm93IGVycm9yO1xuICAgICAgfSBmaW5hbGx5IHtcbiAgICAgICAgcmVuZGVyaW5nID0gZmFsc2U7XG4gICAgICB9XG4gICAgfSkpO1xuICAgIGluc3RhbmNlLiRyZW5kZXIgPSAoKSA9PiByZW5kZXIoZmFsc2UpO1xuICAgIHJlbmRlcih0cnVlKTtcbiAgfVxuXG4gIHB1YmxpYyByZXNvbHZlTm9kZXModGFnOiBzdHJpbmcpOiBLTm9kZS5LTm9kZVtdIHtcbiAgICBjb25zdCBlbnRyeSA9IHRoaXMucmVnaXN0cnlbdGFnXTtcbiAgICByZXR1cm4gZW50cnkubm9kZXMgPz89IHBhcnNlQ29tcG9uZW50KGVudHJ5LmNvbXBvbmVudCBhcyBDb21wb25lbnRDbGFzcyk7XG4gIH1cblxuICBwcml2YXRlIGJpbmRNZXRob2RzKGVudGl0eTogYW55KTogdm9pZCB7XG4gICAgaWYgKCFlbnRpdHkgfHwgdHlwZW9mIGVudGl0eSAhPT0gXCJvYmplY3RcIikgcmV0dXJuO1xuXG4gICAgbGV0IHByb3RvID0gT2JqZWN0LmdldFByb3RvdHlwZU9mKGVudGl0eSk7XG4gICAgd2hpbGUgKHByb3RvICYmIHByb3RvICE9PSBPYmplY3QucHJvdG90eXBlKSB7XG4gICAgICBmb3IgKGNvbnN0IGtleSBvZiBPYmplY3QuZ2V0T3duUHJvcGVydHlOYW1lcyhwcm90bykpIHtcbiAgICAgICAgaWYgKE9iamVjdC5nZXRPd25Qcm9wZXJ0eURlc2NyaXB0b3IocHJvdG8sIGtleSk/LmdldCkgY29udGludWU7XG4gICAgICAgIGlmIChcbiAgICAgICAgICB0eXBlb2YgZW50aXR5W2tleV0gPT09IFwiZnVuY3Rpb25cIiAmJlxuICAgICAgICAgIGtleSAhPT0gXCJjb25zdHJ1Y3RvclwiICYmXG4gICAgICAgICAgIU9iamVjdC5wcm90b3R5cGUuaGFzT3duUHJvcGVydHkuY2FsbChlbnRpdHksIGtleSlcbiAgICAgICAgKSB7XG4gICAgICAgICAgZW50aXR5W2tleV0gPSBlbnRpdHlba2V5XS5iaW5kKGVudGl0eSk7XG4gICAgICAgIH1cbiAgICAgIH1cbiAgICAgIHByb3RvID0gT2JqZWN0LmdldFByb3RvdHlwZU9mKHByb3RvKTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHNjb3BlZEVmZmVjdChub2RlOiBLTm9kZS5LTm9kZSwgZm46ICgpID0+IHZvaWQpOiAoKSA9PiB2b2lkIHtcbiAgICByZXR1cm4gZWZmZWN0KHRoaXMuc2NvcGVkUmVmcmVzaChmbiwgbm9kZSkpO1xuICB9XG5cbiAgLy8gQm90aCBkaXJlY3Qga2V5ZWQgcmVmcmVzaGVzIGFuZCBlZmZlY3RzIHJ1biBpbiB0aGVpciBjYXB0dXJlZCBzY29wZS5cbiAgLy8gQSBzeW5jaHJvbm91cyBmYWlsdXJlIGR1cmluZyBlZmZlY3Qgc2V0dXAgbXVzdCByb2xsIGJhY2sgdGhlIG1vdW50LlxuICBwcml2YXRlIHNjb3BlZFJlZnJlc2goZm46ICgpID0+IHZvaWQsIG5vZGU/OiBLTm9kZS5LTm9kZSk6ICgpID0+IHZvaWQge1xuICAgIGNvbnN0IHNjb3BlID0gdGhpcy5pbnRlcnByZXRlci5zY29wZTtcbiAgICBjb25zdCBtb3VudCA9IHN5bmNNb3VudDtcbiAgICBjb25zdCBicmFuY2ggPSB0aGlzLmJyYW5jaDtcbiAgICBjb25zdCByZWZyZXNoID0gKCk6IHZvaWQgPT4ge1xuICAgICAgLy8gQSBob29rIGluIGFub3RoZXIgbW91bnQgbWF5IHdyaXRlIG9uZSBvZiBvdXIgc2lnbmFscy4gUHJlc2VydmVcbiAgICAgIC8vIHRoaXMgYmluZGluZydzIHF1ZXVlZCB1cGRhdGUgb3JkZXIgYW5kIGl0cyBvd24gZXJyb3IgaGFuZGxpbmcuXG4gICAgICBpZiAoc3luY01vdW50ICYmIHN5bmNNb3VudCAhPT0gbW91bnQpIHJldHVybiBpbk1vdW50KHJlZnJlc2gsIG51bGwpO1xuICAgICAgaWYgKG5vZGUgJiYgYnJhbmNoPy5ib3VuZGFyeS5ibG9ja2VyKSByZXR1cm4gcmV0YWluRGVwZW5kZW5jaWVzKCk7XG4gICAgICB0cnkge1xuICAgICAgICB0aGlzLnJlbmRlckluKHNjb3BlLCBicmFuY2gsIGZuKTtcbiAgICAgIH0gY2F0Y2ggKGNhdXNlKSB7XG4gICAgICAgIGNvbnN0IGluc3RhbmNlID0gc2NvcGUuZ2V0KFwiJGluc3RhbmNlXCIpO1xuICAgICAgICBjb25zdCBlcnJvciA9IG5vZGUgPyBiaW5kaW5nRXJyb3IoY2F1c2UsIGluc3RhbmNlLCBub2RlLCB0aGlzLm1vZGUpIDogY2F1c2U7XG4gICAgICAgIGlmIChub2RlICYmIHN5bmNNb3VudCkgdGhyb3cgZXJyb3I7XG4gICAgICAgIGJpbmRpbmdGYWlsZWQoY2F1c2UpO1xuICAgICAgICB1bnRyYWNrZWQoKCkgPT4gaGFuZGxlRXJyb3IoZXJyb3IsIFwicmVuZGVyXCIsIGluc3RhbmNlKSk7XG4gICAgICB9XG4gICAgfTtcbiAgICByZXR1cm4gcmVmcmVzaDtcbiAgfVxuXG4gIHB1YmxpYyB0cmFuc3BpbGUoXG4gICAgbm9kZXM6IEtOb2RlLktOb2RlW10sXG4gICAgZW50aXR5OiBhbnksXG4gICAgY29udGFpbmVyOiBFbGVtZW50XG4gICk6IE5vZGUge1xuICAgIGNvbnN0IG1vdW50ID0gY2xhaW0oY29udGFpbmVyKTtcbiAgICB0aGlzLmRlc3Ryb3koY29udGFpbmVyKTtcbiAgICBpZiAobW91bnRzLmdldChjb250YWluZXIpICE9PSBtb3VudCkgcmV0dXJuIGNvbnRhaW5lcjtcbiAgICByZXBsYWNlQ2hpbGRyZW4oY29udGFpbmVyKTtcbiAgICB0aGlzLmJpbmRNZXRob2RzKGVudGl0eSk7XG4gICAgY29uc3Qgc2NvcGUgPSBpbnN0YW5jZVNjb3BlKGVudGl0eSk7XG4gICAgdHJ5IHtcbiAgICAgIHRoaXMucmVuZGVySW4oc2NvcGUsIHVuZGVmaW5lZCwgKCkgPT4gaW5Nb3VudCgoKSA9PiB0aGlzLmNyZWF0ZVNpYmxpbmdzKG5vZGVzLCBjb250YWluZXIsIG1vdW50KSwgbW91bnQpKTtcbiAgICAgIHJldHVybiBjb250YWluZXI7XG4gICAgfSBjYXRjaCAoZXJyb3IpIHtcbiAgICAgIGlmIChtb3VudHMuZ2V0KGNvbnRhaW5lcikgPT09IG1vdW50KSB0aGlzLmRlc3Ryb3koY29udGFpbmVyKTtcbiAgICAgIGlmIChtb3VudHMuZ2V0KGNvbnRhaW5lcikgPT09IG1vdW50KSByZXBsYWNlQ2hpbGRyZW4oY29udGFpbmVyKTtcbiAgICAgIHRocm93IGVycm9yO1xuICAgIH1cbiAgfVxuXG4gIC8vIEtlZXAgdGhlIHB1YmxpYyBET00gdmlzaXRvciBzaWduYXR1cmVzLiBJbnRlcm5hbCB2aXNpdHMgY2FuIGFsc29cbiAgLy8gdGFyZ2V0IHRoZSBjb21tZW50IHJhbmdlIG9mIGEgc3RydWN0dXJhbCBkaXJlY3RpdmUuXG4gIHB1YmxpYyB2aXNpdEVsZW1lbnRLTm9kZShub2RlOiBLTm9kZS5FbGVtZW50LCBwYXJlbnQ/OiBOb2RlKTogdm9pZDtcbiAgcHVibGljIHZpc2l0RWxlbWVudEtOb2RlKG5vZGU6IEtOb2RlLkVsZW1lbnQsIHBhcmVudD86IFJlbmRlclBhcmVudCk6IHZvaWQge1xuICAgIHRoaXMuY3JlYXRlRWxlbWVudChub2RlLCBwYXJlbnQpO1xuICB9XG5cbiAgcHVibGljIHZpc2l0VGV4dEtOb2RlKG5vZGU6IEtOb2RlLlRleHQsIHBhcmVudD86IE5vZGUpOiB2b2lkO1xuICBwdWJsaWMgdmlzaXRUZXh0S05vZGUobm9kZTogS05vZGUuVGV4dCwgcGFyZW50PzogUmVuZGVyUGFyZW50KTogdm9pZCB7XG4gICAgY29uc3QgZHluYW1pYyA9IG5vZGUudmFsdWUuaW5jbHVkZXMoXCJ7e1wiKTtcbiAgICBjb25zdCB0ZXh0ID0gZG9jdW1lbnQuY3JlYXRlVGV4dE5vZGUoZHluYW1pYyA/IFwiXCIgOiBub2RlLnZhbHVlKTtcbiAgICBpZiAoIWluc2VydChwYXJlbnQsIHRleHQpIHx8ICFkeW5hbWljKSByZXR1cm47XG4gICAgY29uc3QgYm91bmRhcnkgPSB0aGlzLmJyYW5jaD8uYm91bmRhcnk7XG4gICAgY29uc3Qgc3RvcCA9IHRoaXMuc2NvcGVkRWZmZWN0KG5vZGUsICgpID0+IHtcbiAgICAgIGNvbnN0IG5ld1ZhbHVlID0gdGhpcy5pbnRlcnByZXRlci5yZW5kZXIobm9kZS52YWx1ZSk7XG4gICAgICBjb25zdCBpbnN0YW5jZSA9IHRoaXMuaW50ZXJwcmV0ZXIuc2NvcGUuZ2V0KFwiJGluc3RhbmNlXCIpO1xuICAgICAgcXVldWVVcGRhdGUoaW5zdGFuY2UsICgpID0+IHtcbiAgICAgICAgaWYgKCFkaXNwb3NlZCh0ZXh0KSAmJiAhYm91bmRhcnk/LmJsb2NrZXIgJiYgdGV4dC5kYXRhICE9PSBuZXdWYWx1ZSkge1xuICAgICAgICAgIHRleHQuZGF0YSA9IG5ld1ZhbHVlO1xuICAgICAgICAgIG9wdGlvbnNDaGFuZ2VkKHRleHQucGFyZW50Tm9kZSwgaW5zdGFuY2UpO1xuICAgICAgICB9XG4gICAgICB9LCB0ZXh0KTtcbiAgICB9KTtcbiAgICB0cmFja0VmZmVjdCh0ZXh0LCBzdG9wKTtcbiAgfVxuXG4gIHB1YmxpYyB2aXNpdEF0dHJpYnV0ZUtOb2RlKG5vZGU6IEtOb2RlLkF0dHJpYnV0ZSwgcGFyZW50PzogTm9kZSk6IHZvaWQge1xuICAgIGlmICghcGFyZW50KSByZXR1cm47XG4gICAgY29uc3QgZWxlbWVudCA9IHBhcmVudCBhcyBFbGVtZW50O1xuICAgIGlmICghbm9kZS52YWx1ZS5pbmNsdWRlcyhcInt7XCIpKSB7XG4gICAgICBlbGVtZW50LnNldEF0dHJpYnV0ZShub2RlLm5hbWUsIG5vZGUudmFsdWUpO1xuICAgICAgcmV0dXJuO1xuICAgIH1cbiAgICAvLyBBdHRyaWJ1dGVzIGNhbiBiZSByZXBsYWNlZCBpbmRlcGVuZGVudGx5IG9mIHRoZWlyIGVsZW1lbnQuXG4gICAgdHJhY2tFZmZlY3QoZWxlbWVudCwgdGhpcy5zY29wZWRFZmZlY3Qobm9kZSwgKCkgPT4ge1xuICAgICAgRWxlbWVudC5wcm90b3R5cGUuc2V0QXR0cmlidXRlLmNhbGwoZWxlbWVudCwgbm9kZS5uYW1lLCB0aGlzLmludGVycHJldGVyLnJlbmRlcihub2RlLnZhbHVlKSk7XG4gICAgICBpZiAobm9kZS5uYW1lID09PSBcInZhbHVlXCIpIHZhbHVlQ2hhbmdlZChlbGVtZW50LCB0aGlzLmludGVycHJldGVyLnNjb3BlLmdldChcIiRpbnN0YW5jZVwiKSk7XG4gICAgfSkpO1xuICB9XG5cbiAgcHVibGljIHZpc2l0Q29tbWVudEtOb2RlKF9ub2RlOiBLTm9kZS5Db21tZW50LCBfcGFyZW50PzogTm9kZSk6IHZvaWQge1xuICAgIC8vIHRlbXBsYXRlIGNvbW1lbnRzIGFyZSBzdHJpcHBlZCBmcm9tIERPTSBvdXRwdXRcbiAgfVxuXG4gIC8vIFNsb3QgY29udGVudHMgaGF2ZSB0aGUgY2FsbGVyJ3MgbGV4aWNhbCBzY29wZSBidXQgYmVsb25nIHRvIHRoZSBicmFuY2hcbiAgLy8gdGhhdCByZW5kZXJlZCB0aGVtLiBDYXJyeSBib3RoIHRocm91Z2ggbmVzdGVkIHN0cnVjdHVyYWwgdXBkYXRlcy5cbiAgcHJpdmF0ZSByZW5kZXJJbjxUPihzY29wZTogU2NvcGUsIGJyYW5jaDogUmV1c2VPd25lciB8IHVuZGVmaW5lZCwgcmVuZGVyOiAoKSA9PiBUKTogVCB7XG4gICAgY29uc3QgcHJldmlvdXMgPSB0aGlzLmludGVycHJldGVyLnNjb3BlO1xuICAgIGNvbnN0IGVuY2xvc2luZyA9IHRoaXMuYnJhbmNoO1xuICAgIHRoaXMuaW50ZXJwcmV0ZXIuc2NvcGUgPSBzY29wZTtcbiAgICB0aGlzLmJyYW5jaCA9IGJyYW5jaDtcbiAgICB0cnkge1xuICAgICAgcmV0dXJuIHJlbmRlcigpO1xuICAgIH0gZmluYWxseSB7XG4gICAgICB0aGlzLmJyYW5jaCA9IGVuY2xvc2luZztcbiAgICAgIHRoaXMuaW50ZXJwcmV0ZXIuc2NvcGUgPSBwcmV2aW91cztcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIGRvSWYoZXhwcmVzc2lvbnM6IElmRWxzZU5vZGVbXSwgcGFyZW50OiBSZW5kZXJQYXJlbnQpOiB2b2lkIHtcbiAgICBjb25zdCBib3VuZGFyeSA9IG5ldyBCb3VuZGFyeShwYXJlbnQsIFwiaWZcIiwgdGhpcy5icmFuY2g/LmJvdW5kYXJ5LCB0aGlzLmludGVycHJldGVyLnNjb3BlLmdldChcIiRpbnN0YW5jZVwiKSk7XG4gICAgbGV0IGFjdGl2ZTogQnJhbmNoIHwgdW5kZWZpbmVkO1xuXG4gICAgYm91bmRhcnkudHJhY2sodGhpcy5zY29wZWRFZmZlY3QoZXhwcmVzc2lvbnNbMF1bMV0sICgpID0+IHtcbiAgICAgIGNvbnN0IHBhcmVudCA9IG5ldyBTY29wZSh0aGlzLmludGVycHJldGVyLnNjb3BlKTtcbiAgICAgIGxldCBzY29wZSA9IHBhcmVudDtcbiAgICAgIGxldCBtYXRjaDogSWZFbHNlTm9kZSB8IHVuZGVmaW5lZDtcbiAgICAgIGxldCBzb3VyY2U6IEtOb2RlLkF0dHJpYnV0ZTtcbiAgICAgIHRyeSB7XG4gICAgICAgIC8vIEFsdGVybmF0ZSBkZWNsYXJhdGlvbnMgYXJlIGxvY2FsIHRvIHRoZWlyIG93biBjb25kaXRpb24gYW5kIGJvZHkuXG4gICAgICAgIG1hdGNoID0gZXhwcmVzc2lvbnMuZmluZCgoWywgYXR0ciwgbG9jYWxdKSA9PiB7XG4gICAgICAgICAgc2NvcGUgPSBsb2NhbCA/IG5ldyBMb2NhbFNjb3BlKHBhcmVudCkgOiBwYXJlbnQ7XG4gICAgICAgICAgaWYgKGxvY2FsKSB7XG4gICAgICAgICAgICBzb3VyY2UgPSBsb2NhbDtcbiAgICAgICAgICAgIHRoaXMuaW50ZXJwcmV0ZXIuZXhlY3V0ZShsb2NhbC52YWx1ZSwgc2NvcGUpO1xuICAgICAgICAgIH1cbiAgICAgICAgICBzb3VyY2UgPSBhdHRyO1xuICAgICAgICAgIHJldHVybiBhdHRyLm5hbWUgPT09IFwiQGVsc2VcIiB8fCB0aGlzLmludGVycHJldGVyLmV4ZWN1dGUoYXR0ci52YWx1ZSwgc2NvcGUpO1xuICAgICAgICB9KTtcbiAgICAgIH0gY2F0Y2ggKGVycm9yKSB7XG4gICAgICAgIC8vIEEgZmFpbGVkIGJyYW5jaCBtdXN0IG5vdCBsZWF2ZSBjb250cm9scyBib3VuZCB0byBhIHByZXZpb3VzIGl0ZW0uXG4gICAgICAgIHF1ZXVlU3RydWN0dXJlKGJvdW5kYXJ5LCAoKSA9PiB7XG4gICAgICAgICAgYWN0aXZlID0gdW5kZWZpbmVkO1xuICAgICAgICAgIGJvdW5kYXJ5LmNsZWFyKCk7XG4gICAgICAgIH0pO1xuICAgICAgICBiaW5kaW5nRmFpbGVkKGVycm9yKTtcbiAgICAgICAgdGhyb3cgYmluZGluZ0Vycm9yKGVycm9yLCBib3VuZGFyeS5vd25lciwgc291cmNlLCB0aGlzLm1vZGUpO1xuICAgICAgfVxuICAgICAgcXVldWVTdHJ1Y3R1cmUoYm91bmRhcnksICgpID0+IHtcbiAgICAgICAgY29uc3QgZmlyc3QgPSBib3VuZGFyeS5zdGFydC5uZXh0U2libGluZztcbiAgICAgICAgaWYgKGFjdGl2ZSAmJiBhY3RpdmUubWF0Y2ggPT09IG1hdGNoICYmICFhY3RpdmUuZmFpbGVkKSB7XG4gICAgICAgICAgLy8gUmVmcmVzaCBjb25kaXRpb24gYXNzaWdubWVudHMgd2l0aG91dCBsb3NpbmcgdGhlIG1vdW50ZWQgcmVmZXJlbmNlLlxuICAgICAgICAgIHNjb3BlLnNldChcIiRyZWZcIiwgYWN0aXZlLnNjb3BlLnZhbHVlcy4kcmVmKTtcbiAgICAgICAgICBhY3RpdmUuc2NvcGUucGFyZW50ID0gc2NvcGUucGFyZW50O1xuICAgICAgICAgIGFjdGl2ZS5zY29wZS5pbml0KHNjb3BlLnZhbHVlcyk7XG4gICAgICAgICAgcmVmcmVzaENoaWxkcmVuKGZpcnN0LCBib3VuZGFyeS5lbmQpO1xuICAgICAgICAgIHJldHVybjtcbiAgICAgICAgfVxuICAgICAgICBhY3RpdmUgPSB1bmRlZmluZWQ7XG4gICAgICAgIGJvdW5kYXJ5LmNsZWFyKCk7XG4gICAgICAgIGlmICghbWF0Y2ggfHwgYm91bmRhcnkuZGlzcG9zZWQpIHJldHVybjtcbiAgICAgICAgY29uc3QgYnJhbmNoID0geyBtYXRjaDogbWF0Y2gsIHNjb3BlOiBzY29wZSwgYm91bmRhcnk6IGJvdW5kYXJ5IH07XG4gICAgICAgIHRyeSB7XG4gICAgICAgICAgdGhpcy5yZW5kZXJJbihzY29wZSwgYnJhbmNoLCAoKSA9PiBtYXRjaFswXS5hY2NlcHQodGhpcywgYm91bmRhcnkpKTtcbiAgICAgICAgICBpZiAoc2NvcGUua2V5ZWQpIGFjdGl2ZSA9IGJyYW5jaDtcbiAgICAgICAgfSBjYXRjaCAoZXJyb3IpIHtcbiAgICAgICAgICAvLyBBIGZyYWdtZW50IG1heSBhbHJlYWR5IGhhdmUgbW91bnRlZCBzaWJsaW5ncyBiZWZvcmUgYSBjaGlsZCBmYWlsZWQuXG4gICAgICAgICAgYm91bmRhcnkuY2xlYXIoKTtcbiAgICAgICAgICB0aHJvdyBlcnJvcjtcbiAgICAgICAgfVxuICAgICAgfSk7XG4gICAgfSkpO1xuICB9XG5cbiAgcHJpdmF0ZSBkb0VhY2goZWFjaDogS05vZGUuQXR0cmlidXRlLCBub2RlOiBLTm9kZS5FbGVtZW50LCBwYXJlbnQ6IFJlbmRlclBhcmVudCkge1xuICAgIGNvbnN0IGtleUF0dHIgPSBiaW5kaW5ncyhub2RlKS5kaXJlY3RpdmVzW1wiQGtleVwiXTtcbiAgICBjb25zdCBvcmlnaW5hbFNjb3BlID0gdGhpcy5pbnRlcnByZXRlci5zY29wZTtcbiAgICBjb25zdCBib3VuZGFyeSA9IG5ldyBCb3VuZGFyeShwYXJlbnQsIFwiZWFjaFwiLCB0aGlzLmJyYW5jaD8uYm91bmRhcnksIG9yaWdpbmFsU2NvcGUuZ2V0KFwiJGluc3RhbmNlXCIpKTtcbiAgICBjb25zdCBtb3VudGVkID0ga2V5QXR0ciAmJiBuZXcgTWFwPHVua25vd24sIFJvdz4oKTtcblxuICAgIGNvbnN0IGJyYW5jaCA9IHsgYm91bmRhcnk6IGJvdW5kYXJ5IH07XG4gICAgY29uc3QgcmVuZGVyID0gKHNjb3BlOiBTY29wZSwgdGFyZ2V0OiBCb3VuZGFyeSwgb3duZXIgPSBicmFuY2gpID0+XG4gICAgICB0aGlzLnJlbmRlckluKHNjb3BlLCBvd25lciwgKCkgPT4gdGhpcy5jcmVhdGVFbGVtZW50KG5vZGUsIHRhcmdldCkpO1xuXG4gICAgYm91bmRhcnkudHJhY2sodGhpcy5zY29wZWRFZmZlY3QoZWFjaCwgKCkgPT4ge1xuICAgICAgbGV0IHRhc2s6ICgpID0+IHZvaWQ7XG4gICAgICB0cnkge1xuICAgICAgICBjb25zdCBbbmFtZSwgaW5kZXhLZXksIGl0ZXJhYmxlXSA9IHRoaXMuaW50ZXJwcmV0ZXIuZXhlY3V0ZShlYWNoLnZhbHVlLCBvcmlnaW5hbFNjb3BlLCB0cnVlKTtcbiAgICAgICAgbGV0IGluZGV4ID0gMDtcbiAgICAgICAgY29uc3Qgcm93U2NvcGUgPSAoaXRlbTogdW5rbm93bikgPT4ge1xuICAgICAgICAgIGNvbnN0IHNjb3BlID0gbmV3IExvY2FsU2NvcGUob3JpZ2luYWxTY29wZSwgeyBbbmFtZV06IGl0ZW0gfSwgISFrZXlBdHRyKTtcbiAgICAgICAgICBpZiAoaW5kZXhLZXkpIHNjb3BlLnNldChpbmRleEtleSwgaW5kZXgrKyk7XG4gICAgICAgICAgcmV0dXJuIHNjb3BlO1xuICAgICAgICB9O1xuXG4gICAgICAgIC8vIEV2YWx1YXRlIGtleXMgd2hpbGUgdGhlIGxvb3AgZWZmZWN0IGlzIGFjdGl2ZSBzbyBzaWduYWwgcmVhZHMgYXJlIHRyYWNrZWQuXG4gICAgICAgIGlmIChrZXlBdHRyKSB7XG4gICAgICAgICAgY29uc3QgcGVuZGluZyA9IG5ldyBNYXA8dW5rbm93biwgU2NvcGU+KCk7XG4gICAgICAgICAgZm9yIChjb25zdCBpdGVtIG9mIGl0ZXJhYmxlKSB7XG4gICAgICAgICAgICBjb25zdCBzY29wZSA9IHJvd1Njb3BlKGl0ZW0pO1xuICAgICAgICAgICAgY29uc3Qga2V5ID0gdGhpcy5pbnRlcnByZXRlci5leGVjdXRlKGtleUF0dHIudmFsdWUsIHNjb3BlKTtcbiAgICAgICAgICAgIGlmICh0aGlzLm1vZGUgPT09IFwiZGV2ZWxvcG1lbnRcIiAmJiBwZW5kaW5nLmhhcyhrZXkpKSB7XG4gICAgICAgICAgICAgIGNvbnNvbGUud2FybihgW0thc3Blcl0gRHVwbGljYXRlIGtleSBkZXRlY3RlZCBpbiBAZWFjaDogXCIke2tleX1cIi4gVXNlIHVuaXF1ZSBrZXlzLmApO1xuICAgICAgICAgICAgfVxuICAgICAgICAgICAgcGVuZGluZy5zZXQoa2V5LCBzY29wZSk7XG4gICAgICAgICAgfVxuICAgICAgICAgIHRhc2sgPSAoKSA9PiByZWNvbmNpbGUoYm91bmRhcnksIG1vdW50ZWQsIHBlbmRpbmcsIG5vZGUubmFtZSA9PT0gXCJ2b2lkXCIgfHwgbm9kZS5uYW1lID09PSBcInNsb3RcIiwgcmVuZGVyKTtcbiAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICB0YXNrID0gKCkgPT4ge1xuICAgICAgICAgICAgYm91bmRhcnkuY2xlYXIoKTtcbiAgICAgICAgICAgIGZvciAoY29uc3QgaXRlbSBvZiBpdGVyYWJsZSkge1xuICAgICAgICAgICAgICBpZiAoYm91bmRhcnkuZGlzcG9zZWQpIGJyZWFrO1xuICAgICAgICAgICAgICByZW5kZXIocm93U2NvcGUoaXRlbSksIGJvdW5kYXJ5KTtcbiAgICAgICAgICAgIH1cbiAgICAgICAgICB9O1xuICAgICAgICB9XG4gICAgICB9IGNhdGNoIChlcnJvcikge1xuICAgICAgICBxdWV1ZVN0cnVjdHVyZShib3VuZGFyeSwgKCkgPT4ge1xuICAgICAgICAgIG1vdW50ZWQ/LmNsZWFyKCk7XG4gICAgICAgICAgYm91bmRhcnkuY2xlYXIoKTtcbiAgICAgICAgfSk7XG4gICAgICAgIHRocm93IGVycm9yO1xuICAgICAgfVxuICAgICAgcXVldWVTdHJ1Y3R1cmUoYm91bmRhcnksIHRhc2spO1xuICAgIH0pKTtcbiAgfVxuXG4gIHByaXZhdGUgY3JlYXRlU2libGluZ3Mobm9kZXM6IEtOb2RlLktOb2RlPFJlbmRlclBhcmVudD5bXSwgcGFyZW50PzogUmVuZGVyUGFyZW50LCBtb3VudCA9IG1vdW50cy5nZXQocGFyZW50KSk6IHZvaWQge1xuICAgIGxldCBjdXJyZW50ID0gMDtcbiAgICBjb25zdCBpbml0aWFsU2NvcGUgPSB0aGlzLmludGVycHJldGVyLnNjb3BlO1xuXG4gICAgY29uc3Qgb3duZXIgPSBpbml0aWFsU2NvcGUuZ2V0KFwiJGluc3RhbmNlXCIpPy4kYWJvcnRDb250cm9sbGVyPy5zaWduYWw7XG4gICAgd2hpbGUgKGN1cnJlbnQgPCBub2Rlcy5sZW5ndGggJiYgIW93bmVyPy5hYm9ydGVkKSB7XG4gICAgICBpZiAoZGlzcG9zZWQocGFyZW50KSB8fCAobW91bnQgJiYgbW91bnRzLmdldChwYXJlbnQpICE9PSBtb3VudCkpIGJyZWFrO1xuICAgICAgY29uc3Qgbm9kZSA9IG5vZGVzW2N1cnJlbnQrK107XG4gICAgICBpZiAobm9kZS50eXBlID09PSBcImVsZW1lbnRcIikge1xuICAgICAgICBjb25zdCBlbCA9IG5vZGUgYXMgS05vZGUuRWxlbWVudDtcblxuICAgICAgICAvLyAxLiBQcm9jZXNzIEBsZXQgKGxlYWtzIHRvIHNpYmxpbmdzIGFuZCBhdmFpbGFibGUgdG8gb3RoZXIgZGlyZWN0aXZlcyBvbiB0aGlzIG5vZGUpXG4gICAgICAgIGNvbnN0IGRpcmVjdGl2ZXMgPSBiaW5kaW5ncyhlbCkuZGlyZWN0aXZlcztcbiAgICAgICAgY29uc3QgJGxldCA9IGRpcmVjdGl2ZXNbXCJAbGV0XCJdO1xuICAgICAgICBpZiAoJGxldCkge1xuICAgICAgICAgIGNvbnN0IHNjb3BlID0gdGhpcy5pbnRlcnByZXRlci5zY29wZSA9IG5ldyBMb2NhbFNjb3BlKHRoaXMuaW50ZXJwcmV0ZXIuc2NvcGUpO1xuICAgICAgICAgIGlmIChpbml0aWFsU2NvcGUua2V5ZWQpIHtcbiAgICAgICAgICAgIC8vIEEgZGVjbGFyYXRpb24gY2FuIHByZWNlZGUgYSBmcmFnbWVudCBvciBhbiBlbXB0eSBjb25kaXRpb25hbC5cbiAgICAgICAgICAgIC8vIEtlZXAgaXRzIHJlZnJlc2ggaW4gZG9jdW1lbnQgb3JkZXIgYmVmb3JlIGFueSBkZXBlbmRlbnQgYmluZGluZy5cbiAgICAgICAgICAgIGNvbnN0IG1hcmtlcjogQm91bmROb2RlID0gZG9jdW1lbnQuY3JlYXRlQ29tbWVudChcImxldFwiKTtcbiAgICAgICAgICAgIG1hcmtlci4ka2FzcGVyUmVmcmVzaCA9IHRoaXMuc2NvcGVkUmVmcmVzaCgoKSA9PiB7XG4gICAgICAgICAgICAgIGNvbnN0IG9sZCA9IHNjb3BlLnZhbHVlcztcbiAgICAgICAgICAgICAgc2NvcGUuaW5pdCgpO1xuICAgICAgICAgICAgICB0cnkgeyB0aGlzLmludGVycHJldGVyLmV4ZWN1dGUoJGxldC52YWx1ZSk7IH1cbiAgICAgICAgICAgICAgZmluYWxseSB7XG4gICAgICAgICAgICAgICAgLy8gQSBmYWlsZWQgaW5pdGlhbGl6ZXIgbXVzdCBub3QgZXhwb3NlIGEgc2FtZS1uYW1lZCBwYXJlbnRcbiAgICAgICAgICAgICAgICAvLyBiaW5kaW5nIHRvIGFuIGlucHV0LiBQcmVzZXJ2ZSB0aGUgZWxlbWVudCdzIG93biByZWZlcmVuY2UuXG4gICAgICAgICAgICAgICAgZm9yIChjb25zdCBrZXkgb2YgT2JqZWN0LmtleXMob2xkKSkge1xuICAgICAgICAgICAgICAgICAgaWYgKCEoa2V5IGluIHNjb3BlLnZhbHVlcykpIHNjb3BlLnNldChrZXksIGtleSA9PT0gXCIkcmVmXCIgPyBvbGRba2V5XSA6IHVuZGVmaW5lZCk7XG4gICAgICAgICAgICAgICAgfVxuICAgICAgICAgICAgICB9XG4gICAgICAgICAgICB9KTtcbiAgICAgICAgICAgIGlmICghaW5zZXJ0KHBhcmVudCwgbWFya2VyLCBtb3VudCkpIGJyZWFrO1xuICAgICAgICAgICAgdW50cmFja2VkKCgpID0+IHRoaXMuaW50ZXJwcmV0ZXIuZXhlY3V0ZSgkbGV0LnZhbHVlKSk7XG4gICAgICAgICAgfSBlbHNlIHRoaXMuaW50ZXJwcmV0ZXIuZXhlY3V0ZSgkbGV0LnZhbHVlKTtcbiAgICAgICAgfVxuXG4gICAgICAgIC8vIDIuIFZhbGlkYXRpb246IFN0cnVjdHVyYWwgZGlyZWN0aXZlcyBhcmUgbXV0dWFsbHkgZXhjbHVzaXZlXG4gICAgICAgIGNvbnN0IGlmQXR0ciA9IGRpcmVjdGl2ZXNbXCJAaWZcIl07XG4gICAgICAgIGNvbnN0IGVsc2VpZkF0dHIgPSBkaXJlY3RpdmVzW1wiQGVsc2VpZlwiXTtcbiAgICAgICAgY29uc3QgZWxzZUF0dHIgPSBkaXJlY3RpdmVzW1wiQGVsc2VcIl07XG4gICAgICAgIGNvbnN0ICRlYWNoID0gZGlyZWN0aXZlc1tcIkBlYWNoXCJdO1xuXG4gICAgICAgIGlmICh0aGlzLm1vZGUgPT09IFwiZGV2ZWxvcG1lbnRcIikge1xuICAgICAgICAgIGNvbnN0IHN0cnVjdHVyYWxDb3VudCA9IFtpZkF0dHIsIGVsc2VpZkF0dHIsIGVsc2VBdHRyLCAkZWFjaF0uZmlsdGVyKGEgPT4gYSkubGVuZ3RoO1xuICAgICAgICAgIGlmIChzdHJ1Y3R1cmFsQ291bnQgPiAxKSB7XG4gICAgICAgICAgICB0aGlzLmVycm9yKEtFcnJvckNvZGUuTVVMVElQTEVfU1RSVUNUVVJBTF9ESVJFQ1RJVkVTLCB7fSwgZWwubmFtZSk7XG4gICAgICAgICAgfVxuICAgICAgICB9XG5cbiAgICAgICAgLy8gMy4gUHJvY2VzcyBzdHJ1Y3R1cmFsIGRpcmVjdGl2ZXMgKG9uZSB3aWxsIG1hdGNoIGFuZCBjb250aW51ZSlcbiAgICAgICAgaWYgKCRlYWNoKSB7XG4gICAgICAgICAgdGhpcy5kb0VhY2goJGVhY2gsIGVsLCBwYXJlbnQhKTtcbiAgICAgICAgICBjb250aW51ZTtcbiAgICAgICAgfVxuXG4gICAgICAgIGlmIChpZkF0dHIpIHtcbiAgICAgICAgICBjb25zdCBleHByZXNzaW9uczogSWZFbHNlTm9kZVtdID0gW1tlbCwgaWZBdHRyXV07XG5cbiAgICAgICAgICB3aGlsZSAoY3VycmVudCA8IG5vZGVzLmxlbmd0aCkge1xuICAgICAgICAgICAgY29uc3QgbmV4dCA9IG5vZGVzW2N1cnJlbnRdO1xuICAgICAgICAgICAgaWYgKG5leHQudHlwZSAhPT0gXCJlbGVtZW50XCIpIGJyZWFrO1xuICAgICAgICAgICAgY29uc3QgYXR0cnMgPSBiaW5kaW5ncyhuZXh0IGFzIEtOb2RlLkVsZW1lbnQpLmRpcmVjdGl2ZXM7XG4gICAgICAgICAgICBjb25zdCBhdHRyID0gYXR0cnNbXCJAZWxzZWlmXCJdID8/IGF0dHJzW1wiQGVsc2VcIl07XG4gICAgICAgICAgICBpZiAoYXR0cikge1xuICAgICAgICAgICAgICBleHByZXNzaW9ucy5wdXNoKFtuZXh0IGFzIEtOb2RlLkVsZW1lbnQsIGF0dHIsIGF0dHJzW1wiQGxldFwiXV0pO1xuICAgICAgICAgICAgICBjdXJyZW50ICs9IDE7XG4gICAgICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgICAgICBicmVhaztcbiAgICAgICAgICAgIH1cbiAgICAgICAgICB9XG5cbiAgICAgICAgICB0aGlzLmRvSWYoZXhwcmVzc2lvbnMsIHBhcmVudCEpO1xuICAgICAgICAgIGNvbnRpbnVlO1xuICAgICAgICB9XG4gICAgICAgIGNvbnN0IG1pc3BsYWNlZCA9IGVsc2VpZkF0dHIgPz8gZWxzZUF0dHI7XG4gICAgICAgIGlmIChtaXNwbGFjZWQpIHtcbiAgICAgICAgICB0aGlzLmVycm9yKEtFcnJvckNvZGUuTUlTUExBQ0VEX0NPTkRJVElPTkFMLCB7IG5hbWU6IG1pc3BsYWNlZC5uYW1lLnNsaWNlKDEpIH0sIGVsLm5hbWUpO1xuICAgICAgICB9XG4gICAgICB9XG4gICAgICBub2RlLmFjY2VwdCh0aGlzLCBwYXJlbnQpO1xuICAgIH1cblxuICAgIHRoaXMuaW50ZXJwcmV0ZXIuc2NvcGUgPSBpbml0aWFsU2NvcGU7XG4gIH1cblxuICBwcml2YXRlIGNyZWF0ZUluc3RhbmNlKENsYXNzOiBDb21wb25lbnRDbGFzcywgaG9zdDogTm9kZSwgYXJnczogUmVjb3JkPHN0cmluZywgdW5rbm93bj4pIHtcbiAgICAvLyBGaWVsZCBpbml0aWFsaXplcnMgY2FuIHN1YnNjcmliZSBiZWZvcmUgdGhlIGNvbnN0cnVjdG9yIHJldHVybnMuXG4gICAgY29uc3Qgb3duZXIgPSBuZXcgQWJvcnRDb250cm9sbGVyKCk7XG4gICAgdHJ5IHtcbiAgICAgIGNvbnN0IGluc3RhbmNlID0gdW50cmFja2VkKCgpID0+IG5ldyBDbGFzcyh7XG4gICAgICAgIGFyZ3M6IGFyZ3MsIHJlZjogaG9zdCwgdHJhbnNwaWxlcjogdGhpcywgJGFib3J0Q29udHJvbGxlcjogb3duZXIsXG4gICAgICB9KSk7XG4gICAgICB0aGlzLmJpbmRNZXRob2RzKGluc3RhbmNlKTtcbiAgICAgIChob3N0IGFzIEJvdW5kTm9kZSkuJGthc3Blckluc3RhbmNlID0gaW5zdGFuY2U7XG4gICAgICBpZiAoKGhvc3QgYXMgQm91bmROb2RlKS4ka2FzcGVyRWZmZWN0cyA9PT0gbnVsbCkgZGVzdHJveUluc3RhbmNlKGhvc3QpO1xuICAgICAgcmV0dXJuIGluc3RhbmNlO1xuICAgIH0gY2F0Y2ggKGVycm9yKSB7XG4gICAgICBhYm9ydE93bmVyKG93bmVyKTtcbiAgICAgIHRocm93IGVycm9yO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgY3JlYXRlRWxlbWVudChub2RlOiBLTm9kZS5FbGVtZW50LCBwYXJlbnQ/OiBSZW5kZXJQYXJlbnQpOiBOb2RlIHwgdW5kZWZpbmVkIHtcbiAgICBsZXQgZWxlbWVudDogSFRNTEVsZW1lbnQ7XG4gICAgY29uc3QgbW91bnQgPSBtb3VudHMuZ2V0KHBhcmVudCk7XG4gICAgY29uc3QgcmVzdG9yZVNjb3BlID0gdGhpcy5pbnRlcnByZXRlci5zY29wZTtcbiAgICB0cnkge1xuICAgICAgY29uc3QgYXR0cnMgPSBiaW5kaW5ncyhub2RlKTtcbiAgICAgIGlmIChub2RlLm5hbWUgPT09IFwic2xvdFwiKSB7XG4gICAgICAgIC8vIFByb2plY3QgaW4gdGhlIGNhbGxlcidzIGxleGljYWwgc2NvcGUuIFRoZSBzYW1lIGZpbmFsbHkgYmxvY2tcbiAgICAgICAgLy8gcmVzdG9yZXMgb3VyIHNjb3BlIGZvciBzbG90cywgZWxlbWVudHMgYW5kIGNvbXBvbmVudHMuXG4gICAgICAgIGNvbnN0IG5hbWUgPSBhdHRycy5kaXJlY3RpdmVzW1wiQG5hbWVcIl0/LnZhbHVlID8/IFwiZGVmYXVsdFwiO1xuICAgICAgICBjb25zdCBzbG90ID0gcmVzdG9yZVNjb3BlLmdldChcIiRzbG90c1wiKT8uW25hbWVdO1xuICAgICAgICBpZiAoc2xvdCkge1xuICAgICAgICAgIHRoaXMuaW50ZXJwcmV0ZXIuc2NvcGUgPSByZXN0b3JlU2NvcGUuY2FsbGVyID8/IHJlc3RvcmVTY29wZTtcbiAgICAgICAgICB0aGlzLmNyZWF0ZVNpYmxpbmdzKHNsb3QsIHBhcmVudCk7XG4gICAgICAgIH1cbiAgICAgICAgcmV0dXJuIHVuZGVmaW5lZDtcbiAgICAgIH1cblxuICAgICAgaWYgKG5vZGUubmFtZSA9PT0gXCJ2b2lkXCIpIHtcbiAgICAgICAgaWYgKCFub2RlLnNlbGYpIHRoaXMuY3JlYXRlU2libGluZ3Mobm9kZS5jaGlsZHJlbiwgcGFyZW50KTtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuXG4gICAgICBlbGVtZW50ID0gZG9jdW1lbnQuY3JlYXRlRWxlbWVudChub2RlLm5hbWUpO1xuICAgICAgaWYgKGVsZW1lbnQgaW5zdGFuY2VvZiBIVE1MU2VsZWN0RWxlbWVudCB8fCBzZWxlY3Rpb24uaGFzKHBhcmVudCBpbnN0YW5jZW9mIEJvdW5kYXJ5ID8gcGFyZW50LnBhcmVudCA6IHBhcmVudCkpIHtcbiAgICAgICAgc2VsZWN0aW9uLmFkZChlbGVtZW50KTtcbiAgICAgIH1cbiAgICAgIHJlc3RvcmVTY29wZS5zZXQoXCIkcmVmXCIsIGVsZW1lbnQpO1xuXG4gICAgICBpZiAodGhpcy5yZWdpc3RyeVtub2RlLm5hbWVdKSB7XG4gICAgICAgIGNvbnN0IGFyZ3NBdHRyID0gYXR0cnMuYXJncztcbiAgICAgICAgY29uc3QgYXJncyA9IHVudHJhY2tlZCgoKSA9PiB0aGlzLmNyZWF0ZUNvbXBvbmVudEFyZ3MoYXJnc0F0dHIpKTtcbiAgICAgICAgY29uc3Qgc2xvdHMgPSBjYXB0dXJlU2xvdHMobm9kZS5jaGlsZHJlbik7XG5cbiAgICAgICAgaWYgKCFpbnNlcnQocGFyZW50LCBlbGVtZW50LCBtb3VudCkpIHJldHVybjtcblxuICAgICAgICBpZiAoYXJnc0F0dHIubGVuZ3RoICYmIHJlc3RvcmVTY29wZS5rZXllZCkge1xuICAgICAgICAgIGtleWVkQXJncy5hZGQoYXJncyk7XG4gICAgICAgICAgKGVsZW1lbnQgYXMgQm91bmROb2RlKS4ka2FzcGVyUmVmcmVzaCA9IHRoaXMuc2NvcGVkUmVmcmVzaCgoKSA9PiB7XG4gICAgICAgICAgICBPYmplY3QuYXNzaWduKGFyZ3MsIHRoaXMuY3JlYXRlQ29tcG9uZW50QXJncyhhcmdzQXR0cikpO1xuICAgICAgICAgIH0pO1xuICAgICAgICB9XG5cbiAgICAgICAgY29uc3QgZW50cnkgPSB0aGlzLnJlZ2lzdHJ5W25vZGUubmFtZV07XG4gICAgICAgIGlmIChlbnRyeT8ubGF6eSkge1xuICAgICAgICAgIGNvbnN0IGJyYW5jaCA9IHRoaXMuYnJhbmNoO1xuICAgICAgICAgIG1vdW50TGF6eSh0aGlzLCBlbGVtZW50LCBlbnRyeSwgcmVzdG9yZVNjb3BlLCBicmFuY2gsIChjbHMsIGZhbGxiYWNrLCBhdHRhY2hlZCkgPT4ge1xuICAgICAgICAgICAgY29uc3Qgbm9kZXMgPSBmYWxsYmFjayA/IHBhcnNlQ29tcG9uZW50KGNscykgOiBlbnRyeS5ub2RlcztcbiAgICAgICAgICAgIGNvbnN0IG93bmVyID0gZmFsbGJhY2sgJiYgYnJhbmNoID8geyBib3VuZGFyeTogYnJhbmNoLmJvdW5kYXJ5IH0gOiBicmFuY2g7XG4gICAgICAgICAgICBjb25zdCBpbnN0YW5jZSA9IHRoaXMuY3JlYXRlSW5zdGFuY2UoY2xzLCBlbGVtZW50LCBmYWxsYmFjayA/IHt9IDogYXJncyk7XG4gICAgICAgICAgICBpZiAoYXR0YWNoZWQoKSkgdGhpcy5yZW5kZXJDb21wb25lbnRJbnN0YW5jZShpbnN0YW5jZSwgbm9kZXMsIGVsZW1lbnQsIHJlc3RvcmVTY29wZSwgc2xvdHMsIG93bmVyKTtcbiAgICAgICAgICB9KTtcbiAgICAgICAgICByZXR1cm4gZWxlbWVudDtcbiAgICAgICAgfVxuXG4gICAgICAgIGlmIChlbnRyeT8uY29tcG9uZW50KSB7XG4gICAgICAgICAgY29uc3QgY29tcG9uZW50ID0gdGhpcy5jcmVhdGVJbnN0YW5jZShlbnRyeS5jb21wb25lbnQgYXMgQ29tcG9uZW50Q2xhc3MsIGVsZW1lbnQsIGFyZ3MpO1xuICAgICAgICAgIGlmIChub2RlLm5hbWUgPT09IFwicm91dGVyXCIgJiYgY29tcG9uZW50IGluc3RhbmNlb2YgUm91dGVyKSB7XG4gICAgICAgICAgICBjb25zdCByb3V0ZVNjb3BlID0gbmV3IFNjb3BlKHJlc3RvcmVTY29wZSwgY29tcG9uZW50KTtcbiAgICAgICAgICAgIGNvbXBvbmVudC5zZXRSb3V0ZXModGhpcy5leHRyYWN0Um91dGVzKG5vZGUuY2hpbGRyZW4sIHVuZGVmaW5lZCwgcm91dGVTY29wZSkpO1xuICAgICAgICAgIH1cblxuICAgICAgICAgIHRoaXMucmVuZGVyQ29tcG9uZW50SW5zdGFuY2UoY29tcG9uZW50LCB0aGlzLnJlc29sdmVOb2Rlcyhub2RlLm5hbWUpLCBlbGVtZW50LCByZXN0b3JlU2NvcGUsIHNsb3RzKTtcbiAgICAgICAgfVxuICAgICAgICByZXR1cm4gZWxlbWVudDtcbiAgICAgIH1cblxuICAgICAgZm9yIChjb25zdCBldmVudCBvZiBhdHRycy5ldmVudHMpIHRoaXMuY3JlYXRlRXZlbnRMaXN0ZW5lcihlbGVtZW50LCBldmVudCk7XG4gICAgICBmb3IgKGNvbnN0IGF0dHIgb2YgYXR0cnMucGxhaW4pIGF0dHIuYWNjZXB0KHRoaXMsIGVsZW1lbnQpO1xuICAgICAgZm9yIChjb25zdCBhdHRyIG9mIGF0dHJzLnNob3J0aGFuZCkge1xuICAgICAgICBjb25zdCBpbnN0YW5jZSA9IHJlc3RvcmVTY29wZS5nZXQoXCIkaW5zdGFuY2VcIik7XG4gICAgICAgIGNvbnN0IGJvdW5kYXJ5ID0gdGhpcy5icmFuY2g/LmJvdW5kYXJ5O1xuICAgICAgICBjb25zdCB3cml0ZSA9IGF0dHJpYnV0ZVdyaXRlcihlbGVtZW50LCBhdHRyLm5hbWUuc2xpY2UoMSksIGluc3RhbmNlKTtcbiAgICAgICAgdHJhY2tFZmZlY3QoZWxlbWVudCwgdGhpcy5zY29wZWRFZmZlY3QoYXR0ciwgKCkgPT4ge1xuICAgICAgICAgIGNvbnN0IHZhbHVlID0gdGhpcy5pbnRlcnByZXRlci5leGVjdXRlKGF0dHIudmFsdWUpO1xuICAgICAgICAgIHF1ZXVlVXBkYXRlKGluc3RhbmNlLCAoKSA9PiB7XG4gICAgICAgICAgICBpZiAoIWRpc3Bvc2VkKGVsZW1lbnQpICYmICFib3VuZGFyeT8uYmxvY2tlcikgd3JpdGUodmFsdWUpO1xuICAgICAgICAgIH0sIHdyaXRlKTtcbiAgICAgICAgfSkpO1xuICAgICAgfVxuXG4gICAgICBpZiAoIWluc2VydChwYXJlbnQsIGVsZW1lbnQsIG1vdW50KSkgcmV0dXJuO1xuXG4gICAgICBjb25zdCByZWZBdHRyID0gYXR0cnMuZGlyZWN0aXZlc1tcIkByZWZcIl07XG4gICAgICBpZiAocmVmQXR0cikge1xuICAgICAgICBjb25zdCBwcm9wTmFtZSA9IHJlZkF0dHIudmFsdWUudHJpbSgpO1xuICAgICAgICBjb25zdCBpbnN0YW5jZSA9IHRoaXMuaW50ZXJwcmV0ZXIuc2NvcGUuZ2V0KFwiJGluc3RhbmNlXCIpO1xuICAgICAgICBpZiAoaW5zdGFuY2UpIHtcbiAgICAgICAgICBpbnN0YW5jZVtwcm9wTmFtZV0gPSBlbGVtZW50O1xuICAgICAgICAgIHRyYWNrRWZmZWN0KGVsZW1lbnQsICgpID0+IHtcbiAgICAgICAgICAgIHRyeSB7XG4gICAgICAgICAgICAgIGlmIChpbnN0YW5jZVtwcm9wTmFtZV0gPT09IGVsZW1lbnQpIGluc3RhbmNlW3Byb3BOYW1lXSA9IHVuZGVmaW5lZDtcbiAgICAgICAgICAgIH0gY2F0Y2ggKGVycm9yKSB7XG4gICAgICAgICAgICAgIGhhbmRsZUVycm9yKGVycm9yLCBcInJlbmRlclwiLCBpbnN0YW5jZSk7XG4gICAgICAgICAgICB9XG4gICAgICAgICAgfSk7XG4gICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgdGhpcy5pbnRlcnByZXRlci5zY29wZS5zZXQocHJvcE5hbWUsIGVsZW1lbnQpO1xuICAgICAgICB9XG4gICAgICB9XG5cbiAgICAgIGlmICghbm9kZS5zZWxmKSB0aGlzLmNyZWF0ZVNpYmxpbmdzKG5vZGUuY2hpbGRyZW4sIGVsZW1lbnQpO1xuICAgICAgY29uc3QgYmluZGluZyA9IGF0dHJzLmRpcmVjdGl2ZXNbXCJAYmluZFwiXTtcbiAgICAgIGlmIChiaW5kaW5nKSB7XG4gICAgICAgIGJpbmRDb250cm9sKGVsZW1lbnQsICgpID0+IHRoaXMuaW50ZXJwcmV0ZXIuZXhlY3V0ZShiaW5kaW5nLnZhbHVlKSwgZm4gPT4gdGhpcy5zY29wZWRFZmZlY3QoYmluZGluZywgZm4pKTtcbiAgICAgIH1cbiAgICAgIC8vIFNlbGVjdHMgY2Fubm90IGFwcGx5IHRoZSBpbml0aWFsIHZhbHVlIHVudGlsIHRoZWlyIG9wdGlvbnMgZXhpc3QuXG4gICAgICBpZiAoIWJpbmRpbmcgJiYgZWxlbWVudCBpbnN0YW5jZW9mIEhUTUxTZWxlY3RFbGVtZW50KSBzeW5jQ29udHJvbChlbGVtZW50KTtcbiAgICAgIHJldHVybiBlbGVtZW50O1xuICAgIH0gY2F0Y2ggKGUpIHtcbiAgICAgIC8vIEF0dHJpYnV0ZSBiaW5kaW5ncyBtYXkgYWxyZWFkeSBleGlzdCBiZWZvcmUgdGhlIGVsZW1lbnQgaXMgaW5zZXJ0ZWQuXG4gICAgICBpZiAoZWxlbWVudCkgcmVtb3ZlTm9kZShlbGVtZW50KTtcbiAgICAgIHRocm93IGVsZW1lbnRFcnJvcihlLCBub2RlLm5hbWUpO1xuICAgIH0gZmluYWxseSB7XG4gICAgICB0aGlzLmludGVycHJldGVyLnNjb3BlID0gcmVzdG9yZVNjb3BlO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgY3JlYXRlQ29tcG9uZW50QXJncyhhcmdzOiBLTm9kZS5BdHRyaWJ1dGVbXSk6IFJlY29yZDxzdHJpbmcsIGFueT4ge1xuICAgIGNvbnN0IHJlc3VsdDogUmVjb3JkPHN0cmluZywgYW55PiA9IHt9O1xuICAgIGZvciAoY29uc3QgYXJnIG9mIGFyZ3MpIHtcbiAgICAgIGNvbnN0IGtleSA9IGFyZy5uYW1lLnNwbGl0KFwiOlwiKVsxXTtcbiAgICAgIGlmICh0aGlzLm1vZGUgPT09IFwiZGV2ZWxvcG1lbnRcIiAmJiAvXm9uL2kudGVzdChrZXkpICYmXG4gICAgICAgICAgL15cXHMqW1xcdyQuXStcXHMqXFwoLipcXClcXHMqJC8udGVzdChhcmcudmFsdWUpICYmICFhcmcudmFsdWUuaW5jbHVkZXMoXCI9PlwiKSkge1xuICAgICAgICBjb25zb2xlLndhcm4oYFtLYXNwZXJdIEA6JHtrZXl9PVwiJHthcmcudmFsdWV9XCIgcnVucyBkdXJpbmcgcmVuZGVyLiBQYXNzIGEgaGFuZGxlci5gKTtcbiAgICAgIH1cbiAgICAgIHJlc3VsdFtrZXldID0gdGhpcy5pbnRlcnByZXRlci5leGVjdXRlKGFyZy52YWx1ZSk7XG4gICAgfVxuICAgIHJldHVybiByZXN1bHQ7XG4gIH1cblxuICAvLyBBIHBlbmRpbmcgcmVzdWx0IG11c3Qgbm90IGhvbGQgdGhlIGV2ZW50J3Mgcm93IHNjb3BlIGFmdGVyIHJlbW92YWwuXG4gIHByaXZhdGUgZXZlbnRSZXBvcnRlcihpbnN0YW5jZTogQ29tcG9uZW50LCBhdHRyOiBLTm9kZS5BdHRyaWJ1dGUpIHtcbiAgICByZXR1cm4gKGVycm9yOiB1bmtub3duKSA9PiBoYW5kbGVFcnJvcihiaW5kaW5nRXJyb3IoZXJyb3IsIGluc3RhbmNlLCBhdHRyLCB0aGlzLm1vZGUpLCBcImV2ZW50XCIsIGluc3RhbmNlKTtcbiAgfVxuXG4gIHByaXZhdGUgY3JlYXRlRXZlbnRMaXN0ZW5lcihlbGVtZW50OiBOb2RlLCBhdHRyOiBLTm9kZS5BdHRyaWJ1dGUpOiB2b2lkIHtcbiAgICBjb25zdCBvd25lciA9IHRoaXMuaW50ZXJwcmV0ZXIuc2NvcGU7XG4gICAgY29uc3QgaW5zdGFuY2UgPSBvd25lci5nZXQoXCIkaW5zdGFuY2VcIik7XG4gICAgYmluZEV2ZW50KGVsZW1lbnQsIGF0dHIubmFtZSwgaW5zdGFuY2U/LiRhYm9ydENvbnRyb2xsZXI/LnNpZ25hbCwgZXZlbnQgPT4ge1xuICAgICAgY29uc3QgbGlzdGVuZXJTY29wZSA9IG5ldyBDYWxsYmFja1Njb3BlKG93bmVyLCB7ICRldmVudDogZXZlbnQgfSk7XG4gICAgICBjb25zdCByZXBvcnQgPSB0aGlzLmV2ZW50UmVwb3J0ZXIoaW5zdGFuY2UsIGF0dHIpO1xuICAgICAgdHJ5IHtcbiAgICAgICAgdGhpcy5pbnRlcnByZXRlci5leGVjdXRlKGF0dHIudmFsdWUsIGxpc3RlbmVyU2NvcGUsIGZhbHNlLCByZXN1bHQgPT4gb2JzZXJ2ZVJlc3VsdChyZXN1bHQsIGluc3RhbmNlLCByZXBvcnQpKTtcbiAgICAgIH0gY2F0Y2ggKGVycm9yKSB7XG4gICAgICAgIHJlcG9ydChlcnJvcik7XG4gICAgICB9XG4gICAgfSk7XG4gIH1cblxuICAvLyBUaGUgZGV2ZWxvcG1lbnQgaG90LXJlcGxhY2VtZW50IGVuZ2luZSBkaXNwb3NlcyBhIGhvc3QgaW5kZXBlbmRlbnRseS5cbiAgcHJpdmF0ZSBkZXN0cm95SW5zdGFuY2Uobm9kZTogTm9kZSkgeyBkZXN0cm95SW5zdGFuY2Uobm9kZSk7IH1cblxuICBwdWJsaWMgZGVzdHJveShjb250YWluZXI6IEVsZW1lbnQpOiB2b2lkIHtcbiAgICBmb3IgKGNvbnN0IGNoaWxkIG9mIEFycmF5LmZyb20oY2hpbGROb2Rlcyhjb250YWluZXIpKSkgZGVzdHJveU5vZGUoY2hpbGQpO1xuICB9XG5cbiAgcHVibGljIG1vdW50Um9vdChjb250YWluZXI6IEVsZW1lbnQsIHRhZzogc3RyaW5nLCBhcmdzOiBSZWNvcmQ8c3RyaW5nLCB1bmtub3duPiA9IHt9KSB7XG4gICAgY29uc3Qgbm9kZXMgPSB0aGlzLnJlc29sdmVOb2Rlcyh0YWcpO1xuICAgIGNvbnN0IENsYXNzID0gdGhpcy5yZWdpc3RyeVt0YWddLmNvbXBvbmVudCBhcyBDb21wb25lbnRDbGFzcztcbiAgICByZXR1cm4gdGhpcy5tb3VudEhvc3QoY29udGFpbmVyLCB0YWcsIENsYXNzLCBhcmdzLCBub2Rlcyk7XG4gIH1cblxuICBwdWJsaWMgbW91bnRDb21wb25lbnQoQ2xhc3M6IENvbXBvbmVudENsYXNzLCBjb250YWluZXI6IEhUTUxFbGVtZW50LCBwYXJhbXM6IFJlY29yZDxzdHJpbmcsIHN0cmluZz4gPSB7fSwgY3VycmVudD86ICgpID0+IGJvb2xlYW4pOiB2b2lkIHtcbiAgICBjb25zdCBub2RlcyA9IHBhcnNlQ29tcG9uZW50KENsYXNzKTtcbiAgICB0aGlzLm1vdW50SG9zdChjb250YWluZXIsIFwiZGl2XCIsIENsYXNzLCB7IHBhcmFtczogcGFyYW1zIH0sIG5vZGVzLCBjdXJyZW50KTtcbiAgfVxuXG4gIHByaXZhdGUgbW91bnRIb3N0KGNvbnRhaW5lcjogRWxlbWVudCwgdGFnOiBzdHJpbmcsIENsYXNzOiBDb21wb25lbnRDbGFzcywgYXJnczogUmVjb3JkPHN0cmluZywgdW5rbm93bj4sIG5vZGVzOiBLTm9kZS5LTm9kZVtdLCBjdXJyZW50PzogKCkgPT4gYm9vbGVhbikge1xuICAgIGNvbnN0IGhvc3QgPSBkb2N1bWVudC5jcmVhdGVFbGVtZW50KHRhZyk7XG4gICAgY29uc3QgbW91bnQgPSBjbGFpbShjb250YWluZXIpO1xuICAgIGNvbnN0IHN0YWxlID0gKCkgPT4gbW91bnRzLmdldChjb250YWluZXIpICE9PSBtb3VudCB8fCAoY3VycmVudCAmJiAhY3VycmVudCgpKTtcbiAgICBjb25zdCBpbnN0YW5jZSA9IHRoaXMuY3JlYXRlSW5zdGFuY2UoQ2xhc3MsIGhvc3QsIGFyZ3MpO1xuICAgIC8vIEEgY29uc3RydWN0b3Igb3Igb25EZXN0cm95IGhvb2sgY2FuIHN5bmNocm9ub3VzbHkgbmF2aWdhdGUgYWdhaW4uXG4gICAgaWYgKHN0YWxlKCkpIHtcbiAgICAgIHRoaXMuZGVzdHJveUluc3RhbmNlKGhvc3QpO1xuICAgICAgcmV0dXJuO1xuICAgIH1cbiAgICBjb25zdCBwcmV2aW91cyA9IGZpcnN0Q2hpbGQoY29udGFpbmVyKTtcbiAgICB0aGlzLmRlc3Ryb3koY29udGFpbmVyKTtcbiAgICBpZiAoc3RhbGUoKSkge1xuICAgICAgaWYgKHByZXZpb3VzKSBkZXRhY2gocHJldmlvdXMsIGNvbnRhaW5lcik7XG4gICAgICB0aGlzLmRlc3Ryb3lJbnN0YW5jZShob3N0KTtcbiAgICAgIHJldHVybjtcbiAgICB9XG4gICAgcmVwbGFjZUNoaWxkcmVuKGNvbnRhaW5lciwgaG9zdCk7XG4gICAgdHJ5IHtcbiAgICAgIHRoaXMucmVuZGVyQ29tcG9uZW50SW5zdGFuY2UoaW5zdGFuY2UsIG5vZGVzLCBob3N0KTtcbiAgICAgIHJldHVybiBpbnN0YW5jZTtcbiAgICB9IGNhdGNoIChlcnJvcikge1xuICAgICAgZGV0YWNoKGhvc3QpO1xuICAgICAgdGhyb3cgZXJyb3I7XG4gICAgfVxuICB9XG5cbiAgcHVibGljIGV4dHJhY3RSb3V0ZXMoY2hpbGRyZW46IEtOb2RlLktOb2RlW10sIHBhcmVudEd1YXJkPzogKCkgPT4gUHJvbWlzZTxib29sZWFuPiwgc2NvcGU/OiBTY29wZSk6IFJvdXRlQ29uZmlnW10ge1xuICAgIHJldHVybiB0ZW1wbGF0ZVJvdXRlcyhjaGlsZHJlbiwgc291cmNlID0+IHRoaXMuaW50ZXJwcmV0ZXIuZXhlY3V0ZShzb3VyY2UsIHNjb3BlKSwgcGFyZW50R3VhcmQgPyBbcGFyZW50R3VhcmRdIDogW10pO1xuICB9XG5cbiAgcHVibGljIHZpc2l0RG9jdHlwZUtOb2RlKF9ub2RlOiBLTm9kZS5Eb2N0eXBlKTogdm9pZCB7XG4gICAgcmV0dXJuO1xuICAgIC8vIHJldHVybiBkb2N1bWVudC5pbXBsZW1lbnRhdGlvbi5jcmVhdGVEb2N1bWVudFR5cGUoXCJodG1sXCIsIFwiXCIsIFwiXCIpO1xuICB9XG5cbiAgcHVibGljIGVycm9yKGNvZGU6IEtFcnJvckNvZGVUeXBlLCBhcmdzOiBhbnksIHRhZ05hbWU/OiBzdHJpbmcpOiB2b2lkIHtcbiAgICBpZiAodHlwZW9mIGFyZ3MgPT09IFwic3RyaW5nXCIpIGFyZ3MgPSB7IG1lc3NhZ2U6IGFyZ3MucmVwbGFjZShcIlJ1bnRpbWUgRXJyb3I6IFwiLCBcIlwiKSB9O1xuICAgIHRocm93IG5ldyBLYXNwZXJFcnJvcihjb2RlLCBhcmdzLCB7IHRhZzogdGFnTmFtZSB9KTtcbiAgfVxufVxuIiwiaW1wb3J0IHsgQ29tcG9uZW50Q2xhc3MsIENvbXBvbmVudFJlZ2lzdHJ5IH0gZnJvbSBcIi4vY29tcG9uZW50XCI7XG5pbXBvcnQgeyBUZW1wbGF0ZVBhcnNlciB9IGZyb20gXCIuL3RlbXBsYXRlLXBhcnNlclwiO1xuaW1wb3J0IHsgVHJhbnNwaWxlciB9IGZyb20gXCIuL3RyYW5zcGlsZXJcIjtcbmltcG9ydCAqIGFzIEtFcnJvckNvZGUgZnJvbSBcIi4vdHlwZXMvY29kZXNcIjtcbmltcG9ydCB7IEthc3BlckVycm9yIH0gZnJvbSBcIi4vdHlwZXMvZXJyb3JcIjtcbmltcG9ydCB0eXBlIHsgRXJyb3JIYW5kbGVyRm4gfSBmcm9tIFwiLi9lcnJvci1oYW5kbGVyXCI7XG5cbmZ1bmN0aW9uIGltcG9ydGVkKG06IFJlY29yZDxzdHJpbmcsIENvbXBvbmVudENsYXNzPikge1xuICByZXR1cm4gT2JqZWN0LnZhbHVlcyhtKVswXTtcbn1cblxuZXhwb3J0IGZ1bmN0aW9uIGxhenkoXG4gIGltcG9ydGVyOiAoKSA9PiBQcm9taXNlPFJlY29yZDxzdHJpbmcsIENvbXBvbmVudENsYXNzPj5cbik6IHsgY29tcG9uZW50OiAoKSA9PiBQcm9taXNlPENvbXBvbmVudENsYXNzPjsgbGF6eTogdHJ1ZSB9IHtcbiAgcmV0dXJuIHtcbiAgICBsYXp5OiB0cnVlLFxuICAgIGNvbXBvbmVudDogKCkgPT4gaW1wb3J0ZXIoKS50aGVuKGltcG9ydGVkKSxcbiAgfTtcbn1cblxuZXhwb3J0IGZ1bmN0aW9uIGV4ZWN1dGUoc291cmNlOiBzdHJpbmcpOiBzdHJpbmcge1xuICBjb25zdCBwYXJzZXIgPSBuZXcgVGVtcGxhdGVQYXJzZXIoKTtcbiAgdHJ5IHtcbiAgICBjb25zdCBub2RlcyA9IHBhcnNlci5wYXJzZShzb3VyY2UpO1xuICAgIHJldHVybiBKU09OLnN0cmluZ2lmeShub2Rlcyk7XG4gIH0gY2F0Y2ggKGUpIHtcbiAgICByZXR1cm4gSlNPTi5zdHJpbmdpZnkoW2UgaW5zdGFuY2VvZiBFcnJvciA/IGUubWVzc2FnZSA6IFN0cmluZyhlKV0pO1xuICB9XG59XG5cbmV4cG9ydCBmdW5jdGlvbiB0cmFuc3BpbGUoXG4gIHNvdXJjZTogc3RyaW5nLFxuICBlbnRpdHk/OiB7IFtrZXk6IHN0cmluZ106IGFueSB9LFxuICBjb250YWluZXI/OiBIVE1MRWxlbWVudCxcbiAgcmVnaXN0cnk/OiBDb21wb25lbnRSZWdpc3RyeVxuKTogTm9kZSB7XG4gIGNvbnN0IHBhcnNlciA9IG5ldyBUZW1wbGF0ZVBhcnNlcigpO1xuICBjb25zdCBub2RlcyA9IHBhcnNlci5wYXJzZShzb3VyY2UpO1xuICBjb25zdCB0cmFuc3BpbGVyID0gbmV3IFRyYW5zcGlsZXIoeyByZWdpc3RyeTogcmVnaXN0cnkgfHwge30gfSk7XG4gIGNvbnN0IHJlc3VsdCA9IHRyYW5zcGlsZXIudHJhbnNwaWxlKG5vZGVzLCBlbnRpdHkgfHwge30sIGNvbnRhaW5lcik7XG4gIHJldHVybiByZXN1bHQ7XG59XG5cbmV4cG9ydCBpbnRlcmZhY2UgS2FzcGVyQ29uZmlnIHtcbiAgcm9vdD86IHN0cmluZyB8IEhUTUxFbGVtZW50O1xuICBlbnRyeT86IHN0cmluZztcbiAgYXJncz86IFJlY29yZDxzdHJpbmcsIHVua25vd24+O1xuICByZWdpc3RyeTogQ29tcG9uZW50UmVnaXN0cnk7XG4gIG1vZGU/OiBcImRldmVsb3BtZW50XCIgfCBcInByb2R1Y3Rpb25cIjtcbiAgb25FcnJvcj86IEVycm9ySGFuZGxlckZuO1xufVxuXG5leHBvcnQgZnVuY3Rpb24gYm9vdHN0cmFwKGNvbmZpZzogS2FzcGVyQ29uZmlnKSB7XG4gIGNvbnN0IHJvb3QgPVxuICAgIHR5cGVvZiBjb25maWcucm9vdCA9PT0gXCJzdHJpbmdcIlxuICAgICAgPyBkb2N1bWVudC5xdWVyeVNlbGVjdG9yKGNvbmZpZy5yb290KVxuICAgICAgOiBjb25maWcucm9vdDtcblxuICBpZiAoIXJvb3QpIHtcbiAgICB0aHJvdyBuZXcgS2FzcGVyRXJyb3IoXG4gICAgICBLRXJyb3JDb2RlLlJPT1RfRUxFTUVOVF9OT1RfRk9VTkQsXG4gICAgICB7IHJvb3Q6IGNvbmZpZy5yb290IH1cbiAgICApO1xuICB9XG5cbiAgY29uc3QgZW50cnlUYWcgPSBjb25maWcuZW50cnkgfHwgXCJrYXNwZXItYXBwXCI7XG4gIGlmICghY29uZmlnLnJlZ2lzdHJ5W2VudHJ5VGFnXSkge1xuICAgIHRocm93IG5ldyBLYXNwZXJFcnJvcihcbiAgICAgIEtFcnJvckNvZGUuRU5UUllfQ09NUE9ORU5UX05PVF9GT1VORCxcbiAgICAgIHsgdGFnOiBlbnRyeVRhZyB9XG4gICAgKTtcbiAgfVxuXG4gIGNvbnN0IHRyYW5zcGlsZXIgPSBuZXcgVHJhbnNwaWxlcih7IHJlZ2lzdHJ5OiBjb25maWcucmVnaXN0cnksIG9uRXJyb3I6IGNvbmZpZy5vbkVycm9yIH0pO1xuXG4gIGlmIChjb25maWcubW9kZSkge1xuICAgIHRyYW5zcGlsZXIubW9kZSA9IGNvbmZpZy5tb2RlO1xuICB9XG5cbiAgcmV0dXJuIHRyYW5zcGlsZXIubW91bnRSb290KHJvb3QsIGVudHJ5VGFnLCBjb25maWcuYXJncyk7XG59XG4iLCJpbXBvcnQgdHlwZSB7IENvbXBvbmVudCwgQ29tcG9uZW50Q2xhc3MsIENvbXBvbmVudFJlZ2lzdHJ5IH0gZnJvbSBcIi4vY29tcG9uZW50XCI7XG5pbXBvcnQgeyBib290c3RyYXAgfSBmcm9tIFwiLi9rYXNwZXJcIjtcbmltcG9ydCB7IHNpZ25hbCwgdHlwZSBTaWduYWwgfSBmcm9tIFwiLi9zaWduYWxcIjtcblxuZXhwb3J0IGludGVyZmFjZSBFbGVtZW50T3B0aW9ucyB7XG4gIGF0dHJpYnV0ZXM/OiByZWFkb25seSBzdHJpbmdbXTtcbiAgcmVnaXN0cnk/OiBDb21wb25lbnRSZWdpc3RyeTtcbiAgbW9kZT86IFwiZGV2ZWxvcG1lbnRcIiB8IFwicHJvZHVjdGlvblwiO1xufVxuXG4vKiogQWRhcHQgYSBjb21wb25lbnQgdG8gdGhlIG5hdGl2ZSBDdXN0b20gRWxlbWVudHMgcmVnaXN0cnkgaW4gYSBicm93c2VyLiAqL1xuZXhwb3J0IGZ1bmN0aW9uIGthc3BlckVsZW1lbnQoY29tcG9uZW50OiBDb21wb25lbnRDbGFzcywgb3B0aW9uczogRWxlbWVudE9wdGlvbnMgPSB7fSk6IHR5cGVvZiBIVE1MRWxlbWVudCB7XG4gIGNvbnN0IG5hbWVzID0gWy4uLm5ldyBTZXQob3B0aW9ucy5hdHRyaWJ1dGVzID8/IFtdKV07XG4gIHJldHVybiBjbGFzcyBleHRlbmRzIEhUTUxFbGVtZW50IHtcbiAgICBzdGF0aWMgb2JzZXJ2ZWRBdHRyaWJ1dGVzID0gbmFtZXM7XG4gICAgcHJpdmF0ZSBhcHA/OiBDb21wb25lbnQ7XG4gICAgcHJpdmF0ZSBtb3VudGluZyA9IGZhbHNlO1xuICAgIHByaXZhdGUgaW5wdXRzOiBSZWNvcmQ8c3RyaW5nLCBTaWduYWw8c3RyaW5nIHwgbnVsbD4+ID0gT2JqZWN0LmNyZWF0ZShudWxsKTtcblxuICAgIGNvbm5lY3RlZENhbGxiYWNrKCkge1xuICAgICAgaWYgKHRoaXMubW91bnRpbmcgfHwgIXRoaXMuaXNDb25uZWN0ZWQpIHJldHVybjtcbiAgICAgIC8vIEFuIGVuY2xvc2luZyBhcHAgY2FuIHRlYXIgZG93biBvdXIgaG9zdCBiZWZvcmUgZGlzY29ubmVjdCBzZXR0bGVzLlxuICAgICAgaWYgKHRoaXMuYXBwICYmICF0aGlzLmFwcC4kYWJvcnRDb250cm9sbGVyLnNpZ25hbC5hYm9ydGVkKSByZXR1cm47XG4gICAgICB0aGlzLm1vdW50aW5nID0gdHJ1ZTtcbiAgICAgIHRoaXMuYXBwID0gdW5kZWZpbmVkO1xuICAgICAgdGhpcy5pbnB1dHMgPSBPYmplY3QuY3JlYXRlKG51bGwpO1xuICAgICAgdHJ5IHtcbiAgICAgICAgZm9yIChjb25zdCBuYW1lIG9mIG5hbWVzKSB0aGlzLmlucHV0c1tuYW1lXSA9IHNpZ25hbCh0aGlzLmdldEF0dHJpYnV0ZShuYW1lKSk7XG4gICAgICAgIHRoaXMuYXBwID0gYm9vdHN0cmFwKHtcbiAgICAgICAgICByb290OiB0aGlzLFxuICAgICAgICAgIGVudHJ5OiBcImthc3BlclwiLFxuICAgICAgICAgIHJlZ2lzdHJ5OiB7IC4uLm9wdGlvbnMucmVnaXN0cnksIGthc3BlcjogeyBjb21wb25lbnQ6IGNvbXBvbmVudCB9IH0sXG4gICAgICAgICAgYXJnczogdGhpcy5pbnB1dHMsXG4gICAgICAgICAgbW9kZTogb3B0aW9ucy5tb2RlLFxuICAgICAgICB9KTtcbiAgICAgIH0gZmluYWxseSB7XG4gICAgICAgIHRoaXMubW91bnRpbmcgPSBmYWxzZTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICBhdHRyaWJ1dGVDaGFuZ2VkQ2FsbGJhY2sobmFtZTogc3RyaW5nLCBfb2xkVmFsdWU6IHN0cmluZyB8IG51bGwsIHZhbHVlOiBzdHJpbmcgfCBudWxsKSB7XG4gICAgICBpZiAodGhpcy5pbnB1dHNbbmFtZV0pIHRoaXMuaW5wdXRzW25hbWVdLnZhbHVlID0gdmFsdWU7XG4gICAgfVxuXG4gICAgZGlzY29ubmVjdGVkQ2FsbGJhY2soKSB7XG4gICAgICAvLyBBIHN5bmNocm9ub3VzIERPTSBtb3ZlIGFsc28gdHJpZ2dlcnMgZGlzY29ubmVjdCBhbmQgcmVjb25uZWN0LlxuICAgICAgY29uc3QgcHJldmlvdXMgPSB0aGlzLmFwcDtcbiAgICAgIHF1ZXVlTWljcm90YXNrKCgpID0+IHtcbiAgICAgICAgY29uc3QgYXBwID0gdGhpcy5hcHA7XG4gICAgICAgIGlmICghYXBwKSByZXR1cm47XG4gICAgICAgIGlmICh0aGlzLmlzQ29ubmVjdGVkKSB7XG4gICAgICAgICAgaWYgKGFwcCA9PT0gcHJldmlvdXMgJiYgYXBwLiRhYm9ydENvbnRyb2xsZXIuc2lnbmFsLmFib3J0ZWQpIHRoaXMuY29ubmVjdGVkQ2FsbGJhY2soKTtcbiAgICAgICAgICByZXR1cm47XG4gICAgICAgIH1cbiAgICAgICAgdGhpcy5hcHAgPSB1bmRlZmluZWQ7XG4gICAgICAgIHRoaXMuaW5wdXRzID0gT2JqZWN0LmNyZWF0ZShudWxsKTtcbiAgICAgICAgYXBwLnRyYW5zcGlsZXI/LmRlc3Ryb3kodGhpcyk7XG4gICAgICAgIC8vIEEgZGVzdHJveSBob29rIG1heSBoYXZlIHJlY29ubmVjdGVkIGFuZCBtb3VudGVkIGEgc3VjY2Vzc29yLlxuICAgICAgICBpZiAoIXRoaXMuYXBwKSB0aGlzLnJlcGxhY2VDaGlsZHJlbigpO1xuICAgICAgfSk7XG4gICAgfVxuICB9O1xufVxuIl0sIm5hbWVzIjpbImVycm9yIiwic2V0dGxlIiwicGVuZGluZyIsInNpZ25hbCIsInRleHQiLCJoaXN0b3J5IiwiZmx1c2giLCJLRXJyb3JDb2RlLkNJUkNVTEFSX0NPTVBVVEVEIiwid2F0Y2giLCJkaXNwb3NlZCIsImZhaWx1cmVzIiwicmF3RWZmZWN0IiwicmF3Q29tcHV0ZWQiLCJTZXQiLCJUZW1wbGF0ZSIsIlN0cmluZyIsIk51bWJlciIsIlBpcGVsaW5lIiwiRGVidWciLCJOZXciLCJUeXBlb2YiLCJWb2lkIiwiVG9rZW5UeXBlLkVvZiIsIktFcnJvckNvZGUuVU5FWFBFQ1RFRF9UT0tFTiIsIlRva2VuVHlwZS5JZGVudGlmaWVyIiwiVG9rZW5UeXBlLldpdGgiLCJUb2tlblR5cGUuT2YiLCJFeHByLkVhY2giLCJUb2tlblR5cGUuU2VtaWNvbG9uIiwiVG9rZW5UeXBlLkVxdWFsIiwiRXhwci5CaW5hcnkiLCJFeHByLlZhcmlhYmxlIiwiRXhwci5Bc3NpZ24iLCJFeHByLkdldCIsIkV4cHIuU2V0IiwiS0Vycm9yQ29kZS5JTlZBTElEX0xWQUxVRSIsIlRva2VuVHlwZS5QaXBlbGluZSIsIkV4cHIuUGlwZWxpbmUiLCJUb2tlblR5cGUuUXVlc3Rpb24iLCJUb2tlblR5cGUuQ29sb24iLCJFeHByLlRlcm5hcnkiLCJUb2tlblR5cGUuUXVlc3Rpb25RdWVzdGlvbiIsIkV4cHIuTnVsbENvYWxlc2NpbmciLCJOb2RlIiwiVG9rZW5UeXBlLkFuZCIsIlRva2VuVHlwZS5PciIsIkV4cHIuTG9naWNhbCIsIlRva2VuVHlwZS5UeXBlb2YiLCJUb2tlblR5cGUuTWludXMiLCJUb2tlblR5cGUuQmFuZyIsIlRva2VuVHlwZS5UaWxkZSIsIlRva2VuVHlwZS5Eb2xsYXIiLCJUb2tlblR5cGUuUGx1c1BsdXMiLCJUb2tlblR5cGUuTWludXNNaW51cyIsIkV4cHIuVHlwZW9mIiwiRXhwci5VbmFyeSIsIkV4cHIuUG9zdGZpeCIsIlRva2VuVHlwZS5OZXciLCJUb2tlblR5cGUuUXVlc3Rpb25Eb3QiLCJUb2tlblR5cGUuTGVmdFBhcmVuIiwiVG9rZW5UeXBlLlJpZ2h0UGFyZW4iLCJFeHByLk5ldyIsIkV4cHIuQ2FsbCIsIlRva2VuVHlwZS5MZWZ0QnJhY2tldCIsIlRva2VuVHlwZS5SaWdodEJyYWNrZXQiLCJUb2tlblR5cGUuRG90IiwiRXhwci5LZXkiLCJUb2tlblR5cGUuQ29tbWEiLCJUb2tlblR5cGUuQXJyb3ciLCJUb2tlblR5cGUuRG90RG90RG90IiwiRXhwci5TcHJlYWQiLCJUb2tlblR5cGUuUmlnaHRCcmFjZSIsIlRva2VuVHlwZS5GYWxzZSIsIkV4cHIuTGl0ZXJhbCIsIlRva2VuVHlwZS5UcnVlIiwiVG9rZW5UeXBlLk51bGwiLCJUb2tlblR5cGUuVW5kZWZpbmVkIiwiVG9rZW5UeXBlLk51bWJlciIsIlRva2VuVHlwZS5TdHJpbmciLCJUb2tlblR5cGUuVGVtcGxhdGUiLCJFeHByLlRlbXBsYXRlIiwiRXhwci5BcnJvd0Z1bmN0aW9uIiwiRXhwci5Hcm91cGluZyIsIlRva2VuVHlwZS5MZWZ0QnJhY2UiLCJFeHByLkxpc3QiLCJUb2tlblR5cGUuVm9pZCIsIkV4cHIuVm9pZCIsIlRva2VuVHlwZS5EZWJ1ZyIsIkV4cHIuRGVidWciLCJLRXJyb3JDb2RlLkVYUEVDVEVEX0VYUFJFU1NJT04iLCJFeHByLkRpY3Rpb25hcnkiLCJLRXJyb3JDb2RlLklOVkFMSURfRElDVElPTkFSWV9LRVkiLCJLRXJyb3JDb2RlLlVOVEVSTUlOQVRFRF9DT01NRU5UIiwiS0Vycm9yQ29kZS5VTlRFUk1JTkFURURfU1RSSU5HIiwiS0Vycm9yQ29kZS5VTkVYUEVDVEVEX0NIQVJBQ1RFUiIsImltcG9ydGVkIiwiUGFyc2VyIiwiS0Vycm9yQ29kZS5OT1RfQV9GVU5DVElPTiIsIktFcnJvckNvZGUuSU5WQUxJRF9QUkVGSVhfUlZBTFVFIiwiS0Vycm9yQ29kZS5JTlZBTElEX1BPU1RGSVhfTFZBTFVFIiwiVG9rZW5UeXBlLk1pbnVzRXF1YWwiLCJUb2tlblR5cGUuU2xhc2giLCJUb2tlblR5cGUuU2xhc2hFcXVhbCIsIlRva2VuVHlwZS5TdGFyIiwiVG9rZW5UeXBlLlN0YXJFcXVhbCIsIlRva2VuVHlwZS5QZXJjZW50IiwiVG9rZW5UeXBlLlBlcmNlbnRFcXVhbCIsIlRva2VuVHlwZS5QbHVzIiwiVG9rZW5UeXBlLlBsdXNFcXVhbCIsIlRva2VuVHlwZS5QaXBlIiwiVG9rZW5UeXBlLkNhcmV0IiwiVG9rZW5UeXBlLkdyZWF0ZXIiLCJUb2tlblR5cGUuR3JlYXRlckVxdWFsIiwiVG9rZW5UeXBlLkxlc3MiLCJUb2tlblR5cGUuTGVzc0VxdWFsIiwiVG9rZW5UeXBlLkVxdWFsRXF1YWwiLCJUb2tlblR5cGUuRXF1YWxFcXVhbEVxdWFsIiwiVG9rZW5UeXBlLkJhbmdFcXVhbCIsIlRva2VuVHlwZS5CYW5nRXF1YWxFcXVhbCIsIlRva2VuVHlwZS5JbnN0YW5jZW9mIiwiVG9rZW5UeXBlLkluIiwiVG9rZW5UeXBlLkxlZnRTaGlmdCIsIlRva2VuVHlwZS5SaWdodFNoaWZ0IiwiS0Vycm9yQ29kZS5VTktOT1dOX0JJTkFSWV9PUEVSQVRPUiIsIktFcnJvckNvZGUuVU5LTk9XTl9VTkFSWV9PUEVSQVRPUiIsIktFcnJvckNvZGUuTk9UX0FfQ0xBU1MiLCJvYnNlcnZlIiwiRWxlbWVudCIsImF0dHJpYnV0ZXMiLCJjaGlsZHJlbiIsIktFcnJvckNvZGUuVU5FWFBFQ1RFRF9FT0YiLCJLRXJyb3JDb2RlLlVORVhQRUNURURfQ0xPU0lOR19UQUciLCJOb2RlLkRvY3R5cGUiLCJLRXJyb3JDb2RlLkVYUEVDVEVEX0NMT1NJTkdfVEFHIiwiS0Vycm9yQ29kZS5FWFBFQ1RFRF9UQUdfTkFNRSIsIktFcnJvckNvZGUuRVhQRUNURURfQ0xPU0lOR19CUkFDS0VUIiwiTm9kZS5FbGVtZW50IiwiS0Vycm9yQ29kZS5CTEFOS19BVFRSSUJVVEVfTkFNRSIsIk5vZGUuQXR0cmlidXRlIiwiTm9kZS5UZXh0IiwiY2F1c2UiLCJLRXJyb3JDb2RlLlJVTlRJTUVfRVJST1IiLCJlZmZlY3RzIiwiY2hlY2siLCJLRXJyb3JDb2RlLk1JU1NJTkdfUkVRVUlSRURfQVRUUiIsImVsZW1lbnQiLCJyZW1vdmUiLCJmYWlsdXJlIiwiY29udGVudCIsInBhcmVudCIsIm1hdGNoIiwiS0Vycm9yQ29kZS5NVUxUSVBMRV9TVFJVQ1RVUkFMX0RJUkVDVElWRVMiLCJLRXJyb3JDb2RlLk1JU1BMQUNFRF9DT05ESVRJT05BTCIsIktFcnJvckNvZGUuUk9PVF9FTEVNRU5UX05PVF9GT1VORCIsIktFcnJvckNvZGUuRU5UUllfQ09NUE9ORU5UX05PVF9GT1VORCJdLCJtYXBwaW5ncyI6IkFBV0EsSUFBSSxnQkFBdUM7QUFPM0MsU0FBUyxVQUFVQSxRQUFnQjtBQUNqQyxNQUFJO0FBQUUsV0FBT0Esa0JBQWlCLFFBQVFBLFNBQVEsSUFBSSxNQUFNLE9BQU9BLE1BQUssQ0FBQztBQUFBLEVBQUcsUUFDbEU7QUFBRSxXQUFPLElBQUksTUFBTSxlQUFlO0FBQUEsRUFBRztBQUM3QztBQUdBLE1BQU0sK0JBQStCLFFBQUE7QUFJckMsU0FBUyxPQUFPLEtBQXNCQSxRQUFnQjtBQUNwRCxRQUFNLFFBQVEsSUFBSSxNQUFBO0FBQ2xCLE1BQUksZ0JBQWdCLElBQUksS0FBSyxHQUFHLElBQUksR0FBRyxJQUFJQSxNQUFLO0FBQ2xEO0FBSUEsZUFBZUMsU0FBTyxRQUFpQixRQUFnQjtBQUNyRCxNQUFJO0FBQUUsVUFBTTtBQUFBLEVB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
