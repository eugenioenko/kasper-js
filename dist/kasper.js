let globalHandler = null;
function normalize(error) {
  try {
    return error instanceof Error ? error : new Error(String(error));
  } catch {
    return new Error("Unknown error");
  }
}
const handlers = /* @__PURE__ */ new WeakMap();
function reject(ref, error) {
  const owner = ref.deref();
  if (owner) handlers.get(owner)?.get(ref)?.(error);
}
async function settle$1(result, report) {
  try {
    await result;
  } catch (error) {
    report(error);
  }
}
function renderFailure(owner, error) {
  handleError(error, "render", owner);
}
function observeResult(result, owner, report) {
  if (!result || typeof result !== "object" && typeof result !== "function") return;
  try {
    if (!(result instanceof Promise)) {
      const then = result.then;
      if (typeof then !== "function") return;
      result = Promise.resolve({ then: Function.prototype.bind.call(then, result) });
    }
  } catch (error) {
    result = Promise.reject(error);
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
function handleError(error, phase, component) {
  const err = normalize(error);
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
    const isDev = typeof process !== "undefined" ? process.env.NODE_ENV !== "production" : true;
    const template = ErrorTemplates[code];
    const message = template ? template(args) : typeof args === "string" ? args : "Unknown error";
    let text = `[${code}] ${message}`;
    if (tag) text += `
  at <${tag}>`;
    if (line !== void 0 && source) text += codeSnippet(source, line, col ?? 0);
    if (isDev) text += `

See: https://kasperjs.top/reference/errors#${code.toLowerCase().replace(".", "")}
`;
    super(text);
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
function isQueued(run2) {
  return run2?.cause !== void 0;
}
let activeEffect;
function retainDependencies() {
  if (activeEffect) activeEffect.fn.cursor = activeEffect.deps.length;
}
function trim(observer, length) {
  while (observer.deps.length > length) observer.deps.pop().unsubscribe(observer.fn);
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
function firstWrite(target, link) {
  let first;
  for (; link; link = link.parent) if (link.target === target) first = link;
  return first;
}
function traceWrite(target) {
  if (!flushing && !settling) return null;
  const link = { target, parent: cause };
  if (destinations?.target === target || destinations?.others?.has(target)) return link;
  if (cause) {
    runs ?? (runs = /* @__PURE__ */ new Map());
    const count = runs.get(target) ?? 0;
    if (count >= 100) {
      const first = firstWrite(target, cause);
      if (first && (first.replays = (first.replays ?? 0) + 1) >= 100) {
        if (watcher) (blocked ?? (blocked = /* @__PURE__ */ new Map())).set(watcher, first);
        throw Error("Recursive signal update limit exceeded");
      }
    }
    runs.set(target, count + 1);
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
      for (const input of node.inputs) {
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
    } catch (error) {
      failure ?? (failure = { error });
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
        const run2 = effects[effectIndex++];
        watcher = destinations = void 0;
        cause = run2.cause;
        run2.cause = void 0;
        try {
          run2();
        } catch (error) {
          failure ?? (failure = { error });
        }
      } else if (index < notifications.length) {
        try {
          notifications[index++]();
        } catch (error) {
          watcherError(error);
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
    const { error } = failure;
    failure = void 0;
    throw error;
  }
}
function watcherError(error) {
  handleError(error, "watcher");
}
class Signal {
  constructor(initialValue) {
    this.subscribers = void 0;
    this._value = initialValue;
  }
  track() {
    const observer = activeEffect;
    if (!observer || observer.stopped) return;
    const run2 = observer.fn;
    if (observer.deps[run2.cursor] !== this) {
      const index = this.subscribers?.get(run2);
      if (index !== void 0 && index < run2.cursor) return;
      trim(observer, run2.cursor);
      (this.subscribers ?? (this.subscribers = /* @__PURE__ */ new Map())).set(run2, run2.cursor);
      observer.deps.push(this);
    }
    run2.cursor++;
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
        if (activeEffect?.fn.derived && (this.subscribers?.get(activeEffect.fn) ?? Infinity) < activeEffect.fn.cursor) {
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
    if (options?.signal?.aborted) return () => {
    };
    let registration = { source: this, abort: options?.signal };
    const watch2 = (value, old) => observeResult(fn(value, old), void 0, watcherError);
    (this.watchers ?? (this.watchers = /* @__PURE__ */ new Set())).add(watch2);
    const stop = () => {
      if (!registration) return;
      const { source, abort } = registration;
      registration = fn = void 0;
      source.watchers.delete(watch2);
      if (!source.watchers.size) source.watchers = void 0;
      abort?.removeEventListener("abort", stop);
    };
    registration.abort?.addEventListener("abort", stop, { once: true });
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
    const stop = observe(() => {
      this.computing = true;
      try {
        const next = fn();
        if (limit) throw limit;
        if (this.failure && next === this._value) this.notify();
        this.failure = void 0;
        super.value = next;
      } catch (error) {
        if (limit) {
          this.failure = { error: limit, pass: -1 };
          throw limit;
        }
        if (this.failure?.pass !== settlement) this.notify();
        this.failure = { error, pass: settlement };
        throw error;
      } finally {
        this.computing = false;
      }
    }, options, this);
    this.run = stop.run;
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
      if (!node.dirty && frame.index < node.inputs.length) {
        const input = node.inputs[frame.index++];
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
      const error = limit = Error("Nested computed read limit exceeded");
      this.failure = { error, pass: -1 };
      throw error;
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
  return observe(fn, options);
}
function observe(fn, options, derived) {
  let running = false;
  const observer = {
    stopped: !!options?.signal?.aborted,
    deps: [],
    fn: () => {
      if (observer.stopped || isQueued(observer.fn)) return;
      if (running) throw Error("Recursive effect");
      observer.fn.cursor = 0;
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
        trim(observer, observer.fn.cursor);
      }
    }
  };
  if (derived) {
    observer.fn.derived = derived;
    derived.inputs = observer.deps;
  }
  const stop = () => {
    observer.stopped = true;
    fn = void 0;
    trim(observer, 0);
    options?.signal?.removeEventListener("abort", stop);
    options = void 0;
  };
  stop.run = observer.fn;
  if (observer.stopped) {
    fn = options = void 0;
    return stop;
  }
  options?.signal?.addEventListener("abort", stop, { once: true });
  try {
    observer.fn();
  } catch (error) {
    stop();
    throw error;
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
    } catch (error) {
      result = { error };
    }
    this.commit?.(result);
    this.commit = void 0;
  }
}
function resource(load, options) {
  return createResource(load, options);
}
function createResource(load, options, owner) {
  const revision = signal(0);
  let disposed2 = false;
  const state = signal({ loading: false });
  let current;
  const publish = (next) => {
    try {
      state.value = next;
    } catch (error) {
      handleError(error, "watcher", owner);
    }
  };
  const cancel = () => untracked(() => {
    const request = current;
    request?.abort();
    if (request === current && state.peek().loading) publish({ value: state.peek().value, loading: false });
  });
  const stop = effect(() => {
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
    } catch (error) {
      request.commit?.({ error });
    }
  }, options);
  const dispose = () => {
    disposed2 = true;
    options?.signal?.removeEventListener("abort", dispose);
    stop();
    cancel();
    load = owner = options = void 0;
  };
  if (options?.signal?.aborted) dispose();
  else options?.signal?.addEventListener("abort", dispose, { once: true });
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
function reportWatcher(owner, error) {
  untracked(() => handleError(error, "watcher", owner));
}
function ownedCallback(owner, fn) {
  const report = reportWatcher.bind(null, owner);
  return (...args) => {
    try {
      const result = fn(...args);
      if (result) untracked(() => observeResult(result, owner, report));
    } catch (error) {
      bindingFailed(error);
      report(error);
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
  return { signal: owner.$abortController.signal };
}
let failures$1;
function bindingFailed(error) {
  failures$1?.set(error, null);
}
function refreshComponent(owner, refresh) {
  if (failures$1) return refresh();
  failures$1 = /* @__PURE__ */ new Map();
  try {
    batch(refresh);
  } catch (error) {
    const source = failures$1.get(error);
    if (source !== null) handleError(error, "render", source ?? owner);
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
      } catch (error) {
        if (failures$1 && !failures$1.has(error)) failures$1.set(error, this);
        throw error;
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
function commentEnd(text, slash) {
  const kind = text[slash + 1];
  if (kind !== "/" && kind !== "*") return 0;
  const line = kind === "/";
  const end = text.indexOf(line ? "\n" : "*/", slash + 2);
  return end < 0 ? line ? text.length : -1 : end + (line ? 1 : 2);
}
function interpolationEnd(text, start, raw) {
  let depth = 0, quote = "";
  for (let i = start; i < text.length; i++) {
    let c = text[i];
    if (raw && c === "&") {
      if (text.startsWith("&quot;", i)) c = '"';
      if (text.startsWith("&apos;", i)) c = "'";
    }
    if (quote) {
      if (c === quote) quote = "";
    } else if (c === '"' || c === "'" || c === "`") quote = c;
    else if (c === "{") depth++;
    else if (c === "}") {
      if (depth) depth--;
      else if (text[start - 2] === "$" || text[i + 1] === "}") return i;
    } else if (c === "/") {
      const end = commentEnd(text, i);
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
  var _a;
  const words = /* @__PURE__ */ Object.create(null);
  const root = { next: void 0 };
  for (const [index, [name, , ...symbols]] of definitions.entries()) {
    const type = index;
    if (type >= And) words[name.toLowerCase()] = type;
    for (const symbol of symbols) {
      let node = root;
      for (const char of symbol) {
        const next = node.next ?? (node.next = []);
        node = next[_a = char.charCodeAt(0)] ?? (next[_a] = { next: void 0 });
      }
      node.type = type;
    }
  }
  return { words, operators: root.next };
}
const tables = /* @__PURE__ */ lookupTables();
class Scanner {
  scan(source) {
    this.source = source;
    this.tokens = [];
    this.current = 0;
    this.start = 0;
    this.line = 1;
    this.col = 1;
    while (!this.eof()) {
      this.start = this.current;
      this.getToken();
    }
    this.tokens.push(new Token(Eof, "", null, this.line, 0));
    return this.tokens;
  }
  eof() {
    return this.current >= this.source.length;
  }
  advance() {
    const char = this.source[this.current++];
    if (char === "\n") {
      this.line++;
      this.col = 1;
    } else this.col++;
    return char;
  }
  addToken(tokenType, literal) {
    const text = this.source.slice(this.start, this.current);
    this.tokens.push(new Token(tokenType, text, literal, this.line, this.col));
  }
  peek(offset = 0) {
    return this.source.charAt(this.current + offset);
  }
  string(quote) {
    while (this.peek() !== quote && !this.eof()) {
      this.advance();
    }
    if (this.eof()) this.error(UNTERMINATED_STRING, { quote });
    this.advance();
    const value = this.source.slice(this.start + 1, this.current - 1);
    this.addToken(quote !== "`" ? String$1 : Template2, value);
  }
  number() {
    while (isDigit(this.peek())) this.advance();
    if (this.peek() === "." && isDigit(this.peek(1))) {
      this.advance();
      while (isDigit(this.peek())) this.advance();
    }
    if (this.peek() === "e" || this.peek() === "E") {
      this.advance();
      if (this.peek() === "-" || this.peek() === "+") this.advance();
      while (isDigit(this.peek())) this.advance();
    }
    const value = this.source.slice(this.start, this.current);
    this.addToken(Number$1, Number(value));
  }
  identifier() {
    while (isAlphaNumeric(this.peek())) {
      this.advance();
    }
    const value = this.source.slice(this.start, this.current);
    this.addToken(tables.words[value.toLowerCase()] ?? Identifier, value);
  }
  getToken() {
    const char = this.advance();
    if (char === " " || char === "\n" || char === "	" || char === "\r") return;
    if (isAlpha(char)) return this.identifier();
    if (isDigit(char)) return this.number();
    if (char === "'" || char === '"' || char === "`") return this.string(char);
    if (char === "/") {
      const end = commentEnd(this.source, this.start);
      if (end) {
        while (this.current < end || end < 0 && !this.eof()) this.advance();
        if (end < 0) this.error(UNTERMINATED_COMMENT);
        return;
      }
    }
    let op = tables.operators[char.charCodeAt(0)];
    if (!op) this.error(UNEXPECTED_CHARACTER, { char });
    while (op.next) {
      const longer = op.next[this.source.charCodeAt(this.current)];
      if (!longer) break;
      this.advance();
      op = longer;
    }
    this.addToken(op.type, null);
  }
  error(code, args = {}) {
    throw new KasperError(code, args, { line: this.line, col: this.col, source: this.source });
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
  static interpolate(text, resolve, literal = false) {
    const open = literal ? /\{\{|\$\{(?!\{)/g : /\{\{/g;
    let result = "", cursor = 0;
    while (open.test(text)) {
      const start = open.lastIndex;
      const end = interpolationEnd(text, start);
      if (end === start) continue;
      result += text.slice(cursor, start - 2) + resolve(text.slice(start, end), start);
      cursor = open.lastIndex = end + (text[start - 2] === "$" ? 1 : 2);
    }
    return result + text.slice(cursor);
  }
  interpolateTemplate(text, literal = false) {
    return Interpreter.interpolate(text, (source) => {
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
  execute(source, scope = this.scope, each = false) {
    const previous = this.scope;
    this.scope = scope;
    try {
      let result;
      for (const expression of this.templateParse(source, each)) result = this.evaluate(expression);
      return result;
    } finally {
      this.scope = previous;
    }
  }
  render(text) {
    return this.interpolateTemplate(text);
  }
}
class KNode {
}
let Element$1 = class Element2 extends KNode {
  constructor(name, attributes, children, self, line = 0) {
    super();
    this.type = "element";
    this.name = name;
    this.attributes = attributes;
    this.children = children;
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
    this.children(this.nodes);
    this.source = "";
    return this.nodes;
  }
  match(text) {
    if (!this.check(text)) return false;
    this.current += text.length;
    this.col += text.length;
    return true;
  }
  advance(closing) {
    if (this.eof()) {
      this.error(UNEXPECTED_EOF, { eofError: `Expected closing ${closing}` });
    }
    if (this.source[this.current] === "\n") {
      this.line += 1;
      this.col = 0;
    }
    this.current++;
    this.col++;
  }
  check(text) {
    return this.source.startsWith(text, this.current);
  }
  eof() {
    return this.current >= this.source.length;
  }
  error(code, args = {}) {
    throw new KasperError(code, args, this);
  }
  children(nodes, name) {
    this.whitespace();
    while (!this.eof()) {
      if (this.match("</")) {
        if (!name) this.error(UNEXPECTED_CLOSING_TAG);
        if (this.match(name)) {
          this.whitespace();
          if (this.match(">")) return;
        }
        break;
      }
      if (this.match("<!--")) this.until("-->");
      else if (this.match("<!doctype") || this.match("<!DOCTYPE")) {
        nodes.push(new Doctype(this.until(">").trim(), this.line));
      } else if (this.match("<")) nodes.push(this.element());
      else {
        const text = this.text();
        if (text) nodes.push(text);
      }
      this.whitespace();
    }
    if (name) this.error(EXPECTED_CLOSING_TAG, { name });
  }
  element() {
    const line = this.line;
    const name = this.identifier("/", ">");
    if (!name) {
      this.error(EXPECTED_TAG_NAME);
    }
    const attributes = this.attributes();
    const explicit = this.match("/>");
    const self = explicit || SelfClosingTags.includes(name);
    if (!explicit && !this.match(">")) {
      this.error(EXPECTED_CLOSING_BRACKET);
    }
    const children = [];
    if (!self) this.children(children, name);
    return new Element$1(name, attributes, children, self, line);
  }
  attributes() {
    const attributes = [];
    while (!this.check(">") && !this.check("/>") && !this.eof()) {
      const line = this.line;
      const name = this.identifier("=", ">", "/>");
      if (!name) this.error(BLANK_ATTRIBUTE_NAME);
      let value = "";
      if (this.match("=")) {
        this.whitespace();
        const quote = this.source[this.current];
        if (this.match("'") || this.match('"')) value = this.until(quote);
        else value = this.identifier(">", "/>");
        this.whitespace();
      }
      attributes.push(new Attribute(name, this.decodeEntities(value), line));
    }
    return attributes;
  }
  text() {
    const start = this.current;
    const line = this.line;
    while (!this.eof() && !this.check("<")) {
      if (this.match("{{")) {
        const end = interpolationEnd(this.source, this.current, this);
        while (this.current < end + 2) this.advance();
      } else this.advance();
    }
    const raw = this.source.slice(start, this.current).trim();
    if (!raw) {
      return null;
    }
    return new Text(this.decodeEntities(raw), line);
  }
  decodeEntities(text) {
    if (!text.includes("&")) return text;
    return text.replace(/&nbsp;/g, " ").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, '"').replace(/&apos;/g, "'").replace(/&amp;/g, "&");
  }
  whitespace() {
    while (WhiteSpaces.includes(this.source[this.current])) this.advance();
  }
  identifier(...closing) {
    this.whitespace();
    const start = this.current;
    const atDelimiter = (char) => this.check(char);
    while (!WhiteSpaces.includes(this.source[this.current]) && !closing.some(atDelimiter)) this.advance(closing);
    const name = this.source.slice(start, this.current).trim();
    this.whitespace();
    return name;
  }
  until(closing) {
    const start = this.current;
    while (!this.match(closing)) this.advance(closing);
    return this.source.slice(start, this.current - closing.length);
  }
}
function runtimeError(cause2, message = "Unknown error") {
  const error = new KasperError(RUNTIME_ERROR, { message });
  error.cause = cause2;
  return error;
}
function diagnostic(cause2) {
  try {
    if (cause2 instanceof KasperError) {
      if (Object.isExtensible(cause2)) return cause2;
      const copy = new KasperError(cause2.code, cause2.args);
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
      const name = err.code === NOT_A_FUNCTION && err.args.name;
      if (typeof name === "string" && name && instance && mode === "development") {
        const similar = Object.keys(instance).find((key) => {
          if (key === name || Math.abs(key.length - name.length) > 1 || typeof Object.getOwnPropertyDescriptor(instance, key)?.value !== "function") return false;
          let i = 0;
          while (key[i] === name[i]) i++;
          return key.slice(i + Number(key.length >= name.length)) === name.slice(i + Number(name.length >= key.length));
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
    return diagnostic(cause2).withTag(tag);
  } catch {
    return runtimeError(cause2).withTag(tag);
  }
}
function trackEffect(node, stop) {
  if (node.$kasperEffects === null) return stop();
  (node.$kasperEffects ?? (node.$kasperEffects = [])).push(stop);
}
function trackBoundary(boundary, setup) {
  const start = boundary.start;
  let stop = void 0;
  trackEffect(start, () => {
    boundary.disposed = true;
    stop?.();
  });
  stop = setup();
  if (boundary.disposed) return stop();
  start.$kasperRefresh = stop.run;
  start.$kasperEnd = boundary.end;
}
function refreshNode(node) {
  if (node.$kasperInstance && node.$kasperRefresh) {
    refreshComponent(node.$kasperInstance, () => refreshBindings(node));
  } else refreshBindings(node);
}
function refreshBindings(node) {
  node.$kasperRefresh?.();
  node.$kasperEffects?.forEach((stop) => stop.run?.());
  if (node.firstChild) refreshChildren(node.firstChild);
}
function refreshChildren(child, end) {
  while (child && child !== end) {
    const next = (child.$kasperEnd ?? child).nextSibling;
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
    observeResult(instance.onDestroy?.(), instance);
  } catch (error) {
    handleError(error, "render", instance);
  } finally {
    abortOwner(instance.$abortController);
  }
}
function detach(node) {
  const parent = node.parentNode;
  if (parent) Node.prototype.removeChild.call(parent, node);
}
function removeNode(node) {
  destroyNode(node);
  detach(node);
}
function destroyNode(node) {
  const effects2 = node.$kasperEffects;
  if (effects2 === null) return;
  node.$kasperEffects = null;
  const children = node.firstChild && Array.from(node.childNodes);
  destroyInstance(node);
  if (effects2) for (const stop of effects2) stop();
  if (node.$kasperRefresh) delete node.$kasperRefresh;
  if (node.$kasperEnd) delete node.$kasperEnd;
  if (children) for (const child of children) destroyNode(child);
}
function templateRoutes(children, resolve, parents = []) {
  const routes = [];
  const guardFor = (attr) => {
    const guard = resolve(attr.value);
    if (typeof guard !== "function") {
      throw new KasperError(RUNTIME_ERROR, { message: `Expected a function for ${attr.name}="${attr.value}"` });
    }
    return guard;
  };
  for (const child of children) {
    if (child.type !== "element") continue;
    const node = child;
    const attr = (name) => node.attributes.find((a) => a.name === name);
    if (node.name === "guard") {
      const check = attr("@check");
      if (!check) throw new KasperError(MISSING_REQUIRED_ATTR, { message: "<guard> requires @check attribute." });
      routes.push(...templateRoutes(node.children, resolve, [...parents, guardFor(check)]));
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
    } catch (error) {
      if (current()) handleError(error, "render", this.router);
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
function bindEvent(element, directive, signal2, dispatch) {
  const [name, ...flags] = directive.slice(4).split(".");
  const modifiers = flags.map((m) => m.toLowerCase());
  const capture = modifiers.includes("capture");
  const keys = modifiers.filter((m) => !controls.includes(m));
  const remove2 = () => Node.prototype.removeEventListener.call(element, name, listener, capture);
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
  element.addEventListener(name, listener, {
    capture,
    passive: modifiers.includes("passive"),
    signal: signal2
  });
  trackEffect(element, remove2);
}
const queue = /* @__PURE__ */ new Map();
const nextTickCallbacks = [];
let updating;
let currentTasks;
let commits;
let isScheduled = false;
let syncMount = null;
function run(instance, task) {
  try {
    observeResult(typeof task === "function" ? task() : instance[task]?.(), instance);
  } catch (error) {
    handleError(error, "render", instance);
  }
}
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
      run(instance, "onChanges");
      for (const [binding, task] of tasks) {
        if (instance.$abortController?.signal.aborted) break;
        tasks.set(binding, null);
        run(instance, task);
      }
      updating = void 0;
      if (commits) {
        for (const task of commits.values()) {
          if (instance.$abortController?.signal.aborted) break;
          run(instance, task);
        }
      }
      if (!instance.$abortController?.signal.aborted) run(instance, "onRender");
    } catch (error) {
      handleError(error, "render", instance);
    } finally {
      commits = void 0;
      updating = void 0;
      currentTasks = void 0;
    }
  }
  isScheduled = false;
  for (const cb of nextTickCallbacks.splice(0)) run(void 0, cb);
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
  if (binding && currentTasks && updating === instance && currentTasks.get(binding) !== null) {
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
function syncControl(element) {
  updates.get(element)?.();
}
function watchControl(element, sync, fallback = false) {
  if (fallback && updates.has(element)) return;
  updates.set(element, sync);
  trackEffect(element, () => updates.delete(element));
}
const selection = /* @__PURE__ */ new WeakSet();
function optionsChanged(parent, instance) {
  if (syncMount || !selection.has(parent) || !instance) return;
  const select = Element.prototype.closest.call(parent, "select");
  if (updates.has(select)) queueCommit(instance, select, () => syncControl(select));
}
function controlValue(element, value) {
  if (element instanceof HTMLSelectElement && element.multiple && Array.isArray(value)) {
    const selected = new Set(value);
    for (const option of Array.from(element.options)) option.selected = selected.has(option.value);
  } else {
    const next = String(value ?? "");
    if ((element instanceof HTMLSelectElement || element.value !== next) && !(element instanceof HTMLInputElement && element.type === "file" && next)) {
      element.value = next;
    }
  }
}
function bindControl(element, read, observe2) {
  const input = element instanceof HTMLInputElement;
  const select = element instanceof HTMLSelectElement;
  if (!input && !select && !(element instanceof HTMLTextAreaElement) || input && element.type === "file") {
    throw new Error("@bind requires a non-file input, textarea or select");
  }
  let target;
  let composing = false;
  let initial;
  const sync = (value) => {
    if (input && element.type === "checkbox") element.checked = !!value;
    else if (input && element.type === "radio") element.checked = element.value === String(value);
    else if (!composing) controlValue(element, select && element.multiple && !Array.isArray(value) ? [] : value);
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
  trackEffect(element, stop);
  if (select || input && element.type === "radio") {
    watchControl(element, () => {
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
    if (input && element.type === "radio" && !element.checked) return;
    if (input && element.type === "checkbox") target.value = element.checked;
    else if (input && ["number", "range"].includes(element.type)) target.value = element.value === "" ? null : Number(element.value);
    else if (select && element.multiple) target.value = Array.from(element.selectedOptions, (option) => option.value);
    else target.value = element.value;
  };
  const events = select || input && ["checkbox", "radio"].includes(element.type) ? ["change"] : ["input", "compositionstart", "compositionend"];
  for (const name of events) {
    element.addEventListener(name, update);
    trackEffect(element, () => element.removeEventListener(name, update));
  }
}
function attributeWriter(element, name, owner) {
  const { getAttribute, setAttribute, removeAttribute } = Element.prototype;
  const bases = name === "attr" ? /* @__PURE__ */ new Map() : void 0;
  const style = name === "style" ? getAttribute.call(element, name) : null;
  let selected;
  if ((name === "value" || bases) && element instanceof HTMLSelectElement) {
    watchControl(element, () => {
      if (!bases || bases.has("value")) controlValue(element, selected);
    }, !!bases);
  }
  function write(key, value, base) {
    if (key.startsWith("aria-") && value === false) value = "false";
    const absent = value == null || value === false;
    if (key === "style") {
      if (absent) value = base;
      else if (typeof value === "object") {
        if (base == null) removeAttribute.call(element, key);
        else setAttribute.call(element, key, base);
        for (const [property, css] of Object.entries(value)) {
          if (css == null || css === false) continue;
          const prop = property.startsWith("--") ? property : property.replace(/[A-Z]/g, (c) => "-" + c.toLowerCase());
          element.style.setProperty(prop, String(css));
        }
        return;
      } else if (base) value = base + "; " + value;
    } else if (key === "class" && base) {
      value = absent || !value ? base : base + " " + value;
    }
    if (key === "checked" && element instanceof HTMLInputElement) element.checked = !absent;
    if (key === "value" && (element instanceof HTMLInputElement || element instanceof HTMLTextAreaElement || element instanceof HTMLSelectElement)) {
      selected = absent ? "" : value;
      controlValue(element, selected);
    }
    const text = value == null || value === false ? null : String(value);
    if (getAttribute.call(element, key) !== text) {
      if (text == null) removeAttribute.call(element, key);
      else setAttribute.call(element, key, text);
    }
    if (key === "value") {
      if (element instanceof HTMLOptionElement) optionsChanged(element, owner);
      else if (element instanceof HTMLInputElement) syncControl(element);
    }
  }
  return (value) => {
    if (!bases) return write(name, value, style);
    const attrs = value && typeof value === "object" ? value : {};
    for (const [key, base] of bases) {
      if (!Object.prototype.hasOwnProperty.call(attrs, key)) {
        write(key, base);
        bases.delete(key);
        if (key === "value" && base == null) {
          if (element instanceof HTMLTextAreaElement) element.value = element.defaultValue;
          if (element instanceof HTMLSelectElement) {
            element.selectedIndex = -1;
            for (const option of Array.from(element.options)) {
              if (option.defaultSelected || !element.multiple && element.size <= 1 && element.selectedIndex < 0 && !option.disabled && !option.closest("optgroup[disabled]")) {
                option.selected = true;
              }
            }
          }
        }
      }
    }
    for (const [key, next] of Object.entries(attrs)) {
      if (/^on/i.test(key)) continue;
      if (!bases.has(key)) bases.set(key, getAttribute.call(element, key));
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
    } catch (error) {
      if (ref) entry = ref.deref();
      if (!entry) return;
      await void 0;
      failure2 = error;
    }
    const hosts = pending.get(entry);
    pending.delete(entry);
    for (const [finish, owner] of hosts) finish(cls, failure2, !cls && repeated(entry, owner, hosts));
    hosts.clear();
  }
}
function mountLazy(owner, element, entry, scope, branch, render) {
  const attached = () => {
    if (element.$kasperEffects !== null && element.parentNode) return true;
    destroyNode(element);
    return false;
  };
  if (entry.fallback) render(entry.fallback, true, attached);
  if (!attached()) return;
  const finish = (cls, error, silent) => {
    if (!attached()) return;
    const blocker = branch?.boundary.blocker;
    if (blocker) {
      if (!cls && !silent) branch.failed = true;
      if (!blocker.disposed) nextTick(() => finish(cls, error, silent));
      return;
    }
    if (cls) {
      try {
        destroyInstance(element);
        owner.destroy(element);
        element.replaceChildren();
        if (!attached()) return;
        render(cls, false, attached);
        attached();
        return;
      } catch (cause2) {
        removeNode(element);
        error = cause2;
      }
    }
    if (branch) branch.failed = true;
    if (!silent) handleError(error, "render", scope.get("$instance"));
  };
  const current = pending.get(entry);
  const hosts = current ?? new Attempt();
  hosts.set(finish, owner);
  if (!current) {
    pending.set(entry, hosts);
    void Attempt.load(entry);
  }
  trackEffect(element, hosts.delete.bind(hosts, finish));
}
class Boundary {
  constructor(parent, label = "boundary", outer, owner) {
    this.outer = outer;
    this.owner = owner;
    this.disposed = false;
    this.clearing = false;
    this.start = document.createComment(`${label}-start`);
    this.end = document.createComment(`${label}-end`);
    for (const marker of [this.start, this.end]) {
      if (parent instanceof Boundary) parent.insert(marker);
      else parent.appendChild(marker);
    }
  }
  // A structural update may still be in the signal queue (including an
  // earlier write in the same batch) or waiting for its DOM commit.
  get blocker() {
    if (this.disposed || this.clearing) return this;
    if (syncMount) return;
    if (isPending(this.owner, this) || isQueued(this.start.$kasperRefresh)) return this;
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
      for (const child of nodes) if (child.parentNode === parent) detach(child);
    });
  }
  insert(node) {
    this.end.parentNode?.insertBefore(node, this.end);
  }
  nodes() {
    const result = [];
    let current = this.start.nextSibling;
    while (current && current !== this.end) {
      result.push(current);
      current = current.nextSibling;
    }
    return result;
  }
  get parent() {
    return this.start.parentNode;
  }
}
function move(parent, node, before) {
  if (node.parentNode === parent && "moveBefore" in parent && typeof parent.moveBefore === "function") {
    parent.moveBefore(node, before);
  } else parent.insertBefore(node, before);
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
      if (row.failed || !pending2.has(key) || !(row.content instanceof Boundary) && !row.content.parentNode) {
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
      } catch (error) {
        if (group) remove(group);
        if (syncMount) throw error;
        failure2 ?? (failure2 = { error });
        continue;
      }
    }
    if (boundary.disposed) return;
    const content = row.content;
    const before = cursor.nextSibling;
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
  constructor(tag, attributes) {
    this.tag = tag;
    this.plain = [];
    this.shorthand = [];
    this.events = [];
    this.args = [];
    this.directives = /* @__PURE__ */ Object.create(null);
    this.source = attributes.slice();
    this.names = attributes.map((attr) => attr.name);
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
function captureSlots(children) {
  const slots = /* @__PURE__ */ Object.create(null);
  slots.default = [];
  for (const child of children) {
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
  if (parent instanceof Boundary) parent.insert(child);
  else parent?.appendChild(child);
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
  renderComponentInstance(instance, nodes, element, parent, slots, branch = this.branch) {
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
            this.destroy(element);
            if (signal2?.aborted) return;
            element.replaceChildren();
          }
          pending2 = false;
          if (slots) instance.$slots = slots;
          this.interpreter.scope = instanceScope(instance, parent);
          const mount = createdIn && createdIn === syncMount ? createdIn : void 0;
          inMount(() => this.createSiblings(nodes, element), mount);
          if (initial && !pass && !signal2?.aborted) observeResult(instance.onMount?.(), instance);
          if (!pending2 && !signal2?.aborted && updating !== instance) observeResult(instance.onRender?.(), instance);
          pass++;
        } while (pending2 && !signal2?.aborted);
      } catch (error) {
        if (element.$kasperInstance === instance) {
          if (initial) this.destroyInstance(element);
          this.destroy(element);
          element.replaceChildren();
        }
        throw error;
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
        const error = node ? bindingError(cause2, instance, node, this.mode) : cause2;
        if (node && syncMount) throw error;
        bindingFailed(cause2);
        untracked(() => handleError(error, "render", instance));
      }
    };
    return refresh;
  }
  transpile(nodes, entity, container) {
    const mount = claim(container);
    this.destroy(container);
    if (mounts.get(container) !== mount) return container;
    container.replaceChildren();
    this.bindMethods(entity);
    const scope = instanceScope(entity);
    try {
      this.renderIn(scope, void 0, () => inMount(() => this.createSiblings(nodes, container, mount), mount));
      return container;
    } catch (error) {
      if (mounts.get(container) === mount) this.destroy(container);
      if (mounts.get(container) === mount) container.replaceChildren();
      throw error;
    }
  }
  visitElementKNode(node, parent) {
    this.createElement(node, parent);
  }
  visitTextKNode(node, parent) {
    const dynamic = node.value.includes("{{");
    const text = document.createTextNode(dynamic ? "" : node.value);
    if (!insert(parent, text) || !dynamic) return;
    const boundary = this.branch?.boundary;
    const stop = this.scopedEffect(node, () => {
      const newValue = this.interpreter.render(node.value);
      const instance = this.interpreter.scope.get("$instance");
      queueUpdate(instance, () => {
        if (!disposed(text) && !boundary?.blocker && text.data !== newValue) {
          text.data = newValue;
          optionsChanged(text.parentNode, instance);
        }
      }, text);
    });
    trackEffect(text, stop);
  }
  visitAttributeKNode(node, parent) {
    if (!parent) return;
    const element = parent;
    if (!node.value.includes("{{")) {
      element.setAttribute(node.name, node.value);
      return;
    }
    trackEffect(element, this.scopedEffect(node, () => {
      Element.prototype.setAttribute.call(element, node.name, this.interpreter.render(node.value));
      if (node.name === "value") {
        if (element instanceof HTMLOptionElement) optionsChanged(element, this.interpreter.scope.get("$instance"));
        else if (element instanceof HTMLInputElement) syncControl(element);
      }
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
    trackBoundary(boundary, () => this.scopedEffect(expressions[0][1], () => {
      const parent2 = new Scope(this.interpreter.scope);
      let scope = parent2;
      let match;
      let source;
      try {
        match = expressions.find(([, attr, local]) => {
          scope = local ? new LocalScope(parent2) : parent2;
          if (local) {
            source = local;
            this.interpreter.execute(local.value, scope);
          }
          source = attr;
          return attr.name === "@else" || this.interpreter.execute(attr.value, scope);
        });
      } catch (error) {
        queueStructure(boundary, () => {
          active = void 0;
          boundary.clear();
        });
        bindingFailed(error);
        throw bindingError(error, boundary.owner, source, this.mode);
      }
      queueStructure(boundary, () => {
        const first = boundary.start.nextSibling;
        if (active && active.match === match && !active.failed) {
          scope.set("$ref", active.scope.values.$ref);
          active.scope.parent = scope.parent;
          active.scope.init(scope.values);
          refreshChildren(first, boundary.end);
          return;
        }
        active = void 0;
        boundary.clear();
        if (!match || boundary.disposed) return;
        const branch = { match, scope, boundary };
        try {
          this.renderIn(scope, branch, () => match[0].accept(this, boundary));
          if (scope.keyed) active = branch;
        } catch (error) {
          boundary.clear();
          throw error;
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
    trackBoundary(boundary, () => this.scopedEffect(each, () => {
      let task;
      try {
        const [name, indexKey, iterable] = this.interpreter.execute(each.value, originalScope, true);
        let index = 0;
        const rowScope = (item) => {
          const scope = new Scope(originalScope, { [name]: item }, !!keyAttr);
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
      } catch (error) {
        queueStructure(boundary, () => {
          mounted?.clear();
          boundary.clear();
        });
        throw error;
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
    } catch (error) {
      abortOwner(owner);
      throw error;
    }
  }
  createElement(node, parent) {
    let element;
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
      element = document.createElement(node.name);
      if (element instanceof HTMLSelectElement || selection.has(parent instanceof Boundary ? parent.parent : parent)) {
        selection.add(element);
      }
      restoreScope.set("$ref", element);
      if (this.registry[node.name]) {
        const argsAttr = attrs.args;
        const args = untracked(() => this.createComponentArgs(argsAttr));
        const slots = captureSlots(node.children);
        if (!insert(parent, element, mount)) return;
        if (argsAttr.length && restoreScope.keyed) {
          keyedArgs.add(args);
          element.$kasperRefresh = this.scopedRefresh(() => {
            Object.assign(args, this.createComponentArgs(argsAttr));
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
          const component = this.createInstance(entry.component, element, args);
          if (node.name === "router" && component instanceof Router) {
            const routeScope = new Scope(restoreScope, component);
            component.setRoutes(this.extractRoutes(node.children, void 0, routeScope));
          }
          this.renderComponentInstance(component, this.resolveNodes(node.name), element, restoreScope, slots);
        }
        return element;
      }
      for (const event of attrs.events) this.createEventListener(element, event);
      for (const attr of attrs.plain) attr.accept(this, element);
      for (const attr of attrs.shorthand) {
        const instance = restoreScope.get("$instance");
        const boundary = this.branch?.boundary;
        const write = attributeWriter(element, attr.name.slice(1), instance);
        trackEffect(element, this.scopedEffect(attr, () => {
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
        const instance = this.interpreter.scope.get("$instance");
        if (instance) {
          instance[propName] = element;
          trackEffect(element, () => {
            try {
              if (instance[propName] === element) instance[propName] = void 0;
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
      if (binding) {
        bindControl(element, () => this.interpreter.execute(binding.value), (fn) => this.scopedEffect(binding, fn));
      }
      if (!binding && element instanceof HTMLSelectElement) syncControl(element);
      return element;
    } catch (e) {
      if (element) removeNode(element);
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
    return (error) => handleError(bindingError(error, instance, attr, this.mode), "event", instance);
  }
  createEventListener(element, attr) {
    const owner = this.interpreter.scope;
    const instance = owner.get("$instance");
    bindEvent(element, attr.name, instance?.$abortController?.signal, (event) => {
      const listenerScope = new CallbackScope(owner, { $event: event });
      const report = this.eventReporter(instance, attr);
      try {
        observeResult(this.interpreter.execute(attr.value, listenerScope), instance, report);
      } catch (error) {
        report(error);
      }
    });
  }
  // The development hot-replacement engine disposes a host independently.
  destroyInstance(node) {
    destroyInstance(node);
  }
  destroy(container) {
    for (const child of Array.from(container.childNodes)) destroyNode(child);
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
  extractRoutes(children, parentGuard, scope) {
    return templateRoutes(children, (source) => this.interpreter.execute(source, scope), parentGuard ? [parentGuard] : []);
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
//# sourceMappingURL=data:application/json;charset=utf-8;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoia2FzcGVyLmpzIiwic291cmNlcyI6WyIuLi9zcmMvZXJyb3ItaGFuZGxlci50cyIsIi4uL3NyYy9hYm9ydC50cyIsIi4uL3NyYy90eXBlcy9jb2Rlcy50cyIsIi4uL3NyYy90eXBlcy9lcnJvci1jb2Rlcy50cyIsIi4uL3NyYy90eXBlcy9lcnJvci50cyIsIi4uL3NyYy9zaWduYWwudHMiLCIuLi9zcmMvcmVzb3VyY2UudHMiLCIuLi9zcmMvY29tcG9uZW50LnRzIiwiLi4vc3JjL3R5cGVzL2V4cHJlc3Npb25zLnRzIiwiLi4vc3JjL3R5cGVzL3Rva2VuLnRzIiwiLi4vc3JjL3R5cGVzL3Rva2VuLWlkcy50cyIsIi4uL3NyYy9leHByZXNzaW9uLXBhcnNlci50cyIsIi4uL3NyYy9pbnRlcnBvbGF0aW9uLnRzIiwiLi4vc3JjL3V0aWxzLnRzIiwiLi4vc3JjL3NjYW5uZXIudHMiLCIuLi9zcmMvc2NvcGUudHMiLCIuLi9zcmMvaW50ZXJwcmV0ZXIudHMiLCIuLi9zcmMvdHlwZXMvbm9kZXMudHMiLCIuLi9zcmMvdGVtcGxhdGUtcGFyc2VyLnRzIiwiLi4vc3JjL2RpYWdub3N0aWNzLnRzIiwiLi4vc3JjL2RvbS1saWZlY3ljbGUudHMiLCIuLi9zcmMvcm91dGVyLnRzIiwiLi4vc3JjL2V2ZW50cy50cyIsIi4uL3NyYy9zY2hlZHVsZXIudHMiLCIuLi9zcmMvY29udHJvbHMudHMiLCIuLi9zcmMvYXR0cmlidXRlcy50cyIsIi4uL3NyYy9sYXp5LnRzIiwiLi4vc3JjL2JvdW5kYXJ5LnRzIiwiLi4vc3JjL2tleWVkLnRzIiwiLi4vc3JjL3RlbXBsYXRlLWJpbmRpbmdzLnRzIiwiLi4vc3JjL3RyYW5zcGlsZXIudHMiLCIuLi9zcmMva2FzcGVyLnRzIiwiLi4vc3JjL2VsZW1lbnRzLnRzIl0sInNvdXJjZXNDb250ZW50IjpbIi8vLyA8cmVmZXJlbmNlIGxpYj1cImVzMjAyMS53ZWFrcmVmXCIgLz5cblxuZXhwb3J0IHR5cGUgRXJyb3JQaGFzZSA9ICdyZW5kZXInIHwgJ3dhdGNoZXInIHwgJ2V2ZW50JztcblxuZXhwb3J0IHR5cGUgRXJyb3JIYW5kbGVyRm4gPSAoXG4gIGVycm9yOiBFcnJvcixcbiAgY29udGV4dDogeyBjb21wb25lbnQ/OiBhbnk7IHBoYXNlOiBFcnJvclBoYXNlIH1cbikgPT4gdm9pZDtcblxubGV0IGdsb2JhbEhhbmRsZXI6IEVycm9ySGFuZGxlckZuIHwgbnVsbCA9IG51bGw7XG5cbmV4cG9ydCBmdW5jdGlvbiBzZXRFcnJvckhhbmRsZXIoaGFuZGxlcjogRXJyb3JIYW5kbGVyRm4gfCB1bmRlZmluZWQpOiB2b2lkIHtcbiAgZ2xvYmFsSGFuZGxlciA9IGhhbmRsZXIgPz8gbnVsbDtcbn1cblxuLy8gVGhyb3duIHZhbHVlcyBtYXkgbGFjayBhIHByb3RvdHlwZSBvciB0aHJvdyBkdXJpbmcgY29udmVyc2lvbi5cbmZ1bmN0aW9uIG5vcm1hbGl6ZShlcnJvcjogdW5rbm93bikge1xuICB0cnkgeyByZXR1cm4gZXJyb3IgaW5zdGFuY2VvZiBFcnJvciA/IGVycm9yIDogbmV3IEVycm9yKFN0cmluZyhlcnJvcikpOyB9XG4gIGNhdGNoIHsgcmV0dXJuIG5ldyBFcnJvcihcIlVua25vd24gZXJyb3JcIik7IH1cbn1cblxudHlwZSBSZXBvcnQgPSAoZXJyb3I6IHVua25vd24pID0+IHZvaWQ7XG5jb25zdCBoYW5kbGVycyA9IC8qIEBfX1BVUkVfXyAqLyBuZXcgV2Vha01hcDxvYmplY3QsIFdlYWtNYXA8V2Vha1JlZjxvYmplY3Q+LCBSZXBvcnQ+PigpO1xuXG4vLyBBIHBlbmRpbmcgcHJvbWlzZSBjYW4gb3V0bGl2ZSBhbiBlbnRpcmUgYXBwLiBLZWVwIHRoZSByZXBvcnRlciBhbGl2ZSBvbmx5XG4vLyB3aGlsZSBib3RoIGl0cyBvd25lciBhbmQgdGhpcyBwYXJ0aWN1bGFyIHByb21pc2UgcmVhY3Rpb24gYXJlIHJlYWNoYWJsZS5cbmZ1bmN0aW9uIHJlamVjdChyZWY6IFdlYWtSZWY8b2JqZWN0PiwgZXJyb3I6IHVua25vd24pIHtcbiAgY29uc3Qgb3duZXIgPSByZWYuZGVyZWYoKTtcbiAgaWYgKG93bmVyKSBoYW5kbGVycy5nZXQob3duZXIpPy5nZXQocmVmKT8uKGVycm9yKTtcbn1cblxuLy8gS2VlcCBhd2FpdCBpbiBpdHMgb3duIGZyYW1lIHNvIGEgc3VzcGVuZGVkIGNvbnRpbnVhdGlvbiBjYW5ub3QgcmV0YWluIHRoZVxuLy8gb3duZXIuIE5hdGl2ZSBhc3NpbWlsYXRpb24gYWxzbyBoYW5kbGVzIHRoZW5hYmxlcyB3aXRob3V0IHJlYWRpbmcgdGhlbiB0d2ljZS5cbmFzeW5jIGZ1bmN0aW9uIHNldHRsZShyZXN1bHQ6IHVua25vd24sIHJlcG9ydDogUmVwb3J0KSB7XG4gIHRyeSB7IGF3YWl0IHJlc3VsdDsgfSBjYXRjaCAoZXJyb3IpIHsgcmVwb3J0KGVycm9yKTsgfVxufVxuXG5mdW5jdGlvbiByZW5kZXJGYWlsdXJlKG93bmVyOiBvYmplY3QgfCB1bmRlZmluZWQsIGVycm9yOiB1bmtub3duKSB7XG4gIGhhbmRsZUVycm9yKGVycm9yLCBcInJlbmRlclwiLCBvd25lcik7XG59XG5cbmV4cG9ydCBmdW5jdGlvbiBvYnNlcnZlUmVzdWx0KHJlc3VsdDogdW5rbm93biwgb3duZXI/OiBvYmplY3QsIHJlcG9ydD86IFJlcG9ydCkge1xuICBpZiAoIXJlc3VsdCB8fCAodHlwZW9mIHJlc3VsdCAhPT0gXCJvYmplY3RcIiAmJiB0eXBlb2YgcmVzdWx0ICE9PSBcImZ1bmN0aW9uXCIpKSByZXR1cm47XG4gIC8vIEF2b2lkIHNjaGVkdWxpbmcgd29yayBmb3Igc3luY2hyb25vdXMgb2JqZWN0IHJlc3VsdHMuIEZvciBhIGN1c3RvbVxuICAvLyB0aGVuYWJsZSwgcmVhZCB0aGUgbWV0aG9kIG9uY2UgYW5kIGtlZXAgb25seSBpdHMgYWRvcHRlZCBwcm9taXNlLlxuICB0cnkge1xuICAgIGlmICghKHJlc3VsdCBpbnN0YW5jZW9mIFByb21pc2UpKSB7XG4gICAgICBjb25zdCB0aGVuID0gKHJlc3VsdCBhcyBQcm9taXNlTGlrZTx1bmtub3duPikudGhlbjtcbiAgICAgIGlmICh0eXBlb2YgdGhlbiAhPT0gXCJmdW5jdGlvblwiKSByZXR1cm47XG4gICAgICByZXN1bHQgPSBQcm9taXNlLnJlc29sdmUoeyB0aGVuOiBGdW5jdGlvbi5wcm90b3R5cGUuYmluZC5jYWxsKHRoZW4sIHJlc3VsdCkgfSk7XG4gICAgfVxuICB9IGNhdGNoIChlcnJvcikge1xuICAgIHJlc3VsdCA9IFByb21pc2UucmVqZWN0KGVycm9yKTtcbiAgfVxuICByZXBvcnQgPz89IHJlbmRlckZhaWx1cmUuYmluZChudWxsLCBvd25lcik7XG4gIGlmIChvd25lciAmJiB0eXBlb2YgV2Vha1JlZiAhPT0gXCJ1bmRlZmluZWRcIikge1xuICAgIGxldCBwZW5kaW5nID0gaGFuZGxlcnMuZ2V0KG93bmVyKTtcbiAgICBpZiAoIXBlbmRpbmcpIGhhbmRsZXJzLnNldChvd25lciwgcGVuZGluZyA9IG5ldyBXZWFrTWFwKCkpO1xuICAgIGNvbnN0IHJlZiA9IG5ldyBXZWFrUmVmKG93bmVyKTtcbiAgICBwZW5kaW5nLnNldChyZWYsIHJlcG9ydCk7XG4gICAgLy8gQSBjbG9zdXJlIGhlcmUgY2FuIGNhcHR1cmUgb3duZXIgYWZ0ZXIgbWluaWZpZXIgaW5saW5pbmcuXG4gICAgcmVwb3J0ID0gcmVqZWN0LmJpbmQobnVsbCwgcmVmKTtcbiAgfVxuICB2b2lkIHNldHRsZShyZXN1bHQsIHJlcG9ydCk7XG59XG5cbmV4cG9ydCBmdW5jdGlvbiBoYW5kbGVFcnJvcihlcnJvcjogdW5rbm93biwgcGhhc2U6IEVycm9yUGhhc2UsIGNvbXBvbmVudD86IGFueSk6IHZvaWQge1xuICBjb25zdCBlcnIgPSBub3JtYWxpemUoZXJyb3IpO1xuICBjb25zdCBsb2cgPSAoKSA9PiB7XG4gICAgdHJ5IHsgY29uc29sZS5lcnJvcihgW0thc3Blcl0gRXJyb3IgZHVyaW5nICR7cGhhc2V9OmAsIGVycik7IH1cbiAgICBjYXRjaCB7IC8qIGEgYnJva2VuIGxvZ2dlciBtdXN0IG5vdCBpbnRlcnJ1cHQgb3RoZXIgYXBwbGljYXRpb25zICovIH1cbiAgfTtcbiAgY29uc3QgZmFsbGJhY2sgPSAoKSA9PiB7XG4gICAgdHJ5IHtcbiAgICAgIGNvbnN0IGhhbmRsZXIgPSBjb21wb25lbnQ/LnRyYW5zcGlsZXI/Lm9uRXJyb3IgPz8gZ2xvYmFsSGFuZGxlcjtcbiAgICAgIGlmIChoYW5kbGVyKSByZXR1cm4gb2JzZXJ2ZVJlc3VsdChoYW5kbGVyKGVyciwgeyBjb21wb25lbnQ6IGNvbXBvbmVudCwgcGhhc2U6IHBoYXNlIH0pLCBjb21wb25lbnQsIGxvZyk7XG4gICAgfSBjYXRjaCB7IC8qIGxvZyB0aGUgb3JpZ2luYWwgZmFpbHVyZSAqLyB9XG4gICAgbG9nKCk7XG4gIH07XG4gIHRyeSB7XG4gICAgY29uc3QgbG9jYWwgPSBjb21wb25lbnQ/Lm9uRXJyb3I7XG4gICAgaWYgKHR5cGVvZiBsb2NhbCA9PT0gXCJmdW5jdGlvblwiKSByZXR1cm4gb2JzZXJ2ZVJlc3VsdChSZWZsZWN0LmFwcGx5KGxvY2FsLCBjb21wb25lbnQsIFtlcnIsIHBoYXNlXSksIGNvbXBvbmVudCwgZmFsbGJhY2spO1xuICB9IGNhdGNoIHsgLyogdHJ5IHRoZSBhcHBsaWNhdGlvbiBoYW5kbGVyICovIH1cbiAgZmFsbGJhY2soKTtcbn1cbiIsIi8vIFY4IG1heSBrZWVwIGV2ZXJ5IHJlY2VpdmVyIG9uIHRoZSBjYWxsIHN0YWNrIHJlYWNoYWJsZSB2aWEgc2lnbmFsLnJlYXNvbi5cbi8vIFJlc29sdmUgdGhlIGxhenkgc3RhY2sgYmVmb3JlIHNoYXJpbmcgYSBmcmVzaCBjYW5jZWxsYXRpb24gd2l0aCBsaXN0ZW5lcnMuXG5leHBvcnQgZnVuY3Rpb24gYWJvcnRPd25lcihvd25lcj86IEFib3J0Q29udHJvbGxlcikge1xuICBpZiAoIW93bmVyKSByZXR1cm47XG4gIGNvbnN0IHJlYXNvbiA9IG5ldyBET01FeGNlcHRpb24oXCJPcGVyYXRpb24gYWJvcnRlZFwiLCBcIkFib3J0RXJyb3JcIik7XG4gIHRyeSB7IHZvaWQgcmVhc29uLnN0YWNrOyB9IGNhdGNoIHsgLyogY3VzdG9tIHN0YWNrIGZvcm1hdHRlciAqLyB9XG4gIG93bmVyLmFib3J0KHJlYXNvbik7XG59XG4iLCIvLyBHZW5lcmF0ZWQgZnJvbSBlcnJvci1jb2Rlcy50cyBieSBwbnBtIGdlbmVyYXRvci5cbmV4cG9ydCBjb25zdCBST09UX0VMRU1FTlRfTk9UX0ZPVU5EID0gXCJLMDAxLTFcIjtcbmV4cG9ydCBjb25zdCBFTlRSWV9DT01QT05FTlRfTk9UX0ZPVU5EID0gXCJLMDAxLTJcIjtcbmV4cG9ydCBjb25zdCBVTlRFUk1JTkFURURfQ09NTUVOVCA9IFwiSzAwMi0xXCI7XG5leHBvcnQgY29uc3QgVU5URVJNSU5BVEVEX1NUUklORyA9IFwiSzAwMi0yXCI7XG5leHBvcnQgY29uc3QgVU5FWFBFQ1RFRF9DSEFSQUNURVIgPSBcIkswMDItM1wiO1xuZXhwb3J0IGNvbnN0IFVORVhQRUNURURfRU9GID0gXCJLMDAzLTFcIjtcbmV4cG9ydCBjb25zdCBVTkVYUEVDVEVEX0NMT1NJTkdfVEFHID0gXCJLMDAzLTJcIjtcbmV4cG9ydCBjb25zdCBFWFBFQ1RFRF9UQUdfTkFNRSA9IFwiSzAwMy0zXCI7XG5leHBvcnQgY29uc3QgRVhQRUNURURfQ0xPU0lOR19CUkFDS0VUID0gXCJLMDAzLTRcIjtcbmV4cG9ydCBjb25zdCBFWFBFQ1RFRF9DTE9TSU5HX1RBRyA9IFwiSzAwMy01XCI7XG5leHBvcnQgY29uc3QgQkxBTktfQVRUUklCVVRFX05BTUUgPSBcIkswMDMtNlwiO1xuZXhwb3J0IGNvbnN0IE1JU1BMQUNFRF9DT05ESVRJT05BTCA9IFwiSzAwMy03XCI7XG5leHBvcnQgY29uc3QgRFVQTElDQVRFX0lGID0gXCJLMDAzLThcIjtcbmV4cG9ydCBjb25zdCBNVUxUSVBMRV9TVFJVQ1RVUkFMX0RJUkVDVElWRVMgPSBcIkswMDMtOVwiO1xuZXhwb3J0IGNvbnN0IFVORVhQRUNURURfVE9LRU4gPSBcIkswMDQtMVwiO1xuZXhwb3J0IGNvbnN0IElOVkFMSURfTFZBTFVFID0gXCJLMDA0LTJcIjtcbmV4cG9ydCBjb25zdCBFWFBFQ1RFRF9FWFBSRVNTSU9OID0gXCJLMDA0LTNcIjtcbmV4cG9ydCBjb25zdCBJTlZBTElEX0RJQ1RJT05BUllfS0VZID0gXCJLMDA0LTRcIjtcbmV4cG9ydCBjb25zdCBJTlZBTElEX1BPU1RGSVhfTFZBTFVFID0gXCJLMDA1LTFcIjtcbmV4cG9ydCBjb25zdCBVTktOT1dOX0JJTkFSWV9PUEVSQVRPUiA9IFwiSzAwNS0yXCI7XG5leHBvcnQgY29uc3QgSU5WQUxJRF9QUkVGSVhfUlZBTFVFID0gXCJLMDA1LTNcIjtcbmV4cG9ydCBjb25zdCBVTktOT1dOX1VOQVJZX09QRVJBVE9SID0gXCJLMDA1LTRcIjtcbmV4cG9ydCBjb25zdCBOT1RfQV9GVU5DVElPTiA9IFwiSzAwNS01XCI7XG5leHBvcnQgY29uc3QgTk9UX0FfQ0xBU1MgPSBcIkswMDUtNlwiO1xuZXhwb3J0IGNvbnN0IENJUkNVTEFSX0NPTVBVVEVEID0gXCJLMDA2LTFcIjtcbmV4cG9ydCBjb25zdCBSVU5USU1FX0VSUk9SID0gXCJLMDA3LTFcIjtcbmV4cG9ydCBjb25zdCBNSVNTSU5HX1JFUVVJUkVEX0FUVFIgPSBcIkswMDctMlwiO1xuIiwiLy8gUHVibGljIG5hbWVzLCB2YWx1ZXMgYW5kIGVudW1lcmF0aW9uIG9yZGVyLiBSdW4gcG5wbSBnZW5lcmF0b3IgYWZ0ZXIgZWRpdGluZy5cbmV4cG9ydCBjb25zdCBLRXJyb3JDb2RlID0ge1xuICAvLyBCb290c3RyYXBcbiAgUk9PVF9FTEVNRU5UX05PVF9GT1VORDogXCJLMDAxLTFcIixcbiAgRU5UUllfQ09NUE9ORU5UX05PVF9GT1VORDogXCJLMDAxLTJcIixcbiAgLy8gU2Nhbm5lclxuICBVTlRFUk1JTkFURURfQ09NTUVOVDogXCJLMDAyLTFcIixcbiAgVU5URVJNSU5BVEVEX1NUUklORzogXCJLMDAyLTJcIixcbiAgVU5FWFBFQ1RFRF9DSEFSQUNURVI6IFwiSzAwMi0zXCIsXG4gIC8vIFRlbXBsYXRlIFBhcnNlclxuICBVTkVYUEVDVEVEX0VPRjogXCJLMDAzLTFcIixcbiAgVU5FWFBFQ1RFRF9DTE9TSU5HX1RBRzogXCJLMDAzLTJcIixcbiAgRVhQRUNURURfVEFHX05BTUU6IFwiSzAwMy0zXCIsXG4gIEVYUEVDVEVEX0NMT1NJTkdfQlJBQ0tFVDogXCJLMDAzLTRcIixcbiAgRVhQRUNURURfQ0xPU0lOR19UQUc6IFwiSzAwMy01XCIsXG4gIEJMQU5LX0FUVFJJQlVURV9OQU1FOiBcIkswMDMtNlwiLFxuICBNSVNQTEFDRURfQ09ORElUSU9OQUw6IFwiSzAwMy03XCIsXG4gIERVUExJQ0FURV9JRjogXCJLMDAzLThcIixcbiAgTVVMVElQTEVfU1RSVUNUVVJBTF9ESVJFQ1RJVkVTOiBcIkswMDMtOVwiLFxuICAvLyBFeHByZXNzaW9uIFBhcnNlclxuICBVTkVYUEVDVEVEX1RPS0VOOiBcIkswMDQtMVwiLFxuICBJTlZBTElEX0xWQUxVRTogXCJLMDA0LTJcIixcbiAgRVhQRUNURURfRVhQUkVTU0lPTjogXCJLMDA0LTNcIixcbiAgSU5WQUxJRF9ESUNUSU9OQVJZX0tFWTogXCJLMDA0LTRcIixcbiAgLy8gSW50ZXJwcmV0ZXJcbiAgSU5WQUxJRF9QT1NURklYX0xWQUxVRTogXCJLMDA1LTFcIixcbiAgVU5LTk9XTl9CSU5BUllfT1BFUkFUT1I6IFwiSzAwNS0yXCIsXG4gIElOVkFMSURfUFJFRklYX1JWQUxVRTogXCJLMDA1LTNcIixcbiAgVU5LTk9XTl9VTkFSWV9PUEVSQVRPUjogXCJLMDA1LTRcIixcbiAgTk9UX0FfRlVOQ1RJT046IFwiSzAwNS01XCIsXG4gIE5PVF9BX0NMQVNTOiBcIkswMDUtNlwiLFxuICAvLyBSZWFjdGl2aXR5XG4gIENJUkNVTEFSX0NPTVBVVEVEOiBcIkswMDYtMVwiLFxuICAvLyBSdW50aW1lXG4gIFJVTlRJTUVfRVJST1I6IFwiSzAwNy0xXCIsXG4gIE1JU1NJTkdfUkVRVUlSRURfQVRUUjogXCJLMDA3LTJcIixcbn0gYXMgY29uc3Q7XG4iLCJpbXBvcnQgdHlwZSB7IEtFcnJvckNvZGUgfSBmcm9tIFwiLi9lcnJvci1jb2Rlc1wiO1xuZXhwb3J0IHsgS0Vycm9yQ29kZSB9IGZyb20gXCIuL2Vycm9yLWNvZGVzXCI7XG5cbmV4cG9ydCB0eXBlIEtFcnJvckNvZGVUeXBlID0gKHR5cGVvZiBLRXJyb3JDb2RlKVtrZXlvZiB0eXBlb2YgS0Vycm9yQ29kZV07XG5cbmV4cG9ydCBjb25zdCBFcnJvclRlbXBsYXRlczogUmVjb3JkPEtFcnJvckNvZGVUeXBlLCAoYXJnczogYW55KSA9PiBzdHJpbmc+ID0ge1xuICBcIkswMDEtMVwiOiAoYSkgPT4gYFJvb3QgZWxlbWVudCBub3QgZm91bmQ6ICR7YS5yb290fWAsXG4gIFwiSzAwMS0yXCI6IChhKSA9PiBgRW50cnkgY29tcG9uZW50IDwke2EudGFnfT4gbm90IGZvdW5kIGluIHJlZ2lzdHJ5LmAsXG4gIFxuICBcIkswMDItMVwiOiAoKSA9PiAnVW50ZXJtaW5hdGVkIGNvbW1lbnQuIEV4cGVjdGVkIFwiKi9cIicsXG4gIFwiSzAwMi0yXCI6IChhKSA9PiBgVW50ZXJtaW5hdGVkIHN0cmluZy4gRXhwZWN0ZWQgJHthLnF1b3RlfWAsXG4gIFwiSzAwMi0zXCI6IChhKSA9PiBgVW5leHBlY3RlZCBjaGFyYWN0ZXIgJyR7YS5jaGFyfSdgLFxuXG4gIFwiSzAwMy0xXCI6IChhKSA9PiBgVW5leHBlY3RlZCBlbmQgb2YgZmlsZS4gJHthLmVvZkVycm9yfWAsXG4gIFwiSzAwMy0yXCI6ICgpID0+IFwiVW5leHBlY3RlZCBjbG9zaW5nIHRhZ1wiLFxuICBcIkswMDMtM1wiOiAoKSA9PiBcIkV4cGVjdGVkIGEgdGFnIG5hbWVcIixcbiAgXCJLMDAzLTRcIjogKCkgPT4gXCJFeHBlY3RlZCBjbG9zaW5nIHRhZyA+XCIsXG4gIFwiSzAwMy01XCI6IChhKSA9PiBgRXhwZWN0ZWQgPC8ke2EubmFtZX0+YCxcbiAgXCJLMDAzLTZcIjogKCkgPT4gXCJCbGFuayBhdHRyaWJ1dGUgbmFtZVwiLFxuICBcIkswMDMtN1wiOiAoYSkgPT4gYEAke2EubmFtZX0gbXVzdCBiZSBwcmVjZWRlZCBieSBhbiBAaWYgb3IgQGVsc2VpZiBibG9jay5gLFxuICBcIkswMDMtOFwiOiAoKSA9PiBcIlVzZSBvbmx5IG9uZSBvZiBAaWYsIEBlbHNlaWYgb3IgQGVsc2UgcGVyIGVsZW1lbnQuXCIsXG4gIFwiSzAwMy05XCI6ICgpID0+IFwiTXVsdGlwbGUgc3RydWN0dXJhbCBkaXJlY3RpdmVzLiBOZXN0IEBpZiBhbmQgQGVhY2ggdXNpbmcgPHZvaWQ+LlwiLFxuXG4gIFwiSzAwNC0xXCI6IChhKSA9PiBgJHthLm1lc3NhZ2V9LCB1bmV4cGVjdGVkIHRva2VuIFwiJHthLnRva2VufVwiYCxcbiAgXCJLMDA0LTJcIjogKCkgPT4gXCJJbnZhbGlkIGFzc2lnbm1lbnQgdGFyZ2V0LlwiLFxuICBcIkswMDQtM1wiOiAoYSkgPT4gYEV4cGVjdGVkIGV4cHJlc3Npb24sIHVuZXhwZWN0ZWQgdG9rZW4gXCIke2EudG9rZW59XCJgLFxuICBcIkswMDQtNFwiOiAoYSkgPT4gYEV4cGVjdGVkIGEgc3RyaW5nLCBudW1iZXIgb3IgaWRlbnRpZmllciBhcyBrZXksIHVuZXhwZWN0ZWQgdG9rZW4gJHthLnRva2VufWAsXG5cbiAgXCJLMDA1LTFcIjogKGEpID0+IGBJbnZhbGlkIHBvc3RmaXggdGFyZ2V0OiAke2EuZW50aXR5fWAsXG4gIFwiSzAwNS0yXCI6IChhKSA9PiBgVW5rbm93biBiaW5hcnkgb3BlcmF0b3IgJHthLm9wZXJhdG9yfWAsXG4gIFwiSzAwNS0zXCI6IChhKSA9PiBgSW52YWxpZCBwcmVmaXggdGFyZ2V0OiAke2EucmlnaHR9YCxcbiAgXCJLMDA1LTRcIjogKGEpID0+IGBVbmtub3duIHVuYXJ5IG9wZXJhdG9yICR7YS5vcGVyYXRvcn1gLFxuICBcIkswMDUtNVwiOiAoYSkgPT4gYCR7YS5jYWxsZWV9IGlzIG5vdCBhIGZ1bmN0aW9uYCxcbiAgXCJLMDA1LTZcIjogKGEpID0+IGAnJHthLmNsYXp6fScgaXMgbm90IGEgY29uc3RydWN0b3IuYCxcblxuICBcIkswMDYtMVwiOiAoKSA9PiBcIkNpcmN1bGFyIGRlcGVuZGVuY3kgZGV0ZWN0ZWQgaW4gY29tcHV0ZWQgc2lnbmFsXCIsXG5cbiAgXCJLMDA3LTFcIjogKGEpID0+IGEubWVzc2FnZSxcbiAgXCJLMDA3LTJcIjogKGEpID0+IGEubWVzc2FnZSxcbn07XG5cbmZ1bmN0aW9uIGNvZGVTbmlwcGV0KHNvdXJjZTogc3RyaW5nLCBsaW5lOiBudW1iZXIsIGNvbDogbnVtYmVyKTogc3RyaW5nIHtcbiAgY29uc3QgbGluZXMgPSBzb3VyY2Uuc3BsaXQoXCJcXG5cIik7XG4gIGNvbnN0IGVycm9yTGluZSA9IGxpbmUgLSAxO1xuICBjb25zdCBzdGFydCA9IE1hdGgubWF4KDAsIGVycm9yTGluZSAtIDIpO1xuXG4gIGxldCByZXN1bHQgPSBcIlwiO1xuICBmb3IgKGxldCBpID0gc3RhcnQ7IGkgPCBsaW5lcy5sZW5ndGggJiYgaSA8PSBlcnJvckxpbmUgKyAyOyBpKyspIHtcbiAgICByZXN1bHQgKz0gYFxcbiAgJHtpID09PSBlcnJvckxpbmUgPyBcIj5cIiA6IFwiIFwifSB8ICR7bGluZXNbaV19YDtcbiAgICBpZiAoaSA9PT0gZXJyb3JMaW5lICYmIGNvbCA+IDApIHJlc3VsdCArPSBcIlxcblwiICsgXCIgXCIucmVwZWF0KDUgKyBjb2wpICsgXCJeXCI7XG4gIH1cbiAgcmV0dXJuIHJlc3VsdDtcbn1cblxuZXhwb3J0IGludGVyZmFjZSBLYXNwZXJFcnJvck9wdGlvbnMge1xuICBsaW5lPzogbnVtYmVyO1xuICBjb2w/OiBudW1iZXI7XG4gIHRhZz86IHN0cmluZztcbiAgc291cmNlPzogc3RyaW5nO1xufVxuXG5leHBvcnQgaW50ZXJmYWNlIEthc3BlckRpYWdub3N0aWMge1xuICBjb2RlOiBLRXJyb3JDb2RlVHlwZTtcbiAgbWVzc2FnZTogc3RyaW5nO1xuICBmaWxlPzogc3RyaW5nO1xuICBsaW5lPzogbnVtYmVyO1xuICBjb2x1bW4/OiBudW1iZXI7XG4gIGNvbXBvbmVudD86IHN0cmluZztcbiAgdGFnPzogc3RyaW5nO1xuICBkaXJlY3RpdmU/OiBzdHJpbmc7XG4gIGhpbnQ/OiBzdHJpbmc7XG59XG5cbmV4cG9ydCBjbGFzcyBLYXNwZXJFcnJvciBleHRlbmRzIEVycm9yIHtcbiAgcHVibGljIGxpbmU/OiBudW1iZXI7XG4gIHB1YmxpYyBjb2w/OiBudW1iZXI7XG4gIHB1YmxpYyB0YWdOYW1lPzogc3RyaW5nO1xuICBwdWJsaWMgZmlsZT86IHN0cmluZztcbiAgcHVibGljIGNvbXBvbmVudD86IHN0cmluZztcbiAgcHVibGljIGRpcmVjdGl2ZT86IHN0cmluZztcbiAgcHVibGljIGhpbnQ/OiBzdHJpbmc7XG4gIHB1YmxpYyBjYXVzZT86IHVua25vd247XG5cbiAgY29uc3RydWN0b3IoXG4gICAgcHVibGljIGNvZGU6IEtFcnJvckNvZGVUeXBlLFxuICAgIHB1YmxpYyBhcmdzOiBhbnkgPSB7fSxcbiAgICBvcHRpb25zOiBLYXNwZXJFcnJvck9wdGlvbnMgPSB7fVxuICApIHtcbiAgICBjb25zdCB7IGxpbmUsIGNvbCwgdGFnLCBzb3VyY2UgfSA9IG9wdGlvbnM7XG5cbiAgICBjb25zdCBpc0RldiA9XG4gICAgICB0eXBlb2YgcHJvY2VzcyAhPT0gXCJ1bmRlZmluZWRcIlxuICAgICAgICA/IHByb2Nlc3MuZW52Lk5PREVfRU5WICE9PSBcInByb2R1Y3Rpb25cIlxuICAgICAgICA6IChpbXBvcnQubWV0YSBhcyBhbnkpLmVudj8uTU9ERSAhPT0gXCJwcm9kdWN0aW9uXCI7XG5cbiAgICBjb25zdCB0ZW1wbGF0ZSA9IEVycm9yVGVtcGxhdGVzW2NvZGVdO1xuICAgIGNvbnN0IG1lc3NhZ2UgPSB0ZW1wbGF0ZVxuICAgICAgPyB0ZW1wbGF0ZShhcmdzKVxuICAgICAgOiAodHlwZW9mIGFyZ3MgPT09ICdzdHJpbmcnID8gYXJncyA6IFwiVW5rbm93biBlcnJvclwiKTtcblxuICAgIGxldCB0ZXh0ID0gYFske2NvZGV9XSAke21lc3NhZ2V9YDtcbiAgICBpZiAodGFnKSB0ZXh0ICs9IGBcXG4gIGF0IDwke3RhZ30+YDtcbiAgICBpZiAobGluZSAhPT0gdW5kZWZpbmVkICYmIHNvdXJjZSkgdGV4dCArPSBjb2RlU25pcHBldChzb3VyY2UsIGxpbmUsIGNvbCA/PyAwKTtcbiAgICBpZiAoaXNEZXYpIHRleHQgKz0gYFxcblxcblNlZTogaHR0cHM6Ly9rYXNwZXJqcy50b3AvcmVmZXJlbmNlL2Vycm9ycyMke2NvZGUudG9Mb3dlckNhc2UoKS5yZXBsYWNlKFwiLlwiLCBcIlwiKX1cXG5gO1xuICAgIHN1cGVyKHRleHQpO1xuICAgIHRoaXMubmFtZSA9IFwiS2FzcGVyRXJyb3JcIjtcbiAgICB0aGlzLmxpbmUgPSBsaW5lO1xuICAgIHRoaXMuY29sID0gY29sO1xuICAgIHRoaXMudGFnTmFtZSA9IHRhZztcbiAgfVxuXG4gIHB1YmxpYyB0b0pTT04oKTogS2FzcGVyRGlhZ25vc3RpYyB7XG4gICAgY29uc3QgeyBjb2RlLCBtZXNzYWdlLCBmaWxlLCBsaW5lLCBjb2wsIGNvbXBvbmVudCwgdGFnTmFtZSwgZGlyZWN0aXZlLCBoaW50IH0gPSB0aGlzO1xuICAgIC8vIERvIG5vdCBzZXJpYWxpemUgdXNlciBhcmd1bWVudHMsIERPTSBvYmplY3RzIG9yIGNpcmN1bGFyIGVycm9yIGNhdXNlcy5cbiAgICByZXR1cm4geyBjb2RlOiBjb2RlLCBtZXNzYWdlOiBtZXNzYWdlLCBmaWxlOiBmaWxlLCBsaW5lOiBsaW5lLCBjb2x1bW46IGNvbCxcbiAgICAgIGNvbXBvbmVudDogY29tcG9uZW50LCB0YWc6IHRhZ05hbWUsIGRpcmVjdGl2ZTogZGlyZWN0aXZlLCBoaW50OiBoaW50IH07XG4gIH1cblxuICBwdWJsaWMgd2l0aFRhZyh0YWdOYW1lOiBzdHJpbmcpOiB0aGlzIHtcbiAgICBpZiAoIXRoaXMudGFnTmFtZSkge1xuICAgICAgdGhpcy50YWdOYW1lID0gdGFnTmFtZTtcbiAgICAgIHRoaXMubWVzc2FnZSArPSBgXFxuICBhdCA8JHt0YWdOYW1lfT5gO1xuICAgIH1cbiAgICByZXR1cm4gdGhpcztcbiAgfVxufVxuIiwiaW1wb3J0ICogYXMgS0Vycm9yQ29kZSBmcm9tIFwiLi90eXBlcy9jb2Rlc1wiO1xuaW1wb3J0IHsgS2FzcGVyRXJyb3IgfSBmcm9tIFwiLi90eXBlcy9lcnJvclwiO1xuaW1wb3J0IHsgb2JzZXJ2ZVJlc3VsdCwgaGFuZGxlRXJyb3IgfSBmcm9tIFwiLi9lcnJvci1oYW5kbGVyXCI7XG5cbnR5cGUgTGlzdGVuZXIgPSAoKSA9PiB2b2lkO1xudHlwZSBTdWJzY3JpYmVyID0gTGlzdGVuZXIgJiB7IGRlcml2ZWQ/OiBDb21wdXRlZFNpZ25hbDxhbnk+OyBjYXVzZT86IFdyaXRlIHwgbnVsbDsgY3Vyc29yPzogbnVtYmVyIH07XG5cbmV4cG9ydCBmdW5jdGlvbiBpc1F1ZXVlZChydW4/OiBTdWJzY3JpYmVyKSB7XG4gIHJldHVybiBydW4/LmNhdXNlICE9PSB1bmRlZmluZWQ7XG59XG5cbmludGVyZmFjZSBPYnNlcnZlciB7XG4gIGZuOiBTdWJzY3JpYmVyO1xuICBkZXBzOiBTaWduYWw8YW55PltdO1xuICBzdG9wcGVkOiBib29sZWFuO1xufVxubGV0IGFjdGl2ZUVmZmVjdDogT2JzZXJ2ZXIgfCB1bmRlZmluZWQ7XG5cbi8vIEEgc3RydWN0dXJhbCByZW5kZXIgbWF5IGJlIGNhbmNlbGVkLiBMZWF2ZSB0aGUgY3VycmVudCBiaW5kaW5nJ3Ncbi8vIHN1YnNjcmlwdGlvbnMgaW50YWN0IHVudGlsIGl0IGlzIGFjdHVhbGx5IHJlZnJlc2hlZCBvciBkaXNwb3NlZC5cbmV4cG9ydCBmdW5jdGlvbiByZXRhaW5EZXBlbmRlbmNpZXMoKSB7XG4gIGlmIChhY3RpdmVFZmZlY3QpIGFjdGl2ZUVmZmVjdC5mbi5jdXJzb3IgPSBhY3RpdmVFZmZlY3QuZGVwcy5sZW5ndGg7XG59XG5cbmZ1bmN0aW9uIHRyaW0ob2JzZXJ2ZXI6IE9ic2VydmVyLCBsZW5ndGg6IG51bWJlcikge1xuICB3aGlsZSAob2JzZXJ2ZXIuZGVwcy5sZW5ndGggPiBsZW5ndGgpIG9ic2VydmVyLmRlcHMucG9wKCkhLnVuc3Vic2NyaWJlKG9ic2VydmVyLmZuKTtcbn1cblxuZXhwb3J0IGZ1bmN0aW9uIHVudHJhY2tlZDxUPihmbjogKCkgPT4gVCk6IFQge1xuICBjb25zdCBwYXJlbnQgPSBhY3RpdmVFZmZlY3Q7XG4gIGFjdGl2ZUVmZmVjdCA9IHVuZGVmaW5lZDtcbiAgdHJ5IHsgcmV0dXJuIGZuKCk7IH0gZmluYWxseSB7IGFjdGl2ZUVmZmVjdCA9IHBhcmVudDsgfVxufVxuXG5sZXQgYmF0Y2hpbmcgPSBmYWxzZTtcbmxldCBmbHVzaGluZyA9IGZhbHNlO1xuY29uc3QgY29tcHV0ZWRRdWV1ZTogQ29tcHV0ZWRTaWduYWw8YW55PltdID0gW107XG5sZXQgZ2VuZXJhdGlvbiA9IDE7XG5sZXQgbWFya0luZGV4ID0gMDtcbmxldCBzZXR0bGluZyA9IGZhbHNlO1xubGV0IG5lc3RpbmcgPSAwO1xubGV0IGxpbWl0OiBFcnJvciB8IHVuZGVmaW5lZDtcbmxldCBzZXR0bGVtZW50ID0gMDtcbi8vIERpcmVjdCByZWFkcyBjYW4gdGhyb3cgaW1tZWRpYXRlbHkuIFN1cmZhY2UgdGhlIGZpcnN0IHF1ZXVlZCBmYWlsdXJlIGFmdGVyXG4vLyBhbGwgb3RoZXIgc3Vic2NyaWJlcnMgaGF2ZSBoYWQgYSBjaGFuY2UgdG8gcnVuLlxubGV0IGZhaWx1cmU6IHsgZXJyb3I6IHVua25vd24gfSB8IHVuZGVmaW5lZDtcbmNvbnN0IGVmZmVjdHM6IFN1YnNjcmliZXJbXSA9IFtdO1xuY29uc3Qgbm90aWZpY2F0aW9uczogTGlzdGVuZXJbXSA9IFtdO1xuLy8gUHVyZSBjb21wdXRlZCBwcm9wYWdhdGlvbiBwYXNzZXMgdGhlIGluY29taW5nIGxpbmsgdGhyb3VnaCB1bmNoYW5nZWQuXG4vLyBDb3VudCBlYWNoIGRlc3RpbmF0aW9uIG9uY2UgcGVyIHJ1biwga2VlcGluZyBpbmRpdmlkdWFsIG5vdGlmaWNhdGlvbnMgZGlzdGluY3QuXG50eXBlIFdyaXRlID0geyB0YXJnZXQ6IFNpZ25hbDxhbnk+OyBwYXJlbnQ6IFdyaXRlIHwgbnVsbDsgcmVwbGF5cz86IG51bWJlciB9O1xubGV0IGNhdXNlOiBXcml0ZSB8IG51bGwgPSBudWxsO1xubGV0IGRlc3RpbmF0aW9uczogKFdyaXRlICYgeyBvdGhlcnM/OiBTZXQ8U2lnbmFsPGFueT4+IH0pIHwgdW5kZWZpbmVkO1xubGV0IHJ1bnM6IE1hcDxTaWduYWw8YW55PiwgbnVtYmVyPiB8IHVuZGVmaW5lZDtcbmxldCB3YXRjaGVyOiBXYXRjaGVyPGFueT4gfCB1bmRlZmluZWQ7XG5sZXQgYmxvY2tlZDogTWFwPFdhdGNoZXI8YW55PiwgV3JpdGU+IHwgdW5kZWZpbmVkO1xuXG5mdW5jdGlvbiBmaXJzdFdyaXRlKHRhcmdldDogU2lnbmFsPGFueT4sIGxpbms6IFdyaXRlIHwgbnVsbCkge1xuICBsZXQgZmlyc3Q6IFdyaXRlIHwgdW5kZWZpbmVkO1xuICBmb3IgKDsgbGluazsgbGluayA9IGxpbmsucGFyZW50KSBpZiAobGluay50YXJnZXQgPT09IHRhcmdldCkgZmlyc3QgPSBsaW5rO1xuICByZXR1cm4gZmlyc3Q7XG59XG5cbmZ1bmN0aW9uIHRyYWNlV3JpdGUodGFyZ2V0OiBTaWduYWw8YW55Pikge1xuICBpZiAoIWZsdXNoaW5nICYmICFzZXR0bGluZykgcmV0dXJuIG51bGw7XG4gIGNvbnN0IGxpbmsgPSB7IHRhcmdldDogdGFyZ2V0LCBwYXJlbnQ6IGNhdXNlIH07XG4gIGlmIChkZXN0aW5hdGlvbnM/LnRhcmdldCA9PT0gdGFyZ2V0IHx8IGRlc3RpbmF0aW9ucz8ub3RoZXJzPy5oYXModGFyZ2V0KSkgcmV0dXJuIGxpbms7XG4gIGlmIChjYXVzZSkge1xuICAgIHJ1bnMgPz89IG5ldyBNYXAoKTtcbiAgICBjb25zdCBjb3VudCA9IHJ1bnMuZ2V0KHRhcmdldCkgPz8gMDtcbiAgICAvLyBPbmx5IGluc3BlY3QgYW5jZXN0cnkgZm9yIGZyZXF1ZW50bHkgd3JpdHRlbiBzaWduYWxzLiBDaGFyZ2UgdGhlXG4gICAgLy8gb3JpZ2luYWwgd3JpdGUsIGtlZXBpbmcgaW5kZXBlbmRlbnQgdXBkYXRlcyBpbiBvbmUgYmF0Y2ggc2VwYXJhdGUuXG4gICAgaWYgKGNvdW50ID49IDEwMCkge1xuICAgICAgY29uc3QgZmlyc3QgPSBmaXJzdFdyaXRlKHRhcmdldCwgY2F1c2UpO1xuICAgICAgaWYgKGZpcnN0ICYmIChmaXJzdC5yZXBsYXlzID0gKGZpcnN0LnJlcGxheXMgPz8gMCkgKyAxKSA+PSAxMDApIHtcbiAgICAgICAgaWYgKHdhdGNoZXIpIChibG9ja2VkID8/PSBuZXcgTWFwKCkpLnNldCh3YXRjaGVyLCBmaXJzdCk7XG4gICAgICAgIHRocm93IEVycm9yKFwiUmVjdXJzaXZlIHNpZ25hbCB1cGRhdGUgbGltaXQgZXhjZWVkZWRcIik7XG4gICAgICB9XG4gICAgfVxuICAgIHJ1bnMuc2V0KHRhcmdldCwgY291bnQgKyAxKTtcbiAgfVxuICBpZiAoIWRlc3RpbmF0aW9ucykgZGVzdGluYXRpb25zID0gbGluaztcbiAgZWxzZSAoZGVzdGluYXRpb25zLm90aGVycyA/Pz0gbmV3IFNldCgpKS5hZGQodGFyZ2V0KTtcbiAgcmV0dXJuIGxpbms7XG59XG5cbi8vIERyYWluIG9ubHkgZGVyaXZlZCB2YWx1ZXMuIEEgcmVhZCBpbnNpZGUgYSBiYXRjaCBtdXN0IG5vdCByZWxlYXNlIHBlbmRpbmdcbi8vIGVmZmVjdHMgb3Igd2F0Y2hlcnMuIEl0ZXJhdGlvbiBpbmNsdWRlcyBuZXcgd29yayBhcHBlbmRlZCBieSBlYXJsaWVyIGl0ZW1zLlxuZnVuY3Rpb24gc2V0dGxlKHRhcmdldD86IENvbXB1dGVkU2lnbmFsPGFueT4pIHtcbiAgd2hpbGUgKG1hcmtJbmRleCA8IGNvbXB1dGVkUXVldWUubGVuZ3RoKSBjb21wdXRlZFF1ZXVlW21hcmtJbmRleCsrXS5tYXJrRGVwZW5kZW50cygpO1xuICAvLyBBbiBleHBsaWNpdCByZWFkIGluc2lkZSBhIGJhdGNoIHNob3VsZCBub3QgZXhwb3NlIGludGVybWVkaWF0ZSB2YWx1ZXNcbiAgLy8gZnJvbSB1bnJlbGF0ZWQgYnJhbmNoZXMuIFdhbGsgb25seSB0aGUgcmVxdWVzdGVkIGlucHV0cywgd2l0aG91dCByZWN1cnNpb24uXG4gIGxldCBuZWVkZWQ6IFNldDxDb21wdXRlZFNpZ25hbDxhbnk+PiB8IHVuZGVmaW5lZDtcbiAgaWYgKHRhcmdldCkge1xuICAgIGlmICh0YXJnZXQubWFya2VkICE9PSBnZW5lcmF0aW9uKSByZXR1cm47XG4gICAgbmVlZGVkID0gbmV3IFNldChbdGFyZ2V0XSk7XG4gICAgZm9yIChjb25zdCBub2RlIG9mIG5lZWRlZCkge1xuICAgICAgZm9yIChjb25zdCBpbnB1dCBvZiBub2RlLmlucHV0cykge1xuICAgICAgICBpZiAoaW5wdXQgaW5zdGFuY2VvZiBDb21wdXRlZFNpZ25hbCAmJiBpbnB1dC5tYXJrZWQgPT09IGdlbmVyYXRpb24pIG5lZWRlZC5hZGQoaW5wdXQpO1xuICAgICAgfVxuICAgIH1cbiAgfVxuICBzZXR0bGluZyA9IHRydWU7XG4gIHNldHRsZW1lbnQrKztcbiAgZm9yIChjb25zdCBpdGVtIG9mIGNvbXB1dGVkUXVldWUpIHtcbiAgICBpZiAoIWl0ZW0uZGlydHkgfHwgKG5lZWRlZCAmJiAhbmVlZGVkLmhhcyhpdGVtKSkpIGNvbnRpbnVlO1xuICAgIHRyeSB7IGl0ZW0ucmVmcmVzaCgpOyB9IGNhdGNoIChlcnJvcikge1xuICAgICAgZmFpbHVyZSA/Pz0geyBlcnJvcjogZXJyb3IgfTtcbiAgICB9XG4gIH1cbiAgc2V0dGxpbmcgPSBmYWxzZTtcbiAgaWYgKCF0YXJnZXQpIHtcbiAgICBtYXJrSW5kZXggPSBjb21wdXRlZFF1ZXVlLmxlbmd0aCA9IDA7XG4gICAgZ2VuZXJhdGlvbisrO1xuICB9XG59XG5cbmZ1bmN0aW9uIGZsdXNoKCkge1xuICBpZiAoYmF0Y2hpbmcgfHwgZmx1c2hpbmcpIHJldHVybjtcbiAgZmx1c2hpbmcgPSB0cnVlO1xuICBjb25zdCBwYXJlbnQgPSBhY3RpdmVFZmZlY3Q7XG4gIGFjdGl2ZUVmZmVjdCA9IHVuZGVmaW5lZDtcbiAgbGV0IGVmZmVjdEluZGV4ID0gMCwgaW5kZXggPSAwO1xuICB0cnkge1xuICAgIHdoaWxlICh0cnVlKSB7XG4gICAgICBpZiAoY29tcHV0ZWRRdWV1ZS5sZW5ndGgpIHNldHRsZSgpO1xuICAgICAgaWYgKGVmZmVjdEluZGV4IDwgZWZmZWN0cy5sZW5ndGgpIHtcbiAgICAgICAgY29uc3QgcnVuID0gZWZmZWN0c1tlZmZlY3RJbmRleCsrXTtcbiAgICAgICAgd2F0Y2hlciA9IGRlc3RpbmF0aW9ucyA9IHVuZGVmaW5lZDtcbiAgICAgICAgY2F1c2UgPSBydW4uY2F1c2UhO1xuICAgICAgICBydW4uY2F1c2UgPSB1bmRlZmluZWQ7XG4gICAgICAgIHRyeSB7IHJ1bigpOyB9IGNhdGNoIChlcnJvcikge1xuICAgICAgICAgIGZhaWx1cmUgPz89IHsgZXJyb3I6IGVycm9yIH07XG4gICAgICAgIH1cbiAgICAgIH0gZWxzZSBpZiAoaW5kZXggPCBub3RpZmljYXRpb25zLmxlbmd0aCkge1xuICAgICAgICB0cnkgeyBub3RpZmljYXRpb25zW2luZGV4KytdKCk7IH0gY2F0Y2ggKGVycm9yKSB7IHdhdGNoZXJFcnJvcihlcnJvcik7IH1cbiAgICAgIH0gZWxzZSBicmVhaztcbiAgICB9XG4gIH0gZmluYWxseSB7XG4gICAgY2F1c2UgPSBudWxsO1xuICAgIHdhdGNoZXIgPSBkZXN0aW5hdGlvbnMgPSBydW5zID0gYmxvY2tlZCA9IHVuZGVmaW5lZDtcbiAgICBlZmZlY3RzLmxlbmd0aCA9IG5vdGlmaWNhdGlvbnMubGVuZ3RoID0gMDtcbiAgICBhY3RpdmVFZmZlY3QgPSBwYXJlbnQ7XG4gICAgZmx1c2hpbmcgPSBmYWxzZTtcbiAgfVxuICBpZiAoZmFpbHVyZSkge1xuICAgIGNvbnN0IHsgZXJyb3IgfSA9IGZhaWx1cmU7XG4gICAgZmFpbHVyZSA9IHVuZGVmaW5lZDtcbiAgICB0aHJvdyBlcnJvcjtcbiAgfVxufVxuXG5mdW5jdGlvbiB3YXRjaGVyRXJyb3IoZXJyb3I6IHVua25vd24pIHtcbiAgaGFuZGxlRXJyb3IoZXJyb3IsIFwid2F0Y2hlclwiKTtcbn1cblxudHlwZSBXYXRjaGVyPFQ+ID0gKG5ld1ZhbHVlOiBULCBvbGRWYWx1ZTogVCkgPT4gdm9pZDtcblxuZXhwb3J0IGludGVyZmFjZSBTaWduYWxPcHRpb25zIHtcbiAgc2lnbmFsPzogQWJvcnRTaWduYWw7XG59XG5cbmV4cG9ydCBjbGFzcyBTaWduYWw8VD4ge1xuICBwcm90ZWN0ZWQgX3ZhbHVlOiBUO1xuICBwcml2YXRlIHN1YnNjcmliZXJzOiBNYXA8U3Vic2NyaWJlciwgbnVtYmVyPiB8IHVuZGVmaW5lZCA9IHVuZGVmaW5lZDtcbiAgcHJpdmF0ZSB3YXRjaGVycz86IFNldDxXYXRjaGVyPFQ+PjtcblxuICBjb25zdHJ1Y3Rvcihpbml0aWFsVmFsdWU6IFQpIHtcbiAgICB0aGlzLl92YWx1ZSA9IGluaXRpYWxWYWx1ZTtcbiAgfVxuXG4gIHByb3RlY3RlZCB0cmFjaygpIHtcbiAgICBjb25zdCBvYnNlcnZlciA9IGFjdGl2ZUVmZmVjdDtcbiAgICBpZiAoIW9ic2VydmVyIHx8IG9ic2VydmVyLnN0b3BwZWQpIHJldHVybjtcbiAgICAvLyBNb3N0IHJ1bnMgcmVhZCB0aGUgc2FtZSBzaWduYWxzIGluIG9yZGVyLiBLZWVwIHRoYXQgcHJlZml4IHN1YnNjcmliZWRcbiAgICAvLyBhbmQgb25seSByZXBsYWNlIHRoZSB0YWlsIHdoZW4gYSBicmFuY2ggY2hhbmdlcy5cbiAgICBjb25zdCBydW4gPSBvYnNlcnZlci5mbjtcbiAgICBpZiAob2JzZXJ2ZXIuZGVwc1tydW4uY3Vyc29yXSAhPT0gdGhpcykge1xuICAgICAgY29uc3QgaW5kZXggPSB0aGlzLnN1YnNjcmliZXJzPy5nZXQocnVuKTtcbiAgICAgIGlmIChpbmRleCAhPT0gdW5kZWZpbmVkICYmIGluZGV4IDwgcnVuLmN1cnNvcikgcmV0dXJuO1xuICAgICAgdHJpbShvYnNlcnZlciwgcnVuLmN1cnNvcik7XG4gICAgICAodGhpcy5zdWJzY3JpYmVycyA/Pz0gbmV3IE1hcCgpKS5zZXQocnVuLCBydW4uY3Vyc29yKTtcbiAgICAgIG9ic2VydmVyLmRlcHMucHVzaCh0aGlzKTtcbiAgICB9XG4gICAgcnVuLmN1cnNvcisrO1xuICB9XG5cbiAgZ2V0IHZhbHVlKCk6IFQge1xuICAgIHRoaXMudHJhY2soKTtcbiAgICByZXR1cm4gdGhpcy5fdmFsdWU7XG4gIH1cblxuICBwcm90ZWN0ZWQgbm90aWZ5KG1hcmtPbmx5ID0gZmFsc2UsIHNvdXJjZSA9IGNhdXNlKSB7XG4gICAgaWYgKCF0aGlzLnN1YnNjcmliZXJzKSByZXR1cm47XG4gICAgZm9yIChjb25zdCBbc3ViLCBpbmRleF0gb2YgdGhpcy5zdWJzY3JpYmVycykge1xuICAgICAgLy8gRHVyaW5nIGV2YWx1YXRpb24gb25seSB0aGUgYWxyZWFkeS1yZWFkIHByZWZpeCBpcyBsaXZlLiBUaGlzIGFsc29cbiAgICAgIC8vIGFwcGxpZXMgd2hlbiBhIG5lc3RlZCBvYnNlcnZlciBpcyBydW5uaW5nIG9uIGJlaGFsZiBvZiBpdHMgcGFyZW50LlxuICAgICAgaWYgKGluZGV4ID49IHN1Yi5jdXJzb3IpIGNvbnRpbnVlO1xuICAgICAgY29uc3QgaXRlbSA9IHN1Yi5kZXJpdmVkO1xuICAgICAgaWYgKGl0ZW0pIHtcbiAgICAgICAgaWYgKG1hcmtPbmx5ID8gaXRlbS5tYXJrZWQgPT09IGdlbmVyYXRpb24gOiBpdGVtLmRpcnR5KSBjb250aW51ZTtcbiAgICAgICAgaWYgKCFtYXJrT25seSkge1xuICAgICAgICAgIGl0ZW0uZGlydHkgPSB0cnVlO1xuICAgICAgICAgIGl0ZW0uY2F1c2UgPSBzb3VyY2U7XG4gICAgICAgIH1cbiAgICAgICAgaXRlbS5tYXJrZWQgPSBnZW5lcmF0aW9uO1xuICAgICAgICBjb21wdXRlZFF1ZXVlLnB1c2goaXRlbSk7XG4gICAgICB9IGVsc2UgaWYgKCFtYXJrT25seSAmJiBzdWIuY2F1c2UgPT09IHVuZGVmaW5lZCkge1xuICAgICAgICBzdWIuY2F1c2UgPSBzb3VyY2U7XG4gICAgICAgIGVmZmVjdHMucHVzaChzdWIpO1xuICAgICAgfVxuICAgIH1cbiAgfVxuXG4gIHNldCB2YWx1ZShuZXdWYWx1ZTogVCkge1xuICAgIGlmICh0aGlzLl92YWx1ZSAhPT0gbmV3VmFsdWUpIHtcbiAgICAgIGlmICghdGhpcy5zdWJzY3JpYmVycyAmJiAhdGhpcy53YXRjaGVycykge1xuICAgICAgICB0aGlzLl92YWx1ZSA9IG5ld1ZhbHVlO1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG4gICAgICBsZXQgc291cmNlID0gY2F1c2U7XG4gICAgICBpZiAodGhpcy53cml0YWJsZSkge1xuICAgICAgICBpZiAoYWN0aXZlRWZmZWN0Py5mbi5kZXJpdmVkICYmICh0aGlzLnN1YnNjcmliZXJzPy5nZXQoYWN0aXZlRWZmZWN0LmZuKSA/PyBJbmZpbml0eSkgPCBhY3RpdmVFZmZlY3QuZm4uY3Vyc29yKSB7XG4gICAgICAgICAgdGhyb3cgbmV3IEthc3BlckVycm9yKEtFcnJvckNvZGUuQ0lSQ1VMQVJfQ09NUFVURUQpO1xuICAgICAgICB9XG4gICAgICAgIHNvdXJjZSA9IHRyYWNlV3JpdGUodGhpcyk7XG4gICAgICAgIGlmICghc291cmNlICYmIHRoaXMud2F0Y2hlcnMpIHNvdXJjZSA9IHsgdGFyZ2V0OiB0aGlzLCBwYXJlbnQ6IG51bGwgfTtcbiAgICAgIH1cbiAgICAgIGNvbnN0IG9sZFZhbHVlID0gdGhpcy5fdmFsdWU7XG4gICAgICB0aGlzLl92YWx1ZSA9IG5ld1ZhbHVlO1xuICAgICAgdGhpcy5ub3RpZnkoZmFsc2UsIHNvdXJjZSk7XG4gICAgICBpZiAodGhpcy53YXRjaGVycykgZm9yIChjb25zdCBmbiBvZiB0aGlzLndhdGNoZXJzKSB7XG4gICAgICAgIG5vdGlmaWNhdGlvbnMucHVzaCgoKSA9PiB7XG4gICAgICAgICAgaWYgKCF0aGlzLndhdGNoZXJzPy5oYXMoZm4pKSByZXR1cm47XG4gICAgICAgICAgY29uc3QgbG9vcCA9IGJsb2NrZWQ/LmdldChmbik7XG4gICAgICAgICAgaWYgKGxvb3AgJiYgZmlyc3RXcml0ZShsb29wLnRhcmdldCwgc291cmNlKSA9PT0gbG9vcCkgcmV0dXJuO1xuICAgICAgICAgIHdhdGNoZXIgPSBmbjtcbiAgICAgICAgICBkZXN0aW5hdGlvbnMgPSB1bmRlZmluZWQ7XG4gICAgICAgICAgY2F1c2UgPSBzb3VyY2U7XG4gICAgICAgICAgZm4obmV3VmFsdWUsIG9sZFZhbHVlKTtcbiAgICAgICAgfSk7XG4gICAgICB9XG4gICAgICBmbHVzaCgpO1xuICAgIH1cbiAgfVxuXG4gIG9uQ2hhbmdlKGZuOiBXYXRjaGVyPFQ+LCBvcHRpb25zPzogU2lnbmFsT3B0aW9ucyk6ICgpID0+IHZvaWQge1xuICAgIGlmIChvcHRpb25zPy5zaWduYWw/LmFib3J0ZWQpIHJldHVybiAoKSA9PiB7fTtcbiAgICAvLyBSZXRhaW5pbmcgYSBzdG9wcGVkIGhhbmRsZSBtdXN0IG5vdCBwaW4gdGhlIHNpZ25hbCBvciBjYWxsYmFjay5cbiAgICBsZXQgcmVnaXN0cmF0aW9uID0geyBzb3VyY2U6IHRoaXMsIGFib3J0OiBvcHRpb25zPy5zaWduYWwgfTtcbiAgICBjb25zdCB3YXRjaDogV2F0Y2hlcjxUPiA9ICh2YWx1ZSwgb2xkKSA9PiBvYnNlcnZlUmVzdWx0KGZuKHZhbHVlLCBvbGQpLCB1bmRlZmluZWQsIHdhdGNoZXJFcnJvcik7XG4gICAgKHRoaXMud2F0Y2hlcnMgPz89IG5ldyBTZXQoKSkuYWRkKHdhdGNoKTtcbiAgICBjb25zdCBzdG9wID0gKCkgPT4ge1xuICAgICAgaWYgKCFyZWdpc3RyYXRpb24pIHJldHVybjtcbiAgICAgIGNvbnN0IHsgc291cmNlLCBhYm9ydCB9ID0gcmVnaXN0cmF0aW9uO1xuICAgICAgcmVnaXN0cmF0aW9uID0gZm4gPSB1bmRlZmluZWQ7XG4gICAgICBzb3VyY2Uud2F0Y2hlcnMhLmRlbGV0ZSh3YXRjaCk7XG4gICAgICBpZiAoIXNvdXJjZS53YXRjaGVycyEuc2l6ZSkgc291cmNlLndhdGNoZXJzID0gdW5kZWZpbmVkO1xuICAgICAgYWJvcnQ/LnJlbW92ZUV2ZW50TGlzdGVuZXIoXCJhYm9ydFwiLCBzdG9wKTtcbiAgICB9O1xuICAgIHJlZ2lzdHJhdGlvbi5hYm9ydD8uYWRkRXZlbnRMaXN0ZW5lcihcImFib3J0XCIsIHN0b3AsIHsgb25jZTogdHJ1ZSB9KTtcbiAgICByZXR1cm4gc3RvcDtcbiAgfVxuXG4gIHVuc3Vic2NyaWJlKGZuOiBMaXN0ZW5lcikge1xuICAgIGlmICh0aGlzLnN1YnNjcmliZXJzPy5kZWxldGUoZm4pICYmICF0aGlzLnN1YnNjcmliZXJzLnNpemUpIHRoaXMuc3Vic2NyaWJlcnMgPSB1bmRlZmluZWQ7XG4gIH1cblxuICBnZXQgd3JpdGFibGUoKTogYm9vbGVhbiB7IHJldHVybiB0cnVlOyB9XG4gIHRvU3RyaW5nKCkgeyByZXR1cm4gU3RyaW5nKHRoaXMudmFsdWUpOyB9XG4gIHBlZWsoKSB7IHJldHVybiB0aGlzLl92YWx1ZTsgfVxufVxuXG5jbGFzcyBDb21wdXRlZFNpZ25hbDxUPiBleHRlbmRzIFNpZ25hbDxUPiB7XG4gIGdldCB3cml0YWJsZSgpOiBib29sZWFuIHsgcmV0dXJuIGZhbHNlOyB9XG4gIGlucHV0czogU2lnbmFsPGFueT5bXTtcbiAgbWFya2VkID0gMDtcbiAgZGlydHkgPSBmYWxzZTtcbiAgY2F1c2U6IFdyaXRlIHwgbnVsbCA9IG51bGw7XG4gIHByaXZhdGUgY29tcHV0aW5nID0gZmFsc2U7XG4gIHByaXZhdGUgZmFpbHVyZT86IHsgZXJyb3I6IHVua25vd247IHBhc3M6IG51bWJlciB9O1xuICBwcml2YXRlIHJ1bjogTGlzdGVuZXI7XG5cbiAgY29uc3RydWN0b3IoZm46ICgpID0+IFQsIG9wdGlvbnM/OiBTaWduYWxPcHRpb25zKSB7XG4gICAgc3VwZXIodW5kZWZpbmVkIGFzIFQpO1xuICAgIGNvbnN0IHN0b3AgPSBvYnNlcnZlKCgpID0+IHtcbiAgICAgIHRoaXMuY29tcHV0aW5nID0gdHJ1ZTtcbiAgICAgIHRyeSB7XG4gICAgICAgIGNvbnN0IG5leHQgPSBmbigpO1xuICAgICAgICBpZiAobGltaXQpIHRocm93IGxpbWl0O1xuICAgICAgICAvLyBBIGZhaWxlZCByZWFkIGNhbiByZWNvdmVyIHRvIGl0cyBwcmV2aW91cyB2YWx1ZS4gUmV0cnkgZGVwZW5kZW50c1xuICAgICAgICAvLyB3aXRob3V0IGZhYnJpY2F0aW5nIGEgdmFsdWUgY2hhbmdlIGZvciB3YXRjaGVycy5cbiAgICAgICAgaWYgKHRoaXMuZmFpbHVyZSAmJiBuZXh0ID09PSB0aGlzLl92YWx1ZSkgdGhpcy5ub3RpZnkoKTtcbiAgICAgICAgdGhpcy5mYWlsdXJlID0gdW5kZWZpbmVkO1xuICAgICAgICBzdXBlci52YWx1ZSA9IG5leHQ7XG4gICAgICB9IGNhdGNoIChlcnJvcikge1xuICAgICAgICBpZiAobGltaXQpIHtcbiAgICAgICAgICB0aGlzLmZhaWx1cmUgPSB7IGVycm9yOiBsaW1pdCwgcGFzczogLTEgfTtcbiAgICAgICAgICB0aHJvdyBsaW1pdDtcbiAgICAgICAgfVxuICAgICAgICAvLyBSZWZyZXNoIGVycm9yIGNvbnN1bWVycyBvbmNlIHBlciBwYXNzLCBldmVuIG9uIGNvbnNlY3V0aXZlIGZhaWx1cmVzLlxuICAgICAgICBpZiAodGhpcy5mYWlsdXJlPy5wYXNzICE9PSBzZXR0bGVtZW50KSB0aGlzLm5vdGlmeSgpO1xuICAgICAgICB0aGlzLmZhaWx1cmUgPSB7IGVycm9yOiBlcnJvciwgcGFzczogc2V0dGxlbWVudCB9O1xuICAgICAgICB0aHJvdyBlcnJvcjtcbiAgICAgIH0gZmluYWxseSB7XG4gICAgICAgIHRoaXMuY29tcHV0aW5nID0gZmFsc2U7XG4gICAgICB9XG4gICAgfSwgb3B0aW9ucywgdGhpcyk7XG4gICAgdGhpcy5ydW4gPSBzdG9wLnJ1bjtcbiAgfVxuXG4gIG1hcmtEZXBlbmRlbnRzKCkge1xuICAgIHRoaXMubm90aWZ5KHRydWUpO1xuICB9XG5cbiAgLy8gV2FsayBwb3RlbnRpYWxseSBzdGFsZSBpbnB1dHMgd2l0aG91dCB1c2luZyB0aGUgSmF2YVNjcmlwdCBjYWxsIHN0YWNrLlxuICAvLyBBcyBzb29uIGFzIGFuIGlucHV0IGNoYW5nZXMsIHJ1biB0aGUgY2FsbGJhY2suIEl0cyBuZXcgYnJhbmNoIGRlY2lkZXNcbiAgLy8gd2hpY2ggZWRnZXMgYXJlIHN0aWxsIGxpdmUgYW5kIHdoZXRoZXIgdGhlcmUgaXMgYSByZWFsIGN5Y2xlLlxuICBwcml2YXRlIHZhbGlkYXRlKCkge1xuICAgIGNvbnN0IHBhdGggPSBbeyBub2RlOiB0aGlzIGFzIENvbXB1dGVkU2lnbmFsPGFueT4sIGluZGV4OiAwIH1dO1xuICAgIHdoaWxlIChwYXRoLmxlbmd0aCkge1xuICAgICAgY29uc3QgZnJhbWUgPSBwYXRoW3BhdGgubGVuZ3RoIC0gMV07XG4gICAgICBjb25zdCBub2RlID0gZnJhbWUubm9kZTtcbiAgICAgIGlmICghbm9kZS5kaXJ0eSAmJiBmcmFtZS5pbmRleCA8IG5vZGUuaW5wdXRzLmxlbmd0aCkge1xuICAgICAgICBjb25zdCBpbnB1dCA9IG5vZGUuaW5wdXRzW2ZyYW1lLmluZGV4KytdO1xuICAgICAgICBpZiAoaW5wdXQgaW5zdGFuY2VvZiBDb21wdXRlZFNpZ25hbCkge1xuICAgICAgICAgIGlmIChpbnB1dC5jb21wdXRpbmcpIG5vZGUuZGlydHkgPSB0cnVlO1xuICAgICAgICAgIGVsc2UgaWYgKGlucHV0Lm1hcmtlZCA9PT0gZ2VuZXJhdGlvbikge1xuICAgICAgICAgICAgaW5wdXQubWFya2VkID0gMDtcbiAgICAgICAgICAgIHBhdGgucHVzaCh7IG5vZGU6IGlucHV0LCBpbmRleDogMCB9KTtcbiAgICAgICAgICB9XG4gICAgICAgIH1cbiAgICAgICAgY29udGludWU7XG4gICAgICB9XG4gICAgICBwYXRoLnBvcCgpO1xuICAgICAgaWYgKHBhdGgubGVuZ3RoICYmIG5vZGUuZGlydHkpIHtcbiAgICAgICAgLy8gVGhlIGRlcGVuZGVudCBtYXkgY2F0Y2ggYW5kIHJlY292ZXIgZnJvbSB0aGlzIGZhaWxlZCByZWFkLlxuICAgICAgICB0cnkgeyBub2RlLnJlZnJlc2goKTsgfSBjYXRjaCB7IHBhdGhbcGF0aC5sZW5ndGggLSAxXS5ub2RlLmRpcnR5ID0gdHJ1ZTsgfVxuICAgICAgfVxuICAgIH1cbiAgfVxuXG4gIHJlZnJlc2goKSB7XG4gICAgaWYgKCF0aGlzLmRpcnR5KSB7XG4gICAgICB0aGlzLm1hcmtlZCA9IDA7XG4gICAgICB0aGlzLnZhbGlkYXRlKCk7XG4gICAgICBpZiAoIXRoaXMuZGlydHkpIHJldHVybjtcbiAgICB9XG4gICAgaWYgKHRoaXMuY29tcHV0aW5nKSB0aHJvdyBuZXcgS2FzcGVyRXJyb3IoS0Vycm9yQ29kZS5DSVJDVUxBUl9DT01QVVRFRCk7XG4gICAgLy8gTmV3IGJyYW5jaGVzIGNhbiBvbmx5IGJlIGRpc2NvdmVyZWQgaW5zaWRlIHVzZXIgY2FsbGJhY2tzLiBLZWVwIHRoZVxuICAgIC8vIG5leHQgbm9kZSBxdWV1ZWQgaWYgYSBuZXN0ZWQgcHVsbCBhcHByb2FjaGVzIG5hdGl2ZSBzdGFjayBsaW1pdHMuXG4gICAgaWYgKG5lc3RpbmcgPj0gNTEyKSB7XG4gICAgICBjb25zdCBlcnJvciA9IGxpbWl0ID0gRXJyb3IoXCJOZXN0ZWQgY29tcHV0ZWQgcmVhZCBsaW1pdCBleGNlZWRlZFwiKTtcbiAgICAgIC8vIFJldHJ5IGZhaWxlZCByZWFkZXJzIGV2ZW4gaWYgdGhpcyBpbnB1dCBzZXR0bGVzIHRvIHRoZSBzYW1lIHZhbHVlLlxuICAgICAgdGhpcy5mYWlsdXJlID0geyBlcnJvcjogZXJyb3IsIHBhc3M6IC0xIH07XG4gICAgICB0aHJvdyBlcnJvcjtcbiAgICB9XG4gICAgdGhpcy5tYXJrZWQgPSAwO1xuICAgIHRoaXMuZGlydHkgPSBmYWxzZTtcbiAgICBjb25zdCBwcmV2aW91cyA9IGNhdXNlLCBwcmV2aW91c1dhdGNoZXIgPSB3YXRjaGVyO1xuICAgIGNvbnN0IHByZXZpb3VzRGVzdGluYXRpb25zID0gZGVzdGluYXRpb25zO1xuICAgIHdhdGNoZXIgPSBkZXN0aW5hdGlvbnMgPSB1bmRlZmluZWQ7XG4gICAgY2F1c2UgPSB0aGlzLmNhdXNlO1xuICAgIHRoaXMuY2F1c2UgPSBudWxsO1xuICAgIG5lc3RpbmcrKztcbiAgICB0cnkge1xuICAgICAgdGhpcy5ydW4oKTtcbiAgICB9IGZpbmFsbHkge1xuICAgICAgbmVzdGluZy0tO1xuICAgICAgaWYgKCFuZXN0aW5nKSBsaW1pdCA9IHVuZGVmaW5lZDtcbiAgICAgIGNhdXNlID0gcHJldmlvdXM7XG4gICAgICB3YXRjaGVyID0gcHJldmlvdXNXYXRjaGVyO1xuICAgICAgZGVzdGluYXRpb25zID0gcHJldmlvdXNEZXN0aW5hdGlvbnM7XG4gICAgfVxuICB9XG5cbiAgcGVlaygpOiBUIHtcbiAgICBpZiAodGhpcy5jb21wdXRpbmcpIHRocm93IG5ldyBLYXNwZXJFcnJvcihLRXJyb3JDb2RlLkNJUkNVTEFSX0NPTVBVVEVEKTtcbiAgICBpZiAoY29tcHV0ZWRRdWV1ZS5sZW5ndGgpIHtcbiAgICAgIGlmICghc2V0dGxpbmcpIHNldHRsZSh0aGlzKTtcbiAgICAgIGVsc2UgaWYgKHRoaXMubWFya2VkID09PSBnZW5lcmF0aW9uKSB0aGlzLnJlZnJlc2goKTtcbiAgICB9XG4gICAgaWYgKHRoaXMuZmFpbHVyZSkge1xuICAgICAgaWYgKG5lc3RpbmcgJiYgdGhpcy5mYWlsdXJlLnBhc3MgPCAwKSBsaW1pdCA9IHRoaXMuZmFpbHVyZS5lcnJvciBhcyBFcnJvcjtcbiAgICAgIHRocm93IHRoaXMuZmFpbHVyZS5lcnJvcjtcbiAgICB9XG4gICAgcmV0dXJuIHRoaXMuX3ZhbHVlO1xuICB9XG5cbiAgZ2V0IHZhbHVlKCk6IFQge1xuICAgIC8vIFRyYWNrIGFmdGVyIHB1bGxpbmcsIGluY2x1ZGluZyBmYWlsZWQgcmVhZHMgdGhhdCBtYXkgbGF0ZXIgcmVjb3Zlci5cbiAgICB0cnkgeyByZXR1cm4gdGhpcy5wZWVrKCk7IH0gZmluYWxseSB7IHRoaXMudHJhY2soKTsgfVxuICB9XG5cbiAgc2V0IHZhbHVlKF92OiBUKSB7XG4gICAgLy8gQ29tcHV0ZWQgc2lnbmFscyBhcmUgcmVhZC1vbmx5IGZyb20gb3V0c2lkZVxuICB9XG59XG5cbmV4cG9ydCBmdW5jdGlvbiBlZmZlY3QoZm46IExpc3RlbmVyLCBvcHRpb25zPzogU2lnbmFsT3B0aW9ucyk6ICgpID0+IHZvaWQge1xuICByZXR1cm4gb2JzZXJ2ZShmbiwgb3B0aW9ucyk7XG59XG5cbmZ1bmN0aW9uIG9ic2VydmUoZm46IExpc3RlbmVyLCBvcHRpb25zPzogU2lnbmFsT3B0aW9ucywgZGVyaXZlZD86IENvbXB1dGVkU2lnbmFsPGFueT4pIHtcbiAgbGV0IHJ1bm5pbmcgPSBmYWxzZTtcbiAgY29uc3Qgb2JzZXJ2ZXI6IE9ic2VydmVyID0ge1xuICAgIHN0b3BwZWQ6ICEhb3B0aW9ucz8uc2lnbmFsPy5hYm9ydGVkLFxuICAgIGRlcHM6IFtdLFxuICAgIGZuOiAoKSA9PiB7XG4gICAgICAvLyBBIGtleWVkIHJlZnJlc2ggbWF5IHJlcXVlc3QgYSBiaW5kaW5nIGFscmVhZHkgcXVldWVkIGJ5IGEgbmV3IHByb3AuXG4gICAgICBpZiAob2JzZXJ2ZXIuc3RvcHBlZCB8fCBpc1F1ZXVlZChvYnNlcnZlci5mbikpIHJldHVybjtcbiAgICAgIGlmIChydW5uaW5nKSB0aHJvdyBFcnJvcihcIlJlY3Vyc2l2ZSBlZmZlY3RcIik7XG4gICAgICBvYnNlcnZlci5mbi5jdXJzb3IgPSAwO1xuICAgICAgcnVubmluZyA9IHRydWU7XG4gICAgICBjb25zdCBwYXJlbnQgPSBhY3RpdmVFZmZlY3Q7XG4gICAgICBhY3RpdmVFZmZlY3QgPSBvYnNlcnZlcjtcbiAgICAgIHRyeSB7XG4gICAgICAgIGNvbnN0IHJlc3VsdDogdW5rbm93biA9IGZuKCk7XG4gICAgICAgIGlmIChyZXN1bHQpIHtcbiAgICAgICAgICAvLyBBIHJldHVybmVkIHRoZW5hYmxlJ3MgZ2V0dGVycyBhcmUgbm90IHBhcnQgb2YgdGhlIGVmZmVjdC5cbiAgICAgICAgICBhY3RpdmVFZmZlY3QgPSB1bmRlZmluZWQ7XG4gICAgICAgICAgb2JzZXJ2ZVJlc3VsdChyZXN1bHQsIHVuZGVmaW5lZCwgd2F0Y2hlckVycm9yKTtcbiAgICAgICAgfVxuICAgICAgfSBmaW5hbGx5IHtcbiAgICAgICAgcnVubmluZyA9IGZhbHNlO1xuICAgICAgICBhY3RpdmVFZmZlY3QgPSBwYXJlbnQ7XG4gICAgICAgIHRyaW0ob2JzZXJ2ZXIsIG9ic2VydmVyLmZuLmN1cnNvcik7XG4gICAgICB9XG4gICAgfSxcbiAgfTtcbiAgaWYgKGRlcml2ZWQpIHtcbiAgICBvYnNlcnZlci5mbi5kZXJpdmVkID0gZGVyaXZlZDtcbiAgICBkZXJpdmVkLmlucHV0cyA9IG9ic2VydmVyLmRlcHM7XG4gIH1cbiAgY29uc3Qgc3RvcCA9ICgpID0+IHtcbiAgICBvYnNlcnZlci5zdG9wcGVkID0gdHJ1ZTtcbiAgICAvLyBBIHJldGFpbmVkIGNvbXB1dGVkIG9yIGRpc3Bvc2VyIG11c3QgcmVsZWFzZSB0aGUgb3duZXIncyBjYWxsYmFjay5cbiAgICBmbiA9IHVuZGVmaW5lZDtcbiAgICB0cmltKG9ic2VydmVyLCAwKTtcbiAgICBvcHRpb25zPy5zaWduYWw/LnJlbW92ZUV2ZW50TGlzdGVuZXIoXCJhYm9ydFwiLCBzdG9wKTtcbiAgICBvcHRpb25zID0gdW5kZWZpbmVkO1xuICB9O1xuICBzdG9wLnJ1biA9IG9ic2VydmVyLmZuO1xuICBpZiAob2JzZXJ2ZXIuc3RvcHBlZCkge1xuICAgIGZuID0gb3B0aW9ucyA9IHVuZGVmaW5lZDtcbiAgICByZXR1cm4gc3RvcDtcbiAgfVxuICBvcHRpb25zPy5zaWduYWw/LmFkZEV2ZW50TGlzdGVuZXIoXCJhYm9ydFwiLCBzdG9wLCB7IG9uY2U6IHRydWUgfSk7XG4gIHRyeSB7XG4gICAgb2JzZXJ2ZXIuZm4oKTtcbiAgfSBjYXRjaCAoZXJyb3IpIHtcbiAgICAvLyBBIGZhaWxlZCBmaXJzdCBydW4gbmV2ZXIgcmV0dXJucyBpdHMgZGlzcG9zZXIgdG8gdGhlIGNhbGxlci5cbiAgICBzdG9wKCk7XG4gICAgdGhyb3cgZXJyb3I7XG4gIH1cbiAgcmV0dXJuIHN0b3A7XG59XG5cbmV4cG9ydCBmdW5jdGlvbiBzaWduYWw8VD4oaW5pdGlhbFZhbHVlOiBUKTogU2lnbmFsPFQ+IHtcbiAgcmV0dXJuIG5ldyBTaWduYWwoaW5pdGlhbFZhbHVlKTtcbn1cblxuLyoqXG4gKiBGdW5jdGlvbmFsIGFsaWFzIGZvciBTaWduYWwub25DaGFuZ2UoKVxuICovXG5leHBvcnQgZnVuY3Rpb24gd2F0Y2g8VD4oc2lnOiBTaWduYWw8VD4sIGZuOiBXYXRjaGVyPFQ+LCBvcHRpb25zPzogU2lnbmFsT3B0aW9ucyk6ICgpID0+IHZvaWQge1xuICByZXR1cm4gc2lnLm9uQ2hhbmdlKGZuLCBvcHRpb25zKTtcbn1cblxuZXhwb3J0IGZ1bmN0aW9uIGJhdGNoKGZuOiAoKSA9PiB2b2lkKTogdm9pZCB7XG4gIGlmIChiYXRjaGluZykge1xuICAgIGZuKCk7XG4gICAgcmV0dXJuO1xuICB9XG4gIGJhdGNoaW5nID0gdHJ1ZTtcbiAgdHJ5IHtcbiAgICBmbigpO1xuICB9IGZpbmFsbHkge1xuICAgIGJhdGNoaW5nID0gZmFsc2U7XG4gICAgZmx1c2goKTtcbiAgfVxufVxuXG5leHBvcnQgZnVuY3Rpb24gY29tcHV0ZWQ8VD4oZm46ICgpID0+IFQsIG9wdGlvbnM/OiBTaWduYWxPcHRpb25zKTogU2lnbmFsPFQ+IHtcbiAgcmV0dXJuIG5ldyBDb21wdXRlZFNpZ25hbChmbiwgb3B0aW9ucyk7XG59XG4iLCJpbXBvcnQgeyBhYm9ydE93bmVyIH0gZnJvbSBcIi4vYWJvcnRcIjtcbmltcG9ydCB0eXBlIHsgQ29tcG9uZW50IH0gZnJvbSBcIi4vY29tcG9uZW50XCI7XG5pbXBvcnQgeyBoYW5kbGVFcnJvciB9IGZyb20gXCIuL2Vycm9yLWhhbmRsZXJcIjtcbmltcG9ydCB7IGVmZmVjdCwgc2lnbmFsLCBTaWduYWxPcHRpb25zLCB1bnRyYWNrZWQgfSBmcm9tIFwiLi9zaWduYWxcIjtcblxudHlwZSBSZXN1bHQ8VD4gPSB7IHZhbHVlOiBUIH0gfCB7IGVycm9yOiB1bmtub3duIH07XG5cbi8vIEEgcHJvbWlzZSBjYW4gb3V0bGl2ZSBldmVyeSBjb21wb25lbnQgdGhhdCB1c2VkIGl0LiBHaXZlIGl0IG9ubHkgYVxuLy8gZGV0YWNoYWJsZSBjYWxsYmFjaywgbmV2ZXIgYSBjbG9zdXJlIG92ZXIgdGhlIGxvYWRlciBvciBwcmV2aW91cyB2YWx1ZS5cbmNsYXNzIFJlcXVlc3Q8VD4ge1xuICBjb250cm9sbGVyID0gbmV3IEFib3J0Q29udHJvbGxlcigpO1xuICBjb21taXQ/OiAocmVzdWx0OiBSZXN1bHQ8VD4pID0+IHZvaWQ7XG5cbiAgYWJvcnQoKSB7XG4gICAgdGhpcy5jb21taXQgPSB1bmRlZmluZWQ7XG4gICAgYWJvcnRPd25lcih0aGlzLmNvbnRyb2xsZXIpO1xuICAgIHRoaXMuY29udHJvbGxlciA9IHVuZGVmaW5lZDtcbiAgfVxuXG4gIGFzeW5jIGxpc3Rlbihwcm9taXNlOiBQcm9taXNlTGlrZTxUPiB8IFQpIHtcbiAgICBsZXQgcmVzdWx0OiBSZXN1bHQ8VD47XG4gICAgdHJ5IHsgcmVzdWx0ID0geyB2YWx1ZTogYXdhaXQgcHJvbWlzZSB9OyB9XG4gICAgY2F0Y2ggKGVycm9yKSB7IHJlc3VsdCA9IHsgZXJyb3I6IGVycm9yIH07IH1cbiAgICB0aGlzLmNvbW1pdD8uKHJlc3VsdCk7XG4gICAgdGhpcy5jb21taXQgPSB1bmRlZmluZWQ7XG4gIH1cbn1cblxuLyoqIERlcGVuZGVuY2llcyByZWFkIHN5bmNocm9ub3VzbHkgYnkgbG9hZCByZXN0YXJ0IHRoZSByZXF1ZXN0LiAqL1xuZXhwb3J0IGZ1bmN0aW9uIHJlc291cmNlPFQ+KGxvYWQ6IChhYm9ydDogQWJvcnRTaWduYWwpID0+IFByb21pc2VMaWtlPFQ+IHwgVCwgb3B0aW9ucz86IFNpZ25hbE9wdGlvbnMpIHtcbiAgcmV0dXJuIGNyZWF0ZVJlc291cmNlKGxvYWQsIG9wdGlvbnMpO1xufVxuXG5leHBvcnQgZnVuY3Rpb24gY3JlYXRlUmVzb3VyY2U8VD4oXG4gIGxvYWQ6IChhYm9ydDogQWJvcnRTaWduYWwpID0+IFByb21pc2VMaWtlPFQ+IHwgVCwgb3B0aW9ucz86IFNpZ25hbE9wdGlvbnMsIG93bmVyPzogQ29tcG9uZW50XG4pIHtcbiAgY29uc3QgcmV2aXNpb24gPSBzaWduYWwoMCk7XG4gIGxldCBkaXNwb3NlZCA9IGZhbHNlO1xuICBjb25zdCBzdGF0ZSA9IHNpZ25hbDx7IHZhbHVlPzogVDsgbG9hZGluZzogYm9vbGVhbjsgZXJyb3I/OiB1bmtub3duIH0+KHsgbG9hZGluZzogZmFsc2UgfSk7XG4gIGxldCBjdXJyZW50OiBSZXF1ZXN0PFQ+IHwgdW5kZWZpbmVkO1xuICBjb25zdCBwdWJsaXNoID0gKG5leHQ6IHR5cGVvZiBzdGF0ZS52YWx1ZSkgPT4ge1xuICAgIHRyeSB7IHN0YXRlLnZhbHVlID0gbmV4dDsgfSBjYXRjaCAoZXJyb3IpIHtcbiAgICAgIC8vIEFuIG9ic2VydmVyIGZhaWx1cmUgc2hvdWxkIG5vdCB0dXJuIGEgc3VjY2Vzc2Z1bCBsb2FkIGludG8gYSBmYWlsdXJlLlxuICAgICAgaGFuZGxlRXJyb3IoZXJyb3IsIFwid2F0Y2hlclwiLCBvd25lcik7XG4gICAgfVxuICB9O1xuICBjb25zdCBjYW5jZWwgPSAoKSA9PiB1bnRyYWNrZWQoKCkgPT4ge1xuICAgIGNvbnN0IHJlcXVlc3QgPSBjdXJyZW50O1xuICAgIHJlcXVlc3Q/LmFib3J0KCk7XG4gICAgaWYgKHJlcXVlc3QgPT09IGN1cnJlbnQgJiYgc3RhdGUucGVlaygpLmxvYWRpbmcpIHB1Ymxpc2goeyB2YWx1ZTogc3RhdGUucGVlaygpLnZhbHVlLCBsb2FkaW5nOiBmYWxzZSB9KTtcbiAgfSk7XG4gIGNvbnN0IHN0b3AgPSBlZmZlY3QoKCkgPT4ge1xuICAgIHZvaWQgcmV2aXNpb24udmFsdWU7XG4gICAgY29uc3QgcHJpb3IgPSBjdXJyZW50O1xuICAgIC8vIER1cmluZyBhYm9ydCBjYWxsYmFja3MgY2FuY2VsKCkgc3RpbGwgcmVmZXJzIHRvIHRoZSBvbGQgcmVxdWVzdC4gSWZcbiAgICAvLyBpdCBhYm9ydGVkIHRoZSByZXBsYWNlbWVudCwgbG9hZCB3b3VsZCBuZXZlciByZS1yZWFkIGl0cyBkZXBlbmRlbmNpZXMuXG4gICAgaWYgKHByaW9yKSB1bnRyYWNrZWQoKCkgPT4gcHJpb3IuYWJvcnQoKSk7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm47XG4gICAgY29uc3QgcmVxdWVzdCA9IGN1cnJlbnQgPSBuZXcgUmVxdWVzdDxUPigpO1xuICAgIGNvbnN0IHByZXZpb3VzID0gc3RhdGUucGVlaygpLnZhbHVlO1xuICAgIHB1Ymxpc2goeyB2YWx1ZTogcHJldmlvdXMsIGxvYWRpbmc6IHRydWUgfSk7XG4gICAgaWYgKCFyZXF1ZXN0LmNvbnRyb2xsZXIpIHJldHVybjtcbiAgICByZXF1ZXN0LmNvbW1pdCA9IHJlc3VsdCA9PiBwdWJsaXNoKHsgdmFsdWU6IHByZXZpb3VzLCAuLi5yZXN1bHQsIGxvYWRpbmc6IGZhbHNlIH0pO1xuICAgIHRyeSB7XG4gICAgICB2b2lkIHJlcXVlc3QubGlzdGVuKGxvYWQocmVxdWVzdC5jb250cm9sbGVyLnNpZ25hbCkpO1xuICAgIH0gY2F0Y2ggKGVycm9yKSB7XG4gICAgICByZXF1ZXN0LmNvbW1pdD8uKHsgZXJyb3I6IGVycm9yIH0pO1xuICAgIH1cbiAgfSwgb3B0aW9ucyk7XG4gIGNvbnN0IGRpc3Bvc2UgPSAoKSA9PiB7XG4gICAgZGlzcG9zZWQgPSB0cnVlO1xuICAgIG9wdGlvbnM/LnNpZ25hbD8ucmVtb3ZlRXZlbnRMaXN0ZW5lcihcImFib3J0XCIsIGRpc3Bvc2UpO1xuICAgIHN0b3AoKTtcbiAgICBjYW5jZWwoKTtcbiAgICAvLyBBIHJldGFpbmVkIHJlcXVlc3QgaGFuZGxlIHNob3VsZCByZWxlYXNlIGl0cyBsb2FkZXIgYW5kIG93bmVyIHRvby5cbiAgICBsb2FkID0gb3duZXIgPSBvcHRpb25zID0gdW5kZWZpbmVkO1xuICB9O1xuICBpZiAob3B0aW9ucz8uc2lnbmFsPy5hYm9ydGVkKSBkaXNwb3NlKCk7XG4gIGVsc2Ugb3B0aW9ucz8uc2lnbmFsPy5hZGRFdmVudExpc3RlbmVyKFwiYWJvcnRcIiwgZGlzcG9zZSwgeyBvbmNlOiB0cnVlIH0pO1xuICBjb25zdCByZWZldGNoID0gKCkgPT4geyByZXZpc2lvbi52YWx1ZSA9IHJldmlzaW9uLnBlZWsoKSArIDE7IH07XG4gIHJldHVybiB7XG4gICAgZ2V0IHZhbHVlKCkgeyByZXR1cm4gc3RhdGUudmFsdWUudmFsdWU7IH0sXG4gICAgZ2V0IGxvYWRpbmcoKSB7IHJldHVybiBzdGF0ZS52YWx1ZS5sb2FkaW5nOyB9LFxuICAgIGdldCBlcnJvcigpIHsgcmV0dXJuIHN0YXRlLnZhbHVlLmVycm9yOyB9LFxuICAgIGNhbmNlbDogY2FuY2VsLCByZWZldGNoOiByZWZldGNoLCByZXRyeTogcmVmZXRjaCwgZGlzcG9zZTogZGlzcG9zZSxcbiAgfTtcbn1cbiIsImltcG9ydCB7IG9ic2VydmVSZXN1bHQsIGhhbmRsZUVycm9yIH0gZnJvbSBcIi4vZXJyb3ItaGFuZGxlclwiO1xuaW1wb3J0IHsgY3JlYXRlUmVzb3VyY2UgfSBmcm9tIFwiLi9yZXNvdXJjZVwiO1xuaW1wb3J0IHsgYmF0Y2gsIHNpZ25hbCwgU2lnbmFsLCBlZmZlY3QgYXMgcmF3RWZmZWN0LCBjb21wdXRlZCBhcyByYXdDb21wdXRlZCwgdW50cmFja2VkIH0gZnJvbSBcIi4vc2lnbmFsXCI7XG5pbXBvcnQgeyBUcmFuc3BpbGVyIH0gZnJvbSBcIi4vdHJhbnNwaWxlclwiO1xuaW1wb3J0IHsgS05vZGUgfSBmcm9tIFwiLi90eXBlcy9ub2Rlc1wiO1xuXG50eXBlIFdhdGNoZXI8VD4gPSAobmV3VmFsdWU6IFQsIG9sZFZhbHVlOiBUKSA9PiB2b2lkO1xuXG5mdW5jdGlvbiByZXBvcnRXYXRjaGVyKG93bmVyOiBDb21wb25lbnQsIGVycm9yOiB1bmtub3duKSB7XG4gIHVudHJhY2tlZCgoKSA9PiBoYW5kbGVFcnJvcihlcnJvciwgXCJ3YXRjaGVyXCIsIG93bmVyKSk7XG59XG5cbi8vIFNoYXJlZCBzaWduYWxzIGNhbiBiZSB3cml0dGVuIGJ5IGFub3RoZXIgYXBwbGljYXRpb24uIFJlcG9ydCBmYWlsdXJlcyB0b1xuLy8gdGhlIG9ic2VydmVyJ3Mgb3duZXIsIGluY2x1ZGluZyByZWplY3Rpb25zIGFmdGVyIHRoZSBpbml0aWF0aW5nIGV2ZW50IGVuZHMuXG5mdW5jdGlvbiBvd25lZENhbGxiYWNrPEFyZ3MgZXh0ZW5kcyB1bmtub3duW10+KG93bmVyOiBDb21wb25lbnQsIGZuOiAoLi4uYXJnczogQXJncykgPT4gdW5rbm93bikge1xuICBjb25zdCByZXBvcnQgPSByZXBvcnRXYXRjaGVyLmJpbmQobnVsbCwgb3duZXIpO1xuICByZXR1cm4gKC4uLmFyZ3M6IEFyZ3MpID0+IHtcbiAgICB0cnkge1xuICAgICAgY29uc3QgcmVzdWx0ID0gZm4oLi4uYXJncyk7XG4gICAgICBpZiAocmVzdWx0KSB1bnRyYWNrZWQoKCkgPT4gb2JzZXJ2ZVJlc3VsdChyZXN1bHQsIG93bmVyLCByZXBvcnQpKTtcbiAgICB9IGNhdGNoIChlcnJvcikge1xuICAgICAgYmluZGluZ0ZhaWxlZChlcnJvcik7XG4gICAgICByZXBvcnQoZXJyb3IpO1xuICAgIH1cbiAgfTtcbn1cblxuLy8gTW9zdCBwcm9wcyBhcmUgc25hcHNob3RzLiBPbmx5IHJldXNlZCBob3N0cyB3aXRoIGNvbXBvbmVudC1vd25lZFxuLy8gb2JzZXJ2ZXJzIG5lZWQgdG8gdHJhY2sgcmVwbGFjZW1lbnQgb2YgaW5kaXZpZHVhbCBhcmd1bWVudCB2YWx1ZXMuXG5leHBvcnQgY29uc3Qga2V5ZWRBcmdzID0gLyogQF9fUFVSRV9fICovIG5ldyBXZWFrU2V0PG9iamVjdD4oKTtcbmZ1bmN0aW9uIGxpZmV0aW1lKG93bmVyOiBDb21wb25lbnQpIHtcbiAgY29uc3QgYXJncyA9IG93bmVyLmFyZ3M7XG4gIGlmIChrZXllZEFyZ3MuZGVsZXRlKGFyZ3MpKSB7XG4gICAgZm9yIChjb25zdCBrZXkgb2YgT2JqZWN0LmtleXMoYXJncykpIHtcbiAgICAgIGNvbnN0IHNsb3QgPSBzaWduYWwoYXJnc1trZXldKTtcbiAgICAgIE9iamVjdC5kZWZpbmVQcm9wZXJ0eShhcmdzLCBrZXksIHtcbiAgICAgICAgZ2V0OiAoKSA9PiBzbG90LnZhbHVlLFxuICAgICAgICBzZXQ6IHZhbHVlID0+IHsgc2xvdC52YWx1ZSA9IHZhbHVlOyB9LFxuICAgICAgfSk7XG4gICAgfVxuICB9XG4gIHJldHVybiB7IHNpZ25hbDogb3duZXIuJGFib3J0Q29udHJvbGxlci5zaWduYWwgfTtcbn1cblxuLy8gQSBrZXllZCBzdWJ0cmVlIHNoYXJlcyBvbmUgc2lnbmFsIGJhdGNoIHNvIGZvcndhcmRlZCBwcm9wcyBhbmQgY29tcHV0ZWRcbi8vIHBhcmVudHMgc2V0dGxlIHRvZ2V0aGVyLiBPbmx5IHVuaGFuZGxlZCBlcnJvcnMgbmVlZCBhIGZpbmFsIG93bmVyIGxvb2t1cC5cbmxldCBmYWlsdXJlczogTWFwPHVua25vd24sIENvbXBvbmVudCB8IG51bGw+IHwgdW5kZWZpbmVkO1xuXG5leHBvcnQgZnVuY3Rpb24gYmluZGluZ0ZhaWxlZChlcnJvcjogdW5rbm93bikge1xuICBmYWlsdXJlcz8uc2V0KGVycm9yLCBudWxsKTtcbn1cblxuZXhwb3J0IGZ1bmN0aW9uIHJlZnJlc2hDb21wb25lbnQob3duZXI6IENvbXBvbmVudCwgcmVmcmVzaDogKCkgPT4gdm9pZCkge1xuICBpZiAoZmFpbHVyZXMpIHJldHVybiByZWZyZXNoKCk7XG4gIGZhaWx1cmVzID0gbmV3IE1hcCgpO1xuICB0cnkgeyBiYXRjaChyZWZyZXNoKTsgfVxuICBjYXRjaCAoZXJyb3IpIHtcbiAgICBjb25zdCBzb3VyY2UgPSBmYWlsdXJlcy5nZXQoZXJyb3IpO1xuICAgIGlmIChzb3VyY2UgIT09IG51bGwpIGhhbmRsZUVycm9yKGVycm9yLCBcInJlbmRlclwiLCBzb3VyY2UgPz8gb3duZXIpO1xuICB9IGZpbmFsbHkge1xuICAgIGZhaWx1cmVzID0gdW5kZWZpbmVkO1xuICB9XG59XG5cbmludGVyZmFjZSBDb21wb25lbnRBcmdzPFRBcmdzIGV4dGVuZHMgUmVjb3JkPHN0cmluZywgYW55PiA9IFJlY29yZDxzdHJpbmcsIGFueT4+IHtcbiAgYXJnczogVEFyZ3M7XG4gICRhYm9ydENvbnRyb2xsZXI/OiBBYm9ydENvbnRyb2xsZXI7XG4gIHJlZj86IE5vZGU7XG4gIHRyYW5zcGlsZXI/OiBUcmFuc3BpbGVyO1xufVxuXG5leHBvcnQgY2xhc3MgQ29tcG9uZW50PFRBcmdzIGV4dGVuZHMgUmVjb3JkPHN0cmluZywgYW55PiA9IFJlY29yZDxzdHJpbmcsIGFueT4+IHtcbiAgc3RhdGljIHRlbXBsYXRlPzogc3RyaW5nO1xuICBhcmdzOiBUQXJncztcbiAgcmVmPzogTm9kZTtcbiAgdHJhbnNwaWxlcj86IFRyYW5zcGlsZXI7XG4gICRhYm9ydENvbnRyb2xsZXI6IEFib3J0Q29udHJvbGxlcjtcbiAgJHJlbmRlcj86ICgpID0+IHZvaWQ7XG5cbiAgY29uc3RydWN0b3IocHJvcHM/OiBDb21wb25lbnRBcmdzPFRBcmdzPikge1xuICAgIHRoaXMuJGFib3J0Q29udHJvbGxlciA9IHByb3BzPy4kYWJvcnRDb250cm9sbGVyID8/IG5ldyBBYm9ydENvbnRyb2xsZXIoKTtcbiAgICB0aGlzLmFyZ3MgPSBwcm9wcz8uYXJncyA/PyB7fSBhcyBUQXJncztcbiAgICBpZiAocHJvcHM/LnJlZikge1xuICAgICAgdGhpcy5yZWYgPSBwcm9wcy5yZWY7XG4gICAgICBjb25zdCBzY29wZSA9ICh0aGlzLmNvbnN0cnVjdG9yIGFzIGFueSkuJHNjb3BlO1xuICAgICAgaWYgKHNjb3BlICE9PSB1bmRlZmluZWQgJiYgdGhpcy5yZWYgaW5zdGFuY2VvZiBFbGVtZW50KSB0aGlzLnJlZi5zZXRBdHRyaWJ1dGUoXCJkYXRhLWstc2NvcGVcIiwgc2NvcGUpO1xuICAgIH1cbiAgICBpZiAocHJvcHM/LnRyYW5zcGlsZXIpIHtcbiAgICAgIHRoaXMudHJhbnNwaWxlciA9IHByb3BzLnRyYW5zcGlsZXI7XG4gICAgfVxuICB9XG5cbiAgLyoqXG4gICAqIENyZWF0ZXMgYSByZWFjdGl2ZSBlZmZlY3QgdGllZCB0byB0aGUgY29tcG9uZW50J3MgbGlmZWN5Y2xlLlxuICAgKiBSdW5zIGltbWVkaWF0ZWx5IGFuZCByZS1ydW5zIHdoZW4gYW55IHNpZ25hbCBkZXBlbmRlbmN5IGNoYW5nZXMuXG4gICAqL1xuICBlZmZlY3QoZm46ICgpID0+IHZvaWQpOiB2b2lkIHtcbiAgICByYXdFZmZlY3Qob3duZWRDYWxsYmFjayh0aGlzLCBmbiksIGxpZmV0aW1lKHRoaXMpKTtcbiAgfVxuXG4gIC8qKlxuICAgKiBXYXRjaGVzIGEgc3BlY2lmaWMgc2lnbmFsIGZvciBjaGFuZ2VzLlxuICAgKiBEb2VzIE5PVCBydW4gaW1tZWRpYXRlbHkuXG4gICAqL1xuICB3YXRjaDxUPihzaWc6IFNpZ25hbDxUPiwgZm46IFdhdGNoZXI8VD4pOiB2b2lkIHtcbiAgICBzaWcub25DaGFuZ2Uob3duZWRDYWxsYmFjayh0aGlzLCBmbiksIHsgc2lnbmFsOiB0aGlzLiRhYm9ydENvbnRyb2xsZXIuc2lnbmFsIH0pO1xuICB9XG5cbiAgLyoqXG4gICAqIENyZWF0ZXMgYSBjb21wdXRlZCBzaWduYWwgdGllZCB0byB0aGUgY29tcG9uZW50J3MgbGlmZWN5Y2xlLlxuICAgKiBUaGUgaW50ZXJuYWwgZWZmZWN0IGlzIGF1dG9tYXRpY2FsbHkgY2xlYW5lZCB1cCB3aGVuIHRoZSBjb21wb25lbnQgaXMgZGVzdHJveWVkLlxuICAgKi9cbiAgY29tcHV0ZWQ8VD4oZm46ICgpID0+IFQpOiBTaWduYWw8VD4ge1xuICAgIHJldHVybiByYXdDb21wdXRlZCgoKSA9PiB7XG4gICAgICB0cnkgeyByZXR1cm4gZm4oKTsgfVxuICAgICAgY2F0Y2ggKGVycm9yKSB7XG4gICAgICAgIGlmIChmYWlsdXJlcyAmJiAhZmFpbHVyZXMuaGFzKGVycm9yKSkgZmFpbHVyZXMuc2V0KGVycm9yLCB0aGlzKTtcbiAgICAgICAgdGhyb3cgZXJyb3I7XG4gICAgICB9XG4gICAgfSwgbGlmZXRpbWUodGhpcykpO1xuICB9XG5cbiAgcmVzb3VyY2U8VD4obG9hZDogKGFib3J0OiBBYm9ydFNpZ25hbCkgPT4gUHJvbWlzZUxpa2U8VD4gfCBUKSB7XG4gICAgcmV0dXJuIGNyZWF0ZVJlc291cmNlKGxvYWQsIGxpZmV0aW1lKHRoaXMpLCB0aGlzKTtcbiAgfVxuXG4gIG9uTW91bnQoKSB7IH1cbiAgb25SZW5kZXIoKSB7IH1cbiAgb25DaGFuZ2VzKCkgeyB9XG4gIG9uRGVzdHJveSgpIHsgfVxuICBvbkVycm9yPyhlcnJvcjogRXJyb3IsIHBoYXNlOiBzdHJpbmcpOiB2b2lkO1xuXG4gIHJlbmRlcigpIHtcbiAgICB0aGlzLiRyZW5kZXI/LigpO1xuICB9XG59XG5cbmV4cG9ydCB0eXBlIEthc3BlckVudGl0eSA9IENvbXBvbmVudCB8IFJlY29yZDxzdHJpbmcsIGFueT4gfCBudWxsIHwgdW5kZWZpbmVkO1xuXG5leHBvcnQgdHlwZSBDb21wb25lbnRDbGFzcyA9IHsgbmV3KGFyZ3M/OiBDb21wb25lbnRBcmdzPGFueT4pOiBDb21wb25lbnQgfTtcbmV4cG9ydCBpbnRlcmZhY2UgQ29tcG9uZW50UmVnaXN0cnkge1xuICBbdGFnTmFtZTogc3RyaW5nXToge1xuICAgIGNvbXBvbmVudDogQ29tcG9uZW50Q2xhc3MgfCAoKCkgPT4gUHJvbWlzZTxDb21wb25lbnRDbGFzcz4pO1xuICAgIG5vZGVzPzogS05vZGVbXTtcbiAgICBsYXp5PzogYm9vbGVhbjtcbiAgICBmYWxsYmFjaz86IENvbXBvbmVudENsYXNzO1xuICB9O1xufVxuIiwiaW1wb3J0IHsgVG9rZW4sIFRva2VuVHlwZSB9IGZyb20gJy4vdG9rZW4nO1xuXG5leHBvcnQgYWJzdHJhY3QgY2xhc3MgRXhwciB7XG4gIHB1YmxpYyByZXN1bHQ6IGFueTtcbiAgcHVibGljIGxpbmU6IG51bWJlcjtcbiAgLy8gdHNsaW50OmRpc2FibGUtbmV4dC1saW5lXG4gIGNvbnN0cnVjdG9yKCkgeyB9XG4gIHB1YmxpYyBhYnN0cmFjdCBhY2NlcHQ8Uj4odmlzaXRvcjogRXhwclZpc2l0b3I8Uj4pOiBSO1xufVxuXG4vLyB0c2xpbnQ6ZGlzYWJsZS1uZXh0LWxpbmVcbmV4cG9ydCBpbnRlcmZhY2UgRXhwclZpc2l0b3I8Uj4ge1xuICAgIHZpc2l0QXJyb3dGdW5jdGlvbkV4cHIoZXhwcjogQXJyb3dGdW5jdGlvbik6IFI7XG4gICAgdmlzaXRBc3NpZ25FeHByKGV4cHI6IEFzc2lnbik6IFI7XG4gICAgdmlzaXRCaW5hcnlFeHByKGV4cHI6IEJpbmFyeSk6IFI7XG4gICAgdmlzaXRDYWxsRXhwcihleHByOiBDYWxsKTogUjtcbiAgICB2aXNpdERlYnVnRXhwcihleHByOiBEZWJ1Zyk6IFI7XG4gICAgdmlzaXREaWN0aW9uYXJ5RXhwcihleHByOiBEaWN0aW9uYXJ5KTogUjtcbiAgICB2aXNpdEVhY2hFeHByKGV4cHI6IEVhY2gpOiBSO1xuICAgIHZpc2l0R2V0RXhwcihleHByOiBHZXQpOiBSO1xuICAgIHZpc2l0R3JvdXBpbmdFeHByKGV4cHI6IEdyb3VwaW5nKTogUjtcbiAgICB2aXNpdEtleUV4cHIoZXhwcjogS2V5KTogUjtcbiAgICB2aXNpdExvZ2ljYWxFeHByKGV4cHI6IExvZ2ljYWwpOiBSO1xuICAgIHZpc2l0TGlzdEV4cHIoZXhwcjogTGlzdCk6IFI7XG4gICAgdmlzaXRMaXRlcmFsRXhwcihleHByOiBMaXRlcmFsKTogUjtcbiAgICB2aXNpdE5ld0V4cHIoZXhwcjogTmV3KTogUjtcbiAgICB2aXNpdE51bGxDb2FsZXNjaW5nRXhwcihleHByOiBOdWxsQ29hbGVzY2luZyk6IFI7XG4gICAgdmlzaXRQb3N0Zml4RXhwcihleHByOiBQb3N0Zml4KTogUjtcbiAgICB2aXNpdFNldEV4cHIoZXhwcjogU2V0KTogUjtcbiAgICB2aXNpdFBpcGVsaW5lRXhwcihleHByOiBQaXBlbGluZSk6IFI7XG4gICAgdmlzaXRTcHJlYWRFeHByKGV4cHI6IFNwcmVhZCk6IFI7XG4gICAgdmlzaXRUZW1wbGF0ZUV4cHIoZXhwcjogVGVtcGxhdGUpOiBSO1xuICAgIHZpc2l0VGVybmFyeUV4cHIoZXhwcjogVGVybmFyeSk6IFI7XG4gICAgdmlzaXRUeXBlb2ZFeHByKGV4cHI6IFR5cGVvZik6IFI7XG4gICAgdmlzaXRVbmFyeUV4cHIoZXhwcjogVW5hcnkpOiBSO1xuICAgIHZpc2l0VmFyaWFibGVFeHByKGV4cHI6IFZhcmlhYmxlKTogUjtcbiAgICB2aXNpdFZvaWRFeHByKGV4cHI6IFZvaWQpOiBSO1xufVxuXG5leHBvcnQgY2xhc3MgQXJyb3dGdW5jdGlvbiBleHRlbmRzIEV4cHIge1xuICAgIHB1YmxpYyBwYXJhbXM6IFRva2VuW107XG4gICAgcHVibGljIGJvZHk6IEV4cHI7XG5cbiAgICBjb25zdHJ1Y3RvcihwYXJhbXM6IFRva2VuW10sIGJvZHk6IEV4cHIsIGxpbmU6IG51bWJlcikge1xuICAgICAgICBzdXBlcigpO1xuICAgICAgICB0aGlzLnBhcmFtcyA9IHBhcmFtcztcbiAgICAgICAgdGhpcy5ib2R5ID0gYm9keTtcbiAgICAgICAgdGhpcy5saW5lID0gbGluZTtcbiAgICB9XG5cbiAgcHVibGljIGFjY2VwdDxSPih2aXNpdG9yOiBFeHByVmlzaXRvcjxSPik6IFIge1xuICAgICAgcmV0dXJuIHZpc2l0b3IudmlzaXRBcnJvd0Z1bmN0aW9uRXhwcih0aGlzKTtcbiAgfVxuXG4gIHB1YmxpYyB0b1N0cmluZygpOiBzdHJpbmcge1xuICAgICAgcmV0dXJuICdFeHByLkFycm93RnVuY3Rpb24nO1xuICB9XG59XG5cbmV4cG9ydCBjbGFzcyBBc3NpZ24gZXh0ZW5kcyBFeHByIHtcbiAgICBwdWJsaWMgbmFtZTogVG9rZW47XG4gICAgcHVibGljIHZhbHVlOiBFeHByO1xuXG4gICAgY29uc3RydWN0b3IobmFtZTogVG9rZW4sIHZhbHVlOiBFeHByLCBsaW5lOiBudW1iZXIpIHtcbiAgICAgICAgc3VwZXIoKTtcbiAgICAgICAgdGhpcy5uYW1lID0gbmFtZTtcbiAgICAgICAgdGhpcy52YWx1ZSA9IHZhbHVlO1xuICAgICAgICB0aGlzLmxpbmUgPSBsaW5lO1xuICAgIH1cblxuICBwdWJsaWMgYWNjZXB0PFI+KHZpc2l0b3I6IEV4cHJWaXNpdG9yPFI+KTogUiB7XG4gICAgICByZXR1cm4gdmlzaXRvci52aXNpdEFzc2lnbkV4cHIodGhpcyk7XG4gIH1cblxuICBwdWJsaWMgdG9TdHJpbmcoKTogc3RyaW5nIHtcbiAgICAgIHJldHVybiAnRXhwci5Bc3NpZ24nO1xuICB9XG59XG5cbmV4cG9ydCBjbGFzcyBCaW5hcnkgZXh0ZW5kcyBFeHByIHtcbiAgICBwdWJsaWMgbGVmdDogRXhwcjtcbiAgICBwdWJsaWMgb3BlcmF0b3I6IFRva2VuO1xuICAgIHB1YmxpYyByaWdodDogRXhwcjtcblxuICAgIGNvbnN0cnVjdG9yKGxlZnQ6IEV4cHIsIG9wZXJhdG9yOiBUb2tlbiwgcmlnaHQ6IEV4cHIsIGxpbmU6IG51bWJlcikge1xuICAgICAgICBzdXBlcigpO1xuICAgICAgICB0aGlzLmxlZnQgPSBsZWZ0O1xuICAgICAgICB0aGlzLm9wZXJhdG9yID0gb3BlcmF0b3I7XG4gICAgICAgIHRoaXMucmlnaHQgPSByaWdodDtcbiAgICAgICAgdGhpcy5saW5lID0gbGluZTtcbiAgICB9XG5cbiAgcHVibGljIGFjY2VwdDxSPih2aXNpdG9yOiBFeHByVmlzaXRvcjxSPik6IFIge1xuICAgICAgcmV0dXJuIHZpc2l0b3IudmlzaXRCaW5hcnlFeHByKHRoaXMpO1xuICB9XG5cbiAgcHVibGljIHRvU3RyaW5nKCk6IHN0cmluZyB7XG4gICAgICByZXR1cm4gJ0V4cHIuQmluYXJ5JztcbiAgfVxufVxuXG5leHBvcnQgY2xhc3MgQ2FsbCBleHRlbmRzIEV4cHIge1xuICAgIHB1YmxpYyBjYWxsZWU6IEV4cHI7XG4gICAgcHVibGljIHBhcmVuOiBUb2tlbjtcbiAgICBwdWJsaWMgYXJnczogRXhwcltdO1xuICAgIHB1YmxpYyBvcHRpb25hbDogYm9vbGVhbjtcblxuICAgIGNvbnN0cnVjdG9yKGNhbGxlZTogRXhwciwgcGFyZW46IFRva2VuLCBhcmdzOiBFeHByW10sIGxpbmU6IG51bWJlciwgb3B0aW9uYWwgPSBmYWxzZSkge1xuICAgICAgICBzdXBlcigpO1xuICAgICAgICB0aGlzLmNhbGxlZSA9IGNhbGxlZTtcbiAgICAgICAgdGhpcy5wYXJlbiA9IHBhcmVuO1xuICAgICAgICB0aGlzLmFyZ3MgPSBhcmdzO1xuICAgICAgICB0aGlzLmxpbmUgPSBsaW5lO1xuICAgICAgICB0aGlzLm9wdGlvbmFsID0gb3B0aW9uYWw7XG4gICAgfVxuXG4gIHB1YmxpYyBhY2NlcHQ8Uj4odmlzaXRvcjogRXhwclZpc2l0b3I8Uj4pOiBSIHtcbiAgICAgIHJldHVybiB2aXNpdG9yLnZpc2l0Q2FsbEV4cHIodGhpcyk7XG4gIH1cblxuICBwdWJsaWMgdG9TdHJpbmcoKTogc3RyaW5nIHtcbiAgICAgIHJldHVybiAnRXhwci5DYWxsJztcbiAgfVxufVxuXG5leHBvcnQgY2xhc3MgRGVidWcgZXh0ZW5kcyBFeHByIHtcbiAgICBwdWJsaWMgdmFsdWU6IEV4cHI7XG5cbiAgICBjb25zdHJ1Y3Rvcih2YWx1ZTogRXhwciwgbGluZTogbnVtYmVyKSB7XG4gICAgICAgIHN1cGVyKCk7XG4gICAgICAgIHRoaXMudmFsdWUgPSB2YWx1ZTtcbiAgICAgICAgdGhpcy5saW5lID0gbGluZTtcbiAgICB9XG5cbiAgcHVibGljIGFjY2VwdDxSPih2aXNpdG9yOiBFeHByVmlzaXRvcjxSPik6IFIge1xuICAgICAgcmV0dXJuIHZpc2l0b3IudmlzaXREZWJ1Z0V4cHIodGhpcyk7XG4gIH1cblxuICBwdWJsaWMgdG9TdHJpbmcoKTogc3RyaW5nIHtcbiAgICAgIHJldHVybiAnRXhwci5EZWJ1Zyc7XG4gIH1cbn1cblxuZXhwb3J0IGNsYXNzIERpY3Rpb25hcnkgZXh0ZW5kcyBFeHByIHtcbiAgICBwdWJsaWMgcHJvcGVydGllczogRXhwcltdO1xuXG4gICAgY29uc3RydWN0b3IocHJvcGVydGllczogRXhwcltdLCBsaW5lOiBudW1iZXIpIHtcbiAgICAgICAgc3VwZXIoKTtcbiAgICAgICAgdGhpcy5wcm9wZXJ0aWVzID0gcHJvcGVydGllcztcbiAgICAgICAgdGhpcy5saW5lID0gbGluZTtcbiAgICB9XG5cbiAgcHVibGljIGFjY2VwdDxSPih2aXNpdG9yOiBFeHByVmlzaXRvcjxSPik6IFIge1xuICAgICAgcmV0dXJuIHZpc2l0b3IudmlzaXREaWN0aW9uYXJ5RXhwcih0aGlzKTtcbiAgfVxuXG4gIHB1YmxpYyB0b1N0cmluZygpOiBzdHJpbmcge1xuICAgICAgcmV0dXJuICdFeHByLkRpY3Rpb25hcnknO1xuICB9XG59XG5cbmV4cG9ydCBjbGFzcyBFYWNoIGV4dGVuZHMgRXhwciB7XG4gICAgcHVibGljIG5hbWU6IFRva2VuO1xuICAgIHB1YmxpYyBrZXk6IFRva2VuO1xuICAgIHB1YmxpYyBpdGVyYWJsZTogRXhwcjtcblxuICAgIGNvbnN0cnVjdG9yKG5hbWU6IFRva2VuLCBrZXk6IFRva2VuLCBpdGVyYWJsZTogRXhwciwgbGluZTogbnVtYmVyKSB7XG4gICAgICAgIHN1cGVyKCk7XG4gICAgICAgIHRoaXMubmFtZSA9IG5hbWU7XG4gICAgICAgIHRoaXMua2V5ID0ga2V5O1xuICAgICAgICB0aGlzLml0ZXJhYmxlID0gaXRlcmFibGU7XG4gICAgICAgIHRoaXMubGluZSA9IGxpbmU7XG4gICAgfVxuXG4gIHB1YmxpYyBhY2NlcHQ8Uj4odmlzaXRvcjogRXhwclZpc2l0b3I8Uj4pOiBSIHtcbiAgICAgIHJldHVybiB2aXNpdG9yLnZpc2l0RWFjaEV4cHIodGhpcyk7XG4gIH1cblxuICBwdWJsaWMgdG9TdHJpbmcoKTogc3RyaW5nIHtcbiAgICAgIHJldHVybiAnRXhwci5FYWNoJztcbiAgfVxufVxuXG5leHBvcnQgY2xhc3MgR2V0IGV4dGVuZHMgRXhwciB7XG4gICAgcHVibGljIGVudGl0eTogRXhwcjtcbiAgICBwdWJsaWMga2V5OiBFeHByO1xuICAgIHB1YmxpYyB0eXBlOiBUb2tlblR5cGU7XG5cbiAgICBjb25zdHJ1Y3RvcihlbnRpdHk6IEV4cHIsIGtleTogRXhwciwgdHlwZTogVG9rZW5UeXBlLCBsaW5lOiBudW1iZXIpIHtcbiAgICAgICAgc3VwZXIoKTtcbiAgICAgICAgdGhpcy5lbnRpdHkgPSBlbnRpdHk7XG4gICAgICAgIHRoaXMua2V5ID0ga2V5O1xuICAgICAgICB0aGlzLnR5cGUgPSB0eXBlO1xuICAgICAgICB0aGlzLmxpbmUgPSBsaW5lO1xuICAgIH1cblxuICBwdWJsaWMgYWNjZXB0PFI+KHZpc2l0b3I6IEV4cHJWaXNpdG9yPFI+KTogUiB7XG4gICAgICByZXR1cm4gdmlzaXRvci52aXNpdEdldEV4cHIodGhpcyk7XG4gIH1cblxuICBwdWJsaWMgdG9TdHJpbmcoKTogc3RyaW5nIHtcbiAgICAgIHJldHVybiAnRXhwci5HZXQnO1xuICB9XG59XG5cbmV4cG9ydCBjbGFzcyBHcm91cGluZyBleHRlbmRzIEV4cHIge1xuICAgIHB1YmxpYyBleHByZXNzaW9uOiBFeHByO1xuXG4gICAgY29uc3RydWN0b3IoZXhwcmVzc2lvbjogRXhwciwgbGluZTogbnVtYmVyKSB7XG4gICAgICAgIHN1cGVyKCk7XG4gICAgICAgIHRoaXMuZXhwcmVzc2lvbiA9IGV4cHJlc3Npb247XG4gICAgICAgIHRoaXMubGluZSA9IGxpbmU7XG4gICAgfVxuXG4gIHB1YmxpYyBhY2NlcHQ8Uj4odmlzaXRvcjogRXhwclZpc2l0b3I8Uj4pOiBSIHtcbiAgICAgIHJldHVybiB2aXNpdG9yLnZpc2l0R3JvdXBpbmdFeHByKHRoaXMpO1xuICB9XG5cbiAgcHVibGljIHRvU3RyaW5nKCk6IHN0cmluZyB7XG4gICAgICByZXR1cm4gJ0V4cHIuR3JvdXBpbmcnO1xuICB9XG59XG5cbmV4cG9ydCBjbGFzcyBLZXkgZXh0ZW5kcyBFeHByIHtcbiAgICBwdWJsaWMgbmFtZTogVG9rZW47XG5cbiAgICBjb25zdHJ1Y3RvcihuYW1lOiBUb2tlbiwgbGluZTogbnVtYmVyKSB7XG4gICAgICAgIHN1cGVyKCk7XG4gICAgICAgIHRoaXMubmFtZSA9IG5hbWU7XG4gICAgICAgIHRoaXMubGluZSA9IGxpbmU7XG4gICAgfVxuXG4gIHB1YmxpYyBhY2NlcHQ8Uj4odmlzaXRvcjogRXhwclZpc2l0b3I8Uj4pOiBSIHtcbiAgICAgIHJldHVybiB2aXNpdG9yLnZpc2l0S2V5RXhwcih0aGlzKTtcbiAgfVxuXG4gIHB1YmxpYyB0b1N0cmluZygpOiBzdHJpbmcge1xuICAgICAgcmV0dXJuICdFeHByLktleSc7XG4gIH1cbn1cblxuZXhwb3J0IGNsYXNzIExvZ2ljYWwgZXh0ZW5kcyBFeHByIHtcbiAgICBwdWJsaWMgbGVmdDogRXhwcjtcbiAgICBwdWJsaWMgb3BlcmF0b3I6IFRva2VuO1xuICAgIHB1YmxpYyByaWdodDogRXhwcjtcblxuICAgIGNvbnN0cnVjdG9yKGxlZnQ6IEV4cHIsIG9wZXJhdG9yOiBUb2tlbiwgcmlnaHQ6IEV4cHIsIGxpbmU6IG51bWJlcikge1xuICAgICAgICBzdXBlcigpO1xuICAgICAgICB0aGlzLmxlZnQgPSBsZWZ0O1xuICAgICAgICB0aGlzLm9wZXJhdG9yID0gb3BlcmF0b3I7XG4gICAgICAgIHRoaXMucmlnaHQgPSByaWdodDtcbiAgICAgICAgdGhpcy5saW5lID0gbGluZTtcbiAgICB9XG5cbiAgcHVibGljIGFjY2VwdDxSPih2aXNpdG9yOiBFeHByVmlzaXRvcjxSPik6IFIge1xuICAgICAgcmV0dXJuIHZpc2l0b3IudmlzaXRMb2dpY2FsRXhwcih0aGlzKTtcbiAgfVxuXG4gIHB1YmxpYyB0b1N0cmluZygpOiBzdHJpbmcge1xuICAgICAgcmV0dXJuICdFeHByLkxvZ2ljYWwnO1xuICB9XG59XG5cbmV4cG9ydCBjbGFzcyBMaXN0IGV4dGVuZHMgRXhwciB7XG4gICAgcHVibGljIHZhbHVlOiBFeHByW107XG5cbiAgICBjb25zdHJ1Y3Rvcih2YWx1ZTogRXhwcltdLCBsaW5lOiBudW1iZXIpIHtcbiAgICAgICAgc3VwZXIoKTtcbiAgICAgICAgdGhpcy52YWx1ZSA9IHZhbHVlO1xuICAgICAgICB0aGlzLmxpbmUgPSBsaW5lO1xuICAgIH1cblxuICBwdWJsaWMgYWNjZXB0PFI+KHZpc2l0b3I6IEV4cHJWaXNpdG9yPFI+KTogUiB7XG4gICAgICByZXR1cm4gdmlzaXRvci52aXNpdExpc3RFeHByKHRoaXMpO1xuICB9XG5cbiAgcHVibGljIHRvU3RyaW5nKCk6IHN0cmluZyB7XG4gICAgICByZXR1cm4gJ0V4cHIuTGlzdCc7XG4gIH1cbn1cblxuZXhwb3J0IGNsYXNzIExpdGVyYWwgZXh0ZW5kcyBFeHByIHtcbiAgICBwdWJsaWMgdmFsdWU6IGFueTtcblxuICAgIGNvbnN0cnVjdG9yKHZhbHVlOiBhbnksIGxpbmU6IG51bWJlcikge1xuICAgICAgICBzdXBlcigpO1xuICAgICAgICB0aGlzLnZhbHVlID0gdmFsdWU7XG4gICAgICAgIHRoaXMubGluZSA9IGxpbmU7XG4gICAgfVxuXG4gIHB1YmxpYyBhY2NlcHQ8Uj4odmlzaXRvcjogRXhwclZpc2l0b3I8Uj4pOiBSIHtcbiAgICAgIHJldHVybiB2aXNpdG9yLnZpc2l0TGl0ZXJhbEV4cHIodGhpcyk7XG4gIH1cblxuICBwdWJsaWMgdG9TdHJpbmcoKTogc3RyaW5nIHtcbiAgICAgIHJldHVybiAnRXhwci5MaXRlcmFsJztcbiAgfVxufVxuXG5leHBvcnQgY2xhc3MgTmV3IGV4dGVuZHMgRXhwciB7XG4gICAgcHVibGljIGNsYXp6OiBFeHByO1xuICAgIHB1YmxpYyBhcmdzOiBFeHByW107XG5cbiAgICBjb25zdHJ1Y3RvcihjbGF6ejogRXhwciwgYXJnczogRXhwcltdLCBsaW5lOiBudW1iZXIpIHtcbiAgICAgICAgc3VwZXIoKTtcbiAgICAgICAgdGhpcy5jbGF6eiA9IGNsYXp6O1xuICAgICAgICB0aGlzLmFyZ3MgPSBhcmdzO1xuICAgICAgICB0aGlzLmxpbmUgPSBsaW5lO1xuICAgIH1cblxuICBwdWJsaWMgYWNjZXB0PFI+KHZpc2l0b3I6IEV4cHJWaXNpdG9yPFI+KTogUiB7XG4gICAgICByZXR1cm4gdmlzaXRvci52aXNpdE5ld0V4cHIodGhpcyk7XG4gIH1cblxuICBwdWJsaWMgdG9TdHJpbmcoKTogc3RyaW5nIHtcbiAgICAgIHJldHVybiAnRXhwci5OZXcnO1xuICB9XG59XG5cbmV4cG9ydCBjbGFzcyBOdWxsQ29hbGVzY2luZyBleHRlbmRzIEV4cHIge1xuICAgIHB1YmxpYyBsZWZ0OiBFeHByO1xuICAgIHB1YmxpYyByaWdodDogRXhwcjtcblxuICAgIGNvbnN0cnVjdG9yKGxlZnQ6IEV4cHIsIHJpZ2h0OiBFeHByLCBsaW5lOiBudW1iZXIpIHtcbiAgICAgICAgc3VwZXIoKTtcbiAgICAgICAgdGhpcy5sZWZ0ID0gbGVmdDtcbiAgICAgICAgdGhpcy5yaWdodCA9IHJpZ2h0O1xuICAgICAgICB0aGlzLmxpbmUgPSBsaW5lO1xuICAgIH1cblxuICBwdWJsaWMgYWNjZXB0PFI+KHZpc2l0b3I6IEV4cHJWaXNpdG9yPFI+KTogUiB7XG4gICAgICByZXR1cm4gdmlzaXRvci52aXNpdE51bGxDb2FsZXNjaW5nRXhwcih0aGlzKTtcbiAgfVxuXG4gIHB1YmxpYyB0b1N0cmluZygpOiBzdHJpbmcge1xuICAgICAgcmV0dXJuICdFeHByLk51bGxDb2FsZXNjaW5nJztcbiAgfVxufVxuXG5leHBvcnQgY2xhc3MgUG9zdGZpeCBleHRlbmRzIEV4cHIge1xuICAgIHB1YmxpYyBlbnRpdHk6IEV4cHI7XG4gICAgcHVibGljIGluY3JlbWVudDogbnVtYmVyO1xuXG4gICAgY29uc3RydWN0b3IoZW50aXR5OiBFeHByLCBpbmNyZW1lbnQ6IG51bWJlciwgbGluZTogbnVtYmVyKSB7XG4gICAgICAgIHN1cGVyKCk7XG4gICAgICAgIHRoaXMuZW50aXR5ID0gZW50aXR5O1xuICAgICAgICB0aGlzLmluY3JlbWVudCA9IGluY3JlbWVudDtcbiAgICAgICAgdGhpcy5saW5lID0gbGluZTtcbiAgICB9XG5cbiAgcHVibGljIGFjY2VwdDxSPih2aXNpdG9yOiBFeHByVmlzaXRvcjxSPik6IFIge1xuICAgICAgcmV0dXJuIHZpc2l0b3IudmlzaXRQb3N0Zml4RXhwcih0aGlzKTtcbiAgfVxuXG4gIHB1YmxpYyB0b1N0cmluZygpOiBzdHJpbmcge1xuICAgICAgcmV0dXJuICdFeHByLlBvc3RmaXgnO1xuICB9XG59XG5cbmV4cG9ydCBjbGFzcyBTZXQgZXh0ZW5kcyBFeHByIHtcbiAgICBwdWJsaWMgZW50aXR5OiBFeHByO1xuICAgIHB1YmxpYyBrZXk6IEV4cHI7XG4gICAgcHVibGljIHZhbHVlOiBFeHByO1xuXG4gICAgY29uc3RydWN0b3IoZW50aXR5OiBFeHByLCBrZXk6IEV4cHIsIHZhbHVlOiBFeHByLCBsaW5lOiBudW1iZXIpIHtcbiAgICAgICAgc3VwZXIoKTtcbiAgICAgICAgdGhpcy5lbnRpdHkgPSBlbnRpdHk7XG4gICAgICAgIHRoaXMua2V5ID0ga2V5O1xuICAgICAgICB0aGlzLnZhbHVlID0gdmFsdWU7XG4gICAgICAgIHRoaXMubGluZSA9IGxpbmU7XG4gICAgfVxuXG4gIHB1YmxpYyBhY2NlcHQ8Uj4odmlzaXRvcjogRXhwclZpc2l0b3I8Uj4pOiBSIHtcbiAgICAgIHJldHVybiB2aXNpdG9yLnZpc2l0U2V0RXhwcih0aGlzKTtcbiAgfVxuXG4gIHB1YmxpYyB0b1N0cmluZygpOiBzdHJpbmcge1xuICAgICAgcmV0dXJuICdFeHByLlNldCc7XG4gIH1cbn1cblxuZXhwb3J0IGNsYXNzIFBpcGVsaW5lIGV4dGVuZHMgRXhwciB7XG4gICAgcHVibGljIGxlZnQ6IEV4cHI7XG4gICAgcHVibGljIHJpZ2h0OiBFeHByO1xuXG4gICAgY29uc3RydWN0b3IobGVmdDogRXhwciwgcmlnaHQ6IEV4cHIsIGxpbmU6IG51bWJlcikge1xuICAgICAgICBzdXBlcigpO1xuICAgICAgICB0aGlzLmxlZnQgPSBsZWZ0O1xuICAgICAgICB0aGlzLnJpZ2h0ID0gcmlnaHQ7XG4gICAgICAgIHRoaXMubGluZSA9IGxpbmU7XG4gICAgfVxuXG4gIHB1YmxpYyBhY2NlcHQ8Uj4odmlzaXRvcjogRXhwclZpc2l0b3I8Uj4pOiBSIHtcbiAgICAgIHJldHVybiB2aXNpdG9yLnZpc2l0UGlwZWxpbmVFeHByKHRoaXMpO1xuICB9XG5cbiAgcHVibGljIHRvU3RyaW5nKCk6IHN0cmluZyB7XG4gICAgICByZXR1cm4gJ0V4cHIuUGlwZWxpbmUnO1xuICB9XG59XG5cbmV4cG9ydCBjbGFzcyBTcHJlYWQgZXh0ZW5kcyBFeHByIHtcbiAgICBwdWJsaWMgdmFsdWU6IEV4cHI7XG5cbiAgICBjb25zdHJ1Y3Rvcih2YWx1ZTogRXhwciwgbGluZTogbnVtYmVyKSB7XG4gICAgICAgIHN1cGVyKCk7XG4gICAgICAgIHRoaXMudmFsdWUgPSB2YWx1ZTtcbiAgICAgICAgdGhpcy5saW5lID0gbGluZTtcbiAgICB9XG5cbiAgcHVibGljIGFjY2VwdDxSPih2aXNpdG9yOiBFeHByVmlzaXRvcjxSPik6IFIge1xuICAgICAgcmV0dXJuIHZpc2l0b3IudmlzaXRTcHJlYWRFeHByKHRoaXMpO1xuICB9XG5cbiAgcHVibGljIHRvU3RyaW5nKCk6IHN0cmluZyB7XG4gICAgICByZXR1cm4gJ0V4cHIuU3ByZWFkJztcbiAgfVxufVxuXG5leHBvcnQgY2xhc3MgVGVtcGxhdGUgZXh0ZW5kcyBFeHByIHtcbiAgICBwdWJsaWMgdmFsdWU6IHN0cmluZztcblxuICAgIGNvbnN0cnVjdG9yKHZhbHVlOiBzdHJpbmcsIGxpbmU6IG51bWJlcikge1xuICAgICAgICBzdXBlcigpO1xuICAgICAgICB0aGlzLnZhbHVlID0gdmFsdWU7XG4gICAgICAgIHRoaXMubGluZSA9IGxpbmU7XG4gICAgfVxuXG4gIHB1YmxpYyBhY2NlcHQ8Uj4odmlzaXRvcjogRXhwclZpc2l0b3I8Uj4pOiBSIHtcbiAgICAgIHJldHVybiB2aXNpdG9yLnZpc2l0VGVtcGxhdGVFeHByKHRoaXMpO1xuICB9XG5cbiAgcHVibGljIHRvU3RyaW5nKCk6IHN0cmluZyB7XG4gICAgICByZXR1cm4gJ0V4cHIuVGVtcGxhdGUnO1xuICB9XG59XG5cbmV4cG9ydCBjbGFzcyBUZXJuYXJ5IGV4dGVuZHMgRXhwciB7XG4gICAgcHVibGljIGNvbmRpdGlvbjogRXhwcjtcbiAgICBwdWJsaWMgdGhlbkV4cHI6IEV4cHI7XG4gICAgcHVibGljIGVsc2VFeHByOiBFeHByO1xuXG4gICAgY29uc3RydWN0b3IoY29uZGl0aW9uOiBFeHByLCB0aGVuRXhwcjogRXhwciwgZWxzZUV4cHI6IEV4cHIsIGxpbmU6IG51bWJlcikge1xuICAgICAgICBzdXBlcigpO1xuICAgICAgICB0aGlzLmNvbmRpdGlvbiA9IGNvbmRpdGlvbjtcbiAgICAgICAgdGhpcy50aGVuRXhwciA9IHRoZW5FeHByO1xuICAgICAgICB0aGlzLmVsc2VFeHByID0gZWxzZUV4cHI7XG4gICAgICAgIHRoaXMubGluZSA9IGxpbmU7XG4gICAgfVxuXG4gIHB1YmxpYyBhY2NlcHQ8Uj4odmlzaXRvcjogRXhwclZpc2l0b3I8Uj4pOiBSIHtcbiAgICAgIHJldHVybiB2aXNpdG9yLnZpc2l0VGVybmFyeUV4cHIodGhpcyk7XG4gIH1cblxuICBwdWJsaWMgdG9TdHJpbmcoKTogc3RyaW5nIHtcbiAgICAgIHJldHVybiAnRXhwci5UZXJuYXJ5JztcbiAgfVxufVxuXG5leHBvcnQgY2xhc3MgVHlwZW9mIGV4dGVuZHMgRXhwciB7XG4gICAgcHVibGljIHZhbHVlOiBFeHByO1xuXG4gICAgY29uc3RydWN0b3IodmFsdWU6IEV4cHIsIGxpbmU6IG51bWJlcikge1xuICAgICAgICBzdXBlcigpO1xuICAgICAgICB0aGlzLnZhbHVlID0gdmFsdWU7XG4gICAgICAgIHRoaXMubGluZSA9IGxpbmU7XG4gICAgfVxuXG4gIHB1YmxpYyBhY2NlcHQ8Uj4odmlzaXRvcjogRXhwclZpc2l0b3I8Uj4pOiBSIHtcbiAgICAgIHJldHVybiB2aXNpdG9yLnZpc2l0VHlwZW9mRXhwcih0aGlzKTtcbiAgfVxuXG4gIHB1YmxpYyB0b1N0cmluZygpOiBzdHJpbmcge1xuICAgICAgcmV0dXJuICdFeHByLlR5cGVvZic7XG4gIH1cbn1cblxuZXhwb3J0IGNsYXNzIFVuYXJ5IGV4dGVuZHMgRXhwciB7XG4gICAgcHVibGljIG9wZXJhdG9yOiBUb2tlbjtcbiAgICBwdWJsaWMgcmlnaHQ6IEV4cHI7XG5cbiAgICBjb25zdHJ1Y3RvcihvcGVyYXRvcjogVG9rZW4sIHJpZ2h0OiBFeHByLCBsaW5lOiBudW1iZXIpIHtcbiAgICAgICAgc3VwZXIoKTtcbiAgICAgICAgdGhpcy5vcGVyYXRvciA9IG9wZXJhdG9yO1xuICAgICAgICB0aGlzLnJpZ2h0ID0gcmlnaHQ7XG4gICAgICAgIHRoaXMubGluZSA9IGxpbmU7XG4gICAgfVxuXG4gIHB1YmxpYyBhY2NlcHQ8Uj4odmlzaXRvcjogRXhwclZpc2l0b3I8Uj4pOiBSIHtcbiAgICAgIHJldHVybiB2aXNpdG9yLnZpc2l0VW5hcnlFeHByKHRoaXMpO1xuICB9XG5cbiAgcHVibGljIHRvU3RyaW5nKCk6IHN0cmluZyB7XG4gICAgICByZXR1cm4gJ0V4cHIuVW5hcnknO1xuICB9XG59XG5cbmV4cG9ydCBjbGFzcyBWYXJpYWJsZSBleHRlbmRzIEV4cHIge1xuICAgIHB1YmxpYyBuYW1lOiBUb2tlbjtcblxuICAgIGNvbnN0cnVjdG9yKG5hbWU6IFRva2VuLCBsaW5lOiBudW1iZXIpIHtcbiAgICAgICAgc3VwZXIoKTtcbiAgICAgICAgdGhpcy5uYW1lID0gbmFtZTtcbiAgICAgICAgdGhpcy5saW5lID0gbGluZTtcbiAgICB9XG5cbiAgcHVibGljIGFjY2VwdDxSPih2aXNpdG9yOiBFeHByVmlzaXRvcjxSPik6IFIge1xuICAgICAgcmV0dXJuIHZpc2l0b3IudmlzaXRWYXJpYWJsZUV4cHIodGhpcyk7XG4gIH1cblxuICBwdWJsaWMgdG9TdHJpbmcoKTogc3RyaW5nIHtcbiAgICAgIHJldHVybiAnRXhwci5WYXJpYWJsZSc7XG4gIH1cbn1cblxuZXhwb3J0IGNsYXNzIFZvaWQgZXh0ZW5kcyBFeHByIHtcbiAgICBwdWJsaWMgdmFsdWU6IEV4cHI7XG5cbiAgICBjb25zdHJ1Y3Rvcih2YWx1ZTogRXhwciwgbGluZTogbnVtYmVyKSB7XG4gICAgICAgIHN1cGVyKCk7XG4gICAgICAgIHRoaXMudmFsdWUgPSB2YWx1ZTtcbiAgICAgICAgdGhpcy5saW5lID0gbGluZTtcbiAgICB9XG5cbiAgcHVibGljIGFjY2VwdDxSPih2aXNpdG9yOiBFeHByVmlzaXRvcjxSPik6IFIge1xuICAgICAgcmV0dXJuIHZpc2l0b3IudmlzaXRWb2lkRXhwcih0aGlzKTtcbiAgfVxuXG4gIHB1YmxpYyB0b1N0cmluZygpOiBzdHJpbmcge1xuICAgICAgcmV0dXJuICdFeHByLlZvaWQnO1xuICB9XG59XG5cbiIsIi8vIEFzc2lnbm1lbnQgaXMgd2Vha2VzdC4gQmluYXJ5IG9wZXJhdG9ycyBmb2xsb3cgaW4gaW5jcmVhc2luZyBwcmVjZWRlbmNlLlxuLy8gT3RoZXIgdG9rZW5zLCBpbmNsdWRpbmcgcGlwZWxpbmUsIHRlcm5hcnkgYW5kID8/LCBoYXZlIHRoZWlyIG93biBncmFtbWFyLlxuZXhwb3J0IGNvbnN0IEFTU0lHTk1FTlQgPSAxO1xuY29uc3QgTE9HSUNBTF9PUiA9IDI7XG5jb25zdCBMT0dJQ0FMX0FORCA9IDM7XG5jb25zdCBCSVRXSVNFX09SID0gNDtcbmNvbnN0IEJJVFdJU0VfWE9SID0gNTtcbmNvbnN0IEVRVUFMSVRZID0gNjtcbmNvbnN0IFJFTEFUSU9OQUwgPSA3O1xuY29uc3QgU0hJRlQgPSA4O1xuY29uc3QgQURESVRJVkUgPSA5O1xuY29uc3QgTVVMVElQTElDQVRJVkUgPSAxMDtcblxuLy8gRW50cmllcyBnaXZlIHRoZSBwdWJsaWMgdG9rZW4gbmFtZSwgb3B0aW9uYWwgcHJlY2VkZW5jZSBhbmQgb3BlcmF0b3Igc3BlbGxpbmdzLlxuLy8gT3JkZXIgZGVmaW5lcyB0aGUgbnVtZXJpYyBJRHMgZXhwb3NlZCBieSBTY2FubmVyLiBLZWVwIGtleXdvcmRzIGxhc3QuXG5leHBvcnQgY29uc3QgZGVmaW5pdGlvbnMgPSBbXG4gIC8vIFBhcnNlciBUb2tlbnNcbiAgW1wiRW9mXCJdLFxuICBbXCJQYW5pY1wiXSxcblxuICAvLyBTaW5nbGUgQ2hhcmFjdGVyIFRva2Vuc1xuICBbXCJBbXBlcnNhbmRcIiwgMCwgXCImXCJdLFxuICBbXCJBdFNpZ25cIl0sXG4gIFtcIkNhcmV0XCIsIEJJVFdJU0VfWE9SLCBcIl5cIl0sXG4gIFtcIkNvbW1hXCIsIDAsIFwiLFwiXSxcbiAgW1wiRG9sbGFyXCJdLFxuICBbXCJEb3RcIiwgMCwgXCIuXCJdLFxuICBbXCJIYXNoXCIsIDAsIFwiI1wiXSxcbiAgW1wiTGVmdEJyYWNlXCIsIDAsIFwie1wiXSxcbiAgW1wiTGVmdEJyYWNrZXRcIiwgMCwgXCJbXCJdLFxuICBbXCJMZWZ0UGFyZW5cIiwgMCwgXCIoXCJdLFxuICBbXCJQZXJjZW50XCIsIE1VTFRJUExJQ0FUSVZFLCBcIiVcIl0sXG4gIFtcIlBpcGVcIiwgQklUV0lTRV9PUiwgXCJ8XCJdLFxuICBbXCJSaWdodEJyYWNlXCIsIDAsIFwifVwiXSxcbiAgW1wiUmlnaHRCcmFja2V0XCIsIDAsIFwiXVwiXSxcbiAgW1wiUmlnaHRQYXJlblwiLCAwLCBcIilcIl0sXG4gIFtcIlNlbWljb2xvblwiLCAwLCBcIjtcIl0sXG4gIFtcIlNsYXNoXCIsIE1VTFRJUExJQ0FUSVZFLCBcIi9cIl0sXG4gIFtcIlN0YXJcIiwgTVVMVElQTElDQVRJVkUsIFwiKlwiXSxcblxuICAvLyBPcGVyYXRvcnMgYW5kIHRoZWlyIHByZWZpeGVzXG4gIFtcIkFycm93XCIsIDAsIFwiPT5cIiwgXCI6PVwiXSxcbiAgW1wiQmFuZ1wiLCAwLCBcIiFcIl0sXG4gIFtcIkJhbmdFcXVhbFwiLCBFUVVBTElUWSwgXCIhPVwiXSxcbiAgW1wiQmFuZ0VxdWFsRXF1YWxcIiwgRVFVQUxJVFksIFwiIT09XCJdLFxuICBbXCJDb2xvblwiLCAwLCBcIjpcIl0sXG4gIFtcIkVxdWFsXCIsIEFTU0lHTk1FTlQsIFwiPVwiXSxcbiAgW1wiRXF1YWxFcXVhbFwiLCBFUVVBTElUWSwgXCI9PVwiXSxcbiAgW1wiRXF1YWxFcXVhbEVxdWFsXCIsIEVRVUFMSVRZLCBcIj09PVwiXSxcbiAgW1wiR3JlYXRlclwiLCBSRUxBVElPTkFMLCBcIj5cIl0sXG4gIFtcIkdyZWF0ZXJFcXVhbFwiLCBSRUxBVElPTkFMLCBcIj49XCJdLFxuICBbXCJMZXNzXCIsIFJFTEFUSU9OQUwsIFwiPFwiXSxcbiAgW1wiTGVzc0VxdWFsXCIsIFJFTEFUSU9OQUwsIFwiPD1cIl0sXG4gIFtcIk1pbnVzXCIsIEFERElUSVZFLCBcIi1cIl0sXG4gIFtcIk1pbnVzRXF1YWxcIiwgQVNTSUdOTUVOVCwgXCItPVwiXSxcbiAgW1wiTWludXNNaW51c1wiLCAwLCBcIi0tXCJdLFxuICBbXCJQZXJjZW50RXF1YWxcIiwgQVNTSUdOTUVOVCwgXCIlPVwiXSxcbiAgW1wiUGx1c1wiLCBBRERJVElWRSwgXCIrXCJdLFxuICBbXCJQbHVzRXF1YWxcIiwgQVNTSUdOTUVOVCwgXCIrPVwiXSxcbiAgW1wiUGx1c1BsdXNcIiwgMCwgXCIrK1wiXSxcbiAgW1wiUXVlc3Rpb25cIiwgMCwgXCI/XCJdLFxuICBbXCJRdWVzdGlvbkRvdFwiLCAwLCBcIj8uXCJdLFxuICBbXCJRdWVzdGlvblF1ZXN0aW9uXCIsIDAsIFwiPz9cIl0sXG4gIFtcIlNsYXNoRXF1YWxcIiwgQVNTSUdOTUVOVCwgXCIvPVwiXSxcbiAgW1wiU3RhckVxdWFsXCIsIEFTU0lHTk1FTlQsIFwiKj1cIl0sXG4gIFtcIkRvdERvdFwiLCAwLCBcIi4uXCJdLFxuICBbXCJEb3REb3REb3RcIiwgMCwgXCIuLi5cIl0sXG4gIFtcIkxlc3NFcXVhbEdyZWF0ZXJcIiwgMCwgXCI8PT5cIl0sXG5cbiAgLy8gTGl0ZXJhbHNcbiAgW1wiSWRlbnRpZmllclwiXSxcbiAgW1wiVGVtcGxhdGVcIl0sXG4gIFtcIlN0cmluZ1wiXSxcbiAgW1wiTnVtYmVyXCJdLFxuXG4gIC8vIFNoaWZ0cywgcGlwZWxpbmUgYW5kIGJpdHdpc2UgY29tcGxlbWVudFxuICBbXCJMZWZ0U2hpZnRcIiwgU0hJRlQsIFwiPDxcIl0sXG4gIFtcIlJpZ2h0U2hpZnRcIiwgU0hJRlQsIFwiPj5cIl0sXG4gIFtcIlBpcGVsaW5lXCIsIDAsIFwifD5cIl0sXG4gIFtcIlRpbGRlXCIsIDAsIFwiflwiXSxcblxuICAvLyBLZXl3b3Jkc1xuICBbXCJBbmRcIiwgTE9HSUNBTF9BTkQsIFwiJiZcIl0sXG4gIFtcIkNvbnN0XCJdLFxuICBbXCJEZWJ1Z1wiXSxcbiAgW1wiRmFsc2VcIl0sXG4gIFtcIkluXCIsIFJFTEFUSU9OQUxdLFxuICBbXCJJbnN0YW5jZW9mXCIsIFJFTEFUSU9OQUxdLFxuICBbXCJOZXdcIl0sXG4gIFtcIk51bGxcIl0sXG4gIFtcIlVuZGVmaW5lZFwiXSxcbiAgW1wiT2ZcIl0sXG4gIFtcIk9yXCIsIExPR0lDQUxfT1IsIFwifHxcIl0sXG4gIFtcIlRydWVcIl0sXG4gIFtcIlR5cGVvZlwiXSxcbiAgW1wiVm9pZFwiXSxcbiAgW1wiV2l0aFwiXSxcbl0gYXMgY29uc3Qgc2F0aXNmaWVzIHJlYWRvbmx5IChyZWFkb25seSBbbmFtZTogc3RyaW5nLCByYW5rPzogbnVtYmVyLCAuLi5zeW1ib2xzOiBzdHJpbmdbXV0pW107XG5cbmV4cG9ydCBmdW5jdGlvbiBwcmVjZWRlbmNlKHR5cGU6IFRva2VuVHlwZSkge1xuICByZXR1cm4gZGVmaW5pdGlvbnNbdHlwZV0/LlsxXSA/PyAwO1xufVxuXG50eXBlIEluZGV4ID0gRXh0cmFjdDxrZXlvZiB0eXBlb2YgZGVmaW5pdGlvbnMsIGAke251bWJlcn1gPjtcbnR5cGUgVG9rZW5JZHMgPSB7XG4gIFtJIGluIEluZGV4IGFzIHR5cGVvZiBkZWZpbml0aW9uc1tJXVswXV06IEkgZXh0ZW5kcyBgJHtpbmZlciBOIGV4dGVuZHMgbnVtYmVyfWAgPyBOIDogbmV2ZXI7XG59O1xuZXhwb3J0IHR5cGUgVG9rZW5OYW1lID0ga2V5b2YgVG9rZW5JZHM7XG5leHBvcnQgdHlwZSBUb2tlblR5cGUgPSBUb2tlbklkc1tUb2tlbk5hbWVdO1xuXG4vLyBLZWVwIGJvdGggZW51bSBsb29rdXBzIHdpdGhvdXQgZW1pdHRpbmcgYSBzZXBhcmF0ZSBhc3NpZ25tZW50IHBlciB0b2tlbi5cbmZ1bmN0aW9uIHRva2VuVGFibGUoKSB7XG4gIGNvbnN0IHRhYmxlOiBSZWNvcmQ8c3RyaW5nLCBzdHJpbmcgfCBudW1iZXI+ID0ge307XG4gIGRlZmluaXRpb25zLmZvckVhY2goKFtuYW1lXSwgaSkgPT4ge1xuICAgIHRhYmxlW25hbWVdID0gaTtcbiAgICB0YWJsZVtpXSA9IG5hbWU7XG4gIH0pO1xuICByZXR1cm4gdGFibGUgYXMgVG9rZW5JZHMgJiBSZWNvcmQ8bnVtYmVyLCBUb2tlbk5hbWU+O1xufVxuZXhwb3J0IGNvbnN0IFRva2VuVHlwZSA9IC8qIEBfX1BVUkVfXyAqLyB0b2tlblRhYmxlKCk7XG5cbmV4cG9ydCBjbGFzcyBUb2tlbiB7XG4gIHB1YmxpYyBuYW1lOiBzdHJpbmc7XG4gIHB1YmxpYyBsaW5lOiBudW1iZXI7XG4gIHB1YmxpYyBjb2w6IG51bWJlcjtcbiAgcHVibGljIHR5cGU6IFRva2VuVHlwZTtcbiAgcHVibGljIGxpdGVyYWw6IGFueTtcbiAgcHVibGljIGxleGVtZTogc3RyaW5nO1xuXG4gIGNvbnN0cnVjdG9yKFxuICAgIHR5cGU6IFRva2VuVHlwZSxcbiAgICBsZXhlbWU6IHN0cmluZyxcbiAgICBsaXRlcmFsOiBhbnksXG4gICAgbGluZTogbnVtYmVyLFxuICAgIGNvbDogbnVtYmVyXG4gICkge1xuICAgIHRoaXMubmFtZSA9IGRlZmluaXRpb25zW3R5cGVdPy5bMF07XG4gICAgdGhpcy50eXBlID0gdHlwZTtcbiAgICB0aGlzLmxleGVtZSA9IGxleGVtZTtcbiAgICB0aGlzLmxpdGVyYWwgPSBsaXRlcmFsO1xuICAgIHRoaXMubGluZSA9IGxpbmU7XG4gICAgdGhpcy5jb2wgPSBjb2w7XG4gIH1cblxuICBwdWJsaWMgdG9TdHJpbmcoKSB7XG4gICAgcmV0dXJuIGBbKCR7dGhpcy5saW5lfSk6XCIke3RoaXMubGV4ZW1lfVwiXWA7XG4gIH1cbn1cblxuZXhwb3J0IGNvbnN0IFdoaXRlU3BhY2VzID0gW1wiIFwiLCBcIlxcblwiLCBcIlxcdFwiLCBcIlxcclwiXSBhcyBjb25zdDtcblxuZXhwb3J0IGNvbnN0IFNlbGZDbG9zaW5nVGFncyA9IFtcbiAgXCJhcmVhXCIsXG4gIFwiYmFzZVwiLFxuICBcImJyXCIsXG4gIFwiY29sXCIsXG4gIFwiZW1iZWRcIixcbiAgXCJoclwiLFxuICBcImltZ1wiLFxuICBcImlucHV0XCIsXG4gIFwibGlua1wiLFxuICBcIm1ldGFcIixcbiAgXCJwYXJhbVwiLFxuICBcInNvdXJjZVwiLFxuICBcInRyYWNrXCIsXG4gIFwid2JyXCIsXG5dO1xuIiwiLy8gR2VuZXJhdGVkIGZyb20gdG9rZW4udHMgYnkgcG5wbSBnZW5lcmF0b3IuXG5leHBvcnQgY29uc3QgRW9mID0gMDtcbmV4cG9ydCBjb25zdCBQYW5pYyA9IDE7XG5leHBvcnQgY29uc3QgQW1wZXJzYW5kID0gMjtcbmV4cG9ydCBjb25zdCBBdFNpZ24gPSAzO1xuZXhwb3J0IGNvbnN0IENhcmV0ID0gNDtcbmV4cG9ydCBjb25zdCBDb21tYSA9IDU7XG5leHBvcnQgY29uc3QgRG9sbGFyID0gNjtcbmV4cG9ydCBjb25zdCBEb3QgPSA3O1xuZXhwb3J0IGNvbnN0IEhhc2ggPSA4O1xuZXhwb3J0IGNvbnN0IExlZnRCcmFjZSA9IDk7XG5leHBvcnQgY29uc3QgTGVmdEJyYWNrZXQgPSAxMDtcbmV4cG9ydCBjb25zdCBMZWZ0UGFyZW4gPSAxMTtcbmV4cG9ydCBjb25zdCBQZXJjZW50ID0gMTI7XG5leHBvcnQgY29uc3QgUGlwZSA9IDEzO1xuZXhwb3J0IGNvbnN0IFJpZ2h0QnJhY2UgPSAxNDtcbmV4cG9ydCBjb25zdCBSaWdodEJyYWNrZXQgPSAxNTtcbmV4cG9ydCBjb25zdCBSaWdodFBhcmVuID0gMTY7XG5leHBvcnQgY29uc3QgU2VtaWNvbG9uID0gMTc7XG5leHBvcnQgY29uc3QgU2xhc2ggPSAxODtcbmV4cG9ydCBjb25zdCBTdGFyID0gMTk7XG5leHBvcnQgY29uc3QgQXJyb3cgPSAyMDtcbmV4cG9ydCBjb25zdCBCYW5nID0gMjE7XG5leHBvcnQgY29uc3QgQmFuZ0VxdWFsID0gMjI7XG5leHBvcnQgY29uc3QgQmFuZ0VxdWFsRXF1YWwgPSAyMztcbmV4cG9ydCBjb25zdCBDb2xvbiA9IDI0O1xuZXhwb3J0IGNvbnN0IEVxdWFsID0gMjU7XG5leHBvcnQgY29uc3QgRXF1YWxFcXVhbCA9IDI2O1xuZXhwb3J0IGNvbnN0IEVxdWFsRXF1YWxFcXVhbCA9IDI3O1xuZXhwb3J0IGNvbnN0IEdyZWF0ZXIgPSAyODtcbmV4cG9ydCBjb25zdCBHcmVhdGVyRXF1YWwgPSAyOTtcbmV4cG9ydCBjb25zdCBMZXNzID0gMzA7XG5leHBvcnQgY29uc3QgTGVzc0VxdWFsID0gMzE7XG5leHBvcnQgY29uc3QgTWludXMgPSAzMjtcbmV4cG9ydCBjb25zdCBNaW51c0VxdWFsID0gMzM7XG5leHBvcnQgY29uc3QgTWludXNNaW51cyA9IDM0O1xuZXhwb3J0IGNvbnN0IFBlcmNlbnRFcXVhbCA9IDM1O1xuZXhwb3J0IGNvbnN0IFBsdXMgPSAzNjtcbmV4cG9ydCBjb25zdCBQbHVzRXF1YWwgPSAzNztcbmV4cG9ydCBjb25zdCBQbHVzUGx1cyA9IDM4O1xuZXhwb3J0IGNvbnN0IFF1ZXN0aW9uID0gMzk7XG5leHBvcnQgY29uc3QgUXVlc3Rpb25Eb3QgPSA0MDtcbmV4cG9ydCBjb25zdCBRdWVzdGlvblF1ZXN0aW9uID0gNDE7XG5leHBvcnQgY29uc3QgU2xhc2hFcXVhbCA9IDQyO1xuZXhwb3J0IGNvbnN0IFN0YXJFcXVhbCA9IDQzO1xuZXhwb3J0IGNvbnN0IERvdERvdCA9IDQ0O1xuZXhwb3J0IGNvbnN0IERvdERvdERvdCA9IDQ1O1xuZXhwb3J0IGNvbnN0IExlc3NFcXVhbEdyZWF0ZXIgPSA0NjtcbmV4cG9ydCBjb25zdCBJZGVudGlmaWVyID0gNDc7XG5leHBvcnQgY29uc3QgVGVtcGxhdGUgPSA0ODtcbmV4cG9ydCBjb25zdCBTdHJpbmcgPSA0OTtcbmV4cG9ydCBjb25zdCBOdW1iZXIgPSA1MDtcbmV4cG9ydCBjb25zdCBMZWZ0U2hpZnQgPSA1MTtcbmV4cG9ydCBjb25zdCBSaWdodFNoaWZ0ID0gNTI7XG5leHBvcnQgY29uc3QgUGlwZWxpbmUgPSA1MztcbmV4cG9ydCBjb25zdCBUaWxkZSA9IDU0O1xuZXhwb3J0IGNvbnN0IEFuZCA9IDU1O1xuZXhwb3J0IGNvbnN0IENvbnN0ID0gNTY7XG5leHBvcnQgY29uc3QgRGVidWcgPSA1NztcbmV4cG9ydCBjb25zdCBGYWxzZSA9IDU4O1xuZXhwb3J0IGNvbnN0IEluID0gNTk7XG5leHBvcnQgY29uc3QgSW5zdGFuY2VvZiA9IDYwO1xuZXhwb3J0IGNvbnN0IE5ldyA9IDYxO1xuZXhwb3J0IGNvbnN0IE51bGwgPSA2MjtcbmV4cG9ydCBjb25zdCBVbmRlZmluZWQgPSA2MztcbmV4cG9ydCBjb25zdCBPZiA9IDY0O1xuZXhwb3J0IGNvbnN0IE9yID0gNjU7XG5leHBvcnQgY29uc3QgVHJ1ZSA9IDY2O1xuZXhwb3J0IGNvbnN0IFR5cGVvZiA9IDY3O1xuZXhwb3J0IGNvbnN0IFZvaWQgPSA2ODtcbmV4cG9ydCBjb25zdCBXaXRoID0gNjk7XG4iLCJpbXBvcnQgKiBhcyBLRXJyb3JDb2RlIGZyb20gXCIuL3R5cGVzL2NvZGVzXCI7XG5pbXBvcnQgeyBLYXNwZXJFcnJvciwgS0Vycm9yQ29kZVR5cGUgfSBmcm9tIFwiLi90eXBlcy9lcnJvclwiO1xuaW1wb3J0ICogYXMgRXhwciBmcm9tIFwiLi90eXBlcy9leHByZXNzaW9uc1wiO1xuaW1wb3J0IHsgQVNTSUdOTUVOVCwgcHJlY2VkZW5jZSwgVG9rZW4sIHR5cGUgVG9rZW5UeXBlIGFzIFRva2VuSWQgfSBmcm9tIFwiLi90eXBlcy90b2tlblwiO1xuaW1wb3J0ICogYXMgVG9rZW5UeXBlIGZyb20gXCIuL3R5cGVzL3Rva2VuLWlkc1wiO1xuXG5leHBvcnQgY2xhc3MgRXhwcmVzc2lvblBhcnNlciB7XG4gIHByaXZhdGUgY3VycmVudDogbnVtYmVyO1xuICBwcml2YXRlIHRva2VuczogVG9rZW5bXTtcbiAgcHJpdmF0ZSBzb3VyY2U6IHN0cmluZztcblxuICBwdWJsaWMgcGFyc2UodG9rZW5zOiBUb2tlbltdLCBzb3VyY2UgPSBcIlwiKTogRXhwci5FeHByW10ge1xuICAgIHRoaXMuY3VycmVudCA9IDA7XG4gICAgdGhpcy50b2tlbnMgPSB0b2tlbnM7XG4gICAgdGhpcy5zb3VyY2UgPSBzb3VyY2U7XG4gICAgY29uc3QgZXhwcmVzc2lvbnM6IEV4cHIuRXhwcltdID0gW107XG4gICAgd2hpbGUgKCF0aGlzLmVvZigpKSB7XG4gICAgICBleHByZXNzaW9ucy5wdXNoKHRoaXMuZXhwcmVzc2lvbigpKTtcbiAgICB9XG4gICAgcmV0dXJuIGV4cHJlc3Npb25zO1xuICB9XG5cbiAgcHJpdmF0ZSBtYXRjaCguLi50eXBlczogVG9rZW5JZFtdKTogVG9rZW4gfCB1bmRlZmluZWQge1xuICAgIGZvciAoY29uc3QgdHlwZSBvZiB0eXBlcykge1xuICAgICAgaWYgKHRoaXMuY2hlY2sodHlwZSkpIHJldHVybiB0aGlzLmFkdmFuY2UoKTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIGFkdmFuY2UoKTogVG9rZW4ge1xuICAgIGNvbnN0IHRva2VuID0gdGhpcy5wZWVrKCk7XG4gICAgaWYgKHRva2VuLnR5cGUgIT09IFRva2VuVHlwZS5Fb2YpIHRoaXMuY3VycmVudCsrO1xuICAgIHJldHVybiB0b2tlbjtcbiAgfVxuXG4gIHByaXZhdGUgcGVlaygpOiBUb2tlbiB7XG4gICAgcmV0dXJuIHRoaXMudG9rZW5zW3RoaXMuY3VycmVudF07XG4gIH1cblxuICBwcml2YXRlIHByZXZpb3VzKCk6IFRva2VuIHtcbiAgICByZXR1cm4gdGhpcy50b2tlbnNbdGhpcy5jdXJyZW50IC0gMV07XG4gIH1cblxuICBwcml2YXRlIGNoZWNrKHR5cGU6IFRva2VuSWQpOiBib29sZWFuIHtcbiAgICByZXR1cm4gdGhpcy5wZWVrKCkudHlwZSA9PT0gdHlwZTtcbiAgfVxuXG4gIHByaXZhdGUgZW9mKCk6IGJvb2xlYW4ge1xuICAgIHJldHVybiB0aGlzLmNoZWNrKFRva2VuVHlwZS5Fb2YpO1xuICB9XG5cbiAgcHJpdmF0ZSBjb25zdW1lKHR5cGU6IFRva2VuSWQsIG1lc3NhZ2U6IHN0cmluZyk6IFRva2VuIHtcbiAgICBjb25zdCB0b2tlbiA9IHRoaXMucGVlaygpO1xuICAgIGlmICh0b2tlbi50eXBlID09PSB0eXBlKSByZXR1cm4gdGhpcy5hZHZhbmNlKCk7XG4gICAgcmV0dXJuIHRoaXMuZXJyb3IoS0Vycm9yQ29kZS5VTkVYUEVDVEVEX1RPS0VOLCB0b2tlbiwgeyBtZXNzYWdlOiBtZXNzYWdlLCB0b2tlbjogdG9rZW4ubGV4ZW1lIH0pO1xuICB9XG5cbiAgcHJpdmF0ZSBlcnJvcihjb2RlOiBLRXJyb3JDb2RlVHlwZSwgdG9rZW46IFRva2VuLCBhcmdzOiBhbnkgPSB7fSk6IGFueSB7XG4gICAgdGhyb3cgbmV3IEthc3BlckVycm9yKGNvZGUsIGFyZ3MsIHsgbGluZTogdG9rZW4ubGluZSwgY29sOiB0b2tlbi5jb2wsIHNvdXJjZTogdGhpcy5zb3VyY2UgfSk7XG4gIH1cblxuICBwdWJsaWMgZm9yZWFjaCh0b2tlbnM6IFRva2VuW10sIHNvdXJjZSA9IFwiXCIpOiBFeHByLkV4cHIge1xuICAgIHRoaXMuc291cmNlID0gc291cmNlO1xuICAgIHRoaXMuY3VycmVudCA9IDA7XG4gICAgdGhpcy50b2tlbnMgPSB0b2tlbnM7XG5cbiAgICBjb25zdCBuYW1lID0gdGhpcy5jb25zdW1lKFRva2VuVHlwZS5JZGVudGlmaWVyLCBcIkV4cGVjdGVkIGFuIEBlYWNoIHZhcmlhYmxlXCIpO1xuICAgIGNvbnN0IGtleSA9IHRoaXMubWF0Y2goVG9rZW5UeXBlLldpdGgpXG4gICAgICA/IHRoaXMuY29uc3VtZShUb2tlblR5cGUuSWRlbnRpZmllciwgJ0V4cGVjdGVkIGEgbmFtZSBhZnRlciBcIndpdGhcIicpIDogbnVsbDtcbiAgICB0aGlzLmNvbnN1bWUoVG9rZW5UeXBlLk9mLCAnRXhwZWN0ZWQgXCJvZlwiIGluIEBlYWNoJyk7XG4gICAgY29uc3QgaXRlcmFibGUgPSB0aGlzLmV4cHJlc3Npb24oKTtcbiAgICB0aGlzLmNvbnN1bWUoVG9rZW5UeXBlLkVvZiwgXCJFeHBlY3RlZCBlbmQgb2YgQGVhY2hcIik7XG5cbiAgICByZXR1cm4gbmV3IEV4cHIuRWFjaChuYW1lLCBrZXksIGl0ZXJhYmxlLCBuYW1lLmxpbmUpO1xuICB9XG5cbiAgcHJpdmF0ZSBleHByZXNzaW9uKCk6IEV4cHIuRXhwciB7XG4gICAgY29uc3QgZXhwcmVzc2lvbiA9IHRoaXMuYXNzaWdubWVudCgpO1xuICAgIHdoaWxlICh0aGlzLm1hdGNoKFRva2VuVHlwZS5TZW1pY29sb24pKSB7IC8qIHNraXAgc2VwYXJhdG9ycyAqLyB9XG4gICAgcmV0dXJuIGV4cHJlc3Npb247XG4gIH1cblxuICBwcml2YXRlIGFzc2lnbm1lbnQoKTogRXhwci5FeHByIHtcbiAgICBjb25zdCBleHByOiBFeHByLkV4cHIgPSB0aGlzLnBpcGVsaW5lKCk7XG4gICAgaWYgKHByZWNlZGVuY2UodGhpcy5wZWVrKCkudHlwZSkgPT09IEFTU0lHTk1FTlQpIHtcbiAgICAgIGNvbnN0IG9wZXJhdG9yID0gdGhpcy5hZHZhbmNlKCk7XG4gICAgICBjb25zdCByaWdodCA9IHRoaXMuYXNzaWdubWVudCgpO1xuICAgICAgLy8gS2VlcCB0aGUgb3JpZ2luYWwgdGFyZ2V0IGluIHRoZSBjb21wb3VuZCBvcGVyYXRpb24uIFRoZSBpbnRlcnByZXRlclxuICAgICAgLy8gY2FuIHRoZW4gcmV1c2UgaXRzIHJlc29sdmVkIHJlY2VpdmVyIGFuZCBpbmRleCBmb3IgdGhlIHdyaXRlLlxuICAgICAgY29uc3QgdmFsdWUgPSBvcGVyYXRvci50eXBlID09PSBUb2tlblR5cGUuRXF1YWxcbiAgICAgICAgPyByaWdodCA6IG5ldyBFeHByLkJpbmFyeShleHByLCBvcGVyYXRvciwgcmlnaHQsIG9wZXJhdG9yLmxpbmUpO1xuICAgICAgaWYgKGV4cHIgaW5zdGFuY2VvZiBFeHByLlZhcmlhYmxlKSByZXR1cm4gbmV3IEV4cHIuQXNzaWduKGV4cHIubmFtZSwgdmFsdWUsIGV4cHIubGluZSk7XG4gICAgICBpZiAoZXhwciBpbnN0YW5jZW9mIEV4cHIuR2V0KSByZXR1cm4gbmV3IEV4cHIuU2V0KGV4cHIuZW50aXR5LCBleHByLmtleSwgdmFsdWUsIGV4cHIubGluZSk7XG4gICAgICB0aGlzLmVycm9yKEtFcnJvckNvZGUuSU5WQUxJRF9MVkFMVUUsIG9wZXJhdG9yKTtcbiAgICB9XG4gICAgcmV0dXJuIGV4cHI7XG4gIH1cblxuICBwcml2YXRlIHBpcGVsaW5lKCk6IEV4cHIuRXhwciB7XG4gICAgbGV0IGV4cHIgPSB0aGlzLnRlcm5hcnkoKTtcbiAgICB3aGlsZSAodGhpcy5tYXRjaChUb2tlblR5cGUuUGlwZWxpbmUpKSB7XG4gICAgICBjb25zdCByaWdodCA9IHRoaXMudGVybmFyeSgpO1xuICAgICAgZXhwciA9IG5ldyBFeHByLlBpcGVsaW5lKGV4cHIsIHJpZ2h0LCBleHByLmxpbmUpO1xuICAgIH1cbiAgICByZXR1cm4gZXhwcjtcbiAgfVxuXG4gIHByaXZhdGUgdGVybmFyeSgpOiBFeHByLkV4cHIge1xuICAgIGNvbnN0IGV4cHIgPSB0aGlzLm51bGxDb2FsZXNjaW5nKCk7XG4gICAgaWYgKHRoaXMubWF0Y2goVG9rZW5UeXBlLlF1ZXN0aW9uKSkge1xuICAgICAgY29uc3QgdGhlbkV4cHI6IEV4cHIuRXhwciA9IHRoaXMudGVybmFyeSgpO1xuICAgICAgdGhpcy5jb25zdW1lKFRva2VuVHlwZS5Db2xvbiwgYEV4cGVjdGVkIFwiOlwiIGFmdGVyIHRlcm5hcnkgPyBleHByZXNzaW9uYCk7XG4gICAgICBjb25zdCBlbHNlRXhwcjogRXhwci5FeHByID0gdGhpcy50ZXJuYXJ5KCk7XG4gICAgICByZXR1cm4gbmV3IEV4cHIuVGVybmFyeShleHByLCB0aGVuRXhwciwgZWxzZUV4cHIsIGV4cHIubGluZSk7XG4gICAgfVxuICAgIHJldHVybiBleHByO1xuICB9XG5cbiAgcHJpdmF0ZSBudWxsQ29hbGVzY2luZygpOiBFeHByLkV4cHIge1xuICAgIGNvbnN0IGV4cHIgPSB0aGlzLmJpbmFyeSgpO1xuICAgIGlmICh0aGlzLm1hdGNoKFRva2VuVHlwZS5RdWVzdGlvblF1ZXN0aW9uKSkge1xuICAgICAgY29uc3QgcmlnaHRFeHByOiBFeHByLkV4cHIgPSB0aGlzLm51bGxDb2FsZXNjaW5nKCk7XG4gICAgICByZXR1cm4gbmV3IEV4cHIuTnVsbENvYWxlc2NpbmcoZXhwciwgcmlnaHRFeHByLCBleHByLmxpbmUpO1xuICAgIH1cbiAgICByZXR1cm4gZXhwcjtcbiAgfVxuXG4gIC8vIEJpbmFyeSBvcGVyYXRvcnMgYXNzb2NpYXRlIHRvIHRoZSBsZWZ0LlxuICBwcml2YXRlIGJpbmFyeShtaW4gPSBBU1NJR05NRU5UICsgMSk6IEV4cHIuRXhwciB7XG4gICAgbGV0IGxlZnQgPSB0aGlzLnVuYXJ5KCk7XG4gICAgd2hpbGUgKHRydWUpIHtcbiAgICAgIGNvbnN0IHJhbmsgPSBwcmVjZWRlbmNlKHRoaXMucGVlaygpLnR5cGUpO1xuICAgICAgaWYgKHJhbmsgPCBtaW4pIHJldHVybiBsZWZ0O1xuICAgICAgY29uc3Qgb3BlcmF0b3IgPSB0aGlzLmFkdmFuY2UoKTtcbiAgICAgIGNvbnN0IHJpZ2h0ID0gdGhpcy5iaW5hcnkocmFuayArIDEpO1xuICAgICAgY29uc3QgTm9kZSA9IG9wZXJhdG9yLnR5cGUgPT09IFRva2VuVHlwZS5BbmQgfHwgb3BlcmF0b3IudHlwZSA9PT0gVG9rZW5UeXBlLk9yXG4gICAgICAgID8gRXhwci5Mb2dpY2FsIDogRXhwci5CaW5hcnk7XG4gICAgICBsZWZ0ID0gbmV3IE5vZGUobGVmdCwgb3BlcmF0b3IsIHJpZ2h0LCBvcGVyYXRvci5saW5lKTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHVuYXJ5KCk6IEV4cHIuRXhwciB7XG4gICAgY29uc3Qgb3BlcmF0b3IgPSB0aGlzLm1hdGNoKFxuICAgICAgVG9rZW5UeXBlLlR5cGVvZixcbiAgICAgIFRva2VuVHlwZS5NaW51cyxcbiAgICAgIFRva2VuVHlwZS5CYW5nLFxuICAgICAgVG9rZW5UeXBlLlRpbGRlLFxuICAgICAgVG9rZW5UeXBlLkRvbGxhcixcbiAgICAgIFRva2VuVHlwZS5QbHVzUGx1cyxcbiAgICAgIFRva2VuVHlwZS5NaW51c01pbnVzXG4gICAgKTtcbiAgICBpZiAob3BlcmF0b3IpIHtcbiAgICAgIGNvbnN0IHJpZ2h0OiBFeHByLkV4cHIgPSB0aGlzLnVuYXJ5KCk7XG4gICAgICByZXR1cm4gb3BlcmF0b3IudHlwZSA9PT0gVG9rZW5UeXBlLlR5cGVvZlxuICAgICAgICA/IG5ldyBFeHByLlR5cGVvZihyaWdodCwgb3BlcmF0b3IubGluZSkgOiBuZXcgRXhwci5VbmFyeShvcGVyYXRvciwgcmlnaHQsIG9wZXJhdG9yLmxpbmUpO1xuICAgIH1cbiAgICBjb25zdCBleHByID0gdGhpcy5jYWxsKCk7XG4gICAgY29uc3QgcG9zdGZpeCA9IHRoaXMubWF0Y2goVG9rZW5UeXBlLlBsdXNQbHVzLCBUb2tlblR5cGUuTWludXNNaW51cyk7XG4gICAgcmV0dXJuIHBvc3RmaXhcbiAgICAgID8gbmV3IEV4cHIuUG9zdGZpeChleHByLCBwb3N0Zml4LnR5cGUgPT09IFRva2VuVHlwZS5QbHVzUGx1cyA/IDEgOiAtMSwgZXhwci5saW5lKSA6IGV4cHI7XG4gIH1cblxuICBwcml2YXRlIGNhbGwoKTogRXhwci5FeHByIHtcbiAgICBsZXQgY29uc3RydWN0ID0gdGhpcy5tYXRjaChUb2tlblR5cGUuTmV3KTtcbiAgICBsZXQgZXhwciA9IHRoaXMucHJpbWFyeSgpO1xuICAgIHdoaWxlICh0cnVlKSB7XG4gICAgICBjb25zdCBvcHRpb25hbCA9IHRoaXMubWF0Y2goVG9rZW5UeXBlLlF1ZXN0aW9uRG90KTtcbiAgICAgIGlmICh0aGlzLm1hdGNoKFRva2VuVHlwZS5MZWZ0UGFyZW4pKSB7XG4gICAgICAgIC8vIE9ubHkgdGhlIGZpcnN0IGFyZ3VtZW50IGxpc3QgYmVsb25ncyB0byB0aGUgY29uc3RydWN0b3IuXG4gICAgICAgIGNvbnN0IGFyZ3MgPSB0aGlzLmVudHJpZXMoVG9rZW5UeXBlLlJpZ2h0UGFyZW4sICdFeHBlY3RlZCBcIilcIiBhZnRlciBhcmd1bWVudHMnKTtcbiAgICAgICAgY29uc3QgY2xvc2UgPSB0aGlzLnByZXZpb3VzKCk7XG4gICAgICAgIGV4cHIgPSBjb25zdHJ1Y3QgPyBuZXcgRXhwci5OZXcoZXhwciwgYXJncywgY29uc3RydWN0LmxpbmUpXG4gICAgICAgICAgOiBuZXcgRXhwci5DYWxsKGV4cHIsIGNsb3NlLCBhcmdzLCBjbG9zZS5saW5lLCAhIW9wdGlvbmFsKTtcbiAgICAgICAgY29uc3RydWN0ID0gdW5kZWZpbmVkO1xuICAgICAgfSBlbHNlIGlmICh0aGlzLm1hdGNoKFRva2VuVHlwZS5MZWZ0QnJhY2tldCkpIHtcbiAgICAgICAgY29uc3Qgb3BlcmF0b3IgPSBvcHRpb25hbCA/PyB0aGlzLnByZXZpb3VzKCk7XG4gICAgICAgIGNvbnN0IGtleSA9IHRoaXMuZXhwcmVzc2lvbigpO1xuICAgICAgICB0aGlzLmNvbnN1bWUoVG9rZW5UeXBlLlJpZ2h0QnJhY2tldCwgJ0V4cGVjdGVkIFwiXVwiIGFmdGVyIGFuIGluZGV4Jyk7XG4gICAgICAgIGV4cHIgPSBuZXcgRXhwci5HZXQoZXhwciwga2V5LCBvcGVyYXRvci50eXBlLCBvcGVyYXRvci5saW5lKTtcbiAgICAgIH0gZWxzZSBpZiAob3B0aW9uYWwgfHwgdGhpcy5tYXRjaChUb2tlblR5cGUuRG90KSkge1xuICAgICAgICBjb25zdCBvcGVyYXRvciA9IHRoaXMucHJldmlvdXMoKTtcbiAgICAgICAgY29uc3QgbmFtZSA9IHRoaXMucHJvcGVydHlOYW1lKCkgPyB0aGlzLmFkdmFuY2UoKVxuICAgICAgICAgIDogdGhpcy5jb25zdW1lKFRva2VuVHlwZS5JZGVudGlmaWVyLCBcIkV4cGVjdCBwcm9wZXJ0eSBuYW1lIGFmdGVyICcuJ1wiKTtcbiAgICAgICAgZXhwciA9IG5ldyBFeHByLkdldChleHByLCBuZXcgRXhwci5LZXkobmFtZSwgbmFtZS5saW5lKSwgb3BlcmF0b3IudHlwZSwgbmFtZS5saW5lKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIHJldHVybiBjb25zdHJ1Y3QgPyBuZXcgRXhwci5OZXcoZXhwciwgW10sIGNvbnN0cnVjdC5saW5lKSA6IGV4cHI7XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgLy8gUmVzdG9yZSB0aGUgb3BlbmluZyBwb3NpdGlvbiB3aGVuIHRoZSBwYXJlbnRoZXNlcyBhcmUgYSBncm91cGluZy5cbiAgcHJpdmF0ZSBhcnJvd1BhcmFtcygpOiBUb2tlbltdIHwgdW5kZWZpbmVkIHtcbiAgICBjb25zdCBzdGFydCA9IHRoaXMuY3VycmVudDtcbiAgICBjb25zdCBwYXJhbXM6IFRva2VuW10gPSBbXTtcbiAgICBpZiAoIXRoaXMuY2hlY2soVG9rZW5UeXBlLlJpZ2h0UGFyZW4pKSB7XG4gICAgICBkbyB7XG4gICAgICAgIGNvbnN0IHBhcmFtID0gdGhpcy5tYXRjaChUb2tlblR5cGUuSWRlbnRpZmllcik7XG4gICAgICAgIGlmICghcGFyYW0pIHtcbiAgICAgICAgICB0aGlzLmN1cnJlbnQgPSBzdGFydDtcbiAgICAgICAgICByZXR1cm47XG4gICAgICAgIH1cbiAgICAgICAgcGFyYW1zLnB1c2gocGFyYW0pO1xuICAgICAgfSB3aGlsZSAodGhpcy5tYXRjaChUb2tlblR5cGUuQ29tbWEpKTtcbiAgICB9XG4gICAgaWYgKHRoaXMubWF0Y2goVG9rZW5UeXBlLlJpZ2h0UGFyZW4pICYmIHRoaXMubWF0Y2goVG9rZW5UeXBlLkFycm93KSkgcmV0dXJuIHBhcmFtcztcbiAgICB0aGlzLmN1cnJlbnQgPSBzdGFydDtcbiAgfVxuXG4gIC8vIENhbGxzLCBsaXN0cyBhbmQgZGljdGlvbmFyaWVzIHNoYXJlIHNlcGFyYXRvciBhbmQgc3ByZWFkIHN5bnRheC5cbiAgcHJpdmF0ZSBlbnRyaWVzKGNsb3NlOiBUb2tlbklkLCBtZXNzYWdlOiBzdHJpbmcpOiBFeHByLkV4cHJbXSB7XG4gICAgY29uc3QgdmFsdWVzOiBFeHByLkV4cHJbXSA9IFtdO1xuICAgIGlmICghdGhpcy5jaGVjayhjbG9zZSkpIHtcbiAgICAgIGRvIHtcbiAgICAgICAgaWYgKHRoaXMubWF0Y2goVG9rZW5UeXBlLkRvdERvdERvdCkpIHtcbiAgICAgICAgICB2YWx1ZXMucHVzaChuZXcgRXhwci5TcHJlYWQodGhpcy5leHByZXNzaW9uKCksIHRoaXMucHJldmlvdXMoKS5saW5lKSk7XG4gICAgICAgIH0gZWxzZSBpZiAoY2xvc2UgPT09IFRva2VuVHlwZS5SaWdodEJyYWNlKSB7XG4gICAgICAgICAgY29uc3Qga2V5ID0gdGhpcy5wcm9wZXJ0eUtleSgpO1xuICAgICAgICAgIGNvbnN0IHZhbHVlID0gdGhpcy5tYXRjaChUb2tlblR5cGUuQ29sb24pID8gdGhpcy5leHByZXNzaW9uKCkgOiBuZXcgRXhwci5WYXJpYWJsZShrZXksIGtleS5saW5lKTtcbiAgICAgICAgICB2YWx1ZXMucHVzaChuZXcgRXhwci5TZXQobnVsbCwgbmV3IEV4cHIuS2V5KGtleSwga2V5LmxpbmUpLCB2YWx1ZSwga2V5LmxpbmUpKTtcbiAgICAgICAgfSBlbHNlIHZhbHVlcy5wdXNoKHRoaXMuZXhwcmVzc2lvbigpKTtcbiAgICAgIH0gd2hpbGUgKHRoaXMubWF0Y2goVG9rZW5UeXBlLkNvbW1hKSk7XG4gICAgfVxuICAgIHRoaXMuY29uc3VtZShjbG9zZSwgbWVzc2FnZSk7XG4gICAgcmV0dXJuIHZhbHVlcztcbiAgfVxuXG4gIHByaXZhdGUgcHJvcGVydHlOYW1lKCkge1xuICAgIGNvbnN0IHRva2VuID0gdGhpcy5wZWVrKCk7XG4gICAgLy8gVGhlIHN5bWJvbGljICYmIGFuZCB8fCB0b2tlbnMgc2hhcmUgSURzIHdpdGgga2V5d29yZCBhbGlhc2VzLlxuICAgIHJldHVybiB0b2tlbi50eXBlID09PSBUb2tlblR5cGUuSWRlbnRpZmllciB8fCAodG9rZW4udHlwZSA+PSBUb2tlblR5cGUuQW5kICYmIHRva2VuLmxpdGVyYWwgIT0gbnVsbCk7XG4gIH1cblxuICBwcml2YXRlIHByaW1hcnkoKTogRXhwci5FeHByIHtcbiAgICBjb25zdCB0b2tlbiA9IHRoaXMuYWR2YW5jZSgpO1xuICAgIGNvbnN0IGxpbmUgPSB0b2tlbi5saW5lO1xuICAgIHN3aXRjaCAodG9rZW4udHlwZSkge1xuICAgICAgY2FzZSBUb2tlblR5cGUuRmFsc2U6IHJldHVybiBuZXcgRXhwci5MaXRlcmFsKGZhbHNlLCBsaW5lKTtcbiAgICAgIGNhc2UgVG9rZW5UeXBlLlRydWU6IHJldHVybiBuZXcgRXhwci5MaXRlcmFsKHRydWUsIGxpbmUpO1xuICAgICAgY2FzZSBUb2tlblR5cGUuTnVsbDogcmV0dXJuIG5ldyBFeHByLkxpdGVyYWwobnVsbCwgbGluZSk7XG4gICAgICBjYXNlIFRva2VuVHlwZS5VbmRlZmluZWQ6IHJldHVybiBuZXcgRXhwci5MaXRlcmFsKHVuZGVmaW5lZCwgbGluZSk7XG4gICAgICBjYXNlIFRva2VuVHlwZS5OdW1iZXI6XG4gICAgICBjYXNlIFRva2VuVHlwZS5TdHJpbmc6IHJldHVybiBuZXcgRXhwci5MaXRlcmFsKHRva2VuLmxpdGVyYWwsIGxpbmUpO1xuICAgICAgY2FzZSBUb2tlblR5cGUuVGVtcGxhdGU6IHJldHVybiBuZXcgRXhwci5UZW1wbGF0ZSh0b2tlbi5saXRlcmFsLCBsaW5lKTtcbiAgICAgIGNhc2UgVG9rZW5UeXBlLklkZW50aWZpZXI6XG4gICAgICAgIGlmICh0aGlzLm1hdGNoKFRva2VuVHlwZS5BcnJvdykpIHJldHVybiBuZXcgRXhwci5BcnJvd0Z1bmN0aW9uKFt0b2tlbl0sIHRoaXMuZXhwcmVzc2lvbigpLCBsaW5lKTtcbiAgICAgICAgcmV0dXJuIG5ldyBFeHByLlZhcmlhYmxlKHRva2VuLCBsaW5lKTtcbiAgICAgIGNhc2UgVG9rZW5UeXBlLkxlZnRQYXJlbjoge1xuICAgICAgICBjb25zdCBwYXJhbXMgPSB0aGlzLmFycm93UGFyYW1zKCk7XG4gICAgICAgIGlmIChwYXJhbXMpIHJldHVybiBuZXcgRXhwci5BcnJvd0Z1bmN0aW9uKHBhcmFtcywgdGhpcy5leHByZXNzaW9uKCksIHRoaXMucHJldmlvdXMoKS5saW5lKTtcbiAgICAgICAgY29uc3QgZXhwciA9IHRoaXMuZXhwcmVzc2lvbigpO1xuICAgICAgICB0aGlzLmNvbnN1bWUoVG9rZW5UeXBlLlJpZ2h0UGFyZW4sICdFeHBlY3RlZCBcIilcIiBhZnRlciBleHByZXNzaW9uJyk7XG4gICAgICAgIHJldHVybiBuZXcgRXhwci5Hcm91cGluZyhleHByLCBleHByLmxpbmUpO1xuICAgICAgfVxuICAgICAgY2FzZSBUb2tlblR5cGUuTGVmdEJyYWNlOiByZXR1cm4gdGhpcy5kaWN0aW9uYXJ5KCk7XG4gICAgICBjYXNlIFRva2VuVHlwZS5MZWZ0QnJhY2tldDoge1xuICAgICAgICBjb25zdCB2YWx1ZXMgPSB0aGlzLmVudHJpZXMoVG9rZW5UeXBlLlJpZ2h0QnJhY2tldCwgJ0V4cGVjdGVkIFwiXVwiIGFmdGVyIGFycmF5Jyk7XG4gICAgICAgIHJldHVybiBuZXcgRXhwci5MaXN0KHZhbHVlcywgdmFsdWVzLmxlbmd0aCA/IGxpbmUgOiB0aGlzLnByZXZpb3VzKCkubGluZSk7XG4gICAgICB9XG4gICAgICBjYXNlIFRva2VuVHlwZS5Wb2lkOiByZXR1cm4gbmV3IEV4cHIuVm9pZCh0aGlzLmV4cHJlc3Npb24oKSwgdGhpcy5wcmV2aW91cygpLmxpbmUpO1xuICAgICAgY2FzZSBUb2tlblR5cGUuRGVidWc6IHJldHVybiBuZXcgRXhwci5EZWJ1Zyh0aGlzLmV4cHJlc3Npb24oKSwgdGhpcy5wcmV2aW91cygpLmxpbmUpO1xuICAgICAgZGVmYXVsdDogcmV0dXJuIHRoaXMuZXJyb3IoS0Vycm9yQ29kZS5FWFBFQ1RFRF9FWFBSRVNTSU9OLCB0b2tlbiwgeyB0b2tlbjogdG9rZW4ubGV4ZW1lIH0pO1xuICAgIH1cbiAgfVxuXG4gIHB1YmxpYyBkaWN0aW9uYXJ5KCk6IEV4cHIuRXhwciB7XG4gICAgY29uc3QgbGluZSA9IHRoaXMucHJldmlvdXMoKS5saW5lO1xuICAgIGNvbnN0IHByb3BlcnRpZXMgPSB0aGlzLmVudHJpZXMoVG9rZW5UeXBlLlJpZ2h0QnJhY2UsICdFeHBlY3RlZCBcIn1cIiBhZnRlciBvYmplY3QnKTtcbiAgICByZXR1cm4gbmV3IEV4cHIuRGljdGlvbmFyeShwcm9wZXJ0aWVzLCBwcm9wZXJ0aWVzLmxlbmd0aCA/IGxpbmUgOiB0aGlzLnByZXZpb3VzKCkubGluZSk7XG4gIH1cblxuICBwcml2YXRlIHByb3BlcnR5S2V5KCk6IFRva2VuIHtcbiAgICBjb25zdCBrZXkgPSB0aGlzLnBlZWsoKTtcbiAgICBjb25zdCBuYW1lZCA9IHRoaXMucHJvcGVydHlOYW1lKCkgJiYgdGhpcy50b2tlbnNbdGhpcy5jdXJyZW50ICsgMV0udHlwZSA9PT0gVG9rZW5UeXBlLkNvbG9uO1xuICAgIGlmICghbmFtZWQgJiYga2V5LnR5cGUgIT09IFRva2VuVHlwZS5JZGVudGlmaWVyICYmIGtleS50eXBlICE9PSBUb2tlblR5cGUuU3RyaW5nICYmIGtleS50eXBlICE9PSBUb2tlblR5cGUuTnVtYmVyKSB7XG4gICAgICB0aGlzLmVycm9yKEtFcnJvckNvZGUuSU5WQUxJRF9ESUNUSU9OQVJZX0tFWSwga2V5LCB7IHRva2VuOiBrZXkubGV4ZW1lIH0pO1xuICAgIH1cbiAgICByZXR1cm4gdGhpcy5hZHZhbmNlKCk7XG4gIH1cbn1cbiIsImltcG9ydCB7IFVORVhQRUNURURfRU9GLCBVTlRFUk1JTkFURURfQ09NTUVOVCwgVU5URVJNSU5BVEVEX1NUUklORyB9IGZyb20gXCIuL3R5cGVzL2NvZGVzXCI7XG5pbXBvcnQgeyBLYXNwZXJFcnJvciwgdHlwZSBLYXNwZXJFcnJvck9wdGlvbnMgfSBmcm9tIFwiLi90eXBlcy9lcnJvclwiO1xuXG4vLyBFbmQgb2Zmc2V0IGFmdGVyIGEgY29tbWVudCBzdGFydGluZyBhdCB0aGUgc2xhc2gsIHplcm8gZm9yIGRpdmlzaW9uLFxuLy8gb3IgLTEgZm9yIGFuIHVudGVybWluYXRlZCBibG9jay4gTGluZSBjb21tZW50cyBjYW4gZW5kIGF0IEVPRi5cbmV4cG9ydCBmdW5jdGlvbiBjb21tZW50RW5kKHRleHQ6IHN0cmluZywgc2xhc2g6IG51bWJlcikge1xuICBjb25zdCBraW5kID0gdGV4dFtzbGFzaCArIDFdO1xuICBpZiAoa2luZCAhPT0gXCIvXCIgJiYga2luZCAhPT0gXCIqXCIpIHJldHVybiAwO1xuICBjb25zdCBsaW5lID0ga2luZCA9PT0gXCIvXCI7XG4gIGNvbnN0IGVuZCA9IHRleHQuaW5kZXhPZihsaW5lID8gXCJcXG5cIiA6IFwiKi9cIiwgc2xhc2ggKyAyKTtcbiAgcmV0dXJuIGVuZCA8IDAgPyAobGluZSA/IHRleHQubGVuZ3RoIDogLTEpIDogZW5kICsgKGxpbmUgPyAxIDogMik7XG59XG5cbi8vIHN0YXJ0IHBvaW50cyBqdXN0IHBhc3QgdGhlIG9wZW5lci4gQ291bnQgaW5kaXZpZHVhbCBvYmplY3QgYnJhY2VzLCBpZ25vcmluZ1xuLy8gZGVsaW1pdGVycyBpbnNpZGUgdGhlIHN0cmluZyBhbmQgY29tbWVudCBmb3JtcyBhY2NlcHRlZCBieSBTY2FubmVyLlxuZXhwb3J0IGZ1bmN0aW9uIGludGVycG9sYXRpb25FbmQodGV4dDogc3RyaW5nLCBzdGFydDogbnVtYmVyLCByYXc/OiBLYXNwZXJFcnJvck9wdGlvbnMpIHtcbiAgbGV0IGRlcHRoID0gMCwgcXVvdGUgPSBcIlwiO1xuICBmb3IgKGxldCBpID0gc3RhcnQ7IGkgPCB0ZXh0Lmxlbmd0aDsgaSsrKSB7XG4gICAgbGV0IGMgPSB0ZXh0W2ldO1xuICAgIGlmIChyYXcgJiYgYyA9PT0gXCImXCIpIHtcbiAgICAgIGlmICh0ZXh0LnN0YXJ0c1dpdGgoXCImcXVvdDtcIiwgaSkpIGMgPSAnXCInO1xuICAgICAgaWYgKHRleHQuc3RhcnRzV2l0aChcIiZhcG9zO1wiLCBpKSkgYyA9IFwiJ1wiO1xuICAgIH1cbiAgICBpZiAocXVvdGUpIHtcbiAgICAgIGlmIChjID09PSBxdW90ZSkgcXVvdGUgPSBcIlwiO1xuICAgIH0gZWxzZSBpZiAoYyA9PT0gJ1wiJyB8fCBjID09PSBcIidcIiB8fCBjID09PSBcImBcIikgcXVvdGUgPSBjO1xuICAgIGVsc2UgaWYgKGMgPT09IFwie1wiKSBkZXB0aCsrO1xuICAgIGVsc2UgaWYgKGMgPT09IFwifVwiKSB7XG4gICAgICBpZiAoZGVwdGgpIGRlcHRoLS07XG4gICAgICBlbHNlIGlmICh0ZXh0W3N0YXJ0IC0gMl0gPT09IFwiJFwiIHx8IHRleHRbaSArIDFdID09PSBcIn1cIikgcmV0dXJuIGk7XG4gICAgfSBlbHNlIGlmIChjID09PSBcIi9cIikge1xuICAgICAgY29uc3QgZW5kID0gY29tbWVudEVuZCh0ZXh0LCBpKTtcbiAgICAgIGlmIChlbmQgPCAwKSB0aHJvdyBuZXcgS2FzcGVyRXJyb3IoVU5URVJNSU5BVEVEX0NPTU1FTlQsIHt9LCByYXcpO1xuICAgICAgaWYgKGVuZCkgaSA9IGVuZCAtIDE7XG4gICAgfVxuICB9XG4gIGlmIChxdW90ZSkgdGhyb3cgbmV3IEthc3BlckVycm9yKFVOVEVSTUlOQVRFRF9TVFJJTkcsIHsgcXVvdGU6IHF1b3RlIH0sIHJhdyk7XG4gIHRocm93IG5ldyBLYXNwZXJFcnJvcihVTkVYUEVDVEVEX0VPRiwgeyBlb2ZFcnJvcjogXCJVbmNsb3NlZCBpbnRlcnBvbGF0aW9uXCIgfSwgcmF3KTtcbn1cbiIsImV4cG9ydCBmdW5jdGlvbiBpc0RpZ2l0KGNoYXI6IHN0cmluZyk6IGJvb2xlYW4ge1xuICByZXR1cm4gY2hhciA+PSBcIjBcIiAmJiBjaGFyIDw9IFwiOVwiO1xufVxuXG5leHBvcnQgZnVuY3Rpb24gaXNBbHBoYShjaGFyOiBzdHJpbmcpOiBib29sZWFuIHtcbiAgcmV0dXJuIChcbiAgICAoY2hhciA+PSBcImFcIiAmJiBjaGFyIDw9IFwielwiKSB8fCAoY2hhciA+PSBcIkFcIiAmJiBjaGFyIDw9IFwiWlwiKSB8fCBjaGFyID09PSBcIiRcIiB8fCBjaGFyID09PSBcIl9cIlxuICApO1xufVxuXG5leHBvcnQgZnVuY3Rpb24gaXNBbHBoYU51bWVyaWMoY2hhcjogc3RyaW5nKTogYm9vbGVhbiB7XG4gIHJldHVybiBpc0FscGhhKGNoYXIpIHx8IGlzRGlnaXQoY2hhcik7XG59XG4iLCJpbXBvcnQgeyBjb21tZW50RW5kIH0gZnJvbSBcIi4vaW50ZXJwb2xhdGlvblwiO1xuaW1wb3J0ICogYXMgVXRpbHMgZnJvbSBcIi4vdXRpbHNcIjtcbmltcG9ydCB7IGRlZmluaXRpb25zLCBUb2tlbiwgdHlwZSBUb2tlblR5cGUgYXMgVG9rZW5JZCB9IGZyb20gXCIuL3R5cGVzL3Rva2VuXCI7XG5pbXBvcnQgKiBhcyBUb2tlblR5cGUgZnJvbSBcIi4vdHlwZXMvdG9rZW4taWRzXCI7XG5pbXBvcnQgKiBhcyBLRXJyb3JDb2RlIGZyb20gXCIuL3R5cGVzL2NvZGVzXCI7XG5pbXBvcnQgeyBLYXNwZXJFcnJvciwgS0Vycm9yQ29kZVR5cGUgfSBmcm9tIFwiLi90eXBlcy9lcnJvclwiO1xuXG5pbnRlcmZhY2UgT3BlcmF0b3Ige1xuICB0eXBlPzogVG9rZW5JZDtcbiAgbmV4dDogT3BlcmF0b3JbXSB8IHVuZGVmaW5lZDtcbn1cblxuLy8gRWFjaCBwcmVmaXggb2YgYSBtdWx0aS1jaGFyYWN0ZXIgb3BlcmF0b3IgaXMgaXRzZWxmIGEgdmFsaWQgdG9rZW4uXG4vLyBCdWlsZCBhIHByZWZpeCB0cmVlIG9uY2UgdG8gbWF0Y2ggdGhlIGxvbmdlc3Qgc3BlbGxpbmcgd2l0aG91dCBtYWtpbmdcbi8vIHRlbXBvcmFyeSBzdWJzdHJpbmdzIG9uIGVhY2ggc2Nhbi5cbmZ1bmN0aW9uIGxvb2t1cFRhYmxlcygpIHtcbiAgY29uc3Qgd29yZHM6IFJlY29yZDxzdHJpbmcsIFRva2VuSWQ+ID0gT2JqZWN0LmNyZWF0ZShudWxsKTtcbiAgY29uc3Qgcm9vdDogT3BlcmF0b3IgPSB7IG5leHQ6IHVuZGVmaW5lZCB9O1xuICBmb3IgKGNvbnN0IFtpbmRleCwgW25hbWUsICwgLi4uc3ltYm9sc11dIG9mIGRlZmluaXRpb25zLmVudHJpZXMoKSkge1xuICAgIGNvbnN0IHR5cGUgPSBpbmRleCBhcyBUb2tlbklkO1xuICAgIGlmICh0eXBlID49IFRva2VuVHlwZS5BbmQpIHdvcmRzW25hbWUudG9Mb3dlckNhc2UoKV0gPSB0eXBlO1xuICAgIGZvciAoY29uc3Qgc3ltYm9sIG9mIHN5bWJvbHMpIHtcbiAgICAgIGxldCBub2RlID0gcm9vdDtcbiAgICAgIGZvciAoY29uc3QgY2hhciBvZiBzeW1ib2wpIHtcbiAgICAgICAgY29uc3QgbmV4dCA9IG5vZGUubmV4dCA/Pz0gW107XG4gICAgICAgIG5vZGUgPSBuZXh0W2NoYXIuY2hhckNvZGVBdCgwKV0gPz89IHsgbmV4dDogdW5kZWZpbmVkIH07XG4gICAgICB9XG4gICAgICBub2RlLnR5cGUgPSB0eXBlO1xuICAgIH1cbiAgfVxuICByZXR1cm4geyB3b3Jkczogd29yZHMsIG9wZXJhdG9yczogcm9vdC5uZXh0IH07XG59XG5jb25zdCB0YWJsZXMgPSAvKiBAX19QVVJFX18gKi8gbG9va3VwVGFibGVzKCk7XG5cbmV4cG9ydCBjbGFzcyBTY2FubmVyIHtcbiAgLyoqIHNjcmlwdHMgc291cmNlIGNvZGUgKi9cbiAgcHVibGljIHNvdXJjZTogc3RyaW5nO1xuICAvKiogY29udGFpbnMgdGhlIHNvdXJjZSBjb2RlIHJlcHJlc2VudGVkIGFzIGxpc3Qgb2YgdG9rZW5zICovXG4gIHB1YmxpYyB0b2tlbnM6IFRva2VuW107XG4gIC8qKiBwb2ludHMgdG8gdGhlIGN1cnJlbnQgY2hhcmFjdGVyIGJlaW5nIHRva2VuaXplZCAqL1xuICBwcml2YXRlIGN1cnJlbnQ6IG51bWJlcjtcbiAgLyoqIHBvaW50cyB0byB0aGUgc3RhcnQgb2YgdGhlIHRva2VuICAqL1xuICBwcml2YXRlIHN0YXJ0OiBudW1iZXI7XG4gIC8qKiBjdXJyZW50IGxpbmUgb2Ygc291cmNlIGNvZGUgYmVpbmcgdG9rZW5pemVkICovXG4gIHByaXZhdGUgbGluZTogbnVtYmVyO1xuICAvKiogY3VycmVudCBjb2x1bW4gb2YgdGhlIGNoYXJhY3RlciBiZWluZyB0b2tlbml6ZWQgKi9cbiAgcHJpdmF0ZSBjb2w6IG51bWJlcjtcblxuICBwdWJsaWMgc2Nhbihzb3VyY2U6IHN0cmluZyk6IFRva2VuW10ge1xuICAgIHRoaXMuc291cmNlID0gc291cmNlO1xuICAgIHRoaXMudG9rZW5zID0gW107XG4gICAgdGhpcy5jdXJyZW50ID0gMDtcbiAgICB0aGlzLnN0YXJ0ID0gMDtcbiAgICB0aGlzLmxpbmUgPSAxO1xuICAgIHRoaXMuY29sID0gMTtcblxuICAgIHdoaWxlICghdGhpcy5lb2YoKSkge1xuICAgICAgdGhpcy5zdGFydCA9IHRoaXMuY3VycmVudDtcbiAgICAgIHRoaXMuZ2V0VG9rZW4oKTtcbiAgICB9XG4gICAgdGhpcy50b2tlbnMucHVzaChuZXcgVG9rZW4oVG9rZW5UeXBlLkVvZiwgXCJcIiwgbnVsbCwgdGhpcy5saW5lLCAwKSk7XG4gICAgcmV0dXJuIHRoaXMudG9rZW5zO1xuICB9XG5cbiAgcHJpdmF0ZSBlb2YoKTogYm9vbGVhbiB7XG4gICAgcmV0dXJuIHRoaXMuY3VycmVudCA+PSB0aGlzLnNvdXJjZS5sZW5ndGg7XG4gIH1cblxuICBwcml2YXRlIGFkdmFuY2UoKTogc3RyaW5nIHtcbiAgICBjb25zdCBjaGFyID0gdGhpcy5zb3VyY2VbdGhpcy5jdXJyZW50KytdO1xuICAgIGlmIChjaGFyID09PSBcIlxcblwiKSB7XG4gICAgICB0aGlzLmxpbmUrKztcbiAgICAgIHRoaXMuY29sID0gMTtcbiAgICB9IGVsc2UgdGhpcy5jb2wrKztcbiAgICByZXR1cm4gY2hhcjtcbiAgfVxuXG4gIHByaXZhdGUgYWRkVG9rZW4odG9rZW5UeXBlOiBUb2tlbklkLCBsaXRlcmFsOiBhbnkpOiB2b2lkIHtcbiAgICBjb25zdCB0ZXh0ID0gdGhpcy5zb3VyY2Uuc2xpY2UodGhpcy5zdGFydCwgdGhpcy5jdXJyZW50KTtcbiAgICB0aGlzLnRva2Vucy5wdXNoKG5ldyBUb2tlbih0b2tlblR5cGUsIHRleHQsIGxpdGVyYWwsIHRoaXMubGluZSwgdGhpcy5jb2wpKTtcbiAgfVxuXG4gIHByaXZhdGUgcGVlayhvZmZzZXQgPSAwKTogc3RyaW5nIHtcbiAgICByZXR1cm4gdGhpcy5zb3VyY2UuY2hhckF0KHRoaXMuY3VycmVudCArIG9mZnNldCk7XG4gIH1cblxuICBwcml2YXRlIHN0cmluZyhxdW90ZTogc3RyaW5nKTogdm9pZCB7XG4gICAgd2hpbGUgKHRoaXMucGVlaygpICE9PSBxdW90ZSAmJiAhdGhpcy5lb2YoKSkge1xuICAgICAgdGhpcy5hZHZhbmNlKCk7XG4gICAgfVxuXG4gICAgaWYgKHRoaXMuZW9mKCkpIHRoaXMuZXJyb3IoS0Vycm9yQ29kZS5VTlRFUk1JTkFURURfU1RSSU5HLCB7IHF1b3RlOiBxdW90ZSB9KTtcbiAgICB0aGlzLmFkdmFuY2UoKTtcbiAgICBjb25zdCB2YWx1ZSA9IHRoaXMuc291cmNlLnNsaWNlKHRoaXMuc3RhcnQgKyAxLCB0aGlzLmN1cnJlbnQgLSAxKTtcbiAgICB0aGlzLmFkZFRva2VuKHF1b3RlICE9PSBcImBcIiA/IFRva2VuVHlwZS5TdHJpbmcgOiBUb2tlblR5cGUuVGVtcGxhdGUsIHZhbHVlKTtcbiAgfVxuXG4gIHByaXZhdGUgbnVtYmVyKCk6IHZvaWQge1xuICAgIHdoaWxlIChVdGlscy5pc0RpZ2l0KHRoaXMucGVlaygpKSkgdGhpcy5hZHZhbmNlKCk7XG4gICAgaWYgKHRoaXMucGVlaygpID09PSBcIi5cIiAmJiBVdGlscy5pc0RpZ2l0KHRoaXMucGVlaygxKSkpIHtcbiAgICAgIHRoaXMuYWR2YW5jZSgpO1xuICAgICAgd2hpbGUgKFV0aWxzLmlzRGlnaXQodGhpcy5wZWVrKCkpKSB0aGlzLmFkdmFuY2UoKTtcbiAgICB9XG4gICAgaWYgKHRoaXMucGVlaygpID09PSBcImVcIiB8fCB0aGlzLnBlZWsoKSA9PT0gXCJFXCIpIHtcbiAgICAgIHRoaXMuYWR2YW5jZSgpO1xuICAgICAgaWYgKHRoaXMucGVlaygpID09PSBcIi1cIiB8fCB0aGlzLnBlZWsoKSA9PT0gXCIrXCIpIHRoaXMuYWR2YW5jZSgpO1xuICAgICAgd2hpbGUgKFV0aWxzLmlzRGlnaXQodGhpcy5wZWVrKCkpKSB0aGlzLmFkdmFuY2UoKTtcbiAgICB9XG5cbiAgICBjb25zdCB2YWx1ZSA9IHRoaXMuc291cmNlLnNsaWNlKHRoaXMuc3RhcnQsIHRoaXMuY3VycmVudCk7XG4gICAgdGhpcy5hZGRUb2tlbihUb2tlblR5cGUuTnVtYmVyLCBOdW1iZXIodmFsdWUpKTtcbiAgfVxuXG4gIHByaXZhdGUgaWRlbnRpZmllcigpOiB2b2lkIHtcbiAgICB3aGlsZSAoVXRpbHMuaXNBbHBoYU51bWVyaWModGhpcy5wZWVrKCkpKSB7XG4gICAgICB0aGlzLmFkdmFuY2UoKTtcbiAgICB9XG5cbiAgICBjb25zdCB2YWx1ZSA9IHRoaXMuc291cmNlLnNsaWNlKHRoaXMuc3RhcnQsIHRoaXMuY3VycmVudCk7XG4gICAgdGhpcy5hZGRUb2tlbih0YWJsZXMud29yZHNbdmFsdWUudG9Mb3dlckNhc2UoKV0gPz8gVG9rZW5UeXBlLklkZW50aWZpZXIsIHZhbHVlKTtcbiAgfVxuXG4gIHByaXZhdGUgZ2V0VG9rZW4oKTogdm9pZCB7XG4gICAgY29uc3QgY2hhciA9IHRoaXMuYWR2YW5jZSgpO1xuICAgIGlmIChjaGFyID09PSBcIiBcIiB8fCBjaGFyID09PSBcIlxcblwiIHx8IGNoYXIgPT09IFwiXFx0XCIgfHwgY2hhciA9PT0gXCJcXHJcIikgcmV0dXJuO1xuICAgIGlmIChVdGlscy5pc0FscGhhKGNoYXIpKSByZXR1cm4gdGhpcy5pZGVudGlmaWVyKCk7XG4gICAgaWYgKFV0aWxzLmlzRGlnaXQoY2hhcikpIHJldHVybiB0aGlzLm51bWJlcigpO1xuICAgIGlmIChjaGFyID09PSBcIidcIiB8fCBjaGFyID09PSAnXCInIHx8IGNoYXIgPT09IFwiYFwiKSByZXR1cm4gdGhpcy5zdHJpbmcoY2hhcik7XG4gICAgaWYgKGNoYXIgPT09IFwiL1wiKSB7XG4gICAgICBjb25zdCBlbmQgPSBjb21tZW50RW5kKHRoaXMuc291cmNlLCB0aGlzLnN0YXJ0KTtcbiAgICAgIGlmIChlbmQpIHtcbiAgICAgICAgd2hpbGUgKHRoaXMuY3VycmVudCA8IGVuZCB8fCAoZW5kIDwgMCAmJiAhdGhpcy5lb2YoKSkpIHRoaXMuYWR2YW5jZSgpO1xuICAgICAgICBpZiAoZW5kIDwgMCkgdGhpcy5lcnJvcihLRXJyb3JDb2RlLlVOVEVSTUlOQVRFRF9DT01NRU5UKTtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuICAgIH1cbiAgICBsZXQgb3AgPSB0YWJsZXMub3BlcmF0b3JzW2NoYXIuY2hhckNvZGVBdCgwKV07XG4gICAgaWYgKCFvcCkgdGhpcy5lcnJvcihLRXJyb3JDb2RlLlVORVhQRUNURURfQ0hBUkFDVEVSLCB7IGNoYXI6IGNoYXIgfSk7XG4gICAgd2hpbGUgKG9wLm5leHQpIHtcbiAgICAgIGNvbnN0IGxvbmdlciA9IG9wLm5leHRbdGhpcy5zb3VyY2UuY2hhckNvZGVBdCh0aGlzLmN1cnJlbnQpXTtcbiAgICAgIGlmICghbG9uZ2VyKSBicmVhaztcbiAgICAgIHRoaXMuYWR2YW5jZSgpO1xuICAgICAgb3AgPSBsb25nZXI7XG4gICAgfVxuICAgIHRoaXMuYWRkVG9rZW4ob3AudHlwZSwgbnVsbCk7XG4gIH1cblxuICBwcml2YXRlIGVycm9yKGNvZGU6IEtFcnJvckNvZGVUeXBlLCBhcmdzOiBhbnkgPSB7fSk6IG5ldmVyIHtcbiAgICB0aHJvdyBuZXcgS2FzcGVyRXJyb3IoY29kZSwgYXJncywgeyBsaW5lOiB0aGlzLmxpbmUsIGNvbDogdGhpcy5jb2wsIHNvdXJjZTogdGhpcy5zb3VyY2UgfSk7XG4gIH1cbn1cbiIsImV4cG9ydCBjbGFzcyBTY29wZSB7XG4gIHB1YmxpYyB2YWx1ZXM6IFJlY29yZDxzdHJpbmcsIGFueT47XG4gIHB1YmxpYyBwYXJlbnQ6IFNjb3BlO1xuICAvLyBQcm9qZWN0aW9uIGJlbG9uZ3MgdG8gdGhlIGxpdmUgcmVuZGVyLCBuZXZlciB0byByZXRhaW5lZCBzbG90IGFycmF5cy5cbiAgcHVibGljIGNhbGxlcj86IFNjb3BlO1xuXG4gIGNvbnN0cnVjdG9yKHBhcmVudD86IFNjb3BlLCBlbnRpdHk/OiBSZWNvcmQ8c3RyaW5nLCBhbnk+LCBwdWJsaWMga2V5ZWQ6IGJvb2xlYW4gPSBwYXJlbnQ/LmtleWVkID8/IGZhbHNlKSB7XG4gICAgdGhpcy5wYXJlbnQgPSBwYXJlbnQgPz8gbnVsbDtcbiAgICB0aGlzLmNhbGxlciA9IHBhcmVudD8uY2FsbGVyO1xuICAgIHRoaXMudmFsdWVzID0gZW50aXR5ID8/IHt9O1xuICB9XG5cbiAgcHVibGljIGluaXQoZW50aXR5PzogUmVjb3JkPHN0cmluZywgYW55Pik6IHZvaWQge1xuICAgIHRoaXMudmFsdWVzID0gZW50aXR5ID8/IHt9O1xuICB9XG5cbiAgcHVibGljIHNldChuYW1lOiBzdHJpbmcsIHZhbHVlOiBhbnkpIHtcbiAgICB0aGlzLnZhbHVlc1tuYW1lXSA9IHZhbHVlO1xuICB9XG5cbiAgcHVibGljIGdldChrZXk6IHN0cmluZyk6IGFueSB7XG4gICAgY29uc3QgdmFsdWUgPSB0aGlzLnZhbHVlc1trZXldO1xuICAgIGlmICh2YWx1ZSAhPT0gdW5kZWZpbmVkKSByZXR1cm4gdmFsdWU7XG5cbiAgICBjb25zdCBpbXBvcnRlZCA9ICh0aGlzLnZhbHVlcy5jb25zdHJ1Y3RvciBhcyBhbnkpPy4kaW1wb3J0cz8uW2tleV07XG4gICAgaWYgKGltcG9ydGVkICE9PSB1bmRlZmluZWQpIHJldHVybiBpbXBvcnRlZDtcblxuICAgIGlmICh0aGlzLnBhcmVudCAhPT0gbnVsbCkge1xuICAgICAgcmV0dXJuIHRoaXMucGFyZW50LmdldChrZXkpO1xuICAgIH1cblxuICAgIHJldHVybiB3aW5kb3dba2V5IGFzIGtleW9mIHR5cGVvZiB3aW5kb3ddO1xuICB9XG59XG5cbi8vIEFuIHVuZGVmaW5lZCBiaW5kaW5nIHN0aWxsIHNoYWRvd3MgdGhlIG91dGVyIG5hbWUuXG5leHBvcnQgY2xhc3MgTG9jYWxTY29wZSBleHRlbmRzIFNjb3BlIHtcbiAgcHVibGljIGdldChrZXk6IHN0cmluZyk6IGFueSB7XG4gICAgcmV0dXJuIGtleSBpbiB0aGlzLnZhbHVlcyA/IHRoaXMudmFsdWVzW2tleV0gOiB0aGlzLnBhcmVudC5nZXQoa2V5KTtcbiAgfVxufVxuXG4vLyBFdmVudHMgYW5kIGFycm93cyBpbnRyb2R1Y2UgdGVtcG9yYXJ5IGJpbmRpbmdzLiBFeGlzdGluZyBuYW1lcyBiZWxvbmcgdG9cbi8vIHRoZWlyIG5lYXJlc3QgbGV4aWNhbCBzY29wZS4gTmV2ZXIgYXNzaWduIHRocm91Z2ggYSBjb21wb25lbnQgYm91bmRhcnkuXG5leHBvcnQgY2xhc3MgQ2FsbGJhY2tTY29wZSBleHRlbmRzIExvY2FsU2NvcGUge1xuICBwdWJsaWMgc2V0KG5hbWU6IHN0cmluZywgdmFsdWU6IGFueSkge1xuICAgIGlmIChuYW1lIGluIHRoaXMudmFsdWVzKSByZXR1cm4gc3VwZXIuc2V0KG5hbWUsIHZhbHVlKTtcbiAgICBmb3IgKGxldCBzY29wZSA9IHRoaXMucGFyZW50OyBzY29wZTsgc2NvcGUgPSBzY29wZS5wYXJlbnQpIHtcbiAgICAgIGlmIChuYW1lIGluIHNjb3BlLnZhbHVlcykge1xuICAgICAgICBzY29wZS52YWx1ZXNbbmFtZV0gPSB2YWx1ZTtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuICAgICAgaWYgKFwiJGluc3RhbmNlXCIgaW4gc2NvcGUudmFsdWVzKSBicmVhaztcbiAgICB9XG4gICAgc3VwZXIuc2V0KG5hbWUsIHZhbHVlKTtcbiAgfVxufVxuIiwiaW1wb3J0IHsgaW50ZXJwb2xhdGlvbkVuZCB9IGZyb20gXCIuL2ludGVycG9sYXRpb25cIjtcbmltcG9ydCAqIGFzIEV4cHIgZnJvbSBcIi4vdHlwZXMvZXhwcmVzc2lvbnNcIjtcbmltcG9ydCB7IFNjYW5uZXIgfSBmcm9tIFwiLi9zY2FubmVyXCI7XG5pbXBvcnQgeyBFeHByZXNzaW9uUGFyc2VyIGFzIFBhcnNlciB9IGZyb20gXCIuL2V4cHJlc3Npb24tcGFyc2VyXCI7XG5pbXBvcnQgeyBTY29wZSwgQ2FsbGJhY2tTY29wZSB9IGZyb20gXCIuL3Njb3BlXCI7XG5pbXBvcnQgKiBhcyBUb2tlblR5cGUgZnJvbSBcIi4vdHlwZXMvdG9rZW4taWRzXCI7XG5pbXBvcnQgKiBhcyBLRXJyb3JDb2RlIGZyb20gXCIuL3R5cGVzL2NvZGVzXCI7XG5pbXBvcnQgeyBLYXNwZXJFcnJvciwgS0Vycm9yQ29kZVR5cGUgfSBmcm9tIFwiLi90eXBlcy9lcnJvclwiO1xuXG4vLyBPbmx5IGFuIHVuYnJva2VuIG1lbWJlci9jYWxsIGNoYWluIHByb3BhZ2F0ZXMgYSBzaG9ydCBjaXJjdWl0LiBBIG5vcm1hbFxuLy8gdW5kZWZpbmVkIHJlc3VsdCAoaW5jbHVkaW5nIG9uZSBmcm9tIGEgbWV0aG9kKSBzdGlsbCByZXF1aXJlcyBhIG5ldyA/LlxuY29uc3Qgc2tpcHBlZCA9IFN5bWJvbCgpO1xuY29uc3QgdW53cmFwID0gKHZhbHVlOiBhbnkpID0+IHZhbHVlID09PSBza2lwcGVkID8gdW5kZWZpbmVkIDogdmFsdWU7XG5cbmV4cG9ydCBjbGFzcyBJbnRlcnByZXRlciBpbXBsZW1lbnRzIEV4cHIuRXhwclZpc2l0b3I8YW55PiB7XG4gIHB1YmxpYyBzY29wZSA9IG5ldyBTY29wZSgpO1xuICBwcml2YXRlIHNjYW5uZXIgPSBuZXcgU2Nhbm5lcigpO1xuICBwcml2YXRlIHBhcnNlciA9IG5ldyBQYXJzZXIoKTtcblxuICAvLyBDYWNoZWQgdHJlZXMgbXVzdCBuZXZlciByZXRhaW4gY29tcG9uZW50IGluc3RhbmNlcyBvciBldmVudCBvYmplY3RzLlxuICBjb25zdHJ1Y3Rvcihwcml2YXRlIHJlY29yZFJlc3VsdHMgPSB0cnVlKSB7fVxuXG4gIC8qKiBFdmFsdWF0ZSBvbmUgZXhwcmVzc2lvbi4gQSBjb250aW51b3VzIG1lbWJlci9jYWxsIGNoYWluIHJlc29sdmVzIGFzIGEgdW5pdC4gKi9cbiAgcHVibGljIGV2YWx1YXRlKGV4cHI6IEV4cHIuRXhwcik6IGFueSB7XG4gICAgY29uc3QgcmVzdWx0ID0gZXhwci5hY2NlcHQodGhpcyk7XG4gICAgaWYgKHRoaXMucmVjb3JkUmVzdWx0cykgZXhwci5yZXN1bHQgPSByZXN1bHQ7XG4gICAgcmV0dXJuIHJlc3VsdDtcbiAgfVxuXG4gIHByaXZhdGUgbWVtYmVyKGV4cHI6IEV4cHIuR2V0LCByZWY/OiB7IHJlY2VpdmVyPzogYW55IH0pIHtcbiAgICBjb25zdCByZWNlaXZlciA9IGV4cHIuZW50aXR5IGluc3RhbmNlb2YgRXhwci5WYXJpYWJsZSA/IHRoaXMuZXZhbHVhdGUoZXhwci5lbnRpdHkpIDogdGhpcy5jaGFpbihleHByLmVudGl0eSk7XG4gICAgaWYgKHJlZikgcmVmLnJlY2VpdmVyID0gcmVjZWl2ZXI7XG4gICAgaWYgKHJlY2VpdmVyID09PSBza2lwcGVkIHx8IChyZWNlaXZlciA9PSBudWxsICYmIGV4cHIudHlwZSA9PT0gVG9rZW5UeXBlLlF1ZXN0aW9uRG90KSkgcmV0dXJuIHNraXBwZWQ7XG4gICAgcmV0dXJuIHJlY2VpdmVyW3RoaXMuZXZhbHVhdGUoZXhwci5rZXkpXTtcbiAgfVxuXG4gIHByaXZhdGUgY2hhaW4oZXhwcjogRXhwci5FeHByLCByZWY/OiB7IHJlY2VpdmVyPzogYW55IH0pOiBhbnkge1xuICAgIGxldCB2YWx1ZTtcbiAgICBpZiAoZXhwciBpbnN0YW5jZW9mIEV4cHIuR2V0KSB7XG4gICAgICB2YWx1ZSA9IHRoaXMubWVtYmVyKGV4cHIsIHJlZik7XG4gICAgfSBlbHNlIGlmIChleHByIGluc3RhbmNlb2YgRXhwci5DYWxsKSB7XG4gICAgICB2YWx1ZSA9IHRoaXMuaW52b2tlKGV4cHIuY2FsbGVlLCBleHByLmFyZ3MsIGV4cHIub3B0aW9uYWwpO1xuICAgIH0gZWxzZSBpZiAocmVmICYmIGV4cHIgaW5zdGFuY2VvZiBFeHByLkdyb3VwaW5nKSB7XG4gICAgICAvLyBQYXJlbnRoZXNlcyBlbmQgb3B0aW9uYWwgY2hhaW5pbmcgYnV0IHByZXNlcnZlIGEgbWV0aG9kIHJlY2VpdmVyLlxuICAgICAgdmFsdWUgPSB1bndyYXAodGhpcy5jaGFpbihleHByLmV4cHJlc3Npb24sIHJlZikpO1xuICAgIH0gZWxzZSB7XG4gICAgICByZXR1cm4gdGhpcy5ldmFsdWF0ZShleHByKTtcbiAgICB9XG4gICAgaWYgKHRoaXMucmVjb3JkUmVzdWx0cykgZXhwci5yZXN1bHQgPSB1bndyYXAodmFsdWUpO1xuICAgIHJldHVybiB2YWx1ZTtcbiAgfVxuXG4gIHByaXZhdGUgaW52b2tlKHRhcmdldDogRXhwci5FeHByLCBhcmdzOiBFeHByLkV4cHJbXSwgb3B0aW9uYWw6IGJvb2xlYW4sIGluaXRpYWw6IGFueVtdID0gW10pIHtcbiAgICBjb25zdCByZWY6IHsgcmVjZWl2ZXI/OiBhbnkgfSA9IHt9O1xuICAgIGNvbnN0IGZuID0gdGhpcy5jaGFpbih0YXJnZXQsIHJlZik7XG4gICAgaWYgKGZuID09PSBza2lwcGVkIHx8IChvcHRpb25hbCAmJiBmbiA9PSBudWxsKSkgcmV0dXJuIHNraXBwZWQ7XG4gICAgY29uc3QgdmFsdWVzID0gdGhpcy52YWx1ZXMoYXJncywgaW5pdGlhbCk7XG4gICAgaWYgKHR5cGVvZiBmbiAhPT0gXCJmdW5jdGlvblwiKSB7XG4gICAgICBjb25zdCBuYW1lID0gdGFyZ2V0IGluc3RhbmNlb2YgRXhwci5WYXJpYWJsZSA/IHRhcmdldC5uYW1lLmxleGVtZSA6IHVuZGVmaW5lZDtcbiAgICAgIHRoaXMuZXJyb3IoS0Vycm9yQ29kZS5OT1RfQV9GVU5DVElPTiwgeyBjYWxsZWU6IG5hbWUgPz8gZm4sIG5hbWU6IG5hbWUgfSwgdGFyZ2V0LmxpbmUpO1xuICAgIH1cbiAgICByZXR1cm4gUmVmbGVjdC5hcHBseShmbiwgcmVmLnJlY2VpdmVyLCB2YWx1ZXMpO1xuICB9XG5cbiAgcHVibGljIHZpc2l0UGlwZWxpbmVFeHByKGV4cHI6IEV4cHIuUGlwZWxpbmUpOiBhbnkge1xuICAgIGNvbnN0IGFyZ3MgPSBbdGhpcy5ldmFsdWF0ZShleHByLmxlZnQpXTtcbiAgICBjb25zdCByaWdodCA9IGV4cHIucmlnaHQ7XG4gICAgcmV0dXJuIHVud3JhcChyaWdodCBpbnN0YW5jZW9mIEV4cHIuQ2FsbFxuICAgICAgPyB0aGlzLmludm9rZShyaWdodC5jYWxsZWUsIHJpZ2h0LmFyZ3MsIHJpZ2h0Lm9wdGlvbmFsLCBhcmdzKVxuICAgICAgOiB0aGlzLmludm9rZShyaWdodCwgW10sIGZhbHNlLCBhcmdzKSk7XG4gIH1cblxuICBwdWJsaWMgdmlzaXRBcnJvd0Z1bmN0aW9uRXhwcihleHByOiBFeHByLkFycm93RnVuY3Rpb24pOiBhbnkge1xuICAgIGNvbnN0IGNhcHR1cmVkU2NvcGUgPSB0aGlzLnNjb3BlO1xuICAgIHJldHVybiAoLi4uYXJnczogYW55W10pID0+IHtcbiAgICAgIGNvbnN0IHByZXYgPSB0aGlzLnNjb3BlO1xuICAgICAgY29uc3QgbG9jYWxzID0gT2JqZWN0LmNyZWF0ZShudWxsKTtcbiAgICAgIGZvciAobGV0IGkgPSAwOyBpIDwgZXhwci5wYXJhbXMubGVuZ3RoOyBpKyspIHtcbiAgICAgICAgbG9jYWxzW2V4cHIucGFyYW1zW2ldLmxleGVtZV0gPSBhcmdzW2ldO1xuICAgICAgfVxuICAgICAgdGhpcy5zY29wZSA9IG5ldyBDYWxsYmFja1Njb3BlKGNhcHR1cmVkU2NvcGUsIGxvY2Fscyk7XG4gICAgICB0cnkge1xuICAgICAgICByZXR1cm4gdGhpcy5ldmFsdWF0ZShleHByLmJvZHkpO1xuICAgICAgfSBmaW5hbGx5IHtcbiAgICAgICAgdGhpcy5zY29wZSA9IHByZXY7XG4gICAgICB9XG4gICAgfTtcbiAgfVxuXG4gIHB1YmxpYyBlcnJvcihjb2RlOiBLRXJyb3JDb2RlVHlwZSwgYXJnczogYW55ID0ge30sIGxpbmU/OiBudW1iZXIsIGNvbD86IG51bWJlcik6IHZvaWQge1xuICAgIHRocm93IG5ldyBLYXNwZXJFcnJvcihjb2RlLCBhcmdzLCB7IGxpbmU6IGxpbmUsIGNvbDogY29sIH0pO1xuICB9XG5cbiAgcHVibGljIHZpc2l0VmFyaWFibGVFeHByKGV4cHI6IEV4cHIuVmFyaWFibGUpOiBhbnkge1xuICAgIHJldHVybiB0aGlzLnNjb3BlLmdldChleHByLm5hbWUubGV4ZW1lKTtcbiAgfVxuXG4gIHB1YmxpYyB2aXNpdEFzc2lnbkV4cHIoZXhwcjogRXhwci5Bc3NpZ24pOiBhbnkge1xuICAgIGNvbnN0IHZhbHVlID0gdGhpcy5ldmFsdWF0ZShleHByLnZhbHVlKTtcbiAgICB0aGlzLnNjb3BlLnNldChleHByLm5hbWUubGV4ZW1lLCB2YWx1ZSk7XG4gICAgcmV0dXJuIHZhbHVlO1xuICB9XG5cbiAgcHVibGljIHZpc2l0S2V5RXhwcihleHByOiBFeHByLktleSk6IGFueSB7XG4gICAgcmV0dXJuIGV4cHIubmFtZS5saXRlcmFsO1xuICB9XG5cbiAgcHVibGljIHZpc2l0R2V0RXhwcihleHByOiBFeHByLkdldCk6IGFueSB7XG4gICAgcmV0dXJuIHVud3JhcCh0aGlzLm1lbWJlcihleHByKSk7XG4gIH1cblxuICBwdWJsaWMgdmlzaXRTZXRFeHByKGV4cHI6IEV4cHIuU2V0KTogYW55IHtcbiAgICBjb25zdCBlbnRpdHkgPSB0aGlzLmV2YWx1YXRlKGV4cHIuZW50aXR5KTtcbiAgICBjb25zdCBrZXkgPSB0aGlzLmV2YWx1YXRlKGV4cHIua2V5KTtcbiAgICBjb25zdCByaHMgPSBleHByLnZhbHVlO1xuICAgIC8vIENvbXBvdW5kIGFzc2lnbm1lbnRzIHNoYXJlIHRoZSBzYW1lIHRhcmdldCBub2RlcyB3aXRoIHRoZSBiaW5hcnlcbiAgICAvLyBleHByZXNzaW9uLiBBbiBpbmRlcGVuZGVudCBSSFMgbXVzdCBzdGlsbCBldmFsdWF0ZSBpdHMgb3duIG9wZXJhbmRzLlxuICAgIGlmIChyaHMgaW5zdGFuY2VvZiBFeHByLkJpbmFyeSAmJiByaHMubGVmdCBpbnN0YW5jZW9mIEV4cHIuR2V0ICYmXG4gICAgICAgIHJocy5sZWZ0LmVudGl0eSA9PT0gZXhwci5lbnRpdHkgJiYgcmhzLmxlZnQua2V5ID09PSBleHByLmtleSkge1xuICAgICAgY29uc3QgbGVmdCA9IGVudGl0eVtrZXldO1xuICAgICAgaWYgKHRoaXMucmVjb3JkUmVzdWx0cykgcmhzLmxlZnQucmVzdWx0ID0gbGVmdDtcbiAgICAgIGNvbnN0IHZhbHVlID0gdGhpcy5iaW5hcnkocmhzLCBsZWZ0KTtcbiAgICAgIGlmICh0aGlzLnJlY29yZFJlc3VsdHMpIHJocy5yZXN1bHQgPSB2YWx1ZTtcbiAgICAgIHJldHVybiBlbnRpdHlba2V5XSA9IHZhbHVlO1xuICAgIH1cbiAgICByZXR1cm4gZW50aXR5W2tleV0gPSB0aGlzLmV2YWx1YXRlKHJocyk7XG4gIH1cblxuICBwcml2YXRlIHVwZGF0ZSh0YXJnZXQ6IEV4cHIuRXhwciwgaW5jcmVtZW50OiBudW1iZXIsIHByZWZpeDogYm9vbGVhbikge1xuICAgIGxldCByZWNlaXZlcjogYW55LCBrZXk6IFByb3BlcnR5S2V5LCB2YWx1ZTogYW55O1xuICAgIGlmICh0YXJnZXQgaW5zdGFuY2VvZiBFeHByLlZhcmlhYmxlKSB7XG4gICAgICB2YWx1ZSA9IHRoaXMuZXZhbHVhdGUodGFyZ2V0KTtcbiAgICB9IGVsc2UgaWYgKHRhcmdldCBpbnN0YW5jZW9mIEV4cHIuR2V0KSB7XG4gICAgICByZWNlaXZlciA9IHRoaXMuZXZhbHVhdGUodGFyZ2V0LmVudGl0eSk7XG4gICAgICBrZXkgPSB0aGlzLmV2YWx1YXRlKHRhcmdldC5rZXkpO1xuICAgICAgdmFsdWUgPSByZWNlaXZlcltrZXldO1xuICAgICAgaWYgKHRoaXMucmVjb3JkUmVzdWx0cykgdGFyZ2V0LnJlc3VsdCA9IHZhbHVlO1xuICAgIH0gZWxzZSBpZiAocHJlZml4KSB7XG4gICAgICByZXR1cm4gdGhpcy5lcnJvcihLRXJyb3JDb2RlLklOVkFMSURfUFJFRklYX1JWQUxVRSwgeyByaWdodDogdGFyZ2V0IH0sIHRhcmdldC5saW5lKTtcbiAgICB9IGVsc2Uge1xuICAgICAgcmV0dXJuIHRoaXMuZXJyb3IoS0Vycm9yQ29kZS5JTlZBTElEX1BPU1RGSVhfTFZBTFVFLCB7IGVudGl0eTogdGFyZ2V0IH0sIHRhcmdldC5saW5lKTtcbiAgICB9XG5cbiAgICBjb25zdCBwcmV2aW91cyA9IGluY3JlbWVudCA9PT0gMSA/IHZhbHVlKysgOiB2YWx1ZS0tO1xuICAgIGlmICh0YXJnZXQgaW5zdGFuY2VvZiBFeHByLlZhcmlhYmxlKSB0aGlzLnNjb3BlLnNldCh0YXJnZXQubmFtZS5sZXhlbWUsIHZhbHVlKTtcbiAgICBlbHNlIHJlY2VpdmVyW2tleV0gPSB2YWx1ZTtcbiAgICByZXR1cm4gcHJlZml4ID8gdmFsdWUgOiBwcmV2aW91cztcbiAgfVxuXG4gIHB1YmxpYyB2aXNpdFBvc3RmaXhFeHByKGV4cHI6IEV4cHIuUG9zdGZpeCk6IGFueSB7XG4gICAgcmV0dXJuIHRoaXMudXBkYXRlKGV4cHIuZW50aXR5LCBleHByLmluY3JlbWVudCwgZmFsc2UpO1xuICB9XG5cbiAgcHJpdmF0ZSB2YWx1ZXMoZXhwcmVzc2lvbnM6IEV4cHIuRXhwcltdLCB2YWx1ZXM6IGFueVtdID0gW10pIHtcbiAgICBmb3IgKGNvbnN0IGV4cHIgb2YgZXhwcmVzc2lvbnMpIHtcbiAgICAgIGlmIChleHByIGluc3RhbmNlb2YgRXhwci5TcHJlYWQpIHZhbHVlcy5wdXNoKC4uLnRoaXMuZXZhbHVhdGUoZXhwci52YWx1ZSkpO1xuICAgICAgZWxzZSB2YWx1ZXMucHVzaCh0aGlzLmV2YWx1YXRlKGV4cHIpKTtcbiAgICB9XG4gICAgcmV0dXJuIHZhbHVlcztcbiAgfVxuXG4gIHB1YmxpYyB2aXNpdExpc3RFeHByKGV4cHI6IEV4cHIuTGlzdCk6IGFueSB7XG4gICAgcmV0dXJuIHRoaXMudmFsdWVzKGV4cHIudmFsdWUpO1xuICB9XG5cbiAgcHVibGljIHZpc2l0U3ByZWFkRXhwcihleHByOiBFeHByLlNwcmVhZCk6IGFueSB7XG4gICAgcmV0dXJuIHRoaXMuZXZhbHVhdGUoZXhwci52YWx1ZSk7XG4gIH1cblxuICBwcm90ZWN0ZWQgdGVtcGxhdGVQYXJzZShzb3VyY2U6IHN0cmluZywgZWFjaCA9IGZhbHNlKSB7XG4gICAgY29uc3QgdG9rZW5zID0gdGhpcy5zY2FubmVyLnNjYW4oc291cmNlKTtcbiAgICByZXR1cm4gZWFjaCA/IFt0aGlzLnBhcnNlci5mb3JlYWNoKHRva2Vucywgc291cmNlKV0gOiB0aGlzLnBhcnNlci5wYXJzZSh0b2tlbnMsIHNvdXJjZSk7XG4gIH1cblxuICBwcm90ZWN0ZWQgc3RhdGljIGludGVycG9sYXRlKHRleHQ6IHN0cmluZywgcmVzb2x2ZTogKHNvdXJjZTogc3RyaW5nLCBvZmZzZXQ6IG51bWJlcikgPT4gc3RyaW5nLCBsaXRlcmFsID0gZmFsc2UpIHtcbiAgICAvLyBJbiBgJHt7bmFtZX19YCB0aGUgZG9sbGFyIGlzIGEgY3VycmVuY3kgcHJlZml4IG9uIGEgbGVnYWN5IHBsYWNlaG9sZGVyLlxuICAgIGNvbnN0IG9wZW4gPSBsaXRlcmFsID8gL1xce1xce3xcXCRcXHsoPyFcXHspL2cgOiAvXFx7XFx7L2c7XG4gICAgbGV0IHJlc3VsdCA9IFwiXCIsIGN1cnNvciA9IDA7XG4gICAgd2hpbGUgKG9wZW4udGVzdCh0ZXh0KSkge1xuICAgICAgY29uc3Qgc3RhcnQgPSBvcGVuLmxhc3RJbmRleDtcbiAgICAgIGNvbnN0IGVuZCA9IGludGVycG9sYXRpb25FbmQodGV4dCwgc3RhcnQpO1xuICAgICAgaWYgKGVuZCA9PT0gc3RhcnQpIGNvbnRpbnVlO1xuICAgICAgcmVzdWx0ICs9IHRleHQuc2xpY2UoY3Vyc29yLCBzdGFydCAtIDIpICsgcmVzb2x2ZSh0ZXh0LnNsaWNlKHN0YXJ0LCBlbmQpLCBzdGFydCk7XG4gICAgICBjdXJzb3IgPSBvcGVuLmxhc3RJbmRleCA9IGVuZCArICh0ZXh0W3N0YXJ0IC0gMl0gPT09IFwiJFwiID8gMSA6IDIpO1xuICAgIH1cbiAgICByZXR1cm4gcmVzdWx0ICsgdGV4dC5zbGljZShjdXJzb3IpO1xuICB9XG5cbiAgcHJvdGVjdGVkIGludGVycG9sYXRlVGVtcGxhdGUodGV4dDogc3RyaW5nLCBsaXRlcmFsID0gZmFsc2UpOiBzdHJpbmcge1xuICAgIHJldHVybiBJbnRlcnByZXRlci5pbnRlcnBvbGF0ZSh0ZXh0LCBzb3VyY2UgPT4ge1xuICAgICAgbGV0IHJlc3VsdCA9IFwiXCI7XG4gICAgICBmb3IgKGNvbnN0IGV4cHJlc3Npb24gb2YgdGhpcy50ZW1wbGF0ZVBhcnNlKHNvdXJjZSkpIHJlc3VsdCArPSBTdHJpbmcodGhpcy5ldmFsdWF0ZShleHByZXNzaW9uKSk7XG4gICAgICByZXR1cm4gcmVzdWx0O1xuICAgIH0sIGxpdGVyYWwpO1xuICB9XG5cbiAgcHVibGljIHZpc2l0VGVtcGxhdGVFeHByKGV4cHI6IEV4cHIuVGVtcGxhdGUpOiBhbnkge1xuICAgIHJldHVybiB0aGlzLmludGVycG9sYXRlVGVtcGxhdGUoZXhwci52YWx1ZSwgdHJ1ZSk7XG4gIH1cblxuICBwdWJsaWMgdmlzaXRCaW5hcnlFeHByKGV4cHI6IEV4cHIuQmluYXJ5KTogYW55IHtcbiAgICByZXR1cm4gdGhpcy5iaW5hcnkoZXhwciwgdGhpcy5ldmFsdWF0ZShleHByLmxlZnQpKTtcbiAgfVxuXG4gIHByaXZhdGUgYmluYXJ5KGV4cHI6IEV4cHIuQmluYXJ5LCBsZWZ0OiBhbnkpIHtcbiAgICBjb25zdCByaWdodCA9IHRoaXMuZXZhbHVhdGUoZXhwci5yaWdodCk7XG5cbiAgICBzd2l0Y2ggKGV4cHIub3BlcmF0b3IudHlwZSkge1xuICAgICAgY2FzZSBUb2tlblR5cGUuTWludXM6XG4gICAgICBjYXNlIFRva2VuVHlwZS5NaW51c0VxdWFsOlxuICAgICAgICByZXR1cm4gbGVmdCAtIHJpZ2h0O1xuICAgICAgY2FzZSBUb2tlblR5cGUuU2xhc2g6XG4gICAgICBjYXNlIFRva2VuVHlwZS5TbGFzaEVxdWFsOlxuICAgICAgICByZXR1cm4gbGVmdCAvIHJpZ2h0O1xuICAgICAgY2FzZSBUb2tlblR5cGUuU3RhcjpcbiAgICAgIGNhc2UgVG9rZW5UeXBlLlN0YXJFcXVhbDpcbiAgICAgICAgcmV0dXJuIGxlZnQgKiByaWdodDtcbiAgICAgIGNhc2UgVG9rZW5UeXBlLlBlcmNlbnQ6XG4gICAgICBjYXNlIFRva2VuVHlwZS5QZXJjZW50RXF1YWw6XG4gICAgICAgIHJldHVybiBsZWZ0ICUgcmlnaHQ7XG4gICAgICBjYXNlIFRva2VuVHlwZS5QbHVzOlxuICAgICAgY2FzZSBUb2tlblR5cGUuUGx1c0VxdWFsOlxuICAgICAgICByZXR1cm4gbGVmdCArIHJpZ2h0O1xuICAgICAgY2FzZSBUb2tlblR5cGUuUGlwZTpcbiAgICAgICAgcmV0dXJuIGxlZnQgfCByaWdodDtcbiAgICAgIGNhc2UgVG9rZW5UeXBlLkNhcmV0OlxuICAgICAgICByZXR1cm4gbGVmdCBeIHJpZ2h0O1xuICAgICAgY2FzZSBUb2tlblR5cGUuR3JlYXRlcjpcbiAgICAgICAgcmV0dXJuIGxlZnQgPiByaWdodDtcbiAgICAgIGNhc2UgVG9rZW5UeXBlLkdyZWF0ZXJFcXVhbDpcbiAgICAgICAgcmV0dXJuIGxlZnQgPj0gcmlnaHQ7XG4gICAgICBjYXNlIFRva2VuVHlwZS5MZXNzOlxuICAgICAgICByZXR1cm4gbGVmdCA8IHJpZ2h0O1xuICAgICAgY2FzZSBUb2tlblR5cGUuTGVzc0VxdWFsOlxuICAgICAgICByZXR1cm4gbGVmdCA8PSByaWdodDtcbiAgICAgIGNhc2UgVG9rZW5UeXBlLkVxdWFsRXF1YWw6XG4gICAgICBjYXNlIFRva2VuVHlwZS5FcXVhbEVxdWFsRXF1YWw6XG4gICAgICAgIHJldHVybiBsZWZ0ID09PSByaWdodDtcbiAgICAgIGNhc2UgVG9rZW5UeXBlLkJhbmdFcXVhbDpcbiAgICAgIGNhc2UgVG9rZW5UeXBlLkJhbmdFcXVhbEVxdWFsOlxuICAgICAgICByZXR1cm4gbGVmdCAhPT0gcmlnaHQ7XG4gICAgICBjYXNlIFRva2VuVHlwZS5JbnN0YW5jZW9mOlxuICAgICAgICByZXR1cm4gbGVmdCBpbnN0YW5jZW9mIHJpZ2h0O1xuICAgICAgY2FzZSBUb2tlblR5cGUuSW46XG4gICAgICAgIHJldHVybiBsZWZ0IGluIHJpZ2h0O1xuICAgICAgY2FzZSBUb2tlblR5cGUuTGVmdFNoaWZ0OlxuICAgICAgICByZXR1cm4gbGVmdCA8PCByaWdodDtcbiAgICAgIGNhc2UgVG9rZW5UeXBlLlJpZ2h0U2hpZnQ6XG4gICAgICAgIHJldHVybiBsZWZ0ID4+IHJpZ2h0O1xuICAgICAgZGVmYXVsdDpcbiAgICAgICAgdGhpcy5lcnJvcihLRXJyb3JDb2RlLlVOS05PV05fQklOQVJZX09QRVJBVE9SLCB7IG9wZXJhdG9yOiBleHByLm9wZXJhdG9yIH0sIGV4cHIubGluZSk7XG4gICAgICAgIHJldHVybiBudWxsOyAvLyB1bnJlYWNoYWJsZVxuICAgIH1cbiAgfVxuXG4gIHB1YmxpYyB2aXNpdExvZ2ljYWxFeHByKGV4cHI6IEV4cHIuTG9naWNhbCk6IGFueSB7XG4gICAgY29uc3QgbGVmdCA9IHRoaXMuZXZhbHVhdGUoZXhwci5sZWZ0KTtcblxuICAgIHJldHVybiBleHByLm9wZXJhdG9yLnR5cGUgPT09IFRva2VuVHlwZS5PclxuICAgICAgPyBsZWZ0IHx8IHRoaXMuZXZhbHVhdGUoZXhwci5yaWdodClcbiAgICAgIDogbGVmdCAmJiB0aGlzLmV2YWx1YXRlKGV4cHIucmlnaHQpO1xuICB9XG5cbiAgcHVibGljIHZpc2l0VGVybmFyeUV4cHIoZXhwcjogRXhwci5UZXJuYXJ5KTogYW55IHtcbiAgICByZXR1cm4gdGhpcy5ldmFsdWF0ZShleHByLmNvbmRpdGlvbilcbiAgICAgID8gdGhpcy5ldmFsdWF0ZShleHByLnRoZW5FeHByKVxuICAgICAgOiB0aGlzLmV2YWx1YXRlKGV4cHIuZWxzZUV4cHIpO1xuICB9XG5cbiAgcHVibGljIHZpc2l0TnVsbENvYWxlc2NpbmdFeHByKGV4cHI6IEV4cHIuTnVsbENvYWxlc2NpbmcpOiBhbnkge1xuICAgIGNvbnN0IGxlZnQgPSB0aGlzLmV2YWx1YXRlKGV4cHIubGVmdCk7XG4gICAgaWYgKGxlZnQgPT0gbnVsbCkge1xuICAgICAgcmV0dXJuIHRoaXMuZXZhbHVhdGUoZXhwci5yaWdodCk7XG4gICAgfVxuICAgIHJldHVybiBsZWZ0O1xuICB9XG5cbiAgcHVibGljIHZpc2l0R3JvdXBpbmdFeHByKGV4cHI6IEV4cHIuR3JvdXBpbmcpOiBhbnkge1xuICAgIHJldHVybiB0aGlzLmV2YWx1YXRlKGV4cHIuZXhwcmVzc2lvbik7XG4gIH1cblxuICBwdWJsaWMgdmlzaXRMaXRlcmFsRXhwcihleHByOiBFeHByLkxpdGVyYWwpOiBhbnkge1xuICAgIHJldHVybiBleHByLnZhbHVlO1xuICB9XG5cbiAgcHVibGljIHZpc2l0VW5hcnlFeHByKGV4cHI6IEV4cHIuVW5hcnkpOiBhbnkge1xuICAgIHN3aXRjaCAoZXhwci5vcGVyYXRvci50eXBlKSB7XG4gICAgICBjYXNlIFRva2VuVHlwZS5NaW51czpcbiAgICAgICAgcmV0dXJuIC10aGlzLmV2YWx1YXRlKGV4cHIucmlnaHQpO1xuICAgICAgY2FzZSBUb2tlblR5cGUuQmFuZzpcbiAgICAgICAgcmV0dXJuICF0aGlzLmV2YWx1YXRlKGV4cHIucmlnaHQpO1xuICAgICAgY2FzZSBUb2tlblR5cGUuVGlsZGU6XG4gICAgICAgIHJldHVybiB+dGhpcy5ldmFsdWF0ZShleHByLnJpZ2h0KTtcbiAgICAgIGNhc2UgVG9rZW5UeXBlLlBsdXNQbHVzOlxuICAgICAgY2FzZSBUb2tlblR5cGUuTWludXNNaW51czpcbiAgICAgICAgcmV0dXJuIHRoaXMudXBkYXRlKGV4cHIucmlnaHQsIGV4cHIub3BlcmF0b3IudHlwZSA9PT0gVG9rZW5UeXBlLlBsdXNQbHVzID8gMSA6IC0xLCB0cnVlKTtcbiAgICAgIGRlZmF1bHQ6XG4gICAgICAgIHRoaXMuZXJyb3IoS0Vycm9yQ29kZS5VTktOT1dOX1VOQVJZX09QRVJBVE9SLCB7IG9wZXJhdG9yOiBleHByLm9wZXJhdG9yIH0sIGV4cHIubGluZSk7XG4gICAgICAgIHJldHVybiBudWxsOyAvLyBzaG91bGQgYmUgdW5yZWFjaGFibGVcbiAgICB9XG4gIH1cblxuICBwdWJsaWMgdmlzaXRDYWxsRXhwcihleHByOiBFeHByLkNhbGwpOiBhbnkge1xuICAgIHJldHVybiB1bndyYXAodGhpcy5pbnZva2UoZXhwci5jYWxsZWUsIGV4cHIuYXJncywgZXhwci5vcHRpb25hbCkpO1xuICB9XG5cbiAgcHVibGljIHZpc2l0TmV3RXhwcihleHByOiBFeHByLk5ldyk6IGFueSB7XG4gICAgY29uc3QgY2xhenogPSB0aGlzLmV2YWx1YXRlKGV4cHIuY2xhenopO1xuXG4gICAgaWYgKHR5cGVvZiBjbGF6eiAhPT0gXCJmdW5jdGlvblwiKSB7XG4gICAgICB0aGlzLmVycm9yKFxuICAgICAgICBLRXJyb3JDb2RlLk5PVF9BX0NMQVNTLFxuICAgICAgICB7IGNsYXp6OiBjbGF6eiB9LFxuICAgICAgICBleHByLmxpbmVcbiAgICAgICk7XG4gICAgfVxuXG4gICAgcmV0dXJuIG5ldyBjbGF6eiguLi50aGlzLnZhbHVlcyhleHByLmFyZ3MpKTtcbiAgfVxuXG4gIHB1YmxpYyB2aXNpdERpY3Rpb25hcnlFeHByKGV4cHI6IEV4cHIuRGljdGlvbmFyeSk6IGFueSB7XG4gICAgY29uc3QgZGljdDogYW55ID0ge307XG4gICAgZm9yIChjb25zdCBwcm9wZXJ0eSBvZiBleHByLnByb3BlcnRpZXMpIHtcbiAgICAgIGlmIChwcm9wZXJ0eSBpbnN0YW5jZW9mIEV4cHIuU3ByZWFkKSB7XG4gICAgICAgIE9iamVjdC5hc3NpZ24oZGljdCwgdGhpcy5ldmFsdWF0ZSgocHJvcGVydHkgYXMgRXhwci5TcHJlYWQpLnZhbHVlKSk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICBjb25zdCBrZXkgPSB0aGlzLmV2YWx1YXRlKChwcm9wZXJ0eSBhcyBFeHByLlNldCkua2V5KTtcbiAgICAgICAgY29uc3QgdmFsdWUgPSB0aGlzLmV2YWx1YXRlKChwcm9wZXJ0eSBhcyBFeHByLlNldCkudmFsdWUpO1xuICAgICAgICBkaWN0W2tleV0gPSB2YWx1ZTtcbiAgICAgIH1cbiAgICB9XG4gICAgcmV0dXJuIGRpY3Q7XG4gIH1cblxuICBwdWJsaWMgdmlzaXRUeXBlb2ZFeHByKGV4cHI6IEV4cHIuVHlwZW9mKTogYW55IHtcbiAgICByZXR1cm4gdHlwZW9mIHRoaXMuZXZhbHVhdGUoZXhwci52YWx1ZSk7XG4gIH1cblxuICBwdWJsaWMgdmlzaXRFYWNoRXhwcihleHByOiBFeHByLkVhY2gpOiBhbnkge1xuICAgIHJldHVybiBbXG4gICAgICBleHByLm5hbWUubGV4ZW1lLFxuICAgICAgZXhwci5rZXkgPyBleHByLmtleS5sZXhlbWUgOiBudWxsLFxuICAgICAgdGhpcy5ldmFsdWF0ZShleHByLml0ZXJhYmxlKSxcbiAgICBdO1xuICB9XG5cbiAgdmlzaXRWb2lkRXhwcihleHByOiBFeHByLlZvaWQpOiBhbnkge1xuICAgIHRoaXMuZXZhbHVhdGUoZXhwci52YWx1ZSk7XG4gICAgcmV0dXJuIFwiXCI7XG4gIH1cblxuICB2aXNpdERlYnVnRXhwcihleHByOiBFeHByLlZvaWQpOiBhbnkge1xuICAgIGNvbnN0IHJlc3VsdCA9IHRoaXMuZXZhbHVhdGUoZXhwci52YWx1ZSk7XG4gICAgY29uc29sZS5sb2cocmVzdWx0KTtcbiAgICByZXR1cm4gXCJcIjtcbiAgfVxufVxuXG4vLyBUaGUgcmVuZGVyZXIgcmV1c2VzIHN5bnRheCB0cmVlcyBhY3Jvc3Mgc2NvcGVzLiBTdGFuZGFsb25lIGludGVycHJldGVyc1xuLy8gY2FuIHJlY29yZCByZXN1bHRzIG9uIHRob3NlIHRyZWVzLCBzbyBvbmx5IGNhY2hlIGluIHRoaXMgaW1wbGVtZW50YXRpb24uXG5leHBvcnQgY2xhc3MgVGVtcGxhdGVJbnRlcnByZXRlciBleHRlbmRzIEludGVycHJldGVyIHtcbiAgcHJpdmF0ZSBleHByZXNzaW9ucyA9IG5ldyBNYXA8c3RyaW5nLCBFeHByLkV4cHJbXT4oKTtcblxuICBjb25zdHJ1Y3RvcigpIHsgc3VwZXIoZmFsc2UpOyB9XG5cbiAgcHJvdGVjdGVkIHRlbXBsYXRlUGFyc2Uoc291cmNlOiBzdHJpbmcsIGVhY2ggPSBmYWxzZSkge1xuICAgIGNvbnN0IGtleSA9IChlYWNoID8gXCJlYWNoOlwiIDogXCJleHByOlwiKSArIHNvdXJjZTtcbiAgICBjb25zdCBjYWNoZWQgPSB0aGlzLmV4cHJlc3Npb25zLmdldChrZXkpO1xuICAgIGlmIChjYWNoZWQpIHJldHVybiBjYWNoZWQ7XG4gICAgY29uc3QgZXhwcmVzc2lvbnMgPSBzdXBlci50ZW1wbGF0ZVBhcnNlKHNvdXJjZSwgZWFjaCk7XG4gICAgaWYgKHRoaXMuZXhwcmVzc2lvbnMuc2l6ZSA+PSA1MTIpIHRoaXMuZXhwcmVzc2lvbnMuZGVsZXRlKHRoaXMuZXhwcmVzc2lvbnMua2V5cygpLm5leHQoKS52YWx1ZSEpO1xuICAgIHRoaXMuZXhwcmVzc2lvbnMuc2V0KGtleSwgZXhwcmVzc2lvbnMpO1xuICAgIHJldHVybiBleHByZXNzaW9ucztcbiAgfVxuXG4gIHB1YmxpYyBleGVjdXRlKHNvdXJjZTogc3RyaW5nLCBzY29wZSA9IHRoaXMuc2NvcGUsIGVhY2ggPSBmYWxzZSkge1xuICAgIGNvbnN0IHByZXZpb3VzID0gdGhpcy5zY29wZTtcbiAgICB0aGlzLnNjb3BlID0gc2NvcGU7XG4gICAgdHJ5IHtcbiAgICAgIGxldCByZXN1bHQ7XG4gICAgICBmb3IgKGNvbnN0IGV4cHJlc3Npb24gb2YgdGhpcy50ZW1wbGF0ZVBhcnNlKHNvdXJjZSwgZWFjaCkpIHJlc3VsdCA9IHRoaXMuZXZhbHVhdGUoZXhwcmVzc2lvbik7XG4gICAgICByZXR1cm4gcmVzdWx0O1xuICAgIH0gZmluYWxseSB7XG4gICAgICB0aGlzLnNjb3BlID0gcHJldmlvdXM7XG4gICAgfVxuICB9XG5cbiAgcHVibGljIHJlbmRlcih0ZXh0OiBzdHJpbmcpIHtcbiAgICByZXR1cm4gdGhpcy5pbnRlcnBvbGF0ZVRlbXBsYXRlKHRleHQpO1xuICB9XG59XG4iLCJleHBvcnQgYWJzdHJhY3QgY2xhc3MgS05vZGU8UGFyZW50ID0gTm9kZT4ge1xuICAgIHB1YmxpYyBsaW5lOiBudW1iZXI7XG4gICAgcHVibGljIHR5cGU6IHN0cmluZztcbiAgICBwdWJsaWMgYWJzdHJhY3QgYWNjZXB0PFI+KHZpc2l0b3I6IEtOb2RlVmlzaXRvcjxSLCBQYXJlbnQ+LCBwYXJlbnQ/OiBQYXJlbnQpOiBSO1xufVxuXG5leHBvcnQgaW50ZXJmYWNlIEtOb2RlVmlzaXRvcjxSLCBQYXJlbnQgPSBOb2RlPiB7XG4gICAgdmlzaXRFbGVtZW50S05vZGUoa25vZGU6IEVsZW1lbnQ8UGFyZW50PiwgcGFyZW50PzogUGFyZW50KTogUjtcbiAgICB2aXNpdEF0dHJpYnV0ZUtOb2RlKGtub2RlOiBBdHRyaWJ1dGU8UGFyZW50PiwgcGFyZW50PzogUGFyZW50KTogUjtcbiAgICB2aXNpdFRleHRLTm9kZShrbm9kZTogVGV4dDxQYXJlbnQ+LCBwYXJlbnQ/OiBQYXJlbnQpOiBSO1xuICAgIHZpc2l0Q29tbWVudEtOb2RlKGtub2RlOiBDb21tZW50PFBhcmVudD4sIHBhcmVudD86IFBhcmVudCk6IFI7XG4gICAgdmlzaXREb2N0eXBlS05vZGUoa25vZGU6IERvY3R5cGU8UGFyZW50PiwgcGFyZW50PzogUGFyZW50KTogUjtcbn1cblxuZXhwb3J0IGNsYXNzIEVsZW1lbnQ8UGFyZW50ID0gTm9kZT4gZXh0ZW5kcyBLTm9kZTxQYXJlbnQ+IHtcbiAgICBwdWJsaWMgbmFtZTogc3RyaW5nO1xuICAgIHB1YmxpYyBhdHRyaWJ1dGVzOiBLTm9kZVtdO1xuICAgIHB1YmxpYyBjaGlsZHJlbjogS05vZGVbXTtcbiAgICBwdWJsaWMgc2VsZjogYm9vbGVhbjtcblxuICAgIGNvbnN0cnVjdG9yKG5hbWU6IHN0cmluZywgYXR0cmlidXRlczogS05vZGVbXSwgY2hpbGRyZW46IEtOb2RlW10sIHNlbGY6IGJvb2xlYW4sIGxpbmU6IG51bWJlciA9IDApIHtcbiAgICAgICAgc3VwZXIoKTtcbiAgICAgICAgdGhpcy50eXBlID0gJ2VsZW1lbnQnO1xuICAgICAgICB0aGlzLm5hbWUgPSBuYW1lO1xuICAgICAgICB0aGlzLmF0dHJpYnV0ZXMgPSBhdHRyaWJ1dGVzO1xuICAgICAgICB0aGlzLmNoaWxkcmVuID0gY2hpbGRyZW47XG4gICAgICAgIHRoaXMuc2VsZiA9IHNlbGY7XG4gICAgICAgIHRoaXMubGluZSA9IGxpbmU7XG4gICAgfVxuXG4gICAgcHVibGljIGFjY2VwdDxSPih2aXNpdG9yOiBLTm9kZVZpc2l0b3I8UiwgUGFyZW50PiwgcGFyZW50PzogUGFyZW50KTogUiB7XG4gICAgICAgIHJldHVybiB2aXNpdG9yLnZpc2l0RWxlbWVudEtOb2RlKHRoaXMsIHBhcmVudCk7XG4gICAgfVxuXG4gICAgcHVibGljIHRvU3RyaW5nKCk6IHN0cmluZyB7XG4gICAgICAgIHJldHVybiAnS05vZGUuRWxlbWVudCc7XG4gICAgfVxufVxuXG5leHBvcnQgY2xhc3MgQXR0cmlidXRlPFBhcmVudCA9IE5vZGU+IGV4dGVuZHMgS05vZGU8UGFyZW50PiB7XG4gICAgcHVibGljIG5hbWU6IHN0cmluZztcbiAgICBwdWJsaWMgdmFsdWU6IHN0cmluZztcblxuICAgIGNvbnN0cnVjdG9yKG5hbWU6IHN0cmluZywgdmFsdWU6IHN0cmluZywgbGluZTogbnVtYmVyID0gMCkge1xuICAgICAgICBzdXBlcigpO1xuICAgICAgICB0aGlzLnR5cGUgPSAnYXR0cmlidXRlJztcbiAgICAgICAgdGhpcy5uYW1lID0gbmFtZTtcbiAgICAgICAgdGhpcy52YWx1ZSA9IHZhbHVlO1xuICAgICAgICB0aGlzLmxpbmUgPSBsaW5lO1xuICAgIH1cblxuICAgIHB1YmxpYyBhY2NlcHQ8Uj4odmlzaXRvcjogS05vZGVWaXNpdG9yPFIsIFBhcmVudD4sIHBhcmVudD86IFBhcmVudCk6IFIge1xuICAgICAgICByZXR1cm4gdmlzaXRvci52aXNpdEF0dHJpYnV0ZUtOb2RlKHRoaXMsIHBhcmVudCk7XG4gICAgfVxuXG4gICAgcHVibGljIHRvU3RyaW5nKCk6IHN0cmluZyB7XG4gICAgICAgIHJldHVybiAnS05vZGUuQXR0cmlidXRlJztcbiAgICB9XG59XG5cbmV4cG9ydCBjbGFzcyBUZXh0PFBhcmVudCA9IE5vZGU+IGV4dGVuZHMgS05vZGU8UGFyZW50PiB7XG4gICAgcHVibGljIHZhbHVlOiBzdHJpbmc7XG5cbiAgICBjb25zdHJ1Y3Rvcih2YWx1ZTogc3RyaW5nLCBsaW5lOiBudW1iZXIgPSAwKSB7XG4gICAgICAgIHN1cGVyKCk7XG4gICAgICAgIHRoaXMudHlwZSA9ICd0ZXh0JztcbiAgICAgICAgdGhpcy52YWx1ZSA9IHZhbHVlO1xuICAgICAgICB0aGlzLmxpbmUgPSBsaW5lO1xuICAgIH1cblxuICAgIHB1YmxpYyBhY2NlcHQ8Uj4odmlzaXRvcjogS05vZGVWaXNpdG9yPFIsIFBhcmVudD4sIHBhcmVudD86IFBhcmVudCk6IFIge1xuICAgICAgICByZXR1cm4gdmlzaXRvci52aXNpdFRleHRLTm9kZSh0aGlzLCBwYXJlbnQpO1xuICAgIH1cblxuICAgIHB1YmxpYyB0b1N0cmluZygpOiBzdHJpbmcge1xuICAgICAgICByZXR1cm4gJ0tOb2RlLlRleHQnO1xuICAgIH1cbn1cblxuZXhwb3J0IGNsYXNzIENvbW1lbnQ8UGFyZW50ID0gTm9kZT4gZXh0ZW5kcyBLTm9kZTxQYXJlbnQ+IHtcbiAgICBwdWJsaWMgdmFsdWU6IHN0cmluZztcblxuICAgIGNvbnN0cnVjdG9yKHZhbHVlOiBzdHJpbmcsIGxpbmU6IG51bWJlciA9IDApIHtcbiAgICAgICAgc3VwZXIoKTtcbiAgICAgICAgdGhpcy50eXBlID0gJ2NvbW1lbnQnO1xuICAgICAgICB0aGlzLnZhbHVlID0gdmFsdWU7XG4gICAgICAgIHRoaXMubGluZSA9IGxpbmU7XG4gICAgfVxuXG4gICAgcHVibGljIGFjY2VwdDxSPih2aXNpdG9yOiBLTm9kZVZpc2l0b3I8UiwgUGFyZW50PiwgcGFyZW50PzogUGFyZW50KTogUiB7XG4gICAgICAgIHJldHVybiB2aXNpdG9yLnZpc2l0Q29tbWVudEtOb2RlKHRoaXMsIHBhcmVudCk7XG4gICAgfVxuXG4gICAgcHVibGljIHRvU3RyaW5nKCk6IHN0cmluZyB7XG4gICAgICAgIHJldHVybiAnS05vZGUuQ29tbWVudCc7XG4gICAgfVxufVxuXG5leHBvcnQgY2xhc3MgRG9jdHlwZTxQYXJlbnQgPSBOb2RlPiBleHRlbmRzIEtOb2RlPFBhcmVudD4ge1xuICAgIHB1YmxpYyB2YWx1ZTogc3RyaW5nO1xuXG4gICAgY29uc3RydWN0b3IodmFsdWU6IHN0cmluZywgbGluZTogbnVtYmVyID0gMCkge1xuICAgICAgICBzdXBlcigpO1xuICAgICAgICB0aGlzLnR5cGUgPSAnZG9jdHlwZSc7XG4gICAgICAgIHRoaXMudmFsdWUgPSB2YWx1ZTtcbiAgICAgICAgdGhpcy5saW5lID0gbGluZTtcbiAgICB9XG5cbiAgICBwdWJsaWMgYWNjZXB0PFI+KHZpc2l0b3I6IEtOb2RlVmlzaXRvcjxSLCBQYXJlbnQ+LCBwYXJlbnQ/OiBQYXJlbnQpOiBSIHtcbiAgICAgICAgcmV0dXJuIHZpc2l0b3IudmlzaXREb2N0eXBlS05vZGUodGhpcywgcGFyZW50KTtcbiAgICB9XG5cbiAgICBwdWJsaWMgdG9TdHJpbmcoKTogc3RyaW5nIHtcbiAgICAgICAgcmV0dXJuICdLTm9kZS5Eb2N0eXBlJztcbiAgICB9XG59XG5cbiIsImltcG9ydCB7IGludGVycG9sYXRpb25FbmQgfSBmcm9tIFwiLi9pbnRlcnBvbGF0aW9uXCI7XG5pbXBvcnQgKiBhcyBLRXJyb3JDb2RlIGZyb20gXCIuL3R5cGVzL2NvZGVzXCI7XG5pbXBvcnQgeyBLYXNwZXJFcnJvciwgS0Vycm9yQ29kZVR5cGUgfSBmcm9tIFwiLi90eXBlcy9lcnJvclwiO1xuaW1wb3J0ICogYXMgTm9kZSBmcm9tIFwiLi90eXBlcy9ub2Rlc1wiO1xuaW1wb3J0IHsgU2VsZkNsb3NpbmdUYWdzLCBXaGl0ZVNwYWNlcyB9IGZyb20gXCIuL3R5cGVzL3Rva2VuXCI7XG5cbmV4cG9ydCBjbGFzcyBUZW1wbGF0ZVBhcnNlciB7XG4gIHB1YmxpYyBjdXJyZW50OiBudW1iZXI7XG4gIHB1YmxpYyBsaW5lOiBudW1iZXI7XG4gIHB1YmxpYyBjb2w6IG51bWJlcjtcbiAgcHVibGljIHNvdXJjZTogc3RyaW5nO1xuICBwdWJsaWMgbm9kZXM6IE5vZGUuS05vZGVbXTtcblxuICBwdWJsaWMgcGFyc2Uoc291cmNlOiBzdHJpbmcpOiBOb2RlLktOb2RlW10ge1xuICAgIHRoaXMuY3VycmVudCA9IDA7XG4gICAgdGhpcy5saW5lID0gMTtcbiAgICB0aGlzLmNvbCA9IDE7XG4gICAgdGhpcy5zb3VyY2UgPSBzb3VyY2U7XG4gICAgdGhpcy5ub2RlcyA9IFtdO1xuXG4gICAgdGhpcy5jaGlsZHJlbih0aGlzLm5vZGVzKTtcbiAgICB0aGlzLnNvdXJjZSA9IFwiXCI7XG4gICAgcmV0dXJuIHRoaXMubm9kZXM7XG4gIH1cblxuICBwcml2YXRlIG1hdGNoKHRleHQ6IHN0cmluZyk6IGJvb2xlYW4ge1xuICAgIGlmICghdGhpcy5jaGVjayh0ZXh0KSkgcmV0dXJuIGZhbHNlO1xuICAgIHRoaXMuY3VycmVudCArPSB0ZXh0Lmxlbmd0aDtcbiAgICB0aGlzLmNvbCArPSB0ZXh0Lmxlbmd0aDtcbiAgICByZXR1cm4gdHJ1ZTtcbiAgfVxuXG4gIHByaXZhdGUgYWR2YW5jZShjbG9zaW5nPzogc3RyaW5nIHwgc3RyaW5nW10pOiB2b2lkIHtcbiAgICBpZiAodGhpcy5lb2YoKSkge1xuICAgICAgdGhpcy5lcnJvcihLRXJyb3JDb2RlLlVORVhQRUNURURfRU9GLCB7IGVvZkVycm9yOiBgRXhwZWN0ZWQgY2xvc2luZyAke2Nsb3Npbmd9YCB9KTtcbiAgICB9XG4gICAgaWYgKHRoaXMuc291cmNlW3RoaXMuY3VycmVudF0gPT09IFwiXFxuXCIpIHtcbiAgICAgIHRoaXMubGluZSArPSAxO1xuICAgICAgdGhpcy5jb2wgPSAwO1xuICAgIH1cbiAgICB0aGlzLmN1cnJlbnQrKztcbiAgICB0aGlzLmNvbCsrO1xuICB9XG5cbiAgcHJpdmF0ZSBjaGVjayh0ZXh0OiBzdHJpbmcpOiBib29sZWFuIHtcbiAgICByZXR1cm4gdGhpcy5zb3VyY2Uuc3RhcnRzV2l0aCh0ZXh0LCB0aGlzLmN1cnJlbnQpO1xuICB9XG5cbiAgcHJpdmF0ZSBlb2YoKTogYm9vbGVhbiB7XG4gICAgcmV0dXJuIHRoaXMuY3VycmVudCA+PSB0aGlzLnNvdXJjZS5sZW5ndGg7XG4gIH1cblxuICBwcml2YXRlIGVycm9yKGNvZGU6IEtFcnJvckNvZGVUeXBlLCBhcmdzOiBhbnkgPSB7fSk6IGFueSB7XG4gICAgdGhyb3cgbmV3IEthc3BlckVycm9yKGNvZGUsIGFyZ3MsIHRoaXMpO1xuICB9XG5cbiAgcHJpdmF0ZSBjaGlsZHJlbihub2RlczogTm9kZS5LTm9kZVtdLCBuYW1lPzogc3RyaW5nKSB7XG4gICAgdGhpcy53aGl0ZXNwYWNlKCk7XG4gICAgd2hpbGUgKCF0aGlzLmVvZigpKSB7XG4gICAgICBpZiAodGhpcy5tYXRjaChcIjwvXCIpKSB7XG4gICAgICAgIGlmICghbmFtZSkgdGhpcy5lcnJvcihLRXJyb3JDb2RlLlVORVhQRUNURURfQ0xPU0lOR19UQUcpO1xuICAgICAgICBpZiAodGhpcy5tYXRjaChuYW1lKSkge1xuICAgICAgICAgIHRoaXMud2hpdGVzcGFjZSgpO1xuICAgICAgICAgIGlmICh0aGlzLm1hdGNoKFwiPlwiKSkgcmV0dXJuO1xuICAgICAgICB9XG4gICAgICAgIGJyZWFrO1xuICAgICAgfVxuICAgICAgaWYgKHRoaXMubWF0Y2goXCI8IS0tXCIpKSB0aGlzLnVudGlsKFwiLS0+XCIpO1xuICAgICAgZWxzZSBpZiAodGhpcy5tYXRjaChcIjwhZG9jdHlwZVwiKSB8fCB0aGlzLm1hdGNoKFwiPCFET0NUWVBFXCIpKSB7XG4gICAgICAgIG5vZGVzLnB1c2gobmV3IE5vZGUuRG9jdHlwZSh0aGlzLnVudGlsKFwiPlwiKS50cmltKCksIHRoaXMubGluZSkpO1xuICAgICAgfSBlbHNlIGlmICh0aGlzLm1hdGNoKFwiPFwiKSkgbm9kZXMucHVzaCh0aGlzLmVsZW1lbnQoKSk7XG4gICAgICBlbHNlIHtcbiAgICAgICAgY29uc3QgdGV4dCA9IHRoaXMudGV4dCgpO1xuICAgICAgICBpZiAodGV4dCkgbm9kZXMucHVzaCh0ZXh0KTtcbiAgICAgIH1cbiAgICAgIHRoaXMud2hpdGVzcGFjZSgpO1xuICAgIH1cbiAgICBpZiAobmFtZSkgdGhpcy5lcnJvcihLRXJyb3JDb2RlLkVYUEVDVEVEX0NMT1NJTkdfVEFHLCB7IG5hbWU6IG5hbWUgfSk7XG4gIH1cblxuICBwcml2YXRlIGVsZW1lbnQoKTogTm9kZS5LTm9kZSB7XG4gICAgY29uc3QgbGluZSA9IHRoaXMubGluZTtcbiAgICBjb25zdCBuYW1lID0gdGhpcy5pZGVudGlmaWVyKFwiL1wiLCBcIj5cIik7XG4gICAgaWYgKCFuYW1lKSB7XG4gICAgICB0aGlzLmVycm9yKEtFcnJvckNvZGUuRVhQRUNURURfVEFHX05BTUUpO1xuICAgIH1cblxuICAgIGNvbnN0IGF0dHJpYnV0ZXMgPSB0aGlzLmF0dHJpYnV0ZXMoKTtcblxuICAgIGNvbnN0IGV4cGxpY2l0ID0gdGhpcy5tYXRjaChcIi8+XCIpO1xuICAgIGNvbnN0IHNlbGYgPSBleHBsaWNpdCB8fCBTZWxmQ2xvc2luZ1RhZ3MuaW5jbHVkZXMobmFtZSk7XG4gICAgaWYgKCFleHBsaWNpdCAmJiAhdGhpcy5tYXRjaChcIj5cIikpIHtcbiAgICAgIHRoaXMuZXJyb3IoS0Vycm9yQ29kZS5FWFBFQ1RFRF9DTE9TSU5HX0JSQUNLRVQpO1xuICAgIH1cbiAgICBjb25zdCBjaGlsZHJlbjogTm9kZS5LTm9kZVtdID0gW107XG4gICAgaWYgKCFzZWxmKSB0aGlzLmNoaWxkcmVuKGNoaWxkcmVuLCBuYW1lKTtcbiAgICByZXR1cm4gbmV3IE5vZGUuRWxlbWVudChuYW1lLCBhdHRyaWJ1dGVzLCBjaGlsZHJlbiwgc2VsZiwgbGluZSk7XG4gIH1cblxuICBwcml2YXRlIGF0dHJpYnV0ZXMoKTogTm9kZS5BdHRyaWJ1dGVbXSB7XG4gICAgY29uc3QgYXR0cmlidXRlczogTm9kZS5BdHRyaWJ1dGVbXSA9IFtdO1xuICAgIHdoaWxlICghdGhpcy5jaGVjayhcIj5cIikgJiYgIXRoaXMuY2hlY2soXCIvPlwiKSAmJiAhdGhpcy5lb2YoKSkge1xuICAgICAgY29uc3QgbGluZSA9IHRoaXMubGluZTtcbiAgICAgIGNvbnN0IG5hbWUgPSB0aGlzLmlkZW50aWZpZXIoXCI9XCIsIFwiPlwiLCBcIi8+XCIpO1xuICAgICAgaWYgKCFuYW1lKSB0aGlzLmVycm9yKEtFcnJvckNvZGUuQkxBTktfQVRUUklCVVRFX05BTUUpO1xuICAgICAgbGV0IHZhbHVlID0gXCJcIjtcbiAgICAgIGlmICh0aGlzLm1hdGNoKFwiPVwiKSkge1xuICAgICAgICB0aGlzLndoaXRlc3BhY2UoKTtcbiAgICAgICAgY29uc3QgcXVvdGUgPSB0aGlzLnNvdXJjZVt0aGlzLmN1cnJlbnRdO1xuICAgICAgICBpZiAodGhpcy5tYXRjaChcIidcIikgfHwgdGhpcy5tYXRjaCgnXCInKSkgdmFsdWUgPSB0aGlzLnVudGlsKHF1b3RlKTtcbiAgICAgICAgZWxzZSB2YWx1ZSA9IHRoaXMuaWRlbnRpZmllcihcIj5cIiwgXCIvPlwiKTtcbiAgICAgICAgdGhpcy53aGl0ZXNwYWNlKCk7XG4gICAgICB9XG4gICAgICBhdHRyaWJ1dGVzLnB1c2gobmV3IE5vZGUuQXR0cmlidXRlKG5hbWUsIHRoaXMuZGVjb2RlRW50aXRpZXModmFsdWUpLCBsaW5lKSk7XG4gICAgfVxuICAgIHJldHVybiBhdHRyaWJ1dGVzO1xuICB9XG5cbiAgcHJpdmF0ZSB0ZXh0KCk6IE5vZGUuS05vZGUge1xuICAgIGNvbnN0IHN0YXJ0ID0gdGhpcy5jdXJyZW50O1xuICAgIGNvbnN0IGxpbmUgPSB0aGlzLmxpbmU7XG4gICAgd2hpbGUgKCF0aGlzLmVvZigpICYmICF0aGlzLmNoZWNrKFwiPFwiKSkge1xuICAgICAgaWYgKHRoaXMubWF0Y2goXCJ7e1wiKSkge1xuICAgICAgICBjb25zdCBlbmQgPSBpbnRlcnBvbGF0aW9uRW5kKHRoaXMuc291cmNlLCB0aGlzLmN1cnJlbnQsIHRoaXMpO1xuICAgICAgICB3aGlsZSAodGhpcy5jdXJyZW50IDwgZW5kICsgMikgdGhpcy5hZHZhbmNlKCk7XG4gICAgICB9IGVsc2UgdGhpcy5hZHZhbmNlKCk7XG4gICAgfVxuICAgIGNvbnN0IHJhdyA9IHRoaXMuc291cmNlLnNsaWNlKHN0YXJ0LCB0aGlzLmN1cnJlbnQpLnRyaW0oKTtcbiAgICBpZiAoIXJhdykge1xuICAgICAgcmV0dXJuIG51bGw7XG4gICAgfVxuICAgIHJldHVybiBuZXcgTm9kZS5UZXh0KHRoaXMuZGVjb2RlRW50aXRpZXMocmF3KSwgbGluZSk7XG4gIH1cblxuICBwcml2YXRlIGRlY29kZUVudGl0aWVzKHRleHQ6IHN0cmluZyk6IHN0cmluZyB7XG4gICAgaWYgKCF0ZXh0LmluY2x1ZGVzKFwiJlwiKSkgcmV0dXJuIHRleHQ7XG4gICAgcmV0dXJuIHRleHRcbiAgICAgIC5yZXBsYWNlKC8mbmJzcDsvZywgXCJcXHUwMGEwXCIpXG4gICAgICAucmVwbGFjZSgvJmx0Oy9nLCBcIjxcIilcbiAgICAgIC5yZXBsYWNlKC8mZ3Q7L2csIFwiPlwiKVxuICAgICAgLnJlcGxhY2UoLyZxdW90Oy9nLCAnXCInKVxuICAgICAgLnJlcGxhY2UoLyZhcG9zOy9nLCBcIidcIilcbiAgICAgIC5yZXBsYWNlKC8mYW1wOy9nLCBcIiZcIik7IC8vIG11c3QgYmUgbGFzdCB0byBhdm9pZCBkb3VibGUtZGVjb2RpbmdcbiAgfVxuXG4gIHByaXZhdGUgd2hpdGVzcGFjZSgpOiB2b2lkIHtcbiAgICB3aGlsZSAoKFdoaXRlU3BhY2VzIGFzIHJlYWRvbmx5IHN0cmluZ1tdKS5pbmNsdWRlcyh0aGlzLnNvdXJjZVt0aGlzLmN1cnJlbnRdKSkgdGhpcy5hZHZhbmNlKCk7XG4gIH1cblxuICBwcml2YXRlIGlkZW50aWZpZXIoLi4uY2xvc2luZzogc3RyaW5nW10pOiBzdHJpbmcge1xuICAgIHRoaXMud2hpdGVzcGFjZSgpO1xuICAgIGNvbnN0IHN0YXJ0ID0gdGhpcy5jdXJyZW50O1xuICAgIGNvbnN0IGF0RGVsaW1pdGVyID0gKGNoYXI6IHN0cmluZykgPT4gdGhpcy5jaGVjayhjaGFyKTtcbiAgICB3aGlsZSAoIShXaGl0ZVNwYWNlcyBhcyByZWFkb25seSBzdHJpbmdbXSkuaW5jbHVkZXModGhpcy5zb3VyY2VbdGhpcy5jdXJyZW50XSkgJiZcbiAgICAgICAgICAgIWNsb3Npbmcuc29tZShhdERlbGltaXRlcikpIHRoaXMuYWR2YW5jZShjbG9zaW5nKTtcbiAgICBjb25zdCBuYW1lID0gdGhpcy5zb3VyY2Uuc2xpY2Uoc3RhcnQsIHRoaXMuY3VycmVudCkudHJpbSgpO1xuICAgIHRoaXMud2hpdGVzcGFjZSgpO1xuICAgIHJldHVybiBuYW1lO1xuICB9XG5cbiAgcHJpdmF0ZSB1bnRpbChjbG9zaW5nOiBzdHJpbmcpOiBzdHJpbmcge1xuICAgIGNvbnN0IHN0YXJ0ID0gdGhpcy5jdXJyZW50O1xuICAgIHdoaWxlICghdGhpcy5tYXRjaChjbG9zaW5nKSkgdGhpcy5hZHZhbmNlKGNsb3NpbmcpO1xuICAgIHJldHVybiB0aGlzLnNvdXJjZS5zbGljZShzdGFydCwgdGhpcy5jdXJyZW50IC0gY2xvc2luZy5sZW5ndGgpO1xuICB9XG59XG4iLCJpbXBvcnQgKiBhcyBLRXJyb3JDb2RlIGZyb20gXCIuL3R5cGVzL2NvZGVzXCI7XG5pbXBvcnQgeyBLYXNwZXJFcnJvciB9IGZyb20gXCIuL3R5cGVzL2Vycm9yXCI7XG5pbXBvcnQgeyB1bnRyYWNrZWQgfSBmcm9tIFwiLi9zaWduYWxcIjtcbmltcG9ydCB0eXBlIHsgQXR0cmlidXRlLCBLTm9kZSB9IGZyb20gXCIuL3R5cGVzL25vZGVzXCI7XG5cbmZ1bmN0aW9uIHJ1bnRpbWVFcnJvcihjYXVzZTogdW5rbm93biwgbWVzc2FnZSA9IFwiVW5rbm93biBlcnJvclwiKSB7XG4gIGNvbnN0IGVycm9yID0gbmV3IEthc3BlckVycm9yKEtFcnJvckNvZGUuUlVOVElNRV9FUlJPUiwgeyBtZXNzYWdlOiBtZXNzYWdlIH0pO1xuICBlcnJvci5jYXVzZSA9IGNhdXNlO1xuICByZXR1cm4gZXJyb3I7XG59XG5cbmZ1bmN0aW9uIGRpYWdub3N0aWMoY2F1c2U6IHVua25vd24pIHtcbiAgdHJ5IHtcbiAgICBpZiAoY2F1c2UgaW5zdGFuY2VvZiBLYXNwZXJFcnJvcikge1xuICAgICAgaWYgKE9iamVjdC5pc0V4dGVuc2libGUoY2F1c2UpKSByZXR1cm4gY2F1c2U7XG4gICAgICBjb25zdCBjb3B5ID0gbmV3IEthc3BlckVycm9yKGNhdXNlLmNvZGUsIGNhdXNlLmFyZ3MpO1xuICAgICAgY29weS5jYXVzZSA9IGNhdXNlO1xuICAgICAgcmV0dXJuIGNvcHk7XG4gICAgfVxuICAgIHJldHVybiBydW50aW1lRXJyb3IoY2F1c2UsIFN0cmluZygoY2F1c2UgYXMgRXJyb3IpPy5tZXNzYWdlID8/IGNhdXNlKSk7XG4gIH0gY2F0Y2gge1xuICAgIHJldHVybiBydW50aW1lRXJyb3IoY2F1c2UpO1xuICB9XG59XG5cbi8vIEZvcm1hdHRpbmcsIG1ldGFkYXRhIGdldHRlcnMgYW5kIGV2ZW4gaW5zdGFuY2VvZiBjYW4gZmFpbCBmb3IgdXNlciB2YWx1ZXMuXG4vLyBLZWVwIHRoZSBvcmlnaW5hbCBjYXVzZSBhbmQgbmV2ZXIgdGhyb3cgYSBkaWFnbm9zdGljIGludG8gdGhlIHdyaXRpbmcgYXBwLlxuZXhwb3J0IGZ1bmN0aW9uIGJpbmRpbmdFcnJvcihjYXVzZTogdW5rbm93biwgaW5zdGFuY2U6IGFueSwgbm9kZTogS05vZGUsIG1vZGU6IHN0cmluZykge1xuICByZXR1cm4gdW50cmFja2VkKCgpID0+IHtcbiAgICBjb25zdCBlcnIgPSBkaWFnbm9zdGljKGNhdXNlKTtcbiAgICB0cnkge1xuICAgICAgaWYgKGVyci5kaXJlY3RpdmUpIHJldHVybiBlcnI7XG5cbiAgICAgIGNvbnN0IHNvdXJjZSA9IGluc3RhbmNlPy5jb25zdHJ1Y3Rvcj8uJHNvdXJjZTtcbiAgICAgIGVyci5jb21wb25lbnQgPSBpbnN0YW5jZT8uY29uc3RydWN0b3I/Lm5hbWU7XG4gICAgICBlcnIuZmlsZSA9IHNvdXJjZT8uZmlsZTtcbiAgICAgIGVyci5saW5lID0gKHNvdXJjZT8ub2Zmc2V0ID8/IDApICsgbm9kZS5saW5lO1xuICAgICAgZXJyLmRpcmVjdGl2ZSA9IG5vZGUudHlwZSA9PT0gXCJhdHRyaWJ1dGVcIiA/IChub2RlIGFzIEF0dHJpYnV0ZSkubmFtZSA6IFwie3sgfX1cIjtcbiAgICAgIGVyci5tZXNzYWdlICs9IGBcXG4gIGF0ICR7ZXJyLmZpbGUgPz8gZXJyLmNvbXBvbmVudCA/PyBcInRlbXBsYXRlXCJ9OiR7ZXJyLmxpbmV9ICgke2Vyci5kaXJlY3RpdmV9KWA7XG5cbiAgICAgIGNvbnN0IG5hbWUgPSBlcnIuY29kZSA9PT0gS0Vycm9yQ29kZS5OT1RfQV9GVU5DVElPTiAmJiBlcnIuYXJncy5uYW1lO1xuICAgICAgaWYgKHR5cGVvZiBuYW1lID09PSBcInN0cmluZ1wiICYmIG5hbWUgJiYgaW5zdGFuY2UgJiYgbW9kZSA9PT0gXCJkZXZlbG9wbWVudFwiKSB7XG4gICAgICAgIC8vIFN1Z2dlc3QgYSBtZXRob2Qgb25lIGluc2VydGlvbiwgZGVsZXRpb24gb3Igc3Vic3RpdHV0aW9uIGF3YXkuXG4gICAgICAgIGNvbnN0IHNpbWlsYXIgPSBPYmplY3Qua2V5cyhpbnN0YW5jZSkuZmluZChrZXkgPT4ge1xuICAgICAgICAgIGlmIChrZXkgPT09IG5hbWUgfHwgTWF0aC5hYnMoa2V5Lmxlbmd0aCAtIG5hbWUubGVuZ3RoKSA+IDEgfHxcbiAgICAgICAgICAgICAgdHlwZW9mIE9iamVjdC5nZXRPd25Qcm9wZXJ0eURlc2NyaXB0b3IoaW5zdGFuY2UsIGtleSk/LnZhbHVlICE9PSBcImZ1bmN0aW9uXCIpIHJldHVybiBmYWxzZTtcbiAgICAgICAgICBsZXQgaSA9IDA7XG4gICAgICAgICAgd2hpbGUgKGtleVtpXSA9PT0gbmFtZVtpXSkgaSsrO1xuICAgICAgICAgIHJldHVybiBrZXkuc2xpY2UoaSArIE51bWJlcihrZXkubGVuZ3RoID49IG5hbWUubGVuZ3RoKSkgPT09IG5hbWUuc2xpY2UoaSArIE51bWJlcihuYW1lLmxlbmd0aCA+PSBrZXkubGVuZ3RoKSk7XG4gICAgICAgIH0pO1xuICAgICAgICBlcnIuaGludCA9IHNpbWlsYXIgPyBgRGlkIHlvdSBtZWFuIFwiJHtzaW1pbGFyfVwiP2AgOiBcIkNoZWNrIHRoZSBtZXRob2QgbmFtZSBhbmQgdGVtcGxhdGUgaW1wb3J0cy5cIjtcbiAgICAgICAgZXJyLm1lc3NhZ2UgKz0gXCJcXG4gIFwiICsgZXJyLmhpbnQ7XG4gICAgICB9XG4gICAgICByZXR1cm4gZXJyO1xuICAgIH0gY2F0Y2gge1xuICAgICAgcmV0dXJuIHJ1bnRpbWVFcnJvcihjYXVzZSk7XG4gICAgfVxuICB9KTtcbn1cblxuZXhwb3J0IGZ1bmN0aW9uIGVsZW1lbnRFcnJvcihjYXVzZTogdW5rbm93biwgdGFnOiBzdHJpbmcpIHtcbiAgdHJ5IHsgcmV0dXJuIGRpYWdub3N0aWMoY2F1c2UpLndpdGhUYWcodGFnKTsgfVxuICBjYXRjaCB7IHJldHVybiBydW50aW1lRXJyb3IoY2F1c2UpLndpdGhUYWcodGFnKTsgfVxufVxuIiwiaW1wb3J0IHsgYWJvcnRPd25lciB9IGZyb20gXCIuL2Fib3J0XCI7XG5pbXBvcnQgeyByZWZyZXNoQ29tcG9uZW50LCB0eXBlIENvbXBvbmVudCB9IGZyb20gXCIuL2NvbXBvbmVudFwiO1xuaW1wb3J0IHR5cGUgeyBCb3VuZGFyeSB9IGZyb20gXCIuL2JvdW5kYXJ5XCI7XG5pbXBvcnQgeyBvYnNlcnZlUmVzdWx0LCBoYW5kbGVFcnJvciB9IGZyb20gXCIuL2Vycm9yLWhhbmRsZXJcIjtcblxudHlwZSBCaW5kaW5nID0gKCgpID0+IHZvaWQpICYgeyBydW4/OiAoKSA9PiB2b2lkIH07XG5leHBvcnQgaW50ZXJmYWNlIEJvdW5kTm9kZSBleHRlbmRzIE5vZGUge1xuICAka2FzcGVyRWZmZWN0cz86IEJpbmRpbmdbXSB8IG51bGw7XG4gICRrYXNwZXJSZWZyZXNoPzogKCkgPT4gdm9pZDtcbiAgJGthc3BlckVuZD86IENvbW1lbnQ7XG4gICRrYXNwZXJJbnN0YW5jZT86IENvbXBvbmVudDtcbn1cblxuZXhwb3J0IGZ1bmN0aW9uIHRyYWNrRWZmZWN0KG5vZGU6IEJvdW5kTm9kZSwgc3RvcDogQmluZGluZykge1xuICAvLyBJbml0aWFsIGV2YWx1YXRpb24gY2FuIHN5bmNocm9ub3VzbHkgcmVwbGFjZSB0aGUgY29udGFpbmluZyBhcHAuXG4gIGlmIChub2RlLiRrYXNwZXJFZmZlY3RzID09PSBudWxsKSByZXR1cm4gc3RvcCgpO1xuICAobm9kZS4ka2FzcGVyRWZmZWN0cyA/Pz0gW10pLnB1c2goc3RvcCk7XG59XG5cbmV4cG9ydCBmdW5jdGlvbiB0cmFja0JvdW5kYXJ5KGJvdW5kYXJ5OiBCb3VuZGFyeSwgc2V0dXA6ICgpID0+IEJpbmRpbmcpIHtcbiAgLy8gQSBjaGlsZCBtb3VudCBjYW4gc3luY2hyb25vdXNseSB0ZWFyIGRvd24gdGhlIGxpc3QgYmVmb3JlIHNldHVwIHJldHVybnMuXG4gIGNvbnN0IHN0YXJ0OiBCb3VuZE5vZGUgPSBib3VuZGFyeS5zdGFydDtcbiAgbGV0IHN0b3A6IEJpbmRpbmcgfCB1bmRlZmluZWQgPSB1bmRlZmluZWQ7XG4gIHRyYWNrRWZmZWN0KHN0YXJ0LCAoKSA9PiB7XG4gICAgYm91bmRhcnkuZGlzcG9zZWQgPSB0cnVlO1xuICAgIHN0b3A/LigpO1xuICB9KTtcbiAgc3RvcCA9IHNldHVwKCk7XG4gIGlmIChib3VuZGFyeS5kaXNwb3NlZCkgcmV0dXJuIHN0b3AoKTtcbiAgc3RhcnQuJGthc3BlclJlZnJlc2ggPSBzdG9wLnJ1bjtcbiAgc3RhcnQuJGthc3BlckVuZCA9IGJvdW5kYXJ5LmVuZDtcbn1cblxuZXhwb3J0IGZ1bmN0aW9uIHJlZnJlc2hOb2RlKG5vZGU6IEJvdW5kTm9kZSkge1xuICBpZiAobm9kZS4ka2FzcGVySW5zdGFuY2UgJiYgbm9kZS4ka2FzcGVyUmVmcmVzaCkge1xuICAgIHJlZnJlc2hDb21wb25lbnQobm9kZS4ka2FzcGVySW5zdGFuY2UsICgpID0+IHJlZnJlc2hCaW5kaW5ncyhub2RlKSk7XG4gIH0gZWxzZSByZWZyZXNoQmluZGluZ3Mobm9kZSk7XG59XG5cbmZ1bmN0aW9uIHJlZnJlc2hCaW5kaW5ncyhub2RlOiBCb3VuZE5vZGUpIHtcbiAgbm9kZS4ka2FzcGVyUmVmcmVzaD8uKCk7XG4gIG5vZGUuJGthc3BlckVmZmVjdHM/LmZvckVhY2goc3RvcCA9PiBzdG9wLnJ1bj8uKCkpO1xuICBpZiAobm9kZS5maXJzdENoaWxkKSByZWZyZXNoQ2hpbGRyZW4obm9kZS5maXJzdENoaWxkKTtcbn1cblxuZXhwb3J0IGZ1bmN0aW9uIHJlZnJlc2hDaGlsZHJlbihjaGlsZDogQm91bmROb2RlIHwgbnVsbCwgZW5kPzogTm9kZSkge1xuICB3aGlsZSAoY2hpbGQgJiYgY2hpbGQgIT09IGVuZCkge1xuICAgIC8vIFRoZSBzdHJ1Y3R1cmFsIGVmZmVjdCByZWZyZXNoZXMgaXRzIG93biByYW5nZS4gVmlzaXRpbmcgaXQgaGVyZSB0b29cbiAgICAvLyB3b3VsZCBydW4gYmluZGluZ3Mgd2l0aCBzdGFsZSBsb29wIHZhcmlhYmxlcyBiZWZvcmUgcmVjb25jaWxpYXRpb24uXG4gICAgY29uc3QgbmV4dCA9IChjaGlsZC4ka2FzcGVyRW5kID8/IGNoaWxkKS5uZXh0U2libGluZztcbiAgICByZWZyZXNoTm9kZShjaGlsZCk7XG4gICAgY2hpbGQgPSBuZXh0O1xuICB9XG59XG5cbmV4cG9ydCBmdW5jdGlvbiBkZXN0cm95SW5zdGFuY2Uobm9kZTogQm91bmROb2RlKSB7XG4gIGNvbnN0IGluc3RhbmNlID0gbm9kZS4ka2FzcGVySW5zdGFuY2U7XG4gIGlmICghaW5zdGFuY2UpIHJldHVybjtcbiAgZGVsZXRlIG5vZGUuJGthc3Blckluc3RhbmNlO1xuICBpbnN0YW5jZS4kcmVuZGVyID0gdW5kZWZpbmVkO1xuICB0cnkge1xuICAgIG9ic2VydmVSZXN1bHQoaW5zdGFuY2Uub25EZXN0cm95Py4oKSwgaW5zdGFuY2UpO1xuICB9IGNhdGNoIChlcnJvcikge1xuICAgIGhhbmRsZUVycm9yKGVycm9yLCBcInJlbmRlclwiLCBpbnN0YW5jZSk7XG4gIH0gZmluYWxseSB7XG4gICAgYWJvcnRPd25lcihpbnN0YW5jZS4kYWJvcnRDb250cm9sbGVyKTtcbiAgfVxufVxuXG4vLyBOYW1lZCBmb3JtIGNvbnRyb2xzIGNhbiBzaGFkb3cgbWV0aG9kcyBvbiB0aGVpciBwYXJlbnQuXG5leHBvcnQgZnVuY3Rpb24gZGV0YWNoKG5vZGU6IE5vZGUpIHtcbiAgY29uc3QgcGFyZW50ID0gbm9kZS5wYXJlbnROb2RlO1xuICBpZiAocGFyZW50KSBOb2RlLnByb3RvdHlwZS5yZW1vdmVDaGlsZC5jYWxsKHBhcmVudCwgbm9kZSk7XG59XG5cbmV4cG9ydCBmdW5jdGlvbiByZW1vdmVOb2RlKG5vZGU6IE5vZGUpIHtcbiAgZGVzdHJveU5vZGUobm9kZSk7XG4gIGRldGFjaChub2RlKTtcbn1cblxuZXhwb3J0IGZ1bmN0aW9uIGRlc3Ryb3lOb2RlKG5vZGU6IEJvdW5kTm9kZSkge1xuICBjb25zdCBlZmZlY3RzID0gbm9kZS4ka2FzcGVyRWZmZWN0cztcbiAgaWYgKGVmZmVjdHMgPT09IG51bGwpIHJldHVybjtcbiAgbm9kZS4ka2FzcGVyRWZmZWN0cyA9IG51bGw7XG4gIC8vIEhvb2tzIG1heSByZW1vdmUgdGhlaXIgb3duIGhvc3Qgb3Igc2libGluZ3MgZnJvbSBhIGxpdmUgTm9kZUxpc3QuXG4gIGNvbnN0IGNoaWxkcmVuID0gbm9kZS5maXJzdENoaWxkICYmIEFycmF5LmZyb20obm9kZS5jaGlsZE5vZGVzKTtcbiAgZGVzdHJveUluc3RhbmNlKG5vZGUpO1xuICBpZiAoZWZmZWN0cykgZm9yIChjb25zdCBzdG9wIG9mIGVmZmVjdHMpIHN0b3AoKTtcbiAgaWYgKG5vZGUuJGthc3BlclJlZnJlc2gpIGRlbGV0ZSBub2RlLiRrYXNwZXJSZWZyZXNoO1xuICBpZiAobm9kZS4ka2FzcGVyRW5kKSBkZWxldGUgbm9kZS4ka2FzcGVyRW5kO1xuICAvLyBWOCBjYW4gcmV0YWluIGEgZm9yRWFjaCByZWNlaXZlciBpbiB0aGUgc3RhY2sgb2YgYW4gYWJvcnQgcmVhc29uLlxuICBpZiAoY2hpbGRyZW4pIGZvciAoY29uc3QgY2hpbGQgb2YgY2hpbGRyZW4pIGRlc3Ryb3lOb2RlKGNoaWxkKTtcbn1cbiIsImltcG9ydCB7IENvbXBvbmVudCwgQ29tcG9uZW50Q2xhc3MgfSBmcm9tIFwiLi9jb21wb25lbnRcIjtcbmltcG9ydCB7IGhhbmRsZUVycm9yIH0gZnJvbSBcIi4vZXJyb3ItaGFuZGxlclwiO1xuaW1wb3J0ICogYXMgS0Vycm9yQ29kZSBmcm9tIFwiLi90eXBlcy9jb2Rlc1wiO1xuaW1wb3J0IHsgS2FzcGVyRXJyb3IgfSBmcm9tIFwiLi90eXBlcy9lcnJvclwiO1xuaW1wb3J0IHR5cGUgeyBLTm9kZSwgRWxlbWVudCwgQXR0cmlidXRlIH0gZnJvbSBcIi4vdHlwZXMvbm9kZXNcIjtcblxudHlwZSBHdWFyZCA9ICgpID0+IFByb21pc2U8Ym9vbGVhbj47XG5cbmV4cG9ydCBpbnRlcmZhY2UgUm91dGVDb25maWcge1xuICBwYXRoOiBzdHJpbmc7XG4gIGNvbXBvbmVudDogQ29tcG9uZW50Q2xhc3M7XG4gIGd1YXJkPzogR3VhcmQ7XG4gIHBhcmVudEd1YXJkcz86IHJlYWRvbmx5IEd1YXJkW107XG59XG5cbmV4cG9ydCBmdW5jdGlvbiB0ZW1wbGF0ZVJvdXRlcyhjaGlsZHJlbjogS05vZGVbXSwgcmVzb2x2ZTogKHNvdXJjZTogc3RyaW5nKSA9PiBhbnksIHBhcmVudHM6IEd1YXJkW10gPSBbXSk6IFJvdXRlQ29uZmlnW10ge1xuICBjb25zdCByb3V0ZXM6IFJvdXRlQ29uZmlnW10gPSBbXTtcbiAgY29uc3QgZ3VhcmRGb3IgPSAoYXR0cjogQXR0cmlidXRlKTogR3VhcmQgPT4ge1xuICAgIGNvbnN0IGd1YXJkID0gcmVzb2x2ZShhdHRyLnZhbHVlKTtcbiAgICBpZiAodHlwZW9mIGd1YXJkICE9PSBcImZ1bmN0aW9uXCIpIHtcbiAgICAgIHRocm93IG5ldyBLYXNwZXJFcnJvcihLRXJyb3JDb2RlLlJVTlRJTUVfRVJST1IsIHsgbWVzc2FnZTogYEV4cGVjdGVkIGEgZnVuY3Rpb24gZm9yICR7YXR0ci5uYW1lfT1cIiR7YXR0ci52YWx1ZX1cImAgfSk7XG4gICAgfVxuICAgIHJldHVybiBndWFyZDtcbiAgfTtcbiAgZm9yIChjb25zdCBjaGlsZCBvZiBjaGlsZHJlbikge1xuICAgIGlmIChjaGlsZC50eXBlICE9PSBcImVsZW1lbnRcIikgY29udGludWU7XG4gICAgY29uc3Qgbm9kZSA9IGNoaWxkIGFzIEVsZW1lbnQ7XG4gICAgY29uc3QgYXR0ciA9IChuYW1lOiBzdHJpbmcpID0+IChub2RlLmF0dHJpYnV0ZXMgYXMgQXR0cmlidXRlW10pLmZpbmQoYSA9PiBhLm5hbWUgPT09IG5hbWUpO1xuICAgIGlmIChub2RlLm5hbWUgPT09IFwiZ3VhcmRcIikge1xuICAgICAgY29uc3QgY2hlY2sgPSBhdHRyKFwiQGNoZWNrXCIpO1xuICAgICAgaWYgKCFjaGVjaykgdGhyb3cgbmV3IEthc3BlckVycm9yKEtFcnJvckNvZGUuTUlTU0lOR19SRVFVSVJFRF9BVFRSLCB7IG1lc3NhZ2U6IFwiPGd1YXJkPiByZXF1aXJlcyBAY2hlY2sgYXR0cmlidXRlLlwiIH0pO1xuICAgICAgcm91dGVzLnB1c2goLi4udGVtcGxhdGVSb3V0ZXMobm9kZS5jaGlsZHJlbiwgcmVzb2x2ZSwgWy4uLnBhcmVudHMsIGd1YXJkRm9yKGNoZWNrKV0pKTtcbiAgICB9IGVsc2UgaWYgKG5vZGUubmFtZSA9PT0gXCJyb3V0ZVwiKSB7XG4gICAgICBjb25zdCBwYXRoID0gYXR0cihcIkBwYXRoXCIpLCBjb21wb25lbnQgPSBhdHRyKFwiQGNvbXBvbmVudFwiKSwgZ3VhcmQgPSBhdHRyKFwiQGd1YXJkXCIpO1xuICAgICAgaWYgKCFwYXRoIHx8ICFjb21wb25lbnQpIHRocm93IG5ldyBLYXNwZXJFcnJvcihLRXJyb3JDb2RlLk1JU1NJTkdfUkVRVUlSRURfQVRUUiwgeyBtZXNzYWdlOiBcIjxyb3V0ZT4gcmVxdWlyZXMgQHBhdGggYW5kIEBjb21wb25lbnQgYXR0cmlidXRlcy5cIiB9KTtcbiAgICAgIHJvdXRlcy5wdXNoKHtcbiAgICAgICAgcGF0aDogcGF0aC52YWx1ZSwgY29tcG9uZW50OiByZXNvbHZlKGNvbXBvbmVudC52YWx1ZSksXG4gICAgICAgIHBhcmVudEd1YXJkczogZ3VhcmQgPyBwYXJlbnRzIDogcGFyZW50cy5zbGljZSgwLCAtMSksXG4gICAgICAgIGd1YXJkOiBndWFyZCA/IGd1YXJkRm9yKGd1YXJkKSA6IHBhcmVudHNbcGFyZW50cy5sZW5ndGggLSAxXSxcbiAgICAgIH0pO1xuICAgIH1cbiAgfVxuICByZXR1cm4gcm91dGVzO1xufVxuXG5leHBvcnQgZnVuY3Rpb24gbmF2aWdhdGUocGF0aDogc3RyaW5nKTogdm9pZCB7XG4gIGhpc3RvcnkucHVzaFN0YXRlKG51bGwsIFwiXCIsIHBhdGgpO1xuICB3aW5kb3cuZGlzcGF0Y2hFdmVudChuZXcgUG9wU3RhdGVFdmVudChcInBvcHN0YXRlXCIpKTtcbn1cblxuZnVuY3Rpb24gc2VnbWVudHMocGF0aDogc3RyaW5nKSB7XG4gIHJldHVybiBwYXRoLnNwbGl0KFwiL1wiKS5maWx0ZXIoQm9vbGVhbik7XG59XG5cbmV4cG9ydCBmdW5jdGlvbiBtYXRjaFBhdGgocGF0dGVybjogc3RyaW5nLCBwYXRobmFtZTogc3RyaW5nKTogUmVjb3JkPHN0cmluZywgc3RyaW5nPiB8IG51bGwge1xuICBpZiAocGF0dGVybiA9PT0gXCIqXCIpIHJldHVybiB7fTtcbiAgY29uc3QgcGF0dGVyblBhcnRzID0gc2VnbWVudHMocGF0dGVybik7XG4gIGNvbnN0IHBhdGhQYXJ0cyA9IHNlZ21lbnRzKHBhdGhuYW1lKTtcbiAgaWYgKHBhdHRlcm5QYXJ0cy5sZW5ndGggIT09IHBhdGhQYXJ0cy5sZW5ndGgpIHJldHVybiBudWxsO1xuICBjb25zdCBwYXJhbXM6IFJlY29yZDxzdHJpbmcsIHN0cmluZz4gPSB7fTtcbiAgZm9yIChsZXQgaSA9IDA7IGkgPCBwYXR0ZXJuUGFydHMubGVuZ3RoOyBpKyspIHtcbiAgICBjb25zdCBwYXJ0ID0gcGF0dGVyblBhcnRzW2ldO1xuICAgIGlmIChwYXJ0WzBdID09PSBcIjpcIikgcGFyYW1zW3BhcnQuc2xpY2UoMSldID0gcGF0aFBhcnRzW2ldO1xuICAgIGVsc2UgaWYgKHBhcnQgIT09IHBhdGhQYXJ0c1tpXSkgcmV0dXJuIG51bGw7XG4gIH1cbiAgcmV0dXJuIHBhcmFtcztcbn1cblxuLy8gU3RhbGxlZCBndWFyZHMgbWF5IG91dGxpdmUgdGhlIHJvdXRlci4gT25seSB0aGlzIGRldGFjaGVkIHZpc2l0IHNob3VsZFxuLy8gcmVtYWluIHJlYWNoYWJsZSBmcm9tIGEgZ3VhcmQncyBwcm9taXNlIGFmdGVyIGNhbmNlbGxhdGlvbi5cbmNsYXNzIFZpc2l0IHtcbiAgcHJpdmF0ZSByb3V0ZT86IFJvdXRlQ29uZmlnO1xuICBwcml2YXRlIHBhcmVudHM/OiByZWFkb25seSBHdWFyZFtdO1xuXG4gIGNvbnN0cnVjdG9yKHByaXZhdGUgcm91dGVyOiBSb3V0ZXIsIHByaXZhdGUgcm91dGVzOiBSb3V0ZUNvbmZpZ1tdKSB7fVxuXG4gIGNhbmNlbCgpIHtcbiAgICB0aGlzLnJvdXRlciA9IHRoaXMucm91dGVzID0gdGhpcy5yb3V0ZSA9IHRoaXMucGFyZW50cyA9IHVuZGVmaW5lZDtcbiAgfVxuXG4gIGFzeW5jIGZvbGxvdygpIHtcbiAgICBjb25zdCBjdXJyZW50ID0gKCkgPT4gISF0aGlzLnJvdXRlciAmJiAhdGhpcy5yb3V0ZXIuJGFib3J0Q29udHJvbGxlci5zaWduYWwuYWJvcnRlZDtcbiAgICB0cnkge1xuICAgICAgY29uc3QgcGF0aG5hbWUgPSB3aW5kb3cubG9jYXRpb24ucGF0aG5hbWU7XG4gICAgICBsZXQgcGFyYW1zOiBSZWNvcmQ8c3RyaW5nLCBzdHJpbmc+O1xuICAgICAgdGhpcy5yb3V0ZSA9IHRoaXMucm91dGVzLmZpbmQocm91dGUgPT4gKHBhcmFtcyA9IG1hdGNoUGF0aChyb3V0ZS5wYXRoLCBwYXRobmFtZSkpKTtcbiAgICAgIGlmICghdGhpcy5yb3V0ZSB8fCAhY3VycmVudCgpKSByZXR1cm47XG4gICAgICB0aGlzLnBhcmVudHMgPSB0aGlzLnJvdXRlLnBhcmVudEd1YXJkcztcbiAgICAgIGlmICghY3VycmVudCgpKSByZXR1cm47XG4gICAgICBmb3IgKGxldCBpID0gMDsgaSA8ICh0aGlzLnBhcmVudHM/Lmxlbmd0aCA/PyAwKTsgaSsrKSB7XG4gICAgICAgIC8vIEtlZXAgdGhlIGd1YXJkIGl0c2VsZiBvdXQgb2YgdGhlIHN1c3BlbmRlZCBmcmFtZSwgdG9vLlxuICAgICAgICBpZiAoIWF3YWl0IFJlZmxlY3QuYXBwbHkodGhpcy5wYXJlbnRzW2ldLCB1bmRlZmluZWQsIFtdKSB8fCAhY3VycmVudCgpKSByZXR1cm47XG4gICAgICB9XG4gICAgICBpZiAodGhpcy5yb3V0ZT8uZ3VhcmQgJiYgIWF3YWl0IHRoaXMucm91dGUuZ3VhcmQoKSkgcmV0dXJuO1xuICAgICAgaWYgKGN1cnJlbnQoKSAmJiB0aGlzLnJvdXRlci5yZWYpIHtcbiAgICAgICAgdGhpcy5yb3V0ZXIudHJhbnNwaWxlcj8ubW91bnRDb21wb25lbnQodGhpcy5yb3V0ZS5jb21wb25lbnQsIHRoaXMucm91dGVyLnJlZiBhcyBIVE1MRWxlbWVudCwgcGFyYW1zLCBjdXJyZW50KTtcbiAgICAgIH1cbiAgICB9IGNhdGNoIChlcnJvcikge1xuICAgICAgaWYgKGN1cnJlbnQoKSkgaGFuZGxlRXJyb3IoZXJyb3IsIFwicmVuZGVyXCIsIHRoaXMucm91dGVyKTtcbiAgICB9IGZpbmFsbHkgeyB0aGlzLmNhbmNlbCgpOyB9XG4gIH1cbn1cblxuZXhwb3J0IGNsYXNzIFJvdXRlciBleHRlbmRzIENvbXBvbmVudCB7XG4gIHByaXZhdGUgbmF2aWdhdGlvbj86IFZpc2l0O1xuICBwcml2YXRlIHJvdXRlczogUm91dGVDb25maWdbXSA9IFtdO1xuXG4gIHNldFJvdXRlcyhyb3V0ZXM6IFJvdXRlQ29uZmlnW10pOiB2b2lkIHtcbiAgICB0aGlzLnJvdXRlcyA9IHJvdXRlcztcbiAgfVxuXG4gIG9uTW91bnQoKTogdm9pZCB7XG4gICAgY29uc3QgeyBzaWduYWwgfSA9IHRoaXMuJGFib3J0Q29udHJvbGxlcjtcbiAgICBpZiAoc2lnbmFsLmFib3J0ZWQpIHJldHVybjtcbiAgICBjb25zdCBjYW5jZWwgPSAoKSA9PiB0aGlzLm5hdmlnYXRpb24/LmNhbmNlbCgpO1xuICAgIGNvbnN0IGdvID0gKCkgPT4ge1xuICAgICAgY2FuY2VsKCk7XG4gICAgICAvLyBDbGFpbSB0aGUgdmlzaXQgYmVmb3JlIGFueSByb3V0ZSBnZXR0ZXIgY2FuIHJlZGlyZWN0LlxuICAgICAgdGhpcy5uYXZpZ2F0aW9uID0gbmV3IFZpc2l0KHRoaXMsIHRoaXMucm91dGVzKTtcbiAgICAgIHZvaWQgdGhpcy5uYXZpZ2F0aW9uLmZvbGxvdygpO1xuICAgIH07XG4gICAgd2luZG93LmFkZEV2ZW50TGlzdGVuZXIoXCJwb3BzdGF0ZVwiLCBnbywgeyBzaWduYWw6IHNpZ25hbCB9KTtcbiAgICBzaWduYWwuYWRkRXZlbnRMaXN0ZW5lcihcImFib3J0XCIsIGNhbmNlbCwgeyBvbmNlOiB0cnVlIH0pO1xuICAgIGdvKCk7XG4gIH1cblxuICBvbkRlc3Ryb3koKSB7XG4gICAgdGhpcy5uYXZpZ2F0aW9uPy5jYW5jZWwoKTtcbiAgfVxufVxuIiwiaW1wb3J0IHsgdHJhY2tFZmZlY3QgfSBmcm9tIFwiLi9kb20tbGlmZWN5Y2xlXCI7XG5cbi8vIExpdGVyYWwga2V5IG1hdGNoaW5nIGFscmVhZHkgY292ZXJzIGFsaWFzZXMgc3VjaCBhcyBVcCBhbmQgRXNjLlxuY29uc3QgS0VZX01BUDogUmVjb3JkPHN0cmluZywgc3RyaW5nW10+ID0ge1xuICBlc2M6IFtcIkVzY2FwZVwiXSwgZXNjYXBlOiBbXCJFc2NcIl0sIHNwYWNlOiBbXCIgXCIsIFwiU3BhY2ViYXJcIl0sXG4gIHVwOiBbXCJBcnJvd1VwXCJdLCBkb3duOiBbXCJBcnJvd0Rvd25cIl0sIGxlZnQ6IFtcIkFycm93TGVmdFwiXSwgcmlnaHQ6IFtcIkFycm93UmlnaHRcIl0sXG4gIGRlbDogW1wiRGVsZXRlXCJdLCBkZWxldGU6IFtcIkRlbFwiXSwgaW5zOiBbXCJJbnNlcnRcIl0sXG4gIGRvdDogW1wiLlwiXSwgY29tbWE6IFtcIixcIl0sIHNsYXNoOiBbXCIvXCJdLCBiYWNrc2xhc2g6IFtcIlxcXFxcIl0sXG4gIHBsdXM6IFtcIitcIl0sIG1pbnVzOiBbXCItXCJdLCBlcXVhbDogW1wiPVwiXSxcbn07XG5cbmNvbnN0IGNvbnRyb2xzID0gW1wicHJldmVudFwiLCBcInN0b3BcIiwgXCJvbmNlXCIsIFwicGFzc2l2ZVwiLCBcImNhcHR1cmVcIiwgXCJjdHJsXCIsIFwic2hpZnRcIiwgXCJhbHRcIiwgXCJtZXRhXCJdO1xuXG5leHBvcnQgZnVuY3Rpb24gYmluZEV2ZW50KFxuICBlbGVtZW50OiBOb2RlLFxuICBkaXJlY3RpdmU6IHN0cmluZyxcbiAgc2lnbmFsOiBBYm9ydFNpZ25hbCB8IHVuZGVmaW5lZCxcbiAgZGlzcGF0Y2g6IChldmVudDogRXZlbnQpID0+IHZvaWRcbikge1xuICBjb25zdCBbbmFtZSwgLi4uZmxhZ3NdID0gZGlyZWN0aXZlLnNsaWNlKDQpLnNwbGl0KFwiLlwiKTtcbiAgY29uc3QgbW9kaWZpZXJzID0gZmxhZ3MubWFwKG0gPT4gbS50b0xvd2VyQ2FzZSgpKTtcbiAgY29uc3QgY2FwdHVyZSA9IG1vZGlmaWVycy5pbmNsdWRlcyhcImNhcHR1cmVcIik7XG4gIGNvbnN0IGtleXMgPSBtb2RpZmllcnMuZmlsdGVyKG0gPT4gIWNvbnRyb2xzLmluY2x1ZGVzKG0pKTtcbiAgY29uc3QgcmVtb3ZlID0gKCkgPT4gTm9kZS5wcm90b3R5cGUucmVtb3ZlRXZlbnRMaXN0ZW5lci5jYWxsKGVsZW1lbnQsIG5hbWUsIGxpc3RlbmVyLCBjYXB0dXJlKTtcblxuICBmdW5jdGlvbiBsaXN0ZW5lcihldmVudDogRXZlbnQgJiBQYXJ0aWFsPEtleWJvYXJkRXZlbnQ+KSB7XG4gICAgaWYgKGtleXMubGVuZ3RoICYmICFrZXlzLnNvbWUoa2V5ID0+XG4gICAgICBrZXkgPT09IGV2ZW50LmtleT8udG9Mb3dlckNhc2UoKSB8fCBLRVlfTUFQW2tleV0/LmluY2x1ZGVzPy4oZXZlbnQua2V5KVxuICAgICkpIHJldHVybjtcbiAgICBpZiAobW9kaWZpZXJzLmluY2x1ZGVzKFwiY3RybFwiKSAmJiAhZXZlbnQuY3RybEtleSkgcmV0dXJuO1xuICAgIGlmIChtb2RpZmllcnMuaW5jbHVkZXMoXCJzaGlmdFwiKSAmJiAhZXZlbnQuc2hpZnRLZXkpIHJldHVybjtcbiAgICBpZiAobW9kaWZpZXJzLmluY2x1ZGVzKFwiYWx0XCIpICYmICFldmVudC5hbHRLZXkpIHJldHVybjtcbiAgICBpZiAobW9kaWZpZXJzLmluY2x1ZGVzKFwibWV0YVwiKSAmJiAhZXZlbnQubWV0YUtleSkgcmV0dXJuO1xuXG4gICAgLy8gTmF0aXZlIG9uY2Ugd291bGQgY29uc3VtZSB0aGUgbGlzdGVuZXIgb24gdGhlIGZpcnN0IHVubWF0Y2hlZCBrZXkuXG4gICAgLy8gUmVtb3ZlIGJlZm9yZSBkaXNwYXRjaCBzbyBhIHN5bmNocm9ub3VzIG5lc3RlZCBldmVudCBjYW5ub3QgcmUtZW50ZXIuXG4gICAgaWYgKG1vZGlmaWVycy5pbmNsdWRlcyhcIm9uY2VcIikpIHJlbW92ZSgpO1xuICAgIGlmIChtb2RpZmllcnMuaW5jbHVkZXMoXCJwcmV2ZW50XCIpKSBldmVudC5wcmV2ZW50RGVmYXVsdCgpO1xuICAgIGlmIChtb2RpZmllcnMuaW5jbHVkZXMoXCJzdG9wXCIpKSBldmVudC5zdG9wUHJvcGFnYXRpb24oKTtcbiAgICBkaXNwYXRjaChldmVudCk7XG4gIH1cblxuICBlbGVtZW50LmFkZEV2ZW50TGlzdGVuZXIobmFtZSwgbGlzdGVuZXIsIHtcbiAgICBjYXB0dXJlOiBjYXB0dXJlLFxuICAgIHBhc3NpdmU6IG1vZGlmaWVycy5pbmNsdWRlcyhcInBhc3NpdmVcIiksXG4gICAgc2lnbmFsOiBzaWduYWwsXG4gIH0pO1xuICB0cmFja0VmZmVjdChlbGVtZW50LCByZW1vdmUpO1xufVxuIiwiaW1wb3J0IHR5cGUgeyBDb21wb25lbnQgfSBmcm9tIFwiLi9jb21wb25lbnRcIjtcbmltcG9ydCB7IG9ic2VydmVSZXN1bHQsIGhhbmRsZUVycm9yIH0gZnJvbSBcIi4vZXJyb3ItaGFuZGxlclwiO1xuXG50eXBlIFRhc2sgPSAoKSA9PiB2b2lkO1xuXG50eXBlIFRhc2tzID0gTWFwPG9iamVjdCwgVGFzayB8IG51bGw+O1xuY29uc3QgcXVldWUgPSBuZXcgTWFwPENvbXBvbmVudCwgVGFza3M+KCk7XG5jb25zdCBuZXh0VGlja0NhbGxiYWNrczogVGFza1tdID0gW107XG5leHBvcnQgbGV0IHVwZGF0aW5nOiBDb21wb25lbnQgfCB1bmRlZmluZWQ7XG5sZXQgY3VycmVudFRhc2tzOiBUYXNrcyB8IHVuZGVmaW5lZDtcbmxldCBjb21taXRzOiBNYXA8b2JqZWN0LCBUYXNrPiB8IHVuZGVmaW5lZDtcbmxldCBpc1NjaGVkdWxlZCA9IGZhbHNlO1xuZXhwb3J0IGxldCBzeW5jTW91bnQ6IG9iamVjdCB8IG51bGwgPSBudWxsO1xuXG5mdW5jdGlvbiBydW4oaW5zdGFuY2U6IENvbXBvbmVudCwgdGFzazogVGFzayB8IFwib25DaGFuZ2VzXCIgfCBcIm9uUmVuZGVyXCIpIHtcbiAgdHJ5IHtcbiAgICBvYnNlcnZlUmVzdWx0KHR5cGVvZiB0YXNrID09PSBcImZ1bmN0aW9uXCIgPyB0YXNrKCkgOiBpbnN0YW5jZVt0YXNrXT8uKCksIGluc3RhbmNlKTtcbiAgfSBjYXRjaCAoZXJyb3IpIHtcbiAgICBoYW5kbGVFcnJvcihlcnJvciwgXCJyZW5kZXJcIiwgaW5zdGFuY2UpO1xuICB9XG59XG5cbmZ1bmN0aW9uIGZsdXNoKCkge1xuICAvLyBEZWxldGUgZWFjaCBidWNrZXQgYmVmb3JlIHJ1bm5pbmcgaXQuIEEgaG9vayBtYXkgZW5xdWV1ZSBhbm90aGVyIHVwZGF0ZVxuICAvLyBmb3IgdGhpcyBjb21wb25lbnQsIHdoaWNoIG11c3QgZmluaXNoIGJlZm9yZSBuZXh0VGljayByZXNvbHZlcy5cbiAgY29uc3QgcGFzc2VzID0gbmV3IE1hcDxDb21wb25lbnQsIG51bWJlcj4oKTtcbiAgZm9yIChjb25zdCBbaW5zdGFuY2UsIHRhc2tzXSBvZiBxdWV1ZSkge1xuICAgIHF1ZXVlLmRlbGV0ZShpbnN0YW5jZSk7XG4gICAgY29uc3QgY291bnQgPSAocGFzc2VzLmdldChpbnN0YW5jZSkgPz8gMCkgKyAxO1xuICAgIHBhc3Nlcy5zZXQoaW5zdGFuY2UsIGNvdW50KTtcbiAgICBpZiAoY291bnQgPiAxMDApIHtcbiAgICAgIGlmIChjb3VudCA9PT0gMTAxKSBoYW5kbGVFcnJvcihuZXcgRXJyb3IoXCJSZWN1cnNpdmUgY29tcG9uZW50IHVwZGF0ZSBsaW1pdCBleGNlZWRlZFwiKSwgXCJyZW5kZXJcIiwgaW5zdGFuY2UpO1xuICAgICAgY29udGludWU7XG4gICAgfVxuICAgIHRyeSB7XG4gICAgICBpZiAoaW5zdGFuY2UuJGFib3J0Q29udHJvbGxlcj8uc2lnbmFsLmFib3J0ZWQpIGNvbnRpbnVlO1xuICAgICAgdXBkYXRpbmcgPSBpbnN0YW5jZTtcbiAgICAgIGN1cnJlbnRUYXNrcyA9IHRhc2tzO1xuICAgICAgcnVuKGluc3RhbmNlLCBcIm9uQ2hhbmdlc1wiKTtcbiAgICAgIGZvciAoY29uc3QgW2JpbmRpbmcsIHRhc2tdIG9mIHRhc2tzKSB7XG4gICAgICAgIGlmIChpbnN0YW5jZS4kYWJvcnRDb250cm9sbGVyPy5zaWduYWwuYWJvcnRlZCkgYnJlYWs7XG4gICAgICAgIC8vIEEgbnVsbCBlbnRyeSBtYXJrcyBhIGNvbnN1bWVkIGJpbmRpbmcuIFJlcGxhY2luZyBhbiBleGlzdGluZ1xuICAgICAgICAvLyBNYXAgdmFsdWUgZG9lcyBub3QgY2hhbmdlIGl0ZXJhdGlvbiBvcmRlci5cbiAgICAgICAgdGFza3Muc2V0KGJpbmRpbmcsIG51bGwpO1xuICAgICAgICBydW4oaW5zdGFuY2UsIHRhc2spO1xuICAgICAgfVxuICAgICAgLy8gQSBwcm9wZXJ0eSBzZXR0ZXIgY2FuIHNjaGVkdWxlIGFub3RoZXIgcmVuZGVyLiBUaGUgY3VycmVudCB0YXNrXG4gICAgICAvLyBpdGVyYXRvciBpcyBleGhhdXN0ZWQsIHNvIHNlbmQgYW55IG5ldyB3b3JrIHRvIHRoZSBuZXh0IHBhc3MuXG4gICAgICB1cGRhdGluZyA9IHVuZGVmaW5lZDtcbiAgICAgIGlmIChjb21taXRzKSB7XG4gICAgICAgIGZvciAoY29uc3QgdGFzayBvZiBjb21taXRzLnZhbHVlcygpKSB7XG4gICAgICAgICAgaWYgKGluc3RhbmNlLiRhYm9ydENvbnRyb2xsZXI/LnNpZ25hbC5hYm9ydGVkKSBicmVhaztcbiAgICAgICAgICBydW4oaW5zdGFuY2UsIHRhc2spO1xuICAgICAgICB9XG4gICAgICB9XG4gICAgICBpZiAoIWluc3RhbmNlLiRhYm9ydENvbnRyb2xsZXI/LnNpZ25hbC5hYm9ydGVkKSBydW4oaW5zdGFuY2UsIFwib25SZW5kZXJcIik7XG4gICAgfSBjYXRjaCAoZXJyb3IpIHtcbiAgICAgIC8vIEV2ZW4gYSB0aHJvd2luZyBsaWZlY3ljbGUgcHJvcGVydHkgbXVzdCBub3Qgc3RyYW5kIHRoZSByZXN0IG9mIHRoZSBxdWV1ZS5cbiAgICAgIGhhbmRsZUVycm9yKGVycm9yLCBcInJlbmRlclwiLCBpbnN0YW5jZSk7XG4gICAgfSBmaW5hbGx5IHtcbiAgICAgIGNvbW1pdHMgPSB1bmRlZmluZWQ7XG4gICAgICB1cGRhdGluZyA9IHVuZGVmaW5lZDtcbiAgICAgIGN1cnJlbnRUYXNrcyA9IHVuZGVmaW5lZDtcbiAgICB9XG4gIH1cbiAgaXNTY2hlZHVsZWQgPSBmYWxzZTtcblxuICBmb3IgKGNvbnN0IGNiIG9mIG5leHRUaWNrQ2FsbGJhY2tzLnNwbGljZSgwKSkgcnVuKHVuZGVmaW5lZCwgY2IpO1xufVxuXG5mdW5jdGlvbiBzY2hlZHVsZSgpIHtcbiAgaWYgKGlzU2NoZWR1bGVkKSByZXR1cm47XG4gIGlzU2NoZWR1bGVkID0gdHJ1ZTtcbiAgcXVldWVNaWNyb3Rhc2soZmx1c2gpO1xufVxuXG5leHBvcnQgZnVuY3Rpb24gcXVldWVVcGRhdGUoaW5zdGFuY2U6IENvbXBvbmVudCwgdGFzazogVGFzaywgYmluZGluZz86IG9iamVjdCkge1xuICAvLyBEaXJlY3QgdmlzaXRvciBjYWxscyBtYXkgaGF2ZSBubyBjb21wb25lbnQgdG8gc2NoZWR1bGUuXG4gIGlmIChzeW5jTW91bnQgfHwgIWluc3RhbmNlKSB7XG4gICAgdGFzaygpO1xuICAgIC8vIER1cmluZyBzeW5jIG1vdW50LCB3ZSBkb24ndCBjYWxsIG9uQ2hhbmdlcyBvciBvblJlbmRlciBoZXJlLlxuICAgIC8vIG9uUmVuZGVyIGlzIGNhbGxlZCBtYW51YWxseSBhdCB0aGUgZW5kIG9mIHRyYW5zcGlsZS9ib290c3RyYXAuXG4gICAgcmV0dXJuO1xuICB9XG5cbiAgLy8gTmV3IGJpbmRpbmdzIGNyZWF0ZWQgYnkgYSBzdHJ1Y3R1cmFsIGRpcmVjdGl2ZSBiZWxvbmcgdG8gaXRzIHJlbmRlci5cbiAgaWYgKGJpbmRpbmcgJiYgY3VycmVudFRhc2tzICYmIHVwZGF0aW5nID09PSBpbnN0YW5jZSAmJiBjdXJyZW50VGFza3MuZ2V0KGJpbmRpbmcpICE9PSBudWxsKSB7XG4gICAgY3VycmVudFRhc2tzLnNldChiaW5kaW5nLCB0YXNrKTtcbiAgICByZXR1cm47XG4gIH1cbiAgbGV0IHBlbmRpbmcgPSBxdWV1ZS5nZXQoaW5zdGFuY2UpO1xuICBpZiAoIXBlbmRpbmcpIHF1ZXVlLnNldChpbnN0YW5jZSwgcGVuZGluZyA9IG5ldyBNYXAoKSk7XG4gIHBlbmRpbmcuc2V0KGJpbmRpbmcgPz8ge30sIHRhc2spO1xuXG4gIHNjaGVkdWxlKCk7XG59XG5cbi8vIERPTSB3cml0ZXMgdGhhdCBkZXBlbmQgb24gdGhlIGZpbmFsIGNoaWxkIGxpc3QgKHN1Y2ggYXMgc2VsZWN0aW9uKVxuLy8gbXVzdCBmaW5pc2ggYmVmb3JlIG9uUmVuZGVyLCBldmVuIHdoZW4gb3B0aW9uIHVwZGF0ZXMgZW5xdWV1ZSBtb3JlIHdvcmsuXG5leHBvcnQgZnVuY3Rpb24gcXVldWVDb21taXQoaW5zdGFuY2U6IENvbXBvbmVudCwga2V5OiBvYmplY3QsIHRhc2s6IFRhc2spIHtcbiAgaWYgKHN5bmNNb3VudCkgdGFzaygpO1xuICBlbHNlIGlmICh1cGRhdGluZyA9PT0gaW5zdGFuY2UpIChjb21taXRzID8/PSBuZXcgTWFwKCkpLnNldChrZXksIHRhc2spO1xuICBlbHNlIHF1ZXVlVXBkYXRlKGluc3RhbmNlLCAoKSA9PiBxdWV1ZUNvbW1pdChpbnN0YW5jZSwga2V5LCB0YXNrKSwga2V5KTtcbn1cblxuZXhwb3J0IGZ1bmN0aW9uIGlzUGVuZGluZyhpbnN0YW5jZTogQ29tcG9uZW50LCBiaW5kaW5nOiBvYmplY3QpIHtcbiAgLy8gQ29uc3VsdCB0aGUgYWN0dWFsIHF1ZXVlcyBzbyBkcm9wcGVkIHdvcmsgY2Fubm90IGJsb2NrIGZ1dHVyZSByZW5kZXJzLlxuICByZXR1cm4gISEoY3VycmVudFRhc2tzPy5nZXQoYmluZGluZykgfHwgcXVldWUuZ2V0KGluc3RhbmNlKT8uaGFzKGJpbmRpbmcpKTtcbn1cblxuLy8gTmVzdGVkIGNvbXBvbmVudHMgc2hhcmUgdGhlIGluaXRpYWwgc3luY2hyb25vdXMgcmVuZGVyLiBBIG51bGwgbW91bnRcbi8vIHJlc3RvcmVzIG5vcm1hbCBzY2hlZHVsaW5nIGZvciBlZmZlY3RzIGNyZWF0ZWQgb3V0c2lkZSB0aGF0IHJlbmRlci5cbmV4cG9ydCBmdW5jdGlvbiBpbk1vdW50KGZuOiAoKSA9PiB2b2lkLCBtb3VudDogb2JqZWN0IHwgbnVsbCA9IHt9KSB7XG4gIGNvbnN0IHByZXYgPSBzeW5jTW91bnQ7XG4gIHN5bmNNb3VudCA9IG1vdW50O1xuICB0cnkgeyBmbigpOyB9IGZpbmFsbHkgeyBzeW5jTW91bnQgPSBwcmV2OyB9XG59XG5cbi8qKlxuICogUmV0dXJucyBhIHByb21pc2UgdGhhdCByZXNvbHZlcyBhZnRlciB0aGUgbmV4dCBmcmFtZXdvcmsgdXBkYXRlIGN5Y2xlLlxuICovXG5leHBvcnQgZnVuY3Rpb24gbmV4dFRpY2soKTogUHJvbWlzZTx2b2lkPjtcbmV4cG9ydCBmdW5jdGlvbiBuZXh0VGljayhjYjogVGFzayk6IHZvaWQ7XG5leHBvcnQgZnVuY3Rpb24gbmV4dFRpY2soY2I/OiBUYXNrKTogUHJvbWlzZTx2b2lkPiB8IHZvaWQge1xuICBpZiAoIWNiKSByZXR1cm4gbmV3IFByb21pc2U8dm9pZD4ocmVzb2x2ZSA9PiBuZXh0VGljayhyZXNvbHZlKSk7XG4gIG5leHRUaWNrQ2FsbGJhY2tzLnB1c2goY2IpO1xuICBzY2hlZHVsZSgpO1xufVxuIiwiaW1wb3J0IHR5cGUgeyBDb21wb25lbnQgfSBmcm9tIFwiLi9jb21wb25lbnRcIjtcbmltcG9ydCB7IHRyYWNrRWZmZWN0IH0gZnJvbSBcIi4vZG9tLWxpZmVjeWNsZVwiO1xuaW1wb3J0IHsgc3luY01vdW50LCBxdWV1ZUNvbW1pdCB9IGZyb20gXCIuL3NjaGVkdWxlclwiO1xuaW1wb3J0IHsgU2lnbmFsIH0gZnJvbSBcIi4vc2lnbmFsXCI7XG5cbmNvbnN0IHVwZGF0ZXMgPSBuZXcgV2Vha01hcDxOb2RlLCAoKSA9PiB2b2lkPigpO1xuXG5leHBvcnQgZnVuY3Rpb24gc3luY0NvbnRyb2woZWxlbWVudDogTm9kZSkge1xuICB1cGRhdGVzLmdldChlbGVtZW50KT8uKCk7XG59XG5cbmV4cG9ydCBmdW5jdGlvbiB3YXRjaENvbnRyb2woZWxlbWVudDogTm9kZSwgc3luYzogKCkgPT4gdm9pZCwgZmFsbGJhY2sgPSBmYWxzZSkge1xuICBpZiAoZmFsbGJhY2sgJiYgdXBkYXRlcy5oYXMoZWxlbWVudCkpIHJldHVybjtcbiAgdXBkYXRlcy5zZXQoZWxlbWVudCwgc3luYyk7XG4gIHRyYWNrRWZmZWN0KGVsZW1lbnQsICgpID0+IHVwZGF0ZXMuZGVsZXRlKGVsZW1lbnQpKTtcbn1cblxuLy8gTWFyayBzZWxlY3QgZGVzY2VuZGFudHMgb25jZS4gVW5yZWxhdGVkIHRleHQgYW5kIHN0cnVjdHVyYWwgdXBkYXRlc1xuLy8gc2hvdWxkIG5vdCB3YWxrIHRoZSBlbnRpcmUgRE9NIGFuY2VzdHJ5IGxvb2tpbmcgZm9yIGEgc2VsZWN0LlxuZXhwb3J0IGNvbnN0IHNlbGVjdGlvbiA9IG5ldyBXZWFrU2V0PE5vZGU+KCk7XG5cbi8vIFJlYXBwbHkgdGhlIG1vZGVsIG9uY2UgdGhlIG9wdGlvbiBsaXN0LCBsYWJlbHMgYW5kIHZhbHVlcyBoYXZlIHNldHRsZWQuXG4vLyBJbml0aWFsIG1vdW50aW5nIGFscmVhZHkgc2V0cyB0aGUgdmFsdWUgYWZ0ZXIgcmVuZGVyaW5nIGNoaWxkcmVuLlxuZXhwb3J0IGZ1bmN0aW9uIG9wdGlvbnNDaGFuZ2VkKHBhcmVudDogTm9kZSwgaW5zdGFuY2U6IENvbXBvbmVudCkge1xuICBpZiAoc3luY01vdW50IHx8ICFzZWxlY3Rpb24uaGFzKHBhcmVudCkgfHwgIWluc3RhbmNlKSByZXR1cm47XG4gIGNvbnN0IHNlbGVjdCA9IEVsZW1lbnQucHJvdG90eXBlLmNsb3Nlc3QuY2FsbChwYXJlbnQsIFwic2VsZWN0XCIpO1xuICBpZiAodXBkYXRlcy5oYXMoc2VsZWN0KSkgcXVldWVDb21taXQoaW5zdGFuY2UsIHNlbGVjdCwgKCkgPT4gc3luY0NvbnRyb2woc2VsZWN0KSk7XG59XG5cbmV4cG9ydCBmdW5jdGlvbiBjb250cm9sVmFsdWUoZWxlbWVudDogSFRNTElucHV0RWxlbWVudCB8IEhUTUxUZXh0QXJlYUVsZW1lbnQgfCBIVE1MU2VsZWN0RWxlbWVudCwgdmFsdWU6IHVua25vd24pIHtcbiAgaWYgKGVsZW1lbnQgaW5zdGFuY2VvZiBIVE1MU2VsZWN0RWxlbWVudCAmJiBlbGVtZW50Lm11bHRpcGxlICYmIEFycmF5LmlzQXJyYXkodmFsdWUpKSB7XG4gICAgY29uc3Qgc2VsZWN0ZWQgPSBuZXcgU2V0KHZhbHVlKTtcbiAgICBmb3IgKGNvbnN0IG9wdGlvbiBvZiBBcnJheS5mcm9tKGVsZW1lbnQub3B0aW9ucykpIG9wdGlvbi5zZWxlY3RlZCA9IHNlbGVjdGVkLmhhcyhvcHRpb24udmFsdWUpO1xuICB9IGVsc2Uge1xuICAgIGNvbnN0IG5leHQgPSBTdHJpbmcodmFsdWUgPz8gXCJcIik7XG4gICAgaWYgKChlbGVtZW50IGluc3RhbmNlb2YgSFRNTFNlbGVjdEVsZW1lbnQgfHwgZWxlbWVudC52YWx1ZSAhPT0gbmV4dCkgJiZcbiAgICAgICAgIShlbGVtZW50IGluc3RhbmNlb2YgSFRNTElucHV0RWxlbWVudCAmJiBlbGVtZW50LnR5cGUgPT09IFwiZmlsZVwiICYmIG5leHQpKSB7XG4gICAgICBlbGVtZW50LnZhbHVlID0gbmV4dDtcbiAgICB9XG4gIH1cbn1cblxuZXhwb3J0IGZ1bmN0aW9uIGJpbmRDb250cm9sKGVsZW1lbnQ6IE5vZGUsIHJlYWQ6ICgpID0+IHVua25vd24sIG9ic2VydmU6IChmbjogKCkgPT4gdm9pZCkgPT4gKCkgPT4gdm9pZCkge1xuICBjb25zdCBpbnB1dCA9IGVsZW1lbnQgaW5zdGFuY2VvZiBIVE1MSW5wdXRFbGVtZW50O1xuICBjb25zdCBzZWxlY3QgPSBlbGVtZW50IGluc3RhbmNlb2YgSFRNTFNlbGVjdEVsZW1lbnQ7XG4gIGlmICgoIWlucHV0ICYmICFzZWxlY3QgJiYgIShlbGVtZW50IGluc3RhbmNlb2YgSFRNTFRleHRBcmVhRWxlbWVudCkpIHx8IChpbnB1dCAmJiBlbGVtZW50LnR5cGUgPT09IFwiZmlsZVwiKSkge1xuICAgIHRocm93IG5ldyBFcnJvcihcIkBiaW5kIHJlcXVpcmVzIGEgbm9uLWZpbGUgaW5wdXQsIHRleHRhcmVhIG9yIHNlbGVjdFwiKTtcbiAgfVxuICBsZXQgdGFyZ2V0OiBTaWduYWw8YW55PjtcbiAgbGV0IGNvbXBvc2luZyA9IGZhbHNlO1xuICBsZXQgaW5pdGlhbDogU2lnbmFsPHVua25vd24+IHwgdW5kZWZpbmVkO1xuICBjb25zdCBzeW5jID0gKHZhbHVlOiB1bmtub3duKSA9PiB7XG4gICAgaWYgKGlucHV0ICYmIGVsZW1lbnQudHlwZSA9PT0gXCJjaGVja2JveFwiKSBlbGVtZW50LmNoZWNrZWQgPSAhIXZhbHVlO1xuICAgIGVsc2UgaWYgKGlucHV0ICYmIGVsZW1lbnQudHlwZSA9PT0gXCJyYWRpb1wiKSBlbGVtZW50LmNoZWNrZWQgPSBlbGVtZW50LnZhbHVlID09PSBTdHJpbmcodmFsdWUpO1xuICAgIGVsc2UgaWYgKCFjb21wb3NpbmcpIGNvbnRyb2xWYWx1ZShlbGVtZW50LCBzZWxlY3QgJiYgZWxlbWVudC5tdWx0aXBsZSAmJiAhQXJyYXkuaXNBcnJheSh2YWx1ZSkgPyBbXSA6IHZhbHVlKTtcbiAgfTtcbiAgY29uc3Qgc3RvcCA9IG9ic2VydmUoKCkgPT4ge1xuICAgIC8vIEEgZmFpbGVkIGV4cHJlc3Npb24gbXVzdCBub3QgbGVhdmUgYSBzdGFsZSBvciBub24tc2lnbmFsIHdyaXRlIHRhcmdldC5cbiAgICB0YXJnZXQgPSB1bmRlZmluZWQ7XG4gICAgY29uc3QgbmV4dCA9IHJlYWQoKTtcbiAgICBpZiAoIShuZXh0IGluc3RhbmNlb2YgU2lnbmFsKSB8fCAhbmV4dC53cml0YWJsZSkge1xuICAgICAgdGhyb3cgbmV3IEVycm9yKFwiQGJpbmQgZXhwZWN0cyBhIHdyaXRhYmxlIHNpZ25hbC4gVXNlIEBiaW5kPVxcXCJuYW1lXFxcIiBpbnN0ZWFkIG9mIG5hbWUudmFsdWVcIik7XG4gICAgfVxuICAgIHRhcmdldCA9IG5leHQ7XG4gICAgc3luYyh0YXJnZXQudmFsdWUpO1xuICB9KTtcbiAgdHJhY2tFZmZlY3QoZWxlbWVudCwgc3RvcCk7XG4gIGlmIChzZWxlY3QgfHwgKGlucHV0ICYmIGVsZW1lbnQudHlwZSA9PT0gXCJyYWRpb1wiKSkge1xuICAgIHdhdGNoQ29udHJvbChlbGVtZW50LCAoKSA9PiB7IGlmICh0YXJnZXQpIHN5bmModGFyZ2V0LnBlZWsoKSk7IH0pO1xuICB9XG4gIGNvbnN0IHVwZGF0ZSA9IChldmVudDogRXZlbnQpID0+IHtcbiAgICBpZiAoZXZlbnQudHlwZSA9PT0gXCJjb21wb3NpdGlvbnN0YXJ0XCIpIHtcbiAgICAgIGNvbXBvc2luZyA9IHRydWU7XG4gICAgICBpbml0aWFsID0gdGFyZ2V0O1xuICAgIH1cbiAgICBpZiAoZXZlbnQudHlwZSA9PT0gXCJjb21wb3NpdGlvbmVuZFwiKSB7XG4gICAgICBjb21wb3NpbmcgPSBmYWxzZTtcbiAgICAgIGNvbnN0IGNoYW5nZWQgPSBpbml0aWFsICE9PSB0YXJnZXQ7XG4gICAgICBpbml0aWFsID0gdW5kZWZpbmVkO1xuICAgICAgaWYgKGNoYW5nZWQgJiYgdGFyZ2V0KSByZXR1cm4gc3luYyh0YXJnZXQucGVlaygpKTtcbiAgICB9XG4gICAgaWYgKCF0YXJnZXQgfHwgY29tcG9zaW5nIHx8IChldmVudCBhcyBJbnB1dEV2ZW50KS5pc0NvbXBvc2luZykgcmV0dXJuO1xuICAgIGlmIChpbnB1dCAmJiBlbGVtZW50LnR5cGUgPT09IFwicmFkaW9cIiAmJiAhZWxlbWVudC5jaGVja2VkKSByZXR1cm47XG4gICAgaWYgKGlucHV0ICYmIGVsZW1lbnQudHlwZSA9PT0gXCJjaGVja2JveFwiKSB0YXJnZXQudmFsdWUgPSBlbGVtZW50LmNoZWNrZWQ7XG4gICAgZWxzZSBpZiAoaW5wdXQgJiYgW1wibnVtYmVyXCIsIFwicmFuZ2VcIl0uaW5jbHVkZXMoZWxlbWVudC50eXBlKSkgdGFyZ2V0LnZhbHVlID0gZWxlbWVudC52YWx1ZSA9PT0gXCJcIiA/IG51bGwgOiBOdW1iZXIoZWxlbWVudC52YWx1ZSk7XG4gICAgZWxzZSBpZiAoc2VsZWN0ICYmIGVsZW1lbnQubXVsdGlwbGUpIHRhcmdldC52YWx1ZSA9IEFycmF5LmZyb20oZWxlbWVudC5zZWxlY3RlZE9wdGlvbnMsIG9wdGlvbiA9PiBvcHRpb24udmFsdWUpO1xuICAgIGVsc2UgdGFyZ2V0LnZhbHVlID0gZWxlbWVudC52YWx1ZTtcbiAgfTtcbiAgY29uc3QgZXZlbnRzID0gc2VsZWN0IHx8IChpbnB1dCAmJiBbXCJjaGVja2JveFwiLCBcInJhZGlvXCJdLmluY2x1ZGVzKGVsZW1lbnQudHlwZSkpXG4gICAgPyBbXCJjaGFuZ2VcIl0gOiBbXCJpbnB1dFwiLCBcImNvbXBvc2l0aW9uc3RhcnRcIiwgXCJjb21wb3NpdGlvbmVuZFwiXTtcbiAgZm9yIChjb25zdCBuYW1lIG9mIGV2ZW50cykge1xuICAgIGVsZW1lbnQuYWRkRXZlbnRMaXN0ZW5lcihuYW1lLCB1cGRhdGUpO1xuICAgIHRyYWNrRWZmZWN0KGVsZW1lbnQsICgpID0+IGVsZW1lbnQucmVtb3ZlRXZlbnRMaXN0ZW5lcihuYW1lLCB1cGRhdGUpKTtcbiAgfVxufVxuIiwiaW1wb3J0IHR5cGUgeyBDb21wb25lbnQgfSBmcm9tIFwiLi9jb21wb25lbnRcIjtcbmltcG9ydCB7IG9wdGlvbnNDaGFuZ2VkLCBjb250cm9sVmFsdWUsIHdhdGNoQ29udHJvbCwgc3luY0NvbnRyb2wgfSBmcm9tIFwiLi9jb250cm9sc1wiO1xuXG4vLyBBIHdyaXRlciBiZWxvbmdzIHRvIG9uZSBtb3VudGVkIGF0dHJpYnV0ZS4gS2VlcCB0aGUgb3JpZ2luYWwgbWFya3VwXG4vLyBzZXBhcmF0ZSBmcm9tIHRoZSBwcmV2aW91cyBkeW5hbWljIG91dHB1dCBzbyB1cGRhdGVzIGNhbm5vdCBhY2N1bXVsYXRlLlxuZXhwb3J0IGZ1bmN0aW9uIGF0dHJpYnV0ZVdyaXRlcihlbGVtZW50OiBIVE1MRWxlbWVudCwgbmFtZTogc3RyaW5nLCBvd25lcjogQ29tcG9uZW50KSB7XG4gIGNvbnN0IHsgZ2V0QXR0cmlidXRlLCBzZXRBdHRyaWJ1dGUsIHJlbW92ZUF0dHJpYnV0ZSB9ID0gRWxlbWVudC5wcm90b3R5cGU7XG4gIGNvbnN0IGJhc2VzID0gbmFtZSA9PT0gXCJhdHRyXCIgPyBuZXcgTWFwPHN0cmluZywgc3RyaW5nIHwgbnVsbD4oKSA6IHVuZGVmaW5lZDtcbiAgY29uc3Qgc3R5bGUgPSBuYW1lID09PSBcInN0eWxlXCIgPyBnZXRBdHRyaWJ1dGUuY2FsbChlbGVtZW50LCBuYW1lKSA6IG51bGw7XG4gIGxldCBzZWxlY3RlZDogdW5rbm93bjtcbiAgaWYgKChuYW1lID09PSBcInZhbHVlXCIgfHwgYmFzZXMpICYmIGVsZW1lbnQgaW5zdGFuY2VvZiBIVE1MU2VsZWN0RWxlbWVudCkge1xuICAgIHdhdGNoQ29udHJvbChlbGVtZW50LCAoKSA9PiB7XG4gICAgICBpZiAoIWJhc2VzIHx8IGJhc2VzLmhhcyhcInZhbHVlXCIpKSBjb250cm9sVmFsdWUoZWxlbWVudCwgc2VsZWN0ZWQpO1xuICAgIH0sICEhYmFzZXMpO1xuICB9XG5cbiAgZnVuY3Rpb24gd3JpdGUoa2V5OiBzdHJpbmcsIHZhbHVlOiB1bmtub3duLCBiYXNlPzogc3RyaW5nIHwgbnVsbCkge1xuICAgIGlmIChrZXkuc3RhcnRzV2l0aChcImFyaWEtXCIpICYmIHZhbHVlID09PSBmYWxzZSkgdmFsdWUgPSBcImZhbHNlXCI7XG4gICAgY29uc3QgYWJzZW50ID0gdmFsdWUgPT0gbnVsbCB8fCB2YWx1ZSA9PT0gZmFsc2U7XG4gICAgaWYgKGtleSA9PT0gXCJzdHlsZVwiKSB7XG4gICAgICBpZiAoYWJzZW50KSB2YWx1ZSA9IGJhc2U7XG4gICAgICBlbHNlIGlmICh0eXBlb2YgdmFsdWUgPT09IFwib2JqZWN0XCIpIHtcbiAgICAgICAgaWYgKGJhc2UgPT0gbnVsbCkgcmVtb3ZlQXR0cmlidXRlLmNhbGwoZWxlbWVudCwga2V5KTtcbiAgICAgICAgZWxzZSBzZXRBdHRyaWJ1dGUuY2FsbChlbGVtZW50LCBrZXksIGJhc2UpO1xuICAgICAgICBmb3IgKGNvbnN0IFtwcm9wZXJ0eSwgY3NzXSBvZiBPYmplY3QuZW50cmllcyh2YWx1ZSkpIHtcbiAgICAgICAgICBpZiAoY3NzID09IG51bGwgfHwgY3NzID09PSBmYWxzZSkgY29udGludWU7XG4gICAgICAgICAgY29uc3QgcHJvcCA9IHByb3BlcnR5LnN0YXJ0c1dpdGgoXCItLVwiKSA/IHByb3BlcnR5IDogcHJvcGVydHkucmVwbGFjZSgvW0EtWl0vZywgYyA9PiBcIi1cIiArIGMudG9Mb3dlckNhc2UoKSk7XG4gICAgICAgICAgZWxlbWVudC5zdHlsZS5zZXRQcm9wZXJ0eShwcm9wLCBTdHJpbmcoY3NzKSk7XG4gICAgICAgIH1cbiAgICAgICAgcmV0dXJuO1xuICAgICAgfSBlbHNlIGlmIChiYXNlKSB2YWx1ZSA9IGJhc2UgKyBcIjsgXCIgKyB2YWx1ZTtcbiAgICB9IGVsc2UgaWYgKGtleSA9PT0gXCJjbGFzc1wiICYmIGJhc2UpIHtcbiAgICAgIHZhbHVlID0gYWJzZW50IHx8ICF2YWx1ZSA/IGJhc2UgOiBiYXNlICsgXCIgXCIgKyB2YWx1ZTtcbiAgICB9XG5cbiAgICBpZiAoa2V5ID09PSBcImNoZWNrZWRcIiAmJiBlbGVtZW50IGluc3RhbmNlb2YgSFRNTElucHV0RWxlbWVudCkgZWxlbWVudC5jaGVja2VkID0gIWFic2VudDtcbiAgICBpZiAoa2V5ID09PSBcInZhbHVlXCIgJiYgKGVsZW1lbnQgaW5zdGFuY2VvZiBIVE1MSW5wdXRFbGVtZW50IHx8XG4gICAgICAgIGVsZW1lbnQgaW5zdGFuY2VvZiBIVE1MVGV4dEFyZWFFbGVtZW50IHx8IGVsZW1lbnQgaW5zdGFuY2VvZiBIVE1MU2VsZWN0RWxlbWVudCkpIHtcbiAgICAgIHNlbGVjdGVkID0gYWJzZW50ID8gXCJcIiA6IHZhbHVlO1xuICAgICAgY29udHJvbFZhbHVlKGVsZW1lbnQsIHNlbGVjdGVkKTtcbiAgICB9XG4gICAgY29uc3QgdGV4dCA9IHZhbHVlID09IG51bGwgfHwgdmFsdWUgPT09IGZhbHNlID8gbnVsbCA6IFN0cmluZyh2YWx1ZSk7XG4gICAgaWYgKGdldEF0dHJpYnV0ZS5jYWxsKGVsZW1lbnQsIGtleSkgIT09IHRleHQpIHtcbiAgICAgIGlmICh0ZXh0ID09IG51bGwpIHJlbW92ZUF0dHJpYnV0ZS5jYWxsKGVsZW1lbnQsIGtleSk7XG4gICAgICBlbHNlIHNldEF0dHJpYnV0ZS5jYWxsKGVsZW1lbnQsIGtleSwgdGV4dCk7XG4gICAgfVxuICAgIGlmIChrZXkgPT09IFwidmFsdWVcIikge1xuICAgICAgaWYgKGVsZW1lbnQgaW5zdGFuY2VvZiBIVE1MT3B0aW9uRWxlbWVudCkgb3B0aW9uc0NoYW5nZWQoZWxlbWVudCwgb3duZXIpO1xuICAgICAgZWxzZSBpZiAoZWxlbWVudCBpbnN0YW5jZW9mIEhUTUxJbnB1dEVsZW1lbnQpIHN5bmNDb250cm9sKGVsZW1lbnQpO1xuICAgIH1cbiAgfVxuXG4gIHJldHVybiAodmFsdWU6IHVua25vd24pID0+IHtcbiAgICBpZiAoIWJhc2VzKSByZXR1cm4gd3JpdGUobmFtZSwgdmFsdWUsIHN0eWxlKTtcbiAgICBjb25zdCBhdHRycyA9IHZhbHVlICYmIHR5cGVvZiB2YWx1ZSA9PT0gXCJvYmplY3RcIiA/IHZhbHVlIDoge307XG4gICAgZm9yIChjb25zdCBba2V5LCBiYXNlXSBvZiBiYXNlcykge1xuICAgICAgaWYgKCFPYmplY3QucHJvdG90eXBlLmhhc093blByb3BlcnR5LmNhbGwoYXR0cnMsIGtleSkpIHtcbiAgICAgICAgd3JpdGUoa2V5LCBiYXNlKTtcbiAgICAgICAgYmFzZXMuZGVsZXRlKGtleSk7XG4gICAgICAgIGlmIChrZXkgPT09IFwidmFsdWVcIiAmJiBiYXNlID09IG51bGwpIHtcbiAgICAgICAgICBpZiAoZWxlbWVudCBpbnN0YW5jZW9mIEhUTUxUZXh0QXJlYUVsZW1lbnQpIGVsZW1lbnQudmFsdWUgPSBlbGVtZW50LmRlZmF1bHRWYWx1ZTtcbiAgICAgICAgICBpZiAoZWxlbWVudCBpbnN0YW5jZW9mIEhUTUxTZWxlY3RFbGVtZW50KSB7XG4gICAgICAgICAgICBlbGVtZW50LnNlbGVjdGVkSW5kZXggPSAtMTtcbiAgICAgICAgICAgIGZvciAoY29uc3Qgb3B0aW9uIG9mIEFycmF5LmZyb20oZWxlbWVudC5vcHRpb25zKSkge1xuICAgICAgICAgICAgICBpZiAob3B0aW9uLmRlZmF1bHRTZWxlY3RlZCB8fCAoIWVsZW1lbnQubXVsdGlwbGUgJiYgZWxlbWVudC5zaXplIDw9IDEgJiZcbiAgICAgICAgICAgICAgICAgIGVsZW1lbnQuc2VsZWN0ZWRJbmRleCA8IDAgJiYgIW9wdGlvbi5kaXNhYmxlZCAmJiAhb3B0aW9uLmNsb3Nlc3QoXCJvcHRncm91cFtkaXNhYmxlZF1cIikpKSB7XG4gICAgICAgICAgICAgICAgb3B0aW9uLnNlbGVjdGVkID0gdHJ1ZTtcbiAgICAgICAgICAgICAgfVxuICAgICAgICAgICAgfVxuICAgICAgICAgIH1cbiAgICAgICAgfVxuICAgICAgfVxuICAgIH1cbiAgICBmb3IgKGNvbnN0IFtrZXksIG5leHRdIG9mIE9iamVjdC5lbnRyaWVzKGF0dHJzKSkge1xuICAgICAgaWYgKC9eb24vaS50ZXN0KGtleSkpIGNvbnRpbnVlO1xuICAgICAgaWYgKCFiYXNlcy5oYXMoa2V5KSkgYmFzZXMuc2V0KGtleSwgZ2V0QXR0cmlidXRlLmNhbGwoZWxlbWVudCwga2V5KSk7XG4gICAgICB3cml0ZShrZXksIG5leHQsIGJhc2VzLmdldChrZXkpKTtcbiAgICB9XG4gIH07XG59XG4iLCJpbXBvcnQgeyB0eXBlIEJvdW5kTm9kZSwgZGVzdHJveUluc3RhbmNlLCBkZXN0cm95Tm9kZSwgcmVtb3ZlTm9kZSwgdHJhY2tFZmZlY3QgfSBmcm9tIFwiLi9kb20tbGlmZWN5Y2xlXCI7XG5pbXBvcnQgeyBoYW5kbGVFcnJvciB9IGZyb20gXCIuL2Vycm9yLWhhbmRsZXJcIjtcbmltcG9ydCB0eXBlIHsgUmV1c2VPd25lciB9IGZyb20gXCIuL2tleWVkXCI7XG5pbXBvcnQgdHlwZSB7IFNjb3BlIH0gZnJvbSBcIi4vc2NvcGVcIjtcbmltcG9ydCB7IG5leHRUaWNrIH0gZnJvbSBcIi4vc2NoZWR1bGVyXCI7XG5pbXBvcnQgdHlwZSB7IFRyYW5zcGlsZXIgfSBmcm9tIFwiLi90cmFuc3BpbGVyXCI7XG5pbXBvcnQgdHlwZSB7IENvbXBvbmVudCwgQ29tcG9uZW50Q2xhc3MsIENvbXBvbmVudFJlZ2lzdHJ5IH0gZnJvbSBcIi4vY29tcG9uZW50XCI7XG5pbXBvcnQgeyBUZW1wbGF0ZVBhcnNlciB9IGZyb20gXCIuL3RlbXBsYXRlLXBhcnNlclwiO1xuXG5leHBvcnQgZnVuY3Rpb24gcGFyc2VDb21wb25lbnQoY2xzOiBDb21wb25lbnRDbGFzcykge1xuICByZXR1cm4gbmV3IFRlbXBsYXRlUGFyc2VyKCkucGFyc2UoKGNscyBhcyB0eXBlb2YgQ29tcG9uZW50KS50ZW1wbGF0ZSA/PyBcIlwiKTtcbn1cblxudHlwZSBFbnRyeSA9IENvbXBvbmVudFJlZ2lzdHJ5W3N0cmluZ107XG50eXBlIEZpbmlzaCA9IChjbHM6IENvbXBvbmVudENsYXNzIHwgdW5kZWZpbmVkLCBmYWlsdXJlOiB1bmtub3duLCBzaWxlbnQ6IGJvb2xlYW4pID0+IHZvaWQ7XG5jb25zdCBwZW5kaW5nID0gbmV3IFdlYWtNYXA8RW50cnksIEF0dGVtcHQ+KCk7XG5cbi8vIEEgaGFuZGxlciBjYW4gcmV3cml0ZSB0aGUgc2FtZSBsaXN0IGFmdGVyIGV2ZXJ5IHJlamVjdGlvbi4gQ291bnQgYXR0ZW1wdHNcbi8vIHJhdGhlciB0aGFuIGhvc3RzLCBpc29sYXRpbmcgZGlmZmVyZW50IGFwcHMgYW5kIGRpZmZlcmVudCBpbXBvcnRzLiBTdG9wXG4vLyBmZWVkaW5nIGEgbG9vcCBmb3IgdGhpcyB0dXJuIGJ1dCBrZWVwIGVhY2ggcm93IGVsaWdpYmxlIGZvciBhIGxhdGVyIHJldHJ5LlxuY29uc3QgZmFpbHVyZXMgPSBuZXcgV2Vha01hcDxFbnRyeSwgV2Vha01hcDxvYmplY3QsIFNldDxBdHRlbXB0Pj4+KCk7XG5mdW5jdGlvbiByZXBlYXRlZChlbnRyeTogRW50cnksIG93bmVyOiBvYmplY3QsIGF0dGVtcHQ6IEF0dGVtcHQpIHtcbiAgbGV0IGFwcHMgPSBmYWlsdXJlcy5nZXQoZW50cnkpO1xuICBpZiAoIWFwcHMpIHtcbiAgICBmYWlsdXJlcy5zZXQoZW50cnksIGFwcHMgPSBuZXcgV2Vha01hcCgpKTtcbiAgICBzZXRUaW1lb3V0KCgpID0+IGZhaWx1cmVzLmRlbGV0ZShlbnRyeSkpO1xuICB9XG4gIGxldCBhdHRlbXB0cyA9IGFwcHMuZ2V0KG93bmVyKTtcbiAgaWYgKCFhdHRlbXB0cykgYXBwcy5zZXQob3duZXIsIGF0dGVtcHRzID0gbmV3IFNldCgpKTtcbiAgcmV0dXJuIGF0dGVtcHRzLmFkZChhdHRlbXB0KS5zaXplID4gMTAwO1xufVxuXG4vLyBBIHBlbmRpbmcgaW1wb3J0IGJlbG9uZ3MgdG8gdGhlIHJlZ2lzdHJ5IGVudHJ5LiBEZXRhY2hlZCBob3N0cyB1bnN1YnNjcmliZVxuLy8gaW1tZWRpYXRlbHksIGV2ZW4gd2hlbiB0aGUgbG9hZGVyIG5ldmVyIHNldHRsZXMuXG5jbGFzcyBBdHRlbXB0IGV4dGVuZHMgTWFwPEZpbmlzaCwgVHJhbnNwaWxlcj4ge1xuICAvLyBPbmx5IGxpdmUgcmVnaXN0cnkgZW50cmllcyBvciBob3N0cyBrZWVwIHRoZSBzdWJzY3JpYmVyIG1hcCByZWFjaGFibGUuXG4gIC8vIEtlZXAgdGhlIHN1c3BlbmRlZCBmcmFtZSBzZXBhcmF0ZSBmcm9tIHRoZSBob3N0IGFuZCBpdHMgcmVuZGVyIGNsb3N1cmUuXG4gIHN0YXRpYyBhc3luYyBsb2FkKGVudHJ5OiBFbnRyeSkge1xuICAgIGxldCBjbHM6IENvbXBvbmVudENsYXNzLCBmYWlsdXJlOiB1bmtub3duO1xuICAgIC8vIFRoZSBwdWJsaWMgcmVnaXN0cnkgY2FuIGRyb3AgaXRzIGxhc3QgcmVmZXJlbmNlIHdoaWxlIHRoZSBpbXBvcnQgaXMgcGVuZGluZy5cbiAgICBjb25zdCByZWYgPSB0eXBlb2YgV2Vha1JlZiAhPT0gXCJ1bmRlZmluZWRcIiAmJiBuZXcgV2Vha1JlZihlbnRyeSk7XG4gICAgdHJ5IHtcbiAgICAgIGNvbnN0IHJlcXVlc3QgPSAoZW50cnkuY29tcG9uZW50IGFzICgpID0+IFByb21pc2U8Q29tcG9uZW50Q2xhc3M+KSgpO1xuICAgICAgaWYgKHJlZikgZW50cnkgPSB1bmRlZmluZWQ7XG4gICAgICBjb25zdCBsb2FkZWQgPSBhd2FpdCByZXF1ZXN0O1xuICAgICAgaWYgKHJlZikgZW50cnkgPSByZWYuZGVyZWYoKTtcbiAgICAgIGlmICghZW50cnkpIHJldHVybjtcbiAgICAgIGVudHJ5Lm5vZGVzID0gcGFyc2VDb21wb25lbnQobG9hZGVkKTtcbiAgICAgIGVudHJ5LmNvbXBvbmVudCA9IGxvYWRlZDtcbiAgICAgIGRlbGV0ZSBlbnRyeS5sYXp5O1xuICAgICAgY2xzID0gbG9hZGVkO1xuICAgIH0gY2F0Y2ggKGVycm9yKSB7XG4gICAgICBpZiAocmVmKSBlbnRyeSA9IHJlZi5kZXJlZigpO1xuICAgICAgaWYgKCFlbnRyeSkgcmV0dXJuO1xuICAgICAgLy8gQSBzeW5jaHJvbm91cyB0aHJvdyBtdXN0IHN0aWxsIGxldCB0aGUgcGFyZW50IGZpbmlzaCBtb3VudGluZyBmaXJzdC5cbiAgICAgIGF3YWl0IHVuZGVmaW5lZDtcbiAgICAgIGZhaWx1cmUgPSBlcnJvcjtcbiAgICB9XG4gICAgLy8gQSBoYW5kbGVyIGNhbiBub3cgc3RhcnQgYSBuZXcgYXR0ZW1wdCB3aXRoIGEgZnJlc2ggc2V0IG9mIGhvc3RzLlxuICAgIGNvbnN0IGhvc3RzID0gcGVuZGluZy5nZXQoZW50cnkpO1xuICAgIHBlbmRpbmcuZGVsZXRlKGVudHJ5KTtcbiAgICBmb3IgKGNvbnN0IFtmaW5pc2gsIG93bmVyXSBvZiBob3N0cykgZmluaXNoKGNscywgZmFpbHVyZSwgIWNscyAmJiByZXBlYXRlZChlbnRyeSwgb3duZXIsIGhvc3RzKSk7XG4gICAgaG9zdHMuY2xlYXIoKTtcbiAgfVxufVxuXG4vLyBBIGZhbGxiYWNrIGFuZCBpdHMgcmVwbGFjZW1lbnQgc2hhcmUgb25lIGhvc3QsIGJ1dCBvbmx5IHRoZSByZXNvbHZlZFxuLy8gY29tcG9uZW50IGNhbiBpbnZhbGlkYXRlIHRoZSBvd25pbmcgcm93IG9uIGEgZmFpbGVkIG1vdW50LlxuZXhwb3J0IGZ1bmN0aW9uIG1vdW50TGF6eShcbiAgb3duZXI6IFRyYW5zcGlsZXIsIGVsZW1lbnQ6IEhUTUxFbGVtZW50ICYgQm91bmROb2RlLCBlbnRyeTogRW50cnksIHNjb3BlOiBTY29wZSxcbiAgYnJhbmNoOiBSZXVzZU93bmVyIHwgdW5kZWZpbmVkLFxuICByZW5kZXI6IChjbHM6IENvbXBvbmVudENsYXNzLCBmYWxsYmFjazogYm9vbGVhbiwgYXR0YWNoZWQ6ICgpID0+IGJvb2xlYW4pID0+IHZvaWRcbikge1xuICBjb25zdCBhdHRhY2hlZCA9ICgpID0+IHtcbiAgICBpZiAoZWxlbWVudC4ka2FzcGVyRWZmZWN0cyAhPT0gbnVsbCAmJiBlbGVtZW50LnBhcmVudE5vZGUpIHJldHVybiB0cnVlO1xuICAgIGRlc3Ryb3lOb2RlKGVsZW1lbnQpO1xuICAgIHJldHVybiBmYWxzZTtcbiAgfTtcbiAgaWYgKGVudHJ5LmZhbGxiYWNrKSByZW5kZXIoZW50cnkuZmFsbGJhY2ssIHRydWUsIGF0dGFjaGVkKTtcbiAgaWYgKCFhdHRhY2hlZCgpKSByZXR1cm47XG5cbiAgLy8gQSBxdWV1ZWQgc3RydWN0dXJhbCB1cGRhdGUgY2FuIHJldGlyZSB0aGlzIGhvc3Qgb3IgcmVwbGFjZSBpdHMgYXJndW1lbnRzLlxuICBjb25zdCBmaW5pc2g6IEZpbmlzaCA9IChjbHMsIGVycm9yLCBzaWxlbnQpID0+IHtcbiAgICBpZiAoIWF0dGFjaGVkKCkpIHJldHVybjtcbiAgICBjb25zdCBibG9ja2VyID0gYnJhbmNoPy5ib3VuZGFyeS5ibG9ja2VyO1xuICAgIGlmIChibG9ja2VyKSB7XG4gICAgICAvLyBKb2luIGEgcmV0cnkgYWxyZWFkeSBxdWV1ZWQgYnkgYW5vdGhlciBob3N0LiBPbmNlIHRoZSBsb29wIGxpbWl0XG4gICAgICAvLyB0cmlwcywgd2FpdCBmb3IgdGhhdCB1cGRhdGUgdG8gZmluaXNoIGJlZm9yZSBhbGxvd2luZyBhIG5ldyByZXRyeS5cbiAgICAgIGlmICghY2xzICYmICFzaWxlbnQpIGJyYW5jaC5mYWlsZWQgPSB0cnVlO1xuICAgICAgaWYgKCFibG9ja2VyLmRpc3Bvc2VkKSBuZXh0VGljaygoKSA9PiBmaW5pc2goY2xzLCBlcnJvciwgc2lsZW50KSk7XG4gICAgICByZXR1cm47XG4gICAgfVxuICAgIGlmIChjbHMpIHtcbiAgICAgIHRyeSB7XG4gICAgICAgIGRlc3Ryb3lJbnN0YW5jZShlbGVtZW50KTtcbiAgICAgICAgb3duZXIuZGVzdHJveShlbGVtZW50KTtcbiAgICAgICAgZWxlbWVudC5yZXBsYWNlQ2hpbGRyZW4oKTtcbiAgICAgICAgaWYgKCFhdHRhY2hlZCgpKSByZXR1cm47XG4gICAgICAgIHJlbmRlcihjbHMsIGZhbHNlLCBhdHRhY2hlZCk7XG4gICAgICAgIGF0dGFjaGVkKCk7XG4gICAgICAgIHJldHVybjtcbiAgICAgIH0gY2F0Y2ggKGNhdXNlKSB7XG4gICAgICAgIHJlbW92ZU5vZGUoZWxlbWVudCk7XG4gICAgICAgIGVycm9yID0gY2F1c2U7XG4gICAgICB9XG4gICAgfVxuICAgIGlmIChicmFuY2gpIGJyYW5jaC5mYWlsZWQgPSB0cnVlO1xuICAgIGlmICghc2lsZW50KSBoYW5kbGVFcnJvcihlcnJvciwgXCJyZW5kZXJcIiwgc2NvcGUuZ2V0KFwiJGluc3RhbmNlXCIpKTtcbiAgfTtcbiAgY29uc3QgY3VycmVudCA9IHBlbmRpbmcuZ2V0KGVudHJ5KTtcbiAgY29uc3QgaG9zdHMgPSBjdXJyZW50ID8/IG5ldyBBdHRlbXB0KCk7XG4gIGhvc3RzLnNldChmaW5pc2gsIG93bmVyKTtcbiAgaWYgKCFjdXJyZW50KSB7XG4gICAgcGVuZGluZy5zZXQoZW50cnksIGhvc3RzKTtcbiAgICB2b2lkIEF0dGVtcHQubG9hZChlbnRyeSk7XG4gIH1cbiAgdHJhY2tFZmZlY3QoZWxlbWVudCwgaG9zdHMuZGVsZXRlLmJpbmQoaG9zdHMsIGZpbmlzaCkpO1xufVxuIiwiaW1wb3J0IHR5cGUgeyBDb21wb25lbnQgfSBmcm9tIFwiLi9jb21wb25lbnRcIjtcbmltcG9ydCB7IHN5bmNNb3VudCwgaXNQZW5kaW5nIH0gZnJvbSBcIi4vc2NoZWR1bGVyXCI7XG5pbXBvcnQgeyBpc1F1ZXVlZCB9IGZyb20gXCIuL3NpZ25hbFwiO1xuaW1wb3J0IHsgZGV0YWNoLCBkZXN0cm95Tm9kZSwgdHlwZSBCb3VuZE5vZGUgfSBmcm9tIFwiLi9kb20tbGlmZWN5Y2xlXCI7XG5cbi8vIFN0cnVjdHVyYWwgZGlyZWN0aXZlcyByZW5kZXIgaW50byBhIHJhbmdlIGJldHdlZW4gY29tbWVudHMsIHdoaWxlXG4vLyBvcmRpbmFyeSBjaGlsZHJlbiByZW5kZXIgaW50byBhIERPTSBub2RlLlxuZXhwb3J0IHR5cGUgUmVuZGVyUGFyZW50ID0gTm9kZSB8IEJvdW5kYXJ5O1xuXG5leHBvcnQgY2xhc3MgQm91bmRhcnkge1xuICByZWFkb25seSBzdGFydDogQ29tbWVudCAmIEJvdW5kTm9kZTtcbiAgZGlzcG9zZWQgPSBmYWxzZTtcbiAgcHJpdmF0ZSBjbGVhcmluZyA9IGZhbHNlO1xuICByZWFkb25seSBlbmQ6IENvbW1lbnQ7XG5cbiAgLy8gQSBzdHJ1Y3R1cmFsIHVwZGF0ZSBtYXkgc3RpbGwgYmUgaW4gdGhlIHNpZ25hbCBxdWV1ZSAoaW5jbHVkaW5nIGFuXG4gIC8vIGVhcmxpZXIgd3JpdGUgaW4gdGhlIHNhbWUgYmF0Y2gpIG9yIHdhaXRpbmcgZm9yIGl0cyBET00gY29tbWl0LlxuICBnZXQgYmxvY2tlcigpOiBCb3VuZGFyeSB8IHVuZGVmaW5lZCB7XG4gICAgLy8gQ2hpbGQgbW91bnQgaG9va3MgbmVlZCBhIGNvbXBsZXRlIGZpcnN0IHJlbmRlciwgZXZlbiBpZiBhbiBvdXRlclxuICAgIC8vIHVwZGF0ZSBpcyBhbHJlYWR5IHdhaXRpbmcgdG8gcmVwbGFjZSBpdC5cbiAgICBpZiAodGhpcy5kaXNwb3NlZCB8fCB0aGlzLmNsZWFyaW5nKSByZXR1cm4gdGhpcztcbiAgICBpZiAoc3luY01vdW50KSByZXR1cm47XG4gICAgaWYgKGlzUGVuZGluZyh0aGlzLm93bmVyLCB0aGlzKSB8fCBpc1F1ZXVlZCh0aGlzLnN0YXJ0LiRrYXNwZXJSZWZyZXNoKSkgcmV0dXJuIHRoaXM7XG4gICAgcmV0dXJuIHRoaXMub3V0ZXI/LmJsb2NrZXI7XG4gIH1cblxuICBjb25zdHJ1Y3RvcihwYXJlbnQ6IFJlbmRlclBhcmVudCwgbGFiZWw6IHN0cmluZyA9IFwiYm91bmRhcnlcIiwgcmVhZG9ubHkgb3V0ZXI/OiBCb3VuZGFyeSwgcmVhZG9ubHkgb3duZXI/OiBDb21wb25lbnQpIHtcbiAgICB0aGlzLnN0YXJ0ID0gZG9jdW1lbnQuY3JlYXRlQ29tbWVudChgJHtsYWJlbH0tc3RhcnRgKTtcbiAgICB0aGlzLmVuZCA9IGRvY3VtZW50LmNyZWF0ZUNvbW1lbnQoYCR7bGFiZWx9LWVuZGApO1xuICAgIGZvciAoY29uc3QgbWFya2VyIG9mIFt0aGlzLnN0YXJ0LCB0aGlzLmVuZF0pIHtcbiAgICAgIGlmIChwYXJlbnQgaW5zdGFuY2VvZiBCb3VuZGFyeSkgcGFyZW50Lmluc2VydChtYXJrZXIpO1xuICAgICAgZWxzZSBwYXJlbnQuYXBwZW5kQ2hpbGQobWFya2VyKTtcbiAgICB9XG4gIH1cblxuICAvLyBIb29rcyBtYXkgd3JpdGUgc2lnbmFscyByZWFkIGJ5IHRoZSBzdWJ0cmVlIGJlaW5nIHJlbW92ZWQuIEtleWVkXG4gIC8vIHJvd3MgdGhhdCBzdXJ2aXZlIHdpbGwgYmUgcmVmcmVzaGVkIGFmdGVyIHRoZSByZW1vdmFsIHBhc3MuXG4gIHJlbW92aW5nKHJlbW92ZTogKCkgPT4gdm9pZCkge1xuICAgIHRoaXMuY2xlYXJpbmcgPSB0cnVlO1xuICAgIHRyeSB7IHJlbW92ZSgpOyB9IGZpbmFsbHkgeyB0aGlzLmNsZWFyaW5nID0gZmFsc2U7IH1cbiAgfVxuXG4gIHB1YmxpYyBjbGVhcigpOiB2b2lkIHtcbiAgICB0aGlzLnJlbW92aW5nKCgpID0+IHtcbiAgICAgIC8vIEEgZGlzY29ubmVjdGVkQ2FsbGJhY2sgY2FuIHJlaW5zZXJ0IGl0c2VsZiBiZWZvcmUgdGhlIHNhbWUgbWFya2VyLlxuICAgICAgY29uc3Qgbm9kZXMgPSB0aGlzLm5vZGVzKCk7XG4gICAgICBjb25zdCBwYXJlbnQgPSB0aGlzLnBhcmVudDtcbiAgICAgIGZvciAoY29uc3QgY2hpbGQgb2Ygbm9kZXMpIGRlc3Ryb3lOb2RlKGNoaWxkKTtcbiAgICAgIGZvciAoY29uc3QgY2hpbGQgb2Ygbm9kZXMpIGlmIChjaGlsZC5wYXJlbnROb2RlID09PSBwYXJlbnQpIGRldGFjaChjaGlsZCk7XG4gICAgfSk7XG4gIH1cblxuICBwdWJsaWMgaW5zZXJ0KG5vZGU6IE5vZGUpOiB2b2lkIHtcbiAgICB0aGlzLmVuZC5wYXJlbnROb2RlPy5pbnNlcnRCZWZvcmUobm9kZSwgdGhpcy5lbmQpO1xuICB9XG5cbiAgcHVibGljIG5vZGVzKCk6IE5vZGVbXSB7XG4gICAgY29uc3QgcmVzdWx0OiBOb2RlW10gPSBbXTtcbiAgICBsZXQgY3VycmVudCA9IHRoaXMuc3RhcnQubmV4dFNpYmxpbmc7XG4gICAgd2hpbGUgKGN1cnJlbnQgJiYgY3VycmVudCAhPT0gdGhpcy5lbmQpIHtcbiAgICAgIHJlc3VsdC5wdXNoKGN1cnJlbnQpO1xuICAgICAgY3VycmVudCA9IGN1cnJlbnQubmV4dFNpYmxpbmc7XG4gICAgfVxuICAgIHJldHVybiByZXN1bHQ7XG4gIH1cblxuICBwdWJsaWMgZ2V0IHBhcmVudCgpOiBOb2RlIHwgbnVsbCB7XG4gICAgcmV0dXJuIHRoaXMuc3RhcnQucGFyZW50Tm9kZTtcbiAgfVxufVxuIiwiaW1wb3J0IHsgc3luY01vdW50IH0gZnJvbSBcIi4vc2NoZWR1bGVyXCI7XG5pbXBvcnQgeyBCb3VuZGFyeSB9IGZyb20gXCIuL2JvdW5kYXJ5XCI7XG5pbXBvcnQgeyByZW1vdmVOb2RlLCByZWZyZXNoTm9kZSwgcmVmcmVzaENoaWxkcmVuIH0gZnJvbSBcIi4vZG9tLWxpZmVjeWNsZVwiO1xuaW1wb3J0IHR5cGUgeyBTY29wZSB9IGZyb20gXCIuL3Njb3BlXCI7XG5cbi8vIFRoZSBuZWFyZXN0IHJldXNhYmxlIHJvdyBvciBjb25kaXRpb25hbCBvd25zIHJldHJpZXMgb2YgbGF6eSBkZXNjZW5kYW50cy5cbmV4cG9ydCB0eXBlIFJldXNlT3duZXIgPSB7IGJvdW5kYXJ5OiBCb3VuZGFyeTsgZmFpbGVkPzogYm9vbGVhbiB9O1xuZXhwb3J0IHR5cGUgUm93ID0gUmV1c2VPd25lciAmIHsgc2NvcGU6IFNjb3BlOyBjb250ZW50OiBOb2RlIHwgQm91bmRhcnkgfTtcblxuLy8gTmF0aXZlIG1vdmVzIHByZXNlcnZlIGxpdmUgaW5wdXQgZm9jdXMgYW5kIGlmcmFtZSBzdGF0ZSBvbiByZW9yZGVyLlxuZnVuY3Rpb24gbW92ZShwYXJlbnQ6IE5vZGUsIG5vZGU6IE5vZGUsIGJlZm9yZTogTm9kZSkge1xuICBpZiAobm9kZS5wYXJlbnROb2RlID09PSBwYXJlbnQgJiYgXCJtb3ZlQmVmb3JlXCIgaW4gcGFyZW50ICYmIHR5cGVvZiBwYXJlbnQubW92ZUJlZm9yZSA9PT0gXCJmdW5jdGlvblwiKSB7XG4gICAgcGFyZW50Lm1vdmVCZWZvcmUobm9kZSwgYmVmb3JlKTtcbiAgfSBlbHNlIHBhcmVudC5pbnNlcnRCZWZvcmUobm9kZSwgYmVmb3JlKTtcbn1cblxuZnVuY3Rpb24gcmVtb3ZlKGNvbnRlbnQ6IFJvd1tcImNvbnRlbnRcIl0pIHtcbiAgaWYgKGNvbnRlbnQgaW5zdGFuY2VvZiBCb3VuZGFyeSkge1xuICAgIGNvbnRlbnQuY2xlYXIoKTtcbiAgICBjb250ZW50LnN0YXJ0LnJlbW92ZSgpO1xuICAgIGNvbnRlbnQuZW5kLnJlbW92ZSgpO1xuICB9IGVsc2UgcmVtb3ZlTm9kZShjb250ZW50KTtcbn1cblxuLy8gQSBub3JtYWwgcm93IG93bnMgb25lIG5vZGUuIFdyYXBwZXJsZXNzIHJvd3Mgb3duIGEgcmFuZ2UsIGluY2x1ZGluZyBhbnlcbi8vIG1hcmtlcnMgYWRkZWQgYnkgbmVzdGVkIHN0cnVjdHVyYWwgZGlyZWN0aXZlcyBhZnRlciB0aGUgaW5pdGlhbCByZW5kZXIuXG5leHBvcnQgZnVuY3Rpb24gcmVjb25jaWxlKFxuICBib3VuZGFyeTogQm91bmRhcnksXG4gIG1vdW50ZWQ6IE1hcDx1bmtub3duLCBSb3c+LFxuICBwZW5kaW5nOiBNYXA8dW5rbm93biwgU2NvcGU+LFxuICBncm91cGVkOiBib29sZWFuLFxuICByZW5kZXI6IChzY29wZTogU2NvcGUsIHBhcmVudDogQm91bmRhcnksIHJvdzogUm93KSA9PiBOb2RlXG4pIHtcbiAgYm91bmRhcnkucmVtb3ZpbmcoKCkgPT4ge1xuICAgIGZvciAoY29uc3QgW2tleSwgcm93XSBvZiBtb3VudGVkKSB7XG4gICAgICBpZiAoYm91bmRhcnkuZGlzcG9zZWQpIHJldHVybjtcbiAgICAgIC8vIEEgcmVqZWN0ZWQgbGF6eSBtb3VudCBjYW4gcmVtb3ZlIGEgaG9zdCBiZXR3ZWVuIGxpc3QgdXBkYXRlcy5cbiAgICAgIGlmIChyb3cuZmFpbGVkIHx8ICFwZW5kaW5nLmhhcyhrZXkpIHx8ICghKHJvdy5jb250ZW50IGluc3RhbmNlb2YgQm91bmRhcnkpICYmICFyb3cuY29udGVudC5wYXJlbnROb2RlKSkge1xuICAgICAgICBtb3VudGVkLmRlbGV0ZShrZXkpO1xuICAgICAgICByZW1vdmUocm93LmNvbnRlbnQpO1xuICAgICAgfVxuICAgIH1cbiAgfSk7XG5cbiAgbGV0IGZhaWx1cmU6IHsgZXJyb3I6IHVua25vd24gfSB8IHVuZGVmaW5lZDtcbiAgbGV0IGN1cnNvcjogTm9kZSA9IGJvdW5kYXJ5LnN0YXJ0O1xuICBmb3IgKGNvbnN0IFtrZXksIHNjb3BlXSBvZiBwZW5kaW5nKSB7XG4gICAgaWYgKGJvdW5kYXJ5LmRpc3Bvc2VkKSByZXR1cm47XG4gICAgbGV0IHJvdyA9IG1vdW50ZWQuZ2V0KGtleSk7XG4gICAgaWYgKHJvdykge1xuICAgICAgT2JqZWN0LmFzc2lnbihyb3cuc2NvcGUudmFsdWVzLCBzY29wZS52YWx1ZXMpO1xuICAgICAgY29uc3QgY29udGVudCA9IHJvdy5jb250ZW50O1xuICAgICAgaWYgKGNvbnRlbnQgaW5zdGFuY2VvZiBCb3VuZGFyeSkgcmVmcmVzaENoaWxkcmVuKGNvbnRlbnQuc3RhcnQubmV4dFNpYmxpbmcsIGNvbnRlbnQuZW5kKTtcbiAgICAgIGVsc2UgcmVmcmVzaE5vZGUoY29udGVudCk7XG4gICAgfSBlbHNlIHtcbiAgICAgIGNvbnN0IGdyb3VwID0gZ3JvdXBlZCAmJiBuZXcgQm91bmRhcnkoYm91bmRhcnksIFwicm93XCIpO1xuICAgICAgdHJ5IHtcbiAgICAgICAgY29uc3QgdGFyZ2V0ID0gZ3JvdXAgfHwgYm91bmRhcnk7XG4gICAgICAgIHJvdyA9IHsgc2NvcGU6IHNjb3BlLCBjb250ZW50OiB0YXJnZXQsIGJvdW5kYXJ5OiBib3VuZGFyeSB9O1xuICAgICAgICBjb25zdCBub2RlID0gcmVuZGVyKHNjb3BlLCB0YXJnZXQsIHJvdyk7XG4gICAgICAgIGlmICghZ3JvdXApIHJvdy5jb250ZW50ID0gbm9kZTtcbiAgICAgICAgbW91bnRlZC5zZXQoa2V5LCByb3cpO1xuICAgICAgfSBjYXRjaCAoZXJyb3IpIHtcbiAgICAgICAgaWYgKGdyb3VwKSByZW1vdmUoZ3JvdXApO1xuICAgICAgICBpZiAoc3luY01vdW50KSB0aHJvdyBlcnJvcjtcbiAgICAgICAgLy8gQSBmYWlsZWQgcmV0cnkgbXVzdCBub3Qgc3RyYW5kIGxhdGVyIHJvd3Mgd2l0aCBzdGFsZSBzY29wZXMuXG4gICAgICAgIGZhaWx1cmUgPz89IHsgZXJyb3I6IGVycm9yIH07XG4gICAgICAgIGNvbnRpbnVlO1xuICAgICAgfVxuICAgIH1cbiAgICBpZiAoYm91bmRhcnkuZGlzcG9zZWQpIHJldHVybjtcblxuICAgIGNvbnN0IGNvbnRlbnQgPSByb3cuY29udGVudDtcbiAgICBjb25zdCBiZWZvcmUgPSBjdXJzb3IubmV4dFNpYmxpbmc7XG4gICAgaWYgKGNvbnRlbnQgaW5zdGFuY2VvZiBCb3VuZGFyeSkge1xuICAgICAgaWYgKGJlZm9yZSAhPT0gY29udGVudC5zdGFydCkge1xuICAgICAgICBmb3IgKGNvbnN0IG5vZGUgb2YgW2NvbnRlbnQuc3RhcnQsIC4uLmNvbnRlbnQubm9kZXMoKSwgY29udGVudC5lbmRdKSB7XG4gICAgICAgICAgaWYgKGJvdW5kYXJ5LmRpc3Bvc2VkKSByZXR1cm47XG4gICAgICAgICAgbW92ZShib3VuZGFyeS5wYXJlbnQsIG5vZGUsIGJlZm9yZSk7XG4gICAgICAgIH1cbiAgICAgIH1cbiAgICAgIGN1cnNvciA9IGNvbnRlbnQuZW5kO1xuICAgIH0gZWxzZSB7XG4gICAgICBpZiAoYmVmb3JlICE9PSBjb250ZW50KSBtb3ZlKGJvdW5kYXJ5LnBhcmVudCwgY29udGVudCwgYmVmb3JlKTtcbiAgICAgIGN1cnNvciA9IGNvbnRlbnQ7XG4gICAgfVxuICB9XG4gIGlmIChmYWlsdXJlKSB0aHJvdyBmYWlsdXJlLmVycm9yO1xufVxuIiwiaW1wb3J0IHR5cGUgeyBBdHRyaWJ1dGUsIEVsZW1lbnQsIEtOb2RlIH0gZnJvbSBcIi4vdHlwZXMvbm9kZXNcIjtcblxuY2xhc3MgQmluZGluZ3Mge1xuICBwcml2YXRlIHNvdXJjZTogQXR0cmlidXRlW107XG4gIHByaXZhdGUgbmFtZXM6IHN0cmluZ1tdO1xuXG4gIGNvbnN0cnVjdG9yKHByaXZhdGUgdGFnOiBzdHJpbmcsIGF0dHJpYnV0ZXM6IEF0dHJpYnV0ZVtdKSB7XG4gICAgdGhpcy5zb3VyY2UgPSBhdHRyaWJ1dGVzLnNsaWNlKCk7XG4gICAgdGhpcy5uYW1lcyA9IGF0dHJpYnV0ZXMubWFwKGF0dHIgPT4gYXR0ci5uYW1lKTtcbiAgfVxuXG4gIC8vIFRlbXBsYXRlUGFyc2VyIGV4cG9zZXMgbXV0YWJsZSBub2Rlcy4gVmFsdWVzIGNhbiBjaGFuZ2UgaW4gcGxhY2UsIGJ1dFxuICAvLyBjaGFuZ2luZyBhIGRpcmVjdGl2ZSBuYW1lIG9yIHJlcGxhY2luZyBhbiBhdHRyaWJ1dGUgbmVlZHMgYSBuZXcgcGxhbi5cbiAgbWF0Y2hlcyhub2RlOiBFbGVtZW50KSB7XG4gICAgaWYgKG5vZGUubmFtZSAhPT0gdGhpcy50YWcgfHwgdGhpcy5zb3VyY2UubGVuZ3RoICE9PSBub2RlLmF0dHJpYnV0ZXMubGVuZ3RoKSByZXR1cm4gZmFsc2U7XG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCB0aGlzLnNvdXJjZS5sZW5ndGg7IGkrKykge1xuICAgICAgaWYgKHRoaXMuc291cmNlW2ldICE9PSBub2RlLmF0dHJpYnV0ZXNbaV0gfHwgdGhpcy5uYW1lc1tpXSAhPT0gdGhpcy5zb3VyY2VbaV0ubmFtZSkgcmV0dXJuIGZhbHNlO1xuICAgIH1cbiAgICByZXR1cm4gdHJ1ZTtcbiAgfVxuXG4gIHBsYWluOiBBdHRyaWJ1dGVbXSA9IFtdO1xuICBzaG9ydGhhbmQ6IEF0dHJpYnV0ZVtdID0gW107XG4gIGV2ZW50czogQXR0cmlidXRlW10gPSBbXTtcbiAgYXJnczogQXR0cmlidXRlW10gPSBbXTtcbiAgZGlyZWN0aXZlczogUmVjb3JkPHN0cmluZywgQXR0cmlidXRlPiA9IE9iamVjdC5jcmVhdGUobnVsbCk7XG59XG5cbmNvbnN0IGVtcHR5ID0gbmV3IEJpbmRpbmdzKFwiXCIsIFtdKTtcbmNvbnN0IGNhY2hlID0gbmV3IFdlYWtNYXA8RWxlbWVudCwgQmluZGluZ3M+KCk7XG5jb25zdCByZXNlcnZlZCA9IG5ldyBTZXQoW1wiQGlmXCIsIFwiQGVsc2VpZlwiLCBcIkBlbHNlXCIsIFwiQGVhY2hcIiwgXCJAbGV0XCIsIFwiQGtleVwiLCBcIkByZWZcIiwgXCJAYmluZFwiLCBcIkBzbG90XCJdKTtcblxuLy8gVGVtcGxhdGUgbm9kZXMgYXJlIHNoYXJlZCBhY3Jvc3Mgcm93cyBhbmQgaW5zdGFuY2VzLiBPbmx5IGNsYXNzaWZ5IHN5bnRheFxuLy8gaGVyZS4gU2NvcGVzLCBleHByZXNzaW9uIHJlc3VsdHMgYW5kIGRpc3Bvc2VycyBiZWxvbmcgdG8gaW5kaXZpZHVhbCBtb3VudHMuXG5leHBvcnQgZnVuY3Rpb24gYmluZGluZ3Mobm9kZTogRWxlbWVudCkge1xuICBpZiAoIW5vZGUuYXR0cmlidXRlcy5sZW5ndGgpIHJldHVybiBlbXB0eTtcbiAgbGV0IHJlc3VsdCA9IGNhY2hlLmdldChub2RlKTtcbiAgaWYgKHJlc3VsdD8ubWF0Y2hlcyhub2RlKSkgcmV0dXJuIHJlc3VsdDtcbiAgcmVzdWx0ID0gbmV3IEJpbmRpbmdzKG5vZGUubmFtZSwgbm9kZS5hdHRyaWJ1dGVzIGFzIEF0dHJpYnV0ZVtdKTtcbiAgZm9yIChjb25zdCBhdHRyIG9mIG5vZGUuYXR0cmlidXRlcyBhcyBBdHRyaWJ1dGVbXSkge1xuICAgIGNvbnN0IG5hbWUgPSBhdHRyLm5hbWU7XG4gICAgaWYgKCFuYW1lLnN0YXJ0c1dpdGgoXCJAXCIpKSByZXN1bHQucGxhaW4ucHVzaChhdHRyKTtcbiAgICBlbHNlIGlmIChuYW1lLnN0YXJ0c1dpdGgoXCJAb246XCIpKSByZXN1bHQuZXZlbnRzLnB1c2goYXR0cik7XG4gICAgZWxzZSBpZiAobmFtZS5zdGFydHNXaXRoKFwiQDpcIikpIHJlc3VsdC5hcmdzLnB1c2goYXR0cik7XG4gICAgZWxzZSBpZiAocmVzZXJ2ZWQuaGFzKG5hbWUpIHx8IChub2RlLm5hbWUgPT09IFwic2xvdFwiICYmIG5hbWUgPT09IFwiQG5hbWVcIikpIHtcbiAgICAgIHJlc3VsdC5kaXJlY3RpdmVzW25hbWVdID8/PSBhdHRyO1xuICAgIH0gZWxzZSByZXN1bHQuc2hvcnRoYW5kLnB1c2goYXR0cik7XG4gIH1cbiAgY2FjaGUuc2V0KG5vZGUsIHJlc3VsdCk7XG4gIHJldHVybiByZXN1bHQ7XG59XG5cbmV4cG9ydCBmdW5jdGlvbiBjYXB0dXJlU2xvdHMoY2hpbGRyZW46IEtOb2RlW10pIHtcbiAgY29uc3Qgc2xvdHM6IFJlY29yZDxzdHJpbmcsIEtOb2RlW10+ID0gT2JqZWN0LmNyZWF0ZShudWxsKTtcbiAgc2xvdHMuZGVmYXVsdCA9IFtdO1xuICBmb3IgKGNvbnN0IGNoaWxkIG9mIGNoaWxkcmVuKSB7XG4gICAgY29uc3QgYXR0ciA9IGNoaWxkLnR5cGUgPT09IFwiZWxlbWVudFwiICYmIGJpbmRpbmdzKGNoaWxkIGFzIEVsZW1lbnQpLmRpcmVjdGl2ZXNbXCJAc2xvdFwiXTtcbiAgICBjb25zdCBuYW1lID0gYXR0ciA/IGF0dHIudmFsdWUgOiBcImRlZmF1bHRcIjtcbiAgICAoc2xvdHNbbmFtZV0gPz89IFtdKS5wdXNoKGNoaWxkKTtcbiAgfVxuICByZXR1cm4gc2xvdHM7XG59XG4iLCJpbXBvcnQgeyBhYm9ydE93bmVyIH0gZnJvbSBcIi4vYWJvcnRcIjtcbmltcG9ydCB7IGJpbmRpbmdFcnJvciwgZWxlbWVudEVycm9yIH0gZnJvbSBcIi4vZGlhZ25vc3RpY3NcIjtcbmltcG9ydCB7IHR5cGUgQm91bmROb2RlLCB0cmFja0VmZmVjdCwgdHJhY2tCb3VuZGFyeSwgcmVmcmVzaENoaWxkcmVuLCBkZXN0cm95SW5zdGFuY2UsIGRlc3Ryb3lOb2RlLCByZW1vdmVOb2RlIH0gZnJvbSBcIi4vZG9tLWxpZmVjeWNsZVwiO1xuaW1wb3J0IHsgYmluZGluZ0ZhaWxlZCwga2V5ZWRBcmdzLCB0eXBlIENvbXBvbmVudCwgdHlwZSBDb21wb25lbnRDbGFzcywgdHlwZSBDb21wb25lbnRSZWdpc3RyeSB9IGZyb20gXCIuL2NvbXBvbmVudFwiO1xuaW1wb3J0IHsgVGVtcGxhdGVJbnRlcnByZXRlciB9IGZyb20gXCIuL2ludGVycHJldGVyXCI7XG5pbXBvcnQgeyBSb3V0ZXIsIFJvdXRlQ29uZmlnLCB0ZW1wbGF0ZVJvdXRlcyB9IGZyb20gXCIuL3JvdXRlclwiO1xuaW1wb3J0IHsgU2NvcGUsIENhbGxiYWNrU2NvcGUsIExvY2FsU2NvcGUgfSBmcm9tIFwiLi9zY29wZVwiO1xuaW1wb3J0IHsgYmluZEV2ZW50IH0gZnJvbSBcIi4vZXZlbnRzXCI7XG5pbXBvcnQgeyBhdHRyaWJ1dGVXcml0ZXIgfSBmcm9tIFwiLi9hdHRyaWJ1dGVzXCI7XG5pbXBvcnQgeyBiaW5kQ29udHJvbCwgc2VsZWN0aW9uLCBvcHRpb25zQ2hhbmdlZCwgc3luY0NvbnRyb2wgfSBmcm9tIFwiLi9jb250cm9sc1wiO1xuaW1wb3J0IHsgZWZmZWN0LCByZXRhaW5EZXBlbmRlbmNpZXMsIHVudHJhY2tlZCB9IGZyb20gXCIuL3NpZ25hbFwiO1xuaW1wb3J0IHsgcGFyc2VDb21wb25lbnQsIG1vdW50TGF6eSB9IGZyb20gXCIuL2xhenlcIjtcbmltcG9ydCB7IHJlY29uY2lsZSwgdHlwZSBSZXVzZU93bmVyLCB0eXBlIFJvdyB9IGZyb20gXCIuL2tleWVkXCI7XG5pbXBvcnQgeyBCb3VuZGFyeSwgdHlwZSBSZW5kZXJQYXJlbnQgfSBmcm9tIFwiLi9ib3VuZGFyeVwiO1xuaW1wb3J0IHsgYmluZGluZ3MsIGNhcHR1cmVTbG90cyB9IGZyb20gXCIuL3RlbXBsYXRlLWJpbmRpbmdzXCI7XG5pbXBvcnQgeyBxdWV1ZVVwZGF0ZSwgaW5Nb3VudCwgc3luY01vdW50LCB1cGRhdGluZyB9IGZyb20gXCIuL3NjaGVkdWxlclwiO1xuaW1wb3J0ICogYXMgS0Vycm9yQ29kZSBmcm9tIFwiLi90eXBlcy9jb2Rlc1wiO1xuaW1wb3J0IHsgS2FzcGVyRXJyb3IsIEtFcnJvckNvZGVUeXBlIH0gZnJvbSBcIi4vdHlwZXMvZXJyb3JcIjtcbmltcG9ydCB7IG9ic2VydmVSZXN1bHQsIGhhbmRsZUVycm9yLCB0eXBlIEVycm9ySGFuZGxlckZuIH0gZnJvbSBcIi4vZXJyb3ItaGFuZGxlclwiO1xuaW1wb3J0ICogYXMgS05vZGUgZnJvbSBcIi4vdHlwZXMvbm9kZXNcIjtcblxuLy8gRGlmZmVyZW50IGFwcHMgY2FuIHN5bmNocm9ub3VzbHkgY2xhaW0gdGhlIHNhbWUgcm9vdCBkdXJpbmcgY29uc3RydWN0aW9uXG4vLyBvciB0ZWFyZG93bi4gT25seSB0aGUgbGF0ZXN0IG1vdW50IG1heSByZXBsYWNlIGl0cyBjaGlsZHJlbi5cbmNvbnN0IG1vdW50cyA9IG5ldyBXZWFrTWFwPFJlbmRlclBhcmVudCwgb2JqZWN0PigpO1xuXG5mdW5jdGlvbiBpbnN0YW5jZVNjb3BlKGVudGl0eTogb2JqZWN0LCBwYXJlbnQ/OiBTY29wZSkge1xuICBjb25zdCBzY29wZSA9IG5ldyBTY29wZShwYXJlbnQsIGVudGl0eSk7XG4gIHNjb3BlLmNhbGxlciA9IHBhcmVudDtcbiAgc2NvcGUuc2V0KFwiJGluc3RhbmNlXCIsIGVudGl0eSk7XG4gIHJldHVybiBzY29wZTtcbn1cblxuZnVuY3Rpb24gcXVldWVTdHJ1Y3R1cmUoYm91bmRhcnk6IEJvdW5kYXJ5LCB0YXNrOiAoKSA9PiB2b2lkKSB7XG4gIGNvbnN0IGluc3RhbmNlID0gYm91bmRhcnkub3duZXI7XG4gIHF1ZXVlVXBkYXRlKGluc3RhbmNlLCAoKSA9PiB7XG4gICAgaWYgKGJvdW5kYXJ5LmRpc3Bvc2VkIHx8IGJvdW5kYXJ5Lm91dGVyPy5ibG9ja2VyKSByZXR1cm47XG4gICAgdGFzaygpO1xuICAgIGlmICghYm91bmRhcnkuZGlzcG9zZWQpIG9wdGlvbnNDaGFuZ2VkKGJvdW5kYXJ5LnBhcmVudCwgaW5zdGFuY2UpO1xuICB9LCBib3VuZGFyeSk7XG59XG5cbmZ1bmN0aW9uIGNsYWltKGNvbnRhaW5lcjogQm91bmROb2RlKSB7XG4gIGlmIChjb250YWluZXIuJGthc3BlckVmZmVjdHMgPT09IG51bGwpIGRlbGV0ZSBjb250YWluZXIuJGthc3BlckVmZmVjdHM7XG4gIGNvbnN0IHRva2VuID0ge307XG4gIG1vdW50cy5zZXQoY29udGFpbmVyLCB0b2tlbik7XG4gIHJldHVybiB0b2tlbjtcbn1cblxuZnVuY3Rpb24gZGlzcG9zZWQocGFyZW50PzogQm91bmROb2RlIHwgQm91bmRhcnkpIHtcbiAgcmV0dXJuIHBhcmVudCBpbnN0YW5jZW9mIEJvdW5kYXJ5ID8gcGFyZW50LmRpc3Bvc2VkIDogcGFyZW50Py4ka2FzcGVyRWZmZWN0cyA9PT0gbnVsbDtcbn1cblxuZnVuY3Rpb24gaW5zZXJ0KHBhcmVudDogUmVuZGVyUGFyZW50LCBjaGlsZDogQm91bmROb2RlLCB0b2tlbj86IG9iamVjdCkge1xuICAvLyBBIGJpbmRpbmcgb3IgY29tcG9uZW50IGFyZ3VtZW50IGNhbiByZXBsYWNlIGl0cyBvd24gbW91bnQgYmVmb3JlIHRoZVxuICAvLyBuZXcgY2hpbGQgaGFzIGJlZW4gaW5zZXJ0ZWQgYW5kIGJlY29tZSB2aXNpYmxlIHRvIG5vcm1hbCB0ZWFyZG93bi5cbiAgaWYgKGRpc3Bvc2VkKHBhcmVudCkgfHwgKHRva2VuICYmIG1vdW50cy5nZXQocGFyZW50KSAhPT0gdG9rZW4pKSB7XG4gICAgZGVzdHJveU5vZGUoY2hpbGQpO1xuICAgIHJldHVybiBmYWxzZTtcbiAgfVxuICBpZiAocGFyZW50IGluc3RhbmNlb2YgQm91bmRhcnkpIHBhcmVudC5pbnNlcnQoY2hpbGQpO1xuICBlbHNlIHBhcmVudD8uYXBwZW5kQ2hpbGQoY2hpbGQpO1xuICByZXR1cm4gY2hpbGQuJGthc3BlckVmZmVjdHMgIT09IG51bGw7XG59XG5cbnR5cGUgSWZFbHNlTm9kZSA9IFtLTm9kZS5FbGVtZW50PFJlbmRlclBhcmVudD4sIEtOb2RlLkF0dHJpYnV0ZSwgS05vZGUuQXR0cmlidXRlP107XG50eXBlIEJyYW5jaCA9IFJldXNlT3duZXIgJiB7IHNjb3BlOiBTY29wZTsgbWF0Y2g6IElmRWxzZU5vZGUgfTtcblxuZXhwb3J0IGNsYXNzIFRyYW5zcGlsZXIgaW1wbGVtZW50cyBLTm9kZS5LTm9kZVZpc2l0b3I8dm9pZCwgUmVuZGVyUGFyZW50PiB7XG4gIHByaXZhdGUgYnJhbmNoPzogUmV1c2VPd25lcjtcbiAgcHJpdmF0ZSBpbnRlcnByZXRlciA9IG5ldyBUZW1wbGF0ZUludGVycHJldGVyKCk7XG4gIHB1YmxpYyByZWdpc3RyeTogQ29tcG9uZW50UmVnaXN0cnk7XG4gIHB1YmxpYyBtb2RlOiBcImRldmVsb3BtZW50XCIgfCBcInByb2R1Y3Rpb25cIiA9IFwiZGV2ZWxvcG1lbnRcIjtcblxuICByZWFkb25seSBvbkVycm9yPzogRXJyb3JIYW5kbGVyRm47XG5cbiAgY29uc3RydWN0b3Iob3B0aW9ucz86IHsgcmVnaXN0cnk6IENvbXBvbmVudFJlZ2lzdHJ5OyBvbkVycm9yPzogRXJyb3JIYW5kbGVyRm4gfSkge1xuICAgIHRoaXMub25FcnJvciA9IG9wdGlvbnM/Lm9uRXJyb3I7XG4gICAgdGhpcy5yZWdpc3RyeSA9IHsgcm91dGVyOiB7IGNvbXBvbmVudDogUm91dGVyIH0sIC4uLm9wdGlvbnM/LnJlZ2lzdHJ5IH07XG4gIH1cblxuICAvLyBBbGwgbW91bnQgcGF0aHMsIGluY2x1ZGluZyBkZXYgaG90IHJlcGxhY2VtZW50LCBlbnRlciBoZXJlLiBUaGUgbGV4aWNhbFxuICAvLyBwYXJlbnQgY2FuIGRpZmZlciBmcm9tIHRoZSBhY3RpdmUgc2NvcGUgd2hlbiBhIGxhenkgaW1wb3J0IHJlc29sdmVzLlxuICBwcml2YXRlIHJlbmRlckNvbXBvbmVudEluc3RhbmNlKFxuICAgIGluc3RhbmNlOiBDb21wb25lbnQgJiB7ICRzbG90cz86IFJlY29yZDxzdHJpbmcsIHVua25vd24+IH0sXG4gICAgbm9kZXM6IEtOb2RlLktOb2RlW10sXG4gICAgZWxlbWVudDogSFRNTEVsZW1lbnQsXG4gICAgcGFyZW50PzogU2NvcGUsXG4gICAgc2xvdHM/OiBSZWNvcmQ8c3RyaW5nLCB1bmtub3duPixcbiAgICBicmFuY2ggPSB0aGlzLmJyYW5jaFxuICApOiB2b2lkIHtcbiAgICBsZXQgcmVuZGVyaW5nID0gZmFsc2UsIHBlbmRpbmcgPSBmYWxzZTtcbiAgICBjb25zdCBjcmVhdGVkSW4gPSBwYXJlbnQgJiYgc3luY01vdW50O1xuICAgIGNvbnN0IHJlbmRlciA9IChpbml0aWFsOiBib29sZWFuKSA9PiB1bnRyYWNrZWQoKCkgPT4gdGhpcy5yZW5kZXJJbih0aGlzLmludGVycHJldGVyLnNjb3BlLCBicmFuY2gsICgpID0+IHtcbiAgICAgIGNvbnN0IHNpZ25hbCA9IGluc3RhbmNlLiRhYm9ydENvbnRyb2xsZXI/LnNpZ25hbDtcbiAgICAgIGlmIChzaWduYWw/LmFib3J0ZWQpIHJldHVybjtcbiAgICAgIGlmIChyZW5kZXJpbmcpIHtcbiAgICAgICAgcGVuZGluZyA9IHRydWU7XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cbiAgICAgIHJlbmRlcmluZyA9IHRydWU7XG4gICAgICB0cnkge1xuICAgICAgICBsZXQgcGFzcyA9IDA7XG4gICAgICAgIGRvIHtcbiAgICAgICAgICBpZiAocGFzcyA9PT0gMTAwKSB0aHJvdyBFcnJvcihcIlJlY3Vyc2l2ZSBjb21wb25lbnQgdXBkYXRlIGxpbWl0IGV4Y2VlZGVkXCIpO1xuICAgICAgICAgIGlmICghaW5pdGlhbCB8fCBwYXNzKSB7XG4gICAgICAgICAgICB0aGlzLmRlc3Ryb3koZWxlbWVudCk7XG4gICAgICAgICAgICBpZiAoc2lnbmFsPy5hYm9ydGVkKSByZXR1cm47XG4gICAgICAgICAgICBlbGVtZW50LnJlcGxhY2VDaGlsZHJlbigpO1xuICAgICAgICAgIH1cbiAgICAgICAgICAvLyBSZXF1ZXN0cyBmcm9tIG9uRGVzdHJveSBhcmUgc2F0aXNmaWVkIGJ5IHRoZSByZW5kZXIgYWJvdXQgdG8gcnVuLlxuICAgICAgICAgIHBlbmRpbmcgPSBmYWxzZTtcbiAgICAgICAgICBpZiAoc2xvdHMpIGluc3RhbmNlLiRzbG90cyA9IHNsb3RzO1xuICAgICAgICAgIHRoaXMuaW50ZXJwcmV0ZXIuc2NvcGUgPSBpbnN0YW5jZVNjb3BlKGluc3RhbmNlLCBwYXJlbnQpO1xuICAgICAgICAgIC8vIEEgc2libGluZyBjYW4gcmVxdWVzdCByZW5kZXIoKSBkdXJpbmcgc2V0dXAuIFNoYXJlIGl0cyBtb3VudFxuICAgICAgICAgIC8vIG9ubHkgd2hpbGUgdGhhdCBvcmlnaW5hbCByZW5kZXIgaXMgc3RpbGwgaW4gcHJvZ3Jlc3MuXG4gICAgICAgICAgY29uc3QgbW91bnQgPSBjcmVhdGVkSW4gJiYgY3JlYXRlZEluID09PSBzeW5jTW91bnQgPyBjcmVhdGVkSW4gOiB1bmRlZmluZWQ7XG4gICAgICAgICAgaW5Nb3VudCgoKSA9PiB0aGlzLmNyZWF0ZVNpYmxpbmdzKG5vZGVzLCBlbGVtZW50KSwgbW91bnQpO1xuICAgICAgICAgIGlmIChpbml0aWFsICYmICFwYXNzICYmICFzaWduYWw/LmFib3J0ZWQpIG9ic2VydmVSZXN1bHQoaW5zdGFuY2Uub25Nb3VudD8uKCksIGluc3RhbmNlKTtcbiAgICAgICAgICBpZiAoIXBlbmRpbmcgJiYgIXNpZ25hbD8uYWJvcnRlZCAmJiB1cGRhdGluZyAhPT0gaW5zdGFuY2UpIG9ic2VydmVSZXN1bHQoaW5zdGFuY2Uub25SZW5kZXI/LigpLCBpbnN0YW5jZSk7XG4gICAgICAgICAgcGFzcysrO1xuICAgICAgICB9IHdoaWxlIChwZW5kaW5nICYmICFzaWduYWw/LmFib3J0ZWQpO1xuICAgICAgfSBjYXRjaCAoZXJyb3IpIHtcbiAgICAgICAgaWYgKChlbGVtZW50IGFzIEJvdW5kTm9kZSkuJGthc3Blckluc3RhbmNlID09PSBpbnN0YW5jZSkge1xuICAgICAgICAgIC8vIFRoZSBjYWxsZXIgb3ducyB0aGUgaG9zdC4gSG90IHJlcGxhY2VtZW50IGNhbiByZXVzZSBpdCBhZnRlclxuICAgICAgICAgIC8vIGEgZmFpbGVkIGVkaXQ7IG1hbnVhbCByZW5kZXIoKSBjYW4gcmV0cnkgd2l0aCB0aGUgc2FtZSBpbnN0YW5jZS5cbiAgICAgICAgICBpZiAoaW5pdGlhbCkgdGhpcy5kZXN0cm95SW5zdGFuY2UoZWxlbWVudCk7XG4gICAgICAgICAgdGhpcy5kZXN0cm95KGVsZW1lbnQpO1xuICAgICAgICAgIGVsZW1lbnQucmVwbGFjZUNoaWxkcmVuKCk7XG4gICAgICAgIH1cbiAgICAgICAgdGhyb3cgZXJyb3I7XG4gICAgICB9IGZpbmFsbHkge1xuICAgICAgICByZW5kZXJpbmcgPSBmYWxzZTtcbiAgICAgIH1cbiAgICB9KSk7XG4gICAgaW5zdGFuY2UuJHJlbmRlciA9ICgpID0+IHJlbmRlcihmYWxzZSk7XG4gICAgcmVuZGVyKHRydWUpO1xuICB9XG5cbiAgcHVibGljIHJlc29sdmVOb2Rlcyh0YWc6IHN0cmluZyk6IEtOb2RlLktOb2RlW10ge1xuICAgIGNvbnN0IGVudHJ5ID0gdGhpcy5yZWdpc3RyeVt0YWddO1xuICAgIHJldHVybiBlbnRyeS5ub2RlcyA/Pz0gcGFyc2VDb21wb25lbnQoZW50cnkuY29tcG9uZW50IGFzIENvbXBvbmVudENsYXNzKTtcbiAgfVxuXG4gIHByaXZhdGUgYmluZE1ldGhvZHMoZW50aXR5OiBhbnkpOiB2b2lkIHtcbiAgICBpZiAoIWVudGl0eSB8fCB0eXBlb2YgZW50aXR5ICE9PSBcIm9iamVjdFwiKSByZXR1cm47XG5cbiAgICBsZXQgcHJvdG8gPSBPYmplY3QuZ2V0UHJvdG90eXBlT2YoZW50aXR5KTtcbiAgICB3aGlsZSAocHJvdG8gJiYgcHJvdG8gIT09IE9iamVjdC5wcm90b3R5cGUpIHtcbiAgICAgIGZvciAoY29uc3Qga2V5IG9mIE9iamVjdC5nZXRPd25Qcm9wZXJ0eU5hbWVzKHByb3RvKSkge1xuICAgICAgICBpZiAoT2JqZWN0LmdldE93blByb3BlcnR5RGVzY3JpcHRvcihwcm90bywga2V5KT8uZ2V0KSBjb250aW51ZTtcbiAgICAgICAgaWYgKFxuICAgICAgICAgIHR5cGVvZiBlbnRpdHlba2V5XSA9PT0gXCJmdW5jdGlvblwiICYmXG4gICAgICAgICAga2V5ICE9PSBcImNvbnN0cnVjdG9yXCIgJiZcbiAgICAgICAgICAhT2JqZWN0LnByb3RvdHlwZS5oYXNPd25Qcm9wZXJ0eS5jYWxsKGVudGl0eSwga2V5KVxuICAgICAgICApIHtcbiAgICAgICAgICBlbnRpdHlba2V5XSA9IGVudGl0eVtrZXldLmJpbmQoZW50aXR5KTtcbiAgICAgICAgfVxuICAgICAgfVxuICAgICAgcHJvdG8gPSBPYmplY3QuZ2V0UHJvdG90eXBlT2YocHJvdG8pO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgc2NvcGVkRWZmZWN0KG5vZGU6IEtOb2RlLktOb2RlLCBmbjogKCkgPT4gdm9pZCk6ICgpID0+IHZvaWQge1xuICAgIHJldHVybiBlZmZlY3QodGhpcy5zY29wZWRSZWZyZXNoKGZuLCBub2RlKSk7XG4gIH1cblxuICAvLyBCb3RoIGRpcmVjdCBrZXllZCByZWZyZXNoZXMgYW5kIGVmZmVjdHMgcnVuIGluIHRoZWlyIGNhcHR1cmVkIHNjb3BlLlxuICAvLyBBIHN5bmNocm9ub3VzIGZhaWx1cmUgZHVyaW5nIGVmZmVjdCBzZXR1cCBtdXN0IHJvbGwgYmFjayB0aGUgbW91bnQuXG4gIHByaXZhdGUgc2NvcGVkUmVmcmVzaChmbjogKCkgPT4gdm9pZCwgbm9kZT86IEtOb2RlLktOb2RlKTogKCkgPT4gdm9pZCB7XG4gICAgY29uc3Qgc2NvcGUgPSB0aGlzLmludGVycHJldGVyLnNjb3BlO1xuICAgIGNvbnN0IG1vdW50ID0gc3luY01vdW50O1xuICAgIGNvbnN0IGJyYW5jaCA9IHRoaXMuYnJhbmNoO1xuICAgIGNvbnN0IHJlZnJlc2ggPSAoKTogdm9pZCA9PiB7XG4gICAgICAvLyBBIGhvb2sgaW4gYW5vdGhlciBtb3VudCBtYXkgd3JpdGUgb25lIG9mIG91ciBzaWduYWxzLiBQcmVzZXJ2ZVxuICAgICAgLy8gdGhpcyBiaW5kaW5nJ3MgcXVldWVkIHVwZGF0ZSBvcmRlciBhbmQgaXRzIG93biBlcnJvciBoYW5kbGluZy5cbiAgICAgIGlmIChzeW5jTW91bnQgJiYgc3luY01vdW50ICE9PSBtb3VudCkgcmV0dXJuIGluTW91bnQocmVmcmVzaCwgbnVsbCk7XG4gICAgICBpZiAobm9kZSAmJiBicmFuY2g/LmJvdW5kYXJ5LmJsb2NrZXIpIHJldHVybiByZXRhaW5EZXBlbmRlbmNpZXMoKTtcbiAgICAgIHRyeSB7XG4gICAgICAgIHRoaXMucmVuZGVySW4oc2NvcGUsIGJyYW5jaCwgZm4pO1xuICAgICAgfSBjYXRjaCAoY2F1c2UpIHtcbiAgICAgICAgY29uc3QgaW5zdGFuY2UgPSBzY29wZS5nZXQoXCIkaW5zdGFuY2VcIik7XG4gICAgICAgIGNvbnN0IGVycm9yID0gbm9kZSA/IGJpbmRpbmdFcnJvcihjYXVzZSwgaW5zdGFuY2UsIG5vZGUsIHRoaXMubW9kZSkgOiBjYXVzZTtcbiAgICAgICAgaWYgKG5vZGUgJiYgc3luY01vdW50KSB0aHJvdyBlcnJvcjtcbiAgICAgICAgYmluZGluZ0ZhaWxlZChjYXVzZSk7XG4gICAgICAgIHVudHJhY2tlZCgoKSA9PiBoYW5kbGVFcnJvcihlcnJvciwgXCJyZW5kZXJcIiwgaW5zdGFuY2UpKTtcbiAgICAgIH1cbiAgICB9O1xuICAgIHJldHVybiByZWZyZXNoO1xuICB9XG5cbiAgcHVibGljIHRyYW5zcGlsZShcbiAgICBub2RlczogS05vZGUuS05vZGVbXSxcbiAgICBlbnRpdHk6IGFueSxcbiAgICBjb250YWluZXI6IEVsZW1lbnRcbiAgKTogTm9kZSB7XG4gICAgY29uc3QgbW91bnQgPSBjbGFpbShjb250YWluZXIpO1xuICAgIHRoaXMuZGVzdHJveShjb250YWluZXIpO1xuICAgIGlmIChtb3VudHMuZ2V0KGNvbnRhaW5lcikgIT09IG1vdW50KSByZXR1cm4gY29udGFpbmVyO1xuICAgIGNvbnRhaW5lci5yZXBsYWNlQ2hpbGRyZW4oKTtcbiAgICB0aGlzLmJpbmRNZXRob2RzKGVudGl0eSk7XG4gICAgY29uc3Qgc2NvcGUgPSBpbnN0YW5jZVNjb3BlKGVudGl0eSk7XG4gICAgdHJ5IHtcbiAgICAgIHRoaXMucmVuZGVySW4oc2NvcGUsIHVuZGVmaW5lZCwgKCkgPT4gaW5Nb3VudCgoKSA9PiB0aGlzLmNyZWF0ZVNpYmxpbmdzKG5vZGVzLCBjb250YWluZXIsIG1vdW50KSwgbW91bnQpKTtcbiAgICAgIHJldHVybiBjb250YWluZXI7XG4gICAgfSBjYXRjaCAoZXJyb3IpIHtcbiAgICAgIGlmIChtb3VudHMuZ2V0KGNvbnRhaW5lcikgPT09IG1vdW50KSB0aGlzLmRlc3Ryb3koY29udGFpbmVyKTtcbiAgICAgIGlmIChtb3VudHMuZ2V0KGNvbnRhaW5lcikgPT09IG1vdW50KSBjb250YWluZXIucmVwbGFjZUNoaWxkcmVuKCk7XG4gICAgICB0aHJvdyBlcnJvcjtcbiAgICB9XG4gIH1cblxuICAvLyBLZWVwIHRoZSBwdWJsaWMgRE9NIHZpc2l0b3Igc2lnbmF0dXJlcy4gSW50ZXJuYWwgdmlzaXRzIGNhbiBhbHNvXG4gIC8vIHRhcmdldCB0aGUgY29tbWVudCByYW5nZSBvZiBhIHN0cnVjdHVyYWwgZGlyZWN0aXZlLlxuICBwdWJsaWMgdmlzaXRFbGVtZW50S05vZGUobm9kZTogS05vZGUuRWxlbWVudCwgcGFyZW50PzogTm9kZSk6IHZvaWQ7XG4gIHB1YmxpYyB2aXNpdEVsZW1lbnRLTm9kZShub2RlOiBLTm9kZS5FbGVtZW50LCBwYXJlbnQ/OiBSZW5kZXJQYXJlbnQpOiB2b2lkIHtcbiAgICB0aGlzLmNyZWF0ZUVsZW1lbnQobm9kZSwgcGFyZW50KTtcbiAgfVxuXG4gIHB1YmxpYyB2aXNpdFRleHRLTm9kZShub2RlOiBLTm9kZS5UZXh0LCBwYXJlbnQ/OiBOb2RlKTogdm9pZDtcbiAgcHVibGljIHZpc2l0VGV4dEtOb2RlKG5vZGU6IEtOb2RlLlRleHQsIHBhcmVudD86IFJlbmRlclBhcmVudCk6IHZvaWQge1xuICAgIGNvbnN0IGR5bmFtaWMgPSBub2RlLnZhbHVlLmluY2x1ZGVzKFwie3tcIik7XG4gICAgY29uc3QgdGV4dCA9IGRvY3VtZW50LmNyZWF0ZVRleHROb2RlKGR5bmFtaWMgPyBcIlwiIDogbm9kZS52YWx1ZSk7XG4gICAgaWYgKCFpbnNlcnQocGFyZW50LCB0ZXh0KSB8fCAhZHluYW1pYykgcmV0dXJuO1xuICAgIGNvbnN0IGJvdW5kYXJ5ID0gdGhpcy5icmFuY2g/LmJvdW5kYXJ5O1xuICAgIGNvbnN0IHN0b3AgPSB0aGlzLnNjb3BlZEVmZmVjdChub2RlLCAoKSA9PiB7XG4gICAgICBjb25zdCBuZXdWYWx1ZSA9IHRoaXMuaW50ZXJwcmV0ZXIucmVuZGVyKG5vZGUudmFsdWUpO1xuICAgICAgY29uc3QgaW5zdGFuY2UgPSB0aGlzLmludGVycHJldGVyLnNjb3BlLmdldChcIiRpbnN0YW5jZVwiKTtcbiAgICAgIHF1ZXVlVXBkYXRlKGluc3RhbmNlLCAoKSA9PiB7XG4gICAgICAgIGlmICghZGlzcG9zZWQodGV4dCkgJiYgIWJvdW5kYXJ5Py5ibG9ja2VyICYmIHRleHQuZGF0YSAhPT0gbmV3VmFsdWUpIHtcbiAgICAgICAgICB0ZXh0LmRhdGEgPSBuZXdWYWx1ZTtcbiAgICAgICAgICBvcHRpb25zQ2hhbmdlZCh0ZXh0LnBhcmVudE5vZGUsIGluc3RhbmNlKTtcbiAgICAgICAgfVxuICAgICAgfSwgdGV4dCk7XG4gICAgfSk7XG4gICAgdHJhY2tFZmZlY3QodGV4dCwgc3RvcCk7XG4gIH1cblxuICBwdWJsaWMgdmlzaXRBdHRyaWJ1dGVLTm9kZShub2RlOiBLTm9kZS5BdHRyaWJ1dGUsIHBhcmVudD86IE5vZGUpOiB2b2lkIHtcbiAgICBpZiAoIXBhcmVudCkgcmV0dXJuO1xuICAgIGNvbnN0IGVsZW1lbnQgPSBwYXJlbnQgYXMgRWxlbWVudDtcbiAgICBpZiAoIW5vZGUudmFsdWUuaW5jbHVkZXMoXCJ7e1wiKSkge1xuICAgICAgZWxlbWVudC5zZXRBdHRyaWJ1dGUobm9kZS5uYW1lLCBub2RlLnZhbHVlKTtcbiAgICAgIHJldHVybjtcbiAgICB9XG4gICAgLy8gQXR0cmlidXRlcyBjYW4gYmUgcmVwbGFjZWQgaW5kZXBlbmRlbnRseSBvZiB0aGVpciBlbGVtZW50LlxuICAgIHRyYWNrRWZmZWN0KGVsZW1lbnQsIHRoaXMuc2NvcGVkRWZmZWN0KG5vZGUsICgpID0+IHtcbiAgICAgIEVsZW1lbnQucHJvdG90eXBlLnNldEF0dHJpYnV0ZS5jYWxsKGVsZW1lbnQsIG5vZGUubmFtZSwgdGhpcy5pbnRlcnByZXRlci5yZW5kZXIobm9kZS52YWx1ZSkpO1xuICAgICAgaWYgKG5vZGUubmFtZSA9PT0gXCJ2YWx1ZVwiKSB7XG4gICAgICAgIGlmIChlbGVtZW50IGluc3RhbmNlb2YgSFRNTE9wdGlvbkVsZW1lbnQpIG9wdGlvbnNDaGFuZ2VkKGVsZW1lbnQsIHRoaXMuaW50ZXJwcmV0ZXIuc2NvcGUuZ2V0KFwiJGluc3RhbmNlXCIpKTtcbiAgICAgICAgZWxzZSBpZiAoZWxlbWVudCBpbnN0YW5jZW9mIEhUTUxJbnB1dEVsZW1lbnQpIHN5bmNDb250cm9sKGVsZW1lbnQpO1xuICAgICAgfVxuICAgIH0pKTtcbiAgfVxuXG4gIHB1YmxpYyB2aXNpdENvbW1lbnRLTm9kZShfbm9kZTogS05vZGUuQ29tbWVudCwgX3BhcmVudD86IE5vZGUpOiB2b2lkIHtcbiAgICAvLyB0ZW1wbGF0ZSBjb21tZW50cyBhcmUgc3RyaXBwZWQgZnJvbSBET00gb3V0cHV0XG4gIH1cblxuICAvLyBTbG90IGNvbnRlbnRzIGhhdmUgdGhlIGNhbGxlcidzIGxleGljYWwgc2NvcGUgYnV0IGJlbG9uZyB0byB0aGUgYnJhbmNoXG4gIC8vIHRoYXQgcmVuZGVyZWQgdGhlbS4gQ2FycnkgYm90aCB0aHJvdWdoIG5lc3RlZCBzdHJ1Y3R1cmFsIHVwZGF0ZXMuXG4gIHByaXZhdGUgcmVuZGVySW48VD4oc2NvcGU6IFNjb3BlLCBicmFuY2g6IFJldXNlT3duZXIgfCB1bmRlZmluZWQsIHJlbmRlcjogKCkgPT4gVCk6IFQge1xuICAgIGNvbnN0IHByZXZpb3VzID0gdGhpcy5pbnRlcnByZXRlci5zY29wZTtcbiAgICBjb25zdCBlbmNsb3NpbmcgPSB0aGlzLmJyYW5jaDtcbiAgICB0aGlzLmludGVycHJldGVyLnNjb3BlID0gc2NvcGU7XG4gICAgdGhpcy5icmFuY2ggPSBicmFuY2g7XG4gICAgdHJ5IHtcbiAgICAgIHJldHVybiByZW5kZXIoKTtcbiAgICB9IGZpbmFsbHkge1xuICAgICAgdGhpcy5icmFuY2ggPSBlbmNsb3Npbmc7XG4gICAgICB0aGlzLmludGVycHJldGVyLnNjb3BlID0gcHJldmlvdXM7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBkb0lmKGV4cHJlc3Npb25zOiBJZkVsc2VOb2RlW10sIHBhcmVudDogUmVuZGVyUGFyZW50KTogdm9pZCB7XG4gICAgY29uc3QgYm91bmRhcnkgPSBuZXcgQm91bmRhcnkocGFyZW50LCBcImlmXCIsIHRoaXMuYnJhbmNoPy5ib3VuZGFyeSwgdGhpcy5pbnRlcnByZXRlci5zY29wZS5nZXQoXCIkaW5zdGFuY2VcIikpO1xuICAgIGxldCBhY3RpdmU6IEJyYW5jaCB8IHVuZGVmaW5lZDtcblxuICAgIHRyYWNrQm91bmRhcnkoYm91bmRhcnksICgpID0+IHRoaXMuc2NvcGVkRWZmZWN0KGV4cHJlc3Npb25zWzBdWzFdLCAoKSA9PiB7XG4gICAgICBjb25zdCBwYXJlbnQgPSBuZXcgU2NvcGUodGhpcy5pbnRlcnByZXRlci5zY29wZSk7XG4gICAgICBsZXQgc2NvcGUgPSBwYXJlbnQ7XG4gICAgICBsZXQgbWF0Y2g6IElmRWxzZU5vZGUgfCB1bmRlZmluZWQ7XG4gICAgICBsZXQgc291cmNlOiBLTm9kZS5BdHRyaWJ1dGU7XG4gICAgICB0cnkge1xuICAgICAgICAvLyBBbHRlcm5hdGUgZGVjbGFyYXRpb25zIGFyZSBsb2NhbCB0byB0aGVpciBvd24gY29uZGl0aW9uIGFuZCBib2R5LlxuICAgICAgICBtYXRjaCA9IGV4cHJlc3Npb25zLmZpbmQoKFssIGF0dHIsIGxvY2FsXSkgPT4ge1xuICAgICAgICAgIHNjb3BlID0gbG9jYWwgPyBuZXcgTG9jYWxTY29wZShwYXJlbnQpIDogcGFyZW50O1xuICAgICAgICAgIGlmIChsb2NhbCkge1xuICAgICAgICAgICAgc291cmNlID0gbG9jYWw7XG4gICAgICAgICAgICB0aGlzLmludGVycHJldGVyLmV4ZWN1dGUobG9jYWwudmFsdWUsIHNjb3BlKTtcbiAgICAgICAgICB9XG4gICAgICAgICAgc291cmNlID0gYXR0cjtcbiAgICAgICAgICByZXR1cm4gYXR0ci5uYW1lID09PSBcIkBlbHNlXCIgfHwgdGhpcy5pbnRlcnByZXRlci5leGVjdXRlKGF0dHIudmFsdWUsIHNjb3BlKTtcbiAgICAgICAgfSk7XG4gICAgICB9IGNhdGNoIChlcnJvcikge1xuICAgICAgICAvLyBBIGZhaWxlZCBicmFuY2ggbXVzdCBub3QgbGVhdmUgY29udHJvbHMgYm91bmQgdG8gYSBwcmV2aW91cyBpdGVtLlxuICAgICAgICBxdWV1ZVN0cnVjdHVyZShib3VuZGFyeSwgKCkgPT4ge1xuICAgICAgICAgIGFjdGl2ZSA9IHVuZGVmaW5lZDtcbiAgICAgICAgICBib3VuZGFyeS5jbGVhcigpO1xuICAgICAgICB9KTtcbiAgICAgICAgYmluZGluZ0ZhaWxlZChlcnJvcik7XG4gICAgICAgIHRocm93IGJpbmRpbmdFcnJvcihlcnJvciwgYm91bmRhcnkub3duZXIsIHNvdXJjZSwgdGhpcy5tb2RlKTtcbiAgICAgIH1cbiAgICAgIHF1ZXVlU3RydWN0dXJlKGJvdW5kYXJ5LCAoKSA9PiB7XG4gICAgICAgIGNvbnN0IGZpcnN0ID0gYm91bmRhcnkuc3RhcnQubmV4dFNpYmxpbmc7XG4gICAgICAgIGlmIChhY3RpdmUgJiYgYWN0aXZlLm1hdGNoID09PSBtYXRjaCAmJiAhYWN0aXZlLmZhaWxlZCkge1xuICAgICAgICAgIC8vIFJlZnJlc2ggY29uZGl0aW9uIGFzc2lnbm1lbnRzIHdpdGhvdXQgbG9zaW5nIHRoZSBtb3VudGVkIHJlZmVyZW5jZS5cbiAgICAgICAgICBzY29wZS5zZXQoXCIkcmVmXCIsIGFjdGl2ZS5zY29wZS52YWx1ZXMuJHJlZik7XG4gICAgICAgICAgYWN0aXZlLnNjb3BlLnBhcmVudCA9IHNjb3BlLnBhcmVudDtcbiAgICAgICAgICBhY3RpdmUuc2NvcGUuaW5pdChzY29wZS52YWx1ZXMpO1xuICAgICAgICAgIHJlZnJlc2hDaGlsZHJlbihmaXJzdCwgYm91bmRhcnkuZW5kKTtcbiAgICAgICAgICByZXR1cm47XG4gICAgICAgIH1cbiAgICAgICAgYWN0aXZlID0gdW5kZWZpbmVkO1xuICAgICAgICBib3VuZGFyeS5jbGVhcigpO1xuICAgICAgICBpZiAoIW1hdGNoIHx8IGJvdW5kYXJ5LmRpc3Bvc2VkKSByZXR1cm47XG4gICAgICAgIGNvbnN0IGJyYW5jaCA9IHsgbWF0Y2g6IG1hdGNoLCBzY29wZTogc2NvcGUsIGJvdW5kYXJ5OiBib3VuZGFyeSB9O1xuICAgICAgICB0cnkge1xuICAgICAgICAgIHRoaXMucmVuZGVySW4oc2NvcGUsIGJyYW5jaCwgKCkgPT4gbWF0Y2hbMF0uYWNjZXB0KHRoaXMsIGJvdW5kYXJ5KSk7XG4gICAgICAgICAgaWYgKHNjb3BlLmtleWVkKSBhY3RpdmUgPSBicmFuY2g7XG4gICAgICAgIH0gY2F0Y2ggKGVycm9yKSB7XG4gICAgICAgICAgLy8gQSBmcmFnbWVudCBtYXkgYWxyZWFkeSBoYXZlIG1vdW50ZWQgc2libGluZ3MgYmVmb3JlIGEgY2hpbGQgZmFpbGVkLlxuICAgICAgICAgIGJvdW5kYXJ5LmNsZWFyKCk7XG4gICAgICAgICAgdGhyb3cgZXJyb3I7XG4gICAgICAgIH1cbiAgICAgIH0pO1xuICAgIH0pKTtcbiAgfVxuXG4gIHByaXZhdGUgZG9FYWNoKGVhY2g6IEtOb2RlLkF0dHJpYnV0ZSwgbm9kZTogS05vZGUuRWxlbWVudCwgcGFyZW50OiBSZW5kZXJQYXJlbnQpIHtcbiAgICBjb25zdCBrZXlBdHRyID0gYmluZGluZ3Mobm9kZSkuZGlyZWN0aXZlc1tcIkBrZXlcIl07XG4gICAgY29uc3Qgb3JpZ2luYWxTY29wZSA9IHRoaXMuaW50ZXJwcmV0ZXIuc2NvcGU7XG4gICAgY29uc3QgYm91bmRhcnkgPSBuZXcgQm91bmRhcnkocGFyZW50LCBcImVhY2hcIiwgdGhpcy5icmFuY2g/LmJvdW5kYXJ5LCBvcmlnaW5hbFNjb3BlLmdldChcIiRpbnN0YW5jZVwiKSk7XG4gICAgY29uc3QgbW91bnRlZCA9IGtleUF0dHIgJiYgbmV3IE1hcDx1bmtub3duLCBSb3c+KCk7XG5cbiAgICBjb25zdCBicmFuY2ggPSB7IGJvdW5kYXJ5OiBib3VuZGFyeSB9O1xuICAgIGNvbnN0IHJlbmRlciA9IChzY29wZTogU2NvcGUsIHRhcmdldDogQm91bmRhcnksIG93bmVyID0gYnJhbmNoKSA9PlxuICAgICAgdGhpcy5yZW5kZXJJbihzY29wZSwgb3duZXIsICgpID0+IHRoaXMuY3JlYXRlRWxlbWVudChub2RlLCB0YXJnZXQpKTtcblxuICAgIHRyYWNrQm91bmRhcnkoYm91bmRhcnksICgpID0+IHRoaXMuc2NvcGVkRWZmZWN0KGVhY2gsICgpID0+IHtcbiAgICAgIGxldCB0YXNrOiAoKSA9PiB2b2lkO1xuICAgICAgdHJ5IHtcbiAgICAgICAgY29uc3QgW25hbWUsIGluZGV4S2V5LCBpdGVyYWJsZV0gPSB0aGlzLmludGVycHJldGVyLmV4ZWN1dGUoZWFjaC52YWx1ZSwgb3JpZ2luYWxTY29wZSwgdHJ1ZSk7XG4gICAgICAgIGxldCBpbmRleCA9IDA7XG4gICAgICAgIGNvbnN0IHJvd1Njb3BlID0gKGl0ZW06IHVua25vd24pID0+IHtcbiAgICAgICAgICBjb25zdCBzY29wZSA9IG5ldyBTY29wZShvcmlnaW5hbFNjb3BlLCB7IFtuYW1lXTogaXRlbSB9LCAhIWtleUF0dHIpO1xuICAgICAgICAgIGlmIChpbmRleEtleSkgc2NvcGUuc2V0KGluZGV4S2V5LCBpbmRleCsrKTtcbiAgICAgICAgICByZXR1cm4gc2NvcGU7XG4gICAgICAgIH07XG5cbiAgICAgICAgLy8gRXZhbHVhdGUga2V5cyB3aGlsZSB0aGUgbG9vcCBlZmZlY3QgaXMgYWN0aXZlIHNvIHNpZ25hbCByZWFkcyBhcmUgdHJhY2tlZC5cbiAgICAgICAgaWYgKGtleUF0dHIpIHtcbiAgICAgICAgICBjb25zdCBwZW5kaW5nID0gbmV3IE1hcDx1bmtub3duLCBTY29wZT4oKTtcbiAgICAgICAgICBmb3IgKGNvbnN0IGl0ZW0gb2YgaXRlcmFibGUpIHtcbiAgICAgICAgICAgIGNvbnN0IHNjb3BlID0gcm93U2NvcGUoaXRlbSk7XG4gICAgICAgICAgICBjb25zdCBrZXkgPSB0aGlzLmludGVycHJldGVyLmV4ZWN1dGUoa2V5QXR0ci52YWx1ZSwgc2NvcGUpO1xuICAgICAgICAgICAgaWYgKHRoaXMubW9kZSA9PT0gXCJkZXZlbG9wbWVudFwiICYmIHBlbmRpbmcuaGFzKGtleSkpIHtcbiAgICAgICAgICAgICAgY29uc29sZS53YXJuKGBbS2FzcGVyXSBEdXBsaWNhdGUga2V5IGRldGVjdGVkIGluIEBlYWNoOiBcIiR7a2V5fVwiLiBVc2UgdW5pcXVlIGtleXMuYCk7XG4gICAgICAgICAgICB9XG4gICAgICAgICAgICBwZW5kaW5nLnNldChrZXksIHNjb3BlKTtcbiAgICAgICAgICB9XG4gICAgICAgICAgdGFzayA9ICgpID0+IHJlY29uY2lsZShib3VuZGFyeSwgbW91bnRlZCwgcGVuZGluZywgbm9kZS5uYW1lID09PSBcInZvaWRcIiB8fCBub2RlLm5hbWUgPT09IFwic2xvdFwiLCByZW5kZXIpO1xuICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgIHRhc2sgPSAoKSA9PiB7XG4gICAgICAgICAgICBib3VuZGFyeS5jbGVhcigpO1xuICAgICAgICAgICAgZm9yIChjb25zdCBpdGVtIG9mIGl0ZXJhYmxlKSB7XG4gICAgICAgICAgICAgIGlmIChib3VuZGFyeS5kaXNwb3NlZCkgYnJlYWs7XG4gICAgICAgICAgICAgIHJlbmRlcihyb3dTY29wZShpdGVtKSwgYm91bmRhcnkpO1xuICAgICAgICAgICAgfVxuICAgICAgICAgIH07XG4gICAgICAgIH1cbiAgICAgIH0gY2F0Y2ggKGVycm9yKSB7XG4gICAgICAgIHF1ZXVlU3RydWN0dXJlKGJvdW5kYXJ5LCAoKSA9PiB7XG4gICAgICAgICAgbW91bnRlZD8uY2xlYXIoKTtcbiAgICAgICAgICBib3VuZGFyeS5jbGVhcigpO1xuICAgICAgICB9KTtcbiAgICAgICAgdGhyb3cgZXJyb3I7XG4gICAgICB9XG4gICAgICBxdWV1ZVN0cnVjdHVyZShib3VuZGFyeSwgdGFzayk7XG4gICAgfSkpO1xuICB9XG5cbiAgcHJpdmF0ZSBjcmVhdGVTaWJsaW5ncyhub2RlczogS05vZGUuS05vZGU8UmVuZGVyUGFyZW50PltdLCBwYXJlbnQ/OiBSZW5kZXJQYXJlbnQsIG1vdW50ID0gbW91bnRzLmdldChwYXJlbnQpKTogdm9pZCB7XG4gICAgbGV0IGN1cnJlbnQgPSAwO1xuICAgIGNvbnN0IGluaXRpYWxTY29wZSA9IHRoaXMuaW50ZXJwcmV0ZXIuc2NvcGU7XG5cbiAgICBjb25zdCBvd25lciA9IGluaXRpYWxTY29wZS5nZXQoXCIkaW5zdGFuY2VcIik/LiRhYm9ydENvbnRyb2xsZXI/LnNpZ25hbDtcbiAgICB3aGlsZSAoY3VycmVudCA8IG5vZGVzLmxlbmd0aCAmJiAhb3duZXI/LmFib3J0ZWQpIHtcbiAgICAgIGlmIChkaXNwb3NlZChwYXJlbnQpIHx8IChtb3VudCAmJiBtb3VudHMuZ2V0KHBhcmVudCkgIT09IG1vdW50KSkgYnJlYWs7XG4gICAgICBjb25zdCBub2RlID0gbm9kZXNbY3VycmVudCsrXTtcbiAgICAgIGlmIChub2RlLnR5cGUgPT09IFwiZWxlbWVudFwiKSB7XG4gICAgICAgIGNvbnN0IGVsID0gbm9kZSBhcyBLTm9kZS5FbGVtZW50O1xuXG4gICAgICAgIC8vIDEuIFByb2Nlc3MgQGxldCAobGVha3MgdG8gc2libGluZ3MgYW5kIGF2YWlsYWJsZSB0byBvdGhlciBkaXJlY3RpdmVzIG9uIHRoaXMgbm9kZSlcbiAgICAgICAgY29uc3QgZGlyZWN0aXZlcyA9IGJpbmRpbmdzKGVsKS5kaXJlY3RpdmVzO1xuICAgICAgICBjb25zdCAkbGV0ID0gZGlyZWN0aXZlc1tcIkBsZXRcIl07XG4gICAgICAgIGlmICgkbGV0KSB7XG4gICAgICAgICAgY29uc3Qgc2NvcGUgPSB0aGlzLmludGVycHJldGVyLnNjb3BlID0gbmV3IExvY2FsU2NvcGUodGhpcy5pbnRlcnByZXRlci5zY29wZSk7XG4gICAgICAgICAgaWYgKGluaXRpYWxTY29wZS5rZXllZCkge1xuICAgICAgICAgICAgLy8gQSBkZWNsYXJhdGlvbiBjYW4gcHJlY2VkZSBhIGZyYWdtZW50IG9yIGFuIGVtcHR5IGNvbmRpdGlvbmFsLlxuICAgICAgICAgICAgLy8gS2VlcCBpdHMgcmVmcmVzaCBpbiBkb2N1bWVudCBvcmRlciBiZWZvcmUgYW55IGRlcGVuZGVudCBiaW5kaW5nLlxuICAgICAgICAgICAgY29uc3QgbWFya2VyOiBCb3VuZE5vZGUgPSBkb2N1bWVudC5jcmVhdGVDb21tZW50KFwibGV0XCIpO1xuICAgICAgICAgICAgbWFya2VyLiRrYXNwZXJSZWZyZXNoID0gdGhpcy5zY29wZWRSZWZyZXNoKCgpID0+IHtcbiAgICAgICAgICAgICAgY29uc3Qgb2xkID0gc2NvcGUudmFsdWVzO1xuICAgICAgICAgICAgICBzY29wZS5pbml0KCk7XG4gICAgICAgICAgICAgIHRyeSB7IHRoaXMuaW50ZXJwcmV0ZXIuZXhlY3V0ZSgkbGV0LnZhbHVlKTsgfVxuICAgICAgICAgICAgICBmaW5hbGx5IHtcbiAgICAgICAgICAgICAgICAvLyBBIGZhaWxlZCBpbml0aWFsaXplciBtdXN0IG5vdCBleHBvc2UgYSBzYW1lLW5hbWVkIHBhcmVudFxuICAgICAgICAgICAgICAgIC8vIGJpbmRpbmcgdG8gYW4gaW5wdXQuIFByZXNlcnZlIHRoZSBlbGVtZW50J3Mgb3duIHJlZmVyZW5jZS5cbiAgICAgICAgICAgICAgICBmb3IgKGNvbnN0IGtleSBvZiBPYmplY3Qua2V5cyhvbGQpKSB7XG4gICAgICAgICAgICAgICAgICBpZiAoIShrZXkgaW4gc2NvcGUudmFsdWVzKSkgc2NvcGUuc2V0KGtleSwga2V5ID09PSBcIiRyZWZcIiA/IG9sZFtrZXldIDogdW5kZWZpbmVkKTtcbiAgICAgICAgICAgICAgICB9XG4gICAgICAgICAgICAgIH1cbiAgICAgICAgICAgIH0pO1xuICAgICAgICAgICAgaWYgKCFpbnNlcnQocGFyZW50LCBtYXJrZXIsIG1vdW50KSkgYnJlYWs7XG4gICAgICAgICAgICB1bnRyYWNrZWQoKCkgPT4gdGhpcy5pbnRlcnByZXRlci5leGVjdXRlKCRsZXQudmFsdWUpKTtcbiAgICAgICAgICB9IGVsc2UgdGhpcy5pbnRlcnByZXRlci5leGVjdXRlKCRsZXQudmFsdWUpO1xuICAgICAgICB9XG5cbiAgICAgICAgLy8gMi4gVmFsaWRhdGlvbjogU3RydWN0dXJhbCBkaXJlY3RpdmVzIGFyZSBtdXR1YWxseSBleGNsdXNpdmVcbiAgICAgICAgY29uc3QgaWZBdHRyID0gZGlyZWN0aXZlc1tcIkBpZlwiXTtcbiAgICAgICAgY29uc3QgZWxzZWlmQXR0ciA9IGRpcmVjdGl2ZXNbXCJAZWxzZWlmXCJdO1xuICAgICAgICBjb25zdCBlbHNlQXR0ciA9IGRpcmVjdGl2ZXNbXCJAZWxzZVwiXTtcbiAgICAgICAgY29uc3QgJGVhY2ggPSBkaXJlY3RpdmVzW1wiQGVhY2hcIl07XG5cbiAgICAgICAgaWYgKHRoaXMubW9kZSA9PT0gXCJkZXZlbG9wbWVudFwiKSB7XG4gICAgICAgICAgY29uc3Qgc3RydWN0dXJhbENvdW50ID0gW2lmQXR0ciwgZWxzZWlmQXR0ciwgZWxzZUF0dHIsICRlYWNoXS5maWx0ZXIoYSA9PiBhKS5sZW5ndGg7XG4gICAgICAgICAgaWYgKHN0cnVjdHVyYWxDb3VudCA+IDEpIHtcbiAgICAgICAgICAgIHRoaXMuZXJyb3IoS0Vycm9yQ29kZS5NVUxUSVBMRV9TVFJVQ1RVUkFMX0RJUkVDVElWRVMsIHt9LCBlbC5uYW1lKTtcbiAgICAgICAgICB9XG4gICAgICAgIH1cblxuICAgICAgICAvLyAzLiBQcm9jZXNzIHN0cnVjdHVyYWwgZGlyZWN0aXZlcyAob25lIHdpbGwgbWF0Y2ggYW5kIGNvbnRpbnVlKVxuICAgICAgICBpZiAoJGVhY2gpIHtcbiAgICAgICAgICB0aGlzLmRvRWFjaCgkZWFjaCwgZWwsIHBhcmVudCEpO1xuICAgICAgICAgIGNvbnRpbnVlO1xuICAgICAgICB9XG5cbiAgICAgICAgaWYgKGlmQXR0cikge1xuICAgICAgICAgIGNvbnN0IGV4cHJlc3Npb25zOiBJZkVsc2VOb2RlW10gPSBbW2VsLCBpZkF0dHJdXTtcblxuICAgICAgICAgIHdoaWxlIChjdXJyZW50IDwgbm9kZXMubGVuZ3RoKSB7XG4gICAgICAgICAgICBjb25zdCBuZXh0ID0gbm9kZXNbY3VycmVudF07XG4gICAgICAgICAgICBpZiAobmV4dC50eXBlICE9PSBcImVsZW1lbnRcIikgYnJlYWs7XG4gICAgICAgICAgICBjb25zdCBhdHRycyA9IGJpbmRpbmdzKG5leHQgYXMgS05vZGUuRWxlbWVudCkuZGlyZWN0aXZlcztcbiAgICAgICAgICAgIGNvbnN0IGF0dHIgPSBhdHRyc1tcIkBlbHNlaWZcIl0gPz8gYXR0cnNbXCJAZWxzZVwiXTtcbiAgICAgICAgICAgIGlmIChhdHRyKSB7XG4gICAgICAgICAgICAgIGV4cHJlc3Npb25zLnB1c2goW25leHQgYXMgS05vZGUuRWxlbWVudCwgYXR0ciwgYXR0cnNbXCJAbGV0XCJdXSk7XG4gICAgICAgICAgICAgIGN1cnJlbnQgKz0gMTtcbiAgICAgICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgICAgIGJyZWFrO1xuICAgICAgICAgICAgfVxuICAgICAgICAgIH1cblxuICAgICAgICAgIHRoaXMuZG9JZihleHByZXNzaW9ucywgcGFyZW50ISk7XG4gICAgICAgICAgY29udGludWU7XG4gICAgICAgIH1cbiAgICAgICAgY29uc3QgbWlzcGxhY2VkID0gZWxzZWlmQXR0ciA/PyBlbHNlQXR0cjtcbiAgICAgICAgaWYgKG1pc3BsYWNlZCkge1xuICAgICAgICAgIHRoaXMuZXJyb3IoS0Vycm9yQ29kZS5NSVNQTEFDRURfQ09ORElUSU9OQUwsIHsgbmFtZTogbWlzcGxhY2VkLm5hbWUuc2xpY2UoMSkgfSwgZWwubmFtZSk7XG4gICAgICAgIH1cbiAgICAgIH1cbiAgICAgIG5vZGUuYWNjZXB0KHRoaXMsIHBhcmVudCk7XG4gICAgfVxuXG4gICAgdGhpcy5pbnRlcnByZXRlci5zY29wZSA9IGluaXRpYWxTY29wZTtcbiAgfVxuXG4gIHByaXZhdGUgY3JlYXRlSW5zdGFuY2UoQ2xhc3M6IENvbXBvbmVudENsYXNzLCBob3N0OiBOb2RlLCBhcmdzOiBSZWNvcmQ8c3RyaW5nLCB1bmtub3duPikge1xuICAgIC8vIEZpZWxkIGluaXRpYWxpemVycyBjYW4gc3Vic2NyaWJlIGJlZm9yZSB0aGUgY29uc3RydWN0b3IgcmV0dXJucy5cbiAgICBjb25zdCBvd25lciA9IG5ldyBBYm9ydENvbnRyb2xsZXIoKTtcbiAgICB0cnkge1xuICAgICAgY29uc3QgaW5zdGFuY2UgPSB1bnRyYWNrZWQoKCkgPT4gbmV3IENsYXNzKHtcbiAgICAgICAgYXJnczogYXJncywgcmVmOiBob3N0LCB0cmFuc3BpbGVyOiB0aGlzLCAkYWJvcnRDb250cm9sbGVyOiBvd25lcixcbiAgICAgIH0pKTtcbiAgICAgIHRoaXMuYmluZE1ldGhvZHMoaW5zdGFuY2UpO1xuICAgICAgKGhvc3QgYXMgQm91bmROb2RlKS4ka2FzcGVySW5zdGFuY2UgPSBpbnN0YW5jZTtcbiAgICAgIGlmICgoaG9zdCBhcyBCb3VuZE5vZGUpLiRrYXNwZXJFZmZlY3RzID09PSBudWxsKSBkZXN0cm95SW5zdGFuY2UoaG9zdCk7XG4gICAgICByZXR1cm4gaW5zdGFuY2U7XG4gICAgfSBjYXRjaCAoZXJyb3IpIHtcbiAgICAgIGFib3J0T3duZXIob3duZXIpO1xuICAgICAgdGhyb3cgZXJyb3I7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBjcmVhdGVFbGVtZW50KG5vZGU6IEtOb2RlLkVsZW1lbnQsIHBhcmVudD86IFJlbmRlclBhcmVudCk6IE5vZGUgfCB1bmRlZmluZWQge1xuICAgIGxldCBlbGVtZW50OiBIVE1MRWxlbWVudDtcbiAgICBjb25zdCBtb3VudCA9IG1vdW50cy5nZXQocGFyZW50KTtcbiAgICBjb25zdCByZXN0b3JlU2NvcGUgPSB0aGlzLmludGVycHJldGVyLnNjb3BlO1xuICAgIHRyeSB7XG4gICAgICBjb25zdCBhdHRycyA9IGJpbmRpbmdzKG5vZGUpO1xuICAgICAgaWYgKG5vZGUubmFtZSA9PT0gXCJzbG90XCIpIHtcbiAgICAgICAgLy8gUHJvamVjdCBpbiB0aGUgY2FsbGVyJ3MgbGV4aWNhbCBzY29wZS4gVGhlIHNhbWUgZmluYWxseSBibG9ja1xuICAgICAgICAvLyByZXN0b3JlcyBvdXIgc2NvcGUgZm9yIHNsb3RzLCBlbGVtZW50cyBhbmQgY29tcG9uZW50cy5cbiAgICAgICAgY29uc3QgbmFtZSA9IGF0dHJzLmRpcmVjdGl2ZXNbXCJAbmFtZVwiXT8udmFsdWUgPz8gXCJkZWZhdWx0XCI7XG4gICAgICAgIGNvbnN0IHNsb3QgPSByZXN0b3JlU2NvcGUuZ2V0KFwiJHNsb3RzXCIpPy5bbmFtZV07XG4gICAgICAgIGlmIChzbG90KSB7XG4gICAgICAgICAgdGhpcy5pbnRlcnByZXRlci5zY29wZSA9IHJlc3RvcmVTY29wZS5jYWxsZXIgPz8gcmVzdG9yZVNjb3BlO1xuICAgICAgICAgIHRoaXMuY3JlYXRlU2libGluZ3Moc2xvdCwgcGFyZW50KTtcbiAgICAgICAgfVxuICAgICAgICByZXR1cm4gdW5kZWZpbmVkO1xuICAgICAgfVxuXG4gICAgICBpZiAobm9kZS5uYW1lID09PSBcInZvaWRcIikge1xuICAgICAgICBpZiAoIW5vZGUuc2VsZikgdGhpcy5jcmVhdGVTaWJsaW5ncyhub2RlLmNoaWxkcmVuLCBwYXJlbnQpO1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG5cbiAgICAgIGVsZW1lbnQgPSBkb2N1bWVudC5jcmVhdGVFbGVtZW50KG5vZGUubmFtZSk7XG4gICAgICBpZiAoZWxlbWVudCBpbnN0YW5jZW9mIEhUTUxTZWxlY3RFbGVtZW50IHx8IHNlbGVjdGlvbi5oYXMocGFyZW50IGluc3RhbmNlb2YgQm91bmRhcnkgPyBwYXJlbnQucGFyZW50IDogcGFyZW50KSkge1xuICAgICAgICBzZWxlY3Rpb24uYWRkKGVsZW1lbnQpO1xuICAgICAgfVxuICAgICAgcmVzdG9yZVNjb3BlLnNldChcIiRyZWZcIiwgZWxlbWVudCk7XG5cbiAgICAgIGlmICh0aGlzLnJlZ2lzdHJ5W25vZGUubmFtZV0pIHtcbiAgICAgICAgY29uc3QgYXJnc0F0dHIgPSBhdHRycy5hcmdzO1xuICAgICAgICBjb25zdCBhcmdzID0gdW50cmFja2VkKCgpID0+IHRoaXMuY3JlYXRlQ29tcG9uZW50QXJncyhhcmdzQXR0cikpO1xuICAgICAgICBjb25zdCBzbG90cyA9IGNhcHR1cmVTbG90cyhub2RlLmNoaWxkcmVuKTtcblxuICAgICAgICBpZiAoIWluc2VydChwYXJlbnQsIGVsZW1lbnQsIG1vdW50KSkgcmV0dXJuO1xuXG4gICAgICAgIGlmIChhcmdzQXR0ci5sZW5ndGggJiYgcmVzdG9yZVNjb3BlLmtleWVkKSB7XG4gICAgICAgICAga2V5ZWRBcmdzLmFkZChhcmdzKTtcbiAgICAgICAgICAoZWxlbWVudCBhcyBCb3VuZE5vZGUpLiRrYXNwZXJSZWZyZXNoID0gdGhpcy5zY29wZWRSZWZyZXNoKCgpID0+IHtcbiAgICAgICAgICAgIE9iamVjdC5hc3NpZ24oYXJncywgdGhpcy5jcmVhdGVDb21wb25lbnRBcmdzKGFyZ3NBdHRyKSk7XG4gICAgICAgICAgfSk7XG4gICAgICAgIH1cblxuICAgICAgICBjb25zdCBlbnRyeSA9IHRoaXMucmVnaXN0cnlbbm9kZS5uYW1lXTtcbiAgICAgICAgaWYgKGVudHJ5Py5sYXp5KSB7XG4gICAgICAgICAgY29uc3QgYnJhbmNoID0gdGhpcy5icmFuY2g7XG4gICAgICAgICAgbW91bnRMYXp5KHRoaXMsIGVsZW1lbnQsIGVudHJ5LCByZXN0b3JlU2NvcGUsIGJyYW5jaCwgKGNscywgZmFsbGJhY2ssIGF0dGFjaGVkKSA9PiB7XG4gICAgICAgICAgICBjb25zdCBub2RlcyA9IGZhbGxiYWNrID8gcGFyc2VDb21wb25lbnQoY2xzKSA6IGVudHJ5Lm5vZGVzO1xuICAgICAgICAgICAgY29uc3Qgb3duZXIgPSBmYWxsYmFjayAmJiBicmFuY2ggPyB7IGJvdW5kYXJ5OiBicmFuY2guYm91bmRhcnkgfSA6IGJyYW5jaDtcbiAgICAgICAgICAgIGNvbnN0IGluc3RhbmNlID0gdGhpcy5jcmVhdGVJbnN0YW5jZShjbHMsIGVsZW1lbnQsIGZhbGxiYWNrID8ge30gOiBhcmdzKTtcbiAgICAgICAgICAgIGlmIChhdHRhY2hlZCgpKSB0aGlzLnJlbmRlckNvbXBvbmVudEluc3RhbmNlKGluc3RhbmNlLCBub2RlcywgZWxlbWVudCwgcmVzdG9yZVNjb3BlLCBzbG90cywgb3duZXIpO1xuICAgICAgICAgIH0pO1xuICAgICAgICAgIHJldHVybiBlbGVtZW50O1xuICAgICAgICB9XG5cbiAgICAgICAgaWYgKGVudHJ5Py5jb21wb25lbnQpIHtcbiAgICAgICAgICBjb25zdCBjb21wb25lbnQgPSB0aGlzLmNyZWF0ZUluc3RhbmNlKGVudHJ5LmNvbXBvbmVudCBhcyBDb21wb25lbnRDbGFzcywgZWxlbWVudCwgYXJncyk7XG4gICAgICAgICAgaWYgKG5vZGUubmFtZSA9PT0gXCJyb3V0ZXJcIiAmJiBjb21wb25lbnQgaW5zdGFuY2VvZiBSb3V0ZXIpIHtcbiAgICAgICAgICAgIGNvbnN0IHJvdXRlU2NvcGUgPSBuZXcgU2NvcGUocmVzdG9yZVNjb3BlLCBjb21wb25lbnQpO1xuICAgICAgICAgICAgY29tcG9uZW50LnNldFJvdXRlcyh0aGlzLmV4dHJhY3RSb3V0ZXMobm9kZS5jaGlsZHJlbiwgdW5kZWZpbmVkLCByb3V0ZVNjb3BlKSk7XG4gICAgICAgICAgfVxuXG4gICAgICAgICAgdGhpcy5yZW5kZXJDb21wb25lbnRJbnN0YW5jZShjb21wb25lbnQsIHRoaXMucmVzb2x2ZU5vZGVzKG5vZGUubmFtZSksIGVsZW1lbnQsIHJlc3RvcmVTY29wZSwgc2xvdHMpO1xuICAgICAgICB9XG4gICAgICAgIHJldHVybiBlbGVtZW50O1xuICAgICAgfVxuXG4gICAgICBmb3IgKGNvbnN0IGV2ZW50IG9mIGF0dHJzLmV2ZW50cykgdGhpcy5jcmVhdGVFdmVudExpc3RlbmVyKGVsZW1lbnQsIGV2ZW50KTtcbiAgICAgIGZvciAoY29uc3QgYXR0ciBvZiBhdHRycy5wbGFpbikgYXR0ci5hY2NlcHQodGhpcywgZWxlbWVudCk7XG4gICAgICBmb3IgKGNvbnN0IGF0dHIgb2YgYXR0cnMuc2hvcnRoYW5kKSB7XG4gICAgICAgIGNvbnN0IGluc3RhbmNlID0gcmVzdG9yZVNjb3BlLmdldChcIiRpbnN0YW5jZVwiKTtcbiAgICAgICAgY29uc3QgYm91bmRhcnkgPSB0aGlzLmJyYW5jaD8uYm91bmRhcnk7XG4gICAgICAgIGNvbnN0IHdyaXRlID0gYXR0cmlidXRlV3JpdGVyKGVsZW1lbnQsIGF0dHIubmFtZS5zbGljZSgxKSwgaW5zdGFuY2UpO1xuICAgICAgICB0cmFja0VmZmVjdChlbGVtZW50LCB0aGlzLnNjb3BlZEVmZmVjdChhdHRyLCAoKSA9PiB7XG4gICAgICAgICAgY29uc3QgdmFsdWUgPSB0aGlzLmludGVycHJldGVyLmV4ZWN1dGUoYXR0ci52YWx1ZSk7XG4gICAgICAgICAgcXVldWVVcGRhdGUoaW5zdGFuY2UsICgpID0+IHtcbiAgICAgICAgICAgIGlmICghZGlzcG9zZWQoZWxlbWVudCkgJiYgIWJvdW5kYXJ5Py5ibG9ja2VyKSB3cml0ZSh2YWx1ZSk7XG4gICAgICAgICAgfSwgd3JpdGUpO1xuICAgICAgICB9KSk7XG4gICAgICB9XG5cbiAgICAgIGlmICghaW5zZXJ0KHBhcmVudCwgZWxlbWVudCwgbW91bnQpKSByZXR1cm47XG5cbiAgICAgIGNvbnN0IHJlZkF0dHIgPSBhdHRycy5kaXJlY3RpdmVzW1wiQHJlZlwiXTtcbiAgICAgIGlmIChyZWZBdHRyKSB7XG4gICAgICAgIGNvbnN0IHByb3BOYW1lID0gcmVmQXR0ci52YWx1ZS50cmltKCk7XG4gICAgICAgIGNvbnN0IGluc3RhbmNlID0gdGhpcy5pbnRlcnByZXRlci5zY29wZS5nZXQoXCIkaW5zdGFuY2VcIik7XG4gICAgICAgIGlmIChpbnN0YW5jZSkge1xuICAgICAgICAgIGluc3RhbmNlW3Byb3BOYW1lXSA9IGVsZW1lbnQ7XG4gICAgICAgICAgdHJhY2tFZmZlY3QoZWxlbWVudCwgKCkgPT4ge1xuICAgICAgICAgICAgdHJ5IHtcbiAgICAgICAgICAgICAgaWYgKGluc3RhbmNlW3Byb3BOYW1lXSA9PT0gZWxlbWVudCkgaW5zdGFuY2VbcHJvcE5hbWVdID0gdW5kZWZpbmVkO1xuICAgICAgICAgICAgfSBjYXRjaCAoZXJyb3IpIHtcbiAgICAgICAgICAgICAgaGFuZGxlRXJyb3IoZXJyb3IsIFwicmVuZGVyXCIsIGluc3RhbmNlKTtcbiAgICAgICAgICAgIH1cbiAgICAgICAgICB9KTtcbiAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICB0aGlzLmludGVycHJldGVyLnNjb3BlLnNldChwcm9wTmFtZSwgZWxlbWVudCk7XG4gICAgICAgIH1cbiAgICAgIH1cblxuICAgICAgaWYgKCFub2RlLnNlbGYpIHRoaXMuY3JlYXRlU2libGluZ3Mobm9kZS5jaGlsZHJlbiwgZWxlbWVudCk7XG4gICAgICBjb25zdCBiaW5kaW5nID0gYXR0cnMuZGlyZWN0aXZlc1tcIkBiaW5kXCJdO1xuICAgICAgaWYgKGJpbmRpbmcpIHtcbiAgICAgICAgYmluZENvbnRyb2woZWxlbWVudCwgKCkgPT4gdGhpcy5pbnRlcnByZXRlci5leGVjdXRlKGJpbmRpbmcudmFsdWUpLCBmbiA9PiB0aGlzLnNjb3BlZEVmZmVjdChiaW5kaW5nLCBmbikpO1xuICAgICAgfVxuICAgICAgLy8gU2VsZWN0cyBjYW5ub3QgYXBwbHkgdGhlIGluaXRpYWwgdmFsdWUgdW50aWwgdGhlaXIgb3B0aW9ucyBleGlzdC5cbiAgICAgIGlmICghYmluZGluZyAmJiBlbGVtZW50IGluc3RhbmNlb2YgSFRNTFNlbGVjdEVsZW1lbnQpIHN5bmNDb250cm9sKGVsZW1lbnQpO1xuICAgICAgcmV0dXJuIGVsZW1lbnQ7XG4gICAgfSBjYXRjaCAoZSkge1xuICAgICAgLy8gQXR0cmlidXRlIGJpbmRpbmdzIG1heSBhbHJlYWR5IGV4aXN0IGJlZm9yZSB0aGUgZWxlbWVudCBpcyBpbnNlcnRlZC5cbiAgICAgIGlmIChlbGVtZW50KSByZW1vdmVOb2RlKGVsZW1lbnQpO1xuICAgICAgdGhyb3cgZWxlbWVudEVycm9yKGUsIG5vZGUubmFtZSk7XG4gICAgfSBmaW5hbGx5IHtcbiAgICAgIHRoaXMuaW50ZXJwcmV0ZXIuc2NvcGUgPSByZXN0b3JlU2NvcGU7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBjcmVhdGVDb21wb25lbnRBcmdzKGFyZ3M6IEtOb2RlLkF0dHJpYnV0ZVtdKTogUmVjb3JkPHN0cmluZywgYW55PiB7XG4gICAgY29uc3QgcmVzdWx0OiBSZWNvcmQ8c3RyaW5nLCBhbnk+ID0ge307XG4gICAgZm9yIChjb25zdCBhcmcgb2YgYXJncykge1xuICAgICAgY29uc3Qga2V5ID0gYXJnLm5hbWUuc3BsaXQoXCI6XCIpWzFdO1xuICAgICAgaWYgKHRoaXMubW9kZSA9PT0gXCJkZXZlbG9wbWVudFwiICYmIC9eb24vaS50ZXN0KGtleSkgJiZcbiAgICAgICAgICAvXlxccypbXFx3JC5dK1xccypcXCguKlxcKVxccyokLy50ZXN0KGFyZy52YWx1ZSkgJiYgIWFyZy52YWx1ZS5pbmNsdWRlcyhcIj0+XCIpKSB7XG4gICAgICAgIGNvbnNvbGUud2FybihgW0thc3Blcl0gQDoke2tleX09XCIke2FyZy52YWx1ZX1cIiBydW5zIGR1cmluZyByZW5kZXIuIFBhc3MgYSBoYW5kbGVyLmApO1xuICAgICAgfVxuICAgICAgcmVzdWx0W2tleV0gPSB0aGlzLmludGVycHJldGVyLmV4ZWN1dGUoYXJnLnZhbHVlKTtcbiAgICB9XG4gICAgcmV0dXJuIHJlc3VsdDtcbiAgfVxuXG4gIC8vIEEgcGVuZGluZyByZXN1bHQgbXVzdCBub3QgaG9sZCB0aGUgZXZlbnQncyByb3cgc2NvcGUgYWZ0ZXIgcmVtb3ZhbC5cbiAgcHJpdmF0ZSBldmVudFJlcG9ydGVyKGluc3RhbmNlOiBDb21wb25lbnQsIGF0dHI6IEtOb2RlLkF0dHJpYnV0ZSkge1xuICAgIHJldHVybiAoZXJyb3I6IHVua25vd24pID0+IGhhbmRsZUVycm9yKGJpbmRpbmdFcnJvcihlcnJvciwgaW5zdGFuY2UsIGF0dHIsIHRoaXMubW9kZSksIFwiZXZlbnRcIiwgaW5zdGFuY2UpO1xuICB9XG5cbiAgcHJpdmF0ZSBjcmVhdGVFdmVudExpc3RlbmVyKGVsZW1lbnQ6IE5vZGUsIGF0dHI6IEtOb2RlLkF0dHJpYnV0ZSk6IHZvaWQge1xuICAgIGNvbnN0IG93bmVyID0gdGhpcy5pbnRlcnByZXRlci5zY29wZTtcbiAgICBjb25zdCBpbnN0YW5jZSA9IG93bmVyLmdldChcIiRpbnN0YW5jZVwiKTtcbiAgICBiaW5kRXZlbnQoZWxlbWVudCwgYXR0ci5uYW1lLCBpbnN0YW5jZT8uJGFib3J0Q29udHJvbGxlcj8uc2lnbmFsLCBldmVudCA9PiB7XG4gICAgICBjb25zdCBsaXN0ZW5lclNjb3BlID0gbmV3IENhbGxiYWNrU2NvcGUob3duZXIsIHsgJGV2ZW50OiBldmVudCB9KTtcbiAgICAgIGNvbnN0IHJlcG9ydCA9IHRoaXMuZXZlbnRSZXBvcnRlcihpbnN0YW5jZSwgYXR0cik7XG4gICAgICB0cnkge1xuICAgICAgICBvYnNlcnZlUmVzdWx0KHRoaXMuaW50ZXJwcmV0ZXIuZXhlY3V0ZShhdHRyLnZhbHVlLCBsaXN0ZW5lclNjb3BlKSwgaW5zdGFuY2UsIHJlcG9ydCk7XG4gICAgICB9IGNhdGNoIChlcnJvcikge1xuICAgICAgICByZXBvcnQoZXJyb3IpO1xuICAgICAgfVxuICAgIH0pO1xuICB9XG5cbiAgLy8gVGhlIGRldmVsb3BtZW50IGhvdC1yZXBsYWNlbWVudCBlbmdpbmUgZGlzcG9zZXMgYSBob3N0IGluZGVwZW5kZW50bHkuXG4gIHByaXZhdGUgZGVzdHJveUluc3RhbmNlKG5vZGU6IE5vZGUpIHsgZGVzdHJveUluc3RhbmNlKG5vZGUpOyB9XG5cbiAgcHVibGljIGRlc3Ryb3koY29udGFpbmVyOiBFbGVtZW50KTogdm9pZCB7XG4gICAgZm9yIChjb25zdCBjaGlsZCBvZiBBcnJheS5mcm9tKGNvbnRhaW5lci5jaGlsZE5vZGVzKSkgZGVzdHJveU5vZGUoY2hpbGQpO1xuICB9XG5cbiAgcHVibGljIG1vdW50Um9vdChjb250YWluZXI6IEVsZW1lbnQsIHRhZzogc3RyaW5nLCBhcmdzOiBSZWNvcmQ8c3RyaW5nLCB1bmtub3duPiA9IHt9KSB7XG4gICAgY29uc3Qgbm9kZXMgPSB0aGlzLnJlc29sdmVOb2Rlcyh0YWcpO1xuICAgIGNvbnN0IENsYXNzID0gdGhpcy5yZWdpc3RyeVt0YWddLmNvbXBvbmVudCBhcyBDb21wb25lbnRDbGFzcztcbiAgICByZXR1cm4gdGhpcy5tb3VudEhvc3QoY29udGFpbmVyLCB0YWcsIENsYXNzLCBhcmdzLCBub2Rlcyk7XG4gIH1cblxuICBwdWJsaWMgbW91bnRDb21wb25lbnQoQ2xhc3M6IENvbXBvbmVudENsYXNzLCBjb250YWluZXI6IEhUTUxFbGVtZW50LCBwYXJhbXM6IFJlY29yZDxzdHJpbmcsIHN0cmluZz4gPSB7fSwgY3VycmVudD86ICgpID0+IGJvb2xlYW4pOiB2b2lkIHtcbiAgICBjb25zdCBub2RlcyA9IHBhcnNlQ29tcG9uZW50KENsYXNzKTtcbiAgICB0aGlzLm1vdW50SG9zdChjb250YWluZXIsIFwiZGl2XCIsIENsYXNzLCB7IHBhcmFtczogcGFyYW1zIH0sIG5vZGVzLCBjdXJyZW50KTtcbiAgfVxuXG4gIHByaXZhdGUgbW91bnRIb3N0KGNvbnRhaW5lcjogRWxlbWVudCwgdGFnOiBzdHJpbmcsIENsYXNzOiBDb21wb25lbnRDbGFzcywgYXJnczogUmVjb3JkPHN0cmluZywgdW5rbm93bj4sIG5vZGVzOiBLTm9kZS5LTm9kZVtdLCBjdXJyZW50PzogKCkgPT4gYm9vbGVhbikge1xuICAgIGNvbnN0IGhvc3QgPSBkb2N1bWVudC5jcmVhdGVFbGVtZW50KHRhZyk7XG4gICAgY29uc3QgbW91bnQgPSBjbGFpbShjb250YWluZXIpO1xuICAgIGNvbnN0IHN0YWxlID0gKCkgPT4gbW91bnRzLmdldChjb250YWluZXIpICE9PSBtb3VudCB8fCAoY3VycmVudCAmJiAhY3VycmVudCgpKTtcbiAgICBjb25zdCBpbnN0YW5jZSA9IHRoaXMuY3JlYXRlSW5zdGFuY2UoQ2xhc3MsIGhvc3QsIGFyZ3MpO1xuICAgIC8vIEEgY29uc3RydWN0b3Igb3Igb25EZXN0cm95IGhvb2sgY2FuIHN5bmNocm9ub3VzbHkgbmF2aWdhdGUgYWdhaW4uXG4gICAgaWYgKHN0YWxlKCkpIHtcbiAgICAgIHRoaXMuZGVzdHJveUluc3RhbmNlKGhvc3QpO1xuICAgICAgcmV0dXJuO1xuICAgIH1cbiAgICBjb25zdCBwcmV2aW91cyA9IGNvbnRhaW5lci5maXJzdENoaWxkO1xuICAgIHRoaXMuZGVzdHJveShjb250YWluZXIpO1xuICAgIGlmIChzdGFsZSgpKSB7XG4gICAgICBpZiAocHJldmlvdXM/LnBhcmVudE5vZGUgPT09IGNvbnRhaW5lcikgcHJldmlvdXMucmVtb3ZlKCk7XG4gICAgICB0aGlzLmRlc3Ryb3lJbnN0YW5jZShob3N0KTtcbiAgICAgIHJldHVybjtcbiAgICB9XG4gICAgY29udGFpbmVyLnJlcGxhY2VDaGlsZHJlbihob3N0KTtcbiAgICB0cnkge1xuICAgICAgdGhpcy5yZW5kZXJDb21wb25lbnRJbnN0YW5jZShpbnN0YW5jZSwgbm9kZXMsIGhvc3QpO1xuICAgICAgcmV0dXJuIGluc3RhbmNlO1xuICAgIH0gY2F0Y2ggKGVycm9yKSB7XG4gICAgICBob3N0LnJlbW92ZSgpO1xuICAgICAgdGhyb3cgZXJyb3I7XG4gICAgfVxuICB9XG5cbiAgcHVibGljIGV4dHJhY3RSb3V0ZXMoY2hpbGRyZW46IEtOb2RlLktOb2RlW10sIHBhcmVudEd1YXJkPzogKCkgPT4gUHJvbWlzZTxib29sZWFuPiwgc2NvcGU/OiBTY29wZSk6IFJvdXRlQ29uZmlnW10ge1xuICAgIHJldHVybiB0ZW1wbGF0ZVJvdXRlcyhjaGlsZHJlbiwgc291cmNlID0+IHRoaXMuaW50ZXJwcmV0ZXIuZXhlY3V0ZShzb3VyY2UsIHNjb3BlKSwgcGFyZW50R3VhcmQgPyBbcGFyZW50R3VhcmRdIDogW10pO1xuICB9XG5cbiAgcHVibGljIHZpc2l0RG9jdHlwZUtOb2RlKF9ub2RlOiBLTm9kZS5Eb2N0eXBlKTogdm9pZCB7XG4gICAgcmV0dXJuO1xuICAgIC8vIHJldHVybiBkb2N1bWVudC5pbXBsZW1lbnRhdGlvbi5jcmVhdGVEb2N1bWVudFR5cGUoXCJodG1sXCIsIFwiXCIsIFwiXCIpO1xuICB9XG5cbiAgcHVibGljIGVycm9yKGNvZGU6IEtFcnJvckNvZGVUeXBlLCBhcmdzOiBhbnksIHRhZ05hbWU/OiBzdHJpbmcpOiB2b2lkIHtcbiAgICBpZiAodHlwZW9mIGFyZ3MgPT09IFwic3RyaW5nXCIpIGFyZ3MgPSB7IG1lc3NhZ2U6IGFyZ3MucmVwbGFjZShcIlJ1bnRpbWUgRXJyb3I6IFwiLCBcIlwiKSB9O1xuICAgIHRocm93IG5ldyBLYXNwZXJFcnJvcihjb2RlLCBhcmdzLCB7IHRhZzogdGFnTmFtZSB9KTtcbiAgfVxufVxuIiwiaW1wb3J0IHsgQ29tcG9uZW50Q2xhc3MsIENvbXBvbmVudFJlZ2lzdHJ5IH0gZnJvbSBcIi4vY29tcG9uZW50XCI7XG5pbXBvcnQgeyBUZW1wbGF0ZVBhcnNlciB9IGZyb20gXCIuL3RlbXBsYXRlLXBhcnNlclwiO1xuaW1wb3J0IHsgVHJhbnNwaWxlciB9IGZyb20gXCIuL3RyYW5zcGlsZXJcIjtcbmltcG9ydCAqIGFzIEtFcnJvckNvZGUgZnJvbSBcIi4vdHlwZXMvY29kZXNcIjtcbmltcG9ydCB7IEthc3BlckVycm9yIH0gZnJvbSBcIi4vdHlwZXMvZXJyb3JcIjtcbmltcG9ydCB0eXBlIHsgRXJyb3JIYW5kbGVyRm4gfSBmcm9tIFwiLi9lcnJvci1oYW5kbGVyXCI7XG5cbmZ1bmN0aW9uIGltcG9ydGVkKG06IFJlY29yZDxzdHJpbmcsIENvbXBvbmVudENsYXNzPikge1xuICByZXR1cm4gT2JqZWN0LnZhbHVlcyhtKVswXTtcbn1cblxuZXhwb3J0IGZ1bmN0aW9uIGxhenkoXG4gIGltcG9ydGVyOiAoKSA9PiBQcm9taXNlPFJlY29yZDxzdHJpbmcsIENvbXBvbmVudENsYXNzPj5cbik6IHsgY29tcG9uZW50OiAoKSA9PiBQcm9taXNlPENvbXBvbmVudENsYXNzPjsgbGF6eTogdHJ1ZSB9IHtcbiAgcmV0dXJuIHtcbiAgICBsYXp5OiB0cnVlLFxuICAgIGNvbXBvbmVudDogKCkgPT4gaW1wb3J0ZXIoKS50aGVuKGltcG9ydGVkKSxcbiAgfTtcbn1cblxuZXhwb3J0IGZ1bmN0aW9uIGV4ZWN1dGUoc291cmNlOiBzdHJpbmcpOiBzdHJpbmcge1xuICBjb25zdCBwYXJzZXIgPSBuZXcgVGVtcGxhdGVQYXJzZXIoKTtcbiAgdHJ5IHtcbiAgICBjb25zdCBub2RlcyA9IHBhcnNlci5wYXJzZShzb3VyY2UpO1xuICAgIHJldHVybiBKU09OLnN0cmluZ2lmeShub2Rlcyk7XG4gIH0gY2F0Y2ggKGUpIHtcbiAgICByZXR1cm4gSlNPTi5zdHJpbmdpZnkoW2UgaW5zdGFuY2VvZiBFcnJvciA/IGUubWVzc2FnZSA6IFN0cmluZyhlKV0pO1xuICB9XG59XG5cbmV4cG9ydCBmdW5jdGlvbiB0cmFuc3BpbGUoXG4gIHNvdXJjZTogc3RyaW5nLFxuICBlbnRpdHk/OiB7IFtrZXk6IHN0cmluZ106IGFueSB9LFxuICBjb250YWluZXI/OiBIVE1MRWxlbWVudCxcbiAgcmVnaXN0cnk/OiBDb21wb25lbnRSZWdpc3RyeVxuKTogTm9kZSB7XG4gIGNvbnN0IHBhcnNlciA9IG5ldyBUZW1wbGF0ZVBhcnNlcigpO1xuICBjb25zdCBub2RlcyA9IHBhcnNlci5wYXJzZShzb3VyY2UpO1xuICBjb25zdCB0cmFuc3BpbGVyID0gbmV3IFRyYW5zcGlsZXIoeyByZWdpc3RyeTogcmVnaXN0cnkgfHwge30gfSk7XG4gIGNvbnN0IHJlc3VsdCA9IHRyYW5zcGlsZXIudHJhbnNwaWxlKG5vZGVzLCBlbnRpdHkgfHwge30sIGNvbnRhaW5lcik7XG4gIHJldHVybiByZXN1bHQ7XG59XG5cbmV4cG9ydCBpbnRlcmZhY2UgS2FzcGVyQ29uZmlnIHtcbiAgcm9vdD86IHN0cmluZyB8IEhUTUxFbGVtZW50O1xuICBlbnRyeT86IHN0cmluZztcbiAgYXJncz86IFJlY29yZDxzdHJpbmcsIHVua25vd24+O1xuICByZWdpc3RyeTogQ29tcG9uZW50UmVnaXN0cnk7XG4gIG1vZGU/OiBcImRldmVsb3BtZW50XCIgfCBcInByb2R1Y3Rpb25cIjtcbiAgb25FcnJvcj86IEVycm9ySGFuZGxlckZuO1xufVxuXG5leHBvcnQgZnVuY3Rpb24gYm9vdHN0cmFwKGNvbmZpZzogS2FzcGVyQ29uZmlnKSB7XG4gIGNvbnN0IHJvb3QgPVxuICAgIHR5cGVvZiBjb25maWcucm9vdCA9PT0gXCJzdHJpbmdcIlxuICAgICAgPyBkb2N1bWVudC5xdWVyeVNlbGVjdG9yKGNvbmZpZy5yb290KVxuICAgICAgOiBjb25maWcucm9vdDtcblxuICBpZiAoIXJvb3QpIHtcbiAgICB0aHJvdyBuZXcgS2FzcGVyRXJyb3IoXG4gICAgICBLRXJyb3JDb2RlLlJPT1RfRUxFTUVOVF9OT1RfRk9VTkQsXG4gICAgICB7IHJvb3Q6IGNvbmZpZy5yb290IH1cbiAgICApO1xuICB9XG5cbiAgY29uc3QgZW50cnlUYWcgPSBjb25maWcuZW50cnkgfHwgXCJrYXNwZXItYXBwXCI7XG4gIGlmICghY29uZmlnLnJlZ2lzdHJ5W2VudHJ5VGFnXSkge1xuICAgIHRocm93IG5ldyBLYXNwZXJFcnJvcihcbiAgICAgIEtFcnJvckNvZGUuRU5UUllfQ09NUE9ORU5UX05PVF9GT1VORCxcbiAgICAgIHsgdGFnOiBlbnRyeVRhZyB9XG4gICAgKTtcbiAgfVxuXG4gIGNvbnN0IHRyYW5zcGlsZXIgPSBuZXcgVHJhbnNwaWxlcih7IHJlZ2lzdHJ5OiBjb25maWcucmVnaXN0cnksIG9uRXJyb3I6IGNvbmZpZy5vbkVycm9yIH0pO1xuXG4gIGlmIChjb25maWcubW9kZSkge1xuICAgIHRyYW5zcGlsZXIubW9kZSA9IGNvbmZpZy5tb2RlO1xuICB9XG5cbiAgcmV0dXJuIHRyYW5zcGlsZXIubW91bnRSb290KHJvb3QsIGVudHJ5VGFnLCBjb25maWcuYXJncyk7XG59XG4iLCJpbXBvcnQgdHlwZSB7IENvbXBvbmVudCwgQ29tcG9uZW50Q2xhc3MsIENvbXBvbmVudFJlZ2lzdHJ5IH0gZnJvbSBcIi4vY29tcG9uZW50XCI7XG5pbXBvcnQgeyBib290c3RyYXAgfSBmcm9tIFwiLi9rYXNwZXJcIjtcbmltcG9ydCB7IHNpZ25hbCwgdHlwZSBTaWduYWwgfSBmcm9tIFwiLi9zaWduYWxcIjtcblxuZXhwb3J0IGludGVyZmFjZSBFbGVtZW50T3B0aW9ucyB7XG4gIGF0dHJpYnV0ZXM/OiByZWFkb25seSBzdHJpbmdbXTtcbiAgcmVnaXN0cnk/OiBDb21wb25lbnRSZWdpc3RyeTtcbiAgbW9kZT86IFwiZGV2ZWxvcG1lbnRcIiB8IFwicHJvZHVjdGlvblwiO1xufVxuXG4vKiogQWRhcHQgYSBjb21wb25lbnQgdG8gdGhlIG5hdGl2ZSBDdXN0b20gRWxlbWVudHMgcmVnaXN0cnkgaW4gYSBicm93c2VyLiAqL1xuZXhwb3J0IGZ1bmN0aW9uIGthc3BlckVsZW1lbnQoY29tcG9uZW50OiBDb21wb25lbnRDbGFzcywgb3B0aW9uczogRWxlbWVudE9wdGlvbnMgPSB7fSk6IHR5cGVvZiBIVE1MRWxlbWVudCB7XG4gIGNvbnN0IG5hbWVzID0gWy4uLm5ldyBTZXQob3B0aW9ucy5hdHRyaWJ1dGVzID8/IFtdKV07XG4gIHJldHVybiBjbGFzcyBleHRlbmRzIEhUTUxFbGVtZW50IHtcbiAgICBzdGF0aWMgb2JzZXJ2ZWRBdHRyaWJ1dGVzID0gbmFtZXM7XG4gICAgcHJpdmF0ZSBhcHA/OiBDb21wb25lbnQ7XG4gICAgcHJpdmF0ZSBtb3VudGluZyA9IGZhbHNlO1xuICAgIHByaXZhdGUgaW5wdXRzOiBSZWNvcmQ8c3RyaW5nLCBTaWduYWw8c3RyaW5nIHwgbnVsbD4+ID0gT2JqZWN0LmNyZWF0ZShudWxsKTtcblxuICAgIGNvbm5lY3RlZENhbGxiYWNrKCkge1xuICAgICAgaWYgKHRoaXMubW91bnRpbmcgfHwgIXRoaXMuaXNDb25uZWN0ZWQpIHJldHVybjtcbiAgICAgIC8vIEFuIGVuY2xvc2luZyBhcHAgY2FuIHRlYXIgZG93biBvdXIgaG9zdCBiZWZvcmUgZGlzY29ubmVjdCBzZXR0bGVzLlxuICAgICAgaWYgKHRoaXMuYXBwICYmICF0aGlzLmFwcC4kYWJvcnRDb250cm9sbGVyLnNpZ25hbC5hYm9ydGVkKSByZXR1cm47XG4gICAgICB0aGlzLm1vdW50aW5nID0gdHJ1ZTtcbiAgICAgIHRoaXMuYXBwID0gdW5kZWZpbmVkO1xuICAgICAgdGhpcy5pbnB1dHMgPSBPYmplY3QuY3JlYXRlKG51bGwpO1xuICAgICAgdHJ5IHtcbiAgICAgICAgZm9yIChjb25zdCBuYW1lIG9mIG5hbWVzKSB0aGlzLmlucHV0c1tuYW1lXSA9IHNpZ25hbCh0aGlzLmdldEF0dHJpYnV0ZShuYW1lKSk7XG4gICAgICAgIHRoaXMuYXBwID0gYm9vdHN0cmFwKHtcbiAgICAgICAgICByb290OiB0aGlzLFxuICAgICAgICAgIGVudHJ5OiBcImthc3BlclwiLFxuICAgICAgICAgIHJlZ2lzdHJ5OiB7IC4uLm9wdGlvbnMucmVnaXN0cnksIGthc3BlcjogeyBjb21wb25lbnQ6IGNvbXBvbmVudCB9IH0sXG4gICAgICAgICAgYXJnczogdGhpcy5pbnB1dHMsXG4gICAgICAgICAgbW9kZTogb3B0aW9ucy5tb2RlLFxuICAgICAgICB9KTtcbiAgICAgIH0gZmluYWxseSB7XG4gICAgICAgIHRoaXMubW91bnRpbmcgPSBmYWxzZTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICBhdHRyaWJ1dGVDaGFuZ2VkQ2FsbGJhY2sobmFtZTogc3RyaW5nLCBfb2xkVmFsdWU6IHN0cmluZyB8IG51bGwsIHZhbHVlOiBzdHJpbmcgfCBudWxsKSB7XG4gICAgICBpZiAodGhpcy5pbnB1dHNbbmFtZV0pIHRoaXMuaW5wdXRzW25hbWVdLnZhbHVlID0gdmFsdWU7XG4gICAgfVxuXG4gICAgZGlzY29ubmVjdGVkQ2FsbGJhY2soKSB7XG4gICAgICAvLyBBIHN5bmNocm9ub3VzIERPTSBtb3ZlIGFsc28gdHJpZ2dlcnMgZGlzY29ubmVjdCBhbmQgcmVjb25uZWN0LlxuICAgICAgY29uc3QgcHJldmlvdXMgPSB0aGlzLmFwcDtcbiAgICAgIHF1ZXVlTWljcm90YXNrKCgpID0+IHtcbiAgICAgICAgY29uc3QgYXBwID0gdGhpcy5hcHA7XG4gICAgICAgIGlmICghYXBwKSByZXR1cm47XG4gICAgICAgIGlmICh0aGlzLmlzQ29ubmVjdGVkKSB7XG4gICAgICAgICAgaWYgKGFwcCA9PT0gcHJldmlvdXMgJiYgYXBwLiRhYm9ydENvbnRyb2xsZXIuc2lnbmFsLmFib3J0ZWQpIHRoaXMuY29ubmVjdGVkQ2FsbGJhY2soKTtcbiAgICAgICAgICByZXR1cm47XG4gICAgICAgIH1cbiAgICAgICAgdGhpcy5hcHAgPSB1bmRlZmluZWQ7XG4gICAgICAgIHRoaXMuaW5wdXRzID0gT2JqZWN0LmNyZWF0ZShudWxsKTtcbiAgICAgICAgYXBwLnRyYW5zcGlsZXI/LmRlc3Ryb3kodGhpcyk7XG4gICAgICAgIC8vIEEgZGVzdHJveSBob29rIG1heSBoYXZlIHJlY29ubmVjdGVkIGFuZCBtb3VudGVkIGEgc3VjY2Vzc29yLlxuICAgICAgICBpZiAoIXRoaXMuYXBwKSB0aGlzLnJlcGxhY2VDaGlsZHJlbigpO1xuICAgICAgfSk7XG4gICAgfVxuICB9O1xufVxuIl0sIm5hbWVzIjpbInNldHRsZSIsInBlbmRpbmciLCJydW4iLCJmbHVzaCIsIktFcnJvckNvZGUuQ0lSQ1VMQVJfQ09NUFVURUQiLCJ3YXRjaCIsImRpc3Bvc2VkIiwiZmFpbHVyZXMiLCJyYXdFZmZlY3QiLCJyYXdDb21wdXRlZCIsIlNldCIsIlRlbXBsYXRlIiwiU3RyaW5nIiwiTnVtYmVyIiwiUGlwZWxpbmUiLCJEZWJ1ZyIsIk5ldyIsIlR5cGVvZiIsIlZvaWQiLCJUb2tlblR5cGUuRW9mIiwiS0Vycm9yQ29kZS5VTkVYUEVDVEVEX1RPS0VOIiwiVG9rZW5UeXBlLklkZW50aWZpZXIiLCJUb2tlblR5cGUuV2l0aCIsIlRva2VuVHlwZS5PZiIsIkV4cHIuRWFjaCIsIlRva2VuVHlwZS5TZW1pY29sb24iLCJUb2tlblR5cGUuRXF1YWwiLCJFeHByLkJpbmFyeSIsIkV4cHIuVmFyaWFibGUiLCJFeHByLkFzc2lnbiIsIkV4cHIuR2V0IiwiRXhwci5TZXQiLCJLRXJyb3JDb2RlLklOVkFMSURfTFZBTFVFIiwiVG9rZW5UeXBlLlBpcGVsaW5lIiwiRXhwci5QaXBlbGluZSIsIlRva2VuVHlwZS5RdWVzdGlvbiIsIlRva2VuVHlwZS5Db2xvbiIsIkV4cHIuVGVybmFyeSIsIlRva2VuVHlwZS5RdWVzdGlvblF1ZXN0aW9uIiwiRXhwci5OdWxsQ29hbGVzY2luZyIsIk5vZGUiLCJUb2tlblR5cGUuQW5kIiwiVG9rZW5UeXBlLk9yIiwiRXhwci5Mb2dpY2FsIiwiVG9rZW5UeXBlLlR5cGVvZiIsIlRva2VuVHlwZS5NaW51cyIsIlRva2VuVHlwZS5CYW5nIiwiVG9rZW5UeXBlLlRpbGRlIiwiVG9rZW5UeXBlLkRvbGxhciIsIlRva2VuVHlwZS5QbHVzUGx1cyIsIlRva2VuVHlwZS5NaW51c01pbnVzIiwiRXhwci5UeXBlb2YiLCJFeHByLlVuYXJ5IiwiRXhwci5Qb3N0Zml4IiwiVG9rZW5UeXBlLk5ldyIsIlRva2VuVHlwZS5RdWVzdGlvbkRvdCIsIlRva2VuVHlwZS5MZWZ0UGFyZW4iLCJUb2tlblR5cGUuUmlnaHRQYXJlbiIsIkV4cHIuTmV3IiwiRXhwci5DYWxsIiwiVG9rZW5UeXBlLkxlZnRCcmFja2V0IiwiVG9rZW5UeXBlLlJpZ2h0QnJhY2tldCIsIlRva2VuVHlwZS5Eb3QiLCJFeHByLktleSIsIlRva2VuVHlwZS5Db21tYSIsIlRva2VuVHlwZS5BcnJvdyIsIlRva2VuVHlwZS5Eb3REb3REb3QiLCJFeHByLlNwcmVhZCIsIlRva2VuVHlwZS5SaWdodEJyYWNlIiwiVG9rZW5UeXBlLkZhbHNlIiwiRXhwci5MaXRlcmFsIiwiVG9rZW5UeXBlLlRydWUiLCJUb2tlblR5cGUuTnVsbCIsIlRva2VuVHlwZS5VbmRlZmluZWQiLCJUb2tlblR5cGUuTnVtYmVyIiwiVG9rZW5UeXBlLlN0cmluZyIsIlRva2VuVHlwZS5UZW1wbGF0ZSIsIkV4cHIuVGVtcGxhdGUiLCJFeHByLkFycm93RnVuY3Rpb24iLCJFeHByLkdyb3VwaW5nIiwiVG9rZW5UeXBlLkxlZnRCcmFjZSIsIkV4cHIuTGlzdCIsIlRva2VuVHlwZS5Wb2lkIiwiRXhwci5Wb2lkIiwiVG9rZW5UeXBlLkRlYnVnIiwiRXhwci5EZWJ1ZyIsIktFcnJvckNvZGUuRVhQRUNURURfRVhQUkVTU0lPTiIsIkV4cHIuRGljdGlvbmFyeSIsIktFcnJvckNvZGUuSU5WQUxJRF9ESUNUSU9OQVJZX0tFWSIsIktFcnJvckNvZGUuVU5URVJNSU5BVEVEX1NUUklORyIsIlV0aWxzLmlzRGlnaXQiLCJVdGlscy5pc0FscGhhTnVtZXJpYyIsIlV0aWxzLmlzQWxwaGEiLCJLRXJyb3JDb2RlLlVOVEVSTUlOQVRFRF9DT01NRU5UIiwiS0Vycm9yQ29kZS5VTkVYUEVDVEVEX0NIQVJBQ1RFUiIsImltcG9ydGVkIiwiUGFyc2VyIiwiS0Vycm9yQ29kZS5OT1RfQV9GVU5DVElPTiIsIktFcnJvckNvZGUuSU5WQUxJRF9QUkVGSVhfUlZBTFVFIiwiS0Vycm9yQ29kZS5JTlZBTElEX1BPU1RGSVhfTFZBTFVFIiwiVG9rZW5UeXBlLk1pbnVzRXF1YWwiLCJUb2tlblR5cGUuU2xhc2giLCJUb2tlblR5cGUuU2xhc2hFcXVhbCIsIlRva2VuVHlwZS5TdGFyIiwiVG9rZW5UeXBlLlN0YXJFcXVhbCIsIlRva2VuVHlwZS5QZXJjZW50IiwiVG9rZW5UeXBlLlBlcmNlbnRFcXVhbCIsIlRva2VuVHlwZS5QbHVzIiwiVG9rZW5UeXBlLlBsdXNFcXVhbCIsIlRva2VuVHlwZS5QaXBlIiwiVG9rZW5UeXBlLkNhcmV0IiwiVG9rZW5UeXBlLkdyZWF0ZXIiLCJUb2tlblR5cGUuR3JlYXRlckVxdWFsIiwiVG9rZW5UeXBlLkxlc3MiLCJUb2tlblR5cGUuTGVzc0VxdWFsIiwiVG9rZW5UeXBlLkVxdWFsRXF1YWwiLCJUb2tlblR5cGUuRXF1YWxFcXVhbEVxdWFsIiwiVG9rZW5UeXBlLkJhbmdFcXVhbCIsIlRva2VuVHlwZS5CYW5nRXF1YWxFcXVhbCIsIlRva2VuVHlwZS5JbnN0YW5jZW9mIiwiVG9rZW5UeXBlLkluIiwiVG9rZW5UeXBlLkxlZnRTaGlmdCIsIlRva2VuVHlwZS5SaWdodFNoaWZ0IiwiS0Vycm9yQ29kZS5VTktOT1dOX0JJTkFSWV9PUEVSQVRPUiIsIktFcnJvckNvZGUuVU5LTk9XTl9VTkFSWV9PUEVSQVRPUiIsIktFcnJvckNvZGUuTk9UX0FfQ0xBU1MiLCJFbGVtZW50IiwiS0Vycm9yQ29kZS5VTkVYUEVDVEVEX0VPRiIsIktFcnJvckNvZGUuVU5FWFBFQ1RFRF9DTE9TSU5HX1RBRyIsIk5vZGUuRG9jdHlwZSIsIktFcnJvckNvZGUuRVhQRUNURURfQ0xPU0lOR19UQUciLCJLRXJyb3JDb2RlLkVYUEVDVEVEX1RBR19OQU1FIiwiS0Vycm9yQ29kZS5FWFBFQ1RFRF9DTE9TSU5HX0JSQUNLRVQiLCJOb2RlLkVsZW1lbnQiLCJLRXJyb3JDb2RlLkJMQU5LX0FUVFJJQlVURV9OQU1FIiwiTm9kZS5BdHRyaWJ1dGUiLCJOb2RlLlRleHQiLCJjYXVzZSIsIktFcnJvckNvZGUuUlVOVElNRV9FUlJPUiIsImVmZmVjdHMiLCJLRXJyb3JDb2RlLk1JU1NJTkdfUkVRVUlSRURfQVRUUiIsInNpZ25hbCIsInJlbW92ZSIsIm9ic2VydmUiLCJmYWlsdXJlIiwiY29udGVudCIsInBhcmVudCIsIktFcnJvckNvZGUuTVVMVElQTEVfU1RSVUNUVVJBTF9ESVJFQ1RJVkVTIiwiS0Vycm9yQ29kZS5NSVNQTEFDRURfQ09ORElUSU9OQUwiLCJLRXJyb3JDb2RlLlJPT1RfRUxFTUVOVF9OT1RfRk9VTkQiLCJLRXJyb3JDb2RlLkVOVFJZX0NPTVBPTkVOVF9OT1RfRk9VTkQiXSwibWFwcGluZ3MiOiJBQVNBLElBQUksZ0JBQXVDO0FBTzNDLFNBQVMsVUFBVSxPQUFnQjtBQUNqQyxNQUFJO0FBQUUsV0FBTyxpQkFBaUIsUUFBUSxRQUFRLElBQUksTUFBTSxPQUFPLEtBQUssQ0FBQztBQUFBLEVBQUcsUUFDbEU7QUFBRSxXQUFPLElBQUksTUFBTSxlQUFlO0FBQUEsRUFBRztBQUM3QztBQUdBLE1BQU0sK0JBQStCLFFBQUE7QUFJckMsU0FBUyxPQUFPLEtBQXNCLE9BQWdCO0FBQ3BELFFBQU0sUUFBUSxJQUFJLE1BQUE7QUFDbEIsTUFBSSxnQkFBZ0IsSUFBSSxLQUFLLEdBQUcsSUFBSSxHQUFHLElBQUksS0FBSztBQUNsRDtBQUlBLGVBQWVBLFNBQU8sUUFBaUIsUUFBZ0I7QUFDckQsTUFBSTtBQUFFLFVBQU07QUFBQSxFQUFRLFNBQVMsT0FBTztBQUFFLFdBQU8sS0FBSztBQUFBLEVBQUc7QUFDdkQ7QUFFQSxTQUFTLGNBQWMsT0FBMkIsT0FBZ0I7QUFDaEUsY0FBWSxPQUFPLFVBQVUsS0FBSztBQUNwQztBQUVPLFNBQVMsY0FBYyxRQUFpQixPQUFnQixRQUFpQjtBQUM5RSxNQUFJLENBQUMsVUFBVyxPQUFPLFdBQVcsWUFBWSxPQUFPLFdBQVcsV0FBYTtBQUc3RSxNQUFJO0FBQ0YsUUFBSSxFQUFFLGtCQUFrQixVQUFVO0FBQ2hDLFlBQU0sT0FBUSxPQUFnQztBQUM5QyxVQUFJLE9BQU8sU0FBUyxXQUFZO0FBQ2hDLGVBQVMsUUFBUSxRQUFRLEVBQUUsTUFBTSxTQUFTLFVBQVUsS0FBSyxLQUFLLE1BQU0sTUFBTSxFQUFBLENBQUc7QUFBQSxJQUMvRTtBQUFBLEVBQ0YsU0FBUyxPQUFPO0FBQ2QsYUFBUyxRQUFRLE9BQU8sS0FBSztBQUFBLEVBQy9CO0FBQ0Esc0JBQVcsY0FBYyxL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
