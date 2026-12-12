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
const DUPLICATE_IF = "K003-8";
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
  ROOT_ELEMENT_NOT_FOUND,
  ENTRY_COMPONENT_NOT_FOUND,
  UNTERMINATED_COMMENT,
  UNTERMINATED_STRING,
  UNEXPECTED_CHARACTER,
  UNEXPECTED_EOF,
  UNEXPECTED_CLOSING_TAG,
  EXPECTED_TAG_NAME,
  EXPECTED_CLOSING_BRACKET,
  EXPECTED_CLOSING_TAG,
  BLANK_ATTRIBUTE_NAME,
  MISPLACED_CONDITIONAL,
  DUPLICATE_IF,
  MULTIPLE_STRUCTURAL_DIRECTIVES,
  UNEXPECTED_TOKEN,
  INVALID_LVALUE,
  EXPECTED_EXPRESSION,
  INVALID_DICTIONARY_KEY,
  INVALID_POSTFIX_LVALUE,
  UNKNOWN_BINARY_OPERATOR,
  INVALID_PREFIX_RVALUE,
  UNKNOWN_UNARY_OPERATOR,
  NOT_A_FUNCTION,
  NOT_A_CLASS,
  CIRCULAR_COMPUTED,
  RUNTIME_ERROR,
  MISSING_REQUIRED_ATTR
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
function codeSnippet(source, line, col, context = 2) {
  const lines = source.split("\n");
  const errorLine = line - 1;
  const start = Math.max(0, errorLine - context);
  const end = Math.min(lines.length - 1, errorLine + context);
  let result = "";
  for (let i = start; i <= end; i++) {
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
    const tagInfo = tag ? `
  at <${tag}>` : "";
    const snippet = line !== void 0 && source ? codeSnippet(source, line, col ?? 0) : "";
    const link = isDev ? `

See: https://kasperjs.top/reference/errors#${code.toLowerCase().replace(".", "")}
` : "";
    super(`[${code}] ${message}${tagInfo}${snippet}${link}`);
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
let activeEffect;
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
    while (computedQueue.length || effectIndex < effects.length || index < notifications.length) {
      if (computedQueue.length) settle();
      while (effectIndex < effects.length) {
        const run2 = effects[effectIndex++];
        watcher = destinations = void 0;
        cause = run2.cause;
        run2.cause = void 0;
        try {
          run2();
        } catch (error) {
          failure ?? (failure = { error });
        }
        if (computedQueue.length) break;
      }
      if (!computedQueue.length && index < notifications.length) {
        try {
          notifications[index++]();
        } catch (error) {
          watcherError(error);
        }
      }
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
    let registration = { source: this, fn, abort: options?.signal };
    const watch2 = (value, old) => {
      const callback = registration.fn;
      observeResult(callback(value, old), void 0, watcherError);
    };
    (this.watchers ?? (this.watchers = /* @__PURE__ */ new Set())).add(watch2);
    const stop = () => {
      if (!registration) return;
      const { source, abort } = registration;
      registration = void 0;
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
      if (observer.stopped || observer.fn.cause !== void 0) return;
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
  };
  stop.run = observer.fn;
  if (observer.stopped) {
    fn = void 0;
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
    this.controller?.abort();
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
function resource(load2, options) {
  return createResource(load2, options);
}
function createResource(load2, options, owner) {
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
      void request.listen(load2(request.controller.signal));
    } catch (error) {
      request.commit?.({ error });
    }
  }, options);
  const dispose = () => {
    disposed2 = true;
    options?.signal?.removeEventListener("abort", dispose);
    stop();
    cancel();
    load2 = owner = void 0;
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
let failures;
function bindingFailed(error) {
  failures?.set(error, null);
}
function refreshComponent(owner, refresh) {
  if (failures) return refresh();
  failures = /* @__PURE__ */ new Map();
  try {
    batch(refresh);
  } catch (error) {
    const source = failures.get(error);
    if (source !== null) handleError(error, "render", source ?? owner);
  } finally {
    failures = void 0;
  }
}
class Component {
  constructor(props) {
    this.args = {};
    this.$abortController = props?.$abortController ?? new AbortController();
    if (!props) {
      this.args = {};
      return;
    }
    if (props.args) {
      this.args = props.args;
    }
    if (props.ref) {
      this.ref = props.ref;
      const scope = this.constructor.$scope;
      if (scope !== void 0 && this.ref instanceof Element) this.ref.setAttribute("data-k-scope", scope);
    }
    if (props.transpiler) {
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
        if (failures && !failures.has(error)) failures.set(error, this);
        throw error;
      }
    }, lifetime(this));
  }
  resource(load2) {
    return createResource(load2, lifetime(this), this);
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
class Debug extends Expr {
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
}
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
class New extends Expr {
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
}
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
class Pipeline extends Expr {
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
}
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
class Template extends Expr {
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
}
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
class Typeof extends Expr {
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
}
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
class Void extends Expr {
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
}
const names = [
  // Parser Tokens
  "Eof",
  "Panic",
  // Single Character Tokens
  "Ampersand",
  "AtSign",
  "Caret",
  "Comma",
  "Dollar",
  "Dot",
  "Hash",
  "LeftBrace",
  "LeftBracket",
  "LeftParen",
  "Percent",
  "Pipe",
  "RightBrace",
  "RightBracket",
  "RightParen",
  "Semicolon",
  "Slash",
  "Star",
  // One Or Two Character Tokens
  "Arrow",
  "Bang",
  "BangEqual",
  "BangEqualEqual",
  "Colon",
  "Equal",
  "EqualEqual",
  "EqualEqualEqual",
  "Greater",
  "GreaterEqual",
  "Less",
  "LessEqual",
  "Minus",
  "MinusEqual",
  "MinusMinus",
  "PercentEqual",
  "Plus",
  "PlusEqual",
  "PlusPlus",
  "Question",
  "QuestionDot",
  "QuestionQuestion",
  "SlashEqual",
  "StarEqual",
  "DotDot",
  "DotDotDot",
  "LessEqualGreater",
  // Literals
  "Identifier",
  "Template",
  "String",
  "Number",
  // One Or Two Character Tokens (bitwise shifts)
  "LeftShift",
  "RightShift",
  "Pipeline",
  "Tilde",
  // Keywords
  "And",
  "Const",
  "Debug",
  "False",
  "In",
  "Instanceof",
  "New",
  "Null",
  "Undefined",
  "Of",
  "Or",
  "True",
  "Typeof",
  "Void",
  "With"
];
function tokenTable() {
  const table = {};
  names.forEach((name, i) => {
    table[name] = i;
    table[i] = name;
  });
  return table;
}
const TokenType = /* @__PURE__ */ tokenTable();
class Token {
  constructor(type, lexeme, literal, line, col) {
    this.name = TokenType[type];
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
function operatorRanks() {
  const ranks = [];
  [
    [TokenType.Or],
    [TokenType.And],
    [TokenType.Pipe],
    [TokenType.Caret],
    [TokenType.EqualEqual, TokenType.EqualEqualEqual, TokenType.BangEqual, TokenType.BangEqualEqual],
    [TokenType.Less, TokenType.LessEqual, TokenType.Greater, TokenType.GreaterEqual, TokenType.Instanceof, TokenType.In],
    [TokenType.LeftShift, TokenType.RightShift],
    [TokenType.Plus, TokenType.Minus],
    [TokenType.Star, TokenType.Slash, TokenType.Percent]
  ].forEach((group, index) => {
    for (const type of group) ranks[type] = index + 1;
  });
  return ranks;
}
const precedence = /* @__PURE__ */ operatorRanks();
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
    if (token.type !== TokenType.Eof) this.current++;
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
    return this.check(TokenType.Eof);
  }
  consume(type, message) {
    if (this.check(type)) {
      return this.advance();
    }
    return this.error(
      UNEXPECTED_TOKEN,
      this.peek(),
      { message, token: this.peek().lexeme }
    );
  }
  error(code, token, args = {}) {
    throw new KasperError(code, args, { line: token.line, col: token.col, source: this.source });
  }
  foreach(tokens, source = "") {
    this.source = source;
    this.current = 0;
    this.tokens = tokens;
    const name = this.consume(TokenType.Identifier, "Expected an @each variable");
    const key = this.match(TokenType.With) ? this.consume(TokenType.Identifier, 'Expected a name after "with"') : null;
    this.consume(TokenType.Of, 'Expected "of" in @each');
    const iterable = this.expression();
    this.consume(TokenType.Eof, "Expected end of @each");
    return new Each(name, key, iterable, name.line);
  }
  expression() {
    const expression = this.assignment();
    while (this.match(TokenType.Semicolon)) {
    }
    return expression;
  }
  assignment() {
    const expr = this.pipeline();
    const operator = this.match(
      TokenType.Equal,
      TokenType.PlusEqual,
      TokenType.MinusEqual,
      TokenType.StarEqual,
      TokenType.SlashEqual,
      TokenType.PercentEqual
    );
    if (operator) {
      const right = this.assignment();
      const value = operator.type === TokenType.Equal ? right : new Binary(expr, operator, right, operator.line);
      if (expr instanceof Variable) return new Assign(expr.name, value, expr.line);
      if (expr instanceof Get) return new Set$1(expr.entity, expr.key, value, expr.line);
      this.error(INVALID_LVALUE, operator);
    }
    return expr;
  }
  pipeline() {
    let expr = this.ternary();
    while (this.match(TokenType.Pipeline)) {
      const right = this.ternary();
      expr = new Pipeline(expr, right, expr.line);
    }
    return expr;
  }
  ternary() {
    const expr = this.nullCoalescing();
    if (this.match(TokenType.Question)) {
      const thenExpr = this.ternary();
      this.consume(TokenType.Colon, `Expected ":" after ternary ? expression`);
      const elseExpr = this.ternary();
      return new Ternary(expr, thenExpr, elseExpr, expr.line);
    }
    return expr;
  }
  nullCoalescing() {
    const expr = this.binary();
    if (this.match(TokenType.QuestionQuestion)) {
      const rightExpr = this.nullCoalescing();
      return new NullCoalescing(expr, rightExpr, expr.line);
    }
    return expr;
  }
  binary(min = 1) {
    let left = this.unary();
    while (true) {
      const rank = precedence[this.peek().type];
      if (!rank || rank < min) return left;
      const operator = this.advance();
      const right = this.binary(rank + 1);
      const Node2 = operator.type === TokenType.And || operator.type === TokenType.Or ? Logical : Binary;
      left = new Node2(left, operator, right, operator.line);
    }
  }
  unary() {
    const operator = this.match(
      TokenType.Typeof,
      TokenType.Minus,
      TokenType.Bang,
      TokenType.Tilde,
      TokenType.Dollar,
      TokenType.PlusPlus,
      TokenType.MinusMinus
    );
    if (operator) {
      const right = this.unary();
      return operator.type === TokenType.Typeof ? new Typeof(right, operator.line) : new Unary(operator, right, operator.line);
    }
    const expr = this.call();
    const postfix = this.match(TokenType.PlusPlus, TokenType.MinusMinus);
    return postfix ? new Postfix(expr, postfix.type === TokenType.PlusPlus ? 1 : -1, expr.line) : expr;
  }
  call() {
    let construct = this.match(TokenType.New);
    let expr = this.primary();
    while (true) {
      const optional = this.match(TokenType.QuestionDot);
      if (this.match(TokenType.LeftParen)) {
        expr = this.finishCall(expr, !!optional, construct);
        construct = void 0;
      } else if (this.match(TokenType.LeftBracket)) {
        expr = this.bracketGet(expr, optional ?? this.previous());
      } else if (optional || this.match(TokenType.Dot)) {
        expr = this.dotGet(expr, this.previous());
      } else {
        return construct ? new New(expr, [], construct.line) : expr;
      }
    }
  }
  // Probe a parenthesized parameter list without consuming a grouping.
  arrowParams() {
    let i = this.current;
    const params = [];
    if (this.tokens[i].type !== TokenType.RightParen) {
      while (true) {
        if (this.tokens[i].type !== TokenType.Identifier) return;
        params.push(this.tokens[i++]);
        if (this.tokens[i].type !== TokenType.Comma) break;
        i++;
      }
    }
    if (this.tokens[i].type !== TokenType.RightParen || this.tokens[i + 1].type !== TokenType.Arrow) return;
    this.current = i + 2;
    return params;
  }
  // Calls, lists and dictionaries share separator and spread syntax.
  entries(close, message) {
    const values = [];
    if (!this.check(close)) {
      do {
        if (this.match(TokenType.DotDotDot)) {
          values.push(new Spread(this.expression(), this.previous().line));
        } else if (close === TokenType.RightBrace) {
          const key = this.propertyKey();
          const value = this.match(TokenType.Colon) ? this.expression() : new Variable(key, key.line);
          values.push(new Set$1(null, new Key(key, key.line), value, key.line));
        } else values.push(this.expression());
      } while (this.match(TokenType.Comma));
    }
    this.consume(close, message);
    return values;
  }
  finishCall(callee, optional, construct) {
    const args = this.entries(TokenType.RightParen, 'Expected ")" after arguments');
    if (construct) return new New(callee, args, construct.line);
    const close = this.previous();
    return new Call(callee, close, args, close.line, optional);
  }
  propertyName() {
    const token = this.peek();
    return token.type === TokenType.Identifier || token.type >= TokenType.And && token.literal != null;
  }
  dotGet(expr, operator) {
    const name = this.propertyName() ? this.advance() : this.consume(TokenType.Identifier, "Expect property name after '.'");
    const key = new Key(name, name.line);
    return new Get(expr, key, operator.type, name.line);
  }
  bracketGet(expr, operator) {
    const key = this.expression();
    this.consume(TokenType.RightBracket, 'Expected "]" after an index');
    return new Get(expr, key, operator.type, operator.line);
  }
  primary() {
    const token = this.advance();
    const line = token.line;
    switch (token.type) {
      case TokenType.False:
        return new Literal(false, line);
      case TokenType.True:
        return new Literal(true, line);
      case TokenType.Null:
        return new Literal(null, line);
      case TokenType.Undefined:
        return new Literal(void 0, line);
      case TokenType.Number:
      case TokenType.String:
        return new Literal(token.literal, line);
      case TokenType.Template:
        return new Template(token.literal, line);
      case TokenType.Identifier:
        if (this.match(TokenType.Arrow)) return new ArrowFunction([token], this.expression(), line);
        return new Variable(token, line);
      case TokenType.LeftParen: {
        const params = this.arrowParams();
        if (params) return new ArrowFunction(params, this.expression(), this.previous().line);
        const expr = this.expression();
        this.consume(TokenType.RightParen, 'Expected ")" after expression');
        return new Grouping(expr, expr.line);
      }
      case TokenType.LeftBrace:
        return this.dictionary();
      case TokenType.LeftBracket: {
        const values = this.entries(TokenType.RightBracket, 'Expected "]" after array');
        return new List(values, values.length ? line : this.previous().line);
      }
      case TokenType.Void:
        return new Void(this.expression(), this.previous().line);
      case TokenType.Debug:
        return new Debug(this.expression(), this.previous().line);
      default:
        return this.error(EXPECTED_EXPRESSION, token, { token: token.lexeme });
    }
  }
  dictionary() {
    const line = this.previous().line;
    const properties = this.entries(TokenType.RightBrace, 'Expected "}" after object');
    return new Dictionary(properties, properties.length ? line : this.previous().line);
  }
  propertyKey() {
    const key = this.peek();
    const named = this.propertyName() && this.tokens[this.current + 1].type === TokenType.Colon;
    if (!named && key.type !== TokenType.Identifier && key.type !== TokenType.String && key.type !== TokenType.Number) {
      this.error(INVALID_DICTIONARY_KEY, key, { token: key.lexeme });
    }
    return this.advance();
  }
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
function keywordTable() {
  const words = /* @__PURE__ */ Object.create(null);
  for (let i = TokenType.And; TokenType[i]; i++) words[TokenType[i].toLowerCase()] = i;
  return words;
}
const keywords = /* @__PURE__ */ keywordTable();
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
    this.tokens.push(new Token(TokenType.Eof, "", null, this.line, 0));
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
    const text = this.source.substring(this.start, this.current);
    this.tokens.push(new Token(tokenType, text, literal, this.line, this.col));
  }
  match(expected) {
    if (this.source[this.current] !== expected) return false;
    this.advance();
    return true;
  }
  peek(offset = 0) {
    return this.source.charAt(this.current + offset);
  }
  comment() {
    while (this.peek() !== "\n" && !this.eof()) {
      this.advance();
    }
  }
  multilineComment() {
    while (!this.eof() && !(this.peek() === "*" && this.peek(1) === "/")) {
      this.advance();
    }
    if (this.eof()) this.error(UNTERMINATED_COMMENT);
    this.advance();
    this.advance();
  }
  string(quote) {
    while (this.peek() !== quote && !this.eof()) {
      this.advance();
    }
    if (this.eof()) this.error(UNTERMINATED_STRING, { quote });
    this.advance();
    const value = this.source.substring(this.start + 1, this.current - 1);
    this.addToken(quote !== "`" ? TokenType.String : TokenType.Template, value);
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
    const value = this.source.substring(this.start, this.current);
    this.addToken(TokenType.Number, Number(value));
  }
  identifier() {
    while (isAlphaNumeric(this.peek())) {
      this.advance();
    }
    const value = this.source.substring(this.start, this.current);
    this.addToken(keywords[value.toLowerCase()] ?? TokenType.Identifier, value);
  }
  getToken() {
    const char = this.advance();
    if (char === " " || char === "\n" || char === "	" || char === "\r") return;
    if (isAlpha(char)) return this.identifier();
    if (isDigit(char)) return this.number();
    if (char === "'" || char === '"' || char === "`") return this.string(char);
    if (char === "/") {
      if (this.match("/")) return this.comment();
      if (this.match("*")) return this.multilineComment();
    }
    this.addToken(this.operator(char), null);
  }
  operator(char) {
    switch (char) {
      case "(":
        return TokenType.LeftParen;
      case ")":
        return TokenType.RightParen;
      case "[":
        return TokenType.LeftBracket;
      case "]":
        return TokenType.RightBracket;
      case "{":
        return TokenType.LeftBrace;
      case "}":
        return TokenType.RightBrace;
      case ",":
        return TokenType.Comma;
      case ";":
        return TokenType.Semicolon;
      case "~":
        return TokenType.Tilde;
      case "^":
        return TokenType.Caret;
      case "#":
        return TokenType.Hash;
      case ":":
        return this.match("=") ? TokenType.Arrow : TokenType.Colon;
      case "*":
        return this.match("=") ? TokenType.StarEqual : TokenType.Star;
      case "%":
        return this.match("=") ? TokenType.PercentEqual : TokenType.Percent;
      case "/":
        return this.match("=") ? TokenType.SlashEqual : TokenType.Slash;
      case "&":
        return this.match("&") ? TokenType.And : TokenType.Ampersand;
      case "|":
        if (this.match("|")) return TokenType.Or;
        return this.match(">") ? TokenType.Pipeline : TokenType.Pipe;
      case ">":
        if (this.match(">")) return TokenType.RightShift;
        return this.match("=") ? TokenType.GreaterEqual : TokenType.Greater;
      case "!":
        if (!this.match("=")) return TokenType.Bang;
        return this.match("=") ? TokenType.BangEqualEqual : TokenType.BangEqual;
      case "?":
        if (this.match("?")) return TokenType.QuestionQuestion;
        return this.match(".") ? TokenType.QuestionDot : TokenType.Question;
      case "=":
        if (this.match("=")) return this.match("=") ? TokenType.EqualEqualEqual : TokenType.EqualEqual;
        return this.match(">") ? TokenType.Arrow : TokenType.Equal;
      case "+":
        if (this.match("+")) return TokenType.PlusPlus;
        return this.match("=") ? TokenType.PlusEqual : TokenType.Plus;
      case "-":
        if (this.match("-")) return TokenType.MinusMinus;
        return this.match("=") ? TokenType.MinusEqual : TokenType.Minus;
      case "<":
        if (this.match("<")) return TokenType.LeftShift;
        if (!this.match("=")) return TokenType.Less;
        return this.match(">") ? TokenType.LessEqualGreater : TokenType.LessEqual;
      case ".":
        if (!this.match(".")) return TokenType.Dot;
        return this.match(".") ? TokenType.DotDotDot : TokenType.DotDot;
      default:
        return this.error(UNEXPECTED_CHARACTER, { char });
    }
  }
  error(code, args = {}) {
    throw new KasperError(code, args, { line: this.line, col: this.col, source: this.source });
  }
}
class Scope {
  constructor(parent, entity, keyed = parent?.keyed ?? false) {
    this.keyed = keyed;
    this.parent = parent ? parent : null;
    this.values = entity ? entity : {};
  }
  init(entity) {
    this.values = entity ? entity : {};
  }
  set(name, value) {
    this.values[name] = value;
  }
  get(key) {
    const value = this.values[key];
    if (value !== void 0) return value;
    const imported = this.values.constructor?.$imports?.[key];
    if (imported !== void 0) return imported;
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
    if (receiver === skipped || receiver == null && expr.type === TokenType.QuestionDot) return skipped;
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
  interpolateTemplate(text) {
    return text.replace(/\{\{([\s\S]+?)\}\}/g, (_, source) => {
      let result = "";
      for (const expression of this.templateParse(source)) result += String(this.evaluate(expression));
      return result;
    });
  }
  visitTemplateExpr(expr) {
    return this.interpolateTemplate(expr.value);
  }
  visitBinaryExpr(expr) {
    return this.binary(expr, this.evaluate(expr.left));
  }
  binary(expr, left) {
    const right = this.evaluate(expr.right);
    switch (expr.operator.type) {
      case TokenType.Minus:
      case TokenType.MinusEqual:
        return left - right;
      case TokenType.Slash:
      case TokenType.SlashEqual:
        return left / right;
      case TokenType.Star:
      case TokenType.StarEqual:
        return left * right;
      case TokenType.Percent:
      case TokenType.PercentEqual:
        return left % right;
      case TokenType.Plus:
      case TokenType.PlusEqual:
        return left + right;
      case TokenType.Pipe:
        return left | right;
      case TokenType.Caret:
        return left ^ right;
      case TokenType.Greater:
        return left > right;
      case TokenType.GreaterEqual:
        return left >= right;
      case TokenType.Less:
        return left < right;
      case TokenType.LessEqual:
        return left <= right;
      case TokenType.EqualEqual:
      case TokenType.EqualEqualEqual:
        return left === right;
      case TokenType.BangEqual:
      case TokenType.BangEqualEqual:
        return left !== right;
      case TokenType.Instanceof:
        return left instanceof right;
      case TokenType.In:
        return left in right;
      case TokenType.LeftShift:
        return left << right;
      case TokenType.RightShift:
        return left >> right;
      default:
        this.error(UNKNOWN_BINARY_OPERATOR, { operator: expr.operator }, expr.line);
        return null;
    }
  }
  visitLogicalExpr(expr) {
    const left = this.evaluate(expr.left);
    if (expr.operator.type === TokenType.Or) {
      if (left) {
        return left;
      }
    } else {
      if (!left) {
        return left;
      }
    }
    return this.evaluate(expr.right);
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
      case TokenType.Minus:
        return -this.evaluate(expr.right);
      case TokenType.Bang:
        return !this.evaluate(expr.right);
      case TokenType.Tilde:
        return ~this.evaluate(expr.right);
      case TokenType.PlusPlus:
      case TokenType.MinusMinus:
        return this.update(expr.right, expr.operator.type === TokenType.PlusPlus ? 1 : -1, true);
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
    while (!this.eof()) {
      const node = this.node();
      if (node === null) {
        continue;
      }
      this.nodes.push(node);
    }
    this.source = "";
    return this.nodes;
  }
  match(text) {
    if (!this.check(text)) return false;
    this.current += text.length;
    this.col += text.length;
    return true;
  }
  advance(eofError = "") {
    if (this.eof()) {
      this.error(UNEXPECTED_EOF, { eofError });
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
    throw new KasperError(code, args, { line: this.line, col: this.col, source: this.source });
  }
  node() {
    this.whitespace();
    let node;
    if (this.match("</")) {
      this.error(UNEXPECTED_CLOSING_TAG);
    }
    if (this.match("<!--")) {
      node = this.comment();
    } else if (this.match("<!doctype") || this.match("<!DOCTYPE")) {
      node = this.doctype();
    } else if (this.match("<")) {
      node = this.element();
    } else {
      node = this.text();
    }
    this.whitespace();
    return node;
  }
  comment() {
    while (!this.match("-->")) this.advance("Expected comment closing '-->'");
    return null;
  }
  doctype() {
    const start = this.current;
    do {
      this.advance("Expected closing doctype");
    } while (!this.match(`>`));
    const doctype = this.source.slice(start, this.current - 1).trim();
    return new Doctype(doctype, this.line);
  }
  element() {
    const line = this.line;
    const name = this.identifier("/", ">");
    if (!name) {
      this.error(EXPECTED_TAG_NAME);
    }
    const attributes = this.attributes();
    if (this.match("/>") || SelfClosingTags.includes(name) && this.match(">")) {
      return new Element$1(name, attributes, [], true, line);
    }
    if (!this.match(">")) {
      this.error(EXPECTED_CLOSING_BRACKET);
    }
    let children = [];
    this.whitespace();
    if (!this.check("</")) {
      children = this.children(name);
    }
    this.close(name);
    return new Element$1(name, attributes, children, false, line);
  }
  close(name) {
    if (!this.match("</")) {
      this.error(EXPECTED_CLOSING_TAG, { name });
    }
    if (!this.match(name)) {
      this.error(EXPECTED_CLOSING_TAG, { name });
    }
    this.whitespace();
    if (!this.match(">")) {
      this.error(EXPECTED_CLOSING_TAG, { name });
    }
  }
  children(parent) {
    const children = [];
    do {
      if (this.eof()) {
        this.error(EXPECTED_CLOSING_TAG, { name: parent });
      }
      const node = this.node();
      if (node === null) {
        continue;
      }
      children.push(node);
    } while (!this.check(`</`));
    return children;
  }
  attributes() {
    const attributes = [];
    while (!this.check(">") && !this.check("/>") && !this.eof()) {
      this.whitespace();
      const line = this.line;
      const name = this.identifier("=", ">", "/>");
      if (!name) {
        this.error(BLANK_ATTRIBUTE_NAME);
      }
      this.whitespace();
      let value = "";
      if (this.match("=")) {
        this.whitespace();
        if (this.match("'")) {
          value = this.decodeEntities(this.string("'"));
        } else if (this.match('"')) {
          value = this.decodeEntities(this.string('"'));
        } else {
          value = this.decodeEntities(this.identifier(">", "/>"));
        }
      }
      this.whitespace();
      attributes.push(new Attribute(name, value, line));
    }
    return attributes;
  }
  text() {
    const start = this.current;
    const line = this.line;
    let depth = 0;
    while (!this.eof()) {
      if (this.match("{{")) {
        depth++;
        continue;
      }
      if (depth > 0 && this.match("}}")) {
        depth--;
        continue;
      }
      if (depth === 0 && this.check("<")) {
        break;
      }
      this.advance();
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
    const message = `Expected closing ${closing}`;
    const atDelimiter = (char) => this.check(char);
    while (!WhiteSpaces.includes(this.source[this.current]) && !closing.some(atDelimiter)) this.advance(message);
    const name = this.source.slice(start, this.current).trim();
    this.whitespace();
    return name;
  }
  string(closing) {
    const start = this.current;
    const message = `Expected closing ${closing}`;
    while (!this.match(closing)) this.advance(message);
    return this.source.slice(start, this.current - 1);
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
    instance.$abortController?.abort();
  }
}
function clearBoundary(boundary) {
  for (const child of boundary.nodes()) destroyNode(child);
  boundary.clear();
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
function matchPath(pattern, pathname) {
  if (pattern === "*") return {};
  const patternParts = pattern.split("/").filter(Boolean);
  const pathParts = pathname.split("/").filter(Boolean);
  if (patternParts.length !== pathParts.length) return null;
  const params = {};
  for (let i = 0; i < patternParts.length; i++) {
    if (patternParts[i].startsWith(":")) {
      params[patternParts[i].slice(1)] = pathParts[i];
    } else if (patternParts[i] !== pathParts[i]) {
      return null;
    }
  }
  return params;
}
class Router extends Component {
  constructor() {
    super(...arguments);
    this.navigation = 0;
    this.routes = [];
  }
  setRoutes(routes) {
    this.routes = routes;
  }
  onMount() {
    window.addEventListener("popstate", () => this._navigate(), {
      signal: this.$abortController.signal
    });
    this._navigate();
  }
  async _navigate() {
    const id = ++this.navigation;
    const current = () => id === this.navigation && !this.$abortController.signal.aborted;
    const pathname = window.location.pathname;
    for (const route of this.routes) {
      const params = matchPath(route.path, pathname);
      if (params === null) continue;
      try {
        for (const check of route.parentGuards ?? []) {
          if (!await check() || !current()) return;
        }
        if (route.guard && !await route.guard()) return;
        if (current() && this.ref) {
          this.transpiler?.mountComponent(route.component, this.ref, params, current);
        }
      } catch (error) {
        if (current()) handleError(error, "render", this);
      }
      return;
    }
  }
}
const KEY_MAP = {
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
let processed;
let commits;
let isScheduled = false;
let batchingEnabled = true;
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
      processed = /* @__PURE__ */ new Set();
      run(instance, "onChanges");
      for (const [binding, task] of tasks) {
        if (instance.$abortController?.signal.aborted) break;
        processed.add(binding);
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
      processed = void 0;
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
  if (!batchingEnabled) {
    task();
    return;
  }
  if (binding && updating === instance && currentTasks && !processed?.has(binding)) {
    currentTasks.set(binding, task);
    return;
  }
  if (!queue.has(instance)) {
    queue.set(instance, /* @__PURE__ */ new Map());
  }
  queue.get(instance).set(binding ?? {}, task);
  schedule();
}
function queueCommit(instance, key, task) {
  if (!batchingEnabled) task();
  else if (updating === instance) (commits ?? (commits = /* @__PURE__ */ new Map())).set(key, task);
  else queueUpdate(instance, () => queueCommit(instance, key, task), key);
}
function isUpdating(instance) {
  return updating === instance;
}
function isBatching() {
  return batchingEnabled;
}
function flushSync(fn) {
  const prev = batchingEnabled;
  batchingEnabled = false;
  try {
    fn();
  } finally {
    batchingEnabled = prev;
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
function optionsChanged(parent, instance) {
  if (!instance || !isBatching()) return;
  const select = parent instanceof HTMLSelectElement ? parent : parent instanceof HTMLOptGroupElement ? parent.parentElement : null;
  if (!(select instanceof HTMLSelectElement)) return;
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
      if (element instanceof HTMLOptionElement) optionsChanged(element.parentNode, owner);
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
const pending = /* @__PURE__ */ new WeakMap();
async function load(entry, hosts) {
  let cls;
  try {
    cls = await entry.component();
    entry.nodes = new TemplateParser().parse(cls.template ?? "");
    entry.component = cls;
    delete entry.lazy;
  } catch (error) {
    await Promise.resolve();
    pending.delete(entry);
    for (const host of hosts) host.report(error);
    hosts.clear();
    return;
  }
  pending.delete(entry);
  for (const host of hosts) {
    try {
      host.mount(cls);
    } catch (error) {
      host.report(error);
    }
  }
  hosts.clear();
}
function subscribe(entry, host) {
  let hosts = pending.get(entry);
  if (hosts) hosts.add(host);
  else {
    hosts = /* @__PURE__ */ new Set([host]);
    pending.set(entry, hosts);
    void load(entry, hosts);
  }
  return () => hosts.delete(host);
}
class Boundary {
  constructor(parent, label = "boundary") {
    this.disposed = false;
    this.start = document.createComment(`${label}-start`);
    this.end = document.createComment(`${label}-end`);
    if (parent instanceof Boundary) {
      parent.insert(this.start);
      parent.insert(this.end);
    } else {
      parent.appendChild(this.start);
      parent.appendChild(this.end);
    }
  }
  clear() {
    let current = this.start.nextSibling;
    while (current && current !== this.end) {
      const toRemove = current;
      current = current.nextSibling;
      toRemove.parentNode?.removeChild(toRemove);
    }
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
    clearBoundary(content);
    content.start.remove();
    content.end.remove();
  } else {
    destroyNode(content);
    content.parentNode?.removeChild(content);
  }
}
function reconcile(boundary, mounted, pending2, grouped, render) {
  for (const [key, row] of mounted) {
    if (boundary.disposed) return;
    if (!pending2.has(key) || !(row.content instanceof Boundary) && !row.content.parentNode) {
      mounted.delete(key);
      remove(row.content);
    }
  }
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
        const node = render(scope, group || boundary);
        row = { scope, content: group || node };
        mounted.set(key, row);
      } catch (error) {
        if (group) remove(group);
        throw error;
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
function captureSlots(children, scope) {
  const slots = /* @__PURE__ */ Object.create(null);
  const slot = () => Object.assign([], { scope });
  slots.default = slot();
  for (const child of children) {
    const attr = child.type === "element" && bindings(child).directives["@slot"];
    const name = attr ? attr.value : "default";
    (slots[name] ?? (slots[name] = slot())).push(child);
  }
  return slots;
}
const mounts = /* @__PURE__ */ new WeakMap();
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
    this.templateParser = new TemplateParser();
    this.interpreter = new TemplateInterpreter();
    this.registry = {};
    this.mode = "development";
    this.onError = options?.onError;
    this.registry["router"] = { component: Router };
    if (!options) return;
    if (options.registry) {
      this.registry = { ...this.registry, ...options.registry };
    }
  }
  // All mount paths, including dev hot replacement, enter here. The lexical
  // parent can differ from the active scope when a lazy import resolves.
  renderComponentInstance(instance, nodes, element, parent, slots, branch = this.branch) {
    let rendering = false, pending2 = false;
    const render = (initial) => untracked(() => {
      const signal2 = instance.$abortController?.signal;
      if (signal2?.aborted) return;
      if (rendering) {
        pending2 = true;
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
            if (signal2?.aborted) return;
            element.replaceChildren();
          }
          pending2 = false;
          if (slots) instance.$slots = slots;
          const scope = this.interpreter.scope = new Scope(parent, instance);
          scope.set("$instance", instance);
          flushSync(() => this.createSiblings(nodes, element));
          if (initial && !pass && !signal2?.aborted) observeResult(instance.onMount?.(), instance);
          if (!pending2 && !signal2?.aborted && !isUpdating(instance)) observeResult(instance.onRender?.(), instance);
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
        this.branch = enclosing;
        this.interpreter.scope = previous;
      }
    });
    instance.$render = () => render(false);
    render(true);
  }
  resolveNodes(tag) {
    const entry = this.registry[tag];
    if (entry.nodes !== void 0) return entry.nodes;
    const source = entry.component.template;
    if (!source) {
      entry.nodes = [];
      return entry.nodes;
    }
    entry.nodes = this.templateParser.parse(source);
    return entry.nodes;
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
    return () => {
      const previous = this.interpreter.scope;
      this.interpreter.scope = scope;
      try {
        fn();
      } catch (cause2) {
        const instance = scope.get("$instance");
        const error = node ? bindingError(cause2, instance, node, this.mode) : cause2;
        if (node && !isBatching()) throw error;
        bindingFailed(cause2);
        untracked(() => handleError(error, "render", instance));
      } finally {
        this.interpreter.scope = previous;
      }
    };
  }
  transpile(nodes, entity, container) {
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
  visitElementKNode(node, parent) {
    this.createElement(node, parent);
  }
  visitTextKNode(node, parent) {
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
        if (element instanceof HTMLOptionElement) optionsChanged(element.parentNode, this.interpreter.scope.get("$instance"));
        else if (element instanceof HTMLInputElement) syncControl(element);
      }
    }));
  }
  visitCommentKNode(_node, _parent) {
  }
  queueStructure(instance, boundary, task) {
    if (!instance) return task();
    queueUpdate(instance, () => {
      task();
      if (!boundary.disposed) optionsChanged(boundary.parent, instance);
    }, boundary);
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
    const boundary = new Boundary(parent, "if");
    let active;
    trackBoundary(boundary, () => this.scopedEffect(expressions[0][1], () => {
      const instance = this.interpreter.scope.get("$instance");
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
        this.queueStructure(instance, boundary, () => {
          active = void 0;
          if (!boundary.disposed) clearBoundary(boundary);
        });
        bindingFailed(error);
        throw bindingError(error, instance, source, this.mode);
      }
      this.queueStructure(instance, boundary, () => {
        if (boundary.disposed) return;
        const first = boundary.start.nextSibling;
        if (active && active.match === match && !active.failed) {
          scope.set("$ref", active.scope.values.$ref);
          active.scope.parent = scope.parent;
          active.scope.init(scope.values);
          refreshChildren(first, boundary.end);
          return;
        }
        active = void 0;
        clearBoundary(boundary);
        if (!match || boundary.disposed) return;
        const branch = scope.keyed ? { match, scope } : void 0;
        try {
          this.renderIn(scope, branch, () => match[0].accept(this, boundary));
          active = branch;
        } catch (error) {
          clearBoundary(boundary);
          throw error;
        }
      });
    }));
  }
  doEach(each, node, parent) {
    const keyAttr = bindings(node).directives["@key"];
    const boundary = new Boundary(parent, "each");
    const originalScope = this.interpreter.scope;
    const instance = originalScope.get("$instance");
    const mounted = keyAttr && /* @__PURE__ */ new Map();
    const branch = this.branch;
    const render = (scope, target) => this.renderIn(scope, branch, () => this.createElement(node, target));
    trackBoundary(boundary, () => this.scopedEffect(each, () => {
      const [name, indexKey, iterable] = this.interpreter.execute(each.value, originalScope, true);
      let index = 0;
      const rowScope = (item) => {
        const scope = new Scope(originalScope, { [name]: item }, !!keyAttr);
        if (indexKey) scope.set(indexKey, index++);
        return scope;
      };
      let task;
      if (keyAttr) {
        const pending2 = /* @__PURE__ */ new Map();
        for (const item of iterable) {
          const scope = rowScope(item);
          const key = this.interpreter.execute(keyAttr.value, scope);
          if (this.mode === "development" && pending2.has(key)) {
            console.warn(`[Kasper] Duplicate key detected in @each: "${key}". Keys must be unique to ensure correct reconciliation.`);
          }
          pending2.set(key, scope);
        }
        task = () => reconcile(boundary, mounted, pending2, node.name === "void" || node.name === "slot", render);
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
      owner.abort();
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
        const nameAttr = attrs.directives["@name"];
        const name = nameAttr ? nameAttr.value : "default";
        const slots = this.interpreter.scope.get("$slots");
        if (slots && slots[name]) {
          const prev = this.interpreter.scope;
          if (slots[name].scope) this.interpreter.scope = slots[name].scope;
          this.createSiblings(slots[name], parent);
          this.interpreter.scope = prev;
        }
        return void 0;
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
          element.$kasperRefresh = this.scopedRefresh(() => {
            Object.assign(args, this.createComponentArgs(argsAttr));
          });
        }
        if (this.registry[node.name]?.lazy) {
          const entry = this.registry[node.name];
          const branch = this.branch;
          let active = true;
          let unsubscribe;
          trackEffect(element, () => {
            active = false;
            unsubscribe?.();
          });
          const attached = () => {
            if (active && element.parentNode) return true;
            destroyNode(element);
            return false;
          };
          const mount2 = (cls, nodes, props) => {
            const instance = this.createInstance(cls, element, props);
            if (!attached()) return;
            this.renderComponentInstance(instance, nodes, element, restoreScope, slots, branch);
            attached();
          };
          if (entry.fallback) {
            const template = entry.fallback.template;
            mount2(entry.fallback, this.templateParser.parse(template ?? ""), {});
          }
          if (active) {
            unsubscribe = subscribe(entry, {
              report: (error) => {
                if (active && !attached()) return;
                if (branch) branch.failed = true;
                handleError(error, "render", restoreScope.get("$instance"));
              },
              mount: (cls) => {
                if (!attached()) return;
                this.destroyInstance(element);
                this.destroy(element);
                element.replaceChildren();
                if (!attached()) return;
                try {
                  mount2(cls, entry.nodes, args);
                } catch (error) {
                  destroyNode(element);
                  element.parentNode?.removeChild(element);
                  throw error;
                }
              }
            });
            if (!active) unsubscribe();
          }
          return element;
        }
        if (this.registry[node.name]?.component) {
          const component = this.createInstance(this.registry[node.name].component, element, args);
          if (node.name === "router" && component instanceof Router) {
            const routeScope = new Scope(restoreScope, component);
            component.setRoutes(this.extractRoutes(node.children, void 0, routeScope));
          }
          this.renderComponentInstance(component, this.resolveNodes(node.name), element, restoreScope, slots);
        }
        return element;
      }
      if (!isVoid) {
        for (const event of attrs.events) this.createEventListener(element, event);
        for (const attr of attrs.plain) attr.accept(this, element);
        for (const attr of attrs.shorthand) {
          const instance = restoreScope.get("$instance");
          const write = attributeWriter(element, attr.name.slice(1), instance);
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
      if (binding && !isVoid) {
        bindControl(element, () => this.interpreter.execute(binding.value), (fn) => this.scopedEffect(binding, fn));
      }
      if (!binding && element instanceof HTMLSelectElement) syncControl(element);
      return element;
    } catch (e) {
      if (element && element !== parent) {
        destroyNode(element);
        element.parentNode?.removeChild(element);
      }
      throw elementError(e, node.name);
    } finally {
      this.interpreter.scope = restoreScope;
    }
  }
  createComponentArgs(args) {
    if (!args.length) {
      return {};
    }
    const result = {};
    for (const arg of args) {
      const key = arg.name.split(":")[1];
      if (this.mode === "development" && key.toLowerCase().startsWith("on")) {
        const trimmed = arg.value.trim();
        const isCallExpr = /^[\w$.][\w$.]*\s*\(.*\)\s*$/.test(trimmed) && !trimmed.includes("=>");
        if (isCallExpr) {
          console.warn(
            `[Kasper] @:${key}="${arg.value}" runs during render. Return a handler or pass a function reference. Avoid reading and writing the same signal.`
          );
        }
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
    const template = Class.template;
    const nodes = this.templateParser.parse(template ?? "");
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
function lazy(importer) {
  return {
    lazy: true,
    component: () => importer().then((m) => Object.values(m)[0])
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
  const names2 = [...new Set(options.attributes ?? [])];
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
        for (const name of names2) this.inputs[name] = signal(this.getAttribute(name));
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
  }, _a.observedAttributes = names2, _a;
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
//# sourceMappingURL=data:application/json;charset=utf-8;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoia2FzcGVyLmpzIiwic291cmNlcyI6WyIuLi9zcmMvZXJyb3ItaGFuZGxlci50cyIsIi4uL3NyYy90eXBlcy9jb2Rlcy50cyIsIi4uL3NyYy90eXBlcy9lcnJvci50cyIsIi4uL3NyYy9zaWduYWwudHMiLCIuLi9zcmMvcmVzb3VyY2UudHMiLCIuLi9zcmMvY29tcG9uZW50LnRzIiwiLi4vc3JjL3R5cGVzL2V4cHJlc3Npb25zLnRzIiwiLi4vc3JjL3R5cGVzL3Rva2VuLnRzIiwiLi4vc3JjL2V4cHJlc3Npb24tcGFyc2VyLnRzIiwiLi4vc3JjL3V0aWxzLnRzIiwiLi4vc3JjL3NjYW5uZXIudHMiLCIuLi9zcmMvc2NvcGUudHMiLCIuLi9zcmMvaW50ZXJwcmV0ZXIudHMiLCIuLi9zcmMvdHlwZXMvbm9kZXMudHMiLCIuLi9zcmMvdGVtcGxhdGUtcGFyc2VyLnRzIiwiLi4vc3JjL2RpYWdub3N0aWNzLnRzIiwiLi4vc3JjL2RvbS1saWZlY3ljbGUudHMiLCIuLi9zcmMvcm91dGVyLnRzIiwiLi4vc3JjL2V2ZW50cy50cyIsIi4uL3NyYy9zY2hlZHVsZXIudHMiLCIuLi9zcmMvY29udHJvbHMudHMiLCIuLi9zcmMvYXR0cmlidXRlcy50cyIsIi4uL3NyYy9sYXp5LnRzIiwiLi4vc3JjL2JvdW5kYXJ5LnRzIiwiLi4vc3JjL2tleWVkLnRzIiwiLi4vc3JjL3RlbXBsYXRlLWJpbmRpbmdzLnRzIiwiLi4vc3JjL3RyYW5zcGlsZXIudHMiLCIuLi9zcmMva2FzcGVyLnRzIiwiLi4vc3JjL2VsZW1lbnRzLnRzIl0sInNvdXJjZXNDb250ZW50IjpbIi8vLyA8cmVmZXJlbmNlIGxpYj1cImVzMjAyMS53ZWFrcmVmXCIgLz5cblxuZXhwb3J0IHR5cGUgRXJyb3JQaGFzZSA9ICdyZW5kZXInIHwgJ3dhdGNoZXInIHwgJ2V2ZW50JztcblxuZXhwb3J0IHR5cGUgRXJyb3JIYW5kbGVyRm4gPSAoXG4gIGVycm9yOiBFcnJvcixcbiAgY29udGV4dDogeyBjb21wb25lbnQ/OiBhbnk7IHBoYXNlOiBFcnJvclBoYXNlIH1cbikgPT4gdm9pZDtcblxubGV0IGdsb2JhbEhhbmRsZXI6IEVycm9ySGFuZGxlckZuIHwgbnVsbCA9IG51bGw7XG5cbmV4cG9ydCBmdW5jdGlvbiBzZXRFcnJvckhhbmRsZXIoaGFuZGxlcjogRXJyb3JIYW5kbGVyRm4gfCB1bmRlZmluZWQpOiB2b2lkIHtcbiAgZ2xvYmFsSGFuZGxlciA9IGhhbmRsZXIgPz8gbnVsbDtcbn1cblxuLy8gVGhyb3duIHZhbHVlcyBtYXkgbGFjayBhIHByb3RvdHlwZSBvciB0aHJvdyBkdXJpbmcgY29udmVyc2lvbi5cbmZ1bmN0aW9uIG5vcm1hbGl6ZShlcnJvcjogdW5rbm93bikge1xuICB0cnkgeyByZXR1cm4gZXJyb3IgaW5zdGFuY2VvZiBFcnJvciA/IGVycm9yIDogbmV3IEVycm9yKFN0cmluZyhlcnJvcikpOyB9XG4gIGNhdGNoIHsgcmV0dXJuIG5ldyBFcnJvcihcIlVua25vd24gZXJyb3JcIik7IH1cbn1cblxudHlwZSBSZXBvcnQgPSAoZXJyb3I6IHVua25vd24pID0+IHZvaWQ7XG5jb25zdCBoYW5kbGVycyA9IC8qIEBfX1BVUkVfXyAqLyBuZXcgV2Vha01hcDxvYmplY3QsIFdlYWtNYXA8V2Vha1JlZjxvYmplY3Q+LCBSZXBvcnQ+PigpO1xuXG4vLyBBIHBlbmRpbmcgcHJvbWlzZSBjYW4gb3V0bGl2ZSBhbiBlbnRpcmUgYXBwLiBLZWVwIHRoZSByZXBvcnRlciBhbGl2ZSBvbmx5XG4vLyB3aGlsZSBib3RoIGl0cyBvd25lciBhbmQgdGhpcyBwYXJ0aWN1bGFyIHByb21pc2UgcmVhY3Rpb24gYXJlIHJlYWNoYWJsZS5cbmZ1bmN0aW9uIHJlamVjdChyZWY6IFdlYWtSZWY8b2JqZWN0PiwgZXJyb3I6IHVua25vd24pIHtcbiAgY29uc3Qgb3duZXIgPSByZWYuZGVyZWYoKTtcbiAgaWYgKG93bmVyKSBoYW5kbGVycy5nZXQob3duZXIpPy5nZXQocmVmKT8uKGVycm9yKTtcbn1cblxuLy8gS2VlcCBhd2FpdCBpbiBpdHMgb3duIGZyYW1lIHNvIGEgc3VzcGVuZGVkIGNvbnRpbnVhdGlvbiBjYW5ub3QgcmV0YWluIHRoZVxuLy8gb3duZXIuIE5hdGl2ZSBhc3NpbWlsYXRpb24gYWxzbyBoYW5kbGVzIHRoZW5hYmxlcyB3aXRob3V0IHJlYWRpbmcgdGhlbiB0d2ljZS5cbmFzeW5jIGZ1bmN0aW9uIHNldHRsZShyZXN1bHQ6IHVua25vd24sIHJlcG9ydDogUmVwb3J0KSB7XG4gIHRyeSB7IGF3YWl0IHJlc3VsdDsgfSBjYXRjaCAoZXJyb3IpIHsgcmVwb3J0KGVycm9yKTsgfVxufVxuXG5mdW5jdGlvbiByZW5kZXJGYWlsdXJlKG93bmVyOiBvYmplY3QgfCB1bmRlZmluZWQsIGVycm9yOiB1bmtub3duKSB7XG4gIGhhbmRsZUVycm9yKGVycm9yLCBcInJlbmRlclwiLCBvd25lcik7XG59XG5cbmV4cG9ydCBmdW5jdGlvbiBvYnNlcnZlUmVzdWx0KHJlc3VsdDogdW5rbm93biwgb3duZXI/OiBvYmplY3QsIHJlcG9ydD86IFJlcG9ydCkge1xuICBpZiAoIXJlc3VsdCB8fCAodHlwZW9mIHJlc3VsdCAhPT0gXCJvYmplY3RcIiAmJiB0eXBlb2YgcmVzdWx0ICE9PSBcImZ1bmN0aW9uXCIpKSByZXR1cm47XG4gIC8vIEF2b2lkIHNjaGVkdWxpbmcgd29yayBmb3Igc3luY2hyb25vdXMgb2JqZWN0IHJlc3VsdHMuIEZvciBhIGN1c3RvbVxuICAvLyB0aGVuYWJsZSwgcmVhZCB0aGUgbWV0aG9kIG9uY2UgYW5kIGtlZXAgb25seSBpdHMgYWRvcHRlZCBwcm9taXNlLlxuICB0cnkge1xuICAgIGlmICghKHJlc3VsdCBpbnN0YW5jZW9mIFByb21pc2UpKSB7XG4gICAgICBjb25zdCB0aGVuID0gKHJlc3VsdCBhcyBQcm9taXNlTGlrZTx1bmtub3duPikudGhlbjtcbiAgICAgIGlmICh0eXBlb2YgdGhlbiAhPT0gXCJmdW5jdGlvblwiKSByZXR1cm47XG4gICAgICByZXN1bHQgPSBQcm9taXNlLnJlc29sdmUoeyB0aGVuOiBGdW5jdGlvbi5wcm90b3R5cGUuYmluZC5jYWxsKHRoZW4sIHJlc3VsdCkgfSk7XG4gICAgfVxuICB9IGNhdGNoIChlcnJvcikge1xuICAgIHJlc3VsdCA9IFByb21pc2UucmVqZWN0KGVycm9yKTtcbiAgfVxuICByZXBvcnQgPz89IHJlbmRlckZhaWx1cmUuYmluZChudWxsLCBvd25lcik7XG4gIGlmIChvd25lciAmJiB0eXBlb2YgV2Vha1JlZiAhPT0gXCJ1bmRlZmluZWRcIikge1xuICAgIGxldCBwZW5kaW5nID0gaGFuZGxlcnMuZ2V0KG93bmVyKTtcbiAgICBpZiAoIXBlbmRpbmcpIGhhbmRsZXJzLnNldChvd25lciwgcGVuZGluZyA9IG5ldyBXZWFrTWFwKCkpO1xuICAgIGNvbnN0IHJlZiA9IG5ldyBXZWFrUmVmKG93bmVyKTtcbiAgICBwZW5kaW5nLnNldChyZWYsIHJlcG9ydCk7XG4gICAgLy8gQSBjbG9zdXJlIGhlcmUgY2FuIGNhcHR1cmUgb3duZXIgYWZ0ZXIgbWluaWZpZXIgaW5saW5pbmcuXG4gICAgcmVwb3J0ID0gcmVqZWN0LmJpbmQobnVsbCwgcmVmKTtcbiAgfVxuICB2b2lkIHNldHRsZShyZXN1bHQsIHJlcG9ydCk7XG59XG5cbmV4cG9ydCBmdW5jdGlvbiBoYW5kbGVFcnJvcihlcnJvcjogdW5rbm93biwgcGhhc2U6IEVycm9yUGhhc2UsIGNvbXBvbmVudD86IGFueSk6IHZvaWQge1xuICBjb25zdCBlcnIgPSBub3JtYWxpemUoZXJyb3IpO1xuICBjb25zdCBsb2cgPSAoKSA9PiB7XG4gICAgdHJ5IHsgY29uc29sZS5lcnJvcihgW0thc3Blcl0gRXJyb3IgZHVyaW5nICR7cGhhc2V9OmAsIGVycik7IH1cbiAgICBjYXRjaCB7IC8qIGEgYnJva2VuIGxvZ2dlciBtdXN0IG5vdCBpbnRlcnJ1cHQgb3RoZXIgYXBwbGljYXRpb25zICovIH1cbiAgfTtcbiAgY29uc3QgZmFsbGJhY2sgPSAoKSA9PiB7XG4gICAgdHJ5IHtcbiAgICAgIGNvbnN0IGhhbmRsZXIgPSBjb21wb25lbnQ/LnRyYW5zcGlsZXI/Lm9uRXJyb3IgPz8gZ2xvYmFsSGFuZGxlcjtcbiAgICAgIGlmIChoYW5kbGVyKSByZXR1cm4gb2JzZXJ2ZVJlc3VsdChoYW5kbGVyKGVyciwgeyBjb21wb25lbnQ6IGNvbXBvbmVudCwgcGhhc2U6IHBoYXNlIH0pLCBjb21wb25lbnQsIGxvZyk7XG4gICAgfSBjYXRjaCB7IC8qIGxvZyB0aGUgb3JpZ2luYWwgZmFpbHVyZSAqLyB9XG4gICAgbG9nKCk7XG4gIH07XG4gIHRyeSB7XG4gICAgY29uc3QgbG9jYWwgPSBjb21wb25lbnQ/Lm9uRXJyb3I7XG4gICAgaWYgKHR5cGVvZiBsb2NhbCA9PT0gXCJmdW5jdGlvblwiKSByZXR1cm4gb2JzZXJ2ZVJlc3VsdChSZWZsZWN0LmFwcGx5KGxvY2FsLCBjb21wb25lbnQsIFtlcnIsIHBoYXNlXSksIGNvbXBvbmVudCwgZmFsbGJhY2spO1xuICB9IGNhdGNoIHsgLyogdHJ5IHRoZSBhcHBsaWNhdGlvbiBoYW5kbGVyICovIH1cbiAgZmFsbGJhY2soKTtcbn1cbiIsIi8vIEJvb3RzdHJhcFxuZXhwb3J0IGNvbnN0IFJPT1RfRUxFTUVOVF9OT1RfRk9VTkQgPSBcIkswMDEtMVwiO1xuZXhwb3J0IGNvbnN0IEVOVFJZX0NPTVBPTkVOVF9OT1RfRk9VTkQgPSBcIkswMDEtMlwiO1xuXG4vLyBTY2FubmVyXG5leHBvcnQgY29uc3QgVU5URVJNSU5BVEVEX0NPTU1FTlQgPSBcIkswMDItMVwiO1xuZXhwb3J0IGNvbnN0IFVOVEVSTUlOQVRFRF9TVFJJTkcgPSBcIkswMDItMlwiO1xuZXhwb3J0IGNvbnN0IFVORVhQRUNURURfQ0hBUkFDVEVSID0gXCJLMDAyLTNcIjtcblxuLy8gVGVtcGxhdGUgUGFyc2VyXG5leHBvcnQgY29uc3QgVU5FWFBFQ1RFRF9FT0YgPSBcIkswMDMtMVwiO1xuZXhwb3J0IGNvbnN0IFVORVhQRUNURURfQ0xPU0lOR19UQUcgPSBcIkswMDMtMlwiO1xuZXhwb3J0IGNvbnN0IEVYUEVDVEVEX1RBR19OQU1FID0gXCJLMDAzLTNcIjtcbmV4cG9ydCBjb25zdCBFWFBFQ1RFRF9DTE9TSU5HX0JSQUNLRVQgPSBcIkswMDMtNFwiO1xuZXhwb3J0IGNvbnN0IEVYUEVDVEVEX0NMT1NJTkdfVEFHID0gXCJLMDAzLTVcIjtcbmV4cG9ydCBjb25zdCBCTEFOS19BVFRSSUJVVEVfTkFNRSA9IFwiSzAwMy02XCI7XG5leHBvcnQgY29uc3QgTUlTUExBQ0VEX0NPTkRJVElPTkFMID0gXCJLMDAzLTdcIjtcbmV4cG9ydCBjb25zdCBEVVBMSUNBVEVfSUYgPSBcIkswMDMtOFwiO1xuZXhwb3J0IGNvbnN0IE1VTFRJUExFX1NUUlVDVFVSQUxfRElSRUNUSVZFUyA9IFwiSzAwMy05XCI7XG5cbi8vIEV4cHJlc3Npb24gUGFyc2VyXG5leHBvcnQgY29uc3QgVU5FWFBFQ1RFRF9UT0tFTiA9IFwiSzAwNC0xXCI7XG5leHBvcnQgY29uc3QgSU5WQUxJRF9MVkFMVUUgPSBcIkswMDQtMlwiO1xuZXhwb3J0IGNvbnN0IEVYUEVDVEVEX0VYUFJFU1NJT04gPSBcIkswMDQtM1wiO1xuZXhwb3J0IGNvbnN0IElOVkFMSURfRElDVElPTkFSWV9LRVkgPSBcIkswMDQtNFwiO1xuXG4vLyBJbnRlcnByZXRlclxuZXhwb3J0IGNvbnN0IElOVkFMSURfUE9TVEZJWF9MVkFMVUUgPSBcIkswMDUtMVwiO1xuZXhwb3J0IGNvbnN0IFVOS05PV05fQklOQVJZX09QRVJBVE9SID0gXCJLMDA1LTJcIjtcbmV4cG9ydCBjb25zdCBJTlZBTElEX1BSRUZJWF9SVkFMVUUgPSBcIkswMDUtM1wiO1xuZXhwb3J0IGNvbnN0IFVOS05PV05fVU5BUllfT1BFUkFUT1IgPSBcIkswMDUtNFwiO1xuZXhwb3J0IGNvbnN0IE5PVF9BX0ZVTkNUSU9OID0gXCJLMDA1LTVcIjtcbmV4cG9ydCBjb25zdCBOT1RfQV9DTEFTUyA9IFwiSzAwNS02XCI7XG5cbi8vIFNpZ25hbHNcbmV4cG9ydCBjb25zdCBDSVJDVUxBUl9DT01QVVRFRCA9IFwiSzAwNi0xXCI7XG5cbi8vIFRyYW5zcGlsZXJcbmV4cG9ydCBjb25zdCBSVU5USU1FX0VSUk9SID0gXCJLMDA3LTFcIjtcbmV4cG9ydCBjb25zdCBNSVNTSU5HX1JFUVVJUkVEX0FUVFIgPSBcIkswMDctMlwiO1xuIiwiaW1wb3J0ICogYXMgY29kZXMgZnJvbSBcIi4vY29kZXNcIjtcblxuLy8gSW50ZXJuYWwgY2FsbCBzaXRlcyBpbXBvcnQgdGhlIGNvZGVzIGRpcmVjdGx5LiBTaWduYWwtb25seSBjb25zdW1lcnMgY2FuXG4vLyBkcm9wIHRoaXMgcHVibGljIGxvb2t1cCB0YWJsZSB3aGlsZSByZXRhaW5pbmcgaXRzIGxpdGVyYWwgdHlwZXMuXG5leHBvcnQgY29uc3QgS0Vycm9yQ29kZSA9IHtcbiAgUk9PVF9FTEVNRU5UX05PVF9GT1VORDogY29kZXMuUk9PVF9FTEVNRU5UX05PVF9GT1VORCxcbiAgRU5UUllfQ09NUE9ORU5UX05PVF9GT1VORDogY29kZXMuRU5UUllfQ09NUE9ORU5UX05PVF9GT1VORCxcbiAgVU5URVJNSU5BVEVEX0NPTU1FTlQ6IGNvZGVzLlVOVEVSTUlOQVRFRF9DT01NRU5ULFxuICBVTlRFUk1JTkFURURfU1RSSU5HOiBjb2Rlcy5VTlRFUk1JTkFURURfU1RSSU5HLFxuICBVTkVYUEVDVEVEX0NIQVJBQ1RFUjogY29kZXMuVU5FWFBFQ1RFRF9DSEFSQUNURVIsXG4gIFVORVhQRUNURURfRU9GOiBjb2Rlcy5VTkVYUEVDVEVEX0VPRixcbiAgVU5FWFBFQ1RFRF9DTE9TSU5HX1RBRzogY29kZXMuVU5FWFBFQ1RFRF9DTE9TSU5HX1RBRyxcbiAgRVhQRUNURURfVEFHX05BTUU6IGNvZGVzLkVYUEVDVEVEX1RBR19OQU1FLFxuICBFWFBFQ1RFRF9DTE9TSU5HX0JSQUNLRVQ6IGNvZGVzLkVYUEVDVEVEX0NMT1NJTkdfQlJBQ0tFVCxcbiAgRVhQRUNURURfQ0xPU0lOR19UQUc6IGNvZGVzLkVYUEVDVEVEX0NMT1NJTkdfVEFHLFxuICBCTEFOS19BVFRSSUJVVEVfTkFNRTogY29kZXMuQkxBTktfQVRUUklCVVRFX05BTUUsXG4gIE1JU1BMQUNFRF9DT05ESVRJT05BTDogY29kZXMuTUlTUExBQ0VEX0NPTkRJVElPTkFMLFxuICBEVVBMSUNBVEVfSUY6IGNvZGVzLkRVUExJQ0FURV9JRixcbiAgTVVMVElQTEVfU1RSVUNUVVJBTF9ESVJFQ1RJVkVTOiBjb2Rlcy5NVUxUSVBMRV9TVFJVQ1RVUkFMX0RJUkVDVElWRVMsXG4gIFVORVhQRUNURURfVE9LRU46IGNvZGVzLlVORVhQRUNURURfVE9LRU4sXG4gIElOVkFMSURfTFZBTFVFOiBjb2Rlcy5JTlZBTElEX0xWQUxVRSxcbiAgRVhQRUNURURfRVhQUkVTU0lPTjogY29kZXMuRVhQRUNURURfRVhQUkVTU0lPTixcbiAgSU5WQUxJRF9ESUNUSU9OQVJZX0tFWTogY29kZXMuSU5WQUxJRF9ESUNUSU9OQVJZX0tFWSxcbiAgSU5WQUxJRF9QT1NURklYX0xWQUxVRTogY29kZXMuSU5WQUxJRF9QT1NURklYX0xWQUxVRSxcbiAgVU5LTk9XTl9CSU5BUllfT1BFUkFUT1I6IGNvZGVzLlVOS05PV05fQklOQVJZX09QRVJBVE9SLFxuICBJTlZBTElEX1BSRUZJWF9SVkFMVUU6IGNvZGVzLklOVkFMSURfUFJFRklYX1JWQUxVRSxcbiAgVU5LTk9XTl9VTkFSWV9PUEVSQVRPUjogY29kZXMuVU5LTk9XTl9VTkFSWV9PUEVSQVRPUixcbiAgTk9UX0FfRlVOQ1RJT046IGNvZGVzLk5PVF9BX0ZVTkNUSU9OLFxuICBOT1RfQV9DTEFTUzogY29kZXMuTk9UX0FfQ0xBU1MsXG4gIENJUkNVTEFSX0NPTVBVVEVEOiBjb2Rlcy5DSVJDVUxBUl9DT01QVVRFRCxcbiAgUlVOVElNRV9FUlJPUjogY29kZXMuUlVOVElNRV9FUlJPUixcbiAgTUlTU0lOR19SRVFVSVJFRF9BVFRSOiBjb2Rlcy5NSVNTSU5HX1JFUVVJUkVEX0FUVFIsXG59IGFzIGNvbnN0IHNhdGlzZmllcyB0eXBlb2YgY29kZXM7XG5cbmV4cG9ydCB0eXBlIEtFcnJvckNvZGVUeXBlID0gKHR5cGVvZiBLRXJyb3JDb2RlKVtrZXlvZiB0eXBlb2YgS0Vycm9yQ29kZV07XG5cbmV4cG9ydCBjb25zdCBFcnJvclRlbXBsYXRlczogUmVjb3JkPEtFcnJvckNvZGVUeXBlLCAoYXJnczogYW55KSA9PiBzdHJpbmc+ID0ge1xuICBcIkswMDEtMVwiOiAoYSkgPT4gYFJvb3QgZWxlbWVudCBub3QgZm91bmQ6ICR7YS5yb290fWAsXG4gIFwiSzAwMS0yXCI6IChhKSA9PiBgRW50cnkgY29tcG9uZW50IDwke2EudGFnfT4gbm90IGZvdW5kIGluIHJlZ2lzdHJ5LmAsXG4gIFxuICBcIkswMDItMVwiOiAoKSA9PiAnVW50ZXJtaW5hdGVkIGNvbW1lbnQuIEV4cGVjdGVkIFwiKi9cIicsXG4gIFwiSzAwMi0yXCI6IChhKSA9PiBgVW50ZXJtaW5hdGVkIHN0cmluZy4gRXhwZWN0ZWQgJHthLnF1b3RlfWAsXG4gIFwiSzAwMi0zXCI6IChhKSA9PiBgVW5leHBlY3RlZCBjaGFyYWN0ZXIgJyR7YS5jaGFyfSdgLFxuXG4gIFwiSzAwMy0xXCI6IChhKSA9PiBgVW5leHBlY3RlZCBlbmQgb2YgZmlsZS4gJHthLmVvZkVycm9yfWAsXG4gIFwiSzAwMy0yXCI6ICgpID0+IFwiVW5leHBlY3RlZCBjbG9zaW5nIHRhZ1wiLFxuICBcIkswMDMtM1wiOiAoKSA9PiBcIkV4cGVjdGVkIGEgdGFnIG5hbWVcIixcbiAgXCJLMDAzLTRcIjogKCkgPT4gXCJFeHBlY3RlZCBjbG9zaW5nIHRhZyA+XCIsXG4gIFwiSzAwMy01XCI6IChhKSA9PiBgRXhwZWN0ZWQgPC8ke2EubmFtZX0+YCxcbiAgXCJLMDAzLTZcIjogKCkgPT4gXCJCbGFuayBhdHRyaWJ1dGUgbmFtZVwiLFxuICBcIkswMDMtN1wiOiAoYSkgPT4gYEAke2EubmFtZX0gbXVzdCBiZSBwcmVjZWRlZCBieSBhbiBAaWYgb3IgQGVsc2VpZiBibG9jay5gLFxuICBcIkswMDMtOFwiOiAoKSA9PiBcIlVzZSBvbmx5IG9uZSBvZiBAaWYsIEBlbHNlaWYgb3IgQGVsc2UgcGVyIGVsZW1lbnQuXCIsXG4gIFwiSzAwMy05XCI6ICgpID0+IFwiTXVsdGlwbGUgc3RydWN0dXJhbCBkaXJlY3RpdmVzLiBOZXN0IEBpZiBhbmQgQGVhY2ggdXNpbmcgPHZvaWQ+LlwiLFxuXG4gIFwiSzAwNC0xXCI6IChhKSA9PiBgJHthLm1lc3NhZ2V9LCB1bmV4cGVjdGVkIHRva2VuIFwiJHthLnRva2VufVwiYCxcbiAgXCJLMDA0LTJcIjogKCkgPT4gXCJJbnZhbGlkIGFzc2lnbm1lbnQgdGFyZ2V0LlwiLFxuICBcIkswMDQtM1wiOiAoYSkgPT4gYEV4cGVjdGVkIGV4cHJlc3Npb24sIHVuZXhwZWN0ZWQgdG9rZW4gXCIke2EudG9rZW59XCJgLFxuICBcIkswMDQtNFwiOiAoYSkgPT4gYEV4cGVjdGVkIGEgc3RyaW5nLCBudW1iZXIgb3IgaWRlbnRpZmllciBhcyBrZXksIHVuZXhwZWN0ZWQgdG9rZW4gJHthLnRva2VufWAsXG5cbiAgXCJLMDA1LTFcIjogKGEpID0+IGBJbnZhbGlkIHBvc3RmaXggdGFyZ2V0OiAke2EuZW50aXR5fWAsXG4gIFwiSzAwNS0yXCI6IChhKSA9PiBgVW5rbm93biBiaW5hcnkgb3BlcmF0b3IgJHthLm9wZXJhdG9yfWAsXG4gIFwiSzAwNS0zXCI6IChhKSA9PiBgSW52YWxpZCBwcmVmaXggdGFyZ2V0OiAke2EucmlnaHR9YCxcbiAgXCJLMDA1LTRcIjogKGEpID0+IGBVbmtub3duIHVuYXJ5IG9wZXJhdG9yICR7YS5vcGVyYXRvcn1gLFxuICBcIkswMDUtNVwiOiAoYSkgPT4gYCR7YS5jYWxsZWV9IGlzIG5vdCBhIGZ1bmN0aW9uYCxcbiAgXCJLMDA1LTZcIjogKGEpID0+IGAnJHthLmNsYXp6fScgaXMgbm90IGEgY29uc3RydWN0b3IuYCxcblxuICBcIkswMDYtMVwiOiAoKSA9PiBcIkNpcmN1bGFyIGRlcGVuZGVuY3kgZGV0ZWN0ZWQgaW4gY29tcHV0ZWQgc2lnbmFsXCIsXG5cbiAgXCJLMDA3LTFcIjogKGEpID0+IGEubWVzc2FnZSxcbiAgXCJLMDA3LTJcIjogKGEpID0+IGEubWVzc2FnZSxcbn07XG5cbmZ1bmN0aW9uIGNvZGVTbmlwcGV0KHNvdXJjZTogc3RyaW5nLCBsaW5lOiBudW1iZXIsIGNvbDogbnVtYmVyLCBjb250ZXh0ID0gMik6IHN0cmluZyB7XG4gIGNvbnN0IGxpbmVzID0gc291cmNlLnNwbGl0KFwiXFxuXCIpO1xuICBjb25zdCBlcnJvckxpbmUgPSBsaW5lIC0gMTtcbiAgY29uc3Qgc3RhcnQgPSBNYXRoLm1heCgwLCBlcnJvckxpbmUgLSBjb250ZXh0KTtcbiAgY29uc3QgZW5kID0gTWF0aC5taW4obGluZXMubGVuZ3RoIC0gMSwgZXJyb3JMaW5lICsgY29udGV4dCk7XG5cbiAgbGV0IHJlc3VsdCA9IFwiXCI7XG4gIGZvciAobGV0IGkgPSBzdGFydDsgaSA8PSBlbmQ7IGkrKykge1xuICAgIHJlc3VsdCArPSBgXFxuICAke2kgPT09IGVycm9yTGluZSA/IFwiPlwiIDogXCIgXCJ9IHwgJHtsaW5lc1tpXX1gO1xuICAgIGlmIChpID09PSBlcnJvckxpbmUgJiYgY29sID4gMCkgcmVzdWx0ICs9IFwiXFxuXCIgKyBcIiBcIi5yZXBlYXQoNSArIGNvbCkgKyBcIl5cIjtcbiAgfVxuICByZXR1cm4gcmVzdWx0O1xufVxuXG5leHBvcnQgaW50ZXJmYWNlIEthc3BlckVycm9yT3B0aW9ucyB7XG4gIGxpbmU/OiBudW1iZXI7XG4gIGNvbD86IG51bWJlcjtcbiAgdGFnPzogc3RyaW5nO1xuICBzb3VyY2U/OiBzdHJpbmc7XG59XG5cbmV4cG9ydCBpbnRlcmZhY2UgS2FzcGVyRGlhZ25vc3RpYyB7XG4gIGNvZGU6IEtFcnJvckNvZGVUeXBlO1xuICBtZXNzYWdlOiBzdHJpbmc7XG4gIGZpbGU/OiBzdHJpbmc7XG4gIGxpbmU/OiBudW1iZXI7XG4gIGNvbHVtbj86IG51bWJlcjtcbiAgY29tcG9uZW50Pzogc3RyaW5nO1xuICB0YWc/OiBzdHJpbmc7XG4gIGRpcmVjdGl2ZT86IHN0cmluZztcbiAgaGludD86IHN0cmluZztcbn1cblxuZXhwb3J0IGNsYXNzIEthc3BlckVycm9yIGV4dGVuZHMgRXJyb3Ige1xuICBwdWJsaWMgbGluZT86IG51bWJlcjtcbiAgcHVibGljIGNvbD86IG51bWJlcjtcbiAgcHVibGljIHRhZ05hbWU/OiBzdHJpbmc7XG4gIHB1YmxpYyBmaWxlPzogc3RyaW5nO1xuICBwdWJsaWMgY29tcG9uZW50Pzogc3RyaW5nO1xuICBwdWJsaWMgZGlyZWN0aXZlPzogc3RyaW5nO1xuICBwdWJsaWMgaGludD86IHN0cmluZztcbiAgcHVibGljIGNhdXNlPzogdW5rbm93bjtcblxuICBjb25zdHJ1Y3RvcihcbiAgICBwdWJsaWMgY29kZTogS0Vycm9yQ29kZVR5cGUsXG4gICAgcHVibGljIGFyZ3M6IGFueSA9IHt9LFxuICAgIG9wdGlvbnM6IEthc3BlckVycm9yT3B0aW9ucyA9IHt9XG4gICkge1xuICAgIGNvbnN0IHsgbGluZSwgY29sLCB0YWcsIHNvdXJjZSB9ID0gb3B0aW9ucztcblxuICAgIGNvbnN0IGlzRGV2ID1cbiAgICAgIHR5cGVvZiBwcm9jZXNzICE9PSBcInVuZGVmaW5lZFwiXG4gICAgICAgID8gcHJvY2Vzcy5lbnYuTk9ERV9FTlYgIT09IFwicHJvZHVjdGlvblwiXG4gICAgICAgIDogKGltcG9ydC5tZXRhIGFzIGFueSkuZW52Py5NT0RFICE9PSBcInByb2R1Y3Rpb25cIjtcblxuICAgIGNvbnN0IHRlbXBsYXRlID0gRXJyb3JUZW1wbGF0ZXNbY29kZV07XG4gICAgY29uc3QgbWVzc2FnZSA9IHRlbXBsYXRlXG4gICAgICA/IHRlbXBsYXRlKGFyZ3MpXG4gICAgICA6ICh0eXBlb2YgYXJncyA9PT0gJ3N0cmluZycgPyBhcmdzIDogXCJVbmtub3duIGVycm9yXCIpO1xuXG4gICAgY29uc3QgdGFnSW5mbyA9IHRhZyA/IGBcXG4gIGF0IDwke3RhZ30+YCA6IFwiXCI7XG4gICAgY29uc3Qgc25pcHBldCA9IGxpbmUgIT09IHVuZGVmaW5lZCAmJiBzb3VyY2UgPyBjb2RlU25pcHBldChzb3VyY2UsIGxpbmUsIGNvbCA/PyAwKSA6IFwiXCI7XG4gICAgY29uc3QgbGluayA9IGlzRGV2XG4gICAgICA/IGBcXG5cXG5TZWU6IGh0dHBzOi8va2FzcGVyanMudG9wL3JlZmVyZW5jZS9lcnJvcnMjJHtjb2RlLnRvTG93ZXJDYXNlKCkucmVwbGFjZShcIi5cIiwgXCJcIil9XFxuYFxuICAgICAgOiBcIlwiO1xuXG4gICAgc3VwZXIoYFske2NvZGV9XSAke21lc3NhZ2V9JHt0YWdJbmZvfSR7c25pcHBldH0ke2xpbmt9YCk7XG4gICAgdGhpcy5uYW1lID0gXCJLYXNwZXJFcnJvclwiO1xuICAgIHRoaXMubGluZSA9IGxpbmU7XG4gICAgdGhpcy5jb2wgPSBjb2w7XG4gICAgdGhpcy50YWdOYW1lID0gdGFnO1xuICB9XG5cbiAgcHVibGljIHRvSlNPTigpOiBLYXNwZXJEaWFnbm9zdGljIHtcbiAgICBjb25zdCB7IGNvZGUsIG1lc3NhZ2UsIGZpbGUsIGxpbmUsIGNvbCwgY29tcG9uZW50LCB0YWdOYW1lLCBkaXJlY3RpdmUsIGhpbnQgfSA9IHRoaXM7XG4gICAgLy8gRG8gbm90IHNlcmlhbGl6ZSB1c2VyIGFyZ3VtZW50cywgRE9NIG9iamVjdHMgb3IgY2lyY3VsYXIgZXJyb3IgY2F1c2VzLlxuICAgIHJldHVybiB7IGNvZGU6IGNvZGUsIG1lc3NhZ2U6IG1lc3NhZ2UsIGZpbGU6IGZpbGUsIGxpbmU6IGxpbmUsIGNvbHVtbjogY29sLFxuICAgICAgY29tcG9uZW50OiBjb21wb25lbnQsIHRhZzogdGFnTmFtZSwgZGlyZWN0aXZlOiBkaXJlY3RpdmUsIGhpbnQ6IGhpbnQgfTtcbiAgfVxuXG4gIHB1YmxpYyB3aXRoVGFnKHRhZ05hbWU6IHN0cmluZyk6IHRoaXMge1xuICAgIGlmICghdGhpcy50YWdOYW1lKSB7XG4gICAgICB0aGlzLnRhZ05hbWUgPSB0YWdOYW1lO1xuICAgICAgdGhpcy5tZXNzYWdlICs9IGBcXG4gIGF0IDwke3RhZ05hbWV9PmA7XG4gICAgfVxuICAgIHJldHVybiB0aGlzO1xuICB9XG59XG4iLCJpbXBvcnQgKiBhcyBLRXJyb3JDb2RlIGZyb20gXCIuL3R5cGVzL2NvZGVzXCI7XG5pbXBvcnQgeyBLYXNwZXJFcnJvciB9IGZyb20gXCIuL3R5cGVzL2Vycm9yXCI7XG5pbXBvcnQgeyBvYnNlcnZlUmVzdWx0LCBoYW5kbGVFcnJvciB9IGZyb20gXCIuL2Vycm9yLWhhbmRsZXJcIjtcblxudHlwZSBMaXN0ZW5lciA9ICgpID0+IHZvaWQ7XG50eXBlIFN1YnNjcmliZXIgPSBMaXN0ZW5lciAmIHsgZGVyaXZlZD86IENvbXB1dGVkU2lnbmFsPGFueT47IGNhdXNlPzogV3JpdGUgfCBudWxsOyBjdXJzb3I/OiBudW1iZXIgfTtcblxuaW50ZXJmYWNlIE9ic2VydmVyIHtcbiAgZm46IFN1YnNjcmliZXI7XG4gIGRlcHM6IFNpZ25hbDxhbnk+W107XG4gIHN0b3BwZWQ6IGJvb2xlYW47XG59XG5sZXQgYWN0aXZlRWZmZWN0OiBPYnNlcnZlciB8IHVuZGVmaW5lZDtcblxuZnVuY3Rpb24gdHJpbShvYnNlcnZlcjogT2JzZXJ2ZXIsIGxlbmd0aDogbnVtYmVyKSB7XG4gIHdoaWxlIChvYnNlcnZlci5kZXBzLmxlbmd0aCA+IGxlbmd0aCkgb2JzZXJ2ZXIuZGVwcy5wb3AoKSEudW5zdWJzY3JpYmUob2JzZXJ2ZXIuZm4pO1xufVxuXG5leHBvcnQgZnVuY3Rpb24gdW50cmFja2VkPFQ+KGZuOiAoKSA9PiBUKTogVCB7XG4gIGNvbnN0IHBhcmVudCA9IGFjdGl2ZUVmZmVjdDtcbiAgYWN0aXZlRWZmZWN0ID0gdW5kZWZpbmVkO1xuICB0cnkgeyByZXR1cm4gZm4oKTsgfSBmaW5hbGx5IHsgYWN0aXZlRWZmZWN0ID0gcGFyZW50OyB9XG59XG5cbmxldCBiYXRjaGluZyA9IGZhbHNlO1xubGV0IGZsdXNoaW5nID0gZmFsc2U7XG5jb25zdCBjb21wdXRlZFF1ZXVlOiBDb21wdXRlZFNpZ25hbDxhbnk+W10gPSBbXTtcbmxldCBnZW5lcmF0aW9uID0gMTtcbmxldCBtYXJrSW5kZXggPSAwO1xubGV0IHNldHRsaW5nID0gZmFsc2U7XG5sZXQgbmVzdGluZyA9IDA7XG5sZXQgbGltaXQ6IEVycm9yIHwgdW5kZWZpbmVkO1xubGV0IHNldHRsZW1lbnQgPSAwO1xuLy8gRGlyZWN0IHJlYWRzIGNhbiB0aHJvdyBpbW1lZGlhdGVseS4gU3VyZmFjZSB0aGUgZmlyc3QgcXVldWVkIGZhaWx1cmUgYWZ0ZXJcbi8vIGFsbCBvdGhlciBzdWJzY3JpYmVycyBoYXZlIGhhZCBhIGNoYW5jZSB0byBydW4uXG5sZXQgZmFpbHVyZTogeyBlcnJvcjogdW5rbm93biB9IHwgdW5kZWZpbmVkO1xuY29uc3QgZWZmZWN0czogU3Vic2NyaWJlcltdID0gW107XG5jb25zdCBub3RpZmljYXRpb25zOiBMaXN0ZW5lcltdID0gW107XG4vLyBQdXJlIGNvbXB1dGVkIHByb3BhZ2F0aW9uIHBhc3NlcyB0aGUgaW5jb21pbmcgbGluayB0aHJvdWdoIHVuY2hhbmdlZC5cbi8vIENvdW50IGVhY2ggZGVzdGluYXRpb24gb25jZSBwZXIgcnVuLCBrZWVwaW5nIGluZGl2aWR1YWwgbm90aWZpY2F0aW9ucyBkaXN0aW5jdC5cbnR5cGUgV3JpdGUgPSB7IHRhcmdldDogU2lnbmFsPGFueT47IHBhcmVudDogV3JpdGUgfCBudWxsOyByZXBsYXlzPzogbnVtYmVyIH07XG5sZXQgY2F1c2U6IFdyaXRlIHwgbnVsbCA9IG51bGw7XG5sZXQgZGVzdGluYXRpb25zOiAoV3JpdGUgJiB7IG90aGVycz86IFNldDxTaWduYWw8YW55Pj4gfSkgfCB1bmRlZmluZWQ7XG5sZXQgcnVuczogTWFwPFNpZ25hbDxhbnk+LCBudW1iZXI+IHwgdW5kZWZpbmVkO1xubGV0IHdhdGNoZXI6IFdhdGNoZXI8YW55PiB8IHVuZGVmaW5lZDtcbmxldCBibG9ja2VkOiBNYXA8V2F0Y2hlcjxhbnk+LCBXcml0ZT4gfCB1bmRlZmluZWQ7XG5cbmZ1bmN0aW9uIGZpcnN0V3JpdGUodGFyZ2V0OiBTaWduYWw8YW55PiwgbGluazogV3JpdGUgfCBudWxsKSB7XG4gIGxldCBmaXJzdDogV3JpdGUgfCB1bmRlZmluZWQ7XG4gIGZvciAoOyBsaW5rOyBsaW5rID0gbGluay5wYXJlbnQpIGlmIChsaW5rLnRhcmdldCA9PT0gdGFyZ2V0KSBmaXJzdCA9IGxpbms7XG4gIHJldHVybiBmaXJzdDtcbn1cblxuZnVuY3Rpb24gdHJhY2VXcml0ZSh0YXJnZXQ6IFNpZ25hbDxhbnk+KSB7XG4gIGlmICghZmx1c2hpbmcgJiYgIXNldHRsaW5nKSByZXR1cm4gbnVsbDtcbiAgY29uc3QgbGluayA9IHsgdGFyZ2V0OiB0YXJnZXQsIHBhcmVudDogY2F1c2UgfTtcbiAgaWYgKGRlc3RpbmF0aW9ucz8udGFyZ2V0ID09PSB0YXJnZXQgfHwgZGVzdGluYXRpb25zPy5vdGhlcnM/Lmhhcyh0YXJnZXQpKSByZXR1cm4gbGluaztcbiAgaWYgKGNhdXNlKSB7XG4gICAgcnVucyA/Pz0gbmV3IE1hcCgpO1xuICAgIGNvbnN0IGNvdW50ID0gcnVucy5nZXQodGFyZ2V0KSA/PyAwO1xuICAgIC8vIE9ubHkgaW5zcGVjdCBhbmNlc3RyeSBmb3IgZnJlcXVlbnRseSB3cml0dGVuIHNpZ25hbHMuIENoYXJnZSB0aGVcbiAgICAvLyBvcmlnaW5hbCB3cml0ZSwga2VlcGluZyBpbmRlcGVuZGVudCB1cGRhdGVzIGluIG9uZSBiYXRjaCBzZXBhcmF0ZS5cbiAgICBpZiAoY291bnQgPj0gMTAwKSB7XG4gICAgICBjb25zdCBmaXJzdCA9IGZpcnN0V3JpdGUodGFyZ2V0LCBjYXVzZSk7XG4gICAgICBpZiAoZmlyc3QgJiYgKGZpcnN0LnJlcGxheXMgPSAoZmlyc3QucmVwbGF5cyA/PyAwKSArIDEpID49IDEwMCkge1xuICAgICAgICBpZiAod2F0Y2hlcikgKGJsb2NrZWQgPz89IG5ldyBNYXAoKSkuc2V0KHdhdGNoZXIsIGZpcnN0KTtcbiAgICAgICAgdGhyb3cgRXJyb3IoXCJSZWN1cnNpdmUgc2lnbmFsIHVwZGF0ZSBsaW1pdCBleGNlZWRlZFwiKTtcbiAgICAgIH1cbiAgICB9XG4gICAgcnVucy5zZXQodGFyZ2V0LCBjb3VudCArIDEpO1xuICB9XG4gIGlmICghZGVzdGluYXRpb25zKSBkZXN0aW5hdGlvbnMgPSBsaW5rO1xuICBlbHNlIChkZXN0aW5hdGlvbnMub3RoZXJzID8/PSBuZXcgU2V0KCkpLmFkZCh0YXJnZXQpO1xuICByZXR1cm4gbGluaztcbn1cblxuLy8gRHJhaW4gb25seSBkZXJpdmVkIHZhbHVlcy4gQSByZWFkIGluc2lkZSBhIGJhdGNoIG11c3Qgbm90IHJlbGVhc2UgcGVuZGluZ1xuLy8gZWZmZWN0cyBvciB3YXRjaGVycy4gSXRlcmF0aW9uIGluY2x1ZGVzIG5ldyB3b3JrIGFwcGVuZGVkIGJ5IGVhcmxpZXIgaXRlbXMuXG5mdW5jdGlvbiBzZXR0bGUodGFyZ2V0PzogQ29tcHV0ZWRTaWduYWw8YW55Pikge1xuICB3aGlsZSAobWFya0luZGV4IDwgY29tcHV0ZWRRdWV1ZS5sZW5ndGgpIGNvbXB1dGVkUXVldWVbbWFya0luZGV4KytdLm1hcmtEZXBlbmRlbnRzKCk7XG4gIC8vIEFuIGV4cGxpY2l0IHJlYWQgaW5zaWRlIGEgYmF0Y2ggc2hvdWxkIG5vdCBleHBvc2UgaW50ZXJtZWRpYXRlIHZhbHVlc1xuICAvLyBmcm9tIHVucmVsYXRlZCBicmFuY2hlcy4gV2FsayBvbmx5IHRoZSByZXF1ZXN0ZWQgaW5wdXRzLCB3aXRob3V0IHJlY3Vyc2lvbi5cbiAgbGV0IG5lZWRlZDogU2V0PENvbXB1dGVkU2lnbmFsPGFueT4+IHwgdW5kZWZpbmVkO1xuICBpZiAodGFyZ2V0KSB7XG4gICAgaWYgKHRhcmdldC5tYXJrZWQgIT09IGdlbmVyYXRpb24pIHJldHVybjtcbiAgICBuZWVkZWQgPSBuZXcgU2V0KFt0YXJnZXRdKTtcbiAgICBmb3IgKGNvbnN0IG5vZGUgb2YgbmVlZGVkKSB7XG4gICAgICBmb3IgKGNvbnN0IGlucHV0IG9mIG5vZGUuaW5wdXRzKSB7XG4gICAgICAgIGlmIChpbnB1dCBpbnN0YW5jZW9mIENvbXB1dGVkU2lnbmFsICYmIGlucHV0Lm1hcmtlZCA9PT0gZ2VuZXJhdGlvbikgbmVlZGVkLmFkZChpbnB1dCk7XG4gICAgICB9XG4gICAgfVxuICB9XG4gIHNldHRsaW5nID0gdHJ1ZTtcbiAgc2V0dGxlbWVudCsrO1xuICBmb3IgKGNvbnN0IGl0ZW0gb2YgY29tcHV0ZWRRdWV1ZSkge1xuICAgIGlmICghaXRlbS5kaXJ0eSB8fCAobmVlZGVkICYmICFuZWVkZWQuaGFzKGl0ZW0pKSkgY29udGludWU7XG4gICAgdHJ5IHsgaXRlbS5yZWZyZXNoKCk7IH0gY2F0Y2ggKGVycm9yKSB7XG4gICAgICBmYWlsdXJlID8/PSB7IGVycm9yOiBlcnJvciB9O1xuICAgIH1cbiAgfVxuICBzZXR0bGluZyA9IGZhbHNlO1xuICBpZiAoIXRhcmdldCkge1xuICAgIG1hcmtJbmRleCA9IGNvbXB1dGVkUXVldWUubGVuZ3RoID0gMDtcbiAgICBnZW5lcmF0aW9uKys7XG4gIH1cbn1cblxuZnVuY3Rpb24gZmx1c2goKSB7XG4gIGlmIChiYXRjaGluZyB8fCBmbHVzaGluZykgcmV0dXJuO1xuICBmbHVzaGluZyA9IHRydWU7XG4gIGNvbnN0IHBhcmVudCA9IGFjdGl2ZUVmZmVjdDtcbiAgYWN0aXZlRWZmZWN0ID0gdW5kZWZpbmVkO1xuICBsZXQgZWZmZWN0SW5kZXggPSAwLCBpbmRleCA9IDA7XG4gIHRyeSB7XG4gICAgd2hpbGUgKGNvbXB1dGVkUXVldWUubGVuZ3RoIHx8IGVmZmVjdEluZGV4IDwgZWZmZWN0cy5sZW5ndGggfHwgaW5kZXggPCBub3RpZmljYXRpb25zLmxlbmd0aCkge1xuICAgICAgaWYgKGNvbXB1dGVkUXVldWUubGVuZ3RoKSBzZXR0bGUoKTtcbiAgICAgIHdoaWxlIChlZmZlY3RJbmRleCA8IGVmZmVjdHMubGVuZ3RoKSB7XG4gICAgICAgIGNvbnN0IHJ1biA9IGVmZmVjdHNbZWZmZWN0SW5kZXgrK107XG4gICAgICAgIHdhdGNoZXIgPSBkZXN0aW5hdGlvbnMgPSB1bmRlZmluZWQ7XG4gICAgICAgIGNhdXNlID0gcnVuLmNhdXNlITtcbiAgICAgICAgcnVuLmNhdXNlID0gdW5kZWZpbmVkO1xuICAgICAgICB0cnkgeyBydW4oKTsgfSBjYXRjaCAoZXJyb3IpIHtcbiAgICAgICAgICBmYWlsdXJlID8/PSB7IGVycm9yOiBlcnJvciB9O1xuICAgICAgICB9XG4gICAgICAgIGlmIChjb21wdXRlZFF1ZXVlLmxlbmd0aCkgYnJlYWs7XG4gICAgICB9XG4gICAgICBpZiAoIWNvbXB1dGVkUXVldWUubGVuZ3RoICYmIGluZGV4IDwgbm90aWZpY2F0aW9ucy5sZW5ndGgpIHtcbiAgICAgICAgdHJ5IHsgbm90aWZpY2F0aW9uc1tpbmRleCsrXSgpOyB9IGNhdGNoIChlcnJvcikgeyB3YXRjaGVyRXJyb3IoZXJyb3IpOyB9XG4gICAgICB9XG4gICAgfVxuICB9IGZpbmFsbHkge1xuICAgIGNhdXNlID0gbnVsbDtcbiAgICB3YXRjaGVyID0gZGVzdGluYXRpb25zID0gcnVucyA9IGJsb2NrZWQgPSB1bmRlZmluZWQ7XG4gICAgZWZmZWN0cy5sZW5ndGggPSBub3RpZmljYXRpb25zLmxlbmd0aCA9IDA7XG4gICAgYWN0aXZlRWZmZWN0ID0gcGFyZW50O1xuICAgIGZsdXNoaW5nID0gZmFsc2U7XG4gIH1cbiAgaWYgKGZhaWx1cmUpIHtcbiAgICBjb25zdCB7IGVycm9yIH0gPSBmYWlsdXJlO1xuICAgIGZhaWx1cmUgPSB1bmRlZmluZWQ7XG4gICAgdGhyb3cgZXJyb3I7XG4gIH1cbn1cblxuZnVuY3Rpb24gd2F0Y2hlckVycm9yKGVycm9yOiB1bmtub3duKSB7XG4gIGhhbmRsZUVycm9yKGVycm9yLCBcIndhdGNoZXJcIik7XG59XG5cbnR5cGUgV2F0Y2hlcjxUPiA9IChuZXdWYWx1ZTogVCwgb2xkVmFsdWU6IFQpID0+IHZvaWQ7XG5cbmV4cG9ydCBpbnRlcmZhY2UgU2lnbmFsT3B0aW9ucyB7XG4gIHNpZ25hbD86IEFib3J0U2lnbmFsO1xufVxuXG5leHBvcnQgY2xhc3MgU2lnbmFsPFQ+IHtcbiAgcHJvdGVjdGVkIF92YWx1ZTogVDtcbiAgcHJpdmF0ZSBzdWJzY3JpYmVyczogTWFwPFN1YnNjcmliZXIsIG51bWJlcj4gfCB1bmRlZmluZWQgPSB1bmRlZmluZWQ7XG4gIHByaXZhdGUgd2F0Y2hlcnM/OiBTZXQ8V2F0Y2hlcjxUPj47XG5cbiAgY29uc3RydWN0b3IoaW5pdGlhbFZhbHVlOiBUKSB7XG4gICAgdGhpcy5fdmFsdWUgPSBpbml0aWFsVmFsdWU7XG4gIH1cblxuICBwcm90ZWN0ZWQgdHJhY2soKSB7XG4gICAgY29uc3Qgb2JzZXJ2ZXIgPSBhY3RpdmVFZmZlY3Q7XG4gICAgaWYgKCFvYnNlcnZlciB8fCBvYnNlcnZlci5zdG9wcGVkKSByZXR1cm47XG4gICAgLy8gTW9zdCBydW5zIHJlYWQgdGhlIHNhbWUgc2lnbmFscyBpbiBvcmRlci4gS2VlcCB0aGF0IHByZWZpeCBzdWJzY3JpYmVkXG4gICAgLy8gYW5kIG9ubHkgcmVwbGFjZSB0aGUgdGFpbCB3aGVuIGEgYnJhbmNoIGNoYW5nZXMuXG4gICAgY29uc3QgcnVuID0gb2JzZXJ2ZXIuZm47XG4gICAgaWYgKG9ic2VydmVyLmRlcHNbcnVuLmN1cnNvcl0gIT09IHRoaXMpIHtcbiAgICAgIGNvbnN0IGluZGV4ID0gdGhpcy5zdWJzY3JpYmVycz8uZ2V0KHJ1bik7XG4gICAgICBpZiAoaW5kZXggIT09IHVuZGVmaW5lZCAmJiBpbmRleCA8IHJ1bi5jdXJzb3IpIHJldHVybjtcbiAgICAgIHRyaW0ob2JzZXJ2ZXIsIHJ1bi5jdXJzb3IpO1xuICAgICAgKHRoaXMuc3Vic2NyaWJlcnMgPz89IG5ldyBNYXAoKSkuc2V0KHJ1biwgcnVuLmN1cnNvcik7XG4gICAgICBvYnNlcnZlci5kZXBzLnB1c2godGhpcyk7XG4gICAgfVxuICAgIHJ1bi5jdXJzb3IrKztcbiAgfVxuXG4gIGdldCB2YWx1ZSgpOiBUIHtcbiAgICB0aGlzLnRyYWNrKCk7XG4gICAgcmV0dXJuIHRoaXMuX3ZhbHVlO1xuICB9XG5cbiAgcHJvdGVjdGVkIG5vdGlmeShtYXJrT25seSA9IGZhbHNlLCBzb3VyY2UgPSBjYXVzZSkge1xuICAgIGlmICghdGhpcy5zdWJzY3JpYmVycykgcmV0dXJuO1xuICAgIGZvciAoY29uc3QgW3N1YiwgaW5kZXhdIG9mIHRoaXMuc3Vic2NyaWJlcnMpIHtcbiAgICAgIC8vIER1cmluZyBldmFsdWF0aW9uIG9ubHkgdGhlIGFscmVhZHktcmVhZCBwcmVmaXggaXMgbGl2ZS4gVGhpcyBhbHNvXG4gICAgICAvLyBhcHBsaWVzIHdoZW4gYSBuZXN0ZWQgb2JzZXJ2ZXIgaXMgcnVubmluZyBvbiBiZWhhbGYgb2YgaXRzIHBhcmVudC5cbiAgICAgIGlmIChpbmRleCA+PSBzdWIuY3Vyc29yKSBjb250aW51ZTtcbiAgICAgIGNvbnN0IGl0ZW0gPSBzdWIuZGVyaXZlZDtcbiAgICAgIGlmIChpdGVtKSB7XG4gICAgICAgIGlmIChtYXJrT25seSA/IGl0ZW0ubWFya2VkID09PSBnZW5lcmF0aW9uIDogaXRlbS5kaXJ0eSkgY29udGludWU7XG4gICAgICAgIGlmICghbWFya09ubHkpIHtcbiAgICAgICAgICBpdGVtLmRpcnR5ID0gdHJ1ZTtcbiAgICAgICAgICBpdGVtLmNhdXNlID0gc291cmNlO1xuICAgICAgICB9XG4gICAgICAgIGl0ZW0ubWFya2VkID0gZ2VuZXJhdGlvbjtcbiAgICAgICAgY29tcHV0ZWRRdWV1ZS5wdXNoKGl0ZW0pO1xuICAgICAgfSBlbHNlIGlmICghbWFya09ubHkgJiYgc3ViLmNhdXNlID09PSB1bmRlZmluZWQpIHtcbiAgICAgICAgc3ViLmNhdXNlID0gc291cmNlO1xuICAgICAgICBlZmZlY3RzLnB1c2goc3ViKTtcbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICBzZXQgdmFsdWUobmV3VmFsdWU6IFQpIHtcbiAgICBpZiAodGhpcy5fdmFsdWUgIT09IG5ld1ZhbHVlKSB7XG4gICAgICBpZiAoIXRoaXMuc3Vic2NyaWJlcnMgJiYgIXRoaXMud2F0Y2hlcnMpIHtcbiAgICAgICAgdGhpcy5fdmFsdWUgPSBuZXdWYWx1ZTtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuICAgICAgbGV0IHNvdXJjZSA9IGNhdXNlO1xuICAgICAgaWYgKHRoaXMud3JpdGFibGUpIHtcbiAgICAgICAgaWYgKGFjdGl2ZUVmZmVjdD8uZm4uZGVyaXZlZCAmJiAodGhpcy5zdWJzY3JpYmVycz8uZ2V0KGFjdGl2ZUVmZmVjdC5mbikgPz8gSW5maW5pdHkpIDwgYWN0aXZlRWZmZWN0LmZuLmN1cnNvcikge1xuICAgICAgICAgIHRocm93IG5ldyBLYXNwZXJFcnJvcihLRXJyb3JDb2RlLkNJUkNVTEFSX0NPTVBVVEVEKTtcbiAgICAgICAgfVxuICAgICAgICBzb3VyY2UgPSB0cmFjZVdyaXRlKHRoaXMpO1xuICAgICAgICBpZiAoIXNvdXJjZSAmJiB0aGlzLndhdGNoZXJzKSBzb3VyY2UgPSB7IHRhcmdldDogdGhpcywgcGFyZW50OiBudWxsIH07XG4gICAgICB9XG4gICAgICBjb25zdCBvbGRWYWx1ZSA9IHRoaXMuX3ZhbHVlO1xuICAgICAgdGhpcy5fdmFsdWUgPSBuZXdWYWx1ZTtcbiAgICAgIHRoaXMubm90aWZ5KGZhbHNlLCBzb3VyY2UpO1xuICAgICAgaWYgKHRoaXMud2F0Y2hlcnMpIGZvciAoY29uc3QgZm4gb2YgdGhpcy53YXRjaGVycykge1xuICAgICAgICBub3RpZmljYXRpb25zLnB1c2goKCkgPT4ge1xuICAgICAgICAgIGlmICghdGhpcy53YXRjaGVycz8uaGFzKGZuKSkgcmV0dXJuO1xuICAgICAgICAgIGNvbnN0IGxvb3AgPSBibG9ja2VkPy5nZXQoZm4pO1xuICAgICAgICAgIGlmIChsb29wICYmIGZpcnN0V3JpdGUobG9vcC50YXJnZXQsIHNvdXJjZSkgPT09IGxvb3ApIHJldHVybjtcbiAgICAgICAgICB3YXRjaGVyID0gZm47XG4gICAgICAgICAgZGVzdGluYXRpb25zID0gdW5kZWZpbmVkO1xuICAgICAgICAgIGNhdXNlID0gc291cmNlO1xuICAgICAgICAgIGZuKG5ld1ZhbHVlLCBvbGRWYWx1ZSk7XG4gICAgICAgIH0pO1xuICAgICAgfVxuICAgICAgZmx1c2goKTtcbiAgICB9XG4gIH1cblxuICBvbkNoYW5nZShmbjogV2F0Y2hlcjxUPiwgb3B0aW9ucz86IFNpZ25hbE9wdGlvbnMpOiAoKSA9PiB2b2lkIHtcbiAgICBpZiAob3B0aW9ucz8uc2lnbmFsPy5hYm9ydGVkKSByZXR1cm4gKCkgPT4ge307XG4gICAgLy8gUmV0YWluaW5nIGEgc3RvcHBlZCBoYW5kbGUgbXVzdCBub3QgcGluIHRoZSBzaWduYWwgb3IgY2FsbGJhY2suXG4gICAgbGV0IHJlZ2lzdHJhdGlvbiA9IHsgc291cmNlOiB0aGlzLCBmbjogZm4sIGFib3J0OiBvcHRpb25zPy5zaWduYWwgfTtcbiAgICBjb25zdCB3YXRjaDogV2F0Y2hlcjxUPiA9ICh2YWx1ZSwgb2xkKSA9PiB7XG4gICAgICBjb25zdCBjYWxsYmFjayA9IHJlZ2lzdHJhdGlvbi5mbjtcbiAgICAgIG9ic2VydmVSZXN1bHQoY2FsbGJhY2sodmFsdWUsIG9sZCksIHVuZGVmaW5lZCwgd2F0Y2hlckVycm9yKTtcbiAgICB9O1xuICAgICh0aGlzLndhdGNoZXJzID8/PSBuZXcgU2V0KCkpLmFkZCh3YXRjaCk7XG4gICAgY29uc3Qgc3RvcCA9ICgpID0+IHtcbiAgICAgIGlmICghcmVnaXN0cmF0aW9uKSByZXR1cm47XG4gICAgICBjb25zdCB7IHNvdXJjZSwgYWJvcnQgfSA9IHJlZ2lzdHJhdGlvbjtcbiAgICAgIHJlZ2lzdHJhdGlvbiA9IHVuZGVmaW5lZDtcbiAgICAgIHNvdXJjZS53YXRjaGVycyEuZGVsZXRlKHdhdGNoKTtcbiAgICAgIGlmICghc291cmNlLndhdGNoZXJzIS5zaXplKSBzb3VyY2Uud2F0Y2hlcnMgPSB1bmRlZmluZWQ7XG4gICAgICBhYm9ydD8ucmVtb3ZlRXZlbnRMaXN0ZW5lcihcImFib3J0XCIsIHN0b3ApO1xuICAgIH07XG4gICAgcmVnaXN0cmF0aW9uLmFib3J0Py5hZGRFdmVudExpc3RlbmVyKFwiYWJvcnRcIiwgc3RvcCwgeyBvbmNlOiB0cnVlIH0pO1xuICAgIHJldHVybiBzdG9wO1xuICB9XG5cbiAgdW5zdWJzY3JpYmUoZm46IExpc3RlbmVyKSB7XG4gICAgaWYgKHRoaXMuc3Vic2NyaWJlcnM/LmRlbGV0ZShmbikgJiYgIXRoaXMuc3Vic2NyaWJlcnMuc2l6ZSkgdGhpcy5zdWJzY3JpYmVycyA9IHVuZGVmaW5lZDtcbiAgfVxuXG4gIGdldCB3cml0YWJsZSgpOiBib29sZWFuIHsgcmV0dXJuIHRydWU7IH1cbiAgdG9TdHJpbmcoKSB7IHJldHVybiBTdHJpbmcodGhpcy52YWx1ZSk7IH1cbiAgcGVlaygpIHsgcmV0dXJuIHRoaXMuX3ZhbHVlOyB9XG59XG5cbmNsYXNzIENvbXB1dGVkU2lnbmFsPFQ+IGV4dGVuZHMgU2lnbmFsPFQ+IHtcbiAgZ2V0IHdyaXRhYmxlKCk6IGJvb2xlYW4geyByZXR1cm4gZmFsc2U7IH1cbiAgaW5wdXRzOiBTaWduYWw8YW55PltdO1xuICBtYXJrZWQgPSAwO1xuICBkaXJ0eSA9IGZhbHNlO1xuICBjYXVzZTogV3JpdGUgfCBudWxsID0gbnVsbDtcbiAgcHJpdmF0ZSBjb21wdXRpbmcgPSBmYWxzZTtcbiAgcHJpdmF0ZSBmYWlsdXJlPzogeyBlcnJvcjogdW5rbm93bjsgcGFzczogbnVtYmVyIH07XG4gIHByaXZhdGUgcnVuOiBMaXN0ZW5lcjtcblxuICBjb25zdHJ1Y3RvcihmbjogKCkgPT4gVCwgb3B0aW9ucz86IFNpZ25hbE9wdGlvbnMpIHtcbiAgICBzdXBlcih1bmRlZmluZWQgYXMgVCk7XG4gICAgY29uc3Qgc3RvcCA9IG9ic2VydmUoKCkgPT4ge1xuICAgICAgdGhpcy5jb21wdXRpbmcgPSB0cnVlO1xuICAgICAgdHJ5IHtcbiAgICAgICAgY29uc3QgbmV4dCA9IGZuKCk7XG4gICAgICAgIGlmIChsaW1pdCkgdGhyb3cgbGltaXQ7XG4gICAgICAgIC8vIEEgZmFpbGVkIHJlYWQgY2FuIHJlY292ZXIgdG8gaXRzIHByZXZpb3VzIHZhbHVlLiBSZXRyeSBkZXBlbmRlbnRzXG4gICAgICAgIC8vIHdpdGhvdXQgZmFicmljYXRpbmcgYSB2YWx1ZSBjaGFuZ2UgZm9yIHdhdGNoZXJzLlxuICAgICAgICBpZiAodGhpcy5mYWlsdXJlICYmIG5leHQgPT09IHRoaXMuX3ZhbHVlKSB0aGlzLm5vdGlmeSgpO1xuICAgICAgICB0aGlzLmZhaWx1cmUgPSB1bmRlZmluZWQ7XG4gICAgICAgIHN1cGVyLnZhbHVlID0gbmV4dDtcbiAgICAgIH0gY2F0Y2ggKGVycm9yKSB7XG4gICAgICAgIGlmIChsaW1pdCkge1xuICAgICAgICAgIHRoaXMuZmFpbHVyZSA9IHsgZXJyb3I6IGxpbWl0LCBwYXNzOiAtMSB9O1xuICAgICAgICAgIHRocm93IGxpbWl0O1xuICAgICAgICB9XG4gICAgICAgIC8vIFJlZnJlc2ggZXJyb3IgY29uc3VtZXJzIG9uY2UgcGVyIHBhc3MsIGV2ZW4gb24gY29uc2VjdXRpdmUgZmFpbHVyZXMuXG4gICAgICAgIGlmICh0aGlzLmZhaWx1cmU/LnBhc3MgIT09IHNldHRsZW1lbnQpIHRoaXMubm90aWZ5KCk7XG4gICAgICAgIHRoaXMuZmFpbHVyZSA9IHsgZXJyb3I6IGVycm9yLCBwYXNzOiBzZXR0bGVtZW50IH07XG4gICAgICAgIHRocm93IGVycm9yO1xuICAgICAgfSBmaW5hbGx5IHtcbiAgICAgICAgdGhpcy5jb21wdXRpbmcgPSBmYWxzZTtcbiAgICAgIH1cbiAgICB9LCBvcHRpb25zLCB0aGlzKTtcbiAgICB0aGlzLnJ1biA9IHN0b3AucnVuO1xuICB9XG5cbiAgbWFya0RlcGVuZGVudHMoKSB7XG4gICAgdGhpcy5ub3RpZnkodHJ1ZSk7XG4gIH1cblxuICAvLyBXYWxrIHBvdGVudGlhbGx5IHN0YWxlIGlucHV0cyB3aXRob3V0IHVzaW5nIHRoZSBKYXZhU2NyaXB0IGNhbGwgc3RhY2suXG4gIC8vIEFzIHNvb24gYXMgYW4gaW5wdXQgY2hhbmdlcywgcnVuIHRoZSBjYWxsYmFjay4gSXRzIG5ldyBicmFuY2ggZGVjaWRlc1xuICAvLyB3aGljaCBlZGdlcyBhcmUgc3RpbGwgbGl2ZSBhbmQgd2hldGhlciB0aGVyZSBpcyBhIHJlYWwgY3ljbGUuXG4gIHByaXZhdGUgdmFsaWRhdGUoKSB7XG4gICAgY29uc3QgcGF0aCA9IFt7IG5vZGU6IHRoaXMgYXMgQ29tcHV0ZWRTaWduYWw8YW55PiwgaW5kZXg6IDAgfV07XG4gICAgd2hpbGUgKHBhdGgubGVuZ3RoKSB7XG4gICAgICBjb25zdCBmcmFtZSA9IHBhdGhbcGF0aC5sZW5ndGggLSAxXTtcbiAgICAgIGNvbnN0IG5vZGUgPSBmcmFtZS5ub2RlO1xuICAgICAgaWYgKCFub2RlLmRpcnR5ICYmIGZyYW1lLmluZGV4IDwgbm9kZS5pbnB1dHMubGVuZ3RoKSB7XG4gICAgICAgIGNvbnN0IGlucHV0ID0gbm9kZS5pbnB1dHNbZnJhbWUuaW5kZXgrK107XG4gICAgICAgIGlmIChpbnB1dCBpbnN0YW5jZW9mIENvbXB1dGVkU2lnbmFsKSB7XG4gICAgICAgICAgaWYgKGlucHV0LmNvbXB1dGluZykgbm9kZS5kaXJ0eSA9IHRydWU7XG4gICAgICAgICAgZWxzZSBpZiAoaW5wdXQubWFya2VkID09PSBnZW5lcmF0aW9uKSB7XG4gICAgICAgICAgICBpbnB1dC5tYXJrZWQgPSAwO1xuICAgICAgICAgICAgcGF0aC5wdXNoKHsgbm9kZTogaW5wdXQsIGluZGV4OiAwIH0pO1xuICAgICAgICAgIH1cbiAgICAgICAgfVxuICAgICAgICBjb250aW51ZTtcbiAgICAgIH1cbiAgICAgIHBhdGgucG9wKCk7XG4gICAgICBpZiAocGF0aC5sZW5ndGggJiYgbm9kZS5kaXJ0eSkge1xuICAgICAgICAvLyBUaGUgZGVwZW5kZW50IG1heSBjYXRjaCBhbmQgcmVjb3ZlciBmcm9tIHRoaXMgZmFpbGVkIHJlYWQuXG4gICAgICAgIHRyeSB7IG5vZGUucmVmcmVzaCgpOyB9IGNhdGNoIHsgcGF0aFtwYXRoLmxlbmd0aCAtIDFdLm5vZGUuZGlydHkgPSB0cnVlOyB9XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgcmVmcmVzaCgpIHtcbiAgICBpZiAoIXRoaXMuZGlydHkpIHtcbiAgICAgIHRoaXMubWFya2VkID0gMDtcbiAgICAgIHRoaXMudmFsaWRhdGUoKTtcbiAgICAgIGlmICghdGhpcy5kaXJ0eSkgcmV0dXJuO1xuICAgIH1cbiAgICBpZiAodGhpcy5jb21wdXRpbmcpIHRocm93IG5ldyBLYXNwZXJFcnJvcihLRXJyb3JDb2RlLkNJUkNVTEFSX0NPTVBVVEVEKTtcbiAgICAvLyBOZXcgYnJhbmNoZXMgY2FuIG9ubHkgYmUgZGlzY292ZXJlZCBpbnNpZGUgdXNlciBjYWxsYmFja3MuIEtlZXAgdGhlXG4gICAgLy8gbmV4dCBub2RlIHF1ZXVlZCBpZiBhIG5lc3RlZCBwdWxsIGFwcHJvYWNoZXMgbmF0aXZlIHN0YWNrIGxpbWl0cy5cbiAgICBpZiAobmVzdGluZyA+PSA1MTIpIHtcbiAgICAgIGNvbnN0IGVycm9yID0gbGltaXQgPSBFcnJvcihcIk5lc3RlZCBjb21wdXRlZCByZWFkIGxpbWl0IGV4Y2VlZGVkXCIpO1xuICAgICAgLy8gUmV0cnkgZmFpbGVkIHJlYWRlcnMgZXZlbiBpZiB0aGlzIGlucHV0IHNldHRsZXMgdG8gdGhlIHNhbWUgdmFsdWUuXG4gICAgICB0aGlzLmZhaWx1cmUgPSB7IGVycm9yOiBlcnJvciwgcGFzczogLTEgfTtcbiAgICAgIHRocm93IGVycm9yO1xuICAgIH1cbiAgICB0aGlzLm1hcmtlZCA9IDA7XG4gICAgdGhpcy5kaXJ0eSA9IGZhbHNlO1xuICAgIGNvbnN0IHByZXZpb3VzID0gY2F1c2UsIHByZXZpb3VzV2F0Y2hlciA9IHdhdGNoZXI7XG4gICAgY29uc3QgcHJldmlvdXNEZXN0aW5hdGlvbnMgPSBkZXN0aW5hdGlvbnM7XG4gICAgd2F0Y2hlciA9IGRlc3RpbmF0aW9ucyA9IHVuZGVmaW5lZDtcbiAgICBjYXVzZSA9IHRoaXMuY2F1c2U7XG4gICAgdGhpcy5jYXVzZSA9IG51bGw7XG4gICAgbmVzdGluZysrO1xuICAgIHRyeSB7XG4gICAgICB0aGlzLnJ1bigpO1xuICAgIH0gZmluYWxseSB7XG4gICAgICBuZXN0aW5nLS07XG4gICAgICBpZiAoIW5lc3RpbmcpIGxpbWl0ID0gdW5kZWZpbmVkO1xuICAgICAgY2F1c2UgPSBwcmV2aW91cztcbiAgICAgIHdhdGNoZXIgPSBwcmV2aW91c1dhdGNoZXI7XG4gICAgICBkZXN0aW5hdGlvbnMgPSBwcmV2aW91c0Rlc3RpbmF0aW9ucztcbiAgICB9XG4gIH1cblxuICBwZWVrKCk6IFQge1xuICAgIGlmICh0aGlzLmNvbXB1dGluZykgdGhyb3cgbmV3IEthc3BlckVycm9yKEtFcnJvckNvZGUuQ0lSQ1VMQVJfQ09NUFVURUQpO1xuICAgIGlmIChjb21wdXRlZFF1ZXVlLmxlbmd0aCkge1xuICAgICAgaWYgKCFzZXR0bGluZykgc2V0dGxlKHRoaXMpO1xuICAgICAgZWxzZSBpZiAodGhpcy5tYXJrZWQgPT09IGdlbmVyYXRpb24pIHRoaXMucmVmcmVzaCgpO1xuICAgIH1cbiAgICBpZiAodGhpcy5mYWlsdXJlKSB7XG4gICAgICBpZiAobmVzdGluZyAmJiB0aGlzLmZhaWx1cmUucGFzcyA8IDApIGxpbWl0ID0gdGhpcy5mYWlsdXJlLmVycm9yIGFzIEVycm9yO1xuICAgICAgdGhyb3cgdGhpcy5mYWlsdXJlLmVycm9yO1xuICAgIH1cbiAgICByZXR1cm4gdGhpcy5fdmFsdWU7XG4gIH1cblxuICBnZXQgdmFsdWUoKTogVCB7XG4gICAgLy8gVHJhY2sgYWZ0ZXIgcHVsbGluZywgaW5jbHVkaW5nIGZhaWxlZCByZWFkcyB0aGF0IG1heSBsYXRlciByZWNvdmVyLlxuICAgIHRyeSB7IHJldHVybiB0aGlzLnBlZWsoKTsgfSBmaW5hbGx5IHsgdGhpcy50cmFjaygpOyB9XG4gIH1cblxuICBzZXQgdmFsdWUoX3Y6IFQpIHtcbiAgICAvLyBDb21wdXRlZCBzaWduYWxzIGFyZSByZWFkLW9ubHkgZnJvbSBvdXRzaWRlXG4gIH1cbn1cblxuZXhwb3J0IGZ1bmN0aW9uIGVmZmVjdChmbjogTGlzdGVuZXIsIG9wdGlvbnM/OiBTaWduYWxPcHRpb25zKTogKCkgPT4gdm9pZCB7XG4gIHJldHVybiBvYnNlcnZlKGZuLCBvcHRpb25zKTtcbn1cblxuZnVuY3Rpb24gb2JzZXJ2ZShmbjogTGlzdGVuZXIsIG9wdGlvbnM/OiBTaWduYWxPcHRpb25zLCBkZXJpdmVkPzogQ29tcHV0ZWRTaWduYWw8YW55Pikge1xuICBsZXQgcnVubmluZyA9IGZhbHNlO1xuICBjb25zdCBvYnNlcnZlcjogT2JzZXJ2ZXIgPSB7XG4gICAgc3RvcHBlZDogISFvcHRpb25zPy5zaWduYWw/LmFib3J0ZWQsXG4gICAgZGVwczogW10sXG4gICAgZm46ICgpID0+IHtcbiAgICAgIC8vIEEga2V5ZWQgcmVmcmVzaCBtYXkgcmVxdWVzdCBhIGJpbmRpbmcgYWxyZWFkeSBxdWV1ZWQgYnkgYSBuZXcgcHJvcC5cbiAgICAgIGlmIChvYnNlcnZlci5zdG9wcGVkIHx8IG9ic2VydmVyLmZuLmNhdXNlICE9PSB1bmRlZmluZWQpIHJldHVybjtcbiAgICAgIGlmIChydW5uaW5nKSB0aHJvdyBFcnJvcihcIlJlY3Vyc2l2ZSBlZmZlY3RcIik7XG4gICAgICBvYnNlcnZlci5mbi5jdXJzb3IgPSAwO1xuICAgICAgcnVubmluZyA9IHRydWU7XG4gICAgICBjb25zdCBwYXJlbnQgPSBhY3RpdmVFZmZlY3Q7XG4gICAgICBhY3RpdmVFZmZlY3QgPSBvYnNlcnZlcjtcbiAgICAgIHRyeSB7XG4gICAgICAgIGNvbnN0IHJlc3VsdDogdW5rbm93biA9IGZuKCk7XG4gICAgICAgIGlmIChyZXN1bHQpIHtcbiAgICAgICAgICAvLyBBIHJldHVybmVkIHRoZW5hYmxlJ3MgZ2V0dGVycyBhcmUgbm90IHBhcnQgb2YgdGhlIGVmZmVjdC5cbiAgICAgICAgICBhY3RpdmVFZmZlY3QgPSB1bmRlZmluZWQ7XG4gICAgICAgICAgb2JzZXJ2ZVJlc3VsdChyZXN1bHQsIHVuZGVmaW5lZCwgd2F0Y2hlckVycm9yKTtcbiAgICAgICAgfVxuICAgICAgfSBmaW5hbGx5IHtcbiAgICAgICAgcnVubmluZyA9IGZhbHNlO1xuICAgICAgICBhY3RpdmVFZmZlY3QgPSBwYXJlbnQ7XG4gICAgICAgIHRyaW0ob2JzZXJ2ZXIsIG9ic2VydmVyLmZuLmN1cnNvcik7XG4gICAgICB9XG4gICAgfSxcbiAgfTtcbiAgaWYgKGRlcml2ZWQpIHtcbiAgICBvYnNlcnZlci5mbi5kZXJpdmVkID0gZGVyaXZlZDtcbiAgICBkZXJpdmVkLmlucHV0cyA9IG9ic2VydmVyLmRlcHM7XG4gIH1cbiAgY29uc3Qgc3RvcCA9ICgpID0+IHtcbiAgICBvYnNlcnZlci5zdG9wcGVkID0gdHJ1ZTtcbiAgICAvLyBBIHJldGFpbmVkIGNvbXB1dGVkIG9yIGRpc3Bvc2VyIG11c3QgcmVsZWFzZSB0aGUgb3duZXIncyBjYWxsYmFjay5cbiAgICBmbiA9IHVuZGVmaW5lZDtcbiAgICB0cmltKG9ic2VydmVyLCAwKTtcbiAgICBvcHRpb25zPy5zaWduYWw/LnJlbW92ZUV2ZW50TGlzdGVuZXIoXCJhYm9ydFwiLCBzdG9wKTtcbiAgfTtcbiAgc3RvcC5ydW4gPSBvYnNlcnZlci5mbjtcbiAgaWYgKG9ic2VydmVyLnN0b3BwZWQpIHtcbiAgICBmbiA9IHVuZGVmaW5lZDtcbiAgICByZXR1cm4gc3RvcDtcbiAgfVxuICBvcHRpb25zPy5zaWduYWw/LmFkZEV2ZW50TGlzdGVuZXIoXCJhYm9ydFwiLCBzdG9wLCB7IG9uY2U6IHRydWUgfSk7XG4gIHRyeSB7XG4gICAgb2JzZXJ2ZXIuZm4oKTtcbiAgfSBjYXRjaCAoZXJyb3IpIHtcbiAgICAvLyBBIGZhaWxlZCBmaXJzdCBydW4gbmV2ZXIgcmV0dXJucyBpdHMgZGlzcG9zZXIgdG8gdGhlIGNhbGxlci5cbiAgICBzdG9wKCk7XG4gICAgdGhyb3cgZXJyb3I7XG4gIH1cbiAgcmV0dXJuIHN0b3A7XG59XG5cbmV4cG9ydCBmdW5jdGlvbiBzaWduYWw8VD4oaW5pdGlhbFZhbHVlOiBUKTogU2lnbmFsPFQ+IHtcbiAgcmV0dXJuIG5ldyBTaWduYWwoaW5pdGlhbFZhbHVlKTtcbn1cblxuLyoqXG4gKiBGdW5jdGlvbmFsIGFsaWFzIGZvciBTaWduYWwub25DaGFuZ2UoKVxuICovXG5leHBvcnQgZnVuY3Rpb24gd2F0Y2g8VD4oc2lnOiBTaWduYWw8VD4sIGZuOiBXYXRjaGVyPFQ+LCBvcHRpb25zPzogU2lnbmFsT3B0aW9ucyk6ICgpID0+IHZvaWQge1xuICByZXR1cm4gc2lnLm9uQ2hhbmdlKGZuLCBvcHRpb25zKTtcbn1cblxuZXhwb3J0IGZ1bmN0aW9uIGJhdGNoKGZuOiAoKSA9PiB2b2lkKTogdm9pZCB7XG4gIGlmIChiYXRjaGluZykge1xuICAgIGZuKCk7XG4gICAgcmV0dXJuO1xuICB9XG4gIGJhdGNoaW5nID0gdHJ1ZTtcbiAgdHJ5IHtcbiAgICBmbigpO1xuICB9IGZpbmFsbHkge1xuICAgIGJhdGNoaW5nID0gZmFsc2U7XG4gICAgZmx1c2goKTtcbiAgfVxufVxuXG5leHBvcnQgZnVuY3Rpb24gY29tcHV0ZWQ8VD4oZm46ICgpID0+IFQsIG9wdGlvbnM/OiBTaWduYWxPcHRpb25zKTogU2lnbmFsPFQ+IHtcbiAgcmV0dXJuIG5ldyBDb21wdXRlZFNpZ25hbChmbiwgb3B0aW9ucyk7XG59XG4iLCJpbXBvcnQgdHlwZSB7IENvbXBvbmVudCB9IGZyb20gXCIuL2NvbXBvbmVudFwiO1xuaW1wb3J0IHsgaGFuZGxlRXJyb3IgfSBmcm9tIFwiLi9lcnJvci1oYW5kbGVyXCI7XG5pbXBvcnQgeyBlZmZlY3QsIHNpZ25hbCwgU2lnbmFsT3B0aW9ucywgdW50cmFja2VkIH0gZnJvbSBcIi4vc2lnbmFsXCI7XG5cbnR5cGUgUmVzdWx0PFQ+ID0geyB2YWx1ZTogVCB9IHwgeyBlcnJvcjogdW5rbm93biB9O1xuXG4vLyBBIHByb21pc2UgY2FuIG91dGxpdmUgZXZlcnkgY29tcG9uZW50IHRoYXQgdXNlZCBpdC4gR2l2ZSBpdCBvbmx5IGFcbi8vIGRldGFjaGFibGUgY2FsbGJhY2ssIG5ldmVyIGEgY2xvc3VyZSBvdmVyIHRoZSBsb2FkZXIgb3IgcHJldmlvdXMgdmFsdWUuXG5jbGFzcyBSZXF1ZXN0PFQ+IHtcbiAgY29udHJvbGxlciA9IG5ldyBBYm9ydENvbnRyb2xsZXIoKTtcbiAgY29tbWl0PzogKHJlc3VsdDogUmVzdWx0PFQ+KSA9PiB2b2lkO1xuXG4gIGFib3J0KCkge1xuICAgIHRoaXMuY29tbWl0ID0gdW5kZWZpbmVkO1xuICAgIHRoaXMuY29udHJvbGxlcj8uYWJvcnQoKTtcbiAgICB0aGlzLmNvbnRyb2xsZXIgPSB1bmRlZmluZWQ7XG4gIH1cblxuICBhc3luYyBsaXN0ZW4ocHJvbWlzZTogUHJvbWlzZUxpa2U8VD4gfCBUKSB7XG4gICAgbGV0IHJlc3VsdDogUmVzdWx0PFQ+O1xuICAgIHRyeSB7IHJlc3VsdCA9IHsgdmFsdWU6IGF3YWl0IHByb21pc2UgfTsgfVxuICAgIGNhdGNoIChlcnJvcikgeyByZXN1bHQgPSB7IGVycm9yOiBlcnJvciB9OyB9XG4gICAgdGhpcy5jb21taXQ/LihyZXN1bHQpO1xuICAgIHRoaXMuY29tbWl0ID0gdW5kZWZpbmVkO1xuICB9XG59XG5cbi8qKiBEZXBlbmRlbmNpZXMgcmVhZCBzeW5jaHJvbm91c2x5IGJ5IGxvYWQgcmVzdGFydCB0aGUgcmVxdWVzdC4gKi9cbmV4cG9ydCBmdW5jdGlvbiByZXNvdXJjZTxUPihsb2FkOiAoYWJvcnQ6IEFib3J0U2lnbmFsKSA9PiBQcm9taXNlTGlrZTxUPiB8IFQsIG9wdGlvbnM/OiBTaWduYWxPcHRpb25zKSB7XG4gIHJldHVybiBjcmVhdGVSZXNvdXJjZShsb2FkLCBvcHRpb25zKTtcbn1cblxuZXhwb3J0IGZ1bmN0aW9uIGNyZWF0ZVJlc291cmNlPFQ+KFxuICBsb2FkOiAoYWJvcnQ6IEFib3J0U2lnbmFsKSA9PiBQcm9taXNlTGlrZTxUPiB8IFQsIG9wdGlvbnM/OiBTaWduYWxPcHRpb25zLCBvd25lcj86IENvbXBvbmVudFxuKSB7XG4gIGNvbnN0IHJldmlzaW9uID0gc2lnbmFsKDApO1xuICBsZXQgZGlzcG9zZWQgPSBmYWxzZTtcbiAgY29uc3Qgc3RhdGUgPSBzaWduYWw8eyB2YWx1ZT86IFQ7IGxvYWRpbmc6IGJvb2xlYW47IGVycm9yPzogdW5rbm93biB9Pih7IGxvYWRpbmc6IGZhbHNlIH0pO1xuICBsZXQgY3VycmVudDogUmVxdWVzdDxUPiB8IHVuZGVmaW5lZDtcbiAgY29uc3QgcHVibGlzaCA9IChuZXh0OiB0eXBlb2Ygc3RhdGUudmFsdWUpID0+IHtcbiAgICB0cnkgeyBzdGF0ZS52YWx1ZSA9IG5leHQ7IH0gY2F0Y2ggKGVycm9yKSB7XG4gICAgICAvLyBBbiBvYnNlcnZlciBmYWlsdXJlIHNob3VsZCBub3QgdHVybiBhIHN1Y2Nlc3NmdWwgbG9hZCBpbnRvIGEgZmFpbHVyZS5cbiAgICAgIGhhbmRsZUVycm9yKGVycm9yLCBcIndhdGNoZXJcIiwgb3duZXIpO1xuICAgIH1cbiAgfTtcbiAgY29uc3QgY2FuY2VsID0gKCkgPT4gdW50cmFja2VkKCgpID0+IHtcbiAgICBjb25zdCByZXF1ZXN0ID0gY3VycmVudDtcbiAgICByZXF1ZXN0Py5hYm9ydCgpO1xuICAgIGlmIChyZXF1ZXN0ID09PSBjdXJyZW50ICYmIHN0YXRlLnBlZWsoKS5sb2FkaW5nKSBwdWJsaXNoKHsgdmFsdWU6IHN0YXRlLnBlZWsoKS52YWx1ZSwgbG9hZGluZzogZmFsc2UgfSk7XG4gIH0pO1xuICBjb25zdCBzdG9wID0gZWZmZWN0KCgpID0+IHtcbiAgICB2b2lkIHJldmlzaW9uLnZhbHVlO1xuICAgIGNvbnN0IHByaW9yID0gY3VycmVudDtcbiAgICAvLyBEdXJpbmcgYWJvcnQgY2FsbGJhY2tzIGNhbmNlbCgpIHN0aWxsIHJlZmVycyB0byB0aGUgb2xkIHJlcXVlc3QuIElmXG4gICAgLy8gaXQgYWJvcnRlZCB0aGUgcmVwbGFjZW1lbnQsIGxvYWQgd291bGQgbmV2ZXIgcmUtcmVhZCBpdHMgZGVwZW5kZW5jaWVzLlxuICAgIGlmIChwcmlvcikgdW50cmFja2VkKCgpID0+IHByaW9yLmFib3J0KCkpO1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuO1xuICAgIGNvbnN0IHJlcXVlc3QgPSBjdXJyZW50ID0gbmV3IFJlcXVlc3Q8VD4oKTtcbiAgICBjb25zdCBwcmV2aW91cyA9IHN0YXRlLnBlZWsoKS52YWx1ZTtcbiAgICBwdWJsaXNoKHsgdmFsdWU6IHByZXZpb3VzLCBsb2FkaW5nOiB0cnVlIH0pO1xuICAgIGlmICghcmVxdWVzdC5jb250cm9sbGVyKSByZXR1cm47XG4gICAgcmVxdWVzdC5jb21taXQgPSByZXN1bHQgPT4gcHVibGlzaCh7IHZhbHVlOiBwcmV2aW91cywgLi4ucmVzdWx0LCBsb2FkaW5nOiBmYWxzZSB9KTtcbiAgICB0cnkge1xuICAgICAgdm9pZCByZXF1ZXN0Lmxpc3Rlbihsb2FkKHJlcXVlc3QuY29udHJvbGxlci5zaWduYWwpKTtcbiAgICB9IGNhdGNoIChlcnJvcikge1xuICAgICAgcmVxdWVzdC5jb21taXQ/Lih7IGVycm9yOiBlcnJvciB9KTtcbiAgICB9XG4gIH0sIG9wdGlvbnMpO1xuICBjb25zdCBkaXNwb3NlID0gKCkgPT4ge1xuICAgIGRpc3Bvc2VkID0gdHJ1ZTtcbiAgICBvcHRpb25zPy5zaWduYWw/LnJlbW92ZUV2ZW50TGlzdGVuZXIoXCJhYm9ydFwiLCBkaXNwb3NlKTtcbiAgICBzdG9wKCk7XG4gICAgY2FuY2VsKCk7XG4gICAgLy8gQSByZXRhaW5lZCByZXF1ZXN0IGhhbmRsZSBzaG91bGQgcmVsZWFzZSBpdHMgbG9hZGVyIGFuZCBvd25lciB0b28uXG4gICAgbG9hZCA9IG93bmVyID0gdW5kZWZpbmVkO1xuICB9O1xuICBpZiAob3B0aW9ucz8uc2lnbmFsPy5hYm9ydGVkKSBkaXNwb3NlKCk7XG4gIGVsc2Ugb3B0aW9ucz8uc2lnbmFsPy5hZGRFdmVudExpc3RlbmVyKFwiYWJvcnRcIiwgZGlzcG9zZSwgeyBvbmNlOiB0cnVlIH0pO1xuICBjb25zdCByZWZldGNoID0gKCkgPT4geyByZXZpc2lvbi52YWx1ZSA9IHJldmlzaW9uLnBlZWsoKSArIDE7IH07XG4gIHJldHVybiB7XG4gICAgZ2V0IHZhbHVlKCkgeyByZXR1cm4gc3RhdGUudmFsdWUudmFsdWU7IH0sXG4gICAgZ2V0IGxvYWRpbmcoKSB7IHJldHVybiBzdGF0ZS52YWx1ZS5sb2FkaW5nOyB9LFxuICAgIGdldCBlcnJvcigpIHsgcmV0dXJuIHN0YXRlLnZhbHVlLmVycm9yOyB9LFxuICAgIGNhbmNlbDogY2FuY2VsLCByZWZldGNoOiByZWZldGNoLCByZXRyeTogcmVmZXRjaCwgZGlzcG9zZTogZGlzcG9zZSxcbiAgfTtcbn1cbiIsImltcG9ydCB7IG9ic2VydmVSZXN1bHQsIGhhbmRsZUVycm9yIH0gZnJvbSBcIi4vZXJyb3ItaGFuZGxlclwiO1xuaW1wb3J0IHsgY3JlYXRlUmVzb3VyY2UgfSBmcm9tIFwiLi9yZXNvdXJjZVwiO1xuaW1wb3J0IHsgYmF0Y2gsIHNpZ25hbCwgU2lnbmFsLCBlZmZlY3QgYXMgcmF3RWZmZWN0LCBjb21wdXRlZCBhcyByYXdDb21wdXRlZCwgdW50cmFja2VkIH0gZnJvbSBcIi4vc2lnbmFsXCI7XG5pbXBvcnQgeyBUcmFuc3BpbGVyIH0gZnJvbSBcIi4vdHJhbnNwaWxlclwiO1xuaW1wb3J0IHsgS05vZGUgfSBmcm9tIFwiLi90eXBlcy9ub2Rlc1wiO1xuXG50eXBlIFdhdGNoZXI8VD4gPSAobmV3VmFsdWU6IFQsIG9sZFZhbHVlOiBUKSA9PiB2b2lkO1xuXG5mdW5jdGlvbiByZXBvcnRXYXRjaGVyKG93bmVyOiBDb21wb25lbnQsIGVycm9yOiB1bmtub3duKSB7XG4gIHVudHJhY2tlZCgoKSA9PiBoYW5kbGVFcnJvcihlcnJvciwgXCJ3YXRjaGVyXCIsIG93bmVyKSk7XG59XG5cbi8vIFNoYXJlZCBzaWduYWxzIGNhbiBiZSB3cml0dGVuIGJ5IGFub3RoZXIgYXBwbGljYXRpb24uIFJlcG9ydCBmYWlsdXJlcyB0b1xuLy8gdGhlIG9ic2VydmVyJ3Mgb3duZXIsIGluY2x1ZGluZyByZWplY3Rpb25zIGFmdGVyIHRoZSBpbml0aWF0aW5nIGV2ZW50IGVuZHMuXG5mdW5jdGlvbiBvd25lZENhbGxiYWNrPEFyZ3MgZXh0ZW5kcyB1bmtub3duW10+KG93bmVyOiBDb21wb25lbnQsIGZuOiAoLi4uYXJnczogQXJncykgPT4gdW5rbm93bikge1xuICBjb25zdCByZXBvcnQgPSByZXBvcnRXYXRjaGVyLmJpbmQobnVsbCwgb3duZXIpO1xuICByZXR1cm4gKC4uLmFyZ3M6IEFyZ3MpID0+IHtcbiAgICB0cnkge1xuICAgICAgY29uc3QgcmVzdWx0ID0gZm4oLi4uYXJncyk7XG4gICAgICBpZiAocmVzdWx0KSB1bnRyYWNrZWQoKCkgPT4gb2JzZXJ2ZVJlc3VsdChyZXN1bHQsIG93bmVyLCByZXBvcnQpKTtcbiAgICB9IGNhdGNoIChlcnJvcikge1xuICAgICAgYmluZGluZ0ZhaWxlZChlcnJvcik7XG4gICAgICByZXBvcnQoZXJyb3IpO1xuICAgIH1cbiAgfTtcbn1cblxuLy8gTW9zdCBwcm9wcyBhcmUgc25hcHNob3RzLiBPbmx5IHJldXNlZCBob3N0cyB3aXRoIGNvbXBvbmVudC1vd25lZFxuLy8gb2JzZXJ2ZXJzIG5lZWQgdG8gdHJhY2sgcmVwbGFjZW1lbnQgb2YgaW5kaXZpZHVhbCBhcmd1bWVudCB2YWx1ZXMuXG5leHBvcnQgY29uc3Qga2V5ZWRBcmdzID0gLyogQF9fUFVSRV9fICovIG5ldyBXZWFrU2V0PG9iamVjdD4oKTtcbmZ1bmN0aW9uIGxpZmV0aW1lKG93bmVyOiBDb21wb25lbnQpIHtcbiAgY29uc3QgYXJncyA9IG93bmVyLmFyZ3M7XG4gIGlmIChrZXllZEFyZ3MuZGVsZXRlKGFyZ3MpKSB7XG4gICAgZm9yIChjb25zdCBrZXkgb2YgT2JqZWN0LmtleXMoYXJncykpIHtcbiAgICAgIGNvbnN0IHNsb3QgPSBzaWduYWwoYXJnc1trZXldKTtcbiAgICAgIE9iamVjdC5kZWZpbmVQcm9wZXJ0eShhcmdzLCBrZXksIHtcbiAgICAgICAgZ2V0OiAoKSA9PiBzbG90LnZhbHVlLFxuICAgICAgICBzZXQ6IHZhbHVlID0+IHsgc2xvdC52YWx1ZSA9IHZhbHVlOyB9LFxuICAgICAgfSk7XG4gICAgfVxuICB9XG4gIHJldHVybiB7IHNpZ25hbDogb3duZXIuJGFib3J0Q29udHJvbGxlci5zaWduYWwgfTtcbn1cblxuLy8gQSBrZXllZCBzdWJ0cmVlIHNoYXJlcyBvbmUgc2lnbmFsIGJhdGNoIHNvIGZvcndhcmRlZCBwcm9wcyBhbmQgY29tcHV0ZWRcbi8vIHBhcmVudHMgc2V0dGxlIHRvZ2V0aGVyLiBPbmx5IHVuaGFuZGxlZCBlcnJvcnMgbmVlZCBhIGZpbmFsIG93bmVyIGxvb2t1cC5cbmxldCBmYWlsdXJlczogTWFwPHVua25vd24sIENvbXBvbmVudCB8IG51bGw+IHwgdW5kZWZpbmVkO1xuXG5leHBvcnQgZnVuY3Rpb24gYmluZGluZ0ZhaWxlZChlcnJvcjogdW5rbm93bikge1xuICBmYWlsdXJlcz8uc2V0KGVycm9yLCBudWxsKTtcbn1cblxuZXhwb3J0IGZ1bmN0aW9uIHJlZnJlc2hDb21wb25lbnQob3duZXI6IENvbXBvbmVudCwgcmVmcmVzaDogKCkgPT4gdm9pZCkge1xuICBpZiAoZmFpbHVyZXMpIHJldHVybiByZWZyZXNoKCk7XG4gIGZhaWx1cmVzID0gbmV3IE1hcCgpO1xuICB0cnkgeyBiYXRjaChyZWZyZXNoKTsgfVxuICBjYXRjaCAoZXJyb3IpIHtcbiAgICBjb25zdCBzb3VyY2UgPSBmYWlsdXJlcy5nZXQoZXJyb3IpO1xuICAgIGlmIChzb3VyY2UgIT09IG51bGwpIGhhbmRsZUVycm9yKGVycm9yLCBcInJlbmRlclwiLCBzb3VyY2UgPz8gb3duZXIpO1xuICB9IGZpbmFsbHkge1xuICAgIGZhaWx1cmVzID0gdW5kZWZpbmVkO1xuICB9XG59XG5cbmludGVyZmFjZSBDb21wb25lbnRBcmdzPFRBcmdzIGV4dGVuZHMgUmVjb3JkPHN0cmluZywgYW55PiA9IFJlY29yZDxzdHJpbmcsIGFueT4+IHtcbiAgYXJnczogVEFyZ3M7XG4gICRhYm9ydENvbnRyb2xsZXI/OiBBYm9ydENvbnRyb2xsZXI7XG4gIHJlZj86IE5vZGU7XG4gIHRyYW5zcGlsZXI/OiBUcmFuc3BpbGVyO1xufVxuXG5leHBvcnQgY2xhc3MgQ29tcG9uZW50PFRBcmdzIGV4dGVuZHMgUmVjb3JkPHN0cmluZywgYW55PiA9IFJlY29yZDxzdHJpbmcsIGFueT4+IHtcbiAgc3RhdGljIHRlbXBsYXRlPzogc3RyaW5nO1xuICBhcmdzOiBUQXJncyA9IHt9IGFzIFRBcmdzO1xuICByZWY/OiBOb2RlO1xuICB0cmFuc3BpbGVyPzogVHJhbnNwaWxlcjtcbiAgJGFib3J0Q29udHJvbGxlcjogQWJvcnRDb250cm9sbGVyO1xuICAkcmVuZGVyPzogKCkgPT4gdm9pZDtcblxuICBjb25zdHJ1Y3Rvcihwcm9wcz86IENvbXBvbmVudEFyZ3M8VEFyZ3M+KSB7XG4gICAgdGhpcy4kYWJvcnRDb250cm9sbGVyID0gcHJvcHM/LiRhYm9ydENvbnRyb2xsZXIgPz8gbmV3IEFib3J0Q29udHJvbGxlcigpO1xuICAgIGlmICghcHJvcHMpIHtcbiAgICAgIHRoaXMuYXJncyA9IHt9IGFzIFRBcmdzO1xuICAgICAgcmV0dXJuO1xuICAgIH1cbiAgICBpZiAocHJvcHMuYXJncykge1xuICAgICAgdGhpcy5hcmdzID0gcHJvcHMuYXJncztcbiAgICB9XG4gICAgaWYgKHByb3BzLnJlZikge1xuICAgICAgdGhpcy5yZWYgPSBwcm9wcy5yZWY7XG4gICAgICBjb25zdCBzY29wZSA9ICh0aGlzLmNvbnN0cnVjdG9yIGFzIGFueSkuJHNjb3BlO1xuICAgICAgaWYgKHNjb3BlICE9PSB1bmRlZmluZWQgJiYgdGhpcy5yZWYgaW5zdGFuY2VvZiBFbGVtZW50KSB0aGlzLnJlZi5zZXRBdHRyaWJ1dGUoXCJkYXRhLWstc2NvcGVcIiwgc2NvcGUpO1xuICAgIH1cbiAgICBpZiAocHJvcHMudHJhbnNwaWxlcikge1xuICAgICAgdGhpcy50cmFuc3BpbGVyID0gcHJvcHMudHJhbnNwaWxlcjtcbiAgICB9XG4gIH1cblxuICAvKipcbiAgICogQ3JlYXRlcyBhIHJlYWN0aXZlIGVmZmVjdCB0aWVkIHRvIHRoZSBjb21wb25lbnQncyBsaWZlY3ljbGUuXG4gICAqIFJ1bnMgaW1tZWRpYXRlbHkgYW5kIHJlLXJ1bnMgd2hlbiBhbnkgc2lnbmFsIGRlcGVuZGVuY3kgY2hhbmdlcy5cbiAgICovXG4gIGVmZmVjdChmbjogKCkgPT4gdm9pZCk6IHZvaWQge1xuICAgIHJhd0VmZmVjdChvd25lZENhbGxiYWNrKHRoaXMsIGZuKSwgbGlmZXRpbWUodGhpcykpO1xuICB9XG5cbiAgLyoqXG4gICAqIFdhdGNoZXMgYSBzcGVjaWZpYyBzaWduYWwgZm9yIGNoYW5nZXMuXG4gICAqIERvZXMgTk9UIHJ1biBpbW1lZGlhdGVseS5cbiAgICovXG4gIHdhdGNoPFQ+KHNpZzogU2lnbmFsPFQ+LCBmbjogV2F0Y2hlcjxUPik6IHZvaWQge1xuICAgIHNpZy5vbkNoYW5nZShvd25lZENhbGxiYWNrKHRoaXMsIGZuKSwgeyBzaWduYWw6IHRoaXMuJGFib3J0Q29udHJvbGxlci5zaWduYWwgfSk7XG4gIH1cblxuICAvKipcbiAgICogQ3JlYXRlcyBhIGNvbXB1dGVkIHNpZ25hbCB0aWVkIHRvIHRoZSBjb21wb25lbnQncyBsaWZlY3ljbGUuXG4gICAqIFRoZSBpbnRlcm5hbCBlZmZlY3QgaXMgYXV0b21hdGljYWxseSBjbGVhbmVkIHVwIHdoZW4gdGhlIGNvbXBvbmVudCBpcyBkZXN0cm95ZWQuXG4gICAqL1xuICBjb21wdXRlZDxUPihmbjogKCkgPT4gVCk6IFNpZ25hbDxUPiB7XG4gICAgcmV0dXJuIHJhd0NvbXB1dGVkKCgpID0+IHtcbiAgICAgIHRyeSB7IHJldHVybiBmbigpOyB9XG4gICAgICBjYXRjaCAoZXJyb3IpIHtcbiAgICAgICAgaWYgKGZhaWx1cmVzICYmICFmYWlsdXJlcy5oYXMoZXJyb3IpKSBmYWlsdXJlcy5zZXQoZXJyb3IsIHRoaXMpO1xuICAgICAgICB0aHJvdyBlcnJvcjtcbiAgICAgIH1cbiAgICB9LCBsaWZldGltZSh0aGlzKSk7XG4gIH1cblxuICByZXNvdXJjZTxUPihsb2FkOiAoYWJvcnQ6IEFib3J0U2lnbmFsKSA9PiBQcm9taXNlTGlrZTxUPiB8IFQpIHtcbiAgICByZXR1cm4gY3JlYXRlUmVzb3VyY2UobG9hZCwgbGlmZXRpbWUodGhpcyksIHRoaXMpO1xuICB9XG5cbiAgb25Nb3VudCgpIHsgfVxuICBvblJlbmRlcigpIHsgfVxuICBvbkNoYW5nZXMoKSB7IH1cbiAgb25EZXN0cm95KCkgeyB9XG4gIG9uRXJyb3I/KGVycm9yOiBFcnJvciwgcGhhc2U6IHN0cmluZyk6IHZvaWQ7XG5cbiAgcmVuZGVyKCkge1xuICAgIHRoaXMuJHJlbmRlcj8uKCk7XG4gIH1cbn1cblxuZXhwb3J0IHR5cGUgS2FzcGVyRW50aXR5ID0gQ29tcG9uZW50IHwgUmVjb3JkPHN0cmluZywgYW55PiB8IG51bGwgfCB1bmRlZmluZWQ7XG5cbmV4cG9ydCB0eXBlIENvbXBvbmVudENsYXNzID0geyBuZXcoYXJncz86IENvbXBvbmVudEFyZ3M8YW55Pik6IENvbXBvbmVudCB9O1xuZXhwb3J0IGludGVyZmFjZSBDb21wb25lbnRSZWdpc3RyeSB7XG4gIFt0YWdOYW1lOiBzdHJpbmddOiB7XG4gICAgY29tcG9uZW50OiBDb21wb25lbnRDbGFzcyB8ICgoKSA9PiBQcm9taXNlPENvbXBvbmVudENsYXNzPik7XG4gICAgbm9kZXM/OiBLTm9kZVtdO1xuICAgIGxhenk/OiBib29sZWFuO1xuICAgIGZhbGxiYWNrPzogQ29tcG9uZW50Q2xhc3M7XG4gIH07XG59XG4iLCJpbXBvcnQgeyBUb2tlbiwgVG9rZW5UeXBlIH0gZnJvbSAnLi90b2tlbic7XG5cbmV4cG9ydCBhYnN0cmFjdCBjbGFzcyBFeHByIHtcbiAgcHVibGljIHJlc3VsdDogYW55O1xuICBwdWJsaWMgbGluZTogbnVtYmVyO1xuICAvLyB0c2xpbnQ6ZGlzYWJsZS1uZXh0LWxpbmVcbiAgY29uc3RydWN0b3IoKSB7IH1cbiAgcHVibGljIGFic3RyYWN0IGFjY2VwdDxSPih2aXNpdG9yOiBFeHByVmlzaXRvcjxSPik6IFI7XG59XG5cbi8vIHRzbGludDpkaXNhYmxlLW5leHQtbGluZVxuZXhwb3J0IGludGVyZmFjZSBFeHByVmlzaXRvcjxSPiB7XG4gICAgdmlzaXRBcnJvd0Z1bmN0aW9uRXhwcihleHByOiBBcnJvd0Z1bmN0aW9uKTogUjtcbiAgICB2aXNpdEFzc2lnbkV4cHIoZXhwcjogQXNzaWduKTogUjtcbiAgICB2aXNpdEJpbmFyeUV4cHIoZXhwcjogQmluYXJ5KTogUjtcbiAgICB2aXNpdENhbGxFeHByKGV4cHI6IENhbGwpOiBSO1xuICAgIHZpc2l0RGVidWdFeHByKGV4cHI6IERlYnVnKTogUjtcbiAgICB2aXNpdERpY3Rpb25hcnlFeHByKGV4cHI6IERpY3Rpb25hcnkpOiBSO1xuICAgIHZpc2l0RWFjaEV4cHIoZXhwcjogRWFjaCk6IFI7XG4gICAgdmlzaXRHZXRFeHByKGV4cHI6IEdldCk6IFI7XG4gICAgdmlzaXRHcm91cGluZ0V4cHIoZXhwcjogR3JvdXBpbmcpOiBSO1xuICAgIHZpc2l0S2V5RXhwcihleHByOiBLZXkpOiBSO1xuICAgIHZpc2l0TG9naWNhbEV4cHIoZXhwcjogTG9naWNhbCk6IFI7XG4gICAgdmlzaXRMaXN0RXhwcihleHByOiBMaXN0KTogUjtcbiAgICB2aXNpdExpdGVyYWxFeHByKGV4cHI6IExpdGVyYWwpOiBSO1xuICAgIHZpc2l0TmV3RXhwcihleHByOiBOZXcpOiBSO1xuICAgIHZpc2l0TnVsbENvYWxlc2NpbmdFeHByKGV4cHI6IE51bGxDb2FsZXNjaW5nKTogUjtcbiAgICB2aXNpdFBvc3RmaXhFeHByKGV4cHI6IFBvc3RmaXgpOiBSO1xuICAgIHZpc2l0U2V0RXhwcihleHByOiBTZXQpOiBSO1xuICAgIHZpc2l0UGlwZWxpbmVFeHByKGV4cHI6IFBpcGVsaW5lKTogUjtcbiAgICB2aXNpdFNwcmVhZEV4cHIoZXhwcjogU3ByZWFkKTogUjtcbiAgICB2aXNpdFRlbXBsYXRlRXhwcihleHByOiBUZW1wbGF0ZSk6IFI7XG4gICAgdmlzaXRUZXJuYXJ5RXhwcihleHByOiBUZXJuYXJ5KTogUjtcbiAgICB2aXNpdFR5cGVvZkV4cHIoZXhwcjogVHlwZW9mKTogUjtcbiAgICB2aXNpdFVuYXJ5RXhwcihleHByOiBVbmFyeSk6IFI7XG4gICAgdmlzaXRWYXJpYWJsZUV4cHIoZXhwcjogVmFyaWFibGUpOiBSO1xuICAgIHZpc2l0Vm9pZEV4cHIoZXhwcjogVm9pZCk6IFI7XG59XG5cbmV4cG9ydCBjbGFzcyBBcnJvd0Z1bmN0aW9uIGV4dGVuZHMgRXhwciB7XG4gICAgcHVibGljIHBhcmFtczogVG9rZW5bXTtcbiAgICBwdWJsaWMgYm9keTogRXhwcjtcblxuICAgIGNvbnN0cnVjdG9yKHBhcmFtczogVG9rZW5bXSwgYm9keTogRXhwciwgbGluZTogbnVtYmVyKSB7XG4gICAgICAgIHN1cGVyKCk7XG4gICAgICAgIHRoaXMucGFyYW1zID0gcGFyYW1zO1xuICAgICAgICB0aGlzLmJvZHkgPSBib2R5O1xuICAgICAgICB0aGlzLmxpbmUgPSBsaW5lO1xuICAgIH1cblxuICBwdWJsaWMgYWNjZXB0PFI+KHZpc2l0b3I6IEV4cHJWaXNpdG9yPFI+KTogUiB7XG4gICAgICByZXR1cm4gdmlzaXRvci52aXNpdEFycm93RnVuY3Rpb25FeHByKHRoaXMpO1xuICB9XG5cbiAgcHVibGljIHRvU3RyaW5nKCk6IHN0cmluZyB7XG4gICAgICByZXR1cm4gJ0V4cHIuQXJyb3dGdW5jdGlvbic7XG4gIH1cbn1cblxuZXhwb3J0IGNsYXNzIEFzc2lnbiBleHRlbmRzIEV4cHIge1xuICAgIHB1YmxpYyBuYW1lOiBUb2tlbjtcbiAgICBwdWJsaWMgdmFsdWU6IEV4cHI7XG5cbiAgICBjb25zdHJ1Y3RvcihuYW1lOiBUb2tlbiwgdmFsdWU6IEV4cHIsIGxpbmU6IG51bWJlcikge1xuICAgICAgICBzdXBlcigpO1xuICAgICAgICB0aGlzLm5hbWUgPSBuYW1lO1xuICAgICAgICB0aGlzLnZhbHVlID0gdmFsdWU7XG4gICAgICAgIHRoaXMubGluZSA9IGxpbmU7XG4gICAgfVxuXG4gIHB1YmxpYyBhY2NlcHQ8Uj4odmlzaXRvcjogRXhwclZpc2l0b3I8Uj4pOiBSIHtcbiAgICAgIHJldHVybiB2aXNpdG9yLnZpc2l0QXNzaWduRXhwcih0aGlzKTtcbiAgfVxuXG4gIHB1YmxpYyB0b1N0cmluZygpOiBzdHJpbmcge1xuICAgICAgcmV0dXJuICdFeHByLkFzc2lnbic7XG4gIH1cbn1cblxuZXhwb3J0IGNsYXNzIEJpbmFyeSBleHRlbmRzIEV4cHIge1xuICAgIHB1YmxpYyBsZWZ0OiBFeHByO1xuICAgIHB1YmxpYyBvcGVyYXRvcjogVG9rZW47XG4gICAgcHVibGljIHJpZ2h0OiBFeHByO1xuXG4gICAgY29uc3RydWN0b3IobGVmdDogRXhwciwgb3BlcmF0b3I6IFRva2VuLCByaWdodDogRXhwciwgbGluZTogbnVtYmVyKSB7XG4gICAgICAgIHN1cGVyKCk7XG4gICAgICAgIHRoaXMubGVmdCA9IGxlZnQ7XG4gICAgICAgIHRoaXMub3BlcmF0b3IgPSBvcGVyYXRvcjtcbiAgICAgICAgdGhpcy5yaWdodCA9IHJpZ2h0O1xuICAgICAgICB0aGlzLmxpbmUgPSBsaW5lO1xuICAgIH1cblxuICBwdWJsaWMgYWNjZXB0PFI+KHZpc2l0b3I6IEV4cHJWaXNpdG9yPFI+KTogUiB7XG4gICAgICByZXR1cm4gdmlzaXRvci52aXNpdEJpbmFyeUV4cHIodGhpcyk7XG4gIH1cblxuICBwdWJsaWMgdG9TdHJpbmcoKTogc3RyaW5nIHtcbiAgICAgIHJldHVybiAnRXhwci5CaW5hcnknO1xuICB9XG59XG5cbmV4cG9ydCBjbGFzcyBDYWxsIGV4dGVuZHMgRXhwciB7XG4gICAgcHVibGljIGNhbGxlZTogRXhwcjtcbiAgICBwdWJsaWMgcGFyZW46IFRva2VuO1xuICAgIHB1YmxpYyBhcmdzOiBFeHByW107XG4gICAgcHVibGljIG9wdGlvbmFsOiBib29sZWFuO1xuXG4gICAgY29uc3RydWN0b3IoY2FsbGVlOiBFeHByLCBwYXJlbjogVG9rZW4sIGFyZ3M6IEV4cHJbXSwgbGluZTogbnVtYmVyLCBvcHRpb25hbCA9IGZhbHNlKSB7XG4gICAgICAgIHN1cGVyKCk7XG4gICAgICAgIHRoaXMuY2FsbGVlID0gY2FsbGVlO1xuICAgICAgICB0aGlzLnBhcmVuID0gcGFyZW47XG4gICAgICAgIHRoaXMuYXJncyA9IGFyZ3M7XG4gICAgICAgIHRoaXMubGluZSA9IGxpbmU7XG4gICAgICAgIHRoaXMub3B0aW9uYWwgPSBvcHRpb25hbDtcbiAgICB9XG5cbiAgcHVibGljIGFjY2VwdDxSPih2aXNpdG9yOiBFeHByVmlzaXRvcjxSPik6IFIge1xuICAgICAgcmV0dXJuIHZpc2l0b3IudmlzaXRDYWxsRXhwcih0aGlzKTtcbiAgfVxuXG4gIHB1YmxpYyB0b1N0cmluZygpOiBzdHJpbmcge1xuICAgICAgcmV0dXJuICdFeHByLkNhbGwnO1xuICB9XG59XG5cbmV4cG9ydCBjbGFzcyBEZWJ1ZyBleHRlbmRzIEV4cHIge1xuICAgIHB1YmxpYyB2YWx1ZTogRXhwcjtcblxuICAgIGNvbnN0cnVjdG9yKHZhbHVlOiBFeHByLCBsaW5lOiBudW1iZXIpIHtcbiAgICAgICAgc3VwZXIoKTtcbiAgICAgICAgdGhpcy52YWx1ZSA9IHZhbHVlO1xuICAgICAgICB0aGlzLmxpbmUgPSBsaW5lO1xuICAgIH1cblxuICBwdWJsaWMgYWNjZXB0PFI+KHZpc2l0b3I6IEV4cHJWaXNpdG9yPFI+KTogUiB7XG4gICAgICByZXR1cm4gdmlzaXRvci52aXNpdERlYnVnRXhwcih0aGlzKTtcbiAgfVxuXG4gIHB1YmxpYyB0b1N0cmluZygpOiBzdHJpbmcge1xuICAgICAgcmV0dXJuICdFeHByLkRlYnVnJztcbiAgfVxufVxuXG5leHBvcnQgY2xhc3MgRGljdGlvbmFyeSBleHRlbmRzIEV4cHIge1xuICAgIHB1YmxpYyBwcm9wZXJ0aWVzOiBFeHByW107XG5cbiAgICBjb25zdHJ1Y3Rvcihwcm9wZXJ0aWVzOiBFeHByW10sIGxpbmU6IG51bWJlcikge1xuICAgICAgICBzdXBlcigpO1xuICAgICAgICB0aGlzLnByb3BlcnRpZXMgPSBwcm9wZXJ0aWVzO1xuICAgICAgICB0aGlzLmxpbmUgPSBsaW5lO1xuICAgIH1cblxuICBwdWJsaWMgYWNjZXB0PFI+KHZpc2l0b3I6IEV4cHJWaXNpdG9yPFI+KTogUiB7XG4gICAgICByZXR1cm4gdmlzaXRvci52aXNpdERpY3Rpb25hcnlFeHByKHRoaXMpO1xuICB9XG5cbiAgcHVibGljIHRvU3RyaW5nKCk6IHN0cmluZyB7XG4gICAgICByZXR1cm4gJ0V4cHIuRGljdGlvbmFyeSc7XG4gIH1cbn1cblxuZXhwb3J0IGNsYXNzIEVhY2ggZXh0ZW5kcyBFeHByIHtcbiAgICBwdWJsaWMgbmFtZTogVG9rZW47XG4gICAgcHVibGljIGtleTogVG9rZW47XG4gICAgcHVibGljIGl0ZXJhYmxlOiBFeHByO1xuXG4gICAgY29uc3RydWN0b3IobmFtZTogVG9rZW4sIGtleTogVG9rZW4sIGl0ZXJhYmxlOiBFeHByLCBsaW5lOiBudW1iZXIpIHtcbiAgICAgICAgc3VwZXIoKTtcbiAgICAgICAgdGhpcy5uYW1lID0gbmFtZTtcbiAgICAgICAgdGhpcy5rZXkgPSBrZXk7XG4gICAgICAgIHRoaXMuaXRlcmFibGUgPSBpdGVyYWJsZTtcbiAgICAgICAgdGhpcy5saW5lID0gbGluZTtcbiAgICB9XG5cbiAgcHVibGljIGFjY2VwdDxSPih2aXNpdG9yOiBFeHByVmlzaXRvcjxSPik6IFIge1xuICAgICAgcmV0dXJuIHZpc2l0b3IudmlzaXRFYWNoRXhwcih0aGlzKTtcbiAgfVxuXG4gIHB1YmxpYyB0b1N0cmluZygpOiBzdHJpbmcge1xuICAgICAgcmV0dXJuICdFeHByLkVhY2gnO1xuICB9XG59XG5cbmV4cG9ydCBjbGFzcyBHZXQgZXh0ZW5kcyBFeHByIHtcbiAgICBwdWJsaWMgZW50aXR5OiBFeHByO1xuICAgIHB1YmxpYyBrZXk6IEV4cHI7XG4gICAgcHVibGljIHR5cGU6IFRva2VuVHlwZTtcblxuICAgIGNvbnN0cnVjdG9yKGVudGl0eTogRXhwciwga2V5OiBFeHByLCB0eXBlOiBUb2tlblR5cGUsIGxpbmU6IG51bWJlcikge1xuICAgICAgICBzdXBlcigpO1xuICAgICAgICB0aGlzLmVudGl0eSA9IGVudGl0eTtcbiAgICAgICAgdGhpcy5rZXkgPSBrZXk7XG4gICAgICAgIHRoaXMudHlwZSA9IHR5cGU7XG4gICAgICAgIHRoaXMubGluZSA9IGxpbmU7XG4gICAgfVxuXG4gIHB1YmxpYyBhY2NlcHQ8Uj4odmlzaXRvcjogRXhwclZpc2l0b3I8Uj4pOiBSIHtcbiAgICAgIHJldHVybiB2aXNpdG9yLnZpc2l0R2V0RXhwcih0aGlzKTtcbiAgfVxuXG4gIHB1YmxpYyB0b1N0cmluZygpOiBzdHJpbmcge1xuICAgICAgcmV0dXJuICdFeHByLkdldCc7XG4gIH1cbn1cblxuZXhwb3J0IGNsYXNzIEdyb3VwaW5nIGV4dGVuZHMgRXhwciB7XG4gICAgcHVibGljIGV4cHJlc3Npb246IEV4cHI7XG5cbiAgICBjb25zdHJ1Y3RvcihleHByZXNzaW9uOiBFeHByLCBsaW5lOiBudW1iZXIpIHtcbiAgICAgICAgc3VwZXIoKTtcbiAgICAgICAgdGhpcy5leHByZXNzaW9uID0gZXhwcmVzc2lvbjtcbiAgICAgICAgdGhpcy5saW5lID0gbGluZTtcbiAgICB9XG5cbiAgcHVibGljIGFjY2VwdDxSPih2aXNpdG9yOiBFeHByVmlzaXRvcjxSPik6IFIge1xuICAgICAgcmV0dXJuIHZpc2l0b3IudmlzaXRHcm91cGluZ0V4cHIodGhpcyk7XG4gIH1cblxuICBwdWJsaWMgdG9TdHJpbmcoKTogc3RyaW5nIHtcbiAgICAgIHJldHVybiAnRXhwci5Hcm91cGluZyc7XG4gIH1cbn1cblxuZXhwb3J0IGNsYXNzIEtleSBleHRlbmRzIEV4cHIge1xuICAgIHB1YmxpYyBuYW1lOiBUb2tlbjtcblxuICAgIGNvbnN0cnVjdG9yKG5hbWU6IFRva2VuLCBsaW5lOiBudW1iZXIpIHtcbiAgICAgICAgc3VwZXIoKTtcbiAgICAgICAgdGhpcy5uYW1lID0gbmFtZTtcbiAgICAgICAgdGhpcy5saW5lID0gbGluZTtcbiAgICB9XG5cbiAgcHVibGljIGFjY2VwdDxSPih2aXNpdG9yOiBFeHByVmlzaXRvcjxSPik6IFIge1xuICAgICAgcmV0dXJuIHZpc2l0b3IudmlzaXRLZXlFeHByKHRoaXMpO1xuICB9XG5cbiAgcHVibGljIHRvU3RyaW5nKCk6IHN0cmluZyB7XG4gICAgICByZXR1cm4gJ0V4cHIuS2V5JztcbiAgfVxufVxuXG5leHBvcnQgY2xhc3MgTG9naWNhbCBleHRlbmRzIEV4cHIge1xuICAgIHB1YmxpYyBsZWZ0OiBFeHByO1xuICAgIHB1YmxpYyBvcGVyYXRvcjogVG9rZW47XG4gICAgcHVibGljIHJpZ2h0OiBFeHByO1xuXG4gICAgY29uc3RydWN0b3IobGVmdDogRXhwciwgb3BlcmF0b3I6IFRva2VuLCByaWdodDogRXhwciwgbGluZTogbnVtYmVyKSB7XG4gICAgICAgIHN1cGVyKCk7XG4gICAgICAgIHRoaXMubGVmdCA9IGxlZnQ7XG4gICAgICAgIHRoaXMub3BlcmF0b3IgPSBvcGVyYXRvcjtcbiAgICAgICAgdGhpcy5yaWdodCA9IHJpZ2h0O1xuICAgICAgICB0aGlzLmxpbmUgPSBsaW5lO1xuICAgIH1cblxuICBwdWJsaWMgYWNjZXB0PFI+KHZpc2l0b3I6IEV4cHJWaXNpdG9yPFI+KTogUiB7XG4gICAgICByZXR1cm4gdmlzaXRvci52aXNpdExvZ2ljYWxFeHByKHRoaXMpO1xuICB9XG5cbiAgcHVibGljIHRvU3RyaW5nKCk6IHN0cmluZyB7XG4gICAgICByZXR1cm4gJ0V4cHIuTG9naWNhbCc7XG4gIH1cbn1cblxuZXhwb3J0IGNsYXNzIExpc3QgZXh0ZW5kcyBFeHByIHtcbiAgICBwdWJsaWMgdmFsdWU6IEV4cHJbXTtcblxuICAgIGNvbnN0cnVjdG9yKHZhbHVlOiBFeHByW10sIGxpbmU6IG51bWJlcikge1xuICAgICAgICBzdXBlcigpO1xuICAgICAgICB0aGlzLnZhbHVlID0gdmFsdWU7XG4gICAgICAgIHRoaXMubGluZSA9IGxpbmU7XG4gICAgfVxuXG4gIHB1YmxpYyBhY2NlcHQ8Uj4odmlzaXRvcjogRXhwclZpc2l0b3I8Uj4pOiBSIHtcbiAgICAgIHJldHVybiB2aXNpdG9yLnZpc2l0TGlzdEV4cHIodGhpcyk7XG4gIH1cblxuICBwdWJsaWMgdG9TdHJpbmcoKTogc3RyaW5nIHtcbiAgICAgIHJldHVybiAnRXhwci5MaXN0JztcbiAgfVxufVxuXG5leHBvcnQgY2xhc3MgTGl0ZXJhbCBleHRlbmRzIEV4cHIge1xuICAgIHB1YmxpYyB2YWx1ZTogYW55O1xuXG4gICAgY29uc3RydWN0b3IodmFsdWU6IGFueSwgbGluZTogbnVtYmVyKSB7XG4gICAgICAgIHN1cGVyKCk7XG4gICAgICAgIHRoaXMudmFsdWUgPSB2YWx1ZTtcbiAgICAgICAgdGhpcy5saW5lID0gbGluZTtcbiAgICB9XG5cbiAgcHVibGljIGFjY2VwdDxSPih2aXNpdG9yOiBFeHByVmlzaXRvcjxSPik6IFIge1xuICAgICAgcmV0dXJuIHZpc2l0b3IudmlzaXRMaXRlcmFsRXhwcih0aGlzKTtcbiAgfVxuXG4gIHB1YmxpYyB0b1N0cmluZygpOiBzdHJpbmcge1xuICAgICAgcmV0dXJuICdFeHByLkxpdGVyYWwnO1xuICB9XG59XG5cbmV4cG9ydCBjbGFzcyBOZXcgZXh0ZW5kcyBFeHByIHtcbiAgICBwdWJsaWMgY2xheno6IEV4cHI7XG4gICAgcHVibGljIGFyZ3M6IEV4cHJbXTtcblxuICAgIGNvbnN0cnVjdG9yKGNsYXp6OiBFeHByLCBhcmdzOiBFeHByW10sIGxpbmU6IG51bWJlcikge1xuICAgICAgICBzdXBlcigpO1xuICAgICAgICB0aGlzLmNsYXp6ID0gY2xheno7XG4gICAgICAgIHRoaXMuYXJncyA9IGFyZ3M7XG4gICAgICAgIHRoaXMubGluZSA9IGxpbmU7XG4gICAgfVxuXG4gIHB1YmxpYyBhY2NlcHQ8Uj4odmlzaXRvcjogRXhwclZpc2l0b3I8Uj4pOiBSIHtcbiAgICAgIHJldHVybiB2aXNpdG9yLnZpc2l0TmV3RXhwcih0aGlzKTtcbiAgfVxuXG4gIHB1YmxpYyB0b1N0cmluZygpOiBzdHJpbmcge1xuICAgICAgcmV0dXJuICdFeHByLk5ldyc7XG4gIH1cbn1cblxuZXhwb3J0IGNsYXNzIE51bGxDb2FsZXNjaW5nIGV4dGVuZHMgRXhwciB7XG4gICAgcHVibGljIGxlZnQ6IEV4cHI7XG4gICAgcHVibGljIHJpZ2h0OiBFeHByO1xuXG4gICAgY29uc3RydWN0b3IobGVmdDogRXhwciwgcmlnaHQ6IEV4cHIsIGxpbmU6IG51bWJlcikge1xuICAgICAgICBzdXBlcigpO1xuICAgICAgICB0aGlzLmxlZnQgPSBsZWZ0O1xuICAgICAgICB0aGlzLnJpZ2h0ID0gcmlnaHQ7XG4gICAgICAgIHRoaXMubGluZSA9IGxpbmU7XG4gICAgfVxuXG4gIHB1YmxpYyBhY2NlcHQ8Uj4odmlzaXRvcjogRXhwclZpc2l0b3I8Uj4pOiBSIHtcbiAgICAgIHJldHVybiB2aXNpdG9yLnZpc2l0TnVsbENvYWxlc2NpbmdFeHByKHRoaXMpO1xuICB9XG5cbiAgcHVibGljIHRvU3RyaW5nKCk6IHN0cmluZyB7XG4gICAgICByZXR1cm4gJ0V4cHIuTnVsbENvYWxlc2NpbmcnO1xuICB9XG59XG5cbmV4cG9ydCBjbGFzcyBQb3N0Zml4IGV4dGVuZHMgRXhwciB7XG4gICAgcHVibGljIGVudGl0eTogRXhwcjtcbiAgICBwdWJsaWMgaW5jcmVtZW50OiBudW1iZXI7XG5cbiAgICBjb25zdHJ1Y3RvcihlbnRpdHk6IEV4cHIsIGluY3JlbWVudDogbnVtYmVyLCBsaW5lOiBudW1iZXIpIHtcbiAgICAgICAgc3VwZXIoKTtcbiAgICAgICAgdGhpcy5lbnRpdHkgPSBlbnRpdHk7XG4gICAgICAgIHRoaXMuaW5jcmVtZW50ID0gaW5jcmVtZW50O1xuICAgICAgICB0aGlzLmxpbmUgPSBsaW5lO1xuICAgIH1cblxuICBwdWJsaWMgYWNjZXB0PFI+KHZpc2l0b3I6IEV4cHJWaXNpdG9yPFI+KTogUiB7XG4gICAgICByZXR1cm4gdmlzaXRvci52aXNpdFBvc3RmaXhFeHByKHRoaXMpO1xuICB9XG5cbiAgcHVibGljIHRvU3RyaW5nKCk6IHN0cmluZyB7XG4gICAgICByZXR1cm4gJ0V4cHIuUG9zdGZpeCc7XG4gIH1cbn1cblxuZXhwb3J0IGNsYXNzIFNldCBleHRlbmRzIEV4cHIge1xuICAgIHB1YmxpYyBlbnRpdHk6IEV4cHI7XG4gICAgcHVibGljIGtleTogRXhwcjtcbiAgICBwdWJsaWMgdmFsdWU6IEV4cHI7XG5cbiAgICBjb25zdHJ1Y3RvcihlbnRpdHk6IEV4cHIsIGtleTogRXhwciwgdmFsdWU6IEV4cHIsIGxpbmU6IG51bWJlcikge1xuICAgICAgICBzdXBlcigpO1xuICAgICAgICB0aGlzLmVudGl0eSA9IGVudGl0eTtcbiAgICAgICAgdGhpcy5rZXkgPSBrZXk7XG4gICAgICAgIHRoaXMudmFsdWUgPSB2YWx1ZTtcbiAgICAgICAgdGhpcy5saW5lID0gbGluZTtcbiAgICB9XG5cbiAgcHVibGljIGFjY2VwdDxSPih2aXNpdG9yOiBFeHByVmlzaXRvcjxSPik6IFIge1xuICAgICAgcmV0dXJuIHZpc2l0b3IudmlzaXRTZXRFeHByKHRoaXMpO1xuICB9XG5cbiAgcHVibGljIHRvU3RyaW5nKCk6IHN0cmluZyB7XG4gICAgICByZXR1cm4gJ0V4cHIuU2V0JztcbiAgfVxufVxuXG5leHBvcnQgY2xhc3MgUGlwZWxpbmUgZXh0ZW5kcyBFeHByIHtcbiAgICBwdWJsaWMgbGVmdDogRXhwcjtcbiAgICBwdWJsaWMgcmlnaHQ6IEV4cHI7XG5cbiAgICBjb25zdHJ1Y3RvcihsZWZ0OiBFeHByLCByaWdodDogRXhwciwgbGluZTogbnVtYmVyKSB7XG4gICAgICAgIHN1cGVyKCk7XG4gICAgICAgIHRoaXMubGVmdCA9IGxlZnQ7XG4gICAgICAgIHRoaXMucmlnaHQgPSByaWdodDtcbiAgICAgICAgdGhpcy5saW5lID0gbGluZTtcbiAgICB9XG5cbiAgcHVibGljIGFjY2VwdDxSPih2aXNpdG9yOiBFeHByVmlzaXRvcjxSPik6IFIge1xuICAgICAgcmV0dXJuIHZpc2l0b3IudmlzaXRQaXBlbGluZUV4cHIodGhpcyk7XG4gIH1cblxuICBwdWJsaWMgdG9TdHJpbmcoKTogc3RyaW5nIHtcbiAgICAgIHJldHVybiAnRXhwci5QaXBlbGluZSc7XG4gIH1cbn1cblxuZXhwb3J0IGNsYXNzIFNwcmVhZCBleHRlbmRzIEV4cHIge1xuICAgIHB1YmxpYyB2YWx1ZTogRXhwcjtcblxuICAgIGNvbnN0cnVjdG9yKHZhbHVlOiBFeHByLCBsaW5lOiBudW1iZXIpIHtcbiAgICAgICAgc3VwZXIoKTtcbiAgICAgICAgdGhpcy52YWx1ZSA9IHZhbHVlO1xuICAgICAgICB0aGlzLmxpbmUgPSBsaW5lO1xuICAgIH1cblxuICBwdWJsaWMgYWNjZXB0PFI+KHZpc2l0b3I6IEV4cHJWaXNpdG9yPFI+KTogUiB7XG4gICAgICByZXR1cm4gdmlzaXRvci52aXNpdFNwcmVhZEV4cHIodGhpcyk7XG4gIH1cblxuICBwdWJsaWMgdG9TdHJpbmcoKTogc3RyaW5nIHtcbiAgICAgIHJldHVybiAnRXhwci5TcHJlYWQnO1xuICB9XG59XG5cbmV4cG9ydCBjbGFzcyBUZW1wbGF0ZSBleHRlbmRzIEV4cHIge1xuICAgIHB1YmxpYyB2YWx1ZTogc3RyaW5nO1xuXG4gICAgY29uc3RydWN0b3IodmFsdWU6IHN0cmluZywgbGluZTogbnVtYmVyKSB7XG4gICAgICAgIHN1cGVyKCk7XG4gICAgICAgIHRoaXMudmFsdWUgPSB2YWx1ZTtcbiAgICAgICAgdGhpcy5saW5lID0gbGluZTtcbiAgICB9XG5cbiAgcHVibGljIGFjY2VwdDxSPih2aXNpdG9yOiBFeHByVmlzaXRvcjxSPik6IFIge1xuICAgICAgcmV0dXJuIHZpc2l0b3IudmlzaXRUZW1wbGF0ZUV4cHIodGhpcyk7XG4gIH1cblxuICBwdWJsaWMgdG9TdHJpbmcoKTogc3RyaW5nIHtcbiAgICAgIHJldHVybiAnRXhwci5UZW1wbGF0ZSc7XG4gIH1cbn1cblxuZXhwb3J0IGNsYXNzIFRlcm5hcnkgZXh0ZW5kcyBFeHByIHtcbiAgICBwdWJsaWMgY29uZGl0aW9uOiBFeHByO1xuICAgIHB1YmxpYyB0aGVuRXhwcjogRXhwcjtcbiAgICBwdWJsaWMgZWxzZUV4cHI6IEV4cHI7XG5cbiAgICBjb25zdHJ1Y3Rvcihjb25kaXRpb246IEV4cHIsIHRoZW5FeHByOiBFeHByLCBlbHNlRXhwcjogRXhwciwgbGluZTogbnVtYmVyKSB7XG4gICAgICAgIHN1cGVyKCk7XG4gICAgICAgIHRoaXMuY29uZGl0aW9uID0gY29uZGl0aW9uO1xuICAgICAgICB0aGlzLnRoZW5FeHByID0gdGhlbkV4cHI7XG4gICAgICAgIHRoaXMuZWxzZUV4cHIgPSBlbHNlRXhwcjtcbiAgICAgICAgdGhpcy5saW5lID0gbGluZTtcbiAgICB9XG5cbiAgcHVibGljIGFjY2VwdDxSPih2aXNpdG9yOiBFeHByVmlzaXRvcjxSPik6IFIge1xuICAgICAgcmV0dXJuIHZpc2l0b3IudmlzaXRUZXJuYXJ5RXhwcih0aGlzKTtcbiAgfVxuXG4gIHB1YmxpYyB0b1N0cmluZygpOiBzdHJpbmcge1xuICAgICAgcmV0dXJuICdFeHByLlRlcm5hcnknO1xuICB9XG59XG5cbmV4cG9ydCBjbGFzcyBUeXBlb2YgZXh0ZW5kcyBFeHByIHtcbiAgICBwdWJsaWMgdmFsdWU6IEV4cHI7XG5cbiAgICBjb25zdHJ1Y3Rvcih2YWx1ZTogRXhwciwgbGluZTogbnVtYmVyKSB7XG4gICAgICAgIHN1cGVyKCk7XG4gICAgICAgIHRoaXMudmFsdWUgPSB2YWx1ZTtcbiAgICAgICAgdGhpcy5saW5lID0gbGluZTtcbiAgICB9XG5cbiAgcHVibGljIGFjY2VwdDxSPih2aXNpdG9yOiBFeHByVmlzaXRvcjxSPik6IFIge1xuICAgICAgcmV0dXJuIHZpc2l0b3IudmlzaXRUeXBlb2ZFeHByKHRoaXMpO1xuICB9XG5cbiAgcHVibGljIHRvU3RyaW5nKCk6IHN0cmluZyB7XG4gICAgICByZXR1cm4gJ0V4cHIuVHlwZW9mJztcbiAgfVxufVxuXG5leHBvcnQgY2xhc3MgVW5hcnkgZXh0ZW5kcyBFeHByIHtcbiAgICBwdWJsaWMgb3BlcmF0b3I6IFRva2VuO1xuICAgIHB1YmxpYyByaWdodDogRXhwcjtcblxuICAgIGNvbnN0cnVjdG9yKG9wZXJhdG9yOiBUb2tlbiwgcmlnaHQ6IEV4cHIsIGxpbmU6IG51bWJlcikge1xuICAgICAgICBzdXBlcigpO1xuICAgICAgICB0aGlzLm9wZXJhdG9yID0gb3BlcmF0b3I7XG4gICAgICAgIHRoaXMucmlnaHQgPSByaWdodDtcbiAgICAgICAgdGhpcy5saW5lID0gbGluZTtcbiAgICB9XG5cbiAgcHVibGljIGFjY2VwdDxSPih2aXNpdG9yOiBFeHByVmlzaXRvcjxSPik6IFIge1xuICAgICAgcmV0dXJuIHZpc2l0b3IudmlzaXRVbmFyeUV4cHIodGhpcyk7XG4gIH1cblxuICBwdWJsaWMgdG9TdHJpbmcoKTogc3RyaW5nIHtcbiAgICAgIHJldHVybiAnRXhwci5VbmFyeSc7XG4gIH1cbn1cblxuZXhwb3J0IGNsYXNzIFZhcmlhYmxlIGV4dGVuZHMgRXhwciB7XG4gICAgcHVibGljIG5hbWU6IFRva2VuO1xuXG4gICAgY29uc3RydWN0b3IobmFtZTogVG9rZW4sIGxpbmU6IG51bWJlcikge1xuICAgICAgICBzdXBlcigpO1xuICAgICAgICB0aGlzLm5hbWUgPSBuYW1lO1xuICAgICAgICB0aGlzLmxpbmUgPSBsaW5lO1xuICAgIH1cblxuICBwdWJsaWMgYWNjZXB0PFI+KHZpc2l0b3I6IEV4cHJWaXNpdG9yPFI+KTogUiB7XG4gICAgICByZXR1cm4gdmlzaXRvci52aXNpdFZhcmlhYmxlRXhwcih0aGlzKTtcbiAgfVxuXG4gIHB1YmxpYyB0b1N0cmluZygpOiBzdHJpbmcge1xuICAgICAgcmV0dXJuICdFeHByLlZhcmlhYmxlJztcbiAgfVxufVxuXG5leHBvcnQgY2xhc3MgVm9pZCBleHRlbmRzIEV4cHIge1xuICAgIHB1YmxpYyB2YWx1ZTogRXhwcjtcblxuICAgIGNvbnN0cnVjdG9yKHZhbHVlOiBFeHByLCBsaW5lOiBudW1iZXIpIHtcbiAgICAgICAgc3VwZXIoKTtcbiAgICAgICAgdGhpcy52YWx1ZSA9IHZhbHVlO1xuICAgICAgICB0aGlzLmxpbmUgPSBsaW5lO1xuICAgIH1cblxuICBwdWJsaWMgYWNjZXB0PFI+KHZpc2l0b3I6IEV4cHJWaXNpdG9yPFI+KTogUiB7XG4gICAgICByZXR1cm4gdmlzaXRvci52aXNpdFZvaWRFeHByKHRoaXMpO1xuICB9XG5cbiAgcHVibGljIHRvU3RyaW5nKCk6IHN0cmluZyB7XG4gICAgICByZXR1cm4gJ0V4cHIuVm9pZCc7XG4gIH1cbn1cblxuIiwiLy8gT3JkZXIgZGVmaW5lcyB0aGUgbnVtZXJpYyBJRHMgZXhwb3NlZCBieSBTY2FubmVyLiBLZWVwIGtleXdvcmRzIGxhc3QuXG5jb25zdCBuYW1lcyA9IFtcbiAgLy8gUGFyc2VyIFRva2Vuc1xuICBcIkVvZlwiLFxuICBcIlBhbmljXCIsXG5cbiAgLy8gU2luZ2xlIENoYXJhY3RlciBUb2tlbnNcbiAgXCJBbXBlcnNhbmRcIixcbiAgXCJBdFNpZ25cIixcbiAgXCJDYXJldFwiLFxuICBcIkNvbW1hXCIsXG4gIFwiRG9sbGFyXCIsXG4gIFwiRG90XCIsXG4gIFwiSGFzaFwiLFxuICBcIkxlZnRCcmFjZVwiLFxuICBcIkxlZnRCcmFja2V0XCIsXG4gIFwiTGVmdFBhcmVuXCIsXG4gIFwiUGVyY2VudFwiLFxuICBcIlBpcGVcIixcbiAgXCJSaWdodEJyYWNlXCIsXG4gIFwiUmlnaHRCcmFja2V0XCIsXG4gIFwiUmlnaHRQYXJlblwiLFxuICBcIlNlbWljb2xvblwiLFxuICBcIlNsYXNoXCIsXG4gIFwiU3RhclwiLFxuXG4gIC8vIE9uZSBPciBUd28gQ2hhcmFjdGVyIFRva2Vuc1xuICBcIkFycm93XCIsXG4gIFwiQmFuZ1wiLFxuICBcIkJhbmdFcXVhbFwiLFxuICBcIkJhbmdFcXVhbEVxdWFsXCIsXG4gIFwiQ29sb25cIixcbiAgXCJFcXVhbFwiLFxuICBcIkVxdWFsRXF1YWxcIixcbiAgXCJFcXVhbEVxdWFsRXF1YWxcIixcbiAgXCJHcmVhdGVyXCIsXG4gIFwiR3JlYXRlckVxdWFsXCIsXG4gIFwiTGVzc1wiLFxuICBcIkxlc3NFcXVhbFwiLFxuICBcIk1pbnVzXCIsXG4gIFwiTWludXNFcXVhbFwiLFxuICBcIk1pbnVzTWludXNcIixcbiAgXCJQZXJjZW50RXF1YWxcIixcbiAgXCJQbHVzXCIsXG4gIFwiUGx1c0VxdWFsXCIsXG4gIFwiUGx1c1BsdXNcIixcbiAgXCJRdWVzdGlvblwiLFxuICBcIlF1ZXN0aW9uRG90XCIsXG4gIFwiUXVlc3Rpb25RdWVzdGlvblwiLFxuICBcIlNsYXNoRXF1YWxcIixcbiAgXCJTdGFyRXF1YWxcIixcbiAgXCJEb3REb3RcIixcbiAgXCJEb3REb3REb3RcIixcbiAgXCJMZXNzRXF1YWxHcmVhdGVyXCIsXG5cbiAgLy8gTGl0ZXJhbHNcbiAgXCJJZGVudGlmaWVyXCIsXG4gIFwiVGVtcGxhdGVcIixcbiAgXCJTdHJpbmdcIixcbiAgXCJOdW1iZXJcIixcblxuICAvLyBPbmUgT3IgVHdvIENoYXJhY3RlciBUb2tlbnMgKGJpdHdpc2Ugc2hpZnRzKVxuICBcIkxlZnRTaGlmdFwiLFxuICBcIlJpZ2h0U2hpZnRcIixcbiAgXCJQaXBlbGluZVwiLFxuICBcIlRpbGRlXCIsXG5cbiAgLy8gS2V5d29yZHNcbiAgXCJBbmRcIixcbiAgXCJDb25zdFwiLFxuICBcIkRlYnVnXCIsXG4gIFwiRmFsc2VcIixcbiAgXCJJblwiLFxuICBcIkluc3RhbmNlb2ZcIixcbiAgXCJOZXdcIixcbiAgXCJOdWxsXCIsXG4gIFwiVW5kZWZpbmVkXCIsXG4gIFwiT2ZcIixcbiAgXCJPclwiLFxuICBcIlRydWVcIixcbiAgXCJUeXBlb2ZcIixcbiAgXCJWb2lkXCIsXG4gIFwiV2l0aFwiLFxuXSBhcyBjb25zdDtcblxudHlwZSBJbmRleCA9IEV4dHJhY3Q8a2V5b2YgdHlwZW9mIG5hbWVzLCBgJHtudW1iZXJ9YD47XG50eXBlIFRva2VuSWRzID0ge1xuICBbSSBpbiBJbmRleCBhcyB0eXBlb2YgbmFtZXNbSV1dOiBJIGV4dGVuZHMgYCR7aW5mZXIgTiBleHRlbmRzIG51bWJlcn1gID8gTiA6IG5ldmVyO1xufTtcbmV4cG9ydCB0eXBlIFRva2VuTmFtZSA9IGtleW9mIFRva2VuSWRzO1xuZXhwb3J0IHR5cGUgVG9rZW5UeXBlID0gVG9rZW5JZHNbVG9rZW5OYW1lXTtcblxuLy8gS2VlcCBib3RoIGVudW0gbG9va3VwcyB3aXRob3V0IGVtaXR0aW5nIGEgc2VwYXJhdGUgYXNzaWdubWVudCBwZXIgdG9rZW4uXG5mdW5jdGlvbiB0b2tlblRhYmxlKCkge1xuICBjb25zdCB0YWJsZTogUmVjb3JkPHN0cmluZywgc3RyaW5nIHwgbnVtYmVyPiA9IHt9O1xuICBuYW1lcy5mb3JFYWNoKChuYW1lLCBpKSA9PiB7XG4gICAgdGFibGVbbmFtZV0gPSBpO1xuICAgIHRhYmxlW2ldID0gbmFtZTtcbiAgfSk7XG4gIHJldHVybiB0YWJsZSBhcyBUb2tlbklkcyAmIFJlY29yZDxudW1iZXIsIFRva2VuTmFtZT47XG59XG5leHBvcnQgY29uc3QgVG9rZW5UeXBlID0gLyogQF9fUFVSRV9fICovIHRva2VuVGFibGUoKTtcblxuZXhwb3J0IGNsYXNzIFRva2VuIHtcbiAgcHVibGljIG5hbWU6IHN0cmluZztcbiAgcHVibGljIGxpbmU6IG51bWJlcjtcbiAgcHVibGljIGNvbDogbnVtYmVyO1xuICBwdWJsaWMgdHlwZTogVG9rZW5UeXBlO1xuICBwdWJsaWMgbGl0ZXJhbDogYW55O1xuICBwdWJsaWMgbGV4ZW1lOiBzdHJpbmc7XG5cbiAgY29uc3RydWN0b3IoXG4gICAgdHlwZTogVG9rZW5UeXBlLFxuICAgIGxleGVtZTogc3RyaW5nLFxuICAgIGxpdGVyYWw6IGFueSxcbiAgICBsaW5lOiBudW1iZXIsXG4gICAgY29sOiBudW1iZXJcbiAgKSB7XG4gICAgdGhpcy5uYW1lID0gVG9rZW5UeXBlW3R5cGVdO1xuICAgIHRoaXMudHlwZSA9IHR5cGU7XG4gICAgdGhpcy5sZXhlbWUgPSBsZXhlbWU7XG4gICAgdGhpcy5saXRlcmFsID0gbGl0ZXJhbDtcbiAgICB0aGlzLmxpbmUgPSBsaW5lO1xuICAgIHRoaXMuY29sID0gY29sO1xuICB9XG5cbiAgcHVibGljIHRvU3RyaW5nKCkge1xuICAgIHJldHVybiBgWygke3RoaXMubGluZX0pOlwiJHt0aGlzLmxleGVtZX1cIl1gO1xuICB9XG59XG5cbmV4cG9ydCBjb25zdCBXaGl0ZVNwYWNlcyA9IFtcIiBcIiwgXCJcXG5cIiwgXCJcXHRcIiwgXCJcXHJcIl0gYXMgY29uc3Q7XG5cbmV4cG9ydCBjb25zdCBTZWxmQ2xvc2luZ1RhZ3MgPSBbXG4gIFwiYXJlYVwiLFxuICBcImJhc2VcIixcbiAgXCJiclwiLFxuICBcImNvbFwiLFxuICBcImVtYmVkXCIsXG4gIFwiaHJcIixcbiAgXCJpbWdcIixcbiAgXCJpbnB1dFwiLFxuICBcImxpbmtcIixcbiAgXCJtZXRhXCIsXG4gIFwicGFyYW1cIixcbiAgXCJzb3VyY2VcIixcbiAgXCJ0cmFja1wiLFxuICBcIndiclwiLFxuXTtcbiIsImltcG9ydCAqIGFzIEtFcnJvckNvZGUgZnJvbSBcIi4vdHlwZXMvY29kZXNcIjtcbmltcG9ydCB7IEthc3BlckVycm9yLCBLRXJyb3JDb2RlVHlwZSB9IGZyb20gXCIuL3R5cGVzL2Vycm9yXCI7XG5pbXBvcnQgKiBhcyBFeHByIGZyb20gXCIuL3R5cGVzL2V4cHJlc3Npb25zXCI7XG5pbXBvcnQgeyBUb2tlbiwgVG9rZW5UeXBlIH0gZnJvbSBcIi4vdHlwZXMvdG9rZW5cIjtcblxuZnVuY3Rpb24gb3BlcmF0b3JSYW5rcygpIHtcbiAgLy8gTGVmdC1hc3NvY2lhdGl2ZSBvcGVyYXRvcnMsIGZyb20gd2Vha2VzdCB0byBzdHJvbmdlc3QgYmluZGluZy5cbiAgY29uc3QgcmFua3M6IG51bWJlcltdID0gW107XG4gIFtcbiAgICBbVG9rZW5UeXBlLk9yXSxcbiAgICBbVG9rZW5UeXBlLkFuZF0sXG4gICAgW1Rva2VuVHlwZS5QaXBlXSxcbiAgICBbVG9rZW5UeXBlLkNhcmV0XSxcbiAgICBbVG9rZW5UeXBlLkVxdWFsRXF1YWwsIFRva2VuVHlwZS5FcXVhbEVxdWFsRXF1YWwsIFRva2VuVHlwZS5CYW5nRXF1YWwsIFRva2VuVHlwZS5CYW5nRXF1YWxFcXVhbF0sXG4gICAgW1Rva2VuVHlwZS5MZXNzLCBUb2tlblR5cGUuTGVzc0VxdWFsLCBUb2tlblR5cGUuR3JlYXRlciwgVG9rZW5UeXBlLkdyZWF0ZXJFcXVhbCwgVG9rZW5UeXBlLkluc3RhbmNlb2YsIFRva2VuVHlwZS5Jbl0sXG4gICAgW1Rva2VuVHlwZS5MZWZ0U2hpZnQsIFRva2VuVHlwZS5SaWdodFNoaWZ0XSxcbiAgICBbVG9rZW5UeXBlLlBsdXMsIFRva2VuVHlwZS5NaW51c10sXG4gICAgW1Rva2VuVHlwZS5TdGFyLCBUb2tlblR5cGUuU2xhc2gsIFRva2VuVHlwZS5QZXJjZW50XSxcbiAgXS5mb3JFYWNoKChncm91cCwgaW5kZXgpID0+IHtcbiAgICBmb3IgKGNvbnN0IHR5cGUgb2YgZ3JvdXApIHJhbmtzW3R5cGVdID0gaW5kZXggKyAxO1xuICB9KTtcbiAgcmV0dXJuIHJhbmtzO1xufVxuY29uc3QgcHJlY2VkZW5jZSA9IC8qIEBfX1BVUkVfXyAqLyBvcGVyYXRvclJhbmtzKCk7XG5cbmV4cG9ydCBjbGFzcyBFeHByZXNzaW9uUGFyc2VyIHtcbiAgcHJpdmF0ZSBjdXJyZW50OiBudW1iZXI7XG4gIHByaXZhdGUgdG9rZW5zOiBUb2tlbltdO1xuICBwcml2YXRlIHNvdXJjZTogc3RyaW5nO1xuXG4gIHB1YmxpYyBwYXJzZSh0b2tlbnM6IFRva2VuW10sIHNvdXJjZSA9IFwiXCIpOiBFeHByLkV4cHJbXSB7XG4gICAgdGhpcy5jdXJyZW50ID0gMDtcbiAgICB0aGlzLnRva2VucyA9IHRva2VucztcbiAgICB0aGlzLnNvdXJjZSA9IHNvdXJjZTtcbiAgICBjb25zdCBleHByZXNzaW9uczogRXhwci5FeHByW10gPSBbXTtcbiAgICB3aGlsZSAoIXRoaXMuZW9mKCkpIHtcbiAgICAgIGV4cHJlc3Npb25zLnB1c2godGhpcy5leHByZXNzaW9uKCkpO1xuICAgIH1cbiAgICByZXR1cm4gZXhwcmVzc2lvbnM7XG4gIH1cblxuICBwcml2YXRlIG1hdGNoKC4uLnR5cGVzOiBUb2tlblR5cGVbXSk6IFRva2VuIHwgdW5kZWZpbmVkIHtcbiAgICBmb3IgKGNvbnN0IHR5cGUgb2YgdHlwZXMpIHtcbiAgICAgIGlmICh0aGlzLmNoZWNrKHR5cGUpKSByZXR1cm4gdGhpcy5hZHZhbmNlKCk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBhZHZhbmNlKCk6IFRva2VuIHtcbiAgICBjb25zdCB0b2tlbiA9IHRoaXMucGVlaygpO1xuICAgIGlmICh0b2tlbi50eXBlICE9PSBUb2tlblR5cGUuRW9mKSB0aGlzLmN1cnJlbnQrKztcbiAgICByZXR1cm4gdG9rZW47XG4gIH1cblxuICBwcml2YXRlIHBlZWsoKTogVG9rZW4ge1xuICAgIHJldHVybiB0aGlzLnRva2Vuc1t0aGlzLmN1cnJlbnRdO1xuICB9XG5cbiAgcHJpdmF0ZSBwcmV2aW91cygpOiBUb2tlbiB7XG4gICAgcmV0dXJuIHRoaXMudG9rZW5zW3RoaXMuY3VycmVudCAtIDFdO1xuICB9XG5cbiAgcHJpdmF0ZSBjaGVjayh0eXBlOiBUb2tlblR5cGUpOiBib29sZWFuIHtcbiAgICByZXR1cm4gdGhpcy5wZWVrKCkudHlwZSA9PT0gdHlwZTtcbiAgfVxuXG4gIHByaXZhdGUgZW9mKCk6IGJvb2xlYW4ge1xuICAgIHJldHVybiB0aGlzLmNoZWNrKFRva2VuVHlwZS5Fb2YpO1xuICB9XG5cbiAgcHJpdmF0ZSBjb25zdW1lKHR5cGU6IFRva2VuVHlwZSwgbWVzc2FnZTogc3RyaW5nKTogVG9rZW4ge1xuICAgIGlmICh0aGlzLmNoZWNrKHR5cGUpKSB7XG4gICAgICByZXR1cm4gdGhpcy5hZHZhbmNlKCk7XG4gICAgfVxuXG4gICAgcmV0dXJuIHRoaXMuZXJyb3IoXG4gICAgICBLRXJyb3JDb2RlLlVORVhQRUNURURfVE9LRU4sXG4gICAgICB0aGlzLnBlZWsoKSxcbiAgICAgIHsgbWVzc2FnZTogbWVzc2FnZSwgdG9rZW46IHRoaXMucGVlaygpLmxleGVtZSB9XG4gICAgKTtcbiAgfVxuXG4gIHByaXZhdGUgZXJyb3IoY29kZTogS0Vycm9yQ29kZVR5cGUsIHRva2VuOiBUb2tlbiwgYXJnczogYW55ID0ge30pOiBhbnkge1xuICAgIHRocm93IG5ldyBLYXNwZXJFcnJvcihjb2RlLCBhcmdzLCB7IGxpbmU6IHRva2VuLmxpbmUsIGNvbDogdG9rZW4uY29sLCBzb3VyY2U6IHRoaXMuc291cmNlIH0pO1xuICB9XG5cbiAgcHVibGljIGZvcmVhY2godG9rZW5zOiBUb2tlbltdLCBzb3VyY2UgPSBcIlwiKTogRXhwci5FeHByIHtcbiAgICB0aGlzLnNvdXJjZSA9IHNvdXJjZTtcbiAgICB0aGlzLmN1cnJlbnQgPSAwO1xuICAgIHRoaXMudG9rZW5zID0gdG9rZW5zO1xuXG4gICAgY29uc3QgbmFtZSA9IHRoaXMuY29uc3VtZShUb2tlblR5cGUuSWRlbnRpZmllciwgXCJFeHBlY3RlZCBhbiBAZWFjaCB2YXJpYWJsZVwiKTtcbiAgICBjb25zdCBrZXkgPSB0aGlzLm1hdGNoKFRva2VuVHlwZS5XaXRoKVxuICAgICAgPyB0aGlzLmNvbnN1bWUoVG9rZW5UeXBlLklkZW50aWZpZXIsICdFeHBlY3RlZCBhIG5hbWUgYWZ0ZXIgXCJ3aXRoXCInKSA6IG51bGw7XG4gICAgdGhpcy5jb25zdW1lKFRva2VuVHlwZS5PZiwgJ0V4cGVjdGVkIFwib2ZcIiBpbiBAZWFjaCcpO1xuICAgIGNvbnN0IGl0ZXJhYmxlID0gdGhpcy5leHByZXNzaW9uKCk7XG4gICAgdGhpcy5jb25zdW1lKFRva2VuVHlwZS5Fb2YsIFwiRXhwZWN0ZWQgZW5kIG9mIEBlYWNoXCIpO1xuXG4gICAgcmV0dXJuIG5ldyBFeHByLkVhY2gobmFtZSwga2V5LCBpdGVyYWJsZSwgbmFtZS5saW5lKTtcbiAgfVxuXG4gIHByaXZhdGUgZXhwcmVzc2lvbigpOiBFeHByLkV4cHIge1xuICAgIGNvbnN0IGV4cHJlc3Npb24gPSB0aGlzLmFzc2lnbm1lbnQoKTtcbiAgICB3aGlsZSAodGhpcy5tYXRjaChUb2tlblR5cGUuU2VtaWNvbG9uKSkgeyAvKiBza2lwIHNlcGFyYXRvcnMgKi8gfVxuICAgIHJldHVybiBleHByZXNzaW9uO1xuICB9XG5cbiAgcHJpdmF0ZSBhc3NpZ25tZW50KCk6IEV4cHIuRXhwciB7XG4gICAgY29uc3QgZXhwcjogRXhwci5FeHByID0gdGhpcy5waXBlbGluZSgpO1xuICAgIGNvbnN0IG9wZXJhdG9yID0gdGhpcy5tYXRjaChcbiAgICAgIFRva2VuVHlwZS5FcXVhbCxcbiAgICAgIFRva2VuVHlwZS5QbHVzRXF1YWwsXG4gICAgICBUb2tlblR5cGUuTWludXNFcXVhbCxcbiAgICAgIFRva2VuVHlwZS5TdGFyRXF1YWwsXG4gICAgICBUb2tlblR5cGUuU2xhc2hFcXVhbCxcbiAgICAgIFRva2VuVHlwZS5QZXJjZW50RXF1YWxcbiAgICApO1xuICAgIGlmIChvcGVyYXRvcikge1xuICAgICAgY29uc3QgcmlnaHQgPSB0aGlzLmFzc2lnbm1lbnQoKTtcbiAgICAgIC8vIEtlZXAgdGhlIG9yaWdpbmFsIHRhcmdldCBpbiB0aGUgY29tcG91bmQgb3BlcmF0aW9uLiBUaGUgaW50ZXJwcmV0ZXJcbiAgICAgIC8vIGNhbiB0aGVuIHJldXNlIGl0cyByZXNvbHZlZCByZWNlaXZlciBhbmQgaW5kZXggZm9yIHRoZSB3cml0ZS5cbiAgICAgIGNvbnN0IHZhbHVlID0gb3BlcmF0b3IudHlwZSA9PT0gVG9rZW5UeXBlLkVxdWFsXG4gICAgICAgID8gcmlnaHQgOiBuZXcgRXhwci5CaW5hcnkoZXhwciwgb3BlcmF0b3IsIHJpZ2h0LCBvcGVyYXRvci5saW5lKTtcbiAgICAgIGlmIChleHByIGluc3RhbmNlb2YgRXhwci5WYXJpYWJsZSkgcmV0dXJuIG5ldyBFeHByLkFzc2lnbihleHByLm5hbWUsIHZhbHVlLCBleHByLmxpbmUpO1xuICAgICAgaWYgKGV4cHIgaW5zdGFuY2VvZiBFeHByLkdldCkgcmV0dXJuIG5ldyBFeHByLlNldChleHByLmVudGl0eSwgZXhwci5rZXksIHZhbHVlLCBleHByLmxpbmUpO1xuICAgICAgdGhpcy5lcnJvcihLRXJyb3JDb2RlLklOVkFMSURfTFZBTFVFLCBvcGVyYXRvcik7XG4gICAgfVxuICAgIHJldHVybiBleHByO1xuICB9XG5cbiAgcHJpdmF0ZSBwaXBlbGluZSgpOiBFeHByLkV4cHIge1xuICAgIGxldCBleHByID0gdGhpcy50ZXJuYXJ5KCk7XG4gICAgd2hpbGUgKHRoaXMubWF0Y2goVG9rZW5UeXBlLlBpcGVsaW5lKSkge1xuICAgICAgY29uc3QgcmlnaHQgPSB0aGlzLnRlcm5hcnkoKTtcbiAgICAgIGV4cHIgPSBuZXcgRXhwci5QaXBlbGluZShleHByLCByaWdodCwgZXhwci5saW5lKTtcbiAgICB9XG4gICAgcmV0dXJuIGV4cHI7XG4gIH1cblxuICBwcml2YXRlIHRlcm5hcnkoKTogRXhwci5FeHByIHtcbiAgICBjb25zdCBleHByID0gdGhpcy5udWxsQ29hbGVzY2luZygpO1xuICAgIGlmICh0aGlzLm1hdGNoKFRva2VuVHlwZS5RdWVzdGlvbikpIHtcbiAgICAgIGNvbnN0IHRoZW5FeHByOiBFeHByLkV4cHIgPSB0aGlzLnRlcm5hcnkoKTtcbiAgICAgIHRoaXMuY29uc3VtZShUb2tlblR5cGUuQ29sb24sIGBFeHBlY3RlZCBcIjpcIiBhZnRlciB0ZXJuYXJ5ID8gZXhwcmVzc2lvbmApO1xuICAgICAgY29uc3QgZWxzZUV4cHI6IEV4cHIuRXhwciA9IHRoaXMudGVybmFyeSgpO1xuICAgICAgcmV0dXJuIG5ldyBFeHByLlRlcm5hcnkoZXhwciwgdGhlbkV4cHIsIGVsc2VFeHByLCBleHByLmxpbmUpO1xuICAgIH1cbiAgICByZXR1cm4gZXhwcjtcbiAgfVxuXG4gIHByaXZhdGUgbnVsbENvYWxlc2NpbmcoKTogRXhwci5FeHByIHtcbiAgICBjb25zdCBleHByID0gdGhpcy5iaW5hcnkoKTtcbiAgICBpZiAodGhpcy5tYXRjaChUb2tlblR5cGUuUXVlc3Rpb25RdWVzdGlvbikpIHtcbiAgICAgIGNvbnN0IHJpZ2h0RXhwcjogRXhwci5FeHByID0gdGhpcy5udWxsQ29hbGVzY2luZygpO1xuICAgICAgcmV0dXJuIG5ldyBFeHByLk51bGxDb2FsZXNjaW5nKGV4cHIsIHJpZ2h0RXhwciwgZXhwci5saW5lKTtcbiAgICB9XG4gICAgcmV0dXJuIGV4cHI7XG4gIH1cblxuICBwcml2YXRlIGJpbmFyeShtaW4gPSAxKTogRXhwci5FeHByIHtcbiAgICBsZXQgbGVmdCA9IHRoaXMudW5hcnkoKTtcbiAgICB3aGlsZSAodHJ1ZSkge1xuICAgICAgY29uc3QgcmFuayA9IHByZWNlZGVuY2VbdGhpcy5wZWVrKCkudHlwZV07XG4gICAgICBpZiAoIXJhbmsgfHwgcmFuayA8IG1pbikgcmV0dXJuIGxlZnQ7XG4gICAgICBjb25zdCBvcGVyYXRvciA9IHRoaXMuYWR2YW5jZSgpO1xuICAgICAgY29uc3QgcmlnaHQgPSB0aGlzLmJpbmFyeShyYW5rICsgMSk7XG4gICAgICBjb25zdCBOb2RlID0gb3BlcmF0b3IudHlwZSA9PT0gVG9rZW5UeXBlLkFuZCB8fCBvcGVyYXRvci50eXBlID09PSBUb2tlblR5cGUuT3JcbiAgICAgICAgPyBFeHByLkxvZ2ljYWwgOiBFeHByLkJpbmFyeTtcbiAgICAgIGxlZnQgPSBuZXcgTm9kZShsZWZ0LCBvcGVyYXRvciwgcmlnaHQsIG9wZXJhdG9yLmxpbmUpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgdW5hcnkoKTogRXhwci5FeHByIHtcbiAgICBjb25zdCBvcGVyYXRvciA9IHRoaXMubWF0Y2goXG4gICAgICBUb2tlblR5cGUuVHlwZW9mLFxuICAgICAgVG9rZW5UeXBlLk1pbnVzLFxuICAgICAgVG9rZW5UeXBlLkJhbmcsXG4gICAgICBUb2tlblR5cGUuVGlsZGUsXG4gICAgICBUb2tlblR5cGUuRG9sbGFyLFxuICAgICAgVG9rZW5UeXBlLlBsdXNQbHVzLFxuICAgICAgVG9rZW5UeXBlLk1pbnVzTWludXNcbiAgICApO1xuICAgIGlmIChvcGVyYXRvcikge1xuICAgICAgY29uc3QgcmlnaHQ6IEV4cHIuRXhwciA9IHRoaXMudW5hcnkoKTtcbiAgICAgIHJldHVybiBvcGVyYXRvci50eXBlID09PSBUb2tlblR5cGUuVHlwZW9mXG4gICAgICAgID8gbmV3IEV4cHIuVHlwZW9mKHJpZ2h0LCBvcGVyYXRvci5saW5lKSA6IG5ldyBFeHByLlVuYXJ5KG9wZXJhdG9yLCByaWdodCwgb3BlcmF0b3IubGluZSk7XG4gICAgfVxuICAgIGNvbnN0IGV4cHIgPSB0aGlzLmNhbGwoKTtcbiAgICBjb25zdCBwb3N0Zml4ID0gdGhpcy5tYXRjaChUb2tlblR5cGUuUGx1c1BsdXMsIFRva2VuVHlwZS5NaW51c01pbnVzKTtcbiAgICByZXR1cm4gcG9zdGZpeFxuICAgICAgPyBuZXcgRXhwci5Qb3N0Zml4KGV4cHIsIHBvc3RmaXgudHlwZSA9PT0gVG9rZW5UeXBlLlBsdXNQbHVzID8gMSA6IC0xLCBleHByLmxpbmUpIDogZXhwcjtcbiAgfVxuXG4gIHByaXZhdGUgY2FsbCgpOiBFeHByLkV4cHIge1xuICAgIGxldCBjb25zdHJ1Y3QgPSB0aGlzLm1hdGNoKFRva2VuVHlwZS5OZXcpO1xuICAgIGxldCBleHByID0gdGhpcy5wcmltYXJ5KCk7XG4gICAgd2hpbGUgKHRydWUpIHtcbiAgICAgIGNvbnN0IG9wdGlvbmFsID0gdGhpcy5tYXRjaChUb2tlblR5cGUuUXVlc3Rpb25Eb3QpO1xuICAgICAgaWYgKHRoaXMubWF0Y2goVG9rZW5UeXBlLkxlZnRQYXJlbikpIHtcbiAgICAgICAgLy8gT25seSB0aGUgZmlyc3QgYXJndW1lbnQgbGlzdCBiZWxvbmdzIHRvIHRoZSBjb25zdHJ1Y3Rvci5cbiAgICAgICAgZXhwciA9IHRoaXMuZmluaXNoQ2FsbChleHByLCAhIW9wdGlvbmFsLCBjb25zdHJ1Y3QpO1xuICAgICAgICBjb25zdHJ1Y3QgPSB1bmRlZmluZWQ7XG4gICAgICB9IGVsc2UgaWYgKHRoaXMubWF0Y2goVG9rZW5UeXBlLkxlZnRCcmFja2V0KSkge1xuICAgICAgICBleHByID0gdGhpcy5icmFja2V0R2V0KGV4cHIsIG9wdGlvbmFsID8/IHRoaXMucHJldmlvdXMoKSk7XG4gICAgICB9IGVsc2UgaWYgKG9wdGlvbmFsIHx8IHRoaXMubWF0Y2goVG9rZW5UeXBlLkRvdCkpIHtcbiAgICAgICAgZXhwciA9IHRoaXMuZG90R2V0KGV4cHIsIHRoaXMucHJldmlvdXMoKSk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICByZXR1cm4gY29uc3RydWN0ID8gbmV3IEV4cHIuTmV3KGV4cHIsIFtdLCBjb25zdHJ1Y3QubGluZSkgOiBleHByO1xuICAgICAgfVxuICAgIH1cbiAgfVxuXG4gIC8vIFByb2JlIGEgcGFyZW50aGVzaXplZCBwYXJhbWV0ZXIgbGlzdCB3aXRob3V0IGNvbnN1bWluZyBhIGdyb3VwaW5nLlxuICBwcml2YXRlIGFycm93UGFyYW1zKCk6IFRva2VuW10gfCB1bmRlZmluZWQge1xuICAgIGxldCBpID0gdGhpcy5jdXJyZW50O1xuICAgIGNvbnN0IHBhcmFtczogVG9rZW5bXSA9IFtdO1xuICAgIGlmICh0aGlzLnRva2Vuc1tpXS50eXBlICE9PSBUb2tlblR5cGUuUmlnaHRQYXJlbikge1xuICAgICAgd2hpbGUgKHRydWUpIHtcbiAgICAgICAgaWYgKHRoaXMudG9rZW5zW2ldLnR5cGUgIT09IFRva2VuVHlwZS5JZGVudGlmaWVyKSByZXR1cm47XG4gICAgICAgIHBhcmFtcy5wdXNoKHRoaXMudG9rZW5zW2krK10pO1xuICAgICAgICBpZiAodGhpcy50b2tlbnNbaV0udHlwZSAhPT0gVG9rZW5UeXBlLkNvbW1hKSBicmVhaztcbiAgICAgICAgaSsrO1xuICAgICAgfVxuICAgIH1cbiAgICBpZiAodGhpcy50b2tlbnNbaV0udHlwZSAhPT0gVG9rZW5UeXBlLlJpZ2h0UGFyZW4gfHwgdGhpcy50b2tlbnNbaSArIDFdLnR5cGUgIT09IFRva2VuVHlwZS5BcnJvdykgcmV0dXJuO1xuICAgIHRoaXMuY3VycmVudCA9IGkgKyAyO1xuICAgIHJldHVybiBwYXJhbXM7XG4gIH1cblxuICAvLyBDYWxscywgbGlzdHMgYW5kIGRpY3Rpb25hcmllcyBzaGFyZSBzZXBhcmF0b3IgYW5kIHNwcmVhZCBzeW50YXguXG4gIHByaXZhdGUgZW50cmllcyhjbG9zZTogVG9rZW5UeXBlLCBtZXNzYWdlOiBzdHJpbmcpOiBFeHByLkV4cHJbXSB7XG4gICAgY29uc3QgdmFsdWVzOiBFeHByLkV4cHJbXSA9IFtdO1xuICAgIGlmICghdGhpcy5jaGVjayhjbG9zZSkpIHtcbiAgICAgIGRvIHtcbiAgICAgICAgaWYgKHRoaXMubWF0Y2goVG9rZW5UeXBlLkRvdERvdERvdCkpIHtcbiAgICAgICAgICB2YWx1ZXMucHVzaChuZXcgRXhwci5TcHJlYWQodGhpcy5leHByZXNzaW9uKCksIHRoaXMucHJldmlvdXMoKS5saW5lKSk7XG4gICAgICAgIH0gZWxzZSBpZiAoY2xvc2UgPT09IFRva2VuVHlwZS5SaWdodEJyYWNlKSB7XG4gICAgICAgICAgY29uc3Qga2V5ID0gdGhpcy5wcm9wZXJ0eUtleSgpO1xuICAgICAgICAgIGNvbnN0IHZhbHVlID0gdGhpcy5tYXRjaChUb2tlblR5cGUuQ29sb24pID8gdGhpcy5leHByZXNzaW9uKCkgOiBuZXcgRXhwci5WYXJpYWJsZShrZXksIGtleS5saW5lKTtcbiAgICAgICAgICB2YWx1ZXMucHVzaChuZXcgRXhwci5TZXQobnVsbCwgbmV3IEV4cHIuS2V5KGtleSwga2V5LmxpbmUpLCB2YWx1ZSwga2V5LmxpbmUpKTtcbiAgICAgICAgfSBlbHNlIHZhbHVlcy5wdXNoKHRoaXMuZXhwcmVzc2lvbigpKTtcbiAgICAgIH0gd2hpbGUgKHRoaXMubWF0Y2goVG9rZW5UeXBlLkNvbW1hKSk7XG4gICAgfVxuICAgIHRoaXMuY29uc3VtZShjbG9zZSwgbWVzc2FnZSk7XG4gICAgcmV0dXJuIHZhbHVlcztcbiAgfVxuXG4gIHByaXZhdGUgZmluaXNoQ2FsbChjYWxsZWU6IEV4cHIuRXhwciwgb3B0aW9uYWw6IGJvb2xlYW4sIGNvbnN0cnVjdD86IFRva2VuKTogRXhwci5FeHByIHtcbiAgICBjb25zdCBhcmdzID0gdGhpcy5lbnRyaWVzKFRva2VuVHlwZS5SaWdodFBhcmVuLCAnRXhwZWN0ZWQgXCIpXCIgYWZ0ZXIgYXJndW1lbnRzJyk7XG4gICAgaWYgKGNvbnN0cnVjdCkgcmV0dXJuIG5ldyBFeHByLk5ldyhjYWxsZWUsIGFyZ3MsIGNvbnN0cnVjdC5saW5lKTtcbiAgICBjb25zdCBjbG9zZSA9IHRoaXMucHJldmlvdXMoKTtcbiAgICByZXR1cm4gbmV3IEV4cHIuQ2FsbChjYWxsZWUsIGNsb3NlLCBhcmdzLCBjbG9zZS5saW5lLCBvcHRpb25hbCk7XG4gIH1cblxuICBwcml2YXRlIHByb3BlcnR5TmFtZSgpIHtcbiAgICBjb25zdCB0b2tlbiA9IHRoaXMucGVlaygpO1xuICAgIC8vIFRoZSBzeW1ib2xpYyAmJiBhbmQgfHwgdG9rZW5zIHNoYXJlIElEcyB3aXRoIGtleXdvcmQgYWxpYXNlcy5cbiAgICByZXR1cm4gdG9rZW4udHlwZSA9PT0gVG9rZW5UeXBlLklkZW50aWZpZXIgfHwgKHRva2VuLnR5cGUgPj0gVG9rZW5UeXBlLkFuZCAmJiB0b2tlbi5saXRlcmFsICE9IG51bGwpO1xuICB9XG5cbiAgcHJpdmF0ZSBkb3RHZXQoZXhwcjogRXhwci5FeHByLCBvcGVyYXRvcjogVG9rZW4pOiBFeHByLkV4cHIge1xuICAgIGNvbnN0IG5hbWUgPSB0aGlzLnByb3BlcnR5TmFtZSgpID8gdGhpcy5hZHZhbmNlKClcbiAgICAgIDogdGhpcy5jb25zdW1lKFRva2VuVHlwZS5JZGVudGlmaWVyLCBcIkV4cGVjdCBwcm9wZXJ0eSBuYW1lIGFmdGVyICcuJ1wiKTtcbiAgICBjb25zdCBrZXk6IEV4cHIuS2V5ID0gbmV3IEV4cHIuS2V5KG5hbWUsIG5hbWUubGluZSk7XG4gICAgcmV0dXJuIG5ldyBFeHByLkdldChleHByLCBrZXksIG9wZXJhdG9yLnR5cGUsIG5hbWUubGluZSk7XG4gIH1cblxuICBwcml2YXRlIGJyYWNrZXRHZXQoZXhwcjogRXhwci5FeHByLCBvcGVyYXRvcjogVG9rZW4pOiBFeHByLkV4cHIge1xuICAgIGNvbnN0IGtleSA9IHRoaXMuZXhwcmVzc2lvbigpO1xuICAgIHRoaXMuY29uc3VtZShUb2tlblR5cGUuUmlnaHRCcmFja2V0LCAnRXhwZWN0ZWQgXCJdXCIgYWZ0ZXIgYW4gaW5kZXgnKTtcbiAgICByZXR1cm4gbmV3IEV4cHIuR2V0KGV4cHIsIGtleSwgb3BlcmF0b3IudHlwZSwgb3BlcmF0b3IubGluZSk7XG4gIH1cblxuICBwcml2YXRlIHByaW1hcnkoKTogRXhwci5FeHByIHtcbiAgICBjb25zdCB0b2tlbiA9IHRoaXMuYWR2YW5jZSgpO1xuICAgIGNvbnN0IGxpbmUgPSB0b2tlbi5saW5lO1xuICAgIHN3aXRjaCAodG9rZW4udHlwZSkge1xuICAgICAgY2FzZSBUb2tlblR5cGUuRmFsc2U6IHJldHVybiBuZXcgRXhwci5MaXRlcmFsKGZhbHNlLCBsaW5lKTtcbiAgICAgIGNhc2UgVG9rZW5UeXBlLlRydWU6IHJldHVybiBuZXcgRXhwci5MaXRlcmFsKHRydWUsIGxpbmUpO1xuICAgICAgY2FzZSBUb2tlblR5cGUuTnVsbDogcmV0dXJuIG5ldyBFeHByLkxpdGVyYWwobnVsbCwgbGluZSk7XG4gICAgICBjYXNlIFRva2VuVHlwZS5VbmRlZmluZWQ6IHJldHVybiBuZXcgRXhwci5MaXRlcmFsKHVuZGVmaW5lZCwgbGluZSk7XG4gICAgICBjYXNlIFRva2VuVHlwZS5OdW1iZXI6XG4gICAgICBjYXNlIFRva2VuVHlwZS5TdHJpbmc6IHJldHVybiBuZXcgRXhwci5MaXRlcmFsKHRva2VuLmxpdGVyYWwsIGxpbmUpO1xuICAgICAgY2FzZSBUb2tlblR5cGUuVGVtcGxhdGU6IHJldHVybiBuZXcgRXhwci5UZW1wbGF0ZSh0b2tlbi5saXRlcmFsLCBsaW5lKTtcbiAgICAgIGNhc2UgVG9rZW5UeXBlLklkZW50aWZpZXI6XG4gICAgICAgIGlmICh0aGlzLm1hdGNoKFRva2VuVHlwZS5BcnJvdykpIHJldHVybiBuZXcgRXhwci5BcnJvd0Z1bmN0aW9uKFt0b2tlbl0sIHRoaXMuZXhwcmVzc2lvbigpLCBsaW5lKTtcbiAgICAgICAgcmV0dXJuIG5ldyBFeHByLlZhcmlhYmxlKHRva2VuLCBsaW5lKTtcbiAgICAgIGNhc2UgVG9rZW5UeXBlLkxlZnRQYXJlbjoge1xuICAgICAgICBjb25zdCBwYXJhbXMgPSB0aGlzLmFycm93UGFyYW1zKCk7XG4gICAgICAgIGlmIChwYXJhbXMpIHJldHVybiBuZXcgRXhwci5BcnJvd0Z1bmN0aW9uKHBhcmFtcywgdGhpcy5leHByZXNzaW9uKCksIHRoaXMucHJldmlvdXMoKS5saW5lKTtcbiAgICAgICAgY29uc3QgZXhwciA9IHRoaXMuZXhwcmVzc2lvbigpO1xuICAgICAgICB0aGlzLmNvbnN1bWUoVG9rZW5UeXBlLlJpZ2h0UGFyZW4sICdFeHBlY3RlZCBcIilcIiBhZnRlciBleHByZXNzaW9uJyk7XG4gICAgICAgIHJldHVybiBuZXcgRXhwci5Hcm91cGluZyhleHByLCBleHByLmxpbmUpO1xuICAgICAgfVxuICAgICAgY2FzZSBUb2tlblR5cGUuTGVmdEJyYWNlOiByZXR1cm4gdGhpcy5kaWN0aW9uYXJ5KCk7XG4gICAgICBjYXNlIFRva2VuVHlwZS5MZWZ0QnJhY2tldDoge1xuICAgICAgICBjb25zdCB2YWx1ZXMgPSB0aGlzLmVudHJpZXMoVG9rZW5UeXBlLlJpZ2h0QnJhY2tldCwgJ0V4cGVjdGVkIFwiXVwiIGFmdGVyIGFycmF5Jyk7XG4gICAgICAgIHJldHVybiBuZXcgRXhwci5MaXN0KHZhbHVlcywgdmFsdWVzLmxlbmd0aCA/IGxpbmUgOiB0aGlzLnByZXZpb3VzKCkubGluZSk7XG4gICAgICB9XG4gICAgICBjYXNlIFRva2VuVHlwZS5Wb2lkOiByZXR1cm4gbmV3IEV4cHIuVm9pZCh0aGlzLmV4cHJlc3Npb24oKSwgdGhpcy5wcmV2aW91cygpLmxpbmUpO1xuICAgICAgY2FzZSBUb2tlblR5cGUuRGVidWc6IHJldHVybiBuZXcgRXhwci5EZWJ1Zyh0aGlzLmV4cHJlc3Npb24oKSwgdGhpcy5wcmV2aW91cygpLmxpbmUpO1xuICAgICAgZGVmYXVsdDogcmV0dXJuIHRoaXMuZXJyb3IoS0Vycm9yQ29kZS5FWFBFQ1RFRF9FWFBSRVNTSU9OLCB0b2tlbiwgeyB0b2tlbjogdG9rZW4ubGV4ZW1lIH0pO1xuICAgIH1cbiAgfVxuXG4gIHB1YmxpYyBkaWN0aW9uYXJ5KCk6IEV4cHIuRXhwciB7XG4gICAgY29uc3QgbGluZSA9IHRoaXMucHJldmlvdXMoKS5saW5lO1xuICAgIGNvbnN0IHByb3BlcnRpZXMgPSB0aGlzLmVudHJpZXMoVG9rZW5UeXBlLlJpZ2h0QnJhY2UsICdFeHBlY3RlZCBcIn1cIiBhZnRlciBvYmplY3QnKTtcbiAgICByZXR1cm4gbmV3IEV4cHIuRGljdGlvbmFyeShwcm9wZXJ0aWVzLCBwcm9wZXJ0aWVzLmxlbmd0aCA/IGxpbmUgOiB0aGlzLnByZXZpb3VzKCkubGluZSk7XG4gIH1cblxuICBwcml2YXRlIHByb3BlcnR5S2V5KCk6IFRva2VuIHtcbiAgICBjb25zdCBrZXkgPSB0aGlzLnBlZWsoKTtcbiAgICBjb25zdCBuYW1lZCA9IHRoaXMucHJvcGVydHlOYW1lKCkgJiYgdGhpcy50b2tlbnNbdGhpcy5jdXJyZW50ICsgMV0udHlwZSA9PT0gVG9rZW5UeXBlLkNvbG9uO1xuICAgIGlmICghbmFtZWQgJiYga2V5LnR5cGUgIT09IFRva2VuVHlwZS5JZGVudGlmaWVyICYmIGtleS50eXBlICE9PSBUb2tlblR5cGUuU3RyaW5nICYmIGtleS50eXBlICE9PSBUb2tlblR5cGUuTnVtYmVyKSB7XG4gICAgICB0aGlzLmVycm9yKEtFcnJvckNvZGUuSU5WQUxJRF9ESUNUSU9OQVJZX0tFWSwga2V5LCB7IHRva2VuOiBrZXkubGV4ZW1lIH0pO1xuICAgIH1cbiAgICByZXR1cm4gdGhpcy5hZHZhbmNlKCk7XG4gIH1cbn1cbiIsImV4cG9ydCBmdW5jdGlvbiBpc0RpZ2l0KGNoYXI6IHN0cmluZyk6IGJvb2xlYW4ge1xuICByZXR1cm4gY2hhciA+PSBcIjBcIiAmJiBjaGFyIDw9IFwiOVwiO1xufVxuXG5leHBvcnQgZnVuY3Rpb24gaXNBbHBoYShjaGFyOiBzdHJpbmcpOiBib29sZWFuIHtcbiAgcmV0dXJuIChcbiAgICAoY2hhciA+PSBcImFcIiAmJiBjaGFyIDw9IFwielwiKSB8fCAoY2hhciA+PSBcIkFcIiAmJiBjaGFyIDw9IFwiWlwiKSB8fCBjaGFyID09PSBcIiRcIiB8fCBjaGFyID09PSBcIl9cIlxuICApO1xufVxuXG5leHBvcnQgZnVuY3Rpb24gaXNBbHBoYU51bWVyaWMoY2hhcjogc3RyaW5nKTogYm9vbGVhbiB7XG4gIHJldHVybiBpc0FscGhhKGNoYXIpIHx8IGlzRGlnaXQoY2hhcik7XG59XG4iLCJpbXBvcnQgKiBhcyBVdGlscyBmcm9tIFwiLi91dGlsc1wiO1xuaW1wb3J0IHsgVG9rZW4sIFRva2VuVHlwZSB9IGZyb20gXCIuL3R5cGVzL3Rva2VuXCI7XG5pbXBvcnQgKiBhcyBLRXJyb3JDb2RlIGZyb20gXCIuL3R5cGVzL2NvZGVzXCI7XG5pbXBvcnQgeyBLYXNwZXJFcnJvciwgS0Vycm9yQ29kZVR5cGUgfSBmcm9tIFwiLi90eXBlcy9lcnJvclwiO1xuXG5mdW5jdGlvbiBrZXl3b3JkVGFibGUoKSB7XG4gIGNvbnN0IHdvcmRzOiBSZWNvcmQ8c3RyaW5nLCBUb2tlblR5cGU+ID0gT2JqZWN0LmNyZWF0ZShudWxsKTtcbiAgZm9yIChsZXQgaSA9IFRva2VuVHlwZS5BbmQ7IFRva2VuVHlwZVtpXTsgaSsrKSB3b3Jkc1tUb2tlblR5cGVbaV0udG9Mb3dlckNhc2UoKV0gPSBpO1xuICByZXR1cm4gd29yZHM7XG59XG5jb25zdCBrZXl3b3JkcyA9IC8qIEBfX1BVUkVfXyAqLyBrZXl3b3JkVGFibGUoKTtcblxuZXhwb3J0IGNsYXNzIFNjYW5uZXIge1xuICAvKiogc2NyaXB0cyBzb3VyY2UgY29kZSAqL1xuICBwdWJsaWMgc291cmNlOiBzdHJpbmc7XG4gIC8qKiBjb250YWlucyB0aGUgc291cmNlIGNvZGUgcmVwcmVzZW50ZWQgYXMgbGlzdCBvZiB0b2tlbnMgKi9cbiAgcHVibGljIHRva2VuczogVG9rZW5bXTtcbiAgLyoqIHBvaW50cyB0byB0aGUgY3VycmVudCBjaGFyYWN0ZXIgYmVpbmcgdG9rZW5pemVkICovXG4gIHByaXZhdGUgY3VycmVudDogbnVtYmVyO1xuICAvKiogcG9pbnRzIHRvIHRoZSBzdGFydCBvZiB0aGUgdG9rZW4gICovXG4gIHByaXZhdGUgc3RhcnQ6IG51bWJlcjtcbiAgLyoqIGN1cnJlbnQgbGluZSBvZiBzb3VyY2UgY29kZSBiZWluZyB0b2tlbml6ZWQgKi9cbiAgcHJpdmF0ZSBsaW5lOiBudW1iZXI7XG4gIC8qKiBjdXJyZW50IGNvbHVtbiBvZiB0aGUgY2hhcmFjdGVyIGJlaW5nIHRva2VuaXplZCAqL1xuICBwcml2YXRlIGNvbDogbnVtYmVyO1xuXG4gIHB1YmxpYyBzY2FuKHNvdXJjZTogc3RyaW5nKTogVG9rZW5bXSB7XG4gICAgdGhpcy5zb3VyY2UgPSBzb3VyY2U7XG4gICAgdGhpcy50b2tlbnMgPSBbXTtcbiAgICB0aGlzLmN1cnJlbnQgPSAwO1xuICAgIHRoaXMuc3RhcnQgPSAwO1xuICAgIHRoaXMubGluZSA9IDE7XG4gICAgdGhpcy5jb2wgPSAxO1xuXG4gICAgd2hpbGUgKCF0aGlzLmVvZigpKSB7XG4gICAgICB0aGlzLnN0YXJ0ID0gdGhpcy5jdXJyZW50O1xuICAgICAgdGhpcy5nZXRUb2tlbigpO1xuICAgIH1cbiAgICB0aGlzLnRva2Vucy5wdXNoKG5ldyBUb2tlbihUb2tlblR5cGUuRW9mLCBcIlwiLCBudWxsLCB0aGlzLmxpbmUsIDApKTtcbiAgICByZXR1cm4gdGhpcy50b2tlbnM7XG4gIH1cblxuICBwcml2YXRlIGVvZigpOiBib29sZWFuIHtcbiAgICByZXR1cm4gdGhpcy5jdXJyZW50ID49IHRoaXMuc291cmNlLmxlbmd0aDtcbiAgfVxuXG4gIHByaXZhdGUgYWR2YW5jZSgpOiBzdHJpbmcge1xuICAgIGNvbnN0IGNoYXIgPSB0aGlzLnNvdXJjZVt0aGlzLmN1cnJlbnQrK107XG4gICAgaWYgKGNoYXIgPT09IFwiXFxuXCIpIHtcbiAgICAgIHRoaXMubGluZSsrO1xuICAgICAgdGhpcy5jb2wgPSAxO1xuICAgIH0gZWxzZSB0aGlzLmNvbCsrO1xuICAgIHJldHVybiBjaGFyO1xuICB9XG5cbiAgcHJpdmF0ZSBhZGRUb2tlbih0b2tlblR5cGU6IFRva2VuVHlwZSwgbGl0ZXJhbDogYW55KTogdm9pZCB7XG4gICAgY29uc3QgdGV4dCA9IHRoaXMuc291cmNlLnN1YnN0cmluZyh0aGlzLnN0YXJ0LCB0aGlzLmN1cnJlbnQpO1xuICAgIHRoaXMudG9rZW5zLnB1c2gobmV3IFRva2VuKHRva2VuVHlwZSwgdGV4dCwgbGl0ZXJhbCwgdGhpcy5saW5lLCB0aGlzLmNvbCkpO1xuICB9XG5cbiAgcHJpdmF0ZSBtYXRjaChleHBlY3RlZDogc3RyaW5nKTogYm9vbGVhbiB7XG4gICAgaWYgKHRoaXMuc291cmNlW3RoaXMuY3VycmVudF0gIT09IGV4cGVjdGVkKSByZXR1cm4gZmFsc2U7XG4gICAgdGhpcy5hZHZhbmNlKCk7XG4gICAgcmV0dXJuIHRydWU7XG4gIH1cblxuICBwcml2YXRlIHBlZWsob2Zmc2V0ID0gMCk6IHN0cmluZyB7XG4gICAgcmV0dXJuIHRoaXMuc291cmNlLmNoYXJBdCh0aGlzLmN1cnJlbnQgKyBvZmZzZXQpO1xuICB9XG5cbiAgcHJpdmF0ZSBjb21tZW50KCk6IHZvaWQge1xuICAgIHdoaWxlICh0aGlzLnBlZWsoKSAhPT0gXCJcXG5cIiAmJiAhdGhpcy5lb2YoKSkge1xuICAgICAgdGhpcy5hZHZhbmNlKCk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBtdWx0aWxpbmVDb21tZW50KCk6IHZvaWQge1xuICAgIHdoaWxlICghdGhpcy5lb2YoKSAmJiAhKHRoaXMucGVlaygpID09PSBcIipcIiAmJiB0aGlzLnBlZWsoMSkgPT09IFwiL1wiKSkge1xuICAgICAgdGhpcy5hZHZhbmNlKCk7XG4gICAgfVxuICAgIGlmICh0aGlzLmVvZigpKSB0aGlzLmVycm9yKEtFcnJvckNvZGUuVU5URVJNSU5BVEVEX0NPTU1FTlQpO1xuICAgIHRoaXMuYWR2YW5jZSgpO1xuICAgIHRoaXMuYWR2YW5jZSgpO1xuICB9XG5cbiAgcHJpdmF0ZSBzdHJpbmcocXVvdGU6IHN0cmluZyk6IHZvaWQge1xuICAgIHdoaWxlICh0aGlzLnBlZWsoKSAhPT0gcXVvdGUgJiYgIXRoaXMuZW9mKCkpIHtcbiAgICAgIHRoaXMuYWR2YW5jZSgpO1xuICAgIH1cblxuICAgIGlmICh0aGlzLmVvZigpKSB0aGlzLmVycm9yKEtFcnJvckNvZGUuVU5URVJNSU5BVEVEX1NUUklORywgeyBxdW90ZTogcXVvdGUgfSk7XG4gICAgdGhpcy5hZHZhbmNlKCk7XG4gICAgY29uc3QgdmFsdWUgPSB0aGlzLnNvdXJjZS5zdWJzdHJpbmcodGhpcy5zdGFydCArIDEsIHRoaXMuY3VycmVudCAtIDEpO1xuICAgIHRoaXMuYWRkVG9rZW4ocXVvdGUgIT09IFwiYFwiID8gVG9rZW5UeXBlLlN0cmluZyA6IFRva2VuVHlwZS5UZW1wbGF0ZSwgdmFsdWUpO1xuICB9XG5cbiAgcHJpdmF0ZSBudW1iZXIoKTogdm9pZCB7XG4gICAgd2hpbGUgKFV0aWxzLmlzRGlnaXQodGhpcy5wZWVrKCkpKSB0aGlzLmFkdmFuY2UoKTtcbiAgICBpZiAodGhpcy5wZWVrKCkgPT09IFwiLlwiICYmIFV0aWxzLmlzRGlnaXQodGhpcy5wZWVrKDEpKSkge1xuICAgICAgdGhpcy5hZHZhbmNlKCk7XG4gICAgICB3aGlsZSAoVXRpbHMuaXNEaWdpdCh0aGlzLnBlZWsoKSkpIHRoaXMuYWR2YW5jZSgpO1xuICAgIH1cbiAgICBpZiAodGhpcy5wZWVrKCkgPT09IFwiZVwiIHx8IHRoaXMucGVlaygpID09PSBcIkVcIikge1xuICAgICAgdGhpcy5hZHZhbmNlKCk7XG4gICAgICBpZiAodGhpcy5wZWVrKCkgPT09IFwiLVwiIHx8IHRoaXMucGVlaygpID09PSBcIitcIikgdGhpcy5hZHZhbmNlKCk7XG4gICAgICB3aGlsZSAoVXRpbHMuaXNEaWdpdCh0aGlzLnBlZWsoKSkpIHRoaXMuYWR2YW5jZSgpO1xuICAgIH1cblxuICAgIGNvbnN0IHZhbHVlID0gdGhpcy5zb3VyY2Uuc3Vic3RyaW5nKHRoaXMuc3RhcnQsIHRoaXMuY3VycmVudCk7XG4gICAgdGhpcy5hZGRUb2tlbihUb2tlblR5cGUuTnVtYmVyLCBOdW1iZXIodmFsdWUpKTtcbiAgfVxuXG4gIHByaXZhdGUgaWRlbnRpZmllcigpOiB2b2lkIHtcbiAgICB3aGlsZSAoVXRpbHMuaXNBbHBoYU51bWVyaWModGhpcy5wZWVrKCkpKSB7XG4gICAgICB0aGlzLmFkdmFuY2UoKTtcbiAgICB9XG5cbiAgICBjb25zdCB2YWx1ZSA9IHRoaXMuc291cmNlLnN1YnN0cmluZyh0aGlzLnN0YXJ0LCB0aGlzLmN1cnJlbnQpO1xuICAgIHRoaXMuYWRkVG9rZW4oa2V5d29yZHNbdmFsdWUudG9Mb3dlckNhc2UoKV0gPz8gVG9rZW5UeXBlLklkZW50aWZpZXIsIHZhbHVlKTtcbiAgfVxuXG4gIHByaXZhdGUgZ2V0VG9rZW4oKTogdm9pZCB7XG4gICAgY29uc3QgY2hhciA9IHRoaXMuYWR2YW5jZSgpO1xuICAgIGlmIChjaGFyID09PSBcIiBcIiB8fCBjaGFyID09PSBcIlxcblwiIHx8IGNoYXIgPT09IFwiXFx0XCIgfHwgY2hhciA9PT0gXCJcXHJcIikgcmV0dXJuO1xuICAgIGlmIChVdGlscy5pc0FscGhhKGNoYXIpKSByZXR1cm4gdGhpcy5pZGVudGlmaWVyKCk7XG4gICAgaWYgKFV0aWxzLmlzRGlnaXQoY2hhcikpIHJldHVybiB0aGlzLm51bWJlcigpO1xuICAgIGlmIChjaGFyID09PSBcIidcIiB8fCBjaGFyID09PSAnXCInIHx8IGNoYXIgPT09IFwiYFwiKSByZXR1cm4gdGhpcy5zdHJpbmcoY2hhcik7XG4gICAgaWYgKGNoYXIgPT09IFwiL1wiKSB7XG4gICAgICBpZiAodGhpcy5tYXRjaChcIi9cIikpIHJldHVybiB0aGlzLmNvbW1lbnQoKTtcbiAgICAgIGlmICh0aGlzLm1hdGNoKFwiKlwiKSkgcmV0dXJuIHRoaXMubXVsdGlsaW5lQ29tbWVudCgpO1xuICAgIH1cbiAgICB0aGlzLmFkZFRva2VuKHRoaXMub3BlcmF0b3IoY2hhciksIG51bGwpO1xuICB9XG5cbiAgcHJpdmF0ZSBvcGVyYXRvcihjaGFyOiBzdHJpbmcpOiBUb2tlblR5cGUge1xuICAgIHN3aXRjaCAoY2hhcikge1xuICAgICAgY2FzZSBcIihcIjogcmV0dXJuIFRva2VuVHlwZS5MZWZ0UGFyZW47XG4gICAgICBjYXNlIFwiKVwiOiByZXR1cm4gVG9rZW5UeXBlLlJpZ2h0UGFyZW47XG4gICAgICBjYXNlIFwiW1wiOiByZXR1cm4gVG9rZW5UeXBlLkxlZnRCcmFja2V0O1xuICAgICAgY2FzZSBcIl1cIjogcmV0dXJuIFRva2VuVHlwZS5SaWdodEJyYWNrZXQ7XG4gICAgICBjYXNlIFwie1wiOiByZXR1cm4gVG9rZW5UeXBlLkxlZnRCcmFjZTtcbiAgICAgIGNhc2UgXCJ9XCI6IHJldHVybiBUb2tlblR5cGUuUmlnaHRCcmFjZTtcbiAgICAgIGNhc2UgXCIsXCI6IHJldHVybiBUb2tlblR5cGUuQ29tbWE7XG4gICAgICBjYXNlIFwiO1wiOiByZXR1cm4gVG9rZW5UeXBlLlNlbWljb2xvbjtcbiAgICAgIGNhc2UgXCJ+XCI6IHJldHVybiBUb2tlblR5cGUuVGlsZGU7XG4gICAgICBjYXNlIFwiXlwiOiByZXR1cm4gVG9rZW5UeXBlLkNhcmV0O1xuICAgICAgY2FzZSBcIiNcIjogcmV0dXJuIFRva2VuVHlwZS5IYXNoO1xuICAgICAgY2FzZSBcIjpcIjogcmV0dXJuIHRoaXMubWF0Y2goXCI9XCIpID8gVG9rZW5UeXBlLkFycm93IDogVG9rZW5UeXBlLkNvbG9uO1xuICAgICAgY2FzZSBcIipcIjogcmV0dXJuIHRoaXMubWF0Y2goXCI9XCIpID8gVG9rZW5UeXBlLlN0YXJFcXVhbCA6IFRva2VuVHlwZS5TdGFyO1xuICAgICAgY2FzZSBcIiVcIjogcmV0dXJuIHRoaXMubWF0Y2goXCI9XCIpID8gVG9rZW5UeXBlLlBlcmNlbnRFcXVhbCA6IFRva2VuVHlwZS5QZXJjZW50O1xuICAgICAgY2FzZSBcIi9cIjogcmV0dXJuIHRoaXMubWF0Y2goXCI9XCIpID8gVG9rZW5UeXBlLlNsYXNoRXF1YWwgOiBUb2tlblR5cGUuU2xhc2g7XG4gICAgICBjYXNlIFwiJlwiOiByZXR1cm4gdGhpcy5tYXRjaChcIiZcIikgPyBUb2tlblR5cGUuQW5kIDogVG9rZW5UeXBlLkFtcGVyc2FuZDtcbiAgICAgIGNhc2UgXCJ8XCI6XG4gICAgICAgIGlmICh0aGlzLm1hdGNoKFwifFwiKSkgcmV0dXJuIFRva2VuVHlwZS5PcjtcbiAgICAgICAgcmV0dXJuIHRoaXMubWF0Y2goXCI+XCIpID8gVG9rZW5UeXBlLlBpcGVsaW5lIDogVG9rZW5UeXBlLlBpcGU7XG4gICAgICBjYXNlIFwiPlwiOlxuICAgICAgICBpZiAodGhpcy5tYXRjaChcIj5cIikpIHJldHVybiBUb2tlblR5cGUuUmlnaHRTaGlmdDtcbiAgICAgICAgcmV0dXJuIHRoaXMubWF0Y2goXCI9XCIpID8gVG9rZW5UeXBlLkdyZWF0ZXJFcXVhbCA6IFRva2VuVHlwZS5HcmVhdGVyO1xuICAgICAgY2FzZSBcIiFcIjpcbiAgICAgICAgaWYgKCF0aGlzLm1hdGNoKFwiPVwiKSkgcmV0dXJuIFRva2VuVHlwZS5CYW5nO1xuICAgICAgICByZXR1cm4gdGhpcy5tYXRjaChcIj1cIikgPyBUb2tlblR5cGUuQmFuZ0VxdWFsRXF1YWwgOiBUb2tlblR5cGUuQmFuZ0VxdWFsO1xuICAgICAgY2FzZSBcIj9cIjpcbiAgICAgICAgaWYgKHRoaXMubWF0Y2goXCI/XCIpKSByZXR1cm4gVG9rZW5UeXBlLlF1ZXN0aW9uUXVlc3Rpb247XG4gICAgICAgIHJldHVybiB0aGlzLm1hdGNoKFwiLlwiKSA/IFRva2VuVHlwZS5RdWVzdGlvbkRvdCA6IFRva2VuVHlwZS5RdWVzdGlvbjtcbiAgICAgIGNhc2UgXCI9XCI6XG4gICAgICAgIGlmICh0aGlzLm1hdGNoKFwiPVwiKSkgcmV0dXJuIHRoaXMubWF0Y2goXCI9XCIpID8gVG9rZW5UeXBlLkVxdWFsRXF1YWxFcXVhbCA6IFRva2VuVHlwZS5FcXVhbEVxdWFsO1xuICAgICAgICByZXR1cm4gdGhpcy5tYXRjaChcIj5cIikgPyBUb2tlblR5cGUuQXJyb3cgOiBUb2tlblR5cGUuRXF1YWw7XG4gICAgICBjYXNlIFwiK1wiOlxuICAgICAgICBpZiAodGhpcy5tYXRjaChcIitcIikpIHJldHVybiBUb2tlblR5cGUuUGx1c1BsdXM7XG4gICAgICAgIHJldHVybiB0aGlzLm1hdGNoKFwiPVwiKSA/IFRva2VuVHlwZS5QbHVzRXF1YWwgOiBUb2tlblR5cGUuUGx1cztcbiAgICAgIGNhc2UgXCItXCI6XG4gICAgICAgIGlmICh0aGlzLm1hdGNoKFwiLVwiKSkgcmV0dXJuIFRva2VuVHlwZS5NaW51c01pbnVzO1xuICAgICAgICByZXR1cm4gdGhpcy5tYXRjaChcIj1cIikgPyBUb2tlblR5cGUuTWludXNFcXVhbCA6IFRva2VuVHlwZS5NaW51cztcbiAgICAgIGNhc2UgXCI8XCI6XG4gICAgICAgIGlmICh0aGlzLm1hdGNoKFwiPFwiKSkgcmV0dXJuIFRva2VuVHlwZS5MZWZ0U2hpZnQ7XG4gICAgICAgIGlmICghdGhpcy5tYXRjaChcIj1cIikpIHJldHVybiBUb2tlblR5cGUuTGVzcztcbiAgICAgICAgcmV0dXJuIHRoaXMubWF0Y2goXCI+XCIpID8gVG9rZW5UeXBlLkxlc3NFcXVhbEdyZWF0ZXIgOiBUb2tlblR5cGUuTGVzc0VxdWFsO1xuICAgICAgY2FzZSBcIi5cIjpcbiAgICAgICAgaWYgKCF0aGlzLm1hdGNoKFwiLlwiKSkgcmV0dXJuIFRva2VuVHlwZS5Eb3Q7XG4gICAgICAgIHJldHVybiB0aGlzLm1hdGNoKFwiLlwiKSA/IFRva2VuVHlwZS5Eb3REb3REb3QgOiBUb2tlblR5cGUuRG90RG90O1xuICAgICAgZGVmYXVsdDogcmV0dXJuIHRoaXMuZXJyb3IoS0Vycm9yQ29kZS5VTkVYUEVDVEVEX0NIQVJBQ1RFUiwgeyBjaGFyOiBjaGFyIH0pO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgZXJyb3IoY29kZTogS0Vycm9yQ29kZVR5cGUsIGFyZ3M6IGFueSA9IHt9KTogbmV2ZXIge1xuICAgIHRocm93IG5ldyBLYXNwZXJFcnJvcihjb2RlLCBhcmdzLCB7IGxpbmU6IHRoaXMubGluZSwgY29sOiB0aGlzLmNvbCwgc291cmNlOiB0aGlzLnNvdXJjZSB9KTtcbiAgfVxufVxuIiwiZXhwb3J0IGNsYXNzIFNjb3BlIHtcbiAgcHVibGljIHZhbHVlczogUmVjb3JkPHN0cmluZywgYW55PjtcbiAgcHVibGljIHBhcmVudDogU2NvcGU7XG5cbiAgY29uc3RydWN0b3IocGFyZW50PzogU2NvcGUsIGVudGl0eT86IFJlY29yZDxzdHJpbmcsIGFueT4sIHB1YmxpYyBrZXllZDogYm9vbGVhbiA9IHBhcmVudD8ua2V5ZWQgPz8gZmFsc2UpIHtcbiAgICB0aGlzLnBhcmVudCA9IHBhcmVudCA/IHBhcmVudCA6IG51bGw7XG4gICAgdGhpcy52YWx1ZXMgPSBlbnRpdHkgPyBlbnRpdHkgOiB7fTtcbiAgfVxuXG4gIHB1YmxpYyBpbml0KGVudGl0eT86IFJlY29yZDxzdHJpbmcsIGFueT4pOiB2b2lkIHtcbiAgICB0aGlzLnZhbHVlcyA9IGVudGl0eSA/IGVudGl0eSA6IHt9O1xuICB9XG5cbiAgcHVibGljIHNldChuYW1lOiBzdHJpbmcsIHZhbHVlOiBhbnkpIHtcbiAgICB0aGlzLnZhbHVlc1tuYW1lXSA9IHZhbHVlO1xuICB9XG5cbiAgcHVibGljIGdldChrZXk6IHN0cmluZyk6IGFueSB7XG4gICAgY29uc3QgdmFsdWUgPSB0aGlzLnZhbHVlc1trZXldO1xuICAgIGlmICh2YWx1ZSAhPT0gdW5kZWZpbmVkKSByZXR1cm4gdmFsdWU7XG5cbiAgICBjb25zdCBpbXBvcnRlZCA9ICh0aGlzLnZhbHVlcy5jb25zdHJ1Y3RvciBhcyBhbnkpPy4kaW1wb3J0cz8uW2tleV07XG4gICAgaWYgKGltcG9ydGVkICE9PSB1bmRlZmluZWQpIHJldHVybiBpbXBvcnRlZDtcblxuICAgIGlmICh0aGlzLnBhcmVudCAhPT0gbnVsbCkge1xuICAgICAgcmV0dXJuIHRoaXMucGFyZW50LmdldChrZXkpO1xuICAgIH1cblxuICAgIHJldHVybiB3aW5kb3dba2V5IGFzIGtleW9mIHR5cGVvZiB3aW5kb3ddO1xuICB9XG59XG5cbi8vIEFuIHVuZGVmaW5lZCBiaW5kaW5nIHN0aWxsIHNoYWRvd3MgdGhlIG91dGVyIG5hbWUuXG5leHBvcnQgY2xhc3MgTG9jYWxTY29wZSBleHRlbmRzIFNjb3BlIHtcbiAgcHVibGljIGdldChrZXk6IHN0cmluZyk6IGFueSB7XG4gICAgcmV0dXJuIGtleSBpbiB0aGlzLnZhbHVlcyA/IHRoaXMudmFsdWVzW2tleV0gOiB0aGlzLnBhcmVudC5nZXQoa2V5KTtcbiAgfVxufVxuXG4vLyBFdmVudHMgYW5kIGFycm93cyBpbnRyb2R1Y2UgdGVtcG9yYXJ5IGJpbmRpbmdzLiBFeGlzdGluZyBuYW1lcyBiZWxvbmcgdG9cbi8vIHRoZWlyIG5lYXJlc3QgbGV4aWNhbCBzY29wZS4gTmV2ZXIgYXNzaWduIHRocm91Z2ggYSBjb21wb25lbnQgYm91bmRhcnkuXG5leHBvcnQgY2xhc3MgQ2FsbGJhY2tTY29wZSBleHRlbmRzIExvY2FsU2NvcGUge1xuICBwdWJsaWMgc2V0KG5hbWU6IHN0cmluZywgdmFsdWU6IGFueSkge1xuICAgIGlmIChuYW1lIGluIHRoaXMudmFsdWVzKSByZXR1cm4gc3VwZXIuc2V0KG5hbWUsIHZhbHVlKTtcbiAgICBmb3IgKGxldCBzY29wZSA9IHRoaXMucGFyZW50OyBzY29wZTsgc2NvcGUgPSBzY29wZS5wYXJlbnQpIHtcbiAgICAgIGlmIChuYW1lIGluIHNjb3BlLnZhbHVlcykge1xuICAgICAgICBzY29wZS52YWx1ZXNbbmFtZV0gPSB2YWx1ZTtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuICAgICAgaWYgKFwiJGluc3RhbmNlXCIgaW4gc2NvcGUudmFsdWVzKSBicmVhaztcbiAgICB9XG4gICAgc3VwZXIuc2V0KG5hbWUsIHZhbHVlKTtcbiAgfVxufVxuIiwiaW1wb3J0ICogYXMgRXhwciBmcm9tIFwiLi90eXBlcy9leHByZXNzaW9uc1wiO1xuaW1wb3J0IHsgU2Nhbm5lciB9IGZyb20gXCIuL3NjYW5uZXJcIjtcbmltcG9ydCB7IEV4cHJlc3Npb25QYXJzZXIgYXMgUGFyc2VyIH0gZnJvbSBcIi4vZXhwcmVzc2lvbi1wYXJzZXJcIjtcbmltcG9ydCB7IFNjb3BlLCBDYWxsYmFja1Njb3BlIH0gZnJvbSBcIi4vc2NvcGVcIjtcbmltcG9ydCB7IFRva2VuVHlwZSB9IGZyb20gXCIuL3R5cGVzL3Rva2VuXCI7XG5pbXBvcnQgKiBhcyBLRXJyb3JDb2RlIGZyb20gXCIuL3R5cGVzL2NvZGVzXCI7XG5pbXBvcnQgeyBLYXNwZXJFcnJvciwgS0Vycm9yQ29kZVR5cGUgfSBmcm9tIFwiLi90eXBlcy9lcnJvclwiO1xuXG4vLyBPbmx5IGFuIHVuYnJva2VuIG1lbWJlci9jYWxsIGNoYWluIHByb3BhZ2F0ZXMgYSBzaG9ydCBjaXJjdWl0LiBBIG5vcm1hbFxuLy8gdW5kZWZpbmVkIHJlc3VsdCAoaW5jbHVkaW5nIG9uZSBmcm9tIGEgbWV0aG9kKSBzdGlsbCByZXF1aXJlcyBhIG5ldyA/LlxuY29uc3Qgc2tpcHBlZCA9IFN5bWJvbCgpO1xuY29uc3QgdW53cmFwID0gKHZhbHVlOiBhbnkpID0+IHZhbHVlID09PSBza2lwcGVkID8gdW5kZWZpbmVkIDogdmFsdWU7XG5cbmV4cG9ydCBjbGFzcyBJbnRlcnByZXRlciBpbXBsZW1lbnRzIEV4cHIuRXhwclZpc2l0b3I8YW55PiB7XG4gIHB1YmxpYyBzY29wZSA9IG5ldyBTY29wZSgpO1xuICBwcml2YXRlIHNjYW5uZXIgPSBuZXcgU2Nhbm5lcigpO1xuICBwcml2YXRlIHBhcnNlciA9IG5ldyBQYXJzZXIoKTtcblxuICAvLyBDYWNoZWQgdHJlZXMgbXVzdCBuZXZlciByZXRhaW4gY29tcG9uZW50IGluc3RhbmNlcyBvciBldmVudCBvYmplY3RzLlxuICBjb25zdHJ1Y3Rvcihwcml2YXRlIHJlY29yZFJlc3VsdHMgPSB0cnVlKSB7fVxuXG4gIC8qKiBFdmFsdWF0ZSBvbmUgZXhwcmVzc2lvbi4gQSBjb250aW51b3VzIG1lbWJlci9jYWxsIGNoYWluIHJlc29sdmVzIGFzIGEgdW5pdC4gKi9cbiAgcHVibGljIGV2YWx1YXRlKGV4cHI6IEV4cHIuRXhwcik6IGFueSB7XG4gICAgY29uc3QgcmVzdWx0ID0gZXhwci5hY2NlcHQodGhpcyk7XG4gICAgaWYgKHRoaXMucmVjb3JkUmVzdWx0cykgZXhwci5yZXN1bHQgPSByZXN1bHQ7XG4gICAgcmV0dXJuIHJlc3VsdDtcbiAgfVxuXG4gIHByaXZhdGUgbWVtYmVyKGV4cHI6IEV4cHIuR2V0LCByZWY/OiB7IHJlY2VpdmVyPzogYW55IH0pIHtcbiAgICBjb25zdCByZWNlaXZlciA9IGV4cHIuZW50aXR5IGluc3RhbmNlb2YgRXhwci5WYXJpYWJsZSA/IHRoaXMuZXZhbHVhdGUoZXhwci5lbnRpdHkpIDogdGhpcy5jaGFpbihleHByLmVudGl0eSk7XG4gICAgaWYgKHJlZikgcmVmLnJlY2VpdmVyID0gcmVjZWl2ZXI7XG4gICAgaWYgKHJlY2VpdmVyID09PSBza2lwcGVkIHx8IChyZWNlaXZlciA9PSBudWxsICYmIGV4cHIudHlwZSA9PT0gVG9rZW5UeXBlLlF1ZXN0aW9uRG90KSkgcmV0dXJuIHNraXBwZWQ7XG4gICAgcmV0dXJuIHJlY2VpdmVyW3RoaXMuZXZhbHVhdGUoZXhwci5rZXkpXTtcbiAgfVxuXG4gIHByaXZhdGUgY2hhaW4oZXhwcjogRXhwci5FeHByLCByZWY/OiB7IHJlY2VpdmVyPzogYW55IH0pOiBhbnkge1xuICAgIGxldCB2YWx1ZTtcbiAgICBpZiAoZXhwciBpbnN0YW5jZW9mIEV4cHIuR2V0KSB7XG4gICAgICB2YWx1ZSA9IHRoaXMubWVtYmVyKGV4cHIsIHJlZik7XG4gICAgfSBlbHNlIGlmIChleHByIGluc3RhbmNlb2YgRXhwci5DYWxsKSB7XG4gICAgICB2YWx1ZSA9IHRoaXMuaW52b2tlKGV4cHIuY2FsbGVlLCBleHByLmFyZ3MsIGV4cHIub3B0aW9uYWwpO1xuICAgIH0gZWxzZSBpZiAocmVmICYmIGV4cHIgaW5zdGFuY2VvZiBFeHByLkdyb3VwaW5nKSB7XG4gICAgICAvLyBQYXJlbnRoZXNlcyBlbmQgb3B0aW9uYWwgY2hhaW5pbmcgYnV0IHByZXNlcnZlIGEgbWV0aG9kIHJlY2VpdmVyLlxuICAgICAgdmFsdWUgPSB1bndyYXAodGhpcy5jaGFpbihleHByLmV4cHJlc3Npb24sIHJlZikpO1xuICAgIH0gZWxzZSB7XG4gICAgICByZXR1cm4gdGhpcy5ldmFsdWF0ZShleHByKTtcbiAgICB9XG4gICAgaWYgKHRoaXMucmVjb3JkUmVzdWx0cykgZXhwci5yZXN1bHQgPSB1bndyYXAodmFsdWUpO1xuICAgIHJldHVybiB2YWx1ZTtcbiAgfVxuXG4gIHByaXZhdGUgaW52b2tlKHRhcmdldDogRXhwci5FeHByLCBhcmdzOiBFeHByLkV4cHJbXSwgb3B0aW9uYWw6IGJvb2xlYW4sIGluaXRpYWw6IGFueVtdID0gW10pIHtcbiAgICBjb25zdCByZWY6IHsgcmVjZWl2ZXI/OiBhbnkgfSA9IHt9O1xuICAgIGNvbnN0IGZuID0gdGhpcy5jaGFpbih0YXJnZXQsIHJlZik7XG4gICAgaWYgKGZuID09PSBza2lwcGVkIHx8IChvcHRpb25hbCAmJiBmbiA9PSBudWxsKSkgcmV0dXJuIHNraXBwZWQ7XG4gICAgY29uc3QgdmFsdWVzID0gdGhpcy52YWx1ZXMoYXJncywgaW5pdGlhbCk7XG4gICAgaWYgKHR5cGVvZiBmbiAhPT0gXCJmdW5jdGlvblwiKSB7XG4gICAgICBjb25zdCBuYW1lID0gdGFyZ2V0IGluc3RhbmNlb2YgRXhwci5WYXJpYWJsZSA/IHRhcmdldC5uYW1lLmxleGVtZSA6IHVuZGVmaW5lZDtcbiAgICAgIHRoaXMuZXJyb3IoS0Vycm9yQ29kZS5OT1RfQV9GVU5DVElPTiwgeyBjYWxsZWU6IG5hbWUgPz8gZm4sIG5hbWU6IG5hbWUgfSwgdGFyZ2V0LmxpbmUpO1xuICAgIH1cbiAgICByZXR1cm4gUmVmbGVjdC5hcHBseShmbiwgcmVmLnJlY2VpdmVyLCB2YWx1ZXMpO1xuICB9XG5cbiAgcHVibGljIHZpc2l0UGlwZWxpbmVFeHByKGV4cHI6IEV4cHIuUGlwZWxpbmUpOiBhbnkge1xuICAgIGNvbnN0IGFyZ3MgPSBbdGhpcy5ldmFsdWF0ZShleHByLmxlZnQpXTtcbiAgICBjb25zdCByaWdodCA9IGV4cHIucmlnaHQ7XG4gICAgcmV0dXJuIHVud3JhcChyaWdodCBpbnN0YW5jZW9mIEV4cHIuQ2FsbFxuICAgICAgPyB0aGlzLmludm9rZShyaWdodC5jYWxsZWUsIHJpZ2h0LmFyZ3MsIHJpZ2h0Lm9wdGlvbmFsLCBhcmdzKVxuICAgICAgOiB0aGlzLmludm9rZShyaWdodCwgW10sIGZhbHNlLCBhcmdzKSk7XG4gIH1cblxuICBwdWJsaWMgdmlzaXRBcnJvd0Z1bmN0aW9uRXhwcihleHByOiBFeHByLkFycm93RnVuY3Rpb24pOiBhbnkge1xuICAgIGNvbnN0IGNhcHR1cmVkU2NvcGUgPSB0aGlzLnNjb3BlO1xuICAgIHJldHVybiAoLi4uYXJnczogYW55W10pID0+IHtcbiAgICAgIGNvbnN0IHByZXYgPSB0aGlzLnNjb3BlO1xuICAgICAgY29uc3QgbG9jYWxzID0gT2JqZWN0LmNyZWF0ZShudWxsKTtcbiAgICAgIGZvciAobGV0IGkgPSAwOyBpIDwgZXhwci5wYXJhbXMubGVuZ3RoOyBpKyspIHtcbiAgICAgICAgbG9jYWxzW2V4cHIucGFyYW1zW2ldLmxleGVtZV0gPSBhcmdzW2ldO1xuICAgICAgfVxuICAgICAgdGhpcy5zY29wZSA9IG5ldyBDYWxsYmFja1Njb3BlKGNhcHR1cmVkU2NvcGUsIGxvY2Fscyk7XG4gICAgICB0cnkge1xuICAgICAgICByZXR1cm4gdGhpcy5ldmFsdWF0ZShleHByLmJvZHkpO1xuICAgICAgfSBmaW5hbGx5IHtcbiAgICAgICAgdGhpcy5zY29wZSA9IHByZXY7XG4gICAgICB9XG4gICAgfTtcbiAgfVxuXG4gIHB1YmxpYyBlcnJvcihjb2RlOiBLRXJyb3JDb2RlVHlwZSwgYXJnczogYW55ID0ge30sIGxpbmU/OiBudW1iZXIsIGNvbD86IG51bWJlcik6IHZvaWQge1xuICAgIHRocm93IG5ldyBLYXNwZXJFcnJvcihjb2RlLCBhcmdzLCB7IGxpbmU6IGxpbmUsIGNvbDogY29sIH0pO1xuICB9XG5cbiAgcHVibGljIHZpc2l0VmFyaWFibGVFeHByKGV4cHI6IEV4cHIuVmFyaWFibGUpOiBhbnkge1xuICAgIHJldHVybiB0aGlzLnNjb3BlLmdldChleHByLm5hbWUubGV4ZW1lKTtcbiAgfVxuXG4gIHB1YmxpYyB2aXNpdEFzc2lnbkV4cHIoZXhwcjogRXhwci5Bc3NpZ24pOiBhbnkge1xuICAgIGNvbnN0IHZhbHVlID0gdGhpcy5ldmFsdWF0ZShleHByLnZhbHVlKTtcbiAgICB0aGlzLnNjb3BlLnNldChleHByLm5hbWUubGV4ZW1lLCB2YWx1ZSk7XG4gICAgcmV0dXJuIHZhbHVlO1xuICB9XG5cbiAgcHVibGljIHZpc2l0S2V5RXhwcihleHByOiBFeHByLktleSk6IGFueSB7XG4gICAgcmV0dXJuIGV4cHIubmFtZS5saXRlcmFsO1xuICB9XG5cbiAgcHVibGljIHZpc2l0R2V0RXhwcihleHByOiBFeHByLkdldCk6IGFueSB7XG4gICAgcmV0dXJuIHVud3JhcCh0aGlzLm1lbWJlcihleHByKSk7XG4gIH1cblxuICBwdWJsaWMgdmlzaXRTZXRFeHByKGV4cHI6IEV4cHIuU2V0KTogYW55IHtcbiAgICBjb25zdCBlbnRpdHkgPSB0aGlzLmV2YWx1YXRlKGV4cHIuZW50aXR5KTtcbiAgICBjb25zdCBrZXkgPSB0aGlzLmV2YWx1YXRlKGV4cHIua2V5KTtcbiAgICBjb25zdCByaHMgPSBleHByLnZhbHVlO1xuICAgIC8vIENvbXBvdW5kIGFzc2lnbm1lbnRzIHNoYXJlIHRoZSBzYW1lIHRhcmdldCBub2RlcyB3aXRoIHRoZSBiaW5hcnlcbiAgICAvLyBleHByZXNzaW9uLiBBbiBpbmRlcGVuZGVudCBSSFMgbXVzdCBzdGlsbCBldmFsdWF0ZSBpdHMgb3duIG9wZXJhbmRzLlxuICAgIGlmIChyaHMgaW5zdGFuY2VvZiBFeHByLkJpbmFyeSAmJiByaHMubGVmdCBpbnN0YW5jZW9mIEV4cHIuR2V0ICYmXG4gICAgICAgIHJocy5sZWZ0LmVudGl0eSA9PT0gZXhwci5lbnRpdHkgJiYgcmhzLmxlZnQua2V5ID09PSBleHByLmtleSkge1xuICAgICAgY29uc3QgbGVmdCA9IGVudGl0eVtrZXldO1xuICAgICAgaWYgKHRoaXMucmVjb3JkUmVzdWx0cykgcmhzLmxlZnQucmVzdWx0ID0gbGVmdDtcbiAgICAgIGNvbnN0IHZhbHVlID0gdGhpcy5iaW5hcnkocmhzLCBsZWZ0KTtcbiAgICAgIGlmICh0aGlzLnJlY29yZFJlc3VsdHMpIHJocy5yZXN1bHQgPSB2YWx1ZTtcbiAgICAgIHJldHVybiBlbnRpdHlba2V5XSA9IHZhbHVlO1xuICAgIH1cbiAgICByZXR1cm4gZW50aXR5W2tleV0gPSB0aGlzLmV2YWx1YXRlKHJocyk7XG4gIH1cblxuICBwcml2YXRlIHVwZGF0ZSh0YXJnZXQ6IEV4cHIuRXhwciwgaW5jcmVtZW50OiBudW1iZXIsIHByZWZpeDogYm9vbGVhbikge1xuICAgIGxldCByZWNlaXZlcjogYW55LCBrZXk6IFByb3BlcnR5S2V5LCB2YWx1ZTogYW55O1xuICAgIGlmICh0YXJnZXQgaW5zdGFuY2VvZiBFeHByLlZhcmlhYmxlKSB7XG4gICAgICB2YWx1ZSA9IHRoaXMuZXZhbHVhdGUodGFyZ2V0KTtcbiAgICB9IGVsc2UgaWYgKHRhcmdldCBpbnN0YW5jZW9mIEV4cHIuR2V0KSB7XG4gICAgICByZWNlaXZlciA9IHRoaXMuZXZhbHVhdGUodGFyZ2V0LmVudGl0eSk7XG4gICAgICBrZXkgPSB0aGlzLmV2YWx1YXRlKHRhcmdldC5rZXkpO1xuICAgICAgdmFsdWUgPSByZWNlaXZlcltrZXldO1xuICAgICAgaWYgKHRoaXMucmVjb3JkUmVzdWx0cykgdGFyZ2V0LnJlc3VsdCA9IHZhbHVlO1xuICAgIH0gZWxzZSBpZiAocHJlZml4KSB7XG4gICAgICByZXR1cm4gdGhpcy5lcnJvcihLRXJyb3JDb2RlLklOVkFMSURfUFJFRklYX1JWQUxVRSwgeyByaWdodDogdGFyZ2V0IH0sIHRhcmdldC5saW5lKTtcbiAgICB9IGVsc2Uge1xuICAgICAgcmV0dXJuIHRoaXMuZXJyb3IoS0Vycm9yQ29kZS5JTlZBTElEX1BPU1RGSVhfTFZBTFVFLCB7IGVudGl0eTogdGFyZ2V0IH0sIHRhcmdldC5saW5lKTtcbiAgICB9XG5cbiAgICBjb25zdCBwcmV2aW91cyA9IGluY3JlbWVudCA9PT0gMSA/IHZhbHVlKysgOiB2YWx1ZS0tO1xuICAgIGlmICh0YXJnZXQgaW5zdGFuY2VvZiBFeHByLlZhcmlhYmxlKSB0aGlzLnNjb3BlLnNldCh0YXJnZXQubmFtZS5sZXhlbWUsIHZhbHVlKTtcbiAgICBlbHNlIHJlY2VpdmVyW2tleV0gPSB2YWx1ZTtcbiAgICByZXR1cm4gcHJlZml4ID8gdmFsdWUgOiBwcmV2aW91cztcbiAgfVxuXG4gIHB1YmxpYyB2aXNpdFBvc3RmaXhFeHByKGV4cHI6IEV4cHIuUG9zdGZpeCk6IGFueSB7XG4gICAgcmV0dXJuIHRoaXMudXBkYXRlKGV4cHIuZW50aXR5LCBleHByLmluY3JlbWVudCwgZmFsc2UpO1xuICB9XG5cbiAgcHJpdmF0ZSB2YWx1ZXMoZXhwcmVzc2lvbnM6IEV4cHIuRXhwcltdLCB2YWx1ZXM6IGFueVtdID0gW10pIHtcbiAgICBmb3IgKGNvbnN0IGV4cHIgb2YgZXhwcmVzc2lvbnMpIHtcbiAgICAgIGlmIChleHByIGluc3RhbmNlb2YgRXhwci5TcHJlYWQpIHZhbHVlcy5wdXNoKC4uLnRoaXMuZXZhbHVhdGUoZXhwci52YWx1ZSkpO1xuICAgICAgZWxzZSB2YWx1ZXMucHVzaCh0aGlzLmV2YWx1YXRlKGV4cHIpKTtcbiAgICB9XG4gICAgcmV0dXJuIHZhbHVlcztcbiAgfVxuXG4gIHB1YmxpYyB2aXNpdExpc3RFeHByKGV4cHI6IEV4cHIuTGlzdCk6IGFueSB7XG4gICAgcmV0dXJuIHRoaXMudmFsdWVzKGV4cHIudmFsdWUpO1xuICB9XG5cbiAgcHVibGljIHZpc2l0U3ByZWFkRXhwcihleHByOiBFeHByLlNwcmVhZCk6IGFueSB7XG4gICAgcmV0dXJuIHRoaXMuZXZhbHVhdGUoZXhwci52YWx1ZSk7XG4gIH1cblxuICBwcm90ZWN0ZWQgdGVtcGxhdGVQYXJzZShzb3VyY2U6IHN0cmluZywgZWFjaCA9IGZhbHNlKSB7XG4gICAgY29uc3QgdG9rZW5zID0gdGhpcy5zY2FubmVyLnNjYW4oc291cmNlKTtcbiAgICByZXR1cm4gZWFjaCA/IFt0aGlzLnBhcnNlci5mb3JlYWNoKHRva2Vucywgc291cmNlKV0gOiB0aGlzLnBhcnNlci5wYXJzZSh0b2tlbnMsIHNvdXJjZSk7XG4gIH1cblxuICBwcm90ZWN0ZWQgaW50ZXJwb2xhdGVUZW1wbGF0ZSh0ZXh0OiBzdHJpbmcpOiBzdHJpbmcge1xuICAgIHJldHVybiB0ZXh0LnJlcGxhY2UoL1xce1xceyhbXFxzXFxTXSs/KVxcfVxcfS9nLCAoXywgc291cmNlKSA9PiB7XG4gICAgICBsZXQgcmVzdWx0ID0gXCJcIjtcbiAgICAgIGZvciAoY29uc3QgZXhwcmVzc2lvbiBvZiB0aGlzLnRlbXBsYXRlUGFyc2Uoc291cmNlKSkgcmVzdWx0ICs9IFN0cmluZyh0aGlzLmV2YWx1YXRlKGV4cHJlc3Npb24pKTtcbiAgICAgIHJldHVybiByZXN1bHQ7XG4gICAgfSk7XG4gIH1cblxuICBwdWJsaWMgdmlzaXRUZW1wbGF0ZUV4cHIoZXhwcjogRXhwci5UZW1wbGF0ZSk6IGFueSB7XG4gICAgcmV0dXJuIHRoaXMuaW50ZXJwb2xhdGVUZW1wbGF0ZShleHByLnZhbHVlKTtcbiAgfVxuXG4gIHB1YmxpYyB2aXNpdEJpbmFyeUV4cHIoZXhwcjogRXhwci5CaW5hcnkpOiBhbnkge1xuICAgIHJldHVybiB0aGlzLmJpbmFyeShleHByLCB0aGlzLmV2YWx1YXRlKGV4cHIubGVmdCkpO1xuICB9XG5cbiAgcHJpdmF0ZSBiaW5hcnkoZXhwcjogRXhwci5CaW5hcnksIGxlZnQ6IGFueSkge1xuICAgIGNvbnN0IHJpZ2h0ID0gdGhpcy5ldmFsdWF0ZShleHByLnJpZ2h0KTtcblxuICAgIHN3aXRjaCAoZXhwci5vcGVyYXRvci50eXBlKSB7XG4gICAgICBjYXNlIFRva2VuVHlwZS5NaW51czpcbiAgICAgIGNhc2UgVG9rZW5UeXBlLk1pbnVzRXF1YWw6XG4gICAgICAgIHJldHVybiBsZWZ0IC0gcmlnaHQ7XG4gICAgICBjYXNlIFRva2VuVHlwZS5TbGFzaDpcbiAgICAgIGNhc2UgVG9rZW5UeXBlLlNsYXNoRXF1YWw6XG4gICAgICAgIHJldHVybiBsZWZ0IC8gcmlnaHQ7XG4gICAgICBjYXNlIFRva2VuVHlwZS5TdGFyOlxuICAgICAgY2FzZSBUb2tlblR5cGUuU3RhckVxdWFsOlxuICAgICAgICByZXR1cm4gbGVmdCAqIHJpZ2h0O1xuICAgICAgY2FzZSBUb2tlblR5cGUuUGVyY2VudDpcbiAgICAgIGNhc2UgVG9rZW5UeXBlLlBlcmNlbnRFcXVhbDpcbiAgICAgICAgcmV0dXJuIGxlZnQgJSByaWdodDtcbiAgICAgIGNhc2UgVG9rZW5UeXBlLlBsdXM6XG4gICAgICBjYXNlIFRva2VuVHlwZS5QbHVzRXF1YWw6XG4gICAgICAgIHJldHVybiBsZWZ0ICsgcmlnaHQ7XG4gICAgICBjYXNlIFRva2VuVHlwZS5QaXBlOlxuICAgICAgICByZXR1cm4gbGVmdCB8IHJpZ2h0O1xuICAgICAgY2FzZSBUb2tlblR5cGUuQ2FyZXQ6XG4gICAgICAgIHJldHVybiBsZWZ0IF4gcmlnaHQ7XG4gICAgICBjYXNlIFRva2VuVHlwZS5HcmVhdGVyOlxuICAgICAgICByZXR1cm4gbGVmdCA+IHJpZ2h0O1xuICAgICAgY2FzZSBUb2tlblR5cGUuR3JlYXRlckVxdWFsOlxuICAgICAgICByZXR1cm4gbGVmdCA+PSByaWdodDtcbiAgICAgIGNhc2UgVG9rZW5UeXBlLkxlc3M6XG4gICAgICAgIHJldHVybiBsZWZ0IDwgcmlnaHQ7XG4gICAgICBjYXNlIFRva2VuVHlwZS5MZXNzRXF1YWw6XG4gICAgICAgIHJldHVybiBsZWZ0IDw9IHJpZ2h0O1xuICAgICAgY2FzZSBUb2tlblR5cGUuRXF1YWxFcXVhbDpcbiAgICAgIGNhc2UgVG9rZW5UeXBlLkVxdWFsRXF1YWxFcXVhbDpcbiAgICAgICAgcmV0dXJuIGxlZnQgPT09IHJpZ2h0O1xuICAgICAgY2FzZSBUb2tlblR5cGUuQmFuZ0VxdWFsOlxuICAgICAgY2FzZSBUb2tlblR5cGUuQmFuZ0VxdWFsRXF1YWw6XG4gICAgICAgIHJldHVybiBsZWZ0ICE9PSByaWdodDtcbiAgICAgIGNhc2UgVG9rZW5UeXBlLkluc3RhbmNlb2Y6XG4gICAgICAgIHJldHVybiBsZWZ0IGluc3RhbmNlb2YgcmlnaHQ7XG4gICAgICBjYXNlIFRva2VuVHlwZS5JbjpcbiAgICAgICAgcmV0dXJuIGxlZnQgaW4gcmlnaHQ7XG4gICAgICBjYXNlIFRva2VuVHlwZS5MZWZ0U2hpZnQ6XG4gICAgICAgIHJldHVybiBsZWZ0IDw8IHJpZ2h0O1xuICAgICAgY2FzZSBUb2tlblR5cGUuUmlnaHRTaGlmdDpcbiAgICAgICAgcmV0dXJuIGxlZnQgPj4gcmlnaHQ7XG4gICAgICBkZWZhdWx0OlxuICAgICAgICB0aGlzLmVycm9yKEtFcnJvckNvZGUuVU5LTk9XTl9CSU5BUllfT1BFUkFUT1IsIHsgb3BlcmF0b3I6IGV4cHIub3BlcmF0b3IgfSwgZXhwci5saW5lKTtcbiAgICAgICAgcmV0dXJuIG51bGw7IC8vIHVucmVhY2hhYmxlXG4gICAgfVxuICB9XG5cbiAgcHVibGljIHZpc2l0TG9naWNhbEV4cHIoZXhwcjogRXhwci5Mb2dpY2FsKTogYW55IHtcbiAgICBjb25zdCBsZWZ0ID0gdGhpcy5ldmFsdWF0ZShleHByLmxlZnQpO1xuXG4gICAgaWYgKGV4cHIub3BlcmF0b3IudHlwZSA9PT0gVG9rZW5UeXBlLk9yKSB7XG4gICAgICBpZiAobGVmdCkge1xuICAgICAgICByZXR1cm4gbGVmdDtcbiAgICAgIH1cbiAgICB9IGVsc2Uge1xuICAgICAgaWYgKCFsZWZ0KSB7XG4gICAgICAgIHJldHVybiBsZWZ0O1xuICAgICAgfVxuICAgIH1cblxuICAgIHJldHVybiB0aGlzLmV2YWx1YXRlKGV4cHIucmlnaHQpO1xuICB9XG5cbiAgcHVibGljIHZpc2l0VGVybmFyeUV4cHIoZXhwcjogRXhwci5UZXJuYXJ5KTogYW55IHtcbiAgICByZXR1cm4gdGhpcy5ldmFsdWF0ZShleHByLmNvbmRpdGlvbilcbiAgICAgID8gdGhpcy5ldmFsdWF0ZShleHByLnRoZW5FeHByKVxuICAgICAgOiB0aGlzLmV2YWx1YXRlKGV4cHIuZWxzZUV4cHIpO1xuICB9XG5cbiAgcHVibGljIHZpc2l0TnVsbENvYWxlc2NpbmdFeHByKGV4cHI6IEV4cHIuTnVsbENvYWxlc2NpbmcpOiBhbnkge1xuICAgIGNvbnN0IGxlZnQgPSB0aGlzLmV2YWx1YXRlKGV4cHIubGVmdCk7XG4gICAgaWYgKGxlZnQgPT0gbnVsbCkge1xuICAgICAgcmV0dXJuIHRoaXMuZXZhbHVhdGUoZXhwci5yaWdodCk7XG4gICAgfVxuICAgIHJldHVybiBsZWZ0O1xuICB9XG5cbiAgcHVibGljIHZpc2l0R3JvdXBpbmdFeHByKGV4cHI6IEV4cHIuR3JvdXBpbmcpOiBhbnkge1xuICAgIHJldHVybiB0aGlzLmV2YWx1YXRlKGV4cHIuZXhwcmVzc2lvbik7XG4gIH1cblxuICBwdWJsaWMgdmlzaXRMaXRlcmFsRXhwcihleHByOiBFeHByLkxpdGVyYWwpOiBhbnkge1xuICAgIHJldHVybiBleHByLnZhbHVlO1xuICB9XG5cbiAgcHVibGljIHZpc2l0VW5hcnlFeHByKGV4cHI6IEV4cHIuVW5hcnkpOiBhbnkge1xuICAgIHN3aXRjaCAoZXhwci5vcGVyYXRvci50eXBlKSB7XG4gICAgICBjYXNlIFRva2VuVHlwZS5NaW51czpcbiAgICAgICAgcmV0dXJuIC10aGlzLmV2YWx1YXRlKGV4cHIucmlnaHQpO1xuICAgICAgY2FzZSBUb2tlblR5cGUuQmFuZzpcbiAgICAgICAgcmV0dXJuICF0aGlzLmV2YWx1YXRlKGV4cHIucmlnaHQpO1xuICAgICAgY2FzZSBUb2tlblR5cGUuVGlsZGU6XG4gICAgICAgIHJldHVybiB+dGhpcy5ldmFsdWF0ZShleHByLnJpZ2h0KTtcbiAgICAgIGNhc2UgVG9rZW5UeXBlLlBsdXNQbHVzOlxuICAgICAgY2FzZSBUb2tlblR5cGUuTWludXNNaW51czpcbiAgICAgICAgcmV0dXJuIHRoaXMudXBkYXRlKGV4cHIucmlnaHQsIGV4cHIub3BlcmF0b3IudHlwZSA9PT0gVG9rZW5UeXBlLlBsdXNQbHVzID8gMSA6IC0xLCB0cnVlKTtcbiAgICAgIGRlZmF1bHQ6XG4gICAgICAgIHRoaXMuZXJyb3IoS0Vycm9yQ29kZS5VTktOT1dOX1VOQVJZX09QRVJBVE9SLCB7IG9wZXJhdG9yOiBleHByLm9wZXJhdG9yIH0sIGV4cHIubGluZSk7XG4gICAgICAgIHJldHVybiBudWxsOyAvLyBzaG91bGQgYmUgdW5yZWFjaGFibGVcbiAgICB9XG4gIH1cblxuICBwdWJsaWMgdmlzaXRDYWxsRXhwcihleHByOiBFeHByLkNhbGwpOiBhbnkge1xuICAgIHJldHVybiB1bndyYXAodGhpcy5pbnZva2UoZXhwci5jYWxsZWUsIGV4cHIuYXJncywgZXhwci5vcHRpb25hbCkpO1xuICB9XG5cbiAgcHVibGljIHZpc2l0TmV3RXhwcihleHByOiBFeHByLk5ldyk6IGFueSB7XG4gICAgY29uc3QgY2xhenogPSB0aGlzLmV2YWx1YXRlKGV4cHIuY2xhenopO1xuXG4gICAgaWYgKHR5cGVvZiBjbGF6eiAhPT0gXCJmdW5jdGlvblwiKSB7XG4gICAgICB0aGlzLmVycm9yKFxuICAgICAgICBLRXJyb3JDb2RlLk5PVF9BX0NMQVNTLFxuICAgICAgICB7IGNsYXp6OiBjbGF6eiB9LFxuICAgICAgICBleHByLmxpbmVcbiAgICAgICk7XG4gICAgfVxuXG4gICAgcmV0dXJuIG5ldyBjbGF6eiguLi50aGlzLnZhbHVlcyhleHByLmFyZ3MpKTtcbiAgfVxuXG4gIHB1YmxpYyB2aXNpdERpY3Rpb25hcnlFeHByKGV4cHI6IEV4cHIuRGljdGlvbmFyeSk6IGFueSB7XG4gICAgY29uc3QgZGljdDogYW55ID0ge307XG4gICAgZm9yIChjb25zdCBwcm9wZXJ0eSBvZiBleHByLnByb3BlcnRpZXMpIHtcbiAgICAgIGlmIChwcm9wZXJ0eSBpbnN0YW5jZW9mIEV4cHIuU3ByZWFkKSB7XG4gICAgICAgIE9iamVjdC5hc3NpZ24oZGljdCwgdGhpcy5ldmFsdWF0ZSgocHJvcGVydHkgYXMgRXhwci5TcHJlYWQpLnZhbHVlKSk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICBjb25zdCBrZXkgPSB0aGlzLmV2YWx1YXRlKChwcm9wZXJ0eSBhcyBFeHByLlNldCkua2V5KTtcbiAgICAgICAgY29uc3QgdmFsdWUgPSB0aGlzLmV2YWx1YXRlKChwcm9wZXJ0eSBhcyBFeHByLlNldCkudmFsdWUpO1xuICAgICAgICBkaWN0W2tleV0gPSB2YWx1ZTtcbiAgICAgIH1cbiAgICB9XG4gICAgcmV0dXJuIGRpY3Q7XG4gIH1cblxuICBwdWJsaWMgdmlzaXRUeXBlb2ZFeHByKGV4cHI6IEV4cHIuVHlwZW9mKTogYW55IHtcbiAgICByZXR1cm4gdHlwZW9mIHRoaXMuZXZhbHVhdGUoZXhwci52YWx1ZSk7XG4gIH1cblxuICBwdWJsaWMgdmlzaXRFYWNoRXhwcihleHByOiBFeHByLkVhY2gpOiBhbnkge1xuICAgIHJldHVybiBbXG4gICAgICBleHByLm5hbWUubGV4ZW1lLFxuICAgICAgZXhwci5rZXkgPyBleHByLmtleS5sZXhlbWUgOiBudWxsLFxuICAgICAgdGhpcy5ldmFsdWF0ZShleHByLml0ZXJhYmxlKSxcbiAgICBdO1xuICB9XG5cbiAgdmlzaXRWb2lkRXhwcihleHByOiBFeHByLlZvaWQpOiBhbnkge1xuICAgIHRoaXMuZXZhbHVhdGUoZXhwci52YWx1ZSk7XG4gICAgcmV0dXJuIFwiXCI7XG4gIH1cblxuICB2aXNpdERlYnVnRXhwcihleHByOiBFeHByLlZvaWQpOiBhbnkge1xuICAgIGNvbnN0IHJlc3VsdCA9IHRoaXMuZXZhbHVhdGUoZXhwci52YWx1ZSk7XG4gICAgY29uc29sZS5sb2cocmVzdWx0KTtcbiAgICByZXR1cm4gXCJcIjtcbiAgfVxufVxuXG4vLyBUaGUgcmVuZGVyZXIgcmV1c2VzIHN5bnRheCB0cmVlcyBhY3Jvc3Mgc2NvcGVzLiBTdGFuZGFsb25lIGludGVycHJldGVyc1xuLy8gY2FuIHJlY29yZCByZXN1bHRzIG9uIHRob3NlIHRyZWVzLCBzbyBvbmx5IGNhY2hlIGluIHRoaXMgaW1wbGVtZW50YXRpb24uXG5leHBvcnQgY2xhc3MgVGVtcGxhdGVJbnRlcnByZXRlciBleHRlbmRzIEludGVycHJldGVyIHtcbiAgcHJpdmF0ZSBleHByZXNzaW9ucyA9IG5ldyBNYXA8c3RyaW5nLCBFeHByLkV4cHJbXT4oKTtcblxuICBjb25zdHJ1Y3RvcigpIHsgc3VwZXIoZmFsc2UpOyB9XG5cbiAgcHJvdGVjdGVkIHRlbXBsYXRlUGFyc2Uoc291cmNlOiBzdHJpbmcsIGVhY2ggPSBmYWxzZSkge1xuICAgIGNvbnN0IGtleSA9IChlYWNoID8gXCJlYWNoOlwiIDogXCJleHByOlwiKSArIHNvdXJjZTtcbiAgICBjb25zdCBjYWNoZWQgPSB0aGlzLmV4cHJlc3Npb25zLmdldChrZXkpO1xuICAgIGlmIChjYWNoZWQpIHJldHVybiBjYWNoZWQ7XG4gICAgY29uc3QgZXhwcmVzc2lvbnMgPSBzdXBlci50ZW1wbGF0ZVBhcnNlKHNvdXJjZSwgZWFjaCk7XG4gICAgaWYgKHRoaXMuZXhwcmVzc2lvbnMuc2l6ZSA+PSA1MTIpIHRoaXMuZXhwcmVzc2lvbnMuZGVsZXRlKHRoaXMuZXhwcmVzc2lvbnMua2V5cygpLm5leHQoKS52YWx1ZSEpO1xuICAgIHRoaXMuZXhwcmVzc2lvbnMuc2V0KGtleSwgZXhwcmVzc2lvbnMpO1xuICAgIHJldHVybiBleHByZXNzaW9ucztcbiAgfVxuXG4gIHB1YmxpYyBleGVjdXRlKHNvdXJjZTogc3RyaW5nLCBzY29wZSA9IHRoaXMuc2NvcGUsIGVhY2ggPSBmYWxzZSkge1xuICAgIGNvbnN0IHByZXZpb3VzID0gdGhpcy5zY29wZTtcbiAgICB0aGlzLnNjb3BlID0gc2NvcGU7XG4gICAgdHJ5IHtcbiAgICAgIGxldCByZXN1bHQ7XG4gICAgICBmb3IgKGNvbnN0IGV4cHJlc3Npb24gb2YgdGhpcy50ZW1wbGF0ZVBhcnNlKHNvdXJjZSwgZWFjaCkpIHJlc3VsdCA9IHRoaXMuZXZhbHVhdGUoZXhwcmVzc2lvbik7XG4gICAgICByZXR1cm4gcmVzdWx0O1xuICAgIH0gZmluYWxseSB7XG4gICAgICB0aGlzLnNjb3BlID0gcHJldmlvdXM7XG4gICAgfVxuICB9XG5cbiAgcHVibGljIHJlbmRlcih0ZXh0OiBzdHJpbmcpIHtcbiAgICByZXR1cm4gdGhpcy5pbnRlcnBvbGF0ZVRlbXBsYXRlKHRleHQpO1xuICB9XG59XG4iLCJleHBvcnQgYWJzdHJhY3QgY2xhc3MgS05vZGUge1xuICAgIHB1YmxpYyBsaW5lOiBudW1iZXI7XG4gICAgcHVibGljIHR5cGU6IHN0cmluZztcbiAgICBwdWJsaWMgYWJzdHJhY3QgYWNjZXB0PFI+KHZpc2l0b3I6IEtOb2RlVmlzaXRvcjxSPiwgcGFyZW50PzogTm9kZSk6IFI7XG59XG5cbmV4cG9ydCBpbnRlcmZhY2UgS05vZGVWaXNpdG9yPFI+IHtcbiAgICB2aXNpdEVsZW1lbnRLTm9kZShrbm9kZTogRWxlbWVudCwgcGFyZW50PzogTm9kZSk6IFI7XG4gICAgdmlzaXRBdHRyaWJ1dGVLTm9kZShrbm9kZTogQXR0cmlidXRlLCBwYXJlbnQ/OiBOb2RlKTogUjtcbiAgICB2aXNpdFRleHRLTm9kZShrbm9kZTogVGV4dCwgcGFyZW50PzogTm9kZSk6IFI7XG4gICAgdmlzaXRDb21tZW50S05vZGUoa25vZGU6IENvbW1lbnQsIHBhcmVudD86IE5vZGUpOiBSO1xuICAgIHZpc2l0RG9jdHlwZUtOb2RlKGtub2RlOiBEb2N0eXBlLCBwYXJlbnQ/OiBOb2RlKTogUjtcbn1cblxuZXhwb3J0IGNsYXNzIEVsZW1lbnQgZXh0ZW5kcyBLTm9kZSB7XG4gICAgcHVibGljIG5hbWU6IHN0cmluZztcbiAgICBwdWJsaWMgYXR0cmlidXRlczogS05vZGVbXTtcbiAgICBwdWJsaWMgY2hpbGRyZW46IEtOb2RlW107XG4gICAgcHVibGljIHNlbGY6IGJvb2xlYW47XG5cbiAgICBjb25zdHJ1Y3RvcihuYW1lOiBzdHJpbmcsIGF0dHJpYnV0ZXM6IEtOb2RlW10sIGNoaWxkcmVuOiBLTm9kZVtdLCBzZWxmOiBib29sZWFuLCBsaW5lOiBudW1iZXIgPSAwKSB7XG4gICAgICAgIHN1cGVyKCk7XG4gICAgICAgIHRoaXMudHlwZSA9ICdlbGVtZW50JztcbiAgICAgICAgdGhpcy5uYW1lID0gbmFtZTtcbiAgICAgICAgdGhpcy5hdHRyaWJ1dGVzID0gYXR0cmlidXRlcztcbiAgICAgICAgdGhpcy5jaGlsZHJlbiA9IGNoaWxkcmVuO1xuICAgICAgICB0aGlzLnNlbGYgPSBzZWxmO1xuICAgICAgICB0aGlzLmxpbmUgPSBsaW5lO1xuICAgIH1cblxuICAgIHB1YmxpYyBhY2NlcHQ8Uj4odmlzaXRvcjogS05vZGVWaXNpdG9yPFI+LCBwYXJlbnQ/OiBOb2RlKTogUiB7XG4gICAgICAgIHJldHVybiB2aXNpdG9yLnZpc2l0RWxlbWVudEtOb2RlKHRoaXMsIHBhcmVudCk7XG4gICAgfVxuXG4gICAgcHVibGljIHRvU3RyaW5nKCk6IHN0cmluZyB7XG4gICAgICAgIHJldHVybiAnS05vZGUuRWxlbWVudCc7XG4gICAgfVxufVxuXG5leHBvcnQgY2xhc3MgQXR0cmlidXRlIGV4dGVuZHMgS05vZGUge1xuICAgIHB1YmxpYyBuYW1lOiBzdHJpbmc7XG4gICAgcHVibGljIHZhbHVlOiBzdHJpbmc7XG5cbiAgICBjb25zdHJ1Y3RvcihuYW1lOiBzdHJpbmcsIHZhbHVlOiBzdHJpbmcsIGxpbmU6IG51bWJlciA9IDApIHtcbiAgICAgICAgc3VwZXIoKTtcbiAgICAgICAgdGhpcy50eXBlID0gJ2F0dHJpYnV0ZSc7XG4gICAgICAgIHRoaXMubmFtZSA9IG5hbWU7XG4gICAgICAgIHRoaXMudmFsdWUgPSB2YWx1ZTtcbiAgICAgICAgdGhpcy5saW5lID0gbGluZTtcbiAgICB9XG5cbiAgICBwdWJsaWMgYWNjZXB0PFI+KHZpc2l0b3I6IEtOb2RlVmlzaXRvcjxSPiwgcGFyZW50PzogTm9kZSk6IFIge1xuICAgICAgICByZXR1cm4gdmlzaXRvci52aXNpdEF0dHJpYnV0ZUtOb2RlKHRoaXMsIHBhcmVudCk7XG4gICAgfVxuXG4gICAgcHVibGljIHRvU3RyaW5nKCk6IHN0cmluZyB7XG4gICAgICAgIHJldHVybiAnS05vZGUuQXR0cmlidXRlJztcbiAgICB9XG59XG5cbmV4cG9ydCBjbGFzcyBUZXh0IGV4dGVuZHMgS05vZGUge1xuICAgIHB1YmxpYyB2YWx1ZTogc3RyaW5nO1xuXG4gICAgY29uc3RydWN0b3IodmFsdWU6IHN0cmluZywgbGluZTogbnVtYmVyID0gMCkge1xuICAgICAgICBzdXBlcigpO1xuICAgICAgICB0aGlzLnR5cGUgPSAndGV4dCc7XG4gICAgICAgIHRoaXMudmFsdWUgPSB2YWx1ZTtcbiAgICAgICAgdGhpcy5saW5lID0gbGluZTtcbiAgICB9XG5cbiAgICBwdWJsaWMgYWNjZXB0PFI+KHZpc2l0b3I6IEtOb2RlVmlzaXRvcjxSPiwgcGFyZW50PzogTm9kZSk6IFIge1xuICAgICAgICByZXR1cm4gdmlzaXRvci52aXNpdFRleHRLTm9kZSh0aGlzLCBwYXJlbnQpO1xuICAgIH1cblxuICAgIHB1YmxpYyB0b1N0cmluZygpOiBzdHJpbmcge1xuICAgICAgICByZXR1cm4gJ0tOb2RlLlRleHQnO1xuICAgIH1cbn1cblxuZXhwb3J0IGNsYXNzIENvbW1lbnQgZXh0ZW5kcyBLTm9kZSB7XG4gICAgcHVibGljIHZhbHVlOiBzdHJpbmc7XG5cbiAgICBjb25zdHJ1Y3Rvcih2YWx1ZTogc3RyaW5nLCBsaW5lOiBudW1iZXIgPSAwKSB7XG4gICAgICAgIHN1cGVyKCk7XG4gICAgICAgIHRoaXMudHlwZSA9ICdjb21tZW50JztcbiAgICAgICAgdGhpcy52YWx1ZSA9IHZhbHVlO1xuICAgICAgICB0aGlzLmxpbmUgPSBsaW5lO1xuICAgIH1cblxuICAgIHB1YmxpYyBhY2NlcHQ8Uj4odmlzaXRvcjogS05vZGVWaXNpdG9yPFI+LCBwYXJlbnQ/OiBOb2RlKTogUiB7XG4gICAgICAgIHJldHVybiB2aXNpdG9yLnZpc2l0Q29tbWVudEtOb2RlKHRoaXMsIHBhcmVudCk7XG4gICAgfVxuXG4gICAgcHVibGljIHRvU3RyaW5nKCk6IHN0cmluZyB7XG4gICAgICAgIHJldHVybiAnS05vZGUuQ29tbWVudCc7XG4gICAgfVxufVxuXG5leHBvcnQgY2xhc3MgRG9jdHlwZSBleHRlbmRzIEtOb2RlIHtcbiAgICBwdWJsaWMgdmFsdWU6IHN0cmluZztcblxuICAgIGNvbnN0cnVjdG9yKHZhbHVlOiBzdHJpbmcsIGxpbmU6IG51bWJlciA9IDApIHtcbiAgICAgICAgc3VwZXIoKTtcbiAgICAgICAgdGhpcy50eXBlID0gJ2RvY3R5cGUnO1xuICAgICAgICB0aGlzLnZhbHVlID0gdmFsdWU7XG4gICAgICAgIHRoaXMubGluZSA9IGxpbmU7XG4gICAgfVxuXG4gICAgcHVibGljIGFjY2VwdDxSPih2aXNpdG9yOiBLTm9kZVZpc2l0b3I8Uj4sIHBhcmVudD86IE5vZGUpOiBSIHtcbiAgICAgICAgcmV0dXJuIHZpc2l0b3IudmlzaXREb2N0eXBlS05vZGUodGhpcywgcGFyZW50KTtcbiAgICB9XG5cbiAgICBwdWJsaWMgdG9TdHJpbmcoKTogc3RyaW5nIHtcbiAgICAgICAgcmV0dXJuICdLTm9kZS5Eb2N0eXBlJztcbiAgICB9XG59XG5cbiIsImltcG9ydCAqIGFzIEtFcnJvckNvZGUgZnJvbSBcIi4vdHlwZXMvY29kZXNcIjtcbmltcG9ydCB7IEthc3BlckVycm9yLCBLRXJyb3JDb2RlVHlwZSB9IGZyb20gXCIuL3R5cGVzL2Vycm9yXCI7XG5pbXBvcnQgKiBhcyBOb2RlIGZyb20gXCIuL3R5cGVzL25vZGVzXCI7XG5pbXBvcnQgeyBTZWxmQ2xvc2luZ1RhZ3MsIFdoaXRlU3BhY2VzIH0gZnJvbSBcIi4vdHlwZXMvdG9rZW5cIjtcblxuZXhwb3J0IGNsYXNzIFRlbXBsYXRlUGFyc2VyIHtcbiAgcHVibGljIGN1cnJlbnQ6IG51bWJlcjtcbiAgcHVibGljIGxpbmU6IG51bWJlcjtcbiAgcHVibGljIGNvbDogbnVtYmVyO1xuICBwdWJsaWMgc291cmNlOiBzdHJpbmc7XG4gIHB1YmxpYyBub2RlczogTm9kZS5LTm9kZVtdO1xuXG4gIHB1YmxpYyBwYXJzZShzb3VyY2U6IHN0cmluZyk6IE5vZGUuS05vZGVbXSB7XG4gICAgdGhpcy5jdXJyZW50ID0gMDtcbiAgICB0aGlzLmxpbmUgPSAxO1xuICAgIHRoaXMuY29sID0gMTtcbiAgICB0aGlzLnNvdXJjZSA9IHNvdXJjZTtcbiAgICB0aGlzLm5vZGVzID0gW107XG5cbiAgICB3aGlsZSAoIXRoaXMuZW9mKCkpIHtcbiAgICAgIGNvbnN0IG5vZGUgPSB0aGlzLm5vZGUoKTtcbiAgICAgIGlmIChub2RlID09PSBudWxsKSB7XG4gICAgICAgIGNvbnRpbnVlO1xuICAgICAgfVxuICAgICAgdGhpcy5ub2Rlcy5wdXNoKG5vZGUpO1xuICAgIH1cbiAgICB0aGlzLnNvdXJjZSA9IFwiXCI7XG4gICAgcmV0dXJuIHRoaXMubm9kZXM7XG4gIH1cblxuICBwcml2YXRlIG1hdGNoKHRleHQ6IHN0cmluZyk6IGJvb2xlYW4ge1xuICAgIGlmICghdGhpcy5jaGVjayh0ZXh0KSkgcmV0dXJuIGZhbHNlO1xuICAgIHRoaXMuY3VycmVudCArPSB0ZXh0Lmxlbmd0aDtcbiAgICB0aGlzLmNvbCArPSB0ZXh0Lmxlbmd0aDtcbiAgICByZXR1cm4gdHJ1ZTtcbiAgfVxuXG4gIHByaXZhdGUgYWR2YW5jZShlb2ZFcnJvcjogc3RyaW5nID0gXCJcIik6IHZvaWQge1xuICAgIGlmICh0aGlzLmVvZigpKSB7XG4gICAgICB0aGlzLmVycm9yKEtFcnJvckNvZGUuVU5FWFBFQ1RFRF9FT0YsIHsgZW9mRXJyb3I6IGVvZkVycm9yIH0pO1xuICAgIH1cbiAgICBpZiAodGhpcy5zb3VyY2VbdGhpcy5jdXJyZW50XSA9PT0gXCJcXG5cIikge1xuICAgICAgdGhpcy5saW5lICs9IDE7XG4gICAgICB0aGlzLmNvbCA9IDA7XG4gICAgfVxuICAgIHRoaXMuY3VycmVudCsrO1xuICAgIHRoaXMuY29sKys7XG4gIH1cblxuICBwcml2YXRlIGNoZWNrKHRleHQ6IHN0cmluZyk6IGJvb2xlYW4ge1xuICAgIHJldHVybiB0aGlzLnNvdXJjZS5zdGFydHNXaXRoKHRleHQsIHRoaXMuY3VycmVudCk7XG4gIH1cblxuICBwcml2YXRlIGVvZigpOiBib29sZWFuIHtcbiAgICByZXR1cm4gdGhpcy5jdXJyZW50ID49IHRoaXMuc291cmNlLmxlbmd0aDtcbiAgfVxuXG4gIHByaXZhdGUgZXJyb3IoY29kZTogS0Vycm9yQ29kZVR5cGUsIGFyZ3M6IGFueSA9IHt9KTogYW55IHtcbiAgICB0aHJvdyBuZXcgS2FzcGVyRXJyb3IoY29kZSwgYXJncywgeyBsaW5lOiB0aGlzLmxpbmUsIGNvbDogdGhpcy5jb2wsIHNvdXJjZTogdGhpcy5zb3VyY2UgfSk7XG4gIH1cblxuICBwcml2YXRlIG5vZGUoKTogTm9kZS5LTm9kZSB7XG4gICAgdGhpcy53aGl0ZXNwYWNlKCk7XG4gICAgbGV0IG5vZGU6IE5vZGUuS05vZGU7XG5cbiAgICBpZiAodGhpcy5tYXRjaChcIjwvXCIpKSB7XG4gICAgICB0aGlzLmVycm9yKEtFcnJvckNvZGUuVU5FWFBFQ1RFRF9DTE9TSU5HX1RBRyk7XG4gICAgfVxuXG4gICAgaWYgKHRoaXMubWF0Y2goXCI8IS0tXCIpKSB7XG4gICAgICBub2RlID0gdGhpcy5jb21tZW50KCk7XG4gICAgfSBlbHNlIGlmICh0aGlzLm1hdGNoKFwiPCFkb2N0eXBlXCIpIHx8IHRoaXMubWF0Y2goXCI8IURPQ1RZUEVcIikpIHtcbiAgICAgIG5vZGUgPSB0aGlzLmRvY3R5cGUoKTtcbiAgICB9IGVsc2UgaWYgKHRoaXMubWF0Y2goXCI8XCIpKSB7XG4gICAgICBub2RlID0gdGhpcy5lbGVtZW50KCk7XG4gICAgfSBlbHNlIHtcbiAgICAgIG5vZGUgPSB0aGlzLnRleHQoKTtcbiAgICB9XG5cbiAgICB0aGlzLndoaXRlc3BhY2UoKTtcbiAgICByZXR1cm4gbm9kZTtcbiAgfVxuXG4gIHByaXZhdGUgY29tbWVudCgpOiBudWxsIHtcbiAgICB3aGlsZSAoIXRoaXMubWF0Y2goXCItLT5cIikpIHRoaXMuYWR2YW5jZShcIkV4cGVjdGVkIGNvbW1lbnQgY2xvc2luZyAnLS0+J1wiKTtcbiAgICByZXR1cm4gbnVsbDtcbiAgfVxuXG4gIHByaXZhdGUgZG9jdHlwZSgpOiBOb2RlLktOb2RlIHtcbiAgICBjb25zdCBzdGFydCA9IHRoaXMuY3VycmVudDtcbiAgICBkbyB7XG4gICAgICB0aGlzLmFkdmFuY2UoXCJFeHBlY3RlZCBjbG9zaW5nIGRvY3R5cGVcIik7XG4gICAgfSB3aGlsZSAoIXRoaXMubWF0Y2goYD5gKSk7XG4gICAgY29uc3QgZG9jdHlwZSA9IHRoaXMuc291cmNlLnNsaWNlKHN0YXJ0LCB0aGlzLmN1cnJlbnQgLSAxKS50cmltKCk7XG4gICAgcmV0dXJuIG5ldyBOb2RlLkRvY3R5cGUoZG9jdHlwZSwgdGhpcy5saW5lKTtcbiAgfVxuXG4gIHByaXZhdGUgZWxlbWVudCgpOiBOb2RlLktOb2RlIHtcbiAgICBjb25zdCBsaW5lID0gdGhpcy5saW5lO1xuICAgIGNvbnN0IG5hbWUgPSB0aGlzLmlkZW50aWZpZXIoXCIvXCIsIFwiPlwiKTtcbiAgICBpZiAoIW5hbWUpIHtcbiAgICAgIHRoaXMuZXJyb3IoS0Vycm9yQ29kZS5FWFBFQ1RFRF9UQUdfTkFNRSk7XG4gICAgfVxuXG4gICAgY29uc3QgYXR0cmlidXRlcyA9IHRoaXMuYXR0cmlidXRlcygpO1xuXG4gICAgaWYgKFxuICAgICAgdGhpcy5tYXRjaChcIi8+XCIpIHx8XG4gICAgICAoU2VsZkNsb3NpbmdUYWdzLmluY2x1ZGVzKG5hbWUpICYmIHRoaXMubWF0Y2goXCI+XCIpKVxuICAgICkge1xuICAgICAgcmV0dXJuIG5ldyBOb2RlLkVsZW1lbnQobmFtZSwgYXR0cmlidXRlcywgW10sIHRydWUsIGxpbmUpO1xuICAgIH1cblxuICAgIGlmICghdGhpcy5tYXRjaChcIj5cIikpIHtcbiAgICAgIHRoaXMuZXJyb3IoS0Vycm9yQ29kZS5FWFBFQ1RFRF9DTE9TSU5HX0JSQUNLRVQpO1xuICAgIH1cblxuICAgIGxldCBjaGlsZHJlbjogTm9kZS5LTm9kZVtdID0gW107XG4gICAgdGhpcy53aGl0ZXNwYWNlKCk7XG4gICAgaWYgKCF0aGlzLmNoZWNrKFwiPC9cIikpIHtcbiAgICAgIGNoaWxkcmVuID0gdGhpcy5jaGlsZHJlbihuYW1lKTtcbiAgICB9XG5cbiAgICB0aGlzLmNsb3NlKG5hbWUpO1xuICAgIHJldHVybiBuZXcgTm9kZS5FbGVtZW50KG5hbWUsIGF0dHJpYnV0ZXMsIGNoaWxkcmVuLCBmYWxzZSwgbGluZSk7XG4gIH1cblxuICBwcml2YXRlIGNsb3NlKG5hbWU6IHN0cmluZyk6IHZvaWQge1xuICAgIGlmICghdGhpcy5tYXRjaChcIjwvXCIpKSB7XG4gICAgICB0aGlzLmVycm9yKEtFcnJvckNvZGUuRVhQRUNURURfQ0xPU0lOR19UQUcsIHsgbmFtZTogbmFtZSB9KTtcbiAgICB9XG4gICAgaWYgKCF0aGlzLm1hdGNoKG5hbWUpKSB7XG4gICAgICB0aGlzLmVycm9yKEtFcnJvckNvZGUuRVhQRUNURURfQ0xPU0lOR19UQUcsIHsgbmFtZTogbmFtZSB9KTtcbiAgICB9XG4gICAgdGhpcy53aGl0ZXNwYWNlKCk7XG4gICAgaWYgKCF0aGlzLm1hdGNoKFwiPlwiKSkge1xuICAgICAgdGhpcy5lcnJvcihLRXJyb3JDb2RlLkVYUEVDVEVEX0NMT1NJTkdfVEFHLCB7IG5hbWU6IG5hbWUgfSk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBjaGlsZHJlbihwYXJlbnQ6IHN0cmluZyk6IE5vZGUuS05vZGVbXSB7XG4gICAgY29uc3QgY2hpbGRyZW46IE5vZGUuS05vZGVbXSA9IFtdO1xuICAgIGRvIHtcbiAgICAgIGlmICh0aGlzLmVvZigpKSB7XG4gICAgICAgIHRoaXMuZXJyb3IoS0Vycm9yQ29kZS5FWFBFQ1RFRF9DTE9TSU5HX1RBRywgeyBuYW1lOiBwYXJlbnQgfSk7XG4gICAgICB9XG4gICAgICBjb25zdCBub2RlID0gdGhpcy5ub2RlKCk7XG4gICAgICBpZiAobm9kZSA9PT0gbnVsbCkge1xuICAgICAgICBjb250aW51ZTtcbiAgICAgIH1cbiAgICAgIGNoaWxkcmVuLnB1c2gobm9kZSk7XG4gICAgfSB3aGlsZSAoIXRoaXMuY2hlY2soYDwvYCkpO1xuXG4gICAgcmV0dXJuIGNoaWxkcmVuO1xuICB9XG5cbiAgcHJpdmF0ZSBhdHRyaWJ1dGVzKCk6IE5vZGUuQXR0cmlidXRlW10ge1xuICAgIGNvbnN0IGF0dHJpYnV0ZXM6IE5vZGUuQXR0cmlidXRlW10gPSBbXTtcbiAgICB3aGlsZSAoIXRoaXMuY2hlY2soXCI+XCIpICYmICF0aGlzLmNoZWNrKFwiLz5cIikgJiYgIXRoaXMuZW9mKCkpIHtcbiAgICAgIHRoaXMud2hpdGVzcGFjZSgpO1xuICAgICAgY29uc3QgbGluZSA9IHRoaXMubGluZTtcbiAgICAgIGNvbnN0IG5hbWUgPSB0aGlzLmlkZW50aWZpZXIoXCI9XCIsIFwiPlwiLCBcIi8+XCIpO1xuICAgICAgaWYgKCFuYW1lKSB7XG4gICAgICAgIHRoaXMuZXJyb3IoS0Vycm9yQ29kZS5CTEFOS19BVFRSSUJVVEVfTkFNRSk7XG4gICAgICB9XG4gICAgICB0aGlzLndoaXRlc3BhY2UoKTtcbiAgICAgIGxldCB2YWx1ZSA9IFwiXCI7XG4gICAgICBpZiAodGhpcy5tYXRjaChcIj1cIikpIHtcbiAgICAgICAgdGhpcy53aGl0ZXNwYWNlKCk7XG4gICAgICAgIGlmICh0aGlzLm1hdGNoKFwiJ1wiKSkge1xuICAgICAgICAgIHZhbHVlID0gdGhpcy5kZWNvZGVFbnRpdGllcyh0aGlzLnN0cmluZyhcIidcIikpO1xuICAgICAgICB9IGVsc2UgaWYgKHRoaXMubWF0Y2goJ1wiJykpIHtcbiAgICAgICAgICB2YWx1ZSA9IHRoaXMuZGVjb2RlRW50aXRpZXModGhpcy5zdHJpbmcoJ1wiJykpO1xuICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgIHZhbHVlID0gdGhpcy5kZWNvZGVFbnRpdGllcyh0aGlzLmlkZW50aWZpZXIoXCI+XCIsIFwiLz5cIikpO1xuICAgICAgICB9XG4gICAgICB9XG4gICAgICB0aGlzLndoaXRlc3BhY2UoKTtcbiAgICAgIGF0dHJpYnV0ZXMucHVzaChuZXcgTm9kZS5BdHRyaWJ1dGUobmFtZSwgdmFsdWUsIGxpbmUpKTtcbiAgICB9XG4gICAgcmV0dXJuIGF0dHJpYnV0ZXM7XG4gIH1cblxuICBwcml2YXRlIHRleHQoKTogTm9kZS5LTm9kZSB7XG4gICAgY29uc3Qgc3RhcnQgPSB0aGlzLmN1cnJlbnQ7XG4gICAgY29uc3QgbGluZSA9IHRoaXMubGluZTtcbiAgICBsZXQgZGVwdGggPSAwO1xuICAgIHdoaWxlICghdGhpcy5lb2YoKSkge1xuICAgICAgaWYgKHRoaXMubWF0Y2goXCJ7e1wiKSkgeyBkZXB0aCsrOyBjb250aW51ZTsgfVxuICAgICAgaWYgKGRlcHRoID4gMCAmJiB0aGlzLm1hdGNoKFwifX1cIikpIHsgZGVwdGgtLTsgY29udGludWU7IH1cbiAgICAgIGlmIChkZXB0aCA9PT0gMCAmJiB0aGlzLmNoZWNrKFwiPFwiKSkgeyBicmVhazsgfVxuICAgICAgdGhpcy5hZHZhbmNlKCk7XG4gICAgfVxuICAgIGNvbnN0IHJhdyA9IHRoaXMuc291cmNlLnNsaWNlKHN0YXJ0LCB0aGlzLmN1cnJlbnQpLnRyaW0oKTtcbiAgICBpZiAoIXJhdykge1xuICAgICAgcmV0dXJuIG51bGw7XG4gICAgfVxuICAgIHJldHVybiBuZXcgTm9kZS5UZXh0KHRoaXMuZGVjb2RlRW50aXRpZXMocmF3KSwgbGluZSk7XG4gIH1cblxuICBwcml2YXRlIGRlY29kZUVudGl0aWVzKHRleHQ6IHN0cmluZyk6IHN0cmluZyB7XG4gICAgaWYgKCF0ZXh0LmluY2x1ZGVzKFwiJlwiKSkgcmV0dXJuIHRleHQ7XG4gICAgcmV0dXJuIHRleHRcbiAgICAgIC5yZXBsYWNlKC8mbmJzcDsvZywgXCJcXHUwMGEwXCIpXG4gICAgICAucmVwbGFjZSgvJmx0Oy9nLCBcIjxcIilcbiAgICAgIC5yZXBsYWNlKC8mZ3Q7L2csIFwiPlwiKVxuICAgICAgLnJlcGxhY2UoLyZxdW90Oy9nLCAnXCInKVxuICAgICAgLnJlcGxhY2UoLyZhcG9zOy9nLCBcIidcIilcbiAgICAgIC5yZXBsYWNlKC8mYW1wOy9nLCBcIiZcIik7IC8vIG11c3QgYmUgbGFzdCB0byBhdm9pZCBkb3VibGUtZGVjb2RpbmdcbiAgfVxuXG4gIHByaXZhdGUgd2hpdGVzcGFjZSgpOiB2b2lkIHtcbiAgICB3aGlsZSAoKFdoaXRlU3BhY2VzIGFzIHJlYWRvbmx5IHN0cmluZ1tdKS5pbmNsdWRlcyh0aGlzLnNvdXJjZVt0aGlzLmN1cnJlbnRdKSkgdGhpcy5hZHZhbmNlKCk7XG4gIH1cblxuICBwcml2YXRlIGlkZW50aWZpZXIoLi4uY2xvc2luZzogc3RyaW5nW10pOiBzdHJpbmcge1xuICAgIHRoaXMud2hpdGVzcGFjZSgpO1xuICAgIGNvbnN0IHN0YXJ0ID0gdGhpcy5jdXJyZW50O1xuICAgIGNvbnN0IG1lc3NhZ2UgPSBgRXhwZWN0ZWQgY2xvc2luZyAke2Nsb3Npbmd9YDtcbiAgICBjb25zdCBhdERlbGltaXRlciA9IChjaGFyOiBzdHJpbmcpID0+IHRoaXMuY2hlY2soY2hhcik7XG4gICAgd2hpbGUgKCEoV2hpdGVTcGFjZXMgYXMgcmVhZG9ubHkgc3RyaW5nW10pLmluY2x1ZGVzKHRoaXMuc291cmNlW3RoaXMuY3VycmVudF0pICYmXG4gICAgICAgICAgICFjbG9zaW5nLnNvbWUoYXREZWxpbWl0ZXIpKSB0aGlzLmFkdmFuY2UobWVzc2FnZSk7XG4gICAgY29uc3QgbmFtZSA9IHRoaXMuc291cmNlLnNsaWNlKHN0YXJ0LCB0aGlzLmN1cnJlbnQpLnRyaW0oKTtcbiAgICB0aGlzLndoaXRlc3BhY2UoKTtcbiAgICByZXR1cm4gbmFtZTtcbiAgfVxuXG4gIHByaXZhdGUgc3RyaW5nKGNsb3Npbmc6IHN0cmluZyk6IHN0cmluZyB7XG4gICAgY29uc3Qgc3RhcnQgPSB0aGlzLmN1cnJlbnQ7XG4gICAgY29uc3QgbWVzc2FnZSA9IGBFeHBlY3RlZCBjbG9zaW5nICR7Y2xvc2luZ31gO1xuICAgIHdoaWxlICghdGhpcy5tYXRjaChjbG9zaW5nKSkgdGhpcy5hZHZhbmNlKG1lc3NhZ2UpO1xuICAgIHJldHVybiB0aGlzLnNvdXJjZS5zbGljZShzdGFydCwgdGhpcy5jdXJyZW50IC0gMSk7XG4gIH1cbn1cbiIsImltcG9ydCAqIGFzIEtFcnJvckNvZGUgZnJvbSBcIi4vdHlwZXMvY29kZXNcIjtcbmltcG9ydCB7IEthc3BlckVycm9yIH0gZnJvbSBcIi4vdHlwZXMvZXJyb3JcIjtcbmltcG9ydCB7IHVudHJhY2tlZCB9IGZyb20gXCIuL3NpZ25hbFwiO1xuaW1wb3J0IHR5cGUgeyBBdHRyaWJ1dGUsIEtOb2RlIH0gZnJvbSBcIi4vdHlwZXMvbm9kZXNcIjtcblxuZnVuY3Rpb24gcnVudGltZUVycm9yKGNhdXNlOiB1bmtub3duLCBtZXNzYWdlID0gXCJVbmtub3duIGVycm9yXCIpIHtcbiAgY29uc3QgZXJyb3IgPSBuZXcgS2FzcGVyRXJyb3IoS0Vycm9yQ29kZS5SVU5USU1FX0VSUk9SLCB7IG1lc3NhZ2U6IG1lc3NhZ2UgfSk7XG4gIGVycm9yLmNhdXNlID0gY2F1c2U7XG4gIHJldHVybiBlcnJvcjtcbn1cblxuZnVuY3Rpb24gZGlhZ25vc3RpYyhjYXVzZTogdW5rbm93bikge1xuICB0cnkge1xuICAgIGlmIChjYXVzZSBpbnN0YW5jZW9mIEthc3BlckVycm9yKSB7XG4gICAgICBpZiAoT2JqZWN0LmlzRXh0ZW5zaWJsZShjYXVzZSkpIHJldHVybiBjYXVzZTtcbiAgICAgIGNvbnN0IGNvcHkgPSBuZXcgS2FzcGVyRXJyb3IoY2F1c2UuY29kZSwgY2F1c2UuYXJncyk7XG4gICAgICBjb3B5LmNhdXNlID0gY2F1c2U7XG4gICAgICByZXR1cm4gY29weTtcbiAgICB9XG4gICAgcmV0dXJuIHJ1bnRpbWVFcnJvcihjYXVzZSwgU3RyaW5nKChjYXVzZSBhcyBFcnJvcik/Lm1lc3NhZ2UgPz8gY2F1c2UpKTtcbiAgfSBjYXRjaCB7XG4gICAgcmV0dXJuIHJ1bnRpbWVFcnJvcihjYXVzZSk7XG4gIH1cbn1cblxuLy8gRm9ybWF0dGluZywgbWV0YWRhdGEgZ2V0dGVycyBhbmQgZXZlbiBpbnN0YW5jZW9mIGNhbiBmYWlsIGZvciB1c2VyIHZhbHVlcy5cbi8vIEtlZXAgdGhlIG9yaWdpbmFsIGNhdXNlIGFuZCBuZXZlciB0aHJvdyBhIGRpYWdub3N0aWMgaW50byB0aGUgd3JpdGluZyBhcHAuXG5leHBvcnQgZnVuY3Rpb24gYmluZGluZ0Vycm9yKGNhdXNlOiB1bmtub3duLCBpbnN0YW5jZTogYW55LCBub2RlOiBLTm9kZSwgbW9kZTogc3RyaW5nKSB7XG4gIHJldHVybiB1bnRyYWNrZWQoKCkgPT4ge1xuICAgIGNvbnN0IGVyciA9IGRpYWdub3N0aWMoY2F1c2UpO1xuICAgIHRyeSB7XG4gICAgICBpZiAoZXJyLmRpcmVjdGl2ZSkgcmV0dXJuIGVycjtcblxuICAgICAgY29uc3Qgc291cmNlID0gaW5zdGFuY2U/LmNvbnN0cnVjdG9yPy4kc291cmNlO1xuICAgICAgZXJyLmNvbXBvbmVudCA9IGluc3RhbmNlPy5jb25zdHJ1Y3Rvcj8ubmFtZTtcbiAgICAgIGVyci5maWxlID0gc291cmNlPy5maWxlO1xuICAgICAgZXJyLmxpbmUgPSAoc291cmNlPy5vZmZzZXQgPz8gMCkgKyBub2RlLmxpbmU7XG4gICAgICBlcnIuZGlyZWN0aXZlID0gbm9kZS50eXBlID09PSBcImF0dHJpYnV0ZVwiID8gKG5vZGUgYXMgQXR0cmlidXRlKS5uYW1lIDogXCJ7eyB9fVwiO1xuICAgICAgZXJyLm1lc3NhZ2UgKz0gYFxcbiAgYXQgJHtlcnIuZmlsZSA/PyBlcnIuY29tcG9uZW50ID8/IFwidGVtcGxhdGVcIn06JHtlcnIubGluZX0gKCR7ZXJyLmRpcmVjdGl2ZX0pYDtcblxuICAgICAgY29uc3QgbmFtZSA9IGVyci5jb2RlID09PSBLRXJyb3JDb2RlLk5PVF9BX0ZVTkNUSU9OICYmIGVyci5hcmdzLm5hbWU7XG4gICAgICBpZiAodHlwZW9mIG5hbWUgPT09IFwic3RyaW5nXCIgJiYgbmFtZSAmJiBpbnN0YW5jZSAmJiBtb2RlID09PSBcImRldmVsb3BtZW50XCIpIHtcbiAgICAgICAgLy8gU3VnZ2VzdCBhIG1ldGhvZCBvbmUgaW5zZXJ0aW9uLCBkZWxldGlvbiBvciBzdWJzdGl0dXRpb24gYXdheS5cbiAgICAgICAgY29uc3Qgc2ltaWxhciA9IE9iamVjdC5rZXlzKGluc3RhbmNlKS5maW5kKGtleSA9PiB7XG4gICAgICAgICAgaWYgKGtleSA9PT0gbmFtZSB8fCBNYXRoLmFicyhrZXkubGVuZ3RoIC0gbmFtZS5sZW5ndGgpID4gMSB8fFxuICAgICAgICAgICAgICB0eXBlb2YgT2JqZWN0LmdldE93blByb3BlcnR5RGVzY3JpcHRvcihpbnN0YW5jZSwga2V5KT8udmFsdWUgIT09IFwiZnVuY3Rpb25cIikgcmV0dXJuIGZhbHNlO1xuICAgICAgICAgIGxldCBpID0gMDtcbiAgICAgICAgICB3aGlsZSAoa2V5W2ldID09PSBuYW1lW2ldKSBpKys7XG4gICAgICAgICAgcmV0dXJuIGtleS5zbGljZShpICsgTnVtYmVyKGtleS5sZW5ndGggPj0gbmFtZS5sZW5ndGgpKSA9PT0gbmFtZS5zbGljZShpICsgTnVtYmVyKG5hbWUubGVuZ3RoID49IGtleS5sZW5ndGgpKTtcbiAgICAgICAgfSk7XG4gICAgICAgIGVyci5oaW50ID0gc2ltaWxhciA/IGBEaWQgeW91IG1lYW4gXCIke3NpbWlsYXJ9XCI/YCA6IFwiQ2hlY2sgdGhlIG1ldGhvZCBuYW1lIGFuZCB0ZW1wbGF0ZSBpbXBvcnRzLlwiO1xuICAgICAgICBlcnIubWVzc2FnZSArPSBcIlxcbiAgXCIgKyBlcnIuaGludDtcbiAgICAgIH1cbiAgICAgIHJldHVybiBlcnI7XG4gICAgfSBjYXRjaCB7XG4gICAgICByZXR1cm4gcnVudGltZUVycm9yKGNhdXNlKTtcbiAgICB9XG4gIH0pO1xufVxuXG5leHBvcnQgZnVuY3Rpb24gZWxlbWVudEVycm9yKGNhdXNlOiB1bmtub3duLCB0YWc6IHN0cmluZykge1xuICB0cnkgeyByZXR1cm4gZGlhZ25vc3RpYyhjYXVzZSkud2l0aFRhZyh0YWcpOyB9XG4gIGNhdGNoIHsgcmV0dXJuIHJ1bnRpbWVFcnJvcihjYXVzZSkud2l0aFRhZyh0YWcpOyB9XG59XG4iLCJpbXBvcnQgeyByZWZyZXNoQ29tcG9uZW50LCB0eXBlIENvbXBvbmVudCB9IGZyb20gXCIuL2NvbXBvbmVudFwiO1xuaW1wb3J0IHR5cGUgeyBCb3VuZGFyeSB9IGZyb20gXCIuL2JvdW5kYXJ5XCI7XG5pbXBvcnQgeyBvYnNlcnZlUmVzdWx0LCBoYW5kbGVFcnJvciB9IGZyb20gXCIuL2Vycm9yLWhhbmRsZXJcIjtcblxudHlwZSBCaW5kaW5nID0gKCgpID0+IHZvaWQpICYgeyBydW4/OiAoKSA9PiB2b2lkIH07XG5leHBvcnQgaW50ZXJmYWNlIEJvdW5kTm9kZSBleHRlbmRzIE5vZGUge1xuICAka2FzcGVyRWZmZWN0cz86IEJpbmRpbmdbXSB8IG51bGw7XG4gICRrYXNwZXJSZWZyZXNoPzogKCkgPT4gdm9pZDtcbiAgJGthc3BlckVuZD86IENvbW1lbnQ7XG4gICRrYXNwZXJJbnN0YW5jZT86IENvbXBvbmVudDtcbn1cblxuZXhwb3J0IGZ1bmN0aW9uIHRyYWNrRWZmZWN0KG5vZGU6IEJvdW5kTm9kZSwgc3RvcDogQmluZGluZykge1xuICAvLyBJbml0aWFsIGV2YWx1YXRpb24gY2FuIHN5bmNocm9ub3VzbHkgcmVwbGFjZSB0aGUgY29udGFpbmluZyBhcHAuXG4gIGlmIChub2RlLiRrYXNwZXJFZmZlY3RzID09PSBudWxsKSByZXR1cm4gc3RvcCgpO1xuICAobm9kZS4ka2FzcGVyRWZmZWN0cyA/Pz0gW10pLnB1c2goc3RvcCk7XG59XG5cbmV4cG9ydCBmdW5jdGlvbiB0cmFja0JvdW5kYXJ5KGJvdW5kYXJ5OiBCb3VuZGFyeSwgc2V0dXA6ICgpID0+IEJpbmRpbmcpIHtcbiAgLy8gQSBjaGlsZCBtb3VudCBjYW4gc3luY2hyb25vdXNseSB0ZWFyIGRvd24gdGhlIGxpc3QgYmVmb3JlIHNldHVwIHJldHVybnMuXG4gIGNvbnN0IHN0YXJ0OiBCb3VuZE5vZGUgPSBib3VuZGFyeS5zdGFydDtcbiAgbGV0IHN0b3A6IEJpbmRpbmcgfCB1bmRlZmluZWQgPSB1bmRlZmluZWQ7XG4gIHRyYWNrRWZmZWN0KHN0YXJ0LCAoKSA9PiB7XG4gICAgYm91bmRhcnkuZGlzcG9zZWQgPSB0cnVlO1xuICAgIHN0b3A/LigpO1xuICB9KTtcbiAgc3RvcCA9IHNldHVwKCk7XG4gIGlmIChib3VuZGFyeS5kaXNwb3NlZCkgcmV0dXJuIHN0b3AoKTtcbiAgc3RhcnQuJGthc3BlclJlZnJlc2ggPSBzdG9wLnJ1bjtcbiAgc3RhcnQuJGthc3BlckVuZCA9IGJvdW5kYXJ5LmVuZDtcbn1cblxuZXhwb3J0IGZ1bmN0aW9uIHJlZnJlc2hOb2RlKG5vZGU6IEJvdW5kTm9kZSkge1xuICBpZiAobm9kZS4ka2FzcGVySW5zdGFuY2UgJiYgbm9kZS4ka2FzcGVyUmVmcmVzaCkge1xuICAgIHJlZnJlc2hDb21wb25lbnQobm9kZS4ka2FzcGVySW5zdGFuY2UsICgpID0+IHJlZnJlc2hCaW5kaW5ncyhub2RlKSk7XG4gIH0gZWxzZSByZWZyZXNoQmluZGluZ3Mobm9kZSk7XG59XG5cbmZ1bmN0aW9uIHJlZnJlc2hCaW5kaW5ncyhub2RlOiBCb3VuZE5vZGUpIHtcbiAgbm9kZS4ka2FzcGVyUmVmcmVzaD8uKCk7XG4gIG5vZGUuJGthc3BlckVmZmVjdHM/LmZvckVhY2goc3RvcCA9PiBzdG9wLnJ1bj8uKCkpO1xuICBpZiAobm9kZS5maXJzdENoaWxkKSByZWZyZXNoQ2hpbGRyZW4obm9kZS5maXJzdENoaWxkKTtcbn1cblxuZXhwb3J0IGZ1bmN0aW9uIHJlZnJlc2hDaGlsZHJlbihjaGlsZDogQm91bmROb2RlIHwgbnVsbCwgZW5kPzogTm9kZSkge1xuICB3aGlsZSAoY2hpbGQgJiYgY2hpbGQgIT09IGVuZCkge1xuICAgIC8vIFRoZSBzdHJ1Y3R1cmFsIGVmZmVjdCByZWZyZXNoZXMgaXRzIG93biByYW5nZS4gVmlzaXRpbmcgaXQgaGVyZSB0b29cbiAgICAvLyB3b3VsZCBydW4gYmluZGluZ3Mgd2l0aCBzdGFsZSBsb29wIHZhcmlhYmxlcyBiZWZvcmUgcmVjb25jaWxpYXRpb24uXG4gICAgY29uc3QgbmV4dCA9IChjaGlsZC4ka2FzcGVyRW5kID8/IGNoaWxkKS5uZXh0U2libGluZztcbiAgICByZWZyZXNoTm9kZShjaGlsZCk7XG4gICAgY2hpbGQgPSBuZXh0O1xuICB9XG59XG5cbmV4cG9ydCBmdW5jdGlvbiBkZXN0cm95SW5zdGFuY2Uobm9kZTogQm91bmROb2RlKSB7XG4gIGNvbnN0IGluc3RhbmNlID0gbm9kZS4ka2FzcGVySW5zdGFuY2U7XG4gIGlmICghaW5zdGFuY2UpIHJldHVybjtcbiAgZGVsZXRlIG5vZGUuJGthc3Blckluc3RhbmNlO1xuICBpbnN0YW5jZS4kcmVuZGVyID0gdW5kZWZpbmVkO1xuICB0cnkge1xuICAgIG9ic2VydmVSZXN1bHQoaW5zdGFuY2Uub25EZXN0cm95Py4oKSwgaW5zdGFuY2UpO1xuICB9IGNhdGNoIChlcnJvcikge1xuICAgIGhhbmRsZUVycm9yKGVycm9yLCBcInJlbmRlclwiLCBpbnN0YW5jZSk7XG4gIH0gZmluYWxseSB7XG4gICAgaW5zdGFuY2UuJGFib3J0Q29udHJvbGxlcj8uYWJvcnQoKTtcbiAgfVxufVxuXG5leHBvcnQgZnVuY3Rpb24gY2xlYXJCb3VuZGFyeShib3VuZGFyeTogQm91bmRhcnkpIHtcbiAgZm9yIChjb25zdCBjaGlsZCBvZiBib3VuZGFyeS5ub2RlcygpKSBkZXN0cm95Tm9kZShjaGlsZCk7XG4gIGJvdW5kYXJ5LmNsZWFyKCk7XG59XG5cbmV4cG9ydCBmdW5jdGlvbiBkZXN0cm95Tm9kZShub2RlOiBCb3VuZE5vZGUpIHtcbiAgY29uc3QgZWZmZWN0cyA9IG5vZGUuJGthc3BlckVmZmVjdHM7XG4gIGlmIChlZmZlY3RzID09PSBudWxsKSByZXR1cm47XG4gIG5vZGUuJGthc3BlckVmZmVjdHMgPSBudWxsO1xuICAvLyBIb29rcyBtYXkgcmVtb3ZlIHRoZWlyIG93biBob3N0IG9yIHNpYmxpbmdzIGZyb20gYSBsaXZlIE5vZGVMaXN0LlxuICBjb25zdCBjaGlsZHJlbiA9IG5vZGUuZmlyc3RDaGlsZCAmJiBBcnJheS5mcm9tKG5vZGUuY2hpbGROb2Rlcyk7XG4gIGRlc3Ryb3lJbnN0YW5jZShub2RlKTtcbiAgaWYgKGVmZmVjdHMpIGZvciAoY29uc3Qgc3RvcCBvZiBlZmZlY3RzKSBzdG9wKCk7XG4gIGlmIChub2RlLiRrYXNwZXJSZWZyZXNoKSBkZWxldGUgbm9kZS4ka2FzcGVyUmVmcmVzaDtcbiAgaWYgKG5vZGUuJGthc3BlckVuZCkgZGVsZXRlIG5vZGUuJGthc3BlckVuZDtcbiAgLy8gVjggY2FuIHJldGFpbiBhIGZvckVhY2ggcmVjZWl2ZXIgaW4gdGhlIHN0YWNrIG9mIGFuIGFib3J0IHJlYXNvbi5cbiAgaWYgKGNoaWxkcmVuKSBmb3IgKGNvbnN0IGNoaWxkIG9mIGNoaWxkcmVuKSBkZXN0cm95Tm9kZShjaGlsZCk7XG59XG4iLCJpbXBvcnQgeyBDb21wb25lbnQsIENvbXBvbmVudENsYXNzIH0gZnJvbSBcIi4vY29tcG9uZW50XCI7XG5pbXBvcnQgeyBoYW5kbGVFcnJvciB9IGZyb20gXCIuL2Vycm9yLWhhbmRsZXJcIjtcbmltcG9ydCAqIGFzIEtFcnJvckNvZGUgZnJvbSBcIi4vdHlwZXMvY29kZXNcIjtcbmltcG9ydCB7IEthc3BlckVycm9yIH0gZnJvbSBcIi4vdHlwZXMvZXJyb3JcIjtcbmltcG9ydCB0eXBlIHsgS05vZGUsIEVsZW1lbnQsIEF0dHJpYnV0ZSB9IGZyb20gXCIuL3R5cGVzL25vZGVzXCI7XG5cbnR5cGUgR3VhcmQgPSAoKSA9PiBQcm9taXNlPGJvb2xlYW4+O1xuXG5leHBvcnQgaW50ZXJmYWNlIFJvdXRlQ29uZmlnIHtcbiAgcGF0aDogc3RyaW5nO1xuICBjb21wb25lbnQ6IENvbXBvbmVudENsYXNzO1xuICBndWFyZD86IEd1YXJkO1xuICBwYXJlbnRHdWFyZHM/OiByZWFkb25seSBHdWFyZFtdO1xufVxuXG5leHBvcnQgZnVuY3Rpb24gdGVtcGxhdGVSb3V0ZXMoY2hpbGRyZW46IEtOb2RlW10sIHJlc29sdmU6IChzb3VyY2U6IHN0cmluZykgPT4gYW55LCBwYXJlbnRzOiBHdWFyZFtdID0gW10pOiBSb3V0ZUNvbmZpZ1tdIHtcbiAgY29uc3Qgcm91dGVzOiBSb3V0ZUNvbmZpZ1tdID0gW107XG4gIGNvbnN0IGd1YXJkRm9yID0gKGF0dHI6IEF0dHJpYnV0ZSk6IEd1YXJkID0+IHtcbiAgICBjb25zdCBndWFyZCA9IHJlc29sdmUoYXR0ci52YWx1ZSk7XG4gICAgaWYgKHR5cGVvZiBndWFyZCAhPT0gXCJmdW5jdGlvblwiKSB7XG4gICAgICB0aHJvdyBuZXcgS2FzcGVyRXJyb3IoS0Vycm9yQ29kZS5SVU5USU1FX0VSUk9SLCB7IG1lc3NhZ2U6IGBFeHBlY3RlZCBhIGZ1bmN0aW9uIGZvciAke2F0dHIubmFtZX09XCIke2F0dHIudmFsdWV9XCJgIH0pO1xuICAgIH1cbiAgICByZXR1cm4gZ3VhcmQ7XG4gIH07XG4gIGZvciAoY29uc3QgY2hpbGQgb2YgY2hpbGRyZW4pIHtcbiAgICBpZiAoY2hpbGQudHlwZSAhPT0gXCJlbGVtZW50XCIpIGNvbnRpbnVlO1xuICAgIGNvbnN0IG5vZGUgPSBjaGlsZCBhcyBFbGVtZW50O1xuICAgIGNvbnN0IGF0dHIgPSAobmFtZTogc3RyaW5nKSA9PiAobm9kZS5hdHRyaWJ1dGVzIGFzIEF0dHJpYnV0ZVtdKS5maW5kKGEgPT4gYS5uYW1lID09PSBuYW1lKTtcbiAgICBpZiAobm9kZS5uYW1lID09PSBcImd1YXJkXCIpIHtcbiAgICAgIGNvbnN0IGNoZWNrID0gYXR0cihcIkBjaGVja1wiKTtcbiAgICAgIGlmICghY2hlY2spIHRocm93IG5ldyBLYXNwZXJFcnJvcihLRXJyb3JDb2RlLk1JU1NJTkdfUkVRVUlSRURfQVRUUiwgeyBtZXNzYWdlOiBcIjxndWFyZD4gcmVxdWlyZXMgQGNoZWNrIGF0dHJpYnV0ZS5cIiB9KTtcbiAgICAgIHJvdXRlcy5wdXNoKC4uLnRlbXBsYXRlUm91dGVzKG5vZGUuY2hpbGRyZW4sIHJlc29sdmUsIFsuLi5wYXJlbnRzLCBndWFyZEZvcihjaGVjayldKSk7XG4gICAgfSBlbHNlIGlmIChub2RlLm5hbWUgPT09IFwicm91dGVcIikge1xuICAgICAgY29uc3QgcGF0aCA9IGF0dHIoXCJAcGF0aFwiKSwgY29tcG9uZW50ID0gYXR0cihcIkBjb21wb25lbnRcIiksIGd1YXJkID0gYXR0cihcIkBndWFyZFwiKTtcbiAgICAgIGlmICghcGF0aCB8fCAhY29tcG9uZW50KSB0aHJvdyBuZXcgS2FzcGVyRXJyb3IoS0Vycm9yQ29kZS5NSVNTSU5HX1JFUVVJUkVEX0FUVFIsIHsgbWVzc2FnZTogXCI8cm91dGU+IHJlcXVpcmVzIEBwYXRoIGFuZCBAY29tcG9uZW50IGF0dHJpYnV0ZXMuXCIgfSk7XG4gICAgICByb3V0ZXMucHVzaCh7XG4gICAgICAgIHBhdGg6IHBhdGgudmFsdWUsIGNvbXBvbmVudDogcmVzb2x2ZShjb21wb25lbnQudmFsdWUpLFxuICAgICAgICBwYXJlbnRHdWFyZHM6IGd1YXJkID8gcGFyZW50cyA6IHBhcmVudHMuc2xpY2UoMCwgLTEpLFxuICAgICAgICBndWFyZDogZ3VhcmQgPyBndWFyZEZvcihndWFyZCkgOiBwYXJlbnRzW3BhcmVudHMubGVuZ3RoIC0gMV0sXG4gICAgICB9KTtcbiAgICB9XG4gIH1cbiAgcmV0dXJuIHJvdXRlcztcbn1cblxuZXhwb3J0IGZ1bmN0aW9uIG5hdmlnYXRlKHBhdGg6IHN0cmluZyk6IHZvaWQge1xuICBoaXN0b3J5LnB1c2hTdGF0ZShudWxsLCBcIlwiLCBwYXRoKTtcbiAgd2luZG93LmRpc3BhdGNoRXZlbnQobmV3IFBvcFN0YXRlRXZlbnQoXCJwb3BzdGF0ZVwiKSk7XG59XG5cbmV4cG9ydCBmdW5jdGlvbiBtYXRjaFBhdGgocGF0dGVybjogc3RyaW5nLCBwYXRobmFtZTogc3RyaW5nKTogUmVjb3JkPHN0cmluZywgc3RyaW5nPiB8IG51bGwge1xuICBpZiAocGF0dGVybiA9PT0gXCIqXCIpIHJldHVybiB7fTtcbiAgY29uc3QgcGF0dGVyblBhcnRzID0gcGF0dGVybi5zcGxpdChcIi9cIikuZmlsdGVyKEJvb2xlYW4pO1xuICBjb25zdCBwYXRoUGFydHMgPSBwYXRobmFtZS5zcGxpdChcIi9cIikuZmlsdGVyKEJvb2xlYW4pO1xuICBpZiAocGF0dGVyblBhcnRzLmxlbmd0aCAhPT0gcGF0aFBhcnRzLmxlbmd0aCkgcmV0dXJuIG51bGw7XG4gIGNvbnN0IHBhcmFtczogUmVjb3JkPHN0cmluZywgc3RyaW5nPiA9IHt9O1xuICBmb3IgKGxldCBpID0gMDsgaSA8IHBhdHRlcm5QYXJ0cy5sZW5ndGg7IGkrKykge1xuICAgIGlmIChwYXR0ZXJuUGFydHNbaV0uc3RhcnRzV2l0aChcIjpcIikpIHtcbiAgICAgIHBhcmFtc1twYXR0ZXJuUGFydHNbaV0uc2xpY2UoMSldID0gcGF0aFBhcnRzW2ldO1xuICAgIH0gZWxzZSBpZiAocGF0dGVyblBhcnRzW2ldICE9PSBwYXRoUGFydHNbaV0pIHtcbiAgICAgIHJldHVybiBudWxsO1xuICAgIH1cbiAgfVxuICByZXR1cm4gcGFyYW1zO1xufVxuXG5leHBvcnQgY2xhc3MgUm91dGVyIGV4dGVuZHMgQ29tcG9uZW50IHtcbiAgcHJpdmF0ZSBuYXZpZ2F0aW9uID0gMDtcbiAgcHJpdmF0ZSByb3V0ZXM6IFJvdXRlQ29uZmlnW10gPSBbXTtcblxuICBzZXRSb3V0ZXMocm91dGVzOiBSb3V0ZUNvbmZpZ1tdKTogdm9pZCB7XG4gICAgdGhpcy5yb3V0ZXMgPSByb3V0ZXM7XG4gIH1cblxuICBvbk1vdW50KCk6IHZvaWQge1xuICAgIHdpbmRvdy5hZGRFdmVudExpc3RlbmVyKFwicG9wc3RhdGVcIiwgKCkgPT4gdGhpcy5fbmF2aWdhdGUoKSwge1xuICAgICAgc2lnbmFsOiB0aGlzLiRhYm9ydENvbnRyb2xsZXIuc2lnbmFsLFxuICAgIH0pO1xuICAgIHRoaXMuX25hdmlnYXRlKCk7XG4gIH1cblxuICBwcml2YXRlIGFzeW5jIF9uYXZpZ2F0ZSgpOiBQcm9taXNlPHZvaWQ+IHtcbiAgICBjb25zdCBpZCA9ICsrdGhpcy5uYXZpZ2F0aW9uO1xuICAgIGNvbnN0IGN1cnJlbnQgPSAoKSA9PiBpZCA9PT0gdGhpcy5uYXZpZ2F0aW9uICYmICF0aGlzLiRhYm9ydENvbnRyb2xsZXIuc2lnbmFsLmFib3J0ZWQ7XG4gICAgY29uc3QgcGF0aG5hbWUgPSB3aW5kb3cubG9jYXRpb24ucGF0aG5hbWU7XG4gICAgZm9yIChjb25zdCByb3V0ZSBvZiB0aGlzLnJvdXRlcykge1xuICAgICAgY29uc3QgcGFyYW1zID0gbWF0Y2hQYXRoKHJvdXRlLnBhdGgsIHBhdGhuYW1lKTtcbiAgICAgIGlmIChwYXJhbXMgPT09IG51bGwpIGNvbnRpbnVlO1xuICAgICAgdHJ5IHtcbiAgICAgICAgZm9yIChjb25zdCBjaGVjayBvZiByb3V0ZS5wYXJlbnRHdWFyZHMgPz8gW10pIHtcbiAgICAgICAgICBpZiAoIWF3YWl0IGNoZWNrKCkgfHwgIWN1cnJlbnQoKSkgcmV0dXJuO1xuICAgICAgICB9XG4gICAgICAgIGlmIChyb3V0ZS5ndWFyZCAmJiAhYXdhaXQgcm91dGUuZ3VhcmQoKSkgcmV0dXJuO1xuICAgICAgICBpZiAoY3VycmVudCgpICYmIHRoaXMucmVmKSB7XG4gICAgICAgICAgdGhpcy50cmFuc3BpbGVyPy5tb3VudENvbXBvbmVudChyb3V0ZS5jb21wb25lbnQsIHRoaXMucmVmIGFzIEhUTUxFbGVtZW50LCBwYXJhbXMsIGN1cnJlbnQpO1xuICAgICAgICB9XG4gICAgICB9IGNhdGNoIChlcnJvcikge1xuICAgICAgICBpZiAoY3VycmVudCgpKSBoYW5kbGVFcnJvcihlcnJvciwgXCJyZW5kZXJcIiwgdGhpcyk7XG4gICAgICB9XG4gICAgICByZXR1cm47XG4gICAgfVxuICB9XG59XG4iLCJpbXBvcnQgeyB0cmFja0VmZmVjdCB9IGZyb20gXCIuL2RvbS1saWZlY3ljbGVcIjtcblxuY29uc3QgS0VZX01BUDogUmVjb3JkPHN0cmluZywgc3RyaW5nW10+ID0ge1xuICBlc2M6IFtcIkVzY2FwZVwiLCBcIkVzY1wiXSxcbiAgZXNjYXBlOiBbXCJFc2NhcGVcIiwgXCJFc2NcIl0sXG4gIHNwYWNlOiBbXCIgXCIsIFwiU3BhY2ViYXJcIl0sXG4gIHVwOiBbXCJBcnJvd1VwXCIsIFwiVXBcIl0sXG4gIGRvd246IFtcIkFycm93RG93blwiLCBcIkRvd25cIl0sXG4gIGxlZnQ6IFtcIkFycm93TGVmdFwiLCBcIkxlZnRcIl0sXG4gIHJpZ2h0OiBbXCJBcnJvd1JpZ2h0XCIsIFwiUmlnaHRcIl0sXG4gIGRlbDogW1wiRGVsZXRlXCIsIFwiRGVsXCJdLFxuICBkZWxldGU6IFtcIkRlbGV0ZVwiLCBcIkRlbFwiXSxcbiAgaW5zOiBbXCJJbnNlcnRcIl0sXG4gIGRvdDogW1wiLlwiXSxcbiAgY29tbWE6IFtcIixcIl0sXG4gIHNsYXNoOiBbXCIvXCJdLFxuICBiYWNrc2xhc2g6IFtcIlxcXFxcIl0sXG4gIHBsdXM6IFtcIitcIl0sXG4gIG1pbnVzOiBbXCItXCJdLFxuICBlcXVhbDogW1wiPVwiXSxcbn07XG5cbmNvbnN0IGNvbnRyb2xzID0gW1wicHJldmVudFwiLCBcInN0b3BcIiwgXCJvbmNlXCIsIFwicGFzc2l2ZVwiLCBcImNhcHR1cmVcIiwgXCJjdHJsXCIsIFwic2hpZnRcIiwgXCJhbHRcIiwgXCJtZXRhXCJdO1xuXG5leHBvcnQgZnVuY3Rpb24gYmluZEV2ZW50KFxuICBlbGVtZW50OiBOb2RlLFxuICBkaXJlY3RpdmU6IHN0cmluZyxcbiAgc2lnbmFsOiBBYm9ydFNpZ25hbCB8IHVuZGVmaW5lZCxcbiAgZGlzcGF0Y2g6IChldmVudDogRXZlbnQpID0+IHZvaWRcbikge1xuICBjb25zdCBbbmFtZSwgLi4uZmxhZ3NdID0gZGlyZWN0aXZlLnNsaWNlKDQpLnNwbGl0KFwiLlwiKTtcbiAgY29uc3QgbW9kaWZpZXJzID0gZmxhZ3MubWFwKG0gPT4gbS50b0xvd2VyQ2FzZSgpKTtcbiAgY29uc3QgY2FwdHVyZSA9IG1vZGlmaWVycy5pbmNsdWRlcyhcImNhcHR1cmVcIik7XG4gIGNvbnN0IGtleXMgPSBtb2RpZmllcnMuZmlsdGVyKG0gPT4gIWNvbnRyb2xzLmluY2x1ZGVzKG0pKTtcbiAgY29uc3QgcmVtb3ZlID0gKCkgPT4gTm9kZS5wcm90b3R5cGUucmVtb3ZlRXZlbnRMaXN0ZW5lci5jYWxsKGVsZW1lbnQsIG5hbWUsIGxpc3RlbmVyLCBjYXB0dXJlKTtcblxuICBmdW5jdGlvbiBsaXN0ZW5lcihldmVudDogRXZlbnQgJiBQYXJ0aWFsPEtleWJvYXJkRXZlbnQ+KSB7XG4gICAgaWYgKGtleXMubGVuZ3RoICYmICFrZXlzLnNvbWUoa2V5ID0+XG4gICAgICBrZXkgPT09IGV2ZW50LmtleT8udG9Mb3dlckNhc2UoKSB8fCBLRVlfTUFQW2tleV0/LmluY2x1ZGVzPy4oZXZlbnQua2V5KVxuICAgICkpIHJldHVybjtcbiAgICBpZiAobW9kaWZpZXJzLmluY2x1ZGVzKFwiY3RybFwiKSAmJiAhZXZlbnQuY3RybEtleSkgcmV0dXJuO1xuICAgIGlmIChtb2RpZmllcnMuaW5jbHVkZXMoXCJzaGlmdFwiKSAmJiAhZXZlbnQuc2hpZnRLZXkpIHJldHVybjtcbiAgICBpZiAobW9kaWZpZXJzLmluY2x1ZGVzKFwiYWx0XCIpICYmICFldmVudC5hbHRLZXkpIHJldHVybjtcbiAgICBpZiAobW9kaWZpZXJzLmluY2x1ZGVzKFwibWV0YVwiKSAmJiAhZXZlbnQubWV0YUtleSkgcmV0dXJuO1xuXG4gICAgLy8gTmF0aXZlIG9uY2Ugd291bGQgY29uc3VtZSB0aGUgbGlzdGVuZXIgb24gdGhlIGZpcnN0IHVubWF0Y2hlZCBrZXkuXG4gICAgLy8gUmVtb3ZlIGJlZm9yZSBkaXNwYXRjaCBzbyBhIHN5bmNocm9ub3VzIG5lc3RlZCBldmVudCBjYW5ub3QgcmUtZW50ZXIuXG4gICAgaWYgKG1vZGlmaWVycy5pbmNsdWRlcyhcIm9uY2VcIikpIHJlbW92ZSgpO1xuICAgIGlmIChtb2RpZmllcnMuaW5jbHVkZXMoXCJwcmV2ZW50XCIpKSBldmVudC5wcmV2ZW50RGVmYXVsdCgpO1xuICAgIGlmIChtb2RpZmllcnMuaW5jbHVkZXMoXCJzdG9wXCIpKSBldmVudC5zdG9wUHJvcGFnYXRpb24oKTtcbiAgICBkaXNwYXRjaChldmVudCk7XG4gIH1cblxuICBlbGVtZW50LmFkZEV2ZW50TGlzdGVuZXIobmFtZSwgbGlzdGVuZXIsIHtcbiAgICBjYXB0dXJlOiBjYXB0dXJlLFxuICAgIHBhc3NpdmU6IG1vZGlmaWVycy5pbmNsdWRlcyhcInBhc3NpdmVcIiksXG4gICAgc2lnbmFsOiBzaWduYWwsXG4gIH0pO1xuICB0cmFja0VmZmVjdChlbGVtZW50LCByZW1vdmUpO1xufVxuIiwiaW1wb3J0IHsgQ29tcG9uZW50IH0gZnJvbSBcIi4vY29tcG9uZW50XCI7XG5pbXBvcnQgeyBvYnNlcnZlUmVzdWx0LCBoYW5kbGVFcnJvciB9IGZyb20gXCIuL2Vycm9yLWhhbmRsZXJcIjtcblxudHlwZSBUYXNrID0gKCkgPT4gdm9pZDtcblxuY29uc3QgcXVldWUgPSBuZXcgTWFwPENvbXBvbmVudCwgTWFwPG9iamVjdCwgVGFzaz4+KCk7XG5jb25zdCBuZXh0VGlja0NhbGxiYWNrczogVGFza1tdID0gW107XG5sZXQgdXBkYXRpbmc6IENvbXBvbmVudCB8IHVuZGVmaW5lZDtcbmxldCBjdXJyZW50VGFza3M6IE1hcDxvYmplY3QsIFRhc2s+IHwgdW5kZWZpbmVkO1xubGV0IHByb2Nlc3NlZDogU2V0PG9iamVjdD4gfCB1bmRlZmluZWQ7XG5sZXQgY29tbWl0czogTWFwPG9iamVjdCwgVGFzaz4gfCB1bmRlZmluZWQ7XG5sZXQgaXNTY2hlZHVsZWQgPSBmYWxzZTtcbmxldCBiYXRjaGluZ0VuYWJsZWQgPSB0cnVlO1xuXG5mdW5jdGlvbiBydW4oaW5zdGFuY2U6IENvbXBvbmVudCwgdGFzazogVGFzayB8IFwib25DaGFuZ2VzXCIgfCBcIm9uUmVuZGVyXCIpIHtcbiAgdHJ5IHtcbiAgICBvYnNlcnZlUmVzdWx0KHR5cGVvZiB0YXNrID09PSBcImZ1bmN0aW9uXCIgPyB0YXNrKCkgOiBpbnN0YW5jZVt0YXNrXT8uKCksIGluc3RhbmNlKTtcbiAgfSBjYXRjaCAoZXJyb3IpIHtcbiAgICBoYW5kbGVFcnJvcihlcnJvciwgXCJyZW5kZXJcIiwgaW5zdGFuY2UpO1xuICB9XG59XG5cbmZ1bmN0aW9uIGZsdXNoKCkge1xuICAvLyBEZWxldGUgZWFjaCBidWNrZXQgYmVmb3JlIHJ1bm5pbmcgaXQuIEEgaG9vayBtYXkgZW5xdWV1ZSBhbm90aGVyIHVwZGF0ZVxuICAvLyBmb3IgdGhpcyBjb21wb25lbnQsIHdoaWNoIG11c3QgZmluaXNoIGJlZm9yZSBuZXh0VGljayByZXNvbHZlcy5cbiAgY29uc3QgcGFzc2VzID0gbmV3IE1hcDxDb21wb25lbnQsIG51bWJlcj4oKTtcbiAgZm9yIChjb25zdCBbaW5zdGFuY2UsIHRhc2tzXSBvZiBxdWV1ZSkge1xuICAgIHF1ZXVlLmRlbGV0ZShpbnN0YW5jZSk7XG4gICAgY29uc3QgY291bnQgPSAocGFzc2VzLmdldChpbnN0YW5jZSkgPz8gMCkgKyAxO1xuICAgIHBhc3Nlcy5zZXQoaW5zdGFuY2UsIGNvdW50KTtcbiAgICBpZiAoY291bnQgPiAxMDApIHtcbiAgICAgIGlmIChjb3VudCA9PT0gMTAxKSBoYW5kbGVFcnJvcihuZXcgRXJyb3IoXCJSZWN1cnNpdmUgY29tcG9uZW50IHVwZGF0ZSBsaW1pdCBleGNlZWRlZFwiKSwgXCJyZW5kZXJcIiwgaW5zdGFuY2UpO1xuICAgICAgY29udGludWU7XG4gICAgfVxuICAgIHRyeSB7XG4gICAgICBpZiAoaW5zdGFuY2UuJGFib3J0Q29udHJvbGxlcj8uc2lnbmFsLmFib3J0ZWQpIGNvbnRpbnVlO1xuICAgICAgdXBkYXRpbmcgPSBpbnN0YW5jZTtcbiAgICAgIGN1cnJlbnRUYXNrcyA9IHRhc2tzO1xuICAgICAgcHJvY2Vzc2VkID0gbmV3IFNldCgpO1xuICAgICAgcnVuKGluc3RhbmNlLCBcIm9uQ2hhbmdlc1wiKTtcbiAgICAgIGZvciAoY29uc3QgW2JpbmRpbmcsIHRhc2tdIG9mIHRhc2tzKSB7XG4gICAgICAgIGlmIChpbnN0YW5jZS4kYWJvcnRDb250cm9sbGVyPy5zaWduYWwuYWJvcnRlZCkgYnJlYWs7XG4gICAgICAgIHByb2Nlc3NlZC5hZGQoYmluZGluZyk7XG4gICAgICAgIHJ1bihpbnN0YW5jZSwgdGFzayk7XG4gICAgICB9XG4gICAgICAvLyBBIHByb3BlcnR5IHNldHRlciBjYW4gc2NoZWR1bGUgYW5vdGhlciByZW5kZXIuIFRoZSBjdXJyZW50IHRhc2tcbiAgICAgIC8vIGl0ZXJhdG9yIGlzIGV4aGF1c3RlZCwgc28gc2VuZCBhbnkgbmV3IHdvcmsgdG8gdGhlIG5leHQgcGFzcy5cbiAgICAgIHVwZGF0aW5nID0gdW5kZWZpbmVkO1xuICAgICAgaWYgKGNvbW1pdHMpIHtcbiAgICAgICAgZm9yIChjb25zdCB0YXNrIG9mIGNvbW1pdHMudmFsdWVzKCkpIHtcbiAgICAgICAgICBpZiAoaW5zdGFuY2UuJGFib3J0Q29udHJvbGxlcj8uc2lnbmFsLmFib3J0ZWQpIGJyZWFrO1xuICAgICAgICAgIHJ1bihpbnN0YW5jZSwgdGFzayk7XG4gICAgICAgIH1cbiAgICAgIH1cbiAgICAgIGlmICghaW5zdGFuY2UuJGFib3J0Q29udHJvbGxlcj8uc2lnbmFsLmFib3J0ZWQpIHJ1bihpbnN0YW5jZSwgXCJvblJlbmRlclwiKTtcbiAgICB9IGNhdGNoIChlcnJvcikge1xuICAgICAgLy8gRXZlbiBhIHRocm93aW5nIGxpZmVjeWNsZSBwcm9wZXJ0eSBtdXN0IG5vdCBzdHJhbmQgdGhlIHJlc3Qgb2YgdGhlIHF1ZXVlLlxuICAgICAgaGFuZGxlRXJyb3IoZXJyb3IsIFwicmVuZGVyXCIsIGluc3RhbmNlKTtcbiAgICB9IGZpbmFsbHkge1xuICAgICAgY29tbWl0cyA9IHVuZGVmaW5lZDtcbiAgICAgIHVwZGF0aW5nID0gdW5kZWZpbmVkO1xuICAgICAgY3VycmVudFRhc2tzID0gdW5kZWZpbmVkO1xuICAgICAgcHJvY2Vzc2VkID0gdW5kZWZpbmVkO1xuICAgIH1cbiAgfVxuICBpc1NjaGVkdWxlZCA9IGZhbHNlO1xuXG4gIGZvciAoY29uc3QgY2Igb2YgbmV4dFRpY2tDYWxsYmFja3Muc3BsaWNlKDApKSBydW4odW5kZWZpbmVkLCBjYik7XG59XG5cbmZ1bmN0aW9uIHNjaGVkdWxlKCkge1xuICBpZiAoaXNTY2hlZHVsZWQpIHJldHVybjtcbiAgaXNTY2hlZHVsZWQgPSB0cnVlO1xuICBxdWV1ZU1pY3JvdGFzayhmbHVzaCk7XG59XG5cbmV4cG9ydCBmdW5jdGlvbiBxdWV1ZVVwZGF0ZShpbnN0YW5jZTogQ29tcG9uZW50LCB0YXNrOiBUYXNrLCBiaW5kaW5nPzogb2JqZWN0KSB7XG4gIGlmICghYmF0Y2hpbmdFbmFibGVkKSB7XG4gICAgdGFzaygpO1xuICAgIC8vIER1cmluZyBzeW5jIG1vdW50LCB3ZSBkb24ndCBjYWxsIG9uQ2hhbmdlcyBvciBvblJlbmRlciBoZXJlLlxuICAgIC8vIG9uUmVuZGVyIGlzIGNhbGxlZCBtYW51YWxseSBhdCB0aGUgZW5kIG9mIHRyYW5zcGlsZS9ib290c3RyYXAuXG4gICAgcmV0dXJuO1xuICB9XG5cbiAgLy8gTmV3IGJpbmRpbmdzIGNyZWF0ZWQgYnkgYSBzdHJ1Y3R1cmFsIGRpcmVjdGl2ZSBiZWxvbmcgdG8gaXRzIHJlbmRlci5cbiAgaWYgKGJpbmRpbmcgJiYgdXBkYXRpbmcgPT09IGluc3RhbmNlICYmIGN1cnJlbnRUYXNrcyAmJiAhcHJvY2Vzc2VkPy5oYXMoYmluZGluZykpIHtcbiAgICBjdXJyZW50VGFza3Muc2V0KGJpbmRpbmcsIHRhc2spO1xuICAgIHJldHVybjtcbiAgfVxuICBpZiAoIXF1ZXVlLmhhcyhpbnN0YW5jZSkpIHtcbiAgICBxdWV1ZS5zZXQoaW5zdGFuY2UsIG5ldyBNYXAoKSk7XG4gIH1cbiAgcXVldWUuZ2V0KGluc3RhbmNlKSEuc2V0KGJpbmRpbmcgPz8ge30sIHRhc2spO1xuXG4gIHNjaGVkdWxlKCk7XG59XG5cbi8vIERPTSB3cml0ZXMgdGhhdCBkZXBlbmQgb24gdGhlIGZpbmFsIGNoaWxkIGxpc3QgKHN1Y2ggYXMgc2VsZWN0aW9uKVxuLy8gbXVzdCBmaW5pc2ggYmVmb3JlIG9uUmVuZGVyLCBldmVuIHdoZW4gb3B0aW9uIHVwZGF0ZXMgZW5xdWV1ZSBtb3JlIHdvcmsuXG5leHBvcnQgZnVuY3Rpb24gcXVldWVDb21taXQoaW5zdGFuY2U6IENvbXBvbmVudCwga2V5OiBvYmplY3QsIHRhc2s6IFRhc2spIHtcbiAgaWYgKCFiYXRjaGluZ0VuYWJsZWQpIHRhc2soKTtcbiAgZWxzZSBpZiAodXBkYXRpbmcgPT09IGluc3RhbmNlKSAoY29tbWl0cyA/Pz0gbmV3IE1hcCgpKS5zZXQoa2V5LCB0YXNrKTtcbiAgZWxzZSBxdWV1ZVVwZGF0ZShpbnN0YW5jZSwgKCkgPT4gcXVldWVDb21taXQoaW5zdGFuY2UsIGtleSwgdGFzayksIGtleSk7XG59XG5cbmV4cG9ydCBmdW5jdGlvbiBpc1VwZGF0aW5nKGluc3RhbmNlOiBDb21wb25lbnQpIHtcbiAgcmV0dXJuIHVwZGF0aW5nID09PSBpbnN0YW5jZTtcbn1cblxuZXhwb3J0IGZ1bmN0aW9uIGlzQmF0Y2hpbmcoKTogYm9vbGVhbiB7XG4gIHJldHVybiBiYXRjaGluZ0VuYWJsZWQ7XG59XG5cbmV4cG9ydCBmdW5jdGlvbiBmbHVzaFN5bmMoZm46ICgpID0+IHZvaWQpIHtcbiAgY29uc3QgcHJldiA9IGJhdGNoaW5nRW5hYmxlZDtcbiAgYmF0Y2hpbmdFbmFibGVkID0gZmFsc2U7XG4gIHRyeSB7XG4gICAgZm4oKTtcbiAgfSBmaW5hbGx5IHtcbiAgICBiYXRjaGluZ0VuYWJsZWQgPSBwcmV2O1xuICB9XG59XG5cbi8qKlxuICogUmV0dXJucyBhIHByb21pc2UgdGhhdCByZXNvbHZlcyBhZnRlciB0aGUgbmV4dCBmcmFtZXdvcmsgdXBkYXRlIGN5Y2xlLlxuICovXG5leHBvcnQgZnVuY3Rpb24gbmV4dFRpY2soKTogUHJvbWlzZTx2b2lkPjtcbmV4cG9ydCBmdW5jdGlvbiBuZXh0VGljayhjYjogVGFzayk6IHZvaWQ7XG5leHBvcnQgZnVuY3Rpb24gbmV4dFRpY2soY2I/OiBUYXNrKTogUHJvbWlzZTx2b2lkPiB8IHZvaWQge1xuICBpZiAoIWNiKSByZXR1cm4gbmV3IFByb21pc2U8dm9pZD4ocmVzb2x2ZSA9PiBuZXh0VGljayhyZXNvbHZlKSk7XG4gIG5leHRUaWNrQ2FsbGJhY2tzLnB1c2goY2IpO1xuICBzY2hlZHVsZSgpO1xufVxuIiwiaW1wb3J0IHR5cGUgeyBDb21wb25lbnQgfSBmcm9tIFwiLi9jb21wb25lbnRcIjtcbmltcG9ydCB7IHRyYWNrRWZmZWN0IH0gZnJvbSBcIi4vZG9tLWxpZmVjeWNsZVwiO1xuaW1wb3J0IHsgaXNCYXRjaGluZywgcXVldWVDb21taXQgfSBmcm9tIFwiLi9zY2hlZHVsZXJcIjtcbmltcG9ydCB7IFNpZ25hbCB9IGZyb20gXCIuL3NpZ25hbFwiO1xuXG5jb25zdCB1cGRhdGVzID0gbmV3IFdlYWtNYXA8Tm9kZSwgKCkgPT4gdm9pZD4oKTtcblxuZXhwb3J0IGZ1bmN0aW9uIHN5bmNDb250cm9sKGVsZW1lbnQ6IE5vZGUpIHtcbiAgdXBkYXRlcy5nZXQoZWxlbWVudCk/LigpO1xufVxuXG5leHBvcnQgZnVuY3Rpb24gd2F0Y2hDb250cm9sKGVsZW1lbnQ6IE5vZGUsIHN5bmM6ICgpID0+IHZvaWQsIGZhbGxiYWNrID0gZmFsc2UpIHtcbiAgaWYgKGZhbGxiYWNrICYmIHVwZGF0ZXMuaGFzKGVsZW1lbnQpKSByZXR1cm47XG4gIHVwZGF0ZXMuc2V0KGVsZW1lbnQsIHN5bmMpO1xuICB0cmFja0VmZmVjdChlbGVtZW50LCAoKSA9PiB1cGRhdGVzLmRlbGV0ZShlbGVtZW50KSk7XG59XG5cbi8vIFJlYXBwbHkgdGhlIG1vZGVsIG9uY2UgdGhlIG9wdGlvbiBsaXN0LCBsYWJlbHMgYW5kIHZhbHVlcyBoYXZlIHNldHRsZWQuXG4vLyBJbml0aWFsIG1vdW50aW5nIGFscmVhZHkgc2V0cyB0aGUgdmFsdWUgYWZ0ZXIgcmVuZGVyaW5nIGNoaWxkcmVuLlxuZXhwb3J0IGZ1bmN0aW9uIG9wdGlvbnNDaGFuZ2VkKHBhcmVudDogTm9kZSwgaW5zdGFuY2U6IENvbXBvbmVudCkge1xuICBpZiAoIWluc3RhbmNlIHx8ICFpc0JhdGNoaW5nKCkpIHJldHVybjtcbiAgY29uc3Qgc2VsZWN0ID0gcGFyZW50IGluc3RhbmNlb2YgSFRNTFNlbGVjdEVsZW1lbnQgPyBwYXJlbnRcbiAgICA6IHBhcmVudCBpbnN0YW5jZW9mIEhUTUxPcHRHcm91cEVsZW1lbnQgPyBwYXJlbnQucGFyZW50RWxlbWVudCA6IG51bGw7XG4gIGlmICghKHNlbGVjdCBpbnN0YW5jZW9mIEhUTUxTZWxlY3RFbGVtZW50KSkgcmV0dXJuO1xuICBpZiAodXBkYXRlcy5oYXMoc2VsZWN0KSkgcXVldWVDb21taXQoaW5zdGFuY2UsIHNlbGVjdCwgKCkgPT4gc3luY0NvbnRyb2woc2VsZWN0KSk7XG59XG5cbmV4cG9ydCBmdW5jdGlvbiBjb250cm9sVmFsdWUoZWxlbWVudDogSFRNTElucHV0RWxlbWVudCB8IEhUTUxUZXh0QXJlYUVsZW1lbnQgfCBIVE1MU2VsZWN0RWxlbWVudCwgdmFsdWU6IHVua25vd24pIHtcbiAgaWYgKGVsZW1lbnQgaW5zdGFuY2VvZiBIVE1MU2VsZWN0RWxlbWVudCAmJiBlbGVtZW50Lm11bHRpcGxlICYmIEFycmF5LmlzQXJyYXkodmFsdWUpKSB7XG4gICAgY29uc3Qgc2VsZWN0ZWQgPSBuZXcgU2V0KHZhbHVlKTtcbiAgICBmb3IgKGNvbnN0IG9wdGlvbiBvZiBBcnJheS5mcm9tKGVsZW1lbnQub3B0aW9ucykpIG9wdGlvbi5zZWxlY3RlZCA9IHNlbGVjdGVkLmhhcyhvcHRpb24udmFsdWUpO1xuICB9IGVsc2Uge1xuICAgIGNvbnN0IG5leHQgPSBTdHJpbmcodmFsdWUgPz8gXCJcIik7XG4gICAgaWYgKChlbGVtZW50IGluc3RhbmNlb2YgSFRNTFNlbGVjdEVsZW1lbnQgfHwgZWxlbWVudC52YWx1ZSAhPT0gbmV4dCkgJiZcbiAgICAgICAgIShlbGVtZW50IGluc3RhbmNlb2YgSFRNTElucHV0RWxlbWVudCAmJiBlbGVtZW50LnR5cGUgPT09IFwiZmlsZVwiICYmIG5leHQpKSB7XG4gICAgICBlbGVtZW50LnZhbHVlID0gbmV4dDtcbiAgICB9XG4gIH1cbn1cblxuZXhwb3J0IGZ1bmN0aW9uIGJpbmRDb250cm9sKGVsZW1lbnQ6IE5vZGUsIHJlYWQ6ICgpID0+IHVua25vd24sIG9ic2VydmU6IChmbjogKCkgPT4gdm9pZCkgPT4gKCkgPT4gdm9pZCkge1xuICBjb25zdCBpbnB1dCA9IGVsZW1lbnQgaW5zdGFuY2VvZiBIVE1MSW5wdXRFbGVtZW50O1xuICBjb25zdCBzZWxlY3QgPSBlbGVtZW50IGluc3RhbmNlb2YgSFRNTFNlbGVjdEVsZW1lbnQ7XG4gIGlmICgoIWlucHV0ICYmICFzZWxlY3QgJiYgIShlbGVtZW50IGluc3RhbmNlb2YgSFRNTFRleHRBcmVhRWxlbWVudCkpIHx8IChpbnB1dCAmJiBlbGVtZW50LnR5cGUgPT09IFwiZmlsZVwiKSkge1xuICAgIHRocm93IG5ldyBFcnJvcihcIkBiaW5kIHJlcXVpcmVzIGEgbm9uLWZpbGUgaW5wdXQsIHRleHRhcmVhIG9yIHNlbGVjdFwiKTtcbiAgfVxuICBsZXQgdGFyZ2V0OiBTaWduYWw8YW55PjtcbiAgbGV0IGNvbXBvc2luZyA9IGZhbHNlO1xuICBsZXQgaW5pdGlhbDogU2lnbmFsPHVua25vd24+IHwgdW5kZWZpbmVkO1xuICBjb25zdCBzeW5jID0gKHZhbHVlOiB1bmtub3duKSA9PiB7XG4gICAgaWYgKGlucHV0ICYmIGVsZW1lbnQudHlwZSA9PT0gXCJjaGVja2JveFwiKSBlbGVtZW50LmNoZWNrZWQgPSAhIXZhbHVlO1xuICAgIGVsc2UgaWYgKGlucHV0ICYmIGVsZW1lbnQudHlwZSA9PT0gXCJyYWRpb1wiKSBlbGVtZW50LmNoZWNrZWQgPSBlbGVtZW50LnZhbHVlID09PSBTdHJpbmcodmFsdWUpO1xuICAgIGVsc2UgaWYgKCFjb21wb3NpbmcpIGNvbnRyb2xWYWx1ZShlbGVtZW50LCBzZWxlY3QgJiYgZWxlbWVudC5tdWx0aXBsZSAmJiAhQXJyYXkuaXNBcnJheSh2YWx1ZSkgPyBbXSA6IHZhbHVlKTtcbiAgfTtcbiAgY29uc3Qgc3RvcCA9IG9ic2VydmUoKCkgPT4ge1xuICAgIC8vIEEgZmFpbGVkIGV4cHJlc3Npb24gbXVzdCBub3QgbGVhdmUgYSBzdGFsZSBvciBub24tc2lnbmFsIHdyaXRlIHRhcmdldC5cbiAgICB0YXJnZXQgPSB1bmRlZmluZWQ7XG4gICAgY29uc3QgbmV4dCA9IHJlYWQoKTtcbiAgICBpZiAoIShuZXh0IGluc3RhbmNlb2YgU2lnbmFsKSB8fCAhbmV4dC53cml0YWJsZSkge1xuICAgICAgdGhyb3cgbmV3IEVycm9yKFwiQGJpbmQgZXhwZWN0cyBhIHdyaXRhYmxlIHNpZ25hbC4gVXNlIEBiaW5kPVxcXCJuYW1lXFxcIiBpbnN0ZWFkIG9mIG5hbWUudmFsdWVcIik7XG4gICAgfVxuICAgIHRhcmdldCA9IG5leHQ7XG4gICAgc3luYyh0YXJnZXQudmFsdWUpO1xuICB9KTtcbiAgdHJhY2tFZmZlY3QoZWxlbWVudCwgc3RvcCk7XG4gIGlmIChzZWxlY3QgfHwgKGlucHV0ICYmIGVsZW1lbnQudHlwZSA9PT0gXCJyYWRpb1wiKSkge1xuICAgIHdhdGNoQ29udHJvbChlbGVtZW50LCAoKSA9PiB7IGlmICh0YXJnZXQpIHN5bmModGFyZ2V0LnBlZWsoKSk7IH0pO1xuICB9XG4gIGNvbnN0IHVwZGF0ZSA9IChldmVudDogRXZlbnQpID0+IHtcbiAgICBpZiAoZXZlbnQudHlwZSA9PT0gXCJjb21wb3NpdGlvbnN0YXJ0XCIpIHtcbiAgICAgIGNvbXBvc2luZyA9IHRydWU7XG4gICAgICBpbml0aWFsID0gdGFyZ2V0O1xuICAgIH1cbiAgICBpZiAoZXZlbnQudHlwZSA9PT0gXCJjb21wb3NpdGlvbmVuZFwiKSB7XG4gICAgICBjb21wb3NpbmcgPSBmYWxzZTtcbiAgICAgIGNvbnN0IGNoYW5nZWQgPSBpbml0aWFsICE9PSB0YXJnZXQ7XG4gICAgICBpbml0aWFsID0gdW5kZWZpbmVkO1xuICAgICAgaWYgKGNoYW5nZWQgJiYgdGFyZ2V0KSByZXR1cm4gc3luYyh0YXJnZXQucGVlaygpKTtcbiAgICB9XG4gICAgaWYgKCF0YXJnZXQgfHwgY29tcG9zaW5nIHx8IChldmVudCBhcyBJbnB1dEV2ZW50KS5pc0NvbXBvc2luZykgcmV0dXJuO1xuICAgIGlmIChpbnB1dCAmJiBlbGVtZW50LnR5cGUgPT09IFwicmFkaW9cIiAmJiAhZWxlbWVudC5jaGVja2VkKSByZXR1cm47XG4gICAgaWYgKGlucHV0ICYmIGVsZW1lbnQudHlwZSA9PT0gXCJjaGVja2JveFwiKSB0YXJnZXQudmFsdWUgPSBlbGVtZW50LmNoZWNrZWQ7XG4gICAgZWxzZSBpZiAoaW5wdXQgJiYgW1wibnVtYmVyXCIsIFwicmFuZ2VcIl0uaW5jbHVkZXMoZWxlbWVudC50eXBlKSkgdGFyZ2V0LnZhbHVlID0gZWxlbWVudC52YWx1ZSA9PT0gXCJcIiA/IG51bGwgOiBOdW1iZXIoZWxlbWVudC52YWx1ZSk7XG4gICAgZWxzZSBpZiAoc2VsZWN0ICYmIGVsZW1lbnQubXVsdGlwbGUpIHRhcmdldC52YWx1ZSA9IEFycmF5LmZyb20oZWxlbWVudC5zZWxlY3RlZE9wdGlvbnMsIG9wdGlvbiA9PiBvcHRpb24udmFsdWUpO1xuICAgIGVsc2UgdGFyZ2V0LnZhbHVlID0gZWxlbWVudC52YWx1ZTtcbiAgfTtcbiAgY29uc3QgZXZlbnRzID0gc2VsZWN0IHx8IChpbnB1dCAmJiBbXCJjaGVja2JveFwiLCBcInJhZGlvXCJdLmluY2x1ZGVzKGVsZW1lbnQudHlwZSkpXG4gICAgPyBbXCJjaGFuZ2VcIl0gOiBbXCJpbnB1dFwiLCBcImNvbXBvc2l0aW9uc3RhcnRcIiwgXCJjb21wb3NpdGlvbmVuZFwiXTtcbiAgZm9yIChjb25zdCBuYW1lIG9mIGV2ZW50cykge1xuICAgIGVsZW1lbnQuYWRkRXZlbnRMaXN0ZW5lcihuYW1lLCB1cGRhdGUpO1xuICAgIHRyYWNrRWZmZWN0KGVsZW1lbnQsICgpID0+IGVsZW1lbnQucmVtb3ZlRXZlbnRMaXN0ZW5lcihuYW1lLCB1cGRhdGUpKTtcbiAgfVxufVxuIiwiaW1wb3J0IHR5cGUgeyBDb21wb25lbnQgfSBmcm9tIFwiLi9jb21wb25lbnRcIjtcbmltcG9ydCB7IG9wdGlvbnNDaGFuZ2VkLCBjb250cm9sVmFsdWUsIHdhdGNoQ29udHJvbCwgc3luY0NvbnRyb2wgfSBmcm9tIFwiLi9jb250cm9sc1wiO1xuXG4vLyBBIHdyaXRlciBiZWxvbmdzIHRvIG9uZSBtb3VudGVkIGF0dHJpYnV0ZS4gS2VlcCB0aGUgb3JpZ2luYWwgbWFya3VwXG4vLyBzZXBhcmF0ZSBmcm9tIHRoZSBwcmV2aW91cyBkeW5hbWljIG91dHB1dCBzbyB1cGRhdGVzIGNhbm5vdCBhY2N1bXVsYXRlLlxuZXhwb3J0IGZ1bmN0aW9uIGF0dHJpYnV0ZVdyaXRlcihlbGVtZW50OiBIVE1MRWxlbWVudCwgbmFtZTogc3RyaW5nLCBvd25lcjogQ29tcG9uZW50KSB7XG4gIGNvbnN0IHsgZ2V0QXR0cmlidXRlLCBzZXRBdHRyaWJ1dGUsIHJlbW92ZUF0dHJpYnV0ZSB9ID0gRWxlbWVudC5wcm90b3R5cGU7XG4gIGNvbnN0IGJhc2VzID0gbmFtZSA9PT0gXCJhdHRyXCIgPyBuZXcgTWFwPHN0cmluZywgc3RyaW5nIHwgbnVsbD4oKSA6IHVuZGVmaW5lZDtcbiAgY29uc3Qgc3R5bGUgPSBuYW1lID09PSBcInN0eWxlXCIgPyBnZXRBdHRyaWJ1dGUuY2FsbChlbGVtZW50LCBuYW1lKSA6IG51bGw7XG4gIGxldCBzZWxlY3RlZDogdW5rbm93bjtcbiAgaWYgKChuYW1lID09PSBcInZhbHVlXCIgfHwgYmFzZXMpICYmIGVsZW1lbnQgaW5zdGFuY2VvZiBIVE1MU2VsZWN0RWxlbWVudCkge1xuICAgIHdhdGNoQ29udHJvbChlbGVtZW50LCAoKSA9PiB7XG4gICAgICBpZiAoIWJhc2VzIHx8IGJhc2VzLmhhcyhcInZhbHVlXCIpKSBjb250cm9sVmFsdWUoZWxlbWVudCwgc2VsZWN0ZWQpO1xuICAgIH0sICEhYmFzZXMpO1xuICB9XG5cbiAgZnVuY3Rpb24gd3JpdGUoa2V5OiBzdHJpbmcsIHZhbHVlOiB1bmtub3duLCBiYXNlPzogc3RyaW5nIHwgbnVsbCkge1xuICAgIGlmIChrZXkuc3RhcnRzV2l0aChcImFyaWEtXCIpICYmIHZhbHVlID09PSBmYWxzZSkgdmFsdWUgPSBcImZhbHNlXCI7XG4gICAgY29uc3QgYWJzZW50ID0gdmFsdWUgPT0gbnVsbCB8fCB2YWx1ZSA9PT0gZmFsc2U7XG4gICAgaWYgKGtleSA9PT0gXCJzdHlsZVwiKSB7XG4gICAgICBpZiAoYWJzZW50KSB2YWx1ZSA9IGJhc2U7XG4gICAgICBlbHNlIGlmICh0eXBlb2YgdmFsdWUgPT09IFwib2JqZWN0XCIpIHtcbiAgICAgICAgaWYgKGJhc2UgPT0gbnVsbCkgcmVtb3ZlQXR0cmlidXRlLmNhbGwoZWxlbWVudCwga2V5KTtcbiAgICAgICAgZWxzZSBzZXRBdHRyaWJ1dGUuY2FsbChlbGVtZW50LCBrZXksIGJhc2UpO1xuICAgICAgICBmb3IgKGNvbnN0IFtwcm9wZXJ0eSwgY3NzXSBvZiBPYmplY3QuZW50cmllcyh2YWx1ZSkpIHtcbiAgICAgICAgICBpZiAoY3NzID09IG51bGwgfHwgY3NzID09PSBmYWxzZSkgY29udGludWU7XG4gICAgICAgICAgY29uc3QgcHJvcCA9IHByb3BlcnR5LnN0YXJ0c1dpdGgoXCItLVwiKSA/IHByb3BlcnR5IDogcHJvcGVydHkucmVwbGFjZSgvW0EtWl0vZywgYyA9PiBcIi1cIiArIGMudG9Mb3dlckNhc2UoKSk7XG4gICAgICAgICAgZWxlbWVudC5zdHlsZS5zZXRQcm9wZXJ0eShwcm9wLCBTdHJpbmcoY3NzKSk7XG4gICAgICAgIH1cbiAgICAgICAgcmV0dXJuO1xuICAgICAgfSBlbHNlIGlmIChiYXNlKSB2YWx1ZSA9IGJhc2UgKyBcIjsgXCIgKyB2YWx1ZTtcbiAgICB9IGVsc2UgaWYgKGtleSA9PT0gXCJjbGFzc1wiICYmIGJhc2UpIHtcbiAgICAgIHZhbHVlID0gYWJzZW50IHx8ICF2YWx1ZSA/IGJhc2UgOiBiYXNlICsgXCIgXCIgKyB2YWx1ZTtcbiAgICB9XG5cbiAgICBpZiAoa2V5ID09PSBcImNoZWNrZWRcIiAmJiBlbGVtZW50IGluc3RhbmNlb2YgSFRNTElucHV0RWxlbWVudCkgZWxlbWVudC5jaGVja2VkID0gIWFic2VudDtcbiAgICBpZiAoa2V5ID09PSBcInZhbHVlXCIgJiYgKGVsZW1lbnQgaW5zdGFuY2VvZiBIVE1MSW5wdXRFbGVtZW50IHx8XG4gICAgICAgIGVsZW1lbnQgaW5zdGFuY2VvZiBIVE1MVGV4dEFyZWFFbGVtZW50IHx8IGVsZW1lbnQgaW5zdGFuY2VvZiBIVE1MU2VsZWN0RWxlbWVudCkpIHtcbiAgICAgIHNlbGVjdGVkID0gYWJzZW50ID8gXCJcIiA6IHZhbHVlO1xuICAgICAgY29udHJvbFZhbHVlKGVsZW1lbnQsIHNlbGVjdGVkKTtcbiAgICB9XG4gICAgY29uc3QgdGV4dCA9IHZhbHVlID09IG51bGwgfHwgdmFsdWUgPT09IGZhbHNlID8gbnVsbCA6IFN0cmluZyh2YWx1ZSk7XG4gICAgaWYgKGdldEF0dHJpYnV0ZS5jYWxsKGVsZW1lbnQsIGtleSkgIT09IHRleHQpIHtcbiAgICAgIGlmICh0ZXh0ID09IG51bGwpIHJlbW92ZUF0dHJpYnV0ZS5jYWxsKGVsZW1lbnQsIGtleSk7XG4gICAgICBlbHNlIHNldEF0dHJpYnV0ZS5jYWxsKGVsZW1lbnQsIGtleSwgdGV4dCk7XG4gICAgfVxuICAgIGlmIChrZXkgPT09IFwidmFsdWVcIikge1xuICAgICAgaWYgKGVsZW1lbnQgaW5zdGFuY2VvZiBIVE1MT3B0aW9uRWxlbWVudCkgb3B0aW9uc0NoYW5nZWQoZWxlbWVudC5wYXJlbnROb2RlLCBvd25lcik7XG4gICAgICBlbHNlIGlmIChlbGVtZW50IGluc3RhbmNlb2YgSFRNTElucHV0RWxlbWVudCkgc3luY0NvbnRyb2woZWxlbWVudCk7XG4gICAgfVxuICB9XG5cbiAgcmV0dXJuICh2YWx1ZTogdW5rbm93bikgPT4ge1xuICAgIGlmICghYmFzZXMpIHJldHVybiB3cml0ZShuYW1lLCB2YWx1ZSwgc3R5bGUpO1xuICAgIGNvbnN0IGF0dHJzID0gdmFsdWUgJiYgdHlwZW9mIHZhbHVlID09PSBcIm9iamVjdFwiID8gdmFsdWUgOiB7fTtcbiAgICBmb3IgKGNvbnN0IFtrZXksIGJhc2VdIG9mIGJhc2VzKSB7XG4gICAgICBpZiAoIU9iamVjdC5wcm90b3R5cGUuaGFzT3duUHJvcGVydHkuY2FsbChhdHRycywga2V5KSkge1xuICAgICAgICB3cml0ZShrZXksIGJhc2UpO1xuICAgICAgICBiYXNlcy5kZWxldGUoa2V5KTtcbiAgICAgICAgaWYgKGtleSA9PT0gXCJ2YWx1ZVwiICYmIGJhc2UgPT0gbnVsbCkge1xuICAgICAgICAgIGlmIChlbGVtZW50IGluc3RhbmNlb2YgSFRNTFRleHRBcmVhRWxlbWVudCkgZWxlbWVudC52YWx1ZSA9IGVsZW1lbnQuZGVmYXVsdFZhbHVlO1xuICAgICAgICAgIGlmIChlbGVtZW50IGluc3RhbmNlb2YgSFRNTFNlbGVjdEVsZW1lbnQpIHtcbiAgICAgICAgICAgIGVsZW1lbnQuc2VsZWN0ZWRJbmRleCA9IC0xO1xuICAgICAgICAgICAgZm9yIChjb25zdCBvcHRpb24gb2YgQXJyYXkuZnJvbShlbGVtZW50Lm9wdGlvbnMpKSB7XG4gICAgICAgICAgICAgIGlmIChvcHRpb24uZGVmYXVsdFNlbGVjdGVkIHx8ICghZWxlbWVudC5tdWx0aXBsZSAmJiBlbGVtZW50LnNpemUgPD0gMSAmJlxuICAgICAgICAgICAgICAgICAgZWxlbWVudC5zZWxlY3RlZEluZGV4IDwgMCAmJiAhb3B0aW9uLmRpc2FibGVkICYmICFvcHRpb24uY2xvc2VzdChcIm9wdGdyb3VwW2Rpc2FibGVkXVwiKSkpIHtcbiAgICAgICAgICAgICAgICBvcHRpb24uc2VsZWN0ZWQgPSB0cnVlO1xuICAgICAgICAgICAgICB9XG4gICAgICAgICAgICB9XG4gICAgICAgICAgfVxuICAgICAgICB9XG4gICAgICB9XG4gICAgfVxuICAgIGZvciAoY29uc3QgW2tleSwgbmV4dF0gb2YgT2JqZWN0LmVudHJpZXMoYXR0cnMpKSB7XG4gICAgICBpZiAoL15vbi9pLnRlc3Qoa2V5KSkgY29udGludWU7XG4gICAgICBpZiAoIWJhc2VzLmhhcyhrZXkpKSBiYXNlcy5zZXQoa2V5LCBnZXRBdHRyaWJ1dGUuY2FsbChlbGVtZW50LCBrZXkpKTtcbiAgICAgIHdyaXRlKGtleSwgbmV4dCwgYmFzZXMuZ2V0KGtleSkpO1xuICAgIH1cbiAgfTtcbn1cbiIsImltcG9ydCB0eXBlIHsgQ29tcG9uZW50LCBDb21wb25lbnRDbGFzcywgQ29tcG9uZW50UmVnaXN0cnkgfSBmcm9tIFwiLi9jb21wb25lbnRcIjtcbmltcG9ydCB7IFRlbXBsYXRlUGFyc2VyIH0gZnJvbSBcIi4vdGVtcGxhdGUtcGFyc2VyXCI7XG5cbnR5cGUgRW50cnkgPSBDb21wb25lbnRSZWdpc3RyeVtzdHJpbmddO1xudHlwZSBIb3N0ID0geyBtb3VudDogKGNsczogQ29tcG9uZW50Q2xhc3MpID0+IHZvaWQ7IHJlcG9ydDogKGVycm9yOiB1bmtub3duKSA9PiB2b2lkIH07XG5jb25zdCBwZW5kaW5nID0gbmV3IFdlYWtNYXA8RW50cnksIFNldDxIb3N0Pj4oKTtcblxuLy8gQSBwZW5kaW5nIGltcG9ydCBiZWxvbmdzIHRvIHRoZSByZWdpc3RyeSBlbnRyeS4gRGV0YWNoZWQgaG9zdHMgdW5zdWJzY3JpYmVcbi8vIGltbWVkaWF0ZWx5LCBldmVuIHdoZW4gdGhlIGxvYWRlciBuZXZlciBzZXR0bGVzLlxuYXN5bmMgZnVuY3Rpb24gbG9hZChlbnRyeTogRW50cnksIGhvc3RzOiBTZXQ8SG9zdD4pIHtcbiAgbGV0IGNsczogQ29tcG9uZW50Q2xhc3M7XG4gIHRyeSB7XG4gICAgY2xzID0gYXdhaXQgKGVudHJ5LmNvbXBvbmVudCBhcyAoKSA9PiBQcm9taXNlPENvbXBvbmVudENsYXNzPikoKTtcbiAgICBlbnRyeS5ub2RlcyA9IG5ldyBUZW1wbGF0ZVBhcnNlcigpLnBhcnNlKChjbHMgYXMgdHlwZW9mIENvbXBvbmVudCkudGVtcGxhdGUgPz8gXCJcIik7XG4gICAgZW50cnkuY29tcG9uZW50ID0gY2xzO1xuICAgIGRlbGV0ZSBlbnRyeS5sYXp5O1xuICB9IGNhdGNoIChlcnJvcikge1xuICAgIC8vIEV2ZW4gYSBzeW5jaHJvbm91cyBpbXBvcnRlciBmYWlsdXJlIG11c3QgbGV0IHRoZSBwYXJlbnQgZmluaXNoIG1vdW50aW5nXG4gICAgLy8gYmVmb3JlIGFuIGVycm9yIGhhbmRsZXIgY2FuIHJlcXVlc3QgYSBmcmVzaCByZW5kZXIuXG4gICAgYXdhaXQgUHJvbWlzZS5yZXNvbHZlKCk7XG4gICAgLy8gQ2xlYXIgb25jZSBiZWZvcmUgYSBoYW5kbGVyIGNhbiBzdGFydCBhIHJldHJ5LlxuICAgIHBlbmRpbmcuZGVsZXRlKGVudHJ5KTtcbiAgICBmb3IgKGNvbnN0IGhvc3Qgb2YgaG9zdHMpIGhvc3QucmVwb3J0KGVycm9yKTtcbiAgICBob3N0cy5jbGVhcigpO1xuICAgIHJldHVybjtcbiAgfVxuICBwZW5kaW5nLmRlbGV0ZShlbnRyeSk7XG4gIGZvciAoY29uc3QgaG9zdCBvZiBob3N0cykge1xuICAgIHRyeSB7IGhvc3QubW91bnQoY2xzKTsgfSBjYXRjaCAoZXJyb3IpIHsgaG9zdC5yZXBvcnQoZXJyb3IpOyB9XG4gIH1cbiAgaG9zdHMuY2xlYXIoKTtcbn1cblxuZXhwb3J0IGZ1bmN0aW9uIHN1YnNjcmliZShlbnRyeTogRW50cnksIGhvc3Q6IEhvc3QpIHtcbiAgbGV0IGhvc3RzID0gcGVuZGluZy5nZXQoZW50cnkpO1xuICBpZiAoaG9zdHMpIGhvc3RzLmFkZChob3N0KTtcbiAgZWxzZSB7XG4gICAgaG9zdHMgPSBuZXcgU2V0KFtob3N0XSk7XG4gICAgcGVuZGluZy5zZXQoZW50cnksIGhvc3RzKTtcbiAgICB2b2lkIGxvYWQoZW50cnksIGhvc3RzKTtcbiAgfVxuICByZXR1cm4gKCkgPT4gaG9zdHMuZGVsZXRlKGhvc3QpO1xufVxuIiwiZXhwb3J0IGNsYXNzIEJvdW5kYXJ5IHtcbiAgcmVhZG9ubHkgc3RhcnQ6IENvbW1lbnQ7XG4gIGRpc3Bvc2VkID0gZmFsc2U7XG4gIHJlYWRvbmx5IGVuZDogQ29tbWVudDtcblxuICBjb25zdHJ1Y3RvcihwYXJlbnQ6IE5vZGUgfCBCb3VuZGFyeSwgbGFiZWw6IHN0cmluZyA9IFwiYm91bmRhcnlcIikge1xuICAgIHRoaXMuc3RhcnQgPSBkb2N1bWVudC5jcmVhdGVDb21tZW50KGAke2xhYmVsfS1zdGFydGApO1xuICAgIHRoaXMuZW5kID0gZG9jdW1lbnQuY3JlYXRlQ29tbWVudChgJHtsYWJlbH0tZW5kYCk7XG4gICAgaWYgKHBhcmVudCBpbnN0YW5jZW9mIEJvdW5kYXJ5KSB7XG4gICAgICBwYXJlbnQuaW5zZXJ0KHRoaXMuc3RhcnQpO1xuICAgICAgcGFyZW50Lmluc2VydCh0aGlzLmVuZCk7XG4gICAgfSBlbHNlIHtcbiAgICAgIHBhcmVudC5hcHBlbmRDaGlsZCh0aGlzLnN0YXJ0KTtcbiAgICAgIHBhcmVudC5hcHBlbmRDaGlsZCh0aGlzLmVuZCk7XG4gICAgfVxuICB9XG5cbiAgcHVibGljIGNsZWFyKCk6IHZvaWQge1xuICAgIGxldCBjdXJyZW50ID0gdGhpcy5zdGFydC5uZXh0U2libGluZztcbiAgICB3aGlsZSAoY3VycmVudCAmJiBjdXJyZW50ICE9PSB0aGlzLmVuZCkge1xuICAgICAgY29uc3QgdG9SZW1vdmUgPSBjdXJyZW50O1xuICAgICAgY3VycmVudCA9IGN1cnJlbnQubmV4dFNpYmxpbmc7XG4gICAgICB0b1JlbW92ZS5wYXJlbnROb2RlPy5yZW1vdmVDaGlsZCh0b1JlbW92ZSk7XG4gICAgfVxuICB9XG5cbiAgcHVibGljIGluc2VydChub2RlOiBOb2RlKTogdm9pZCB7XG4gICAgdGhpcy5lbmQucGFyZW50Tm9kZT8uaW5zZXJ0QmVmb3JlKG5vZGUsIHRoaXMuZW5kKTtcbiAgfVxuXG4gIHB1YmxpYyBub2RlcygpOiBOb2RlW10ge1xuICAgIGNvbnN0IHJlc3VsdDogTm9kZVtdID0gW107XG4gICAgbGV0IGN1cnJlbnQgPSB0aGlzLnN0YXJ0Lm5leHRTaWJsaW5nO1xuICAgIHdoaWxlIChjdXJyZW50ICYmIGN1cnJlbnQgIT09IHRoaXMuZW5kKSB7XG4gICAgICByZXN1bHQucHVzaChjdXJyZW50KTtcbiAgICAgIGN1cnJlbnQgPSBjdXJyZW50Lm5leHRTaWJsaW5nO1xuICAgIH1cbiAgICByZXR1cm4gcmVzdWx0O1xuICB9XG5cbiAgcHVibGljIGdldCBwYXJlbnQoKTogTm9kZSB8IG51bGwge1xuICAgIHJldHVybiB0aGlzLnN0YXJ0LnBhcmVudE5vZGU7XG4gIH1cbn1cbiIsImltcG9ydCB7IEJvdW5kYXJ5IH0gZnJvbSBcIi4vYm91bmRhcnlcIjtcbmltcG9ydCB7IGNsZWFyQm91bmRhcnksIGRlc3Ryb3lOb2RlLCByZWZyZXNoTm9kZSwgcmVmcmVzaENoaWxkcmVuIH0gZnJvbSBcIi4vZG9tLWxpZmVjeWNsZVwiO1xuaW1wb3J0IHR5cGUgeyBTY29wZSB9IGZyb20gXCIuL3Njb3BlXCI7XG5cbmV4cG9ydCB0eXBlIFJvdyA9IHsgc2NvcGU6IFNjb3BlOyBjb250ZW50OiBOb2RlIHwgQm91bmRhcnkgfTtcblxuLy8gTmF0aXZlIG1vdmVzIHByZXNlcnZlIGxpdmUgaW5wdXQgZm9jdXMgYW5kIGlmcmFtZSBzdGF0ZSBvbiByZW9yZGVyLlxuZnVuY3Rpb24gbW92ZShwYXJlbnQ6IE5vZGUsIG5vZGU6IE5vZGUsIGJlZm9yZTogTm9kZSkge1xuICBpZiAobm9kZS5wYXJlbnROb2RlID09PSBwYXJlbnQgJiYgXCJtb3ZlQmVmb3JlXCIgaW4gcGFyZW50ICYmIHR5cGVvZiBwYXJlbnQubW92ZUJlZm9yZSA9PT0gXCJmdW5jdGlvblwiKSB7XG4gICAgcGFyZW50Lm1vdmVCZWZvcmUobm9kZSwgYmVmb3JlKTtcbiAgfSBlbHNlIHBhcmVudC5pbnNlcnRCZWZvcmUobm9kZSwgYmVmb3JlKTtcbn1cblxuZnVuY3Rpb24gcmVtb3ZlKGNvbnRlbnQ6IFJvd1tcImNvbnRlbnRcIl0pIHtcbiAgaWYgKGNvbnRlbnQgaW5zdGFuY2VvZiBCb3VuZGFyeSkge1xuICAgIGNsZWFyQm91bmRhcnkoY29udGVudCk7XG4gICAgY29udGVudC5zdGFydC5yZW1vdmUoKTtcbiAgICBjb250ZW50LmVuZC5yZW1vdmUoKTtcbiAgfSBlbHNlIHtcbiAgICBkZXN0cm95Tm9kZShjb250ZW50KTtcbiAgICBjb250ZW50LnBhcmVudE5vZGU/LnJlbW92ZUNoaWxkKGNvbnRlbnQpO1xuICB9XG59XG5cbi8vIEEgbm9ybWFsIHJvdyBvd25zIG9uZSBub2RlLiBXcmFwcGVybGVzcyByb3dzIG93biBhIHJhbmdlLCBpbmNsdWRpbmcgYW55XG4vLyBtYXJrZXJzIGFkZGVkIGJ5IG5lc3RlZCBzdHJ1Y3R1cmFsIGRpcmVjdGl2ZXMgYWZ0ZXIgdGhlIGluaXRpYWwgcmVuZGVyLlxuZXhwb3J0IGZ1bmN0aW9uIHJlY29uY2lsZShcbiAgYm91bmRhcnk6IEJvdW5kYXJ5LFxuICBtb3VudGVkOiBNYXA8dW5rbm93biwgUm93PixcbiAgcGVuZGluZzogTWFwPHVua25vd24sIFNjb3BlPixcbiAgZ3JvdXBlZDogYm9vbGVhbixcbiAgcmVuZGVyOiAoc2NvcGU6IFNjb3BlLCBwYXJlbnQ6IEJvdW5kYXJ5KSA9PiBOb2RlXG4pIHtcbiAgZm9yIChjb25zdCBba2V5LCByb3ddIG9mIG1vdW50ZWQpIHtcbiAgICBpZiAoYm91bmRhcnkuZGlzcG9zZWQpIHJldHVybjtcbiAgICAvLyBBIHJlamVjdGVkIGxhenkgbW91bnQgY2FuIHJlbW92ZSBhIGhvc3QgYmV0d2VlbiBsaXN0IHVwZGF0ZXMuXG4gICAgaWYgKCFwZW5kaW5nLmhhcyhrZXkpIHx8ICghKHJvdy5jb250ZW50IGluc3RhbmNlb2YgQm91bmRhcnkpICYmICFyb3cuY29udGVudC5wYXJlbnROb2RlKSkge1xuICAgICAgbW91bnRlZC5kZWxldGUoa2V5KTtcbiAgICAgIHJlbW92ZShyb3cuY29udGVudCk7XG4gICAgfVxuICB9XG5cbiAgbGV0IGN1cnNvcjogTm9kZSA9IGJvdW5kYXJ5LnN0YXJ0O1xuICBmb3IgKGNvbnN0IFtrZXksIHNjb3BlXSBvZiBwZW5kaW5nKSB7XG4gICAgaWYgKGJvdW5kYXJ5LmRpc3Bvc2VkKSByZXR1cm47XG4gICAgbGV0IHJvdyA9IG1vdW50ZWQuZ2V0KGtleSk7XG4gICAgaWYgKHJvdykge1xuICAgICAgT2JqZWN0LmFzc2lnbihyb3cuc2NvcGUudmFsdWVzLCBzY29wZS52YWx1ZXMpO1xuICAgICAgY29uc3QgY29udGVudCA9IHJvdy5jb250ZW50O1xuICAgICAgaWYgKGNvbnRlbnQgaW5zdGFuY2VvZiBCb3VuZGFyeSkgcmVmcmVzaENoaWxkcmVuKGNvbnRlbnQuc3RhcnQubmV4dFNpYmxpbmcsIGNvbnRlbnQuZW5kKTtcbiAgICAgIGVsc2UgcmVmcmVzaE5vZGUoY29udGVudCk7XG4gICAgfSBlbHNlIHtcbiAgICAgIGNvbnN0IGdyb3VwID0gZ3JvdXBlZCAmJiBuZXcgQm91bmRhcnkoYm91bmRhcnksIFwicm93XCIpO1xuICAgICAgdHJ5IHtcbiAgICAgICAgY29uc3Qgbm9kZSA9IHJlbmRlcihzY29wZSwgZ3JvdXAgfHwgYm91bmRhcnkpO1xuICAgICAgICByb3cgPSB7IHNjb3BlOiBzY29wZSwgY29udGVudDogZ3JvdXAgfHwgbm9kZSB9O1xuICAgICAgICBtb3VudGVkLnNldChrZXksIHJvdyk7XG4gICAgICB9IGNhdGNoIChlcnJvcikge1xuICAgICAgICBpZiAoZ3JvdXApIHJlbW92ZShncm91cCk7XG4gICAgICAgIHRocm93IGVycm9yO1xuICAgICAgfVxuICAgIH1cbiAgICBpZiAoYm91bmRhcnkuZGlzcG9zZWQpIHJldHVybjtcblxuICAgIGNvbnN0IGNvbnRlbnQgPSByb3cuY29udGVudDtcbiAgICBjb25zdCBiZWZvcmUgPSBjdXJzb3IubmV4dFNpYmxpbmc7XG4gICAgaWYgKGNvbnRlbnQgaW5zdGFuY2VvZiBCb3VuZGFyeSkge1xuICAgICAgaWYgKGJlZm9yZSAhPT0gY29udGVudC5zdGFydCkge1xuICAgICAgICBmb3IgKGNvbnN0IG5vZGUgb2YgW2NvbnRlbnQuc3RhcnQsIC4uLmNvbnRlbnQubm9kZXMoKSwgY29udGVudC5lbmRdKSB7XG4gICAgICAgICAgaWYgKGJvdW5kYXJ5LmRpc3Bvc2VkKSByZXR1cm47XG4gICAgICAgICAgbW92ZShib3VuZGFyeS5wYXJlbnQsIG5vZGUsIGJlZm9yZSk7XG4gICAgICAgIH1cbiAgICAgIH1cbiAgICAgIGN1cnNvciA9IGNvbnRlbnQuZW5kO1xuICAgIH0gZWxzZSB7XG4gICAgICBpZiAoYmVmb3JlICE9PSBjb250ZW50KSBtb3ZlKGJvdW5kYXJ5LnBhcmVudCwgY29udGVudCwgYmVmb3JlKTtcbiAgICAgIGN1cnNvciA9IGNvbnRlbnQ7XG4gICAgfVxuICB9XG59XG4iLCJpbXBvcnQgdHlwZSB7IEF0dHJpYnV0ZSwgRWxlbWVudCwgS05vZGUgfSBmcm9tIFwiLi90eXBlcy9ub2Rlc1wiO1xuaW1wb3J0IHR5cGUgeyBTY29wZSB9IGZyb20gXCIuL3Njb3BlXCI7XG5cbmNsYXNzIEJpbmRpbmdzIHtcbiAgcHJpdmF0ZSBzb3VyY2U6IEF0dHJpYnV0ZVtdO1xuICBwcml2YXRlIG5hbWVzOiBzdHJpbmdbXTtcblxuICBjb25zdHJ1Y3Rvcihwcml2YXRlIHRhZzogc3RyaW5nLCBhdHRyaWJ1dGVzOiBBdHRyaWJ1dGVbXSkge1xuICAgIHRoaXMuc291cmNlID0gYXR0cmlidXRlcy5zbGljZSgpO1xuICAgIHRoaXMubmFtZXMgPSBhdHRyaWJ1dGVzLm1hcChhdHRyID0+IGF0dHIubmFtZSk7XG4gIH1cblxuICAvLyBUZW1wbGF0ZVBhcnNlciBleHBvc2VzIG11dGFibGUgbm9kZXMuIFZhbHVlcyBjYW4gY2hhbmdlIGluIHBsYWNlLCBidXRcbiAgLy8gY2hhbmdpbmcgYSBkaXJlY3RpdmUgbmFtZSBvciByZXBsYWNpbmcgYW4gYXR0cmlidXRlIG5lZWRzIGEgbmV3IHBsYW4uXG4gIG1hdGNoZXMobm9kZTogRWxlbWVudCkge1xuICAgIGlmIChub2RlLm5hbWUgIT09IHRoaXMudGFnIHx8IHRoaXMuc291cmNlLmxlbmd0aCAhPT0gbm9kZS5hdHRyaWJ1dGVzLmxlbmd0aCkgcmV0dXJuIGZhbHNlO1xuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgdGhpcy5zb3VyY2UubGVuZ3RoOyBpKyspIHtcbiAgICAgIGlmICh0aGlzLnNvdXJjZVtpXSAhPT0gbm9kZS5hdHRyaWJ1dGVzW2ldIHx8IHRoaXMubmFtZXNbaV0gIT09IHRoaXMuc291cmNlW2ldLm5hbWUpIHJldHVybiBmYWxzZTtcbiAgICB9XG4gICAgcmV0dXJuIHRydWU7XG4gIH1cblxuICBwbGFpbjogQXR0cmlidXRlW10gPSBbXTtcbiAgc2hvcnRoYW5kOiBBdHRyaWJ1dGVbXSA9IFtdO1xuICBldmVudHM6IEF0dHJpYnV0ZVtdID0gW107XG4gIGFyZ3M6IEF0dHJpYnV0ZVtdID0gW107XG4gIGRpcmVjdGl2ZXM6IFJlY29yZDxzdHJpbmcsIEF0dHJpYnV0ZT4gPSBPYmplY3QuY3JlYXRlKG51bGwpO1xufVxuXG5jb25zdCBlbXB0eSA9IG5ldyBCaW5kaW5ncyhcIlwiLCBbXSk7XG5jb25zdCBjYWNoZSA9IG5ldyBXZWFrTWFwPEVsZW1lbnQsIEJpbmRpbmdzPigpO1xuY29uc3QgcmVzZXJ2ZWQgPSBuZXcgU2V0KFtcIkBpZlwiLCBcIkBlbHNlaWZcIiwgXCJAZWxzZVwiLCBcIkBlYWNoXCIsIFwiQGxldFwiLCBcIkBrZXlcIiwgXCJAcmVmXCIsIFwiQGJpbmRcIiwgXCJAc2xvdFwiXSk7XG5cbi8vIFRlbXBsYXRlIG5vZGVzIGFyZSBzaGFyZWQgYWNyb3NzIHJvd3MgYW5kIGluc3RhbmNlcy4gT25seSBjbGFzc2lmeSBzeW50YXhcbi8vIGhlcmUuIFNjb3BlcywgZXhwcmVzc2lvbiByZXN1bHRzIGFuZCBkaXNwb3NlcnMgYmVsb25nIHRvIGluZGl2aWR1YWwgbW91bnRzLlxuZXhwb3J0IGZ1bmN0aW9uIGJpbmRpbmdzKG5vZGU6IEVsZW1lbnQpIHtcbiAgaWYgKCFub2RlLmF0dHJpYnV0ZXMubGVuZ3RoKSByZXR1cm4gZW1wdHk7XG4gIGxldCByZXN1bHQgPSBjYWNoZS5nZXQobm9kZSk7XG4gIGlmIChyZXN1bHQ/Lm1hdGNoZXMobm9kZSkpIHJldHVybiByZXN1bHQ7XG4gIHJlc3VsdCA9IG5ldyBCaW5kaW5ncyhub2RlLm5hbWUsIG5vZGUuYXR0cmlidXRlcyBhcyBBdHRyaWJ1dGVbXSk7XG4gIGZvciAoY29uc3QgYXR0ciBvZiBub2RlLmF0dHJpYnV0ZXMgYXMgQXR0cmlidXRlW10pIHtcbiAgICBjb25zdCBuYW1lID0gYXR0ci5uYW1lO1xuICAgIGlmICghbmFtZS5zdGFydHNXaXRoKFwiQFwiKSkgcmVzdWx0LnBsYWluLnB1c2goYXR0cik7XG4gICAgZWxzZSBpZiAobmFtZS5zdGFydHNXaXRoKFwiQG9uOlwiKSkgcmVzdWx0LmV2ZW50cy5wdXNoKGF0dHIpO1xuICAgIGVsc2UgaWYgKG5hbWUuc3RhcnRzV2l0aChcIkA6XCIpKSByZXN1bHQuYXJncy5wdXNoKGF0dHIpO1xuICAgIGVsc2UgaWYgKHJlc2VydmVkLmhhcyhuYW1lKSB8fCAobm9kZS5uYW1lID09PSBcInNsb3RcIiAmJiBuYW1lID09PSBcIkBuYW1lXCIpKSB7XG4gICAgICByZXN1bHQuZGlyZWN0aXZlc1tuYW1lXSA/Pz0gYXR0cjtcbiAgICB9IGVsc2UgcmVzdWx0LnNob3J0aGFuZC5wdXNoKGF0dHIpO1xuICB9XG4gIGNhY2hlLnNldChub2RlLCByZXN1bHQpO1xuICByZXR1cm4gcmVzdWx0O1xufVxuXG50eXBlIFNsb3QgPSBLTm9kZVtdICYgeyBzY29wZTogU2NvcGUgfTtcblxuZXhwb3J0IGZ1bmN0aW9uIGNhcHR1cmVTbG90cyhjaGlsZHJlbjogS05vZGVbXSwgc2NvcGU6IFNjb3BlKSB7XG4gIGNvbnN0IHNsb3RzOiBSZWNvcmQ8c3RyaW5nLCBTbG90PiA9IE9iamVjdC5jcmVhdGUobnVsbCk7XG4gIGNvbnN0IHNsb3QgPSAoKSA9PiBPYmplY3QuYXNzaWduKFtdIGFzIEtOb2RlW10sIHsgc2NvcGU6IHNjb3BlIH0pO1xuICBzbG90cy5kZWZhdWx0ID0gc2xvdCgpO1xuICBmb3IgKGNvbnN0IGNoaWxkIG9mIGNoaWxkcmVuKSB7XG4gICAgY29uc3QgYXR0ciA9IGNoaWxkLnR5cGUgPT09IFwiZWxlbWVudFwiICYmIGJpbmRpbmdzKGNoaWxkIGFzIEVsZW1lbnQpLmRpcmVjdGl2ZXNbXCJAc2xvdFwiXTtcbiAgICBjb25zdCBuYW1lID0gYXR0ciA/IGF0dHIudmFsdWUgOiBcImRlZmF1bHRcIjtcbiAgICAoc2xvdHNbbmFtZV0gPz89IHNsb3QoKSkucHVzaChjaGlsZCk7XG4gIH1cbiAgcmV0dXJuIHNsb3RzO1xufVxuIiwiaW1wb3J0IHsgYmluZGluZ0Vycm9yLCBlbGVtZW50RXJyb3IgfSBmcm9tIFwiLi9kaWFnbm9zdGljc1wiO1xuaW1wb3J0IHsgdHlwZSBCb3VuZE5vZGUsIHRyYWNrRWZmZWN0LCB0cmFja0JvdW5kYXJ5LCBjbGVhckJvdW5kYXJ5LCByZWZyZXNoQ2hpbGRyZW4sIGRlc3Ryb3lJbnN0YW5jZSwgZGVzdHJveU5vZGUgfSBmcm9tIFwiLi9kb20tbGlmZWN5Y2xlXCI7XG5pbXBvcnQgeyBiaW5kaW5nRmFpbGVkLCBrZXllZEFyZ3MsIHR5cGUgQ29tcG9uZW50LCB0eXBlIENvbXBvbmVudENsYXNzLCB0eXBlIENvbXBvbmVudFJlZ2lzdHJ5IH0gZnJvbSBcIi4vY29tcG9uZW50XCI7XG5pbXBvcnQgeyBUZW1wbGF0ZUludGVycHJldGVyIH0gZnJvbSBcIi4vaW50ZXJwcmV0ZXJcIjtcbmltcG9ydCB7IFJvdXRlciwgUm91dGVDb25maWcsIHRlbXBsYXRlUm91dGVzIH0gZnJvbSBcIi4vcm91dGVyXCI7XG5pbXBvcnQgeyBTY29wZSwgQ2FsbGJhY2tTY29wZSwgTG9jYWxTY29wZSB9IGZyb20gXCIuL3Njb3BlXCI7XG5pbXBvcnQgeyBiaW5kRXZlbnQgfSBmcm9tIFwiLi9ldmVudHNcIjtcbmltcG9ydCB7IGF0dHJpYnV0ZVdyaXRlciB9IGZyb20gXCIuL2F0dHJpYnV0ZXNcIjtcbmltcG9ydCB7IGJpbmRDb250cm9sLCBvcHRpb25zQ2hhbmdlZCwgc3luY0NvbnRyb2wgfSBmcm9tIFwiLi9jb250cm9sc1wiO1xuaW1wb3J0IHsgZWZmZWN0LCB1bnRyYWNrZWQgfSBmcm9tIFwiLi9zaWduYWxcIjtcbmltcG9ydCB7IHN1YnNjcmliZSB9IGZyb20gXCIuL2xhenlcIjtcbmltcG9ydCB7IHJlY29uY2lsZSwgdHlwZSBSb3cgfSBmcm9tIFwiLi9rZXllZFwiO1xuaW1wb3J0IHsgQm91bmRhcnkgfSBmcm9tIFwiLi9ib3VuZGFyeVwiO1xuaW1wb3J0IHsgYmluZGluZ3MsIGNhcHR1cmVTbG90cyB9IGZyb20gXCIuL3RlbXBsYXRlLWJpbmRpbmdzXCI7XG5pbXBvcnQgeyBUZW1wbGF0ZVBhcnNlciB9IGZyb20gXCIuL3RlbXBsYXRlLXBhcnNlclwiO1xuaW1wb3J0IHsgcXVldWVVcGRhdGUsIGZsdXNoU3luYywgaXNCYXRjaGluZywgaXNVcGRhdGluZyB9IGZyb20gXCIuL3NjaGVkdWxlclwiO1xuaW1wb3J0ICogYXMgS0Vycm9yQ29kZSBmcm9tIFwiLi90eXBlcy9jb2Rlc1wiO1xuaW1wb3J0IHsgS2FzcGVyRXJyb3IsIEtFcnJvckNvZGVUeXBlIH0gZnJvbSBcIi4vdHlwZXMvZXJyb3JcIjtcbmltcG9ydCB7IG9ic2VydmVSZXN1bHQsIGhhbmRsZUVycm9yLCB0eXBlIEVycm9ySGFuZGxlckZuIH0gZnJvbSBcIi4vZXJyb3ItaGFuZGxlclwiO1xuaW1wb3J0ICogYXMgS05vZGUgZnJvbSBcIi4vdHlwZXMvbm9kZXNcIjtcblxuLy8gRGlmZmVyZW50IGFwcHMgY2FuIHN5bmNocm9ub3VzbHkgY2xhaW0gdGhlIHNhbWUgcm9vdCBkdXJpbmcgY29uc3RydWN0aW9uXG4vLyBvciB0ZWFyZG93bi4gT25seSB0aGUgbGF0ZXN0IG1vdW50IG1heSByZXBsYWNlIGl0cyBjaGlsZHJlbi5cbmNvbnN0IG1vdW50cyA9IG5ldyBXZWFrTWFwPE5vZGUsIG9iamVjdD4oKTtcblxuZnVuY3Rpb24gY2xhaW0oY29udGFpbmVyOiBCb3VuZE5vZGUpIHtcbiAgaWYgKGNvbnRhaW5lci4ka2FzcGVyRWZmZWN0cyA9PT0gbnVsbCkgZGVsZXRlIGNvbnRhaW5lci4ka2FzcGVyRWZmZWN0cztcbiAgY29uc3QgdG9rZW4gPSB7fTtcbiAgbW91bnRzLnNldChjb250YWluZXIsIHRva2VuKTtcbiAgcmV0dXJuIHRva2VuO1xufVxuXG5mdW5jdGlvbiBkaXNwb3NlZChwYXJlbnQ/OiBCb3VuZE5vZGUgfCBCb3VuZGFyeSkge1xuICByZXR1cm4gcGFyZW50IGluc3RhbmNlb2YgQm91bmRhcnkgPyBwYXJlbnQuZGlzcG9zZWQgOiBwYXJlbnQ/LiRrYXNwZXJFZmZlY3RzID09PSBudWxsO1xufVxuXG5mdW5jdGlvbiBpbnNlcnQocGFyZW50OiBOb2RlIHwgQm91bmRhcnksIGNoaWxkOiBCb3VuZE5vZGUsIHRva2VuPzogb2JqZWN0KSB7XG4gIC8vIEEgYmluZGluZyBvciBjb21wb25lbnQgYXJndW1lbnQgY2FuIHJlcGxhY2UgaXRzIG93biBtb3VudCBiZWZvcmUgdGhlXG4gIC8vIG5ldyBjaGlsZCBoYXMgYmVlbiBpbnNlcnRlZCBhbmQgYmVjb21lIHZpc2libGUgdG8gbm9ybWFsIHRlYXJkb3duLlxuICBpZiAoZGlzcG9zZWQocGFyZW50KSB8fCAodG9rZW4gJiYgbW91bnRzLmdldChwYXJlbnQgYXMgTm9kZSkgIT09IHRva2VuKSkge1xuICAgIGRlc3Ryb3lOb2RlKGNoaWxkKTtcbiAgICByZXR1cm4gZmFsc2U7XG4gIH1cbiAgaWYgKHBhcmVudCBpbnN0YW5jZW9mIEJvdW5kYXJ5KSBwYXJlbnQuaW5zZXJ0KGNoaWxkKTtcbiAgZWxzZSBwYXJlbnQ/LmFwcGVuZENoaWxkKGNoaWxkKTtcbiAgcmV0dXJuIGNoaWxkLiRrYXNwZXJFZmZlY3RzICE9PSBudWxsO1xufVxuXG50eXBlIElmRWxzZU5vZGUgPSBbS05vZGUuRWxlbWVudCwgS05vZGUuQXR0cmlidXRlLCBLTm9kZS5BdHRyaWJ1dGU/XTtcbnR5cGUgQnJhbmNoID0geyBtYXRjaDogSWZFbHNlTm9kZTsgc2NvcGU6IFNjb3BlOyBmYWlsZWQ/OiBib29sZWFuIH07XG5cbmV4cG9ydCBjbGFzcyBUcmFuc3BpbGVyIGltcGxlbWVudHMgS05vZGUuS05vZGVWaXNpdG9yPHZvaWQ+IHtcbiAgcHJpdmF0ZSBicmFuY2g/OiBCcmFuY2g7XG4gIHByaXZhdGUgdGVtcGxhdGVQYXJzZXIgPSBuZXcgVGVtcGxhdGVQYXJzZXIoKTtcbiAgcHJpdmF0ZSBpbnRlcnByZXRlciA9IG5ldyBUZW1wbGF0ZUludGVycHJldGVyKCk7XG4gIHB1YmxpYyByZWdpc3RyeTogQ29tcG9uZW50UmVnaXN0cnkgPSB7fTtcbiAgcHVibGljIG1vZGU6IFwiZGV2ZWxvcG1lbnRcIiB8IFwicHJvZHVjdGlvblwiID0gXCJkZXZlbG9wbWVudFwiO1xuXG4gIHJlYWRvbmx5IG9uRXJyb3I/OiBFcnJvckhhbmRsZXJGbjtcblxuICBjb25zdHJ1Y3RvcihvcHRpb25zPzogeyByZWdpc3RyeTogQ29tcG9uZW50UmVnaXN0cnk7IG9uRXJyb3I/OiBFcnJvckhhbmRsZXJGbiB9KSB7XG4gICAgdGhpcy5vbkVycm9yID0gb3B0aW9ucz8ub25FcnJvcjtcbiAgICB0aGlzLnJlZ2lzdHJ5W1wicm91dGVyXCJdID0geyBjb21wb25lbnQ6IFJvdXRlciB9O1xuICAgIGlmICghb3B0aW9ucykgcmV0dXJuO1xuICAgIGlmIChvcHRpb25zLnJlZ2lzdHJ5KSB7XG4gICAgICB0aGlzLnJlZ2lzdHJ5ID0geyAuLi50aGlzLnJlZ2lzdHJ5LCAuLi5vcHRpb25zLnJlZ2lzdHJ5IH07XG4gICAgfVxuICB9XG5cbiAgLy8gQWxsIG1vdW50IHBhdGhzLCBpbmNsdWRpbmcgZGV2IGhvdCByZXBsYWNlbWVudCwgZW50ZXIgaGVyZS4gVGhlIGxleGljYWxcbiAgLy8gcGFyZW50IGNhbiBkaWZmZXIgZnJvbSB0aGUgYWN0aXZlIHNjb3BlIHdoZW4gYSBsYXp5IGltcG9ydCByZXNvbHZlcy5cbiAgcHJpdmF0ZSByZW5kZXJDb21wb25lbnRJbnN0YW5jZShcbiAgICBpbnN0YW5jZTogQ29tcG9uZW50ICYgeyAkc2xvdHM/OiBSZWNvcmQ8c3RyaW5nLCB1bmtub3duPiB9LFxuICAgIG5vZGVzOiBLTm9kZS5LTm9kZVtdLFxuICAgIGVsZW1lbnQ6IEhUTUxFbGVtZW50LFxuICAgIHBhcmVudD86IFNjb3BlLFxuICAgIHNsb3RzPzogUmVjb3JkPHN0cmluZywgdW5rbm93bj4sXG4gICAgYnJhbmNoID0gdGhpcy5icmFuY2hcbiAgKTogdm9pZCB7XG4gICAgbGV0IHJlbmRlcmluZyA9IGZhbHNlLCBwZW5kaW5nID0gZmFsc2U7XG4gICAgY29uc3QgcmVuZGVyID0gKGluaXRpYWw6IGJvb2xlYW4pID0+IHVudHJhY2tlZCgoKSA9PiB7XG4gICAgICBjb25zdCBzaWduYWwgPSBpbnN0YW5jZS4kYWJvcnRDb250cm9sbGVyPy5zaWduYWw7XG4gICAgICBpZiAoc2lnbmFsPy5hYm9ydGVkKSByZXR1cm47XG4gICAgICBpZiAocmVuZGVyaW5nKSB7XG4gICAgICAgIHBlbmRpbmcgPSB0cnVlO1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG4gICAgICByZW5kZXJpbmcgPSB0cnVlO1xuICAgICAgY29uc3QgcHJldmlvdXMgPSB0aGlzLmludGVycHJldGVyLnNjb3BlO1xuICAgICAgY29uc3QgZW5jbG9zaW5nID0gdGhpcy5icmFuY2g7XG4gICAgICB0aGlzLmJyYW5jaCA9IGJyYW5jaDtcbiAgICAgIHRyeSB7XG4gICAgICAgIGxldCBwYXNzID0gMDtcbiAgICAgICAgZG8ge1xuICAgICAgICAgIGlmIChwYXNzID09PSAxMDApIHRocm93IEVycm9yKFwiUmVjdXJzaXZlIGNvbXBvbmVudCB1cGRhdGUgbGltaXQgZXhjZWVkZWRcIik7XG4gICAgICAgICAgaWYgKCFpbml0aWFsIHx8IHBhc3MpIHtcbiAgICAgICAgICAgIHRoaXMuZGVzdHJveShlbGVtZW50KTtcbiAgICAgICAgICAgIGlmIChzaWduYWw/LmFib3J0ZWQpIHJldHVybjtcbiAgICAgICAgICAgIGVsZW1lbnQucmVwbGFjZUNoaWxkcmVuKCk7XG4gICAgICAgICAgfVxuICAgICAgICAgIC8vIFJlcXVlc3RzIGZyb20gb25EZXN0cm95IGFyZSBzYXRpc2ZpZWQgYnkgdGhlIHJlbmRlciBhYm91dCB0byBydW4uXG4gICAgICAgICAgcGVuZGluZyA9IGZhbHNlO1xuICAgICAgICAgIGlmIChzbG90cykgaW5zdGFuY2UuJHNsb3RzID0gc2xvdHM7XG4gICAgICAgICAgY29uc3Qgc2NvcGUgPSB0aGlzLmludGVycHJldGVyLnNjb3BlID0gbmV3IFNjb3BlKHBhcmVudCwgaW5zdGFuY2UpO1xuICAgICAgICAgIHNjb3BlLnNldChcIiRpbnN0YW5jZVwiLCBpbnN0YW5jZSk7XG4gICAgICAgICAgZmx1c2hTeW5jKCgpID0+IHRoaXMuY3JlYXRlU2libGluZ3Mobm9kZXMsIGVsZW1lbnQpKTtcbiAgICAgICAgICBpZiAoaW5pdGlhbCAmJiAhcGFzcyAmJiAhc2lnbmFsPy5hYm9ydGVkKSBvYnNlcnZlUmVzdWx0KGluc3RhbmNlLm9uTW91bnQ/LigpLCBpbnN0YW5jZSk7XG4gICAgICAgICAgaWYgKCFwZW5kaW5nICYmICFzaWduYWw/LmFib3J0ZWQgJiYgIWlzVXBkYXRpbmcoaW5zdGFuY2UpKSBvYnNlcnZlUmVzdWx0KGluc3RhbmNlLm9uUmVuZGVyPy4oKSwgaW5zdGFuY2UpO1xuICAgICAgICAgIHBhc3MrKztcbiAgICAgICAgfSB3aGlsZSAocGVuZGluZyAmJiAhc2lnbmFsPy5hYm9ydGVkKTtcbiAgICAgIH0gY2F0Y2ggKGVycm9yKSB7XG4gICAgICAgIGlmICgoZWxlbWVudCBhcyBCb3VuZE5vZGUpLiRrYXNwZXJJbnN0YW5jZSA9PT0gaW5zdGFuY2UpIHtcbiAgICAgICAgICAvLyBUaGUgY2FsbGVyIG93bnMgdGhlIGhvc3QuIEhvdCByZXBsYWNlbWVudCBjYW4gcmV1c2UgaXQgYWZ0ZXJcbiAgICAgICAgICAvLyBhIGZhaWxlZCBlZGl0OyBtYW51YWwgcmVuZGVyKCkgY2FuIHJldHJ5IHdpdGggdGhlIHNhbWUgaW5zdGFuY2UuXG4gICAgICAgICAgaWYgKGluaXRpYWwpIHRoaXMuZGVzdHJveUluc3RhbmNlKGVsZW1lbnQpO1xuICAgICAgICAgIHRoaXMuZGVzdHJveShlbGVtZW50KTtcbiAgICAgICAgICBlbGVtZW50LnJlcGxhY2VDaGlsZHJlbigpO1xuICAgICAgICB9XG4gICAgICAgIHRocm93IGVycm9yO1xuICAgICAgfSBmaW5hbGx5IHtcbiAgICAgICAgcmVuZGVyaW5nID0gZmFsc2U7XG4gICAgICAgIHRoaXMuYnJhbmNoID0gZW5jbG9zaW5nO1xuICAgICAgICB0aGlzLmludGVycHJldGVyLnNjb3BlID0gcHJldmlvdXM7XG4gICAgICB9XG4gICAgfSk7XG4gICAgaW5zdGFuY2UuJHJlbmRlciA9ICgpID0+IHJlbmRlcihmYWxzZSk7XG4gICAgcmVuZGVyKHRydWUpO1xuICB9XG5cbiAgcHVibGljIHJlc29sdmVOb2Rlcyh0YWc6IHN0cmluZyk6IEtOb2RlLktOb2RlW10ge1xuICAgIGNvbnN0IGVudHJ5ID0gdGhpcy5yZWdpc3RyeVt0YWddO1xuICAgIGlmIChlbnRyeS5ub2RlcyAhPT0gdW5kZWZpbmVkKSByZXR1cm4gZW50cnkubm9kZXM7XG4gICAgY29uc3Qgc291cmNlID0gKGVudHJ5LmNvbXBvbmVudCBhcyBhbnkpLnRlbXBsYXRlO1xuICAgIGlmICghc291cmNlKSB7XG4gICAgICBlbnRyeS5ub2RlcyA9IFtdO1xuICAgICAgcmV0dXJuIGVudHJ5Lm5vZGVzO1xuICAgIH1cbiAgICBlbnRyeS5ub2RlcyA9IHRoaXMudGVtcGxhdGVQYXJzZXIucGFyc2Uoc291cmNlKTtcbiAgICByZXR1cm4gZW50cnkubm9kZXM7XG4gIH1cblxuICBwcml2YXRlIGJpbmRNZXRob2RzKGVudGl0eTogYW55KTogdm9pZCB7XG4gICAgaWYgKCFlbnRpdHkgfHwgdHlwZW9mIGVudGl0eSAhPT0gXCJvYmplY3RcIikgcmV0dXJuO1xuXG4gICAgbGV0IHByb3RvID0gT2JqZWN0LmdldFByb3RvdHlwZU9mKGVudGl0eSk7XG4gICAgd2hpbGUgKHByb3RvICYmIHByb3RvICE9PSBPYmplY3QucHJvdG90eXBlKSB7XG4gICAgICBmb3IgKGNvbnN0IGtleSBvZiBPYmplY3QuZ2V0T3duUHJvcGVydHlOYW1lcyhwcm90bykpIHtcbiAgICAgICAgaWYgKE9iamVjdC5nZXRPd25Qcm9wZXJ0eURlc2NyaXB0b3IocHJvdG8sIGtleSk/LmdldCkgY29udGludWU7XG4gICAgICAgIGlmIChcbiAgICAgICAgICB0eXBlb2YgZW50aXR5W2tleV0gPT09IFwiZnVuY3Rpb25cIiAmJlxuICAgICAgICAgIGtleSAhPT0gXCJjb25zdHJ1Y3RvclwiICYmXG4gICAgICAgICAgIU9iamVjdC5wcm90b3R5cGUuaGFzT3duUHJvcGVydHkuY2FsbChlbnRpdHksIGtleSlcbiAgICAgICAgKSB7XG4gICAgICAgICAgZW50aXR5W2tleV0gPSBlbnRpdHlba2V5XS5iaW5kKGVudGl0eSk7XG4gICAgICAgIH1cbiAgICAgIH1cbiAgICAgIHByb3RvID0gT2JqZWN0LmdldFByb3RvdHlwZU9mKHByb3RvKTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHNjb3BlZEVmZmVjdChub2RlOiBLTm9kZS5LTm9kZSwgZm46ICgpID0+IHZvaWQpOiAoKSA9PiB2b2lkIHtcbiAgICByZXR1cm4gZWZmZWN0KHRoaXMuc2NvcGVkUmVmcmVzaChmbiwgbm9kZSkpO1xuICB9XG5cbiAgLy8gQm90aCBkaXJlY3Qga2V5ZWQgcmVmcmVzaGVzIGFuZCBlZmZlY3RzIHJ1biBpbiB0aGVpciBjYXB0dXJlZCBzY29wZS5cbiAgLy8gQSBzeW5jaHJvbm91cyBmYWlsdXJlIGR1cmluZyBlZmZlY3Qgc2V0dXAgbXVzdCByb2xsIGJhY2sgdGhlIG1vdW50LlxuICBwcml2YXRlIHNjb3BlZFJlZnJlc2goZm46ICgpID0+IHZvaWQsIG5vZGU/OiBLTm9kZS5LTm9kZSk6ICgpID0+IHZvaWQge1xuICAgIGNvbnN0IHNjb3BlID0gdGhpcy5pbnRlcnByZXRlci5zY29wZTtcbiAgICByZXR1cm4gKCkgPT4ge1xuICAgICAgY29uc3QgcHJldmlvdXMgPSB0aGlzLmludGVycHJldGVyLnNjb3BlO1xuICAgICAgdGhpcy5pbnRlcnByZXRlci5zY29wZSA9IHNjb3BlO1xuICAgICAgdHJ5IHtcbiAgICAgICAgZm4oKTtcbiAgICAgIH0gY2F0Y2ggKGNhdXNlKSB7XG4gICAgICAgIGNvbnN0IGluc3RhbmNlID0gc2NvcGUuZ2V0KFwiJGluc3RhbmNlXCIpO1xuICAgICAgICBjb25zdCBlcnJvciA9IG5vZGUgPyBiaW5kaW5nRXJyb3IoY2F1c2UsIGluc3RhbmNlLCBub2RlLCB0aGlzLm1vZGUpIDogY2F1c2U7XG4gICAgICAgIGlmIChub2RlICYmICFpc0JhdGNoaW5nKCkpIHRocm93IGVycm9yO1xuICAgICAgICBiaW5kaW5nRmFpbGVkKGNhdXNlKTtcbiAgICAgICAgdW50cmFja2VkKCgpID0+IGhhbmRsZUVycm9yKGVycm9yLCBcInJlbmRlclwiLCBpbnN0YW5jZSkpO1xuICAgICAgfSBmaW5hbGx5IHtcbiAgICAgICAgdGhpcy5pbnRlcnByZXRlci5zY29wZSA9IHByZXZpb3VzO1xuICAgICAgfVxuICAgIH07XG4gIH1cblxuICBwdWJsaWMgdHJhbnNwaWxlKFxuICAgIG5vZGVzOiBLTm9kZS5LTm9kZVtdLFxuICAgIGVudGl0eTogYW55LFxuICAgIGNvbnRhaW5lcjogRWxlbWVudFxuICApOiBOb2RlIHtcbiAgICBjb25zdCBtb3VudCA9IGNsYWltKGNvbnRhaW5lcik7XG4gICAgdGhpcy5kZXN0cm95KGNvbnRhaW5lcik7XG4gICAgaWYgKG1vdW50cy5nZXQoY29udGFpbmVyKSAhPT0gbW91bnQpIHJldHVybiBjb250YWluZXI7XG4gICAgY29udGFpbmVyLnJlcGxhY2VDaGlsZHJlbigpO1xuICAgIHRoaXMuYmluZE1ldGhvZHMoZW50aXR5KTtcbiAgICB0aGlzLmludGVycHJldGVyLnNjb3BlID0gbmV3IFNjb3BlKG51bGwsIGVudGl0eSk7XG4gICAgdGhpcy5pbnRlcnByZXRlci5zY29wZS5zZXQoXCIkaW5zdGFuY2VcIiwgZW50aXR5KTtcbiAgICB0cnkge1xuICAgICAgZmx1c2hTeW5jKCgpID0+IHRoaXMuY3JlYXRlU2libGluZ3Mobm9kZXMsIGNvbnRhaW5lciwgbW91bnQpKTtcbiAgICAgIHJldHVybiBjb250YWluZXI7XG4gICAgfSBjYXRjaCAoZXJyb3IpIHtcbiAgICAgIGlmIChtb3VudHMuZ2V0KGNvbnRhaW5lcikgPT09IG1vdW50KSB0aGlzLmRlc3Ryb3koY29udGFpbmVyKTtcbiAgICAgIGlmIChtb3VudHMuZ2V0KGNvbnRhaW5lcikgPT09IG1vdW50KSBjb250YWluZXIucmVwbGFjZUNoaWxkcmVuKCk7XG4gICAgICB0aHJvdyBlcnJvcjtcbiAgICB9XG4gIH1cblxuICBwdWJsaWMgdmlzaXRFbGVtZW50S05vZGUobm9kZTogS05vZGUuRWxlbWVudCwgcGFyZW50PzogTm9kZSk6IHZvaWQge1xuICAgIHRoaXMuY3JlYXRlRWxlbWVudChub2RlLCBwYXJlbnQpO1xuICB9XG5cbiAgcHVibGljIHZpc2l0VGV4dEtOb2RlKG5vZGU6IEtOb2RlLlRleHQsIHBhcmVudD86IE5vZGUpOiB2b2lkIHtcbiAgICBjb25zdCBkeW5hbWljID0gbm9kZS52YWx1ZS5pbmNsdWRlcyhcInt7XCIpO1xuICAgIGNvbnN0IHRleHQgPSBkb2N1bWVudC5jcmVhdGVUZXh0Tm9kZShkeW5hbWljID8gXCJcIiA6IG5vZGUudmFsdWUpO1xuICAgIGlmICghaW5zZXJ0KHBhcmVudCwgdGV4dCkgfHwgIWR5bmFtaWMpIHJldHVybjtcbiAgICBjb25zdCBvcHRpb24gPSBwYXJlbnQgaW5zdGFuY2VvZiBIVE1MT3B0aW9uRWxlbWVudCA/IHBhcmVudCA6IG51bGw7XG4gICAgY29uc3Qgc3RvcCA9IHRoaXMuc2NvcGVkRWZmZWN0KG5vZGUsICgpID0+IHtcbiAgICAgIGNvbnN0IG5ld1ZhbHVlID0gdGhpcy5pbnRlcnByZXRlci5yZW5kZXIobm9kZS52YWx1ZSk7XG4gICAgICBjb25zdCBpbnN0YW5jZSA9IHRoaXMuaW50ZXJwcmV0ZXIuc2NvcGUuZ2V0KFwiJGluc3RhbmNlXCIpO1xuICAgICAgaWYgKGluc3RhbmNlKSB7XG4gICAgICAgIHF1ZXVlVXBkYXRlKGluc3RhbmNlLCAoKSA9PiB7XG4gICAgICAgICAgaWYgKHRleHQuZGF0YSAhPT0gbmV3VmFsdWUpIHtcbiAgICAgICAgICAgIHRleHQuZGF0YSA9IG5ld1ZhbHVlO1xuICAgICAgICAgICAgaWYgKG9wdGlvbikgb3B0aW9uc0NoYW5nZWQob3B0aW9uLnBhcmVudE5vZGUsIGluc3RhbmNlKTtcbiAgICAgICAgICB9XG4gICAgICAgIH0sIHRleHQpO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgdGV4dC50ZXh0Q29udGVudCA9IG5ld1ZhbHVlO1xuICAgICAgfVxuICAgIH0pO1xuICAgIHRyYWNrRWZmZWN0KHRleHQsIHN0b3ApO1xuICB9XG5cbiAgcHVibGljIHZpc2l0QXR0cmlidXRlS05vZGUobm9kZTogS05vZGUuQXR0cmlidXRlLCBwYXJlbnQ/OiBOb2RlKTogdm9pZCB7XG4gICAgaWYgKCFwYXJlbnQpIHJldHVybjtcbiAgICBjb25zdCBlbGVtZW50ID0gcGFyZW50IGFzIEVsZW1lbnQ7XG4gICAgaWYgKCFub2RlLnZhbHVlLmluY2x1ZGVzKFwie3tcIikpIHtcbiAgICAgIGVsZW1lbnQuc2V0QXR0cmlidXRlKG5vZGUubmFtZSwgbm9kZS52YWx1ZSk7XG4gICAgICByZXR1cm47XG4gICAgfVxuICAgIC8vIEF0dHJpYnV0ZXMgY2FuIGJlIHJlcGxhY2VkIGluZGVwZW5kZW50bHkgb2YgdGhlaXIgZWxlbWVudC5cbiAgICB0cmFja0VmZmVjdChlbGVtZW50LCB0aGlzLnNjb3BlZEVmZmVjdChub2RlLCAoKSA9PiB7XG4gICAgICBFbGVtZW50LnByb3RvdHlwZS5zZXRBdHRyaWJ1dGUuY2FsbChlbGVtZW50LCBub2RlLm5hbWUsIHRoaXMuaW50ZXJwcmV0ZXIucmVuZGVyKG5vZGUudmFsdWUpKTtcbiAgICAgIGlmIChub2RlLm5hbWUgPT09IFwidmFsdWVcIikge1xuICAgICAgICBpZiAoZWxlbWVudCBpbnN0YW5jZW9mIEhUTUxPcHRpb25FbGVtZW50KSBvcHRpb25zQ2hhbmdlZChlbGVtZW50LnBhcmVudE5vZGUsIHRoaXMuaW50ZXJwcmV0ZXIuc2NvcGUuZ2V0KFwiJGluc3RhbmNlXCIpKTtcbiAgICAgICAgZWxzZSBpZiAoZWxlbWVudCBpbnN0YW5jZW9mIEhUTUxJbnB1dEVsZW1lbnQpIHN5bmNDb250cm9sKGVsZW1lbnQpO1xuICAgICAgfVxuICAgIH0pKTtcbiAgfVxuXG4gIHB1YmxpYyB2aXNpdENvbW1lbnRLTm9kZShfbm9kZTogS05vZGUuQ29tbWVudCwgX3BhcmVudD86IE5vZGUpOiB2b2lkIHtcbiAgICAvLyB0ZW1wbGF0ZSBjb21tZW50cyBhcmUgc3RyaXBwZWQgZnJvbSBET00gb3V0cHV0XG4gIH1cblxuICBwcml2YXRlIHF1ZXVlU3RydWN0dXJlKGluc3RhbmNlOiBDb21wb25lbnQsIGJvdW5kYXJ5OiBCb3VuZGFyeSwgdGFzazogKCkgPT4gdm9pZCkge1xuICAgIGlmICghaW5zdGFuY2UpIHJldHVybiB0YXNrKCk7XG4gICAgcXVldWVVcGRhdGUoaW5zdGFuY2UsICgpID0+IHtcbiAgICAgIHRhc2soKTtcbiAgICAgIGlmICghYm91bmRhcnkuZGlzcG9zZWQpIG9wdGlvbnNDaGFuZ2VkKGJvdW5kYXJ5LnBhcmVudCwgaW5zdGFuY2UpO1xuICAgIH0sIGJvdW5kYXJ5KTtcbiAgfVxuXG4gIC8vIFNsb3QgY29udGVudHMgaGF2ZSB0aGUgY2FsbGVyJ3MgbGV4aWNhbCBzY29wZSBidXQgYmVsb25nIHRvIHRoZSBicmFuY2hcbiAgLy8gdGhhdCByZW5kZXJlZCB0aGVtLiBDYXJyeSBib3RoIHRocm91Z2ggbmVzdGVkIHN0cnVjdHVyYWwgdXBkYXRlcy5cbiAgcHJpdmF0ZSByZW5kZXJJbjxUPihzY29wZTogU2NvcGUsIGJyYW5jaDogQnJhbmNoIHwgdW5kZWZpbmVkLCByZW5kZXI6ICgpID0+IFQpOiBUIHtcbiAgICBjb25zdCBwcmV2aW91cyA9IHRoaXMuaW50ZXJwcmV0ZXIuc2NvcGU7XG4gICAgY29uc3QgZW5jbG9zaW5nID0gdGhpcy5icmFuY2g7XG4gICAgdGhpcy5pbnRlcnByZXRlci5zY29wZSA9IHNjb3BlO1xuICAgIHRoaXMuYnJhbmNoID0gYnJhbmNoO1xuICAgIHRyeSB7XG4gICAgICByZXR1cm4gcmVuZGVyKCk7XG4gICAgfSBmaW5hbGx5IHtcbiAgICAgIHRoaXMuYnJhbmNoID0gZW5jbG9zaW5nO1xuICAgICAgdGhpcy5pbnRlcnByZXRlci5zY29wZSA9IHByZXZpb3VzO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgZG9JZihleHByZXNzaW9uczogSWZFbHNlTm9kZVtdLCBwYXJlbnQ6IE5vZGUpOiB2b2lkIHtcbiAgICBjb25zdCBib3VuZGFyeSA9IG5ldyBCb3VuZGFyeShwYXJlbnQsIFwiaWZcIik7XG4gICAgbGV0IGFjdGl2ZTogQnJhbmNoIHwgdW5kZWZpbmVkO1xuXG4gICAgdHJhY2tCb3VuZGFyeShib3VuZGFyeSwgKCkgPT4gdGhpcy5zY29wZWRFZmZlY3QoZXhwcmVzc2lvbnNbMF1bMV0sICgpID0+IHtcbiAgICAgIGNvbnN0IGluc3RhbmNlID0gdGhpcy5pbnRlcnByZXRlci5zY29wZS5nZXQoXCIkaW5zdGFuY2VcIik7XG4gICAgICBjb25zdCBwYXJlbnQgPSBuZXcgU2NvcGUodGhpcy5pbnRlcnByZXRlci5zY29wZSk7XG4gICAgICBsZXQgc2NvcGUgPSBwYXJlbnQ7XG4gICAgICBsZXQgbWF0Y2g6IElmRWxzZU5vZGUgfCB1bmRlZmluZWQ7XG4gICAgICBsZXQgc291cmNlOiBLTm9kZS5BdHRyaWJ1dGU7XG4gICAgICB0cnkge1xuICAgICAgICAvLyBBbHRlcm5hdGUgZGVjbGFyYXRpb25zIGFyZSBsb2NhbCB0byB0aGVpciBvd24gY29uZGl0aW9uIGFuZCBib2R5LlxuICAgICAgICBtYXRjaCA9IGV4cHJlc3Npb25zLmZpbmQoKFssIGF0dHIsIGxvY2FsXSkgPT4ge1xuICAgICAgICAgIHNjb3BlID0gbG9jYWwgPyBuZXcgTG9jYWxTY29wZShwYXJlbnQpIDogcGFyZW50O1xuICAgICAgICAgIGlmIChsb2NhbCkge1xuICAgICAgICAgICAgc291cmNlID0gbG9jYWw7XG4gICAgICAgICAgICB0aGlzLmludGVycHJldGVyLmV4ZWN1dGUobG9jYWwudmFsdWUsIHNjb3BlKTtcbiAgICAgICAgICB9XG4gICAgICAgICAgc291cmNlID0gYXR0cjtcbiAgICAgICAgICByZXR1cm4gYXR0ci5uYW1lID09PSBcIkBlbHNlXCIgfHwgdGhpcy5pbnRlcnByZXRlci5leGVjdXRlKGF0dHIudmFsdWUsIHNjb3BlKTtcbiAgICAgICAgfSk7XG4gICAgICB9IGNhdGNoIChlcnJvcikge1xuICAgICAgICAvLyBBIGZhaWxlZCBicmFuY2ggbXVzdCBub3QgbGVhdmUgY29udHJvbHMgYm91bmQgdG8gYSBwcmV2aW91cyBpdGVtLlxuICAgICAgICB0aGlzLnF1ZXVlU3RydWN0dXJlKGluc3RhbmNlLCBib3VuZGFyeSwgKCkgPT4ge1xuICAgICAgICAgIGFjdGl2ZSA9IHVuZGVmaW5lZDtcbiAgICAgICAgICBpZiAoIWJvdW5kYXJ5LmRpc3Bvc2VkKSBjbGVhckJvdW5kYXJ5KGJvdW5kYXJ5KTtcbiAgICAgICAgfSk7XG4gICAgICAgIGJpbmRpbmdGYWlsZWQoZXJyb3IpO1xuICAgICAgICB0aHJvdyBiaW5kaW5nRXJyb3IoZXJyb3IsIGluc3RhbmNlLCBzb3VyY2UsIHRoaXMubW9kZSk7XG4gICAgICB9XG4gICAgICB0aGlzLnF1ZXVlU3RydWN0dXJlKGluc3RhbmNlLCBib3VuZGFyeSwgKCkgPT4ge1xuICAgICAgICBpZiAoYm91bmRhcnkuZGlzcG9zZWQpIHJldHVybjtcbiAgICAgICAgY29uc3QgZmlyc3QgPSBib3VuZGFyeS5zdGFydC5uZXh0U2libGluZztcbiAgICAgICAgaWYgKGFjdGl2ZSAmJiBhY3RpdmUubWF0Y2ggPT09IG1hdGNoICYmICFhY3RpdmUuZmFpbGVkKSB7XG4gICAgICAgICAgLy8gUmVmcmVzaCBjb25kaXRpb24gYXNzaWdubWVudHMgd2l0aG91dCBsb3NpbmcgdGhlIG1vdW50ZWQgcmVmZXJlbmNlLlxuICAgICAgICAgIHNjb3BlLnNldChcIiRyZWZcIiwgYWN0aXZlLnNjb3BlLnZhbHVlcy4kcmVmKTtcbiAgICAgICAgICBhY3RpdmUuc2NvcGUucGFyZW50ID0gc2NvcGUucGFyZW50O1xuICAgICAgICAgIGFjdGl2ZS5zY29wZS5pbml0KHNjb3BlLnZhbHVlcyk7XG4gICAgICAgICAgcmVmcmVzaENoaWxkcmVuKGZpcnN0LCBib3VuZGFyeS5lbmQpO1xuICAgICAgICAgIHJldHVybjtcbiAgICAgICAgfVxuICAgICAgICBhY3RpdmUgPSB1bmRlZmluZWQ7XG4gICAgICAgIGNsZWFyQm91bmRhcnkoYm91bmRhcnkpO1xuICAgICAgICBpZiAoIW1hdGNoIHx8IGJvdW5kYXJ5LmRpc3Bvc2VkKSByZXR1cm47XG4gICAgICAgIGNvbnN0IGJyYW5jaCA9IHNjb3BlLmtleWVkID8geyBtYXRjaDogbWF0Y2gsIHNjb3BlOiBzY29wZSB9IDogdW5kZWZpbmVkO1xuICAgICAgICB0cnkge1xuICAgICAgICAgIHRoaXMucmVuZGVySW4oc2NvcGUsIGJyYW5jaCwgKCkgPT4gbWF0Y2hbMF0uYWNjZXB0KHRoaXMsIGJvdW5kYXJ5IGFzIHVua25vd24gYXMgTm9kZSkpO1xuICAgICAgICAgIGFjdGl2ZSA9IGJyYW5jaDtcbiAgICAgICAgfSBjYXRjaCAoZXJyb3IpIHtcbiAgICAgICAgICAvLyBBIGZyYWdtZW50IG1heSBhbHJlYWR5IGhhdmUgbW91bnRlZCBzaWJsaW5ncyBiZWZvcmUgYSBjaGlsZCBmYWlsZWQuXG4gICAgICAgICAgY2xlYXJCb3VuZGFyeShib3VuZGFyeSk7XG4gICAgICAgICAgdGhyb3cgZXJyb3I7XG4gICAgICAgIH1cbiAgICAgIH0pO1xuICAgIH0pKTtcbiAgfVxuXG4gIHByaXZhdGUgZG9FYWNoKGVhY2g6IEtOb2RlLkF0dHJpYnV0ZSwgbm9kZTogS05vZGUuRWxlbWVudCwgcGFyZW50OiBOb2RlKSB7XG4gICAgY29uc3Qga2V5QXR0ciA9IGJpbmRpbmdzKG5vZGUpLmRpcmVjdGl2ZXNbXCJAa2V5XCJdO1xuICAgIGNvbnN0IGJvdW5kYXJ5ID0gbmV3IEJvdW5kYXJ5KHBhcmVudCwgXCJlYWNoXCIpO1xuICAgIGNvbnN0IG9yaWdpbmFsU2NvcGUgPSB0aGlzLmludGVycHJldGVyLnNjb3BlO1xuICAgIGNvbnN0IGluc3RhbmNlID0gb3JpZ2luYWxTY29wZS5nZXQoXCIkaW5zdGFuY2VcIik7XG4gICAgY29uc3QgbW91bnRlZCA9IGtleUF0dHIgJiYgbmV3IE1hcDx1bmtub3duLCBSb3c+KCk7XG5cbiAgICBjb25zdCBicmFuY2ggPSB0aGlzLmJyYW5jaDtcbiAgICBjb25zdCByZW5kZXIgPSAoc2NvcGU6IFNjb3BlLCB0YXJnZXQ6IEJvdW5kYXJ5KSA9PlxuICAgICAgdGhpcy5yZW5kZXJJbihzY29wZSwgYnJhbmNoLCAoKSA9PiB0aGlzLmNyZWF0ZUVsZW1lbnQobm9kZSwgdGFyZ2V0IGFzIHVua25vd24gYXMgTm9kZSkpO1xuXG4gICAgdHJhY2tCb3VuZGFyeShib3VuZGFyeSwgKCkgPT4gdGhpcy5zY29wZWRFZmZlY3QoZWFjaCwgKCkgPT4ge1xuICAgICAgY29uc3QgW25hbWUsIGluZGV4S2V5LCBpdGVyYWJsZV0gPSB0aGlzLmludGVycHJldGVyLmV4ZWN1dGUoZWFjaC52YWx1ZSwgb3JpZ2luYWxTY29wZSwgdHJ1ZSk7XG4gICAgICBsZXQgaW5kZXggPSAwO1xuICAgICAgY29uc3Qgcm93U2NvcGUgPSAoaXRlbTogdW5rbm93bikgPT4ge1xuICAgICAgICBjb25zdCBzY29wZSA9IG5ldyBTY29wZShvcmlnaW5hbFNjb3BlLCB7IFtuYW1lXTogaXRlbSB9LCAhIWtleUF0dHIpO1xuICAgICAgICBpZiAoaW5kZXhLZXkpIHNjb3BlLnNldChpbmRleEtleSwgaW5kZXgrKyk7XG4gICAgICAgIHJldHVybiBzY29wZTtcbiAgICAgIH07XG5cbiAgICAgIC8vIEV2YWx1YXRlIGtleXMgd2hpbGUgdGhlIGxvb3AgZWZmZWN0IGlzIGFjdGl2ZSBzbyBzaWduYWwgcmVhZHMgYXJlIHRyYWNrZWQuXG4gICAgICBsZXQgdGFzazogKCkgPT4gdm9pZDtcbiAgICAgIGlmIChrZXlBdHRyKSB7XG4gICAgICAgIGNvbnN0IHBlbmRpbmcgPSBuZXcgTWFwPHVua25vd24sIFNjb3BlPigpO1xuICAgICAgICBmb3IgKGNvbnN0IGl0ZW0gb2YgaXRlcmFibGUpIHtcbiAgICAgICAgICBjb25zdCBzY29wZSA9IHJvd1Njb3BlKGl0ZW0pO1xuICAgICAgICAgIGNvbnN0IGtleSA9IHRoaXMuaW50ZXJwcmV0ZXIuZXhlY3V0ZShrZXlBdHRyLnZhbHVlLCBzY29wZSk7XG4gICAgICAgICAgaWYgKHRoaXMubW9kZSA9PT0gXCJkZXZlbG9wbWVudFwiICYmIHBlbmRpbmcuaGFzKGtleSkpIHtcbiAgICAgICAgICAgIGNvbnNvbGUud2FybihgW0thc3Blcl0gRHVwbGljYXRlIGtleSBkZXRlY3RlZCBpbiBAZWFjaDogXCIke2tleX1cIi4gS2V5cyBtdXN0IGJlIHVuaXF1ZSB0byBlbnN1cmUgY29ycmVjdCByZWNvbmNpbGlhdGlvbi5gKTtcbiAgICAgICAgICB9XG4gICAgICAgICAgcGVuZGluZy5zZXQoa2V5LCBzY29wZSk7XG4gICAgICAgIH1cbiAgICAgICAgdGFzayA9ICgpID0+IHJlY29uY2lsZShib3VuZGFyeSwgbW91bnRlZCwgcGVuZGluZywgbm9kZS5uYW1lID09PSBcInZvaWRcIiB8fCBub2RlLm5hbWUgPT09IFwic2xvdFwiLCByZW5kZXIpO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgdGFzayA9ICgpID0+IHtcbiAgICAgICAgICBpZiAoYm91bmRhcnkuZGlzcG9zZWQpIHJldHVybjtcbiAgICAgICAgICBjbGVhckJvdW5kYXJ5KGJvdW5kYXJ5KTtcbiAgICAgICAgICBmb3IgKGNvbnN0IGl0ZW0gb2YgaXRlcmFibGUpIHtcbiAgICAgICAgICAgIGlmIChib3VuZGFyeS5kaXNwb3NlZCkgYnJlYWs7XG4gICAgICAgICAgICByZW5kZXIocm93U2NvcGUoaXRlbSksIGJvdW5kYXJ5KTtcbiAgICAgICAgICB9XG4gICAgICAgIH07XG4gICAgICB9XG4gICAgICB0aGlzLnF1ZXVlU3RydWN0dXJlKGluc3RhbmNlLCBib3VuZGFyeSwgdGFzayk7XG4gICAgfSkpO1xuICB9XG5cbiAgcHJpdmF0ZSBjcmVhdGVTaWJsaW5ncyhub2RlczogS05vZGUuS05vZGVbXSwgcGFyZW50PzogTm9kZSwgbW91bnQgPSBtb3VudHMuZ2V0KHBhcmVudCkpOiB2b2lkIHtcbiAgICBsZXQgY3VycmVudCA9IDA7XG4gICAgY29uc3QgaW5pdGlhbFNjb3BlID0gdGhpcy5pbnRlcnByZXRlci5zY29wZTtcblxuICAgIGNvbnN0IG93bmVyID0gaW5pdGlhbFNjb3BlLmdldChcIiRpbnN0YW5jZVwiKT8uJGFib3J0Q29udHJvbGxlcj8uc2lnbmFsO1xuICAgIHdoaWxlIChjdXJyZW50IDwgbm9kZXMubGVuZ3RoICYmICFvd25lcj8uYWJvcnRlZCkge1xuICAgICAgaWYgKGRpc3Bvc2VkKHBhcmVudCkgfHwgKG1vdW50ICYmIG1vdW50cy5nZXQocGFyZW50KSAhPT0gbW91bnQpKSBicmVhaztcbiAgICAgIGNvbnN0IG5vZGUgPSBub2Rlc1tjdXJyZW50KytdO1xuICAgICAgaWYgKG5vZGUudHlwZSA9PT0gXCJlbGVtZW50XCIpIHtcbiAgICAgICAgY29uc3QgZWwgPSBub2RlIGFzIEtOb2RlLkVsZW1lbnQ7XG5cbiAgICAgICAgLy8gMS4gUHJvY2VzcyBAbGV0IChsZWFrcyB0byBzaWJsaW5ncyBhbmQgYXZhaWxhYmxlIHRvIG90aGVyIGRpcmVjdGl2ZXMgb24gdGhpcyBub2RlKVxuICAgICAgICBjb25zdCBkaXJlY3RpdmVzID0gYmluZGluZ3MoZWwpLmRpcmVjdGl2ZXM7XG4gICAgICAgIGNvbnN0ICRsZXQgPSBkaXJlY3RpdmVzW1wiQGxldFwiXTtcbiAgICAgICAgaWYgKCRsZXQpIHtcbiAgICAgICAgICBjb25zdCBzY29wZSA9IHRoaXMuaW50ZXJwcmV0ZXIuc2NvcGUgPSBuZXcgTG9jYWxTY29wZSh0aGlzLmludGVycHJldGVyLnNjb3BlKTtcbiAgICAgICAgICBpZiAoaW5pdGlhbFNjb3BlLmtleWVkKSB7XG4gICAgICAgICAgICAvLyBBIGRlY2xhcmF0aW9uIGNhbiBwcmVjZWRlIGEgZnJhZ21lbnQgb3IgYW4gZW1wdHkgY29uZGl0aW9uYWwuXG4gICAgICAgICAgICAvLyBLZWVwIGl0cyByZWZyZXNoIGluIGRvY3VtZW50IG9yZGVyIGJlZm9yZSBhbnkgZGVwZW5kZW50IGJpbmRpbmcuXG4gICAgICAgICAgICBjb25zdCBtYXJrZXI6IEJvdW5kTm9kZSA9IGRvY3VtZW50LmNyZWF0ZUNvbW1lbnQoXCJsZXRcIik7XG4gICAgICAgICAgICBtYXJrZXIuJGthc3BlclJlZnJlc2ggPSB0aGlzLnNjb3BlZFJlZnJlc2goKCkgPT4ge1xuICAgICAgICAgICAgICBjb25zdCBvbGQgPSBzY29wZS52YWx1ZXM7XG4gICAgICAgICAgICAgIHNjb3BlLmluaXQoKTtcbiAgICAgICAgICAgICAgdHJ5IHsgdGhpcy5pbnRlcnByZXRlci5leGVjdXRlKCRsZXQudmFsdWUpOyB9XG4gICAgICAgICAgICAgIGZpbmFsbHkge1xuICAgICAgICAgICAgICAgIC8vIEEgZmFpbGVkIGluaXRpYWxpemVyIG11c3Qgbm90IGV4cG9zZSBhIHNhbWUtbmFtZWQgcGFyZW50XG4gICAgICAgICAgICAgICAgLy8gYmluZGluZyB0byBhbiBpbnB1dC4gUHJlc2VydmUgdGhlIGVsZW1lbnQncyBvd24gcmVmZXJlbmNlLlxuICAgICAgICAgICAgICAgIGZvciAoY29uc3Qga2V5IG9mIE9iamVjdC5rZXlzKG9sZCkpIHtcbiAgICAgICAgICAgICAgICAgIGlmICghKGtleSBpbiBzY29wZS52YWx1ZXMpKSBzY29wZS5zZXQoa2V5LCBrZXkgPT09IFwiJHJlZlwiID8gb2xkW2tleV0gOiB1bmRlZmluZWQpO1xuICAgICAgICAgICAgICAgIH1cbiAgICAgICAgICAgICAgfVxuICAgICAgICAgICAgfSk7XG4gICAgICAgICAgICBpZiAoIWluc2VydChwYXJlbnQsIG1hcmtlciwgbW91bnQpKSBicmVhaztcbiAgICAgICAgICAgIHVudHJhY2tlZCgoKSA9PiB0aGlzLmludGVycHJldGVyLmV4ZWN1dGUoJGxldC52YWx1ZSkpO1xuICAgICAgICAgIH0gZWxzZSB0aGlzLmludGVycHJldGVyLmV4ZWN1dGUoJGxldC52YWx1ZSk7XG4gICAgICAgIH1cblxuICAgICAgICAvLyAyLiBWYWxpZGF0aW9uOiBTdHJ1Y3R1cmFsIGRpcmVjdGl2ZXMgYXJlIG11dHVhbGx5IGV4Y2x1c2l2ZVxuICAgICAgICBjb25zdCBpZkF0dHIgPSBkaXJlY3RpdmVzW1wiQGlmXCJdO1xuICAgICAgICBjb25zdCBlbHNlaWZBdHRyID0gZGlyZWN0aXZlc1tcIkBlbHNlaWZcIl07XG4gICAgICAgIGNvbnN0IGVsc2VBdHRyID0gZGlyZWN0aXZlc1tcIkBlbHNlXCJdO1xuICAgICAgICBjb25zdCAkZWFjaCA9IGRpcmVjdGl2ZXNbXCJAZWFjaFwiXTtcblxuICAgICAgICBpZiAodGhpcy5tb2RlID09PSBcImRldmVsb3BtZW50XCIpIHtcbiAgICAgICAgICBjb25zdCBzdHJ1Y3R1cmFsQ291bnQgPSBbaWZBdHRyLCBlbHNlaWZBdHRyLCBlbHNlQXR0ciwgJGVhY2hdLmZpbHRlcihhID0+IGEpLmxlbmd0aDtcbiAgICAgICAgICBpZiAoc3RydWN0dXJhbENvdW50ID4gMSkge1xuICAgICAgICAgICAgdGhpcy5lcnJvcihLRXJyb3JDb2RlLk1VTFRJUExFX1NUUlVDVFVSQUxfRElSRUNUSVZFUywge30sIGVsLm5hbWUpO1xuICAgICAgICAgIH1cbiAgICAgICAgfVxuXG4gICAgICAgIC8vIDMuIFByb2Nlc3Mgc3RydWN0dXJhbCBkaXJlY3RpdmVzIChvbmUgd2lsbCBtYXRjaCBhbmQgY29udGludWUpXG4gICAgICAgIGlmICgkZWFjaCkge1xuICAgICAgICAgIHRoaXMuZG9FYWNoKCRlYWNoLCBlbCwgcGFyZW50ISk7XG4gICAgICAgICAgY29udGludWU7XG4gICAgICAgIH1cblxuICAgICAgICBpZiAoaWZBdHRyKSB7XG4gICAgICAgICAgY29uc3QgZXhwcmVzc2lvbnM6IElmRWxzZU5vZGVbXSA9IFtbZWwsIGlmQXR0cl1dO1xuXG4gICAgICAgICAgd2hpbGUgKGN1cnJlbnQgPCBub2Rlcy5sZW5ndGgpIHtcbiAgICAgICAgICAgIGNvbnN0IG5leHQgPSBub2Rlc1tjdXJyZW50XTtcbiAgICAgICAgICAgIGlmIChuZXh0LnR5cGUgIT09IFwiZWxlbWVudFwiKSBicmVhaztcbiAgICAgICAgICAgIGNvbnN0IGF0dHJzID0gYmluZGluZ3MobmV4dCBhcyBLTm9kZS5FbGVtZW50KS5kaXJlY3RpdmVzO1xuICAgICAgICAgICAgY29uc3QgYXR0ciA9IGF0dHJzW1wiQGVsc2VpZlwiXSA/PyBhdHRyc1tcIkBlbHNlXCJdO1xuICAgICAgICAgICAgaWYgKGF0dHIpIHtcbiAgICAgICAgICAgICAgZXhwcmVzc2lvbnMucHVzaChbbmV4dCBhcyBLTm9kZS5FbGVtZW50LCBhdHRyLCBhdHRyc1tcIkBsZXRcIl1dKTtcbiAgICAgICAgICAgICAgY3VycmVudCArPSAxO1xuICAgICAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICAgICAgYnJlYWs7XG4gICAgICAgICAgICB9XG4gICAgICAgICAgfVxuXG4gICAgICAgICAgdGhpcy5kb0lmKGV4cHJlc3Npb25zLCBwYXJlbnQhKTtcbiAgICAgICAgICBjb250aW51ZTtcbiAgICAgICAgfVxuICAgICAgICBjb25zdCBtaXNwbGFjZWQgPSBlbHNlaWZBdHRyID8/IGVsc2VBdHRyO1xuICAgICAgICBpZiAobWlzcGxhY2VkKSB7XG4gICAgICAgICAgdGhpcy5lcnJvcihLRXJyb3JDb2RlLk1JU1BMQUNFRF9DT05ESVRJT05BTCwgeyBuYW1lOiBtaXNwbGFjZWQubmFtZS5zbGljZSgxKSB9LCBlbC5uYW1lKTtcbiAgICAgICAgfVxuICAgICAgfVxuICAgICAgbm9kZS5hY2NlcHQodGhpcywgcGFyZW50KTtcbiAgICB9XG5cbiAgICB0aGlzLmludGVycHJldGVyLnNjb3BlID0gaW5pdGlhbFNjb3BlO1xuICB9XG5cbiAgcHJpdmF0ZSBjcmVhdGVJbnN0YW5jZShDbGFzczogQ29tcG9uZW50Q2xhc3MsIGhvc3Q6IE5vZGUsIGFyZ3M6IFJlY29yZDxzdHJpbmcsIHVua25vd24+KSB7XG4gICAgLy8gRmllbGQgaW5pdGlhbGl6ZXJzIGNhbiBzdWJzY3JpYmUgYmVmb3JlIHRoZSBjb25zdHJ1Y3RvciByZXR1cm5zLlxuICAgIGNvbnN0IG93bmVyID0gbmV3IEFib3J0Q29udHJvbGxlcigpO1xuICAgIHRyeSB7XG4gICAgICBjb25zdCBpbnN0YW5jZSA9IHVudHJhY2tlZCgoKSA9PiBuZXcgQ2xhc3Moe1xuICAgICAgICBhcmdzOiBhcmdzLCByZWY6IGhvc3QsIHRyYW5zcGlsZXI6IHRoaXMsICRhYm9ydENvbnRyb2xsZXI6IG93bmVyLFxuICAgICAgfSkpO1xuICAgICAgdGhpcy5iaW5kTWV0aG9kcyhpbnN0YW5jZSk7XG4gICAgICAoaG9zdCBhcyBCb3VuZE5vZGUpLiRrYXNwZXJJbnN0YW5jZSA9IGluc3RhbmNlO1xuICAgICAgaWYgKChob3N0IGFzIEJvdW5kTm9kZSkuJGthc3BlckVmZmVjdHMgPT09IG51bGwpIGRlc3Ryb3lJbnN0YW5jZShob3N0KTtcbiAgICAgIHJldHVybiBpbnN0YW5jZTtcbiAgICB9IGNhdGNoIChlcnJvcikge1xuICAgICAgb3duZXIuYWJvcnQoKTtcbiAgICAgIHRocm93IGVycm9yO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgY3JlYXRlRWxlbWVudChub2RlOiBLTm9kZS5FbGVtZW50LCBwYXJlbnQ/OiBOb2RlKTogTm9kZSB8IHVuZGVmaW5lZCB7XG4gICAgbGV0IGVsZW1lbnQ6IE5vZGU7XG4gICAgY29uc3QgbW91bnQgPSBtb3VudHMuZ2V0KHBhcmVudCk7XG4gICAgY29uc3QgcmVzdG9yZVNjb3BlID0gdGhpcy5pbnRlcnByZXRlci5zY29wZTtcbiAgICB0cnkge1xuICAgICAgY29uc3QgYXR0cnMgPSBiaW5kaW5ncyhub2RlKTtcbiAgICAgIGlmIChub2RlLm5hbWUgPT09IFwic2xvdFwiKSB7XG4gICAgICAgIGNvbnN0IG5hbWVBdHRyID0gYXR0cnMuZGlyZWN0aXZlc1tcIkBuYW1lXCJdO1xuICAgICAgICBjb25zdCBuYW1lID0gbmFtZUF0dHIgPyBuYW1lQXR0ci52YWx1ZSA6IFwiZGVmYXVsdFwiO1xuICAgICAgICBjb25zdCBzbG90cyA9IHRoaXMuaW50ZXJwcmV0ZXIuc2NvcGUuZ2V0KFwiJHNsb3RzXCIpO1xuICAgICAgICBpZiAoc2xvdHMgJiYgc2xvdHNbbmFtZV0pIHtcbiAgICAgICAgICBjb25zdCBwcmV2ID0gdGhpcy5pbnRlcnByZXRlci5zY29wZTtcbiAgICAgICAgICAvLyBSZXN0b3JlIHRoZSBzY29wZSB3aGVyZSB0aGUgc2xvdCBjb250ZW50IHdhcyBkZWZpbmVkIChMZXhpY2FsIFNjb3BpbmcpLlxuICAgICAgICAgIC8vIFdlIHN0b3JlIHRoZSBzY29wZSByZWZlcmVuY2UgZGlyZWN0bHkgb24gdGhlIEFycmF5IGluc3RhbmNlIHRvIGF2b2lkIGNoYW5naW5nIHNpZ25hdHVyZXMuXG4gICAgICAgICAgaWYgKHNsb3RzW25hbWVdLnNjb3BlKSB0aGlzLmludGVycHJldGVyLnNjb3BlID0gc2xvdHNbbmFtZV0uc2NvcGU7XG4gICAgICAgICAgdGhpcy5jcmVhdGVTaWJsaW5ncyhzbG90c1tuYW1lXSwgcGFyZW50KTtcbiAgICAgICAgICB0aGlzLmludGVycHJldGVyLnNjb3BlID0gcHJldjtcbiAgICAgICAgfVxuICAgICAgICByZXR1cm4gdW5kZWZpbmVkO1xuICAgICAgfVxuXG4gICAgICBjb25zdCBpc1ZvaWQgPSBub2RlLm5hbWUgPT09IFwidm9pZFwiO1xuICAgICAgY29uc3QgaXNDb21wb25lbnQgPSAhIXRoaXMucmVnaXN0cnlbbm9kZS5uYW1lXTtcblxuICAgICAgZWxlbWVudCA9IGlzVm9pZCA/IHBhcmVudCA6IGRvY3VtZW50LmNyZWF0ZUVsZW1lbnQobm9kZS5uYW1lKTtcblxuICAgICAgaWYgKGVsZW1lbnQgJiYgZWxlbWVudCAhPT0gcGFyZW50KSB7XG4gICAgICAgIHRoaXMuaW50ZXJwcmV0ZXIuc2NvcGUuc2V0KFwiJHJlZlwiLCBlbGVtZW50KTtcbiAgICAgIH1cblxuICAgICAgaWYgKGlzQ29tcG9uZW50KSB7XG4gICAgICAgIGNvbnN0IGFyZ3NBdHRyID0gYXR0cnMuYXJncztcbiAgICAgICAgY29uc3QgYXJncyA9IHVudHJhY2tlZCgoKSA9PiB0aGlzLmNyZWF0ZUNvbXBvbmVudEFyZ3MoYXJnc0F0dHIpKTtcbiAgICAgICAgY29uc3Qgc2xvdHMgPSBjYXB0dXJlU2xvdHMobm9kZS5jaGlsZHJlbiwgcmVzdG9yZVNjb3BlKTtcblxuICAgICAgICBpZiAoIWluc2VydChwYXJlbnQsIGVsZW1lbnQsIG1vdW50KSkgcmV0dXJuO1xuXG4gICAgICAgIGlmIChhcmdzQXR0ci5sZW5ndGggJiYgcmVzdG9yZVNjb3BlLmtleWVkKSB7XG4gICAgICAgICAga2V5ZWRBcmdzLmFkZChhcmdzKTtcbiAgICAgICAgICAoZWxlbWVudCBhcyBCb3VuZE5vZGUpLiRrYXNwZXJSZWZyZXNoID0gdGhpcy5zY29wZWRSZWZyZXNoKCgpID0+IHtcbiAgICAgICAgICAgIE9iamVjdC5hc3NpZ24oYXJncywgdGhpcy5jcmVhdGVDb21wb25lbnRBcmdzKGFyZ3NBdHRyKSk7XG4gICAgICAgICAgfSk7XG4gICAgICAgIH1cblxuICAgICAgICBpZiAodGhpcy5yZWdpc3RyeVtub2RlLm5hbWVdPy5sYXp5KSB7XG4gICAgICAgICAgY29uc3QgZW50cnkgPSB0aGlzLnJlZ2lzdHJ5W25vZGUubmFtZV07XG4gICAgICAgICAgY29uc3QgYnJhbmNoID0gdGhpcy5icmFuY2g7XG5cbiAgICAgICAgICBsZXQgYWN0aXZlID0gdHJ1ZTtcbiAgICAgICAgICBsZXQgdW5zdWJzY3JpYmU6ICgoKSA9PiB2b2lkKSB8IHVuZGVmaW5lZDtcbiAgICAgICAgICB0cmFja0VmZmVjdChlbGVtZW50LCAoKSA9PiB7XG4gICAgICAgICAgICBhY3RpdmUgPSBmYWxzZTtcbiAgICAgICAgICAgIHVuc3Vic2NyaWJlPy4oKTtcbiAgICAgICAgICB9KTtcblxuICAgICAgICAgIGNvbnN0IGF0dGFjaGVkID0gKCkgPT4ge1xuICAgICAgICAgICAgaWYgKGFjdGl2ZSAmJiBlbGVtZW50LnBhcmVudE5vZGUpIHJldHVybiB0cnVlO1xuICAgICAgICAgICAgZGVzdHJveU5vZGUoZWxlbWVudCk7XG4gICAgICAgICAgICByZXR1cm4gZmFsc2U7XG4gICAgICAgICAgfTtcbiAgICAgICAgICBjb25zdCBtb3VudCA9IChjbHM6IENvbXBvbmVudENsYXNzLCBub2RlczogS05vZGUuS05vZGVbXSwgcHJvcHM6IFJlY29yZDxzdHJpbmcsIHVua25vd24+KSA9PiB7XG4gICAgICAgICAgICBjb25zdCBpbnN0YW5jZSA9IHRoaXMuY3JlYXRlSW5zdGFuY2UoY2xzLCBlbGVtZW50LCBwcm9wcyk7XG4gICAgICAgICAgICBpZiAoIWF0dGFjaGVkKCkpIHJldHVybjtcbiAgICAgICAgICAgIHRoaXMucmVuZGVyQ29tcG9uZW50SW5zdGFuY2UoaW5zdGFuY2UsIG5vZGVzLCBlbGVtZW50IGFzIEhUTUxFbGVtZW50LCByZXN0b3JlU2NvcGUsIHNsb3RzLCBicmFuY2gpO1xuICAgICAgICAgICAgYXR0YWNoZWQoKTtcbiAgICAgICAgICB9O1xuICAgICAgICAgIGlmIChlbnRyeS5mYWxsYmFjaykge1xuICAgICAgICAgICAgY29uc3QgdGVtcGxhdGUgPSAoZW50cnkuZmFsbGJhY2sgYXMgdHlwZW9mIENvbXBvbmVudCkudGVtcGxhdGU7XG4gICAgICAgICAgICBtb3VudChlbnRyeS5mYWxsYmFjaywgdGhpcy50ZW1wbGF0ZVBhcnNlci5wYXJzZSh0ZW1wbGF0ZSA/PyBcIlwiKSwge30pO1xuICAgICAgICAgIH1cblxuICAgICAgICAgIGlmIChhY3RpdmUpIHtcbiAgICAgICAgICAgIHVuc3Vic2NyaWJlID0gc3Vic2NyaWJlKGVudHJ5LCB7XG4gICAgICAgICAgICAgIHJlcG9ydDogZXJyb3IgPT4ge1xuICAgICAgICAgICAgICAgIC8vIE1vdW50IGZhaWx1cmVzIGFscmVhZHkgZGlzcG9zZWQgdGhlaXIgaG9zdC4gRm9yIGltcG9ydFxuICAgICAgICAgICAgICAgIC8vIGZhaWx1cmVzIGFsc28gY2hlY2sgZm9yIHJlbW92YWwgb3V0c2lkZSBmcmFtZXdvcmsgdGVhcmRvd24uXG4gICAgICAgICAgICAgICAgaWYgKGFjdGl2ZSAmJiAhYXR0YWNoZWQoKSkgcmV0dXJuO1xuICAgICAgICAgICAgICAgIC8vIFJldHJ5IHBhcnRpYWwgYnJhbmNoZXMsIGluY2x1ZGluZyBpbXBvcnRzIHRoYXQgbGVmdCBhIGZhbGxiYWNrLlxuICAgICAgICAgICAgICAgIGlmIChicmFuY2gpIGJyYW5jaC5mYWlsZWQgPSB0cnVlO1xuICAgICAgICAgICAgICAgIGhhbmRsZUVycm9yKGVycm9yLCBcInJlbmRlclwiLCByZXN0b3JlU2NvcGUuZ2V0KFwiJGluc3RhbmNlXCIpKTtcbiAgICAgICAgICAgICAgfSxcbiAgICAgICAgICAgICAgbW91bnQ6IGNscyA9PiB7XG4gICAgICAgICAgICAgICAgaWYgKCFhdHRhY2hlZCgpKSByZXR1cm47XG4gICAgICAgICAgICAgICAgdGhpcy5kZXN0cm95SW5zdGFuY2UoZWxlbWVudCk7XG4gICAgICAgICAgICAgICAgdGhpcy5kZXN0cm95KGVsZW1lbnQgYXMgSFRNTEVsZW1lbnQpO1xuICAgICAgICAgICAgICAgIChlbGVtZW50IGFzIEhUTUxFbGVtZW50KS5yZXBsYWNlQ2hpbGRyZW4oKTtcbiAgICAgICAgICAgICAgICBpZiAoIWF0dGFjaGVkKCkpIHJldHVybjtcbiAgICAgICAgICAgICAgICB0cnkge1xuICAgICAgICAgICAgICAgICAgbW91bnQoY2xzLCBlbnRyeS5ub2RlcyEsIGFyZ3MpO1xuICAgICAgICAgICAgICAgIH0gY2F0Y2ggKGVycm9yKSB7XG4gICAgICAgICAgICAgICAgICBkZXN0cm95Tm9kZShlbGVtZW50KTtcbiAgICAgICAgICAgICAgICAgIGVsZW1lbnQucGFyZW50Tm9kZT8ucmVtb3ZlQ2hpbGQoZWxlbWVudCk7XG4gICAgICAgICAgICAgICAgICB0aHJvdyBlcnJvcjtcbiAgICAgICAgICAgICAgICB9XG4gICAgICAgICAgICAgIH0sXG4gICAgICAgICAgICB9KTtcbiAgICAgICAgICAgIGlmICghYWN0aXZlKSB1bnN1YnNjcmliZSgpO1xuICAgICAgICAgIH1cbiAgICAgICAgICByZXR1cm4gZWxlbWVudDtcbiAgICAgICAgfVxuXG4gICAgICAgIGlmICh0aGlzLnJlZ2lzdHJ5W25vZGUubmFtZV0/LmNvbXBvbmVudCkge1xuICAgICAgICAgIGNvbnN0IGNvbXBvbmVudCA9IHRoaXMuY3JlYXRlSW5zdGFuY2UodGhpcy5yZWdpc3RyeVtub2RlLm5hbWVdLmNvbXBvbmVudCBhcyBDb21wb25lbnRDbGFzcywgZWxlbWVudCwgYXJncyk7XG4gICAgICAgICAgaWYgKG5vZGUubmFtZSA9PT0gXCJyb3V0ZXJcIiAmJiBjb21wb25lbnQgaW5zdGFuY2VvZiBSb3V0ZXIpIHtcbiAgICAgICAgICAgIGNvbnN0IHJvdXRlU2NvcGUgPSBuZXcgU2NvcGUocmVzdG9yZVNjb3BlLCBjb21wb25lbnQpO1xuICAgICAgICAgICAgY29tcG9uZW50LnNldFJvdXRlcyh0aGlzLmV4dHJhY3RSb3V0ZXMobm9kZS5jaGlsZHJlbiwgdW5kZWZpbmVkLCByb3V0ZVNjb3BlKSk7XG4gICAgICAgICAgfVxuXG4gICAgICAgICAgdGhpcy5yZW5kZXJDb21wb25lbnRJbnN0YW5jZShjb21wb25lbnQsIHRoaXMucmVzb2x2ZU5vZGVzKG5vZGUubmFtZSksIGVsZW1lbnQgYXMgSFRNTEVsZW1lbnQsIHJlc3RvcmVTY29wZSwgc2xvdHMpO1xuICAgICAgICB9XG4gICAgICAgIHJldHVybiBlbGVtZW50O1xuICAgICAgfVxuXG4gICAgICBpZiAoIWlzVm9pZCkge1xuICAgICAgICBmb3IgKGNvbnN0IGV2ZW50IG9mIGF0dHJzLmV2ZW50cykgdGhpcy5jcmVhdGVFdmVudExpc3RlbmVyKGVsZW1lbnQsIGV2ZW50KTtcbiAgICAgICAgZm9yIChjb25zdCBhdHRyIG9mIGF0dHJzLnBsYWluKSBhdHRyLmFjY2VwdCh0aGlzLCBlbGVtZW50KTtcbiAgICAgICAgZm9yIChjb25zdCBhdHRyIG9mIGF0dHJzLnNob3J0aGFuZCkge1xuICAgICAgICAgIGNvbnN0IGluc3RhbmNlID0gcmVzdG9yZVNjb3BlLmdldChcIiRpbnN0YW5jZVwiKTtcbiAgICAgICAgICBjb25zdCB3cml0ZSA9IGF0dHJpYnV0ZVdyaXRlcihlbGVtZW50IGFzIEhUTUxFbGVtZW50LCBhdHRyLm5hbWUuc2xpY2UoMSksIGluc3RhbmNlKTtcbiAgICAgICAgICB0cmFja0VmZmVjdChlbGVtZW50LCB0aGlzLnNjb3BlZEVmZmVjdChhdHRyLCAoKSA9PiB7XG4gICAgICAgICAgICBjb25zdCB2YWx1ZSA9IHRoaXMuaW50ZXJwcmV0ZXIuZXhlY3V0ZShhdHRyLnZhbHVlKTtcbiAgICAgICAgICAgIGlmIChpbnN0YW5jZSkgcXVldWVVcGRhdGUoaW5zdGFuY2UsICgpID0+IHdyaXRlKHZhbHVlKSwgd3JpdGUpO1xuICAgICAgICAgICAgZWxzZSB3cml0ZSh2YWx1ZSk7XG4gICAgICAgICAgfSkpO1xuICAgICAgICB9XG4gICAgICB9XG5cbiAgICAgIGlmICghaXNWb2lkICYmICFpbnNlcnQocGFyZW50LCBlbGVtZW50LCBtb3VudCkpIHJldHVybjtcblxuICAgICAgY29uc3QgcmVmQXR0ciA9IGF0dHJzLmRpcmVjdGl2ZXNbXCJAcmVmXCJdO1xuICAgICAgaWYgKHJlZkF0dHIgJiYgIWlzVm9pZCkge1xuICAgICAgICBjb25zdCBwcm9wTmFtZSA9IHJlZkF0dHIudmFsdWUudHJpbSgpO1xuICAgICAgICBjb25zdCBpbnN0YW5jZSA9IHRoaXMuaW50ZXJwcmV0ZXIuc2NvcGUuZ2V0KFwiJGluc3RhbmNlXCIpO1xuICAgICAgICBpZiAoaW5zdGFuY2UpIHtcbiAgICAgICAgICBpbnN0YW5jZVtwcm9wTmFtZV0gPSBlbGVtZW50O1xuICAgICAgICAgIHRyYWNrRWZmZWN0KGVsZW1lbnQsICgpID0+IHtcbiAgICAgICAgICAgIHRyeSB7XG4gICAgICAgICAgICAgIGlmIChpbnN0YW5jZVtwcm9wTmFtZV0gPT09IGVsZW1lbnQpIGluc3RhbmNlW3Byb3BOYW1lXSA9IHVuZGVmaW5lZDtcbiAgICAgICAgICAgIH0gY2F0Y2ggKGVycm9yKSB7XG4gICAgICAgICAgICAgIGhhbmRsZUVycm9yKGVycm9yLCBcInJlbmRlclwiLCBpbnN0YW5jZSk7XG4gICAgICAgICAgICB9XG4gICAgICAgICAgfSk7XG4gICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgdGhpcy5pbnRlcnByZXRlci5zY29wZS5zZXQocHJvcE5hbWUsIGVsZW1lbnQpO1xuICAgICAgICB9XG4gICAgICB9XG5cbiAgICAgIGlmICghbm9kZS5zZWxmKSB0aGlzLmNyZWF0ZVNpYmxpbmdzKG5vZGUuY2hpbGRyZW4sIGVsZW1lbnQpO1xuICAgICAgY29uc3QgYmluZGluZyA9IGF0dHJzLmRpcmVjdGl2ZXNbXCJAYmluZFwiXTtcbiAgICAgIGlmIChiaW5kaW5nICYmICFpc1ZvaWQpIHtcbiAgICAgICAgYmluZENvbnRyb2woZWxlbWVudCwgKCkgPT4gdGhpcy5pbnRlcnByZXRlci5leGVjdXRlKGJpbmRpbmcudmFsdWUpLCBmbiA9PiB0aGlzLnNjb3BlZEVmZmVjdChiaW5kaW5nLCBmbikpO1xuICAgICAgfVxuICAgICAgLy8gU2VsZWN0cyBjYW5ub3QgYXBwbHkgdGhlIGluaXRpYWwgdmFsdWUgdW50aWwgdGhlaXIgb3B0aW9ucyBleGlzdC5cbiAgICAgIGlmICghYmluZGluZyAmJiBlbGVtZW50IGluc3RhbmNlb2YgSFRNTFNlbGVjdEVsZW1lbnQpIHN5bmNDb250cm9sKGVsZW1lbnQpO1xuICAgICAgcmV0dXJuIGVsZW1lbnQ7XG4gICAgfSBjYXRjaCAoZSkge1xuICAgICAgLy8gQXR0cmlidXRlIGJpbmRpbmdzIG1heSBhbHJlYWR5IGV4aXN0IGJlZm9yZSB0aGUgZWxlbWVudCBpcyBpbnNlcnRlZC5cbiAgICAgIGlmIChlbGVtZW50ICYmIGVsZW1lbnQgIT09IHBhcmVudCkge1xuICAgICAgICBkZXN0cm95Tm9kZShlbGVtZW50KTtcbiAgICAgICAgZWxlbWVudC5wYXJlbnROb2RlPy5yZW1vdmVDaGlsZChlbGVtZW50KTtcbiAgICAgIH1cbiAgICAgIHRocm93IGVsZW1lbnRFcnJvcihlLCBub2RlLm5hbWUpO1xuICAgIH0gZmluYWxseSB7XG4gICAgICB0aGlzLmludGVycHJldGVyLnNjb3BlID0gcmVzdG9yZVNjb3BlO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgY3JlYXRlQ29tcG9uZW50QXJncyhhcmdzOiBLTm9kZS5BdHRyaWJ1dGVbXSk6IFJlY29yZDxzdHJpbmcsIGFueT4ge1xuICAgIGlmICghYXJncy5sZW5ndGgpIHtcbiAgICAgIHJldHVybiB7fTtcbiAgICB9XG4gICAgY29uc3QgcmVzdWx0OiBSZWNvcmQ8c3RyaW5nLCBhbnk+ID0ge307XG4gICAgZm9yIChjb25zdCBhcmcgb2YgYXJncykge1xuICAgICAgY29uc3Qga2V5ID0gYXJnLm5hbWUuc3BsaXQoXCI6XCIpWzFdO1xuICAgICAgaWYgKHRoaXMubW9kZSA9PT0gXCJkZXZlbG9wbWVudFwiICYmIGtleS50b0xvd2VyQ2FzZSgpLnN0YXJ0c1dpdGgoXCJvblwiKSkge1xuICAgICAgICBjb25zdCB0cmltbWVkID0gYXJnLnZhbHVlLnRyaW0oKTtcbiAgICAgICAgY29uc3QgaXNDYWxsRXhwciA9IC9eW1xcdyQuXVtcXHckLl0qXFxzKlxcKC4qXFwpXFxzKiQvLnRlc3QodHJpbW1lZCkgJiYgIXRyaW1tZWQuaW5jbHVkZXMoXCI9PlwiKTtcbiAgICAgICAgaWYgKGlzQ2FsbEV4cHIpIHtcbiAgICAgICAgICBjb25zb2xlLndhcm4oXG4gICAgICAgICAgICBgW0thc3Blcl0gQDoke2tleX09XCIke2FyZy52YWx1ZX1cIiBydW5zIGR1cmluZyByZW5kZXIuIFJldHVybiBhIGhhbmRsZXIgb3IgcGFzcyBhIGZ1bmN0aW9uIHJlZmVyZW5jZS4gYCArXG4gICAgICAgICAgICBgQXZvaWQgcmVhZGluZyBhbmQgd3JpdGluZyB0aGUgc2FtZSBzaWduYWwuYFxuICAgICAgICAgICk7XG4gICAgICAgIH1cbiAgICAgIH1cbiAgICAgIHJlc3VsdFtrZXldID0gdGhpcy5pbnRlcnByZXRlci5leGVjdXRlKGFyZy52YWx1ZSk7XG4gICAgfVxuICAgIHJldHVybiByZXN1bHQ7XG4gIH1cblxuICAvLyBBIHBlbmRpbmcgcmVzdWx0IG11c3Qgbm90IGhvbGQgdGhlIGV2ZW50J3Mgcm93IHNjb3BlIGFmdGVyIHJlbW92YWwuXG4gIHByaXZhdGUgZXZlbnRSZXBvcnRlcihpbnN0YW5jZTogQ29tcG9uZW50LCBhdHRyOiBLTm9kZS5BdHRyaWJ1dGUpIHtcbiAgICByZXR1cm4gKGVycm9yOiB1bmtub3duKSA9PiBoYW5kbGVFcnJvcihiaW5kaW5nRXJyb3IoZXJyb3IsIGluc3RhbmNlLCBhdHRyLCB0aGlzLm1vZGUpLCBcImV2ZW50XCIsIGluc3RhbmNlKTtcbiAgfVxuXG4gIHByaXZhdGUgY3JlYXRlRXZlbnRMaXN0ZW5lcihlbGVtZW50OiBOb2RlLCBhdHRyOiBLTm9kZS5BdHRyaWJ1dGUpOiB2b2lkIHtcbiAgICBjb25zdCBvd25lciA9IHRoaXMuaW50ZXJwcmV0ZXIuc2NvcGU7XG4gICAgY29uc3QgaW5zdGFuY2UgPSBvd25lci5nZXQoXCIkaW5zdGFuY2VcIik7XG4gICAgYmluZEV2ZW50KGVsZW1lbnQsIGF0dHIubmFtZSwgaW5zdGFuY2U/LiRhYm9ydENvbnRyb2xsZXI/LnNpZ25hbCwgZXZlbnQgPT4ge1xuICAgICAgY29uc3QgbGlzdGVuZXJTY29wZSA9IG5ldyBDYWxsYmFja1Njb3BlKG93bmVyLCB7ICRldmVudDogZXZlbnQgfSk7XG4gICAgICBjb25zdCByZXBvcnQgPSB0aGlzLmV2ZW50UmVwb3J0ZXIoaW5zdGFuY2UsIGF0dHIpO1xuICAgICAgdHJ5IHtcbiAgICAgICAgb2JzZXJ2ZVJlc3VsdCh0aGlzLmludGVycHJldGVyLmV4ZWN1dGUoYXR0ci52YWx1ZSwgbGlzdGVuZXJTY29wZSksIGluc3RhbmNlLCByZXBvcnQpO1xuICAgICAgfSBjYXRjaCAoZXJyb3IpIHtcbiAgICAgICAgcmVwb3J0KGVycm9yKTtcbiAgICAgIH1cbiAgICB9KTtcbiAgfVxuXG4gIC8vIFRoZSBkZXZlbG9wbWVudCBob3QtcmVwbGFjZW1lbnQgZW5naW5lIGRpc3Bvc2VzIGEgaG9zdCBpbmRlcGVuZGVudGx5LlxuICBwcml2YXRlIGRlc3Ryb3lJbnN0YW5jZShub2RlOiBOb2RlKSB7IGRlc3Ryb3lJbnN0YW5jZShub2RlKTsgfVxuXG4gIHB1YmxpYyBkZXN0cm95KGNvbnRhaW5lcjogRWxlbWVudCk6IHZvaWQge1xuICAgIGZvciAoY29uc3QgY2hpbGQgb2YgQXJyYXkuZnJvbShjb250YWluZXIuY2hpbGROb2RlcykpIGRlc3Ryb3lOb2RlKGNoaWxkKTtcbiAgfVxuXG4gIHB1YmxpYyBtb3VudFJvb3QoY29udGFpbmVyOiBFbGVtZW50LCB0YWc6IHN0cmluZywgYXJnczogUmVjb3JkPHN0cmluZywgdW5rbm93bj4gPSB7fSkge1xuICAgIGNvbnN0IG5vZGVzID0gdGhpcy5yZXNvbHZlTm9kZXModGFnKTtcbiAgICBjb25zdCBDbGFzcyA9IHRoaXMucmVnaXN0cnlbdGFnXS5jb21wb25lbnQgYXMgQ29tcG9uZW50Q2xhc3M7XG4gICAgcmV0dXJuIHRoaXMubW91bnRIb3N0KGNvbnRhaW5lciwgdGFnLCBDbGFzcywgYXJncywgbm9kZXMpO1xuICB9XG5cbiAgcHVibGljIG1vdW50Q29tcG9uZW50KENsYXNzOiBDb21wb25lbnRDbGFzcywgY29udGFpbmVyOiBIVE1MRWxlbWVudCwgcGFyYW1zOiBSZWNvcmQ8c3RyaW5nLCBzdHJpbmc+ID0ge30sIGN1cnJlbnQ/OiAoKSA9PiBib29sZWFuKTogdm9pZCB7XG4gICAgY29uc3QgdGVtcGxhdGUgPSAoQ2xhc3MgYXMgdHlwZW9mIENvbXBvbmVudCkudGVtcGxhdGU7XG4gICAgY29uc3Qgbm9kZXMgPSB0aGlzLnRlbXBsYXRlUGFyc2VyLnBhcnNlKHRlbXBsYXRlID8/IFwiXCIpO1xuICAgIHRoaXMubW91bnRIb3N0KGNvbnRhaW5lciwgXCJkaXZcIiwgQ2xhc3MsIHsgcGFyYW1zOiBwYXJhbXMgfSwgbm9kZXMsIGN1cnJlbnQpO1xuICB9XG5cbiAgcHJpdmF0ZSBtb3VudEhvc3QoY29udGFpbmVyOiBFbGVtZW50LCB0YWc6IHN0cmluZywgQ2xhc3M6IENvbXBvbmVudENsYXNzLCBhcmdzOiBSZWNvcmQ8c3RyaW5nLCB1bmtub3duPiwgbm9kZXM6IEtOb2RlLktOb2RlW10sIGN1cnJlbnQ/OiAoKSA9PiBib29sZWFuKSB7XG4gICAgY29uc3QgaG9zdCA9IGRvY3VtZW50LmNyZWF0ZUVsZW1lbnQodGFnKTtcbiAgICBjb25zdCBtb3VudCA9IGNsYWltKGNvbnRhaW5lcik7XG4gICAgY29uc3Qgc3RhbGUgPSAoKSA9PiBtb3VudHMuZ2V0KGNvbnRhaW5lcikgIT09IG1vdW50IHx8IChjdXJyZW50ICYmICFjdXJyZW50KCkpO1xuICAgIGNvbnN0IGluc3RhbmNlID0gdGhpcy5jcmVhdGVJbnN0YW5jZShDbGFzcywgaG9zdCwgYXJncyk7XG4gICAgLy8gQSBjb25zdHJ1Y3RvciBvciBvbkRlc3Ryb3kgaG9vayBjYW4gc3luY2hyb25vdXNseSBuYXZpZ2F0ZSBhZ2Fpbi5cbiAgICBpZiAoc3RhbGUoKSkge1xuICAgICAgdGhpcy5kZXN0cm95SW5zdGFuY2UoaG9zdCk7XG4gICAgICByZXR1cm47XG4gICAgfVxuICAgIGNvbnN0IHByZXZpb3VzID0gY29udGFpbmVyLmZpcnN0Q2hpbGQ7XG4gICAgdGhpcy5kZXN0cm95KGNvbnRhaW5lcik7XG4gICAgaWYgKHN0YWxlKCkpIHtcbiAgICAgIGlmIChwcmV2aW91cz8ucGFyZW50Tm9kZSA9PT0gY29udGFpbmVyKSBwcmV2aW91cy5yZW1vdmUoKTtcbiAgICAgIHRoaXMuZGVzdHJveUluc3RhbmNlKGhvc3QpO1xuICAgICAgcmV0dXJuO1xuICAgIH1cbiAgICBjb250YWluZXIucmVwbGFjZUNoaWxkcmVuKGhvc3QpO1xuICAgIHRyeSB7XG4gICAgICB0aGlzLnJlbmRlckNvbXBvbmVudEluc3RhbmNlKGluc3RhbmNlLCBub2RlcywgaG9zdCk7XG4gICAgICByZXR1cm4gaW5zdGFuY2U7XG4gICAgfSBjYXRjaCAoZXJyb3IpIHtcbiAgICAgIGhvc3QucmVtb3ZlKCk7XG4gICAgICB0aHJvdyBlcnJvcjtcbiAgICB9XG4gIH1cblxuICBwdWJsaWMgZXh0cmFjdFJvdXRlcyhjaGlsZHJlbjogS05vZGUuS05vZGVbXSwgcGFyZW50R3VhcmQ/OiAoKSA9PiBQcm9taXNlPGJvb2xlYW4+LCBzY29wZT86IFNjb3BlKTogUm91dGVDb25maWdbXSB7XG4gICAgcmV0dXJuIHRlbXBsYXRlUm91dGVzKGNoaWxkcmVuLCBzb3VyY2UgPT4gdGhpcy5pbnRlcnByZXRlci5leGVjdXRlKHNvdXJjZSwgc2NvcGUpLCBwYXJlbnRHdWFyZCA/IFtwYXJlbnRHdWFyZF0gOiBbXSk7XG4gIH1cblxuICBwdWJsaWMgdmlzaXREb2N0eXBlS05vZGUoX25vZGU6IEtOb2RlLkRvY3R5cGUpOiB2b2lkIHtcbiAgICByZXR1cm47XG4gICAgLy8gcmV0dXJuIGRvY3VtZW50LmltcGxlbWVudGF0aW9uLmNyZWF0ZURvY3VtZW50VHlwZShcImh0bWxcIiwgXCJcIiwgXCJcIik7XG4gIH1cblxuICBwdWJsaWMgZXJyb3IoY29kZTogS0Vycm9yQ29kZVR5cGUsIGFyZ3M6IGFueSwgdGFnTmFtZT86IHN0cmluZyk6IHZvaWQge1xuICAgIGlmICh0eXBlb2YgYXJncyA9PT0gXCJzdHJpbmdcIikgYXJncyA9IHsgbWVzc2FnZTogYXJncy5yZXBsYWNlKFwiUnVudGltZSBFcnJvcjogXCIsIFwiXCIpIH07XG4gICAgdGhyb3cgbmV3IEthc3BlckVycm9yKGNvZGUsIGFyZ3MsIHsgdGFnOiB0YWdOYW1lIH0pO1xuICB9XG59XG4iLCJpbXBvcnQgeyBDb21wb25lbnRDbGFzcywgQ29tcG9uZW50UmVnaXN0cnkgfSBmcm9tIFwiLi9jb21wb25lbnRcIjtcbmltcG9ydCB7IFRlbXBsYXRlUGFyc2VyIH0gZnJvbSBcIi4vdGVtcGxhdGUtcGFyc2VyXCI7XG5pbXBvcnQgeyBUcmFuc3BpbGVyIH0gZnJvbSBcIi4vdHJhbnNwaWxlclwiO1xuaW1wb3J0ICogYXMgS0Vycm9yQ29kZSBmcm9tIFwiLi90eXBlcy9jb2Rlc1wiO1xuaW1wb3J0IHsgS2FzcGVyRXJyb3IgfSBmcm9tIFwiLi90eXBlcy9lcnJvclwiO1xuaW1wb3J0IHR5cGUgeyBFcnJvckhhbmRsZXJGbiB9IGZyb20gXCIuL2Vycm9yLWhhbmRsZXJcIjtcblxuZXhwb3J0IGZ1bmN0aW9uIGxhenkoXG4gIGltcG9ydGVyOiAoKSA9PiBQcm9taXNlPFJlY29yZDxzdHJpbmcsIENvbXBvbmVudENsYXNzPj5cbik6IHsgY29tcG9uZW50OiAoKSA9PiBQcm9taXNlPENvbXBvbmVudENsYXNzPjsgbGF6eTogdHJ1ZSB9IHtcbiAgcmV0dXJuIHtcbiAgICBsYXp5OiB0cnVlLFxuICAgIGNvbXBvbmVudDogKCkgPT4gaW1wb3J0ZXIoKS50aGVuKChtKSA9PiBPYmplY3QudmFsdWVzKG0pWzBdKSxcbiAgfTtcbn1cblxuZXhwb3J0IGZ1bmN0aW9uIGV4ZWN1dGUoc291cmNlOiBzdHJpbmcpOiBzdHJpbmcge1xuICBjb25zdCBwYXJzZXIgPSBuZXcgVGVtcGxhdGVQYXJzZXIoKTtcbiAgdHJ5IHtcbiAgICBjb25zdCBub2RlcyA9IHBhcnNlci5wYXJzZShzb3VyY2UpO1xuICAgIHJldHVybiBKU09OLnN0cmluZ2lmeShub2Rlcyk7XG4gIH0gY2F0Y2ggKGUpIHtcbiAgICByZXR1cm4gSlNPTi5zdHJpbmdpZnkoW2UgaW5zdGFuY2VvZiBFcnJvciA/IGUubWVzc2FnZSA6IFN0cmluZyhlKV0pO1xuICB9XG59XG5cbmV4cG9ydCBmdW5jdGlvbiB0cmFuc3BpbGUoXG4gIHNvdXJjZTogc3RyaW5nLFxuICBlbnRpdHk/OiB7IFtrZXk6IHN0cmluZ106IGFueSB9LFxuICBjb250YWluZXI/OiBIVE1MRWxlbWVudCxcbiAgcmVnaXN0cnk/OiBDb21wb25lbnRSZWdpc3RyeVxuKTogTm9kZSB7XG4gIGNvbnN0IHBhcnNlciA9IG5ldyBUZW1wbGF0ZVBhcnNlcigpO1xuICBjb25zdCBub2RlcyA9IHBhcnNlci5wYXJzZShzb3VyY2UpO1xuICBjb25zdCB0cmFuc3BpbGVyID0gbmV3IFRyYW5zcGlsZXIoeyByZWdpc3RyeTogcmVnaXN0cnkgfHwge30gfSk7XG4gIGNvbnN0IHJlc3VsdCA9IHRyYW5zcGlsZXIudHJhbnNwaWxlKG5vZGVzLCBlbnRpdHkgfHwge30sIGNvbnRhaW5lcik7XG4gIHJldHVybiByZXN1bHQ7XG59XG5cbmV4cG9ydCBpbnRlcmZhY2UgS2FzcGVyQ29uZmlnIHtcbiAgcm9vdD86IHN0cmluZyB8IEhUTUxFbGVtZW50O1xuICBlbnRyeT86IHN0cmluZztcbiAgYXJncz86IFJlY29yZDxzdHJpbmcsIHVua25vd24+O1xuICByZWdpc3RyeTogQ29tcG9uZW50UmVnaXN0cnk7XG4gIG1vZGU/OiBcImRldmVsb3BtZW50XCIgfCBcInByb2R1Y3Rpb25cIjtcbiAgb25FcnJvcj86IEVycm9ySGFuZGxlckZuO1xufVxuXG5leHBvcnQgZnVuY3Rpb24gYm9vdHN0cmFwKGNvbmZpZzogS2FzcGVyQ29uZmlnKSB7XG4gIGNvbnN0IHJvb3QgPVxuICAgIHR5cGVvZiBjb25maWcucm9vdCA9PT0gXCJzdHJpbmdcIlxuICAgICAgPyBkb2N1bWVudC5xdWVyeVNlbGVjdG9yKGNvbmZpZy5yb290KVxuICAgICAgOiBjb25maWcucm9vdDtcblxuICBpZiAoIXJvb3QpIHtcbiAgICB0aHJvdyBuZXcgS2FzcGVyRXJyb3IoXG4gICAgICBLRXJyb3JDb2RlLlJPT1RfRUxFTUVOVF9OT1RfRk9VTkQsXG4gICAgICB7IHJvb3Q6IGNvbmZpZy5yb290IH1cbiAgICApO1xuICB9XG5cbiAgY29uc3QgZW50cnlUYWcgPSBjb25maWcuZW50cnkgfHwgXCJrYXNwZXItYXBwXCI7XG4gIGlmICghY29uZmlnLnJlZ2lzdHJ5W2VudHJ5VGFnXSkge1xuICAgIHRocm93IG5ldyBLYXNwZXJFcnJvcihcbiAgICAgIEtFcnJvckNvZGUuRU5UUllfQ09NUE9ORU5UX05PVF9GT1VORCxcbiAgICAgIHsgdGFnOiBlbnRyeVRhZyB9XG4gICAgKTtcbiAgfVxuXG4gIGNvbnN0IHRyYW5zcGlsZXIgPSBuZXcgVHJhbnNwaWxlcih7IHJlZ2lzdHJ5OiBjb25maWcucmVnaXN0cnksIG9uRXJyb3I6IGNvbmZpZy5vbkVycm9yIH0pO1xuXG4gIGlmIChjb25maWcubW9kZSkge1xuICAgIHRyYW5zcGlsZXIubW9kZSA9IGNvbmZpZy5tb2RlO1xuICB9XG5cbiAgcmV0dXJuIHRyYW5zcGlsZXIubW91bnRSb290KHJvb3QsIGVudHJ5VGFnLCBjb25maWcuYXJncyk7XG59XG4iLCJpbXBvcnQgdHlwZSB7IENvbXBvbmVudCwgQ29tcG9uZW50Q2xhc3MsIENvbXBvbmVudFJlZ2lzdHJ5IH0gZnJvbSBcIi4vY29tcG9uZW50XCI7XG5pbXBvcnQgeyBib290c3RyYXAgfSBmcm9tIFwiLi9rYXNwZXJcIjtcbmltcG9ydCB7IHNpZ25hbCwgdHlwZSBTaWduYWwgfSBmcm9tIFwiLi9zaWduYWxcIjtcblxuZXhwb3J0IGludGVyZmFjZSBFbGVtZW50T3B0aW9ucyB7XG4gIGF0dHJpYnV0ZXM/OiByZWFkb25seSBzdHJpbmdbXTtcbiAgcmVnaXN0cnk/OiBDb21wb25lbnRSZWdpc3RyeTtcbiAgbW9kZT86IFwiZGV2ZWxvcG1lbnRcIiB8IFwicHJvZHVjdGlvblwiO1xufVxuXG4vKiogQWRhcHQgYSBjb21wb25lbnQgdG8gdGhlIG5hdGl2ZSBDdXN0b20gRWxlbWVudHMgcmVnaXN0cnkgaW4gYSBicm93c2VyLiAqL1xuZXhwb3J0IGZ1bmN0aW9uIGthc3BlckVsZW1lbnQoY29tcG9uZW50OiBDb21wb25lbnRDbGFzcywgb3B0aW9uczogRWxlbWVudE9wdGlvbnMgPSB7fSk6IHR5cGVvZiBIVE1MRWxlbWVudCB7XG4gIGNvbnN0IG5hbWVzID0gWy4uLm5ldyBTZXQob3B0aW9ucy5hdHRyaWJ1dGVzID8/IFtdKV07XG4gIHJldHVybiBjbGFzcyBleHRlbmRzIEhUTUxFbGVtZW50IHtcbiAgICBzdGF0aWMgb2JzZXJ2ZWRBdHRyaWJ1dGVzID0gbmFtZXM7XG4gICAgcHJpdmF0ZSBhcHA/OiBDb21wb25lbnQ7XG4gICAgcHJpdmF0ZSBtb3VudGluZyA9IGZhbHNlO1xuICAgIHByaXZhdGUgaW5wdXRzOiBSZWNvcmQ8c3RyaW5nLCBTaWduYWw8c3RyaW5nIHwgbnVsbD4+ID0gT2JqZWN0LmNyZWF0ZShudWxsKTtcblxuICAgIGNvbm5lY3RlZENhbGxiYWNrKCkge1xuICAgICAgaWYgKHRoaXMubW91bnRpbmcgfHwgIXRoaXMuaXNDb25uZWN0ZWQpIHJldHVybjtcbiAgICAgIC8vIEFuIGVuY2xvc2luZyBhcHAgY2FuIHRlYXIgZG93biBvdXIgaG9zdCBiZWZvcmUgZGlzY29ubmVjdCBzZXR0bGVzLlxuICAgICAgaWYgKHRoaXMuYXBwICYmICF0aGlzLmFwcC4kYWJvcnRDb250cm9sbGVyLnNpZ25hbC5hYm9ydGVkKSByZXR1cm47XG4gICAgICB0aGlzLm1vdW50aW5nID0gdHJ1ZTtcbiAgICAgIHRoaXMuYXBwID0gdW5kZWZpbmVkO1xuICAgICAgdGhpcy5pbnB1dHMgPSBPYmplY3QuY3JlYXRlKG51bGwpO1xuICAgICAgdHJ5IHtcbiAgICAgICAgZm9yIChjb25zdCBuYW1lIG9mIG5hbWVzKSB0aGlzLmlucHV0c1tuYW1lXSA9IHNpZ25hbCh0aGlzLmdldEF0dHJpYnV0ZShuYW1lKSk7XG4gICAgICAgIHRoaXMuYXBwID0gYm9vdHN0cmFwKHtcbiAgICAgICAgICByb290OiB0aGlzLFxuICAgICAgICAgIGVudHJ5OiBcImthc3BlclwiLFxuICAgICAgICAgIHJlZ2lzdHJ5OiB7IC4uLm9wdGlvbnMucmVnaXN0cnksIGthc3BlcjogeyBjb21wb25lbnQ6IGNvbXBvbmVudCB9IH0sXG4gICAgICAgICAgYXJnczogdGhpcy5pbnB1dHMsXG4gICAgICAgICAgbW9kZTogb3B0aW9ucy5tb2RlLFxuICAgICAgICB9KTtcbiAgICAgIH0gZmluYWxseSB7XG4gICAgICAgIHRoaXMubW91bnRpbmcgPSBmYWxzZTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICBhdHRyaWJ1dGVDaGFuZ2VkQ2FsbGJhY2sobmFtZTogc3RyaW5nLCBfb2xkVmFsdWU6IHN0cmluZyB8IG51bGwsIHZhbHVlOiBzdHJpbmcgfCBudWxsKSB7XG4gICAgICBpZiAodGhpcy5pbnB1dHNbbmFtZV0pIHRoaXMuaW5wdXRzW25hbWVdLnZhbHVlID0gdmFsdWU7XG4gICAgfVxuXG4gICAgZGlzY29ubmVjdGVkQ2FsbGJhY2soKSB7XG4gICAgICAvLyBBIHN5bmNocm9ub3VzIERPTSBtb3ZlIGFsc28gdHJpZ2dlcnMgZGlzY29ubmVjdCBhbmQgcmVjb25uZWN0LlxuICAgICAgY29uc3QgcHJldmlvdXMgPSB0aGlzLmFwcDtcbiAgICAgIHF1ZXVlTWljcm90YXNrKCgpID0+IHtcbiAgICAgICAgY29uc3QgYXBwID0gdGhpcy5hcHA7XG4gICAgICAgIGlmICghYXBwKSByZXR1cm47XG4gICAgICAgIGlmICh0aGlzLmlzQ29ubmVjdGVkKSB7XG4gICAgICAgICAgaWYgKGFwcCA9PT0gcHJldmlvdXMgJiYgYXBwLiRhYm9ydENvbnRyb2xsZXIuc2lnbmFsLmFib3J0ZWQpIHRoaXMuY29ubmVjdGVkQ2FsbGJhY2soKTtcbiAgICAgICAgICByZXR1cm47XG4gICAgICAgIH1cbiAgICAgICAgdGhpcy5hcHAgPSB1bmRlZmluZWQ7XG4gICAgICAgIHRoaXMuaW5wdXRzID0gT2JqZWN0LmNyZWF0ZShudWxsKTtcbiAgICAgICAgYXBwLnRyYW5zcGlsZXI/LmRlc3Ryb3kodGhpcyk7XG4gICAgICAgIC8vIEEgZGVzdHJveSBob29rIG1heSBoYXZlIHJlY29ubmVjdGVkIGFuZCBtb3VudGVkIGEgc3VjY2Vzc29yLlxuICAgICAgICBpZiAoIXRoaXMuYXBwKSB0aGlzLnJlcGxhY2VDaGlsZHJlbigpO1xuICAgICAgfSk7XG4gICAgfVxuICB9O1xufVxuIl0sIm5hbWVzIjpbInNldHRsZSIsInBlbmRpbmciLCJmbHVzaCIsInJ1biIsIktFcnJvckNvZGUuQ0lSQ1VMQVJfQ09NUFVURUQiLCJ3YXRjaCIsImxvYWQiLCJkaXNwb3NlZCIsInJhd0VmZmVjdCIsInJhd0NvbXB1dGVkIiwiU2V0IiwiS0Vycm9yQ29kZS5VTkVYUEVDVEVEX1RPS0VOIiwiRXhwci5FYWNoIiwiRXhwci5CaW5hcnkiLCJFeHByLlZhcmlhYmxlIiwiRXhwci5Bc3NpZ24iLCJFeHByLkdldCIsIkV4cHIuU2V0IiwiS0Vycm9yQ29kZS5JTlZBTElEX0xWQUxVRSIsIkV4cHIuUGlwZWxpbmUiLCJFeHByLlRlcm5hcnkiLCJFeHByLk51bGxDb2FsZXNjaW5nIiwiTm9kZSIsIkV4cHIuTG9naWNhbCIsIkV4cHIuVHlwZW9mIiwiRXhwci5VbmFyeSIsIkV4cHIuUG9zdGZpeCIsIkV4cHIuTmV3IiwiRXhwci5TcHJlYWQiLCJFeHByLktleSIsIkV4cHIuQ2FsbCIsIkV4cHIuTGl0ZXJhbCIsIkV4cHIuVGVtcGxhdGUiLCJFeHByLkFycm93RnVuY3Rpb24iLCJFeHByLkdyb3VwaW5nIiwiRXhwci5MaXN0IiwiRXhwci5Wb2lkIiwiRXhwci5EZWJ1ZyIsIktFcnJvckNvZGUuRVhQRUNURURfRVhQUkVTU0lPTiIsIkV4cHIuRGljdGlvbmFyeSIsIktFcnJvckNvZGUuSU5WQUxJRF9ESUNUSU9OQVJZX0tFWSIsIktFcnJvckNvZGUuVU5URVJNSU5BVEVEX0NPTU1FTlQiLCJLRXJyb3JDb2RlLlVOVEVSTUlOQVRFRF9TVFJJTkciLCJVdGlscy5pc0RpZ2l0IiwiVXRpbHMuaXNBbHBoYU51bWVyaWMiLCJVdGlscy5pc0FscGhhIiwiS0Vycm9yQ29kZS5VTkVYUEVDVEVEX0NIQVJBQ1RFUiIsIlBhcnNlciIsIktFcnJvckNvZGUuTk9UX0FfRlVOQ1RJT04iLCJLRXJyb3JDb2RlLklOVkFMSURfUFJFRklYX1JWQUxVRSIsIktFcnJvckNvZGUuSU5WQUxJRF9QT1NURklYX0xWQUxVRSIsIktFcnJvckNvZGUuVU5LTk9XTl9CSU5BUllfT1BFUkFUT1IiLCJLRXJyb3JDb2RlLlVOS05PV05fVU5BUllfT1BFUkFUT1IiLCJLRXJyb3JDb2RlLk5PVF9BX0NMQVNTIiwiRWxlbWVudCIsIktFcnJvckNvZGUuVU5FWFBFQ1RFRF9FT0YiLCJLRXJyb3JDb2RlLlVORVhQRUNURURfQ0xPU0lOR19UQUciLCJOb2RlLkRvY3R5cGUiLCJLRXJyb3JDb2RlLkVYUEVDVEVEX1RBR19OQU1FIiwiTm9kZS5FbGVtZW50IiwiS0Vycm9yQ29kZS5FWFBFQ1RFRF9DTE9TSU5HX0JSQUNLRVQiLCJLRXJyb3JDb2RlLkVYUEVDVEVEX0NMT1NJTkdfVEFHIiwiS0Vycm9yQ29kZS5CTEFOS19BVFRSSUJVVEVfTkFNRSIsIk5vZGUuQXR0cmlidXRlIiwiTm9kZS5UZXh0IiwiY2F1c2UiLCJLRXJyb3JDb2RlLlJVTlRJTUVfRVJST1IiLCJlZmZlY3RzIiwiS0Vycm9yQ29kZS5NSVNTSU5HX1JFUVVJUkVEX0FUVFIiLCJzaWduYWwiLCJyZW1vdmUiLCJvYnNlcnZlIiwiY29udGVudCIsInBhcmVudCIsIktFcnJvckNvZGUuTVVMVElQTEVfU1RSVUNUVVJBTF9ESVJFQ1RJVkVTIiwiS0Vycm9yQ29kZS5NSVNQTEFDRURfQ09ORElUSU9OQUwiLCJtb3VudCIsIktFcnJvckNvZGUuUk9PVF9FTEVNRU5UX05PVF9GT1VORCIsIktFcnJvckNvZGUuRU5UUllfQ09NUE9ORU5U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
