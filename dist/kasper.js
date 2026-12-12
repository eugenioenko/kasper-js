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
        if (failures$1 && !failures$1.has(error)) failures$1.set(error, this);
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
const definitions = [
  // Parser Tokens
  ["Eof"],
  ["Panic"],
  // Single Character Tokens
  ["Ampersand", "&"],
  ["AtSign"],
  ["Caret", "^"],
  ["Comma", ","],
  ["Dollar"],
  ["Dot", "."],
  ["Hash", "#"],
  ["LeftBrace", "{"],
  ["LeftBracket", "["],
  ["LeftParen", "("],
  ["Percent", "%"],
  ["Pipe", "|"],
  ["RightBrace", "}"],
  ["RightBracket", "]"],
  ["RightParen", ")"],
  ["Semicolon", ";"],
  ["Slash", "/"],
  ["Star", "*"],
  // Operators and their prefixes
  ["Arrow", "=>", ":="],
  ["Bang", "!"],
  ["BangEqual", "!="],
  ["BangEqualEqual", "!=="],
  ["Colon", ":"],
  ["Equal", "="],
  ["EqualEqual", "=="],
  ["EqualEqualEqual", "==="],
  ["Greater", ">"],
  ["GreaterEqual", ">="],
  ["Less", "<"],
  ["LessEqual", "<="],
  ["Minus", "-"],
  ["MinusEqual", "-="],
  ["MinusMinus", "--"],
  ["PercentEqual", "%="],
  ["Plus", "+"],
  ["PlusEqual", "+="],
  ["PlusPlus", "++"],
  ["Question", "?"],
  ["QuestionDot", "?."],
  ["QuestionQuestion", "??"],
  ["SlashEqual", "/="],
  ["StarEqual", "*="],
  ["DotDot", ".."],
  ["DotDotDot", "..."],
  ["LessEqualGreater", "<=>"],
  // Literals
  ["Identifier"],
  ["Template"],
  ["String"],
  ["Number"],
  // Shifts, pipeline and bitwise complement
  ["LeftShift", "<<"],
  ["RightShift", ">>"],
  ["Pipeline", "|>"],
  ["Tilde", "~"],
  // Keywords
  ["And", "&&"],
  ["Const"],
  ["Debug"],
  ["False"],
  ["In"],
  ["Instanceof"],
  ["New"],
  ["Null"],
  ["Undefined"],
  ["Of"],
  ["Or", "||"],
  ["True"],
  ["Typeof"],
  ["Void"],
  ["With"]
];
function tokenTable() {
  const table = {};
  definitions.forEach(([name], i) => {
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
  for (const [name, ...symbols] of definitions) {
    const type = TokenType[name];
    if (type >= TokenType.And) words[name.toLowerCase()] = type;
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
  peek(offset = 0) {
    return this.source.charAt(this.current + offset);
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
    this.addToken(tables.words[value.toLowerCase()] ?? TokenType.Identifier, value);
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
    instance.$abortController?.abort();
  }
}
function clearBoundary(boundary) {
  for (const child of boundary.nodes()) destroyNode(child);
  boundary.clear();
}
function removeNode(node) {
  destroyNode(node);
  node.parentNode?.removeChild(node);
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
  if (syncMount) {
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
function isUpdating(instance) {
  return updating === instance;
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
function closest(node, tag) {
  return node instanceof Element ? Element.prototype.closest.call(node, tag) : null;
}
function optionsChanged(parent, instance) {
  if (!instance || syncMount) return;
  const select = closest(parent, "select");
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
async function load(entry, hosts) {
  let cls, failure2;
  try {
    const loaded = await entry.component();
    entry.nodes = new TemplateParser().parse(loaded.template ?? "");
    entry.component = loaded;
    delete entry.lazy;
    cls = loaded;
  } catch (error) {
    await Promise.resolve();
    failure2 = error;
  }
  pending.delete(entry);
  for (const host of hosts) {
    if (!cls) host.report(failure2, repeated(entry, host.owner, hosts));
    else {
      try {
        host.mount(cls);
      } catch (error) {
        host.report(error);
      }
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
  return hosts.delete.bind(hosts, host);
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
  } else removeNode(content);
}
function reconcile(boundary, mounted, pending2, grouped, render) {
  for (const [key, row] of mounted) {
    if (boundary.disposed) return;
    if (row.failed || !pending2.has(key) || !(row.content instanceof Boundary) && !row.content.parentNode) {
      mounted.delete(key);
      remove(row.content);
    }
  }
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
        row = { scope, content: target };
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
    const createdIn = parent && syncMount;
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
          const mount = createdIn && createdIn === syncMount ? createdIn : void 0;
          inMount(() => this.createSiblings(nodes, element), mount);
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
    const mount = syncMount;
    const refresh = () => {
      if (syncMount && syncMount !== mount) return inMount(refresh, null);
      const previous = this.interpreter.scope;
      this.interpreter.scope = scope;
      try {
        fn();
      } catch (cause2) {
        const instance = scope.get("$instance");
        const error = node ? bindingError(cause2, instance, node, this.mode) : cause2;
        if (node && syncMount) throw error;
        bindingFailed(cause2);
        untracked(() => handleError(error, "render", instance));
      } finally {
        this.interpreter.scope = previous;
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
    this.interpreter.scope = new Scope(null, entity);
    this.interpreter.scope.set("$instance", entity);
    try {
      inMount(() => this.createSiblings(nodes, container, mount), mount);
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
    const option = closest(text.parentNode, "option");
    const stop = this.scopedEffect(node, () => {
      const newValue = this.interpreter.render(node.value);
      const instance = this.interpreter.scope.get("$instance");
      if (instance) {
        queueUpdate(instance, () => {
          if (text.data !== newValue) {
            text.data = newValue;
            if (option) optionsChanged(option, instance);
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
    const render = (scope, target, owner = branch) => this.renderIn(scope, owner, () => this.createElement(node, target));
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
            console.warn(`[Kasper] Duplicate key detected in @each: "${key}". Use a unique key per item.`);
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
        const name = attrs.directives["@name"]?.value ?? "default";
        const slot = restoreScope.get("$slots")?.[name];
        if (slot) {
          if (slot.scope) this.interpreter.scope = slot.scope;
          this.createSiblings(slot, parent);
        }
        return void 0;
      }
      if (node.name === "void") {
        if (!node.self) this.createSiblings(node.children, parent);
        return;
      }
      element = document.createElement(node.name);
      restoreScope.set("$ref", element);
      if (this.registry[node.name]) {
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
        const entry = this.registry[node.name];
        if (entry?.lazy) {
          const branch = this.branch;
          const attached = () => {
            if (!disposed(element) && element.parentNode) return true;
            destroyNode(element);
            return false;
          };
          const mount2 = (cls, nodes, props, owner = branch) => {
            const instance = this.createInstance(cls, element, props);
            if (!attached()) return;
            this.renderComponentInstance(instance, nodes, element, restoreScope, slots, owner);
            attached();
          };
          if (entry.fallback) {
            const template = entry.fallback.template;
            mount2(entry.fallback, this.templateParser.parse(template ?? ""), {}, null);
          }
          if (!disposed(element)) {
            trackEffect(element, subscribe(entry, {
              owner: this,
              report: (error, silent) => {
                if (!disposed(element) && !attached()) return;
                if (branch) branch.failed = true;
                if (!silent) handleError(error, "render", restoreScope.get("$instance"));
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
                  removeNode(element);
                  throw error;
                }
              }
            }));
          }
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
        const write = attributeWriter(element, attr.name.slice(1), instance);
        trackEffect(element, this.scopedEffect(attr, () => {
          const value = this.interpreter.execute(attr.value);
          if (instance) queueUpdate(instance, () => write(value), write);
          else write(value);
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
            `[Kasper] @:${key}="${arg.value}" runs during render. Pass or return a handler. Avoid writing signals you read.`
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
//# sourceMappingURL=data:application/json;charset=utf-8;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoia2FzcGVyLmpzIiwic291cmNlcyI6WyIuLi9zcmMvZXJyb3ItaGFuZGxlci50cyIsIi4uL3NyYy90eXBlcy9jb2Rlcy50cyIsIi4uL3NyYy90eXBlcy9lcnJvci50cyIsIi4uL3NyYy9zaWduYWwudHMiLCIuLi9zcmMvcmVzb3VyY2UudHMiLCIuLi9zcmMvY29tcG9uZW50LnRzIiwiLi4vc3JjL3R5cGVzL2V4cHJlc3Npb25zLnRzIiwiLi4vc3JjL3R5cGVzL3Rva2VuLnRzIiwiLi4vc3JjL2V4cHJlc3Npb24tcGFyc2VyLnRzIiwiLi4vc3JjL2ludGVycG9sYXRpb24udHMiLCIuLi9zcmMvdXRpbHMudHMiLCIuLi9zcmMvc2Nhbm5lci50cyIsIi4uL3NyYy9zY29wZS50cyIsIi4uL3NyYy9pbnRlcnByZXRlci50cyIsIi4uL3NyYy90eXBlcy9ub2Rlcy50cyIsIi4uL3NyYy90ZW1wbGF0ZS1wYXJzZXIudHMiLCIuLi9zcmMvZGlhZ25vc3RpY3MudHMiLCIuLi9zcmMvZG9tLWxpZmVjeWNsZS50cyIsIi4uL3NyYy9yb3V0ZXIudHMiLCIuLi9zcmMvZXZlbnRzLnRzIiwiLi4vc3JjL3NjaGVkdWxlci50cyIsIi4uL3NyYy9jb250cm9scy50cyIsIi4uL3NyYy9hdHRyaWJ1dGVzLnRzIiwiLi4vc3JjL2xhenkudHMiLCIuLi9zcmMvYm91bmRhcnkudHMiLCIuLi9zcmMva2V5ZWQudHMiLCIuLi9zcmMvdGVtcGxhdGUtYmluZGluZ3MudHMiLCIuLi9zcmMvdHJhbnNwaWxlci50cyIsIi4uL3NyYy9rYXNwZXIudHMiLCIuLi9zcmMvZWxlbWVudHMudHMiXSwic291cmNlc0NvbnRlbnQiOlsiLy8vIDxyZWZlcmVuY2UgbGliPVwiZXMyMDIxLndlYWtyZWZcIiAvPlxuXG5leHBvcnQgdHlwZSBFcnJvclBoYXNlID0gJ3JlbmRlcicgfCAnd2F0Y2hlcicgfCAnZXZlbnQnO1xuXG5leHBvcnQgdHlwZSBFcnJvckhhbmRsZXJGbiA9IChcbiAgZXJyb3I6IEVycm9yLFxuICBjb250ZXh0OiB7IGNvbXBvbmVudD86IGFueTsgcGhhc2U6IEVycm9yUGhhc2UgfVxuKSA9PiB2b2lkO1xuXG5sZXQgZ2xvYmFsSGFuZGxlcjogRXJyb3JIYW5kbGVyRm4gfCBudWxsID0gbnVsbDtcblxuZXhwb3J0IGZ1bmN0aW9uIHNldEVycm9ySGFuZGxlcihoYW5kbGVyOiBFcnJvckhhbmRsZXJGbiB8IHVuZGVmaW5lZCk6IHZvaWQge1xuICBnbG9iYWxIYW5kbGVyID0gaGFuZGxlciA/PyBudWxsO1xufVxuXG4vLyBUaHJvd24gdmFsdWVzIG1heSBsYWNrIGEgcHJvdG90eXBlIG9yIHRocm93IGR1cmluZyBjb252ZXJzaW9uLlxuZnVuY3Rpb24gbm9ybWFsaXplKGVycm9yOiB1bmtub3duKSB7XG4gIHRyeSB7IHJldHVybiBlcnJvciBpbnN0YW5jZW9mIEVycm9yID8gZXJyb3IgOiBuZXcgRXJyb3IoU3RyaW5nKGVycm9yKSk7IH1cbiAgY2F0Y2ggeyByZXR1cm4gbmV3IEVycm9yKFwiVW5rbm93biBlcnJvclwiKTsgfVxufVxuXG50eXBlIFJlcG9ydCA9IChlcnJvcjogdW5rbm93bikgPT4gdm9pZDtcbmNvbnN0IGhhbmRsZXJzID0gLyogQF9fUFVSRV9fICovIG5ldyBXZWFrTWFwPG9iamVjdCwgV2Vha01hcDxXZWFrUmVmPG9iamVjdD4sIFJlcG9ydD4+KCk7XG5cbi8vIEEgcGVuZGluZyBwcm9taXNlIGNhbiBvdXRsaXZlIGFuIGVudGlyZSBhcHAuIEtlZXAgdGhlIHJlcG9ydGVyIGFsaXZlIG9ubHlcbi8vIHdoaWxlIGJvdGggaXRzIG93bmVyIGFuZCB0aGlzIHBhcnRpY3VsYXIgcHJvbWlzZSByZWFjdGlvbiBhcmUgcmVhY2hhYmxlLlxuZnVuY3Rpb24gcmVqZWN0KHJlZjogV2Vha1JlZjxvYmplY3Q+LCBlcnJvcjogdW5rbm93bikge1xuICBjb25zdCBvd25lciA9IHJlZi5kZXJlZigpO1xuICBpZiAob3duZXIpIGhhbmRsZXJzLmdldChvd25lcik/LmdldChyZWYpPy4oZXJyb3IpO1xufVxuXG4vLyBLZWVwIGF3YWl0IGluIGl0cyBvd24gZnJhbWUgc28gYSBzdXNwZW5kZWQgY29udGludWF0aW9uIGNhbm5vdCByZXRhaW4gdGhlXG4vLyBvd25lci4gTmF0aXZlIGFzc2ltaWxhdGlvbiBhbHNvIGhhbmRsZXMgdGhlbmFibGVzIHdpdGhvdXQgcmVhZGluZyB0aGVuIHR3aWNlLlxuYXN5bmMgZnVuY3Rpb24gc2V0dGxlKHJlc3VsdDogdW5rbm93biwgcmVwb3J0OiBSZXBvcnQpIHtcbiAgdHJ5IHsgYXdhaXQgcmVzdWx0OyB9IGNhdGNoIChlcnJvcikgeyByZXBvcnQoZXJyb3IpOyB9XG59XG5cbmZ1bmN0aW9uIHJlbmRlckZhaWx1cmUob3duZXI6IG9iamVjdCB8IHVuZGVmaW5lZCwgZXJyb3I6IHVua25vd24pIHtcbiAgaGFuZGxlRXJyb3IoZXJyb3IsIFwicmVuZGVyXCIsIG93bmVyKTtcbn1cblxuZXhwb3J0IGZ1bmN0aW9uIG9ic2VydmVSZXN1bHQocmVzdWx0OiB1bmtub3duLCBvd25lcj86IG9iamVjdCwgcmVwb3J0PzogUmVwb3J0KSB7XG4gIGlmICghcmVzdWx0IHx8ICh0eXBlb2YgcmVzdWx0ICE9PSBcIm9iamVjdFwiICYmIHR5cGVvZiByZXN1bHQgIT09IFwiZnVuY3Rpb25cIikpIHJldHVybjtcbiAgLy8gQXZvaWQgc2NoZWR1bGluZyB3b3JrIGZvciBzeW5jaHJvbm91cyBvYmplY3QgcmVzdWx0cy4gRm9yIGEgY3VzdG9tXG4gIC8vIHRoZW5hYmxlLCByZWFkIHRoZSBtZXRob2Qgb25jZSBhbmQga2VlcCBvbmx5IGl0cyBhZG9wdGVkIHByb21pc2UuXG4gIHRyeSB7XG4gICAgaWYgKCEocmVzdWx0IGluc3RhbmNlb2YgUHJvbWlzZSkpIHtcbiAgICAgIGNvbnN0IHRoZW4gPSAocmVzdWx0IGFzIFByb21pc2VMaWtlPHVua25vd24+KS50aGVuO1xuICAgICAgaWYgKHR5cGVvZiB0aGVuICE9PSBcImZ1bmN0aW9uXCIpIHJldHVybjtcbiAgICAgIHJlc3VsdCA9IFByb21pc2UucmVzb2x2ZSh7IHRoZW46IEZ1bmN0aW9uLnByb3RvdHlwZS5iaW5kLmNhbGwodGhlbiwgcmVzdWx0KSB9KTtcbiAgICB9XG4gIH0gY2F0Y2ggKGVycm9yKSB7XG4gICAgcmVzdWx0ID0gUHJvbWlzZS5yZWplY3QoZXJyb3IpO1xuICB9XG4gIHJlcG9ydCA/Pz0gcmVuZGVyRmFpbHVyZS5iaW5kKG51bGwsIG93bmVyKTtcbiAgaWYgKG93bmVyICYmIHR5cGVvZiBXZWFrUmVmICE9PSBcInVuZGVmaW5lZFwiKSB7XG4gICAgbGV0IHBlbmRpbmcgPSBoYW5kbGVycy5nZXQob3duZXIpO1xuICAgIGlmICghcGVuZGluZykgaGFuZGxlcnMuc2V0KG93bmVyLCBwZW5kaW5nID0gbmV3IFdlYWtNYXAoKSk7XG4gICAgY29uc3QgcmVmID0gbmV3IFdlYWtSZWYob3duZXIpO1xuICAgIHBlbmRpbmcuc2V0KHJlZiwgcmVwb3J0KTtcbiAgICAvLyBBIGNsb3N1cmUgaGVyZSBjYW4gY2FwdHVyZSBvd25lciBhZnRlciBtaW5pZmllciBpbmxpbmluZy5cbiAgICByZXBvcnQgPSByZWplY3QuYmluZChudWxsLCByZWYpO1xuICB9XG4gIHZvaWQgc2V0dGxlKHJlc3VsdCwgcmVwb3J0KTtcbn1cblxuZXhwb3J0IGZ1bmN0aW9uIGhhbmRsZUVycm9yKGVycm9yOiB1bmtub3duLCBwaGFzZTogRXJyb3JQaGFzZSwgY29tcG9uZW50PzogYW55KTogdm9pZCB7XG4gIGNvbnN0IGVyciA9IG5vcm1hbGl6ZShlcnJvcik7XG4gIGNvbnN0IGxvZyA9ICgpID0+IHtcbiAgICB0cnkgeyBjb25zb2xlLmVycm9yKGBbS2FzcGVyXSBFcnJvciBkdXJpbmcgJHtwaGFzZX06YCwgZXJyKTsgfVxuICAgIGNhdGNoIHsgLyogYSBicm9rZW4gbG9nZ2VyIG11c3Qgbm90IGludGVycnVwdCBvdGhlciBhcHBsaWNhdGlvbnMgKi8gfVxuICB9O1xuICBjb25zdCBmYWxsYmFjayA9ICgpID0+IHtcbiAgICB0cnkge1xuICAgICAgY29uc3QgaGFuZGxlciA9IGNvbXBvbmVudD8udHJhbnNwaWxlcj8ub25FcnJvciA/PyBnbG9iYWxIYW5kbGVyO1xuICAgICAgaWYgKGhhbmRsZXIpIHJldHVybiBvYnNlcnZlUmVzdWx0KGhhbmRsZXIoZXJyLCB7IGNvbXBvbmVudDogY29tcG9uZW50LCBwaGFzZTogcGhhc2UgfSksIGNvbXBvbmVudCwgbG9nKTtcbiAgICB9IGNhdGNoIHsgLyogbG9nIHRoZSBvcmlnaW5hbCBmYWlsdXJlICovIH1cbiAgICBsb2coKTtcbiAgfTtcbiAgdHJ5IHtcbiAgICBjb25zdCBsb2NhbCA9IGNvbXBvbmVudD8ub25FcnJvcjtcbiAgICBpZiAodHlwZW9mIGxvY2FsID09PSBcImZ1bmN0aW9uXCIpIHJldHVybiBvYnNlcnZlUmVzdWx0KFJlZmxlY3QuYXBwbHkobG9jYWwsIGNvbXBvbmVudCwgW2VyciwgcGhhc2VdKSwgY29tcG9uZW50LCBmYWxsYmFjayk7XG4gIH0gY2F0Y2ggeyAvKiB0cnkgdGhlIGFwcGxpY2F0aW9uIGhhbmRsZXIgKi8gfVxuICBmYWxsYmFjaygpO1xufVxuIiwiLy8gQm9vdHN0cmFwXG5leHBvcnQgY29uc3QgUk9PVF9FTEVNRU5UX05PVF9GT1VORCA9IFwiSzAwMS0xXCI7XG5leHBvcnQgY29uc3QgRU5UUllfQ09NUE9ORU5UX05PVF9GT1VORCA9IFwiSzAwMS0yXCI7XG5cbi8vIFNjYW5uZXJcbmV4cG9ydCBjb25zdCBVTlRFUk1JTkFURURfQ09NTUVOVCA9IFwiSzAwMi0xXCI7XG5leHBvcnQgY29uc3QgVU5URVJNSU5BVEVEX1NUUklORyA9IFwiSzAwMi0yXCI7XG5leHBvcnQgY29uc3QgVU5FWFBFQ1RFRF9DSEFSQUNURVIgPSBcIkswMDItM1wiO1xuXG4vLyBUZW1wbGF0ZSBQYXJzZXJcbmV4cG9ydCBjb25zdCBVTkVYUEVDVEVEX0VPRiA9IFwiSzAwMy0xXCI7XG5leHBvcnQgY29uc3QgVU5FWFBFQ1RFRF9DTE9TSU5HX1RBRyA9IFwiSzAwMy0yXCI7XG5leHBvcnQgY29uc3QgRVhQRUNURURfVEFHX05BTUUgPSBcIkswMDMtM1wiO1xuZXhwb3J0IGNvbnN0IEVYUEVDVEVEX0NMT1NJTkdfQlJBQ0tFVCA9IFwiSzAwMy00XCI7XG5leHBvcnQgY29uc3QgRVhQRUNURURfQ0xPU0lOR19UQUcgPSBcIkswMDMtNVwiO1xuZXhwb3J0IGNvbnN0IEJMQU5LX0FUVFJJQlVURV9OQU1FID0gXCJLMDAzLTZcIjtcbmV4cG9ydCBjb25zdCBNSVNQTEFDRURfQ09ORElUSU9OQUwgPSBcIkswMDMtN1wiO1xuZXhwb3J0IGNvbnN0IERVUExJQ0FURV9JRiA9IFwiSzAwMy04XCI7XG5leHBvcnQgY29uc3QgTVVMVElQTEVfU1RSVUNUVVJBTF9ESVJFQ1RJVkVTID0gXCJLMDAzLTlcIjtcblxuLy8gRXhwcmVzc2lvbiBQYXJzZXJcbmV4cG9ydCBjb25zdCBVTkVYUEVDVEVEX1RPS0VOID0gXCJLMDA0LTFcIjtcbmV4cG9ydCBjb25zdCBJTlZBTElEX0xWQUxVRSA9IFwiSzAwNC0yXCI7XG5leHBvcnQgY29uc3QgRVhQRUNURURfRVhQUkVTU0lPTiA9IFwiSzAwNC0zXCI7XG5leHBvcnQgY29uc3QgSU5WQUxJRF9ESUNUSU9OQVJZX0tFWSA9IFwiSzAwNC00XCI7XG5cbi8vIEludGVycHJldGVyXG5leHBvcnQgY29uc3QgSU5WQUxJRF9QT1NURklYX0xWQUxVRSA9IFwiSzAwNS0xXCI7XG5leHBvcnQgY29uc3QgVU5LTk9XTl9CSU5BUllfT1BFUkFUT1IgPSBcIkswMDUtMlwiO1xuZXhwb3J0IGNvbnN0IElOVkFMSURfUFJFRklYX1JWQUxVRSA9IFwiSzAwNS0zXCI7XG5leHBvcnQgY29uc3QgVU5LTk9XTl9VTkFSWV9PUEVSQVRPUiA9IFwiSzAwNS00XCI7XG5leHBvcnQgY29uc3QgTk9UX0FfRlVOQ1RJT04gPSBcIkswMDUtNVwiO1xuZXhwb3J0IGNvbnN0IE5PVF9BX0NMQVNTID0gXCJLMDA1LTZcIjtcblxuLy8gU2lnbmFsc1xuZXhwb3J0IGNvbnN0IENJUkNVTEFSX0NPTVBVVEVEID0gXCJLMDA2LTFcIjtcblxuLy8gVHJhbnNwaWxlclxuZXhwb3J0IGNvbnN0IFJVTlRJTUVfRVJST1IgPSBcIkswMDctMVwiO1xuZXhwb3J0IGNvbnN0IE1JU1NJTkdfUkVRVUlSRURfQVRUUiA9IFwiSzAwNy0yXCI7XG4iLCJpbXBvcnQgKiBhcyBjb2RlcyBmcm9tIFwiLi9jb2Rlc1wiO1xuXG4vLyBJbnRlcm5hbCBjYWxsIHNpdGVzIGltcG9ydCB0aGUgY29kZXMgZGlyZWN0bHkuIFNpZ25hbC1vbmx5IGNvbnN1bWVycyBjYW5cbi8vIGRyb3AgdGhpcyBwdWJsaWMgbG9va3VwIHRhYmxlIHdoaWxlIHJldGFpbmluZyBpdHMgbGl0ZXJhbCB0eXBlcy5cbmV4cG9ydCBjb25zdCBLRXJyb3JDb2RlID0ge1xuICBST09UX0VMRU1FTlRfTk9UX0ZPVU5EOiBjb2Rlcy5ST09UX0VMRU1FTlRfTk9UX0ZPVU5ELFxuICBFTlRSWV9DT01QT05FTlRfTk9UX0ZPVU5EOiBjb2Rlcy5FTlRSWV9DT01QT05FTlRfTk9UX0ZPVU5ELFxuICBVTlRFUk1JTkFURURfQ09NTUVOVDogY29kZXMuVU5URVJNSU5BVEVEX0NPTU1FTlQsXG4gIFVOVEVSTUlOQVRFRF9TVFJJTkc6IGNvZGVzLlVOVEVSTUlOQVRFRF9TVFJJTkcsXG4gIFVORVhQRUNURURfQ0hBUkFDVEVSOiBjb2Rlcy5VTkVYUEVDVEVEX0NIQVJBQ1RFUixcbiAgVU5FWFBFQ1RFRF9FT0Y6IGNvZGVzLlVORVhQRUNURURfRU9GLFxuICBVTkVYUEVDVEVEX0NMT1NJTkdfVEFHOiBjb2Rlcy5VTkVYUEVDVEVEX0NMT1NJTkdfVEFHLFxuICBFWFBFQ1RFRF9UQUdfTkFNRTogY29kZXMuRVhQRUNURURfVEFHX05BTUUsXG4gIEVYUEVDVEVEX0NMT1NJTkdfQlJBQ0tFVDogY29kZXMuRVhQRUNURURfQ0xPU0lOR19CUkFDS0VULFxuICBFWFBFQ1RFRF9DTE9TSU5HX1RBRzogY29kZXMuRVhQRUNURURfQ0xPU0lOR19UQUcsXG4gIEJMQU5LX0FUVFJJQlVURV9OQU1FOiBjb2Rlcy5CTEFOS19BVFRSSUJVVEVfTkFNRSxcbiAgTUlTUExBQ0VEX0NPTkRJVElPTkFMOiBjb2Rlcy5NSVNQTEFDRURfQ09ORElUSU9OQUwsXG4gIERVUExJQ0FURV9JRjogY29kZXMuRFVQTElDQVRFX0lGLFxuICBNVUxUSVBMRV9TVFJVQ1RVUkFMX0RJUkVDVElWRVM6IGNvZGVzLk1VTFRJUExFX1NUUlVDVFVSQUxfRElSRUNUSVZFUyxcbiAgVU5FWFBFQ1RFRF9UT0tFTjogY29kZXMuVU5FWFBFQ1RFRF9UT0tFTixcbiAgSU5WQUxJRF9MVkFMVUU6IGNvZGVzLklOVkFMSURfTFZBTFVFLFxuICBFWFBFQ1RFRF9FWFBSRVNTSU9OOiBjb2Rlcy5FWFBFQ1RFRF9FWFBSRVNTSU9OLFxuICBJTlZBTElEX0RJQ1RJT05BUllfS0VZOiBjb2Rlcy5JTlZBTElEX0RJQ1RJT05BUllfS0VZLFxuICBJTlZBTElEX1BPU1RGSVhfTFZBTFVFOiBjb2Rlcy5JTlZBTElEX1BPU1RGSVhfTFZBTFVFLFxuICBVTktOT1dOX0JJTkFSWV9PUEVSQVRPUjogY29kZXMuVU5LTk9XTl9CSU5BUllfT1BFUkFUT1IsXG4gIElOVkFMSURfUFJFRklYX1JWQUxVRTogY29kZXMuSU5WQUxJRF9QUkVGSVhfUlZBTFVFLFxuICBVTktOT1dOX1VOQVJZX09QRVJBVE9SOiBjb2Rlcy5VTktOT1dOX1VOQVJZX09QRVJBVE9SLFxuICBOT1RfQV9GVU5DVElPTjogY29kZXMuTk9UX0FfRlVOQ1RJT04sXG4gIE5PVF9BX0NMQVNTOiBjb2Rlcy5OT1RfQV9DTEFTUyxcbiAgQ0lSQ1VMQVJfQ09NUFVURUQ6IGNvZGVzLkNJUkNVTEFSX0NPTVBVVEVELFxuICBSVU5USU1FX0VSUk9SOiBjb2Rlcy5SVU5USU1FX0VSUk9SLFxuICBNSVNTSU5HX1JFUVVJUkVEX0FUVFI6IGNvZGVzLk1JU1NJTkdfUkVRVUlSRURfQVRUUixcbn0gYXMgY29uc3Qgc2F0aXNmaWVzIHR5cGVvZiBjb2RlcztcblxuZXhwb3J0IHR5cGUgS0Vycm9yQ29kZVR5cGUgPSAodHlwZW9mIEtFcnJvckNvZGUpW2tleW9mIHR5cGVvZiBLRXJyb3JDb2RlXTtcblxuZXhwb3J0IGNvbnN0IEVycm9yVGVtcGxhdGVzOiBSZWNvcmQ8S0Vycm9yQ29kZVR5cGUsIChhcmdzOiBhbnkpID0+IHN0cmluZz4gPSB7XG4gIFwiSzAwMS0xXCI6IChhKSA9PiBgUm9vdCBlbGVtZW50IG5vdCBmb3VuZDogJHthLnJvb3R9YCxcbiAgXCJLMDAxLTJcIjogKGEpID0+IGBFbnRyeSBjb21wb25lbnQgPCR7YS50YWd9PiBub3QgZm91bmQgaW4gcmVnaXN0cnkuYCxcbiAgXG4gIFwiSzAwMi0xXCI6ICgpID0+ICdVbnRlcm1pbmF0ZWQgY29tbWVudC4gRXhwZWN0ZWQgXCIqL1wiJyxcbiAgXCJLMDAyLTJcIjogKGEpID0+IGBVbnRlcm1pbmF0ZWQgc3RyaW5nLiBFeHBlY3RlZCAke2EucXVvdGV9YCxcbiAgXCJLMDAyLTNcIjogKGEpID0+IGBVbmV4cGVjdGVkIGNoYXJhY3RlciAnJHthLmNoYXJ9J2AsXG5cbiAgXCJLMDAzLTFcIjogKGEpID0+IGBVbmV4cGVjdGVkIGVuZCBvZiBmaWxlLiAke2EuZW9mRXJyb3J9YCxcbiAgXCJLMDAzLTJcIjogKCkgPT4gXCJVbmV4cGVjdGVkIGNsb3NpbmcgdGFnXCIsXG4gIFwiSzAwMy0zXCI6ICgpID0+IFwiRXhwZWN0ZWQgYSB0YWcgbmFtZVwiLFxuICBcIkswMDMtNFwiOiAoKSA9PiBcIkV4cGVjdGVkIGNsb3NpbmcgdGFnID5cIixcbiAgXCJLMDAzLTVcIjogKGEpID0+IGBFeHBlY3RlZCA8LyR7YS5uYW1lfT5gLFxuICBcIkswMDMtNlwiOiAoKSA9PiBcIkJsYW5rIGF0dHJpYnV0ZSBuYW1lXCIsXG4gIFwiSzAwMy03XCI6IChhKSA9PiBgQCR7YS5uYW1lfSBtdXN0IGJlIHByZWNlZGVkIGJ5IGFuIEBpZiBvciBAZWxzZWlmIGJsb2NrLmAsXG4gIFwiSzAwMy04XCI6ICgpID0+IFwiVXNlIG9ubHkgb25lIG9mIEBpZiwgQGVsc2VpZiBvciBAZWxzZSBwZXIgZWxlbWVudC5cIixcbiAgXCJLMDAzLTlcIjogKCkgPT4gXCJNdWx0aXBsZSBzdHJ1Y3R1cmFsIGRpcmVjdGl2ZXMuIE5lc3QgQGlmIGFuZCBAZWFjaCB1c2luZyA8dm9pZD4uXCIsXG5cbiAgXCJLMDA0LTFcIjogKGEpID0+IGAke2EubWVzc2FnZX0sIHVuZXhwZWN0ZWQgdG9rZW4gXCIke2EudG9rZW59XCJgLFxuICBcIkswMDQtMlwiOiAoKSA9PiBcIkludmFsaWQgYXNzaWdubWVudCB0YXJnZXQuXCIsXG4gIFwiSzAwNC0zXCI6IChhKSA9PiBgRXhwZWN0ZWQgZXhwcmVzc2lvbiwgdW5leHBlY3RlZCB0b2tlbiBcIiR7YS50b2tlbn1cImAsXG4gIFwiSzAwNC00XCI6IChhKSA9PiBgRXhwZWN0ZWQgYSBzdHJpbmcsIG51bWJlciBvciBpZGVudGlmaWVyIGFzIGtleSwgdW5leHBlY3RlZCB0b2tlbiAke2EudG9rZW59YCxcblxuICBcIkswMDUtMVwiOiAoYSkgPT4gYEludmFsaWQgcG9zdGZpeCB0YXJnZXQ6ICR7YS5lbnRpdHl9YCxcbiAgXCJLMDA1LTJcIjogKGEpID0+IGBVbmtub3duIGJpbmFyeSBvcGVyYXRvciAke2Eub3BlcmF0b3J9YCxcbiAgXCJLMDA1LTNcIjogKGEpID0+IGBJbnZhbGlkIHByZWZpeCB0YXJnZXQ6ICR7YS5yaWdodH1gLFxuICBcIkswMDUtNFwiOiAoYSkgPT4gYFVua25vd24gdW5hcnkgb3BlcmF0b3IgJHthLm9wZXJhdG9yfWAsXG4gIFwiSzAwNS01XCI6IChhKSA9PiBgJHthLmNhbGxlZX0gaXMgbm90IGEgZnVuY3Rpb25gLFxuICBcIkswMDUtNlwiOiAoYSkgPT4gYCcke2EuY2xhenp9JyBpcyBub3QgYSBjb25zdHJ1Y3Rvci5gLFxuXG4gIFwiSzAwNi0xXCI6ICgpID0+IFwiQ2lyY3VsYXIgZGVwZW5kZW5jeSBkZXRlY3RlZCBpbiBjb21wdXRlZCBzaWduYWxcIixcblxuICBcIkswMDctMVwiOiAoYSkgPT4gYS5tZXNzYWdlLFxuICBcIkswMDctMlwiOiAoYSkgPT4gYS5tZXNzYWdlLFxufTtcblxuZnVuY3Rpb24gY29kZVNuaXBwZXQoc291cmNlOiBzdHJpbmcsIGxpbmU6IG51bWJlciwgY29sOiBudW1iZXIsIGNvbnRleHQgPSAyKTogc3RyaW5nIHtcbiAgY29uc3QgbGluZXMgPSBzb3VyY2Uuc3BsaXQoXCJcXG5cIik7XG4gIGNvbnN0IGVycm9yTGluZSA9IGxpbmUgLSAxO1xuICBjb25zdCBzdGFydCA9IE1hdGgubWF4KDAsIGVycm9yTGluZSAtIGNvbnRleHQpO1xuICBjb25zdCBlbmQgPSBNYXRoLm1pbihsaW5lcy5sZW5ndGggLSAxLCBlcnJvckxpbmUgKyBjb250ZXh0KTtcblxuICBsZXQgcmVzdWx0ID0gXCJcIjtcbiAgZm9yIChsZXQgaSA9IHN0YXJ0OyBpIDw9IGVuZDsgaSsrKSB7XG4gICAgcmVzdWx0ICs9IGBcXG4gICR7aSA9PT0gZXJyb3JMaW5lID8gXCI+XCIgOiBcIiBcIn0gfCAke2xpbmVzW2ldfWA7XG4gICAgaWYgKGkgPT09IGVycm9yTGluZSAmJiBjb2wgPiAwKSByZXN1bHQgKz0gXCJcXG5cIiArIFwiIFwiLnJlcGVhdCg1ICsgY29sKSArIFwiXlwiO1xuICB9XG4gIHJldHVybiByZXN1bHQ7XG59XG5cbmV4cG9ydCBpbnRlcmZhY2UgS2FzcGVyRXJyb3JPcHRpb25zIHtcbiAgbGluZT86IG51bWJlcjtcbiAgY29sPzogbnVtYmVyO1xuICB0YWc/OiBzdHJpbmc7XG4gIHNvdXJjZT86IHN0cmluZztcbn1cblxuZXhwb3J0IGludGVyZmFjZSBLYXNwZXJEaWFnbm9zdGljIHtcbiAgY29kZTogS0Vycm9yQ29kZVR5cGU7XG4gIG1lc3NhZ2U6IHN0cmluZztcbiAgZmlsZT86IHN0cmluZztcbiAgbGluZT86IG51bWJlcjtcbiAgY29sdW1uPzogbnVtYmVyO1xuICBjb21wb25lbnQ/OiBzdHJpbmc7XG4gIHRhZz86IHN0cmluZztcbiAgZGlyZWN0aXZlPzogc3RyaW5nO1xuICBoaW50Pzogc3RyaW5nO1xufVxuXG5leHBvcnQgY2xhc3MgS2FzcGVyRXJyb3IgZXh0ZW5kcyBFcnJvciB7XG4gIHB1YmxpYyBsaW5lPzogbnVtYmVyO1xuICBwdWJsaWMgY29sPzogbnVtYmVyO1xuICBwdWJsaWMgdGFnTmFtZT86IHN0cmluZztcbiAgcHVibGljIGZpbGU/OiBzdHJpbmc7XG4gIHB1YmxpYyBjb21wb25lbnQ/OiBzdHJpbmc7XG4gIHB1YmxpYyBkaXJlY3RpdmU/OiBzdHJpbmc7XG4gIHB1YmxpYyBoaW50Pzogc3RyaW5nO1xuICBwdWJsaWMgY2F1c2U/OiB1bmtub3duO1xuXG4gIGNvbnN0cnVjdG9yKFxuICAgIHB1YmxpYyBjb2RlOiBLRXJyb3JDb2RlVHlwZSxcbiAgICBwdWJsaWMgYXJnczogYW55ID0ge30sXG4gICAgb3B0aW9uczogS2FzcGVyRXJyb3JPcHRpb25zID0ge31cbiAgKSB7XG4gICAgY29uc3QgeyBsaW5lLCBjb2wsIHRhZywgc291cmNlIH0gPSBvcHRpb25zO1xuXG4gICAgY29uc3QgaXNEZXYgPVxuICAgICAgdHlwZW9mIHByb2Nlc3MgIT09IFwidW5kZWZpbmVkXCJcbiAgICAgICAgPyBwcm9jZXNzLmVudi5OT0RFX0VOViAhPT0gXCJwcm9kdWN0aW9uXCJcbiAgICAgICAgOiAoaW1wb3J0Lm1ldGEgYXMgYW55KS5lbnY/Lk1PREUgIT09IFwicHJvZHVjdGlvblwiO1xuXG4gICAgY29uc3QgdGVtcGxhdGUgPSBFcnJvclRlbXBsYXRlc1tjb2RlXTtcbiAgICBjb25zdCBtZXNzYWdlID0gdGVtcGxhdGVcbiAgICAgID8gdGVtcGxhdGUoYXJncylcbiAgICAgIDogKHR5cGVvZiBhcmdzID09PSAnc3RyaW5nJyA/IGFyZ3MgOiBcIlVua25vd24gZXJyb3JcIik7XG5cbiAgICBjb25zdCB0YWdJbmZvID0gdGFnID8gYFxcbiAgYXQgPCR7dGFnfT5gIDogXCJcIjtcbiAgICBjb25zdCBzbmlwcGV0ID0gbGluZSAhPT0gdW5kZWZpbmVkICYmIHNvdXJjZSA/IGNvZGVTbmlwcGV0KHNvdXJjZSwgbGluZSwgY29sID8/IDApIDogXCJcIjtcbiAgICBjb25zdCBsaW5rID0gaXNEZXZcbiAgICAgID8gYFxcblxcblNlZTogaHR0cHM6Ly9rYXNwZXJqcy50b3AvcmVmZXJlbmNlL2Vycm9ycyMke2NvZGUudG9Mb3dlckNhc2UoKS5yZXBsYWNlKFwiLlwiLCBcIlwiKX1cXG5gXG4gICAgICA6IFwiXCI7XG5cbiAgICBzdXBlcihgWyR7Y29kZX1dICR7bWVzc2FnZX0ke3RhZ0luZm99JHtzbmlwcGV0fSR7bGlua31gKTtcbiAgICB0aGlzLm5hbWUgPSBcIkthc3BlckVycm9yXCI7XG4gICAgdGhpcy5saW5lID0gbGluZTtcbiAgICB0aGlzLmNvbCA9IGNvbDtcbiAgICB0aGlzLnRhZ05hbWUgPSB0YWc7XG4gIH1cblxuICBwdWJsaWMgdG9KU09OKCk6IEthc3BlckRpYWdub3N0aWMge1xuICAgIGNvbnN0IHsgY29kZSwgbWVzc2FnZSwgZmlsZSwgbGluZSwgY29sLCBjb21wb25lbnQsIHRhZ05hbWUsIGRpcmVjdGl2ZSwgaGludCB9ID0gdGhpcztcbiAgICAvLyBEbyBub3Qgc2VyaWFsaXplIHVzZXIgYXJndW1lbnRzLCBET00gb2JqZWN0cyBvciBjaXJjdWxhciBlcnJvciBjYXVzZXMuXG4gICAgcmV0dXJuIHsgY29kZTogY29kZSwgbWVzc2FnZTogbWVzc2FnZSwgZmlsZTogZmlsZSwgbGluZTogbGluZSwgY29sdW1uOiBjb2wsXG4gICAgICBjb21wb25lbnQ6IGNvbXBvbmVudCwgdGFnOiB0YWdOYW1lLCBkaXJlY3RpdmU6IGRpcmVjdGl2ZSwgaGludDogaGludCB9O1xuICB9XG5cbiAgcHVibGljIHdpdGhUYWcodGFnTmFtZTogc3RyaW5nKTogdGhpcyB7XG4gICAgaWYgKCF0aGlzLnRhZ05hbWUpIHtcbiAgICAgIHRoaXMudGFnTmFtZSA9IHRhZ05hbWU7XG4gICAgICB0aGlzLm1lc3NhZ2UgKz0gYFxcbiAgYXQgPCR7dGFnTmFtZX0+YDtcbiAgICB9XG4gICAgcmV0dXJuIHRoaXM7XG4gIH1cbn1cbiIsImltcG9ydCAqIGFzIEtFcnJvckNvZGUgZnJvbSBcIi4vdHlwZXMvY29kZXNcIjtcbmltcG9ydCB7IEthc3BlckVycm9yIH0gZnJvbSBcIi4vdHlwZXMvZXJyb3JcIjtcbmltcG9ydCB7IG9ic2VydmVSZXN1bHQsIGhhbmRsZUVycm9yIH0gZnJvbSBcIi4vZXJyb3ItaGFuZGxlclwiO1xuXG50eXBlIExpc3RlbmVyID0gKCkgPT4gdm9pZDtcbnR5cGUgU3Vic2NyaWJlciA9IExpc3RlbmVyICYgeyBkZXJpdmVkPzogQ29tcHV0ZWRTaWduYWw8YW55PjsgY2F1c2U/OiBXcml0ZSB8IG51bGw7IGN1cnNvcj86IG51bWJlciB9O1xuXG5pbnRlcmZhY2UgT2JzZXJ2ZXIge1xuICBmbjogU3Vic2NyaWJlcjtcbiAgZGVwczogU2lnbmFsPGFueT5bXTtcbiAgc3RvcHBlZDogYm9vbGVhbjtcbn1cbmxldCBhY3RpdmVFZmZlY3Q6IE9ic2VydmVyIHwgdW5kZWZpbmVkO1xuXG5mdW5jdGlvbiB0cmltKG9ic2VydmVyOiBPYnNlcnZlciwgbGVuZ3RoOiBudW1iZXIpIHtcbiAgd2hpbGUgKG9ic2VydmVyLmRlcHMubGVuZ3RoID4gbGVuZ3RoKSBvYnNlcnZlci5kZXBzLnBvcCgpIS51bnN1YnNjcmliZShvYnNlcnZlci5mbik7XG59XG5cbmV4cG9ydCBmdW5jdGlvbiB1bnRyYWNrZWQ8VD4oZm46ICgpID0+IFQpOiBUIHtcbiAgY29uc3QgcGFyZW50ID0gYWN0aXZlRWZmZWN0O1xuICBhY3RpdmVFZmZlY3QgPSB1bmRlZmluZWQ7XG4gIHRyeSB7IHJldHVybiBmbigpOyB9IGZpbmFsbHkgeyBhY3RpdmVFZmZlY3QgPSBwYXJlbnQ7IH1cbn1cblxubGV0IGJhdGNoaW5nID0gZmFsc2U7XG5sZXQgZmx1c2hpbmcgPSBmYWxzZTtcbmNvbnN0IGNvbXB1dGVkUXVldWU6IENvbXB1dGVkU2lnbmFsPGFueT5bXSA9IFtdO1xubGV0IGdlbmVyYXRpb24gPSAxO1xubGV0IG1hcmtJbmRleCA9IDA7XG5sZXQgc2V0dGxpbmcgPSBmYWxzZTtcbmxldCBuZXN0aW5nID0gMDtcbmxldCBsaW1pdDogRXJyb3IgfCB1bmRlZmluZWQ7XG5sZXQgc2V0dGxlbWVudCA9IDA7XG4vLyBEaXJlY3QgcmVhZHMgY2FuIHRocm93IGltbWVkaWF0ZWx5LiBTdXJmYWNlIHRoZSBmaXJzdCBxdWV1ZWQgZmFpbHVyZSBhZnRlclxuLy8gYWxsIG90aGVyIHN1YnNjcmliZXJzIGhhdmUgaGFkIGEgY2hhbmNlIHRvIHJ1bi5cbmxldCBmYWlsdXJlOiB7IGVycm9yOiB1bmtub3duIH0gfCB1bmRlZmluZWQ7XG5jb25zdCBlZmZlY3RzOiBTdWJzY3JpYmVyW10gPSBbXTtcbmNvbnN0IG5vdGlmaWNhdGlvbnM6IExpc3RlbmVyW10gPSBbXTtcbi8vIFB1cmUgY29tcHV0ZWQgcHJvcGFnYXRpb24gcGFzc2VzIHRoZSBpbmNvbWluZyBsaW5rIHRocm91Z2ggdW5jaGFuZ2VkLlxuLy8gQ291bnQgZWFjaCBkZXN0aW5hdGlvbiBvbmNlIHBlciBydW4sIGtlZXBpbmcgaW5kaXZpZHVhbCBub3RpZmljYXRpb25zIGRpc3RpbmN0LlxudHlwZSBXcml0ZSA9IHsgdGFyZ2V0OiBTaWduYWw8YW55PjsgcGFyZW50OiBXcml0ZSB8IG51bGw7IHJlcGxheXM/OiBudW1iZXIgfTtcbmxldCBjYXVzZTogV3JpdGUgfCBudWxsID0gbnVsbDtcbmxldCBkZXN0aW5hdGlvbnM6IChXcml0ZSAmIHsgb3RoZXJzPzogU2V0PFNpZ25hbDxhbnk+PiB9KSB8IHVuZGVmaW5lZDtcbmxldCBydW5zOiBNYXA8U2lnbmFsPGFueT4sIG51bWJlcj4gfCB1bmRlZmluZWQ7XG5sZXQgd2F0Y2hlcjogV2F0Y2hlcjxhbnk+IHwgdW5kZWZpbmVkO1xubGV0IGJsb2NrZWQ6IE1hcDxXYXRjaGVyPGFueT4sIFdyaXRlPiB8IHVuZGVmaW5lZDtcblxuZnVuY3Rpb24gZmlyc3RXcml0ZSh0YXJnZXQ6IFNpZ25hbDxhbnk+LCBsaW5rOiBXcml0ZSB8IG51bGwpIHtcbiAgbGV0IGZpcnN0OiBXcml0ZSB8IHVuZGVmaW5lZDtcbiAgZm9yICg7IGxpbms7IGxpbmsgPSBsaW5rLnBhcmVudCkgaWYgKGxpbmsudGFyZ2V0ID09PSB0YXJnZXQpIGZpcnN0ID0gbGluaztcbiAgcmV0dXJuIGZpcnN0O1xufVxuXG5mdW5jdGlvbiB0cmFjZVdyaXRlKHRhcmdldDogU2lnbmFsPGFueT4pIHtcbiAgaWYgKCFmbHVzaGluZyAmJiAhc2V0dGxpbmcpIHJldHVybiBudWxsO1xuICBjb25zdCBsaW5rID0geyB0YXJnZXQ6IHRhcmdldCwgcGFyZW50OiBjYXVzZSB9O1xuICBpZiAoZGVzdGluYXRpb25zPy50YXJnZXQgPT09IHRhcmdldCB8fCBkZXN0aW5hdGlvbnM/Lm90aGVycz8uaGFzKHRhcmdldCkpIHJldHVybiBsaW5rO1xuICBpZiAoY2F1c2UpIHtcbiAgICBydW5zID8/PSBuZXcgTWFwKCk7XG4gICAgY29uc3QgY291bnQgPSBydW5zLmdldCh0YXJnZXQpID8/IDA7XG4gICAgLy8gT25seSBpbnNwZWN0IGFuY2VzdHJ5IGZvciBmcmVxdWVudGx5IHdyaXR0ZW4gc2lnbmFscy4gQ2hhcmdlIHRoZVxuICAgIC8vIG9yaWdpbmFsIHdyaXRlLCBrZWVwaW5nIGluZGVwZW5kZW50IHVwZGF0ZXMgaW4gb25lIGJhdGNoIHNlcGFyYXRlLlxuICAgIGlmIChjb3VudCA+PSAxMDApIHtcbiAgICAgIGNvbnN0IGZpcnN0ID0gZmlyc3RXcml0ZSh0YXJnZXQsIGNhdXNlKTtcbiAgICAgIGlmIChmaXJzdCAmJiAoZmlyc3QucmVwbGF5cyA9IChmaXJzdC5yZXBsYXlzID8/IDApICsgMSkgPj0gMTAwKSB7XG4gICAgICAgIGlmICh3YXRjaGVyKSAoYmxvY2tlZCA/Pz0gbmV3IE1hcCgpKS5zZXQod2F0Y2hlciwgZmlyc3QpO1xuICAgICAgICB0aHJvdyBFcnJvcihcIlJlY3Vyc2l2ZSBzaWduYWwgdXBkYXRlIGxpbWl0IGV4Y2VlZGVkXCIpO1xuICAgICAgfVxuICAgIH1cbiAgICBydW5zLnNldCh0YXJnZXQsIGNvdW50ICsgMSk7XG4gIH1cbiAgaWYgKCFkZXN0aW5hdGlvbnMpIGRlc3RpbmF0aW9ucyA9IGxpbms7XG4gIGVsc2UgKGRlc3RpbmF0aW9ucy5vdGhlcnMgPz89IG5ldyBTZXQoKSkuYWRkKHRhcmdldCk7XG4gIHJldHVybiBsaW5rO1xufVxuXG4vLyBEcmFpbiBvbmx5IGRlcml2ZWQgdmFsdWVzLiBBIHJlYWQgaW5zaWRlIGEgYmF0Y2ggbXVzdCBub3QgcmVsZWFzZSBwZW5kaW5nXG4vLyBlZmZlY3RzIG9yIHdhdGNoZXJzLiBJdGVyYXRpb24gaW5jbHVkZXMgbmV3IHdvcmsgYXBwZW5kZWQgYnkgZWFybGllciBpdGVtcy5cbmZ1bmN0aW9uIHNldHRsZSh0YXJnZXQ/OiBDb21wdXRlZFNpZ25hbDxhbnk+KSB7XG4gIHdoaWxlIChtYXJrSW5kZXggPCBjb21wdXRlZFF1ZXVlLmxlbmd0aCkgY29tcHV0ZWRRdWV1ZVttYXJrSW5kZXgrK10ubWFya0RlcGVuZGVudHMoKTtcbiAgLy8gQW4gZXhwbGljaXQgcmVhZCBpbnNpZGUgYSBiYXRjaCBzaG91bGQgbm90IGV4cG9zZSBpbnRlcm1lZGlhdGUgdmFsdWVzXG4gIC8vIGZyb20gdW5yZWxhdGVkIGJyYW5jaGVzLiBXYWxrIG9ubHkgdGhlIHJlcXVlc3RlZCBpbnB1dHMsIHdpdGhvdXQgcmVjdXJzaW9uLlxuICBsZXQgbmVlZGVkOiBTZXQ8Q29tcHV0ZWRTaWduYWw8YW55Pj4gfCB1bmRlZmluZWQ7XG4gIGlmICh0YXJnZXQpIHtcbiAgICBpZiAodGFyZ2V0Lm1hcmtlZCAhPT0gZ2VuZXJhdGlvbikgcmV0dXJuO1xuICAgIG5lZWRlZCA9IG5ldyBTZXQoW3RhcmdldF0pO1xuICAgIGZvciAoY29uc3Qgbm9kZSBvZiBuZWVkZWQpIHtcbiAgICAgIGZvciAoY29uc3QgaW5wdXQgb2Ygbm9kZS5pbnB1dHMpIHtcbiAgICAgICAgaWYgKGlucHV0IGluc3RhbmNlb2YgQ29tcHV0ZWRTaWduYWwgJiYgaW5wdXQubWFya2VkID09PSBnZW5lcmF0aW9uKSBuZWVkZWQuYWRkKGlucHV0KTtcbiAgICAgIH1cbiAgICB9XG4gIH1cbiAgc2V0dGxpbmcgPSB0cnVlO1xuICBzZXR0bGVtZW50Kys7XG4gIGZvciAoY29uc3QgaXRlbSBvZiBjb21wdXRlZFF1ZXVlKSB7XG4gICAgaWYgKCFpdGVtLmRpcnR5IHx8IChuZWVkZWQgJiYgIW5lZWRlZC5oYXMoaXRlbSkpKSBjb250aW51ZTtcbiAgICB0cnkgeyBpdGVtLnJlZnJlc2goKTsgfSBjYXRjaCAoZXJyb3IpIHtcbiAgICAgIGZhaWx1cmUgPz89IHsgZXJyb3I6IGVycm9yIH07XG4gICAgfVxuICB9XG4gIHNldHRsaW5nID0gZmFsc2U7XG4gIGlmICghdGFyZ2V0KSB7XG4gICAgbWFya0luZGV4ID0gY29tcHV0ZWRRdWV1ZS5sZW5ndGggPSAwO1xuICAgIGdlbmVyYXRpb24rKztcbiAgfVxufVxuXG5mdW5jdGlvbiBmbHVzaCgpIHtcbiAgaWYgKGJhdGNoaW5nIHx8IGZsdXNoaW5nKSByZXR1cm47XG4gIGZsdXNoaW5nID0gdHJ1ZTtcbiAgY29uc3QgcGFyZW50ID0gYWN0aXZlRWZmZWN0O1xuICBhY3RpdmVFZmZlY3QgPSB1bmRlZmluZWQ7XG4gIGxldCBlZmZlY3RJbmRleCA9IDAsIGluZGV4ID0gMDtcbiAgdHJ5IHtcbiAgICB3aGlsZSAoY29tcHV0ZWRRdWV1ZS5sZW5ndGggfHwgZWZmZWN0SW5kZXggPCBlZmZlY3RzLmxlbmd0aCB8fCBpbmRleCA8IG5vdGlmaWNhdGlvbnMubGVuZ3RoKSB7XG4gICAgICBpZiAoY29tcHV0ZWRRdWV1ZS5sZW5ndGgpIHNldHRsZSgpO1xuICAgICAgd2hpbGUgKGVmZmVjdEluZGV4IDwgZWZmZWN0cy5sZW5ndGgpIHtcbiAgICAgICAgY29uc3QgcnVuID0gZWZmZWN0c1tlZmZlY3RJbmRleCsrXTtcbiAgICAgICAgd2F0Y2hlciA9IGRlc3RpbmF0aW9ucyA9IHVuZGVmaW5lZDtcbiAgICAgICAgY2F1c2UgPSBydW4uY2F1c2UhO1xuICAgICAgICBydW4uY2F1c2UgPSB1bmRlZmluZWQ7XG4gICAgICAgIHRyeSB7IHJ1bigpOyB9IGNhdGNoIChlcnJvcikge1xuICAgICAgICAgIGZhaWx1cmUgPz89IHsgZXJyb3I6IGVycm9yIH07XG4gICAgICAgIH1cbiAgICAgICAgaWYgKGNvbXB1dGVkUXVldWUubGVuZ3RoKSBicmVhaztcbiAgICAgIH1cbiAgICAgIGlmICghY29tcHV0ZWRRdWV1ZS5sZW5ndGggJiYgaW5kZXggPCBub3RpZmljYXRpb25zLmxlbmd0aCkge1xuICAgICAgICB0cnkgeyBub3RpZmljYXRpb25zW2luZGV4KytdKCk7IH0gY2F0Y2ggKGVycm9yKSB7IHdhdGNoZXJFcnJvcihlcnJvcik7IH1cbiAgICAgIH1cbiAgICB9XG4gIH0gZmluYWxseSB7XG4gICAgY2F1c2UgPSBudWxsO1xuICAgIHdhdGNoZXIgPSBkZXN0aW5hdGlvbnMgPSBydW5zID0gYmxvY2tlZCA9IHVuZGVmaW5lZDtcbiAgICBlZmZlY3RzLmxlbmd0aCA9IG5vdGlmaWNhdGlvbnMubGVuZ3RoID0gMDtcbiAgICBhY3RpdmVFZmZlY3QgPSBwYXJlbnQ7XG4gICAgZmx1c2hpbmcgPSBmYWxzZTtcbiAgfVxuICBpZiAoZmFpbHVyZSkge1xuICAgIGNvbnN0IHsgZXJyb3IgfSA9IGZhaWx1cmU7XG4gICAgZmFpbHVyZSA9IHVuZGVmaW5lZDtcbiAgICB0aHJvdyBlcnJvcjtcbiAgfVxufVxuXG5mdW5jdGlvbiB3YXRjaGVyRXJyb3IoZXJyb3I6IHVua25vd24pIHtcbiAgaGFuZGxlRXJyb3IoZXJyb3IsIFwid2F0Y2hlclwiKTtcbn1cblxudHlwZSBXYXRjaGVyPFQ+ID0gKG5ld1ZhbHVlOiBULCBvbGRWYWx1ZTogVCkgPT4gdm9pZDtcblxuZXhwb3J0IGludGVyZmFjZSBTaWduYWxPcHRpb25zIHtcbiAgc2lnbmFsPzogQWJvcnRTaWduYWw7XG59XG5cbmV4cG9ydCBjbGFzcyBTaWduYWw8VD4ge1xuICBwcm90ZWN0ZWQgX3ZhbHVlOiBUO1xuICBwcml2YXRlIHN1YnNjcmliZXJzOiBNYXA8U3Vic2NyaWJlciwgbnVtYmVyPiB8IHVuZGVmaW5lZCA9IHVuZGVmaW5lZDtcbiAgcHJpdmF0ZSB3YXRjaGVycz86IFNldDxXYXRjaGVyPFQ+PjtcblxuICBjb25zdHJ1Y3Rvcihpbml0aWFsVmFsdWU6IFQpIHtcbiAgICB0aGlzLl92YWx1ZSA9IGluaXRpYWxWYWx1ZTtcbiAgfVxuXG4gIHByb3RlY3RlZCB0cmFjaygpIHtcbiAgICBjb25zdCBvYnNlcnZlciA9IGFjdGl2ZUVmZmVjdDtcbiAgICBpZiAoIW9ic2VydmVyIHx8IG9ic2VydmVyLnN0b3BwZWQpIHJldHVybjtcbiAgICAvLyBNb3N0IHJ1bnMgcmVhZCB0aGUgc2FtZSBzaWduYWxzIGluIG9yZGVyLiBLZWVwIHRoYXQgcHJlZml4IHN1YnNjcmliZWRcbiAgICAvLyBhbmQgb25seSByZXBsYWNlIHRoZSB0YWlsIHdoZW4gYSBicmFuY2ggY2hhbmdlcy5cbiAgICBjb25zdCBydW4gPSBvYnNlcnZlci5mbjtcbiAgICBpZiAob2JzZXJ2ZXIuZGVwc1tydW4uY3Vyc29yXSAhPT0gdGhpcykge1xuICAgICAgY29uc3QgaW5kZXggPSB0aGlzLnN1YnNjcmliZXJzPy5nZXQocnVuKTtcbiAgICAgIGlmIChpbmRleCAhPT0gdW5kZWZpbmVkICYmIGluZGV4IDwgcnVuLmN1cnNvcikgcmV0dXJuO1xuICAgICAgdHJpbShvYnNlcnZlciwgcnVuLmN1cnNvcik7XG4gICAgICAodGhpcy5zdWJzY3JpYmVycyA/Pz0gbmV3IE1hcCgpKS5zZXQocnVuLCBydW4uY3Vyc29yKTtcbiAgICAgIG9ic2VydmVyLmRlcHMucHVzaCh0aGlzKTtcbiAgICB9XG4gICAgcnVuLmN1cnNvcisrO1xuICB9XG5cbiAgZ2V0IHZhbHVlKCk6IFQge1xuICAgIHRoaXMudHJhY2soKTtcbiAgICByZXR1cm4gdGhpcy5fdmFsdWU7XG4gIH1cblxuICBwcm90ZWN0ZWQgbm90aWZ5KG1hcmtPbmx5ID0gZmFsc2UsIHNvdXJjZSA9IGNhdXNlKSB7XG4gICAgaWYgKCF0aGlzLnN1YnNjcmliZXJzKSByZXR1cm47XG4gICAgZm9yIChjb25zdCBbc3ViLCBpbmRleF0gb2YgdGhpcy5zdWJzY3JpYmVycykge1xuICAgICAgLy8gRHVyaW5nIGV2YWx1YXRpb24gb25seSB0aGUgYWxyZWFkeS1yZWFkIHByZWZpeCBpcyBsaXZlLiBUaGlzIGFsc29cbiAgICAgIC8vIGFwcGxpZXMgd2hlbiBhIG5lc3RlZCBvYnNlcnZlciBpcyBydW5uaW5nIG9uIGJlaGFsZiBvZiBpdHMgcGFyZW50LlxuICAgICAgaWYgKGluZGV4ID49IHN1Yi5jdXJzb3IpIGNvbnRpbnVlO1xuICAgICAgY29uc3QgaXRlbSA9IHN1Yi5kZXJpdmVkO1xuICAgICAgaWYgKGl0ZW0pIHtcbiAgICAgICAgaWYgKG1hcmtPbmx5ID8gaXRlbS5tYXJrZWQgPT09IGdlbmVyYXRpb24gOiBpdGVtLmRpcnR5KSBjb250aW51ZTtcbiAgICAgICAgaWYgKCFtYXJrT25seSkge1xuICAgICAgICAgIGl0ZW0uZGlydHkgPSB0cnVlO1xuICAgICAgICAgIGl0ZW0uY2F1c2UgPSBzb3VyY2U7XG4gICAgICAgIH1cbiAgICAgICAgaXRlbS5tYXJrZWQgPSBnZW5lcmF0aW9uO1xuICAgICAgICBjb21wdXRlZFF1ZXVlLnB1c2goaXRlbSk7XG4gICAgICB9IGVsc2UgaWYgKCFtYXJrT25seSAmJiBzdWIuY2F1c2UgPT09IHVuZGVmaW5lZCkge1xuICAgICAgICBzdWIuY2F1c2UgPSBzb3VyY2U7XG4gICAgICAgIGVmZmVjdHMucHVzaChzdWIpO1xuICAgICAgfVxuICAgIH1cbiAgfVxuXG4gIHNldCB2YWx1ZShuZXdWYWx1ZTogVCkge1xuICAgIGlmICh0aGlzLl92YWx1ZSAhPT0gbmV3VmFsdWUpIHtcbiAgICAgIGlmICghdGhpcy5zdWJzY3JpYmVycyAmJiAhdGhpcy53YXRjaGVycykge1xuICAgICAgICB0aGlzLl92YWx1ZSA9IG5ld1ZhbHVlO1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG4gICAgICBsZXQgc291cmNlID0gY2F1c2U7XG4gICAgICBpZiAodGhpcy53cml0YWJsZSkge1xuICAgICAgICBpZiAoYWN0aXZlRWZmZWN0Py5mbi5kZXJpdmVkICYmICh0aGlzLnN1YnNjcmliZXJzPy5nZXQoYWN0aXZlRWZmZWN0LmZuKSA/PyBJbmZpbml0eSkgPCBhY3RpdmVFZmZlY3QuZm4uY3Vyc29yKSB7XG4gICAgICAgICAgdGhyb3cgbmV3IEthc3BlckVycm9yKEtFcnJvckNvZGUuQ0lSQ1VMQVJfQ09NUFVURUQpO1xuICAgICAgICB9XG4gICAgICAgIHNvdXJjZSA9IHRyYWNlV3JpdGUodGhpcyk7XG4gICAgICAgIGlmICghc291cmNlICYmIHRoaXMud2F0Y2hlcnMpIHNvdXJjZSA9IHsgdGFyZ2V0OiB0aGlzLCBwYXJlbnQ6IG51bGwgfTtcbiAgICAgIH1cbiAgICAgIGNvbnN0IG9sZFZhbHVlID0gdGhpcy5fdmFsdWU7XG4gICAgICB0aGlzLl92YWx1ZSA9IG5ld1ZhbHVlO1xuICAgICAgdGhpcy5ub3RpZnkoZmFsc2UsIHNvdXJjZSk7XG4gICAgICBpZiAodGhpcy53YXRjaGVycykgZm9yIChjb25zdCBmbiBvZiB0aGlzLndhdGNoZXJzKSB7XG4gICAgICAgIG5vdGlmaWNhdGlvbnMucHVzaCgoKSA9PiB7XG4gICAgICAgICAgaWYgKCF0aGlzLndhdGNoZXJzPy5oYXMoZm4pKSByZXR1cm47XG4gICAgICAgICAgY29uc3QgbG9vcCA9IGJsb2NrZWQ/LmdldChmbik7XG4gICAgICAgICAgaWYgKGxvb3AgJiYgZmlyc3RXcml0ZShsb29wLnRhcmdldCwgc291cmNlKSA9PT0gbG9vcCkgcmV0dXJuO1xuICAgICAgICAgIHdhdGNoZXIgPSBmbjtcbiAgICAgICAgICBkZXN0aW5hdGlvbnMgPSB1bmRlZmluZWQ7XG4gICAgICAgICAgY2F1c2UgPSBzb3VyY2U7XG4gICAgICAgICAgZm4obmV3VmFsdWUsIG9sZFZhbHVlKTtcbiAgICAgICAgfSk7XG4gICAgICB9XG4gICAgICBmbHVzaCgpO1xuICAgIH1cbiAgfVxuXG4gIG9uQ2hhbmdlKGZuOiBXYXRjaGVyPFQ+LCBvcHRpb25zPzogU2lnbmFsT3B0aW9ucyk6ICgpID0+IHZvaWQge1xuICAgIGlmIChvcHRpb25zPy5zaWduYWw/LmFib3J0ZWQpIHJldHVybiAoKSA9PiB7fTtcbiAgICAvLyBSZXRhaW5pbmcgYSBzdG9wcGVkIGhhbmRsZSBtdXN0IG5vdCBwaW4gdGhlIHNpZ25hbCBvciBjYWxsYmFjay5cbiAgICBsZXQgcmVnaXN0cmF0aW9uID0geyBzb3VyY2U6IHRoaXMsIGZuOiBmbiwgYWJvcnQ6IG9wdGlvbnM/LnNpZ25hbCB9O1xuICAgIGNvbnN0IHdhdGNoOiBXYXRjaGVyPFQ+ID0gKHZhbHVlLCBvbGQpID0+IHtcbiAgICAgIGNvbnN0IGNhbGxiYWNrID0gcmVnaXN0cmF0aW9uLmZuO1xuICAgICAgb2JzZXJ2ZVJlc3VsdChjYWxsYmFjayh2YWx1ZSwgb2xkKSwgdW5kZWZpbmVkLCB3YXRjaGVyRXJyb3IpO1xuICAgIH07XG4gICAgKHRoaXMud2F0Y2hlcnMgPz89IG5ldyBTZXQoKSkuYWRkKHdhdGNoKTtcbiAgICBjb25zdCBzdG9wID0gKCkgPT4ge1xuICAgICAgaWYgKCFyZWdpc3RyYXRpb24pIHJldHVybjtcbiAgICAgIGNvbnN0IHsgc291cmNlLCBhYm9ydCB9ID0gcmVnaXN0cmF0aW9uO1xuICAgICAgcmVnaXN0cmF0aW9uID0gdW5kZWZpbmVkO1xuICAgICAgc291cmNlLndhdGNoZXJzIS5kZWxldGUod2F0Y2gpO1xuICAgICAgaWYgKCFzb3VyY2Uud2F0Y2hlcnMhLnNpemUpIHNvdXJjZS53YXRjaGVycyA9IHVuZGVmaW5lZDtcbiAgICAgIGFib3J0Py5yZW1vdmVFdmVudExpc3RlbmVyKFwiYWJvcnRcIiwgc3RvcCk7XG4gICAgfTtcbiAgICByZWdpc3RyYXRpb24uYWJvcnQ/LmFkZEV2ZW50TGlzdGVuZXIoXCJhYm9ydFwiLCBzdG9wLCB7IG9uY2U6IHRydWUgfSk7XG4gICAgcmV0dXJuIHN0b3A7XG4gIH1cblxuICB1bnN1YnNjcmliZShmbjogTGlzdGVuZXIpIHtcbiAgICBpZiAodGhpcy5zdWJzY3JpYmVycz8uZGVsZXRlKGZuKSAmJiAhdGhpcy5zdWJzY3JpYmVycy5zaXplKSB0aGlzLnN1YnNjcmliZXJzID0gdW5kZWZpbmVkO1xuICB9XG5cbiAgZ2V0IHdyaXRhYmxlKCk6IGJvb2xlYW4geyByZXR1cm4gdHJ1ZTsgfVxuICB0b1N0cmluZygpIHsgcmV0dXJuIFN0cmluZyh0aGlzLnZhbHVlKTsgfVxuICBwZWVrKCkgeyByZXR1cm4gdGhpcy5fdmFsdWU7IH1cbn1cblxuY2xhc3MgQ29tcHV0ZWRTaWduYWw8VD4gZXh0ZW5kcyBTaWduYWw8VD4ge1xuICBnZXQgd3JpdGFibGUoKTogYm9vbGVhbiB7IHJldHVybiBmYWxzZTsgfVxuICBpbnB1dHM6IFNpZ25hbDxhbnk+W107XG4gIG1hcmtlZCA9IDA7XG4gIGRpcnR5ID0gZmFsc2U7XG4gIGNhdXNlOiBXcml0ZSB8IG51bGwgPSBudWxsO1xuICBwcml2YXRlIGNvbXB1dGluZyA9IGZhbHNlO1xuICBwcml2YXRlIGZhaWx1cmU/OiB7IGVycm9yOiB1bmtub3duOyBwYXNzOiBudW1iZXIgfTtcbiAgcHJpdmF0ZSBydW46IExpc3RlbmVyO1xuXG4gIGNvbnN0cnVjdG9yKGZuOiAoKSA9PiBULCBvcHRpb25zPzogU2lnbmFsT3B0aW9ucykge1xuICAgIHN1cGVyKHVuZGVmaW5lZCBhcyBUKTtcbiAgICBjb25zdCBzdG9wID0gb2JzZXJ2ZSgoKSA9PiB7XG4gICAgICB0aGlzLmNvbXB1dGluZyA9IHRydWU7XG4gICAgICB0cnkge1xuICAgICAgICBjb25zdCBuZXh0ID0gZm4oKTtcbiAgICAgICAgaWYgKGxpbWl0KSB0aHJvdyBsaW1pdDtcbiAgICAgICAgLy8gQSBmYWlsZWQgcmVhZCBjYW4gcmVjb3ZlciB0byBpdHMgcHJldmlvdXMgdmFsdWUuIFJldHJ5IGRlcGVuZGVudHNcbiAgICAgICAgLy8gd2l0aG91dCBmYWJyaWNhdGluZyBhIHZhbHVlIGNoYW5nZSBmb3Igd2F0Y2hlcnMuXG4gICAgICAgIGlmICh0aGlzLmZhaWx1cmUgJiYgbmV4dCA9PT0gdGhpcy5fdmFsdWUpIHRoaXMubm90aWZ5KCk7XG4gICAgICAgIHRoaXMuZmFpbHVyZSA9IHVuZGVmaW5lZDtcbiAgICAgICAgc3VwZXIudmFsdWUgPSBuZXh0O1xuICAgICAgfSBjYXRjaCAoZXJyb3IpIHtcbiAgICAgICAgaWYgKGxpbWl0KSB7XG4gICAgICAgICAgdGhpcy5mYWlsdXJlID0geyBlcnJvcjogbGltaXQsIHBhc3M6IC0xIH07XG4gICAgICAgICAgdGhyb3cgbGltaXQ7XG4gICAgICAgIH1cbiAgICAgICAgLy8gUmVmcmVzaCBlcnJvciBjb25zdW1lcnMgb25jZSBwZXIgcGFzcywgZXZlbiBvbiBjb25zZWN1dGl2ZSBmYWlsdXJlcy5cbiAgICAgICAgaWYgKHRoaXMuZmFpbHVyZT8ucGFzcyAhPT0gc2V0dGxlbWVudCkgdGhpcy5ub3RpZnkoKTtcbiAgICAgICAgdGhpcy5mYWlsdXJlID0geyBlcnJvcjogZXJyb3IsIHBhc3M6IHNldHRsZW1lbnQgfTtcbiAgICAgICAgdGhyb3cgZXJyb3I7XG4gICAgICB9IGZpbmFsbHkge1xuICAgICAgICB0aGlzLmNvbXB1dGluZyA9IGZhbHNlO1xuICAgICAgfVxuICAgIH0sIG9wdGlvbnMsIHRoaXMpO1xuICAgIHRoaXMucnVuID0gc3RvcC5ydW47XG4gIH1cblxuICBtYXJrRGVwZW5kZW50cygpIHtcbiAgICB0aGlzLm5vdGlmeSh0cnVlKTtcbiAgfVxuXG4gIC8vIFdhbGsgcG90ZW50aWFsbHkgc3RhbGUgaW5wdXRzIHdpdGhvdXQgdXNpbmcgdGhlIEphdmFTY3JpcHQgY2FsbCBzdGFjay5cbiAgLy8gQXMgc29vbiBhcyBhbiBpbnB1dCBjaGFuZ2VzLCBydW4gdGhlIGNhbGxiYWNrLiBJdHMgbmV3IGJyYW5jaCBkZWNpZGVzXG4gIC8vIHdoaWNoIGVkZ2VzIGFyZSBzdGlsbCBsaXZlIGFuZCB3aGV0aGVyIHRoZXJlIGlzIGEgcmVhbCBjeWNsZS5cbiAgcHJpdmF0ZSB2YWxpZGF0ZSgpIHtcbiAgICBjb25zdCBwYXRoID0gW3sgbm9kZTogdGhpcyBhcyBDb21wdXRlZFNpZ25hbDxhbnk+LCBpbmRleDogMCB9XTtcbiAgICB3aGlsZSAocGF0aC5sZW5ndGgpIHtcbiAgICAgIGNvbnN0IGZyYW1lID0gcGF0aFtwYXRoLmxlbmd0aCAtIDFdO1xuICAgICAgY29uc3Qgbm9kZSA9IGZyYW1lLm5vZGU7XG4gICAgICBpZiAoIW5vZGUuZGlydHkgJiYgZnJhbWUuaW5kZXggPCBub2RlLmlucHV0cy5sZW5ndGgpIHtcbiAgICAgICAgY29uc3QgaW5wdXQgPSBub2RlLmlucHV0c1tmcmFtZS5pbmRleCsrXTtcbiAgICAgICAgaWYgKGlucHV0IGluc3RhbmNlb2YgQ29tcHV0ZWRTaWduYWwpIHtcbiAgICAgICAgICBpZiAoaW5wdXQuY29tcHV0aW5nKSBub2RlLmRpcnR5ID0gdHJ1ZTtcbiAgICAgICAgICBlbHNlIGlmIChpbnB1dC5tYXJrZWQgPT09IGdlbmVyYXRpb24pIHtcbiAgICAgICAgICAgIGlucHV0Lm1hcmtlZCA9IDA7XG4gICAgICAgICAgICBwYXRoLnB1c2goeyBub2RlOiBpbnB1dCwgaW5kZXg6IDAgfSk7XG4gICAgICAgICAgfVxuICAgICAgICB9XG4gICAgICAgIGNvbnRpbnVlO1xuICAgICAgfVxuICAgICAgcGF0aC5wb3AoKTtcbiAgICAgIGlmIChwYXRoLmxlbmd0aCAmJiBub2RlLmRpcnR5KSB7XG4gICAgICAgIC8vIFRoZSBkZXBlbmRlbnQgbWF5IGNhdGNoIGFuZCByZWNvdmVyIGZyb20gdGhpcyBmYWlsZWQgcmVhZC5cbiAgICAgICAgdHJ5IHsgbm9kZS5yZWZyZXNoKCk7IH0gY2F0Y2ggeyBwYXRoW3BhdGgubGVuZ3RoIC0gMV0ubm9kZS5kaXJ0eSA9IHRydWU7IH1cbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICByZWZyZXNoKCkge1xuICAgIGlmICghdGhpcy5kaXJ0eSkge1xuICAgICAgdGhpcy5tYXJrZWQgPSAwO1xuICAgICAgdGhpcy52YWxpZGF0ZSgpO1xuICAgICAgaWYgKCF0aGlzLmRpcnR5KSByZXR1cm47XG4gICAgfVxuICAgIGlmICh0aGlzLmNvbXB1dGluZykgdGhyb3cgbmV3IEthc3BlckVycm9yKEtFcnJvckNvZGUuQ0lSQ1VMQVJfQ09NUFVURUQpO1xuICAgIC8vIE5ldyBicmFuY2hlcyBjYW4gb25seSBiZSBkaXNjb3ZlcmVkIGluc2lkZSB1c2VyIGNhbGxiYWNrcy4gS2VlcCB0aGVcbiAgICAvLyBuZXh0IG5vZGUgcXVldWVkIGlmIGEgbmVzdGVkIHB1bGwgYXBwcm9hY2hlcyBuYXRpdmUgc3RhY2sgbGltaXRzLlxuICAgIGlmIChuZXN0aW5nID49IDUxMikge1xuICAgICAgY29uc3QgZXJyb3IgPSBsaW1pdCA9IEVycm9yKFwiTmVzdGVkIGNvbXB1dGVkIHJlYWQgbGltaXQgZXhjZWVkZWRcIik7XG4gICAgICAvLyBSZXRyeSBmYWlsZWQgcmVhZGVycyBldmVuIGlmIHRoaXMgaW5wdXQgc2V0dGxlcyB0byB0aGUgc2FtZSB2YWx1ZS5cbiAgICAgIHRoaXMuZmFpbHVyZSA9IHsgZXJyb3I6IGVycm9yLCBwYXNzOiAtMSB9O1xuICAgICAgdGhyb3cgZXJyb3I7XG4gICAgfVxuICAgIHRoaXMubWFya2VkID0gMDtcbiAgICB0aGlzLmRpcnR5ID0gZmFsc2U7XG4gICAgY29uc3QgcHJldmlvdXMgPSBjYXVzZSwgcHJldmlvdXNXYXRjaGVyID0gd2F0Y2hlcjtcbiAgICBjb25zdCBwcmV2aW91c0Rlc3RpbmF0aW9ucyA9IGRlc3RpbmF0aW9ucztcbiAgICB3YXRjaGVyID0gZGVzdGluYXRpb25zID0gdW5kZWZpbmVkO1xuICAgIGNhdXNlID0gdGhpcy5jYXVzZTtcbiAgICB0aGlzLmNhdXNlID0gbnVsbDtcbiAgICBuZXN0aW5nKys7XG4gICAgdHJ5IHtcbiAgICAgIHRoaXMucnVuKCk7XG4gICAgfSBmaW5hbGx5IHtcbiAgICAgIG5lc3RpbmctLTtcbiAgICAgIGlmICghbmVzdGluZykgbGltaXQgPSB1bmRlZmluZWQ7XG4gICAgICBjYXVzZSA9IHByZXZpb3VzO1xuICAgICAgd2F0Y2hlciA9IHByZXZpb3VzV2F0Y2hlcjtcbiAgICAgIGRlc3RpbmF0aW9ucyA9IHByZXZpb3VzRGVzdGluYXRpb25zO1xuICAgIH1cbiAgfVxuXG4gIHBlZWsoKTogVCB7XG4gICAgaWYgKHRoaXMuY29tcHV0aW5nKSB0aHJvdyBuZXcgS2FzcGVyRXJyb3IoS0Vycm9yQ29kZS5DSVJDVUxBUl9DT01QVVRFRCk7XG4gICAgaWYgKGNvbXB1dGVkUXVldWUubGVuZ3RoKSB7XG4gICAgICBpZiAoIXNldHRsaW5nKSBzZXR0bGUodGhpcyk7XG4gICAgICBlbHNlIGlmICh0aGlzLm1hcmtlZCA9PT0gZ2VuZXJhdGlvbikgdGhpcy5yZWZyZXNoKCk7XG4gICAgfVxuICAgIGlmICh0aGlzLmZhaWx1cmUpIHtcbiAgICAgIGlmIChuZXN0aW5nICYmIHRoaXMuZmFpbHVyZS5wYXNzIDwgMCkgbGltaXQgPSB0aGlzLmZhaWx1cmUuZXJyb3IgYXMgRXJyb3I7XG4gICAgICB0aHJvdyB0aGlzLmZhaWx1cmUuZXJyb3I7XG4gICAgfVxuICAgIHJldHVybiB0aGlzLl92YWx1ZTtcbiAgfVxuXG4gIGdldCB2YWx1ZSgpOiBUIHtcbiAgICAvLyBUcmFjayBhZnRlciBwdWxsaW5nLCBpbmNsdWRpbmcgZmFpbGVkIHJlYWRzIHRoYXQgbWF5IGxhdGVyIHJlY292ZXIuXG4gICAgdHJ5IHsgcmV0dXJuIHRoaXMucGVlaygpOyB9IGZpbmFsbHkgeyB0aGlzLnRyYWNrKCk7IH1cbiAgfVxuXG4gIHNldCB2YWx1ZShfdjogVCkge1xuICAgIC8vIENvbXB1dGVkIHNpZ25hbHMgYXJlIHJlYWQtb25seSBmcm9tIG91dHNpZGVcbiAgfVxufVxuXG5leHBvcnQgZnVuY3Rpb24gZWZmZWN0KGZuOiBMaXN0ZW5lciwgb3B0aW9ucz86IFNpZ25hbE9wdGlvbnMpOiAoKSA9PiB2b2lkIHtcbiAgcmV0dXJuIG9ic2VydmUoZm4sIG9wdGlvbnMpO1xufVxuXG5mdW5jdGlvbiBvYnNlcnZlKGZuOiBMaXN0ZW5lciwgb3B0aW9ucz86IFNpZ25hbE9wdGlvbnMsIGRlcml2ZWQ/OiBDb21wdXRlZFNpZ25hbDxhbnk+KSB7XG4gIGxldCBydW5uaW5nID0gZmFsc2U7XG4gIGNvbnN0IG9ic2VydmVyOiBPYnNlcnZlciA9IHtcbiAgICBzdG9wcGVkOiAhIW9wdGlvbnM/LnNpZ25hbD8uYWJvcnRlZCxcbiAgICBkZXBzOiBbXSxcbiAgICBmbjogKCkgPT4ge1xuICAgICAgLy8gQSBrZXllZCByZWZyZXNoIG1heSByZXF1ZXN0IGEgYmluZGluZyBhbHJlYWR5IHF1ZXVlZCBieSBhIG5ldyBwcm9wLlxuICAgICAgaWYgKG9ic2VydmVyLnN0b3BwZWQgfHwgb2JzZXJ2ZXIuZm4uY2F1c2UgIT09IHVuZGVmaW5lZCkgcmV0dXJuO1xuICAgICAgaWYgKHJ1bm5pbmcpIHRocm93IEVycm9yKFwiUmVjdXJzaXZlIGVmZmVjdFwiKTtcbiAgICAgIG9ic2VydmVyLmZuLmN1cnNvciA9IDA7XG4gICAgICBydW5uaW5nID0gdHJ1ZTtcbiAgICAgIGNvbnN0IHBhcmVudCA9IGFjdGl2ZUVmZmVjdDtcbiAgICAgIGFjdGl2ZUVmZmVjdCA9IG9ic2VydmVyO1xuICAgICAgdHJ5IHtcbiAgICAgICAgY29uc3QgcmVzdWx0OiB1bmtub3duID0gZm4oKTtcbiAgICAgICAgaWYgKHJlc3VsdCkge1xuICAgICAgICAgIC8vIEEgcmV0dXJuZWQgdGhlbmFibGUncyBnZXR0ZXJzIGFyZSBub3QgcGFydCBvZiB0aGUgZWZmZWN0LlxuICAgICAgICAgIGFjdGl2ZUVmZmVjdCA9IHVuZGVmaW5lZDtcbiAgICAgICAgICBvYnNlcnZlUmVzdWx0KHJlc3VsdCwgdW5kZWZpbmVkLCB3YXRjaGVyRXJyb3IpO1xuICAgICAgICB9XG4gICAgICB9IGZpbmFsbHkge1xuICAgICAgICBydW5uaW5nID0gZmFsc2U7XG4gICAgICAgIGFjdGl2ZUVmZmVjdCA9IHBhcmVudDtcbiAgICAgICAgdHJpbShvYnNlcnZlciwgb2JzZXJ2ZXIuZm4uY3Vyc29yKTtcbiAgICAgIH1cbiAgICB9LFxuICB9O1xuICBpZiAoZGVyaXZlZCkge1xuICAgIG9ic2VydmVyLmZuLmRlcml2ZWQgPSBkZXJpdmVkO1xuICAgIGRlcml2ZWQuaW5wdXRzID0gb2JzZXJ2ZXIuZGVwcztcbiAgfVxuICBjb25zdCBzdG9wID0gKCkgPT4ge1xuICAgIG9ic2VydmVyLnN0b3BwZWQgPSB0cnVlO1xuICAgIC8vIEEgcmV0YWluZWQgY29tcHV0ZWQgb3IgZGlzcG9zZXIgbXVzdCByZWxlYXNlIHRoZSBvd25lcidzIGNhbGxiYWNrLlxuICAgIGZuID0gdW5kZWZpbmVkO1xuICAgIHRyaW0ob2JzZXJ2ZXIsIDApO1xuICAgIG9wdGlvbnM/LnNpZ25hbD8ucmVtb3ZlRXZlbnRMaXN0ZW5lcihcImFib3J0XCIsIHN0b3ApO1xuICB9O1xuICBzdG9wLnJ1biA9IG9ic2VydmVyLmZuO1xuICBpZiAob2JzZXJ2ZXIuc3RvcHBlZCkge1xuICAgIGZuID0gdW5kZWZpbmVkO1xuICAgIHJldHVybiBzdG9wO1xuICB9XG4gIG9wdGlvbnM/LnNpZ25hbD8uYWRkRXZlbnRMaXN0ZW5lcihcImFib3J0XCIsIHN0b3AsIHsgb25jZTogdHJ1ZSB9KTtcbiAgdHJ5IHtcbiAgICBvYnNlcnZlci5mbigpO1xuICB9IGNhdGNoIChlcnJvcikge1xuICAgIC8vIEEgZmFpbGVkIGZpcnN0IHJ1biBuZXZlciByZXR1cm5zIGl0cyBkaXNwb3NlciB0byB0aGUgY2FsbGVyLlxuICAgIHN0b3AoKTtcbiAgICB0aHJvdyBlcnJvcjtcbiAgfVxuICByZXR1cm4gc3RvcDtcbn1cblxuZXhwb3J0IGZ1bmN0aW9uIHNpZ25hbDxUPihpbml0aWFsVmFsdWU6IFQpOiBTaWduYWw8VD4ge1xuICByZXR1cm4gbmV3IFNpZ25hbChpbml0aWFsVmFsdWUpO1xufVxuXG4vKipcbiAqIEZ1bmN0aW9uYWwgYWxpYXMgZm9yIFNpZ25hbC5vbkNoYW5nZSgpXG4gKi9cbmV4cG9ydCBmdW5jdGlvbiB3YXRjaDxUPihzaWc6IFNpZ25hbDxUPiwgZm46IFdhdGNoZXI8VD4sIG9wdGlvbnM/OiBTaWduYWxPcHRpb25zKTogKCkgPT4gdm9pZCB7XG4gIHJldHVybiBzaWcub25DaGFuZ2UoZm4sIG9wdGlvbnMpO1xufVxuXG5leHBvcnQgZnVuY3Rpb24gYmF0Y2goZm46ICgpID0+IHZvaWQpOiB2b2lkIHtcbiAgaWYgKGJhdGNoaW5nKSB7XG4gICAgZm4oKTtcbiAgICByZXR1cm47XG4gIH1cbiAgYmF0Y2hpbmcgPSB0cnVlO1xuICB0cnkge1xuICAgIGZuKCk7XG4gIH0gZmluYWxseSB7XG4gICAgYmF0Y2hpbmcgPSBmYWxzZTtcbiAgICBmbHVzaCgpO1xuICB9XG59XG5cbmV4cG9ydCBmdW5jdGlvbiBjb21wdXRlZDxUPihmbjogKCkgPT4gVCwgb3B0aW9ucz86IFNpZ25hbE9wdGlvbnMpOiBTaWduYWw8VD4ge1xuICByZXR1cm4gbmV3IENvbXB1dGVkU2lnbmFsKGZuLCBvcHRpb25zKTtcbn1cbiIsImltcG9ydCB0eXBlIHsgQ29tcG9uZW50IH0gZnJvbSBcIi4vY29tcG9uZW50XCI7XG5pbXBvcnQgeyBoYW5kbGVFcnJvciB9IGZyb20gXCIuL2Vycm9yLWhhbmRsZXJcIjtcbmltcG9ydCB7IGVmZmVjdCwgc2lnbmFsLCBTaWduYWxPcHRpb25zLCB1bnRyYWNrZWQgfSBmcm9tIFwiLi9zaWduYWxcIjtcblxudHlwZSBSZXN1bHQ8VD4gPSB7IHZhbHVlOiBUIH0gfCB7IGVycm9yOiB1bmtub3duIH07XG5cbi8vIEEgcHJvbWlzZSBjYW4gb3V0bGl2ZSBldmVyeSBjb21wb25lbnQgdGhhdCB1c2VkIGl0LiBHaXZlIGl0IG9ubHkgYVxuLy8gZGV0YWNoYWJsZSBjYWxsYmFjaywgbmV2ZXIgYSBjbG9zdXJlIG92ZXIgdGhlIGxvYWRlciBvciBwcmV2aW91cyB2YWx1ZS5cbmNsYXNzIFJlcXVlc3Q8VD4ge1xuICBjb250cm9sbGVyID0gbmV3IEFib3J0Q29udHJvbGxlcigpO1xuICBjb21taXQ/OiAocmVzdWx0OiBSZXN1bHQ8VD4pID0+IHZvaWQ7XG5cbiAgYWJvcnQoKSB7XG4gICAgdGhpcy5jb21taXQgPSB1bmRlZmluZWQ7XG4gICAgdGhpcy5jb250cm9sbGVyPy5hYm9ydCgpO1xuICAgIHRoaXMuY29udHJvbGxlciA9IHVuZGVmaW5lZDtcbiAgfVxuXG4gIGFzeW5jIGxpc3Rlbihwcm9taXNlOiBQcm9taXNlTGlrZTxUPiB8IFQpIHtcbiAgICBsZXQgcmVzdWx0OiBSZXN1bHQ8VD47XG4gICAgdHJ5IHsgcmVzdWx0ID0geyB2YWx1ZTogYXdhaXQgcHJvbWlzZSB9OyB9XG4gICAgY2F0Y2ggKGVycm9yKSB7IHJlc3VsdCA9IHsgZXJyb3I6IGVycm9yIH07IH1cbiAgICB0aGlzLmNvbW1pdD8uKHJlc3VsdCk7XG4gICAgdGhpcy5jb21taXQgPSB1bmRlZmluZWQ7XG4gIH1cbn1cblxuLyoqIERlcGVuZGVuY2llcyByZWFkIHN5bmNocm9ub3VzbHkgYnkgbG9hZCByZXN0YXJ0IHRoZSByZXF1ZXN0LiAqL1xuZXhwb3J0IGZ1bmN0aW9uIHJlc291cmNlPFQ+KGxvYWQ6IChhYm9ydDogQWJvcnRTaWduYWwpID0+IFByb21pc2VMaWtlPFQ+IHwgVCwgb3B0aW9ucz86IFNpZ25hbE9wdGlvbnMpIHtcbiAgcmV0dXJuIGNyZWF0ZVJlc291cmNlKGxvYWQsIG9wdGlvbnMpO1xufVxuXG5leHBvcnQgZnVuY3Rpb24gY3JlYXRlUmVzb3VyY2U8VD4oXG4gIGxvYWQ6IChhYm9ydDogQWJvcnRTaWduYWwpID0+IFByb21pc2VMaWtlPFQ+IHwgVCwgb3B0aW9ucz86IFNpZ25hbE9wdGlvbnMsIG93bmVyPzogQ29tcG9uZW50XG4pIHtcbiAgY29uc3QgcmV2aXNpb24gPSBzaWduYWwoMCk7XG4gIGxldCBkaXNwb3NlZCA9IGZhbHNlO1xuICBjb25zdCBzdGF0ZSA9IHNpZ25hbDx7IHZhbHVlPzogVDsgbG9hZGluZzogYm9vbGVhbjsgZXJyb3I/OiB1bmtub3duIH0+KHsgbG9hZGluZzogZmFsc2UgfSk7XG4gIGxldCBjdXJyZW50OiBSZXF1ZXN0PFQ+IHwgdW5kZWZpbmVkO1xuICBjb25zdCBwdWJsaXNoID0gKG5leHQ6IHR5cGVvZiBzdGF0ZS52YWx1ZSkgPT4ge1xuICAgIHRyeSB7IHN0YXRlLnZhbHVlID0gbmV4dDsgfSBjYXRjaCAoZXJyb3IpIHtcbiAgICAgIC8vIEFuIG9ic2VydmVyIGZhaWx1cmUgc2hvdWxkIG5vdCB0dXJuIGEgc3VjY2Vzc2Z1bCBsb2FkIGludG8gYSBmYWlsdXJlLlxuICAgICAgaGFuZGxlRXJyb3IoZXJyb3IsIFwid2F0Y2hlclwiLCBvd25lcik7XG4gICAgfVxuICB9O1xuICBjb25zdCBjYW5jZWwgPSAoKSA9PiB1bnRyYWNrZWQoKCkgPT4ge1xuICAgIGNvbnN0IHJlcXVlc3QgPSBjdXJyZW50O1xuICAgIHJlcXVlc3Q/LmFib3J0KCk7XG4gICAgaWYgKHJlcXVlc3QgPT09IGN1cnJlbnQgJiYgc3RhdGUucGVlaygpLmxvYWRpbmcpIHB1Ymxpc2goeyB2YWx1ZTogc3RhdGUucGVlaygpLnZhbHVlLCBsb2FkaW5nOiBmYWxzZSB9KTtcbiAgfSk7XG4gIGNvbnN0IHN0b3AgPSBlZmZlY3QoKCkgPT4ge1xuICAgIHZvaWQgcmV2aXNpb24udmFsdWU7XG4gICAgY29uc3QgcHJpb3IgPSBjdXJyZW50O1xuICAgIC8vIER1cmluZyBhYm9ydCBjYWxsYmFja3MgY2FuY2VsKCkgc3RpbGwgcmVmZXJzIHRvIHRoZSBvbGQgcmVxdWVzdC4gSWZcbiAgICAvLyBpdCBhYm9ydGVkIHRoZSByZXBsYWNlbWVudCwgbG9hZCB3b3VsZCBuZXZlciByZS1yZWFkIGl0cyBkZXBlbmRlbmNpZXMuXG4gICAgaWYgKHByaW9yKSB1bnRyYWNrZWQoKCkgPT4gcHJpb3IuYWJvcnQoKSk7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm47XG4gICAgY29uc3QgcmVxdWVzdCA9IGN1cnJlbnQgPSBuZXcgUmVxdWVzdDxUPigpO1xuICAgIGNvbnN0IHByZXZpb3VzID0gc3RhdGUucGVlaygpLnZhbHVlO1xuICAgIHB1Ymxpc2goeyB2YWx1ZTogcHJldmlvdXMsIGxvYWRpbmc6IHRydWUgfSk7XG4gICAgaWYgKCFyZXF1ZXN0LmNvbnRyb2xsZXIpIHJldHVybjtcbiAgICByZXF1ZXN0LmNvbW1pdCA9IHJlc3VsdCA9PiBwdWJsaXNoKHsgdmFsdWU6IHByZXZpb3VzLCAuLi5yZXN1bHQsIGxvYWRpbmc6IGZhbHNlIH0pO1xuICAgIHRyeSB7XG4gICAgICB2b2lkIHJlcXVlc3QubGlzdGVuKGxvYWQocmVxdWVzdC5jb250cm9sbGVyLnNpZ25hbCkpO1xuICAgIH0gY2F0Y2ggKGVycm9yKSB7XG4gICAgICByZXF1ZXN0LmNvbW1pdD8uKHsgZXJyb3I6IGVycm9yIH0pO1xuICAgIH1cbiAgfSwgb3B0aW9ucyk7XG4gIGNvbnN0IGRpc3Bvc2UgPSAoKSA9PiB7XG4gICAgZGlzcG9zZWQgPSB0cnVlO1xuICAgIG9wdGlvbnM/LnNpZ25hbD8ucmVtb3ZlRXZlbnRMaXN0ZW5lcihcImFib3J0XCIsIGRpc3Bvc2UpO1xuICAgIHN0b3AoKTtcbiAgICBjYW5jZWwoKTtcbiAgICAvLyBBIHJldGFpbmVkIHJlcXVlc3QgaGFuZGxlIHNob3VsZCByZWxlYXNlIGl0cyBsb2FkZXIgYW5kIG93bmVyIHRvby5cbiAgICBsb2FkID0gb3duZXIgPSB1bmRlZmluZWQ7XG4gIH07XG4gIGlmIChvcHRpb25zPy5zaWduYWw/LmFib3J0ZWQpIGRpc3Bvc2UoKTtcbiAgZWxzZSBvcHRpb25zPy5zaWduYWw/LmFkZEV2ZW50TGlzdGVuZXIoXCJhYm9ydFwiLCBkaXNwb3NlLCB7IG9uY2U6IHRydWUgfSk7XG4gIGNvbnN0IHJlZmV0Y2ggPSAoKSA9PiB7IHJldmlzaW9uLnZhbHVlID0gcmV2aXNpb24ucGVlaygpICsgMTsgfTtcbiAgcmV0dXJuIHtcbiAgICBnZXQgdmFsdWUoKSB7IHJldHVybiBzdGF0ZS52YWx1ZS52YWx1ZTsgfSxcbiAgICBnZXQgbG9hZGluZygpIHsgcmV0dXJuIHN0YXRlLnZhbHVlLmxvYWRpbmc7IH0sXG4gICAgZ2V0IGVycm9yKCkgeyByZXR1cm4gc3RhdGUudmFsdWUuZXJyb3I7IH0sXG4gICAgY2FuY2VsOiBjYW5jZWwsIHJlZmV0Y2g6IHJlZmV0Y2gsIHJldHJ5OiByZWZldGNoLCBkaXNwb3NlOiBkaXNwb3NlLFxuICB9O1xufVxuIiwiaW1wb3J0IHsgb2JzZXJ2ZVJlc3VsdCwgaGFuZGxlRXJyb3IgfSBmcm9tIFwiLi9lcnJvci1oYW5kbGVyXCI7XG5pbXBvcnQgeyBjcmVhdGVSZXNvdXJjZSB9IGZyb20gXCIuL3Jlc291cmNlXCI7XG5pbXBvcnQgeyBiYXRjaCwgc2lnbmFsLCBTaWduYWwsIGVmZmVjdCBhcyByYXdFZmZlY3QsIGNvbXB1dGVkIGFzIHJhd0NvbXB1dGVkLCB1bnRyYWNrZWQgfSBmcm9tIFwiLi9zaWduYWxcIjtcbmltcG9ydCB7IFRyYW5zcGlsZXIgfSBmcm9tIFwiLi90cmFuc3BpbGVyXCI7XG5pbXBvcnQgeyBLTm9kZSB9IGZyb20gXCIuL3R5cGVzL25vZGVzXCI7XG5cbnR5cGUgV2F0Y2hlcjxUPiA9IChuZXdWYWx1ZTogVCwgb2xkVmFsdWU6IFQpID0+IHZvaWQ7XG5cbmZ1bmN0aW9uIHJlcG9ydFdhdGNoZXIob3duZXI6IENvbXBvbmVudCwgZXJyb3I6IHVua25vd24pIHtcbiAgdW50cmFja2VkKCgpID0+IGhhbmRsZUVycm9yKGVycm9yLCBcIndhdGNoZXJcIiwgb3duZXIpKTtcbn1cblxuLy8gU2hhcmVkIHNpZ25hbHMgY2FuIGJlIHdyaXR0ZW4gYnkgYW5vdGhlciBhcHBsaWNhdGlvbi4gUmVwb3J0IGZhaWx1cmVzIHRvXG4vLyB0aGUgb2JzZXJ2ZXIncyBvd25lciwgaW5jbHVkaW5nIHJlamVjdGlvbnMgYWZ0ZXIgdGhlIGluaXRpYXRpbmcgZXZlbnQgZW5kcy5cbmZ1bmN0aW9uIG93bmVkQ2FsbGJhY2s8QXJncyBleHRlbmRzIHVua25vd25bXT4ob3duZXI6IENvbXBvbmVudCwgZm46ICguLi5hcmdzOiBBcmdzKSA9PiB1bmtub3duKSB7XG4gIGNvbnN0IHJlcG9ydCA9IHJlcG9ydFdhdGNoZXIuYmluZChudWxsLCBvd25lcik7XG4gIHJldHVybiAoLi4uYXJnczogQXJncykgPT4ge1xuICAgIHRyeSB7XG4gICAgICBjb25zdCByZXN1bHQgPSBmbiguLi5hcmdzKTtcbiAgICAgIGlmIChyZXN1bHQpIHVudHJhY2tlZCgoKSA9PiBvYnNlcnZlUmVzdWx0KHJlc3VsdCwgb3duZXIsIHJlcG9ydCkpO1xuICAgIH0gY2F0Y2ggKGVycm9yKSB7XG4gICAgICBiaW5kaW5nRmFpbGVkKGVycm9yKTtcbiAgICAgIHJlcG9ydChlcnJvcik7XG4gICAgfVxuICB9O1xufVxuXG4vLyBNb3N0IHByb3BzIGFyZSBzbmFwc2hvdHMuIE9ubHkgcmV1c2VkIGhvc3RzIHdpdGggY29tcG9uZW50LW93bmVkXG4vLyBvYnNlcnZlcnMgbmVlZCB0byB0cmFjayByZXBsYWNlbWVudCBvZiBpbmRpdmlkdWFsIGFyZ3VtZW50IHZhbHVlcy5cbmV4cG9ydCBjb25zdCBrZXllZEFyZ3MgPSAvKiBAX19QVVJFX18gKi8gbmV3IFdlYWtTZXQ8b2JqZWN0PigpO1xuZnVuY3Rpb24gbGlmZXRpbWUob3duZXI6IENvbXBvbmVudCkge1xuICBjb25zdCBhcmdzID0gb3duZXIuYXJncztcbiAgaWYgKGtleWVkQXJncy5kZWxldGUoYXJncykpIHtcbiAgICBmb3IgKGNvbnN0IGtleSBvZiBPYmplY3Qua2V5cyhhcmdzKSkge1xuICAgICAgY29uc3Qgc2xvdCA9IHNpZ25hbChhcmdzW2tleV0pO1xuICAgICAgT2JqZWN0LmRlZmluZVByb3BlcnR5KGFyZ3MsIGtleSwge1xuICAgICAgICBnZXQ6ICgpID0+IHNsb3QudmFsdWUsXG4gICAgICAgIHNldDogdmFsdWUgPT4geyBzbG90LnZhbHVlID0gdmFsdWU7IH0sXG4gICAgICB9KTtcbiAgICB9XG4gIH1cbiAgcmV0dXJuIHsgc2lnbmFsOiBvd25lci4kYWJvcnRDb250cm9sbGVyLnNpZ25hbCB9O1xufVxuXG4vLyBBIGtleWVkIHN1YnRyZWUgc2hhcmVzIG9uZSBzaWduYWwgYmF0Y2ggc28gZm9yd2FyZGVkIHByb3BzIGFuZCBjb21wdXRlZFxuLy8gcGFyZW50cyBzZXR0bGUgdG9nZXRoZXIuIE9ubHkgdW5oYW5kbGVkIGVycm9ycyBuZWVkIGEgZmluYWwgb3duZXIgbG9va3VwLlxubGV0IGZhaWx1cmVzOiBNYXA8dW5rbm93biwgQ29tcG9uZW50IHwgbnVsbD4gfCB1bmRlZmluZWQ7XG5cbmV4cG9ydCBmdW5jdGlvbiBiaW5kaW5nRmFpbGVkKGVycm9yOiB1bmtub3duKSB7XG4gIGZhaWx1cmVzPy5zZXQoZXJyb3IsIG51bGwpO1xufVxuXG5leHBvcnQgZnVuY3Rpb24gcmVmcmVzaENvbXBvbmVudChvd25lcjogQ29tcG9uZW50LCByZWZyZXNoOiAoKSA9PiB2b2lkKSB7XG4gIGlmIChmYWlsdXJlcykgcmV0dXJuIHJlZnJlc2goKTtcbiAgZmFpbHVyZXMgPSBuZXcgTWFwKCk7XG4gIHRyeSB7IGJhdGNoKHJlZnJlc2gpOyB9XG4gIGNhdGNoIChlcnJvcikge1xuICAgIGNvbnN0IHNvdXJjZSA9IGZhaWx1cmVzLmdldChlcnJvcik7XG4gICAgaWYgKHNvdXJjZSAhPT0gbnVsbCkgaGFuZGxlRXJyb3IoZXJyb3IsIFwicmVuZGVyXCIsIHNvdXJjZSA/PyBvd25lcik7XG4gIH0gZmluYWxseSB7XG4gICAgZmFpbHVyZXMgPSB1bmRlZmluZWQ7XG4gIH1cbn1cblxuaW50ZXJmYWNlIENvbXBvbmVudEFyZ3M8VEFyZ3MgZXh0ZW5kcyBSZWNvcmQ8c3RyaW5nLCBhbnk+ID0gUmVjb3JkPHN0cmluZywgYW55Pj4ge1xuICBhcmdzOiBUQXJncztcbiAgJGFib3J0Q29udHJvbGxlcj86IEFib3J0Q29udHJvbGxlcjtcbiAgcmVmPzogTm9kZTtcbiAgdHJhbnNwaWxlcj86IFRyYW5zcGlsZXI7XG59XG5cbmV4cG9ydCBjbGFzcyBDb21wb25lbnQ8VEFyZ3MgZXh0ZW5kcyBSZWNvcmQ8c3RyaW5nLCBhbnk+ID0gUmVjb3JkPHN0cmluZywgYW55Pj4ge1xuICBzdGF0aWMgdGVtcGxhdGU/OiBzdHJpbmc7XG4gIGFyZ3M6IFRBcmdzID0ge30gYXMgVEFyZ3M7XG4gIHJlZj86IE5vZGU7XG4gIHRyYW5zcGlsZXI/OiBUcmFuc3BpbGVyO1xuICAkYWJvcnRDb250cm9sbGVyOiBBYm9ydENvbnRyb2xsZXI7XG4gICRyZW5kZXI/OiAoKSA9PiB2b2lkO1xuXG4gIGNvbnN0cnVjdG9yKHByb3BzPzogQ29tcG9uZW50QXJnczxUQXJncz4pIHtcbiAgICB0aGlzLiRhYm9ydENvbnRyb2xsZXIgPSBwcm9wcz8uJGFib3J0Q29udHJvbGxlciA/PyBuZXcgQWJvcnRDb250cm9sbGVyKCk7XG4gICAgaWYgKCFwcm9wcykge1xuICAgICAgdGhpcy5hcmdzID0ge30gYXMgVEFyZ3M7XG4gICAgICByZXR1cm47XG4gICAgfVxuICAgIGlmIChwcm9wcy5hcmdzKSB7XG4gICAgICB0aGlzLmFyZ3MgPSBwcm9wcy5hcmdzO1xuICAgIH1cbiAgICBpZiAocHJvcHMucmVmKSB7XG4gICAgICB0aGlzLnJlZiA9IHByb3BzLnJlZjtcbiAgICAgIGNvbnN0IHNjb3BlID0gKHRoaXMuY29uc3RydWN0b3IgYXMgYW55KS4kc2NvcGU7XG4gICAgICBpZiAoc2NvcGUgIT09IHVuZGVmaW5lZCAmJiB0aGlzLnJlZiBpbnN0YW5jZW9mIEVsZW1lbnQpIHRoaXMucmVmLnNldEF0dHJpYnV0ZShcImRhdGEtay1zY29wZVwiLCBzY29wZSk7XG4gICAgfVxuICAgIGlmIChwcm9wcy50cmFuc3BpbGVyKSB7XG4gICAgICB0aGlzLnRyYW5zcGlsZXIgPSBwcm9wcy50cmFuc3BpbGVyO1xuICAgIH1cbiAgfVxuXG4gIC8qKlxuICAgKiBDcmVhdGVzIGEgcmVhY3RpdmUgZWZmZWN0IHRpZWQgdG8gdGhlIGNvbXBvbmVudCdzIGxpZmVjeWNsZS5cbiAgICogUnVucyBpbW1lZGlhdGVseSBhbmQgcmUtcnVucyB3aGVuIGFueSBzaWduYWwgZGVwZW5kZW5jeSBjaGFuZ2VzLlxuICAgKi9cbiAgZWZmZWN0KGZuOiAoKSA9PiB2b2lkKTogdm9pZCB7XG4gICAgcmF3RWZmZWN0KG93bmVkQ2FsbGJhY2sodGhpcywgZm4pLCBsaWZldGltZSh0aGlzKSk7XG4gIH1cblxuICAvKipcbiAgICogV2F0Y2hlcyBhIHNwZWNpZmljIHNpZ25hbCBmb3IgY2hhbmdlcy5cbiAgICogRG9lcyBOT1QgcnVuIGltbWVkaWF0ZWx5LlxuICAgKi9cbiAgd2F0Y2g8VD4oc2lnOiBTaWduYWw8VD4sIGZuOiBXYXRjaGVyPFQ+KTogdm9pZCB7XG4gICAgc2lnLm9uQ2hhbmdlKG93bmVkQ2FsbGJhY2sodGhpcywgZm4pLCB7IHNpZ25hbDogdGhpcy4kYWJvcnRDb250cm9sbGVyLnNpZ25hbCB9KTtcbiAgfVxuXG4gIC8qKlxuICAgKiBDcmVhdGVzIGEgY29tcHV0ZWQgc2lnbmFsIHRpZWQgdG8gdGhlIGNvbXBvbmVudCdzIGxpZmVjeWNsZS5cbiAgICogVGhlIGludGVybmFsIGVmZmVjdCBpcyBhdXRvbWF0aWNhbGx5IGNsZWFuZWQgdXAgd2hlbiB0aGUgY29tcG9uZW50IGlzIGRlc3Ryb3llZC5cbiAgICovXG4gIGNvbXB1dGVkPFQ+KGZuOiAoKSA9PiBUKTogU2lnbmFsPFQ+IHtcbiAgICByZXR1cm4gcmF3Q29tcHV0ZWQoKCkgPT4ge1xuICAgICAgdHJ5IHsgcmV0dXJuIGZuKCk7IH1cbiAgICAgIGNhdGNoIChlcnJvcikge1xuICAgICAgICBpZiAoZmFpbHVyZXMgJiYgIWZhaWx1cmVzLmhhcyhlcnJvcikpIGZhaWx1cmVzLnNldChlcnJvciwgdGhpcyk7XG4gICAgICAgIHRocm93IGVycm9yO1xuICAgICAgfVxuICAgIH0sIGxpZmV0aW1lKHRoaXMpKTtcbiAgfVxuXG4gIHJlc291cmNlPFQ+KGxvYWQ6IChhYm9ydDogQWJvcnRTaWduYWwpID0+IFByb21pc2VMaWtlPFQ+IHwgVCkge1xuICAgIHJldHVybiBjcmVhdGVSZXNvdXJjZShsb2FkLCBsaWZldGltZSh0aGlzKSwgdGhpcyk7XG4gIH1cblxuICBvbk1vdW50KCkgeyB9XG4gIG9uUmVuZGVyKCkgeyB9XG4gIG9uQ2hhbmdlcygpIHsgfVxuICBvbkRlc3Ryb3koKSB7IH1cbiAgb25FcnJvcj8oZXJyb3I6IEVycm9yLCBwaGFzZTogc3RyaW5nKTogdm9pZDtcblxuICByZW5kZXIoKSB7XG4gICAgdGhpcy4kcmVuZGVyPy4oKTtcbiAgfVxufVxuXG5leHBvcnQgdHlwZSBLYXNwZXJFbnRpdHkgPSBDb21wb25lbnQgfCBSZWNvcmQ8c3RyaW5nLCBhbnk+IHwgbnVsbCB8IHVuZGVmaW5lZDtcblxuZXhwb3J0IHR5cGUgQ29tcG9uZW50Q2xhc3MgPSB7IG5ldyhhcmdzPzogQ29tcG9uZW50QXJnczxhbnk+KTogQ29tcG9uZW50IH07XG5leHBvcnQgaW50ZXJmYWNlIENvbXBvbmVudFJlZ2lzdHJ5IHtcbiAgW3RhZ05hbWU6IHN0cmluZ106IHtcbiAgICBjb21wb25lbnQ6IENvbXBvbmVudENsYXNzIHwgKCgpID0+IFByb21pc2U8Q29tcG9uZW50Q2xhc3M+KTtcbiAgICBub2Rlcz86IEtOb2RlW107XG4gICAgbGF6eT86IGJvb2xlYW47XG4gICAgZmFsbGJhY2s/OiBDb21wb25lbnRDbGFzcztcbiAgfTtcbn1cbiIsImltcG9ydCB7IFRva2VuLCBUb2tlblR5cGUgfSBmcm9tICcuL3Rva2VuJztcblxuZXhwb3J0IGFic3RyYWN0IGNsYXNzIEV4cHIge1xuICBwdWJsaWMgcmVzdWx0OiBhbnk7XG4gIHB1YmxpYyBsaW5lOiBudW1iZXI7XG4gIC8vIHRzbGludDpkaXNhYmxlLW5leHQtbGluZVxuICBjb25zdHJ1Y3RvcigpIHsgfVxuICBwdWJsaWMgYWJzdHJhY3QgYWNjZXB0PFI+KHZpc2l0b3I6IEV4cHJWaXNpdG9yPFI+KTogUjtcbn1cblxuLy8gdHNsaW50OmRpc2FibGUtbmV4dC1saW5lXG5leHBvcnQgaW50ZXJmYWNlIEV4cHJWaXNpdG9yPFI+IHtcbiAgICB2aXNpdEFycm93RnVuY3Rpb25FeHByKGV4cHI6IEFycm93RnVuY3Rpb24pOiBSO1xuICAgIHZpc2l0QXNzaWduRXhwcihleHByOiBBc3NpZ24pOiBSO1xuICAgIHZpc2l0QmluYXJ5RXhwcihleHByOiBCaW5hcnkpOiBSO1xuICAgIHZpc2l0Q2FsbEV4cHIoZXhwcjogQ2FsbCk6IFI7XG4gICAgdmlzaXREZWJ1Z0V4cHIoZXhwcjogRGVidWcpOiBSO1xuICAgIHZpc2l0RGljdGlvbmFyeUV4cHIoZXhwcjogRGljdGlvbmFyeSk6IFI7XG4gICAgdmlzaXRFYWNoRXhwcihleHByOiBFYWNoKTogUjtcbiAgICB2aXNpdEdldEV4cHIoZXhwcjogR2V0KTogUjtcbiAgICB2aXNpdEdyb3VwaW5nRXhwcihleHByOiBHcm91cGluZyk6IFI7XG4gICAgdmlzaXRLZXlFeHByKGV4cHI6IEtleSk6IFI7XG4gICAgdmlzaXRMb2dpY2FsRXhwcihleHByOiBMb2dpY2FsKTogUjtcbiAgICB2aXNpdExpc3RFeHByKGV4cHI6IExpc3QpOiBSO1xuICAgIHZpc2l0TGl0ZXJhbEV4cHIoZXhwcjogTGl0ZXJhbCk6IFI7XG4gICAgdmlzaXROZXdFeHByKGV4cHI6IE5ldyk6IFI7XG4gICAgdmlzaXROdWxsQ29hbGVzY2luZ0V4cHIoZXhwcjogTnVsbENvYWxlc2NpbmcpOiBSO1xuICAgIHZpc2l0UG9zdGZpeEV4cHIoZXhwcjogUG9zdGZpeCk6IFI7XG4gICAgdmlzaXRTZXRFeHByKGV4cHI6IFNldCk6IFI7XG4gICAgdmlzaXRQaXBlbGluZUV4cHIoZXhwcjogUGlwZWxpbmUpOiBSO1xuICAgIHZpc2l0U3ByZWFkRXhwcihleHByOiBTcHJlYWQpOiBSO1xuICAgIHZpc2l0VGVtcGxhdGVFeHByKGV4cHI6IFRlbXBsYXRlKTogUjtcbiAgICB2aXNpdFRlcm5hcnlFeHByKGV4cHI6IFRlcm5hcnkpOiBSO1xuICAgIHZpc2l0VHlwZW9mRXhwcihleHByOiBUeXBlb2YpOiBSO1xuICAgIHZpc2l0VW5hcnlFeHByKGV4cHI6IFVuYXJ5KTogUjtcbiAgICB2aXNpdFZhcmlhYmxlRXhwcihleHByOiBWYXJpYWJsZSk6IFI7XG4gICAgdmlzaXRWb2lkRXhwcihleHByOiBWb2lkKTogUjtcbn1cblxuZXhwb3J0IGNsYXNzIEFycm93RnVuY3Rpb24gZXh0ZW5kcyBFeHByIHtcbiAgICBwdWJsaWMgcGFyYW1zOiBUb2tlbltdO1xuICAgIHB1YmxpYyBib2R5OiBFeHByO1xuXG4gICAgY29uc3RydWN0b3IocGFyYW1zOiBUb2tlbltdLCBib2R5OiBFeHByLCBsaW5lOiBudW1iZXIpIHtcbiAgICAgICAgc3VwZXIoKTtcbiAgICAgICAgdGhpcy5wYXJhbXMgPSBwYXJhbXM7XG4gICAgICAgIHRoaXMuYm9keSA9IGJvZHk7XG4gICAgICAgIHRoaXMubGluZSA9IGxpbmU7XG4gICAgfVxuXG4gIHB1YmxpYyBhY2NlcHQ8Uj4odmlzaXRvcjogRXhwclZpc2l0b3I8Uj4pOiBSIHtcbiAgICAgIHJldHVybiB2aXNpdG9yLnZpc2l0QXJyb3dGdW5jdGlvbkV4cHIodGhpcyk7XG4gIH1cblxuICBwdWJsaWMgdG9TdHJpbmcoKTogc3RyaW5nIHtcbiAgICAgIHJldHVybiAnRXhwci5BcnJvd0Z1bmN0aW9uJztcbiAgfVxufVxuXG5leHBvcnQgY2xhc3MgQXNzaWduIGV4dGVuZHMgRXhwciB7XG4gICAgcHVibGljIG5hbWU6IFRva2VuO1xuICAgIHB1YmxpYyB2YWx1ZTogRXhwcjtcblxuICAgIGNvbnN0cnVjdG9yKG5hbWU6IFRva2VuLCB2YWx1ZTogRXhwciwgbGluZTogbnVtYmVyKSB7XG4gICAgICAgIHN1cGVyKCk7XG4gICAgICAgIHRoaXMubmFtZSA9IG5hbWU7XG4gICAgICAgIHRoaXMudmFsdWUgPSB2YWx1ZTtcbiAgICAgICAgdGhpcy5saW5lID0gbGluZTtcbiAgICB9XG5cbiAgcHVibGljIGFjY2VwdDxSPih2aXNpdG9yOiBFeHByVmlzaXRvcjxSPik6IFIge1xuICAgICAgcmV0dXJuIHZpc2l0b3IudmlzaXRBc3NpZ25FeHByKHRoaXMpO1xuICB9XG5cbiAgcHVibGljIHRvU3RyaW5nKCk6IHN0cmluZyB7XG4gICAgICByZXR1cm4gJ0V4cHIuQXNzaWduJztcbiAgfVxufVxuXG5leHBvcnQgY2xhc3MgQmluYXJ5IGV4dGVuZHMgRXhwciB7XG4gICAgcHVibGljIGxlZnQ6IEV4cHI7XG4gICAgcHVibGljIG9wZXJhdG9yOiBUb2tlbjtcbiAgICBwdWJsaWMgcmlnaHQ6IEV4cHI7XG5cbiAgICBjb25zdHJ1Y3RvcihsZWZ0OiBFeHByLCBvcGVyYXRvcjogVG9rZW4sIHJpZ2h0OiBFeHByLCBsaW5lOiBudW1iZXIpIHtcbiAgICAgICAgc3VwZXIoKTtcbiAgICAgICAgdGhpcy5sZWZ0ID0gbGVmdDtcbiAgICAgICAgdGhpcy5vcGVyYXRvciA9IG9wZXJhdG9yO1xuICAgICAgICB0aGlzLnJpZ2h0ID0gcmlnaHQ7XG4gICAgICAgIHRoaXMubGluZSA9IGxpbmU7XG4gICAgfVxuXG4gIHB1YmxpYyBhY2NlcHQ8Uj4odmlzaXRvcjogRXhwclZpc2l0b3I8Uj4pOiBSIHtcbiAgICAgIHJldHVybiB2aXNpdG9yLnZpc2l0QmluYXJ5RXhwcih0aGlzKTtcbiAgfVxuXG4gIHB1YmxpYyB0b1N0cmluZygpOiBzdHJpbmcge1xuICAgICAgcmV0dXJuICdFeHByLkJpbmFyeSc7XG4gIH1cbn1cblxuZXhwb3J0IGNsYXNzIENhbGwgZXh0ZW5kcyBFeHByIHtcbiAgICBwdWJsaWMgY2FsbGVlOiBFeHByO1xuICAgIHB1YmxpYyBwYXJlbjogVG9rZW47XG4gICAgcHVibGljIGFyZ3M6IEV4cHJbXTtcbiAgICBwdWJsaWMgb3B0aW9uYWw6IGJvb2xlYW47XG5cbiAgICBjb25zdHJ1Y3RvcihjYWxsZWU6IEV4cHIsIHBhcmVuOiBUb2tlbiwgYXJnczogRXhwcltdLCBsaW5lOiBudW1iZXIsIG9wdGlvbmFsID0gZmFsc2UpIHtcbiAgICAgICAgc3VwZXIoKTtcbiAgICAgICAgdGhpcy5jYWxsZWUgPSBjYWxsZWU7XG4gICAgICAgIHRoaXMucGFyZW4gPSBwYXJlbjtcbiAgICAgICAgdGhpcy5hcmdzID0gYXJncztcbiAgICAgICAgdGhpcy5saW5lID0gbGluZTtcbiAgICAgICAgdGhpcy5vcHRpb25hbCA9IG9wdGlvbmFsO1xuICAgIH1cblxuICBwdWJsaWMgYWNjZXB0PFI+KHZpc2l0b3I6IEV4cHJWaXNpdG9yPFI+KTogUiB7XG4gICAgICByZXR1cm4gdmlzaXRvci52aXNpdENhbGxFeHByKHRoaXMpO1xuICB9XG5cbiAgcHVibGljIHRvU3RyaW5nKCk6IHN0cmluZyB7XG4gICAgICByZXR1cm4gJ0V4cHIuQ2FsbCc7XG4gIH1cbn1cblxuZXhwb3J0IGNsYXNzIERlYnVnIGV4dGVuZHMgRXhwciB7XG4gICAgcHVibGljIHZhbHVlOiBFeHByO1xuXG4gICAgY29uc3RydWN0b3IodmFsdWU6IEV4cHIsIGxpbmU6IG51bWJlcikge1xuICAgICAgICBzdXBlcigpO1xuICAgICAgICB0aGlzLnZhbHVlID0gdmFsdWU7XG4gICAgICAgIHRoaXMubGluZSA9IGxpbmU7XG4gICAgfVxuXG4gIHB1YmxpYyBhY2NlcHQ8Uj4odmlzaXRvcjogRXhwclZpc2l0b3I8Uj4pOiBSIHtcbiAgICAgIHJldHVybiB2aXNpdG9yLnZpc2l0RGVidWdFeHByKHRoaXMpO1xuICB9XG5cbiAgcHVibGljIHRvU3RyaW5nKCk6IHN0cmluZyB7XG4gICAgICByZXR1cm4gJ0V4cHIuRGVidWcnO1xuICB9XG59XG5cbmV4cG9ydCBjbGFzcyBEaWN0aW9uYXJ5IGV4dGVuZHMgRXhwciB7XG4gICAgcHVibGljIHByb3BlcnRpZXM6IEV4cHJbXTtcblxuICAgIGNvbnN0cnVjdG9yKHByb3BlcnRpZXM6IEV4cHJbXSwgbGluZTogbnVtYmVyKSB7XG4gICAgICAgIHN1cGVyKCk7XG4gICAgICAgIHRoaXMucHJvcGVydGllcyA9IHByb3BlcnRpZXM7XG4gICAgICAgIHRoaXMubGluZSA9IGxpbmU7XG4gICAgfVxuXG4gIHB1YmxpYyBhY2NlcHQ8Uj4odmlzaXRvcjogRXhwclZpc2l0b3I8Uj4pOiBSIHtcbiAgICAgIHJldHVybiB2aXNpdG9yLnZpc2l0RGljdGlvbmFyeUV4cHIodGhpcyk7XG4gIH1cblxuICBwdWJsaWMgdG9TdHJpbmcoKTogc3RyaW5nIHtcbiAgICAgIHJldHVybiAnRXhwci5EaWN0aW9uYXJ5JztcbiAgfVxufVxuXG5leHBvcnQgY2xhc3MgRWFjaCBleHRlbmRzIEV4cHIge1xuICAgIHB1YmxpYyBuYW1lOiBUb2tlbjtcbiAgICBwdWJsaWMga2V5OiBUb2tlbjtcbiAgICBwdWJsaWMgaXRlcmFibGU6IEV4cHI7XG5cbiAgICBjb25zdHJ1Y3RvcihuYW1lOiBUb2tlbiwga2V5OiBUb2tlbiwgaXRlcmFibGU6IEV4cHIsIGxpbmU6IG51bWJlcikge1xuICAgICAgICBzdXBlcigpO1xuICAgICAgICB0aGlzLm5hbWUgPSBuYW1lO1xuICAgICAgICB0aGlzLmtleSA9IGtleTtcbiAgICAgICAgdGhpcy5pdGVyYWJsZSA9IGl0ZXJhYmxlO1xuICAgICAgICB0aGlzLmxpbmUgPSBsaW5lO1xuICAgIH1cblxuICBwdWJsaWMgYWNjZXB0PFI+KHZpc2l0b3I6IEV4cHJWaXNpdG9yPFI+KTogUiB7XG4gICAgICByZXR1cm4gdmlzaXRvci52aXNpdEVhY2hFeHByKHRoaXMpO1xuICB9XG5cbiAgcHVibGljIHRvU3RyaW5nKCk6IHN0cmluZyB7XG4gICAgICByZXR1cm4gJ0V4cHIuRWFjaCc7XG4gIH1cbn1cblxuZXhwb3J0IGNsYXNzIEdldCBleHRlbmRzIEV4cHIge1xuICAgIHB1YmxpYyBlbnRpdHk6IEV4cHI7XG4gICAgcHVibGljIGtleTogRXhwcjtcbiAgICBwdWJsaWMgdHlwZTogVG9rZW5UeXBlO1xuXG4gICAgY29uc3RydWN0b3IoZW50aXR5OiBFeHByLCBrZXk6IEV4cHIsIHR5cGU6IFRva2VuVHlwZSwgbGluZTogbnVtYmVyKSB7XG4gICAgICAgIHN1cGVyKCk7XG4gICAgICAgIHRoaXMuZW50aXR5ID0gZW50aXR5O1xuICAgICAgICB0aGlzLmtleSA9IGtleTtcbiAgICAgICAgdGhpcy50eXBlID0gdHlwZTtcbiAgICAgICAgdGhpcy5saW5lID0gbGluZTtcbiAgICB9XG5cbiAgcHVibGljIGFjY2VwdDxSPih2aXNpdG9yOiBFeHByVmlzaXRvcjxSPik6IFIge1xuICAgICAgcmV0dXJuIHZpc2l0b3IudmlzaXRHZXRFeHByKHRoaXMpO1xuICB9XG5cbiAgcHVibGljIHRvU3RyaW5nKCk6IHN0cmluZyB7XG4gICAgICByZXR1cm4gJ0V4cHIuR2V0JztcbiAgfVxufVxuXG5leHBvcnQgY2xhc3MgR3JvdXBpbmcgZXh0ZW5kcyBFeHByIHtcbiAgICBwdWJsaWMgZXhwcmVzc2lvbjogRXhwcjtcblxuICAgIGNvbnN0cnVjdG9yKGV4cHJlc3Npb246IEV4cHIsIGxpbmU6IG51bWJlcikge1xuICAgICAgICBzdXBlcigpO1xuICAgICAgICB0aGlzLmV4cHJlc3Npb24gPSBleHByZXNzaW9uO1xuICAgICAgICB0aGlzLmxpbmUgPSBsaW5lO1xuICAgIH1cblxuICBwdWJsaWMgYWNjZXB0PFI+KHZpc2l0b3I6IEV4cHJWaXNpdG9yPFI+KTogUiB7XG4gICAgICByZXR1cm4gdmlzaXRvci52aXNpdEdyb3VwaW5nRXhwcih0aGlzKTtcbiAgfVxuXG4gIHB1YmxpYyB0b1N0cmluZygpOiBzdHJpbmcge1xuICAgICAgcmV0dXJuICdFeHByLkdyb3VwaW5nJztcbiAgfVxufVxuXG5leHBvcnQgY2xhc3MgS2V5IGV4dGVuZHMgRXhwciB7XG4gICAgcHVibGljIG5hbWU6IFRva2VuO1xuXG4gICAgY29uc3RydWN0b3IobmFtZTogVG9rZW4sIGxpbmU6IG51bWJlcikge1xuICAgICAgICBzdXBlcigpO1xuICAgICAgICB0aGlzLm5hbWUgPSBuYW1lO1xuICAgICAgICB0aGlzLmxpbmUgPSBsaW5lO1xuICAgIH1cblxuICBwdWJsaWMgYWNjZXB0PFI+KHZpc2l0b3I6IEV4cHJWaXNpdG9yPFI+KTogUiB7XG4gICAgICByZXR1cm4gdmlzaXRvci52aXNpdEtleUV4cHIodGhpcyk7XG4gIH1cblxuICBwdWJsaWMgdG9TdHJpbmcoKTogc3RyaW5nIHtcbiAgICAgIHJldHVybiAnRXhwci5LZXknO1xuICB9XG59XG5cbmV4cG9ydCBjbGFzcyBMb2dpY2FsIGV4dGVuZHMgRXhwciB7XG4gICAgcHVibGljIGxlZnQ6IEV4cHI7XG4gICAgcHVibGljIG9wZXJhdG9yOiBUb2tlbjtcbiAgICBwdWJsaWMgcmlnaHQ6IEV4cHI7XG5cbiAgICBjb25zdHJ1Y3RvcihsZWZ0OiBFeHByLCBvcGVyYXRvcjogVG9rZW4sIHJpZ2h0OiBFeHByLCBsaW5lOiBudW1iZXIpIHtcbiAgICAgICAgc3VwZXIoKTtcbiAgICAgICAgdGhpcy5sZWZ0ID0gbGVmdDtcbiAgICAgICAgdGhpcy5vcGVyYXRvciA9IG9wZXJhdG9yO1xuICAgICAgICB0aGlzLnJpZ2h0ID0gcmlnaHQ7XG4gICAgICAgIHRoaXMubGluZSA9IGxpbmU7XG4gICAgfVxuXG4gIHB1YmxpYyBhY2NlcHQ8Uj4odmlzaXRvcjogRXhwclZpc2l0b3I8Uj4pOiBSIHtcbiAgICAgIHJldHVybiB2aXNpdG9yLnZpc2l0TG9naWNhbEV4cHIodGhpcyk7XG4gIH1cblxuICBwdWJsaWMgdG9TdHJpbmcoKTogc3RyaW5nIHtcbiAgICAgIHJldHVybiAnRXhwci5Mb2dpY2FsJztcbiAgfVxufVxuXG5leHBvcnQgY2xhc3MgTGlzdCBleHRlbmRzIEV4cHIge1xuICAgIHB1YmxpYyB2YWx1ZTogRXhwcltdO1xuXG4gICAgY29uc3RydWN0b3IodmFsdWU6IEV4cHJbXSwgbGluZTogbnVtYmVyKSB7XG4gICAgICAgIHN1cGVyKCk7XG4gICAgICAgIHRoaXMudmFsdWUgPSB2YWx1ZTtcbiAgICAgICAgdGhpcy5saW5lID0gbGluZTtcbiAgICB9XG5cbiAgcHVibGljIGFjY2VwdDxSPih2aXNpdG9yOiBFeHByVmlzaXRvcjxSPik6IFIge1xuICAgICAgcmV0dXJuIHZpc2l0b3IudmlzaXRMaXN0RXhwcih0aGlzKTtcbiAgfVxuXG4gIHB1YmxpYyB0b1N0cmluZygpOiBzdHJpbmcge1xuICAgICAgcmV0dXJuICdFeHByLkxpc3QnO1xuICB9XG59XG5cbmV4cG9ydCBjbGFzcyBMaXRlcmFsIGV4dGVuZHMgRXhwciB7XG4gICAgcHVibGljIHZhbHVlOiBhbnk7XG5cbiAgICBjb25zdHJ1Y3Rvcih2YWx1ZTogYW55LCBsaW5lOiBudW1iZXIpIHtcbiAgICAgICAgc3VwZXIoKTtcbiAgICAgICAgdGhpcy52YWx1ZSA9IHZhbHVlO1xuICAgICAgICB0aGlzLmxpbmUgPSBsaW5lO1xuICAgIH1cblxuICBwdWJsaWMgYWNjZXB0PFI+KHZpc2l0b3I6IEV4cHJWaXNpdG9yPFI+KTogUiB7XG4gICAgICByZXR1cm4gdmlzaXRvci52aXNpdExpdGVyYWxFeHByKHRoaXMpO1xuICB9XG5cbiAgcHVibGljIHRvU3RyaW5nKCk6IHN0cmluZyB7XG4gICAgICByZXR1cm4gJ0V4cHIuTGl0ZXJhbCc7XG4gIH1cbn1cblxuZXhwb3J0IGNsYXNzIE5ldyBleHRlbmRzIEV4cHIge1xuICAgIHB1YmxpYyBjbGF6ejogRXhwcjtcbiAgICBwdWJsaWMgYXJnczogRXhwcltdO1xuXG4gICAgY29uc3RydWN0b3IoY2xheno6IEV4cHIsIGFyZ3M6IEV4cHJbXSwgbGluZTogbnVtYmVyKSB7XG4gICAgICAgIHN1cGVyKCk7XG4gICAgICAgIHRoaXMuY2xhenogPSBjbGF6ejtcbiAgICAgICAgdGhpcy5hcmdzID0gYXJncztcbiAgICAgICAgdGhpcy5saW5lID0gbGluZTtcbiAgICB9XG5cbiAgcHVibGljIGFjY2VwdDxSPih2aXNpdG9yOiBFeHByVmlzaXRvcjxSPik6IFIge1xuICAgICAgcmV0dXJuIHZpc2l0b3IudmlzaXROZXdFeHByKHRoaXMpO1xuICB9XG5cbiAgcHVibGljIHRvU3RyaW5nKCk6IHN0cmluZyB7XG4gICAgICByZXR1cm4gJ0V4cHIuTmV3JztcbiAgfVxufVxuXG5leHBvcnQgY2xhc3MgTnVsbENvYWxlc2NpbmcgZXh0ZW5kcyBFeHByIHtcbiAgICBwdWJsaWMgbGVmdDogRXhwcjtcbiAgICBwdWJsaWMgcmlnaHQ6IEV4cHI7XG5cbiAgICBjb25zdHJ1Y3RvcihsZWZ0OiBFeHByLCByaWdodDogRXhwciwgbGluZTogbnVtYmVyKSB7XG4gICAgICAgIHN1cGVyKCk7XG4gICAgICAgIHRoaXMubGVmdCA9IGxlZnQ7XG4gICAgICAgIHRoaXMucmlnaHQgPSByaWdodDtcbiAgICAgICAgdGhpcy5saW5lID0gbGluZTtcbiAgICB9XG5cbiAgcHVibGljIGFjY2VwdDxSPih2aXNpdG9yOiBFeHByVmlzaXRvcjxSPik6IFIge1xuICAgICAgcmV0dXJuIHZpc2l0b3IudmlzaXROdWxsQ29hbGVzY2luZ0V4cHIodGhpcyk7XG4gIH1cblxuICBwdWJsaWMgdG9TdHJpbmcoKTogc3RyaW5nIHtcbiAgICAgIHJldHVybiAnRXhwci5OdWxsQ29hbGVzY2luZyc7XG4gIH1cbn1cblxuZXhwb3J0IGNsYXNzIFBvc3RmaXggZXh0ZW5kcyBFeHByIHtcbiAgICBwdWJsaWMgZW50aXR5OiBFeHByO1xuICAgIHB1YmxpYyBpbmNyZW1lbnQ6IG51bWJlcjtcblxuICAgIGNvbnN0cnVjdG9yKGVudGl0eTogRXhwciwgaW5jcmVtZW50OiBudW1iZXIsIGxpbmU6IG51bWJlcikge1xuICAgICAgICBzdXBlcigpO1xuICAgICAgICB0aGlzLmVudGl0eSA9IGVudGl0eTtcbiAgICAgICAgdGhpcy5pbmNyZW1lbnQgPSBpbmNyZW1lbnQ7XG4gICAgICAgIHRoaXMubGluZSA9IGxpbmU7XG4gICAgfVxuXG4gIHB1YmxpYyBhY2NlcHQ8Uj4odmlzaXRvcjogRXhwclZpc2l0b3I8Uj4pOiBSIHtcbiAgICAgIHJldHVybiB2aXNpdG9yLnZpc2l0UG9zdGZpeEV4cHIodGhpcyk7XG4gIH1cblxuICBwdWJsaWMgdG9TdHJpbmcoKTogc3RyaW5nIHtcbiAgICAgIHJldHVybiAnRXhwci5Qb3N0Zml4JztcbiAgfVxufVxuXG5leHBvcnQgY2xhc3MgU2V0IGV4dGVuZHMgRXhwciB7XG4gICAgcHVibGljIGVudGl0eTogRXhwcjtcbiAgICBwdWJsaWMga2V5OiBFeHByO1xuICAgIHB1YmxpYyB2YWx1ZTogRXhwcjtcblxuICAgIGNvbnN0cnVjdG9yKGVudGl0eTogRXhwciwga2V5OiBFeHByLCB2YWx1ZTogRXhwciwgbGluZTogbnVtYmVyKSB7XG4gICAgICAgIHN1cGVyKCk7XG4gICAgICAgIHRoaXMuZW50aXR5ID0gZW50aXR5O1xuICAgICAgICB0aGlzLmtleSA9IGtleTtcbiAgICAgICAgdGhpcy52YWx1ZSA9IHZhbHVlO1xuICAgICAgICB0aGlzLmxpbmUgPSBsaW5lO1xuICAgIH1cblxuICBwdWJsaWMgYWNjZXB0PFI+KHZpc2l0b3I6IEV4cHJWaXNpdG9yPFI+KTogUiB7XG4gICAgICByZXR1cm4gdmlzaXRvci52aXNpdFNldEV4cHIodGhpcyk7XG4gIH1cblxuICBwdWJsaWMgdG9TdHJpbmcoKTogc3RyaW5nIHtcbiAgICAgIHJldHVybiAnRXhwci5TZXQnO1xuICB9XG59XG5cbmV4cG9ydCBjbGFzcyBQaXBlbGluZSBleHRlbmRzIEV4cHIge1xuICAgIHB1YmxpYyBsZWZ0OiBFeHByO1xuICAgIHB1YmxpYyByaWdodDogRXhwcjtcblxuICAgIGNvbnN0cnVjdG9yKGxlZnQ6IEV4cHIsIHJpZ2h0OiBFeHByLCBsaW5lOiBudW1iZXIpIHtcbiAgICAgICAgc3VwZXIoKTtcbiAgICAgICAgdGhpcy5sZWZ0ID0gbGVmdDtcbiAgICAgICAgdGhpcy5yaWdodCA9IHJpZ2h0O1xuICAgICAgICB0aGlzLmxpbmUgPSBsaW5lO1xuICAgIH1cblxuICBwdWJsaWMgYWNjZXB0PFI+KHZpc2l0b3I6IEV4cHJWaXNpdG9yPFI+KTogUiB7XG4gICAgICByZXR1cm4gdmlzaXRvci52aXNpdFBpcGVsaW5lRXhwcih0aGlzKTtcbiAgfVxuXG4gIHB1YmxpYyB0b1N0cmluZygpOiBzdHJpbmcge1xuICAgICAgcmV0dXJuICdFeHByLlBpcGVsaW5lJztcbiAgfVxufVxuXG5leHBvcnQgY2xhc3MgU3ByZWFkIGV4dGVuZHMgRXhwciB7XG4gICAgcHVibGljIHZhbHVlOiBFeHByO1xuXG4gICAgY29uc3RydWN0b3IodmFsdWU6IEV4cHIsIGxpbmU6IG51bWJlcikge1xuICAgICAgICBzdXBlcigpO1xuICAgICAgICB0aGlzLnZhbHVlID0gdmFsdWU7XG4gICAgICAgIHRoaXMubGluZSA9IGxpbmU7XG4gICAgfVxuXG4gIHB1YmxpYyBhY2NlcHQ8Uj4odmlzaXRvcjogRXhwclZpc2l0b3I8Uj4pOiBSIHtcbiAgICAgIHJldHVybiB2aXNpdG9yLnZpc2l0U3ByZWFkRXhwcih0aGlzKTtcbiAgfVxuXG4gIHB1YmxpYyB0b1N0cmluZygpOiBzdHJpbmcge1xuICAgICAgcmV0dXJuICdFeHByLlNwcmVhZCc7XG4gIH1cbn1cblxuZXhwb3J0IGNsYXNzIFRlbXBsYXRlIGV4dGVuZHMgRXhwciB7XG4gICAgcHVibGljIHZhbHVlOiBzdHJpbmc7XG5cbiAgICBjb25zdHJ1Y3Rvcih2YWx1ZTogc3RyaW5nLCBsaW5lOiBudW1iZXIpIHtcbiAgICAgICAgc3VwZXIoKTtcbiAgICAgICAgdGhpcy52YWx1ZSA9IHZhbHVlO1xuICAgICAgICB0aGlzLmxpbmUgPSBsaW5lO1xuICAgIH1cblxuICBwdWJsaWMgYWNjZXB0PFI+KHZpc2l0b3I6IEV4cHJWaXNpdG9yPFI+KTogUiB7XG4gICAgICByZXR1cm4gdmlzaXRvci52aXNpdFRlbXBsYXRlRXhwcih0aGlzKTtcbiAgfVxuXG4gIHB1YmxpYyB0b1N0cmluZygpOiBzdHJpbmcge1xuICAgICAgcmV0dXJuICdFeHByLlRlbXBsYXRlJztcbiAgfVxufVxuXG5leHBvcnQgY2xhc3MgVGVybmFyeSBleHRlbmRzIEV4cHIge1xuICAgIHB1YmxpYyBjb25kaXRpb246IEV4cHI7XG4gICAgcHVibGljIHRoZW5FeHByOiBFeHByO1xuICAgIHB1YmxpYyBlbHNlRXhwcjogRXhwcjtcblxuICAgIGNvbnN0cnVjdG9yKGNvbmRpdGlvbjogRXhwciwgdGhlbkV4cHI6IEV4cHIsIGVsc2VFeHByOiBFeHByLCBsaW5lOiBudW1iZXIpIHtcbiAgICAgICAgc3VwZXIoKTtcbiAgICAgICAgdGhpcy5jb25kaXRpb24gPSBjb25kaXRpb247XG4gICAgICAgIHRoaXMudGhlbkV4cHIgPSB0aGVuRXhwcjtcbiAgICAgICAgdGhpcy5lbHNlRXhwciA9IGVsc2VFeHByO1xuICAgICAgICB0aGlzLmxpbmUgPSBsaW5lO1xuICAgIH1cblxuICBwdWJsaWMgYWNjZXB0PFI+KHZpc2l0b3I6IEV4cHJWaXNpdG9yPFI+KTogUiB7XG4gICAgICByZXR1cm4gdmlzaXRvci52aXNpdFRlcm5hcnlFeHByKHRoaXMpO1xuICB9XG5cbiAgcHVibGljIHRvU3RyaW5nKCk6IHN0cmluZyB7XG4gICAgICByZXR1cm4gJ0V4cHIuVGVybmFyeSc7XG4gIH1cbn1cblxuZXhwb3J0IGNsYXNzIFR5cGVvZiBleHRlbmRzIEV4cHIge1xuICAgIHB1YmxpYyB2YWx1ZTogRXhwcjtcblxuICAgIGNvbnN0cnVjdG9yKHZhbHVlOiBFeHByLCBsaW5lOiBudW1iZXIpIHtcbiAgICAgICAgc3VwZXIoKTtcbiAgICAgICAgdGhpcy52YWx1ZSA9IHZhbHVlO1xuICAgICAgICB0aGlzLmxpbmUgPSBsaW5lO1xuICAgIH1cblxuICBwdWJsaWMgYWNjZXB0PFI+KHZpc2l0b3I6IEV4cHJWaXNpdG9yPFI+KTogUiB7XG4gICAgICByZXR1cm4gdmlzaXRvci52aXNpdFR5cGVvZkV4cHIodGhpcyk7XG4gIH1cblxuICBwdWJsaWMgdG9TdHJpbmcoKTogc3RyaW5nIHtcbiAgICAgIHJldHVybiAnRXhwci5UeXBlb2YnO1xuICB9XG59XG5cbmV4cG9ydCBjbGFzcyBVbmFyeSBleHRlbmRzIEV4cHIge1xuICAgIHB1YmxpYyBvcGVyYXRvcjogVG9rZW47XG4gICAgcHVibGljIHJpZ2h0OiBFeHByO1xuXG4gICAgY29uc3RydWN0b3Iob3BlcmF0b3I6IFRva2VuLCByaWdodDogRXhwciwgbGluZTogbnVtYmVyKSB7XG4gICAgICAgIHN1cGVyKCk7XG4gICAgICAgIHRoaXMub3BlcmF0b3IgPSBvcGVyYXRvcjtcbiAgICAgICAgdGhpcy5yaWdodCA9IHJpZ2h0O1xuICAgICAgICB0aGlzLmxpbmUgPSBsaW5lO1xuICAgIH1cblxuICBwdWJsaWMgYWNjZXB0PFI+KHZpc2l0b3I6IEV4cHJWaXNpdG9yPFI+KTogUiB7XG4gICAgICByZXR1cm4gdmlzaXRvci52aXNpdFVuYXJ5RXhwcih0aGlzKTtcbiAgfVxuXG4gIHB1YmxpYyB0b1N0cmluZygpOiBzdHJpbmcge1xuICAgICAgcmV0dXJuICdFeHByLlVuYXJ5JztcbiAgfVxufVxuXG5leHBvcnQgY2xhc3MgVmFyaWFibGUgZXh0ZW5kcyBFeHByIHtcbiAgICBwdWJsaWMgbmFtZTogVG9rZW47XG5cbiAgICBjb25zdHJ1Y3RvcihuYW1lOiBUb2tlbiwgbGluZTogbnVtYmVyKSB7XG4gICAgICAgIHN1cGVyKCk7XG4gICAgICAgIHRoaXMubmFtZSA9IG5hbWU7XG4gICAgICAgIHRoaXMubGluZSA9IGxpbmU7XG4gICAgfVxuXG4gIHB1YmxpYyBhY2NlcHQ8Uj4odmlzaXRvcjogRXhwclZpc2l0b3I8Uj4pOiBSIHtcbiAgICAgIHJldHVybiB2aXNpdG9yLnZpc2l0VmFyaWFibGVFeHByKHRoaXMpO1xuICB9XG5cbiAgcHVibGljIHRvU3RyaW5nKCk6IHN0cmluZyB7XG4gICAgICByZXR1cm4gJ0V4cHIuVmFyaWFibGUnO1xuICB9XG59XG5cbmV4cG9ydCBjbGFzcyBWb2lkIGV4dGVuZHMgRXhwciB7XG4gICAgcHVibGljIHZhbHVlOiBFeHByO1xuXG4gICAgY29uc3RydWN0b3IodmFsdWU6IEV4cHIsIGxpbmU6IG51bWJlcikge1xuICAgICAgICBzdXBlcigpO1xuICAgICAgICB0aGlzLnZhbHVlID0gdmFsdWU7XG4gICAgICAgIHRoaXMubGluZSA9IGxpbmU7XG4gICAgfVxuXG4gIHB1YmxpYyBhY2NlcHQ8Uj4odmlzaXRvcjogRXhwclZpc2l0b3I8Uj4pOiBSIHtcbiAgICAgIHJldHVybiB2aXNpdG9yLnZpc2l0Vm9pZEV4cHIodGhpcyk7XG4gIH1cblxuICBwdWJsaWMgdG9TdHJpbmcoKTogc3RyaW5nIHtcbiAgICAgIHJldHVybiAnRXhwci5Wb2lkJztcbiAgfVxufVxuXG4iLCIvLyBFbnRyaWVzIGdpdmUgdGhlIHB1YmxpYyB0b2tlbiBuYW1lIGZvbGxvd2VkIGJ5IGl0cyBvcGVyYXRvciBzcGVsbGluZ3MuXG4vLyBPcmRlciBkZWZpbmVzIHRoZSBudW1lcmljIElEcyBleHBvc2VkIGJ5IFNjYW5uZXIuIEtlZXAga2V5d29yZHMgbGFzdC5cbmV4cG9ydCBjb25zdCBkZWZpbml0aW9ucyA9IFtcbiAgLy8gUGFyc2VyIFRva2Vuc1xuICBbXCJFb2ZcIl0sXG4gIFtcIlBhbmljXCJdLFxuXG4gIC8vIFNpbmdsZSBDaGFyYWN0ZXIgVG9rZW5zXG4gIFtcIkFtcGVyc2FuZFwiLCBcIiZcIl0sXG4gIFtcIkF0U2lnblwiXSxcbiAgW1wiQ2FyZXRcIiwgXCJeXCJdLFxuICBbXCJDb21tYVwiLCBcIixcIl0sXG4gIFtcIkRvbGxhclwiXSxcbiAgW1wiRG90XCIsIFwiLlwiXSxcbiAgW1wiSGFzaFwiLCBcIiNcIl0sXG4gIFtcIkxlZnRCcmFjZVwiLCBcIntcIl0sXG4gIFtcIkxlZnRCcmFja2V0XCIsIFwiW1wiXSxcbiAgW1wiTGVmdFBhcmVuXCIsIFwiKFwiXSxcbiAgW1wiUGVyY2VudFwiLCBcIiVcIl0sXG4gIFtcIlBpcGVcIiwgXCJ8XCJdLFxuICBbXCJSaWdodEJyYWNlXCIsIFwifVwiXSxcbiAgW1wiUmlnaHRCcmFja2V0XCIsIFwiXVwiXSxcbiAgW1wiUmlnaHRQYXJlblwiLCBcIilcIl0sXG4gIFtcIlNlbWljb2xvblwiLCBcIjtcIl0sXG4gIFtcIlNsYXNoXCIsIFwiL1wiXSxcbiAgW1wiU3RhclwiLCBcIipcIl0sXG5cbiAgLy8gT3BlcmF0b3JzIGFuZCB0aGVpciBwcmVmaXhlc1xuICBbXCJBcnJvd1wiLCBcIj0+XCIsIFwiOj1cIl0sXG4gIFtcIkJhbmdcIiwgXCIhXCJdLFxuICBbXCJCYW5nRXF1YWxcIiwgXCIhPVwiXSxcbiAgW1wiQmFuZ0VxdWFsRXF1YWxcIiwgXCIhPT1cIl0sXG4gIFtcIkNvbG9uXCIsIFwiOlwiXSxcbiAgW1wiRXF1YWxcIiwgXCI9XCJdLFxuICBbXCJFcXVhbEVxdWFsXCIsIFwiPT1cIl0sXG4gIFtcIkVxdWFsRXF1YWxFcXVhbFwiLCBcIj09PVwiXSxcbiAgW1wiR3JlYXRlclwiLCBcIj5cIl0sXG4gIFtcIkdyZWF0ZXJFcXVhbFwiLCBcIj49XCJdLFxuICBbXCJMZXNzXCIsIFwiPFwiXSxcbiAgW1wiTGVzc0VxdWFsXCIsIFwiPD1cIl0sXG4gIFtcIk1pbnVzXCIsIFwiLVwiXSxcbiAgW1wiTWludXNFcXVhbFwiLCBcIi09XCJdLFxuICBbXCJNaW51c01pbnVzXCIsIFwiLS1cIl0sXG4gIFtcIlBlcmNlbnRFcXVhbFwiLCBcIiU9XCJdLFxuICBbXCJQbHVzXCIsIFwiK1wiXSxcbiAgW1wiUGx1c0VxdWFsXCIsIFwiKz1cIl0sXG4gIFtcIlBsdXNQbHVzXCIsIFwiKytcIl0sXG4gIFtcIlF1ZXN0aW9uXCIsIFwiP1wiXSxcbiAgW1wiUXVlc3Rpb25Eb3RcIiwgXCI/LlwiXSxcbiAgW1wiUXVlc3Rpb25RdWVzdGlvblwiLCBcIj8/XCJdLFxuICBbXCJTbGFzaEVxdWFsXCIsIFwiLz1cIl0sXG4gIFtcIlN0YXJFcXVhbFwiLCBcIio9XCJdLFxuICBbXCJEb3REb3RcIiwgXCIuLlwiXSxcbiAgW1wiRG90RG90RG90XCIsIFwiLi4uXCJdLFxuICBbXCJMZXNzRXF1YWxHcmVhdGVyXCIsIFwiPD0+XCJdLFxuXG4gIC8vIExpdGVyYWxzXG4gIFtcIklkZW50aWZpZXJcIl0sXG4gIFtcIlRlbXBsYXRlXCJdLFxuICBbXCJTdHJpbmdcIl0sXG4gIFtcIk51bWJlclwiXSxcblxuICAvLyBTaGlmdHMsIHBpcGVsaW5lIGFuZCBiaXR3aXNlIGNvbXBsZW1lbnRcbiAgW1wiTGVmdFNoaWZ0XCIsIFwiPDxcIl0sXG4gIFtcIlJpZ2h0U2hpZnRcIiwgXCI+PlwiXSxcbiAgW1wiUGlwZWxpbmVcIiwgXCJ8PlwiXSxcbiAgW1wiVGlsZGVcIiwgXCJ+XCJdLFxuXG4gIC8vIEtleXdvcmRzXG4gIFtcIkFuZFwiLCBcIiYmXCJdLFxuICBbXCJDb25zdFwiXSxcbiAgW1wiRGVidWdcIl0sXG4gIFtcIkZhbHNlXCJdLFxuICBbXCJJblwiXSxcbiAgW1wiSW5zdGFuY2VvZlwiXSxcbiAgW1wiTmV3XCJdLFxuICBbXCJOdWxsXCJdLFxuICBbXCJVbmRlZmluZWRcIl0sXG4gIFtcIk9mXCJdLFxuICBbXCJPclwiLCBcInx8XCJdLFxuICBbXCJUcnVlXCJdLFxuICBbXCJUeXBlb2ZcIl0sXG4gIFtcIlZvaWRcIl0sXG4gIFtcIldpdGhcIl0sXG5dIGFzIGNvbnN0O1xuXG50eXBlIEluZGV4ID0gRXh0cmFjdDxrZXlvZiB0eXBlb2YgZGVmaW5pdGlvbnMsIGAke251bWJlcn1gPjtcbnR5cGUgVG9rZW5JZHMgPSB7XG4gIFtJIGluIEluZGV4IGFzIHR5cGVvZiBkZWZpbml0aW9uc1tJXVswXV06IEkgZXh0ZW5kcyBgJHtpbmZlciBOIGV4dGVuZHMgbnVtYmVyfWAgPyBOIDogbmV2ZXI7XG59O1xuZXhwb3J0IHR5cGUgVG9rZW5OYW1lID0ga2V5b2YgVG9rZW5JZHM7XG5leHBvcnQgdHlwZSBUb2tlblR5cGUgPSBUb2tlbklkc1tUb2tlbk5hbWVdO1xuXG4vLyBLZWVwIGJvdGggZW51bSBsb29rdXBzIHdpdGhvdXQgZW1pdHRpbmcgYSBzZXBhcmF0ZSBhc3NpZ25tZW50IHBlciB0b2tlbi5cbmZ1bmN0aW9uIHRva2VuVGFibGUoKSB7XG4gIGNvbnN0IHRhYmxlOiBSZWNvcmQ8c3RyaW5nLCBzdHJpbmcgfCBudW1iZXI+ID0ge307XG4gIGRlZmluaXRpb25zLmZvckVhY2goKFtuYW1lXSwgaSkgPT4ge1xuICAgIHRhYmxlW25hbWVdID0gaTtcbiAgICB0YWJsZVtpXSA9IG5hbWU7XG4gIH0pO1xuICByZXR1cm4gdGFibGUgYXMgVG9rZW5JZHMgJiBSZWNvcmQ8bnVtYmVyLCBUb2tlbk5hbWU+O1xufVxuZXhwb3J0IGNvbnN0IFRva2VuVHlwZSA9IC8qIEBfX1BVUkVfXyAqLyB0b2tlblRhYmxlKCk7XG5cbmV4cG9ydCBjbGFzcyBUb2tlbiB7XG4gIHB1YmxpYyBuYW1lOiBzdHJpbmc7XG4gIHB1YmxpYyBsaW5lOiBudW1iZXI7XG4gIHB1YmxpYyBjb2w6IG51bWJlcjtcbiAgcHVibGljIHR5cGU6IFRva2VuVHlwZTtcbiAgcHVibGljIGxpdGVyYWw6IGFueTtcbiAgcHVibGljIGxleGVtZTogc3RyaW5nO1xuXG4gIGNvbnN0cnVjdG9yKFxuICAgIHR5cGU6IFRva2VuVHlwZSxcbiAgICBsZXhlbWU6IHN0cmluZyxcbiAgICBsaXRlcmFsOiBhbnksXG4gICAgbGluZTogbnVtYmVyLFxuICAgIGNvbDogbnVtYmVyXG4gICkge1xuICAgIHRoaXMubmFtZSA9IFRva2VuVHlwZVt0eXBlXTtcbiAgICB0aGlzLnR5cGUgPSB0eXBlO1xuICAgIHRoaXMubGV4ZW1lID0gbGV4ZW1lO1xuICAgIHRoaXMubGl0ZXJhbCA9IGxpdGVyYWw7XG4gICAgdGhpcy5saW5lID0gbGluZTtcbiAgICB0aGlzLmNvbCA9IGNvbDtcbiAgfVxuXG4gIHB1YmxpYyB0b1N0cmluZygpIHtcbiAgICByZXR1cm4gYFsoJHt0aGlzLmxpbmV9KTpcIiR7dGhpcy5sZXhlbWV9XCJdYDtcbiAgfVxufVxuXG5leHBvcnQgY29uc3QgV2hpdGVTcGFjZXMgPSBbXCIgXCIsIFwiXFxuXCIsIFwiXFx0XCIsIFwiXFxyXCJdIGFzIGNvbnN0O1xuXG5leHBvcnQgY29uc3QgU2VsZkNsb3NpbmdUYWdzID0gW1xuICBcImFyZWFcIixcbiAgXCJiYXNlXCIsXG4gIFwiYnJcIixcbiAgXCJjb2xcIixcbiAgXCJlbWJlZFwiLFxuICBcImhyXCIsXG4gIFwiaW1nXCIsXG4gIFwiaW5wdXRcIixcbiAgXCJsaW5rXCIsXG4gIFwibWV0YVwiLFxuICBcInBhcmFtXCIsXG4gIFwic291cmNlXCIsXG4gIFwidHJhY2tcIixcbiAgXCJ3YnJcIixcbl07XG4iLCJpbXBvcnQgKiBhcyBLRXJyb3JDb2RlIGZyb20gXCIuL3R5cGVzL2NvZGVzXCI7XG5pbXBvcnQgeyBLYXNwZXJFcnJvciwgS0Vycm9yQ29kZVR5cGUgfSBmcm9tIFwiLi90eXBlcy9lcnJvclwiO1xuaW1wb3J0ICogYXMgRXhwciBmcm9tIFwiLi90eXBlcy9leHByZXNzaW9uc1wiO1xuaW1wb3J0IHsgVG9rZW4sIFRva2VuVHlwZSB9IGZyb20gXCIuL3R5cGVzL3Rva2VuXCI7XG5cbmZ1bmN0aW9uIG9wZXJhdG9yUmFua3MoKSB7XG4gIC8vIExlZnQtYXNzb2NpYXRpdmUgb3BlcmF0b3JzLCBmcm9tIHdlYWtlc3QgdG8gc3Ryb25nZXN0IGJpbmRpbmcuXG4gIGNvbnN0IHJhbmtzOiBudW1iZXJbXSA9IFtdO1xuICBbXG4gICAgW1Rva2VuVHlwZS5Pcl0sXG4gICAgW1Rva2VuVHlwZS5BbmRdLFxuICAgIFtUb2tlblR5cGUuUGlwZV0sXG4gICAgW1Rva2VuVHlwZS5DYXJldF0sXG4gICAgW1Rva2VuVHlwZS5FcXVhbEVxdWFsLCBUb2tlblR5cGUuRXF1YWxFcXVhbEVxdWFsLCBUb2tlblR5cGUuQmFuZ0VxdWFsLCBUb2tlblR5cGUuQmFuZ0VxdWFsRXF1YWxdLFxuICAgIFtUb2tlblR5cGUuTGVzcywgVG9rZW5UeXBlLkxlc3NFcXVhbCwgVG9rZW5UeXBlLkdyZWF0ZXIsIFRva2VuVHlwZS5HcmVhdGVyRXF1YWwsIFRva2VuVHlwZS5JbnN0YW5jZW9mLCBUb2tlblR5cGUuSW5dLFxuICAgIFtUb2tlblR5cGUuTGVmdFNoaWZ0LCBUb2tlblR5cGUuUmlnaHRTaGlmdF0sXG4gICAgW1Rva2VuVHlwZS5QbHVzLCBUb2tlblR5cGUuTWludXNdLFxuICAgIFtUb2tlblR5cGUuU3RhciwgVG9rZW5UeXBlLlNsYXNoLCBUb2tlblR5cGUuUGVyY2VudF0sXG4gIF0uZm9yRWFjaCgoZ3JvdXAsIGluZGV4KSA9PiB7XG4gICAgZm9yIChjb25zdCB0eXBlIG9mIGdyb3VwKSByYW5rc1t0eXBlXSA9IGluZGV4ICsgMTtcbiAgfSk7XG4gIHJldHVybiByYW5rcztcbn1cbmNvbnN0IHByZWNlZGVuY2UgPSAvKiBAX19QVVJFX18gKi8gb3BlcmF0b3JSYW5rcygpO1xuXG5leHBvcnQgY2xhc3MgRXhwcmVzc2lvblBhcnNlciB7XG4gIHByaXZhdGUgY3VycmVudDogbnVtYmVyO1xuICBwcml2YXRlIHRva2VuczogVG9rZW5bXTtcbiAgcHJpdmF0ZSBzb3VyY2U6IHN0cmluZztcblxuICBwdWJsaWMgcGFyc2UodG9rZW5zOiBUb2tlbltdLCBzb3VyY2UgPSBcIlwiKTogRXhwci5FeHByW10ge1xuICAgIHRoaXMuY3VycmVudCA9IDA7XG4gICAgdGhpcy50b2tlbnMgPSB0b2tlbnM7XG4gICAgdGhpcy5zb3VyY2UgPSBzb3VyY2U7XG4gICAgY29uc3QgZXhwcmVzc2lvbnM6IEV4cHIuRXhwcltdID0gW107XG4gICAgd2hpbGUgKCF0aGlzLmVvZigpKSB7XG4gICAgICBleHByZXNzaW9ucy5wdXNoKHRoaXMuZXhwcmVzc2lvbigpKTtcbiAgICB9XG4gICAgcmV0dXJuIGV4cHJlc3Npb25zO1xuICB9XG5cbiAgcHJpdmF0ZSBtYXRjaCguLi50eXBlczogVG9rZW5UeXBlW10pOiBUb2tlbiB8IHVuZGVmaW5lZCB7XG4gICAgZm9yIChjb25zdCB0eXBlIG9mIHR5cGVzKSB7XG4gICAgICBpZiAodGhpcy5jaGVjayh0eXBlKSkgcmV0dXJuIHRoaXMuYWR2YW5jZSgpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgYWR2YW5jZSgpOiBUb2tlbiB7XG4gICAgY29uc3QgdG9rZW4gPSB0aGlzLnBlZWsoKTtcbiAgICBpZiAodG9rZW4udHlwZSAhPT0gVG9rZW5UeXBlLkVvZikgdGhpcy5jdXJyZW50Kys7XG4gICAgcmV0dXJuIHRva2VuO1xuICB9XG5cbiAgcHJpdmF0ZSBwZWVrKCk6IFRva2VuIHtcbiAgICByZXR1cm4gdGhpcy50b2tlbnNbdGhpcy5jdXJyZW50XTtcbiAgfVxuXG4gIHByaXZhdGUgcHJldmlvdXMoKTogVG9rZW4ge1xuICAgIHJldHVybiB0aGlzLnRva2Vuc1t0aGlzLmN1cnJlbnQgLSAxXTtcbiAgfVxuXG4gIHByaXZhdGUgY2hlY2sodHlwZTogVG9rZW5UeXBlKTogYm9vbGVhbiB7XG4gICAgcmV0dXJuIHRoaXMucGVlaygpLnR5cGUgPT09IHR5cGU7XG4gIH1cblxuICBwcml2YXRlIGVvZigpOiBib29sZWFuIHtcbiAgICByZXR1cm4gdGhpcy5jaGVjayhUb2tlblR5cGUuRW9mKTtcbiAgfVxuXG4gIHByaXZhdGUgY29uc3VtZSh0eXBlOiBUb2tlblR5cGUsIG1lc3NhZ2U6IHN0cmluZyk6IFRva2VuIHtcbiAgICBpZiAodGhpcy5jaGVjayh0eXBlKSkge1xuICAgICAgcmV0dXJuIHRoaXMuYWR2YW5jZSgpO1xuICAgIH1cblxuICAgIHJldHVybiB0aGlzLmVycm9yKFxuICAgICAgS0Vycm9yQ29kZS5VTkVYUEVDVEVEX1RPS0VOLFxuICAgICAgdGhpcy5wZWVrKCksXG4gICAgICB7IG1lc3NhZ2U6IG1lc3NhZ2UsIHRva2VuOiB0aGlzLnBlZWsoKS5sZXhlbWUgfVxuICAgICk7XG4gIH1cblxuICBwcml2YXRlIGVycm9yKGNvZGU6IEtFcnJvckNvZGVUeXBlLCB0b2tlbjogVG9rZW4sIGFyZ3M6IGFueSA9IHt9KTogYW55IHtcbiAgICB0aHJvdyBuZXcgS2FzcGVyRXJyb3IoY29kZSwgYXJncywgeyBsaW5lOiB0b2tlbi5saW5lLCBjb2w6IHRva2VuLmNvbCwgc291cmNlOiB0aGlzLnNvdXJjZSB9KTtcbiAgfVxuXG4gIHB1YmxpYyBmb3JlYWNoKHRva2VuczogVG9rZW5bXSwgc291cmNlID0gXCJcIik6IEV4cHIuRXhwciB7XG4gICAgdGhpcy5zb3VyY2UgPSBzb3VyY2U7XG4gICAgdGhpcy5jdXJyZW50ID0gMDtcbiAgICB0aGlzLnRva2VucyA9IHRva2VucztcblxuICAgIGNvbnN0IG5hbWUgPSB0aGlzLmNvbnN1bWUoVG9rZW5UeXBlLklkZW50aWZpZXIsIFwiRXhwZWN0ZWQgYW4gQGVhY2ggdmFyaWFibGVcIik7XG4gICAgY29uc3Qga2V5ID0gdGhpcy5tYXRjaChUb2tlblR5cGUuV2l0aClcbiAgICAgID8gdGhpcy5jb25zdW1lKFRva2VuVHlwZS5JZGVudGlmaWVyLCAnRXhwZWN0ZWQgYSBuYW1lIGFmdGVyIFwid2l0aFwiJykgOiBudWxsO1xuICAgIHRoaXMuY29uc3VtZShUb2tlblR5cGUuT2YsICdFeHBlY3RlZCBcIm9mXCIgaW4gQGVhY2gnKTtcbiAgICBjb25zdCBpdGVyYWJsZSA9IHRoaXMuZXhwcmVzc2lvbigpO1xuICAgIHRoaXMuY29uc3VtZShUb2tlblR5cGUuRW9mLCBcIkV4cGVjdGVkIGVuZCBvZiBAZWFjaFwiKTtcblxuICAgIHJldHVybiBuZXcgRXhwci5FYWNoKG5hbWUsIGtleSwgaXRlcmFibGUsIG5hbWUubGluZSk7XG4gIH1cblxuICBwcml2YXRlIGV4cHJlc3Npb24oKTogRXhwci5FeHByIHtcbiAgICBjb25zdCBleHByZXNzaW9uID0gdGhpcy5hc3NpZ25tZW50KCk7XG4gICAgd2hpbGUgKHRoaXMubWF0Y2goVG9rZW5UeXBlLlNlbWljb2xvbikpIHsgLyogc2tpcCBzZXBhcmF0b3JzICovIH1cbiAgICByZXR1cm4gZXhwcmVzc2lvbjtcbiAgfVxuXG4gIHByaXZhdGUgYXNzaWdubWVudCgpOiBFeHByLkV4cHIge1xuICAgIGNvbnN0IGV4cHI6IEV4cHIuRXhwciA9IHRoaXMucGlwZWxpbmUoKTtcbiAgICBjb25zdCBvcGVyYXRvciA9IHRoaXMubWF0Y2goXG4gICAgICBUb2tlblR5cGUuRXF1YWwsXG4gICAgICBUb2tlblR5cGUuUGx1c0VxdWFsLFxuICAgICAgVG9rZW5UeXBlLk1pbnVzRXF1YWwsXG4gICAgICBUb2tlblR5cGUuU3RhckVxdWFsLFxuICAgICAgVG9rZW5UeXBlLlNsYXNoRXF1YWwsXG4gICAgICBUb2tlblR5cGUuUGVyY2VudEVxdWFsXG4gICAgKTtcbiAgICBpZiAob3BlcmF0b3IpIHtcbiAgICAgIGNvbnN0IHJpZ2h0ID0gdGhpcy5hc3NpZ25tZW50KCk7XG4gICAgICAvLyBLZWVwIHRoZSBvcmlnaW5hbCB0YXJnZXQgaW4gdGhlIGNvbXBvdW5kIG9wZXJhdGlvbi4gVGhlIGludGVycHJldGVyXG4gICAgICAvLyBjYW4gdGhlbiByZXVzZSBpdHMgcmVzb2x2ZWQgcmVjZWl2ZXIgYW5kIGluZGV4IGZvciB0aGUgd3JpdGUuXG4gICAgICBjb25zdCB2YWx1ZSA9IG9wZXJhdG9yLnR5cGUgPT09IFRva2VuVHlwZS5FcXVhbFxuICAgICAgICA/IHJpZ2h0IDogbmV3IEV4cHIuQmluYXJ5KGV4cHIsIG9wZXJhdG9yLCByaWdodCwgb3BlcmF0b3IubGluZSk7XG4gICAgICBpZiAoZXhwciBpbnN0YW5jZW9mIEV4cHIuVmFyaWFibGUpIHJldHVybiBuZXcgRXhwci5Bc3NpZ24oZXhwci5uYW1lLCB2YWx1ZSwgZXhwci5saW5lKTtcbiAgICAgIGlmIChleHByIGluc3RhbmNlb2YgRXhwci5HZXQpIHJldHVybiBuZXcgRXhwci5TZXQoZXhwci5lbnRpdHksIGV4cHIua2V5LCB2YWx1ZSwgZXhwci5saW5lKTtcbiAgICAgIHRoaXMuZXJyb3IoS0Vycm9yQ29kZS5JTlZBTElEX0xWQUxVRSwgb3BlcmF0b3IpO1xuICAgIH1cbiAgICByZXR1cm4gZXhwcjtcbiAgfVxuXG4gIHByaXZhdGUgcGlwZWxpbmUoKTogRXhwci5FeHByIHtcbiAgICBsZXQgZXhwciA9IHRoaXMudGVybmFyeSgpO1xuICAgIHdoaWxlICh0aGlzLm1hdGNoKFRva2VuVHlwZS5QaXBlbGluZSkpIHtcbiAgICAgIGNvbnN0IHJpZ2h0ID0gdGhpcy50ZXJuYXJ5KCk7XG4gICAgICBleHByID0gbmV3IEV4cHIuUGlwZWxpbmUoZXhwciwgcmlnaHQsIGV4cHIubGluZSk7XG4gICAgfVxuICAgIHJldHVybiBleHByO1xuICB9XG5cbiAgcHJpdmF0ZSB0ZXJuYXJ5KCk6IEV4cHIuRXhwciB7XG4gICAgY29uc3QgZXhwciA9IHRoaXMubnVsbENvYWxlc2NpbmcoKTtcbiAgICBpZiAodGhpcy5tYXRjaChUb2tlblR5cGUuUXVlc3Rpb24pKSB7XG4gICAgICBjb25zdCB0aGVuRXhwcjogRXhwci5FeHByID0gdGhpcy50ZXJuYXJ5KCk7XG4gICAgICB0aGlzLmNvbnN1bWUoVG9rZW5UeXBlLkNvbG9uLCBgRXhwZWN0ZWQgXCI6XCIgYWZ0ZXIgdGVybmFyeSA/IGV4cHJlc3Npb25gKTtcbiAgICAgIGNvbnN0IGVsc2VFeHByOiBFeHByLkV4cHIgPSB0aGlzLnRlcm5hcnkoKTtcbiAgICAgIHJldHVybiBuZXcgRXhwci5UZXJuYXJ5KGV4cHIsIHRoZW5FeHByLCBlbHNlRXhwciwgZXhwci5saW5lKTtcbiAgICB9XG4gICAgcmV0dXJuIGV4cHI7XG4gIH1cblxuICBwcml2YXRlIG51bGxDb2FsZXNjaW5nKCk6IEV4cHIuRXhwciB7XG4gICAgY29uc3QgZXhwciA9IHRoaXMuYmluYXJ5KCk7XG4gICAgaWYgKHRoaXMubWF0Y2goVG9rZW5UeXBlLlF1ZXN0aW9uUXVlc3Rpb24pKSB7XG4gICAgICBjb25zdCByaWdodEV4cHI6IEV4cHIuRXhwciA9IHRoaXMubnVsbENvYWxlc2NpbmcoKTtcbiAgICAgIHJldHVybiBuZXcgRXhwci5OdWxsQ29hbGVzY2luZyhleHByLCByaWdodEV4cHIsIGV4cHIubGluZSk7XG4gICAgfVxuICAgIHJldHVybiBleHByO1xuICB9XG5cbiAgcHJpdmF0ZSBiaW5hcnkobWluID0gMSk6IEV4cHIuRXhwciB7XG4gICAgbGV0IGxlZnQgPSB0aGlzLnVuYXJ5KCk7XG4gICAgd2hpbGUgKHRydWUpIHtcbiAgICAgIGNvbnN0IHJhbmsgPSBwcmVjZWRlbmNlW3RoaXMucGVlaygpLnR5cGVdO1xuICAgICAgaWYgKCFyYW5rIHx8IHJhbmsgPCBtaW4pIHJldHVybiBsZWZ0O1xuICAgICAgY29uc3Qgb3BlcmF0b3IgPSB0aGlzLmFkdmFuY2UoKTtcbiAgICAgIGNvbnN0IHJpZ2h0ID0gdGhpcy5iaW5hcnkocmFuayArIDEpO1xuICAgICAgY29uc3QgTm9kZSA9IG9wZXJhdG9yLnR5cGUgPT09IFRva2VuVHlwZS5BbmQgfHwgb3BlcmF0b3IudHlwZSA9PT0gVG9rZW5UeXBlLk9yXG4gICAgICAgID8gRXhwci5Mb2dpY2FsIDogRXhwci5CaW5hcnk7XG4gICAgICBsZWZ0ID0gbmV3IE5vZGUobGVmdCwgb3BlcmF0b3IsIHJpZ2h0LCBvcGVyYXRvci5saW5lKTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHVuYXJ5KCk6IEV4cHIuRXhwciB7XG4gICAgY29uc3Qgb3BlcmF0b3IgPSB0aGlzLm1hdGNoKFxuICAgICAgVG9rZW5UeXBlLlR5cGVvZixcbiAgICAgIFRva2VuVHlwZS5NaW51cyxcbiAgICAgIFRva2VuVHlwZS5CYW5nLFxuICAgICAgVG9rZW5UeXBlLlRpbGRlLFxuICAgICAgVG9rZW5UeXBlLkRvbGxhcixcbiAgICAgIFRva2VuVHlwZS5QbHVzUGx1cyxcbiAgICAgIFRva2VuVHlwZS5NaW51c01pbnVzXG4gICAgKTtcbiAgICBpZiAob3BlcmF0b3IpIHtcbiAgICAgIGNvbnN0IHJpZ2h0OiBFeHByLkV4cHIgPSB0aGlzLnVuYXJ5KCk7XG4gICAgICByZXR1cm4gb3BlcmF0b3IudHlwZSA9PT0gVG9rZW5UeXBlLlR5cGVvZlxuICAgICAgICA/IG5ldyBFeHByLlR5cGVvZihyaWdodCwgb3BlcmF0b3IubGluZSkgOiBuZXcgRXhwci5VbmFyeShvcGVyYXRvciwgcmlnaHQsIG9wZXJhdG9yLmxpbmUpO1xuICAgIH1cbiAgICBjb25zdCBleHByID0gdGhpcy5jYWxsKCk7XG4gICAgY29uc3QgcG9zdGZpeCA9IHRoaXMubWF0Y2goVG9rZW5UeXBlLlBsdXNQbHVzLCBUb2tlblR5cGUuTWludXNNaW51cyk7XG4gICAgcmV0dXJuIHBvc3RmaXhcbiAgICAgID8gbmV3IEV4cHIuUG9zdGZpeChleHByLCBwb3N0Zml4LnR5cGUgPT09IFRva2VuVHlwZS5QbHVzUGx1cyA/IDEgOiAtMSwgZXhwci5saW5lKSA6IGV4cHI7XG4gIH1cblxuICBwcml2YXRlIGNhbGwoKTogRXhwci5FeHByIHtcbiAgICBsZXQgY29uc3RydWN0ID0gdGhpcy5tYXRjaChUb2tlblR5cGUuTmV3KTtcbiAgICBsZXQgZXhwciA9IHRoaXMucHJpbWFyeSgpO1xuICAgIHdoaWxlICh0cnVlKSB7XG4gICAgICBjb25zdCBvcHRpb25hbCA9IHRoaXMubWF0Y2goVG9rZW5UeXBlLlF1ZXN0aW9uRG90KTtcbiAgICAgIGlmICh0aGlzLm1hdGNoKFRva2VuVHlwZS5MZWZ0UGFyZW4pKSB7XG4gICAgICAgIC8vIE9ubHkgdGhlIGZpcnN0IGFyZ3VtZW50IGxpc3QgYmVsb25ncyB0byB0aGUgY29uc3RydWN0b3IuXG4gICAgICAgIGV4cHIgPSB0aGlzLmZpbmlzaENhbGwoZXhwciwgISFvcHRpb25hbCwgY29uc3RydWN0KTtcbiAgICAgICAgY29uc3RydWN0ID0gdW5kZWZpbmVkO1xuICAgICAgfSBlbHNlIGlmICh0aGlzLm1hdGNoKFRva2VuVHlwZS5MZWZ0QnJhY2tldCkpIHtcbiAgICAgICAgZXhwciA9IHRoaXMuYnJhY2tldEdldChleHByLCBvcHRpb25hbCA/PyB0aGlzLnByZXZpb3VzKCkpO1xuICAgICAgfSBlbHNlIGlmIChvcHRpb25hbCB8fCB0aGlzLm1hdGNoKFRva2VuVHlwZS5Eb3QpKSB7XG4gICAgICAgIGV4cHIgPSB0aGlzLmRvdEdldChleHByLCB0aGlzLnByZXZpb3VzKCkpO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgcmV0dXJuIGNvbnN0cnVjdCA/IG5ldyBFeHByLk5ldyhleHByLCBbXSwgY29uc3RydWN0LmxpbmUpIDogZXhwcjtcbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICAvLyBQcm9iZSBhIHBhcmVudGhlc2l6ZWQgcGFyYW1ldGVyIGxpc3Qgd2l0aG91dCBjb25zdW1pbmcgYSBncm91cGluZy5cbiAgcHJpdmF0ZSBhcnJvd1BhcmFtcygpOiBUb2tlbltdIHwgdW5kZWZpbmVkIHtcbiAgICBsZXQgaSA9IHRoaXMuY3VycmVudDtcbiAgICBjb25zdCBwYXJhbXM6IFRva2VuW10gPSBbXTtcbiAgICBpZiAodGhpcy50b2tlbnNbaV0udHlwZSAhPT0gVG9rZW5UeXBlLlJpZ2h0UGFyZW4pIHtcbiAgICAgIHdoaWxlICh0cnVlKSB7XG4gICAgICAgIGlmICh0aGlzLnRva2Vuc1tpXS50eXBlICE9PSBUb2tlblR5cGUuSWRlbnRpZmllcikgcmV0dXJuO1xuICAgICAgICBwYXJhbXMucHVzaCh0aGlzLnRva2Vuc1tpKytdKTtcbiAgICAgICAgaWYgKHRoaXMudG9rZW5zW2ldLnR5cGUgIT09IFRva2VuVHlwZS5Db21tYSkgYnJlYWs7XG4gICAgICAgIGkrKztcbiAgICAgIH1cbiAgICB9XG4gICAgaWYgKHRoaXMudG9rZW5zW2ldLnR5cGUgIT09IFRva2VuVHlwZS5SaWdodFBhcmVuIHx8IHRoaXMudG9rZW5zW2kgKyAxXS50eXBlICE9PSBUb2tlblR5cGUuQXJyb3cpIHJldHVybjtcbiAgICB0aGlzLmN1cnJlbnQgPSBpICsgMjtcbiAgICByZXR1cm4gcGFyYW1zO1xuICB9XG5cbiAgLy8gQ2FsbHMsIGxpc3RzIGFuZCBkaWN0aW9uYXJpZXMgc2hhcmUgc2VwYXJhdG9yIGFuZCBzcHJlYWQgc3ludGF4LlxuICBwcml2YXRlIGVudHJpZXMoY2xvc2U6IFRva2VuVHlwZSwgbWVzc2FnZTogc3RyaW5nKTogRXhwci5FeHByW10ge1xuICAgIGNvbnN0IHZhbHVlczogRXhwci5FeHByW10gPSBbXTtcbiAgICBpZiAoIXRoaXMuY2hlY2soY2xvc2UpKSB7XG4gICAgICBkbyB7XG4gICAgICAgIGlmICh0aGlzLm1hdGNoKFRva2VuVHlwZS5Eb3REb3REb3QpKSB7XG4gICAgICAgICAgdmFsdWVzLnB1c2gobmV3IEV4cHIuU3ByZWFkKHRoaXMuZXhwcmVzc2lvbigpLCB0aGlzLnByZXZpb3VzKCkubGluZSkpO1xuICAgICAgICB9IGVsc2UgaWYgKGNsb3NlID09PSBUb2tlblR5cGUuUmlnaHRCcmFjZSkge1xuICAgICAgICAgIGNvbnN0IGtleSA9IHRoaXMucHJvcGVydHlLZXkoKTtcbiAgICAgICAgICBjb25zdCB2YWx1ZSA9IHRoaXMubWF0Y2goVG9rZW5UeXBlLkNvbG9uKSA/IHRoaXMuZXhwcmVzc2lvbigpIDogbmV3IEV4cHIuVmFyaWFibGUoa2V5LCBrZXkubGluZSk7XG4gICAgICAgICAgdmFsdWVzLnB1c2gobmV3IEV4cHIuU2V0KG51bGwsIG5ldyBFeHByLktleShrZXksIGtleS5saW5lKSwgdmFsdWUsIGtleS5saW5lKSk7XG4gICAgICAgIH0gZWxzZSB2YWx1ZXMucHVzaCh0aGlzLmV4cHJlc3Npb24oKSk7XG4gICAgICB9IHdoaWxlICh0aGlzLm1hdGNoKFRva2VuVHlwZS5Db21tYSkpO1xuICAgIH1cbiAgICB0aGlzLmNvbnN1bWUoY2xvc2UsIG1lc3NhZ2UpO1xuICAgIHJldHVybiB2YWx1ZXM7XG4gIH1cblxuICBwcml2YXRlIGZpbmlzaENhbGwoY2FsbGVlOiBFeHByLkV4cHIsIG9wdGlvbmFsOiBib29sZWFuLCBjb25zdHJ1Y3Q/OiBUb2tlbik6IEV4cHIuRXhwciB7XG4gICAgY29uc3QgYXJncyA9IHRoaXMuZW50cmllcyhUb2tlblR5cGUuUmlnaHRQYXJlbiwgJ0V4cGVjdGVkIFwiKVwiIGFmdGVyIGFyZ3VtZW50cycpO1xuICAgIGlmIChjb25zdHJ1Y3QpIHJldHVybiBuZXcgRXhwci5OZXcoY2FsbGVlLCBhcmdzLCBjb25zdHJ1Y3QubGluZSk7XG4gICAgY29uc3QgY2xvc2UgPSB0aGlzLnByZXZpb3VzKCk7XG4gICAgcmV0dXJuIG5ldyBFeHByLkNhbGwoY2FsbGVlLCBjbG9zZSwgYXJncywgY2xvc2UubGluZSwgb3B0aW9uYWwpO1xuICB9XG5cbiAgcHJpdmF0ZSBwcm9wZXJ0eU5hbWUoKSB7XG4gICAgY29uc3QgdG9rZW4gPSB0aGlzLnBlZWsoKTtcbiAgICAvLyBUaGUgc3ltYm9saWMgJiYgYW5kIHx8IHRva2VucyBzaGFyZSBJRHMgd2l0aCBrZXl3b3JkIGFsaWFzZXMuXG4gICAgcmV0dXJuIHRva2VuLnR5cGUgPT09IFRva2VuVHlwZS5JZGVudGlmaWVyIHx8ICh0b2tlbi50eXBlID49IFRva2VuVHlwZS5BbmQgJiYgdG9rZW4ubGl0ZXJhbCAhPSBudWxsKTtcbiAgfVxuXG4gIHByaXZhdGUgZG90R2V0KGV4cHI6IEV4cHIuRXhwciwgb3BlcmF0b3I6IFRva2VuKTogRXhwci5FeHByIHtcbiAgICBjb25zdCBuYW1lID0gdGhpcy5wcm9wZXJ0eU5hbWUoKSA/IHRoaXMuYWR2YW5jZSgpXG4gICAgICA6IHRoaXMuY29uc3VtZShUb2tlblR5cGUuSWRlbnRpZmllciwgXCJFeHBlY3QgcHJvcGVydHkgbmFtZSBhZnRlciAnLidcIik7XG4gICAgY29uc3Qga2V5OiBFeHByLktleSA9IG5ldyBFeHByLktleShuYW1lLCBuYW1lLmxpbmUpO1xuICAgIHJldHVybiBuZXcgRXhwci5HZXQoZXhwciwga2V5LCBvcGVyYXRvci50eXBlLCBuYW1lLmxpbmUpO1xuICB9XG5cbiAgcHJpdmF0ZSBicmFja2V0R2V0KGV4cHI6IEV4cHIuRXhwciwgb3BlcmF0b3I6IFRva2VuKTogRXhwci5FeHByIHtcbiAgICBjb25zdCBrZXkgPSB0aGlzLmV4cHJlc3Npb24oKTtcbiAgICB0aGlzLmNvbnN1bWUoVG9rZW5UeXBlLlJpZ2h0QnJhY2tldCwgJ0V4cGVjdGVkIFwiXVwiIGFmdGVyIGFuIGluZGV4Jyk7XG4gICAgcmV0dXJuIG5ldyBFeHByLkdldChleHByLCBrZXksIG9wZXJhdG9yLnR5cGUsIG9wZXJhdG9yLmxpbmUpO1xuICB9XG5cbiAgcHJpdmF0ZSBwcmltYXJ5KCk6IEV4cHIuRXhwciB7XG4gICAgY29uc3QgdG9rZW4gPSB0aGlzLmFkdmFuY2UoKTtcbiAgICBjb25zdCBsaW5lID0gdG9rZW4ubGluZTtcbiAgICBzd2l0Y2ggKHRva2VuLnR5cGUpIHtcbiAgICAgIGNhc2UgVG9rZW5UeXBlLkZhbHNlOiByZXR1cm4gbmV3IEV4cHIuTGl0ZXJhbChmYWxzZSwgbGluZSk7XG4gICAgICBjYXNlIFRva2VuVHlwZS5UcnVlOiByZXR1cm4gbmV3IEV4cHIuTGl0ZXJhbCh0cnVlLCBsaW5lKTtcbiAgICAgIGNhc2UgVG9rZW5UeXBlLk51bGw6IHJldHVybiBuZXcgRXhwci5MaXRlcmFsKG51bGwsIGxpbmUpO1xuICAgICAgY2FzZSBUb2tlblR5cGUuVW5kZWZpbmVkOiByZXR1cm4gbmV3IEV4cHIuTGl0ZXJhbCh1bmRlZmluZWQsIGxpbmUpO1xuICAgICAgY2FzZSBUb2tlblR5cGUuTnVtYmVyOlxuICAgICAgY2FzZSBUb2tlblR5cGUuU3RyaW5nOiByZXR1cm4gbmV3IEV4cHIuTGl0ZXJhbCh0b2tlbi5saXRlcmFsLCBsaW5lKTtcbiAgICAgIGNhc2UgVG9rZW5UeXBlLlRlbXBsYXRlOiByZXR1cm4gbmV3IEV4cHIuVGVtcGxhdGUodG9rZW4ubGl0ZXJhbCwgbGluZSk7XG4gICAgICBjYXNlIFRva2VuVHlwZS5JZGVudGlmaWVyOlxuICAgICAgICBpZiAodGhpcy5tYXRjaChUb2tlblR5cGUuQXJyb3cpKSByZXR1cm4gbmV3IEV4cHIuQXJyb3dGdW5jdGlvbihbdG9rZW5dLCB0aGlzLmV4cHJlc3Npb24oKSwgbGluZSk7XG4gICAgICAgIHJldHVybiBuZXcgRXhwci5WYXJpYWJsZSh0b2tlbiwgbGluZSk7XG4gICAgICBjYXNlIFRva2VuVHlwZS5MZWZ0UGFyZW46IHtcbiAgICAgICAgY29uc3QgcGFyYW1zID0gdGhpcy5hcnJvd1BhcmFtcygpO1xuICAgICAgICBpZiAocGFyYW1zKSByZXR1cm4gbmV3IEV4cHIuQXJyb3dGdW5jdGlvbihwYXJhbXMsIHRoaXMuZXhwcmVzc2lvbigpLCB0aGlzLnByZXZpb3VzKCkubGluZSk7XG4gICAgICAgIGNvbnN0IGV4cHIgPSB0aGlzLmV4cHJlc3Npb24oKTtcbiAgICAgICAgdGhpcy5jb25zdW1lKFRva2VuVHlwZS5SaWdodFBhcmVuLCAnRXhwZWN0ZWQgXCIpXCIgYWZ0ZXIgZXhwcmVzc2lvbicpO1xuICAgICAgICByZXR1cm4gbmV3IEV4cHIuR3JvdXBpbmcoZXhwciwgZXhwci5saW5lKTtcbiAgICAgIH1cbiAgICAgIGNhc2UgVG9rZW5UeXBlLkxlZnRCcmFjZTogcmV0dXJuIHRoaXMuZGljdGlvbmFyeSgpO1xuICAgICAgY2FzZSBUb2tlblR5cGUuTGVmdEJyYWNrZXQ6IHtcbiAgICAgICAgY29uc3QgdmFsdWVzID0gdGhpcy5lbnRyaWVzKFRva2VuVHlwZS5SaWdodEJyYWNrZXQsICdFeHBlY3RlZCBcIl1cIiBhZnRlciBhcnJheScpO1xuICAgICAgICByZXR1cm4gbmV3IEV4cHIuTGlzdCh2YWx1ZXMsIHZhbHVlcy5sZW5ndGggPyBsaW5lIDogdGhpcy5wcmV2aW91cygpLmxpbmUpO1xuICAgICAgfVxuICAgICAgY2FzZSBUb2tlblR5cGUuVm9pZDogcmV0dXJuIG5ldyBFeHByLlZvaWQodGhpcy5leHByZXNzaW9uKCksIHRoaXMucHJldmlvdXMoKS5saW5lKTtcbiAgICAgIGNhc2UgVG9rZW5UeXBlLkRlYnVnOiByZXR1cm4gbmV3IEV4cHIuRGVidWcodGhpcy5leHByZXNzaW9uKCksIHRoaXMucHJldmlvdXMoKS5saW5lKTtcbiAgICAgIGRlZmF1bHQ6IHJldHVybiB0aGlzLmVycm9yKEtFcnJvckNvZGUuRVhQRUNURURfRVhQUkVTU0lPTiwgdG9rZW4sIHsgdG9rZW46IHRva2VuLmxleGVtZSB9KTtcbiAgICB9XG4gIH1cblxuICBwdWJsaWMgZGljdGlvbmFyeSgpOiBFeHByLkV4cHIge1xuICAgIGNvbnN0IGxpbmUgPSB0aGlzLnByZXZpb3VzKCkubGluZTtcbiAgICBjb25zdCBwcm9wZXJ0aWVzID0gdGhpcy5lbnRyaWVzKFRva2VuVHlwZS5SaWdodEJyYWNlLCAnRXhwZWN0ZWQgXCJ9XCIgYWZ0ZXIgb2JqZWN0Jyk7XG4gICAgcmV0dXJuIG5ldyBFeHByLkRpY3Rpb25hcnkocHJvcGVydGllcywgcHJvcGVydGllcy5sZW5ndGggPyBsaW5lIDogdGhpcy5wcmV2aW91cygpLmxpbmUpO1xuICB9XG5cbiAgcHJpdmF0ZSBwcm9wZXJ0eUtleSgpOiBUb2tlbiB7XG4gICAgY29uc3Qga2V5ID0gdGhpcy5wZWVrKCk7XG4gICAgY29uc3QgbmFtZWQgPSB0aGlzLnByb3BlcnR5TmFtZSgpICYmIHRoaXMudG9rZW5zW3RoaXMuY3VycmVudCArIDFdLnR5cGUgPT09IFRva2VuVHlwZS5Db2xvbjtcbiAgICBpZiAoIW5hbWVkICYmIGtleS50eXBlICE9PSBUb2tlblR5cGUuSWRlbnRpZmllciAmJiBrZXkudHlwZSAhPT0gVG9rZW5UeXBlLlN0cmluZyAmJiBrZXkudHlwZSAhPT0gVG9rZW5UeXBlLk51bWJlcikge1xuICAgICAgdGhpcy5lcnJvcihLRXJyb3JDb2RlLklOVkFMSURfRElDVElPTkFSWV9LRVksIGtleSwgeyB0b2tlbjoga2V5LmxleGVtZSB9KTtcbiAgICB9XG4gICAgcmV0dXJuIHRoaXMuYWR2YW5jZSgpO1xuICB9XG59XG4iLCJpbXBvcnQgeyBVTkVYUEVDVEVEX0VPRiwgVU5URVJNSU5BVEVEX0NPTU1FTlQsIFVOVEVSTUlOQVRFRF9TVFJJTkcgfSBmcm9tIFwiLi90eXBlcy9jb2Rlc1wiO1xuaW1wb3J0IHsgS2FzcGVyRXJyb3IsIHR5cGUgS2FzcGVyRXJyb3JPcHRpb25zIH0gZnJvbSBcIi4vdHlwZXMvZXJyb3JcIjtcblxuLy8gRW5kIG9mZnNldCBhZnRlciBhIGNvbW1lbnQgc3RhcnRpbmcgYXQgdGhlIHNsYXNoLCB6ZXJvIGZvciBkaXZpc2lvbixcbi8vIG9yIC0xIGZvciBhbiB1bnRlcm1pbmF0ZWQgYmxvY2suIExpbmUgY29tbWVudHMgY2FuIGVuZCBhdCBFT0YuXG5leHBvcnQgZnVuY3Rpb24gY29tbWVudEVuZCh0ZXh0OiBzdHJpbmcsIHNsYXNoOiBudW1iZXIpIHtcbiAgY29uc3Qga2luZCA9IHRleHRbc2xhc2ggKyAxXTtcbiAgaWYgKGtpbmQgIT09IFwiL1wiICYmIGtpbmQgIT09IFwiKlwiKSByZXR1cm4gMDtcbiAgY29uc3QgbGluZSA9IGtpbmQgPT09IFwiL1wiO1xuICBjb25zdCBlbmQgPSB0ZXh0LmluZGV4T2YobGluZSA/IFwiXFxuXCIgOiBcIiovXCIsIHNsYXNoICsgMik7XG4gIHJldHVybiBlbmQgPCAwID8gKGxpbmUgPyB0ZXh0Lmxlbmd0aCA6IC0xKSA6IGVuZCArIChsaW5lID8gMSA6IDIpO1xufVxuXG4vLyBzdGFydCBwb2ludHMganVzdCBwYXN0IHRoZSBvcGVuZXIuIENvdW50IGluZGl2aWR1YWwgb2JqZWN0IGJyYWNlcywgaWdub3Jpbmdcbi8vIGRlbGltaXRlcnMgaW5zaWRlIHRoZSBzdHJpbmcgYW5kIGNvbW1lbnQgZm9ybXMgYWNjZXB0ZWQgYnkgU2Nhbm5lci5cbmV4cG9ydCBmdW5jdGlvbiBpbnRlcnBvbGF0aW9uRW5kKHRleHQ6IHN0cmluZywgc3RhcnQ6IG51bWJlciwgcmF3PzogS2FzcGVyRXJyb3JPcHRpb25zKSB7XG4gIGxldCBkZXB0aCA9IDAsIHF1b3RlID0gXCJcIjtcbiAgZm9yIChsZXQgaSA9IHN0YXJ0OyBpIDwgdGV4dC5sZW5ndGg7IGkrKykge1xuICAgIGxldCBjID0gdGV4dFtpXTtcbiAgICBpZiAocmF3ICYmIGMgPT09IFwiJlwiKSB7XG4gICAgICBpZiAodGV4dC5zdGFydHNXaXRoKFwiJnF1b3Q7XCIsIGkpKSBjID0gJ1wiJztcbiAgICAgIGlmICh0ZXh0LnN0YXJ0c1dpdGgoXCImYXBvcztcIiwgaSkpIGMgPSBcIidcIjtcbiAgICB9XG4gICAgaWYgKHF1b3RlKSB7XG4gICAgICBpZiAoYyA9PT0gcXVvdGUpIHF1b3RlID0gXCJcIjtcbiAgICB9IGVsc2UgaWYgKGMgPT09ICdcIicgfHwgYyA9PT0gXCInXCIgfHwgYyA9PT0gXCJgXCIpIHF1b3RlID0gYztcbiAgICBlbHNlIGlmIChjID09PSBcIntcIikgZGVwdGgrKztcbiAgICBlbHNlIGlmIChjID09PSBcIn1cIikge1xuICAgICAgaWYgKGRlcHRoKSBkZXB0aC0tO1xuICAgICAgZWxzZSBpZiAodGV4dFtzdGFydCAtIDJdID09PSBcIiRcIiB8fCB0ZXh0W2kgKyAxXSA9PT0gXCJ9XCIpIHJldHVybiBpO1xuICAgIH0gZWxzZSBpZiAoYyA9PT0gXCIvXCIpIHtcbiAgICAgIGNvbnN0IGVuZCA9IGNvbW1lbnRFbmQodGV4dCwgaSk7XG4gICAgICBpZiAoZW5kIDwgMCkgdGhyb3cgbmV3IEthc3BlckVycm9yKFVOVEVSTUlOQVRFRF9DT01NRU5ULCB7fSwgcmF3KTtcbiAgICAgIGlmIChlbmQpIGkgPSBlbmQgLSAxO1xuICAgIH1cbiAgfVxuICBpZiAocXVvdGUpIHRocm93IG5ldyBLYXNwZXJFcnJvcihVTlRFUk1JTkFURURfU1RSSU5HLCB7IHF1b3RlOiBxdW90ZSB9LCByYXcpO1xuICB0aHJvdyBuZXcgS2FzcGVyRXJyb3IoVU5FWFBFQ1RFRF9FT0YsIHsgZW9mRXJyb3I6IFwiVW5jbG9zZWQgaW50ZXJwb2xhdGlvblwiIH0sIHJhdyk7XG59XG4iLCJleHBvcnQgZnVuY3Rpb24gaXNEaWdpdChjaGFyOiBzdHJpbmcpOiBib29sZWFuIHtcbiAgcmV0dXJuIGNoYXIgPj0gXCIwXCIgJiYgY2hhciA8PSBcIjlcIjtcbn1cblxuZXhwb3J0IGZ1bmN0aW9uIGlzQWxwaGEoY2hhcjogc3RyaW5nKTogYm9vbGVhbiB7XG4gIHJldHVybiAoXG4gICAgKGNoYXIgPj0gXCJhXCIgJiYgY2hhciA8PSBcInpcIikgfHwgKGNoYXIgPj0gXCJBXCIgJiYgY2hhciA8PSBcIlpcIikgfHwgY2hhciA9PT0gXCIkXCIgfHwgY2hhciA9PT0gXCJfXCJcbiAgKTtcbn1cblxuZXhwb3J0IGZ1bmN0aW9uIGlzQWxwaGFOdW1lcmljKGNoYXI6IHN0cmluZyk6IGJvb2xlYW4ge1xuICByZXR1cm4gaXNBbHBoYShjaGFyKSB8fCBpc0RpZ2l0KGNoYXIpO1xufVxuIiwiaW1wb3J0IHsgY29tbWVudEVuZCB9IGZyb20gXCIuL2ludGVycG9sYXRpb25cIjtcbmltcG9ydCAqIGFzIFV0aWxzIGZyb20gXCIuL3V0aWxzXCI7XG5pbXBvcnQgeyBkZWZpbml0aW9ucywgVG9rZW4sIFRva2VuVHlwZSB9IGZyb20gXCIuL3R5cGVzL3Rva2VuXCI7XG5pbXBvcnQgKiBhcyBLRXJyb3JDb2RlIGZyb20gXCIuL3R5cGVzL2NvZGVzXCI7XG5pbXBvcnQgeyBLYXNwZXJFcnJvciwgS0Vycm9yQ29kZVR5cGUgfSBmcm9tIFwiLi90eXBlcy9lcnJvclwiO1xuXG5pbnRlcmZhY2UgT3BlcmF0b3Ige1xuICB0eXBlPzogVG9rZW5UeXBlO1xuICBuZXh0OiBPcGVyYXRvcltdIHwgdW5kZWZpbmVkO1xufVxuXG4vLyBFYWNoIHByZWZpeCBvZiBhIG11bHRpLWNoYXJhY3RlciBvcGVyYXRvciBpcyBpdHNlbGYgYSB2YWxpZCB0b2tlbi5cbi8vIEJ1aWxkIGEgcHJlZml4IHRyZWUgb25jZSB0byBtYXRjaCB0aGUgbG9uZ2VzdCBzcGVsbGluZyB3aXRob3V0IG1ha2luZ1xuLy8gdGVtcG9yYXJ5IHN1YnN0cmluZ3Mgb24gZWFjaCBzY2FuLlxuZnVuY3Rpb24gbG9va3VwVGFibGVzKCkge1xuICBjb25zdCB3b3JkczogUmVjb3JkPHN0cmluZywgVG9rZW5UeXBlPiA9IE9iamVjdC5jcmVhdGUobnVsbCk7XG4gIGNvbnN0IHJvb3Q6IE9wZXJhdG9yID0geyBuZXh0OiB1bmRlZmluZWQgfTtcbiAgZm9yIChjb25zdCBbbmFtZSwgLi4uc3ltYm9sc10gb2YgZGVmaW5pdGlvbnMpIHtcbiAgICBjb25zdCB0eXBlID0gVG9rZW5UeXBlW25hbWVdO1xuICAgIGlmICh0eXBlID49IFRva2VuVHlwZS5BbmQpIHdvcmRzW25hbWUudG9Mb3dlckNhc2UoKV0gPSB0eXBlO1xuICAgIGZvciAoY29uc3Qgc3ltYm9sIG9mIHN5bWJvbHMpIHtcbiAgICAgIGxldCBub2RlID0gcm9vdDtcbiAgICAgIGZvciAoY29uc3QgY2hhciBvZiBzeW1ib2wpIHtcbiAgICAgICAgY29uc3QgbmV4dCA9IG5vZGUubmV4dCA/Pz0gW107XG4gICAgICAgIG5vZGUgPSBuZXh0W2NoYXIuY2hhckNvZGVBdCgwKV0gPz89IHsgbmV4dDogdW5kZWZpbmVkIH07XG4gICAgICB9XG4gICAgICBub2RlLnR5cGUgPSB0eXBlO1xuICAgIH1cbiAgfVxuICByZXR1cm4geyB3b3Jkczogd29yZHMsIG9wZXJhdG9yczogcm9vdC5uZXh0IH07XG59XG5jb25zdCB0YWJsZXMgPSAvKiBAX19QVVJFX18gKi8gbG9va3VwVGFibGVzKCk7XG5cbmV4cG9ydCBjbGFzcyBTY2FubmVyIHtcbiAgLyoqIHNjcmlwdHMgc291cmNlIGNvZGUgKi9cbiAgcHVibGljIHNvdXJjZTogc3RyaW5nO1xuICAvKiogY29udGFpbnMgdGhlIHNvdXJjZSBjb2RlIHJlcHJlc2VudGVkIGFzIGxpc3Qgb2YgdG9rZW5zICovXG4gIHB1YmxpYyB0b2tlbnM6IFRva2VuW107XG4gIC8qKiBwb2ludHMgdG8gdGhlIGN1cnJlbnQgY2hhcmFjdGVyIGJlaW5nIHRva2VuaXplZCAqL1xuICBwcml2YXRlIGN1cnJlbnQ6IG51bWJlcjtcbiAgLyoqIHBvaW50cyB0byB0aGUgc3RhcnQgb2YgdGhlIHRva2VuICAqL1xuICBwcml2YXRlIHN0YXJ0OiBudW1iZXI7XG4gIC8qKiBjdXJyZW50IGxpbmUgb2Ygc291cmNlIGNvZGUgYmVpbmcgdG9rZW5pemVkICovXG4gIHByaXZhdGUgbGluZTogbnVtYmVyO1xuICAvKiogY3VycmVudCBjb2x1bW4gb2YgdGhlIGNoYXJhY3RlciBiZWluZyB0b2tlbml6ZWQgKi9cbiAgcHJpdmF0ZSBjb2w6IG51bWJlcjtcblxuICBwdWJsaWMgc2Nhbihzb3VyY2U6IHN0cmluZyk6IFRva2VuW10ge1xuICAgIHRoaXMuc291cmNlID0gc291cmNlO1xuICAgIHRoaXMudG9rZW5zID0gW107XG4gICAgdGhpcy5jdXJyZW50ID0gMDtcbiAgICB0aGlzLnN0YXJ0ID0gMDtcbiAgICB0aGlzLmxpbmUgPSAxO1xuICAgIHRoaXMuY29sID0gMTtcblxuICAgIHdoaWxlICghdGhpcy5lb2YoKSkge1xuICAgICAgdGhpcy5zdGFydCA9IHRoaXMuY3VycmVudDtcbiAgICAgIHRoaXMuZ2V0VG9rZW4oKTtcbiAgICB9XG4gICAgdGhpcy50b2tlbnMucHVzaChuZXcgVG9rZW4oVG9rZW5UeXBlLkVvZiwgXCJcIiwgbnVsbCwgdGhpcy5saW5lLCAwKSk7XG4gICAgcmV0dXJuIHRoaXMudG9rZW5zO1xuICB9XG5cbiAgcHJpdmF0ZSBlb2YoKTogYm9vbGVhbiB7XG4gICAgcmV0dXJuIHRoaXMuY3VycmVudCA+PSB0aGlzLnNvdXJjZS5sZW5ndGg7XG4gIH1cblxuICBwcml2YXRlIGFkdmFuY2UoKTogc3RyaW5nIHtcbiAgICBjb25zdCBjaGFyID0gdGhpcy5zb3VyY2VbdGhpcy5jdXJyZW50KytdO1xuICAgIGlmIChjaGFyID09PSBcIlxcblwiKSB7XG4gICAgICB0aGlzLmxpbmUrKztcbiAgICAgIHRoaXMuY29sID0gMTtcbiAgICB9IGVsc2UgdGhpcy5jb2wrKztcbiAgICByZXR1cm4gY2hhcjtcbiAgfVxuXG4gIHByaXZhdGUgYWRkVG9rZW4odG9rZW5UeXBlOiBUb2tlblR5cGUsIGxpdGVyYWw6IGFueSk6IHZvaWQge1xuICAgIGNvbnN0IHRleHQgPSB0aGlzLnNvdXJjZS5zdWJzdHJpbmcodGhpcy5zdGFydCwgdGhpcy5jdXJyZW50KTtcbiAgICB0aGlzLnRva2Vucy5wdXNoKG5ldyBUb2tlbih0b2tlblR5cGUsIHRleHQsIGxpdGVyYWwsIHRoaXMubGluZSwgdGhpcy5jb2wpKTtcbiAgfVxuXG4gIHByaXZhdGUgcGVlayhvZmZzZXQgPSAwKTogc3RyaW5nIHtcbiAgICByZXR1cm4gdGhpcy5zb3VyY2UuY2hhckF0KHRoaXMuY3VycmVudCArIG9mZnNldCk7XG4gIH1cblxuICBwcml2YXRlIHN0cmluZyhxdW90ZTogc3RyaW5nKTogdm9pZCB7XG4gICAgd2hpbGUgKHRoaXMucGVlaygpICE9PSBxdW90ZSAmJiAhdGhpcy5lb2YoKSkge1xuICAgICAgdGhpcy5hZHZhbmNlKCk7XG4gICAgfVxuXG4gICAgaWYgKHRoaXMuZW9mKCkpIHRoaXMuZXJyb3IoS0Vycm9yQ29kZS5VTlRFUk1JTkFURURfU1RSSU5HLCB7IHF1b3RlOiBxdW90ZSB9KTtcbiAgICB0aGlzLmFkdmFuY2UoKTtcbiAgICBjb25zdCB2YWx1ZSA9IHRoaXMuc291cmNlLnN1YnN0cmluZyh0aGlzLnN0YXJ0ICsgMSwgdGhpcy5jdXJyZW50IC0gMSk7XG4gICAgdGhpcy5hZGRUb2tlbihxdW90ZSAhPT0gXCJgXCIgPyBUb2tlblR5cGUuU3RyaW5nIDogVG9rZW5UeXBlLlRlbXBsYXRlLCB2YWx1ZSk7XG4gIH1cblxuICBwcml2YXRlIG51bWJlcigpOiB2b2lkIHtcbiAgICB3aGlsZSAoVXRpbHMuaXNEaWdpdCh0aGlzLnBlZWsoKSkpIHRoaXMuYWR2YW5jZSgpO1xuICAgIGlmICh0aGlzLnBlZWsoKSA9PT0gXCIuXCIgJiYgVXRpbHMuaXNEaWdpdCh0aGlzLnBlZWsoMSkpKSB7XG4gICAgICB0aGlzLmFkdmFuY2UoKTtcbiAgICAgIHdoaWxlIChVdGlscy5pc0RpZ2l0KHRoaXMucGVlaygpKSkgdGhpcy5hZHZhbmNlKCk7XG4gICAgfVxuICAgIGlmICh0aGlzLnBlZWsoKSA9PT0gXCJlXCIgfHwgdGhpcy5wZWVrKCkgPT09IFwiRVwiKSB7XG4gICAgICB0aGlzLmFkdmFuY2UoKTtcbiAgICAgIGlmICh0aGlzLnBlZWsoKSA9PT0gXCItXCIgfHwgdGhpcy5wZWVrKCkgPT09IFwiK1wiKSB0aGlzLmFkdmFuY2UoKTtcbiAgICAgIHdoaWxlIChVdGlscy5pc0RpZ2l0KHRoaXMucGVlaygpKSkgdGhpcy5hZHZhbmNlKCk7XG4gICAgfVxuXG4gICAgY29uc3QgdmFsdWUgPSB0aGlzLnNvdXJjZS5zdWJzdHJpbmcodGhpcy5zdGFydCwgdGhpcy5jdXJyZW50KTtcbiAgICB0aGlzLmFkZFRva2VuKFRva2VuVHlwZS5OdW1iZXIsIE51bWJlcih2YWx1ZSkpO1xuICB9XG5cbiAgcHJpdmF0ZSBpZGVudGlmaWVyKCk6IHZvaWQge1xuICAgIHdoaWxlIChVdGlscy5pc0FscGhhTnVtZXJpYyh0aGlzLnBlZWsoKSkpIHtcbiAgICAgIHRoaXMuYWR2YW5jZSgpO1xuICAgIH1cblxuICAgIGNvbnN0IHZhbHVlID0gdGhpcy5zb3VyY2Uuc3Vic3RyaW5nKHRoaXMuc3RhcnQsIHRoaXMuY3VycmVudCk7XG4gICAgdGhpcy5hZGRUb2tlbih0YWJsZXMud29yZHNbdmFsdWUudG9Mb3dlckNhc2UoKV0gPz8gVG9rZW5UeXBlLklkZW50aWZpZXIsIHZhbHVlKTtcbiAgfVxuXG4gIHByaXZhdGUgZ2V0VG9rZW4oKTogdm9pZCB7XG4gICAgY29uc3QgY2hhciA9IHRoaXMuYWR2YW5jZSgpO1xuICAgIGlmIChjaGFyID09PSBcIiBcIiB8fCBjaGFyID09PSBcIlxcblwiIHx8IGNoYXIgPT09IFwiXFx0XCIgfHwgY2hhciA9PT0gXCJcXHJcIikgcmV0dXJuO1xuICAgIGlmIChVdGlscy5pc0FscGhhKGNoYXIpKSByZXR1cm4gdGhpcy5pZGVudGlmaWVyKCk7XG4gICAgaWYgKFV0aWxzLmlzRGlnaXQoY2hhcikpIHJldHVybiB0aGlzLm51bWJlcigpO1xuICAgIGlmIChjaGFyID09PSBcIidcIiB8fCBjaGFyID09PSAnXCInIHx8IGNoYXIgPT09IFwiYFwiKSByZXR1cm4gdGhpcy5zdHJpbmcoY2hhcik7XG4gICAgaWYgKGNoYXIgPT09IFwiL1wiKSB7XG4gICAgICBjb25zdCBlbmQgPSBjb21tZW50RW5kKHRoaXMuc291cmNlLCB0aGlzLnN0YXJ0KTtcbiAgICAgIGlmIChlbmQpIHtcbiAgICAgICAgd2hpbGUgKHRoaXMuY3VycmVudCA8IGVuZCB8fCAoZW5kIDwgMCAmJiAhdGhpcy5lb2YoKSkpIHRoaXMuYWR2YW5jZSgpO1xuICAgICAgICBpZiAoZW5kIDwgMCkgdGhpcy5lcnJvcihLRXJyb3JDb2RlLlVOVEVSTUlOQVRFRF9DT01NRU5UKTtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuICAgIH1cbiAgICBsZXQgb3AgPSB0YWJsZXMub3BlcmF0b3JzW2NoYXIuY2hhckNvZGVBdCgwKV07XG4gICAgaWYgKCFvcCkgdGhpcy5lcnJvcihLRXJyb3JDb2RlLlVORVhQRUNURURfQ0hBUkFDVEVSLCB7IGNoYXI6IGNoYXIgfSk7XG4gICAgd2hpbGUgKG9wLm5leHQpIHtcbiAgICAgIGNvbnN0IGxvbmdlciA9IG9wLm5leHRbdGhpcy5zb3VyY2UuY2hhckNvZGVBdCh0aGlzLmN1cnJlbnQpXTtcbiAgICAgIGlmICghbG9uZ2VyKSBicmVhaztcbiAgICAgIHRoaXMuYWR2YW5jZSgpO1xuICAgICAgb3AgPSBsb25nZXI7XG4gICAgfVxuICAgIHRoaXMuYWRkVG9rZW4ob3AudHlwZSwgbnVsbCk7XG4gIH1cblxuICBwcml2YXRlIGVycm9yKGNvZGU6IEtFcnJvckNvZGVUeXBlLCBhcmdzOiBhbnkgPSB7fSk6IG5ldmVyIHtcbiAgICB0aHJvdyBuZXcgS2FzcGVyRXJyb3IoY29kZSwgYXJncywgeyBsaW5lOiB0aGlzLmxpbmUsIGNvbDogdGhpcy5jb2wsIHNvdXJjZTogdGhpcy5zb3VyY2UgfSk7XG4gIH1cbn1cbiIsImV4cG9ydCBjbGFzcyBTY29wZSB7XG4gIHB1YmxpYyB2YWx1ZXM6IFJlY29yZDxzdHJpbmcsIGFueT47XG4gIHB1YmxpYyBwYXJlbnQ6IFNjb3BlO1xuXG4gIGNvbnN0cnVjdG9yKHBhcmVudD86IFNjb3BlLCBlbnRpdHk/OiBSZWNvcmQ8c3RyaW5nLCBhbnk+LCBwdWJsaWMga2V5ZWQ6IGJvb2xlYW4gPSBwYXJlbnQ/LmtleWVkID8/IGZhbHNlKSB7XG4gICAgdGhpcy5wYXJlbnQgPSBwYXJlbnQgPyBwYXJlbnQgOiBudWxsO1xuICAgIHRoaXMudmFsdWVzID0gZW50aXR5ID8gZW50aXR5IDoge307XG4gIH1cblxuICBwdWJsaWMgaW5pdChlbnRpdHk/OiBSZWNvcmQ8c3RyaW5nLCBhbnk+KTogdm9pZCB7XG4gICAgdGhpcy52YWx1ZXMgPSBlbnRpdHkgPyBlbnRpdHkgOiB7fTtcbiAgfVxuXG4gIHB1YmxpYyBzZXQobmFtZTogc3RyaW5nLCB2YWx1ZTogYW55KSB7XG4gICAgdGhpcy52YWx1ZXNbbmFtZV0gPSB2YWx1ZTtcbiAgfVxuXG4gIHB1YmxpYyBnZXQoa2V5OiBzdHJpbmcpOiBhbnkge1xuICAgIGNvbnN0IHZhbHVlID0gdGhpcy52YWx1ZXNba2V5XTtcbiAgICBpZiAodmFsdWUgIT09IHVuZGVmaW5lZCkgcmV0dXJuIHZhbHVlO1xuXG4gICAgY29uc3QgaW1wb3J0ZWQgPSAodGhpcy52YWx1ZXMuY29uc3RydWN0b3IgYXMgYW55KT8uJGltcG9ydHM/LltrZXldO1xuICAgIGlmIChpbXBvcnRlZCAhPT0gdW5kZWZpbmVkKSByZXR1cm4gaW1wb3J0ZWQ7XG5cbiAgICBpZiAodGhpcy5wYXJlbnQgIT09IG51bGwpIHtcbiAgICAgIHJldHVybiB0aGlzLnBhcmVudC5nZXQoa2V5KTtcbiAgICB9XG5cbiAgICByZXR1cm4gd2luZG93W2tleSBhcyBrZXlvZiB0eXBlb2Ygd2luZG93XTtcbiAgfVxufVxuXG4vLyBBbiB1bmRlZmluZWQgYmluZGluZyBzdGlsbCBzaGFkb3dzIHRoZSBvdXRlciBuYW1lLlxuZXhwb3J0IGNsYXNzIExvY2FsU2NvcGUgZXh0ZW5kcyBTY29wZSB7XG4gIHB1YmxpYyBnZXQoa2V5OiBzdHJpbmcpOiBhbnkge1xuICAgIHJldHVybiBrZXkgaW4gdGhpcy52YWx1ZXMgPyB0aGlzLnZhbHVlc1trZXldIDogdGhpcy5wYXJlbnQuZ2V0KGtleSk7XG4gIH1cbn1cblxuLy8gRXZlbnRzIGFuZCBhcnJvd3MgaW50cm9kdWNlIHRlbXBvcmFyeSBiaW5kaW5ncy4gRXhpc3RpbmcgbmFtZXMgYmVsb25nIHRvXG4vLyB0aGVpciBuZWFyZXN0IGxleGljYWwgc2NvcGUuIE5ldmVyIGFzc2lnbiB0aHJvdWdoIGEgY29tcG9uZW50IGJvdW5kYXJ5LlxuZXhwb3J0IGNsYXNzIENhbGxiYWNrU2NvcGUgZXh0ZW5kcyBMb2NhbFNjb3BlIHtcbiAgcHVibGljIHNldChuYW1lOiBzdHJpbmcsIHZhbHVlOiBhbnkpIHtcbiAgICBpZiAobmFtZSBpbiB0aGlzLnZhbHVlcykgcmV0dXJuIHN1cGVyLnNldChuYW1lLCB2YWx1ZSk7XG4gICAgZm9yIChsZXQgc2NvcGUgPSB0aGlzLnBhcmVudDsgc2NvcGU7IHNjb3BlID0gc2NvcGUucGFyZW50KSB7XG4gICAgICBpZiAobmFtZSBpbiBzY29wZS52YWx1ZXMpIHtcbiAgICAgICAgc2NvcGUudmFsdWVzW25hbWVdID0gdmFsdWU7XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cbiAgICAgIGlmIChcIiRpbnN0YW5jZVwiIGluIHNjb3BlLnZhbHVlcykgYnJlYWs7XG4gICAgfVxuICAgIHN1cGVyLnNldChuYW1lLCB2YWx1ZSk7XG4gIH1cbn1cbiIsImltcG9ydCB7IGludGVycG9sYXRpb25FbmQgfSBmcm9tIFwiLi9pbnRlcnBvbGF0aW9uXCI7XG5pbXBvcnQgKiBhcyBFeHByIGZyb20gXCIuL3R5cGVzL2V4cHJlc3Npb25zXCI7XG5pbXBvcnQgeyBTY2FubmVyIH0gZnJvbSBcIi4vc2Nhbm5lclwiO1xuaW1wb3J0IHsgRXhwcmVzc2lvblBhcnNlciBhcyBQYXJzZXIgfSBmcm9tIFwiLi9leHByZXNzaW9uLXBhcnNlclwiO1xuaW1wb3J0IHsgU2NvcGUsIENhbGxiYWNrU2NvcGUgfSBmcm9tIFwiLi9zY29wZVwiO1xuaW1wb3J0IHsgVG9rZW5UeXBlIH0gZnJvbSBcIi4vdHlwZXMvdG9rZW5cIjtcbmltcG9ydCAqIGFzIEtFcnJvckNvZGUgZnJvbSBcIi4vdHlwZXMvY29kZXNcIjtcbmltcG9ydCB7IEthc3BlckVycm9yLCBLRXJyb3JDb2RlVHlwZSB9IGZyb20gXCIuL3R5cGVzL2Vycm9yXCI7XG5cbi8vIE9ubHkgYW4gdW5icm9rZW4gbWVtYmVyL2NhbGwgY2hhaW4gcHJvcGFnYXRlcyBhIHNob3J0IGNpcmN1aXQuIEEgbm9ybWFsXG4vLyB1bmRlZmluZWQgcmVzdWx0IChpbmNsdWRpbmcgb25lIGZyb20gYSBtZXRob2QpIHN0aWxsIHJlcXVpcmVzIGEgbmV3ID8uXG5jb25zdCBza2lwcGVkID0gU3ltYm9sKCk7XG5jb25zdCB1bndyYXAgPSAodmFsdWU6IGFueSkgPT4gdmFsdWUgPT09IHNraXBwZWQgPyB1bmRlZmluZWQgOiB2YWx1ZTtcblxuZXhwb3J0IGNsYXNzIEludGVycHJldGVyIGltcGxlbWVudHMgRXhwci5FeHByVmlzaXRvcjxhbnk+IHtcbiAgcHVibGljIHNjb3BlID0gbmV3IFNjb3BlKCk7XG4gIHByaXZhdGUgc2Nhbm5lciA9IG5ldyBTY2FubmVyKCk7XG4gIHByaXZhdGUgcGFyc2VyID0gbmV3IFBhcnNlcigpO1xuXG4gIC8vIENhY2hlZCB0cmVlcyBtdXN0IG5ldmVyIHJldGFpbiBjb21wb25lbnQgaW5zdGFuY2VzIG9yIGV2ZW50IG9iamVjdHMuXG4gIGNvbnN0cnVjdG9yKHByaXZhdGUgcmVjb3JkUmVzdWx0cyA9IHRydWUpIHt9XG5cbiAgLyoqIEV2YWx1YXRlIG9uZSBleHByZXNzaW9uLiBBIGNvbnRpbnVvdXMgbWVtYmVyL2NhbGwgY2hhaW4gcmVzb2x2ZXMgYXMgYSB1bml0LiAqL1xuICBwdWJsaWMgZXZhbHVhdGUoZXhwcjogRXhwci5FeHByKTogYW55IHtcbiAgICBjb25zdCByZXN1bHQgPSBleHByLmFjY2VwdCh0aGlzKTtcbiAgICBpZiAodGhpcy5yZWNvcmRSZXN1bHRzKSBleHByLnJlc3VsdCA9IHJlc3VsdDtcbiAgICByZXR1cm4gcmVzdWx0O1xuICB9XG5cbiAgcHJpdmF0ZSBtZW1iZXIoZXhwcjogRXhwci5HZXQsIHJlZj86IHsgcmVjZWl2ZXI/OiBhbnkgfSkge1xuICAgIGNvbnN0IHJlY2VpdmVyID0gZXhwci5lbnRpdHkgaW5zdGFuY2VvZiBFeHByLlZhcmlhYmxlID8gdGhpcy5ldmFsdWF0ZShleHByLmVudGl0eSkgOiB0aGlzLmNoYWluKGV4cHIuZW50aXR5KTtcbiAgICBpZiAocmVmKSByZWYucmVjZWl2ZXIgPSByZWNlaXZlcjtcbiAgICBpZiAocmVjZWl2ZXIgPT09IHNraXBwZWQgfHwgKHJlY2VpdmVyID09IG51bGwgJiYgZXhwci50eXBlID09PSBUb2tlblR5cGUuUXVlc3Rpb25Eb3QpKSByZXR1cm4gc2tpcHBlZDtcbiAgICByZXR1cm4gcmVjZWl2ZXJbdGhpcy5ldmFsdWF0ZShleHByLmtleSldO1xuICB9XG5cbiAgcHJpdmF0ZSBjaGFpbihleHByOiBFeHByLkV4cHIsIHJlZj86IHsgcmVjZWl2ZXI/OiBhbnkgfSk6IGFueSB7XG4gICAgbGV0IHZhbHVlO1xuICAgIGlmIChleHByIGluc3RhbmNlb2YgRXhwci5HZXQpIHtcbiAgICAgIHZhbHVlID0gdGhpcy5tZW1iZXIoZXhwciwgcmVmKTtcbiAgICB9IGVsc2UgaWYgKGV4cHIgaW5zdGFuY2VvZiBFeHByLkNhbGwpIHtcbiAgICAgIHZhbHVlID0gdGhpcy5pbnZva2UoZXhwci5jYWxsZWUsIGV4cHIuYXJncywgZXhwci5vcHRpb25hbCk7XG4gICAgfSBlbHNlIGlmIChyZWYgJiYgZXhwciBpbnN0YW5jZW9mIEV4cHIuR3JvdXBpbmcpIHtcbiAgICAgIC8vIFBhcmVudGhlc2VzIGVuZCBvcHRpb25hbCBjaGFpbmluZyBidXQgcHJlc2VydmUgYSBtZXRob2QgcmVjZWl2ZXIuXG4gICAgICB2YWx1ZSA9IHVud3JhcCh0aGlzLmNoYWluKGV4cHIuZXhwcmVzc2lvbiwgcmVmKSk7XG4gICAgfSBlbHNlIHtcbiAgICAgIHJldHVybiB0aGlzLmV2YWx1YXRlKGV4cHIpO1xuICAgIH1cbiAgICBpZiAodGhpcy5yZWNvcmRSZXN1bHRzKSBleHByLnJlc3VsdCA9IHVud3JhcCh2YWx1ZSk7XG4gICAgcmV0dXJuIHZhbHVlO1xuICB9XG5cbiAgcHJpdmF0ZSBpbnZva2UodGFyZ2V0OiBFeHByLkV4cHIsIGFyZ3M6IEV4cHIuRXhwcltdLCBvcHRpb25hbDogYm9vbGVhbiwgaW5pdGlhbDogYW55W10gPSBbXSkge1xuICAgIGNvbnN0IHJlZjogeyByZWNlaXZlcj86IGFueSB9ID0ge307XG4gICAgY29uc3QgZm4gPSB0aGlzLmNoYWluKHRhcmdldCwgcmVmKTtcbiAgICBpZiAoZm4gPT09IHNraXBwZWQgfHwgKG9wdGlvbmFsICYmIGZuID09IG51bGwpKSByZXR1cm4gc2tpcHBlZDtcbiAgICBjb25zdCB2YWx1ZXMgPSB0aGlzLnZhbHVlcyhhcmdzLCBpbml0aWFsKTtcbiAgICBpZiAodHlwZW9mIGZuICE9PSBcImZ1bmN0aW9uXCIpIHtcbiAgICAgIGNvbnN0IG5hbWUgPSB0YXJnZXQgaW5zdGFuY2VvZiBFeHByLlZhcmlhYmxlID8gdGFyZ2V0Lm5hbWUubGV4ZW1lIDogdW5kZWZpbmVkO1xuICAgICAgdGhpcy5lcnJvcihLRXJyb3JDb2RlLk5PVF9BX0ZVTkNUSU9OLCB7IGNhbGxlZTogbmFtZSA/PyBmbiwgbmFtZTogbmFtZSB9LCB0YXJnZXQubGluZSk7XG4gICAgfVxuICAgIHJldHVybiBSZWZsZWN0LmFwcGx5KGZuLCByZWYucmVjZWl2ZXIsIHZhbHVlcyk7XG4gIH1cblxuICBwdWJsaWMgdmlzaXRQaXBlbGluZUV4cHIoZXhwcjogRXhwci5QaXBlbGluZSk6IGFueSB7XG4gICAgY29uc3QgYXJncyA9IFt0aGlzLmV2YWx1YXRlKGV4cHIubGVmdCldO1xuICAgIGNvbnN0IHJpZ2h0ID0gZXhwci5yaWdodDtcbiAgICByZXR1cm4gdW53cmFwKHJpZ2h0IGluc3RhbmNlb2YgRXhwci5DYWxsXG4gICAgICA/IHRoaXMuaW52b2tlKHJpZ2h0LmNhbGxlZSwgcmlnaHQuYXJncywgcmlnaHQub3B0aW9uYWwsIGFyZ3MpXG4gICAgICA6IHRoaXMuaW52b2tlKHJpZ2h0LCBbXSwgZmFsc2UsIGFyZ3MpKTtcbiAgfVxuXG4gIHB1YmxpYyB2aXNpdEFycm93RnVuY3Rpb25FeHByKGV4cHI6IEV4cHIuQXJyb3dGdW5jdGlvbik6IGFueSB7XG4gICAgY29uc3QgY2FwdHVyZWRTY29wZSA9IHRoaXMuc2NvcGU7XG4gICAgcmV0dXJuICguLi5hcmdzOiBhbnlbXSkgPT4ge1xuICAgICAgY29uc3QgcHJldiA9IHRoaXMuc2NvcGU7XG4gICAgICBjb25zdCBsb2NhbHMgPSBPYmplY3QuY3JlYXRlKG51bGwpO1xuICAgICAgZm9yIChsZXQgaSA9IDA7IGkgPCBleHByLnBhcmFtcy5sZW5ndGg7IGkrKykge1xuICAgICAgICBsb2NhbHNbZXhwci5wYXJhbXNbaV0ubGV4ZW1lXSA9IGFyZ3NbaV07XG4gICAgICB9XG4gICAgICB0aGlzLnNjb3BlID0gbmV3IENhbGxiYWNrU2NvcGUoY2FwdHVyZWRTY29wZSwgbG9jYWxzKTtcbiAgICAgIHRyeSB7XG4gICAgICAgIHJldHVybiB0aGlzLmV2YWx1YXRlKGV4cHIuYm9keSk7XG4gICAgICB9IGZpbmFsbHkge1xuICAgICAgICB0aGlzLnNjb3BlID0gcHJldjtcbiAgICAgIH1cbiAgICB9O1xuICB9XG5cbiAgcHVibGljIGVycm9yKGNvZGU6IEtFcnJvckNvZGVUeXBlLCBhcmdzOiBhbnkgPSB7fSwgbGluZT86IG51bWJlciwgY29sPzogbnVtYmVyKTogdm9pZCB7XG4gICAgdGhyb3cgbmV3IEthc3BlckVycm9yKGNvZGUsIGFyZ3MsIHsgbGluZTogbGluZSwgY29sOiBjb2wgfSk7XG4gIH1cblxuICBwdWJsaWMgdmlzaXRWYXJpYWJsZUV4cHIoZXhwcjogRXhwci5WYXJpYWJsZSk6IGFueSB7XG4gICAgcmV0dXJuIHRoaXMuc2NvcGUuZ2V0KGV4cHIubmFtZS5sZXhlbWUpO1xuICB9XG5cbiAgcHVibGljIHZpc2l0QXNzaWduRXhwcihleHByOiBFeHByLkFzc2lnbik6IGFueSB7XG4gICAgY29uc3QgdmFsdWUgPSB0aGlzLmV2YWx1YXRlKGV4cHIudmFsdWUpO1xuICAgIHRoaXMuc2NvcGUuc2V0KGV4cHIubmFtZS5sZXhlbWUsIHZhbHVlKTtcbiAgICByZXR1cm4gdmFsdWU7XG4gIH1cblxuICBwdWJsaWMgdmlzaXRLZXlFeHByKGV4cHI6IEV4cHIuS2V5KTogYW55IHtcbiAgICByZXR1cm4gZXhwci5uYW1lLmxpdGVyYWw7XG4gIH1cblxuICBwdWJsaWMgdmlzaXRHZXRFeHByKGV4cHI6IEV4cHIuR2V0KTogYW55IHtcbiAgICByZXR1cm4gdW53cmFwKHRoaXMubWVtYmVyKGV4cHIpKTtcbiAgfVxuXG4gIHB1YmxpYyB2aXNpdFNldEV4cHIoZXhwcjogRXhwci5TZXQpOiBhbnkge1xuICAgIGNvbnN0IGVudGl0eSA9IHRoaXMuZXZhbHVhdGUoZXhwci5lbnRpdHkpO1xuICAgIGNvbnN0IGtleSA9IHRoaXMuZXZhbHVhdGUoZXhwci5rZXkpO1xuICAgIGNvbnN0IHJocyA9IGV4cHIudmFsdWU7XG4gICAgLy8gQ29tcG91bmQgYXNzaWdubWVudHMgc2hhcmUgdGhlIHNhbWUgdGFyZ2V0IG5vZGVzIHdpdGggdGhlIGJpbmFyeVxuICAgIC8vIGV4cHJlc3Npb24uIEFuIGluZGVwZW5kZW50IFJIUyBtdXN0IHN0aWxsIGV2YWx1YXRlIGl0cyBvd24gb3BlcmFuZHMuXG4gICAgaWYgKHJocyBpbnN0YW5jZW9mIEV4cHIuQmluYXJ5ICYmIHJocy5sZWZ0IGluc3RhbmNlb2YgRXhwci5HZXQgJiZcbiAgICAgICAgcmhzLmxlZnQuZW50aXR5ID09PSBleHByLmVudGl0eSAmJiByaHMubGVmdC5rZXkgPT09IGV4cHIua2V5KSB7XG4gICAgICBjb25zdCBsZWZ0ID0gZW50aXR5W2tleV07XG4gICAgICBpZiAodGhpcy5yZWNvcmRSZXN1bHRzKSByaHMubGVmdC5yZXN1bHQgPSBsZWZ0O1xuICAgICAgY29uc3QgdmFsdWUgPSB0aGlzLmJpbmFyeShyaHMsIGxlZnQpO1xuICAgICAgaWYgKHRoaXMucmVjb3JkUmVzdWx0cykgcmhzLnJlc3VsdCA9IHZhbHVlO1xuICAgICAgcmV0dXJuIGVudGl0eVtrZXldID0gdmFsdWU7XG4gICAgfVxuICAgIHJldHVybiBlbnRpdHlba2V5XSA9IHRoaXMuZXZhbHVhdGUocmhzKTtcbiAgfVxuXG4gIHByaXZhdGUgdXBkYXRlKHRhcmdldDogRXhwci5FeHByLCBpbmNyZW1lbnQ6IG51bWJlciwgcHJlZml4OiBib29sZWFuKSB7XG4gICAgbGV0IHJlY2VpdmVyOiBhbnksIGtleTogUHJvcGVydHlLZXksIHZhbHVlOiBhbnk7XG4gICAgaWYgKHRhcmdldCBpbnN0YW5jZW9mIEV4cHIuVmFyaWFibGUpIHtcbiAgICAgIHZhbHVlID0gdGhpcy5ldmFsdWF0ZSh0YXJnZXQpO1xuICAgIH0gZWxzZSBpZiAodGFyZ2V0IGluc3RhbmNlb2YgRXhwci5HZXQpIHtcbiAgICAgIHJlY2VpdmVyID0gdGhpcy5ldmFsdWF0ZSh0YXJnZXQuZW50aXR5KTtcbiAgICAgIGtleSA9IHRoaXMuZXZhbHVhdGUodGFyZ2V0LmtleSk7XG4gICAgICB2YWx1ZSA9IHJlY2VpdmVyW2tleV07XG4gICAgICBpZiAodGhpcy5yZWNvcmRSZXN1bHRzKSB0YXJnZXQucmVzdWx0ID0gdmFsdWU7XG4gICAgfSBlbHNlIGlmIChwcmVmaXgpIHtcbiAgICAgIHJldHVybiB0aGlzLmVycm9yKEtFcnJvckNvZGUuSU5WQUxJRF9QUkVGSVhfUlZBTFVFLCB7IHJpZ2h0OiB0YXJnZXQgfSwgdGFyZ2V0LmxpbmUpO1xuICAgIH0gZWxzZSB7XG4gICAgICByZXR1cm4gdGhpcy5lcnJvcihLRXJyb3JDb2RlLklOVkFMSURfUE9TVEZJWF9MVkFMVUUsIHsgZW50aXR5OiB0YXJnZXQgfSwgdGFyZ2V0LmxpbmUpO1xuICAgIH1cblxuICAgIGNvbnN0IHByZXZpb3VzID0gaW5jcmVtZW50ID09PSAxID8gdmFsdWUrKyA6IHZhbHVlLS07XG4gICAgaWYgKHRhcmdldCBpbnN0YW5jZW9mIEV4cHIuVmFyaWFibGUpIHRoaXMuc2NvcGUuc2V0KHRhcmdldC5uYW1lLmxleGVtZSwgdmFsdWUpO1xuICAgIGVsc2UgcmVjZWl2ZXJba2V5XSA9IHZhbHVlO1xuICAgIHJldHVybiBwcmVmaXggPyB2YWx1ZSA6IHByZXZpb3VzO1xuICB9XG5cbiAgcHVibGljIHZpc2l0UG9zdGZpeEV4cHIoZXhwcjogRXhwci5Qb3N0Zml4KTogYW55IHtcbiAgICByZXR1cm4gdGhpcy51cGRhdGUoZXhwci5lbnRpdHksIGV4cHIuaW5jcmVtZW50LCBmYWxzZSk7XG4gIH1cblxuICBwcml2YXRlIHZhbHVlcyhleHByZXNzaW9uczogRXhwci5FeHByW10sIHZhbHVlczogYW55W10gPSBbXSkge1xuICAgIGZvciAoY29uc3QgZXhwciBvZiBleHByZXNzaW9ucykge1xuICAgICAgaWYgKGV4cHIgaW5zdGFuY2VvZiBFeHByLlNwcmVhZCkgdmFsdWVzLnB1c2goLi4udGhpcy5ldmFsdWF0ZShleHByLnZhbHVlKSk7XG4gICAgICBlbHNlIHZhbHVlcy5wdXNoKHRoaXMuZXZhbHVhdGUoZXhwcikpO1xuICAgIH1cbiAgICByZXR1cm4gdmFsdWVzO1xuICB9XG5cbiAgcHVibGljIHZpc2l0TGlzdEV4cHIoZXhwcjogRXhwci5MaXN0KTogYW55IHtcbiAgICByZXR1cm4gdGhpcy52YWx1ZXMoZXhwci52YWx1ZSk7XG4gIH1cblxuICBwdWJsaWMgdmlzaXRTcHJlYWRFeHByKGV4cHI6IEV4cHIuU3ByZWFkKTogYW55IHtcbiAgICByZXR1cm4gdGhpcy5ldmFsdWF0ZShleHByLnZhbHVlKTtcbiAgfVxuXG4gIHByb3RlY3RlZCB0ZW1wbGF0ZVBhcnNlKHNvdXJjZTogc3RyaW5nLCBlYWNoID0gZmFsc2UpIHtcbiAgICBjb25zdCB0b2tlbnMgPSB0aGlzLnNjYW5uZXIuc2Nhbihzb3VyY2UpO1xuICAgIHJldHVybiBlYWNoID8gW3RoaXMucGFyc2VyLmZvcmVhY2godG9rZW5zLCBzb3VyY2UpXSA6IHRoaXMucGFyc2VyLnBhcnNlKHRva2Vucywgc291cmNlKTtcbiAgfVxuXG4gIHByb3RlY3RlZCBzdGF0aWMgaW50ZXJwb2xhdGUodGV4dDogc3RyaW5nLCByZXNvbHZlOiAoc291cmNlOiBzdHJpbmcsIG9mZnNldDogbnVtYmVyKSA9PiBzdHJpbmcsIGxpdGVyYWwgPSBmYWxzZSkge1xuICAgIC8vIEluIGAke3tuYW1lfX1gIHRoZSBkb2xsYXIgaXMgYSBjdXJyZW5jeSBwcmVmaXggb24gYSBsZWdhY3kgcGxhY2Vob2xkZXIuXG4gICAgY29uc3Qgb3BlbiA9IGxpdGVyYWwgPyAvXFx7XFx7fFxcJFxceyg/IVxceykvZyA6IC9cXHtcXHsvZztcbiAgICBsZXQgcmVzdWx0ID0gXCJcIiwgY3Vyc29yID0gMDtcbiAgICB3aGlsZSAob3Blbi50ZXN0KHRleHQpKSB7XG4gICAgICBjb25zdCBzdGFydCA9IG9wZW4ubGFzdEluZGV4O1xuICAgICAgY29uc3QgZW5kID0gaW50ZXJwb2xhdGlvbkVuZCh0ZXh0LCBzdGFydCk7XG4gICAgICBpZiAoZW5kID09PSBzdGFydCkgY29udGludWU7XG4gICAgICByZXN1bHQgKz0gdGV4dC5zbGljZShjdXJzb3IsIHN0YXJ0IC0gMikgKyByZXNvbHZlKHRleHQuc2xpY2Uoc3RhcnQsIGVuZCksIHN0YXJ0KTtcbiAgICAgIGN1cnNvciA9IG9wZW4ubGFzdEluZGV4ID0gZW5kICsgKHRleHRbc3RhcnQgLSAyXSA9PT0gXCIkXCIgPyAxIDogMik7XG4gICAgfVxuICAgIHJldHVybiByZXN1bHQgKyB0ZXh0LnNsaWNlKGN1cnNvcik7XG4gIH1cblxuICBwcm90ZWN0ZWQgaW50ZXJwb2xhdGVUZW1wbGF0ZSh0ZXh0OiBzdHJpbmcsIGxpdGVyYWwgPSBmYWxzZSk6IHN0cmluZyB7XG4gICAgcmV0dXJuIEludGVycHJldGVyLmludGVycG9sYXRlKHRleHQsIHNvdXJjZSA9PiB7XG4gICAgICBsZXQgcmVzdWx0ID0gXCJcIjtcbiAgICAgIGZvciAoY29uc3QgZXhwcmVzc2lvbiBvZiB0aGlzLnRlbXBsYXRlUGFyc2Uoc291cmNlKSkgcmVzdWx0ICs9IFN0cmluZyh0aGlzLmV2YWx1YXRlKGV4cHJlc3Npb24pKTtcbiAgICAgIHJldHVybiByZXN1bHQ7XG4gICAgfSwgbGl0ZXJhbCk7XG4gIH1cblxuICBwdWJsaWMgdmlzaXRUZW1wbGF0ZUV4cHIoZXhwcjogRXhwci5UZW1wbGF0ZSk6IGFueSB7XG4gICAgcmV0dXJuIHRoaXMuaW50ZXJwb2xhdGVUZW1wbGF0ZShleHByLnZhbHVlLCB0cnVlKTtcbiAgfVxuXG4gIHB1YmxpYyB2aXNpdEJpbmFyeUV4cHIoZXhwcjogRXhwci5CaW5hcnkpOiBhbnkge1xuICAgIHJldHVybiB0aGlzLmJpbmFyeShleHByLCB0aGlzLmV2YWx1YXRlKGV4cHIubGVmdCkpO1xuICB9XG5cbiAgcHJpdmF0ZSBiaW5hcnkoZXhwcjogRXhwci5CaW5hcnksIGxlZnQ6IGFueSkge1xuICAgIGNvbnN0IHJpZ2h0ID0gdGhpcy5ldmFsdWF0ZShleHByLnJpZ2h0KTtcblxuICAgIHN3aXRjaCAoZXhwci5vcGVyYXRvci50eXBlKSB7XG4gICAgICBjYXNlIFRva2VuVHlwZS5NaW51czpcbiAgICAgIGNhc2UgVG9rZW5UeXBlLk1pbnVzRXF1YWw6XG4gICAgICAgIHJldHVybiBsZWZ0IC0gcmlnaHQ7XG4gICAgICBjYXNlIFRva2VuVHlwZS5TbGFzaDpcbiAgICAgIGNhc2UgVG9rZW5UeXBlLlNsYXNoRXF1YWw6XG4gICAgICAgIHJldHVybiBsZWZ0IC8gcmlnaHQ7XG4gICAgICBjYXNlIFRva2VuVHlwZS5TdGFyOlxuICAgICAgY2FzZSBUb2tlblR5cGUuU3RhckVxdWFsOlxuICAgICAgICByZXR1cm4gbGVmdCAqIHJpZ2h0O1xuICAgICAgY2FzZSBUb2tlblR5cGUuUGVyY2VudDpcbiAgICAgIGNhc2UgVG9rZW5UeXBlLlBlcmNlbnRFcXVhbDpcbiAgICAgICAgcmV0dXJuIGxlZnQgJSByaWdodDtcbiAgICAgIGNhc2UgVG9rZW5UeXBlLlBsdXM6XG4gICAgICBjYXNlIFRva2VuVHlwZS5QbHVzRXF1YWw6XG4gICAgICAgIHJldHVybiBsZWZ0ICsgcmlnaHQ7XG4gICAgICBjYXNlIFRva2VuVHlwZS5QaXBlOlxuICAgICAgICByZXR1cm4gbGVmdCB8IHJpZ2h0O1xuICAgICAgY2FzZSBUb2tlblR5cGUuQ2FyZXQ6XG4gICAgICAgIHJldHVybiBsZWZ0IF4gcmlnaHQ7XG4gICAgICBjYXNlIFRva2VuVHlwZS5HcmVhdGVyOlxuICAgICAgICByZXR1cm4gbGVmdCA+IHJpZ2h0O1xuICAgICAgY2FzZSBUb2tlblR5cGUuR3JlYXRlckVxdWFsOlxuICAgICAgICByZXR1cm4gbGVmdCA+PSByaWdodDtcbiAgICAgIGNhc2UgVG9rZW5UeXBlLkxlc3M6XG4gICAgICAgIHJldHVybiBsZWZ0IDwgcmlnaHQ7XG4gICAgICBjYXNlIFRva2VuVHlwZS5MZXNzRXF1YWw6XG4gICAgICAgIHJldHVybiBsZWZ0IDw9IHJpZ2h0O1xuICAgICAgY2FzZSBUb2tlblR5cGUuRXF1YWxFcXVhbDpcbiAgICAgIGNhc2UgVG9rZW5UeXBlLkVxdWFsRXF1YWxFcXVhbDpcbiAgICAgICAgcmV0dXJuIGxlZnQgPT09IHJpZ2h0O1xuICAgICAgY2FzZSBUb2tlblR5cGUuQmFuZ0VxdWFsOlxuICAgICAgY2FzZSBUb2tlblR5cGUuQmFuZ0VxdWFsRXF1YWw6XG4gICAgICAgIHJldHVybiBsZWZ0ICE9PSByaWdodDtcbiAgICAgIGNhc2UgVG9rZW5UeXBlLkluc3RhbmNlb2Y6XG4gICAgICAgIHJldHVybiBsZWZ0IGluc3RhbmNlb2YgcmlnaHQ7XG4gICAgICBjYXNlIFRva2VuVHlwZS5JbjpcbiAgICAgICAgcmV0dXJuIGxlZnQgaW4gcmlnaHQ7XG4gICAgICBjYXNlIFRva2VuVHlwZS5MZWZ0U2hpZnQ6XG4gICAgICAgIHJldHVybiBsZWZ0IDw8IHJpZ2h0O1xuICAgICAgY2FzZSBUb2tlblR5cGUuUmlnaHRTaGlmdDpcbiAgICAgICAgcmV0dXJuIGxlZnQgPj4gcmlnaHQ7XG4gICAgICBkZWZhdWx0OlxuICAgICAgICB0aGlzLmVycm9yKEtFcnJvckNvZGUuVU5LTk9XTl9CSU5BUllfT1BFUkFUT1IsIHsgb3BlcmF0b3I6IGV4cHIub3BlcmF0b3IgfSwgZXhwci5saW5lKTtcbiAgICAgICAgcmV0dXJuIG51bGw7IC8vIHVucmVhY2hhYmxlXG4gICAgfVxuICB9XG5cbiAgcHVibGljIHZpc2l0TG9naWNhbEV4cHIoZXhwcjogRXhwci5Mb2dpY2FsKTogYW55IHtcbiAgICBjb25zdCBsZWZ0ID0gdGhpcy5ldmFsdWF0ZShleHByLmxlZnQpO1xuXG4gICAgaWYgKGV4cHIub3BlcmF0b3IudHlwZSA9PT0gVG9rZW5UeXBlLk9yKSB7XG4gICAgICBpZiAobGVmdCkge1xuICAgICAgICByZXR1cm4gbGVmdDtcbiAgICAgIH1cbiAgICB9IGVsc2Uge1xuICAgICAgaWYgKCFsZWZ0KSB7XG4gICAgICAgIHJldHVybiBsZWZ0O1xuICAgICAgfVxuICAgIH1cblxuICAgIHJldHVybiB0aGlzLmV2YWx1YXRlKGV4cHIucmlnaHQpO1xuICB9XG5cbiAgcHVibGljIHZpc2l0VGVybmFyeUV4cHIoZXhwcjogRXhwci5UZXJuYXJ5KTogYW55IHtcbiAgICByZXR1cm4gdGhpcy5ldmFsdWF0ZShleHByLmNvbmRpdGlvbilcbiAgICAgID8gdGhpcy5ldmFsdWF0ZShleHByLnRoZW5FeHByKVxuICAgICAgOiB0aGlzLmV2YWx1YXRlKGV4cHIuZWxzZUV4cHIpO1xuICB9XG5cbiAgcHVibGljIHZpc2l0TnVsbENvYWxlc2NpbmdFeHByKGV4cHI6IEV4cHIuTnVsbENvYWxlc2NpbmcpOiBhbnkge1xuICAgIGNvbnN0IGxlZnQgPSB0aGlzLmV2YWx1YXRlKGV4cHIubGVmdCk7XG4gICAgaWYgKGxlZnQgPT0gbnVsbCkge1xuICAgICAgcmV0dXJuIHRoaXMuZXZhbHVhdGUoZXhwci5yaWdodCk7XG4gICAgfVxuICAgIHJldHVybiBsZWZ0O1xuICB9XG5cbiAgcHVibGljIHZpc2l0R3JvdXBpbmdFeHByKGV4cHI6IEV4cHIuR3JvdXBpbmcpOiBhbnkge1xuICAgIHJldHVybiB0aGlzLmV2YWx1YXRlKGV4cHIuZXhwcmVzc2lvbik7XG4gIH1cblxuICBwdWJsaWMgdmlzaXRMaXRlcmFsRXhwcihleHByOiBFeHByLkxpdGVyYWwpOiBhbnkge1xuICAgIHJldHVybiBleHByLnZhbHVlO1xuICB9XG5cbiAgcHVibGljIHZpc2l0VW5hcnlFeHByKGV4cHI6IEV4cHIuVW5hcnkpOiBhbnkge1xuICAgIHN3aXRjaCAoZXhwci5vcGVyYXRvci50eXBlKSB7XG4gICAgICBjYXNlIFRva2VuVHlwZS5NaW51czpcbiAgICAgICAgcmV0dXJuIC10aGlzLmV2YWx1YXRlKGV4cHIucmlnaHQpO1xuICAgICAgY2FzZSBUb2tlblR5cGUuQmFuZzpcbiAgICAgICAgcmV0dXJuICF0aGlzLmV2YWx1YXRlKGV4cHIucmlnaHQpO1xuICAgICAgY2FzZSBUb2tlblR5cGUuVGlsZGU6XG4gICAgICAgIHJldHVybiB+dGhpcy5ldmFsdWF0ZShleHByLnJpZ2h0KTtcbiAgICAgIGNhc2UgVG9rZW5UeXBlLlBsdXNQbHVzOlxuICAgICAgY2FzZSBUb2tlblR5cGUuTWludXNNaW51czpcbiAgICAgICAgcmV0dXJuIHRoaXMudXBkYXRlKGV4cHIucmlnaHQsIGV4cHIub3BlcmF0b3IudHlwZSA9PT0gVG9rZW5UeXBlLlBsdXNQbHVzID8gMSA6IC0xLCB0cnVlKTtcbiAgICAgIGRlZmF1bHQ6XG4gICAgICAgIHRoaXMuZXJyb3IoS0Vycm9yQ29kZS5VTktOT1dOX1VOQVJZX09QRVJBVE9SLCB7IG9wZXJhdG9yOiBleHByLm9wZXJhdG9yIH0sIGV4cHIubGluZSk7XG4gICAgICAgIHJldHVybiBudWxsOyAvLyBzaG91bGQgYmUgdW5yZWFjaGFibGVcbiAgICB9XG4gIH1cblxuICBwdWJsaWMgdmlzaXRDYWxsRXhwcihleHByOiBFeHByLkNhbGwpOiBhbnkge1xuICAgIHJldHVybiB1bndyYXAodGhpcy5pbnZva2UoZXhwci5jYWxsZWUsIGV4cHIuYXJncywgZXhwci5vcHRpb25hbCkpO1xuICB9XG5cbiAgcHVibGljIHZpc2l0TmV3RXhwcihleHByOiBFeHByLk5ldyk6IGFueSB7XG4gICAgY29uc3QgY2xhenogPSB0aGlzLmV2YWx1YXRlKGV4cHIuY2xhenopO1xuXG4gICAgaWYgKHR5cGVvZiBjbGF6eiAhPT0gXCJmdW5jdGlvblwiKSB7XG4gICAgICB0aGlzLmVycm9yKFxuICAgICAgICBLRXJyb3JDb2RlLk5PVF9BX0NMQVNTLFxuICAgICAgICB7IGNsYXp6OiBjbGF6eiB9LFxuICAgICAgICBleHByLmxpbmVcbiAgICAgICk7XG4gICAgfVxuXG4gICAgcmV0dXJuIG5ldyBjbGF6eiguLi50aGlzLnZhbHVlcyhleHByLmFyZ3MpKTtcbiAgfVxuXG4gIHB1YmxpYyB2aXNpdERpY3Rpb25hcnlFeHByKGV4cHI6IEV4cHIuRGljdGlvbmFyeSk6IGFueSB7XG4gICAgY29uc3QgZGljdDogYW55ID0ge307XG4gICAgZm9yIChjb25zdCBwcm9wZXJ0eSBvZiBleHByLnByb3BlcnRpZXMpIHtcbiAgICAgIGlmIChwcm9wZXJ0eSBpbnN0YW5jZW9mIEV4cHIuU3ByZWFkKSB7XG4gICAgICAgIE9iamVjdC5hc3NpZ24oZGljdCwgdGhpcy5ldmFsdWF0ZSgocHJvcGVydHkgYXMgRXhwci5TcHJlYWQpLnZhbHVlKSk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICBjb25zdCBrZXkgPSB0aGlzLmV2YWx1YXRlKChwcm9wZXJ0eSBhcyBFeHByLlNldCkua2V5KTtcbiAgICAgICAgY29uc3QgdmFsdWUgPSB0aGlzLmV2YWx1YXRlKChwcm9wZXJ0eSBhcyBFeHByLlNldCkudmFsdWUpO1xuICAgICAgICBkaWN0W2tleV0gPSB2YWx1ZTtcbiAgICAgIH1cbiAgICB9XG4gICAgcmV0dXJuIGRpY3Q7XG4gIH1cblxuICBwdWJsaWMgdmlzaXRUeXBlb2ZFeHByKGV4cHI6IEV4cHIuVHlwZW9mKTogYW55IHtcbiAgICByZXR1cm4gdHlwZW9mIHRoaXMuZXZhbHVhdGUoZXhwci52YWx1ZSk7XG4gIH1cblxuICBwdWJsaWMgdmlzaXRFYWNoRXhwcihleHByOiBFeHByLkVhY2gpOiBhbnkge1xuICAgIHJldHVybiBbXG4gICAgICBleHByLm5hbWUubGV4ZW1lLFxuICAgICAgZXhwci5rZXkgPyBleHByLmtleS5sZXhlbWUgOiBudWxsLFxuICAgICAgdGhpcy5ldmFsdWF0ZShleHByLml0ZXJhYmxlKSxcbiAgICBdO1xuICB9XG5cbiAgdmlzaXRWb2lkRXhwcihleHByOiBFeHByLlZvaWQpOiBhbnkge1xuICAgIHRoaXMuZXZhbHVhdGUoZXhwci52YWx1ZSk7XG4gICAgcmV0dXJuIFwiXCI7XG4gIH1cblxuICB2aXNpdERlYnVnRXhwcihleHByOiBFeHByLlZvaWQpOiBhbnkge1xuICAgIGNvbnN0IHJlc3VsdCA9IHRoaXMuZXZhbHVhdGUoZXhwci52YWx1ZSk7XG4gICAgY29uc29sZS5sb2cocmVzdWx0KTtcbiAgICByZXR1cm4gXCJcIjtcbiAgfVxufVxuXG4vLyBUaGUgcmVuZGVyZXIgcmV1c2VzIHN5bnRheCB0cmVlcyBhY3Jvc3Mgc2NvcGVzLiBTdGFuZGFsb25lIGludGVycHJldGVyc1xuLy8gY2FuIHJlY29yZCByZXN1bHRzIG9uIHRob3NlIHRyZWVzLCBzbyBvbmx5IGNhY2hlIGluIHRoaXMgaW1wbGVtZW50YXRpb24uXG5leHBvcnQgY2xhc3MgVGVtcGxhdGVJbnRlcnByZXRlciBleHRlbmRzIEludGVycHJldGVyIHtcbiAgcHJpdmF0ZSBleHByZXNzaW9ucyA9IG5ldyBNYXA8c3RyaW5nLCBFeHByLkV4cHJbXT4oKTtcblxuICBjb25zdHJ1Y3RvcigpIHsgc3VwZXIoZmFsc2UpOyB9XG5cbiAgcHJvdGVjdGVkIHRlbXBsYXRlUGFyc2Uoc291cmNlOiBzdHJpbmcsIGVhY2ggPSBmYWxzZSkge1xuICAgIGNvbnN0IGtleSA9IChlYWNoID8gXCJlYWNoOlwiIDogXCJleHByOlwiKSArIHNvdXJjZTtcbiAgICBjb25zdCBjYWNoZWQgPSB0aGlzLmV4cHJlc3Npb25zLmdldChrZXkpO1xuICAgIGlmIChjYWNoZWQpIHJldHVybiBjYWNoZWQ7XG4gICAgY29uc3QgZXhwcmVzc2lvbnMgPSBzdXBlci50ZW1wbGF0ZVBhcnNlKHNvdXJjZSwgZWFjaCk7XG4gICAgaWYgKHRoaXMuZXhwcmVzc2lvbnMuc2l6ZSA+PSA1MTIpIHRoaXMuZXhwcmVzc2lvbnMuZGVsZXRlKHRoaXMuZXhwcmVzc2lvbnMua2V5cygpLm5leHQoKS52YWx1ZSEpO1xuICAgIHRoaXMuZXhwcmVzc2lvbnMuc2V0KGtleSwgZXhwcmVzc2lvbnMpO1xuICAgIHJldHVybiBleHByZXNzaW9ucztcbiAgfVxuXG4gIHB1YmxpYyBleGVjdXRlKHNvdXJjZTogc3RyaW5nLCBzY29wZSA9IHRoaXMuc2NvcGUsIGVhY2ggPSBmYWxzZSkge1xuICAgIGNvbnN0IHByZXZpb3VzID0gdGhpcy5zY29wZTtcbiAgICB0aGlzLnNjb3BlID0gc2NvcGU7XG4gICAgdHJ5IHtcbiAgICAgIGxldCByZXN1bHQ7XG4gICAgICBmb3IgKGNvbnN0IGV4cHJlc3Npb24gb2YgdGhpcy50ZW1wbGF0ZVBhcnNlKHNvdXJjZSwgZWFjaCkpIHJlc3VsdCA9IHRoaXMuZXZhbHVhdGUoZXhwcmVzc2lvbik7XG4gICAgICByZXR1cm4gcmVzdWx0O1xuICAgIH0gZmluYWxseSB7XG4gICAgICB0aGlzLnNjb3BlID0gcHJldmlvdXM7XG4gICAgfVxuICB9XG5cbiAgcHVibGljIHJlbmRlcih0ZXh0OiBzdHJpbmcpIHtcbiAgICByZXR1cm4gdGhpcy5pbnRlcnBvbGF0ZVRlbXBsYXRlKHRleHQpO1xuICB9XG59XG4iLCJleHBvcnQgYWJzdHJhY3QgY2xhc3MgS05vZGU8UGFyZW50ID0gTm9kZT4ge1xuICAgIHB1YmxpYyBsaW5lOiBudW1iZXI7XG4gICAgcHVibGljIHR5cGU6IHN0cmluZztcbiAgICBwdWJsaWMgYWJzdHJhY3QgYWNjZXB0PFI+KHZpc2l0b3I6IEtOb2RlVmlzaXRvcjxSLCBQYXJlbnQ+LCBwYXJlbnQ/OiBQYXJlbnQpOiBSO1xufVxuXG5leHBvcnQgaW50ZXJmYWNlIEtOb2RlVmlzaXRvcjxSLCBQYXJlbnQgPSBOb2RlPiB7XG4gICAgdmlzaXRFbGVtZW50S05vZGUoa25vZGU6IEVsZW1lbnQ8UGFyZW50PiwgcGFyZW50PzogUGFyZW50KTogUjtcbiAgICB2aXNpdEF0dHJpYnV0ZUtOb2RlKGtub2RlOiBBdHRyaWJ1dGU8UGFyZW50PiwgcGFyZW50PzogUGFyZW50KTogUjtcbiAgICB2aXNpdFRleHRLTm9kZShrbm9kZTogVGV4dDxQYXJlbnQ+LCBwYXJlbnQ/OiBQYXJlbnQpOiBSO1xuICAgIHZpc2l0Q29tbWVudEtOb2RlKGtub2RlOiBDb21tZW50PFBhcmVudD4sIHBhcmVudD86IFBhcmVudCk6IFI7XG4gICAgdmlzaXREb2N0eXBlS05vZGUoa25vZGU6IERvY3R5cGU8UGFyZW50PiwgcGFyZW50PzogUGFyZW50KTogUjtcbn1cblxuZXhwb3J0IGNsYXNzIEVsZW1lbnQ8UGFyZW50ID0gTm9kZT4gZXh0ZW5kcyBLTm9kZTxQYXJlbnQ+IHtcbiAgICBwdWJsaWMgbmFtZTogc3RyaW5nO1xuICAgIHB1YmxpYyBhdHRyaWJ1dGVzOiBLTm9kZVtdO1xuICAgIHB1YmxpYyBjaGlsZHJlbjogS05vZGVbXTtcbiAgICBwdWJsaWMgc2VsZjogYm9vbGVhbjtcblxuICAgIGNvbnN0cnVjdG9yKG5hbWU6IHN0cmluZywgYXR0cmlidXRlczogS05vZGVbXSwgY2hpbGRyZW46IEtOb2RlW10sIHNlbGY6IGJvb2xlYW4sIGxpbmU6IG51bWJlciA9IDApIHtcbiAgICAgICAgc3VwZXIoKTtcbiAgICAgICAgdGhpcy50eXBlID0gJ2VsZW1lbnQnO1xuICAgICAgICB0aGlzLm5hbWUgPSBuYW1lO1xuICAgICAgICB0aGlzLmF0dHJpYnV0ZXMgPSBhdHRyaWJ1dGVzO1xuICAgICAgICB0aGlzLmNoaWxkcmVuID0gY2hpbGRyZW47XG4gICAgICAgIHRoaXMuc2VsZiA9IHNlbGY7XG4gICAgICAgIHRoaXMubGluZSA9IGxpbmU7XG4gICAgfVxuXG4gICAgcHVibGljIGFjY2VwdDxSPih2aXNpdG9yOiBLTm9kZVZpc2l0b3I8UiwgUGFyZW50PiwgcGFyZW50PzogUGFyZW50KTogUiB7XG4gICAgICAgIHJldHVybiB2aXNpdG9yLnZpc2l0RWxlbWVudEtOb2RlKHRoaXMsIHBhcmVudCk7XG4gICAgfVxuXG4gICAgcHVibGljIHRvU3RyaW5nKCk6IHN0cmluZyB7XG4gICAgICAgIHJldHVybiAnS05vZGUuRWxlbWVudCc7XG4gICAgfVxufVxuXG5leHBvcnQgY2xhc3MgQXR0cmlidXRlPFBhcmVudCA9IE5vZGU+IGV4dGVuZHMgS05vZGU8UGFyZW50PiB7XG4gICAgcHVibGljIG5hbWU6IHN0cmluZztcbiAgICBwdWJsaWMgdmFsdWU6IHN0cmluZztcblxuICAgIGNvbnN0cnVjdG9yKG5hbWU6IHN0cmluZywgdmFsdWU6IHN0cmluZywgbGluZTogbnVtYmVyID0gMCkge1xuICAgICAgICBzdXBlcigpO1xuICAgICAgICB0aGlzLnR5cGUgPSAnYXR0cmlidXRlJztcbiAgICAgICAgdGhpcy5uYW1lID0gbmFtZTtcbiAgICAgICAgdGhpcy52YWx1ZSA9IHZhbHVlO1xuICAgICAgICB0aGlzLmxpbmUgPSBsaW5lO1xuICAgIH1cblxuICAgIHB1YmxpYyBhY2NlcHQ8Uj4odmlzaXRvcjogS05vZGVWaXNpdG9yPFIsIFBhcmVudD4sIHBhcmVudD86IFBhcmVudCk6IFIge1xuICAgICAgICByZXR1cm4gdmlzaXRvci52aXNpdEF0dHJpYnV0ZUtOb2RlKHRoaXMsIHBhcmVudCk7XG4gICAgfVxuXG4gICAgcHVibGljIHRvU3RyaW5nKCk6IHN0cmluZyB7XG4gICAgICAgIHJldHVybiAnS05vZGUuQXR0cmlidXRlJztcbiAgICB9XG59XG5cbmV4cG9ydCBjbGFzcyBUZXh0PFBhcmVudCA9IE5vZGU+IGV4dGVuZHMgS05vZGU8UGFyZW50PiB7XG4gICAgcHVibGljIHZhbHVlOiBzdHJpbmc7XG5cbiAgICBjb25zdHJ1Y3Rvcih2YWx1ZTogc3RyaW5nLCBsaW5lOiBudW1iZXIgPSAwKSB7XG4gICAgICAgIHN1cGVyKCk7XG4gICAgICAgIHRoaXMudHlwZSA9ICd0ZXh0JztcbiAgICAgICAgdGhpcy52YWx1ZSA9IHZhbHVlO1xuICAgICAgICB0aGlzLmxpbmUgPSBsaW5lO1xuICAgIH1cblxuICAgIHB1YmxpYyBhY2NlcHQ8Uj4odmlzaXRvcjogS05vZGVWaXNpdG9yPFIsIFBhcmVudD4sIHBhcmVudD86IFBhcmVudCk6IFIge1xuICAgICAgICByZXR1cm4gdmlzaXRvci52aXNpdFRleHRLTm9kZSh0aGlzLCBwYXJlbnQpO1xuICAgIH1cblxuICAgIHB1YmxpYyB0b1N0cmluZygpOiBzdHJpbmcge1xuICAgICAgICByZXR1cm4gJ0tOb2RlLlRleHQnO1xuICAgIH1cbn1cblxuZXhwb3J0IGNsYXNzIENvbW1lbnQ8UGFyZW50ID0gTm9kZT4gZXh0ZW5kcyBLTm9kZTxQYXJlbnQ+IHtcbiAgICBwdWJsaWMgdmFsdWU6IHN0cmluZztcblxuICAgIGNvbnN0cnVjdG9yKHZhbHVlOiBzdHJpbmcsIGxpbmU6IG51bWJlciA9IDApIHtcbiAgICAgICAgc3VwZXIoKTtcbiAgICAgICAgdGhpcy50eXBlID0gJ2NvbW1lbnQnO1xuICAgICAgICB0aGlzLnZhbHVlID0gdmFsdWU7XG4gICAgICAgIHRoaXMubGluZSA9IGxpbmU7XG4gICAgfVxuXG4gICAgcHVibGljIGFjY2VwdDxSPih2aXNpdG9yOiBLTm9kZVZpc2l0b3I8UiwgUGFyZW50PiwgcGFyZW50PzogUGFyZW50KTogUiB7XG4gICAgICAgIHJldHVybiB2aXNpdG9yLnZpc2l0Q29tbWVudEtOb2RlKHRoaXMsIHBhcmVudCk7XG4gICAgfVxuXG4gICAgcHVibGljIHRvU3RyaW5nKCk6IHN0cmluZyB7XG4gICAgICAgIHJldHVybiAnS05vZGUuQ29tbWVudCc7XG4gICAgfVxufVxuXG5leHBvcnQgY2xhc3MgRG9jdHlwZTxQYXJlbnQgPSBOb2RlPiBleHRlbmRzIEtOb2RlPFBhcmVudD4ge1xuICAgIHB1YmxpYyB2YWx1ZTogc3RyaW5nO1xuXG4gICAgY29uc3RydWN0b3IodmFsdWU6IHN0cmluZywgbGluZTogbnVtYmVyID0gMCkge1xuICAgICAgICBzdXBlcigpO1xuICAgICAgICB0aGlzLnR5cGUgPSAnZG9jdHlwZSc7XG4gICAgICAgIHRoaXMudmFsdWUgPSB2YWx1ZTtcbiAgICAgICAgdGhpcy5saW5lID0gbGluZTtcbiAgICB9XG5cbiAgICBwdWJsaWMgYWNjZXB0PFI+KHZpc2l0b3I6IEtOb2RlVmlzaXRvcjxSLCBQYXJlbnQ+LCBwYXJlbnQ/OiBQYXJlbnQpOiBSIHtcbiAgICAgICAgcmV0dXJuIHZpc2l0b3IudmlzaXREb2N0eXBlS05vZGUodGhpcywgcGFyZW50KTtcbiAgICB9XG5cbiAgICBwdWJsaWMgdG9TdHJpbmcoKTogc3RyaW5nIHtcbiAgICAgICAgcmV0dXJuICdLTm9kZS5Eb2N0eXBlJztcbiAgICB9XG59XG5cbiIsImltcG9ydCB7IGludGVycG9sYXRpb25FbmQgfSBmcm9tIFwiLi9pbnRlcnBvbGF0aW9uXCI7XG5pbXBvcnQgKiBhcyBLRXJyb3JDb2RlIGZyb20gXCIuL3R5cGVzL2NvZGVzXCI7XG5pbXBvcnQgeyBLYXNwZXJFcnJvciwgS0Vycm9yQ29kZVR5cGUgfSBmcm9tIFwiLi90eXBlcy9lcnJvclwiO1xuaW1wb3J0ICogYXMgTm9kZSBmcm9tIFwiLi90eXBlcy9ub2Rlc1wiO1xuaW1wb3J0IHsgU2VsZkNsb3NpbmdUYWdzLCBXaGl0ZVNwYWNlcyB9IGZyb20gXCIuL3R5cGVzL3Rva2VuXCI7XG5cbmV4cG9ydCBjbGFzcyBUZW1wbGF0ZVBhcnNlciB7XG4gIHB1YmxpYyBjdXJyZW50OiBudW1iZXI7XG4gIHB1YmxpYyBsaW5lOiBudW1iZXI7XG4gIHB1YmxpYyBjb2w6IG51bWJlcjtcbiAgcHVibGljIHNvdXJjZTogc3RyaW5nO1xuICBwdWJsaWMgbm9kZXM6IE5vZGUuS05vZGVbXTtcblxuICBwdWJsaWMgcGFyc2Uoc291cmNlOiBzdHJpbmcpOiBOb2RlLktOb2RlW10ge1xuICAgIHRoaXMuY3VycmVudCA9IDA7XG4gICAgdGhpcy5saW5lID0gMTtcbiAgICB0aGlzLmNvbCA9IDE7XG4gICAgdGhpcy5zb3VyY2UgPSBzb3VyY2U7XG4gICAgdGhpcy5ub2RlcyA9IFtdO1xuXG4gICAgdGhpcy5jaGlsZHJlbih0aGlzLm5vZGVzKTtcbiAgICB0aGlzLnNvdXJjZSA9IFwiXCI7XG4gICAgcmV0dXJuIHRoaXMubm9kZXM7XG4gIH1cblxuICBwcml2YXRlIG1hdGNoKHRleHQ6IHN0cmluZyk6IGJvb2xlYW4ge1xuICAgIGlmICghdGhpcy5jaGVjayh0ZXh0KSkgcmV0dXJuIGZhbHNlO1xuICAgIHRoaXMuY3VycmVudCArPSB0ZXh0Lmxlbmd0aDtcbiAgICB0aGlzLmNvbCArPSB0ZXh0Lmxlbmd0aDtcbiAgICByZXR1cm4gdHJ1ZTtcbiAgfVxuXG4gIHByaXZhdGUgYWR2YW5jZShjbG9zaW5nPzogc3RyaW5nIHwgc3RyaW5nW10pOiB2b2lkIHtcbiAgICBpZiAodGhpcy5lb2YoKSkge1xuICAgICAgdGhpcy5lcnJvcihLRXJyb3JDb2RlLlVORVhQRUNURURfRU9GLCB7IGVvZkVycm9yOiBgRXhwZWN0ZWQgY2xvc2luZyAke2Nsb3Npbmd9YCB9KTtcbiAgICB9XG4gICAgaWYgKHRoaXMuc291cmNlW3RoaXMuY3VycmVudF0gPT09IFwiXFxuXCIpIHtcbiAgICAgIHRoaXMubGluZSArPSAxO1xuICAgICAgdGhpcy5jb2wgPSAwO1xuICAgIH1cbiAgICB0aGlzLmN1cnJlbnQrKztcbiAgICB0aGlzLmNvbCsrO1xuICB9XG5cbiAgcHJpdmF0ZSBjaGVjayh0ZXh0OiBzdHJpbmcpOiBib29sZWFuIHtcbiAgICByZXR1cm4gdGhpcy5zb3VyY2Uuc3RhcnRzV2l0aCh0ZXh0LCB0aGlzLmN1cnJlbnQpO1xuICB9XG5cbiAgcHJpdmF0ZSBlb2YoKTogYm9vbGVhbiB7XG4gICAgcmV0dXJuIHRoaXMuY3VycmVudCA+PSB0aGlzLnNvdXJjZS5sZW5ndGg7XG4gIH1cblxuICBwcml2YXRlIGVycm9yKGNvZGU6IEtFcnJvckNvZGVUeXBlLCBhcmdzOiBhbnkgPSB7fSk6IGFueSB7XG4gICAgdGhyb3cgbmV3IEthc3BlckVycm9yKGNvZGUsIGFyZ3MsIHRoaXMpO1xuICB9XG5cbiAgcHJpdmF0ZSBjaGlsZHJlbihub2RlczogTm9kZS5LTm9kZVtdLCBuYW1lPzogc3RyaW5nKSB7XG4gICAgdGhpcy53aGl0ZXNwYWNlKCk7XG4gICAgd2hpbGUgKCF0aGlzLmVvZigpKSB7XG4gICAgICBpZiAodGhpcy5tYXRjaChcIjwvXCIpKSB7XG4gICAgICAgIGlmICghbmFtZSkgdGhpcy5lcnJvcihLRXJyb3JDb2RlLlVORVhQRUNURURfQ0xPU0lOR19UQUcpO1xuICAgICAgICBpZiAodGhpcy5tYXRjaChuYW1lKSkge1xuICAgICAgICAgIHRoaXMud2hpdGVzcGFjZSgpO1xuICAgICAgICAgIGlmICh0aGlzLm1hdGNoKFwiPlwiKSkgcmV0dXJuO1xuICAgICAgICB9XG4gICAgICAgIGJyZWFrO1xuICAgICAgfVxuICAgICAgaWYgKHRoaXMubWF0Y2goXCI8IS0tXCIpKSB0aGlzLnVudGlsKFwiLS0+XCIpO1xuICAgICAgZWxzZSBpZiAodGhpcy5tYXRjaChcIjwhZG9jdHlwZVwiKSB8fCB0aGlzLm1hdGNoKFwiPCFET0NUWVBFXCIpKSB7XG4gICAgICAgIG5vZGVzLnB1c2gobmV3IE5vZGUuRG9jdHlwZSh0aGlzLnVudGlsKFwiPlwiKS50cmltKCksIHRoaXMubGluZSkpO1xuICAgICAgfSBlbHNlIGlmICh0aGlzLm1hdGNoKFwiPFwiKSkgbm9kZXMucHVzaCh0aGlzLmVsZW1lbnQoKSk7XG4gICAgICBlbHNlIHtcbiAgICAgICAgY29uc3QgdGV4dCA9IHRoaXMudGV4dCgpO1xuICAgICAgICBpZiAodGV4dCkgbm9kZXMucHVzaCh0ZXh0KTtcbiAgICAgIH1cbiAgICAgIHRoaXMud2hpdGVzcGFjZSgpO1xuICAgIH1cbiAgICBpZiAobmFtZSkgdGhpcy5lcnJvcihLRXJyb3JDb2RlLkVYUEVDVEVEX0NMT1NJTkdfVEFHLCB7IG5hbWU6IG5hbWUgfSk7XG4gIH1cblxuICBwcml2YXRlIGVsZW1lbnQoKTogTm9kZS5LTm9kZSB7XG4gICAgY29uc3QgbGluZSA9IHRoaXMubGluZTtcbiAgICBjb25zdCBuYW1lID0gdGhpcy5pZGVudGlmaWVyKFwiL1wiLCBcIj5cIik7XG4gICAgaWYgKCFuYW1lKSB7XG4gICAgICB0aGlzLmVycm9yKEtFcnJvckNvZGUuRVhQRUNURURfVEFHX05BTUUpO1xuICAgIH1cblxuICAgIGNvbnN0IGF0dHJpYnV0ZXMgPSB0aGlzLmF0dHJpYnV0ZXMoKTtcblxuICAgIGNvbnN0IGV4cGxpY2l0ID0gdGhpcy5tYXRjaChcIi8+XCIpO1xuICAgIGNvbnN0IHNlbGYgPSBleHBsaWNpdCB8fCBTZWxmQ2xvc2luZ1RhZ3MuaW5jbHVkZXMobmFtZSk7XG4gICAgaWYgKCFleHBsaWNpdCAmJiAhdGhpcy5tYXRjaChcIj5cIikpIHtcbiAgICAgIHRoaXMuZXJyb3IoS0Vycm9yQ29kZS5FWFBFQ1RFRF9DTE9TSU5HX0JSQUNLRVQpO1xuICAgIH1cbiAgICBjb25zdCBjaGlsZHJlbjogTm9kZS5LTm9kZVtdID0gW107XG4gICAgaWYgKCFzZWxmKSB0aGlzLmNoaWxkcmVuKGNoaWxkcmVuLCBuYW1lKTtcbiAgICByZXR1cm4gbmV3IE5vZGUuRWxlbWVudChuYW1lLCBhdHRyaWJ1dGVzLCBjaGlsZHJlbiwgc2VsZiwgbGluZSk7XG4gIH1cblxuICBwcml2YXRlIGF0dHJpYnV0ZXMoKTogTm9kZS5BdHRyaWJ1dGVbXSB7XG4gICAgY29uc3QgYXR0cmlidXRlczogTm9kZS5BdHRyaWJ1dGVbXSA9IFtdO1xuICAgIHdoaWxlICghdGhpcy5jaGVjayhcIj5cIikgJiYgIXRoaXMuY2hlY2soXCIvPlwiKSAmJiAhdGhpcy5lb2YoKSkge1xuICAgICAgY29uc3QgbGluZSA9IHRoaXMubGluZTtcbiAgICAgIGNvbnN0IG5hbWUgPSB0aGlzLmlkZW50aWZpZXIoXCI9XCIsIFwiPlwiLCBcIi8+XCIpO1xuICAgICAgaWYgKCFuYW1lKSB0aGlzLmVycm9yKEtFcnJvckNvZGUuQkxBTktfQVRUUklCVVRFX05BTUUpO1xuICAgICAgbGV0IHZhbHVlID0gXCJcIjtcbiAgICAgIGlmICh0aGlzLm1hdGNoKFwiPVwiKSkge1xuICAgICAgICB0aGlzLndoaXRlc3BhY2UoKTtcbiAgICAgICAgY29uc3QgcXVvdGUgPSB0aGlzLnNvdXJjZVt0aGlzLmN1cnJlbnRdO1xuICAgICAgICBpZiAodGhpcy5tYXRjaChcIidcIikgfHwgdGhpcy5tYXRjaCgnXCInKSkgdmFsdWUgPSB0aGlzLnVudGlsKHF1b3RlKTtcbiAgICAgICAgZWxzZSB2YWx1ZSA9IHRoaXMuaWRlbnRpZmllcihcIj5cIiwgXCIvPlwiKTtcbiAgICAgICAgdGhpcy53aGl0ZXNwYWNlKCk7XG4gICAgICB9XG4gICAgICBhdHRyaWJ1dGVzLnB1c2gobmV3IE5vZGUuQXR0cmlidXRlKG5hbWUsIHRoaXMuZGVjb2RlRW50aXRpZXModmFsdWUpLCBsaW5lKSk7XG4gICAgfVxuICAgIHJldHVybiBhdHRyaWJ1dGVzO1xuICB9XG5cbiAgcHJpdmF0ZSB0ZXh0KCk6IE5vZGUuS05vZGUge1xuICAgIGNvbnN0IHN0YXJ0ID0gdGhpcy5jdXJyZW50O1xuICAgIGNvbnN0IGxpbmUgPSB0aGlzLmxpbmU7XG4gICAgd2hpbGUgKCF0aGlzLmVvZigpICYmICF0aGlzLmNoZWNrKFwiPFwiKSkge1xuICAgICAgaWYgKHRoaXMubWF0Y2goXCJ7e1wiKSkge1xuICAgICAgICBjb25zdCBlbmQgPSBpbnRlcnBvbGF0aW9uRW5kKHRoaXMuc291cmNlLCB0aGlzLmN1cnJlbnQsIHRoaXMpO1xuICAgICAgICB3aGlsZSAodGhpcy5jdXJyZW50IDwgZW5kICsgMikgdGhpcy5hZHZhbmNlKCk7XG4gICAgICB9IGVsc2UgdGhpcy5hZHZhbmNlKCk7XG4gICAgfVxuICAgIGNvbnN0IHJhdyA9IHRoaXMuc291cmNlLnNsaWNlKHN0YXJ0LCB0aGlzLmN1cnJlbnQpLnRyaW0oKTtcbiAgICBpZiAoIXJhdykge1xuICAgICAgcmV0dXJuIG51bGw7XG4gICAgfVxuICAgIHJldHVybiBuZXcgTm9kZS5UZXh0KHRoaXMuZGVjb2RlRW50aXRpZXMocmF3KSwgbGluZSk7XG4gIH1cblxuICBwcml2YXRlIGRlY29kZUVudGl0aWVzKHRleHQ6IHN0cmluZyk6IHN0cmluZyB7XG4gICAgaWYgKCF0ZXh0LmluY2x1ZGVzKFwiJlwiKSkgcmV0dXJuIHRleHQ7XG4gICAgcmV0dXJuIHRleHRcbiAgICAgIC5yZXBsYWNlKC8mbmJzcDsvZywgXCJcXHUwMGEwXCIpXG4gICAgICAucmVwbGFjZSgvJmx0Oy9nLCBcIjxcIilcbiAgICAgIC5yZXBsYWNlKC8mZ3Q7L2csIFwiPlwiKVxuICAgICAgLnJlcGxhY2UoLyZxdW90Oy9nLCAnXCInKVxuICAgICAgLnJlcGxhY2UoLyZhcG9zOy9nLCBcIidcIilcbiAgICAgIC5yZXBsYWNlKC8mYW1wOy9nLCBcIiZcIik7IC8vIG11c3QgYmUgbGFzdCB0byBhdm9pZCBkb3VibGUtZGVjb2RpbmdcbiAgfVxuXG4gIHByaXZhdGUgd2hpdGVzcGFjZSgpOiB2b2lkIHtcbiAgICB3aGlsZSAoKFdoaXRlU3BhY2VzIGFzIHJlYWRvbmx5IHN0cmluZ1tdKS5pbmNsdWRlcyh0aGlzLnNvdXJjZVt0aGlzLmN1cnJlbnRdKSkgdGhpcy5hZHZhbmNlKCk7XG4gIH1cblxuICBwcml2YXRlIGlkZW50aWZpZXIoLi4uY2xvc2luZzogc3RyaW5nW10pOiBzdHJpbmcge1xuICAgIHRoaXMud2hpdGVzcGFjZSgpO1xuICAgIGNvbnN0IHN0YXJ0ID0gdGhpcy5jdXJyZW50O1xuICAgIGNvbnN0IGF0RGVsaW1pdGVyID0gKGNoYXI6IHN0cmluZykgPT4gdGhpcy5jaGVjayhjaGFyKTtcbiAgICB3aGlsZSAoIShXaGl0ZVNwYWNlcyBhcyByZWFkb25seSBzdHJpbmdbXSkuaW5jbHVkZXModGhpcy5zb3VyY2VbdGhpcy5jdXJyZW50XSkgJiZcbiAgICAgICAgICAgIWNsb3Npbmcuc29tZShhdERlbGltaXRlcikpIHRoaXMuYWR2YW5jZShjbG9zaW5nKTtcbiAgICBjb25zdCBuYW1lID0gdGhpcy5zb3VyY2Uuc2xpY2Uoc3RhcnQsIHRoaXMuY3VycmVudCkudHJpbSgpO1xuICAgIHRoaXMud2hpdGVzcGFjZSgpO1xuICAgIHJldHVybiBuYW1lO1xuICB9XG5cbiAgcHJpdmF0ZSB1bnRpbChjbG9zaW5nOiBzdHJpbmcpOiBzdHJpbmcge1xuICAgIGNvbnN0IHN0YXJ0ID0gdGhpcy5jdXJyZW50O1xuICAgIHdoaWxlICghdGhpcy5tYXRjaChjbG9zaW5nKSkgdGhpcy5hZHZhbmNlKGNsb3NpbmcpO1xuICAgIHJldHVybiB0aGlzLnNvdXJjZS5zbGljZShzdGFydCwgdGhpcy5jdXJyZW50IC0gY2xvc2luZy5sZW5ndGgpO1xuICB9XG59XG4iLCJpbXBvcnQgKiBhcyBLRXJyb3JDb2RlIGZyb20gXCIuL3R5cGVzL2NvZGVzXCI7XG5pbXBvcnQgeyBLYXNwZXJFcnJvciB9IGZyb20gXCIuL3R5cGVzL2Vycm9yXCI7XG5pbXBvcnQgeyB1bnRyYWNrZWQgfSBmcm9tIFwiLi9zaWduYWxcIjtcbmltcG9ydCB0eXBlIHsgQXR0cmlidXRlLCBLTm9kZSB9IGZyb20gXCIuL3R5cGVzL25vZGVzXCI7XG5cbmZ1bmN0aW9uIHJ1bnRpbWVFcnJvcihjYXVzZTogdW5rbm93biwgbWVzc2FnZSA9IFwiVW5rbm93biBlcnJvclwiKSB7XG4gIGNvbnN0IGVycm9yID0gbmV3IEthc3BlckVycm9yKEtFcnJvckNvZGUuUlVOVElNRV9FUlJPUiwgeyBtZXNzYWdlOiBtZXNzYWdlIH0pO1xuICBlcnJvci5jYXVzZSA9IGNhdXNlO1xuICByZXR1cm4gZXJyb3I7XG59XG5cbmZ1bmN0aW9uIGRpYWdub3N0aWMoY2F1c2U6IHVua25vd24pIHtcbiAgdHJ5IHtcbiAgICBpZiAoY2F1c2UgaW5zdGFuY2VvZiBLYXNwZXJFcnJvcikge1xuICAgICAgaWYgKE9iamVjdC5pc0V4dGVuc2libGUoY2F1c2UpKSByZXR1cm4gY2F1c2U7XG4gICAgICBjb25zdCBjb3B5ID0gbmV3IEthc3BlckVycm9yKGNhdXNlLmNvZGUsIGNhdXNlLmFyZ3MpO1xuICAgICAgY29weS5jYXVzZSA9IGNhdXNlO1xuICAgICAgcmV0dXJuIGNvcHk7XG4gICAgfVxuICAgIHJldHVybiBydW50aW1lRXJyb3IoY2F1c2UsIFN0cmluZygoY2F1c2UgYXMgRXJyb3IpPy5tZXNzYWdlID8/IGNhdXNlKSk7XG4gIH0gY2F0Y2gge1xuICAgIHJldHVybiBydW50aW1lRXJyb3IoY2F1c2UpO1xuICB9XG59XG5cbi8vIEZvcm1hdHRpbmcsIG1ldGFkYXRhIGdldHRlcnMgYW5kIGV2ZW4gaW5zdGFuY2VvZiBjYW4gZmFpbCBmb3IgdXNlciB2YWx1ZXMuXG4vLyBLZWVwIHRoZSBvcmlnaW5hbCBjYXVzZSBhbmQgbmV2ZXIgdGhyb3cgYSBkaWFnbm9zdGljIGludG8gdGhlIHdyaXRpbmcgYXBwLlxuZXhwb3J0IGZ1bmN0aW9uIGJpbmRpbmdFcnJvcihjYXVzZTogdW5rbm93biwgaW5zdGFuY2U6IGFueSwgbm9kZTogS05vZGUsIG1vZGU6IHN0cmluZykge1xuICByZXR1cm4gdW50cmFja2VkKCgpID0+IHtcbiAgICBjb25zdCBlcnIgPSBkaWFnbm9zdGljKGNhdXNlKTtcbiAgICB0cnkge1xuICAgICAgaWYgKGVyci5kaXJlY3RpdmUpIHJldHVybiBlcnI7XG5cbiAgICAgIGNvbnN0IHNvdXJjZSA9IGluc3RhbmNlPy5jb25zdHJ1Y3Rvcj8uJHNvdXJjZTtcbiAgICAgIGVyci5jb21wb25lbnQgPSBpbnN0YW5jZT8uY29uc3RydWN0b3I/Lm5hbWU7XG4gICAgICBlcnIuZmlsZSA9IHNvdXJjZT8uZmlsZTtcbiAgICAgIGVyci5saW5lID0gKHNvdXJjZT8ub2Zmc2V0ID8/IDApICsgbm9kZS5saW5lO1xuICAgICAgZXJyLmRpcmVjdGl2ZSA9IG5vZGUudHlwZSA9PT0gXCJhdHRyaWJ1dGVcIiA/IChub2RlIGFzIEF0dHJpYnV0ZSkubmFtZSA6IFwie3sgfX1cIjtcbiAgICAgIGVyci5tZXNzYWdlICs9IGBcXG4gIGF0ICR7ZXJyLmZpbGUgPz8gZXJyLmNvbXBvbmVudCA/PyBcInRlbXBsYXRlXCJ9OiR7ZXJyLmxpbmV9ICgke2Vyci5kaXJlY3RpdmV9KWA7XG5cbiAgICAgIGNvbnN0IG5hbWUgPSBlcnIuY29kZSA9PT0gS0Vycm9yQ29kZS5OT1RfQV9GVU5DVElPTiAmJiBlcnIuYXJncy5uYW1lO1xuICAgICAgaWYgKHR5cGVvZiBuYW1lID09PSBcInN0cmluZ1wiICYmIG5hbWUgJiYgaW5zdGFuY2UgJiYgbW9kZSA9PT0gXCJkZXZlbG9wbWVudFwiKSB7XG4gICAgICAgIC8vIFN1Z2dlc3QgYSBtZXRob2Qgb25lIGluc2VydGlvbiwgZGVsZXRpb24gb3Igc3Vic3RpdHV0aW9uIGF3YXkuXG4gICAgICAgIGNvbnN0IHNpbWlsYXIgPSBPYmplY3Qua2V5cyhpbnN0YW5jZSkuZmluZChrZXkgPT4ge1xuICAgICAgICAgIGlmIChrZXkgPT09IG5hbWUgfHwgTWF0aC5hYnMoa2V5Lmxlbmd0aCAtIG5hbWUubGVuZ3RoKSA+IDEgfHxcbiAgICAgICAgICAgICAgdHlwZW9mIE9iamVjdC5nZXRPd25Qcm9wZXJ0eURlc2NyaXB0b3IoaW5zdGFuY2UsIGtleSk/LnZhbHVlICE9PSBcImZ1bmN0aW9uXCIpIHJldHVybiBmYWxzZTtcbiAgICAgICAgICBsZXQgaSA9IDA7XG4gICAgICAgICAgd2hpbGUgKGtleVtpXSA9PT0gbmFtZVtpXSkgaSsrO1xuICAgICAgICAgIHJldHVybiBrZXkuc2xpY2UoaSArIE51bWJlcihrZXkubGVuZ3RoID49IG5hbWUubGVuZ3RoKSkgPT09IG5hbWUuc2xpY2UoaSArIE51bWJlcihuYW1lLmxlbmd0aCA+PSBrZXkubGVuZ3RoKSk7XG4gICAgICAgIH0pO1xuICAgICAgICBlcnIuaGludCA9IHNpbWlsYXIgPyBgRGlkIHlvdSBtZWFuIFwiJHtzaW1pbGFyfVwiP2AgOiBcIkNoZWNrIHRoZSBtZXRob2QgbmFtZSBhbmQgdGVtcGxhdGUgaW1wb3J0cy5cIjtcbiAgICAgICAgZXJyLm1lc3NhZ2UgKz0gXCJcXG4gIFwiICsgZXJyLmhpbnQ7XG4gICAgICB9XG4gICAgICByZXR1cm4gZXJyO1xuICAgIH0gY2F0Y2gge1xuICAgICAgcmV0dXJuIHJ1bnRpbWVFcnJvcihjYXVzZSk7XG4gICAgfVxuICB9KTtcbn1cblxuZXhwb3J0IGZ1bmN0aW9uIGVsZW1lbnRFcnJvcihjYXVzZTogdW5rbm93biwgdGFnOiBzdHJpbmcpIHtcbiAgdHJ5IHsgcmV0dXJuIGRpYWdub3N0aWMoY2F1c2UpLndpdGhUYWcodGFnKTsgfVxuICBjYXRjaCB7IHJldHVybiBydW50aW1lRXJyb3IoY2F1c2UpLndpdGhUYWcodGFnKTsgfVxufVxuIiwiaW1wb3J0IHsgcmVmcmVzaENvbXBvbmVudCwgdHlwZSBDb21wb25lbnQgfSBmcm9tIFwiLi9jb21wb25lbnRcIjtcbmltcG9ydCB0eXBlIHsgQm91bmRhcnkgfSBmcm9tIFwiLi9ib3VuZGFyeVwiO1xuaW1wb3J0IHsgb2JzZXJ2ZVJlc3VsdCwgaGFuZGxlRXJyb3IgfSBmcm9tIFwiLi9lcnJvci1oYW5kbGVyXCI7XG5cbnR5cGUgQmluZGluZyA9ICgoKSA9PiB2b2lkKSAmIHsgcnVuPzogKCkgPT4gdm9pZCB9O1xuZXhwb3J0IGludGVyZmFjZSBCb3VuZE5vZGUgZXh0ZW5kcyBOb2RlIHtcbiAgJGthc3BlckVmZmVjdHM/OiBCaW5kaW5nW10gfCBudWxsO1xuICAka2FzcGVyUmVmcmVzaD86ICgpID0+IHZvaWQ7XG4gICRrYXNwZXJFbmQ/OiBDb21tZW50O1xuICAka2FzcGVySW5zdGFuY2U/OiBDb21wb25lbnQ7XG59XG5cbmV4cG9ydCBmdW5jdGlvbiB0cmFja0VmZmVjdChub2RlOiBCb3VuZE5vZGUsIHN0b3A6IEJpbmRpbmcpIHtcbiAgLy8gSW5pdGlhbCBldmFsdWF0aW9uIGNhbiBzeW5jaHJvbm91c2x5IHJlcGxhY2UgdGhlIGNvbnRhaW5pbmcgYXBwLlxuICBpZiAobm9kZS4ka2FzcGVyRWZmZWN0cyA9PT0gbnVsbCkgcmV0dXJuIHN0b3AoKTtcbiAgKG5vZGUuJGthc3BlckVmZmVjdHMgPz89IFtdKS5wdXNoKHN0b3ApO1xufVxuXG5leHBvcnQgZnVuY3Rpb24gdHJhY2tCb3VuZGFyeShib3VuZGFyeTogQm91bmRhcnksIHNldHVwOiAoKSA9PiBCaW5kaW5nKSB7XG4gIC8vIEEgY2hpbGQgbW91bnQgY2FuIHN5bmNocm9ub3VzbHkgdGVhciBkb3duIHRoZSBsaXN0IGJlZm9yZSBzZXR1cCByZXR1cm5zLlxuICBjb25zdCBzdGFydDogQm91bmROb2RlID0gYm91bmRhcnkuc3RhcnQ7XG4gIGxldCBzdG9wOiBCaW5kaW5nIHwgdW5kZWZpbmVkID0gdW5kZWZpbmVkO1xuICB0cmFja0VmZmVjdChzdGFydCwgKCkgPT4ge1xuICAgIGJvdW5kYXJ5LmRpc3Bvc2VkID0gdHJ1ZTtcbiAgICBzdG9wPy4oKTtcbiAgfSk7XG4gIHN0b3AgPSBzZXR1cCgpO1xuICBpZiAoYm91bmRhcnkuZGlzcG9zZWQpIHJldHVybiBzdG9wKCk7XG4gIHN0YXJ0LiRrYXNwZXJSZWZyZXNoID0gc3RvcC5ydW47XG4gIHN0YXJ0LiRrYXNwZXJFbmQgPSBib3VuZGFyeS5lbmQ7XG59XG5cbmV4cG9ydCBmdW5jdGlvbiByZWZyZXNoTm9kZShub2RlOiBCb3VuZE5vZGUpIHtcbiAgaWYgKG5vZGUuJGthc3Blckluc3RhbmNlICYmIG5vZGUuJGthc3BlclJlZnJlc2gpIHtcbiAgICByZWZyZXNoQ29tcG9uZW50KG5vZGUuJGthc3Blckluc3RhbmNlLCAoKSA9PiByZWZyZXNoQmluZGluZ3Mobm9kZSkpO1xuICB9IGVsc2UgcmVmcmVzaEJpbmRpbmdzKG5vZGUpO1xufVxuXG5mdW5jdGlvbiByZWZyZXNoQmluZGluZ3Mobm9kZTogQm91bmROb2RlKSB7XG4gIG5vZGUuJGthc3BlclJlZnJlc2g/LigpO1xuICBub2RlLiRrYXNwZXJFZmZlY3RzPy5mb3JFYWNoKHN0b3AgPT4gc3RvcC5ydW4/LigpKTtcbiAgaWYgKG5vZGUuZmlyc3RDaGlsZCkgcmVmcmVzaENoaWxkcmVuKG5vZGUuZmlyc3RDaGlsZCk7XG59XG5cbmV4cG9ydCBmdW5jdGlvbiByZWZyZXNoQ2hpbGRyZW4oY2hpbGQ6IEJvdW5kTm9kZSB8IG51bGwsIGVuZD86IE5vZGUpIHtcbiAgd2hpbGUgKGNoaWxkICYmIGNoaWxkICE9PSBlbmQpIHtcbiAgICAvLyBUaGUgc3RydWN0dXJhbCBlZmZlY3QgcmVmcmVzaGVzIGl0cyBvd24gcmFuZ2UuIFZpc2l0aW5nIGl0IGhlcmUgdG9vXG4gICAgLy8gd291bGQgcnVuIGJpbmRpbmdzIHdpdGggc3RhbGUgbG9vcCB2YXJpYWJsZXMgYmVmb3JlIHJlY29uY2lsaWF0aW9uLlxuICAgIGNvbnN0IG5leHQgPSAoY2hpbGQuJGthc3BlckVuZCA/PyBjaGlsZCkubmV4dFNpYmxpbmc7XG4gICAgcmVmcmVzaE5vZGUoY2hpbGQpO1xuICAgIGNoaWxkID0gbmV4dDtcbiAgfVxufVxuXG5leHBvcnQgZnVuY3Rpb24gZGVzdHJveUluc3RhbmNlKG5vZGU6IEJvdW5kTm9kZSkge1xuICBjb25zdCBpbnN0YW5jZSA9IG5vZGUuJGthc3Blckluc3RhbmNlO1xuICBpZiAoIWluc3RhbmNlKSByZXR1cm47XG4gIGRlbGV0ZSBub2RlLiRrYXNwZXJJbnN0YW5jZTtcbiAgaW5zdGFuY2UuJHJlbmRlciA9IHVuZGVmaW5lZDtcbiAgdHJ5IHtcbiAgICBvYnNlcnZlUmVzdWx0KGluc3RhbmNlLm9uRGVzdHJveT8uKCksIGluc3RhbmNlKTtcbiAgfSBjYXRjaCAoZXJyb3IpIHtcbiAgICBoYW5kbGVFcnJvcihlcnJvciwgXCJyZW5kZXJcIiwgaW5zdGFuY2UpO1xuICB9IGZpbmFsbHkge1xuICAgIGluc3RhbmNlLiRhYm9ydENvbnRyb2xsZXI/LmFib3J0KCk7XG4gIH1cbn1cblxuZXhwb3J0IGZ1bmN0aW9uIGNsZWFyQm91bmRhcnkoYm91bmRhcnk6IEJvdW5kYXJ5KSB7XG4gIGZvciAoY29uc3QgY2hpbGQgb2YgYm91bmRhcnkubm9kZXMoKSkgZGVzdHJveU5vZGUoY2hpbGQpO1xuICBib3VuZGFyeS5jbGVhcigpO1xufVxuXG5leHBvcnQgZnVuY3Rpb24gcmVtb3ZlTm9kZShub2RlOiBOb2RlKSB7XG4gIGRlc3Ryb3lOb2RlKG5vZGUpO1xuICBub2RlLnBhcmVudE5vZGU/LnJlbW92ZUNoaWxkKG5vZGUpO1xufVxuXG5leHBvcnQgZnVuY3Rpb24gZGVzdHJveU5vZGUobm9kZTogQm91bmROb2RlKSB7XG4gIGNvbnN0IGVmZmVjdHMgPSBub2RlLiRrYXNwZXJFZmZlY3RzO1xuICBpZiAoZWZmZWN0cyA9PT0gbnVsbCkgcmV0dXJuO1xuICBub2RlLiRrYXNwZXJFZmZlY3RzID0gbnVsbDtcbiAgLy8gSG9va3MgbWF5IHJlbW92ZSB0aGVpciBvd24gaG9zdCBvciBzaWJsaW5ncyBmcm9tIGEgbGl2ZSBOb2RlTGlzdC5cbiAgY29uc3QgY2hpbGRyZW4gPSBub2RlLmZpcnN0Q2hpbGQgJiYgQXJyYXkuZnJvbShub2RlLmNoaWxkTm9kZXMpO1xuICBkZXN0cm95SW5zdGFuY2Uobm9kZSk7XG4gIGlmIChlZmZlY3RzKSBmb3IgKGNvbnN0IHN0b3Agb2YgZWZmZWN0cykgc3RvcCgpO1xuICBpZiAobm9kZS4ka2FzcGVyUmVmcmVzaCkgZGVsZXRlIG5vZGUuJGthc3BlclJlZnJlc2g7XG4gIGlmIChub2RlLiRrYXNwZXJFbmQpIGRlbGV0ZSBub2RlLiRrYXNwZXJFbmQ7XG4gIC8vIFY4IGNhbiByZXRhaW4gYSBmb3JFYWNoIHJlY2VpdmVyIGluIHRoZSBzdGFjayBvZiBhbiBhYm9ydCByZWFzb24uXG4gIGlmIChjaGlsZHJlbikgZm9yIChjb25zdCBjaGlsZCBvZiBjaGlsZHJlbikgZGVzdHJveU5vZGUoY2hpbGQpO1xufVxuIiwiaW1wb3J0IHsgQ29tcG9uZW50LCBDb21wb25lbnRDbGFzcyB9IGZyb20gXCIuL2NvbXBvbmVudFwiO1xuaW1wb3J0IHsgaGFuZGxlRXJyb3IgfSBmcm9tIFwiLi9lcnJvci1oYW5kbGVyXCI7XG5pbXBvcnQgKiBhcyBLRXJyb3JDb2RlIGZyb20gXCIuL3R5cGVzL2NvZGVzXCI7XG5pbXBvcnQgeyBLYXNwZXJFcnJvciB9IGZyb20gXCIuL3R5cGVzL2Vycm9yXCI7XG5pbXBvcnQgdHlwZSB7IEtOb2RlLCBFbGVtZW50LCBBdHRyaWJ1dGUgfSBmcm9tIFwiLi90eXBlcy9ub2Rlc1wiO1xuXG50eXBlIEd1YXJkID0gKCkgPT4gUHJvbWlzZTxib29sZWFuPjtcblxuZXhwb3J0IGludGVyZmFjZSBSb3V0ZUNvbmZpZyB7XG4gIHBhdGg6IHN0cmluZztcbiAgY29tcG9uZW50OiBDb21wb25lbnRDbGFzcztcbiAgZ3VhcmQ/OiBHdWFyZDtcbiAgcGFyZW50R3VhcmRzPzogcmVhZG9ubHkgR3VhcmRbXTtcbn1cblxuZXhwb3J0IGZ1bmN0aW9uIHRlbXBsYXRlUm91dGVzKGNoaWxkcmVuOiBLTm9kZVtdLCByZXNvbHZlOiAoc291cmNlOiBzdHJpbmcpID0+IGFueSwgcGFyZW50czogR3VhcmRbXSA9IFtdKTogUm91dGVDb25maWdbXSB7XG4gIGNvbnN0IHJvdXRlczogUm91dGVDb25maWdbXSA9IFtdO1xuICBjb25zdCBndWFyZEZvciA9IChhdHRyOiBBdHRyaWJ1dGUpOiBHdWFyZCA9PiB7XG4gICAgY29uc3QgZ3VhcmQgPSByZXNvbHZlKGF0dHIudmFsdWUpO1xuICAgIGlmICh0eXBlb2YgZ3VhcmQgIT09IFwiZnVuY3Rpb25cIikge1xuICAgICAgdGhyb3cgbmV3IEthc3BlckVycm9yKEtFcnJvckNvZGUuUlVOVElNRV9FUlJPUiwgeyBtZXNzYWdlOiBgRXhwZWN0ZWQgYSBmdW5jdGlvbiBmb3IgJHthdHRyLm5hbWV9PVwiJHthdHRyLnZhbHVlfVwiYCB9KTtcbiAgICB9XG4gICAgcmV0dXJuIGd1YXJkO1xuICB9O1xuICBmb3IgKGNvbnN0IGNoaWxkIG9mIGNoaWxkcmVuKSB7XG4gICAgaWYgKGNoaWxkLnR5cGUgIT09IFwiZWxlbWVudFwiKSBjb250aW51ZTtcbiAgICBjb25zdCBub2RlID0gY2hpbGQgYXMgRWxlbWVudDtcbiAgICBjb25zdCBhdHRyID0gKG5hbWU6IHN0cmluZykgPT4gKG5vZGUuYXR0cmlidXRlcyBhcyBBdHRyaWJ1dGVbXSkuZmluZChhID0+IGEubmFtZSA9PT0gbmFtZSk7XG4gICAgaWYgKG5vZGUubmFtZSA9PT0gXCJndWFyZFwiKSB7XG4gICAgICBjb25zdCBjaGVjayA9IGF0dHIoXCJAY2hlY2tcIik7XG4gICAgICBpZiAoIWNoZWNrKSB0aHJvdyBuZXcgS2FzcGVyRXJyb3IoS0Vycm9yQ29kZS5NSVNTSU5HX1JFUVVJUkVEX0FUVFIsIHsgbWVzc2FnZTogXCI8Z3VhcmQ+IHJlcXVpcmVzIEBjaGVjayBhdHRyaWJ1dGUuXCIgfSk7XG4gICAgICByb3V0ZXMucHVzaCguLi50ZW1wbGF0ZVJvdXRlcyhub2RlLmNoaWxkcmVuLCByZXNvbHZlLCBbLi4ucGFyZW50cywgZ3VhcmRGb3IoY2hlY2spXSkpO1xuICAgIH0gZWxzZSBpZiAobm9kZS5uYW1lID09PSBcInJvdXRlXCIpIHtcbiAgICAgIGNvbnN0IHBhdGggPSBhdHRyKFwiQHBhdGhcIiksIGNvbXBvbmVudCA9IGF0dHIoXCJAY29tcG9uZW50XCIpLCBndWFyZCA9IGF0dHIoXCJAZ3VhcmRcIik7XG4gICAgICBpZiAoIXBhdGggfHwgIWNvbXBvbmVudCkgdGhyb3cgbmV3IEthc3BlckVycm9yKEtFcnJvckNvZGUuTUlTU0lOR19SRVFVSVJFRF9BVFRSLCB7IG1lc3NhZ2U6IFwiPHJvdXRlPiByZXF1aXJlcyBAcGF0aCBhbmQgQGNvbXBvbmVudCBhdHRyaWJ1dGVzLlwiIH0pO1xuICAgICAgcm91dGVzLnB1c2goe1xuICAgICAgICBwYXRoOiBwYXRoLnZhbHVlLCBjb21wb25lbnQ6IHJlc29sdmUoY29tcG9uZW50LnZhbHVlKSxcbiAgICAgICAgcGFyZW50R3VhcmRzOiBndWFyZCA/IHBhcmVudHMgOiBwYXJlbnRzLnNsaWNlKDAsIC0xKSxcbiAgICAgICAgZ3VhcmQ6IGd1YXJkID8gZ3VhcmRGb3IoZ3VhcmQpIDogcGFyZW50c1twYXJlbnRzLmxlbmd0aCAtIDFdLFxuICAgICAgfSk7XG4gICAgfVxuICB9XG4gIHJldHVybiByb3V0ZXM7XG59XG5cbmV4cG9ydCBmdW5jdGlvbiBuYXZpZ2F0ZShwYXRoOiBzdHJpbmcpOiB2b2lkIHtcbiAgaGlzdG9yeS5wdXNoU3RhdGUobnVsbCwgXCJcIiwgcGF0aCk7XG4gIHdpbmRvdy5kaXNwYXRjaEV2ZW50KG5ldyBQb3BTdGF0ZUV2ZW50KFwicG9wc3RhdGVcIikpO1xufVxuXG5leHBvcnQgZnVuY3Rpb24gbWF0Y2hQYXRoKHBhdHRlcm46IHN0cmluZywgcGF0aG5hbWU6IHN0cmluZyk6IFJlY29yZDxzdHJpbmcsIHN0cmluZz4gfCBudWxsIHtcbiAgaWYgKHBhdHRlcm4gPT09IFwiKlwiKSByZXR1cm4ge307XG4gIGNvbnN0IHBhdHRlcm5QYXJ0cyA9IHBhdHRlcm4uc3BsaXQoXCIvXCIpLmZpbHRlcihCb29sZWFuKTtcbiAgY29uc3QgcGF0aFBhcnRzID0gcGF0aG5hbWUuc3BsaXQoXCIvXCIpLmZpbHRlcihCb29sZWFuKTtcbiAgaWYgKHBhdHRlcm5QYXJ0cy5sZW5ndGggIT09IHBhdGhQYXJ0cy5sZW5ndGgpIHJldHVybiBudWxsO1xuICBjb25zdCBwYXJhbXM6IFJlY29yZDxzdHJpbmcsIHN0cmluZz4gPSB7fTtcbiAgZm9yIChsZXQgaSA9IDA7IGkgPCBwYXR0ZXJuUGFydHMubGVuZ3RoOyBpKyspIHtcbiAgICBpZiAocGF0dGVyblBhcnRzW2ldLnN0YXJ0c1dpdGgoXCI6XCIpKSB7XG4gICAgICBwYXJhbXNbcGF0dGVyblBhcnRzW2ldLnNsaWNlKDEpXSA9IHBhdGhQYXJ0c1tpXTtcbiAgICB9IGVsc2UgaWYgKHBhdHRlcm5QYXJ0c1tpXSAhPT0gcGF0aFBhcnRzW2ldKSB7XG4gICAgICByZXR1cm4gbnVsbDtcbiAgICB9XG4gIH1cbiAgcmV0dXJuIHBhcmFtcztcbn1cblxuZXhwb3J0IGNsYXNzIFJvdXRlciBleHRlbmRzIENvbXBvbmVudCB7XG4gIHByaXZhdGUgbmF2aWdhdGlvbiA9IDA7XG4gIHByaXZhdGUgcm91dGVzOiBSb3V0ZUNvbmZpZ1tdID0gW107XG5cbiAgc2V0Um91dGVzKHJvdXRlczogUm91dGVDb25maWdbXSk6IHZvaWQge1xuICAgIHRoaXMucm91dGVzID0gcm91dGVzO1xuICB9XG5cbiAgb25Nb3VudCgpOiB2b2lkIHtcbiAgICB3aW5kb3cuYWRkRXZlbnRMaXN0ZW5lcihcInBvcHN0YXRlXCIsICgpID0+IHRoaXMuX25hdmlnYXRlKCksIHtcbiAgICAgIHNpZ25hbDogdGhpcy4kYWJvcnRDb250cm9sbGVyLnNpZ25hbCxcbiAgICB9KTtcbiAgICB0aGlzLl9uYXZpZ2F0ZSgpO1xuICB9XG5cbiAgcHJpdmF0ZSBhc3luYyBfbmF2aWdhdGUoKTogUHJvbWlzZTx2b2lkPiB7XG4gICAgY29uc3QgaWQgPSArK3RoaXMubmF2aWdhdGlvbjtcbiAgICBjb25zdCBjdXJyZW50ID0gKCkgPT4gaWQgPT09IHRoaXMubmF2aWdhdGlvbiAmJiAhdGhpcy4kYWJvcnRDb250cm9sbGVyLnNpZ25hbC5hYm9ydGVkO1xuICAgIGNvbnN0IHBhdGhuYW1lID0gd2luZG93LmxvY2F0aW9uLnBhdGhuYW1lO1xuICAgIGZvciAoY29uc3Qgcm91dGUgb2YgdGhpcy5yb3V0ZXMpIHtcbiAgICAgIGNvbnN0IHBhcmFtcyA9IG1hdGNoUGF0aChyb3V0ZS5wYXRoLCBwYXRobmFtZSk7XG4gICAgICBpZiAocGFyYW1zID09PSBudWxsKSBjb250aW51ZTtcbiAgICAgIHRyeSB7XG4gICAgICAgIGZvciAoY29uc3QgY2hlY2sgb2Ygcm91dGUucGFyZW50R3VhcmRzID8/IFtdKSB7XG4gICAgICAgICAgaWYgKCFhd2FpdCBjaGVjaygpIHx8ICFjdXJyZW50KCkpIHJldHVybjtcbiAgICAgICAgfVxuICAgICAgICBpZiAocm91dGUuZ3VhcmQgJiYgIWF3YWl0IHJvdXRlLmd1YXJkKCkpIHJldHVybjtcbiAgICAgICAgaWYgKGN1cnJlbnQoKSAmJiB0aGlzLnJlZikge1xuICAgICAgICAgIHRoaXMudHJhbnNwaWxlcj8ubW91bnRDb21wb25lbnQocm91dGUuY29tcG9uZW50LCB0aGlzLnJlZiBhcyBIVE1MRWxlbWVudCwgcGFyYW1zLCBjdXJyZW50KTtcbiAgICAgICAgfVxuICAgICAgfSBjYXRjaCAoZXJyb3IpIHtcbiAgICAgICAgaWYgKGN1cnJlbnQoKSkgaGFuZGxlRXJyb3IoZXJyb3IsIFwicmVuZGVyXCIsIHRoaXMpO1xuICAgICAgfVxuICAgICAgcmV0dXJuO1xuICAgIH1cbiAgfVxufVxuIiwiaW1wb3J0IHsgdHJhY2tFZmZlY3QgfSBmcm9tIFwiLi9kb20tbGlmZWN5Y2xlXCI7XG5cbmNvbnN0IEtFWV9NQVA6IFJlY29yZDxzdHJpbmcsIHN0cmluZ1tdPiA9IHtcbiAgZXNjOiBbXCJFc2NhcGVcIiwgXCJFc2NcIl0sXG4gIGVzY2FwZTogW1wiRXNjYXBlXCIsIFwiRXNjXCJdLFxuICBzcGFjZTogW1wiIFwiLCBcIlNwYWNlYmFyXCJdLFxuICB1cDogW1wiQXJyb3dVcFwiLCBcIlVwXCJdLFxuICBkb3duOiBbXCJBcnJvd0Rvd25cIiwgXCJEb3duXCJdLFxuICBsZWZ0OiBbXCJBcnJvd0xlZnRcIiwgXCJMZWZ0XCJdLFxuICByaWdodDogW1wiQXJyb3dSaWdodFwiLCBcIlJpZ2h0XCJdLFxuICBkZWw6IFtcIkRlbGV0ZVwiLCBcIkRlbFwiXSxcbiAgZGVsZXRlOiBbXCJEZWxldGVcIiwgXCJEZWxcIl0sXG4gIGluczogW1wiSW5zZXJ0XCJdLFxuICBkb3Q6IFtcIi5cIl0sXG4gIGNvbW1hOiBbXCIsXCJdLFxuICBzbGFzaDogW1wiL1wiXSxcbiAgYmFja3NsYXNoOiBbXCJcXFxcXCJdLFxuICBwbHVzOiBbXCIrXCJdLFxuICBtaW51czogW1wiLVwiXSxcbiAgZXF1YWw6IFtcIj1cIl0sXG59O1xuXG5jb25zdCBjb250cm9scyA9IFtcInByZXZlbnRcIiwgXCJzdG9wXCIsIFwib25jZVwiLCBcInBhc3NpdmVcIiwgXCJjYXB0dXJlXCIsIFwiY3RybFwiLCBcInNoaWZ0XCIsIFwiYWx0XCIsIFwibWV0YVwiXTtcblxuZXhwb3J0IGZ1bmN0aW9uIGJpbmRFdmVudChcbiAgZWxlbWVudDogTm9kZSxcbiAgZGlyZWN0aXZlOiBzdHJpbmcsXG4gIHNpZ25hbDogQWJvcnRTaWduYWwgfCB1bmRlZmluZWQsXG4gIGRpc3BhdGNoOiAoZXZlbnQ6IEV2ZW50KSA9PiB2b2lkXG4pIHtcbiAgY29uc3QgW25hbWUsIC4uLmZsYWdzXSA9IGRpcmVjdGl2ZS5zbGljZSg0KS5zcGxpdChcIi5cIik7XG4gIGNvbnN0IG1vZGlmaWVycyA9IGZsYWdzLm1hcChtID0+IG0udG9Mb3dlckNhc2UoKSk7XG4gIGNvbnN0IGNhcHR1cmUgPSBtb2RpZmllcnMuaW5jbHVkZXMoXCJjYXB0dXJlXCIpO1xuICBjb25zdCBrZXlzID0gbW9kaWZpZXJzLmZpbHRlcihtID0+ICFjb250cm9scy5pbmNsdWRlcyhtKSk7XG4gIGNvbnN0IHJlbW92ZSA9ICgpID0+IE5vZGUucHJvdG90eXBlLnJlbW92ZUV2ZW50TGlzdGVuZXIuY2FsbChlbGVtZW50LCBuYW1lLCBsaXN0ZW5lciwgY2FwdHVyZSk7XG5cbiAgZnVuY3Rpb24gbGlzdGVuZXIoZXZlbnQ6IEV2ZW50ICYgUGFydGlhbDxLZXlib2FyZEV2ZW50Pikge1xuICAgIGlmIChrZXlzLmxlbmd0aCAmJiAha2V5cy5zb21lKGtleSA9PlxuICAgICAga2V5ID09PSBldmVudC5rZXk/LnRvTG93ZXJDYXNlKCkgfHwgS0VZX01BUFtrZXldPy5pbmNsdWRlcz8uKGV2ZW50LmtleSlcbiAgICApKSByZXR1cm47XG4gICAgaWYgKG1vZGlmaWVycy5pbmNsdWRlcyhcImN0cmxcIikgJiYgIWV2ZW50LmN0cmxLZXkpIHJldHVybjtcbiAgICBpZiAobW9kaWZpZXJzLmluY2x1ZGVzKFwic2hpZnRcIikgJiYgIWV2ZW50LnNoaWZ0S2V5KSByZXR1cm47XG4gICAgaWYgKG1vZGlmaWVycy5pbmNsdWRlcyhcImFsdFwiKSAmJiAhZXZlbnQuYWx0S2V5KSByZXR1cm47XG4gICAgaWYgKG1vZGlmaWVycy5pbmNsdWRlcyhcIm1ldGFcIikgJiYgIWV2ZW50Lm1ldGFLZXkpIHJldHVybjtcblxuICAgIC8vIE5hdGl2ZSBvbmNlIHdvdWxkIGNvbnN1bWUgdGhlIGxpc3RlbmVyIG9uIHRoZSBmaXJzdCB1bm1hdGNoZWQga2V5LlxuICAgIC8vIFJlbW92ZSBiZWZvcmUgZGlzcGF0Y2ggc28gYSBzeW5jaHJvbm91cyBuZXN0ZWQgZXZlbnQgY2Fubm90IHJlLWVudGVyLlxuICAgIGlmIChtb2RpZmllcnMuaW5jbHVkZXMoXCJvbmNlXCIpKSByZW1vdmUoKTtcbiAgICBpZiAobW9kaWZpZXJzLmluY2x1ZGVzKFwicHJldmVudFwiKSkgZXZlbnQucHJldmVudERlZmF1bHQoKTtcbiAgICBpZiAobW9kaWZpZXJzLmluY2x1ZGVzKFwic3RvcFwiKSkgZXZlbnQuc3RvcFByb3BhZ2F0aW9uKCk7XG4gICAgZGlzcGF0Y2goZXZlbnQpO1xuICB9XG5cbiAgZWxlbWVudC5hZGRFdmVudExpc3RlbmVyKG5hbWUsIGxpc3RlbmVyLCB7XG4gICAgY2FwdHVyZTogY2FwdHVyZSxcbiAgICBwYXNzaXZlOiBtb2RpZmllcnMuaW5jbHVkZXMoXCJwYXNzaXZlXCIpLFxuICAgIHNpZ25hbDogc2lnbmFsLFxuICB9KTtcbiAgdHJhY2tFZmZlY3QoZWxlbWVudCwgcmVtb3ZlKTtcbn1cbiIsImltcG9ydCB0eXBlIHsgQ29tcG9uZW50IH0gZnJvbSBcIi4vY29tcG9uZW50XCI7XG5pbXBvcnQgeyBvYnNlcnZlUmVzdWx0LCBoYW5kbGVFcnJvciB9IGZyb20gXCIuL2Vycm9yLWhhbmRsZXJcIjtcblxudHlwZSBUYXNrID0gKCkgPT4gdm9pZDtcblxudHlwZSBUYXNrcyA9IE1hcDxvYmplY3QsIFRhc2sgfCBudWxsPjtcbmNvbnN0IHF1ZXVlID0gbmV3IE1hcDxDb21wb25lbnQsIFRhc2tzPigpO1xuY29uc3QgbmV4dFRpY2tDYWxsYmFja3M6IFRhc2tbXSA9IFtdO1xubGV0IHVwZGF0aW5nOiBDb21wb25lbnQgfCB1bmRlZmluZWQ7XG5sZXQgY3VycmVudFRhc2tzOiBUYXNrcyB8IHVuZGVmaW5lZDtcbmxldCBjb21taXRzOiBNYXA8b2JqZWN0LCBUYXNrPiB8IHVuZGVmaW5lZDtcbmxldCBpc1NjaGVkdWxlZCA9IGZhbHNlO1xuZXhwb3J0IGxldCBzeW5jTW91bnQ6IG9iamVjdCB8IG51bGwgPSBudWxsO1xuXG5mdW5jdGlvbiBydW4oaW5zdGFuY2U6IENvbXBvbmVudCwgdGFzazogVGFzayB8IFwib25DaGFuZ2VzXCIgfCBcIm9uUmVuZGVyXCIpIHtcbiAgdHJ5IHtcbiAgICBvYnNlcnZlUmVzdWx0KHR5cGVvZiB0YXNrID09PSBcImZ1bmN0aW9uXCIgPyB0YXNrKCkgOiBpbnN0YW5jZVt0YXNrXT8uKCksIGluc3RhbmNlKTtcbiAgfSBjYXRjaCAoZXJyb3IpIHtcbiAgICBoYW5kbGVFcnJvcihlcnJvciwgXCJyZW5kZXJcIiwgaW5zdGFuY2UpO1xuICB9XG59XG5cbmZ1bmN0aW9uIGZsdXNoKCkge1xuICAvLyBEZWxldGUgZWFjaCBidWNrZXQgYmVmb3JlIHJ1bm5pbmcgaXQuIEEgaG9vayBtYXkgZW5xdWV1ZSBhbm90aGVyIHVwZGF0ZVxuICAvLyBmb3IgdGhpcyBjb21wb25lbnQsIHdoaWNoIG11c3QgZmluaXNoIGJlZm9yZSBuZXh0VGljayByZXNvbHZlcy5cbiAgY29uc3QgcGFzc2VzID0gbmV3IE1hcDxDb21wb25lbnQsIG51bWJlcj4oKTtcbiAgZm9yIChjb25zdCBbaW5zdGFuY2UsIHRhc2tzXSBvZiBxdWV1ZSkge1xuICAgIHF1ZXVlLmRlbGV0ZShpbnN0YW5jZSk7XG4gICAgY29uc3QgY291bnQgPSAocGFzc2VzLmdldChpbnN0YW5jZSkgPz8gMCkgKyAxO1xuICAgIHBhc3Nlcy5zZXQoaW5zdGFuY2UsIGNvdW50KTtcbiAgICBpZiAoY291bnQgPiAxMDApIHtcbiAgICAgIGlmIChjb3VudCA9PT0gMTAxKSBoYW5kbGVFcnJvcihuZXcgRXJyb3IoXCJSZWN1cnNpdmUgY29tcG9uZW50IHVwZGF0ZSBsaW1pdCBleGNlZWRlZFwiKSwgXCJyZW5kZXJcIiwgaW5zdGFuY2UpO1xuICAgICAgY29udGludWU7XG4gICAgfVxuICAgIHRyeSB7XG4gICAgICBpZiAoaW5zdGFuY2UuJGFib3J0Q29udHJvbGxlcj8uc2lnbmFsLmFib3J0ZWQpIGNvbnRpbnVlO1xuICAgICAgdXBkYXRpbmcgPSBpbnN0YW5jZTtcbiAgICAgIGN1cnJlbnRUYXNrcyA9IHRhc2tzO1xuICAgICAgcnVuKGluc3RhbmNlLCBcIm9uQ2hhbmdlc1wiKTtcbiAgICAgIGZvciAoY29uc3QgW2JpbmRpbmcsIHRhc2tdIG9mIHRhc2tzKSB7XG4gICAgICAgIGlmIChpbnN0YW5jZS4kYWJvcnRDb250cm9sbGVyPy5zaWduYWwuYWJvcnRlZCkgYnJlYWs7XG4gICAgICAgIC8vIEEgbnVsbCBlbnRyeSBtYXJrcyBhIGNvbnN1bWVkIGJpbmRpbmcuIFJlcGxhY2luZyBhbiBleGlzdGluZ1xuICAgICAgICAvLyBNYXAgdmFsdWUgZG9lcyBub3QgY2hhbmdlIGl0ZXJhdGlvbiBvcmRlci5cbiAgICAgICAgdGFza3Muc2V0KGJpbmRpbmcsIG51bGwpO1xuICAgICAgICBydW4oaW5zdGFuY2UsIHRhc2spO1xuICAgICAgfVxuICAgICAgLy8gQSBwcm9wZXJ0eSBzZXR0ZXIgY2FuIHNjaGVkdWxlIGFub3RoZXIgcmVuZGVyLiBUaGUgY3VycmVudCB0YXNrXG4gICAgICAvLyBpdGVyYXRvciBpcyBleGhhdXN0ZWQsIHNvIHNlbmQgYW55IG5ldyB3b3JrIHRvIHRoZSBuZXh0IHBhc3MuXG4gICAgICB1cGRhdGluZyA9IHVuZGVmaW5lZDtcbiAgICAgIGlmIChjb21taXRzKSB7XG4gICAgICAgIGZvciAoY29uc3QgdGFzayBvZiBjb21taXRzLnZhbHVlcygpKSB7XG4gICAgICAgICAgaWYgKGluc3RhbmNlLiRhYm9ydENvbnRyb2xsZXI/LnNpZ25hbC5hYm9ydGVkKSBicmVhaztcbiAgICAgICAgICBydW4oaW5zdGFuY2UsIHRhc2spO1xuICAgICAgICB9XG4gICAgICB9XG4gICAgICBpZiAoIWluc3RhbmNlLiRhYm9ydENvbnRyb2xsZXI/LnNpZ25hbC5hYm9ydGVkKSBydW4oaW5zdGFuY2UsIFwib25SZW5kZXJcIik7XG4gICAgfSBjYXRjaCAoZXJyb3IpIHtcbiAgICAgIC8vIEV2ZW4gYSB0aHJvd2luZyBsaWZlY3ljbGUgcHJvcGVydHkgbXVzdCBub3Qgc3RyYW5kIHRoZSByZXN0IG9mIHRoZSBxdWV1ZS5cbiAgICAgIGhhbmRsZUVycm9yKGVycm9yLCBcInJlbmRlclwiLCBpbnN0YW5jZSk7XG4gICAgfSBmaW5hbGx5IHtcbiAgICAgIGNvbW1pdHMgPSB1bmRlZmluZWQ7XG4gICAgICB1cGRhdGluZyA9IHVuZGVmaW5lZDtcbiAgICAgIGN1cnJlbnRUYXNrcyA9IHVuZGVmaW5lZDtcbiAgICB9XG4gIH1cbiAgaXNTY2hlZHVsZWQgPSBmYWxzZTtcblxuICBmb3IgKGNvbnN0IGNiIG9mIG5leHRUaWNrQ2FsbGJhY2tzLnNwbGljZSgwKSkgcnVuKHVuZGVmaW5lZCwgY2IpO1xufVxuXG5mdW5jdGlvbiBzY2hlZHVsZSgpIHtcbiAgaWYgKGlzU2NoZWR1bGVkKSByZXR1cm47XG4gIGlzU2NoZWR1bGVkID0gdHJ1ZTtcbiAgcXVldWVNaWNyb3Rhc2soZmx1c2gpO1xufVxuXG5leHBvcnQgZnVuY3Rpb24gcXVldWVVcGRhdGUoaW5zdGFuY2U6IENvbXBvbmVudCwgdGFzazogVGFzaywgYmluZGluZz86IG9iamVjdCkge1xuICBpZiAoc3luY01vdW50KSB7XG4gICAgdGFzaygpO1xuICAgIC8vIER1cmluZyBzeW5jIG1vdW50LCB3ZSBkb24ndCBjYWxsIG9uQ2hhbmdlcyBvciBvblJlbmRlciBoZXJlLlxuICAgIC8vIG9uUmVuZGVyIGlzIGNhbGxlZCBtYW51YWxseSBhdCB0aGUgZW5kIG9mIHRyYW5zcGlsZS9ib290c3RyYXAuXG4gICAgcmV0dXJuO1xuICB9XG5cbiAgLy8gTmV3IGJpbmRpbmdzIGNyZWF0ZWQgYnkgYSBzdHJ1Y3R1cmFsIGRpcmVjdGl2ZSBiZWxvbmcgdG8gaXRzIHJlbmRlci5cbiAgaWYgKGJpbmRpbmcgJiYgY3VycmVudFRhc2tzICYmIHVwZGF0aW5nID09PSBpbnN0YW5jZSAmJiBjdXJyZW50VGFza3MuZ2V0KGJpbmRpbmcpICE9PSBudWxsKSB7XG4gICAgY3VycmVudFRhc2tzLnNldChiaW5kaW5nLCB0YXNrKTtcbiAgICByZXR1cm47XG4gIH1cbiAgbGV0IHBlbmRpbmcgPSBxdWV1ZS5nZXQoaW5zdGFuY2UpO1xuICBpZiAoIXBlbmRpbmcpIHF1ZXVlLnNldChpbnN0YW5jZSwgcGVuZGluZyA9IG5ldyBNYXAoKSk7XG4gIHBlbmRpbmcuc2V0KGJpbmRpbmcgPz8ge30sIHRhc2spO1xuXG4gIHNjaGVkdWxlKCk7XG59XG5cbi8vIERPTSB3cml0ZXMgdGhhdCBkZXBlbmQgb24gdGhlIGZpbmFsIGNoaWxkIGxpc3QgKHN1Y2ggYXMgc2VsZWN0aW9uKVxuLy8gbXVzdCBmaW5pc2ggYmVmb3JlIG9uUmVuZGVyLCBldmVuIHdoZW4gb3B0aW9uIHVwZGF0ZXMgZW5xdWV1ZSBtb3JlIHdvcmsuXG5leHBvcnQgZnVuY3Rpb24gcXVldWVDb21taXQoaW5zdGFuY2U6IENvbXBvbmVudCwga2V5OiBvYmplY3QsIHRhc2s6IFRhc2spIHtcbiAgaWYgKHN5bmNNb3VudCkgdGFzaygpO1xuICBlbHNlIGlmICh1cGRhdGluZyA9PT0gaW5zdGFuY2UpIChjb21taXRzID8/PSBuZXcgTWFwKCkpLnNldChrZXksIHRhc2spO1xuICBlbHNlIHF1ZXVlVXBkYXRlKGluc3RhbmNlLCAoKSA9PiBxdWV1ZUNvbW1pdChpbnN0YW5jZSwga2V5LCB0YXNrKSwga2V5KTtcbn1cblxuZXhwb3J0IGZ1bmN0aW9uIGlzVXBkYXRpbmcoaW5zdGFuY2U6IENvbXBvbmVudCkge1xuICByZXR1cm4gdXBkYXRpbmcgPT09IGluc3RhbmNlO1xufVxuXG4vLyBOZXN0ZWQgY29tcG9uZW50cyBzaGFyZSB0aGUgaW5pdGlhbCBzeW5jaHJvbm91cyByZW5kZXIuIEEgbnVsbCBtb3VudFxuLy8gcmVzdG9yZXMgbm9ybWFsIHNjaGVkdWxpbmcgZm9yIGVmZmVjdHMgY3JlYXRlZCBvdXRzaWRlIHRoYXQgcmVuZGVyLlxuZXhwb3J0IGZ1bmN0aW9uIGluTW91bnQoZm46ICgpID0+IHZvaWQsIG1vdW50OiBvYmplY3QgfCBudWxsID0ge30pIHtcbiAgY29uc3QgcHJldiA9IHN5bmNNb3VudDtcbiAgc3luY01vdW50ID0gbW91bnQ7XG4gIHRyeSB7IGZuKCk7IH0gZmluYWxseSB7IHN5bmNNb3VudCA9IHByZXY7IH1cbn1cblxuLyoqXG4gKiBSZXR1cm5zIGEgcHJvbWlzZSB0aGF0IHJlc29sdmVzIGFmdGVyIHRoZSBuZXh0IGZyYW1ld29yayB1cGRhdGUgY3ljbGUuXG4gKi9cbmV4cG9ydCBmdW5jdGlvbiBuZXh0VGljaygpOiBQcm9taXNlPHZvaWQ+O1xuZXhwb3J0IGZ1bmN0aW9uIG5leHRUaWNrKGNiOiBUYXNrKTogdm9pZDtcbmV4cG9ydCBmdW5jdGlvbiBuZXh0VGljayhjYj86IFRhc2spOiBQcm9taXNlPHZvaWQ+IHwgdm9pZCB7XG4gIGlmICghY2IpIHJldHVybiBuZXcgUHJvbWlzZTx2b2lkPihyZXNvbHZlID0+IG5leHRUaWNrKHJlc29sdmUpKTtcbiAgbmV4dFRpY2tDYWxsYmFja3MucHVzaChjYik7XG4gIHNjaGVkdWxlKCk7XG59XG4iLCJpbXBvcnQgdHlwZSB7IENvbXBvbmVudCB9IGZyb20gXCIuL2NvbXBvbmVudFwiO1xuaW1wb3J0IHsgdHJhY2tFZmZlY3QgfSBmcm9tIFwiLi9kb20tbGlmZWN5Y2xlXCI7XG5pbXBvcnQgeyBzeW5jTW91bnQsIHF1ZXVlQ29tbWl0IH0gZnJvbSBcIi4vc2NoZWR1bGVyXCI7XG5pbXBvcnQgeyBTaWduYWwgfSBmcm9tIFwiLi9zaWduYWxcIjtcblxuY29uc3QgdXBkYXRlcyA9IG5ldyBXZWFrTWFwPE5vZGUsICgpID0+IHZvaWQ+KCk7XG5cbmV4cG9ydCBmdW5jdGlvbiBzeW5jQ29udHJvbChlbGVtZW50OiBOb2RlKSB7XG4gIHVwZGF0ZXMuZ2V0KGVsZW1lbnQpPy4oKTtcbn1cblxuZXhwb3J0IGZ1bmN0aW9uIHdhdGNoQ29udHJvbChlbGVtZW50OiBOb2RlLCBzeW5jOiAoKSA9PiB2b2lkLCBmYWxsYmFjayA9IGZhbHNlKSB7XG4gIGlmIChmYWxsYmFjayAmJiB1cGRhdGVzLmhhcyhlbGVtZW50KSkgcmV0dXJuO1xuICB1cGRhdGVzLnNldChlbGVtZW50LCBzeW5jKTtcbiAgdHJhY2tFZmZlY3QoZWxlbWVudCwgKCkgPT4gdXBkYXRlcy5kZWxldGUoZWxlbWVudCkpO1xufVxuXG4vLyBGb3JtIGNvbnRyb2xzIG5hbWVkIFwiY2xvc2VzdFwiIGNhbiBzaGFkb3cgdGhlIERPTSBtZXRob2QuXG5leHBvcnQgZnVuY3Rpb24gY2xvc2VzdChub2RlOiBOb2RlLCB0YWc6IHN0cmluZyk6IEVsZW1lbnQgfCBudWxsIHtcbiAgcmV0dXJuIG5vZGUgaW5zdGFuY2VvZiBFbGVtZW50ID8gRWxlbWVudC5wcm90b3R5cGUuY2xvc2VzdC5jYWxsKG5vZGUsIHRhZykgOiBudWxsO1xufVxuXG4vLyBSZWFwcGx5IHRoZSBtb2RlbCBvbmNlIHRoZSBvcHRpb24gbGlzdCwgbGFiZWxzIGFuZCB2YWx1ZXMgaGF2ZSBzZXR0bGVkLlxuLy8gSW5pdGlhbCBtb3VudGluZyBhbHJlYWR5IHNldHMgdGhlIHZhbHVlIGFmdGVyIHJlbmRlcmluZyBjaGlsZHJlbi5cbmV4cG9ydCBmdW5jdGlvbiBvcHRpb25zQ2hhbmdlZChwYXJlbnQ6IE5vZGUsIGluc3RhbmNlOiBDb21wb25lbnQpIHtcbiAgaWYgKCFpbnN0YW5jZSB8fCBzeW5jTW91bnQpIHJldHVybjtcbiAgY29uc3Qgc2VsZWN0ID0gY2xvc2VzdChwYXJlbnQsIFwic2VsZWN0XCIpO1xuICBpZiAodXBkYXRlcy5oYXMoc2VsZWN0KSkgcXVldWVDb21taXQoaW5zdGFuY2UsIHNlbGVjdCwgKCkgPT4gc3luY0NvbnRyb2woc2VsZWN0KSk7XG59XG5cbmV4cG9ydCBmdW5jdGlvbiBjb250cm9sVmFsdWUoZWxlbWVudDogSFRNTElucHV0RWxlbWVudCB8IEhUTUxUZXh0QXJlYUVsZW1lbnQgfCBIVE1MU2VsZWN0RWxlbWVudCwgdmFsdWU6IHVua25vd24pIHtcbiAgaWYgKGVsZW1lbnQgaW5zdGFuY2VvZiBIVE1MU2VsZWN0RWxlbWVudCAmJiBlbGVtZW50Lm11bHRpcGxlICYmIEFycmF5LmlzQXJyYXkodmFsdWUpKSB7XG4gICAgY29uc3Qgc2VsZWN0ZWQgPSBuZXcgU2V0KHZhbHVlKTtcbiAgICBmb3IgKGNvbnN0IG9wdGlvbiBvZiBBcnJheS5mcm9tKGVsZW1lbnQub3B0aW9ucykpIG9wdGlvbi5zZWxlY3RlZCA9IHNlbGVjdGVkLmhhcyhvcHRpb24udmFsdWUpO1xuICB9IGVsc2Uge1xuICAgIGNvbnN0IG5leHQgPSBTdHJpbmcodmFsdWUgPz8gXCJcIik7XG4gICAgaWYgKChlbGVtZW50IGluc3RhbmNlb2YgSFRNTFNlbGVjdEVsZW1lbnQgfHwgZWxlbWVudC52YWx1ZSAhPT0gbmV4dCkgJiZcbiAgICAgICAgIShlbGVtZW50IGluc3RhbmNlb2YgSFRNTElucHV0RWxlbWVudCAmJiBlbGVtZW50LnR5cGUgPT09IFwiZmlsZVwiICYmIG5leHQpKSB7XG4gICAgICBlbGVtZW50LnZhbHVlID0gbmV4dDtcbiAgICB9XG4gIH1cbn1cblxuZXhwb3J0IGZ1bmN0aW9uIGJpbmRDb250cm9sKGVsZW1lbnQ6IE5vZGUsIHJlYWQ6ICgpID0+IHVua25vd24sIG9ic2VydmU6IChmbjogKCkgPT4gdm9pZCkgPT4gKCkgPT4gdm9pZCkge1xuICBjb25zdCBpbnB1dCA9IGVsZW1lbnQgaW5zdGFuY2VvZiBIVE1MSW5wdXRFbGVtZW50O1xuICBjb25zdCBzZWxlY3QgPSBlbGVtZW50IGluc3RhbmNlb2YgSFRNTFNlbGVjdEVsZW1lbnQ7XG4gIGlmICgoIWlucHV0ICYmICFzZWxlY3QgJiYgIShlbGVtZW50IGluc3RhbmNlb2YgSFRNTFRleHRBcmVhRWxlbWVudCkpIHx8IChpbnB1dCAmJiBlbGVtZW50LnR5cGUgPT09IFwiZmlsZVwiKSkge1xuICAgIHRocm93IG5ldyBFcnJvcihcIkBiaW5kIHJlcXVpcmVzIGEgbm9uLWZpbGUgaW5wdXQsIHRleHRhcmVhIG9yIHNlbGVjdFwiKTtcbiAgfVxuICBsZXQgdGFyZ2V0OiBTaWduYWw8YW55PjtcbiAgbGV0IGNvbXBvc2luZyA9IGZhbHNlO1xuICBsZXQgaW5pdGlhbDogU2lnbmFsPHVua25vd24+IHwgdW5kZWZpbmVkO1xuICBjb25zdCBzeW5jID0gKHZhbHVlOiB1bmtub3duKSA9PiB7XG4gICAgaWYgKGlucHV0ICYmIGVsZW1lbnQudHlwZSA9PT0gXCJjaGVja2JveFwiKSBlbGVtZW50LmNoZWNrZWQgPSAhIXZhbHVlO1xuICAgIGVsc2UgaWYgKGlucHV0ICYmIGVsZW1lbnQudHlwZSA9PT0gXCJyYWRpb1wiKSBlbGVtZW50LmNoZWNrZWQgPSBlbGVtZW50LnZhbHVlID09PSBTdHJpbmcodmFsdWUpO1xuICAgIGVsc2UgaWYgKCFjb21wb3NpbmcpIGNvbnRyb2xWYWx1ZShlbGVtZW50LCBzZWxlY3QgJiYgZWxlbWVudC5tdWx0aXBsZSAmJiAhQXJyYXkuaXNBcnJheSh2YWx1ZSkgPyBbXSA6IHZhbHVlKTtcbiAgfTtcbiAgY29uc3Qgc3RvcCA9IG9ic2VydmUoKCkgPT4ge1xuICAgIC8vIEEgZmFpbGVkIGV4cHJlc3Npb24gbXVzdCBub3QgbGVhdmUgYSBzdGFsZSBvciBub24tc2lnbmFsIHdyaXRlIHRhcmdldC5cbiAgICB0YXJnZXQgPSB1bmRlZmluZWQ7XG4gICAgY29uc3QgbmV4dCA9IHJlYWQoKTtcbiAgICBpZiAoIShuZXh0IGluc3RhbmNlb2YgU2lnbmFsKSB8fCAhbmV4dC53cml0YWJsZSkge1xuICAgICAgdGhyb3cgbmV3IEVycm9yKFwiQGJpbmQgZXhwZWN0cyBhIHdyaXRhYmxlIHNpZ25hbC4gVXNlIEBiaW5kPVxcXCJuYW1lXFxcIiBpbnN0ZWFkIG9mIG5hbWUudmFsdWVcIik7XG4gICAgfVxuICAgIHRhcmdldCA9IG5leHQ7XG4gICAgc3luYyh0YXJnZXQudmFsdWUpO1xuICB9KTtcbiAgdHJhY2tFZmZlY3QoZWxlbWVudCwgc3RvcCk7XG4gIGlmIChzZWxlY3QgfHwgKGlucHV0ICYmIGVsZW1lbnQudHlwZSA9PT0gXCJyYWRpb1wiKSkge1xuICAgIHdhdGNoQ29udHJvbChlbGVtZW50LCAoKSA9PiB7IGlmICh0YXJnZXQpIHN5bmModGFyZ2V0LnBlZWsoKSk7IH0pO1xuICB9XG4gIGNvbnN0IHVwZGF0ZSA9IChldmVudDogRXZlbnQpID0+IHtcbiAgICBpZiAoZXZlbnQudHlwZSA9PT0gXCJjb21wb3NpdGlvbnN0YXJ0XCIpIHtcbiAgICAgIGNvbXBvc2luZyA9IHRydWU7XG4gICAgICBpbml0aWFsID0gdGFyZ2V0O1xuICAgIH1cbiAgICBpZiAoZXZlbnQudHlwZSA9PT0gXCJjb21wb3NpdGlvbmVuZFwiKSB7XG4gICAgICBjb21wb3NpbmcgPSBmYWxzZTtcbiAgICAgIGNvbnN0IGNoYW5nZWQgPSBpbml0aWFsICE9PSB0YXJnZXQ7XG4gICAgICBpbml0aWFsID0gdW5kZWZpbmVkO1xuICAgICAgaWYgKGNoYW5nZWQgJiYgdGFyZ2V0KSByZXR1cm4gc3luYyh0YXJnZXQucGVlaygpKTtcbiAgICB9XG4gICAgaWYgKCF0YXJnZXQgfHwgY29tcG9zaW5nIHx8IChldmVudCBhcyBJbnB1dEV2ZW50KS5pc0NvbXBvc2luZykgcmV0dXJuO1xuICAgIGlmIChpbnB1dCAmJiBlbGVtZW50LnR5cGUgPT09IFwicmFkaW9cIiAmJiAhZWxlbWVudC5jaGVja2VkKSByZXR1cm47XG4gICAgaWYgKGlucHV0ICYmIGVsZW1lbnQudHlwZSA9PT0gXCJjaGVja2JveFwiKSB0YXJnZXQudmFsdWUgPSBlbGVtZW50LmNoZWNrZWQ7XG4gICAgZWxzZSBpZiAoaW5wdXQgJiYgW1wibnVtYmVyXCIsIFwicmFuZ2VcIl0uaW5jbHVkZXMoZWxlbWVudC50eXBlKSkgdGFyZ2V0LnZhbHVlID0gZWxlbWVudC52YWx1ZSA9PT0gXCJcIiA/IG51bGwgOiBOdW1iZXIoZWxlbWVudC52YWx1ZSk7XG4gICAgZWxzZSBpZiAoc2VsZWN0ICYmIGVsZW1lbnQubXVsdGlwbGUpIHRhcmdldC52YWx1ZSA9IEFycmF5LmZyb20oZWxlbWVudC5zZWxlY3RlZE9wdGlvbnMsIG9wdGlvbiA9PiBvcHRpb24udmFsdWUpO1xuICAgIGVsc2UgdGFyZ2V0LnZhbHVlID0gZWxlbWVudC52YWx1ZTtcbiAgfTtcbiAgY29uc3QgZXZlbnRzID0gc2VsZWN0IHx8IChpbnB1dCAmJiBbXCJjaGVja2JveFwiLCBcInJhZGlvXCJdLmluY2x1ZGVzKGVsZW1lbnQudHlwZSkpXG4gICAgPyBbXCJjaGFuZ2VcIl0gOiBbXCJpbnB1dFwiLCBcImNvbXBvc2l0aW9uc3RhcnRcIiwgXCJjb21wb3NpdGlvbmVuZFwiXTtcbiAgZm9yIChjb25zdCBuYW1lIG9mIGV2ZW50cykge1xuICAgIGVsZW1lbnQuYWRkRXZlbnRMaXN0ZW5lcihuYW1lLCB1cGRhdGUpO1xuICAgIHRyYWNrRWZmZWN0KGVsZW1lbnQsICgpID0+IGVsZW1lbnQucmVtb3ZlRXZlbnRMaXN0ZW5lcihuYW1lLCB1cGRhdGUpKTtcbiAgfVxufVxuIiwiaW1wb3J0IHR5cGUgeyBDb21wb25lbnQgfSBmcm9tIFwiLi9jb21wb25lbnRcIjtcbmltcG9ydCB7IG9wdGlvbnNDaGFuZ2VkLCBjb250cm9sVmFsdWUsIHdhdGNoQ29udHJvbCwgc3luY0NvbnRyb2wgfSBmcm9tIFwiLi9jb250cm9sc1wiO1xuXG4vLyBBIHdyaXRlciBiZWxvbmdzIHRvIG9uZSBtb3VudGVkIGF0dHJpYnV0ZS4gS2VlcCB0aGUgb3JpZ2luYWwgbWFya3VwXG4vLyBzZXBhcmF0ZSBmcm9tIHRoZSBwcmV2aW91cyBkeW5hbWljIG91dHB1dCBzbyB1cGRhdGVzIGNhbm5vdCBhY2N1bXVsYXRlLlxuZXhwb3J0IGZ1bmN0aW9uIGF0dHJpYnV0ZVdyaXRlcihlbGVtZW50OiBIVE1MRWxlbWVudCwgbmFtZTogc3RyaW5nLCBvd25lcjogQ29tcG9uZW50KSB7XG4gIGNvbnN0IHsgZ2V0QXR0cmlidXRlLCBzZXRBdHRyaWJ1dGUsIHJlbW92ZUF0dHJpYnV0ZSB9ID0gRWxlbWVudC5wcm90b3R5cGU7XG4gIGNvbnN0IGJhc2VzID0gbmFtZSA9PT0gXCJhdHRyXCIgPyBuZXcgTWFwPHN0cmluZywgc3RyaW5nIHwgbnVsbD4oKSA6IHVuZGVmaW5lZDtcbiAgY29uc3Qgc3R5bGUgPSBuYW1lID09PSBcInN0eWxlXCIgPyBnZXRBdHRyaWJ1dGUuY2FsbChlbGVtZW50LCBuYW1lKSA6IG51bGw7XG4gIGxldCBzZWxlY3RlZDogdW5rbm93bjtcbiAgaWYgKChuYW1lID09PSBcInZhbHVlXCIgfHwgYmFzZXMpICYmIGVsZW1lbnQgaW5zdGFuY2VvZiBIVE1MU2VsZWN0RWxlbWVudCkge1xuICAgIHdhdGNoQ29udHJvbChlbGVtZW50LCAoKSA9PiB7XG4gICAgICBpZiAoIWJhc2VzIHx8IGJhc2VzLmhhcyhcInZhbHVlXCIpKSBjb250cm9sVmFsdWUoZWxlbWVudCwgc2VsZWN0ZWQpO1xuICAgIH0sICEhYmFzZXMpO1xuICB9XG5cbiAgZnVuY3Rpb24gd3JpdGUoa2V5OiBzdHJpbmcsIHZhbHVlOiB1bmtub3duLCBiYXNlPzogc3RyaW5nIHwgbnVsbCkge1xuICAgIGlmIChrZXkuc3RhcnRzV2l0aChcImFyaWEtXCIpICYmIHZhbHVlID09PSBmYWxzZSkgdmFsdWUgPSBcImZhbHNlXCI7XG4gICAgY29uc3QgYWJzZW50ID0gdmFsdWUgPT0gbnVsbCB8fCB2YWx1ZSA9PT0gZmFsc2U7XG4gICAgaWYgKGtleSA9PT0gXCJzdHlsZVwiKSB7XG4gICAgICBpZiAoYWJzZW50KSB2YWx1ZSA9IGJhc2U7XG4gICAgICBlbHNlIGlmICh0eXBlb2YgdmFsdWUgPT09IFwib2JqZWN0XCIpIHtcbiAgICAgICAgaWYgKGJhc2UgPT0gbnVsbCkgcmVtb3ZlQXR0cmlidXRlLmNhbGwoZWxlbWVudCwga2V5KTtcbiAgICAgICAgZWxzZSBzZXRBdHRyaWJ1dGUuY2FsbChlbGVtZW50LCBrZXksIGJhc2UpO1xuICAgICAgICBmb3IgKGNvbnN0IFtwcm9wZXJ0eSwgY3NzXSBvZiBPYmplY3QuZW50cmllcyh2YWx1ZSkpIHtcbiAgICAgICAgICBpZiAoY3NzID09IG51bGwgfHwgY3NzID09PSBmYWxzZSkgY29udGludWU7XG4gICAgICAgICAgY29uc3QgcHJvcCA9IHByb3BlcnR5LnN0YXJ0c1dpdGgoXCItLVwiKSA/IHByb3BlcnR5IDogcHJvcGVydHkucmVwbGFjZSgvW0EtWl0vZywgYyA9PiBcIi1cIiArIGMudG9Mb3dlckNhc2UoKSk7XG4gICAgICAgICAgZWxlbWVudC5zdHlsZS5zZXRQcm9wZXJ0eShwcm9wLCBTdHJpbmcoY3NzKSk7XG4gICAgICAgIH1cbiAgICAgICAgcmV0dXJuO1xuICAgICAgfSBlbHNlIGlmIChiYXNlKSB2YWx1ZSA9IGJhc2UgKyBcIjsgXCIgKyB2YWx1ZTtcbiAgICB9IGVsc2UgaWYgKGtleSA9PT0gXCJjbGFzc1wiICYmIGJhc2UpIHtcbiAgICAgIHZhbHVlID0gYWJzZW50IHx8ICF2YWx1ZSA/IGJhc2UgOiBiYXNlICsgXCIgXCIgKyB2YWx1ZTtcbiAgICB9XG5cbiAgICBpZiAoa2V5ID09PSBcImNoZWNrZWRcIiAmJiBlbGVtZW50IGluc3RhbmNlb2YgSFRNTElucHV0RWxlbWVudCkgZWxlbWVudC5jaGVja2VkID0gIWFic2VudDtcbiAgICBpZiAoa2V5ID09PSBcInZhbHVlXCIgJiYgKGVsZW1lbnQgaW5zdGFuY2VvZiBIVE1MSW5wdXRFbGVtZW50IHx8XG4gICAgICAgIGVsZW1lbnQgaW5zdGFuY2VvZiBIVE1MVGV4dEFyZWFFbGVtZW50IHx8IGVsZW1lbnQgaW5zdGFuY2VvZiBIVE1MU2VsZWN0RWxlbWVudCkpIHtcbiAgICAgIHNlbGVjdGVkID0gYWJzZW50ID8gXCJcIiA6IHZhbHVlO1xuICAgICAgY29udHJvbFZhbHVlKGVsZW1lbnQsIHNlbGVjdGVkKTtcbiAgICB9XG4gICAgY29uc3QgdGV4dCA9IHZhbHVlID09IG51bGwgfHwgdmFsdWUgPT09IGZhbHNlID8gbnVsbCA6IFN0cmluZyh2YWx1ZSk7XG4gICAgaWYgKGdldEF0dHJpYnV0ZS5jYWxsKGVsZW1lbnQsIGtleSkgIT09IHRleHQpIHtcbiAgICAgIGlmICh0ZXh0ID09IG51bGwpIHJlbW92ZUF0dHJpYnV0ZS5jYWxsKGVsZW1lbnQsIGtleSk7XG4gICAgICBlbHNlIHNldEF0dHJpYnV0ZS5jYWxsKGVsZW1lbnQsIGtleSwgdGV4dCk7XG4gICAgfVxuICAgIGlmIChrZXkgPT09IFwidmFsdWVcIikge1xuICAgICAgaWYgKGVsZW1lbnQgaW5zdGFuY2VvZiBIVE1MT3B0aW9uRWxlbWVudCkgb3B0aW9uc0NoYW5nZWQoZWxlbWVudC5wYXJlbnROb2RlLCBvd25lcik7XG4gICAgICBlbHNlIGlmIChlbGVtZW50IGluc3RhbmNlb2YgSFRNTElucHV0RWxlbWVudCkgc3luY0NvbnRyb2woZWxlbWVudCk7XG4gICAgfVxuICB9XG5cbiAgcmV0dXJuICh2YWx1ZTogdW5rbm93bikgPT4ge1xuICAgIGlmICghYmFzZXMpIHJldHVybiB3cml0ZShuYW1lLCB2YWx1ZSwgc3R5bGUpO1xuICAgIGNvbnN0IGF0dHJzID0gdmFsdWUgJiYgdHlwZW9mIHZhbHVlID09PSBcIm9iamVjdFwiID8gdmFsdWUgOiB7fTtcbiAgICBmb3IgKGNvbnN0IFtrZXksIGJhc2VdIG9mIGJhc2VzKSB7XG4gICAgICBpZiAoIU9iamVjdC5wcm90b3R5cGUuaGFzT3duUHJvcGVydHkuY2FsbChhdHRycywga2V5KSkge1xuICAgICAgICB3cml0ZShrZXksIGJhc2UpO1xuICAgICAgICBiYXNlcy5kZWxldGUoa2V5KTtcbiAgICAgICAgaWYgKGtleSA9PT0gXCJ2YWx1ZVwiICYmIGJhc2UgPT0gbnVsbCkge1xuICAgICAgICAgIGlmIChlbGVtZW50IGluc3RhbmNlb2YgSFRNTFRleHRBcmVhRWxlbWVudCkgZWxlbWVudC52YWx1ZSA9IGVsZW1lbnQuZGVmYXVsdFZhbHVlO1xuICAgICAgICAgIGlmIChlbGVtZW50IGluc3RhbmNlb2YgSFRNTFNlbGVjdEVsZW1lbnQpIHtcbiAgICAgICAgICAgIGVsZW1lbnQuc2VsZWN0ZWRJbmRleCA9IC0xO1xuICAgICAgICAgICAgZm9yIChjb25zdCBvcHRpb24gb2YgQXJyYXkuZnJvbShlbGVtZW50Lm9wdGlvbnMpKSB7XG4gICAgICAgICAgICAgIGlmIChvcHRpb24uZGVmYXVsdFNlbGVjdGVkIHx8ICghZWxlbWVudC5tdWx0aXBsZSAmJiBlbGVtZW50LnNpemUgPD0gMSAmJlxuICAgICAgICAgICAgICAgICAgZWxlbWVudC5zZWxlY3RlZEluZGV4IDwgMCAmJiAhb3B0aW9uLmRpc2FibGVkICYmICFvcHRpb24uY2xvc2VzdChcIm9wdGdyb3VwW2Rpc2FibGVkXVwiKSkpIHtcbiAgICAgICAgICAgICAgICBvcHRpb24uc2VsZWN0ZWQgPSB0cnVlO1xuICAgICAgICAgICAgICB9XG4gICAgICAgICAgICB9XG4gICAgICAgICAgfVxuICAgICAgICB9XG4gICAgICB9XG4gICAgfVxuICAgIGZvciAoY29uc3QgW2tleSwgbmV4dF0gb2YgT2JqZWN0LmVudHJpZXMoYXR0cnMpKSB7XG4gICAgICBpZiAoL15vbi9pLnRlc3Qoa2V5KSkgY29udGludWU7XG4gICAgICBpZiAoIWJhc2VzLmhhcyhrZXkpKSBiYXNlcy5zZXQoa2V5LCBnZXRBdHRyaWJ1dGUuY2FsbChlbGVtZW50LCBrZXkpKTtcbiAgICAgIHdyaXRlKGtleSwgbmV4dCwgYmFzZXMuZ2V0KGtleSkpO1xuICAgIH1cbiAgfTtcbn1cbiIsImltcG9ydCB0eXBlIHsgQ29tcG9uZW50LCBDb21wb25lbnRDbGFzcywgQ29tcG9uZW50UmVnaXN0cnkgfSBmcm9tIFwiLi9jb21wb25lbnRcIjtcbmltcG9ydCB7IFRlbXBsYXRlUGFyc2VyIH0gZnJvbSBcIi4vdGVtcGxhdGUtcGFyc2VyXCI7XG5cbnR5cGUgRW50cnkgPSBDb21wb25lbnRSZWdpc3RyeVtzdHJpbmddO1xudHlwZSBIb3N0ID0ge1xuICBvd25lcjogb2JqZWN0O1xuICBtb3VudDogKGNsczogQ29tcG9uZW50Q2xhc3MpID0+IHZvaWQ7XG4gIHJlcG9ydDogKGVycm9yOiB1bmtub3duLCBzaWxlbnQ/OiBib29sZWFuKSA9PiB2b2lkO1xufTtcbnR5cGUgQXR0ZW1wdCA9IFNldDxIb3N0PjtcbmNvbnN0IHBlbmRpbmcgPSBuZXcgV2Vha01hcDxFbnRyeSwgQXR0ZW1wdD4oKTtcblxuLy8gQSBoYW5kbGVyIGNhbiByZXdyaXRlIHRoZSBzYW1lIGxpc3QgYWZ0ZXIgZXZlcnkgcmVqZWN0aW9uLiBDb3VudCBhdHRlbXB0c1xuLy8gcmF0aGVyIHRoYW4gaG9zdHMsIGlzb2xhdGluZyBkaWZmZXJlbnQgYXBwcyBhbmQgZGlmZmVyZW50IGltcG9ydHMuIFN0b3Bcbi8vIGZlZWRpbmcgYSBsb29wIGZvciB0aGlzIHR1cm4gYnV0IGtlZXAgZWFjaCByb3cgZWxpZ2libGUgZm9yIGEgbGF0ZXIgcmV0cnkuXG5jb25zdCBmYWlsdXJlcyA9IG5ldyBXZWFrTWFwPEVudHJ5LCBXZWFrTWFwPG9iamVjdCwgU2V0PEF0dGVtcHQ+Pj4oKTtcbmZ1bmN0aW9uIHJlcGVhdGVkKGVudHJ5OiBFbnRyeSwgb3duZXI6IG9iamVjdCwgYXR0ZW1wdDogQXR0ZW1wdCkge1xuICBsZXQgYXBwcyA9IGZhaWx1cmVzLmdldChlbnRyeSk7XG4gIGlmICghYXBwcykge1xuICAgIGZhaWx1cmVzLnNldChlbnRyeSwgYXBwcyA9IG5ldyBXZWFrTWFwKCkpO1xuICAgIHNldFRpbWVvdXQoKCkgPT4gZmFpbHVyZXMuZGVsZXRlKGVudHJ5KSk7XG4gIH1cbiAgbGV0IGF0dGVtcHRzID0gYXBwcy5nZXQob3duZXIpO1xuICBpZiAoIWF0dGVtcHRzKSBhcHBzLnNldChvd25lciwgYXR0ZW1wdHMgPSBuZXcgU2V0KCkpO1xuICByZXR1cm4gYXR0ZW1wdHMuYWRkKGF0dGVtcHQpLnNpemUgPiAxMDA7XG59XG5cbi8vIEEgcGVuZGluZyBpbXBvcnQgYmVsb25ncyB0byB0aGUgcmVnaXN0cnkgZW50cnkuIERldGFjaGVkIGhvc3RzIHVuc3Vic2NyaWJlXG4vLyBpbW1lZGlhdGVseSwgZXZlbiB3aGVuIHRoZSBsb2FkZXIgbmV2ZXIgc2V0dGxlcy5cbmFzeW5jIGZ1bmN0aW9uIGxvYWQoZW50cnk6IEVudHJ5LCBob3N0czogQXR0ZW1wdCkge1xuICBsZXQgY2xzOiBDb21wb25lbnRDbGFzcywgZmFpbHVyZTogdW5rbm93bjtcbiAgdHJ5IHtcbiAgICBjb25zdCBsb2FkZWQgPSBhd2FpdCAoZW50cnkuY29tcG9uZW50IGFzICgpID0+IFByb21pc2U8Q29tcG9uZW50Q2xhc3M+KSgpO1xuICAgIGVudHJ5Lm5vZGVzID0gbmV3IFRlbXBsYXRlUGFyc2VyKCkucGFyc2UoKGxvYWRlZCBhcyB0eXBlb2YgQ29tcG9uZW50KS50ZW1wbGF0ZSA/PyBcIlwiKTtcbiAgICBlbnRyeS5jb21wb25lbnQgPSBsb2FkZWQ7XG4gICAgZGVsZXRlIGVudHJ5Lmxhenk7XG4gICAgY2xzID0gbG9hZGVkO1xuICB9IGNhdGNoIChlcnJvcikge1xuICAgIC8vIEEgc3luY2hyb25vdXMgdGhyb3cgbXVzdCBzdGlsbCBsZXQgdGhlIHBhcmVudCBmaW5pc2ggbW91bnRpbmcgZmlyc3QuXG4gICAgYXdhaXQgUHJvbWlzZS5yZXNvbHZlKCk7XG4gICAgZmFpbHVyZSA9IGVycm9yO1xuICB9XG4gIC8vIEEgaGFuZGxlciBjYW4gbm93IHN0YXJ0IGEgbmV3IGF0dGVtcHQgd2l0aCBhIGZyZXNoIHNldCBvZiBob3N0cy5cbiAgcGVuZGluZy5kZWxldGUoZW50cnkpO1xuICBmb3IgKGNvbnN0IGhvc3Qgb2YgaG9zdHMpIHtcbiAgICBpZiAoIWNscykgaG9zdC5yZXBvcnQoZmFpbHVyZSwgcmVwZWF0ZWQoZW50cnksIGhvc3Qub3duZXIsIGhvc3RzKSk7XG4gICAgZWxzZSB7XG4gICAgICB0cnkgeyBob3N0Lm1vdW50KGNscyk7IH0gY2F0Y2ggKGVycm9yKSB7IGhvc3QucmVwb3J0KGVycm9yKTsgfVxuICAgIH1cbiAgfVxuICBob3N0cy5jbGVhcigpO1xufVxuXG5leHBvcnQgZnVuY3Rpb24gc3Vic2NyaWJlKGVudHJ5OiBFbnRyeSwgaG9zdDogSG9zdCkge1xuICBsZXQgaG9zdHMgPSBwZW5kaW5nLmdldChlbnRyeSk7XG4gIGlmIChob3N0cykgaG9zdHMuYWRkKGhvc3QpO1xuICBlbHNlIHtcbiAgICBob3N0cyA9IG5ldyBTZXQoW2hvc3RdKTtcbiAgICBwZW5kaW5nLnNldChlbnRyeSwgaG9zdHMpO1xuICAgIHZvaWQgbG9hZChlbnRyeSwgaG9zdHMpO1xuICB9XG4gIC8vIERvIG5vdCBjbG9zZSBvdmVyIHRoZSBmaXJzdCBob3N0IGluIGEgcGVuZGluZyBhc3luYyBsb2FkZXIgZnJhbWUuXG4gIHJldHVybiBob3N0cy5kZWxldGUuYmluZChob3N0cywgaG9zdCk7XG59XG4iLCIvLyBTdHJ1Y3R1cmFsIGRpcmVjdGl2ZXMgcmVuZGVyIGludG8gYSByYW5nZSBiZXR3ZWVuIGNvbW1lbnRzLCB3aGlsZVxuLy8gb3JkaW5hcnkgY2hpbGRyZW4gcmVuZGVyIGludG8gYSBET00gbm9kZS5cbmV4cG9ydCB0eXBlIFJlbmRlclBhcmVudCA9IE5vZGUgfCBCb3VuZGFyeTtcblxuZXhwb3J0IGNsYXNzIEJvdW5kYXJ5IHtcbiAgcmVhZG9ubHkgc3RhcnQ6IENvbW1lbnQ7XG4gIGRpc3Bvc2VkID0gZmFsc2U7XG4gIHJlYWRvbmx5IGVuZDogQ29tbWVudDtcblxuICBjb25zdHJ1Y3RvcihwYXJlbnQ6IFJlbmRlclBhcmVudCwgbGFiZWw6IHN0cmluZyA9IFwiYm91bmRhcnlcIikge1xuICAgIHRoaXMuc3RhcnQgPSBkb2N1bWVudC5jcmVhdGVDb21tZW50KGAke2xhYmVsfS1zdGFydGApO1xuICAgIHRoaXMuZW5kID0gZG9jdW1lbnQuY3JlYXRlQ29tbWVudChgJHtsYWJlbH0tZW5kYCk7XG4gICAgaWYgKHBhcmVudCBpbnN0YW5jZW9mIEJvdW5kYXJ5KSB7XG4gICAgICBwYXJlbnQuaW5zZXJ0KHRoaXMuc3RhcnQpO1xuICAgICAgcGFyZW50Lmluc2VydCh0aGlzLmVuZCk7XG4gICAgfSBlbHNlIHtcbiAgICAgIHBhcmVudC5hcHBlbmRDaGlsZCh0aGlzLnN0YXJ0KTtcbiAgICAgIHBhcmVudC5hcHBlbmRDaGlsZCh0aGlzLmVuZCk7XG4gICAgfVxuICB9XG5cbiAgcHVibGljIGNsZWFyKCk6IHZvaWQge1xuICAgIGxldCBjdXJyZW50ID0gdGhpcy5zdGFydC5uZXh0U2libGluZztcbiAgICB3aGlsZSAoY3VycmVudCAmJiBjdXJyZW50ICE9PSB0aGlzLmVuZCkge1xuICAgICAgY29uc3QgdG9SZW1vdmUgPSBjdXJyZW50O1xuICAgICAgY3VycmVudCA9IGN1cnJlbnQubmV4dFNpYmxpbmc7XG4gICAgICB0b1JlbW92ZS5wYXJlbnROb2RlPy5yZW1vdmVDaGlsZCh0b1JlbW92ZSk7XG4gICAgfVxuICB9XG5cbiAgcHVibGljIGluc2VydChub2RlOiBOb2RlKTogdm9pZCB7XG4gICAgdGhpcy5lbmQucGFyZW50Tm9kZT8uaW5zZXJ0QmVmb3JlKG5vZGUsIHRoaXMuZW5kKTtcbiAgfVxuXG4gIHB1YmxpYyBub2RlcygpOiBOb2RlW10ge1xuICAgIGNvbnN0IHJlc3VsdDogTm9kZVtdID0gW107XG4gICAgbGV0IGN1cnJlbnQgPSB0aGlzLnN0YXJ0Lm5leHRTaWJsaW5nO1xuICAgIHdoaWxlIChjdXJyZW50ICYmIGN1cnJlbnQgIT09IHRoaXMuZW5kKSB7XG4gICAgICByZXN1bHQucHVzaChjdXJyZW50KTtcbiAgICAgIGN1cnJlbnQgPSBjdXJyZW50Lm5leHRTaWJsaW5nO1xuICAgIH1cbiAgICByZXR1cm4gcmVzdWx0O1xuICB9XG5cbiAgcHVibGljIGdldCBwYXJlbnQoKTogTm9kZSB8IG51bGwge1xuICAgIHJldHVybiB0aGlzLnN0YXJ0LnBhcmVudE5vZGU7XG4gIH1cbn1cbiIsImltcG9ydCB7IHN5bmNNb3VudCB9IGZyb20gXCIuL3NjaGVkdWxlclwiO1xuaW1wb3J0IHsgQm91bmRhcnkgfSBmcm9tIFwiLi9ib3VuZGFyeVwiO1xuaW1wb3J0IHsgY2xlYXJCb3VuZGFyeSwgcmVtb3ZlTm9kZSwgcmVmcmVzaE5vZGUsIHJlZnJlc2hDaGlsZHJlbiB9IGZyb20gXCIuL2RvbS1saWZlY3ljbGVcIjtcbmltcG9ydCB0eXBlIHsgU2NvcGUgfSBmcm9tIFwiLi9zY29wZVwiO1xuXG4vLyBUaGUgbmVhcmVzdCByZXVzYWJsZSByb3cgb3IgY29uZGl0aW9uYWwgb3ducyByZXRyaWVzIG9mIGxhenkgZGVzY2VuZGFudHMuXG5leHBvcnQgdHlwZSBSZXVzZU93bmVyID0geyBzY29wZTogU2NvcGU7IGZhaWxlZD86IGJvb2xlYW4gfTtcbmV4cG9ydCB0eXBlIFJvdyA9IFJldXNlT3duZXIgJiB7IGNvbnRlbnQ6IE5vZGUgfCBCb3VuZGFyeSB9O1xuXG4vLyBOYXRpdmUgbW92ZXMgcHJlc2VydmUgbGl2ZSBpbnB1dCBmb2N1cyBhbmQgaWZyYW1lIHN0YXRlIG9uIHJlb3JkZXIuXG5mdW5jdGlvbiBtb3ZlKHBhcmVudDogTm9kZSwgbm9kZTogTm9kZSwgYmVmb3JlOiBOb2RlKSB7XG4gIGlmIChub2RlLnBhcmVudE5vZGUgPT09IHBhcmVudCAmJiBcIm1vdmVCZWZvcmVcIiBpbiBwYXJlbnQgJiYgdHlwZW9mIHBhcmVudC5tb3ZlQmVmb3JlID09PSBcImZ1bmN0aW9uXCIpIHtcbiAgICBwYXJlbnQubW92ZUJlZm9yZShub2RlLCBiZWZvcmUpO1xuICB9IGVsc2UgcGFyZW50Lmluc2VydEJlZm9yZShub2RlLCBiZWZvcmUpO1xufVxuXG5mdW5jdGlvbiByZW1vdmUoY29udGVudDogUm93W1wiY29udGVudFwiXSkge1xuICBpZiAoY29udGVudCBpbnN0YW5jZW9mIEJvdW5kYXJ5KSB7XG4gICAgY2xlYXJCb3VuZGFyeShjb250ZW50KTtcbiAgICBjb250ZW50LnN0YXJ0LnJlbW92ZSgpO1xuICAgIGNvbnRlbnQuZW5kLnJlbW92ZSgpO1xuICB9IGVsc2UgcmVtb3ZlTm9kZShjb250ZW50KTtcbn1cblxuLy8gQSBub3JtYWwgcm93IG93bnMgb25lIG5vZGUuIFdyYXBwZXJsZXNzIHJvd3Mgb3duIGEgcmFuZ2UsIGluY2x1ZGluZyBhbnlcbi8vIG1hcmtlcnMgYWRkZWQgYnkgbmVzdGVkIHN0cnVjdHVyYWwgZGlyZWN0aXZlcyBhZnRlciB0aGUgaW5pdGlhbCByZW5kZXIuXG5leHBvcnQgZnVuY3Rpb24gcmVjb25jaWxlKFxuICBib3VuZGFyeTogQm91bmRhcnksXG4gIG1vdW50ZWQ6IE1hcDx1bmtub3duLCBSb3c+LFxuICBwZW5kaW5nOiBNYXA8dW5rbm93biwgU2NvcGU+LFxuICBncm91cGVkOiBib29sZWFuLFxuICByZW5kZXI6IChzY29wZTogU2NvcGUsIHBhcmVudDogQm91bmRhcnksIHJvdzogUm93KSA9PiBOb2RlXG4pIHtcbiAgZm9yIChjb25zdCBba2V5LCByb3ddIG9mIG1vdW50ZWQpIHtcbiAgICBpZiAoYm91bmRhcnkuZGlzcG9zZWQpIHJldHVybjtcbiAgICAvLyBBIHJlamVjdGVkIGxhenkgbW91bnQgY2FuIHJlbW92ZSBhIGhvc3QgYmV0d2VlbiBsaXN0IHVwZGF0ZXMuXG4gICAgaWYgKHJvdy5mYWlsZWQgfHwgIXBlbmRpbmcuaGFzKGtleSkgfHwgKCEocm93LmNvbnRlbnQgaW5zdGFuY2VvZiBCb3VuZGFyeSkgJiYgIXJvdy5jb250ZW50LnBhcmVudE5vZGUpKSB7XG4gICAgICBtb3VudGVkLmRlbGV0ZShrZXkpO1xuICAgICAgcmVtb3ZlKHJvdy5jb250ZW50KTtcbiAgICB9XG4gIH1cblxuICBsZXQgZmFpbHVyZTogeyBlcnJvcjogdW5rbm93biB9IHwgdW5kZWZpbmVkO1xuICBsZXQgY3Vyc29yOiBOb2RlID0gYm91bmRhcnkuc3RhcnQ7XG4gIGZvciAoY29uc3QgW2tleSwgc2NvcGVdIG9mIHBlbmRpbmcpIHtcbiAgICBpZiAoYm91bmRhcnkuZGlzcG9zZWQpIHJldHVybjtcbiAgICBsZXQgcm93ID0gbW91bnRlZC5nZXQoa2V5KTtcbiAgICBpZiAocm93KSB7XG4gICAgICBPYmplY3QuYXNzaWduKHJvdy5zY29wZS52YWx1ZXMsIHNjb3BlLnZhbHVlcyk7XG4gICAgICBjb25zdCBjb250ZW50ID0gcm93LmNvbnRlbnQ7XG4gICAgICBpZiAoY29udGVudCBpbnN0YW5jZW9mIEJvdW5kYXJ5KSByZWZyZXNoQ2hpbGRyZW4oY29udGVudC5zdGFydC5uZXh0U2libGluZywgY29udGVudC5lbmQpO1xuICAgICAgZWxzZSByZWZyZXNoTm9kZShjb250ZW50KTtcbiAgICB9IGVsc2Uge1xuICAgICAgY29uc3QgZ3JvdXAgPSBncm91cGVkICYmIG5ldyBCb3VuZGFyeShib3VuZGFyeSwgXCJyb3dcIik7XG4gICAgICB0cnkge1xuICAgICAgICBjb25zdCB0YXJnZXQgPSBncm91cCB8fCBib3VuZGFyeTtcbiAgICAgICAgcm93ID0geyBzY29wZTogc2NvcGUsIGNvbnRlbnQ6IHRhcmdldCB9O1xuICAgICAgICBjb25zdCBub2RlID0gcmVuZGVyKHNjb3BlLCB0YXJnZXQsIHJvdyk7XG4gICAgICAgIGlmICghZ3JvdXApIHJvdy5jb250ZW50ID0gbm9kZTtcbiAgICAgICAgbW91bnRlZC5zZXQoa2V5LCByb3cpO1xuICAgICAgfSBjYXRjaCAoZXJyb3IpIHtcbiAgICAgICAgaWYgKGdyb3VwKSByZW1vdmUoZ3JvdXApO1xuICAgICAgICBpZiAoc3luY01vdW50KSB0aHJvdyBlcnJvcjtcbiAgICAgICAgLy8gQSBmYWlsZWQgcmV0cnkgbXVzdCBub3Qgc3RyYW5kIGxhdGVyIHJvd3Mgd2l0aCBzdGFsZSBzY29wZXMuXG4gICAgICAgIGZhaWx1cmUgPz89IHsgZXJyb3I6IGVycm9yIH07XG4gICAgICAgIGNvbnRpbnVlO1xuICAgICAgfVxuICAgIH1cbiAgICBpZiAoYm91bmRhcnkuZGlzcG9zZWQpIHJldHVybjtcblxuICAgIGNvbnN0IGNvbnRlbnQgPSByb3cuY29udGVudDtcbiAgICBjb25zdCBiZWZvcmUgPSBjdXJzb3IubmV4dFNpYmxpbmc7XG4gICAgaWYgKGNvbnRlbnQgaW5zdGFuY2VvZiBCb3VuZGFyeSkge1xuICAgICAgaWYgKGJlZm9yZSAhPT0gY29udGVudC5zdGFydCkge1xuICAgICAgICBmb3IgKGNvbnN0IG5vZGUgb2YgW2NvbnRlbnQuc3RhcnQsIC4uLmNvbnRlbnQubm9kZXMoKSwgY29udGVudC5lbmRdKSB7XG4gICAgICAgICAgaWYgKGJvdW5kYXJ5LmRpc3Bvc2VkKSByZXR1cm47XG4gICAgICAgICAgbW92ZShib3VuZGFyeS5wYXJlbnQsIG5vZGUsIGJlZm9yZSk7XG4gICAgICAgIH1cbiAgICAgIH1cbiAgICAgIGN1cnNvciA9IGNvbnRlbnQuZW5kO1xuICAgIH0gZWxzZSB7XG4gICAgICBpZiAoYmVmb3JlICE9PSBjb250ZW50KSBtb3ZlKGJvdW5kYXJ5LnBhcmVudCwgY29udGVudCwgYmVmb3JlKTtcbiAgICAgIGN1cnNvciA9IGNvbnRlbnQ7XG4gICAgfVxuICB9XG4gIGlmIChmYWlsdXJlKSB0aHJvdyBmYWlsdXJlLmVycm9yO1xufVxuIiwiaW1wb3J0IHR5cGUgeyBBdHRyaWJ1dGUsIEVsZW1lbnQsIEtOb2RlIH0gZnJvbSBcIi4vdHlwZXMvbm9kZXNcIjtcbmltcG9ydCB0eXBlIHsgU2NvcGUgfSBmcm9tIFwiLi9zY29wZVwiO1xuXG5jbGFzcyBCaW5kaW5ncyB7XG4gIHByaXZhdGUgc291cmNlOiBBdHRyaWJ1dGVbXTtcbiAgcHJpdmF0ZSBuYW1lczogc3RyaW5nW107XG5cbiAgY29uc3RydWN0b3IocHJpdmF0ZSB0YWc6IHN0cmluZywgYXR0cmlidXRlczogQXR0cmlidXRlW10pIHtcbiAgICB0aGlzLnNvdXJjZSA9IGF0dHJpYnV0ZXMuc2xpY2UoKTtcbiAgICB0aGlzLm5hbWVzID0gYXR0cmlidXRlcy5tYXAoYXR0ciA9PiBhdHRyLm5hbWUpO1xuICB9XG5cbiAgLy8gVGVtcGxhdGVQYXJzZXIgZXhwb3NlcyBtdXRhYmxlIG5vZGVzLiBWYWx1ZXMgY2FuIGNoYW5nZSBpbiBwbGFjZSwgYnV0XG4gIC8vIGNoYW5naW5nIGEgZGlyZWN0aXZlIG5hbWUgb3IgcmVwbGFjaW5nIGFuIGF0dHJpYnV0ZSBuZWVkcyBhIG5ldyBwbGFuLlxuICBtYXRjaGVzKG5vZGU6IEVsZW1lbnQpIHtcbiAgICBpZiAobm9kZS5uYW1lICE9PSB0aGlzLnRhZyB8fCB0aGlzLnNvdXJjZS5sZW5ndGggIT09IG5vZGUuYXR0cmlidXRlcy5sZW5ndGgpIHJldHVybiBmYWxzZTtcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IHRoaXMuc291cmNlLmxlbmd0aDsgaSsrKSB7XG4gICAgICBpZiAodGhpcy5zb3VyY2VbaV0gIT09IG5vZGUuYXR0cmlidXRlc1tpXSB8fCB0aGlzLm5hbWVzW2ldICE9PSB0aGlzLnNvdXJjZVtpXS5uYW1lKSByZXR1cm4gZmFsc2U7XG4gICAgfVxuICAgIHJldHVybiB0cnVlO1xuICB9XG5cbiAgcGxhaW46IEF0dHJpYnV0ZVtdID0gW107XG4gIHNob3J0aGFuZDogQXR0cmlidXRlW10gPSBbXTtcbiAgZXZlbnRzOiBBdHRyaWJ1dGVbXSA9IFtdO1xuICBhcmdzOiBBdHRyaWJ1dGVbXSA9IFtdO1xuICBkaXJlY3RpdmVzOiBSZWNvcmQ8c3RyaW5nLCBBdHRyaWJ1dGU+ID0gT2JqZWN0LmNyZWF0ZShudWxsKTtcbn1cblxuY29uc3QgZW1wdHkgPSBuZXcgQmluZGluZ3MoXCJcIiwgW10pO1xuY29uc3QgY2FjaGUgPSBuZXcgV2Vha01hcDxFbGVtZW50LCBCaW5kaW5ncz4oKTtcbmNvbnN0IHJlc2VydmVkID0gbmV3IFNldChbXCJAaWZcIiwgXCJAZWxzZWlmXCIsIFwiQGVsc2VcIiwgXCJAZWFjaFwiLCBcIkBsZXRcIiwgXCJAa2V5XCIsIFwiQHJlZlwiLCBcIkBiaW5kXCIsIFwiQHNsb3RcIl0pO1xuXG4vLyBUZW1wbGF0ZSBub2RlcyBhcmUgc2hhcmVkIGFjcm9zcyByb3dzIGFuZCBpbnN0YW5jZXMuIE9ubHkgY2xhc3NpZnkgc3ludGF4XG4vLyBoZXJlLiBTY29wZXMsIGV4cHJlc3Npb24gcmVzdWx0cyBhbmQgZGlzcG9zZXJzIGJlbG9uZyB0byBpbmRpdmlkdWFsIG1vdW50cy5cbmV4cG9ydCBmdW5jdGlvbiBiaW5kaW5ncyhub2RlOiBFbGVtZW50KSB7XG4gIGlmICghbm9kZS5hdHRyaWJ1dGVzLmxlbmd0aCkgcmV0dXJuIGVtcHR5O1xuICBsZXQgcmVzdWx0ID0gY2FjaGUuZ2V0KG5vZGUpO1xuICBpZiAocmVzdWx0Py5tYXRjaGVzKG5vZGUpKSByZXR1cm4gcmVzdWx0O1xuICByZXN1bHQgPSBuZXcgQmluZGluZ3Mobm9kZS5uYW1lLCBub2RlLmF0dHJpYnV0ZXMgYXMgQXR0cmlidXRlW10pO1xuICBmb3IgKGNvbnN0IGF0dHIgb2Ygbm9kZS5hdHRyaWJ1dGVzIGFzIEF0dHJpYnV0ZVtdKSB7XG4gICAgY29uc3QgbmFtZSA9IGF0dHIubmFtZTtcbiAgICBpZiAoIW5hbWUuc3RhcnRzV2l0aChcIkBcIikpIHJlc3VsdC5wbGFpbi5wdXNoKGF0dHIpO1xuICAgIGVsc2UgaWYgKG5hbWUuc3RhcnRzV2l0aChcIkBvbjpcIikpIHJlc3VsdC5ldmVudHMucHVzaChhdHRyKTtcbiAgICBlbHNlIGlmIChuYW1lLnN0YXJ0c1dpdGgoXCJAOlwiKSkgcmVzdWx0LmFyZ3MucHVzaChhdHRyKTtcbiAgICBlbHNlIGlmIChyZXNlcnZlZC5oYXMobmFtZSkgfHwgKG5vZGUubmFtZSA9PT0gXCJzbG90XCIgJiYgbmFtZSA9PT0gXCJAbmFtZVwiKSkge1xuICAgICAgcmVzdWx0LmRpcmVjdGl2ZXNbbmFtZV0gPz89IGF0dHI7XG4gICAgfSBlbHNlIHJlc3VsdC5zaG9ydGhhbmQucHVzaChhdHRyKTtcbiAgfVxuICBjYWNoZS5zZXQobm9kZSwgcmVzdWx0KTtcbiAgcmV0dXJuIHJlc3VsdDtcbn1cblxudHlwZSBTbG90ID0gS05vZGVbXSAmIHsgc2NvcGU6IFNjb3BlIH07XG5cbmV4cG9ydCBmdW5jdGlvbiBjYXB0dXJlU2xvdHMoY2hpbGRyZW46IEtOb2RlW10sIHNjb3BlOiBTY29wZSkge1xuICBjb25zdCBzbG90czogUmVjb3JkPHN0cmluZywgU2xvdD4gPSBPYmplY3QuY3JlYXRlKG51bGwpO1xuICBjb25zdCBzbG90ID0gKCkgPT4gT2JqZWN0LmFzc2lnbihbXSBhcyBLTm9kZVtdLCB7IHNjb3BlOiBzY29wZSB9KTtcbiAgc2xvdHMuZGVmYXVsdCA9IHNsb3QoKTtcbiAgZm9yIChjb25zdCBjaGlsZCBvZiBjaGlsZHJlbikge1xuICAgIGNvbnN0IGF0dHIgPSBjaGlsZC50eXBlID09PSBcImVsZW1lbnRcIiAmJiBiaW5kaW5ncyhjaGlsZCBhcyBFbGVtZW50KS5kaXJlY3RpdmVzW1wiQHNsb3RcIl07XG4gICAgY29uc3QgbmFtZSA9IGF0dHIgPyBhdHRyLnZhbHVlIDogXCJkZWZhdWx0XCI7XG4gICAgKHNsb3RzW25hbWVdID8/PSBzbG90KCkpLnB1c2goY2hpbGQpO1xuICB9XG4gIHJldHVybiBzbG90cztcbn1cbiIsImltcG9ydCB7IGJpbmRpbmdFcnJvciwgZWxlbWVudEVycm9yIH0gZnJvbSBcIi4vZGlhZ25vc3RpY3NcIjtcbmltcG9ydCB7IHR5cGUgQm91bmROb2RlLCB0cmFja0VmZmVjdCwgdHJhY2tCb3VuZGFyeSwgY2xlYXJCb3VuZGFyeSwgcmVmcmVzaENoaWxkcmVuLCBkZXN0cm95SW5zdGFuY2UsIGRlc3Ryb3lOb2RlLCByZW1vdmVOb2RlIH0gZnJvbSBcIi4vZG9tLWxpZmVjeWNsZVwiO1xuaW1wb3J0IHsgYmluZGluZ0ZhaWxlZCwga2V5ZWRBcmdzLCB0eXBlIENvbXBvbmVudCwgdHlwZSBDb21wb25lbnRDbGFzcywgdHlwZSBDb21wb25lbnRSZWdpc3RyeSB9IGZyb20gXCIuL2NvbXBvbmVudFwiO1xuaW1wb3J0IHsgVGVtcGxhdGVJbnRlcnByZXRlciB9IGZyb20gXCIuL2ludGVycHJldGVyXCI7XG5pbXBvcnQgeyBSb3V0ZXIsIFJvdXRlQ29uZmlnLCB0ZW1wbGF0ZVJvdXRlcyB9IGZyb20gXCIuL3JvdXRlclwiO1xuaW1wb3J0IHsgU2NvcGUsIENhbGxiYWNrU2NvcGUsIExvY2FsU2NvcGUgfSBmcm9tIFwiLi9zY29wZVwiO1xuaW1wb3J0IHsgYmluZEV2ZW50IH0gZnJvbSBcIi4vZXZlbnRzXCI7XG5pbXBvcnQgeyBhdHRyaWJ1dGVXcml0ZXIgfSBmcm9tIFwiLi9hdHRyaWJ1dGVzXCI7XG5pbXBvcnQgeyBiaW5kQ29udHJvbCwgY2xvc2VzdCwgb3B0aW9uc0NoYW5nZWQsIHN5bmNDb250cm9sIH0gZnJvbSBcIi4vY29udHJvbHNcIjtcbmltcG9ydCB7IGVmZmVjdCwgdW50cmFja2VkIH0gZnJvbSBcIi4vc2lnbmFsXCI7XG5pbXBvcnQgeyBzdWJzY3JpYmUgfSBmcm9tIFwiLi9sYXp5XCI7XG5pbXBvcnQgeyByZWNvbmNpbGUsIHR5cGUgUmV1c2VPd25lciwgdHlwZSBSb3cgfSBmcm9tIFwiLi9rZXllZFwiO1xuaW1wb3J0IHsgQm91bmRhcnksIHR5cGUgUmVuZGVyUGFyZW50IH0gZnJvbSBcIi4vYm91bmRhcnlcIjtcbmltcG9ydCB7IGJpbmRpbmdzLCBjYXB0dXJlU2xvdHMgfSBmcm9tIFwiLi90ZW1wbGF0ZS1iaW5kaW5nc1wiO1xuaW1wb3J0IHsgVGVtcGxhdGVQYXJzZXIgfSBmcm9tIFwiLi90ZW1wbGF0ZS1wYXJzZXJcIjtcbmltcG9ydCB7IHF1ZXVlVXBkYXRlLCBpbk1vdW50LCBzeW5jTW91bnQsIGlzVXBkYXRpbmcgfSBmcm9tIFwiLi9zY2hlZHVsZXJcIjtcbmltcG9ydCAqIGFzIEtFcnJvckNvZGUgZnJvbSBcIi4vdHlwZXMvY29kZXNcIjtcbmltcG9ydCB7IEthc3BlckVycm9yLCBLRXJyb3JDb2RlVHlwZSB9IGZyb20gXCIuL3R5cGVzL2Vycm9yXCI7XG5pbXBvcnQgeyBvYnNlcnZlUmVzdWx0LCBoYW5kbGVFcnJvciwgdHlwZSBFcnJvckhhbmRsZXJGbiB9IGZyb20gXCIuL2Vycm9yLWhhbmRsZXJcIjtcbmltcG9ydCAqIGFzIEtOb2RlIGZyb20gXCIuL3R5cGVzL25vZGVzXCI7XG5cbi8vIERpZmZlcmVudCBhcHBzIGNhbiBzeW5jaHJvbm91c2x5IGNsYWltIHRoZSBzYW1lIHJvb3QgZHVyaW5nIGNvbnN0cnVjdGlvblxuLy8gb3IgdGVhcmRvd24uIE9ubHkgdGhlIGxhdGVzdCBtb3VudCBtYXkgcmVwbGFjZSBpdHMgY2hpbGRyZW4uXG5jb25zdCBtb3VudHMgPSBuZXcgV2Vha01hcDxSZW5kZXJQYXJlbnQsIG9iamVjdD4oKTtcblxuZnVuY3Rpb24gY2xhaW0oY29udGFpbmVyOiBCb3VuZE5vZGUpIHtcbiAgaWYgKGNvbnRhaW5lci4ka2FzcGVyRWZmZWN0cyA9PT0gbnVsbCkgZGVsZXRlIGNvbnRhaW5lci4ka2FzcGVyRWZmZWN0cztcbiAgY29uc3QgdG9rZW4gPSB7fTtcbiAgbW91bnRzLnNldChjb250YWluZXIsIHRva2VuKTtcbiAgcmV0dXJuIHRva2VuO1xufVxuXG5mdW5jdGlvbiBkaXNwb3NlZChwYXJlbnQ/OiBCb3VuZE5vZGUgfCBCb3VuZGFyeSkge1xuICByZXR1cm4gcGFyZW50IGluc3RhbmNlb2YgQm91bmRhcnkgPyBwYXJlbnQuZGlzcG9zZWQgOiBwYXJlbnQ/LiRrYXNwZXJFZmZlY3RzID09PSBudWxsO1xufVxuXG5mdW5jdGlvbiBpbnNlcnQocGFyZW50OiBSZW5kZXJQYXJlbnQsIGNoaWxkOiBCb3VuZE5vZGUsIHRva2VuPzogb2JqZWN0KSB7XG4gIC8vIEEgYmluZGluZyBvciBjb21wb25lbnQgYXJndW1lbnQgY2FuIHJlcGxhY2UgaXRzIG93biBtb3VudCBiZWZvcmUgdGhlXG4gIC8vIG5ldyBjaGlsZCBoYXMgYmVlbiBpbnNlcnRlZCBhbmQgYmVjb21lIHZpc2libGUgdG8gbm9ybWFsIHRlYXJkb3duLlxuICBpZiAoZGlzcG9zZWQocGFyZW50KSB8fCAodG9rZW4gJiYgbW91bnRzLmdldChwYXJlbnQpICE9PSB0b2tlbikpIHtcbiAgICBkZXN0cm95Tm9kZShjaGlsZCk7XG4gICAgcmV0dXJuIGZhbHNlO1xuICB9XG4gIGlmIChwYXJlbnQgaW5zdGFuY2VvZiBCb3VuZGFyeSkgcGFyZW50Lmluc2VydChjaGlsZCk7XG4gIGVsc2UgcGFyZW50Py5hcHBlbmRDaGlsZChjaGlsZCk7XG4gIHJldHVybiBjaGlsZC4ka2FzcGVyRWZmZWN0cyAhPT0gbnVsbDtcbn1cblxudHlwZSBJZkVsc2VOb2RlID0gW0tOb2RlLkVsZW1lbnQ8UmVuZGVyUGFyZW50PiwgS05vZGUuQXR0cmlidXRlLCBLTm9kZS5BdHRyaWJ1dGU/XTtcbnR5cGUgQnJhbmNoID0gUmV1c2VPd25lciAmIHsgbWF0Y2g6IElmRWxzZU5vZGUgfTtcblxuZXhwb3J0IGNsYXNzIFRyYW5zcGlsZXIgaW1wbGVtZW50cyBLTm9kZS5LTm9kZVZpc2l0b3I8dm9pZCwgUmVuZGVyUGFyZW50PiB7XG4gIHByaXZhdGUgYnJhbmNoPzogUmV1c2VPd25lcjtcbiAgcHJpdmF0ZSB0ZW1wbGF0ZVBhcnNlciA9IG5ldyBUZW1wbGF0ZVBhcnNlcigpO1xuICBwcml2YXRlIGludGVycHJldGVyID0gbmV3IFRlbXBsYXRlSW50ZXJwcmV0ZXIoKTtcbiAgcHVibGljIHJlZ2lzdHJ5OiBDb21wb25lbnRSZWdpc3RyeSA9IHt9O1xuICBwdWJsaWMgbW9kZTogXCJkZXZlbG9wbWVudFwiIHwgXCJwcm9kdWN0aW9uXCIgPSBcImRldmVsb3BtZW50XCI7XG5cbiAgcmVhZG9ubHkgb25FcnJvcj86IEVycm9ySGFuZGxlckZuO1xuXG4gIGNvbnN0cnVjdG9yKG9wdGlvbnM/OiB7IHJlZ2lzdHJ5OiBDb21wb25lbnRSZWdpc3RyeTsgb25FcnJvcj86IEVycm9ySGFuZGxlckZuIH0pIHtcbiAgICB0aGlzLm9uRXJyb3IgPSBvcHRpb25zPy5vbkVycm9yO1xuICAgIHRoaXMucmVnaXN0cnlbXCJyb3V0ZXJcIl0gPSB7IGNvbXBvbmVudDogUm91dGVyIH07XG4gICAgaWYgKCFvcHRpb25zKSByZXR1cm47XG4gICAgaWYgKG9wdGlvbnMucmVnaXN0cnkpIHtcbiAgICAgIHRoaXMucmVnaXN0cnkgPSB7IC4uLnRoaXMucmVnaXN0cnksIC4uLm9wdGlvbnMucmVnaXN0cnkgfTtcbiAgICB9XG4gIH1cblxuICAvLyBBbGwgbW91bnQgcGF0aHMsIGluY2x1ZGluZyBkZXYgaG90IHJlcGxhY2VtZW50LCBlbnRlciBoZXJlLiBUaGUgbGV4aWNhbFxuICAvLyBwYXJlbnQgY2FuIGRpZmZlciBmcm9tIHRoZSBhY3RpdmUgc2NvcGUgd2hlbiBhIGxhenkgaW1wb3J0IHJlc29sdmVzLlxuICBwcml2YXRlIHJlbmRlckNvbXBvbmVudEluc3RhbmNlKFxuICAgIGluc3RhbmNlOiBDb21wb25lbnQgJiB7ICRzbG90cz86IFJlY29yZDxzdHJpbmcsIHVua25vd24+IH0sXG4gICAgbm9kZXM6IEtOb2RlLktOb2RlW10sXG4gICAgZWxlbWVudDogSFRNTEVsZW1lbnQsXG4gICAgcGFyZW50PzogU2NvcGUsXG4gICAgc2xvdHM/OiBSZWNvcmQ8c3RyaW5nLCB1bmtub3duPixcbiAgICBicmFuY2ggPSB0aGlzLmJyYW5jaFxuICApOiB2b2lkIHtcbiAgICBsZXQgcmVuZGVyaW5nID0gZmFsc2UsIHBlbmRpbmcgPSBmYWxzZTtcbiAgICBjb25zdCBjcmVhdGVkSW4gPSBwYXJlbnQgJiYgc3luY01vdW50O1xuICAgIGNvbnN0IHJlbmRlciA9IChpbml0aWFsOiBib29sZWFuKSA9PiB1bnRyYWNrZWQoKCkgPT4ge1xuICAgICAgY29uc3Qgc2lnbmFsID0gaW5zdGFuY2UuJGFib3J0Q29udHJvbGxlcj8uc2lnbmFsO1xuICAgICAgaWYgKHNpZ25hbD8uYWJvcnRlZCkgcmV0dXJuO1xuICAgICAgaWYgKHJlbmRlcmluZykge1xuICAgICAgICBwZW5kaW5nID0gdHJ1ZTtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuICAgICAgcmVuZGVyaW5nID0gdHJ1ZTtcbiAgICAgIGNvbnN0IHByZXZpb3VzID0gdGhpcy5pbnRlcnByZXRlci5zY29wZTtcbiAgICAgIGNvbnN0IGVuY2xvc2luZyA9IHRoaXMuYnJhbmNoO1xuICAgICAgdGhpcy5icmFuY2ggPSBicmFuY2g7XG4gICAgICB0cnkge1xuICAgICAgICBsZXQgcGFzcyA9IDA7XG4gICAgICAgIGRvIHtcbiAgICAgICAgICBpZiAocGFzcyA9PT0gMTAwKSB0aHJvdyBFcnJvcihcIlJlY3Vyc2l2ZSBjb21wb25lbnQgdXBkYXRlIGxpbWl0IGV4Y2VlZGVkXCIpO1xuICAgICAgICAgIGlmICghaW5pdGlhbCB8fCBwYXNzKSB7XG4gICAgICAgICAgICB0aGlzLmRlc3Ryb3koZWxlbWVudCk7XG4gICAgICAgICAgICBpZiAoc2lnbmFsPy5hYm9ydGVkKSByZXR1cm47XG4gICAgICAgICAgICBlbGVtZW50LnJlcGxhY2VDaGlsZHJlbigpO1xuICAgICAgICAgIH1cbiAgICAgICAgICAvLyBSZXF1ZXN0cyBmcm9tIG9uRGVzdHJveSBhcmUgc2F0aXNmaWVkIGJ5IHRoZSByZW5kZXIgYWJvdXQgdG8gcnVuLlxuICAgICAgICAgIHBlbmRpbmcgPSBmYWxzZTtcbiAgICAgICAgICBpZiAoc2xvdHMpIGluc3RhbmNlLiRzbG90cyA9IHNsb3RzO1xuICAgICAgICAgIGNvbnN0IHNjb3BlID0gdGhpcy5pbnRlcnByZXRlci5zY29wZSA9IG5ldyBTY29wZShwYXJlbnQsIGluc3RhbmNlKTtcbiAgICAgICAgICBzY29wZS5zZXQoXCIkaW5zdGFuY2VcIiwgaW5zdGFuY2UpO1xuICAgICAgICAgIC8vIEEgc2libGluZyBjYW4gcmVxdWVzdCByZW5kZXIoKSBkdXJpbmcgc2V0dXAuIFNoYXJlIGl0cyBtb3VudFxuICAgICAgICAgIC8vIG9ubHkgd2hpbGUgdGhhdCBvcmlnaW5hbCByZW5kZXIgaXMgc3RpbGwgaW4gcHJvZ3Jlc3MuXG4gICAgICAgICAgY29uc3QgbW91bnQgPSBjcmVhdGVkSW4gJiYgY3JlYXRlZEluID09PSBzeW5jTW91bnQgPyBjcmVhdGVkSW4gOiB1bmRlZmluZWQ7XG4gICAgICAgICAgaW5Nb3VudCgoKSA9PiB0aGlzLmNyZWF0ZVNpYmxpbmdzKG5vZGVzLCBlbGVtZW50KSwgbW91bnQpO1xuICAgICAgICAgIGlmIChpbml0aWFsICYmICFwYXNzICYmICFzaWduYWw/LmFib3J0ZWQpIG9ic2VydmVSZXN1bHQoaW5zdGFuY2Uub25Nb3VudD8uKCksIGluc3RhbmNlKTtcbiAgICAgICAgICBpZiAoIXBlbmRpbmcgJiYgIXNpZ25hbD8uYWJvcnRlZCAmJiAhaXNVcGRhdGluZyhpbnN0YW5jZSkpIG9ic2VydmVSZXN1bHQoaW5zdGFuY2Uub25SZW5kZXI/LigpLCBpbnN0YW5jZSk7XG4gICAgICAgICAgcGFzcysrO1xuICAgICAgICB9IHdoaWxlIChwZW5kaW5nICYmICFzaWduYWw/LmFib3J0ZWQpO1xuICAgICAgfSBjYXRjaCAoZXJyb3IpIHtcbiAgICAgICAgaWYgKChlbGVtZW50IGFzIEJvdW5kTm9kZSkuJGthc3Blckluc3RhbmNlID09PSBpbnN0YW5jZSkge1xuICAgICAgICAgIC8vIFRoZSBjYWxsZXIgb3ducyB0aGUgaG9zdC4gSG90IHJlcGxhY2VtZW50IGNhbiByZXVzZSBpdCBhZnRlclxuICAgICAgICAgIC8vIGEgZmFpbGVkIGVkaXQ7IG1hbnVhbCByZW5kZXIoKSBjYW4gcmV0cnkgd2l0aCB0aGUgc2FtZSBpbnN0YW5jZS5cbiAgICAgICAgICBpZiAoaW5pdGlhbCkgdGhpcy5kZXN0cm95SW5zdGFuY2UoZWxlbWVudCk7XG4gICAgICAgICAgdGhpcy5kZXN0cm95KGVsZW1lbnQpO1xuICAgICAgICAgIGVsZW1lbnQucmVwbGFjZUNoaWxkcmVuKCk7XG4gICAgICAgIH1cbiAgICAgICAgdGhyb3cgZXJyb3I7XG4gICAgICB9IGZpbmFsbHkge1xuICAgICAgICByZW5kZXJpbmcgPSBmYWxzZTtcbiAgICAgICAgdGhpcy5icmFuY2ggPSBlbmNsb3Npbmc7XG4gICAgICAgIHRoaXMuaW50ZXJwcmV0ZXIuc2NvcGUgPSBwcmV2aW91cztcbiAgICAgIH1cbiAgICB9KTtcbiAgICBpbnN0YW5jZS4kcmVuZGVyID0gKCkgPT4gcmVuZGVyKGZhbHNlKTtcbiAgICByZW5kZXIodHJ1ZSk7XG4gIH1cblxuICBwdWJsaWMgcmVzb2x2ZU5vZGVzKHRhZzogc3RyaW5nKTogS05vZGUuS05vZGVbXSB7XG4gICAgY29uc3QgZW50cnkgPSB0aGlzLnJlZ2lzdHJ5W3RhZ107XG4gICAgaWYgKGVudHJ5Lm5vZGVzICE9PSB1bmRlZmluZWQpIHJldHVybiBlbnRyeS5ub2RlcztcbiAgICBjb25zdCBzb3VyY2UgPSAoZW50cnkuY29tcG9uZW50IGFzIGFueSkudGVtcGxhdGU7XG4gICAgaWYgKCFzb3VyY2UpIHtcbiAgICAgIGVudHJ5Lm5vZGVzID0gW107XG4gICAgICByZXR1cm4gZW50cnkubm9kZXM7XG4gICAgfVxuICAgIGVudHJ5Lm5vZGVzID0gdGhpcy50ZW1wbGF0ZVBhcnNlci5wYXJzZShzb3VyY2UpO1xuICAgIHJldHVybiBlbnRyeS5ub2RlcztcbiAgfVxuXG4gIHByaXZhdGUgYmluZE1ldGhvZHMoZW50aXR5OiBhbnkpOiB2b2lkIHtcbiAgICBpZiAoIWVudGl0eSB8fCB0eXBlb2YgZW50aXR5ICE9PSBcIm9iamVjdFwiKSByZXR1cm47XG5cbiAgICBsZXQgcHJvdG8gPSBPYmplY3QuZ2V0UHJvdG90eXBlT2YoZW50aXR5KTtcbiAgICB3aGlsZSAocHJvdG8gJiYgcHJvdG8gIT09IE9iamVjdC5wcm90b3R5cGUpIHtcbiAgICAgIGZvciAoY29uc3Qga2V5IG9mIE9iamVjdC5nZXRPd25Qcm9wZXJ0eU5hbWVzKHByb3RvKSkge1xuICAgICAgICBpZiAoT2JqZWN0LmdldE93blByb3BlcnR5RGVzY3JpcHRvcihwcm90bywga2V5KT8uZ2V0KSBjb250aW51ZTtcbiAgICAgICAgaWYgKFxuICAgICAgICAgIHR5cGVvZiBlbnRpdHlba2V5XSA9PT0gXCJmdW5jdGlvblwiICYmXG4gICAgICAgICAga2V5ICE9PSBcImNvbnN0cnVjdG9yXCIgJiZcbiAgICAgICAgICAhT2JqZWN0LnByb3RvdHlwZS5oYXNPd25Qcm9wZXJ0eS5jYWxsKGVudGl0eSwga2V5KVxuICAgICAgICApIHtcbiAgICAgICAgICBlbnRpdHlba2V5XSA9IGVudGl0eVtrZXldLmJpbmQoZW50aXR5KTtcbiAgICAgICAgfVxuICAgICAgfVxuICAgICAgcHJvdG8gPSBPYmplY3QuZ2V0UHJvdG90eXBlT2YocHJvdG8pO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgc2NvcGVkRWZmZWN0KG5vZGU6IEtOb2RlLktOb2RlLCBmbjogKCkgPT4gdm9pZCk6ICgpID0+IHZvaWQge1xuICAgIHJldHVybiBlZmZlY3QodGhpcy5zY29wZWRSZWZyZXNoKGZuLCBub2RlKSk7XG4gIH1cblxuICAvLyBCb3RoIGRpcmVjdCBrZXllZCByZWZyZXNoZXMgYW5kIGVmZmVjdHMgcnVuIGluIHRoZWlyIGNhcHR1cmVkIHNjb3BlLlxuICAvLyBBIHN5bmNocm9ub3VzIGZhaWx1cmUgZHVyaW5nIGVmZmVjdCBzZXR1cCBtdXN0IHJvbGwgYmFjayB0aGUgbW91bnQuXG4gIHByaXZhdGUgc2NvcGVkUmVmcmVzaChmbjogKCkgPT4gdm9pZCwgbm9kZT86IEtOb2RlLktOb2RlKTogKCkgPT4gdm9pZCB7XG4gICAgY29uc3Qgc2NvcGUgPSB0aGlzLmludGVycHJldGVyLnNjb3BlO1xuICAgIGNvbnN0IG1vdW50ID0gc3luY01vdW50O1xuICAgIGNvbnN0IHJlZnJlc2ggPSAoKTogdm9pZCA9PiB7XG4gICAgICAvLyBBIGhvb2sgaW4gYW5vdGhlciBtb3VudCBtYXkgd3JpdGUgb25lIG9mIG91ciBzaWduYWxzLiBQcmVzZXJ2ZVxuICAgICAgLy8gdGhpcyBiaW5kaW5nJ3MgcXVldWVkIHVwZGF0ZSBvcmRlciBhbmQgaXRzIG93biBlcnJvciBoYW5kbGluZy5cbiAgICAgIGlmIChzeW5jTW91bnQgJiYgc3luY01vdW50ICE9PSBtb3VudCkgcmV0dXJuIGluTW91bnQocmVmcmVzaCwgbnVsbCk7XG4gICAgICBjb25zdCBwcmV2aW91cyA9IHRoaXMuaW50ZXJwcmV0ZXIuc2NvcGU7XG4gICAgICB0aGlzLmludGVycHJldGVyLnNjb3BlID0gc2NvcGU7XG4gICAgICB0cnkge1xuICAgICAgICBmbigpO1xuICAgICAgfSBjYXRjaCAoY2F1c2UpIHtcbiAgICAgICAgY29uc3QgaW5zdGFuY2UgPSBzY29wZS5nZXQoXCIkaW5zdGFuY2VcIik7XG4gICAgICAgIGNvbnN0IGVycm9yID0gbm9kZSA/IGJpbmRpbmdFcnJvcihjYXVzZSwgaW5zdGFuY2UsIG5vZGUsIHRoaXMubW9kZSkgOiBjYXVzZTtcbiAgICAgICAgaWYgKG5vZGUgJiYgc3luY01vdW50KSB0aHJvdyBlcnJvcjtcbiAgICAgICAgYmluZGluZ0ZhaWxlZChjYXVzZSk7XG4gICAgICAgIHVudHJhY2tlZCgoKSA9PiBoYW5kbGVFcnJvcihlcnJvciwgXCJyZW5kZXJcIiwgaW5zdGFuY2UpKTtcbiAgICAgIH0gZmluYWxseSB7XG4gICAgICAgIHRoaXMuaW50ZXJwcmV0ZXIuc2NvcGUgPSBwcmV2aW91cztcbiAgICAgIH1cbiAgICB9O1xuICAgIHJldHVybiByZWZyZXNoO1xuICB9XG5cbiAgcHVibGljIHRyYW5zcGlsZShcbiAgICBub2RlczogS05vZGUuS05vZGVbXSxcbiAgICBlbnRpdHk6IGFueSxcbiAgICBjb250YWluZXI6IEVsZW1lbnRcbiAgKTogTm9kZSB7XG4gICAgY29uc3QgbW91bnQgPSBjbGFpbShjb250YWluZXIpO1xuICAgIHRoaXMuZGVzdHJveShjb250YWluZXIpO1xuICAgIGlmIChtb3VudHMuZ2V0KGNvbnRhaW5lcikgIT09IG1vdW50KSByZXR1cm4gY29udGFpbmVyO1xuICAgIGNvbnRhaW5lci5yZXBsYWNlQ2hpbGRyZW4oKTtcbiAgICB0aGlzLmJpbmRNZXRob2RzKGVudGl0eSk7XG4gICAgdGhpcy5pbnRlcnByZXRlci5zY29wZSA9IG5ldyBTY29wZShudWxsLCBlbnRpdHkpO1xuICAgIHRoaXMuaW50ZXJwcmV0ZXIuc2NvcGUuc2V0KFwiJGluc3RhbmNlXCIsIGVudGl0eSk7XG4gICAgdHJ5IHtcbiAgICAgIGluTW91bnQoKCkgPT4gdGhpcy5jcmVhdGVTaWJsaW5ncyhub2RlcywgY29udGFpbmVyLCBtb3VudCksIG1vdW50KTtcbiAgICAgIHJldHVybiBjb250YWluZXI7XG4gICAgfSBjYXRjaCAoZXJyb3IpIHtcbiAgICAgIGlmIChtb3VudHMuZ2V0KGNvbnRhaW5lcikgPT09IG1vdW50KSB0aGlzLmRlc3Ryb3koY29udGFpbmVyKTtcbiAgICAgIGlmIChtb3VudHMuZ2V0KGNvbnRhaW5lcikgPT09IG1vdW50KSBjb250YWluZXIucmVwbGFjZUNoaWxkcmVuKCk7XG4gICAgICB0aHJvdyBlcnJvcjtcbiAgICB9XG4gIH1cblxuICAvLyBLZWVwIHRoZSBwdWJsaWMgRE9NIHZpc2l0b3Igc2lnbmF0dXJlcy4gSW50ZXJuYWwgdmlzaXRzIGNhbiBhbHNvXG4gIC8vIHRhcmdldCB0aGUgY29tbWVudCByYW5nZSBvZiBhIHN0cnVjdHVyYWwgZGlyZWN0aXZlLlxuICBwdWJsaWMgdmlzaXRFbGVtZW50S05vZGUobm9kZTogS05vZGUuRWxlbWVudCwgcGFyZW50PzogTm9kZSk6IHZvaWQ7XG4gIHB1YmxpYyB2aXNpdEVsZW1lbnRLTm9kZShub2RlOiBLTm9kZS5FbGVtZW50LCBwYXJlbnQ/OiBSZW5kZXJQYXJlbnQpOiB2b2lkIHtcbiAgICB0aGlzLmNyZWF0ZUVsZW1lbnQobm9kZSwgcGFyZW50KTtcbiAgfVxuXG4gIHB1YmxpYyB2aXNpdFRleHRLTm9kZShub2RlOiBLTm9kZS5UZXh0LCBwYXJlbnQ/OiBOb2RlKTogdm9pZDtcbiAgcHVibGljIHZpc2l0VGV4dEtOb2RlKG5vZGU6IEtOb2RlLlRleHQsIHBhcmVudD86IFJlbmRlclBhcmVudCk6IHZvaWQge1xuICAgIGNvbnN0IGR5bmFtaWMgPSBub2RlLnZhbHVlLmluY2x1ZGVzKFwie3tcIik7XG4gICAgY29uc3QgdGV4dCA9IGRvY3VtZW50LmNyZWF0ZVRleHROb2RlKGR5bmFtaWMgPyBcIlwiIDogbm9kZS52YWx1ZSk7XG4gICAgaWYgKCFpbnNlcnQocGFyZW50LCB0ZXh0KSB8fCAhZHluYW1pYykgcmV0dXJuO1xuICAgIC8vIEFuIG9wdGlvbidzIGltcGxpY2l0IHZhbHVlIGluY2x1ZGVzIHRleHQgcHJvamVjdGVkIHRocm91Z2ggYSByYW5nZS5cbiAgICBjb25zdCBvcHRpb24gPSBjbG9zZXN0KHRleHQucGFyZW50Tm9kZSwgXCJvcHRpb25cIik7XG4gICAgY29uc3Qgc3RvcCA9IHRoaXMuc2NvcGVkRWZmZWN0KG5vZGUsICgpID0+IHtcbiAgICAgIGNvbnN0IG5ld1ZhbHVlID0gdGhpcy5pbnRlcnByZXRlci5yZW5kZXIobm9kZS52YWx1ZSk7XG4gICAgICBjb25zdCBpbnN0YW5jZSA9IHRoaXMuaW50ZXJwcmV0ZXIuc2NvcGUuZ2V0KFwiJGluc3RhbmNlXCIpO1xuICAgICAgaWYgKGluc3RhbmNlKSB7XG4gICAgICAgIHF1ZXVlVXBkYXRlKGluc3RhbmNlLCAoKSA9PiB7XG4gICAgICAgICAgaWYgKHRleHQuZGF0YSAhPT0gbmV3VmFsdWUpIHtcbiAgICAgICAgICAgIHRleHQuZGF0YSA9IG5ld1ZhbHVlO1xuICAgICAgICAgICAgaWYgKG9wdGlvbikgb3B0aW9uc0NoYW5nZWQob3B0aW9uLCBpbnN0YW5jZSk7XG4gICAgICAgICAgfVxuICAgICAgICB9LCB0ZXh0KTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIHRleHQudGV4dENvbnRlbnQgPSBuZXdWYWx1ZTtcbiAgICAgIH1cbiAgICB9KTtcbiAgICB0cmFja0VmZmVjdCh0ZXh0LCBzdG9wKTtcbiAgfVxuXG4gIHB1YmxpYyB2aXNpdEF0dHJpYnV0ZUtOb2RlKG5vZGU6IEtOb2RlLkF0dHJpYnV0ZSwgcGFyZW50PzogTm9kZSk6IHZvaWQge1xuICAgIGlmICghcGFyZW50KSByZXR1cm47XG4gICAgY29uc3QgZWxlbWVudCA9IHBhcmVudCBhcyBFbGVtZW50O1xuICAgIGlmICghbm9kZS52YWx1ZS5pbmNsdWRlcyhcInt7XCIpKSB7XG4gICAgICBlbGVtZW50LnNldEF0dHJpYnV0ZShub2RlLm5hbWUsIG5vZGUudmFsdWUpO1xuICAgICAgcmV0dXJuO1xuICAgIH1cbiAgICAvLyBBdHRyaWJ1dGVzIGNhbiBiZSByZXBsYWNlZCBpbmRlcGVuZGVudGx5IG9mIHRoZWlyIGVsZW1lbnQuXG4gICAgdHJhY2tFZmZlY3QoZWxlbWVudCwgdGhpcy5zY29wZWRFZmZlY3Qobm9kZSwgKCkgPT4ge1xuICAgICAgRWxlbWVudC5wcm90b3R5cGUuc2V0QXR0cmlidXRlLmNhbGwoZWxlbWVudCwgbm9kZS5uYW1lLCB0aGlzLmludGVycHJldGVyLnJlbmRlcihub2RlLnZhbHVlKSk7XG4gICAgICBpZiAobm9kZS5uYW1lID09PSBcInZhbHVlXCIpIHtcbiAgICAgICAgaWYgKGVsZW1lbnQgaW5zdGFuY2VvZiBIVE1MT3B0aW9uRWxlbWVudCkgb3B0aW9uc0NoYW5nZWQoZWxlbWVudC5wYXJlbnROb2RlLCB0aGlzLmludGVycHJldGVyLnNjb3BlLmdldChcIiRpbnN0YW5jZVwiKSk7XG4gICAgICAgIGVsc2UgaWYgKGVsZW1lbnQgaW5zdGFuY2VvZiBIVE1MSW5wdXRFbGVtZW50KSBzeW5jQ29udHJvbChlbGVtZW50KTtcbiAgICAgIH1cbiAgICB9KSk7XG4gIH1cblxuICBwdWJsaWMgdmlzaXRDb21tZW50S05vZGUoX25vZGU6IEtOb2RlLkNvbW1lbnQsIF9wYXJlbnQ/OiBOb2RlKTogdm9pZCB7XG4gICAgLy8gdGVtcGxhdGUgY29tbWVudHMgYXJlIHN0cmlwcGVkIGZyb20gRE9NIG91dHB1dFxuICB9XG5cbiAgcHJpdmF0ZSBxdWV1ZVN0cnVjdHVyZShpbnN0YW5jZTogQ29tcG9uZW50LCBib3VuZGFyeTogQm91bmRhcnksIHRhc2s6ICgpID0+IHZvaWQpIHtcbiAgICBpZiAoIWluc3RhbmNlKSByZXR1cm4gdGFzaygpO1xuICAgIHF1ZXVlVXBkYXRlKGluc3RhbmNlLCAoKSA9PiB7XG4gICAgICB0YXNrKCk7XG4gICAgICBpZiAoIWJvdW5kYXJ5LmRpc3Bvc2VkKSBvcHRpb25zQ2hhbmdlZChib3VuZGFyeS5wYXJlbnQsIGluc3RhbmNlKTtcbiAgICB9LCBib3VuZGFyeSk7XG4gIH1cblxuICAvLyBTbG90IGNvbnRlbnRzIGhhdmUgdGhlIGNhbGxlcidzIGxleGljYWwgc2NvcGUgYnV0IGJlbG9uZyB0byB0aGUgYnJhbmNoXG4gIC8vIHRoYXQgcmVuZGVyZWQgdGhlbS4gQ2FycnkgYm90aCB0aHJvdWdoIG5lc3RlZCBzdHJ1Y3R1cmFsIHVwZGF0ZXMuXG4gIHByaXZhdGUgcmVuZGVySW48VD4oc2NvcGU6IFNjb3BlLCBicmFuY2g6IFJldXNlT3duZXIgfCB1bmRlZmluZWQsIHJlbmRlcjogKCkgPT4gVCk6IFQge1xuICAgIGNvbnN0IHByZXZpb3VzID0gdGhpcy5pbnRlcnByZXRlci5zY29wZTtcbiAgICBjb25zdCBlbmNsb3NpbmcgPSB0aGlzLmJyYW5jaDtcbiAgICB0aGlzLmludGVycHJldGVyLnNjb3BlID0gc2NvcGU7XG4gICAgdGhpcy5icmFuY2ggPSBicmFuY2g7XG4gICAgdHJ5IHtcbiAgICAgIHJldHVybiByZW5kZXIoKTtcbiAgICB9IGZpbmFsbHkge1xuICAgICAgdGhpcy5icmFuY2ggPSBlbmNsb3Npbmc7XG4gICAgICB0aGlzLmludGVycHJldGVyLnNjb3BlID0gcHJldmlvdXM7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBkb0lmKGV4cHJlc3Npb25zOiBJZkVsc2VOb2RlW10sIHBhcmVudDogUmVuZGVyUGFyZW50KTogdm9pZCB7XG4gICAgY29uc3QgYm91bmRhcnkgPSBuZXcgQm91bmRhcnkocGFyZW50LCBcImlmXCIpO1xuICAgIGxldCBhY3RpdmU6IEJyYW5jaCB8IHVuZGVmaW5lZDtcblxuICAgIHRyYWNrQm91bmRhcnkoYm91bmRhcnksICgpID0+IHRoaXMuc2NvcGVkRWZmZWN0KGV4cHJlc3Npb25zWzBdWzFdLCAoKSA9PiB7XG4gICAgICBjb25zdCBpbnN0YW5jZSA9IHRoaXMuaW50ZXJwcmV0ZXIuc2NvcGUuZ2V0KFwiJGluc3RhbmNlXCIpO1xuICAgICAgY29uc3QgcGFyZW50ID0gbmV3IFNjb3BlKHRoaXMuaW50ZXJwcmV0ZXIuc2NvcGUpO1xuICAgICAgbGV0IHNjb3BlID0gcGFyZW50O1xuICAgICAgbGV0IG1hdGNoOiBJZkVsc2VOb2RlIHwgdW5kZWZpbmVkO1xuICAgICAgbGV0IHNvdXJjZTogS05vZGUuQXR0cmlidXRlO1xuICAgICAgdHJ5IHtcbiAgICAgICAgLy8gQWx0ZXJuYXRlIGRlY2xhcmF0aW9ucyBhcmUgbG9jYWwgdG8gdGhlaXIgb3duIGNvbmRpdGlvbiBhbmQgYm9keS5cbiAgICAgICAgbWF0Y2ggPSBleHByZXNzaW9ucy5maW5kKChbLCBhdHRyLCBsb2NhbF0pID0+IHtcbiAgICAgICAgICBzY29wZSA9IGxvY2FsID8gbmV3IExvY2FsU2NvcGUocGFyZW50KSA6IHBhcmVudDtcbiAgICAgICAgICBpZiAobG9jYWwpIHtcbiAgICAgICAgICAgIHNvdXJjZSA9IGxvY2FsO1xuICAgICAgICAgICAgdGhpcy5pbnRlcnByZXRlci5leGVjdXRlKGxvY2FsLnZhbHVlLCBzY29wZSk7XG4gICAgICAgICAgfVxuICAgICAgICAgIHNvdXJjZSA9IGF0dHI7XG4gICAgICAgICAgcmV0dXJuIGF0dHIubmFtZSA9PT0gXCJAZWxzZVwiIHx8IHRoaXMuaW50ZXJwcmV0ZXIuZXhlY3V0ZShhdHRyLnZhbHVlLCBzY29wZSk7XG4gICAgICAgIH0pO1xuICAgICAgfSBjYXRjaCAoZXJyb3IpIHtcbiAgICAgICAgLy8gQSBmYWlsZWQgYnJhbmNoIG11c3Qgbm90IGxlYXZlIGNvbnRyb2xzIGJvdW5kIHRvIGEgcHJldmlvdXMgaXRlbS5cbiAgICAgICAgdGhpcy5xdWV1ZVN0cnVjdHVyZShpbnN0YW5jZSwgYm91bmRhcnksICgpID0+IHtcbiAgICAgICAgICBhY3RpdmUgPSB1bmRlZmluZWQ7XG4gICAgICAgICAgaWYgKCFib3VuZGFyeS5kaXNwb3NlZCkgY2xlYXJCb3VuZGFyeShib3VuZGFyeSk7XG4gICAgICAgIH0pO1xuICAgICAgICBiaW5kaW5nRmFpbGVkKGVycm9yKTtcbiAgICAgICAgdGhyb3cgYmluZGluZ0Vycm9yKGVycm9yLCBpbnN0YW5jZSwgc291cmNlLCB0aGlzLm1vZGUpO1xuICAgICAgfVxuICAgICAgdGhpcy5xdWV1ZVN0cnVjdHVyZShpbnN0YW5jZSwgYm91bmRhcnksICgpID0+IHtcbiAgICAgICAgaWYgKGJvdW5kYXJ5LmRpc3Bvc2VkKSByZXR1cm47XG4gICAgICAgIGNvbnN0IGZpcnN0ID0gYm91bmRhcnkuc3RhcnQubmV4dFNpYmxpbmc7XG4gICAgICAgIGlmIChhY3RpdmUgJiYgYWN0aXZlLm1hdGNoID09PSBtYXRjaCAmJiAhYWN0aXZlLmZhaWxlZCkge1xuICAgICAgICAgIC8vIFJlZnJlc2ggY29uZGl0aW9uIGFzc2lnbm1lbnRzIHdpdGhvdXQgbG9zaW5nIHRoZSBtb3VudGVkIHJlZmVyZW5jZS5cbiAgICAgICAgICBzY29wZS5zZXQoXCIkcmVmXCIsIGFjdGl2ZS5zY29wZS52YWx1ZXMuJHJlZik7XG4gICAgICAgICAgYWN0aXZlLnNjb3BlLnBhcmVudCA9IHNjb3BlLnBhcmVudDtcbiAgICAgICAgICBhY3RpdmUuc2NvcGUuaW5pdChzY29wZS52YWx1ZXMpO1xuICAgICAgICAgIHJlZnJlc2hDaGlsZHJlbihmaXJzdCwgYm91bmRhcnkuZW5kKTtcbiAgICAgICAgICByZXR1cm47XG4gICAgICAgIH1cbiAgICAgICAgYWN0aXZlID0gdW5kZWZpbmVkO1xuICAgICAgICBjbGVhckJvdW5kYXJ5KGJvdW5kYXJ5KTtcbiAgICAgICAgaWYgKCFtYXRjaCB8fCBib3VuZGFyeS5kaXNwb3NlZCkgcmV0dXJuO1xuICAgICAgICBjb25zdCBicmFuY2ggPSBzY29wZS5rZXllZCA/IHsgbWF0Y2g6IG1hdGNoLCBzY29wZTogc2NvcGUgfSA6IHVuZGVmaW5lZDtcbiAgICAgICAgdHJ5IHtcbiAgICAgICAgICB0aGlzLnJlbmRlckluKHNjb3BlLCBicmFuY2gsICgpID0+IG1hdGNoWzBdLmFjY2VwdCh0aGlzLCBib3VuZGFyeSkpO1xuICAgICAgICAgIGFjdGl2ZSA9IGJyYW5jaDtcbiAgICAgICAgfSBjYXRjaCAoZXJyb3IpIHtcbiAgICAgICAgICAvLyBBIGZyYWdtZW50IG1heSBhbHJlYWR5IGhhdmUgbW91bnRlZCBzaWJsaW5ncyBiZWZvcmUgYSBjaGlsZCBmYWlsZWQuXG4gICAgICAgICAgY2xlYXJCb3VuZGFyeShib3VuZGFyeSk7XG4gICAgICAgICAgdGhyb3cgZXJyb3I7XG4gICAgICAgIH1cbiAgICAgIH0pO1xuICAgIH0pKTtcbiAgfVxuXG4gIHByaXZhdGUgZG9FYWNoKGVhY2g6IEtOb2RlLkF0dHJpYnV0ZSwgbm9kZTogS05vZGUuRWxlbWVudCwgcGFyZW50OiBSZW5kZXJQYXJlbnQpIHtcbiAgICBjb25zdCBrZXlBdHRyID0gYmluZGluZ3Mobm9kZSkuZGlyZWN0aXZlc1tcIkBrZXlcIl07XG4gICAgY29uc3QgYm91bmRhcnkgPSBuZXcgQm91bmRhcnkocGFyZW50LCBcImVhY2hcIik7XG4gICAgY29uc3Qgb3JpZ2luYWxTY29wZSA9IHRoaXMuaW50ZXJwcmV0ZXIuc2NvcGU7XG4gICAgY29uc3QgaW5zdGFuY2UgPSBvcmlnaW5hbFNjb3BlLmdldChcIiRpbnN0YW5jZVwiKTtcbiAgICBjb25zdCBtb3VudGVkID0ga2V5QXR0ciAmJiBuZXcgTWFwPHVua25vd24sIFJvdz4oKTtcblxuICAgIGNvbnN0IGJyYW5jaCA9IHRoaXMuYnJhbmNoO1xuICAgIGNvbnN0IHJlbmRlciA9IChzY29wZTogU2NvcGUsIHRhcmdldDogQm91bmRhcnksIG93bmVyID0gYnJhbmNoKSA9PlxuICAgICAgdGhpcy5yZW5kZXJJbihzY29wZSwgb3duZXIsICgpID0+IHRoaXMuY3JlYXRlRWxlbWVudChub2RlLCB0YXJnZXQpKTtcblxuICAgIHRyYWNrQm91bmRhcnkoYm91bmRhcnksICgpID0+IHRoaXMuc2NvcGVkRWZmZWN0KGVhY2gsICgpID0+IHtcbiAgICAgIGNvbnN0IFtuYW1lLCBpbmRleEtleSwgaXRlcmFibGVdID0gdGhpcy5pbnRlcnByZXRlci5leGVjdXRlKGVhY2gudmFsdWUsIG9yaWdpbmFsU2NvcGUsIHRydWUpO1xuICAgICAgbGV0IGluZGV4ID0gMDtcbiAgICAgIGNvbnN0IHJvd1Njb3BlID0gKGl0ZW06IHVua25vd24pID0+IHtcbiAgICAgICAgY29uc3Qgc2NvcGUgPSBuZXcgU2NvcGUob3JpZ2luYWxTY29wZSwgeyBbbmFtZV06IGl0ZW0gfSwgISFrZXlBdHRyKTtcbiAgICAgICAgaWYgKGluZGV4S2V5KSBzY29wZS5zZXQoaW5kZXhLZXksIGluZGV4KyspO1xuICAgICAgICByZXR1cm4gc2NvcGU7XG4gICAgICB9O1xuXG4gICAgICAvLyBFdmFsdWF0ZSBrZXlzIHdoaWxlIHRoZSBsb29wIGVmZmVjdCBpcyBhY3RpdmUgc28gc2lnbmFsIHJlYWRzIGFyZSB0cmFja2VkLlxuICAgICAgbGV0IHRhc2s6ICgpID0+IHZvaWQ7XG4gICAgICBpZiAoa2V5QXR0cikge1xuICAgICAgICBjb25zdCBwZW5kaW5nID0gbmV3IE1hcDx1bmtub3duLCBTY29wZT4oKTtcbiAgICAgICAgZm9yIChjb25zdCBpdGVtIG9mIGl0ZXJhYmxlKSB7XG4gICAgICAgICAgY29uc3Qgc2NvcGUgPSByb3dTY29wZShpdGVtKTtcbiAgICAgICAgICBjb25zdCBrZXkgPSB0aGlzLmludGVycHJldGVyLmV4ZWN1dGUoa2V5QXR0ci52YWx1ZSwgc2NvcGUpO1xuICAgICAgICAgIGlmICh0aGlzLm1vZGUgPT09IFwiZGV2ZWxvcG1lbnRcIiAmJiBwZW5kaW5nLmhhcyhrZXkpKSB7XG4gICAgICAgICAgICBjb25zb2xlLndhcm4oYFtLYXNwZXJdIER1cGxpY2F0ZSBrZXkgZGV0ZWN0ZWQgaW4gQGVhY2g6IFwiJHtrZXl9XCIuIFVzZSBhIHVuaXF1ZSBrZXkgcGVyIGl0ZW0uYCk7XG4gICAgICAgICAgfVxuICAgICAgICAgIHBlbmRpbmcuc2V0KGtleSwgc2NvcGUpO1xuICAgICAgICB9XG4gICAgICAgIHRhc2sgPSAoKSA9PiByZWNvbmNpbGUoYm91bmRhcnksIG1vdW50ZWQsIHBlbmRpbmcsIG5vZGUubmFtZSA9PT0gXCJ2b2lkXCIgfHwgbm9kZS5uYW1lID09PSBcInNsb3RcIiwgcmVuZGVyKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIHRhc2sgPSAoKSA9PiB7XG4gICAgICAgICAgaWYgKGJvdW5kYXJ5LmRpc3Bvc2VkKSByZXR1cm47XG4gICAgICAgICAgY2xlYXJCb3VuZGFyeShib3VuZGFyeSk7XG4gICAgICAgICAgZm9yIChjb25zdCBpdGVtIG9mIGl0ZXJhYmxlKSB7XG4gICAgICAgICAgICBpZiAoYm91bmRhcnkuZGlzcG9zZWQpIGJyZWFrO1xuICAgICAgICAgICAgcmVuZGVyKHJvd1Njb3BlKGl0ZW0pLCBib3VuZGFyeSk7XG4gICAgICAgICAgfVxuICAgICAgICB9O1xuICAgICAgfVxuICAgICAgdGhpcy5xdWV1ZVN0cnVjdHVyZShpbnN0YW5jZSwgYm91bmRhcnksIHRhc2spO1xuICAgIH0pKTtcbiAgfVxuXG4gIHByaXZhdGUgY3JlYXRlU2libGluZ3Mobm9kZXM6IEtOb2RlLktOb2RlPFJlbmRlclBhcmVudD5bXSwgcGFyZW50PzogUmVuZGVyUGFyZW50LCBtb3VudCA9IG1vdW50cy5nZXQocGFyZW50KSk6IHZvaWQge1xuICAgIGxldCBjdXJyZW50ID0gMDtcbiAgICBjb25zdCBpbml0aWFsU2NvcGUgPSB0aGlzLmludGVycHJldGVyLnNjb3BlO1xuXG4gICAgY29uc3Qgb3duZXIgPSBpbml0aWFsU2NvcGUuZ2V0KFwiJGluc3RhbmNlXCIpPy4kYWJvcnRDb250cm9sbGVyPy5zaWduYWw7XG4gICAgd2hpbGUgKGN1cnJlbnQgPCBub2Rlcy5sZW5ndGggJiYgIW93bmVyPy5hYm9ydGVkKSB7XG4gICAgICBpZiAoZGlzcG9zZWQocGFyZW50KSB8fCAobW91bnQgJiYgbW91bnRzLmdldChwYXJlbnQpICE9PSBtb3VudCkpIGJyZWFrO1xuICAgICAgY29uc3Qgbm9kZSA9IG5vZGVzW2N1cnJlbnQrK107XG4gICAgICBpZiAobm9kZS50eXBlID09PSBcImVsZW1lbnRcIikge1xuICAgICAgICBjb25zdCBlbCA9IG5vZGUgYXMgS05vZGUuRWxlbWVudDtcblxuICAgICAgICAvLyAxLiBQcm9jZXNzIEBsZXQgKGxlYWtzIHRvIHNpYmxpbmdzIGFuZCBhdmFpbGFibGUgdG8gb3RoZXIgZGlyZWN0aXZlcyBvbiB0aGlzIG5vZGUpXG4gICAgICAgIGNvbnN0IGRpcmVjdGl2ZXMgPSBiaW5kaW5ncyhlbCkuZGlyZWN0aXZlcztcbiAgICAgICAgY29uc3QgJGxldCA9IGRpcmVjdGl2ZXNbXCJAbGV0XCJdO1xuICAgICAgICBpZiAoJGxldCkge1xuICAgICAgICAgIGNvbnN0IHNjb3BlID0gdGhpcy5pbnRlcnByZXRlci5zY29wZSA9IG5ldyBMb2NhbFNjb3BlKHRoaXMuaW50ZXJwcmV0ZXIuc2NvcGUpO1xuICAgICAgICAgIGlmIChpbml0aWFsU2NvcGUua2V5ZWQpIHtcbiAgICAgICAgICAgIC8vIEEgZGVjbGFyYXRpb24gY2FuIHByZWNlZGUgYSBmcmFnbWVudCBvciBhbiBlbXB0eSBjb25kaXRpb25hbC5cbiAgICAgICAgICAgIC8vIEtlZXAgaXRzIHJlZnJlc2ggaW4gZG9jdW1lbnQgb3JkZXIgYmVmb3JlIGFueSBkZXBlbmRlbnQgYmluZGluZy5cbiAgICAgICAgICAgIGNvbnN0IG1hcmtlcjogQm91bmROb2RlID0gZG9jdW1lbnQuY3JlYXRlQ29tbWVudChcImxldFwiKTtcbiAgICAgICAgICAgIG1hcmtlci4ka2FzcGVyUmVmcmVzaCA9IHRoaXMuc2NvcGVkUmVmcmVzaCgoKSA9PiB7XG4gICAgICAgICAgICAgIGNvbnN0IG9sZCA9IHNjb3BlLnZhbHVlcztcbiAgICAgICAgICAgICAgc2NvcGUuaW5pdCgpO1xuICAgICAgICAgICAgICB0cnkgeyB0aGlzLmludGVycHJldGVyLmV4ZWN1dGUoJGxldC52YWx1ZSk7IH1cbiAgICAgICAgICAgICAgZmluYWxseSB7XG4gICAgICAgICAgICAgICAgLy8gQSBmYWlsZWQgaW5pdGlhbGl6ZXIgbXVzdCBub3QgZXhwb3NlIGEgc2FtZS1uYW1lZCBwYXJlbnRcbiAgICAgICAgICAgICAgICAvLyBiaW5kaW5nIHRvIGFuIGlucHV0LiBQcmVzZXJ2ZSB0aGUgZWxlbWVudCdzIG93biByZWZlcmVuY2UuXG4gICAgICAgICAgICAgICAgZm9yIChjb25zdCBrZXkgb2YgT2JqZWN0LmtleXMob2xkKSkge1xuICAgICAgICAgICAgICAgICAgaWYgKCEoa2V5IGluIHNjb3BlLnZhbHVlcykpIHNjb3BlLnNldChrZXksIGtleSA9PT0gXCIkcmVmXCIgPyBvbGRba2V5XSA6IHVuZGVmaW5lZCk7XG4gICAgICAgICAgICAgICAgfVxuICAgICAgICAgICAgICB9XG4gICAgICAgICAgICB9KTtcbiAgICAgICAgICAgIGlmICghaW5zZXJ0KHBhcmVudCwgbWFya2VyLCBtb3VudCkpIGJyZWFrO1xuICAgICAgICAgICAgdW50cmFja2VkKCgpID0+IHRoaXMuaW50ZXJwcmV0ZXIuZXhlY3V0ZSgkbGV0LnZhbHVlKSk7XG4gICAgICAgICAgfSBlbHNlIHRoaXMuaW50ZXJwcmV0ZXIuZXhlY3V0ZSgkbGV0LnZhbHVlKTtcbiAgICAgICAgfVxuXG4gICAgICAgIC8vIDIuIFZhbGlkYXRpb246IFN0cnVjdHVyYWwgZGlyZWN0aXZlcyBhcmUgbXV0dWFsbHkgZXhjbHVzaXZlXG4gICAgICAgIGNvbnN0IGlmQXR0ciA9IGRpcmVjdGl2ZXNbXCJAaWZcIl07XG4gICAgICAgIGNvbnN0IGVsc2VpZkF0dHIgPSBkaXJlY3RpdmVzW1wiQGVsc2VpZlwiXTtcbiAgICAgICAgY29uc3QgZWxzZUF0dHIgPSBkaXJlY3RpdmVzW1wiQGVsc2VcIl07XG4gICAgICAgIGNvbnN0ICRlYWNoID0gZGlyZWN0aXZlc1tcIkBlYWNoXCJdO1xuXG4gICAgICAgIGlmICh0aGlzLm1vZGUgPT09IFwiZGV2ZWxvcG1lbnRcIikge1xuICAgICAgICAgIGNvbnN0IHN0cnVjdHVyYWxDb3VudCA9IFtpZkF0dHIsIGVsc2VpZkF0dHIsIGVsc2VBdHRyLCAkZWFjaF0uZmlsdGVyKGEgPT4gYSkubGVuZ3RoO1xuICAgICAgICAgIGlmIChzdHJ1Y3R1cmFsQ291bnQgPiAxKSB7XG4gICAgICAgICAgICB0aGlzLmVycm9yKEtFcnJvckNvZGUuTVVMVElQTEVfU1RSVUNUVVJBTF9ESVJFQ1RJVkVTLCB7fSwgZWwubmFtZSk7XG4gICAgICAgICAgfVxuICAgICAgICB9XG5cbiAgICAgICAgLy8gMy4gUHJvY2VzcyBzdHJ1Y3R1cmFsIGRpcmVjdGl2ZXMgKG9uZSB3aWxsIG1hdGNoIGFuZCBjb250aW51ZSlcbiAgICAgICAgaWYgKCRlYWNoKSB7XG4gICAgICAgICAgdGhpcy5kb0VhY2goJGVhY2gsIGVsLCBwYXJlbnQhKTtcbiAgICAgICAgICBjb250aW51ZTtcbiAgICAgICAgfVxuXG4gICAgICAgIGlmIChpZkF0dHIpIHtcbiAgICAgICAgICBjb25zdCBleHByZXNzaW9uczogSWZFbHNlTm9kZVtdID0gW1tlbCwgaWZBdHRyXV07XG5cbiAgICAgICAgICB3aGlsZSAoY3VycmVudCA8IG5vZGVzLmxlbmd0aCkge1xuICAgICAgICAgICAgY29uc3QgbmV4dCA9IG5vZGVzW2N1cnJlbnRdO1xuICAgICAgICAgICAgaWYgKG5leHQudHlwZSAhPT0gXCJlbGVtZW50XCIpIGJyZWFrO1xuICAgICAgICAgICAgY29uc3QgYXR0cnMgPSBiaW5kaW5ncyhuZXh0IGFzIEtOb2RlLkVsZW1lbnQpLmRpcmVjdGl2ZXM7XG4gICAgICAgICAgICBjb25zdCBhdHRyID0gYXR0cnNbXCJAZWxzZWlmXCJdID8/IGF0dHJzW1wiQGVsc2VcIl07XG4gICAgICAgICAgICBpZiAoYXR0cikge1xuICAgICAgICAgICAgICBleHByZXNzaW9ucy5wdXNoKFtuZXh0IGFzIEtOb2RlLkVsZW1lbnQsIGF0dHIsIGF0dHJzW1wiQGxldFwiXV0pO1xuICAgICAgICAgICAgICBjdXJyZW50ICs9IDE7XG4gICAgICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgICAgICBicmVhaztcbiAgICAgICAgICAgIH1cbiAgICAgICAgICB9XG5cbiAgICAgICAgICB0aGlzLmRvSWYoZXhwcmVzc2lvbnMsIHBhcmVudCEpO1xuICAgICAgICAgIGNvbnRpbnVlO1xuICAgICAgICB9XG4gICAgICAgIGNvbnN0IG1pc3BsYWNlZCA9IGVsc2VpZkF0dHIgPz8gZWxzZUF0dHI7XG4gICAgICAgIGlmIChtaXNwbGFjZWQpIHtcbiAgICAgICAgICB0aGlzLmVycm9yKEtFcnJvckNvZGUuTUlTUExBQ0VEX0NPTkRJVElPTkFMLCB7IG5hbWU6IG1pc3BsYWNlZC5uYW1lLnNsaWNlKDEpIH0sIGVsLm5hbWUpO1xuICAgICAgICB9XG4gICAgICB9XG4gICAgICBub2RlLmFjY2VwdCh0aGlzLCBwYXJlbnQpO1xuICAgIH1cblxuICAgIHRoaXMuaW50ZXJwcmV0ZXIuc2NvcGUgPSBpbml0aWFsU2NvcGU7XG4gIH1cblxuICBwcml2YXRlIGNyZWF0ZUluc3RhbmNlKENsYXNzOiBDb21wb25lbnRDbGFzcywgaG9zdDogTm9kZSwgYXJnczogUmVjb3JkPHN0cmluZywgdW5rbm93bj4pIHtcbiAgICAvLyBGaWVsZCBpbml0aWFsaXplcnMgY2FuIHN1YnNjcmliZSBiZWZvcmUgdGhlIGNvbnN0cnVjdG9yIHJldHVybnMuXG4gICAgY29uc3Qgb3duZXIgPSBuZXcgQWJvcnRDb250cm9sbGVyKCk7XG4gICAgdHJ5IHtcbiAgICAgIGNvbnN0IGluc3RhbmNlID0gdW50cmFja2VkKCgpID0+IG5ldyBDbGFzcyh7XG4gICAgICAgIGFyZ3M6IGFyZ3MsIHJlZjogaG9zdCwgdHJhbnNwaWxlcjogdGhpcywgJGFib3J0Q29udHJvbGxlcjogb3duZXIsXG4gICAgICB9KSk7XG4gICAgICB0aGlzLmJpbmRNZXRob2RzKGluc3RhbmNlKTtcbiAgICAgIChob3N0IGFzIEJvdW5kTm9kZSkuJGthc3Blckluc3RhbmNlID0gaW5zdGFuY2U7XG4gICAgICBpZiAoKGhvc3QgYXMgQm91bmROb2RlKS4ka2FzcGVyRWZmZWN0cyA9PT0gbnVsbCkgZGVzdHJveUluc3RhbmNlKGhvc3QpO1xuICAgICAgcmV0dXJuIGluc3RhbmNlO1xuICAgIH0gY2F0Y2ggKGVycm9yKSB7XG4gICAgICBvd25lci5hYm9ydCgpO1xuICAgICAgdGhyb3cgZXJyb3I7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBjcmVhdGVFbGVtZW50KG5vZGU6IEtOb2RlLkVsZW1lbnQsIHBhcmVudD86IFJlbmRlclBhcmVudCk6IE5vZGUgfCB1bmRlZmluZWQge1xuICAgIGxldCBlbGVtZW50OiBIVE1MRWxlbWVudDtcbiAgICBjb25zdCBtb3VudCA9IG1vdW50cy5nZXQocGFyZW50KTtcbiAgICBjb25zdCByZXN0b3JlU2NvcGUgPSB0aGlzLmludGVycHJldGVyLnNjb3BlO1xuICAgIHRyeSB7XG4gICAgICBjb25zdCBhdHRycyA9IGJpbmRpbmdzKG5vZGUpO1xuICAgICAgaWYgKG5vZGUubmFtZSA9PT0gXCJzbG90XCIpIHtcbiAgICAgICAgLy8gUHJvamVjdCBpbiB0aGUgY2FsbGVyJ3MgbGV4aWNhbCBzY29wZS4gVGhlIHNhbWUgZmluYWxseSBibG9ja1xuICAgICAgICAvLyByZXN0b3JlcyBvdXIgc2NvcGUgZm9yIHNsb3RzLCBlbGVtZW50cyBhbmQgY29tcG9uZW50cy5cbiAgICAgICAgY29uc3QgbmFtZSA9IGF0dHJzLmRpcmVjdGl2ZXNbXCJAbmFtZVwiXT8udmFsdWUgPz8gXCJkZWZhdWx0XCI7XG4gICAgICAgIGNvbnN0IHNsb3QgPSByZXN0b3JlU2NvcGUuZ2V0KFwiJHNsb3RzXCIpPy5bbmFtZV07XG4gICAgICAgIGlmIChzbG90KSB7XG4gICAgICAgICAgaWYgKHNsb3Quc2NvcGUpIHRoaXMuaW50ZXJwcmV0ZXIuc2NvcGUgPSBzbG90LnNjb3BlO1xuICAgICAgICAgIHRoaXMuY3JlYXRlU2libGluZ3Moc2xvdCwgcGFyZW50KTtcbiAgICAgICAgfVxuICAgICAgICByZXR1cm4gdW5kZWZpbmVkO1xuICAgICAgfVxuXG4gICAgICBpZiAobm9kZS5uYW1lID09PSBcInZvaWRcIikge1xuICAgICAgICBpZiAoIW5vZGUuc2VsZikgdGhpcy5jcmVhdGVTaWJsaW5ncyhub2RlLmNoaWxkcmVuLCBwYXJlbnQpO1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG5cbiAgICAgIGVsZW1lbnQgPSBkb2N1bWVudC5jcmVhdGVFbGVtZW50KG5vZGUubmFtZSk7XG4gICAgICByZXN0b3JlU2NvcGUuc2V0KFwiJHJlZlwiLCBlbGVtZW50KTtcblxuICAgICAgaWYgKHRoaXMucmVnaXN0cnlbbm9kZS5uYW1lXSkge1xuICAgICAgICBjb25zdCBhcmdzQXR0ciA9IGF0dHJzLmFyZ3M7XG4gICAgICAgIGNvbnN0IGFyZ3MgPSB1bnRyYWNrZWQoKCkgPT4gdGhpcy5jcmVhdGVDb21wb25lbnRBcmdzKGFyZ3NBdHRyKSk7XG4gICAgICAgIGNvbnN0IHNsb3RzID0gY2FwdHVyZVNsb3RzKG5vZGUuY2hpbGRyZW4sIHJlc3RvcmVTY29wZSk7XG5cbiAgICAgICAgaWYgKCFpbnNlcnQocGFyZW50LCBlbGVtZW50LCBtb3VudCkpIHJldHVybjtcblxuICAgICAgICBpZiAoYXJnc0F0dHIubGVuZ3RoICYmIHJlc3RvcmVTY29wZS5rZXllZCkge1xuICAgICAgICAgIGtleWVkQXJncy5hZGQoYXJncyk7XG4gICAgICAgICAgKGVsZW1lbnQgYXMgQm91bmROb2RlKS4ka2FzcGVyUmVmcmVzaCA9IHRoaXMuc2NvcGVkUmVmcmVzaCgoKSA9PiB7XG4gICAgICAgICAgICBPYmplY3QuYXNzaWduKGFyZ3MsIHRoaXMuY3JlYXRlQ29tcG9uZW50QXJncyhhcmdzQXR0cikpO1xuICAgICAgICAgIH0pO1xuICAgICAgICB9XG5cbiAgICAgICAgY29uc3QgZW50cnkgPSB0aGlzLnJlZ2lzdHJ5W25vZGUubmFtZV07XG4gICAgICAgIGlmIChlbnRyeT8ubGF6eSkge1xuICAgICAgICAgIGNvbnN0IGJyYW5jaCA9IHRoaXMuYnJhbmNoO1xuXG4gICAgICAgICAgY29uc3QgYXR0YWNoZWQgPSAoKSA9PiB7XG4gICAgICAgICAgICBpZiAoIWRpc3Bvc2VkKGVsZW1lbnQpICYmIGVsZW1lbnQucGFyZW50Tm9kZSkgcmV0dXJuIHRydWU7XG4gICAgICAgICAgICBkZXN0cm95Tm9kZShlbGVtZW50KTtcbiAgICAgICAgICAgIHJldHVybiBmYWxzZTtcbiAgICAgICAgICB9O1xuICAgICAgICAgIGNvbnN0IG1vdW50ID0gKGNsczogQ29tcG9uZW50Q2xhc3MsIG5vZGVzOiBLTm9kZS5LTm9kZVtdLCBwcm9wczogUmVjb3JkPHN0cmluZywgdW5rbm93bj4sIG93bmVyID0gYnJhbmNoKSA9PiB7XG4gICAgICAgICAgICBjb25zdCBpbnN0YW5jZSA9IHRoaXMuY3JlYXRlSW5zdGFuY2UoY2xzLCBlbGVtZW50LCBwcm9wcyk7XG4gICAgICAgICAgICBpZiAoIWF0dGFjaGVkKCkpIHJldHVybjtcbiAgICAgICAgICAgIHRoaXMucmVuZGVyQ29tcG9uZW50SW5zdGFuY2UoaW5zdGFuY2UsIG5vZGVzLCBlbGVtZW50LCByZXN0b3JlU2NvcGUsIHNsb3RzLCBvd25lcik7XG4gICAgICAgICAgICBhdHRhY2hlZCgpO1xuICAgICAgICAgIH07XG4gICAgICAgICAgaWYgKGVudHJ5LmZhbGxiYWNrKSB7XG4gICAgICAgICAgICBjb25zdCB0ZW1wbGF0ZSA9IChlbnRyeS5mYWxsYmFjayBhcyB0eXBlb2YgQ29tcG9uZW50KS50ZW1wbGF0ZTtcbiAgICAgICAgICAgIC8vIEEgdGVtcG9yYXJ5IGZhbGxiYWNrIGNhbm5vdCBpbnZhbGlkYXRlIHRoZSByZXNvbHZlZCByb3cuXG4gICAgICAgICAgICBtb3VudChlbnRyeS5mYWxsYmFjaywgdGhpcy50ZW1wbGF0ZVBhcnNlci5wYXJzZSh0ZW1wbGF0ZSA/PyBcIlwiKSwge30sIG51bGwpO1xuICAgICAgICAgIH1cblxuICAgICAgICAgIGlmICghZGlzcG9zZWQoZWxlbWVudCkpIHtcbiAgICAgICAgICAgIHRyYWNrRWZmZWN0KGVsZW1lbnQsIHN1YnNjcmliZShlbnRyeSwge1xuICAgICAgICAgICAgICBvd25lcjogdGhpcyxcbiAgICAgICAgICAgICAgcmVwb3J0OiAoZXJyb3IsIHNpbGVudCkgPT4ge1xuICAgICAgICAgICAgICAgIC8vIE1vdW50IGZhaWx1cmVzIGFscmVhZHkgZGlzcG9zZWQgdGhlaXIgaG9zdC4gRm9yIGltcG9ydFxuICAgICAgICAgICAgICAgIC8vIGZhaWx1cmVzIGFsc28gY2hlY2sgZm9yIHJlbW92YWwgb3V0c2lkZSBmcmFtZXdvcmsgdGVhcmRvd24uXG4gICAgICAgICAgICAgICAgaWYgKCFkaXNwb3NlZChlbGVtZW50KSAmJiAhYXR0YWNoZWQoKSkgcmV0dXJuO1xuICAgICAgICAgICAgICAgIC8vIFJldHJ5IHBhcnRpYWwgYnJhbmNoZXMsIGluY2x1ZGluZyBpbXBvcnRzIHRoYXQgbGVmdCBhIGZhbGxiYWNrLlxuICAgICAgICAgICAgICAgIGlmIChicmFuY2gpIGJyYW5jaC5mYWlsZWQgPSB0cnVlO1xuICAgICAgICAgICAgICAgIGlmICghc2lsZW50KSBoYW5kbGVFcnJvcihlcnJvciwgXCJyZW5kZXJcIiwgcmVzdG9yZVNjb3BlLmdldChcIiRpbnN0YW5jZVwiKSk7XG4gICAgICAgICAgICAgIH0sXG4gICAgICAgICAgICAgIG1vdW50OiBjbHMgPT4ge1xuICAgICAgICAgICAgICAgIGlmICghYXR0YWNoZWQoKSkgcmV0dXJuO1xuICAgICAgICAgICAgICAgIHRoaXMuZGVzdHJveUluc3RhbmNlKGVsZW1lbnQpO1xuICAgICAgICAgICAgICAgIHRoaXMuZGVzdHJveShlbGVtZW50KTtcbiAgICAgICAgICAgICAgICBlbGVtZW50LnJlcGxhY2VDaGlsZHJlbigpO1xuICAgICAgICAgICAgICAgIGlmICghYXR0YWNoZWQoKSkgcmV0dXJuO1xuICAgICAgICAgICAgICAgIHRyeSB7XG4gICAgICAgICAgICAgICAgICBtb3VudChjbHMsIGVudHJ5Lm5vZGVzISwgYXJncyk7XG4gICAgICAgICAgICAgICAgfSBjYXRjaCAoZXJyb3IpIHtcbiAgICAgICAgICAgICAgICAgIHJlbW92ZU5vZGUoZWxlbWVudCk7XG4gICAgICAgICAgICAgICAgICB0aHJvdyBlcnJvcjtcbiAgICAgICAgICAgICAgICB9XG4gICAgICAgICAgICAgIH0sXG4gICAgICAgICAgICB9KSk7XG4gICAgICAgICAgfVxuICAgICAgICAgIHJldHVybiBlbGVtZW50O1xuICAgICAgICB9XG5cbiAgICAgICAgaWYgKGVudHJ5Py5jb21wb25lbnQpIHtcbiAgICAgICAgICBjb25zdCBjb21wb25lbnQgPSB0aGlzLmNyZWF0ZUluc3RhbmNlKGVudHJ5LmNvbXBvbmVudCBhcyBDb21wb25lbnRDbGFzcywgZWxlbWVudCwgYXJncyk7XG4gICAgICAgICAgaWYgKG5vZGUubmFtZSA9PT0gXCJyb3V0ZXJcIiAmJiBjb21wb25lbnQgaW5zdGFuY2VvZiBSb3V0ZXIpIHtcbiAgICAgICAgICAgIGNvbnN0IHJvdXRlU2NvcGUgPSBuZXcgU2NvcGUocmVzdG9yZVNjb3BlLCBjb21wb25lbnQpO1xuICAgICAgICAgICAgY29tcG9uZW50LnNldFJvdXRlcyh0aGlzLmV4dHJhY3RSb3V0ZXMobm9kZS5jaGlsZHJlbiwgdW5kZWZpbmVkLCByb3V0ZVNjb3BlKSk7XG4gICAgICAgICAgfVxuXG4gICAgICAgICAgdGhpcy5yZW5kZXJDb21wb25lbnRJbnN0YW5jZShjb21wb25lbnQsIHRoaXMucmVzb2x2ZU5vZGVzKG5vZGUubmFtZSksIGVsZW1lbnQsIHJlc3RvcmVTY29wZSwgc2xvdHMpO1xuICAgICAgICB9XG4gICAgICAgIHJldHVybiBlbGVtZW50O1xuICAgICAgfVxuXG4gICAgICBmb3IgKGNvbnN0IGV2ZW50IG9mIGF0dHJzLmV2ZW50cykgdGhpcy5jcmVhdGVFdmVudExpc3RlbmVyKGVsZW1lbnQsIGV2ZW50KTtcbiAgICAgIGZvciAoY29uc3QgYXR0ciBvZiBhdHRycy5wbGFpbikgYXR0ci5hY2NlcHQodGhpcywgZWxlbWVudCk7XG4gICAgICBmb3IgKGNvbnN0IGF0dHIgb2YgYXR0cnMuc2hvcnRoYW5kKSB7XG4gICAgICAgIGNvbnN0IGluc3RhbmNlID0gcmVzdG9yZVNjb3BlLmdldChcIiRpbnN0YW5jZVwiKTtcbiAgICAgICAgY29uc3Qgd3JpdGUgPSBhdHRyaWJ1dGVXcml0ZXIoZWxlbWVudCwgYXR0ci5uYW1lLnNsaWNlKDEpLCBpbnN0YW5jZSk7XG4gICAgICAgIHRyYWNrRWZmZWN0KGVsZW1lbnQsIHRoaXMuc2NvcGVkRWZmZWN0KGF0dHIsICgpID0+IHtcbiAgICAgICAgICBjb25zdCB2YWx1ZSA9IHRoaXMuaW50ZXJwcmV0ZXIuZXhlY3V0ZShhdHRyLnZhbHVlKTtcbiAgICAgICAgICBpZiAoaW5zdGFuY2UpIHF1ZXVlVXBkYXRlKGluc3RhbmNlLCAoKSA9PiB3cml0ZSh2YWx1ZSksIHdyaXRlKTtcbiAgICAgICAgICBlbHNlIHdyaXRlKHZhbHVlKTtcbiAgICAgICAgfSkpO1xuICAgICAgfVxuXG4gICAgICBpZiAoIWluc2VydChwYXJlbnQsIGVsZW1lbnQsIG1vdW50KSkgcmV0dXJuO1xuXG4gICAgICBjb25zdCByZWZBdHRyID0gYXR0cnMuZGlyZWN0aXZlc1tcIkByZWZcIl07XG4gICAgICBpZiAocmVmQXR0cikge1xuICAgICAgICBjb25zdCBwcm9wTmFtZSA9IHJlZkF0dHIudmFsdWUudHJpbSgpO1xuICAgICAgICBjb25zdCBpbnN0YW5jZSA9IHRoaXMuaW50ZXJwcmV0ZXIuc2NvcGUuZ2V0KFwiJGluc3RhbmNlXCIpO1xuICAgICAgICBpZiAoaW5zdGFuY2UpIHtcbiAgICAgICAgICBpbnN0YW5jZVtwcm9wTmFtZV0gPSBlbGVtZW50O1xuICAgICAgICAgIHRyYWNrRWZmZWN0KGVsZW1lbnQsICgpID0+IHtcbiAgICAgICAgICAgIHRyeSB7XG4gICAgICAgICAgICAgIGlmIChpbnN0YW5jZVtwcm9wTmFtZV0gPT09IGVsZW1lbnQpIGluc3RhbmNlW3Byb3BOYW1lXSA9IHVuZGVmaW5lZDtcbiAgICAgICAgICAgIH0gY2F0Y2ggKGVycm9yKSB7XG4gICAgICAgICAgICAgIGhhbmRsZUVycm9yKGVycm9yLCBcInJlbmRlclwiLCBpbnN0YW5jZSk7XG4gICAgICAgICAgICB9XG4gICAgICAgICAgfSk7XG4gICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgdGhpcy5pbnRlcnByZXRlci5zY29wZS5zZXQocHJvcE5hbWUsIGVsZW1lbnQpO1xuICAgICAgICB9XG4gICAgICB9XG5cbiAgICAgIGlmICghbm9kZS5zZWxmKSB0aGlzLmNyZWF0ZVNpYmxpbmdzKG5vZGUuY2hpbGRyZW4sIGVsZW1lbnQpO1xuICAgICAgY29uc3QgYmluZGluZyA9IGF0dHJzLmRpcmVjdGl2ZXNbXCJAYmluZFwiXTtcbiAgICAgIGlmIChiaW5kaW5nKSB7XG4gICAgICAgIGJpbmRDb250cm9sKGVsZW1lbnQsICgpID0+IHRoaXMuaW50ZXJwcmV0ZXIuZXhlY3V0ZShiaW5kaW5nLnZhbHVlKSwgZm4gPT4gdGhpcy5zY29wZWRFZmZlY3QoYmluZGluZywgZm4pKTtcbiAgICAgIH1cbiAgICAgIC8vIFNlbGVjdHMgY2Fubm90IGFwcGx5IHRoZSBpbml0aWFsIHZhbHVlIHVudGlsIHRoZWlyIG9wdGlvbnMgZXhpc3QuXG4gICAgICBpZiAoIWJpbmRpbmcgJiYgZWxlbWVudCBpbnN0YW5jZW9mIEhUTUxTZWxlY3RFbGVtZW50KSBzeW5jQ29udHJvbChlbGVtZW50KTtcbiAgICAgIHJldHVybiBlbGVtZW50O1xuICAgIH0gY2F0Y2ggKGUpIHtcbiAgICAgIC8vIEF0dHJpYnV0ZSBiaW5kaW5ncyBtYXkgYWxyZWFkeSBleGlzdCBiZWZvcmUgdGhlIGVsZW1lbnQgaXMgaW5zZXJ0ZWQuXG4gICAgICBpZiAoZWxlbWVudCkgcmVtb3ZlTm9kZShlbGVtZW50KTtcbiAgICAgIHRocm93IGVsZW1lbnRFcnJvcihlLCBub2RlLm5hbWUpO1xuICAgIH0gZmluYWxseSB7XG4gICAgICB0aGlzLmludGVycHJldGVyLnNjb3BlID0gcmVzdG9yZVNjb3BlO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgY3JlYXRlQ29tcG9uZW50QXJncyhhcmdzOiBLTm9kZS5BdHRyaWJ1dGVbXSk6IFJlY29yZDxzdHJpbmcsIGFueT4ge1xuICAgIGlmICghYXJncy5sZW5ndGgpIHtcbiAgICAgIHJldHVybiB7fTtcbiAgICB9XG4gICAgY29uc3QgcmVzdWx0OiBSZWNvcmQ8c3RyaW5nLCBhbnk+ID0ge307XG4gICAgZm9yIChjb25zdCBhcmcgb2YgYXJncykge1xuICAgICAgY29uc3Qga2V5ID0gYXJnLm5hbWUuc3BsaXQoXCI6XCIpWzFdO1xuICAgICAgaWYgKHRoaXMubW9kZSA9PT0gXCJkZXZlbG9wbWVudFwiICYmIGtleS50b0xvd2VyQ2FzZSgpLnN0YXJ0c1dpdGgoXCJvblwiKSkge1xuICAgICAgICBjb25zdCB0cmltbWVkID0gYXJnLnZhbHVlLnRyaW0oKTtcbiAgICAgICAgY29uc3QgaXNDYWxsRXhwciA9IC9eW1xcdyQuXVtcXHckLl0qXFxzKlxcKC4qXFwpXFxzKiQvLnRlc3QodHJpbW1lZCkgJiYgIXRyaW1tZWQuaW5jbHVkZXMoXCI9PlwiKTtcbiAgICAgICAgaWYgKGlzQ2FsbEV4cHIpIHtcbiAgICAgICAgICBjb25zb2xlLndhcm4oXG4gICAgICAgICAgICBgW0thc3Blcl0gQDoke2tleX09XCIke2FyZy52YWx1ZX1cIiBydW5zIGR1cmluZyByZW5kZXIuIFBhc3Mgb3IgcmV0dXJuIGEgaGFuZGxlci4gYCArXG4gICAgICAgICAgICBgQXZvaWQgd3JpdGluZyBzaWduYWxzIHlvdSByZWFkLmBcbiAgICAgICAgICApO1xuICAgICAgICB9XG4gICAgICB9XG4gICAgICByZXN1bHRba2V5XSA9IHRoaXMuaW50ZXJwcmV0ZXIuZXhlY3V0ZShhcmcudmFsdWUpO1xuICAgIH1cbiAgICByZXR1cm4gcmVzdWx0O1xuICB9XG5cbiAgLy8gQSBwZW5kaW5nIHJlc3VsdCBtdXN0IG5vdCBob2xkIHRoZSBldmVudCdzIHJvdyBzY29wZSBhZnRlciByZW1vdmFsLlxuICBwcml2YXRlIGV2ZW50UmVwb3J0ZXIoaW5zdGFuY2U6IENvbXBvbmVudCwgYXR0cjogS05vZGUuQXR0cmlidXRlKSB7XG4gICAgcmV0dXJuIChlcnJvcjogdW5rbm93bikgPT4gaGFuZGxlRXJyb3IoYmluZGluZ0Vycm9yKGVycm9yLCBpbnN0YW5jZSwgYXR0ciwgdGhpcy5tb2RlKSwgXCJldmVudFwiLCBpbnN0YW5jZSk7XG4gIH1cblxuICBwcml2YXRlIGNyZWF0ZUV2ZW50TGlzdGVuZXIoZWxlbWVudDogTm9kZSwgYXR0cjogS05vZGUuQXR0cmlidXRlKTogdm9pZCB7XG4gICAgY29uc3Qgb3duZXIgPSB0aGlzLmludGVycHJldGVyLnNjb3BlO1xuICAgIGNvbnN0IGluc3RhbmNlID0gb3duZXIuZ2V0KFwiJGluc3RhbmNlXCIpO1xuICAgIGJpbmRFdmVudChlbGVtZW50LCBhdHRyLm5hbWUsIGluc3RhbmNlPy4kYWJvcnRDb250cm9sbGVyPy5zaWduYWwsIGV2ZW50ID0+IHtcbiAgICAgIGNvbnN0IGxpc3RlbmVyU2NvcGUgPSBuZXcgQ2FsbGJhY2tTY29wZShvd25lciwgeyAkZXZlbnQ6IGV2ZW50IH0pO1xuICAgICAgY29uc3QgcmVwb3J0ID0gdGhpcy5ldmVudFJlcG9ydGVyKGluc3RhbmNlLCBhdHRyKTtcbiAgICAgIHRyeSB7XG4gICAgICAgIG9ic2VydmVSZXN1bHQodGhpcy5pbnRlcnByZXRlci5leGVjdXRlKGF0dHIudmFsdWUsIGxpc3RlbmVyU2NvcGUpLCBpbnN0YW5jZSwgcmVwb3J0KTtcbiAgICAgIH0gY2F0Y2ggKGVycm9yKSB7XG4gICAgICAgIHJlcG9ydChlcnJvcik7XG4gICAgICB9XG4gICAgfSk7XG4gIH1cblxuICAvLyBUaGUgZGV2ZWxvcG1lbnQgaG90LXJlcGxhY2VtZW50IGVuZ2luZSBkaXNwb3NlcyBhIGhvc3QgaW5kZXBlbmRlbnRseS5cbiAgcHJpdmF0ZSBkZXN0cm95SW5zdGFuY2Uobm9kZTogTm9kZSkgeyBkZXN0cm95SW5zdGFuY2Uobm9kZSk7IH1cblxuICBwdWJsaWMgZGVzdHJveShjb250YWluZXI6IEVsZW1lbnQpOiB2b2lkIHtcbiAgICBmb3IgKGNvbnN0IGNoaWxkIG9mIEFycmF5LmZyb20oY29udGFpbmVyLmNoaWxkTm9kZXMpKSBkZXN0cm95Tm9kZShjaGlsZCk7XG4gIH1cblxuICBwdWJsaWMgbW91bnRSb290KGNvbnRhaW5lcjogRWxlbWVudCwgdGFnOiBzdHJpbmcsIGFyZ3M6IFJlY29yZDxzdHJpbmcsIHVua25vd24+ID0ge30pIHtcbiAgICBjb25zdCBub2RlcyA9IHRoaXMucmVzb2x2ZU5vZGVzKHRhZyk7XG4gICAgY29uc3QgQ2xhc3MgPSB0aGlzLnJlZ2lzdHJ5W3RhZ10uY29tcG9uZW50IGFzIENvbXBvbmVudENsYXNzO1xuICAgIHJldHVybiB0aGlzLm1vdW50SG9zdChjb250YWluZXIsIHRhZywgQ2xhc3MsIGFyZ3MsIG5vZGVzKTtcbiAgfVxuXG4gIHB1YmxpYyBtb3VudENvbXBvbmVudChDbGFzczogQ29tcG9uZW50Q2xhc3MsIGNvbnRhaW5lcjogSFRNTEVsZW1lbnQsIHBhcmFtczogUmVjb3JkPHN0cmluZywgc3RyaW5nPiA9IHt9LCBjdXJyZW50PzogKCkgPT4gYm9vbGVhbik6IHZvaWQge1xuICAgIGNvbnN0IHRlbXBsYXRlID0gKENsYXNzIGFzIHR5cGVvZiBDb21wb25lbnQpLnRlbXBsYXRlO1xuICAgIGNvbnN0IG5vZGVzID0gdGhpcy50ZW1wbGF0ZVBhcnNlci5wYXJzZSh0ZW1wbGF0ZSA/PyBcIlwiKTtcbiAgICB0aGlzLm1vdW50SG9zdChjb250YWluZXIsIFwiZGl2XCIsIENsYXNzLCB7IHBhcmFtczogcGFyYW1zIH0sIG5vZGVzLCBjdXJyZW50KTtcbiAgfVxuXG4gIHByaXZhdGUgbW91bnRIb3N0KGNvbnRhaW5lcjogRWxlbWVudCwgdGFnOiBzdHJpbmcsIENsYXNzOiBDb21wb25lbnRDbGFzcywgYXJnczogUmVjb3JkPHN0cmluZywgdW5rbm93bj4sIG5vZGVzOiBLTm9kZS5LTm9kZVtdLCBjdXJyZW50PzogKCkgPT4gYm9vbGVhbikge1xuICAgIGNvbnN0IGhvc3QgPSBkb2N1bWVudC5jcmVhdGVFbGVtZW50KHRhZyk7XG4gICAgY29uc3QgbW91bnQgPSBjbGFpbShjb250YWluZXIpO1xuICAgIGNvbnN0IHN0YWxlID0gKCkgPT4gbW91bnRzLmdldChjb250YWluZXIpICE9PSBtb3VudCB8fCAoY3VycmVudCAmJiAhY3VycmVudCgpKTtcbiAgICBjb25zdCBpbnN0YW5jZSA9IHRoaXMuY3JlYXRlSW5zdGFuY2UoQ2xhc3MsIGhvc3QsIGFyZ3MpO1xuICAgIC8vIEEgY29uc3RydWN0b3Igb3Igb25EZXN0cm95IGhvb2sgY2FuIHN5bmNocm9ub3VzbHkgbmF2aWdhdGUgYWdhaW4uXG4gICAgaWYgKHN0YWxlKCkpIHtcbiAgICAgIHRoaXMuZGVzdHJveUluc3RhbmNlKGhvc3QpO1xuICAgICAgcmV0dXJuO1xuICAgIH1cbiAgICBjb25zdCBwcmV2aW91cyA9IGNvbnRhaW5lci5maXJzdENoaWxkO1xuICAgIHRoaXMuZGVzdHJveShjb250YWluZXIpO1xuICAgIGlmIChzdGFsZSgpKSB7XG4gICAgICBpZiAocHJldmlvdXM/LnBhcmVudE5vZGUgPT09IGNvbnRhaW5lcikgcHJldmlvdXMucmVtb3ZlKCk7XG4gICAgICB0aGlzLmRlc3Ryb3lJbnN0YW5jZShob3N0KTtcbiAgICAgIHJldHVybjtcbiAgICB9XG4gICAgY29udGFpbmVyLnJlcGxhY2VDaGlsZHJlbihob3N0KTtcbiAgICB0cnkge1xuICAgICAgdGhpcy5yZW5kZXJDb21wb25lbnRJbnN0YW5jZShpbnN0YW5jZSwgbm9kZXMsIGhvc3QpO1xuICAgICAgcmV0dXJuIGluc3RhbmNlO1xuICAgIH0gY2F0Y2ggKGVycm9yKSB7XG4gICAgICBob3N0LnJlbW92ZSgpO1xuICAgICAgdGhyb3cgZXJyb3I7XG4gICAgfVxuICB9XG5cbiAgcHVibGljIGV4dHJhY3RSb3V0ZXMoY2hpbGRyZW46IEtOb2RlLktOb2RlW10sIHBhcmVudEd1YXJkPzogKCkgPT4gUHJvbWlzZTxib29sZWFuPiwgc2NvcGU/OiBTY29wZSk6IFJvdXRlQ29uZmlnW10ge1xuICAgIHJldHVybiB0ZW1wbGF0ZVJvdXRlcyhjaGlsZHJlbiwgc291cmNlID0+IHRoaXMuaW50ZXJwcmV0ZXIuZXhlY3V0ZShzb3VyY2UsIHNjb3BlKSwgcGFyZW50R3VhcmQgPyBbcGFyZW50R3VhcmRdIDogW10pO1xuICB9XG5cbiAgcHVibGljIHZpc2l0RG9jdHlwZUtOb2RlKF9ub2RlOiBLTm9kZS5Eb2N0eXBlKTogdm9pZCB7XG4gICAgcmV0dXJuO1xuICAgIC8vIHJldHVybiBkb2N1bWVudC5pbXBsZW1lbnRhdGlvbi5jcmVhdGVEb2N1bWVudFR5cGUoXCJodG1sXCIsIFwiXCIsIFwiXCIpO1xuICB9XG5cbiAgcHVibGljIGVycm9yKGNvZGU6IEtFcnJvckNvZGVUeXBlLCBhcmdzOiBhbnksIHRhZ05hbWU/OiBzdHJpbmcpOiB2b2lkIHtcbiAgICBpZiAodHlwZW9mIGFyZ3MgPT09IFwic3RyaW5nXCIpIGFyZ3MgPSB7IG1lc3NhZ2U6IGFyZ3MucmVwbGFjZShcIlJ1bnRpbWUgRXJyb3I6IFwiLCBcIlwiKSB9O1xuICAgIHRocm93IG5ldyBLYXNwZXJFcnJvcihjb2RlLCBhcmdzLCB7IHRhZzogdGFnTmFtZSB9KTtcbiAgfVxufVxuIiwiaW1wb3J0IHsgQ29tcG9uZW50Q2xhc3MsIENvbXBvbmVudFJlZ2lzdHJ5IH0gZnJvbSBcIi4vY29tcG9uZW50XCI7XG5pbXBvcnQgeyBUZW1wbGF0ZVBhcnNlciB9IGZyb20gXCIuL3RlbXBsYXRlLXBhcnNlclwiO1xuaW1wb3J0IHsgVHJhbnNwaWxlciB9IGZyb20gXCIuL3RyYW5zcGlsZXJcIjtcbmltcG9ydCAqIGFzIEtFcnJvckNvZGUgZnJvbSBcIi4vdHlwZXMvY29kZXNcIjtcbmltcG9ydCB7IEthc3BlckVycm9yIH0gZnJvbSBcIi4vdHlwZXMvZXJyb3JcIjtcbmltcG9ydCB0eXBlIHsgRXJyb3JIYW5kbGVyRm4gfSBmcm9tIFwiLi9lcnJvci1oYW5kbGVyXCI7XG5cbmV4cG9ydCBmdW5jdGlvbiBsYXp5KFxuICBpbXBvcnRlcjogKCkgPT4gUHJvbWlzZTxSZWNvcmQ8c3RyaW5nLCBDb21wb25lbnRDbGFzcz4+XG4pOiB7IGNvbXBvbmVudDogKCkgPT4gUHJvbWlzZTxDb21wb25lbnRDbGFzcz47IGxhenk6IHRydWUgfSB7XG4gIHJldHVybiB7XG4gICAgbGF6eTogdHJ1ZSxcbiAgICBjb21wb25lbnQ6ICgpID0+IGltcG9ydGVyKCkudGhlbigobSkgPT4gT2JqZWN0LnZhbHVlcyhtKVswXSksXG4gIH07XG59XG5cbmV4cG9ydCBmdW5jdGlvbiBleGVjdXRlKHNvdXJjZTogc3RyaW5nKTogc3RyaW5nIHtcbiAgY29uc3QgcGFyc2VyID0gbmV3IFRlbXBsYXRlUGFyc2VyKCk7XG4gIHRyeSB7XG4gICAgY29uc3Qgbm9kZXMgPSBwYXJzZXIucGFyc2Uoc291cmNlKTtcbiAgICByZXR1cm4gSlNPTi5zdHJpbmdpZnkobm9kZXMpO1xuICB9IGNhdGNoIChlKSB7XG4gICAgcmV0dXJuIEpTT04uc3RyaW5naWZ5KFtlIGluc3RhbmNlb2YgRXJyb3IgPyBlLm1lc3NhZ2UgOiBTdHJpbmcoZSldKTtcbiAgfVxufVxuXG5leHBvcnQgZnVuY3Rpb24gdHJhbnNwaWxlKFxuICBzb3VyY2U6IHN0cmluZyxcbiAgZW50aXR5PzogeyBba2V5OiBzdHJpbmddOiBhbnkgfSxcbiAgY29udGFpbmVyPzogSFRNTEVsZW1lbnQsXG4gIHJlZ2lzdHJ5PzogQ29tcG9uZW50UmVnaXN0cnlcbik6IE5vZGUge1xuICBjb25zdCBwYXJzZXIgPSBuZXcgVGVtcGxhdGVQYXJzZXIoKTtcbiAgY29uc3Qgbm9kZXMgPSBwYXJzZXIucGFyc2Uoc291cmNlKTtcbiAgY29uc3QgdHJhbnNwaWxlciA9IG5ldyBUcmFuc3BpbGVyKHsgcmVnaXN0cnk6IHJlZ2lzdHJ5IHx8IHt9IH0pO1xuICBjb25zdCByZXN1bHQgPSB0cmFuc3BpbGVyLnRyYW5zcGlsZShub2RlcywgZW50aXR5IHx8IHt9LCBjb250YWluZXIpO1xuICByZXR1cm4gcmVzdWx0O1xufVxuXG5leHBvcnQgaW50ZXJmYWNlIEthc3BlckNvbmZpZyB7XG4gIHJvb3Q/OiBzdHJpbmcgfCBIVE1MRWxlbWVudDtcbiAgZW50cnk/OiBzdHJpbmc7XG4gIGFyZ3M/OiBSZWNvcmQ8c3RyaW5nLCB1bmtub3duPjtcbiAgcmVnaXN0cnk6IENvbXBvbmVudFJlZ2lzdHJ5O1xuICBtb2RlPzogXCJkZXZlbG9wbWVudFwiIHwgXCJwcm9kdWN0aW9uXCI7XG4gIG9uRXJyb3I/OiBFcnJvckhhbmRsZXJGbjtcbn1cblxuZXhwb3J0IGZ1bmN0aW9uIGJvb3RzdHJhcChjb25maWc6IEthc3BlckNvbmZpZykge1xuICBjb25zdCByb290ID1cbiAgICB0eXBlb2YgY29uZmlnLnJvb3QgPT09IFwic3RyaW5nXCJcbiAgICAgID8gZG9jdW1lbnQucXVlcnlTZWxlY3Rvcihjb25maWcucm9vdClcbiAgICAgIDogY29uZmlnLnJvb3Q7XG5cbiAgaWYgKCFyb290KSB7XG4gICAgdGhyb3cgbmV3IEthc3BlckVycm9yKFxuICAgICAgS0Vycm9yQ29kZS5ST09UX0VMRU1FTlRfTk9UX0ZPVU5ELFxuICAgICAgeyByb290OiBjb25maWcucm9vdCB9XG4gICAgKTtcbiAgfVxuXG4gIGNvbnN0IGVudHJ5VGFnID0gY29uZmlnLmVudHJ5IHx8IFwia2FzcGVyLWFwcFwiO1xuICBpZiAoIWNvbmZpZy5yZWdpc3RyeVtlbnRyeVRhZ10pIHtcbiAgICB0aHJvdyBuZXcgS2FzcGVyRXJyb3IoXG4gICAgICBLRXJyb3JDb2RlLkVOVFJZX0NPTVBPTkVOVF9OT1RfRk9VTkQsXG4gICAgICB7IHRhZzogZW50cnlUYWcgfVxuICAgICk7XG4gIH1cblxuICBjb25zdCB0cmFuc3BpbGVyID0gbmV3IFRyYW5zcGlsZXIoeyByZWdpc3RyeTogY29uZmlnLnJlZ2lzdHJ5LCBvbkVycm9yOiBjb25maWcub25FcnJvciB9KTtcblxuICBpZiAoY29uZmlnLm1vZGUpIHtcbiAgICB0cmFuc3BpbGVyLm1vZGUgPSBjb25maWcubW9kZTtcbiAgfVxuXG4gIHJldHVybiB0cmFuc3BpbGVyLm1vdW50Um9vdChyb290LCBlbnRyeVRhZywgY29uZmlnLmFyZ3MpO1xufVxuIiwiaW1wb3J0IHR5cGUgeyBDb21wb25lbnQsIENvbXBvbmVudENsYXNzLCBDb21wb25lbnRSZWdpc3RyeSB9IGZyb20gXCIuL2NvbXBvbmVudFwiO1xuaW1wb3J0IHsgYm9vdHN0cmFwIH0gZnJvbSBcIi4va2FzcGVyXCI7XG5pbXBvcnQgeyBzaWduYWwsIHR5cGUgU2lnbmFsIH0gZnJvbSBcIi4vc2lnbmFsXCI7XG5cbmV4cG9ydCBpbnRlcmZhY2UgRWxlbWVudE9wdGlvbnMge1xuICBhdHRyaWJ1dGVzPzogcmVhZG9ubHkgc3RyaW5nW107XG4gIHJlZ2lzdHJ5PzogQ29tcG9uZW50UmVnaXN0cnk7XG4gIG1vZGU/OiBcImRldmVsb3BtZW50XCIgfCBcInByb2R1Y3Rpb25cIjtcbn1cblxuLyoqIEFkYXB0IGEgY29tcG9uZW50IHRvIHRoZSBuYXRpdmUgQ3VzdG9tIEVsZW1lbnRzIHJlZ2lzdHJ5IGluIGEgYnJvd3Nlci4gKi9cbmV4cG9ydCBmdW5jdGlvbiBrYXNwZXJFbGVtZW50KGNvbXBvbmVudDogQ29tcG9uZW50Q2xhc3MsIG9wdGlvbnM6IEVsZW1lbnRPcHRpb25zID0ge30pOiB0eXBlb2YgSFRNTEVsZW1lbnQge1xuICBjb25zdCBuYW1lcyA9IFsuLi5uZXcgU2V0KG9wdGlvbnMuYXR0cmlidXRlcyA/PyBbXSldO1xuICByZXR1cm4gY2xhc3MgZXh0ZW5kcyBIVE1MRWxlbWVudCB7XG4gICAgc3RhdGljIG9ic2VydmVkQXR0cmlidXRlcyA9IG5hbWVzO1xuICAgIHByaXZhdGUgYXBwPzogQ29tcG9uZW50O1xuICAgIHByaXZhdGUgbW91bnRpbmcgPSBmYWxzZTtcbiAgICBwcml2YXRlIGlucHV0czogUmVjb3JkPHN0cmluZywgU2lnbmFsPHN0cmluZyB8IG51bGw+PiA9IE9iamVjdC5jcmVhdGUobnVsbCk7XG5cbiAgICBjb25uZWN0ZWRDYWxsYmFjaygpIHtcbiAgICAgIGlmICh0aGlzLm1vdW50aW5nIHx8ICF0aGlzLmlzQ29ubmVjdGVkKSByZXR1cm47XG4gICAgICAvLyBBbiBlbmNsb3NpbmcgYXBwIGNhbiB0ZWFyIGRvd24gb3VyIGhvc3QgYmVmb3JlIGRpc2Nvbm5lY3Qgc2V0dGxlcy5cbiAgICAgIGlmICh0aGlzLmFwcCAmJiAhdGhpcy5hcHAuJGFib3J0Q29udHJvbGxlci5zaWduYWwuYWJvcnRlZCkgcmV0dXJuO1xuICAgICAgdGhpcy5tb3VudGluZyA9IHRydWU7XG4gICAgICB0aGlzLmFwcCA9IHVuZGVmaW5lZDtcbiAgICAgIHRoaXMuaW5wdXRzID0gT2JqZWN0LmNyZWF0ZShudWxsKTtcbiAgICAgIHRyeSB7XG4gICAgICAgIGZvciAoY29uc3QgbmFtZSBvZiBuYW1lcykgdGhpcy5pbnB1dHNbbmFtZV0gPSBzaWduYWwodGhpcy5nZXRBdHRyaWJ1dGUobmFtZSkpO1xuICAgICAgICB0aGlzLmFwcCA9IGJvb3RzdHJhcCh7XG4gICAgICAgICAgcm9vdDogdGhpcyxcbiAgICAgICAgICBlbnRyeTogXCJrYXNwZXJcIixcbiAgICAgICAgICByZWdpc3RyeTogeyAuLi5vcHRpb25zLnJlZ2lzdHJ5LCBrYXNwZXI6IHsgY29tcG9uZW50OiBjb21wb25lbnQgfSB9LFxuICAgICAgICAgIGFyZ3M6IHRoaXMuaW5wdXRzLFxuICAgICAgICAgIG1vZGU6IG9wdGlvbnMubW9kZSxcbiAgICAgICAgfSk7XG4gICAgICB9IGZpbmFsbHkge1xuICAgICAgICB0aGlzLm1vdW50aW5nID0gZmFsc2U7XG4gICAgICB9XG4gICAgfVxuXG4gICAgYXR0cmlidXRlQ2hhbmdlZENhbGxiYWNrKG5hbWU6IHN0cmluZywgX29sZFZhbHVlOiBzdHJpbmcgfCBudWxsLCB2YWx1ZTogc3RyaW5nIHwgbnVsbCkge1xuICAgICAgaWYgKHRoaXMuaW5wdXRzW25hbWVdKSB0aGlzLmlucHV0c1tuYW1lXS52YWx1ZSA9IHZhbHVlO1xuICAgIH1cblxuICAgIGRpc2Nvbm5lY3RlZENhbGxiYWNrKCkge1xuICAgICAgLy8gQSBzeW5jaHJvbm91cyBET00gbW92ZSBhbHNvIHRyaWdnZXJzIGRpc2Nvbm5lY3QgYW5kIHJlY29ubmVjdC5cbiAgICAgIGNvbnN0IHByZXZpb3VzID0gdGhpcy5hcHA7XG4gICAgICBxdWV1ZU1pY3JvdGFzaygoKSA9PiB7XG4gICAgICAgIGNvbnN0IGFwcCA9IHRoaXMuYXBwO1xuICAgICAgICBpZiAoIWFwcCkgcmV0dXJuO1xuICAgICAgICBpZiAodGhpcy5pc0Nvbm5lY3RlZCkge1xuICAgICAgICAgIGlmIChhcHAgPT09IHByZXZpb3VzICYmIGFwcC4kYWJvcnRDb250cm9sbGVyLnNpZ25hbC5hYm9ydGVkKSB0aGlzLmNvbm5lY3RlZENhbGxiYWNrKCk7XG4gICAgICAgICAgcmV0dXJuO1xuICAgICAgICB9XG4gICAgICAgIHRoaXMuYXBwID0gdW5kZWZpbmVkO1xuICAgICAgICB0aGlzLmlucHV0cyA9IE9iamVjdC5jcmVhdGUobnVsbCk7XG4gICAgICAgIGFwcC50cmFuc3BpbGVyPy5kZXN0cm95KHRoaXMpO1xuICAgICAgICAvLyBBIGRlc3Ryb3kgaG9vayBtYXkgaGF2ZSByZWNvbm5lY3RlZCBhbmQgbW91bnRlZCBhIHN1Y2Nlc3Nvci5cbiAgICAgICAgaWYgKCF0aGlzLmFwcCkgdGhpcy5yZXBsYWNlQ2hpbGRyZW4oKTtcbiAgICAgIH0pO1xuICAgIH1cbiAgfTtcbn1cbiJdLCJuYW1lcyI6WyJzZXR0bGUiLCJwZW5kaW5nIiwiZmx1c2giLCJydW4iLCJLRXJyb3JDb2RlLkNJUkNVTEFSX0NPTVBVVEVEIiwid2F0Y2giLCJsb2FkIiwiZGlzcG9zZWQiLCJmYWlsdXJlcyIsInJhd0VmZmVjdCIsInJhd0NvbXB1dGVkIiwiU2V0IiwiS0Vycm9yQ29kZS5VTkVYUEVDVEVEX1RPS0VOIiwiRXhwci5FYWNoIiwiRXhwci5CaW5hcnkiLCJFeHByLlZhcmlhYmxlIiwiRXhwci5Bc3NpZ24iLCJFeHByLkdldCIsIkV4cHIuU2V0IiwiS0Vycm9yQ29kZS5JTlZBTElEX0xWQUxVRSIsIkV4cHIuUGlwZWxpbmUiLCJFeHByLlRlcm5hcnkiLCJFeHByLk51bGxDb2FsZXNjaW5nIiwiTm9kZSIsIkV4cHIuTG9naWNhbCIsIkV4cHIuVHlwZW9mIiwiRXhwci5VbmFyeSIsIkV4cHIuUG9zdGZpeCIsIkV4cHIuTmV3IiwiRXhwci5TcHJlYWQiLCJFeHByLktleSIsIkV4cHIuQ2FsbCIsIkV4cHIuTGl0ZXJhbCIsIkV4cHIuVGVtcGxhdGUiLCJFeHByLkFycm93RnVuY3Rpb24iLCJFeHByLkdyb3VwaW5nIiwiRXhwci5MaXN0IiwiRXhwci5Wb2lkIiwiRXhwci5EZWJ1ZyIsIktFcnJvckNvZGUuRVhQRUNURURfRVhQUkVTU0lPTiIsIkV4cHIuRGljdGlvbmFyeSIsIktFcnJvckNvZGUuSU5WQUxJRF9ESUNUSU9OQVJZX0tFWSIsIktFcnJvckNvZGUuVU5URVJNSU5BVEVEX1NUUklORyIsIlV0aWxzLmlzRGlnaXQiLCJVdGlscy5pc0FscGhhTnVtZXJpYyIsIlV0aWxzLmlzQWxwaGEiLCJLRXJyb3JDb2RlLlVOVEVSTUlOQVRFRF9DT01NRU5UIiwiS0Vycm9yQ29kZS5VTkVYUEVDVEVEX0NIQVJBQ1RFUiIsIlBhcnNlciIsIktFcnJvckNvZGUuTk9UX0FfRlVOQ1RJT04iLCJLRXJyb3JDb2RlLklOVkFMSURfUFJFRklYX1JWQUxVRSIsIktFcnJvckNvZGUuSU5WQUxJRF9QT1NURklYX0xWQUxVRSIsIktFcnJvckNvZGUuVU5LTk9XTl9CSU5BUllfT1BFUkFUT1IiLCJLRXJyb3JDb2RlLlVOS05PV05fVU5BUllfT1BFUkFUT1IiLCJLRXJyb3JDb2RlLk5PVF9BX0NMQVNTIiwiRWxlbWVudCIsIktFcnJvckNvZGUuVU5FWFBFQ1RFRF9FT0YiLCJLRXJyb3JDb2RlLlVORVhQRUNURURfQ0xPU0lOR19UQUciLCJOb2RlLkRvY3R5cGUiLCJLRXJyb3JDb2RlLkVYUEVDVEVEX0NMT1NJTkdfVEFHIiwiS0Vycm9yQ29kZS5FWFBFQ1RFRF9UQUdfTkFNRSIsIktFcnJvckNvZGUuRVhQRUNURURfQ0xPU0lOR19CUkFDS0VUIiwiTm9kZS5FbGVtZW50IiwiS0Vycm9yQ29kZS5CTEFOS19BVFRSSUJVVEVfTkFNRSIsIk5vZGUuQXR0cmlidXRlIiwiTm9kZS5UZXh0IiwiY2F1c2UiLCJLRXJyb3JDb2RlLlJVTlRJTUVfRVJST1IiLCJlZmZlY3RzIiwiS0Vycm9yQ29kZS5NSVNTSU5HX1JFUVVJUkVEX0FUVFIiLCJzaWduYWwiLCJyZW1vdmUiLCJvYnNlcnZlIiwiZmFpbHVyZSIsImNvbnRlbnQiLCJwYXJlbnQiLCJLRXJyb3JDb2RlLk1VTFRJUExFX1NUUlVDVFVSQUxfRElSRUNUSVZFUyIsIktFcnJvckNvZGUuTUlTUExBQ0VEX0NPTkRJVElPTkFMIiwibW91bnQiLCJLRXJyb3JDb2RlLlJPT1RfRUxFTUVOVF9OT1RfRk9VTkQiLCJLRXJyb3JDb2RlLkVOVFJZX0NPTVBPTkVOVF9OT1RfRk9VTkQiXSwibWFwcGluZ3MiOiJBQVNBLElBQUksZ0JBQXVDO0FBTzNDLFNBQVMsVUFBVSxPQUFnQjtBQUNqQyxNQUFJO0FBQUUsV0FBTyxpQkFBaUIsUUFBUSxRQUFRLElBQUksTUFBTSxPQUFPLEtBQUssQ0FBQztBQUFBLEVBQUcsUUFDbEU7QUFBRSxXQUFPLElBQUksTUFBTSxlQUFlO0FBQUEsRUFBRztBQUM3QztBQUdBLE1BQU0sK0JBQStCLFFBQUE7QUFJckMsU0FBUyxPQUFPLEtBQXNCLE9BQWdCO0FBQ3BELFFBQU0sUUFBUSxJQUFJLE1BQUE7QUFDbEIsTUFBSSxnQkFBZ0IsSUFBSSxLQUFLLEdBQUcsSUFBSSxHQUFHLElBQUksS0FBSztBQUNsRDtBQUlBLGVBQWVBLFNBQU8sUUFBaUIsUUFBZ0I7QUFDckQsTUFBSTtBQUFFLFVBQU07QUFBQSxFQUFRLFNBQVMsT0FBTztBQUFFLFdBQU8sS0FBSztBQUFBLEVBQUc7QUFDdkQ7QUFFQSxTQUFTLGNBQWMsT0FBMkIsT0FBZ0I7QUFDaEUsY0FBWSxPQUFPLFVBQVUsS0FBSztBQUNwQztBQUVPLFNBQVMsY0FBYyxRQUFpQixPQUFnQixRQUFpQjtBQUM5RSxNQUFJLENBQUMsVUFBVyxPQUFPLFdBQVcsWUFBWSxPQUFPLFdBQVcsV0FBYTtBQUc3RSxNQUFJO0FBQ0YsUUFBSSxFQUFFLGtCQUFrQixVQUFVO0FBQ2hDLFlBQU0sT0FBUSxPQUFnQztBQUM5QyxVQUFJLE9BQU8sU0FBUyxXQUFZO0FBQ2hDLGVBQVMsUUFBUSxRQUFRLEVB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
