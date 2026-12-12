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
function runTask(instance, task) {
  try {
    observeResult(typeof task === "function" ? task() : instance[task]?.(), instance);
  } catch (error) {
    handleError(error, "render", instance);
  }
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
function isQueued(run) {
  return run?.cause !== void 0;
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
        const run = effects[effectIndex++];
        watcher = destinations = void 0;
        cause = run.cause;
        run.cause = void 0;
        try {
          run();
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
    const run = observer.fn;
    if (observer.deps[run.cursor] !== this) {
      const index = this.subscribers?.get(run);
      if (index !== void 0 && index < run.cursor) return;
      trim(observer, run.cursor);
      (this.subscribers ?? (this.subscribers = /* @__PURE__ */ new Map())).set(run, run.cursor);
      observer.deps.push(this);
    }
    run.cursor++;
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
    runTask(instance, "onDestroy");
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
    } catch (error) {
      handleError(error, "render", instance);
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
      for (const child of nodes) if (child.parentNode === parent) detach(child);
    });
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
    boundary.track(this.scopedEffect(expressions[0][1], () => {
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
    boundary.track(this.scopedEffect(each, () => {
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
        this.interpreter.execute(attr.value, listenerScope, false, (result) => observeResult(result, instance, report));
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
//# sourceMappingURL=data:application/json;charset=utf-8;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoia2FzcGVyLmpzIiwic291cmNlcyI6WyIuLi9zcmMvZXJyb3ItaGFuZGxlci50cyIsIi4uL3NyYy9hYm9ydC50cyIsIi4uL3NyYy90eXBlcy9jb2Rlcy50cyIsIi4uL3NyYy90eXBlcy9lcnJvci1jb2Rlcy50cyIsIi4uL3NyYy90eXBlcy9lcnJvci50cyIsIi4uL3NyYy9zaWduYWwudHMiLCIuLi9zcmMvcmVzb3VyY2UudHMiLCIuLi9zcmMvY29tcG9uZW50LnRzIiwiLi4vc3JjL3R5cGVzL2V4cHJlc3Npb25zLnRzIiwiLi4vc3JjL3R5cGVzL3Rva2VuLnRzIiwiLi4vc3JjL3R5cGVzL3Rva2VuLWlkcy50cyIsIi4uL3NyYy9leHByZXNzaW9uLXBhcnNlci50cyIsIi4uL3NyYy9pbnRlcnBvbGF0aW9uLnRzIiwiLi4vc3JjL3V0aWxzLnRzIiwiLi4vc3JjL3NjYW5uZXIudHMiLCIuLi9zcmMvc2NvcGUudHMiLCIuLi9zcmMvaW50ZXJwcmV0ZXIudHMiLCIuLi9zcmMvdHlwZXMvbm9kZXMudHMiLCIuLi9zcmMvdGVtcGxhdGUtcGFyc2VyLnRzIiwiLi4vc3JjL2RpYWdub3N0aWNzLnRzIiwiLi4vc3JjL2RvbS1saWZlY3ljbGUudHMiLCIuLi9zcmMvcm91dGVyLnRzIiwiLi4vc3JjL2V2ZW50cy50cyIsIi4uL3NyYy9zY2hlZHVsZXIudHMiLCIuLi9zcmMvY29udHJvbHMudHMiLCIuLi9zcmMvYXR0cmlidXRlcy50cyIsIi4uL3NyYy9sYXp5LnRzIiwiLi4vc3JjL2JvdW5kYXJ5LnRzIiwiLi4vc3JjL2tleWVkLnRzIiwiLi4vc3JjL3RlbXBsYXRlLWJpbmRpbmdzLnRzIiwiLi4vc3JjL3RyYW5zcGlsZXIudHMiLCIuLi9zcmMva2FzcGVyLnRzIiwiLi4vc3JjL2VsZW1lbnRzLnRzIl0sInNvdXJjZXNDb250ZW50IjpbIi8vLyA8cmVmZXJlbmNlIGxpYj1cImVzMjAyMS53ZWFrcmVmXCIgLz5cblxuaW1wb3J0IHR5cGUgeyBDb21wb25lbnQgfSBmcm9tIFwiLi9jb21wb25lbnRcIjtcblxuZXhwb3J0IHR5cGUgRXJyb3JQaGFzZSA9ICdyZW5kZXInIHwgJ3dhdGNoZXInIHwgJ2V2ZW50JztcblxuZXhwb3J0IHR5cGUgRXJyb3JIYW5kbGVyRm4gPSAoXG4gIGVycm9yOiBFcnJvcixcbiAgY29udGV4dDogeyBjb21wb25lbnQ/OiBhbnk7IHBoYXNlOiBFcnJvclBoYXNlIH1cbikgPT4gdm9pZDtcblxubGV0IGdsb2JhbEhhbmRsZXI6IEVycm9ySGFuZGxlckZuIHwgbnVsbCA9IG51bGw7XG5cbmV4cG9ydCBmdW5jdGlvbiBzZXRFcnJvckhhbmRsZXIoaGFuZGxlcjogRXJyb3JIYW5kbGVyRm4gfCB1bmRlZmluZWQpOiB2b2lkIHtcbiAgZ2xvYmFsSGFuZGxlciA9IGhhbmRsZXIgPz8gbnVsbDtcbn1cblxuLy8gVGhyb3duIHZhbHVlcyBtYXkgbGFjayBhIHByb3RvdHlwZSBvciB0aHJvdyBkdXJpbmcgY29udmVyc2lvbi5cbmZ1bmN0aW9uIG5vcm1hbGl6ZShlcnJvcjogdW5rbm93bikge1xuICB0cnkgeyByZXR1cm4gZXJyb3IgaW5zdGFuY2VvZiBFcnJvciA/IGVycm9yIDogbmV3IEVycm9yKFN0cmluZyhlcnJvcikpOyB9XG4gIGNhdGNoIHsgcmV0dXJuIG5ldyBFcnJvcihcIlVua25vd24gZXJyb3JcIik7IH1cbn1cblxudHlwZSBSZXBvcnQgPSAoZXJyb3I6IHVua25vd24pID0+IHZvaWQ7XG5jb25zdCBoYW5kbGVycyA9IC8qIEBfX1BVUkVfXyAqLyBuZXcgV2Vha01hcDxvYmplY3QsIFdlYWtNYXA8V2Vha1JlZjxvYmplY3Q+LCBSZXBvcnQ+PigpO1xuXG4vLyBBIHBlbmRpbmcgcHJvbWlzZSBjYW4gb3V0bGl2ZSBhbiBlbnRpcmUgYXBwLiBLZWVwIHRoZSByZXBvcnRlciBhbGl2ZSBvbmx5XG4vLyB3aGlsZSBib3RoIGl0cyBvd25lciBhbmQgdGhpcyBwYXJ0aWN1bGFyIHByb21pc2UgcmVhY3Rpb24gYXJlIHJlYWNoYWJsZS5cbmZ1bmN0aW9uIHJlamVjdChyZWY6IFdlYWtSZWY8b2JqZWN0PiwgZXJyb3I6IHVua25vd24pIHtcbiAgY29uc3Qgb3duZXIgPSByZWYuZGVyZWYoKTtcbiAgaWYgKG93bmVyKSBoYW5kbGVycy5nZXQob3duZXIpPy5nZXQocmVmKT8uKGVycm9yKTtcbn1cblxuLy8gS2VlcCBhd2FpdCBpbiBpdHMgb3duIGZyYW1lIHNvIGEgc3VzcGVuZGVkIGNvbnRpbnVhdGlvbiBjYW5ub3QgcmV0YWluIHRoZVxuLy8gb3duZXIuIE5hdGl2ZSBhc3NpbWlsYXRpb24gYWxzbyBoYW5kbGVzIHRoZW5hYmxlcyB3aXRob3V0IHJlYWRpbmcgdGhlbiB0d2ljZS5cbmFzeW5jIGZ1bmN0aW9uIHNldHRsZShyZXN1bHQ6IHVua25vd24sIHJlcG9ydDogUmVwb3J0KSB7XG4gIHRyeSB7IGF3YWl0IHJlc3VsdDsgfSBjYXRjaCAoZXJyb3IpIHsgcmVwb3J0KGVycm9yKTsgfVxufVxuXG5mdW5jdGlvbiByZW5kZXJGYWlsdXJlKG93bmVyOiBvYmplY3QgfCB1bmRlZmluZWQsIGVycm9yOiB1bmtub3duKSB7XG4gIGhhbmRsZUVycm9yKGVycm9yLCBcInJlbmRlclwiLCBvd25lcik7XG59XG5cbmV4cG9ydCBmdW5jdGlvbiBvYnNlcnZlUmVzdWx0KHJlc3VsdDogdW5rbm93biwgb3duZXI/OiBvYmplY3QsIHJlcG9ydD86IFJlcG9ydCkge1xuICBpZiAoIXJlc3VsdCB8fCAodHlwZW9mIHJlc3VsdCAhPT0gXCJvYmplY3RcIiAmJiB0eXBlb2YgcmVzdWx0ICE9PSBcImZ1bmN0aW9uXCIpKSByZXR1cm47XG4gIC8vIEF2b2lkIHNjaGVkdWxpbmcgd29yayBmb3Igc3luY2hyb25vdXMgb2JqZWN0IHJlc3VsdHMuIEZvciBhIGN1c3RvbVxuICAvLyB0aGVuYWJsZSwgcmVhZCB0aGUgbWV0aG9kIG9uY2UgYW5kIGtlZXAgb25seSBpdHMgYWRvcHRlZCBwcm9taXNlLlxuICB0cnkge1xuICAgIGlmICghKHJlc3VsdCBpbnN0YW5jZW9mIFByb21pc2UpKSB7XG4gICAgICBjb25zdCB0aGVuID0gKHJlc3VsdCBhcyBQcm9taXNlTGlrZTx1bmtub3duPikudGhlbjtcbiAgICAgIGlmICh0eXBlb2YgdGhlbiAhPT0gXCJmdW5jdGlvblwiKSByZXR1cm47XG4gICAgICByZXN1bHQgPSBQcm9taXNlLnJlc29sdmUoeyB0aGVuOiBGdW5jdGlvbi5wcm90b3R5cGUuYmluZC5jYWxsKHRoZW4sIHJlc3VsdCkgfSk7XG4gICAgfVxuICB9IGNhdGNoIChlcnJvcikge1xuICAgIHJlc3VsdCA9IFByb21pc2UucmVqZWN0KGVycm9yKTtcbiAgfVxuICByZXBvcnQgPz89IHJlbmRlckZhaWx1cmUuYmluZChudWxsLCBvd25lcik7XG4gIGlmIChvd25lciAmJiB0eXBlb2YgV2Vha1JlZiAhPT0gXCJ1bmRlZmluZWRcIikge1xuICAgIGxldCBwZW5kaW5nID0gaGFuZGxlcnMuZ2V0KG93bmVyKTtcbiAgICBpZiAoIXBlbmRpbmcpIGhhbmRsZXJzLnNldChvd25lciwgcGVuZGluZyA9IG5ldyBXZWFrTWFwKCkpO1xuICAgIGNvbnN0IHJlZiA9IG5ldyBXZWFrUmVmKG93bmVyKTtcbiAgICBwZW5kaW5nLnNldChyZWYsIHJlcG9ydCk7XG4gICAgLy8gQSBjbG9zdXJlIGhlcmUgY2FuIGNhcHR1cmUgb3duZXIgYWZ0ZXIgbWluaWZpZXIgaW5saW5pbmcuXG4gICAgcmVwb3J0ID0gcmVqZWN0LmJpbmQobnVsbCwgcmVmKTtcbiAgfVxuICB2b2lkIHNldHRsZShyZXN1bHQsIHJlcG9ydCk7XG59XG5cbmV4cG9ydCBmdW5jdGlvbiBydW5UYXNrKGluc3RhbmNlOiBDb21wb25lbnQgfCB1bmRlZmluZWQsIHRhc2s6ICgoKSA9PiB2b2lkKSB8IFwib25DaGFuZ2VzXCIgfCBcIm9uUmVuZGVyXCIgfCBcIm9uRGVzdHJveVwiKSB7XG4gIHRyeSB7XG4gICAgb2JzZXJ2ZVJlc3VsdCh0eXBlb2YgdGFzayA9PT0gXCJmdW5jdGlvblwiID8gdGFzaygpIDogaW5zdGFuY2VbdGFza10/LigpLCBpbnN0YW5jZSk7XG4gIH0gY2F0Y2ggKGVycm9yKSB7XG4gICAgaGFuZGxlRXJyb3IoZXJyb3IsIFwicmVuZGVyXCIsIGluc3RhbmNlKTtcbiAgfVxufVxuXG5leHBvcnQgZnVuY3Rpb24gaGFuZGxlRXJyb3IoZXJyb3I6IHVua25vd24sIHBoYXNlOiBFcnJvclBoYXNlLCBjb21wb25lbnQ/OiBhbnkpOiB2b2lkIHtcbiAgY29uc3QgZXJyID0gbm9ybWFsaXplKGVycm9yKTtcbiAgY29uc3QgbG9nID0gKCkgPT4ge1xuICAgIHRyeSB7IGNvbnNvbGUuZXJyb3IoYFtLYXNwZXJdIEVycm9yIGR1cmluZyAke3BoYXNlfTpgLCBlcnIpOyB9XG4gICAgY2F0Y2ggeyAvKiBhIGJyb2tlbiBsb2dnZXIgbXVzdCBub3QgaW50ZXJydXB0IG90aGVyIGFwcGxpY2F0aW9ucyAqLyB9XG4gIH07XG4gIGNvbnN0IGZhbGxiYWNrID0gKCkgPT4ge1xuICAgIHRyeSB7XG4gICAgICBjb25zdCBoYW5kbGVyID0gY29tcG9uZW50Py50cmFuc3BpbGVyPy5vbkVycm9yID8/IGdsb2JhbEhhbmRsZXI7XG4gICAgICBpZiAoaGFuZGxlcikgcmV0dXJuIG9ic2VydmVSZXN1bHQoaGFuZGxlcihlcnIsIHsgY29tcG9uZW50OiBjb21wb25lbnQsIHBoYXNlOiBwaGFzZSB9KSwgY29tcG9uZW50LCBsb2cpO1xuICAgIH0gY2F0Y2ggeyAvKiBsb2cgdGhlIG9yaWdpbmFsIGZhaWx1cmUgKi8gfVxuICAgIGxvZygpO1xuICB9O1xuICB0cnkge1xuICAgIGNvbnN0IGxvY2FsID0gY29tcG9uZW50Py5vbkVycm9yO1xuICAgIGlmICh0eXBlb2YgbG9jYWwgPT09IFwiZnVuY3Rpb25cIikgcmV0dXJuIG9ic2VydmVSZXN1bHQoUmVmbGVjdC5hcHBseShsb2NhbCwgY29tcG9uZW50LCBbZXJyLCBwaGFzZV0pLCBjb21wb25lbnQsIGZhbGxiYWNrKTtcbiAgfSBjYXRjaCB7IC8qIHRyeSB0aGUgYXBwbGljYXRpb24gaGFuZGxlciAqLyB9XG4gIGZhbGxiYWNrKCk7XG59XG4iLCIvLyBWOCBtYXkga2VlcCBldmVyeSByZWNlaXZlciBvbiB0aGUgY2FsbCBzdGFjayByZWFjaGFibGUgdmlhIHNpZ25hbC5yZWFzb24uXG4vLyBSZXNvbHZlIHRoZSBsYXp5IHN0YWNrIGJlZm9yZSBzaGFyaW5nIGEgZnJlc2ggY2FuY2VsbGF0aW9uIHdpdGggbGlzdGVuZXJzLlxuZXhwb3J0IGZ1bmN0aW9uIGFib3J0T3duZXIob3duZXI/OiBBYm9ydENvbnRyb2xsZXIpIHtcbiAgaWYgKCFvd25lcikgcmV0dXJuO1xuICBjb25zdCByZWFzb24gPSBuZXcgRE9NRXhjZXB0aW9uKFwiT3BlcmF0aW9uIGFib3J0ZWRcIiwgXCJBYm9ydEVycm9yXCIpO1xuICB0cnkgeyB2b2lkIHJlYXNvbi5zdGFjazsgfSBjYXRjaCB7IC8qIGN1c3RvbSBzdGFjayBmb3JtYXR0ZXIgKi8gfVxuICBvd25lci5hYm9ydChyZWFzb24pO1xufVxuIiwiLy8gR2VuZXJhdGVkIGZyb20gZXJyb3ItY29kZXMudHMgYnkgcG5wbSBnZW5lcmF0b3IuXG5leHBvcnQgY29uc3QgUk9PVF9FTEVNRU5UX05PVF9GT1VORCA9IFwiSzAwMS0xXCI7XG5leHBvcnQgY29uc3QgRU5UUllfQ09NUE9ORU5UX05PVF9GT1VORCA9IFwiSzAwMS0yXCI7XG5leHBvcnQgY29uc3QgVU5URVJNSU5BVEVEX0NPTU1FTlQgPSBcIkswMDItMVwiO1xuZXhwb3J0IGNvbnN0IFVOVEVSTUlOQVRFRF9TVFJJTkcgPSBcIkswMDItMlwiO1xuZXhwb3J0IGNvbnN0IFVORVhQRUNURURfQ0hBUkFDVEVSID0gXCJLMDAyLTNcIjtcbmV4cG9ydCBjb25zdCBVTkVYUEVDVEVEX0VPRiA9IFwiSzAwMy0xXCI7XG5leHBvcnQgY29uc3QgVU5FWFBFQ1RFRF9DTE9TSU5HX1RBRyA9IFwiSzAwMy0yXCI7XG5leHBvcnQgY29uc3QgRVhQRUNURURfVEFHX05BTUUgPSBcIkswMDMtM1wiO1xuZXhwb3J0IGNvbnN0IEVYUEVDVEVEX0NMT1NJTkdfQlJBQ0tFVCA9IFwiSzAwMy00XCI7XG5leHBvcnQgY29uc3QgRVhQRUNURURfQ0xPU0lOR19UQUcgPSBcIkswMDMtNVwiO1xuZXhwb3J0IGNvbnN0IEJMQU5LX0FUVFJJQlVURV9OQU1FID0gXCJLMDAzLTZcIjtcbmV4cG9ydCBjb25zdCBNSVNQTEFDRURfQ09ORElUSU9OQUwgPSBcIkswMDMtN1wiO1xuZXhwb3J0IGNvbnN0IERVUExJQ0FURV9JRiA9IFwiSzAwMy04XCI7XG5leHBvcnQgY29uc3QgTVVMVElQTEVfU1RSVUNUVVJBTF9ESVJFQ1RJVkVTID0gXCJLMDAzLTlcIjtcbmV4cG9ydCBjb25zdCBVTkVYUEVDVEVEX1RPS0VOID0gXCJLMDA0LTFcIjtcbmV4cG9ydCBjb25zdCBJTlZBTElEX0xWQUxVRSA9IFwiSzAwNC0yXCI7XG5leHBvcnQgY29uc3QgRVhQRUNURURfRVhQUkVTU0lPTiA9IFwiSzAwNC0zXCI7XG5leHBvcnQgY29uc3QgSU5WQUxJRF9ESUNUSU9OQVJZX0tFWSA9IFwiSzAwNC00XCI7XG5leHBvcnQgY29uc3QgSU5WQUxJRF9QT1NURklYX0xWQUxVRSA9IFwiSzAwNS0xXCI7XG5leHBvcnQgY29uc3QgVU5LTk9XTl9CSU5BUllfT1BFUkFUT1IgPSBcIkswMDUtMlwiO1xuZXhwb3J0IGNvbnN0IElOVkFMSURfUFJFRklYX1JWQUxVRSA9IFwiSzAwNS0zXCI7XG5leHBvcnQgY29uc3QgVU5LTk9XTl9VTkFSWV9PUEVSQVRPUiA9IFwiSzAwNS00XCI7XG5leHBvcnQgY29uc3QgTk9UX0FfRlVOQ1RJT04gPSBcIkswMDUtNVwiO1xuZXhwb3J0IGNvbnN0IE5PVF9BX0NMQVNTID0gXCJLMDA1LTZcIjtcbmV4cG9ydCBjb25zdCBDSVJDVUxBUl9DT01QVVRFRCA9IFwiSzAwNi0xXCI7XG5leHBvcnQgY29uc3QgUlVOVElNRV9FUlJPUiA9IFwiSzAwNy0xXCI7XG5leHBvcnQgY29uc3QgTUlTU0lOR19SRVFVSVJFRF9BVFRSID0gXCJLMDA3LTJcIjtcbiIsIi8vIFB1YmxpYyBuYW1lcywgdmFsdWVzIGFuZCBlbnVtZXJhdGlvbiBvcmRlci4gUnVuIHBucG0gZ2VuZXJhdG9yIGFmdGVyIGVkaXRpbmcuXG5leHBvcnQgY29uc3QgS0Vycm9yQ29kZSA9IHtcbiAgLy8gQm9vdHN0cmFwXG4gIFJPT1RfRUxFTUVOVF9OT1RfRk9VTkQ6IFwiSzAwMS0xXCIsXG4gIEVOVFJZX0NPTVBPTkVOVF9OT1RfRk9VTkQ6IFwiSzAwMS0yXCIsXG4gIC8vIFNjYW5uZXJcbiAgVU5URVJNSU5BVEVEX0NPTU1FTlQ6IFwiSzAwMi0xXCIsXG4gIFVOVEVSTUlOQVRFRF9TVFJJTkc6IFwiSzAwMi0yXCIsXG4gIFVORVhQRUNURURfQ0hBUkFDVEVSOiBcIkswMDItM1wiLFxuICAvLyBUZW1wbGF0ZSBQYXJzZXJcbiAgVU5FWFBFQ1RFRF9FT0Y6IFwiSzAwMy0xXCIsXG4gIFVORVhQRUNURURfQ0xPU0lOR19UQUc6IFwiSzAwMy0yXCIsXG4gIEVYUEVDVEVEX1RBR19OQU1FOiBcIkswMDMtM1wiLFxuICBFWFBFQ1RFRF9DTE9TSU5HX0JSQUNLRVQ6IFwiSzAwMy00XCIsXG4gIEVYUEVDVEVEX0NMT1NJTkdfVEFHOiBcIkswMDMtNVwiLFxuICBCTEFOS19BVFRSSUJVVEVfTkFNRTogXCJLMDAzLTZcIixcbiAgTUlTUExBQ0VEX0NPTkRJVElPTkFMOiBcIkswMDMtN1wiLFxuICBEVVBMSUNBVEVfSUY6IFwiSzAwMy04XCIsXG4gIE1VTFRJUExFX1NUUlVDVFVSQUxfRElSRUNUSVZFUzogXCJLMDAzLTlcIixcbiAgLy8gRXhwcmVzc2lvbiBQYXJzZXJcbiAgVU5FWFBFQ1RFRF9UT0tFTjogXCJLMDA0LTFcIixcbiAgSU5WQUxJRF9MVkFMVUU6IFwiSzAwNC0yXCIsXG4gIEVYUEVDVEVEX0VYUFJFU1NJT046IFwiSzAwNC0zXCIsXG4gIElOVkFMSURfRElDVElPTkFSWV9LRVk6IFwiSzAwNC00XCIsXG4gIC8vIEludGVycHJldGVyXG4gIElOVkFMSURfUE9TVEZJWF9MVkFMVUU6IFwiSzAwNS0xXCIsXG4gIFVOS05PV05fQklOQVJZX09QRVJBVE9SOiBcIkswMDUtMlwiLFxuICBJTlZBTElEX1BSRUZJWF9SVkFMVUU6IFwiSzAwNS0zXCIsXG4gIFVOS05PV05fVU5BUllfT1BFUkFUT1I6IFwiSzAwNS00XCIsXG4gIE5PVF9BX0ZVTkNUSU9OOiBcIkswMDUtNVwiLFxuICBOT1RfQV9DTEFTUzogXCJLMDA1LTZcIixcbiAgLy8gUmVhY3Rpdml0eVxuICBDSVJDVUxBUl9DT01QVVRFRDogXCJLMDA2LTFcIixcbiAgLy8gUnVudGltZVxuICBSVU5USU1FX0VSUk9SOiBcIkswMDctMVwiLFxuICBNSVNTSU5HX1JFUVVJUkVEX0FUVFI6IFwiSzAwNy0yXCIsXG59IGFzIGNvbnN0O1xuIiwiaW1wb3J0IHR5cGUgeyBLRXJyb3JDb2RlIH0gZnJvbSBcIi4vZXJyb3ItY29kZXNcIjtcbmV4cG9ydCB7IEtFcnJvckNvZGUgfSBmcm9tIFwiLi9lcnJvci1jb2Rlc1wiO1xuXG5leHBvcnQgdHlwZSBLRXJyb3JDb2RlVHlwZSA9ICh0eXBlb2YgS0Vycm9yQ29kZSlba2V5b2YgdHlwZW9mIEtFcnJvckNvZGVdO1xuXG5leHBvcnQgY29uc3QgRXJyb3JUZW1wbGF0ZXM6IFJlY29yZDxLRXJyb3JDb2RlVHlwZSwgKGFyZ3M6IGFueSkgPT4gc3RyaW5nPiA9IHtcbiAgXCJLMDAxLTFcIjogKGEpID0+IGBSb290IGVsZW1lbnQgbm90IGZvdW5kOiAke2Eucm9vdH1gLFxuICBcIkswMDEtMlwiOiAoYSkgPT4gYEVudHJ5IGNvbXBvbmVudCA8JHthLnRhZ30+IG5vdCBmb3VuZCBpbiByZWdpc3RyeS5gLFxuICBcbiAgXCJLMDAyLTFcIjogKCkgPT4gJ1VudGVybWluYXRlZCBjb21tZW50LiBFeHBlY3RlZCBcIiovXCInLFxuICBcIkswMDItMlwiOiAoYSkgPT4gYFVudGVybWluYXRlZCBzdHJpbmcuIEV4cGVjdGVkICR7YS5xdW90ZX1gLFxuICBcIkswMDItM1wiOiAoYSkgPT4gYFVuZXhwZWN0ZWQgY2hhcmFjdGVyICcke2EuY2hhcn0nYCxcblxuICBcIkswMDMtMVwiOiAoYSkgPT4gYFVuZXhwZWN0ZWQgZW5kIG9mIGZpbGUuICR7YS5lb2ZFcnJvcn1gLFxuICBcIkswMDMtMlwiOiAoKSA9PiBcIlVuZXhwZWN0ZWQgY2xvc2luZyB0YWdcIixcbiAgXCJLMDAzLTNcIjogKCkgPT4gXCJFeHBlY3RlZCBhIHRhZyBuYW1lXCIsXG4gIFwiSzAwMy00XCI6ICgpID0+IFwiRXhwZWN0ZWQgY2xvc2luZyB0YWcgPlwiLFxuICBcIkswMDMtNVwiOiAoYSkgPT4gYEV4cGVjdGVkIDwvJHthLm5hbWV9PmAsXG4gIFwiSzAwMy02XCI6ICgpID0+IFwiQmxhbmsgYXR0cmlidXRlIG5hbWVcIixcbiAgXCJLMDAzLTdcIjogKGEpID0+IGBAJHthLm5hbWV9IG11c3QgYmUgcHJlY2VkZWQgYnkgYW4gQGlmIG9yIEBlbHNlaWYgYmxvY2suYCxcbiAgXCJLMDAzLThcIjogKCkgPT4gXCJVc2Ugb25seSBvbmUgb2YgQGlmLCBAZWxzZWlmIG9yIEBlbHNlIHBlciBlbGVtZW50LlwiLFxuICBcIkswMDMtOVwiOiAoKSA9PiBcIk11bHRpcGxlIHN0cnVjdHVyYWwgZGlyZWN0aXZlcy4gTmVzdCBAaWYgYW5kIEBlYWNoIHVzaW5nIDx2b2lkPi5cIixcblxuICBcIkswMDQtMVwiOiAoYSkgPT4gYCR7YS5tZXNzYWdlfSwgdW5leHBlY3RlZCB0b2tlbiBcIiR7YS50b2tlbn1cImAsXG4gIFwiSzAwNC0yXCI6ICgpID0+IFwiSW52YWxpZCBhc3NpZ25tZW50IHRhcmdldC5cIixcbiAgXCJLMDA0LTNcIjogKGEpID0+IGBFeHBlY3RlZCBleHByZXNzaW9uLCB1bmV4cGVjdGVkIHRva2VuIFwiJHthLnRva2VufVwiYCxcbiAgXCJLMDA0LTRcIjogKGEpID0+IGBFeHBlY3RlZCBhIHN0cmluZywgbnVtYmVyIG9yIGlkZW50aWZpZXIgYXMga2V5LCB1bmV4cGVjdGVkIHRva2VuICR7YS50b2tlbn1gLFxuXG4gIFwiSzAwNS0xXCI6IChhKSA9PiBgSW52YWxpZCBwb3N0Zml4IHRhcmdldDogJHthLmVudGl0eX1gLFxuICBcIkswMDUtMlwiOiAoYSkgPT4gYFVua25vd24gYmluYXJ5IG9wZXJhdG9yICR7YS5vcGVyYXRvcn1gLFxuICBcIkswMDUtM1wiOiAoYSkgPT4gYEludmFsaWQgcHJlZml4IHRhcmdldDogJHthLnJpZ2h0fWAsXG4gIFwiSzAwNS00XCI6IChhKSA9PiBgVW5rbm93biB1bmFyeSBvcGVyYXRvciAke2Eub3BlcmF0b3J9YCxcbiAgXCJLMDA1LTVcIjogKGEpID0+IGAke2EuY2FsbGVlfSBpcyBub3QgYSBmdW5jdGlvbmAsXG4gIFwiSzAwNS02XCI6IChhKSA9PiBgJyR7YS5jbGF6en0nIGlzIG5vdCBhIGNvbnN0cnVjdG9yLmAsXG5cbiAgXCJLMDA2LTFcIjogKCkgPT4gXCJDaXJjdWxhciBkZXBlbmRlbmN5IGRldGVjdGVkIGluIGNvbXB1dGVkIHNpZ25hbFwiLFxuXG4gIFwiSzAwNy0xXCI6IChhKSA9PiBhLm1lc3NhZ2UsXG4gIFwiSzAwNy0yXCI6IChhKSA9PiBhLm1lc3NhZ2UsXG59O1xuXG5mdW5jdGlvbiBjb2RlU25pcHBldChzb3VyY2U6IHN0cmluZywgbGluZTogbnVtYmVyLCBjb2w6IG51bWJlcik6IHN0cmluZyB7XG4gIGNvbnN0IGxpbmVzID0gc291cmNlLnNwbGl0KFwiXFxuXCIpO1xuICBjb25zdCBlcnJvckxpbmUgPSBsaW5lIC0gMTtcbiAgY29uc3Qgc3RhcnQgPSBNYXRoLm1heCgwLCBlcnJvckxpbmUgLSAyKTtcblxuICBsZXQgcmVzdWx0ID0gXCJcIjtcbiAgZm9yIChsZXQgaSA9IHN0YXJ0OyBpIDwgbGluZXMubGVuZ3RoICYmIGkgPD0gZXJyb3JMaW5lICsgMjsgaSsrKSB7XG4gICAgcmVzdWx0ICs9IGBcXG4gICR7aSA9PT0gZXJyb3JMaW5lID8gXCI+XCIgOiBcIiBcIn0gfCAke2xpbmVzW2ldfWA7XG4gICAgaWYgKGkgPT09IGVycm9yTGluZSAmJiBjb2wgPiAwKSByZXN1bHQgKz0gXCJcXG5cIiArIFwiIFwiLnJlcGVhdCg1ICsgY29sKSArIFwiXlwiO1xuICB9XG4gIHJldHVybiByZXN1bHQ7XG59XG5cbmV4cG9ydCBpbnRlcmZhY2UgS2FzcGVyRXJyb3JPcHRpb25zIHtcbiAgbGluZT86IG51bWJlcjtcbiAgY29sPzogbnVtYmVyO1xuICB0YWc/OiBzdHJpbmc7XG4gIHNvdXJjZT86IHN0cmluZztcbn1cblxuZXhwb3J0IGludGVyZmFjZSBLYXNwZXJEaWFnbm9zdGljIHtcbiAgY29kZTogS0Vycm9yQ29kZVR5cGU7XG4gIG1lc3NhZ2U6IHN0cmluZztcbiAgZmlsZT86IHN0cmluZztcbiAgbGluZT86IG51bWJlcjtcbiAgY29sdW1uPzogbnVtYmVyO1xuICBjb21wb25lbnQ/OiBzdHJpbmc7XG4gIHRhZz86IHN0cmluZztcbiAgZGlyZWN0aXZlPzogc3RyaW5nO1xuICBoaW50Pzogc3RyaW5nO1xufVxuXG5leHBvcnQgY2xhc3MgS2FzcGVyRXJyb3IgZXh0ZW5kcyBFcnJvciB7XG4gIHB1YmxpYyBsaW5lPzogbnVtYmVyO1xuICBwdWJsaWMgY29sPzogbnVtYmVyO1xuICBwdWJsaWMgdGFnTmFtZT86IHN0cmluZztcbiAgcHVibGljIGZpbGU/OiBzdHJpbmc7XG4gIHB1YmxpYyBjb21wb25lbnQ/OiBzdHJpbmc7XG4gIHB1YmxpYyBkaXJlY3RpdmU/OiBzdHJpbmc7XG4gIHB1YmxpYyBoaW50Pzogc3RyaW5nO1xuICBwdWJsaWMgY2F1c2U/OiB1bmtub3duO1xuXG4gIGNvbnN0cnVjdG9yKFxuICAgIHB1YmxpYyBjb2RlOiBLRXJyb3JDb2RlVHlwZSxcbiAgICBwdWJsaWMgYXJnczogYW55ID0ge30sXG4gICAgb3B0aW9uczogS2FzcGVyRXJyb3JPcHRpb25zID0ge31cbiAgKSB7XG4gICAgY29uc3QgeyBsaW5lLCBjb2wsIHRhZywgc291cmNlIH0gPSBvcHRpb25zO1xuXG4gICAgY29uc3QgaXNEZXYgPVxuICAgICAgdHlwZW9mIHByb2Nlc3MgIT09IFwidW5kZWZpbmVkXCJcbiAgICAgICAgPyBwcm9jZXNzLmVudi5OT0RFX0VOViAhPT0gXCJwcm9kdWN0aW9uXCJcbiAgICAgICAgOiAoaW1wb3J0Lm1ldGEgYXMgYW55KS5lbnY/Lk1PREUgIT09IFwicHJvZHVjdGlvblwiO1xuXG4gICAgY29uc3QgdGVtcGxhdGUgPSBFcnJvclRlbXBsYXRlc1tjb2RlXTtcbiAgICBjb25zdCBtZXNzYWdlID0gdGVtcGxhdGVcbiAgICAgID8gdGVtcGxhdGUoYXJncylcbiAgICAgIDogKHR5cGVvZiBhcmdzID09PSAnc3RyaW5nJyA/IGFyZ3MgOiBcIlVua25vd24gZXJyb3JcIik7XG5cbiAgICBsZXQgdGV4dCA9IGBbJHtjb2RlfV0gJHttZXNzYWdlfWA7XG4gICAgaWYgKHRhZykgdGV4dCArPSBgXFxuICBhdCA8JHt0YWd9PmA7XG4gICAgaWYgKGxpbmUgIT09IHVuZGVmaW5lZCAmJiBzb3VyY2UpIHRleHQgKz0gY29kZVNuaXBwZXQoc291cmNlLCBsaW5lLCBjb2wgPz8gMCk7XG4gICAgaWYgKGlzRGV2KSB0ZXh0ICs9IGBcXG5cXG5TZWU6IGh0dHBzOi8va2FzcGVyanMudG9wL3JlZmVyZW5jZS9lcnJvcnMjJHtjb2RlLnRvTG93ZXJDYXNlKCkucmVwbGFjZShcIi5cIiwgXCJcIil9XFxuYDtcbiAgICBzdXBlcih0ZXh0KTtcbiAgICB0aGlzLm5hbWUgPSBcIkthc3BlckVycm9yXCI7XG4gICAgdGhpcy5saW5lID0gbGluZTtcbiAgICB0aGlzLmNvbCA9IGNvbDtcbiAgICB0aGlzLnRhZ05hbWUgPSB0YWc7XG4gIH1cblxuICBwdWJsaWMgdG9KU09OKCk6IEthc3BlckRpYWdub3N0aWMge1xuICAgIGNvbnN0IHsgY29kZSwgbWVzc2FnZSwgZmlsZSwgbGluZSwgY29sLCBjb21wb25lbnQsIHRhZ05hbWUsIGRpcmVjdGl2ZSwgaGludCB9ID0gdGhpcztcbiAgICAvLyBEbyBub3Qgc2VyaWFsaXplIHVzZXIgYXJndW1lbnRzLCBET00gb2JqZWN0cyBvciBjaXJjdWxhciBlcnJvciBjYXVzZXMuXG4gICAgcmV0dXJuIHsgY29kZTogY29kZSwgbWVzc2FnZTogbWVzc2FnZSwgZmlsZTogZmlsZSwgbGluZTogbGluZSwgY29sdW1uOiBjb2wsXG4gICAgICBjb21wb25lbnQ6IGNvbXBvbmVudCwgdGFnOiB0YWdOYW1lLCBkaXJlY3RpdmU6IGRpcmVjdGl2ZSwgaGludDogaGludCB9O1xuICB9XG5cbiAgcHVibGljIHdpdGhUYWcodGFnTmFtZTogc3RyaW5nKTogdGhpcyB7XG4gICAgaWYgKCF0aGlzLnRhZ05hbWUpIHtcbiAgICAgIHRoaXMudGFnTmFtZSA9IHRhZ05hbWU7XG4gICAgICB0aGlzLm1lc3NhZ2UgKz0gYFxcbiAgYXQgPCR7dGFnTmFtZX0+YDtcbiAgICB9XG4gICAgcmV0dXJuIHRoaXM7XG4gIH1cbn1cbiIsImltcG9ydCAqIGFzIEtFcnJvckNvZGUgZnJvbSBcIi4vdHlwZXMvY29kZXNcIjtcbmltcG9ydCB7IEthc3BlckVycm9yIH0gZnJvbSBcIi4vdHlwZXMvZXJyb3JcIjtcbmltcG9ydCB7IG9ic2VydmVSZXN1bHQsIGhhbmRsZUVycm9yIH0gZnJvbSBcIi4vZXJyb3ItaGFuZGxlclwiO1xuXG50eXBlIExpc3RlbmVyID0gKCkgPT4gdm9pZDtcbnR5cGUgU3Vic2NyaWJlciA9IExpc3RlbmVyICYgeyBkZXJpdmVkPzogQ29tcHV0ZWRTaWduYWw8YW55PjsgY2F1c2U/OiBXcml0ZSB8IG51bGw7IGN1cnNvcj86IG51bWJlciB9O1xuXG5leHBvcnQgZnVuY3Rpb24gaXNRdWV1ZWQocnVuPzogU3Vic2NyaWJlcikge1xuICByZXR1cm4gcnVuPy5jYXVzZSAhPT0gdW5kZWZpbmVkO1xufVxuXG5pbnRlcmZhY2UgT2JzZXJ2ZXIge1xuICBmbjogU3Vic2NyaWJlcjtcbiAgZGVwczogU2lnbmFsPGFueT5bXTtcbiAgc3RvcHBlZDogYm9vbGVhbjtcbn1cbmxldCBhY3RpdmVFZmZlY3Q6IE9ic2VydmVyIHwgdW5kZWZpbmVkO1xuXG4vLyBBIHN0cnVjdHVyYWwgcmVuZGVyIG1heSBiZSBjYW5jZWxlZC4gTGVhdmUgdGhlIGN1cnJlbnQgYmluZGluZydzXG4vLyBzdWJzY3JpcHRpb25zIGludGFjdCB1bnRpbCBpdCBpcyBhY3R1YWxseSByZWZyZXNoZWQgb3IgZGlzcG9zZWQuXG5leHBvcnQgZnVuY3Rpb24gcmV0YWluRGVwZW5kZW5jaWVzKCkge1xuICBpZiAoYWN0aXZlRWZmZWN0KSBhY3RpdmVFZmZlY3QuZm4uY3Vyc29yID0gYWN0aXZlRWZmZWN0LmRlcHMubGVuZ3RoO1xufVxuXG5mdW5jdGlvbiB0cmltKG9ic2VydmVyOiBPYnNlcnZlciwgbGVuZ3RoOiBudW1iZXIpIHtcbiAgd2hpbGUgKG9ic2VydmVyLmRlcHMubGVuZ3RoID4gbGVuZ3RoKSBvYnNlcnZlci5kZXBzLnBvcCgpIS51bnN1YnNjcmliZShvYnNlcnZlci5mbik7XG59XG5cbmV4cG9ydCBmdW5jdGlvbiB1bnRyYWNrZWQ8VD4oZm46ICgpID0+IFQpOiBUIHtcbiAgY29uc3QgcGFyZW50ID0gYWN0aXZlRWZmZWN0O1xuICBhY3RpdmVFZmZlY3QgPSB1bmRlZmluZWQ7XG4gIHRyeSB7IHJldHVybiBmbigpOyB9IGZpbmFsbHkgeyBhY3RpdmVFZmZlY3QgPSBwYXJlbnQ7IH1cbn1cblxubGV0IGJhdGNoaW5nID0gZmFsc2U7XG5sZXQgZmx1c2hpbmcgPSBmYWxzZTtcbmNvbnN0IGNvbXB1dGVkUXVldWU6IENvbXB1dGVkU2lnbmFsPGFueT5bXSA9IFtdO1xubGV0IGdlbmVyYXRpb24gPSAxO1xubGV0IG1hcmtJbmRleCA9IDA7XG5sZXQgc2V0dGxpbmcgPSBmYWxzZTtcbmxldCBuZXN0aW5nID0gMDtcbmxldCBsaW1pdDogRXJyb3IgfCB1bmRlZmluZWQ7XG5sZXQgc2V0dGxlbWVudCA9IDA7XG4vLyBEaXJlY3QgcmVhZHMgY2FuIHRocm93IGltbWVkaWF0ZWx5LiBTdXJmYWNlIHRoZSBmaXJzdCBxdWV1ZWQgZmFpbHVyZSBhZnRlclxuLy8gYWxsIG90aGVyIHN1YnNjcmliZXJzIGhhdmUgaGFkIGEgY2hhbmNlIHRvIHJ1bi5cbmxldCBmYWlsdXJlOiB7IGVycm9yOiB1bmtub3duIH0gfCB1bmRlZmluZWQ7XG5jb25zdCBlZmZlY3RzOiBTdWJzY3JpYmVyW10gPSBbXTtcbmNvbnN0IG5vdGlmaWNhdGlvbnM6IExpc3RlbmVyW10gPSBbXTtcbi8vIFB1cmUgY29tcHV0ZWQgcHJvcGFnYXRpb24gcGFzc2VzIHRoZSBpbmNvbWluZyBsaW5rIHRocm91Z2ggdW5jaGFuZ2VkLlxuLy8gQ291bnQgZWFjaCBkZXN0aW5hdGlvbiBvbmNlIHBlciBydW4sIGtlZXBpbmcgaW5kaXZpZHVhbCBub3RpZmljYXRpb25zIGRpc3RpbmN0LlxudHlwZSBXcml0ZSA9IHsgdGFyZ2V0OiBTaWduYWw8YW55PjsgcGFyZW50OiBXcml0ZSB8IG51bGw7IHJlcGxheXM/OiBudW1iZXIgfTtcbmxldCBjYXVzZTogV3JpdGUgfCBudWxsID0gbnVsbDtcbmxldCBkZXN0aW5hdGlvbnM6IChXcml0ZSAmIHsgb3RoZXJzPzogU2V0PFNpZ25hbDxhbnk+PiB9KSB8IHVuZGVmaW5lZDtcbmxldCBydW5zOiBNYXA8U2lnbmFsPGFueT4sIG51bWJlcj4gfCB1bmRlZmluZWQ7XG5sZXQgd2F0Y2hlcjogV2F0Y2hlcjxhbnk+IHwgdW5kZWZpbmVkO1xubGV0IGJsb2NrZWQ6IE1hcDxXYXRjaGVyPGFueT4sIFdyaXRlPiB8IHVuZGVmaW5lZDtcblxuZnVuY3Rpb24gZmlyc3RXcml0ZSh0YXJnZXQ6IFNpZ25hbDxhbnk+LCBsaW5rOiBXcml0ZSB8IG51bGwpIHtcbiAgbGV0IGZpcnN0OiBXcml0ZSB8IHVuZGVmaW5lZDtcbiAgZm9yICg7IGxpbms7IGxpbmsgPSBsaW5rLnBhcmVudCkgaWYgKGxpbmsudGFyZ2V0ID09PSB0YXJnZXQpIGZpcnN0ID0gbGluaztcbiAgcmV0dXJuIGZpcnN0O1xufVxuXG5mdW5jdGlvbiB0cmFjZVdyaXRlKHRhcmdldDogU2lnbmFsPGFueT4pIHtcbiAgaWYgKCFmbHVzaGluZyAmJiAhc2V0dGxpbmcpIHJldHVybiBudWxsO1xuICBjb25zdCBsaW5rID0geyB0YXJnZXQ6IHRhcmdldCwgcGFyZW50OiBjYXVzZSB9O1xuICBpZiAoZGVzdGluYXRpb25zPy50YXJnZXQgPT09IHRhcmdldCB8fCBkZXN0aW5hdGlvbnM/Lm90aGVycz8uaGFzKHRhcmdldCkpIHJldHVybiBsaW5rO1xuICBpZiAoY2F1c2UpIHtcbiAgICBydW5zID8/PSBuZXcgTWFwKCk7XG4gICAgY29uc3QgY291bnQgPSBydW5zLmdldCh0YXJnZXQpID8/IDA7XG4gICAgLy8gT25seSBpbnNwZWN0IGFuY2VzdHJ5IGZvciBmcmVxdWVudGx5IHdyaXR0ZW4gc2lnbmFscy4gQ2hhcmdlIHRoZVxuICAgIC8vIG9yaWdpbmFsIHdyaXRlLCBrZWVwaW5nIGluZGVwZW5kZW50IHVwZGF0ZXMgaW4gb25lIGJhdGNoIHNlcGFyYXRlLlxuICAgIGlmIChjb3VudCA+PSAxMDApIHtcbiAgICAgIGNvbnN0IGZpcnN0ID0gZmlyc3RXcml0ZSh0YXJnZXQsIGNhdXNlKTtcbiAgICAgIGlmIChmaXJzdCAmJiAoZmlyc3QucmVwbGF5cyA9IChmaXJzdC5yZXBsYXlzID8/IDApICsgMSkgPj0gMTAwKSB7XG4gICAgICAgIGlmICh3YXRjaGVyKSAoYmxvY2tlZCA/Pz0gbmV3IE1hcCgpKS5zZXQod2F0Y2hlciwgZmlyc3QpO1xuICAgICAgICB0aHJvdyBFcnJvcihcIlJlY3Vyc2l2ZSBzaWduYWwgdXBkYXRlIGxpbWl0IGV4Y2VlZGVkXCIpO1xuICAgICAgfVxuICAgIH1cbiAgICBydW5zLnNldCh0YXJnZXQsIGNvdW50ICsgMSk7XG4gIH1cbiAgaWYgKCFkZXN0aW5hdGlvbnMpIGRlc3RpbmF0aW9ucyA9IGxpbms7XG4gIGVsc2UgKGRlc3RpbmF0aW9ucy5vdGhlcnMgPz89IG5ldyBTZXQoKSkuYWRkKHRhcmdldCk7XG4gIHJldHVybiBsaW5rO1xufVxuXG4vLyBEcmFpbiBvbmx5IGRlcml2ZWQgdmFsdWVzLiBBIHJlYWQgaW5zaWRlIGEgYmF0Y2ggbXVzdCBub3QgcmVsZWFzZSBwZW5kaW5nXG4vLyBlZmZlY3RzIG9yIHdhdGNoZXJzLiBJdGVyYXRpb24gaW5jbHVkZXMgbmV3IHdvcmsgYXBwZW5kZWQgYnkgZWFybGllciBpdGVtcy5cbmZ1bmN0aW9uIHNldHRsZSh0YXJnZXQ/OiBDb21wdXRlZFNpZ25hbDxhbnk+KSB7XG4gIHdoaWxlIChtYXJrSW5kZXggPCBjb21wdXRlZFF1ZXVlLmxlbmd0aCkgY29tcHV0ZWRRdWV1ZVttYXJrSW5kZXgrK10ubWFya0RlcGVuZGVudHMoKTtcbiAgLy8gQW4gZXhwbGljaXQgcmVhZCBpbnNpZGUgYSBiYXRjaCBzaG91bGQgbm90IGV4cG9zZSBpbnRlcm1lZGlhdGUgdmFsdWVzXG4gIC8vIGZyb20gdW5yZWxhdGVkIGJyYW5jaGVzLiBXYWxrIG9ubHkgdGhlIHJlcXVlc3RlZCBpbnB1dHMsIHdpdGhvdXQgcmVjdXJzaW9uLlxuICBsZXQgbmVlZGVkOiBTZXQ8Q29tcHV0ZWRTaWduYWw8YW55Pj4gfCB1bmRlZmluZWQ7XG4gIGlmICh0YXJnZXQpIHtcbiAgICBpZiAodGFyZ2V0Lm1hcmtlZCAhPT0gZ2VuZXJhdGlvbikgcmV0dXJuO1xuICAgIG5lZWRlZCA9IG5ldyBTZXQoW3RhcmdldF0pO1xuICAgIGZvciAoY29uc3Qgbm9kZSBvZiBuZWVkZWQpIHtcbiAgICAgIGZvciAoY29uc3QgaW5wdXQgb2Ygbm9kZS5pbnB1dHMpIHtcbiAgICAgICAgaWYgKGlucHV0IGluc3RhbmNlb2YgQ29tcHV0ZWRTaWduYWwgJiYgaW5wdXQubWFya2VkID09PSBnZW5lcmF0aW9uKSBuZWVkZWQuYWRkKGlucHV0KTtcbiAgICAgIH1cbiAgICB9XG4gIH1cbiAgc2V0dGxpbmcgPSB0cnVlO1xuICBzZXR0bGVtZW50Kys7XG4gIGZvciAoY29uc3QgaXRlbSBvZiBjb21wdXRlZFF1ZXVlKSB7XG4gICAgaWYgKCFpdGVtLmRpcnR5IHx8IChuZWVkZWQgJiYgIW5lZWRlZC5oYXMoaXRlbSkpKSBjb250aW51ZTtcbiAgICB0cnkgeyBpdGVtLnJlZnJlc2goKTsgfSBjYXRjaCAoZXJyb3IpIHtcbiAgICAgIGZhaWx1cmUgPz89IHsgZXJyb3I6IGVycm9yIH07XG4gICAgfVxuICB9XG4gIHNldHRsaW5nID0gZmFsc2U7XG4gIGlmICghdGFyZ2V0KSB7XG4gICAgbWFya0luZGV4ID0gY29tcHV0ZWRRdWV1ZS5sZW5ndGggPSAwO1xuICAgIGdlbmVyYXRpb24rKztcbiAgfVxufVxuXG5mdW5jdGlvbiBmbHVzaCgpIHtcbiAgaWYgKGJhdGNoaW5nIHx8IGZsdXNoaW5nKSByZXR1cm47XG4gIGZsdXNoaW5nID0gdHJ1ZTtcbiAgY29uc3QgcGFyZW50ID0gYWN0aXZlRWZmZWN0O1xuICBhY3RpdmVFZmZlY3QgPSB1bmRlZmluZWQ7XG4gIGxldCBlZmZlY3RJbmRleCA9IDAsIGluZGV4ID0gMDtcbiAgdHJ5IHtcbiAgICB3aGlsZSAodHJ1ZSkge1xuICAgICAgaWYgKGNvbXB1dGVkUXVldWUubGVuZ3RoKSBzZXR0bGUoKTtcbiAgICAgIGlmIChlZmZlY3RJbmRleCA8IGVmZmVjdHMubGVuZ3RoKSB7XG4gICAgICAgIGNvbnN0IHJ1biA9IGVmZmVjdHNbZWZmZWN0SW5kZXgrK107XG4gICAgICAgIHdhdGNoZXIgPSBkZXN0aW5hdGlvbnMgPSB1bmRlZmluZWQ7XG4gICAgICAgIGNhdXNlID0gcnVuLmNhdXNlITtcbiAgICAgICAgcnVuLmNhdXNlID0gdW5kZWZpbmVkO1xuICAgICAgICB0cnkgeyBydW4oKTsgfSBjYXRjaCAoZXJyb3IpIHtcbiAgICAgICAgICBmYWlsdXJlID8/PSB7IGVycm9yOiBlcnJvciB9O1xuICAgICAgICB9XG4gICAgICB9IGVsc2UgaWYgKGluZGV4IDwgbm90aWZpY2F0aW9ucy5sZW5ndGgpIHtcbiAgICAgICAgdHJ5IHsgbm90aWZpY2F0aW9uc1tpbmRleCsrXSgpOyB9IGNhdGNoIChlcnJvcikgeyB3YXRjaGVyRXJyb3IoZXJyb3IpOyB9XG4gICAgICB9IGVsc2UgYnJlYWs7XG4gICAgfVxuICB9IGZpbmFsbHkge1xuICAgIGNhdXNlID0gbnVsbDtcbiAgICB3YXRjaGVyID0gZGVzdGluYXRpb25zID0gcnVucyA9IGJsb2NrZWQgPSB1bmRlZmluZWQ7XG4gICAgZWZmZWN0cy5sZW5ndGggPSBub3RpZmljYXRpb25zLmxlbmd0aCA9IDA7XG4gICAgYWN0aXZlRWZmZWN0ID0gcGFyZW50O1xuICAgIGZsdXNoaW5nID0gZmFsc2U7XG4gIH1cbiAgaWYgKGZhaWx1cmUpIHtcbiAgICBjb25zdCB7IGVycm9yIH0gPSBmYWlsdXJlO1xuICAgIGZhaWx1cmUgPSB1bmRlZmluZWQ7XG4gICAgdGhyb3cgZXJyb3I7XG4gIH1cbn1cblxuZnVuY3Rpb24gd2F0Y2hlckVycm9yKGVycm9yOiB1bmtub3duKSB7XG4gIGhhbmRsZUVycm9yKGVycm9yLCBcIndhdGNoZXJcIik7XG59XG5cbnR5cGUgV2F0Y2hlcjxUPiA9IChuZXdWYWx1ZTogVCwgb2xkVmFsdWU6IFQpID0+IHZvaWQ7XG5cbmV4cG9ydCBpbnRlcmZhY2UgU2lnbmFsT3B0aW9ucyB7XG4gIHNpZ25hbD86IEFib3J0U2lnbmFsO1xufVxuXG5leHBvcnQgY2xhc3MgU2lnbmFsPFQ+IHtcbiAgcHJvdGVjdGVkIF92YWx1ZTogVDtcbiAgcHJpdmF0ZSBzdWJzY3JpYmVyczogTWFwPFN1YnNjcmliZXIsIG51bWJlcj4gfCB1bmRlZmluZWQgPSB1bmRlZmluZWQ7XG4gIHByaXZhdGUgd2F0Y2hlcnM/OiBTZXQ8V2F0Y2hlcjxUPj47XG5cbiAgY29uc3RydWN0b3IoaW5pdGlhbFZhbHVlOiBUKSB7XG4gICAgdGhpcy5fdmFsdWUgPSBpbml0aWFsVmFsdWU7XG4gIH1cblxuICBwcm90ZWN0ZWQgdHJhY2soKSB7XG4gICAgY29uc3Qgb2JzZXJ2ZXIgPSBhY3RpdmVFZmZlY3Q7XG4gICAgaWYgKCFvYnNlcnZlciB8fCBvYnNlcnZlci5zdG9wcGVkKSByZXR1cm47XG4gICAgLy8gTW9zdCBydW5zIHJlYWQgdGhlIHNhbWUgc2lnbmFscyBpbiBvcmRlci4gS2VlcCB0aGF0IHByZWZpeCBzdWJzY3JpYmVkXG4gICAgLy8gYW5kIG9ubHkgcmVwbGFjZSB0aGUgdGFpbCB3aGVuIGEgYnJhbmNoIGNoYW5nZXMuXG4gICAgY29uc3QgcnVuID0gb2JzZXJ2ZXIuZm47XG4gICAgaWYgKG9ic2VydmVyLmRlcHNbcnVuLmN1cnNvcl0gIT09IHRoaXMpIHtcbiAgICAgIGNvbnN0IGluZGV4ID0gdGhpcy5zdWJzY3JpYmVycz8uZ2V0KHJ1bik7XG4gICAgICBpZiAoaW5kZXggIT09IHVuZGVmaW5lZCAmJiBpbmRleCA8IHJ1bi5jdXJzb3IpIHJldHVybjtcbiAgICAgIHRyaW0ob2JzZXJ2ZXIsIHJ1bi5jdXJzb3IpO1xuICAgICAgKHRoaXMuc3Vic2NyaWJlcnMgPz89IG5ldyBNYXAoKSkuc2V0KHJ1biwgcnVuLmN1cnNvcik7XG4gICAgICBvYnNlcnZlci5kZXBzLnB1c2godGhpcyk7XG4gICAgfVxuICAgIHJ1bi5jdXJzb3IrKztcbiAgfVxuXG4gIGdldCB2YWx1ZSgpOiBUIHtcbiAgICB0aGlzLnRyYWNrKCk7XG4gICAgcmV0dXJuIHRoaXMuX3ZhbHVlO1xuICB9XG5cbiAgcHJvdGVjdGVkIG5vdGlmeShtYXJrT25seSA9IGZhbHNlLCBzb3VyY2UgPSBjYXVzZSkge1xuICAgIGlmICghdGhpcy5zdWJzY3JpYmVycykgcmV0dXJuO1xuICAgIGZvciAoY29uc3QgW3N1YiwgaW5kZXhdIG9mIHRoaXMuc3Vic2NyaWJlcnMpIHtcbiAgICAgIC8vIER1cmluZyBldmFsdWF0aW9uIG9ubHkgdGhlIGFscmVhZHktcmVhZCBwcmVmaXggaXMgbGl2ZS4gVGhpcyBhbHNvXG4gICAgICAvLyBhcHBsaWVzIHdoZW4gYSBuZXN0ZWQgb2JzZXJ2ZXIgaXMgcnVubmluZyBvbiBiZWhhbGYgb2YgaXRzIHBhcmVudC5cbiAgICAgIGlmIChpbmRleCA+PSBzdWIuY3Vyc29yKSBjb250aW51ZTtcbiAgICAgIGNvbnN0IGl0ZW0gPSBzdWIuZGVyaXZlZDtcbiAgICAgIGlmIChpdGVtKSB7XG4gICAgICAgIGlmIChtYXJrT25seSA/IGl0ZW0ubWFya2VkID09PSBnZW5lcmF0aW9uIDogaXRlbS5kaXJ0eSkgY29udGludWU7XG4gICAgICAgIGlmICghbWFya09ubHkpIHtcbiAgICAgICAgICBpdGVtLmRpcnR5ID0gdHJ1ZTtcbiAgICAgICAgICBpdGVtLmNhdXNlID0gc291cmNlO1xuICAgICAgICB9XG4gICAgICAgIGl0ZW0ubWFya2VkID0gZ2VuZXJhdGlvbjtcbiAgICAgICAgY29tcHV0ZWRRdWV1ZS5wdXNoKGl0ZW0pO1xuICAgICAgfSBlbHNlIGlmICghbWFya09ubHkgJiYgc3ViLmNhdXNlID09PSB1bmRlZmluZWQpIHtcbiAgICAgICAgc3ViLmNhdXNlID0gc291cmNlO1xuICAgICAgICBlZmZlY3RzLnB1c2goc3ViKTtcbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICBzZXQgdmFsdWUobmV3VmFsdWU6IFQpIHtcbiAgICBpZiAodGhpcy5fdmFsdWUgIT09IG5ld1ZhbHVlKSB7XG4gICAgICBpZiAoIXRoaXMuc3Vic2NyaWJlcnMgJiYgIXRoaXMud2F0Y2hlcnMpIHtcbiAgICAgICAgdGhpcy5fdmFsdWUgPSBuZXdWYWx1ZTtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuICAgICAgbGV0IHNvdXJjZSA9IGNhdXNlO1xuICAgICAgaWYgKHRoaXMud3JpdGFibGUpIHtcbiAgICAgICAgaWYgKGFjdGl2ZUVmZmVjdD8uZm4uZGVyaXZlZCAmJiAodGhpcy5zdWJzY3JpYmVycz8uZ2V0KGFjdGl2ZUVmZmVjdC5mbikgPz8gSW5maW5pdHkpIDwgYWN0aXZlRWZmZWN0LmZuLmN1cnNvcikge1xuICAgICAgICAgIHRocm93IG5ldyBLYXNwZXJFcnJvcihLRXJyb3JDb2RlLkNJUkNVTEFSX0NPTVBVVEVEKTtcbiAgICAgICAgfVxuICAgICAgICBzb3VyY2UgPSB0cmFjZVdyaXRlKHRoaXMpO1xuICAgICAgICBpZiAoIXNvdXJjZSAmJiB0aGlzLndhdGNoZXJzKSBzb3VyY2UgPSB7IHRhcmdldDogdGhpcywgcGFyZW50OiBudWxsIH07XG4gICAgICB9XG4gICAgICBjb25zdCBvbGRWYWx1ZSA9IHRoaXMuX3ZhbHVlO1xuICAgICAgdGhpcy5fdmFsdWUgPSBuZXdWYWx1ZTtcbiAgICAgIHRoaXMubm90aWZ5KGZhbHNlLCBzb3VyY2UpO1xuICAgICAgaWYgKHRoaXMud2F0Y2hlcnMpIGZvciAoY29uc3QgZm4gb2YgdGhpcy53YXRjaGVycykge1xuICAgICAgICBub3RpZmljYXRpb25zLnB1c2goKCkgPT4ge1xuICAgICAgICAgIGlmICghdGhpcy53YXRjaGVycz8uaGFzKGZuKSkgcmV0dXJuO1xuICAgICAgICAgIGNvbnN0IGxvb3AgPSBibG9ja2VkPy5nZXQoZm4pO1xuICAgICAgICAgIGlmIChsb29wICYmIGZpcnN0V3JpdGUobG9vcC50YXJnZXQsIHNvdXJjZSkgPT09IGxvb3ApIHJldHVybjtcbiAgICAgICAgICB3YXRjaGVyID0gZm47XG4gICAgICAgICAgZGVzdGluYXRpb25zID0gdW5kZWZpbmVkO1xuICAgICAgICAgIGNhdXNlID0gc291cmNlO1xuICAgICAgICAgIGZuKG5ld1ZhbHVlLCBvbGRWYWx1ZSk7XG4gICAgICAgIH0pO1xuICAgICAgfVxuICAgICAgZmx1c2goKTtcbiAgICB9XG4gIH1cblxuICBvbkNoYW5nZShmbjogV2F0Y2hlcjxUPiwgb3B0aW9ucz86IFNpZ25hbE9wdGlvbnMpOiAoKSA9PiB2b2lkIHtcbiAgICBpZiAob3B0aW9ucz8uc2lnbmFsPy5hYm9ydGVkKSByZXR1cm4gKCkgPT4ge307XG4gICAgLy8gUmV0YWluaW5nIGEgc3RvcHBlZCBoYW5kbGUgbXVzdCBub3QgcGluIHRoZSBzaWduYWwgb3IgY2FsbGJhY2suXG4gICAgbGV0IHJlZ2lzdHJhdGlvbiA9IHsgc291cmNlOiB0aGlzLCBhYm9ydDogb3B0aW9ucz8uc2lnbmFsIH07XG4gICAgY29uc3Qgd2F0Y2g6IFdhdGNoZXI8VD4gPSAodmFsdWUsIG9sZCkgPT4gb2JzZXJ2ZVJlc3VsdChmbih2YWx1ZSwgb2xkKSwgdW5kZWZpbmVkLCB3YXRjaGVyRXJyb3IpO1xuICAgICh0aGlzLndhdGNoZXJzID8/PSBuZXcgU2V0KCkpLmFkZCh3YXRjaCk7XG4gICAgY29uc3Qgc3RvcCA9ICgpID0+IHtcbiAgICAgIGlmICghcmVnaXN0cmF0aW9uKSByZXR1cm47XG4gICAgICBjb25zdCB7IHNvdXJjZSwgYWJvcnQgfSA9IHJlZ2lzdHJhdGlvbjtcbiAgICAgIHJlZ2lzdHJhdGlvbiA9IGZuID0gdW5kZWZpbmVkO1xuICAgICAgc291cmNlLndhdGNoZXJzIS5kZWxldGUod2F0Y2gpO1xuICAgICAgaWYgKCFzb3VyY2Uud2F0Y2hlcnMhLnNpemUpIHNvdXJjZS53YXRjaGVycyA9IHVuZGVmaW5lZDtcbiAgICAgIGFib3J0Py5yZW1vdmVFdmVudExpc3RlbmVyKFwiYWJvcnRcIiwgc3RvcCk7XG4gICAgfTtcbiAgICByZWdpc3RyYXRpb24uYWJvcnQ/LmFkZEV2ZW50TGlzdGVuZXIoXCJhYm9ydFwiLCBzdG9wLCB7IG9uY2U6IHRydWUgfSk7XG4gICAgcmV0dXJuIHN0b3A7XG4gIH1cblxuICB1bnN1YnNjcmliZShmbjogTGlzdGVuZXIpIHtcbiAgICBpZiAodGhpcy5zdWJzY3JpYmVycz8uZGVsZXRlKGZuKSAmJiAhdGhpcy5zdWJzY3JpYmVycy5zaXplKSB0aGlzLnN1YnNjcmliZXJzID0gdW5kZWZpbmVkO1xuICB9XG5cbiAgZ2V0IHdyaXRhYmxlKCk6IGJvb2xlYW4geyByZXR1cm4gdHJ1ZTsgfVxuICB0b1N0cmluZygpIHsgcmV0dXJuIFN0cmluZyh0aGlzLnZhbHVlKTsgfVxuICBwZWVrKCkgeyByZXR1cm4gdGhpcy5fdmFsdWU7IH1cbn1cblxuY2xhc3MgQ29tcHV0ZWRTaWduYWw8VD4gZXh0ZW5kcyBTaWduYWw8VD4ge1xuICBnZXQgd3JpdGFibGUoKTogYm9vbGVhbiB7IHJldHVybiBmYWxzZTsgfVxuICBpbnB1dHM6IFNpZ25hbDxhbnk+W107XG4gIG1hcmtlZCA9IDA7XG4gIGRpcnR5ID0gZmFsc2U7XG4gIGNhdXNlOiBXcml0ZSB8IG51bGwgPSBudWxsO1xuICBwcml2YXRlIGNvbXB1dGluZyA9IGZhbHNlO1xuICBwcml2YXRlIGZhaWx1cmU/OiB7IGVycm9yOiB1bmtub3duOyBwYXNzOiBudW1iZXIgfTtcbiAgcHJpdmF0ZSBydW46IExpc3RlbmVyO1xuXG4gIGNvbnN0cnVjdG9yKGZuOiAoKSA9PiBULCBvcHRpb25zPzogU2lnbmFsT3B0aW9ucykge1xuICAgIHN1cGVyKHVuZGVmaW5lZCBhcyBUKTtcbiAgICBjb25zdCBzdG9wID0gb2JzZXJ2ZSgoKSA9PiB7XG4gICAgICB0aGlzLmNvbXB1dGluZyA9IHRydWU7XG4gICAgICB0cnkge1xuICAgICAgICBjb25zdCBuZXh0ID0gZm4oKTtcbiAgICAgICAgaWYgKGxpbWl0KSB0aHJvdyBsaW1pdDtcbiAgICAgICAgLy8gQSBmYWlsZWQgcmVhZCBjYW4gcmVjb3ZlciB0byBpdHMgcHJldmlvdXMgdmFsdWUuIFJldHJ5IGRlcGVuZGVudHNcbiAgICAgICAgLy8gd2l0aG91dCBmYWJyaWNhdGluZyBhIHZhbHVlIGNoYW5nZSBmb3Igd2F0Y2hlcnMuXG4gICAgICAgIGlmICh0aGlzLmZhaWx1cmUgJiYgbmV4dCA9PT0gdGhpcy5fdmFsdWUpIHRoaXMubm90aWZ5KCk7XG4gICAgICAgIHRoaXMuZmFpbHVyZSA9IHVuZGVmaW5lZDtcbiAgICAgICAgc3VwZXIudmFsdWUgPSBuZXh0O1xuICAgICAgfSBjYXRjaCAoZXJyb3IpIHtcbiAgICAgICAgaWYgKGxpbWl0KSB7XG4gICAgICAgICAgdGhpcy5mYWlsdXJlID0geyBlcnJvcjogbGltaXQsIHBhc3M6IC0xIH07XG4gICAgICAgICAgdGhyb3cgbGltaXQ7XG4gICAgICAgIH1cbiAgICAgICAgLy8gUmVmcmVzaCBlcnJvciBjb25zdW1lcnMgb25jZSBwZXIgcGFzcywgZXZlbiBvbiBjb25zZWN1dGl2ZSBmYWlsdXJlcy5cbiAgICAgICAgaWYgKHRoaXMuZmFpbHVyZT8ucGFzcyAhPT0gc2V0dGxlbWVudCkgdGhpcy5ub3RpZnkoKTtcbiAgICAgICAgdGhpcy5mYWlsdXJlID0geyBlcnJvcjogZXJyb3IsIHBhc3M6IHNldHRsZW1lbnQgfTtcbiAgICAgICAgdGhyb3cgZXJyb3I7XG4gICAgICB9IGZpbmFsbHkge1xuICAgICAgICB0aGlzLmNvbXB1dGluZyA9IGZhbHNlO1xuICAgICAgfVxuICAgIH0sIG9wdGlvbnMsIHRoaXMpO1xuICAgIHRoaXMucnVuID0gc3RvcC5ydW47XG4gIH1cblxuICBtYXJrRGVwZW5kZW50cygpIHtcbiAgICB0aGlzLm5vdGlmeSh0cnVlKTtcbiAgfVxuXG4gIC8vIFdhbGsgcG90ZW50aWFsbHkgc3RhbGUgaW5wdXRzIHdpdGhvdXQgdXNpbmcgdGhlIEphdmFTY3JpcHQgY2FsbCBzdGFjay5cbiAgLy8gQXMgc29vbiBhcyBhbiBpbnB1dCBjaGFuZ2VzLCBydW4gdGhlIGNhbGxiYWNrLiBJdHMgbmV3IGJyYW5jaCBkZWNpZGVzXG4gIC8vIHdoaWNoIGVkZ2VzIGFyZSBzdGlsbCBsaXZlIGFuZCB3aGV0aGVyIHRoZXJlIGlzIGEgcmVhbCBjeWNsZS5cbiAgcHJpdmF0ZSB2YWxpZGF0ZSgpIHtcbiAgICBjb25zdCBwYXRoID0gW3sgbm9kZTogdGhpcyBhcyBDb21wdXRlZFNpZ25hbDxhbnk+LCBpbmRleDogMCB9XTtcbiAgICB3aGlsZSAocGF0aC5sZW5ndGgpIHtcbiAgICAgIGNvbnN0IGZyYW1lID0gcGF0aFtwYXRoLmxlbmd0aCAtIDFdO1xuICAgICAgY29uc3Qgbm9kZSA9IGZyYW1lLm5vZGU7XG4gICAgICBpZiAoIW5vZGUuZGlydHkgJiYgZnJhbWUuaW5kZXggPCBub2RlLmlucHV0cy5sZW5ndGgpIHtcbiAgICAgICAgY29uc3QgaW5wdXQgPSBub2RlLmlucHV0c1tmcmFtZS5pbmRleCsrXTtcbiAgICAgICAgaWYgKGlucHV0IGluc3RhbmNlb2YgQ29tcHV0ZWRTaWduYWwpIHtcbiAgICAgICAgICBpZiAoaW5wdXQuY29tcHV0aW5nKSBub2RlLmRpcnR5ID0gdHJ1ZTtcbiAgICAgICAgICBlbHNlIGlmIChpbnB1dC5tYXJrZWQgPT09IGdlbmVyYXRpb24pIHtcbiAgICAgICAgICAgIGlucHV0Lm1hcmtlZCA9IDA7XG4gICAgICAgICAgICBwYXRoLnB1c2goeyBub2RlOiBpbnB1dCwgaW5kZXg6IDAgfSk7XG4gICAgICAgICAgfVxuICAgICAgICB9XG4gICAgICAgIGNvbnRpbnVlO1xuICAgICAgfVxuICAgICAgcGF0aC5wb3AoKTtcbiAgICAgIGlmIChwYXRoLmxlbmd0aCAmJiBub2RlLmRpcnR5KSB7XG4gICAgICAgIC8vIFRoZSBkZXBlbmRlbnQgbWF5IGNhdGNoIGFuZCByZWNvdmVyIGZyb20gdGhpcyBmYWlsZWQgcmVhZC5cbiAgICAgICAgdHJ5IHsgbm9kZS5yZWZyZXNoKCk7IH0gY2F0Y2ggeyBwYXRoW3BhdGgubGVuZ3RoIC0gMV0ubm9kZS5kaXJ0eSA9IHRydWU7IH1cbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICByZWZyZXNoKCkge1xuICAgIGlmICghdGhpcy5kaXJ0eSkge1xuICAgICAgdGhpcy5tYXJrZWQgPSAwO1xuICAgICAgdGhpcy52YWxpZGF0ZSgpO1xuICAgICAgaWYgKCF0aGlzLmRpcnR5KSByZXR1cm47XG4gICAgfVxuICAgIGlmICh0aGlzLmNvbXB1dGluZykgdGhyb3cgbmV3IEthc3BlckVycm9yKEtFcnJvckNvZGUuQ0lSQ1VMQVJfQ09NUFVURUQpO1xuICAgIC8vIE5ldyBicmFuY2hlcyBjYW4gb25seSBiZSBkaXNjb3ZlcmVkIGluc2lkZSB1c2VyIGNhbGxiYWNrcy4gS2VlcCB0aGVcbiAgICAvLyBuZXh0IG5vZGUgcXVldWVkIGlmIGEgbmVzdGVkIHB1bGwgYXBwcm9hY2hlcyBuYXRpdmUgc3RhY2sgbGltaXRzLlxuICAgIGlmIChuZXN0aW5nID49IDUxMikge1xuICAgICAgY29uc3QgZXJyb3IgPSBsaW1pdCA9IEVycm9yKFwiTmVzdGVkIGNvbXB1dGVkIHJlYWQgbGltaXQgZXhjZWVkZWRcIik7XG4gICAgICAvLyBSZXRyeSBmYWlsZWQgcmVhZGVycyBldmVuIGlmIHRoaXMgaW5wdXQgc2V0dGxlcyB0byB0aGUgc2FtZSB2YWx1ZS5cbiAgICAgIHRoaXMuZmFpbHVyZSA9IHsgZXJyb3I6IGVycm9yLCBwYXNzOiAtMSB9O1xuICAgICAgdGhyb3cgZXJyb3I7XG4gICAgfVxuICAgIHRoaXMubWFya2VkID0gMDtcbiAgICB0aGlzLmRpcnR5ID0gZmFsc2U7XG4gICAgY29uc3QgcHJldmlvdXMgPSBjYXVzZSwgcHJldmlvdXNXYXRjaGVyID0gd2F0Y2hlcjtcbiAgICBjb25zdCBwcmV2aW91c0Rlc3RpbmF0aW9ucyA9IGRlc3RpbmF0aW9ucztcbiAgICB3YXRjaGVyID0gZGVzdGluYXRpb25zID0gdW5kZWZpbmVkO1xuICAgIGNhdXNlID0gdGhpcy5jYXVzZTtcbiAgICB0aGlzLmNhdXNlID0gbnVsbDtcbiAgICBuZXN0aW5nKys7XG4gICAgdHJ5IHtcbiAgICAgIHRoaXMucnVuKCk7XG4gICAgfSBmaW5hbGx5IHtcbiAgICAgIG5lc3RpbmctLTtcbiAgICAgIGlmICghbmVzdGluZykgbGltaXQgPSB1bmRlZmluZWQ7XG4gICAgICBjYXVzZSA9IHByZXZpb3VzO1xuICAgICAgd2F0Y2hlciA9IHByZXZpb3VzV2F0Y2hlcjtcbiAgICAgIGRlc3RpbmF0aW9ucyA9IHByZXZpb3VzRGVzdGluYXRpb25zO1xuICAgIH1cbiAgfVxuXG4gIHBlZWsoKTogVCB7XG4gICAgaWYgKHRoaXMuY29tcHV0aW5nKSB0aHJvdyBuZXcgS2FzcGVyRXJyb3IoS0Vycm9yQ29kZS5DSVJDVUxBUl9DT01QVVRFRCk7XG4gICAgaWYgKGNvbXB1dGVkUXVldWUubGVuZ3RoKSB7XG4gICAgICBpZiAoIXNldHRsaW5nKSBzZXR0bGUodGhpcyk7XG4gICAgICBlbHNlIGlmICh0aGlzLm1hcmtlZCA9PT0gZ2VuZXJhdGlvbikgdGhpcy5yZWZyZXNoKCk7XG4gICAgfVxuICAgIGlmICh0aGlzLmZhaWx1cmUpIHtcbiAgICAgIGlmIChuZXN0aW5nICYmIHRoaXMuZmFpbHVyZS5wYXNzIDwgMCkgbGltaXQgPSB0aGlzLmZhaWx1cmUuZXJyb3IgYXMgRXJyb3I7XG4gICAgICB0aHJvdyB0aGlzLmZhaWx1cmUuZXJyb3I7XG4gICAgfVxuICAgIHJldHVybiB0aGlzLl92YWx1ZTtcbiAgfVxuXG4gIGdldCB2YWx1ZSgpOiBUIHtcbiAgICAvLyBUcmFjayBhZnRlciBwdWxsaW5nLCBpbmNsdWRpbmcgZmFpbGVkIHJlYWRzIHRoYXQgbWF5IGxhdGVyIHJlY292ZXIuXG4gICAgdHJ5IHsgcmV0dXJuIHRoaXMucGVlaygpOyB9IGZpbmFsbHkgeyB0aGlzLnRyYWNrKCk7IH1cbiAgfVxuXG4gIHNldCB2YWx1ZShfdjogVCkge1xuICAgIC8vIENvbXB1dGVkIHNpZ25hbHMgYXJlIHJlYWQtb25seSBmcm9tIG91dHNpZGVcbiAgfVxufVxuXG5leHBvcnQgZnVuY3Rpb24gZWZmZWN0KGZuOiBMaXN0ZW5lciwgb3B0aW9ucz86IFNpZ25hbE9wdGlvbnMpOiAoKSA9PiB2b2lkIHtcbiAgcmV0dXJuIG9ic2VydmUoZm4sIG9wdGlvbnMpO1xufVxuXG5mdW5jdGlvbiBvYnNlcnZlKGZuOiBMaXN0ZW5lciwgb3B0aW9ucz86IFNpZ25hbE9wdGlvbnMsIGRlcml2ZWQ/OiBDb21wdXRlZFNpZ25hbDxhbnk+KSB7XG4gIGxldCBydW5uaW5nID0gZmFsc2U7XG4gIGNvbnN0IG9ic2VydmVyOiBPYnNlcnZlciA9IHtcbiAgICBzdG9wcGVkOiAhIW9wdGlvbnM/LnNpZ25hbD8uYWJvcnRlZCxcbiAgICBkZXBzOiBbXSxcbiAgICBmbjogKCkgPT4ge1xuICAgICAgLy8gQSBrZXllZCByZWZyZXNoIG1heSByZXF1ZXN0IGEgYmluZGluZyBhbHJlYWR5IHF1ZXVlZCBieSBhIG5ldyBwcm9wLlxuICAgICAgaWYgKG9ic2VydmVyLnN0b3BwZWQgfHwgaXNRdWV1ZWQob2JzZXJ2ZXIuZm4pKSByZXR1cm47XG4gICAgICBpZiAocnVubmluZykgdGhyb3cgRXJyb3IoXCJSZWN1cnNpdmUgZWZmZWN0XCIpO1xuICAgICAgb2JzZXJ2ZXIuZm4uY3Vyc29yID0gMDtcbiAgICAgIHJ1bm5pbmcgPSB0cnVlO1xuICAgICAgY29uc3QgcGFyZW50ID0gYWN0aXZlRWZmZWN0O1xuICAgICAgYWN0aXZlRWZmZWN0ID0gb2JzZXJ2ZXI7XG4gICAgICB0cnkge1xuICAgICAgICBjb25zdCByZXN1bHQ6IHVua25vd24gPSBmbigpO1xuICAgICAgICBpZiAocmVzdWx0KSB7XG4gICAgICAgICAgLy8gQSByZXR1cm5lZCB0aGVuYWJsZSdzIGdldHRlcnMgYXJlIG5vdCBwYXJ0IG9mIHRoZSBlZmZlY3QuXG4gICAgICAgICAgYWN0aXZlRWZmZWN0ID0gdW5kZWZpbmVkO1xuICAgICAgICAgIG9ic2VydmVSZXN1bHQocmVzdWx0LCB1bmRlZmluZWQsIHdhdGNoZXJFcnJvcik7XG4gICAgICAgIH1cbiAgICAgIH0gZmluYWxseSB7XG4gICAgICAgIHJ1bm5pbmcgPSBmYWxzZTtcbiAgICAgICAgYWN0aXZlRWZmZWN0ID0gcGFyZW50O1xuICAgICAgICB0cmltKG9ic2VydmVyLCBvYnNlcnZlci5mbi5jdXJzb3IpO1xuICAgICAgfVxuICAgIH0sXG4gIH07XG4gIGlmIChkZXJpdmVkKSB7XG4gICAgb2JzZXJ2ZXIuZm4uZGVyaXZlZCA9IGRlcml2ZWQ7XG4gICAgZGVyaXZlZC5pbnB1dHMgPSBvYnNlcnZlci5kZXBzO1xuICB9XG4gIGNvbnN0IHN0b3AgPSAoKSA9PiB7XG4gICAgb2JzZXJ2ZXIuc3RvcHBlZCA9IHRydWU7XG4gICAgLy8gQSByZXRhaW5lZCBjb21wdXRlZCBvciBkaXNwb3NlciBtdXN0IHJlbGVhc2UgdGhlIG93bmVyJ3MgY2FsbGJhY2suXG4gICAgZm4gPSB1bmRlZmluZWQ7XG4gICAgdHJpbShvYnNlcnZlciwgMCk7XG4gICAgb3B0aW9ucz8uc2lnbmFsPy5yZW1vdmVFdmVudExpc3RlbmVyKFwiYWJvcnRcIiwgc3RvcCk7XG4gICAgb3B0aW9ucyA9IHVuZGVmaW5lZDtcbiAgfTtcbiAgc3RvcC5ydW4gPSBvYnNlcnZlci5mbjtcbiAgaWYgKG9ic2VydmVyLnN0b3BwZWQpIHtcbiAgICBmbiA9IG9wdGlvbnMgPSB1bmRlZmluZWQ7XG4gICAgcmV0dXJuIHN0b3A7XG4gIH1cbiAgb3B0aW9ucz8uc2lnbmFsPy5hZGRFdmVudExpc3RlbmVyKFwiYWJvcnRcIiwgc3RvcCwgeyBvbmNlOiB0cnVlIH0pO1xuICB0cnkge1xuICAgIG9ic2VydmVyLmZuKCk7XG4gIH0gY2F0Y2ggKGVycm9yKSB7XG4gICAgLy8gQSBmYWlsZWQgZmlyc3QgcnVuIG5ldmVyIHJldHVybnMgaXRzIGRpc3Bvc2VyIHRvIHRoZSBjYWxsZXIuXG4gICAgc3RvcCgpO1xuICAgIHRocm93IGVycm9yO1xuICB9XG4gIHJldHVybiBzdG9wO1xufVxuXG5leHBvcnQgZnVuY3Rpb24gc2lnbmFsPFQ+KGluaXRpYWxWYWx1ZTogVCk6IFNpZ25hbDxUPiB7XG4gIHJldHVybiBuZXcgU2lnbmFsKGluaXRpYWxWYWx1ZSk7XG59XG5cbi8qKlxuICogRnVuY3Rpb25hbCBhbGlhcyBmb3IgU2lnbmFsLm9uQ2hhbmdlKClcbiAqL1xuZXhwb3J0IGZ1bmN0aW9uIHdhdGNoPFQ+KHNpZzogU2lnbmFsPFQ+LCBmbjogV2F0Y2hlcjxUPiwgb3B0aW9ucz86IFNpZ25hbE9wdGlvbnMpOiAoKSA9PiB2b2lkIHtcbiAgcmV0dXJuIHNpZy5vbkNoYW5nZShmbiwgb3B0aW9ucyk7XG59XG5cbmV4cG9ydCBmdW5jdGlvbiBiYXRjaChmbjogKCkgPT4gdm9pZCk6IHZvaWQge1xuICBpZiAoYmF0Y2hpbmcpIHtcbiAgICBmbigpO1xuICAgIHJldHVybjtcbiAgfVxuICBiYXRjaGluZyA9IHRydWU7XG4gIHRyeSB7XG4gICAgZm4oKTtcbiAgfSBmaW5hbGx5IHtcbiAgICBiYXRjaGluZyA9IGZhbHNlO1xuICAgIGZsdXNoKCk7XG4gIH1cbn1cblxuZXhwb3J0IGZ1bmN0aW9uIGNvbXB1dGVkPFQ+KGZuOiAoKSA9PiBULCBvcHRpb25zPzogU2lnbmFsT3B0aW9ucyk6IFNpZ25hbDxUPiB7XG4gIHJldHVybiBuZXcgQ29tcHV0ZWRTaWduYWwoZm4sIG9wdGlvbnMpO1xufVxuIiwiaW1wb3J0IHsgYWJvcnRPd25lciB9IGZyb20gXCIuL2Fib3J0XCI7XG5pbXBvcnQgdHlwZSB7IENvbXBvbmVudCB9IGZyb20gXCIuL2NvbXBvbmVudFwiO1xuaW1wb3J0IHsgaGFuZGxlRXJyb3IgfSBmcm9tIFwiLi9lcnJvci1oYW5kbGVyXCI7XG5pbXBvcnQgeyBlZmZlY3QsIHNpZ25hbCwgU2lnbmFsT3B0aW9ucywgdW50cmFja2VkIH0gZnJvbSBcIi4vc2lnbmFsXCI7XG5cbnR5cGUgUmVzdWx0PFQ+ID0geyB2YWx1ZTogVCB9IHwgeyBlcnJvcjogdW5rbm93biB9O1xuXG4vLyBBIHByb21pc2UgY2FuIG91dGxpdmUgZXZlcnkgY29tcG9uZW50IHRoYXQgdXNlZCBpdC4gR2l2ZSBpdCBvbmx5IGFcbi8vIGRldGFjaGFibGUgY2FsbGJhY2ssIG5ldmVyIGEgY2xvc3VyZSBvdmVyIHRoZSBsb2FkZXIgb3IgcHJldmlvdXMgdmFsdWUuXG5jbGFzcyBSZXF1ZXN0PFQ+IHtcbiAgY29udHJvbGxlciA9IG5ldyBBYm9ydENvbnRyb2xsZXIoKTtcbiAgY29tbWl0PzogKHJlc3VsdDogUmVzdWx0PFQ+KSA9PiB2b2lkO1xuXG4gIGFib3J0KCkge1xuICAgIHRoaXMuY29tbWl0ID0gdW5kZWZpbmVkO1xuICAgIGFib3J0T3duZXIodGhpcy5jb250cm9sbGVyKTtcbiAgICB0aGlzLmNvbnRyb2xsZXIgPSB1bmRlZmluZWQ7XG4gIH1cblxuICBhc3luYyBsaXN0ZW4ocHJvbWlzZTogUHJvbWlzZUxpa2U8VD4gfCBUKSB7XG4gICAgbGV0IHJlc3VsdDogUmVzdWx0PFQ+O1xuICAgIHRyeSB7IHJlc3VsdCA9IHsgdmFsdWU6IGF3YWl0IHByb21pc2UgfTsgfVxuICAgIGNhdGNoIChlcnJvcikgeyByZXN1bHQgPSB7IGVycm9yOiBlcnJvciB9OyB9XG4gICAgdGhpcy5jb21taXQ/LihyZXN1bHQpO1xuICAgIHRoaXMuY29tbWl0ID0gdW5kZWZpbmVkO1xuICB9XG59XG5cbi8qKiBEZXBlbmRlbmNpZXMgcmVhZCBzeW5jaHJvbm91c2x5IGJ5IGxvYWQgcmVzdGFydCB0aGUgcmVxdWVzdC4gKi9cbmV4cG9ydCBmdW5jdGlvbiByZXNvdXJjZTxUPihsb2FkOiAoYWJvcnQ6IEFib3J0U2lnbmFsKSA9PiBQcm9taXNlTGlrZTxUPiB8IFQsIG9wdGlvbnM/OiBTaWduYWxPcHRpb25zKSB7XG4gIHJldHVybiBjcmVhdGVSZXNvdXJjZShsb2FkLCBvcHRpb25zKTtcbn1cblxuZXhwb3J0IGZ1bmN0aW9uIGNyZWF0ZVJlc291cmNlPFQ+KFxuICBsb2FkOiAoYWJvcnQ6IEFib3J0U2lnbmFsKSA9PiBQcm9taXNlTGlrZTxUPiB8IFQsIG9wdGlvbnM/OiBTaWduYWxPcHRpb25zLCBvd25lcj86IENvbXBvbmVudFxuKSB7XG4gIGNvbnN0IHJldmlzaW9uID0gc2lnbmFsKDApO1xuICBsZXQgZGlzcG9zZWQgPSBmYWxzZTtcbiAgY29uc3Qgc3RhdGUgPSBzaWduYWw8eyB2YWx1ZT86IFQ7IGxvYWRpbmc6IGJvb2xlYW47IGVycm9yPzogdW5rbm93biB9Pih7IGxvYWRpbmc6IGZhbHNlIH0pO1xuICBsZXQgY3VycmVudDogUmVxdWVzdDxUPiB8IHVuZGVmaW5lZDtcbiAgY29uc3QgcHVibGlzaCA9IChuZXh0OiB0eXBlb2Ygc3RhdGUudmFsdWUpID0+IHtcbiAgICB0cnkgeyBzdGF0ZS52YWx1ZSA9IG5leHQ7IH0gY2F0Y2ggKGVycm9yKSB7XG4gICAgICAvLyBBbiBvYnNlcnZlciBmYWlsdXJlIHNob3VsZCBub3QgdHVybiBhIHN1Y2Nlc3NmdWwgbG9hZCBpbnRvIGEgZmFpbHVyZS5cbiAgICAgIGhhbmRsZUVycm9yKGVycm9yLCBcIndhdGNoZXJcIiwgb3duZXIpO1xuICAgIH1cbiAgfTtcbiAgY29uc3QgY2FuY2VsID0gKCkgPT4gdW50cmFja2VkKCgpID0+IHtcbiAgICBjb25zdCByZXF1ZXN0ID0gY3VycmVudDtcbiAgICByZXF1ZXN0Py5hYm9ydCgpO1xuICAgIGlmIChyZXF1ZXN0ID09PSBjdXJyZW50ICYmIHN0YXRlLnBlZWsoKS5sb2FkaW5nKSBwdWJsaXNoKHsgdmFsdWU6IHN0YXRlLnBlZWsoKS52YWx1ZSwgbG9hZGluZzogZmFsc2UgfSk7XG4gIH0pO1xuICBjb25zdCBzdG9wID0gZWZmZWN0KCgpID0+IHtcbiAgICB2b2lkIHJldmlzaW9uLnZhbHVlO1xuICAgIGNvbnN0IHByaW9yID0gY3VycmVudDtcbiAgICAvLyBEdXJpbmcgYWJvcnQgY2FsbGJhY2tzIGNhbmNlbCgpIHN0aWxsIHJlZmVycyB0byB0aGUgb2xkIHJlcXVlc3QuIElmXG4gICAgLy8gaXQgYWJvcnRlZCB0aGUgcmVwbGFjZW1lbnQsIGxvYWQgd291bGQgbmV2ZXIgcmUtcmVhZCBpdHMgZGVwZW5kZW5jaWVzLlxuICAgIGlmIChwcmlvcikgdW50cmFja2VkKCgpID0+IHByaW9yLmFib3J0KCkpO1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuO1xuICAgIGNvbnN0IHJlcXVlc3QgPSBjdXJyZW50ID0gbmV3IFJlcXVlc3Q8VD4oKTtcbiAgICBjb25zdCBwcmV2aW91cyA9IHN0YXRlLnBlZWsoKS52YWx1ZTtcbiAgICBwdWJsaXNoKHsgdmFsdWU6IHByZXZpb3VzLCBsb2FkaW5nOiB0cnVlIH0pO1xuICAgIGlmICghcmVxdWVzdC5jb250cm9sbGVyKSByZXR1cm47XG4gICAgcmVxdWVzdC5jb21taXQgPSByZXN1bHQgPT4gcHVibGlzaCh7IHZhbHVlOiBwcmV2aW91cywgLi4ucmVzdWx0LCBsb2FkaW5nOiBmYWxzZSB9KTtcbiAgICB0cnkge1xuICAgICAgdm9pZCByZXF1ZXN0Lmxpc3Rlbihsb2FkKHJlcXVlc3QuY29udHJvbGxlci5zaWduYWwpKTtcbiAgICB9IGNhdGNoIChlcnJvcikge1xuICAgICAgcmVxdWVzdC5jb21taXQ/Lih7IGVycm9yOiBlcnJvciB9KTtcbiAgICB9XG4gIH0sIG9wdGlvbnMpO1xuICBjb25zdCBkaXNwb3NlID0gKCkgPT4ge1xuICAgIGRpc3Bvc2VkID0gdHJ1ZTtcbiAgICBvcHRpb25zPy5zaWduYWw/LnJlbW92ZUV2ZW50TGlzdGVuZXIoXCJhYm9ydFwiLCBkaXNwb3NlKTtcbiAgICBzdG9wKCk7XG4gICAgY2FuY2VsKCk7XG4gICAgLy8gQSByZXRhaW5lZCByZXF1ZXN0IGhhbmRsZSBzaG91bGQgcmVsZWFzZSBpdHMgbG9hZGVyIGFuZCBvd25lciB0b28uXG4gICAgbG9hZCA9IG93bmVyID0gb3B0aW9ucyA9IHVuZGVmaW5lZDtcbiAgfTtcbiAgaWYgKG9wdGlvbnM/LnNpZ25hbD8uYWJvcnRlZCkgZGlzcG9zZSgpO1xuICBlbHNlIG9wdGlvbnM/LnNpZ25hbD8uYWRkRXZlbnRMaXN0ZW5lcihcImFib3J0XCIsIGRpc3Bvc2UsIHsgb25jZTogdHJ1ZSB9KTtcbiAgY29uc3QgcmVmZXRjaCA9ICgpID0+IHsgcmV2aXNpb24udmFsdWUgPSByZXZpc2lvbi5wZWVrKCkgKyAxOyB9O1xuICByZXR1cm4ge1xuICAgIGdldCB2YWx1ZSgpIHsgcmV0dXJuIHN0YXRlLnZhbHVlLnZhbHVlOyB9LFxuICAgIGdldCBsb2FkaW5nKCkgeyByZXR1cm4gc3RhdGUudmFsdWUubG9hZGluZzsgfSxcbiAgICBnZXQgZXJyb3IoKSB7IHJldHVybiBzdGF0ZS52YWx1ZS5lcnJvcjsgfSxcbiAgICBjYW5jZWw6IGNhbmNlbCwgcmVmZXRjaDogcmVmZXRjaCwgcmV0cnk6IHJlZmV0Y2gsIGRpc3Bvc2U6IGRpc3Bvc2UsXG4gIH07XG59XG4iLCJpbXBvcnQgeyBvYnNlcnZlUmVzdWx0LCBoYW5kbGVFcnJvciB9IGZyb20gXCIuL2Vycm9yLWhhbmRsZXJcIjtcbmltcG9ydCB7IGNyZWF0ZVJlc291cmNlIH0gZnJvbSBcIi4vcmVzb3VyY2VcIjtcbmltcG9ydCB7IGJhdGNoLCBzaWduYWwsIFNpZ25hbCwgZWZmZWN0IGFzIHJhd0VmZmVjdCwgY29tcHV0ZWQgYXMgcmF3Q29tcHV0ZWQsIHVudHJhY2tlZCB9IGZyb20gXCIuL3NpZ25hbFwiO1xuaW1wb3J0IHsgVHJhbnNwaWxlciB9IGZyb20gXCIuL3RyYW5zcGlsZXJcIjtcbmltcG9ydCB7IEtOb2RlIH0gZnJvbSBcIi4vdHlwZXMvbm9kZXNcIjtcblxudHlwZSBXYXRjaGVyPFQ+ID0gKG5ld1ZhbHVlOiBULCBvbGRWYWx1ZTogVCkgPT4gdm9pZDtcblxuZnVuY3Rpb24gcmVwb3J0V2F0Y2hlcihvd25lcjogQ29tcG9uZW50LCBlcnJvcjogdW5rbm93bikge1xuICB1bnRyYWNrZWQoKCkgPT4gaGFuZGxlRXJyb3IoZXJyb3IsIFwid2F0Y2hlclwiLCBvd25lcikpO1xufVxuXG4vLyBTaGFyZWQgc2lnbmFscyBjYW4gYmUgd3JpdHRlbiBieSBhbm90aGVyIGFwcGxpY2F0aW9uLiBSZXBvcnQgZmFpbHVyZXMgdG9cbi8vIHRoZSBvYnNlcnZlcidzIG93bmVyLCBpbmNsdWRpbmcgcmVqZWN0aW9ucyBhZnRlciB0aGUgaW5pdGlhdGluZyBldmVudCBlbmRzLlxuZnVuY3Rpb24gb3duZWRDYWxsYmFjazxBcmdzIGV4dGVuZHMgdW5rbm93bltdPihvd25lcjogQ29tcG9uZW50LCBmbjogKC4uLmFyZ3M6IEFyZ3MpID0+IHVua25vd24pIHtcbiAgY29uc3QgcmVwb3J0ID0gcmVwb3J0V2F0Y2hlci5iaW5kKG51bGwsIG93bmVyKTtcbiAgcmV0dXJuICguLi5hcmdzOiBBcmdzKSA9PiB7XG4gICAgdHJ5IHtcbiAgICAgIGNvbnN0IHJlc3VsdCA9IGZuKC4uLmFyZ3MpO1xuICAgICAgaWYgKHJlc3VsdCkgdW50cmFja2VkKCgpID0+IG9ic2VydmVSZXN1bHQocmVzdWx0LCBvd25lciwgcmVwb3J0KSk7XG4gICAgfSBjYXRjaCAoZXJyb3IpIHtcbiAgICAgIGJpbmRpbmdGYWlsZWQoZXJyb3IpO1xuICAgICAgcmVwb3J0KGVycm9yKTtcbiAgICB9XG4gIH07XG59XG5cbi8vIE1vc3QgcHJvcHMgYXJlIHNuYXBzaG90cy4gT25seSByZXVzZWQgaG9zdHMgd2l0aCBjb21wb25lbnQtb3duZWRcbi8vIG9ic2VydmVycyBuZWVkIHRvIHRyYWNrIHJlcGxhY2VtZW50IG9mIGluZGl2aWR1YWwgYXJndW1lbnQgdmFsdWVzLlxuZXhwb3J0IGNvbnN0IGtleWVkQXJncyA9IC8qIEBfX1BVUkVfXyAqLyBuZXcgV2Vha1NldDxvYmplY3Q+KCk7XG5mdW5jdGlvbiBsaWZldGltZShvd25lcjogQ29tcG9uZW50KSB7XG4gIGNvbnN0IGFyZ3MgPSBvd25lci5hcmdzO1xuICBpZiAoa2V5ZWRBcmdzLmRlbGV0ZShhcmdzKSkge1xuICAgIGZvciAoY29uc3Qga2V5IG9mIE9iamVjdC5rZXlzKGFyZ3MpKSB7XG4gICAgICBjb25zdCBzbG90ID0gc2lnbmFsKGFyZ3Nba2V5XSk7XG4gICAgICBPYmplY3QuZGVmaW5lUHJvcGVydHkoYXJncywga2V5LCB7XG4gICAgICAgIGdldDogKCkgPT4gc2xvdC52YWx1ZSxcbiAgICAgICAgc2V0OiB2YWx1ZSA9PiB7IHNsb3QudmFsdWUgPSB2YWx1ZTsgfSxcbiAgICAgIH0pO1xuICAgIH1cbiAgfVxuICByZXR1cm4geyBzaWduYWw6IG93bmVyLiRhYm9ydENvbnRyb2xsZXIuc2lnbmFsIH07XG59XG5cbi8vIEEga2V5ZWQgc3VidHJlZSBzaGFyZXMgb25lIHNpZ25hbCBiYXRjaCBzbyBmb3J3YXJkZWQgcHJvcHMgYW5kIGNvbXB1dGVkXG4vLyBwYXJlbnRzIHNldHRsZSB0b2dldGhlci4gT25seSB1bmhhbmRsZWQgZXJyb3JzIG5lZWQgYSBmaW5hbCBvd25lciBsb29rdXAuXG5sZXQgZmFpbHVyZXM6IE1hcDx1bmtub3duLCBDb21wb25lbnQgfCBudWxsPiB8IHVuZGVmaW5lZDtcblxuZXhwb3J0IGZ1bmN0aW9uIGJpbmRpbmdGYWlsZWQoZXJyb3I6IHVua25vd24pIHtcbiAgZmFpbHVyZXM/LnNldChlcnJvciwgbnVsbCk7XG59XG5cbmV4cG9ydCBmdW5jdGlvbiByZWZyZXNoQ29tcG9uZW50KG93bmVyOiBDb21wb25lbnQsIHJlZnJlc2g6ICgpID0+IHZvaWQpIHtcbiAgaWYgKGZhaWx1cmVzKSByZXR1cm4gcmVmcmVzaCgpO1xuICBmYWlsdXJlcyA9IG5ldyBNYXAoKTtcbiAgdHJ5IHsgYmF0Y2gocmVmcmVzaCk7IH1cbiAgY2F0Y2ggKGVycm9yKSB7XG4gICAgY29uc3Qgc291cmNlID0gZmFpbHVyZXMuZ2V0KGVycm9yKTtcbiAgICBpZiAoc291cmNlICE9PSBudWxsKSBoYW5kbGVFcnJvcihlcnJvciwgXCJyZW5kZXJcIiwgc291cmNlID8/IG93bmVyKTtcbiAgfSBmaW5hbGx5IHtcbiAgICBmYWlsdXJlcyA9IHVuZGVmaW5lZDtcbiAgfVxufVxuXG5pbnRlcmZhY2UgQ29tcG9uZW50QXJnczxUQXJncyBleHRlbmRzIFJlY29yZDxzdHJpbmcsIGFueT4gPSBSZWNvcmQ8c3RyaW5nLCBhbnk+PiB7XG4gIGFyZ3M6IFRBcmdzO1xuICAkYWJvcnRDb250cm9sbGVyPzogQWJvcnRDb250cm9sbGVyO1xuICByZWY/OiBOb2RlO1xuICB0cmFuc3BpbGVyPzogVHJhbnNwaWxlcjtcbn1cblxuZXhwb3J0IGNsYXNzIENvbXBvbmVudDxUQXJncyBleHRlbmRzIFJlY29yZDxzdHJpbmcsIGFueT4gPSBSZWNvcmQ8c3RyaW5nLCBhbnk+PiB7XG4gIHN0YXRpYyB0ZW1wbGF0ZT86IHN0cmluZztcbiAgYXJnczogVEFyZ3M7XG4gIHJlZj86IE5vZGU7XG4gIHRyYW5zcGlsZXI/OiBUcmFuc3BpbGVyO1xuICAkYWJvcnRDb250cm9sbGVyOiBBYm9ydENvbnRyb2xsZXI7XG4gICRyZW5kZXI/OiAoKSA9PiB2b2lkO1xuXG4gIGNvbnN0cnVjdG9yKHByb3BzPzogQ29tcG9uZW50QXJnczxUQXJncz4pIHtcbiAgICB0aGlzLiRhYm9ydENvbnRyb2xsZXIgPSBwcm9wcz8uJGFib3J0Q29udHJvbGxlciA/PyBuZXcgQWJvcnRDb250cm9sbGVyKCk7XG4gICAgdGhpcy5hcmdzID0gcHJvcHM/LmFyZ3MgPz8ge30gYXMgVEFyZ3M7XG4gICAgaWYgKHByb3BzPy5yZWYpIHtcbiAgICAgIHRoaXMucmVmID0gcHJvcHMucmVmO1xuICAgICAgY29uc3Qgc2NvcGUgPSAodGhpcy5jb25zdHJ1Y3RvciBhcyBhbnkpLiRzY29wZTtcbiAgICAgIGlmIChzY29wZSAhPT0gdW5kZWZpbmVkICYmIHRoaXMucmVmIGluc3RhbmNlb2YgRWxlbWVudCkgdGhpcy5yZWYuc2V0QXR0cmlidXRlKFwiZGF0YS1rLXNjb3BlXCIsIHNjb3BlKTtcbiAgICB9XG4gICAgaWYgKHByb3BzPy50cmFuc3BpbGVyKSB7XG4gICAgICB0aGlzLnRyYW5zcGlsZXIgPSBwcm9wcy50cmFuc3BpbGVyO1xuICAgIH1cbiAgfVxuXG4gIC8qKlxuICAgKiBDcmVhdGVzIGEgcmVhY3RpdmUgZWZmZWN0IHRpZWQgdG8gdGhlIGNvbXBvbmVudCdzIGxpZmVjeWNsZS5cbiAgICogUnVucyBpbW1lZGlhdGVseSBhbmQgcmUtcnVucyB3aGVuIGFueSBzaWduYWwgZGVwZW5kZW5jeSBjaGFuZ2VzLlxuICAgKi9cbiAgZWZmZWN0KGZuOiAoKSA9PiB2b2lkKTogdm9pZCB7XG4gICAgcmF3RWZmZWN0KG93bmVkQ2FsbGJhY2sodGhpcywgZm4pLCBsaWZldGltZSh0aGlzKSk7XG4gIH1cblxuICAvKipcbiAgICogV2F0Y2hlcyBhIHNwZWNpZmljIHNpZ25hbCBmb3IgY2hhbmdlcy5cbiAgICogRG9lcyBOT1QgcnVuIGltbWVkaWF0ZWx5LlxuICAgKi9cbiAgd2F0Y2g8VD4oc2lnOiBTaWduYWw8VD4sIGZuOiBXYXRjaGVyPFQ+KTogdm9pZCB7XG4gICAgc2lnLm9uQ2hhbmdlKG93bmVkQ2FsbGJhY2sodGhpcywgZm4pLCB7IHNpZ25hbDogdGhpcy4kYWJvcnRDb250cm9sbGVyLnNpZ25hbCB9KTtcbiAgfVxuXG4gIC8qKlxuICAgKiBDcmVhdGVzIGEgY29tcHV0ZWQgc2lnbmFsIHRpZWQgdG8gdGhlIGNvbXBvbmVudCdzIGxpZmVjeWNsZS5cbiAgICogVGhlIGludGVybmFsIGVmZmVjdCBpcyBhdXRvbWF0aWNhbGx5IGNsZWFuZWQgdXAgd2hlbiB0aGUgY29tcG9uZW50IGlzIGRlc3Ryb3llZC5cbiAgICovXG4gIGNvbXB1dGVkPFQ+KGZuOiAoKSA9PiBUKTogU2lnbmFsPFQ+IHtcbiAgICByZXR1cm4gcmF3Q29tcHV0ZWQoKCkgPT4ge1xuICAgICAgdHJ5IHsgcmV0dXJuIGZuKCk7IH1cbiAgICAgIGNhdGNoIChlcnJvcikge1xuICAgICAgICBpZiAoZmFpbHVyZXMgJiYgIWZhaWx1cmVzLmhhcyhlcnJvcikpIGZhaWx1cmVzLnNldChlcnJvciwgdGhpcyk7XG4gICAgICAgIHRocm93IGVycm9yO1xuICAgICAgfVxuICAgIH0sIGxpZmV0aW1lKHRoaXMpKTtcbiAgfVxuXG4gIHJlc291cmNlPFQ+KGxvYWQ6IChhYm9ydDogQWJvcnRTaWduYWwpID0+IFByb21pc2VMaWtlPFQ+IHwgVCkge1xuICAgIHJldHVybiBjcmVhdGVSZXNvdXJjZShsb2FkLCBsaWZldGltZSh0aGlzKSwgdGhpcyk7XG4gIH1cblxuICBvbk1vdW50KCkgeyB9XG4gIG9uUmVuZGVyKCkgeyB9XG4gIG9uQ2hhbmdlcygpIHsgfVxuICBvbkRlc3Ryb3koKSB7IH1cbiAgb25FcnJvcj8oZXJyb3I6IEVycm9yLCBwaGFzZTogc3RyaW5nKTogdm9pZDtcblxuICByZW5kZXIoKSB7XG4gICAgdGhpcy4kcmVuZGVyPy4oKTtcbiAgfVxufVxuXG5leHBvcnQgdHlwZSBLYXNwZXJFbnRpdHkgPSBDb21wb25lbnQgfCBSZWNvcmQ8c3RyaW5nLCBhbnk+IHwgbnVsbCB8IHVuZGVmaW5lZDtcblxuZXhwb3J0IHR5cGUgQ29tcG9uZW50Q2xhc3MgPSB7IG5ldyhhcmdzPzogQ29tcG9uZW50QXJnczxhbnk+KTogQ29tcG9uZW50IH07XG5leHBvcnQgaW50ZXJmYWNlIENvbXBvbmVudFJlZ2lzdHJ5IHtcbiAgW3RhZ05hbWU6IHN0cmluZ106IHtcbiAgICBjb21wb25lbnQ6IENvbXBvbmVudENsYXNzIHwgKCgpID0+IFByb21pc2U8Q29tcG9uZW50Q2xhc3M+KTtcbiAgICBub2Rlcz86IEtOb2RlW107XG4gICAgbGF6eT86IGJvb2xlYW47XG4gICAgZmFsbGJhY2s/OiBDb21wb25lbnRDbGFzcztcbiAgfTtcbn1cbiIsImltcG9ydCB7IFRva2VuLCBUb2tlblR5cGUgfSBmcm9tICcuL3Rva2VuJztcblxuZXhwb3J0IGFic3RyYWN0IGNsYXNzIEV4cHIge1xuICBwdWJsaWMgcmVzdWx0OiBhbnk7XG4gIHB1YmxpYyBsaW5lOiBudW1iZXI7XG4gIC8vIHRzbGludDpkaXNhYmxlLW5leHQtbGluZVxuICBjb25zdHJ1Y3RvcigpIHsgfVxuICBwdWJsaWMgYWJzdHJhY3QgYWNjZXB0PFI+KHZpc2l0b3I6IEV4cHJWaXNpdG9yPFI+KTogUjtcbn1cblxuLy8gdHNsaW50OmRpc2FibGUtbmV4dC1saW5lXG5leHBvcnQgaW50ZXJmYWNlIEV4cHJWaXNpdG9yPFI+IHtcbiAgICB2aXNpdEFycm93RnVuY3Rpb25FeHByKGV4cHI6IEFycm93RnVuY3Rpb24pOiBSO1xuICAgIHZpc2l0QXNzaWduRXhwcihleHByOiBBc3NpZ24pOiBSO1xuICAgIHZpc2l0QmluYXJ5RXhwcihleHByOiBCaW5hcnkpOiBSO1xuICAgIHZpc2l0Q2FsbEV4cHIoZXhwcjogQ2FsbCk6IFI7XG4gICAgdmlzaXREZWJ1Z0V4cHIoZXhwcjogRGVidWcpOiBSO1xuICAgIHZpc2l0RGljdGlvbmFyeUV4cHIoZXhwcjogRGljdGlvbmFyeSk6IFI7XG4gICAgdmlzaXRFYWNoRXhwcihleHByOiBFYWNoKTogUjtcbiAgICB2aXNpdEdldEV4cHIoZXhwcjogR2V0KTogUjtcbiAgICB2aXNpdEdyb3VwaW5nRXhwcihleHByOiBHcm91cGluZyk6IFI7XG4gICAgdmlzaXRLZXlFeHByKGV4cHI6IEtleSk6IFI7XG4gICAgdmlzaXRMb2dpY2FsRXhwcihleHByOiBMb2dpY2FsKTogUjtcbiAgICB2aXNpdExpc3RFeHByKGV4cHI6IExpc3QpOiBSO1xuICAgIHZpc2l0TGl0ZXJhbEV4cHIoZXhwcjogTGl0ZXJhbCk6IFI7XG4gICAgdmlzaXROZXdFeHByKGV4cHI6IE5ldyk6IFI7XG4gICAgdmlzaXROdWxsQ29hbGVzY2luZ0V4cHIoZXhwcjogTnVsbENvYWxlc2NpbmcpOiBSO1xuICAgIHZpc2l0UG9zdGZpeEV4cHIoZXhwcjogUG9zdGZpeCk6IFI7XG4gICAgdmlzaXRTZXRFeHByKGV4cHI6IFNldCk6IFI7XG4gICAgdmlzaXRQaXBlbGluZUV4cHIoZXhwcjogUGlwZWxpbmUpOiBSO1xuICAgIHZpc2l0U3ByZWFkRXhwcihleHByOiBTcHJlYWQpOiBSO1xuICAgIHZpc2l0VGVtcGxhdGVFeHByKGV4cHI6IFRlbXBsYXRlKTogUjtcbiAgICB2aXNpdFRlcm5hcnlFeHByKGV4cHI6IFRlcm5hcnkpOiBSO1xuICAgIHZpc2l0VHlwZW9mRXhwcihleHByOiBUeXBlb2YpOiBSO1xuICAgIHZpc2l0VW5hcnlFeHByKGV4cHI6IFVuYXJ5KTogUjtcbiAgICB2aXNpdFZhcmlhYmxlRXhwcihleHByOiBWYXJpYWJsZSk6IFI7XG4gICAgdmlzaXRWb2lkRXhwcihleHByOiBWb2lkKTogUjtcbn1cblxuZXhwb3J0IGNsYXNzIEFycm93RnVuY3Rpb24gZXh0ZW5kcyBFeHByIHtcbiAgICBwdWJsaWMgcGFyYW1zOiBUb2tlbltdO1xuICAgIHB1YmxpYyBib2R5OiBFeHByO1xuXG4gICAgY29uc3RydWN0b3IocGFyYW1zOiBUb2tlbltdLCBib2R5OiBFeHByLCBsaW5lOiBudW1iZXIpIHtcbiAgICAgICAgc3VwZXIoKTtcbiAgICAgICAgdGhpcy5wYXJhbXMgPSBwYXJhbXM7XG4gICAgICAgIHRoaXMuYm9keSA9IGJvZHk7XG4gICAgICAgIHRoaXMubGluZSA9IGxpbmU7XG4gICAgfVxuXG4gIHB1YmxpYyBhY2NlcHQ8Uj4odmlzaXRvcjogRXhwclZpc2l0b3I8Uj4pOiBSIHtcbiAgICAgIHJldHVybiB2aXNpdG9yLnZpc2l0QXJyb3dGdW5jdGlvbkV4cHIodGhpcyk7XG4gIH1cblxuICBwdWJsaWMgdG9TdHJpbmcoKTogc3RyaW5nIHtcbiAgICAgIHJldHVybiAnRXhwci5BcnJvd0Z1bmN0aW9uJztcbiAgfVxufVxuXG5leHBvcnQgY2xhc3MgQXNzaWduIGV4dGVuZHMgRXhwciB7XG4gICAgcHVibGljIG5hbWU6IFRva2VuO1xuICAgIHB1YmxpYyB2YWx1ZTogRXhwcjtcblxuICAgIGNvbnN0cnVjdG9yKG5hbWU6IFRva2VuLCB2YWx1ZTogRXhwciwgbGluZTogbnVtYmVyKSB7XG4gICAgICAgIHN1cGVyKCk7XG4gICAgICAgIHRoaXMubmFtZSA9IG5hbWU7XG4gICAgICAgIHRoaXMudmFsdWUgPSB2YWx1ZTtcbiAgICAgICAgdGhpcy5saW5lID0gbGluZTtcbiAgICB9XG5cbiAgcHVibGljIGFjY2VwdDxSPih2aXNpdG9yOiBFeHByVmlzaXRvcjxSPik6IFIge1xuICAgICAgcmV0dXJuIHZpc2l0b3IudmlzaXRBc3NpZ25FeHByKHRoaXMpO1xuICB9XG5cbiAgcHVibGljIHRvU3RyaW5nKCk6IHN0cmluZyB7XG4gICAgICByZXR1cm4gJ0V4cHIuQXNzaWduJztcbiAgfVxufVxuXG5leHBvcnQgY2xhc3MgQmluYXJ5IGV4dGVuZHMgRXhwciB7XG4gICAgcHVibGljIGxlZnQ6IEV4cHI7XG4gICAgcHVibGljIG9wZXJhdG9yOiBUb2tlbjtcbiAgICBwdWJsaWMgcmlnaHQ6IEV4cHI7XG5cbiAgICBjb25zdHJ1Y3RvcihsZWZ0OiBFeHByLCBvcGVyYXRvcjogVG9rZW4sIHJpZ2h0OiBFeHByLCBsaW5lOiBudW1iZXIpIHtcbiAgICAgICAgc3VwZXIoKTtcbiAgICAgICAgdGhpcy5sZWZ0ID0gbGVmdDtcbiAgICAgICAgdGhpcy5vcGVyYXRvciA9IG9wZXJhdG9yO1xuICAgICAgICB0aGlzLnJpZ2h0ID0gcmlnaHQ7XG4gICAgICAgIHRoaXMubGluZSA9IGxpbmU7XG4gICAgfVxuXG4gIHB1YmxpYyBhY2NlcHQ8Uj4odmlzaXRvcjogRXhwclZpc2l0b3I8Uj4pOiBSIHtcbiAgICAgIHJldHVybiB2aXNpdG9yLnZpc2l0QmluYXJ5RXhwcih0aGlzKTtcbiAgfVxuXG4gIHB1YmxpYyB0b1N0cmluZygpOiBzdHJpbmcge1xuICAgICAgcmV0dXJuICdFeHByLkJpbmFyeSc7XG4gIH1cbn1cblxuZXhwb3J0IGNsYXNzIENhbGwgZXh0ZW5kcyBFeHByIHtcbiAgICBwdWJsaWMgY2FsbGVlOiBFeHByO1xuICAgIHB1YmxpYyBwYXJlbjogVG9rZW47XG4gICAgcHVibGljIGFyZ3M6IEV4cHJbXTtcbiAgICBwdWJsaWMgb3B0aW9uYWw6IGJvb2xlYW47XG5cbiAgICBjb25zdHJ1Y3RvcihjYWxsZWU6IEV4cHIsIHBhcmVuOiBUb2tlbiwgYXJnczogRXhwcltdLCBsaW5lOiBudW1iZXIsIG9wdGlvbmFsID0gZmFsc2UpIHtcbiAgICAgICAgc3VwZXIoKTtcbiAgICAgICAgdGhpcy5jYWxsZWUgPSBjYWxsZWU7XG4gICAgICAgIHRoaXMucGFyZW4gPSBwYXJlbjtcbiAgICAgICAgdGhpcy5hcmdzID0gYXJncztcbiAgICAgICAgdGhpcy5saW5lID0gbGluZTtcbiAgICAgICAgdGhpcy5vcHRpb25hbCA9IG9wdGlvbmFsO1xuICAgIH1cblxuICBwdWJsaWMgYWNjZXB0PFI+KHZpc2l0b3I6IEV4cHJWaXNpdG9yPFI+KTogUiB7XG4gICAgICByZXR1cm4gdmlzaXRvci52aXNpdENhbGxFeHByKHRoaXMpO1xuICB9XG5cbiAgcHVibGljIHRvU3RyaW5nKCk6IHN0cmluZyB7XG4gICAgICByZXR1cm4gJ0V4cHIuQ2FsbCc7XG4gIH1cbn1cblxuZXhwb3J0IGNsYXNzIERlYnVnIGV4dGVuZHMgRXhwciB7XG4gICAgcHVibGljIHZhbHVlOiBFeHByO1xuXG4gICAgY29uc3RydWN0b3IodmFsdWU6IEV4cHIsIGxpbmU6IG51bWJlcikge1xuICAgICAgICBzdXBlcigpO1xuICAgICAgICB0aGlzLnZhbHVlID0gdmFsdWU7XG4gICAgICAgIHRoaXMubGluZSA9IGxpbmU7XG4gICAgfVxuXG4gIHB1YmxpYyBhY2NlcHQ8Uj4odmlzaXRvcjogRXhwclZpc2l0b3I8Uj4pOiBSIHtcbiAgICAgIHJldHVybiB2aXNpdG9yLnZpc2l0RGVidWdFeHByKHRoaXMpO1xuICB9XG5cbiAgcHVibGljIHRvU3RyaW5nKCk6IHN0cmluZyB7XG4gICAgICByZXR1cm4gJ0V4cHIuRGVidWcnO1xuICB9XG59XG5cbmV4cG9ydCBjbGFzcyBEaWN0aW9uYXJ5IGV4dGVuZHMgRXhwciB7XG4gICAgcHVibGljIHByb3BlcnRpZXM6IEV4cHJbXTtcblxuICAgIGNvbnN0cnVjdG9yKHByb3BlcnRpZXM6IEV4cHJbXSwgbGluZTogbnVtYmVyKSB7XG4gICAgICAgIHN1cGVyKCk7XG4gICAgICAgIHRoaXMucHJvcGVydGllcyA9IHByb3BlcnRpZXM7XG4gICAgICAgIHRoaXMubGluZSA9IGxpbmU7XG4gICAgfVxuXG4gIHB1YmxpYyBhY2NlcHQ8Uj4odmlzaXRvcjogRXhwclZpc2l0b3I8Uj4pOiBSIHtcbiAgICAgIHJldHVybiB2aXNpdG9yLnZpc2l0RGljdGlvbmFyeUV4cHIodGhpcyk7XG4gIH1cblxuICBwdWJsaWMgdG9TdHJpbmcoKTogc3RyaW5nIHtcbiAgICAgIHJldHVybiAnRXhwci5EaWN0aW9uYXJ5JztcbiAgfVxufVxuXG5leHBvcnQgY2xhc3MgRWFjaCBleHRlbmRzIEV4cHIge1xuICAgIHB1YmxpYyBuYW1lOiBUb2tlbjtcbiAgICBwdWJsaWMga2V5OiBUb2tlbjtcbiAgICBwdWJsaWMgaXRlcmFibGU6IEV4cHI7XG5cbiAgICBjb25zdHJ1Y3RvcihuYW1lOiBUb2tlbiwga2V5OiBUb2tlbiwgaXRlcmFibGU6IEV4cHIsIGxpbmU6IG51bWJlcikge1xuICAgICAgICBzdXBlcigpO1xuICAgICAgICB0aGlzLm5hbWUgPSBuYW1lO1xuICAgICAgICB0aGlzLmtleSA9IGtleTtcbiAgICAgICAgdGhpcy5pdGVyYWJsZSA9IGl0ZXJhYmxlO1xuICAgICAgICB0aGlzLmxpbmUgPSBsaW5lO1xuICAgIH1cblxuICBwdWJsaWMgYWNjZXB0PFI+KHZpc2l0b3I6IEV4cHJWaXNpdG9yPFI+KTogUiB7XG4gICAgICByZXR1cm4gdmlzaXRvci52aXNpdEVhY2hFeHByKHRoaXMpO1xuICB9XG5cbiAgcHVibGljIHRvU3RyaW5nKCk6IHN0cmluZyB7XG4gICAgICByZXR1cm4gJ0V4cHIuRWFjaCc7XG4gIH1cbn1cblxuZXhwb3J0IGNsYXNzIEdldCBleHRlbmRzIEV4cHIge1xuICAgIHB1YmxpYyBlbnRpdHk6IEV4cHI7XG4gICAgcHVibGljIGtleTogRXhwcjtcbiAgICBwdWJsaWMgdHlwZTogVG9rZW5UeXBlO1xuXG4gICAgY29uc3RydWN0b3IoZW50aXR5OiBFeHByLCBrZXk6IEV4cHIsIHR5cGU6IFRva2VuVHlwZSwgbGluZTogbnVtYmVyKSB7XG4gICAgICAgIHN1cGVyKCk7XG4gICAgICAgIHRoaXMuZW50aXR5ID0gZW50aXR5O1xuICAgICAgICB0aGlzLmtleSA9IGtleTtcbiAgICAgICAgdGhpcy50eXBlID0gdHlwZTtcbiAgICAgICAgdGhpcy5saW5lID0gbGluZTtcbiAgICB9XG5cbiAgcHVibGljIGFjY2VwdDxSPih2aXNpdG9yOiBFeHByVmlzaXRvcjxSPik6IFIge1xuICAgICAgcmV0dXJuIHZpc2l0b3IudmlzaXRHZXRFeHByKHRoaXMpO1xuICB9XG5cbiAgcHVibGljIHRvU3RyaW5nKCk6IHN0cmluZyB7XG4gICAgICByZXR1cm4gJ0V4cHIuR2V0JztcbiAgfVxufVxuXG5leHBvcnQgY2xhc3MgR3JvdXBpbmcgZXh0ZW5kcyBFeHByIHtcbiAgICBwdWJsaWMgZXhwcmVzc2lvbjogRXhwcjtcblxuICAgIGNvbnN0cnVjdG9yKGV4cHJlc3Npb246IEV4cHIsIGxpbmU6IG51bWJlcikge1xuICAgICAgICBzdXBlcigpO1xuICAgICAgICB0aGlzLmV4cHJlc3Npb24gPSBleHByZXNzaW9uO1xuICAgICAgICB0aGlzLmxpbmUgPSBsaW5lO1xuICAgIH1cblxuICBwdWJsaWMgYWNjZXB0PFI+KHZpc2l0b3I6IEV4cHJWaXNpdG9yPFI+KTogUiB7XG4gICAgICByZXR1cm4gdmlzaXRvci52aXNpdEdyb3VwaW5nRXhwcih0aGlzKTtcbiAgfVxuXG4gIHB1YmxpYyB0b1N0cmluZygpOiBzdHJpbmcge1xuICAgICAgcmV0dXJuICdFeHByLkdyb3VwaW5nJztcbiAgfVxufVxuXG5leHBvcnQgY2xhc3MgS2V5IGV4dGVuZHMgRXhwciB7XG4gICAgcHVibGljIG5hbWU6IFRva2VuO1xuXG4gICAgY29uc3RydWN0b3IobmFtZTogVG9rZW4sIGxpbmU6IG51bWJlcikge1xuICAgICAgICBzdXBlcigpO1xuICAgICAgICB0aGlzLm5hbWUgPSBuYW1lO1xuICAgICAgICB0aGlzLmxpbmUgPSBsaW5lO1xuICAgIH1cblxuICBwdWJsaWMgYWNjZXB0PFI+KHZpc2l0b3I6IEV4cHJWaXNpdG9yPFI+KTogUiB7XG4gICAgICByZXR1cm4gdmlzaXRvci52aXNpdEtleUV4cHIodGhpcyk7XG4gIH1cblxuICBwdWJsaWMgdG9TdHJpbmcoKTogc3RyaW5nIHtcbiAgICAgIHJldHVybiAnRXhwci5LZXknO1xuICB9XG59XG5cbmV4cG9ydCBjbGFzcyBMb2dpY2FsIGV4dGVuZHMgRXhwciB7XG4gICAgcHVibGljIGxlZnQ6IEV4cHI7XG4gICAgcHVibGljIG9wZXJhdG9yOiBUb2tlbjtcbiAgICBwdWJsaWMgcmlnaHQ6IEV4cHI7XG5cbiAgICBjb25zdHJ1Y3RvcihsZWZ0OiBFeHByLCBvcGVyYXRvcjogVG9rZW4sIHJpZ2h0OiBFeHByLCBsaW5lOiBudW1iZXIpIHtcbiAgICAgICAgc3VwZXIoKTtcbiAgICAgICAgdGhpcy5sZWZ0ID0gbGVmdDtcbiAgICAgICAgdGhpcy5vcGVyYXRvciA9IG9wZXJhdG9yO1xuICAgICAgICB0aGlzLnJpZ2h0ID0gcmlnaHQ7XG4gICAgICAgIHRoaXMubGluZSA9IGxpbmU7XG4gICAgfVxuXG4gIHB1YmxpYyBhY2NlcHQ8Uj4odmlzaXRvcjogRXhwclZpc2l0b3I8Uj4pOiBSIHtcbiAgICAgIHJldHVybiB2aXNpdG9yLnZpc2l0TG9naWNhbEV4cHIodGhpcyk7XG4gIH1cblxuICBwdWJsaWMgdG9TdHJpbmcoKTogc3RyaW5nIHtcbiAgICAgIHJldHVybiAnRXhwci5Mb2dpY2FsJztcbiAgfVxufVxuXG5leHBvcnQgY2xhc3MgTGlzdCBleHRlbmRzIEV4cHIge1xuICAgIHB1YmxpYyB2YWx1ZTogRXhwcltdO1xuXG4gICAgY29uc3RydWN0b3IodmFsdWU6IEV4cHJbXSwgbGluZTogbnVtYmVyKSB7XG4gICAgICAgIHN1cGVyKCk7XG4gICAgICAgIHRoaXMudmFsdWUgPSB2YWx1ZTtcbiAgICAgICAgdGhpcy5saW5lID0gbGluZTtcbiAgICB9XG5cbiAgcHVibGljIGFjY2VwdDxSPih2aXNpdG9yOiBFeHByVmlzaXRvcjxSPik6IFIge1xuICAgICAgcmV0dXJuIHZpc2l0b3IudmlzaXRMaXN0RXhwcih0aGlzKTtcbiAgfVxuXG4gIHB1YmxpYyB0b1N0cmluZygpOiBzdHJpbmcge1xuICAgICAgcmV0dXJuICdFeHByLkxpc3QnO1xuICB9XG59XG5cbmV4cG9ydCBjbGFzcyBMaXRlcmFsIGV4dGVuZHMgRXhwciB7XG4gICAgcHVibGljIHZhbHVlOiBhbnk7XG5cbiAgICBjb25zdHJ1Y3Rvcih2YWx1ZTogYW55LCBsaW5lOiBudW1iZXIpIHtcbiAgICAgICAgc3VwZXIoKTtcbiAgICAgICAgdGhpcy52YWx1ZSA9IHZhbHVlO1xuICAgICAgICB0aGlzLmxpbmUgPSBsaW5lO1xuICAgIH1cblxuICBwdWJsaWMgYWNjZXB0PFI+KHZpc2l0b3I6IEV4cHJWaXNpdG9yPFI+KTogUiB7XG4gICAgICByZXR1cm4gdmlzaXRvci52aXNpdExpdGVyYWxFeHByKHRoaXMpO1xuICB9XG5cbiAgcHVibGljIHRvU3RyaW5nKCk6IHN0cmluZyB7XG4gICAgICByZXR1cm4gJ0V4cHIuTGl0ZXJhbCc7XG4gIH1cbn1cblxuZXhwb3J0IGNsYXNzIE5ldyBleHRlbmRzIEV4cHIge1xuICAgIHB1YmxpYyBjbGF6ejogRXhwcjtcbiAgICBwdWJsaWMgYXJnczogRXhwcltdO1xuXG4gICAgY29uc3RydWN0b3IoY2xheno6IEV4cHIsIGFyZ3M6IEV4cHJbXSwgbGluZTogbnVtYmVyKSB7XG4gICAgICAgIHN1cGVyKCk7XG4gICAgICAgIHRoaXMuY2xhenogPSBjbGF6ejtcbiAgICAgICAgdGhpcy5hcmdzID0gYXJncztcbiAgICAgICAgdGhpcy5saW5lID0gbGluZTtcbiAgICB9XG5cbiAgcHVibGljIGFjY2VwdDxSPih2aXNpdG9yOiBFeHByVmlzaXRvcjxSPik6IFIge1xuICAgICAgcmV0dXJuIHZpc2l0b3IudmlzaXROZXdFeHByKHRoaXMpO1xuICB9XG5cbiAgcHVibGljIHRvU3RyaW5nKCk6IHN0cmluZyB7XG4gICAgICByZXR1cm4gJ0V4cHIuTmV3JztcbiAgfVxufVxuXG5leHBvcnQgY2xhc3MgTnVsbENvYWxlc2NpbmcgZXh0ZW5kcyBFeHByIHtcbiAgICBwdWJsaWMgbGVmdDogRXhwcjtcbiAgICBwdWJsaWMgcmlnaHQ6IEV4cHI7XG5cbiAgICBjb25zdHJ1Y3RvcihsZWZ0OiBFeHByLCByaWdodDogRXhwciwgbGluZTogbnVtYmVyKSB7XG4gICAgICAgIHN1cGVyKCk7XG4gICAgICAgIHRoaXMubGVmdCA9IGxlZnQ7XG4gICAgICAgIHRoaXMucmlnaHQgPSByaWdodDtcbiAgICAgICAgdGhpcy5saW5lID0gbGluZTtcbiAgICB9XG5cbiAgcHVibGljIGFjY2VwdDxSPih2aXNpdG9yOiBFeHByVmlzaXRvcjxSPik6IFIge1xuICAgICAgcmV0dXJuIHZpc2l0b3IudmlzaXROdWxsQ29hbGVzY2luZ0V4cHIodGhpcyk7XG4gIH1cblxuICBwdWJsaWMgdG9TdHJpbmcoKTogc3RyaW5nIHtcbiAgICAgIHJldHVybiAnRXhwci5OdWxsQ29hbGVzY2luZyc7XG4gIH1cbn1cblxuZXhwb3J0IGNsYXNzIFBvc3RmaXggZXh0ZW5kcyBFeHByIHtcbiAgICBwdWJsaWMgZW50aXR5OiBFeHByO1xuICAgIHB1YmxpYyBpbmNyZW1lbnQ6IG51bWJlcjtcblxuICAgIGNvbnN0cnVjdG9yKGVudGl0eTogRXhwciwgaW5jcmVtZW50OiBudW1iZXIsIGxpbmU6IG51bWJlcikge1xuICAgICAgICBzdXBlcigpO1xuICAgICAgICB0aGlzLmVudGl0eSA9IGVudGl0eTtcbiAgICAgICAgdGhpcy5pbmNyZW1lbnQgPSBpbmNyZW1lbnQ7XG4gICAgICAgIHRoaXMubGluZSA9IGxpbmU7XG4gICAgfVxuXG4gIHB1YmxpYyBhY2NlcHQ8Uj4odmlzaXRvcjogRXhwclZpc2l0b3I8Uj4pOiBSIHtcbiAgICAgIHJldHVybiB2aXNpdG9yLnZpc2l0UG9zdGZpeEV4cHIodGhpcyk7XG4gIH1cblxuICBwdWJsaWMgdG9TdHJpbmcoKTogc3RyaW5nIHtcbiAgICAgIHJldHVybiAnRXhwci5Qb3N0Zml4JztcbiAgfVxufVxuXG5leHBvcnQgY2xhc3MgU2V0IGV4dGVuZHMgRXhwciB7XG4gICAgcHVibGljIGVudGl0eTogRXhwcjtcbiAgICBwdWJsaWMga2V5OiBFeHByO1xuICAgIHB1YmxpYyB2YWx1ZTogRXhwcjtcblxuICAgIGNvbnN0cnVjdG9yKGVudGl0eTogRXhwciwga2V5OiBFeHByLCB2YWx1ZTogRXhwciwgbGluZTogbnVtYmVyKSB7XG4gICAgICAgIHN1cGVyKCk7XG4gICAgICAgIHRoaXMuZW50aXR5ID0gZW50aXR5O1xuICAgICAgICB0aGlzLmtleSA9IGtleTtcbiAgICAgICAgdGhpcy52YWx1ZSA9IHZhbHVlO1xuICAgICAgICB0aGlzLmxpbmUgPSBsaW5lO1xuICAgIH1cblxuICBwdWJsaWMgYWNjZXB0PFI+KHZpc2l0b3I6IEV4cHJWaXNpdG9yPFI+KTogUiB7XG4gICAgICByZXR1cm4gdmlzaXRvci52aXNpdFNldEV4cHIodGhpcyk7XG4gIH1cblxuICBwdWJsaWMgdG9TdHJpbmcoKTogc3RyaW5nIHtcbiAgICAgIHJldHVybiAnRXhwci5TZXQnO1xuICB9XG59XG5cbmV4cG9ydCBjbGFzcyBQaXBlbGluZSBleHRlbmRzIEV4cHIge1xuICAgIHB1YmxpYyBsZWZ0OiBFeHByO1xuICAgIHB1YmxpYyByaWdodDogRXhwcjtcblxuICAgIGNvbnN0cnVjdG9yKGxlZnQ6IEV4cHIsIHJpZ2h0OiBFeHByLCBsaW5lOiBudW1iZXIpIHtcbiAgICAgICAgc3VwZXIoKTtcbiAgICAgICAgdGhpcy5sZWZ0ID0gbGVmdDtcbiAgICAgICAgdGhpcy5yaWdodCA9IHJpZ2h0O1xuICAgICAgICB0aGlzLmxpbmUgPSBsaW5lO1xuICAgIH1cblxuICBwdWJsaWMgYWNjZXB0PFI+KHZpc2l0b3I6IEV4cHJWaXNpdG9yPFI+KTogUiB7XG4gICAgICByZXR1cm4gdmlzaXRvci52aXNpdFBpcGVsaW5lRXhwcih0aGlzKTtcbiAgfVxuXG4gIHB1YmxpYyB0b1N0cmluZygpOiBzdHJpbmcge1xuICAgICAgcmV0dXJuICdFeHByLlBpcGVsaW5lJztcbiAgfVxufVxuXG5leHBvcnQgY2xhc3MgU3ByZWFkIGV4dGVuZHMgRXhwciB7XG4gICAgcHVibGljIHZhbHVlOiBFeHByO1xuXG4gICAgY29uc3RydWN0b3IodmFsdWU6IEV4cHIsIGxpbmU6IG51bWJlcikge1xuICAgICAgICBzdXBlcigpO1xuICAgICAgICB0aGlzLnZhbHVlID0gdmFsdWU7XG4gICAgICAgIHRoaXMubGluZSA9IGxpbmU7XG4gICAgfVxuXG4gIHB1YmxpYyBhY2NlcHQ8Uj4odmlzaXRvcjogRXhwclZpc2l0b3I8Uj4pOiBSIHtcbiAgICAgIHJldHVybiB2aXNpdG9yLnZpc2l0U3ByZWFkRXhwcih0aGlzKTtcbiAgfVxuXG4gIHB1YmxpYyB0b1N0cmluZygpOiBzdHJpbmcge1xuICAgICAgcmV0dXJuICdFeHByLlNwcmVhZCc7XG4gIH1cbn1cblxuZXhwb3J0IGNsYXNzIFRlbXBsYXRlIGV4dGVuZHMgRXhwciB7XG4gICAgcHVibGljIHZhbHVlOiBzdHJpbmc7XG5cbiAgICBjb25zdHJ1Y3Rvcih2YWx1ZTogc3RyaW5nLCBsaW5lOiBudW1iZXIpIHtcbiAgICAgICAgc3VwZXIoKTtcbiAgICAgICAgdGhpcy52YWx1ZSA9IHZhbHVlO1xuICAgICAgICB0aGlzLmxpbmUgPSBsaW5lO1xuICAgIH1cblxuICBwdWJsaWMgYWNjZXB0PFI+KHZpc2l0b3I6IEV4cHJWaXNpdG9yPFI+KTogUiB7XG4gICAgICByZXR1cm4gdmlzaXRvci52aXNpdFRlbXBsYXRlRXhwcih0aGlzKTtcbiAgfVxuXG4gIHB1YmxpYyB0b1N0cmluZygpOiBzdHJpbmcge1xuICAgICAgcmV0dXJuICdFeHByLlRlbXBsYXRlJztcbiAgfVxufVxuXG5leHBvcnQgY2xhc3MgVGVybmFyeSBleHRlbmRzIEV4cHIge1xuICAgIHB1YmxpYyBjb25kaXRpb246IEV4cHI7XG4gICAgcHVibGljIHRoZW5FeHByOiBFeHByO1xuICAgIHB1YmxpYyBlbHNlRXhwcjogRXhwcjtcblxuICAgIGNvbnN0cnVjdG9yKGNvbmRpdGlvbjogRXhwciwgdGhlbkV4cHI6IEV4cHIsIGVsc2VFeHByOiBFeHByLCBsaW5lOiBudW1iZXIpIHtcbiAgICAgICAgc3VwZXIoKTtcbiAgICAgICAgdGhpcy5jb25kaXRpb24gPSBjb25kaXRpb247XG4gICAgICAgIHRoaXMudGhlbkV4cHIgPSB0aGVuRXhwcjtcbiAgICAgICAgdGhpcy5lbHNlRXhwciA9IGVsc2VFeHByO1xuICAgICAgICB0aGlzLmxpbmUgPSBsaW5lO1xuICAgIH1cblxuICBwdWJsaWMgYWNjZXB0PFI+KHZpc2l0b3I6IEV4cHJWaXNpdG9yPFI+KTogUiB7XG4gICAgICByZXR1cm4gdmlzaXRvci52aXNpdFRlcm5hcnlFeHByKHRoaXMpO1xuICB9XG5cbiAgcHVibGljIHRvU3RyaW5nKCk6IHN0cmluZyB7XG4gICAgICByZXR1cm4gJ0V4cHIuVGVybmFyeSc7XG4gIH1cbn1cblxuZXhwb3J0IGNsYXNzIFR5cGVvZiBleHRlbmRzIEV4cHIge1xuICAgIHB1YmxpYyB2YWx1ZTogRXhwcjtcblxuICAgIGNvbnN0cnVjdG9yKHZhbHVlOiBFeHByLCBsaW5lOiBudW1iZXIpIHtcbiAgICAgICAgc3VwZXIoKTtcbiAgICAgICAgdGhpcy52YWx1ZSA9IHZhbHVlO1xuICAgICAgICB0aGlzLmxpbmUgPSBsaW5lO1xuICAgIH1cblxuICBwdWJsaWMgYWNjZXB0PFI+KHZpc2l0b3I6IEV4cHJWaXNpdG9yPFI+KTogUiB7XG4gICAgICByZXR1cm4gdmlzaXRvci52aXNpdFR5cGVvZkV4cHIodGhpcyk7XG4gIH1cblxuICBwdWJsaWMgdG9TdHJpbmcoKTogc3RyaW5nIHtcbiAgICAgIHJldHVybiAnRXhwci5UeXBlb2YnO1xuICB9XG59XG5cbmV4cG9ydCBjbGFzcyBVbmFyeSBleHRlbmRzIEV4cHIge1xuICAgIHB1YmxpYyBvcGVyYXRvcjogVG9rZW47XG4gICAgcHVibGljIHJpZ2h0OiBFeHByO1xuXG4gICAgY29uc3RydWN0b3Iob3BlcmF0b3I6IFRva2VuLCByaWdodDogRXhwciwgbGluZTogbnVtYmVyKSB7XG4gICAgICAgIHN1cGVyKCk7XG4gICAgICAgIHRoaXMub3BlcmF0b3IgPSBvcGVyYXRvcjtcbiAgICAgICAgdGhpcy5yaWdodCA9IHJpZ2h0O1xuICAgICAgICB0aGlzLmxpbmUgPSBsaW5lO1xuICAgIH1cblxuICBwdWJsaWMgYWNjZXB0PFI+KHZpc2l0b3I6IEV4cHJWaXNpdG9yPFI+KTogUiB7XG4gICAgICByZXR1cm4gdmlzaXRvci52aXNpdFVuYXJ5RXhwcih0aGlzKTtcbiAgfVxuXG4gIHB1YmxpYyB0b1N0cmluZygpOiBzdHJpbmcge1xuICAgICAgcmV0dXJuICdFeHByLlVuYXJ5JztcbiAgfVxufVxuXG5leHBvcnQgY2xhc3MgVmFyaWFibGUgZXh0ZW5kcyBFeHByIHtcbiAgICBwdWJsaWMgbmFtZTogVG9rZW47XG5cbiAgICBjb25zdHJ1Y3RvcihuYW1lOiBUb2tlbiwgbGluZTogbnVtYmVyKSB7XG4gICAgICAgIHN1cGVyKCk7XG4gICAgICAgIHRoaXMubmFtZSA9IG5hbWU7XG4gICAgICAgIHRoaXMubGluZSA9IGxpbmU7XG4gICAgfVxuXG4gIHB1YmxpYyBhY2NlcHQ8Uj4odmlzaXRvcjogRXhwclZpc2l0b3I8Uj4pOiBSIHtcbiAgICAgIHJldHVybiB2aXNpdG9yLnZpc2l0VmFyaWFibGVFeHByKHRoaXMpO1xuICB9XG5cbiAgcHVibGljIHRvU3RyaW5nKCk6IHN0cmluZyB7XG4gICAgICByZXR1cm4gJ0V4cHIuVmFyaWFibGUnO1xuICB9XG59XG5cbmV4cG9ydCBjbGFzcyBWb2lkIGV4dGVuZHMgRXhwciB7XG4gICAgcHVibGljIHZhbHVlOiBFeHByO1xuXG4gICAgY29uc3RydWN0b3IodmFsdWU6IEV4cHIsIGxpbmU6IG51bWJlcikge1xuICAgICAgICBzdXBlcigpO1xuICAgICAgICB0aGlzLnZhbHVlID0gdmFsdWU7XG4gICAgICAgIHRoaXMubGluZSA9IGxpbmU7XG4gICAgfVxuXG4gIHB1YmxpYyBhY2NlcHQ8Uj4odmlzaXRvcjogRXhwclZpc2l0b3I8Uj4pOiBSIHtcbiAgICAgIHJldHVybiB2aXNpdG9yLnZpc2l0Vm9pZEV4cHIodGhpcyk7XG4gIH1cblxuICBwdWJsaWMgdG9TdHJpbmcoKTogc3RyaW5nIHtcbiAgICAgIHJldHVybiAnRXhwci5Wb2lkJztcbiAgfVxufVxuXG4iLCIvLyBBc3NpZ25tZW50IGlzIHdlYWtlc3QuIEJpbmFyeSBvcGVyYXRvcnMgZm9sbG93IGluIGluY3JlYXNpbmcgcHJlY2VkZW5jZS5cbi8vIE90aGVyIHRva2VucywgaW5jbHVkaW5nIHBpcGVsaW5lLCB0ZXJuYXJ5IGFuZCA/PywgaGF2ZSB0aGVpciBvd24gZ3JhbW1hci5cbmV4cG9ydCBjb25zdCBBU1NJR05NRU5UID0gMTtcbmNvbnN0IExPR0lDQUxfT1IgPSAyO1xuY29uc3QgTE9HSUNBTF9BTkQgPSAzO1xuY29uc3QgQklUV0lTRV9PUiA9IDQ7XG5jb25zdCBCSVRXSVNFX1hPUiA9IDU7XG5jb25zdCBFUVVBTElUWSA9IDY7XG5jb25zdCBSRUxBVElPTkFMID0gNztcbmNvbnN0IFNISUZUID0gODtcbmNvbnN0IEFERElUSVZFID0gOTtcbmNvbnN0IE1VTFRJUExJQ0FUSVZFID0gMTA7XG5cbi8vIEVudHJpZXMgZ2l2ZSB0aGUgcHVibGljIHRva2VuIG5hbWUsIG9wdGlvbmFsIHByZWNlZGVuY2UgYW5kIG9wZXJhdG9yIHNwZWxsaW5ncy5cbi8vIE9yZGVyIGRlZmluZXMgdGhlIG51bWVyaWMgSURzIGV4cG9zZWQgYnkgU2Nhbm5lci4gS2VlcCBrZXl3b3JkcyBsYXN0LlxuZXhwb3J0IGNvbnN0IGRlZmluaXRpb25zID0gW1xuICAvLyBQYXJzZXIgVG9rZW5zXG4gIFtcIkVvZlwiXSxcbiAgW1wiUGFuaWNcIl0sXG5cbiAgLy8gU2luZ2xlIENoYXJhY3RlciBUb2tlbnNcbiAgW1wiQW1wZXJzYW5kXCIsIDAsIFwiJlwiXSxcbiAgW1wiQXRTaWduXCJdLFxuICBbXCJDYXJldFwiLCBCSVRXSVNFX1hPUiwgXCJeXCJdLFxuICBbXCJDb21tYVwiLCAwLCBcIixcIl0sXG4gIFtcIkRvbGxhclwiXSxcbiAgW1wiRG90XCIsIDAsIFwiLlwiXSxcbiAgW1wiSGFzaFwiLCAwLCBcIiNcIl0sXG4gIFtcIkxlZnRCcmFjZVwiLCAwLCBcIntcIl0sXG4gIFtcIkxlZnRCcmFja2V0XCIsIDAsIFwiW1wiXSxcbiAgW1wiTGVmdFBhcmVuXCIsIDAsIFwiKFwiXSxcbiAgW1wiUGVyY2VudFwiLCBNVUxUSVBMSUNBVElWRSwgXCIlXCJdLFxuICBbXCJQaXBlXCIsIEJJVFdJU0VfT1IsIFwifFwiXSxcbiAgW1wiUmlnaHRCcmFjZVwiLCAwLCBcIn1cIl0sXG4gIFtcIlJpZ2h0QnJhY2tldFwiLCAwLCBcIl1cIl0sXG4gIFtcIlJpZ2h0UGFyZW5cIiwgMCwgXCIpXCJdLFxuICBbXCJTZW1pY29sb25cIiwgMCwgXCI7XCJdLFxuICBbXCJTbGFzaFwiLCBNVUxUSVBMSUNBVElWRSwgXCIvXCJdLFxuICBbXCJTdGFyXCIsIE1VTFRJUExJQ0FUSVZFLCBcIipcIl0sXG5cbiAgLy8gT3BlcmF0b3JzIGFuZCB0aGVpciBwcmVmaXhlc1xuICBbXCJBcnJvd1wiLCAwLCBcIj0+XCIsIFwiOj1cIl0sXG4gIFtcIkJhbmdcIiwgMCwgXCIhXCJdLFxuICBbXCJCYW5nRXF1YWxcIiwgRVFVQUxJVFksIFwiIT1cIl0sXG4gIFtcIkJhbmdFcXVhbEVxdWFsXCIsIEVRVUFMSVRZLCBcIiE9PVwiXSxcbiAgW1wiQ29sb25cIiwgMCwgXCI6XCJdLFxuICBbXCJFcXVhbFwiLCBBU1NJR05NRU5ULCBcIj1cIl0sXG4gIFtcIkVxdWFsRXF1YWxcIiwgRVFVQUxJVFksIFwiPT1cIl0sXG4gIFtcIkVxdWFsRXF1YWxFcXVhbFwiLCBFUVVBTElUWSwgXCI9PT1cIl0sXG4gIFtcIkdyZWF0ZXJcIiwgUkVMQVRJT05BTCwgXCI+XCJdLFxuICBbXCJHcmVhdGVyRXF1YWxcIiwgUkVMQVRJT05BTCwgXCI+PVwiXSxcbiAgW1wiTGVzc1wiLCBSRUxBVElPTkFMLCBcIjxcIl0sXG4gIFtcIkxlc3NFcXVhbFwiLCBSRUxBVElPTkFMLCBcIjw9XCJdLFxuICBbXCJNaW51c1wiLCBBRERJVElWRSwgXCItXCJdLFxuICBbXCJNaW51c0VxdWFsXCIsIEFTU0lHTk1FTlQsIFwiLT1cIl0sXG4gIFtcIk1pbnVzTWludXNcIiwgMCwgXCItLVwiXSxcbiAgW1wiUGVyY2VudEVxdWFsXCIsIEFTU0lHTk1FTlQsIFwiJT1cIl0sXG4gIFtcIlBsdXNcIiwgQURESVRJVkUsIFwiK1wiXSxcbiAgW1wiUGx1c0VxdWFsXCIsIEFTU0lHTk1FTlQsIFwiKz1cIl0sXG4gIFtcIlBsdXNQbHVzXCIsIDAsIFwiKytcIl0sXG4gIFtcIlF1ZXN0aW9uXCIsIDAsIFwiP1wiXSxcbiAgW1wiUXVlc3Rpb25Eb3RcIiwgMCwgXCI/LlwiXSxcbiAgW1wiUXVlc3Rpb25RdWVzdGlvblwiLCAwLCBcIj8/XCJdLFxuICBbXCJTbGFzaEVxdWFsXCIsIEFTU0lHTk1FTlQsIFwiLz1cIl0sXG4gIFtcIlN0YXJFcXVhbFwiLCBBU1NJR05NRU5ULCBcIio9XCJdLFxuICBbXCJEb3REb3RcIiwgMCwgXCIuLlwiXSxcbiAgW1wiRG90RG90RG90XCIsIDAsIFwiLi4uXCJdLFxuICBbXCJMZXNzRXF1YWxHcmVhdGVyXCIsIDAsIFwiPD0+XCJdLFxuXG4gIC8vIExpdGVyYWxzXG4gIFtcIklkZW50aWZpZXJcIl0sXG4gIFtcIlRlbXBsYXRlXCJdLFxuICBbXCJTdHJpbmdcIl0sXG4gIFtcIk51bWJlclwiXSxcblxuICAvLyBTaGlmdHMsIHBpcGVsaW5lIGFuZCBiaXR3aXNlIGNvbXBsZW1lbnRcbiAgW1wiTGVmdFNoaWZ0XCIsIFNISUZULCBcIjw8XCJdLFxuICBbXCJSaWdodFNoaWZ0XCIsIFNISUZULCBcIj4+XCJdLFxuICBbXCJQaXBlbGluZVwiLCAwLCBcInw+XCJdLFxuICBbXCJUaWxkZVwiLCAwLCBcIn5cIl0sXG5cbiAgLy8gS2V5d29yZHNcbiAgW1wiQW5kXCIsIExPR0lDQUxfQU5ELCBcIiYmXCJdLFxuICBbXCJDb25zdFwiXSxcbiAgW1wiRGVidWdcIl0sXG4gIFtcIkZhbHNlXCJdLFxuICBbXCJJblwiLCBSRUxBVElPTkFMXSxcbiAgW1wiSW5zdGFuY2VvZlwiLCBSRUxBVElPTkFMXSxcbiAgW1wiTmV3XCJdLFxuICBbXCJOdWxsXCJdLFxuICBbXCJVbmRlZmluZWRcIl0sXG4gIFtcIk9mXCJdLFxuICBbXCJPclwiLCBMT0dJQ0FMX09SLCBcInx8XCJdLFxuICBbXCJUcnVlXCJdLFxuICBbXCJUeXBlb2ZcIl0sXG4gIFtcIlZvaWRcIl0sXG4gIFtcIldpdGhcIl0sXG5dIGFzIGNvbnN0IHNhdGlzZmllcyByZWFkb25seSAocmVhZG9ubHkgW25hbWU6IHN0cmluZywgcmFuaz86IG51bWJlciwgLi4uc3ltYm9sczogc3RyaW5nW11dKVtdO1xuXG5leHBvcnQgZnVuY3Rpb24gcHJlY2VkZW5jZSh0eXBlOiBUb2tlblR5cGUpIHtcbiAgcmV0dXJuIGRlZmluaXRpb25zW3R5cGVdPy5bMV0gPz8gMDtcbn1cblxudHlwZSBJbmRleCA9IEV4dHJhY3Q8a2V5b2YgdHlwZW9mIGRlZmluaXRpb25zLCBgJHtudW1iZXJ9YD47XG50eXBlIFRva2VuSWRzID0ge1xuICBbSSBpbiBJbmRleCBhcyB0eXBlb2YgZGVmaW5pdGlvbnNbSV1bMF1dOiBJIGV4dGVuZHMgYCR7aW5mZXIgTiBleHRlbmRzIG51bWJlcn1gID8gTiA6IG5ldmVyO1xufTtcbmV4cG9ydCB0eXBlIFRva2VuTmFtZSA9IGtleW9mIFRva2VuSWRzO1xuZXhwb3J0IHR5cGUgVG9rZW5UeXBlID0gVG9rZW5JZHNbVG9rZW5OYW1lXTtcblxuLy8gS2VlcCBib3RoIGVudW0gbG9va3VwcyB3aXRob3V0IGVtaXR0aW5nIGEgc2VwYXJhdGUgYXNzaWdubWVudCBwZXIgdG9rZW4uXG5mdW5jdGlvbiB0b2tlblRhYmxlKCkge1xuICBjb25zdCB0YWJsZTogUmVjb3JkPHN0cmluZywgc3RyaW5nIHwgbnVtYmVyPiA9IHt9O1xuICBkZWZpbml0aW9ucy5mb3JFYWNoKChbbmFtZV0sIGkpID0+IHtcbiAgICB0YWJsZVtuYW1lXSA9IGk7XG4gICAgdGFibGVbaV0gPSBuYW1lO1xuICB9KTtcbiAgcmV0dXJuIHRhYmxlIGFzIFRva2VuSWRzICYgUmVjb3JkPG51bWJlciwgVG9rZW5OYW1lPjtcbn1cbmV4cG9ydCBjb25zdCBUb2tlblR5cGUgPSAvKiBAX19QVVJFX18gKi8gdG9rZW5UYWJsZSgpO1xuXG5leHBvcnQgY2xhc3MgVG9rZW4ge1xuICBwdWJsaWMgbmFtZTogc3RyaW5nO1xuICBwdWJsaWMgbGluZTogbnVtYmVyO1xuICBwdWJsaWMgY29sOiBudW1iZXI7XG4gIHB1YmxpYyB0eXBlOiBUb2tlblR5cGU7XG4gIHB1YmxpYyBsaXRlcmFsOiBhbnk7XG4gIHB1YmxpYyBsZXhlbWU6IHN0cmluZztcblxuICBjb25zdHJ1Y3RvcihcbiAgICB0eXBlOiBUb2tlblR5cGUsXG4gICAgbGV4ZW1lOiBzdHJpbmcsXG4gICAgbGl0ZXJhbDogYW55LFxuICAgIGxpbmU6IG51bWJlcixcbiAgICBjb2w6IG51bWJlclxuICApIHtcbiAgICB0aGlzLm5hbWUgPSBkZWZpbml0aW9uc1t0eXBlXT8uWzBdO1xuICAgIHRoaXMudHlwZSA9IHR5cGU7XG4gICAgdGhpcy5sZXhlbWUgPSBsZXhlbWU7XG4gICAgdGhpcy5saXRlcmFsID0gbGl0ZXJhbDtcbiAgICB0aGlzLmxpbmUgPSBsaW5lO1xuICAgIHRoaXMuY29sID0gY29sO1xuICB9XG5cbiAgcHVibGljIHRvU3RyaW5nKCkge1xuICAgIHJldHVybiBgWygke3RoaXMubGluZX0pOlwiJHt0aGlzLmxleGVtZX1cIl1gO1xuICB9XG59XG5cbmV4cG9ydCBjb25zdCBXaGl0ZVNwYWNlcyA9IFtcIiBcIiwgXCJcXG5cIiwgXCJcXHRcIiwgXCJcXHJcIl0gYXMgY29uc3Q7XG5cbmV4cG9ydCBjb25zdCBTZWxmQ2xvc2luZ1RhZ3MgPSBbXG4gIFwiYXJlYVwiLFxuICBcImJhc2VcIixcbiAgXCJiclwiLFxuICBcImNvbFwiLFxuICBcImVtYmVkXCIsXG4gIFwiaHJcIixcbiAgXCJpbWdcIixcbiAgXCJpbnB1dFwiLFxuICBcImxpbmtcIixcbiAgXCJtZXRhXCIsXG4gIFwicGFyYW1cIixcbiAgXCJzb3VyY2VcIixcbiAgXCJ0cmFja1wiLFxuICBcIndiclwiLFxuXTtcbiIsIi8vIEdlbmVyYXRlZCBmcm9tIHRva2VuLnRzIGJ5IHBucG0gZ2VuZXJhdG9yLlxuZXhwb3J0IGNvbnN0IEVvZiA9IDA7XG5leHBvcnQgY29uc3QgUGFuaWMgPSAxO1xuZXhwb3J0IGNvbnN0IEFtcGVyc2FuZCA9IDI7XG5leHBvcnQgY29uc3QgQXRTaWduID0gMztcbmV4cG9ydCBjb25zdCBDYXJldCA9IDQ7XG5leHBvcnQgY29uc3QgQ29tbWEgPSA1O1xuZXhwb3J0IGNvbnN0IERvbGxhciA9IDY7XG5leHBvcnQgY29uc3QgRG90ID0gNztcbmV4cG9ydCBjb25zdCBIYXNoID0gODtcbmV4cG9ydCBjb25zdCBMZWZ0QnJhY2UgPSA5O1xuZXhwb3J0IGNvbnN0IExlZnRCcmFja2V0ID0gMTA7XG5leHBvcnQgY29uc3QgTGVmdFBhcmVuID0gMTE7XG5leHBvcnQgY29uc3QgUGVyY2VudCA9IDEyO1xuZXhwb3J0IGNvbnN0IFBpcGUgPSAxMztcbmV4cG9ydCBjb25zdCBSaWdodEJyYWNlID0gMTQ7XG5leHBvcnQgY29uc3QgUmlnaHRCcmFja2V0ID0gMTU7XG5leHBvcnQgY29uc3QgUmlnaHRQYXJlbiA9IDE2O1xuZXhwb3J0IGNvbnN0IFNlbWljb2xvbiA9IDE3O1xuZXhwb3J0IGNvbnN0IFNsYXNoID0gMTg7XG5leHBvcnQgY29uc3QgU3RhciA9IDE5O1xuZXhwb3J0IGNvbnN0IEFycm93ID0gMjA7XG5leHBvcnQgY29uc3QgQmFuZyA9IDIxO1xuZXhwb3J0IGNvbnN0IEJhbmdFcXVhbCA9IDIyO1xuZXhwb3J0IGNvbnN0IEJhbmdFcXVhbEVxdWFsID0gMjM7XG5leHBvcnQgY29uc3QgQ29sb24gPSAyNDtcbmV4cG9ydCBjb25zdCBFcXVhbCA9IDI1O1xuZXhwb3J0IGNvbnN0IEVxdWFsRXF1YWwgPSAyNjtcbmV4cG9ydCBjb25zdCBFcXVhbEVxdWFsRXF1YWwgPSAyNztcbmV4cG9ydCBjb25zdCBHcmVhdGVyID0gMjg7XG5leHBvcnQgY29uc3QgR3JlYXRlckVxdWFsID0gMjk7XG5leHBvcnQgY29uc3QgTGVzcyA9IDMwO1xuZXhwb3J0IGNvbnN0IExlc3NFcXVhbCA9IDMxO1xuZXhwb3J0IGNvbnN0IE1pbnVzID0gMzI7XG5leHBvcnQgY29uc3QgTWludXNFcXVhbCA9IDMzO1xuZXhwb3J0IGNvbnN0IE1pbnVzTWludXMgPSAzNDtcbmV4cG9ydCBjb25zdCBQZXJjZW50RXF1YWwgPSAzNTtcbmV4cG9ydCBjb25zdCBQbHVzID0gMzY7XG5leHBvcnQgY29uc3QgUGx1c0VxdWFsID0gMzc7XG5leHBvcnQgY29uc3QgUGx1c1BsdXMgPSAzODtcbmV4cG9ydCBjb25zdCBRdWVzdGlvbiA9IDM5O1xuZXhwb3J0IGNvbnN0IFF1ZXN0aW9uRG90ID0gNDA7XG5leHBvcnQgY29uc3QgUXVlc3Rpb25RdWVzdGlvbiA9IDQxO1xuZXhwb3J0IGNvbnN0IFNsYXNoRXF1YWwgPSA0MjtcbmV4cG9ydCBjb25zdCBTdGFyRXF1YWwgPSA0MztcbmV4cG9ydCBjb25zdCBEb3REb3QgPSA0NDtcbmV4cG9ydCBjb25zdCBEb3REb3REb3QgPSA0NTtcbmV4cG9ydCBjb25zdCBMZXNzRXF1YWxHcmVhdGVyID0gNDY7XG5leHBvcnQgY29uc3QgSWRlbnRpZmllciA9IDQ3O1xuZXhwb3J0IGNvbnN0IFRlbXBsYXRlID0gNDg7XG5leHBvcnQgY29uc3QgU3RyaW5nID0gNDk7XG5leHBvcnQgY29uc3QgTnVtYmVyID0gNTA7XG5leHBvcnQgY29uc3QgTGVmdFNoaWZ0ID0gNTE7XG5leHBvcnQgY29uc3QgUmlnaHRTaGlmdCA9IDUyO1xuZXhwb3J0IGNvbnN0IFBpcGVsaW5lID0gNTM7XG5leHBvcnQgY29uc3QgVGlsZGUgPSA1NDtcbmV4cG9ydCBjb25zdCBBbmQgPSA1NTtcbmV4cG9ydCBjb25zdCBDb25zdCA9IDU2O1xuZXhwb3J0IGNvbnN0IERlYnVnID0gNTc7XG5leHBvcnQgY29uc3QgRmFsc2UgPSA1ODtcbmV4cG9ydCBjb25zdCBJbiA9IDU5O1xuZXhwb3J0IGNvbnN0IEluc3RhbmNlb2YgPSA2MDtcbmV4cG9ydCBjb25zdCBOZXcgPSA2MTtcbmV4cG9ydCBjb25zdCBOdWxsID0gNjI7XG5leHBvcnQgY29uc3QgVW5kZWZpbmVkID0gNjM7XG5leHBvcnQgY29uc3QgT2YgPSA2NDtcbmV4cG9ydCBjb25zdCBPciA9IDY1O1xuZXhwb3J0IGNvbnN0IFRydWUgPSA2NjtcbmV4cG9ydCBjb25zdCBUeXBlb2YgPSA2NztcbmV4cG9ydCBjb25zdCBWb2lkID0gNjg7XG5leHBvcnQgY29uc3QgV2l0aCA9IDY5O1xuIiwiaW1wb3J0ICogYXMgS0Vycm9yQ29kZSBmcm9tIFwiLi90eXBlcy9jb2Rlc1wiO1xuaW1wb3J0IHsgS2FzcGVyRXJyb3IsIEtFcnJvckNvZGVUeXBlIH0gZnJvbSBcIi4vdHlwZXMvZXJyb3JcIjtcbmltcG9ydCAqIGFzIEV4cHIgZnJvbSBcIi4vdHlwZXMvZXhwcmVzc2lvbnNcIjtcbmltcG9ydCB7IEFTU0lHTk1FTlQsIHByZWNlZGVuY2UsIFRva2VuLCB0eXBlIFRva2VuVHlwZSBhcyBUb2tlbklkIH0gZnJvbSBcIi4vdHlwZXMvdG9rZW5cIjtcbmltcG9ydCAqIGFzIFRva2VuVHlwZSBmcm9tIFwiLi90eXBlcy90b2tlbi1pZHNcIjtcblxuZXhwb3J0IGNsYXNzIEV4cHJlc3Npb25QYXJzZXIge1xuICBwcml2YXRlIGN1cnJlbnQ6IG51bWJlcjtcbiAgcHJpdmF0ZSB0b2tlbnM6IFRva2VuW107XG4gIHByaXZhdGUgc291cmNlOiBzdHJpbmc7XG5cbiAgcHVibGljIHBhcnNlKHRva2VuczogVG9rZW5bXSwgc291cmNlID0gXCJcIik6IEV4cHIuRXhwcltdIHtcbiAgICB0aGlzLmN1cnJlbnQgPSAwO1xuICAgIHRoaXMudG9rZW5zID0gdG9rZW5zO1xuICAgIHRoaXMuc291cmNlID0gc291cmNlO1xuICAgIGNvbnN0IGV4cHJlc3Npb25zOiBFeHByLkV4cHJbXSA9IFtdO1xuICAgIHdoaWxlICghdGhpcy5lb2YoKSkge1xuICAgICAgZXhwcmVzc2lvbnMucHVzaCh0aGlzLmV4cHJlc3Npb24oKSk7XG4gICAgfVxuICAgIHJldHVybiBleHByZXNzaW9ucztcbiAgfVxuXG4gIHByaXZhdGUgbWF0Y2goLi4udHlwZXM6IFRva2VuSWRbXSk6IFRva2VuIHwgdW5kZWZpbmVkIHtcbiAgICBmb3IgKGNvbnN0IHR5cGUgb2YgdHlwZXMpIHtcbiAgICAgIGlmICh0aGlzLmNoZWNrKHR5cGUpKSByZXR1cm4gdGhpcy5hZHZhbmNlKCk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBhZHZhbmNlKCk6IFRva2VuIHtcbiAgICBjb25zdCB0b2tlbiA9IHRoaXMucGVlaygpO1xuICAgIGlmICh0b2tlbi50eXBlICE9PSBUb2tlblR5cGUuRW9mKSB0aGlzLmN1cnJlbnQrKztcbiAgICByZXR1cm4gdG9rZW47XG4gIH1cblxuICBwcml2YXRlIHBlZWsoKTogVG9rZW4ge1xuICAgIHJldHVybiB0aGlzLnRva2Vuc1t0aGlzLmN1cnJlbnRdO1xuICB9XG5cbiAgcHJpdmF0ZSBwcmV2aW91cygpOiBUb2tlbiB7XG4gICAgcmV0dXJuIHRoaXMudG9rZW5zW3RoaXMuY3VycmVudCAtIDFdO1xuICB9XG5cbiAgcHJpdmF0ZSBjaGVjayh0eXBlOiBUb2tlbklkKTogYm9vbGVhbiB7XG4gICAgcmV0dXJuIHRoaXMucGVlaygpLnR5cGUgPT09IHR5cGU7XG4gIH1cblxuICBwcml2YXRlIGVvZigpOiBib29sZWFuIHtcbiAgICByZXR1cm4gdGhpcy5jaGVjayhUb2tlblR5cGUuRW9mKTtcbiAgfVxuXG4gIHByaXZhdGUgY29uc3VtZSh0eXBlOiBUb2tlbklkLCBtZXNzYWdlOiBzdHJpbmcpOiBUb2tlbiB7XG4gICAgY29uc3QgdG9rZW4gPSB0aGlzLnBlZWsoKTtcbiAgICBpZiAodG9rZW4udHlwZSA9PT0gdHlwZSkgcmV0dXJuIHRoaXMuYWR2YW5jZSgpO1xuICAgIHJldHVybiB0aGlzLmVycm9yKEtFcnJvckNvZGUuVU5FWFBFQ1RFRF9UT0tFTiwgdG9rZW4sIHsgbWVzc2FnZTogbWVzc2FnZSwgdG9rZW46IHRva2VuLmxleGVtZSB9KTtcbiAgfVxuXG4gIHByaXZhdGUgZXJyb3IoY29kZTogS0Vycm9yQ29kZVR5cGUsIHRva2VuOiBUb2tlbiwgYXJnczogYW55ID0ge30pOiBhbnkge1xuICAgIHRocm93IG5ldyBLYXNwZXJFcnJvcihjb2RlLCBhcmdzLCB7IGxpbmU6IHRva2VuLmxpbmUsIGNvbDogdG9rZW4uY29sLCBzb3VyY2U6IHRoaXMuc291cmNlIH0pO1xuICB9XG5cbiAgcHVibGljIGZvcmVhY2godG9rZW5zOiBUb2tlbltdLCBzb3VyY2UgPSBcIlwiKTogRXhwci5FeHByIHtcbiAgICB0aGlzLnNvdXJjZSA9IHNvdXJjZTtcbiAgICB0aGlzLmN1cnJlbnQgPSAwO1xuICAgIHRoaXMudG9rZW5zID0gdG9rZW5zO1xuXG4gICAgY29uc3QgbmFtZSA9IHRoaXMuY29uc3VtZShUb2tlblR5cGUuSWRlbnRpZmllciwgXCJFeHBlY3RlZCBhbiBAZWFjaCB2YXJpYWJsZVwiKTtcbiAgICBjb25zdCBrZXkgPSB0aGlzLm1hdGNoKFRva2VuVHlwZS5XaXRoKVxuICAgICAgPyB0aGlzLmNvbnN1bWUoVG9rZW5UeXBlLklkZW50aWZpZXIsICdFeHBlY3RlZCBhIG5hbWUgYWZ0ZXIgXCJ3aXRoXCInKSA6IG51bGw7XG4gICAgdGhpcy5jb25zdW1lKFRva2VuVHlwZS5PZiwgJ0V4cGVjdGVkIFwib2ZcIiBpbiBAZWFjaCcpO1xuICAgIGNvbnN0IGl0ZXJhYmxlID0gdGhpcy5leHByZXNzaW9uKCk7XG4gICAgdGhpcy5jb25zdW1lKFRva2VuVHlwZS5Fb2YsIFwiRXhwZWN0ZWQgZW5kIG9mIEBlYWNoXCIpO1xuXG4gICAgcmV0dXJuIG5ldyBFeHByLkVhY2gobmFtZSwga2V5LCBpdGVyYWJsZSwgbmFtZS5saW5lKTtcbiAgfVxuXG4gIHByaXZhdGUgZXhwcmVzc2lvbigpOiBFeHByLkV4cHIge1xuICAgIGNvbnN0IGV4cHJlc3Npb24gPSB0aGlzLmFzc2lnbm1lbnQoKTtcbiAgICB3aGlsZSAodGhpcy5tYXRjaChUb2tlblR5cGUuU2VtaWNvbG9uKSkgeyAvKiBza2lwIHNlcGFyYXRvcnMgKi8gfVxuICAgIHJldHVybiBleHByZXNzaW9uO1xuICB9XG5cbiAgcHJpdmF0ZSBhc3NpZ25tZW50KCk6IEV4cHIuRXhwciB7XG4gICAgY29uc3QgZXhwcjogRXhwci5FeHByID0gdGhpcy5waXBlbGluZSgpO1xuICAgIGlmIChwcmVjZWRlbmNlKHRoaXMucGVlaygpLnR5cGUpID09PSBBU1NJR05NRU5UKSB7XG4gICAgICBjb25zdCBvcGVyYXRvciA9IHRoaXMuYWR2YW5jZSgpO1xuICAgICAgY29uc3QgcmlnaHQgPSB0aGlzLmFzc2lnbm1lbnQoKTtcbiAgICAgIC8vIEtlZXAgdGhlIG9yaWdpbmFsIHRhcmdldCBpbiB0aGUgY29tcG91bmQgb3BlcmF0aW9uLiBUaGUgaW50ZXJwcmV0ZXJcbiAgICAgIC8vIGNhbiB0aGVuIHJldXNlIGl0cyByZXNvbHZlZCByZWNlaXZlciBhbmQgaW5kZXggZm9yIHRoZSB3cml0ZS5cbiAgICAgIGNvbnN0IHZhbHVlID0gb3BlcmF0b3IudHlwZSA9PT0gVG9rZW5UeXBlLkVxdWFsXG4gICAgICAgID8gcmlnaHQgOiBuZXcgRXhwci5CaW5hcnkoZXhwciwgb3BlcmF0b3IsIHJpZ2h0LCBvcGVyYXRvci5saW5lKTtcbiAgICAgIGlmIChleHByIGluc3RhbmNlb2YgRXhwci5WYXJpYWJsZSkgcmV0dXJuIG5ldyBFeHByLkFzc2lnbihleHByLm5hbWUsIHZhbHVlLCBleHByLmxpbmUpO1xuICAgICAgaWYgKGV4cHIgaW5zdGFuY2VvZiBFeHByLkdldCkgcmV0dXJuIG5ldyBFeHByLlNldChleHByLmVudGl0eSwgZXhwci5rZXksIHZhbHVlLCBleHByLmxpbmUpO1xuICAgICAgdGhpcy5lcnJvcihLRXJyb3JDb2RlLklOVkFMSURfTFZBTFVFLCBvcGVyYXRvcik7XG4gICAgfVxuICAgIHJldHVybiBleHByO1xuICB9XG5cbiAgcHJpdmF0ZSBwaXBlbGluZSgpOiBFeHByLkV4cHIge1xuICAgIGxldCBleHByID0gdGhpcy50ZXJuYXJ5KCk7XG4gICAgd2hpbGUgKHRoaXMubWF0Y2goVG9rZW5UeXBlLlBpcGVsaW5lKSkge1xuICAgICAgY29uc3QgcmlnaHQgPSB0aGlzLnRlcm5hcnkoKTtcbiAgICAgIGV4cHIgPSBuZXcgRXhwci5QaXBlbGluZShleHByLCByaWdodCwgZXhwci5saW5lKTtcbiAgICB9XG4gICAgcmV0dXJuIGV4cHI7XG4gIH1cblxuICBwcml2YXRlIHRlcm5hcnkoKTogRXhwci5FeHByIHtcbiAgICBjb25zdCBleHByID0gdGhpcy5udWxsQ29hbGVzY2luZygpO1xuICAgIGlmICh0aGlzLm1hdGNoKFRva2VuVHlwZS5RdWVzdGlvbikpIHtcbiAgICAgIGNvbnN0IHRoZW5FeHByOiBFeHByLkV4cHIgPSB0aGlzLnRlcm5hcnkoKTtcbiAgICAgIHRoaXMuY29uc3VtZShUb2tlblR5cGUuQ29sb24sIGBFeHBlY3RlZCBcIjpcIiBhZnRlciB0ZXJuYXJ5ID8gZXhwcmVzc2lvbmApO1xuICAgICAgY29uc3QgZWxzZUV4cHI6IEV4cHIuRXhwciA9IHRoaXMudGVybmFyeSgpO1xuICAgICAgcmV0dXJuIG5ldyBFeHByLlRlcm5hcnkoZXhwciwgdGhlbkV4cHIsIGVsc2VFeHByLCBleHByLmxpbmUpO1xuICAgIH1cbiAgICByZXR1cm4gZXhwcjtcbiAgfVxuXG4gIHByaXZhdGUgbnVsbENvYWxlc2NpbmcoKTogRXhwci5FeHByIHtcbiAgICBjb25zdCBleHByID0gdGhpcy5iaW5hcnkoKTtcbiAgICBpZiAodGhpcy5tYXRjaChUb2tlblR5cGUuUXVlc3Rpb25RdWVzdGlvbikpIHtcbiAgICAgIGNvbnN0IHJpZ2h0RXhwcjogRXhwci5FeHByID0gdGhpcy5udWxsQ29hbGVzY2luZygpO1xuICAgICAgcmV0dXJuIG5ldyBFeHByLk51bGxDb2FsZXNjaW5nKGV4cHIsIHJpZ2h0RXhwciwgZXhwci5saW5lKTtcbiAgICB9XG4gICAgcmV0dXJuIGV4cHI7XG4gIH1cblxuICAvLyBCaW5hcnkgb3BlcmF0b3JzIGFzc29jaWF0ZSB0byB0aGUgbGVmdC5cbiAgcHJpdmF0ZSBiaW5hcnkobWluID0gQVNTSUdOTUVOVCArIDEpOiBFeHByLkV4cHIge1xuICAgIGxldCBsZWZ0ID0gdGhpcy51bmFyeSgpO1xuICAgIHdoaWxlICh0cnVlKSB7XG4gICAgICBjb25zdCByYW5rID0gcHJlY2VkZW5jZSh0aGlzLnBlZWsoKS50eXBlKTtcbiAgICAgIGlmIChyYW5rIDwgbWluKSByZXR1cm4gbGVmdDtcbiAgICAgIGNvbnN0IG9wZXJhdG9yID0gdGhpcy5hZHZhbmNlKCk7XG4gICAgICBjb25zdCByaWdodCA9IHRoaXMuYmluYXJ5KHJhbmsgKyAxKTtcbiAgICAgIGNvbnN0IE5vZGUgPSBvcGVyYXRvci50eXBlID09PSBUb2tlblR5cGUuQW5kIHx8IG9wZXJhdG9yLnR5cGUgPT09IFRva2VuVHlwZS5PclxuICAgICAgICA/IEV4cHIuTG9naWNhbCA6IEV4cHIuQmluYXJ5O1xuICAgICAgbGVmdCA9IG5ldyBOb2RlKGxlZnQsIG9wZXJhdG9yLCByaWdodCwgb3BlcmF0b3IubGluZSk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSB1bmFyeSgpOiBFeHByLkV4cHIge1xuICAgIGNvbnN0IG9wZXJhdG9yID0gdGhpcy5tYXRjaChcbiAgICAgIFRva2VuVHlwZS5UeXBlb2YsXG4gICAgICBUb2tlblR5cGUuTWludXMsXG4gICAgICBUb2tlblR5cGUuQmFuZyxcbiAgICAgIFRva2VuVHlwZS5UaWxkZSxcbiAgICAgIFRva2VuVHlwZS5Eb2xsYXIsXG4gICAgICBUb2tlblR5cGUuUGx1c1BsdXMsXG4gICAgICBUb2tlblR5cGUuTWludXNNaW51c1xuICAgICk7XG4gICAgaWYgKG9wZXJhdG9yKSB7XG4gICAgICBjb25zdCByaWdodDogRXhwci5FeHByID0gdGhpcy51bmFyeSgpO1xuICAgICAgcmV0dXJuIG9wZXJhdG9yLnR5cGUgPT09IFRva2VuVHlwZS5UeXBlb2ZcbiAgICAgICAgPyBuZXcgRXhwci5UeXBlb2YocmlnaHQsIG9wZXJhdG9yLmxpbmUpIDogbmV3IEV4cHIuVW5hcnkob3BlcmF0b3IsIHJpZ2h0LCBvcGVyYXRvci5saW5lKTtcbiAgICB9XG4gICAgY29uc3QgZXhwciA9IHRoaXMuY2FsbCgpO1xuICAgIGNvbnN0IHBvc3RmaXggPSB0aGlzLm1hdGNoKFRva2VuVHlwZS5QbHVzUGx1cywgVG9rZW5UeXBlLk1pbnVzTWludXMpO1xuICAgIHJldHVybiBwb3N0Zml4XG4gICAgICA/IG5ldyBFeHByLlBvc3RmaXgoZXhwciwgcG9zdGZpeC50eXBlID09PSBUb2tlblR5cGUuUGx1c1BsdXMgPyAxIDogLTEsIGV4cHIubGluZSkgOiBleHByO1xuICB9XG5cbiAgcHJpdmF0ZSBjYWxsKCk6IEV4cHIuRXhwciB7XG4gICAgbGV0IGNvbnN0cnVjdCA9IHRoaXMubWF0Y2goVG9rZW5UeXBlLk5ldyk7XG4gICAgbGV0IGV4cHIgPSB0aGlzLnByaW1hcnkoKTtcbiAgICB3aGlsZSAodHJ1ZSkge1xuICAgICAgY29uc3Qgb3B0aW9uYWwgPSB0aGlzLm1hdGNoKFRva2VuVHlwZS5RdWVzdGlvbkRvdCk7XG4gICAgICBpZiAodGhpcy5tYXRjaChUb2tlblR5cGUuTGVmdFBhcmVuKSkge1xuICAgICAgICAvLyBPbmx5IHRoZSBmaXJzdCBhcmd1bWVudCBsaXN0IGJlbG9uZ3MgdG8gdGhlIGNvbnN0cnVjdG9yLlxuICAgICAgICBjb25zdCBhcmdzID0gdGhpcy5lbnRyaWVzKFRva2VuVHlwZS5SaWdodFBhcmVuLCAnRXhwZWN0ZWQgXCIpXCIgYWZ0ZXIgYXJndW1lbnRzJyk7XG4gICAgICAgIGNvbnN0IGNsb3NlID0gdGhpcy5wcmV2aW91cygpO1xuICAgICAgICBleHByID0gY29uc3RydWN0ID8gbmV3IEV4cHIuTmV3KGV4cHIsIGFyZ3MsIGNvbnN0cnVjdC5saW5lKVxuICAgICAgICAgIDogbmV3IEV4cHIuQ2FsbChleHByLCBjbG9zZSwgYXJncywgY2xvc2UubGluZSwgISFvcHRpb25hbCk7XG4gICAgICAgIGNvbnN0cnVjdCA9IHVuZGVmaW5lZDtcbiAgICAgIH0gZWxzZSBpZiAodGhpcy5tYXRjaChUb2tlblR5cGUuTGVmdEJyYWNrZXQpKSB7XG4gICAgICAgIGNvbnN0IG9wZXJhdG9yID0gb3B0aW9uYWwgPz8gdGhpcy5wcmV2aW91cygpO1xuICAgICAgICBjb25zdCBrZXkgPSB0aGlzLmV4cHJlc3Npb24oKTtcbiAgICAgICAgdGhpcy5jb25zdW1lKFRva2VuVHlwZS5SaWdodEJyYWNrZXQsICdFeHBlY3RlZCBcIl1cIiBhZnRlciBhbiBpbmRleCcpO1xuICAgICAgICBleHByID0gbmV3IEV4cHIuR2V0KGV4cHIsIGtleSwgb3BlcmF0b3IudHlwZSwgb3BlcmF0b3IubGluZSk7XG4gICAgICB9IGVsc2UgaWYgKG9wdGlvbmFsIHx8IHRoaXMubWF0Y2goVG9rZW5UeXBlLkRvdCkpIHtcbiAgICAgICAgY29uc3Qgb3BlcmF0b3IgPSB0aGlzLnByZXZpb3VzKCk7XG4gICAgICAgIGNvbnN0IG5hbWUgPSB0aGlzLnByb3BlcnR5TmFtZSgpID8gdGhpcy5hZHZhbmNlKClcbiAgICAgICAgICA6IHRoaXMuY29uc3VtZShUb2tlblR5cGUuSWRlbnRpZmllciwgXCJFeHBlY3QgcHJvcGVydHkgbmFtZSBhZnRlciAnLidcIik7XG4gICAgICAgIGV4cHIgPSBuZXcgRXhwci5HZXQoZXhwciwgbmV3IEV4cHIuS2V5KG5hbWUsIG5hbWUubGluZSksIG9wZXJhdG9yLnR5cGUsIG5hbWUubGluZSk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICByZXR1cm4gY29uc3RydWN0ID8gbmV3IEV4cHIuTmV3KGV4cHIsIFtdLCBjb25zdHJ1Y3QubGluZSkgOiBleHByO1xuICAgICAgfVxuICAgIH1cbiAgfVxuXG4gIC8vIFJlc3RvcmUgdGhlIG9wZW5pbmcgcG9zaXRpb24gd2hlbiB0aGUgcGFyZW50aGVzZXMgYXJlIGEgZ3JvdXBpbmcuXG4gIHByaXZhdGUgYXJyb3dQYXJhbXMoKTogVG9rZW5bXSB8IHVuZGVmaW5lZCB7XG4gICAgY29uc3Qgc3RhcnQgPSB0aGlzLmN1cnJlbnQ7XG4gICAgY29uc3QgcGFyYW1zOiBUb2tlbltdID0gW107XG4gICAgaWYgKCF0aGlzLmNoZWNrKFRva2VuVHlwZS5SaWdodFBhcmVuKSkge1xuICAgICAgZG8ge1xuICAgICAgICBjb25zdCBwYXJhbSA9IHRoaXMubWF0Y2goVG9rZW5UeXBlLklkZW50aWZpZXIpO1xuICAgICAgICBpZiAoIXBhcmFtKSB7XG4gICAgICAgICAgdGhpcy5jdXJyZW50ID0gc3RhcnQ7XG4gICAgICAgICAgcmV0dXJuO1xuICAgICAgICB9XG4gICAgICAgIHBhcmFtcy5wdXNoKHBhcmFtKTtcbiAgICAgIH0gd2hpbGUgKHRoaXMubWF0Y2goVG9rZW5UeXBlLkNvbW1hKSk7XG4gICAgfVxuICAgIGlmICh0aGlzLm1hdGNoKFRva2VuVHlwZS5SaWdodFBhcmVuKSAmJiB0aGlzLm1hdGNoKFRva2VuVHlwZS5BcnJvdykpIHJldHVybiBwYXJhbXM7XG4gICAgdGhpcy5jdXJyZW50ID0gc3RhcnQ7XG4gIH1cblxuICAvLyBDYWxscywgbGlzdHMgYW5kIGRpY3Rpb25hcmllcyBzaGFyZSBzZXBhcmF0b3IgYW5kIHNwcmVhZCBzeW50YXguXG4gIHByaXZhdGUgZW50cmllcyhjbG9zZTogVG9rZW5JZCwgbWVzc2FnZTogc3RyaW5nKTogRXhwci5FeHByW10ge1xuICAgIGNvbnN0IHZhbHVlczogRXhwci5FeHByW10gPSBbXTtcbiAgICBpZiAoIXRoaXMuY2hlY2soY2xvc2UpKSB7XG4gICAgICBkbyB7XG4gICAgICAgIGlmICh0aGlzLm1hdGNoKFRva2VuVHlwZS5Eb3REb3REb3QpKSB7XG4gICAgICAgICAgdmFsdWVzLnB1c2gobmV3IEV4cHIuU3ByZWFkKHRoaXMuZXhwcmVzc2lvbigpLCB0aGlzLnByZXZpb3VzKCkubGluZSkpO1xuICAgICAgICB9IGVsc2UgaWYgKGNsb3NlID09PSBUb2tlblR5cGUuUmlnaHRCcmFjZSkge1xuICAgICAgICAgIGNvbnN0IGtleSA9IHRoaXMucHJvcGVydHlLZXkoKTtcbiAgICAgICAgICBjb25zdCB2YWx1ZSA9IHRoaXMubWF0Y2goVG9rZW5UeXBlLkNvbG9uKSA/IHRoaXMuZXhwcmVzc2lvbigpIDogbmV3IEV4cHIuVmFyaWFibGUoa2V5LCBrZXkubGluZSk7XG4gICAgICAgICAgdmFsdWVzLnB1c2gobmV3IEV4cHIuU2V0KG51bGwsIG5ldyBFeHByLktleShrZXksIGtleS5saW5lKSwgdmFsdWUsIGtleS5saW5lKSk7XG4gICAgICAgIH0gZWxzZSB2YWx1ZXMucHVzaCh0aGlzLmV4cHJlc3Npb24oKSk7XG4gICAgICB9IHdoaWxlICh0aGlzLm1hdGNoKFRva2VuVHlwZS5Db21tYSkpO1xuICAgIH1cbiAgICB0aGlzLmNvbnN1bWUoY2xvc2UsIG1lc3NhZ2UpO1xuICAgIHJldHVybiB2YWx1ZXM7XG4gIH1cblxuICBwcml2YXRlIHByb3BlcnR5TmFtZSgpIHtcbiAgICBjb25zdCB0b2tlbiA9IHRoaXMucGVlaygpO1xuICAgIC8vIFRoZSBzeW1ib2xpYyAmJiBhbmQgfHwgdG9rZW5zIHNoYXJlIElEcyB3aXRoIGtleXdvcmQgYWxpYXNlcy5cbiAgICByZXR1cm4gdG9rZW4udHlwZSA9PT0gVG9rZW5UeXBlLklkZW50aWZpZXIgfHwgKHRva2VuLnR5cGUgPj0gVG9rZW5UeXBlLkFuZCAmJiB0b2tlbi5saXRlcmFsICE9IG51bGwpO1xuICB9XG5cbiAgcHJpdmF0ZSBwcmltYXJ5KCk6IEV4cHIuRXhwciB7XG4gICAgY29uc3QgdG9rZW4gPSB0aGlzLmFkdmFuY2UoKTtcbiAgICBjb25zdCBsaW5lID0gdG9rZW4ubGluZTtcbiAgICBzd2l0Y2ggKHRva2VuLnR5cGUpIHtcbiAgICAgIGNhc2UgVG9rZW5UeXBlLkZhbHNlOiByZXR1cm4gbmV3IEV4cHIuTGl0ZXJhbChmYWxzZSwgbGluZSk7XG4gICAgICBjYXNlIFRva2VuVHlwZS5UcnVlOiByZXR1cm4gbmV3IEV4cHIuTGl0ZXJhbCh0cnVlLCBsaW5lKTtcbiAgICAgIGNhc2UgVG9rZW5UeXBlLk51bGw6IHJldHVybiBuZXcgRXhwci5MaXRlcmFsKG51bGwsIGxpbmUpO1xuICAgICAgY2FzZSBUb2tlblR5cGUuVW5kZWZpbmVkOiByZXR1cm4gbmV3IEV4cHIuTGl0ZXJhbCh1bmRlZmluZWQsIGxpbmUpO1xuICAgICAgY2FzZSBUb2tlblR5cGUuTnVtYmVyOlxuICAgICAgY2FzZSBUb2tlblR5cGUuU3RyaW5nOiByZXR1cm4gbmV3IEV4cHIuTGl0ZXJhbCh0b2tlbi5saXRlcmFsLCBsaW5lKTtcbiAgICAgIGNhc2UgVG9rZW5UeXBlLlRlbXBsYXRlOiByZXR1cm4gbmV3IEV4cHIuVGVtcGxhdGUodG9rZW4ubGl0ZXJhbCwgbGluZSk7XG4gICAgICBjYXNlIFRva2VuVHlwZS5JZGVudGlmaWVyOlxuICAgICAgICBpZiAodGhpcy5tYXRjaChUb2tlblR5cGUuQXJyb3cpKSByZXR1cm4gbmV3IEV4cHIuQXJyb3dGdW5jdGlvbihbdG9rZW5dLCB0aGlzLmV4cHJlc3Npb24oKSwgbGluZSk7XG4gICAgICAgIHJldHVybiBuZXcgRXhwci5WYXJpYWJsZSh0b2tlbiwgbGluZSk7XG4gICAgICBjYXNlIFRva2VuVHlwZS5MZWZ0UGFyZW46IHtcbiAgICAgICAgY29uc3QgcGFyYW1zID0gdGhpcy5hcnJvd1BhcmFtcygpO1xuICAgICAgICBpZiAocGFyYW1zKSByZXR1cm4gbmV3IEV4cHIuQXJyb3dGdW5jdGlvbihwYXJhbXMsIHRoaXMuZXhwcmVzc2lvbigpLCB0aGlzLnByZXZpb3VzKCkubGluZSk7XG4gICAgICAgIGNvbnN0IGV4cHIgPSB0aGlzLmV4cHJlc3Npb24oKTtcbiAgICAgICAgdGhpcy5jb25zdW1lKFRva2VuVHlwZS5SaWdodFBhcmVuLCAnRXhwZWN0ZWQgXCIpXCIgYWZ0ZXIgZXhwcmVzc2lvbicpO1xuICAgICAgICByZXR1cm4gbmV3IEV4cHIuR3JvdXBpbmcoZXhwciwgZXhwci5saW5lKTtcbiAgICAgIH1cbiAgICAgIGNhc2UgVG9rZW5UeXBlLkxlZnRCcmFjZTogcmV0dXJuIHRoaXMuZGljdGlvbmFyeSgpO1xuICAgICAgY2FzZSBUb2tlblR5cGUuTGVmdEJyYWNrZXQ6IHtcbiAgICAgICAgY29uc3QgdmFsdWVzID0gdGhpcy5lbnRyaWVzKFRva2VuVHlwZS5SaWdodEJyYWNrZXQsICdFeHBlY3RlZCBcIl1cIiBhZnRlciBhcnJheScpO1xuICAgICAgICByZXR1cm4gbmV3IEV4cHIuTGlzdCh2YWx1ZXMsIHZhbHVlcy5sZW5ndGggPyBsaW5lIDogdGhpcy5wcmV2aW91cygpLmxpbmUpO1xuICAgICAgfVxuICAgICAgY2FzZSBUb2tlblR5cGUuVm9pZDogcmV0dXJuIG5ldyBFeHByLlZvaWQodGhpcy5leHByZXNzaW9uKCksIHRoaXMucHJldmlvdXMoKS5saW5lKTtcbiAgICAgIGNhc2UgVG9rZW5UeXBlLkRlYnVnOiByZXR1cm4gbmV3IEV4cHIuRGVidWcodGhpcy5leHByZXNzaW9uKCksIHRoaXMucHJldmlvdXMoKS5saW5lKTtcbiAgICAgIGRlZmF1bHQ6IHJldHVybiB0aGlzLmVycm9yKEtFcnJvckNvZGUuRVhQRUNURURfRVhQUkVTU0lPTiwgdG9rZW4sIHsgdG9rZW46IHRva2VuLmxleGVtZSB9KTtcbiAgICB9XG4gIH1cblxuICBwdWJsaWMgZGljdGlvbmFyeSgpOiBFeHByLkV4cHIge1xuICAgIGNvbnN0IGxpbmUgPSB0aGlzLnByZXZpb3VzKCkubGluZTtcbiAgICBjb25zdCBwcm9wZXJ0aWVzID0gdGhpcy5lbnRyaWVzKFRva2VuVHlwZS5SaWdodEJyYWNlLCAnRXhwZWN0ZWQgXCJ9XCIgYWZ0ZXIgb2JqZWN0Jyk7XG4gICAgcmV0dXJuIG5ldyBFeHByLkRpY3Rpb25hcnkocHJvcGVydGllcywgcHJvcGVydGllcy5sZW5ndGggPyBsaW5lIDogdGhpcy5wcmV2aW91cygpLmxpbmUpO1xuICB9XG5cbiAgcHJpdmF0ZSBwcm9wZXJ0eUtleSgpOiBUb2tlbiB7XG4gICAgY29uc3Qga2V5ID0gdGhpcy5wZWVrKCk7XG4gICAgY29uc3QgbmFtZWQgPSB0aGlzLnByb3BlcnR5TmFtZSgpICYmIHRoaXMudG9rZW5zW3RoaXMuY3VycmVudCArIDFdLnR5cGUgPT09IFRva2VuVHlwZS5Db2xvbjtcbiAgICBpZiAoIW5hbWVkICYmIGtleS50eXBlICE9PSBUb2tlblR5cGUuSWRlbnRpZmllciAmJiBrZXkudHlwZSAhPT0gVG9rZW5UeXBlLlN0cmluZyAmJiBrZXkudHlwZSAhPT0gVG9rZW5UeXBlLk51bWJlcikge1xuICAgICAgdGhpcy5lcnJvcihLRXJyb3JDb2RlLklOVkFMSURfRElDVElPTkFSWV9LRVksIGtleSwgeyB0b2tlbjoga2V5LmxleGVtZSB9KTtcbiAgICB9XG4gICAgcmV0dXJuIHRoaXMuYWR2YW5jZSgpO1xuICB9XG59XG4iLCJpbXBvcnQgeyBVTkVYUEVDVEVEX0VPRiwgVU5URVJNSU5BVEVEX0NPTU1FTlQsIFVOVEVSTUlOQVRFRF9TVFJJTkcgfSBmcm9tIFwiLi90eXBlcy9jb2Rlc1wiO1xuaW1wb3J0IHsgS2FzcGVyRXJyb3IsIHR5cGUgS2FzcGVyRXJyb3JPcHRpb25zIH0gZnJvbSBcIi4vdHlwZXMvZXJyb3JcIjtcblxuLy8gRW5kIG9mZnNldCBhZnRlciBhIGNvbW1lbnQgc3RhcnRpbmcgYXQgdGhlIHNsYXNoLCB6ZXJvIGZvciBkaXZpc2lvbixcbi8vIG9yIC0xIGZvciBhbiB1bnRlcm1pbmF0ZWQgYmxvY2suIExpbmUgY29tbWVudHMgY2FuIGVuZCBhdCBFT0YuXG5leHBvcnQgZnVuY3Rpb24gY29tbWVudEVuZCh0ZXh0OiBzdHJpbmcsIHNsYXNoOiBudW1iZXIpIHtcbiAgY29uc3Qga2luZCA9IHRleHRbc2xhc2ggKyAxXTtcbiAgaWYgKGtpbmQgIT09IFwiL1wiICYmIGtpbmQgIT09IFwiKlwiKSByZXR1cm4gMDtcbiAgY29uc3QgbGluZSA9IGtpbmQgPT09IFwiL1wiO1xuICBjb25zdCBlbmQgPSB0ZXh0LmluZGV4T2YobGluZSA/IFwiXFxuXCIgOiBcIiovXCIsIHNsYXNoICsgMik7XG4gIHJldHVybiBlbmQgPCAwID8gKGxpbmUgPyB0ZXh0Lmxlbmd0aCA6IC0xKSA6IGVuZCArIChsaW5lID8gMSA6IDIpO1xufVxuXG4vLyBzdGFydCBwb2ludHMganVzdCBwYXN0IHRoZSBvcGVuZXIuIENvdW50IGluZGl2aWR1YWwgb2JqZWN0IGJyYWNlcywgaWdub3Jpbmdcbi8vIGRlbGltaXRlcnMgaW5zaWRlIHRoZSBzdHJpbmcgYW5kIGNvbW1lbnQgZm9ybXMgYWNjZXB0ZWQgYnkgU2Nhbm5lci5cbmV4cG9ydCBmdW5jdGlvbiBpbnRlcnBvbGF0aW9uRW5kKHRleHQ6IHN0cmluZywgc3RhcnQ6IG51bWJlciwgcmF3PzogS2FzcGVyRXJyb3JPcHRpb25zKSB7XG4gIGxldCBkZXB0aCA9IDAsIHF1b3RlID0gXCJcIjtcbiAgZm9yIChsZXQgaSA9IHN0YXJ0OyBpIDwgdGV4dC5sZW5ndGg7IGkrKykge1xuICAgIGxldCBjID0gdGV4dFtpXTtcbiAgICBpZiAocmF3ICYmIGMgPT09IFwiJlwiKSB7XG4gICAgICBpZiAodGV4dC5zdGFydHNXaXRoKFwiJnF1b3Q7XCIsIGkpKSBjID0gJ1wiJztcbiAgICAgIGlmICh0ZXh0LnN0YXJ0c1dpdGgoXCImYXBvcztcIiwgaSkpIGMgPSBcIidcIjtcbiAgICB9XG4gICAgaWYgKHF1b3RlKSB7XG4gICAgICBpZiAoYyA9PT0gcXVvdGUpIHF1b3RlID0gXCJcIjtcbiAgICB9IGVsc2UgaWYgKGMgPT09ICdcIicgfHwgYyA9PT0gXCInXCIgfHwgYyA9PT0gXCJgXCIpIHF1b3RlID0gYztcbiAgICBlbHNlIGlmIChjID09PSBcIntcIikgZGVwdGgrKztcbiAgICBlbHNlIGlmIChjID09PSBcIn1cIikge1xuICAgICAgaWYgKGRlcHRoKSBkZXB0aC0tO1xuICAgICAgZWxzZSBpZiAodGV4dFtzdGFydCAtIDJdID09PSBcIiRcIiB8fCB0ZXh0W2kgKyAxXSA9PT0gXCJ9XCIpIHJldHVybiBpO1xuICAgIH0gZWxzZSBpZiAoYyA9PT0gXCIvXCIpIHtcbiAgICAgIGNvbnN0IGVuZCA9IGNvbW1lbnRFbmQodGV4dCwgaSk7XG4gICAgICBpZiAoZW5kIDwgMCkgdGhyb3cgbmV3IEthc3BlckVycm9yKFVOVEVSTUlOQVRFRF9DT01NRU5ULCB7fSwgcmF3KTtcbiAgICAgIGlmIChlbmQpIGkgPSBlbmQgLSAxO1xuICAgIH1cbiAgfVxuICBpZiAocXVvdGUpIHRocm93IG5ldyBLYXNwZXJFcnJvcihVTlRFUk1JTkFURURfU1RSSU5HLCB7IHF1b3RlOiBxdW90ZSB9LCByYXcpO1xuICB0aHJvdyBuZXcgS2FzcGVyRXJyb3IoVU5FWFBFQ1RFRF9FT0YsIHsgZW9mRXJyb3I6IFwiVW5jbG9zZWQgaW50ZXJwb2xhdGlvblwiIH0sIHJhdyk7XG59XG4iLCJleHBvcnQgZnVuY3Rpb24gaXNEaWdpdChjaGFyOiBzdHJpbmcpOiBib29sZWFuIHtcbiAgcmV0dXJuIGNoYXIgPj0gXCIwXCIgJiYgY2hhciA8PSBcIjlcIjtcbn1cblxuZXhwb3J0IGZ1bmN0aW9uIGlzQWxwaGEoY2hhcjogc3RyaW5nKTogYm9vbGVhbiB7XG4gIHJldHVybiAoXG4gICAgKGNoYXIgPj0gXCJhXCIgJiYgY2hhciA8PSBcInpcIikgfHwgKGNoYXIgPj0gXCJBXCIgJiYgY2hhciA8PSBcIlpcIikgfHwgY2hhciA9PT0gXCIkXCIgfHwgY2hhciA9PT0gXCJfXCJcbiAgKTtcbn1cblxuZXhwb3J0IGZ1bmN0aW9uIGlzQWxwaGFOdW1lcmljKGNoYXI6IHN0cmluZyk6IGJvb2xlYW4ge1xuICByZXR1cm4gaXNBbHBoYShjaGFyKSB8fCBpc0RpZ2l0KGNoYXIpO1xufVxuIiwiaW1wb3J0IHsgY29tbWVudEVuZCB9IGZyb20gXCIuL2ludGVycG9sYXRpb25cIjtcbmltcG9ydCAqIGFzIFV0aWxzIGZyb20gXCIuL3V0aWxzXCI7XG5pbXBvcnQgeyBkZWZpbml0aW9ucywgVG9rZW4sIHR5cGUgVG9rZW5UeXBlIGFzIFRva2VuSWQgfSBmcm9tIFwiLi90eXBlcy90b2tlblwiO1xuaW1wb3J0ICogYXMgVG9rZW5UeXBlIGZyb20gXCIuL3R5cGVzL3Rva2VuLWlkc1wiO1xuaW1wb3J0ICogYXMgS0Vycm9yQ29kZSBmcm9tIFwiLi90eXBlcy9jb2Rlc1wiO1xuaW1wb3J0IHsgS2FzcGVyRXJyb3IsIEtFcnJvckNvZGVUeXBlIH0gZnJvbSBcIi4vdHlwZXMvZXJyb3JcIjtcblxuaW50ZXJmYWNlIE9wZXJhdG9yIHtcbiAgdHlwZT86IFRva2VuSWQ7XG4gIG5leHQ6IE9wZXJhdG9yW10gfCB1bmRlZmluZWQ7XG59XG5cbi8vIEVhY2ggcHJlZml4IG9mIGEgbXVsdGktY2hhcmFjdGVyIG9wZXJhdG9yIGlzIGl0c2VsZiBhIHZhbGlkIHRva2VuLlxuLy8gQnVpbGQgYSBwcmVmaXggdHJlZSBvbmNlIHRvIG1hdGNoIHRoZSBsb25nZXN0IHNwZWxsaW5nIHdpdGhvdXQgbWFraW5nXG4vLyB0ZW1wb3Jhcnkgc3Vic3RyaW5ncyBvbiBlYWNoIHNjYW4uXG5mdW5jdGlvbiBsb29rdXBUYWJsZXMoKSB7XG4gIGNvbnN0IHdvcmRzOiBSZWNvcmQ8c3RyaW5nLCBUb2tlbklkPiA9IE9iamVjdC5jcmVhdGUobnVsbCk7XG4gIGNvbnN0IHJvb3Q6IE9wZXJhdG9yID0geyBuZXh0OiB1bmRlZmluZWQgfTtcbiAgZm9yIChjb25zdCBbaW5kZXgsIFtuYW1lLCAsIC4uLnN5bWJvbHNdXSBvZiBkZWZpbml0aW9ucy5lbnRyaWVzKCkpIHtcbiAgICBjb25zdCB0eXBlID0gaW5kZXggYXMgVG9rZW5JZDtcbiAgICBpZiAodHlwZSA+PSBUb2tlblR5cGUuQW5kKSB3b3Jkc1tuYW1lLnRvTG93ZXJDYXNlKCldID0gdHlwZTtcbiAgICBmb3IgKGNvbnN0IHN5bWJvbCBvZiBzeW1ib2xzKSB7XG4gICAgICBsZXQgbm9kZSA9IHJvb3Q7XG4gICAgICBmb3IgKGNvbnN0IGNoYXIgb2Ygc3ltYm9sKSB7XG4gICAgICAgIGNvbnN0IG5leHQgPSBub2RlLm5leHQgPz89IFtdO1xuICAgICAgICBub2RlID0gbmV4dFtjaGFyLmNoYXJDb2RlQXQoMCldID8/PSB7IG5leHQ6IHVuZGVmaW5lZCB9O1xuICAgICAgfVxuICAgICAgbm9kZS50eXBlID0gdHlwZTtcbiAgICB9XG4gIH1cbiAgcmV0dXJuIHsgd29yZHM6IHdvcmRzLCBvcGVyYXRvcnM6IHJvb3QubmV4dCB9O1xufVxuY29uc3QgdGFibGVzID0gLyogQF9fUFVSRV9fICovIGxvb2t1cFRhYmxlcygpO1xuXG5leHBvcnQgY2xhc3MgU2Nhbm5lciB7XG4gIC8qKiBzY3JpcHRzIHNvdXJjZSBjb2RlICovXG4gIHB1YmxpYyBzb3VyY2U6IHN0cmluZztcbiAgLyoqIGNvbnRhaW5zIHRoZSBzb3VyY2UgY29kZSByZXByZXNlbnRlZCBhcyBsaXN0IG9mIHRva2VucyAqL1xuICBwdWJsaWMgdG9rZW5zOiBUb2tlbltdO1xuICAvKiogcG9pbnRzIHRvIHRoZSBjdXJyZW50IGNoYXJhY3RlciBiZWluZyB0b2tlbml6ZWQgKi9cbiAgcHJpdmF0ZSBjdXJyZW50OiBudW1iZXI7XG4gIC8qKiBwb2ludHMgdG8gdGhlIHN0YXJ0IG9mIHRoZSB0b2tlbiAgKi9cbiAgcHJpdmF0ZSBzdGFydDogbnVtYmVyO1xuICAvKiogY3VycmVudCBsaW5lIG9mIHNvdXJjZSBjb2RlIGJlaW5nIHRva2VuaXplZCAqL1xuICBwcml2YXRlIGxpbmU6IG51bWJlcjtcbiAgLyoqIGN1cnJlbnQgY29sdW1uIG9mIHRoZSBjaGFyYWN0ZXIgYmVpbmcgdG9rZW5pemVkICovXG4gIHByaXZhdGUgY29sOiBudW1iZXI7XG5cbiAgcHVibGljIHNjYW4oc291cmNlOiBzdHJpbmcpOiBUb2tlbltdIHtcbiAgICB0aGlzLnNvdXJjZSA9IHNvdXJjZTtcbiAgICB0aGlzLnRva2VucyA9IFtdO1xuICAgIHRoaXMuY3VycmVudCA9IDA7XG4gICAgdGhpcy5zdGFydCA9IDA7XG4gICAgdGhpcy5saW5lID0gMTtcbiAgICB0aGlzLmNvbCA9IDE7XG5cbiAgICB3aGlsZSAoIXRoaXMuZW9mKCkpIHtcbiAgICAgIHRoaXMuc3RhcnQgPSB0aGlzLmN1cnJlbnQ7XG4gICAgICB0aGlzLmdldFRva2VuKCk7XG4gICAgfVxuICAgIHRoaXMudG9rZW5zLnB1c2gobmV3IFRva2VuKFRva2VuVHlwZS5Fb2YsIFwiXCIsIG51bGwsIHRoaXMubGluZSwgMCkpO1xuICAgIHJldHVybiB0aGlzLnRva2VucztcbiAgfVxuXG4gIHByaXZhdGUgZW9mKCk6IGJvb2xlYW4ge1xuICAgIHJldHVybiB0aGlzLmN1cnJlbnQgPj0gdGhpcy5zb3VyY2UubGVuZ3RoO1xuICB9XG5cbiAgcHJpdmF0ZSBhZHZhbmNlKCk6IHN0cmluZyB7XG4gICAgY29uc3QgY2hhciA9IHRoaXMuc291cmNlW3RoaXMuY3VycmVudCsrXTtcbiAgICBpZiAoY2hhciA9PT0gXCJcXG5cIikge1xuICAgICAgdGhpcy5saW5lKys7XG4gICAgICB0aGlzLmNvbCA9IDE7XG4gICAgfSBlbHNlIHRoaXMuY29sKys7XG4gICAgcmV0dXJuIGNoYXI7XG4gIH1cblxuICBwcml2YXRlIGFkZFRva2VuKHRva2VuVHlwZTogVG9rZW5JZCwgbGl0ZXJhbDogYW55KTogdm9pZCB7XG4gICAgY29uc3QgdGV4dCA9IHRoaXMuc291cmNlLnNsaWNlKHRoaXMuc3RhcnQsIHRoaXMuY3VycmVudCk7XG4gICAgdGhpcy50b2tlbnMucHVzaChuZXcgVG9rZW4odG9rZW5UeXBlLCB0ZXh0LCBsaXRlcmFsLCB0aGlzLmxpbmUsIHRoaXMuY29sKSk7XG4gIH1cblxuICBwcml2YXRlIHBlZWsob2Zmc2V0ID0gMCk6IHN0cmluZyB7XG4gICAgcmV0dXJuIHRoaXMuc291cmNlLmNoYXJBdCh0aGlzLmN1cnJlbnQgKyBvZmZzZXQpO1xuICB9XG5cbiAgcHJpdmF0ZSBzdHJpbmcocXVvdGU6IHN0cmluZyk6IHZvaWQge1xuICAgIHdoaWxlICh0aGlzLnBlZWsoKSAhPT0gcXVvdGUgJiYgIXRoaXMuZW9mKCkpIHtcbiAgICAgIHRoaXMuYWR2YW5jZSgpO1xuICAgIH1cblxuICAgIGlmICh0aGlzLmVvZigpKSB0aGlzLmVycm9yKEtFcnJvckNvZGUuVU5URVJNSU5BVEVEX1NUUklORywgeyBxdW90ZTogcXVvdGUgfSk7XG4gICAgdGhpcy5hZHZhbmNlKCk7XG4gICAgY29uc3QgdmFsdWUgPSB0aGlzLnNvdXJjZS5zbGljZSh0aGlzLnN0YXJ0ICsgMSwgdGhpcy5jdXJyZW50IC0gMSk7XG4gICAgdGhpcy5hZGRUb2tlbihxdW90ZSAhPT0gXCJgXCIgPyBUb2tlblR5cGUuU3RyaW5nIDogVG9rZW5UeXBlLlRlbXBsYXRlLCB2YWx1ZSk7XG4gIH1cblxuICBwcml2YXRlIG51bWJlcigpOiB2b2lkIHtcbiAgICB3aGlsZSAoVXRpbHMuaXNEaWdpdCh0aGlzLnBlZWsoKSkpIHRoaXMuYWR2YW5jZSgpO1xuICAgIGlmICh0aGlzLnBlZWsoKSA9PT0gXCIuXCIgJiYgVXRpbHMuaXNEaWdpdCh0aGlzLnBlZWsoMSkpKSB7XG4gICAgICB0aGlzLmFkdmFuY2UoKTtcbiAgICAgIHdoaWxlIChVdGlscy5pc0RpZ2l0KHRoaXMucGVlaygpKSkgdGhpcy5hZHZhbmNlKCk7XG4gICAgfVxuICAgIGlmICh0aGlzLnBlZWsoKSA9PT0gXCJlXCIgfHwgdGhpcy5wZWVrKCkgPT09IFwiRVwiKSB7XG4gICAgICB0aGlzLmFkdmFuY2UoKTtcbiAgICAgIGlmICh0aGlzLnBlZWsoKSA9PT0gXCItXCIgfHwgdGhpcy5wZWVrKCkgPT09IFwiK1wiKSB0aGlzLmFkdmFuY2UoKTtcbiAgICAgIHdoaWxlIChVdGlscy5pc0RpZ2l0KHRoaXMucGVlaygpKSkgdGhpcy5hZHZhbmNlKCk7XG4gICAgfVxuXG4gICAgY29uc3QgdmFsdWUgPSB0aGlzLnNvdXJjZS5zbGljZSh0aGlzLnN0YXJ0LCB0aGlzLmN1cnJlbnQpO1xuICAgIHRoaXMuYWRkVG9rZW4oVG9rZW5UeXBlLk51bWJlciwgTnVtYmVyKHZhbHVlKSk7XG4gIH1cblxuICBwcml2YXRlIGlkZW50aWZpZXIoKTogdm9pZCB7XG4gICAgd2hpbGUgKFV0aWxzLmlzQWxwaGFOdW1lcmljKHRoaXMucGVlaygpKSkge1xuICAgICAgdGhpcy5hZHZhbmNlKCk7XG4gICAgfVxuXG4gICAgY29uc3QgdmFsdWUgPSB0aGlzLnNvdXJjZS5zbGljZSh0aGlzLnN0YXJ0LCB0aGlzLmN1cnJlbnQpO1xuICAgIHRoaXMuYWRkVG9rZW4odGFibGVzLndvcmRzW3ZhbHVlLnRvTG93ZXJDYXNlKCldID8/IFRva2VuVHlwZS5JZGVudGlmaWVyLCB2YWx1ZSk7XG4gIH1cblxuICBwcml2YXRlIGdldFRva2VuKCk6IHZvaWQge1xuICAgIGNvbnN0IGNoYXIgPSB0aGlzLmFkdmFuY2UoKTtcbiAgICBpZiAoY2hhciA9PT0gXCIgXCIgfHwgY2hhciA9PT0gXCJcXG5cIiB8fCBjaGFyID09PSBcIlxcdFwiIHx8IGNoYXIgPT09IFwiXFxyXCIpIHJldHVybjtcbiAgICBpZiAoVXRpbHMuaXNBbHBoYShjaGFyKSkgcmV0dXJuIHRoaXMuaWRlbnRpZmllcigpO1xuICAgIGlmIChVdGlscy5pc0RpZ2l0KGNoYXIpKSByZXR1cm4gdGhpcy5udW1iZXIoKTtcbiAgICBpZiAoY2hhciA9PT0gXCInXCIgfHwgY2hhciA9PT0gJ1wiJyB8fCBjaGFyID09PSBcImBcIikgcmV0dXJuIHRoaXMuc3RyaW5nKGNoYXIpO1xuICAgIGlmIChjaGFyID09PSBcIi9cIikge1xuICAgICAgY29uc3QgZW5kID0gY29tbWVudEVuZCh0aGlzLnNvdXJjZSwgdGhpcy5zdGFydCk7XG4gICAgICBpZiAoZW5kKSB7XG4gICAgICAgIHdoaWxlICh0aGlzLmN1cnJlbnQgPCBlbmQgfHwgKGVuZCA8IDAgJiYgIXRoaXMuZW9mKCkpKSB0aGlzLmFkdmFuY2UoKTtcbiAgICAgICAgaWYgKGVuZCA8IDApIHRoaXMuZXJyb3IoS0Vycm9yQ29kZS5VTlRFUk1JTkFURURfQ09NTUVOVCk7XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cbiAgICB9XG4gICAgbGV0IG9wID0gdGFibGVzLm9wZXJhdG9yc1tjaGFyLmNoYXJDb2RlQXQoMCldO1xuICAgIGlmICghb3ApIHRoaXMuZXJyb3IoS0Vycm9yQ29kZS5VTkVYUEVDVEVEX0NIQVJBQ1RFUiwgeyBjaGFyOiBjaGFyIH0pO1xuICAgIHdoaWxlIChvcC5uZXh0KSB7XG4gICAgICBjb25zdCBsb25nZXIgPSBvcC5uZXh0W3RoaXMuc291cmNlLmNoYXJDb2RlQXQodGhpcy5jdXJyZW50KV07XG4gICAgICBpZiAoIWxvbmdlcikgYnJlYWs7XG4gICAgICB0aGlzLmFkdmFuY2UoKTtcbiAgICAgIG9wID0gbG9uZ2VyO1xuICAgIH1cbiAgICB0aGlzLmFkZFRva2VuKG9wLnR5cGUsIG51bGwpO1xuICB9XG5cbiAgcHJpdmF0ZSBlcnJvcihjb2RlOiBLRXJyb3JDb2RlVHlwZSwgYXJnczogYW55ID0ge30pOiBuZXZlciB7XG4gICAgdGhyb3cgbmV3IEthc3BlckVycm9yKGNvZGUsIGFyZ3MsIHsgbGluZTogdGhpcy5saW5lLCBjb2w6IHRoaXMuY29sLCBzb3VyY2U6IHRoaXMuc291cmNlIH0pO1xuICB9XG59XG4iLCJleHBvcnQgY2xhc3MgU2NvcGUge1xuICBwdWJsaWMgdmFsdWVzOiBSZWNvcmQ8c3RyaW5nLCBhbnk+O1xuICBwdWJsaWMgcGFyZW50OiBTY29wZTtcbiAgLy8gUHJvamVjdGlvbiBiZWxvbmdzIHRvIHRoZSBsaXZlIHJlbmRlciwgbmV2ZXIgdG8gcmV0YWluZWQgc2xvdCBhcnJheXMuXG4gIHB1YmxpYyBjYWxsZXI/OiBTY29wZTtcblxuICBjb25zdHJ1Y3RvcihwYXJlbnQ/OiBTY29wZSwgZW50aXR5PzogUmVjb3JkPHN0cmluZywgYW55PiwgcHVibGljIGtleWVkOiBib29sZWFuID0gcGFyZW50Py5rZXllZCA/PyBmYWxzZSkge1xuICAgIHRoaXMucGFyZW50ID0gcGFyZW50ID8/IG51bGw7XG4gICAgdGhpcy5jYWxsZXIgPSBwYXJlbnQ/LmNhbGxlcjtcbiAgICB0aGlzLnZhbHVlcyA9IGVudGl0eSA/PyB7fTtcbiAgfVxuXG4gIHB1YmxpYyBpbml0KGVudGl0eT86IFJlY29yZDxzdHJpbmcsIGFueT4pOiB2b2lkIHtcbiAgICB0aGlzLnZhbHVlcyA9IGVudGl0eSA/PyB7fTtcbiAgfVxuXG4gIHB1YmxpYyBzZXQobmFtZTogc3RyaW5nLCB2YWx1ZTogYW55KSB7XG4gICAgdGhpcy52YWx1ZXNbbmFtZV0gPSB2YWx1ZTtcbiAgfVxuXG4gIHB1YmxpYyBnZXQoa2V5OiBzdHJpbmcpOiBhbnkge1xuICAgIGNvbnN0IHZhbHVlID0gdGhpcy52YWx1ZXNba2V5XTtcbiAgICBpZiAodmFsdWUgIT09IHVuZGVmaW5lZCkgcmV0dXJuIHZhbHVlO1xuXG4gICAgY29uc3QgaW1wb3J0ZWQgPSAodGhpcy52YWx1ZXMuY29uc3RydWN0b3IgYXMgYW55KT8uJGltcG9ydHM/LltrZXldO1xuICAgIGlmIChpbXBvcnRlZCAhPT0gdW5kZWZpbmVkKSByZXR1cm4gaW1wb3J0ZWQ7XG5cbiAgICBpZiAodGhpcy5wYXJlbnQgIT09IG51bGwpIHtcbiAgICAgIHJldHVybiB0aGlzLnBhcmVudC5nZXQoa2V5KTtcbiAgICB9XG5cbiAgICByZXR1cm4gd2luZG93W2tleSBhcyBrZXlvZiB0eXBlb2Ygd2luZG93XTtcbiAgfVxufVxuXG4vLyBBbiB1bmRlZmluZWQgYmluZGluZyBzdGlsbCBzaGFkb3dzIHRoZSBvdXRlciBuYW1lLlxuZXhwb3J0IGNsYXNzIExvY2FsU2NvcGUgZXh0ZW5kcyBTY29wZSB7XG4gIHB1YmxpYyBnZXQoa2V5OiBzdHJpbmcpOiBhbnkge1xuICAgIHJldHVybiBrZXkgaW4gdGhpcy52YWx1ZXMgPyB0aGlzLnZhbHVlc1trZXldIDogdGhpcy5wYXJlbnQuZ2V0KGtleSk7XG4gIH1cbn1cblxuLy8gRXZlbnRzIGFuZCBhcnJvd3MgaW50cm9kdWNlIHRlbXBvcmFyeSBiaW5kaW5ncy4gRXhpc3RpbmcgbmFtZXMgYmVsb25nIHRvXG4vLyB0aGVpciBuZWFyZXN0IGxleGljYWwgc2NvcGUuIE5ldmVyIGFzc2lnbiB0aHJvdWdoIGEgY29tcG9uZW50IGJvdW5kYXJ5LlxuZXhwb3J0IGNsYXNzIENhbGxiYWNrU2NvcGUgZXh0ZW5kcyBMb2NhbFNjb3BlIHtcbiAgcHVibGljIHNldChuYW1lOiBzdHJpbmcsIHZhbHVlOiBhbnkpIHtcbiAgICBpZiAobmFtZSBpbiB0aGlzLnZhbHVlcykgcmV0dXJuIHN1cGVyLnNldChuYW1lLCB2YWx1ZSk7XG4gICAgZm9yIChsZXQgc2NvcGUgPSB0aGlzLnBhcmVudDsgc2NvcGU7IHNjb3BlID0gc2NvcGUucGFyZW50KSB7XG4gICAgICBpZiAobmFtZSBpbiBzY29wZS52YWx1ZXMpIHtcbiAgICAgICAgc2NvcGUudmFsdWVzW25hbWVdID0gdmFsdWU7XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cbiAgICAgIGlmIChcIiRpbnN0YW5jZVwiIGluIHNjb3BlLnZhbHVlcykgYnJlYWs7XG4gICAgfVxuICAgIHN1cGVyLnNldChuYW1lLCB2YWx1ZSk7XG4gIH1cbn1cbiIsImltcG9ydCB7IGludGVycG9sYXRpb25FbmQgfSBmcm9tIFwiLi9pbnRlcnBvbGF0aW9uXCI7XG5pbXBvcnQgKiBhcyBFeHByIGZyb20gXCIuL3R5cGVzL2V4cHJlc3Npb25zXCI7XG5pbXBvcnQgeyBTY2FubmVyIH0gZnJvbSBcIi4vc2Nhbm5lclwiO1xuaW1wb3J0IHsgRXhwcmVzc2lvblBhcnNlciBhcyBQYXJzZXIgfSBmcm9tIFwiLi9leHByZXNzaW9uLXBhcnNlclwiO1xuaW1wb3J0IHsgU2NvcGUsIENhbGxiYWNrU2NvcGUgfSBmcm9tIFwiLi9zY29wZVwiO1xuaW1wb3J0ICogYXMgVG9rZW5UeXBlIGZyb20gXCIuL3R5cGVzL3Rva2VuLWlkc1wiO1xuaW1wb3J0ICogYXMgS0Vycm9yQ29kZSBmcm9tIFwiLi90eXBlcy9jb2Rlc1wiO1xuaW1wb3J0IHsgS2FzcGVyRXJyb3IsIEtFcnJvckNvZGVUeXBlIH0gZnJvbSBcIi4vdHlwZXMvZXJyb3JcIjtcblxuLy8gT25seSBhbiB1bmJyb2tlbiBtZW1iZXIvY2FsbCBjaGFpbiBwcm9wYWdhdGVzIGEgc2hvcnQgY2lyY3VpdC4gQSBub3JtYWxcbi8vIHVuZGVmaW5lZCByZXN1bHQgKGluY2x1ZGluZyBvbmUgZnJvbSBhIG1ldGhvZCkgc3RpbGwgcmVxdWlyZXMgYSBuZXcgPy5cbmNvbnN0IHNraXBwZWQgPSBTeW1ib2woKTtcbmNvbnN0IHVud3JhcCA9ICh2YWx1ZTogYW55KSA9PiB2YWx1ZSA9PT0gc2tpcHBlZCA/IHVuZGVmaW5lZCA6IHZhbHVlO1xuXG5leHBvcnQgY2xhc3MgSW50ZXJwcmV0ZXIgaW1wbGVtZW50cyBFeHByLkV4cHJWaXNpdG9yPGFueT4ge1xuICBwdWJsaWMgc2NvcGUgPSBuZXcgU2NvcGUoKTtcbiAgcHJpdmF0ZSBzY2FubmVyID0gbmV3IFNjYW5uZXIoKTtcbiAgcHJpdmF0ZSBwYXJzZXIgPSBuZXcgUGFyc2VyKCk7XG5cbiAgLy8gQ2FjaGVkIHRyZWVzIG11c3QgbmV2ZXIgcmV0YWluIGNvbXBvbmVudCBpbnN0YW5jZXMgb3IgZXZlbnQgb2JqZWN0cy5cbiAgY29uc3RydWN0b3IocHJpdmF0ZSByZWNvcmRSZXN1bHRzID0gdHJ1ZSkge31cblxuICAvKiogRXZhbHVhdGUgb25lIGV4cHJlc3Npb24uIEEgY29udGludW91cyBtZW1iZXIvY2FsbCBjaGFpbiByZXNvbHZlcyBhcyBhIHVuaXQuICovXG4gIHB1YmxpYyBldmFsdWF0ZShleHByOiBFeHByLkV4cHIpOiBhbnkge1xuICAgIGNvbnN0IHJlc3VsdCA9IGV4cHIuYWNjZXB0KHRoaXMpO1xuICAgIGlmICh0aGlzLnJlY29yZFJlc3VsdHMpIGV4cHIucmVzdWx0ID0gcmVzdWx0O1xuICAgIHJldHVybiByZXN1bHQ7XG4gIH1cblxuICBwcml2YXRlIG1lbWJlcihleHByOiBFeHByLkdldCwgcmVmPzogeyByZWNlaXZlcj86IGFueSB9KSB7XG4gICAgY29uc3QgcmVjZWl2ZXIgPSBleHByLmVudGl0eSBpbnN0YW5jZW9mIEV4cHIuVmFyaWFibGUgPyB0aGlzLmV2YWx1YXRlKGV4cHIuZW50aXR5KSA6IHRoaXMuY2hhaW4oZXhwci5lbnRpdHkpO1xuICAgIGlmIChyZWYpIHJlZi5yZWNlaXZlciA9IHJlY2VpdmVyO1xuICAgIGlmIChyZWNlaXZlciA9PT0gc2tpcHBlZCB8fCAocmVjZWl2ZXIgPT0gbnVsbCAmJiBleHByLnR5cGUgPT09IFRva2VuVHlwZS5RdWVzdGlvbkRvdCkpIHJldHVybiBza2lwcGVkO1xuICAgIHJldHVybiByZWNlaXZlclt0aGlzLmV2YWx1YXRlKGV4cHIua2V5KV07XG4gIH1cblxuICBwcml2YXRlIGNoYWluKGV4cHI6IEV4cHIuRXhwciwgcmVmPzogeyByZWNlaXZlcj86IGFueSB9KTogYW55IHtcbiAgICBsZXQgdmFsdWU7XG4gICAgaWYgKGV4cHIgaW5zdGFuY2VvZiBFeHByLkdldCkge1xuICAgICAgdmFsdWUgPSB0aGlzLm1lbWJlcihleHByLCByZWYpO1xuICAgIH0gZWxzZSBpZiAoZXhwciBpbnN0YW5jZW9mIEV4cHIuQ2FsbCkge1xuICAgICAgdmFsdWUgPSB0aGlzLmludm9rZShleHByLmNhbGxlZSwgZXhwci5hcmdzLCBleHByLm9wdGlvbmFsKTtcbiAgICB9IGVsc2UgaWYgKHJlZiAmJiBleHByIGluc3RhbmNlb2YgRXhwci5Hcm91cGluZykge1xuICAgICAgLy8gUGFyZW50aGVzZXMgZW5kIG9wdGlvbmFsIGNoYWluaW5nIGJ1dCBwcmVzZXJ2ZSBhIG1ldGhvZCByZWNlaXZlci5cbiAgICAgIHZhbHVlID0gdW53cmFwKHRoaXMuY2hhaW4oZXhwci5leHByZXNzaW9uLCByZWYpKTtcbiAgICB9IGVsc2Uge1xuICAgICAgcmV0dXJuIHRoaXMuZXZhbHVhdGUoZXhwcik7XG4gICAgfVxuICAgIGlmICh0aGlzLnJlY29yZFJlc3VsdHMpIGV4cHIucmVzdWx0ID0gdW53cmFwKHZhbHVlKTtcbiAgICByZXR1cm4gdmFsdWU7XG4gIH1cblxuICBwcml2YXRlIGludm9rZSh0YXJnZXQ6IEV4cHIuRXhwciwgYXJnczogRXhwci5FeHByW10sIG9wdGlvbmFsOiBib29sZWFuLCBpbml0aWFsOiBhbnlbXSA9IFtdKSB7XG4gICAgY29uc3QgcmVmOiB7IHJlY2VpdmVyPzogYW55IH0gPSB7fTtcbiAgICBjb25zdCBmbiA9IHRoaXMuY2hhaW4odGFyZ2V0LCByZWYpO1xuICAgIGlmIChmbiA9PT0gc2tpcHBlZCB8fCAob3B0aW9uYWwgJiYgZm4gPT0gbnVsbCkpIHJldHVybiBza2lwcGVkO1xuICAgIGNvbnN0IHZhbHVlcyA9IHRoaXMudmFsdWVzKGFyZ3MsIGluaXRpYWwpO1xuICAgIGlmICh0eXBlb2YgZm4gIT09IFwiZnVuY3Rpb25cIikge1xuICAgICAgY29uc3QgbmFtZSA9IHRhcmdldCBpbnN0YW5jZW9mIEV4cHIuVmFyaWFibGUgPyB0YXJnZXQubmFtZS5sZXhlbWUgOiB1bmRlZmluZWQ7XG4gICAgICB0aGlzLmVycm9yKEtFcnJvckNvZGUuTk9UX0FfRlVOQ1RJT04sIHsgY2FsbGVlOiBuYW1lID8/IGZuLCBuYW1lOiBuYW1lIH0sIHRhcmdldC5saW5lKTtcbiAgICB9XG4gICAgcmV0dXJuIFJlZmxlY3QuYXBwbHkoZm4sIHJlZi5yZWNlaXZlciwgdmFsdWVzKTtcbiAgfVxuXG4gIHB1YmxpYyB2aXNpdFBpcGVsaW5lRXhwcihleHByOiBFeHByLlBpcGVsaW5lKTogYW55IHtcbiAgICBjb25zdCBhcmdzID0gW3RoaXMuZXZhbHVhdGUoZXhwci5sZWZ0KV07XG4gICAgY29uc3QgcmlnaHQgPSBleHByLnJpZ2h0O1xuICAgIHJldHVybiB1bndyYXAocmlnaHQgaW5zdGFuY2VvZiBFeHByLkNhbGxcbiAgICAgID8gdGhpcy5pbnZva2UocmlnaHQuY2FsbGVlLCByaWdodC5hcmdzLCByaWdodC5vcHRpb25hbCwgYXJncylcbiAgICAgIDogdGhpcy5pbnZva2UocmlnaHQsIFtdLCBmYWxzZSwgYXJncykpO1xuICB9XG5cbiAgcHVibGljIHZpc2l0QXJyb3dGdW5jdGlvbkV4cHIoZXhwcjogRXhwci5BcnJvd0Z1bmN0aW9uKTogYW55IHtcbiAgICBjb25zdCBjYXB0dXJlZFNjb3BlID0gdGhpcy5zY29wZTtcbiAgICByZXR1cm4gKC4uLmFyZ3M6IGFueVtdKSA9PiB7XG4gICAgICBjb25zdCBwcmV2ID0gdGhpcy5zY29wZTtcbiAgICAgIGNvbnN0IGxvY2FscyA9IE9iamVjdC5jcmVhdGUobnVsbCk7XG4gICAgICBmb3IgKGxldCBpID0gMDsgaSA8IGV4cHIucGFyYW1zLmxlbmd0aDsgaSsrKSB7XG4gICAgICAgIGxvY2Fsc1tleHByLnBhcmFtc1tpXS5sZXhlbWVdID0gYXJnc1tpXTtcbiAgICAgIH1cbiAgICAgIHRoaXMuc2NvcGUgPSBuZXcgQ2FsbGJhY2tTY29wZShjYXB0dXJlZFNjb3BlLCBsb2NhbHMpO1xuICAgICAgdHJ5IHtcbiAgICAgICAgcmV0dXJuIHRoaXMuZXZhbHVhdGUoZXhwci5ib2R5KTtcbiAgICAgIH0gZmluYWxseSB7XG4gICAgICAgIHRoaXMuc2NvcGUgPSBwcmV2O1xuICAgICAgfVxuICAgIH07XG4gIH1cblxuICBwdWJsaWMgZXJyb3IoY29kZTogS0Vycm9yQ29kZVR5cGUsIGFyZ3M6IGFueSA9IHt9LCBsaW5lPzogbnVtYmVyLCBjb2w/OiBudW1iZXIpOiB2b2lkIHtcbiAgICB0aHJvdyBuZXcgS2FzcGVyRXJyb3IoY29kZSwgYXJncywgeyBsaW5lOiBsaW5lLCBjb2w6IGNvbCB9KTtcbiAgfVxuXG4gIHB1YmxpYyB2aXNpdFZhcmlhYmxlRXhwcihleHByOiBFeHByLlZhcmlhYmxlKTogYW55IHtcbiAgICByZXR1cm4gdGhpcy5zY29wZS5nZXQoZXhwci5uYW1lLmxleGVtZSk7XG4gIH1cblxuICBwdWJsaWMgdmlzaXRBc3NpZ25FeHByKGV4cHI6IEV4cHIuQXNzaWduKTogYW55IHtcbiAgICBjb25zdCB2YWx1ZSA9IHRoaXMuZXZhbHVhdGUoZXhwci52YWx1ZSk7XG4gICAgdGhpcy5zY29wZS5zZXQoZXhwci5uYW1lLmxleGVtZSwgdmFsdWUpO1xuICAgIHJldHVybiB2YWx1ZTtcbiAgfVxuXG4gIHB1YmxpYyB2aXNpdEtleUV4cHIoZXhwcjogRXhwci5LZXkpOiBhbnkge1xuICAgIHJldHVybiBleHByLm5hbWUubGl0ZXJhbDtcbiAgfVxuXG4gIHB1YmxpYyB2aXNpdEdldEV4cHIoZXhwcjogRXhwci5HZXQpOiBhbnkge1xuICAgIHJldHVybiB1bndyYXAodGhpcy5tZW1iZXIoZXhwcikpO1xuICB9XG5cbiAgcHVibGljIHZpc2l0U2V0RXhwcihleHByOiBFeHByLlNldCk6IGFueSB7XG4gICAgY29uc3QgZW50aXR5ID0gdGhpcy5ldmFsdWF0ZShleHByLmVudGl0eSk7XG4gICAgY29uc3Qga2V5ID0gdGhpcy5ldmFsdWF0ZShleHByLmtleSk7XG4gICAgY29uc3QgcmhzID0gZXhwci52YWx1ZTtcbiAgICAvLyBDb21wb3VuZCBhc3NpZ25tZW50cyBzaGFyZSB0aGUgc2FtZSB0YXJnZXQgbm9kZXMgd2l0aCB0aGUgYmluYXJ5XG4gICAgLy8gZXhwcmVzc2lvbi4gQW4gaW5kZXBlbmRlbnQgUkhTIG11c3Qgc3RpbGwgZXZhbHVhdGUgaXRzIG93biBvcGVyYW5kcy5cbiAgICBpZiAocmhzIGluc3RhbmNlb2YgRXhwci5CaW5hcnkgJiYgcmhzLmxlZnQgaW5zdGFuY2VvZiBFeHByLkdldCAmJlxuICAgICAgICByaHMubGVmdC5lbnRpdHkgPT09IGV4cHIuZW50aXR5ICYmIHJocy5sZWZ0LmtleSA9PT0gZXhwci5rZXkpIHtcbiAgICAgIGNvbnN0IGxlZnQgPSBlbnRpdHlba2V5XTtcbiAgICAgIGlmICh0aGlzLnJlY29yZFJlc3VsdHMpIHJocy5sZWZ0LnJlc3VsdCA9IGxlZnQ7XG4gICAgICBjb25zdCB2YWx1ZSA9IHRoaXMuYmluYXJ5KHJocywgbGVmdCk7XG4gICAgICBpZiAodGhpcy5yZWNvcmRSZXN1bHRzKSByaHMucmVzdWx0ID0gdmFsdWU7XG4gICAgICByZXR1cm4gZW50aXR5W2tleV0gPSB2YWx1ZTtcbiAgICB9XG4gICAgcmV0dXJuIGVudGl0eVtrZXldID0gdGhpcy5ldmFsdWF0ZShyaHMpO1xuICB9XG5cbiAgcHJpdmF0ZSB1cGRhdGUodGFyZ2V0OiBFeHByLkV4cHIsIGluY3JlbWVudDogbnVtYmVyLCBwcmVmaXg6IGJvb2xlYW4pIHtcbiAgICBsZXQgcmVjZWl2ZXI6IGFueSwga2V5OiBQcm9wZXJ0eUtleSwgdmFsdWU6IGFueTtcbiAgICBpZiAodGFyZ2V0IGluc3RhbmNlb2YgRXhwci5WYXJpYWJsZSkge1xuICAgICAgdmFsdWUgPSB0aGlzLmV2YWx1YXRlKHRhcmdldCk7XG4gICAgfSBlbHNlIGlmICh0YXJnZXQgaW5zdGFuY2VvZiBFeHByLkdldCkge1xuICAgICAgcmVjZWl2ZXIgPSB0aGlzLmV2YWx1YXRlKHRhcmdldC5lbnRpdHkpO1xuICAgICAga2V5ID0gdGhpcy5ldmFsdWF0ZSh0YXJnZXQua2V5KTtcbiAgICAgIHZhbHVlID0gcmVjZWl2ZXJba2V5XTtcbiAgICAgIGlmICh0aGlzLnJlY29yZFJlc3VsdHMpIHRhcmdldC5yZXN1bHQgPSB2YWx1ZTtcbiAgICB9IGVsc2UgaWYgKHByZWZpeCkge1xuICAgICAgcmV0dXJuIHRoaXMuZXJyb3IoS0Vycm9yQ29kZS5JTlZBTElEX1BSRUZJWF9SVkFMVUUsIHsgcmlnaHQ6IHRhcmdldCB9LCB0YXJnZXQubGluZSk7XG4gICAgfSBlbHNlIHtcbiAgICAgIHJldHVybiB0aGlzLmVycm9yKEtFcnJvckNvZGUuSU5WQUxJRF9QT1NURklYX0xWQUxVRSwgeyBlbnRpdHk6IHRhcmdldCB9LCB0YXJnZXQubGluZSk7XG4gICAgfVxuXG4gICAgY29uc3QgcHJldmlvdXMgPSBpbmNyZW1lbnQgPT09IDEgPyB2YWx1ZSsrIDogdmFsdWUtLTtcbiAgICBpZiAodGFyZ2V0IGluc3RhbmNlb2YgRXhwci5WYXJpYWJsZSkgdGhpcy5zY29wZS5zZXQodGFyZ2V0Lm5hbWUubGV4ZW1lLCB2YWx1ZSk7XG4gICAgZWxzZSByZWNlaXZlcltrZXldID0gdmFsdWU7XG4gICAgcmV0dXJuIHByZWZpeCA/IHZhbHVlIDogcHJldmlvdXM7XG4gIH1cblxuICBwdWJsaWMgdmlzaXRQb3N0Zml4RXhwcihleHByOiBFeHByLlBvc3RmaXgpOiBhbnkge1xuICAgIHJldHVybiB0aGlzLnVwZGF0ZShleHByLmVudGl0eSwgZXhwci5pbmNyZW1lbnQsIGZhbHNlKTtcbiAgfVxuXG4gIHByaXZhdGUgdmFsdWVzKGV4cHJlc3Npb25zOiBFeHByLkV4cHJbXSwgdmFsdWVzOiBhbnlbXSA9IFtdKSB7XG4gICAgZm9yIChjb25zdCBleHByIG9mIGV4cHJlc3Npb25zKSB7XG4gICAgICBpZiAoZXhwciBpbnN0YW5jZW9mIEV4cHIuU3ByZWFkKSB2YWx1ZXMucHVzaCguLi50aGlzLmV2YWx1YXRlKGV4cHIudmFsdWUpKTtcbiAgICAgIGVsc2UgdmFsdWVzLnB1c2godGhpcy5ldmFsdWF0ZShleHByKSk7XG4gICAgfVxuICAgIHJldHVybiB2YWx1ZXM7XG4gIH1cblxuICBwdWJsaWMgdmlzaXRMaXN0RXhwcihleHByOiBFeHByLkxpc3QpOiBhbnkge1xuICAgIHJldHVybiB0aGlzLnZhbHVlcyhleHByLnZhbHVlKTtcbiAgfVxuXG4gIHB1YmxpYyB2aXNpdFNwcmVhZEV4cHIoZXhwcjogRXhwci5TcHJlYWQpOiBhbnkge1xuICAgIHJldHVybiB0aGlzLmV2YWx1YXRlKGV4cHIudmFsdWUpO1xuICB9XG5cbiAgcHJvdGVjdGVkIHRlbXBsYXRlUGFyc2Uoc291cmNlOiBzdHJpbmcsIGVhY2ggPSBmYWxzZSkge1xuICAgIGNvbnN0IHRva2VucyA9IHRoaXMuc2Nhbm5lci5zY2FuKHNvdXJjZSk7XG4gICAgcmV0dXJuIGVhY2ggPyBbdGhpcy5wYXJzZXIuZm9yZWFjaCh0b2tlbnMsIHNvdXJjZSldIDogdGhpcy5wYXJzZXIucGFyc2UodG9rZW5zLCBzb3VyY2UpO1xuICB9XG5cbiAgcHJvdGVjdGVkIHN0YXRpYyBpbnRlcnBvbGF0ZSh0ZXh0OiBzdHJpbmcsIHJlc29sdmU6IChzb3VyY2U6IHN0cmluZywgb2Zmc2V0OiBudW1iZXIpID0+IHN0cmluZywgbGl0ZXJhbCA9IGZhbHNlKSB7XG4gICAgLy8gSW4gYCR7e25hbWV9fWAgdGhlIGRvbGxhciBpcyBhIGN1cnJlbmN5IHByZWZpeCBvbiBhIGxlZ2FjeSBwbGFjZWhvbGRlci5cbiAgICBjb25zdCBvcGVuID0gbGl0ZXJhbCA/IC9cXHtcXHt8XFwkXFx7KD8hXFx7KS9nIDogL1xce1xcey9nO1xuICAgIGxldCByZXN1bHQgPSBcIlwiLCBjdXJzb3IgPSAwO1xuICAgIHdoaWxlIChvcGVuLnRlc3QodGV4dCkpIHtcbiAgICAgIGNvbnN0IHN0YXJ0ID0gb3Blbi5sYXN0SW5kZXg7XG4gICAgICBjb25zdCBlbmQgPSBpbnRlcnBvbGF0aW9uRW5kKHRleHQsIHN0YXJ0KTtcbiAgICAgIGlmIChlbmQgPT09IHN0YXJ0KSBjb250aW51ZTtcbiAgICAgIHJlc3VsdCArPSB0ZXh0LnNsaWNlKGN1cnNvciwgc3RhcnQgLSAyKSArIHJlc29sdmUodGV4dC5zbGljZShzdGFydCwgZW5kKSwgc3RhcnQpO1xuICAgICAgY3Vyc29yID0gb3Blbi5sYXN0SW5kZXggPSBlbmQgKyAodGV4dFtzdGFydCAtIDJdID09PSBcIiRcIiA/IDEgOiAyKTtcbiAgICB9XG4gICAgcmV0dXJuIHJlc3VsdCArIHRleHQuc2xpY2UoY3Vyc29yKTtcbiAgfVxuXG4gIHByb3RlY3RlZCBpbnRlcnBvbGF0ZVRlbXBsYXRlKHRleHQ6IHN0cmluZywgbGl0ZXJhbCA9IGZhbHNlKTogc3RyaW5nIHtcbiAgICByZXR1cm4gSW50ZXJwcmV0ZXIuaW50ZXJwb2xhdGUodGV4dCwgc291cmNlID0+IHtcbiAgICAgIGxldCByZXN1bHQgPSBcIlwiO1xuICAgICAgZm9yIChjb25zdCBleHByZXNzaW9uIG9mIHRoaXMudGVtcGxhdGVQYXJzZShzb3VyY2UpKSByZXN1bHQgKz0gU3RyaW5nKHRoaXMuZXZhbHVhdGUoZXhwcmVzc2lvbikpO1xuICAgICAgcmV0dXJuIHJlc3VsdDtcbiAgICB9LCBsaXRlcmFsKTtcbiAgfVxuXG4gIHB1YmxpYyB2aXNpdFRlbXBsYXRlRXhwcihleHByOiBFeHByLlRlbXBsYXRlKTogYW55IHtcbiAgICByZXR1cm4gdGhpcy5pbnRlcnBvbGF0ZVRlbXBsYXRlKGV4cHIudmFsdWUsIHRydWUpO1xuICB9XG5cbiAgcHVibGljIHZpc2l0QmluYXJ5RXhwcihleHByOiBFeHByLkJpbmFyeSk6IGFueSB7XG4gICAgcmV0dXJuIHRoaXMuYmluYXJ5KGV4cHIsIHRoaXMuZXZhbHVhdGUoZXhwci5sZWZ0KSk7XG4gIH1cblxuICBwcml2YXRlIGJpbmFyeShleHByOiBFeHByLkJpbmFyeSwgbGVmdDogYW55KSB7XG4gICAgY29uc3QgcmlnaHQgPSB0aGlzLmV2YWx1YXRlKGV4cHIucmlnaHQpO1xuXG4gICAgc3dpdGNoIChleHByLm9wZXJhdG9yLnR5cGUpIHtcbiAgICAgIGNhc2UgVG9rZW5UeXBlLk1pbnVzOlxuICAgICAgY2FzZSBUb2tlblR5cGUuTWludXNFcXVhbDpcbiAgICAgICAgcmV0dXJuIGxlZnQgLSByaWdodDtcbiAgICAgIGNhc2UgVG9rZW5UeXBlLlNsYXNoOlxuICAgICAgY2FzZSBUb2tlblR5cGUuU2xhc2hFcXVhbDpcbiAgICAgICAgcmV0dXJuIGxlZnQgLyByaWdodDtcbiAgICAgIGNhc2UgVG9rZW5UeXBlLlN0YXI6XG4gICAgICBjYXNlIFRva2VuVHlwZS5TdGFyRXF1YWw6XG4gICAgICAgIHJldHVybiBsZWZ0ICogcmlnaHQ7XG4gICAgICBjYXNlIFRva2VuVHlwZS5QZXJjZW50OlxuICAgICAgY2FzZSBUb2tlblR5cGUuUGVyY2VudEVxdWFsOlxuICAgICAgICByZXR1cm4gbGVmdCAlIHJpZ2h0O1xuICAgICAgY2FzZSBUb2tlblR5cGUuUGx1czpcbiAgICAgIGNhc2UgVG9rZW5UeXBlLlBsdXNFcXVhbDpcbiAgICAgICAgcmV0dXJuIGxlZnQgKyByaWdodDtcbiAgICAgIGNhc2UgVG9rZW5UeXBlLlBpcGU6XG4gICAgICAgIHJldHVybiBsZWZ0IHwgcmlnaHQ7XG4gICAgICBjYXNlIFRva2VuVHlwZS5DYXJldDpcbiAgICAgICAgcmV0dXJuIGxlZnQgXiByaWdodDtcbiAgICAgIGNhc2UgVG9rZW5UeXBlLkdyZWF0ZXI6XG4gICAgICAgIHJldHVybiBsZWZ0ID4gcmlnaHQ7XG4gICAgICBjYXNlIFRva2VuVHlwZS5HcmVhdGVyRXF1YWw6XG4gICAgICAgIHJldHVybiBsZWZ0ID49IHJpZ2h0O1xuICAgICAgY2FzZSBUb2tlblR5cGUuTGVzczpcbiAgICAgICAgcmV0dXJuIGxlZnQgPCByaWdodDtcbiAgICAgIGNhc2UgVG9rZW5UeXBlLkxlc3NFcXVhbDpcbiAgICAgICAgcmV0dXJuIGxlZnQgPD0gcmlnaHQ7XG4gICAgICBjYXNlIFRva2VuVHlwZS5FcXVhbEVxdWFsOlxuICAgICAgY2FzZSBUb2tlblR5cGUuRXF1YWxFcXVhbEVxdWFsOlxuICAgICAgICByZXR1cm4gbGVmdCA9PT0gcmlnaHQ7XG4gICAgICBjYXNlIFRva2VuVHlwZS5CYW5nRXF1YWw6XG4gICAgICBjYXNlIFRva2VuVHlwZS5CYW5nRXF1YWxFcXVhbDpcbiAgICAgICAgcmV0dXJuIGxlZnQgIT09IHJpZ2h0O1xuICAgICAgY2FzZSBUb2tlblR5cGUuSW5zdGFuY2VvZjpcbiAgICAgICAgcmV0dXJuIGxlZnQgaW5zdGFuY2VvZiByaWdodDtcbiAgICAgIGNhc2UgVG9rZW5UeXBlLkluOlxuICAgICAgICByZXR1cm4gbGVmdCBpbiByaWdodDtcbiAgICAgIGNhc2UgVG9rZW5UeXBlLkxlZnRTaGlmdDpcbiAgICAgICAgcmV0dXJuIGxlZnQgPDwgcmlnaHQ7XG4gICAgICBjYXNlIFRva2VuVHlwZS5SaWdodFNoaWZ0OlxuICAgICAgICByZXR1cm4gbGVmdCA+PiByaWdodDtcbiAgICAgIGRlZmF1bHQ6XG4gICAgICAgIHRoaXMuZXJyb3IoS0Vycm9yQ29kZS5VTktOT1dOX0JJTkFSWV9PUEVSQVRPUiwgeyBvcGVyYXRvcjogZXhwci5vcGVyYXRvciB9LCBleHByLmxpbmUpO1xuICAgICAgICByZXR1cm4gbnVsbDsgLy8gdW5yZWFjaGFibGVcbiAgICB9XG4gIH1cblxuICBwdWJsaWMgdmlzaXRMb2dpY2FsRXhwcihleHByOiBFeHByLkxvZ2ljYWwpOiBhbnkge1xuICAgIGNvbnN0IGxlZnQgPSB0aGlzLmV2YWx1YXRlKGV4cHIubGVmdCk7XG5cbiAgICByZXR1cm4gZXhwci5vcGVyYXRvci50eXBlID09PSBUb2tlblR5cGUuT3JcbiAgICAgID8gbGVmdCB8fCB0aGlzLmV2YWx1YXRlKGV4cHIucmlnaHQpXG4gICAgICA6IGxlZnQgJiYgdGhpcy5ldmFsdWF0ZShleHByLnJpZ2h0KTtcbiAgfVxuXG4gIHB1YmxpYyB2aXNpdFRlcm5hcnlFeHByKGV4cHI6IEV4cHIuVGVybmFyeSk6IGFueSB7XG4gICAgcmV0dXJuIHRoaXMuZXZhbHVhdGUoZXhwci5jb25kaXRpb24pXG4gICAgICA/IHRoaXMuZXZhbHVhdGUoZXhwci50aGVuRXhwcilcbiAgICAgIDogdGhpcy5ldmFsdWF0ZShleHByLmVsc2VFeHByKTtcbiAgfVxuXG4gIHB1YmxpYyB2aXNpdE51bGxDb2FsZXNjaW5nRXhwcihleHByOiBFeHByLk51bGxDb2FsZXNjaW5nKTogYW55IHtcbiAgICBjb25zdCBsZWZ0ID0gdGhpcy5ldmFsdWF0ZShleHByLmxlZnQpO1xuICAgIGlmIChsZWZ0ID09IG51bGwpIHtcbiAgICAgIHJldHVybiB0aGlzLmV2YWx1YXRlKGV4cHIucmlnaHQpO1xuICAgIH1cbiAgICByZXR1cm4gbGVmdDtcbiAgfVxuXG4gIHB1YmxpYyB2aXNpdEdyb3VwaW5nRXhwcihleHByOiBFeHByLkdyb3VwaW5nKTogYW55IHtcbiAgICByZXR1cm4gdGhpcy5ldmFsdWF0ZShleHByLmV4cHJlc3Npb24pO1xuICB9XG5cbiAgcHVibGljIHZpc2l0TGl0ZXJhbEV4cHIoZXhwcjogRXhwci5MaXRlcmFsKTogYW55IHtcbiAgICByZXR1cm4gZXhwci52YWx1ZTtcbiAgfVxuXG4gIHB1YmxpYyB2aXNpdFVuYXJ5RXhwcihleHByOiBFeHByLlVuYXJ5KTogYW55IHtcbiAgICBzd2l0Y2ggKGV4cHIub3BlcmF0b3IudHlwZSkge1xuICAgICAgY2FzZSBUb2tlblR5cGUuTWludXM6XG4gICAgICAgIHJldHVybiAtdGhpcy5ldmFsdWF0ZShleHByLnJpZ2h0KTtcbiAgICAgIGNhc2UgVG9rZW5UeXBlLkJhbmc6XG4gICAgICAgIHJldHVybiAhdGhpcy5ldmFsdWF0ZShleHByLnJpZ2h0KTtcbiAgICAgIGNhc2UgVG9rZW5UeXBlLlRpbGRlOlxuICAgICAgICByZXR1cm4gfnRoaXMuZXZhbHVhdGUoZXhwci5yaWdodCk7XG4gICAgICBjYXNlIFRva2VuVHlwZS5QbHVzUGx1czpcbiAgICAgIGNhc2UgVG9rZW5UeXBlLk1pbnVzTWludXM6XG4gICAgICAgIHJldHVybiB0aGlzLnVwZGF0ZShleHByLnJpZ2h0LCBleHByLm9wZXJhdG9yLnR5cGUgPT09IFRva2VuVHlwZS5QbHVzUGx1cyA/IDEgOiAtMSwgdHJ1ZSk7XG4gICAgICBkZWZhdWx0OlxuICAgICAgICB0aGlzLmVycm9yKEtFcnJvckNvZGUuVU5LTk9XTl9VTkFSWV9PUEVSQVRPUiwgeyBvcGVyYXRvcjogZXhwci5vcGVyYXRvciB9LCBleHByLmxpbmUpO1xuICAgICAgICByZXR1cm4gbnVsbDsgLy8gc2hvdWxkIGJlIHVucmVhY2hhYmxlXG4gICAgfVxuICB9XG5cbiAgcHVibGljIHZpc2l0Q2FsbEV4cHIoZXhwcjogRXhwci5DYWxsKTogYW55IHtcbiAgICByZXR1cm4gdW53cmFwKHRoaXMuaW52b2tlKGV4cHIuY2FsbGVlLCBleHByLmFyZ3MsIGV4cHIub3B0aW9uYWwpKTtcbiAgfVxuXG4gIHB1YmxpYyB2aXNpdE5ld0V4cHIoZXhwcjogRXhwci5OZXcpOiBhbnkge1xuICAgIGNvbnN0IGNsYXp6ID0gdGhpcy5ldmFsdWF0ZShleHByLmNsYXp6KTtcblxuICAgIGlmICh0eXBlb2YgY2xhenogIT09IFwiZnVuY3Rpb25cIikge1xuICAgICAgdGhpcy5lcnJvcihcbiAgICAgICAgS0Vycm9yQ29kZS5OT1RfQV9DTEFTUyxcbiAgICAgICAgeyBjbGF6ejogY2xhenogfSxcbiAgICAgICAgZXhwci5saW5lXG4gICAgICApO1xuICAgIH1cblxuICAgIHJldHVybiBuZXcgY2xhenooLi4udGhpcy52YWx1ZXMoZXhwci5hcmdzKSk7XG4gIH1cblxuICBwdWJsaWMgdmlzaXREaWN0aW9uYXJ5RXhwcihleHByOiBFeHByLkRpY3Rpb25hcnkpOiBhbnkge1xuICAgIGNvbnN0IGRpY3Q6IGFueSA9IHt9O1xuICAgIGZvciAoY29uc3QgcHJvcGVydHkgb2YgZXhwci5wcm9wZXJ0aWVzKSB7XG4gICAgICBpZiAocHJvcGVydHkgaW5zdGFuY2VvZiBFeHByLlNwcmVhZCkge1xuICAgICAgICBPYmplY3QuYXNzaWduKGRpY3QsIHRoaXMuZXZhbHVhdGUoKHByb3BlcnR5IGFzIEV4cHIuU3ByZWFkKS52YWx1ZSkpO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgY29uc3Qga2V5ID0gdGhpcy5ldmFsdWF0ZSgocHJvcGVydHkgYXMgRXhwci5TZXQpLmtleSk7XG4gICAgICAgIGNvbnN0IHZhbHVlID0gdGhpcy5ldmFsdWF0ZSgocHJvcGVydHkgYXMgRXhwci5TZXQpLnZhbHVlKTtcbiAgICAgICAgZGljdFtrZXldID0gdmFsdWU7XG4gICAgICB9XG4gICAgfVxuICAgIHJldHVybiBkaWN0O1xuICB9XG5cbiAgcHVibGljIHZpc2l0VHlwZW9mRXhwcihleHByOiBFeHByLlR5cGVvZik6IGFueSB7XG4gICAgcmV0dXJuIHR5cGVvZiB0aGlzLmV2YWx1YXRlKGV4cHIudmFsdWUpO1xuICB9XG5cbiAgcHVibGljIHZpc2l0RWFjaEV4cHIoZXhwcjogRXhwci5FYWNoKTogYW55IHtcbiAgICByZXR1cm4gW1xuICAgICAgZXhwci5uYW1lLmxleGVtZSxcbiAgICAgIGV4cHIua2V5ID8gZXhwci5rZXkubGV4ZW1lIDogbnVsbCxcbiAgICAgIHRoaXMuZXZhbHVhdGUoZXhwci5pdGVyYWJsZSksXG4gICAgXTtcbiAgfVxuXG4gIHZpc2l0Vm9pZEV4cHIoZXhwcjogRXhwci5Wb2lkKTogYW55IHtcbiAgICB0aGlzLmV2YWx1YXRlKGV4cHIudmFsdWUpO1xuICAgIHJldHVybiBcIlwiO1xuICB9XG5cbiAgdmlzaXREZWJ1Z0V4cHIoZXhwcjogRXhwci5Wb2lkKTogYW55IHtcbiAgICBjb25zdCByZXN1bHQgPSB0aGlzLmV2YWx1YXRlKGV4cHIudmFsdWUpO1xuICAgIGNvbnNvbGUubG9nKHJlc3VsdCk7XG4gICAgcmV0dXJuIFwiXCI7XG4gIH1cbn1cblxuLy8gVGhlIHJlbmRlcmVyIHJldXNlcyBzeW50YXggdHJlZXMgYWNyb3NzIHNjb3Blcy4gU3RhbmRhbG9uZSBpbnRlcnByZXRlcnNcbi8vIGNhbiByZWNvcmQgcmVzdWx0cyBvbiB0aG9zZSB0cmVlcywgc28gb25seSBjYWNoZSBpbiB0aGlzIGltcGxlbWVudGF0aW9uLlxuZXhwb3J0IGNsYXNzIFRlbXBsYXRlSW50ZXJwcmV0ZXIgZXh0ZW5kcyBJbnRlcnByZXRlciB7XG4gIHByaXZhdGUgZXhwcmVzc2lvbnMgPSBuZXcgTWFwPHN0cmluZywgRXhwci5FeHByW10+KCk7XG5cbiAgY29uc3RydWN0b3IoKSB7IHN1cGVyKGZhbHNlKTsgfVxuXG4gIHByb3RlY3RlZCB0ZW1wbGF0ZVBhcnNlKHNvdXJjZTogc3RyaW5nLCBlYWNoID0gZmFsc2UpIHtcbiAgICBjb25zdCBrZXkgPSAoZWFjaCA/IFwiZWFjaDpcIiA6IFwiZXhwcjpcIikgKyBzb3VyY2U7XG4gICAgY29uc3QgY2FjaGVkID0gdGhpcy5leHByZXNzaW9ucy5nZXQoa2V5KTtcbiAgICBpZiAoY2FjaGVkKSByZXR1cm4gY2FjaGVkO1xuICAgIGNvbnN0IGV4cHJlc3Npb25zID0gc3VwZXIudGVtcGxhdGVQYXJzZShzb3VyY2UsIGVhY2gpO1xuICAgIGlmICh0aGlzLmV4cHJlc3Npb25zLnNpemUgPj0gNTEyKSB0aGlzLmV4cHJlc3Npb25zLmRlbGV0ZSh0aGlzLmV4cHJlc3Npb25zLmtleXMoKS5uZXh0KCkudmFsdWUhKTtcbiAgICB0aGlzLmV4cHJlc3Npb25zLnNldChrZXksIGV4cHJlc3Npb25zKTtcbiAgICByZXR1cm4gZXhwcmVzc2lvbnM7XG4gIH1cblxuICBwdWJsaWMgZXhlY3V0ZShzb3VyY2U6IHN0cmluZywgc2NvcGUgPSB0aGlzLnNjb3BlLCBlYWNoID0gZmFsc2UsIG9ic2VydmU/OiAodmFsdWU6IHVua25vd24pID0+IHZvaWQpIHtcbiAgICBjb25zdCBwcmV2aW91cyA9IHRoaXMuc2NvcGU7XG4gICAgdGhpcy5zY29wZSA9IHNjb3BlO1xuICAgIHRyeSB7XG4gICAgICBsZXQgcmVzdWx0O1xuICAgICAgZm9yIChjb25zdCBleHByZXNzaW9uIG9mIHRoaXMudGVtcGxhdGVQYXJzZShzb3VyY2UsIGVhY2gpKSB7XG4gICAgICAgIHJlc3VsdCA9IHRoaXMuZXZhbHVhdGUoZXhwcmVzc2lvbik7XG4gICAgICAgIC8vIEEgbGF0ZXIgc3RhdGVtZW50IGNhbiB0aHJvdyBiZWZvcmUgdGhlIGV2ZW50IGhhbmRsZXIgcmV0dXJucy5cbiAgICAgICAgb2JzZXJ2ZT8uKHJlc3VsdCk7XG4gICAgICB9XG4gICAgICByZXR1cm4gcmVzdWx0O1xuICAgIH0gZmluYWxseSB7XG4gICAgICB0aGlzLnNjb3BlID0gcHJldmlvdXM7XG4gICAgfVxuICB9XG5cbiAgcHVibGljIHJlbmRlcih0ZXh0OiBzdHJpbmcpIHtcbiAgICByZXR1cm4gdGhpcy5pbnRlcnBvbGF0ZVRlbXBsYXRlKHRleHQpO1xuICB9XG59XG4iLCJleHBvcnQgYWJzdHJhY3QgY2xhc3MgS05vZGU8UGFyZW50ID0gTm9kZT4ge1xuICAgIHB1YmxpYyBsaW5lOiBudW1iZXI7XG4gICAgcHVibGljIHR5cGU6IHN0cmluZztcbiAgICBwdWJsaWMgYWJzdHJhY3QgYWNjZXB0PFI+KHZpc2l0b3I6IEtOb2RlVmlzaXRvcjxSLCBQYXJlbnQ+LCBwYXJlbnQ/OiBQYXJlbnQpOiBSO1xufVxuXG5leHBvcnQgaW50ZXJmYWNlIEtOb2RlVmlzaXRvcjxSLCBQYXJlbnQgPSBOb2RlPiB7XG4gICAgdmlzaXRFbGVtZW50S05vZGUoa25vZGU6IEVsZW1lbnQ8UGFyZW50PiwgcGFyZW50PzogUGFyZW50KTogUjtcbiAgICB2aXNpdEF0dHJpYnV0ZUtOb2RlKGtub2RlOiBBdHRyaWJ1dGU8UGFyZW50PiwgcGFyZW50PzogUGFyZW50KTogUjtcbiAgICB2aXNpdFRleHRLTm9kZShrbm9kZTogVGV4dDxQYXJlbnQ+LCBwYXJlbnQ/OiBQYXJlbnQpOiBSO1xuICAgIHZpc2l0Q29tbWVudEtOb2RlKGtub2RlOiBDb21tZW50PFBhcmVudD4sIHBhcmVudD86IFBhcmVudCk6IFI7XG4gICAgdmlzaXREb2N0eXBlS05vZGUoa25vZGU6IERvY3R5cGU8UGFyZW50PiwgcGFyZW50PzogUGFyZW50KTogUjtcbn1cblxuZXhwb3J0IGNsYXNzIEVsZW1lbnQ8UGFyZW50ID0gTm9kZT4gZXh0ZW5kcyBLTm9kZTxQYXJlbnQ+IHtcbiAgICBwdWJsaWMgbmFtZTogc3RyaW5nO1xuICAgIHB1YmxpYyBhdHRyaWJ1dGVzOiBLTm9kZVtdO1xuICAgIHB1YmxpYyBjaGlsZHJlbjogS05vZGVbXTtcbiAgICBwdWJsaWMgc2VsZjogYm9vbGVhbjtcblxuICAgIGNvbnN0cnVjdG9yKG5hbWU6IHN0cmluZywgYXR0cmlidXRlczogS05vZGVbXSwgY2hpbGRyZW46IEtOb2RlW10sIHNlbGY6IGJvb2xlYW4sIGxpbmU6IG51bWJlciA9IDApIHtcbiAgICAgICAgc3VwZXIoKTtcbiAgICAgICAgdGhpcy50eXBlID0gJ2VsZW1lbnQnO1xuICAgICAgICB0aGlzLm5hbWUgPSBuYW1lO1xuICAgICAgICB0aGlzLmF0dHJpYnV0ZXMgPSBhdHRyaWJ1dGVzO1xuICAgICAgICB0aGlzLmNoaWxkcmVuID0gY2hpbGRyZW47XG4gICAgICAgIHRoaXMuc2VsZiA9IHNlbGY7XG4gICAgICAgIHRoaXMubGluZSA9IGxpbmU7XG4gICAgfVxuXG4gICAgcHVibGljIGFjY2VwdDxSPih2aXNpdG9yOiBLTm9kZVZpc2l0b3I8UiwgUGFyZW50PiwgcGFyZW50PzogUGFyZW50KTogUiB7XG4gICAgICAgIHJldHVybiB2aXNpdG9yLnZpc2l0RWxlbWVudEtOb2RlKHRoaXMsIHBhcmVudCk7XG4gICAgfVxuXG4gICAgcHVibGljIHRvU3RyaW5nKCk6IHN0cmluZyB7XG4gICAgICAgIHJldHVybiAnS05vZGUuRWxlbWVudCc7XG4gICAgfVxufVxuXG5leHBvcnQgY2xhc3MgQXR0cmlidXRlPFBhcmVudCA9IE5vZGU+IGV4dGVuZHMgS05vZGU8UGFyZW50PiB7XG4gICAgcHVibGljIG5hbWU6IHN0cmluZztcbiAgICBwdWJsaWMgdmFsdWU6IHN0cmluZztcblxuICAgIGNvbnN0cnVjdG9yKG5hbWU6IHN0cmluZywgdmFsdWU6IHN0cmluZywgbGluZTogbnVtYmVyID0gMCkge1xuICAgICAgICBzdXBlcigpO1xuICAgICAgICB0aGlzLnR5cGUgPSAnYXR0cmlidXRlJztcbiAgICAgICAgdGhpcy5uYW1lID0gbmFtZTtcbiAgICAgICAgdGhpcy52YWx1ZSA9IHZhbHVlO1xuICAgICAgICB0aGlzLmxpbmUgPSBsaW5lO1xuICAgIH1cblxuICAgIHB1YmxpYyBhY2NlcHQ8Uj4odmlzaXRvcjogS05vZGVWaXNpdG9yPFIsIFBhcmVudD4sIHBhcmVudD86IFBhcmVudCk6IFIge1xuICAgICAgICByZXR1cm4gdmlzaXRvci52aXNpdEF0dHJpYnV0ZUtOb2RlKHRoaXMsIHBhcmVudCk7XG4gICAgfVxuXG4gICAgcHVibGljIHRvU3RyaW5nKCk6IHN0cmluZyB7XG4gICAgICAgIHJldHVybiAnS05vZGUuQXR0cmlidXRlJztcbiAgICB9XG59XG5cbmV4cG9ydCBjbGFzcyBUZXh0PFBhcmVudCA9IE5vZGU+IGV4dGVuZHMgS05vZGU8UGFyZW50PiB7XG4gICAgcHVibGljIHZhbHVlOiBzdHJpbmc7XG5cbiAgICBjb25zdHJ1Y3Rvcih2YWx1ZTogc3RyaW5nLCBsaW5lOiBudW1iZXIgPSAwKSB7XG4gICAgICAgIHN1cGVyKCk7XG4gICAgICAgIHRoaXMudHlwZSA9ICd0ZXh0JztcbiAgICAgICAgdGhpcy52YWx1ZSA9IHZhbHVlO1xuICAgICAgICB0aGlzLmxpbmUgPSBsaW5lO1xuICAgIH1cblxuICAgIHB1YmxpYyBhY2NlcHQ8Uj4odmlzaXRvcjogS05vZGVWaXNpdG9yPFIsIFBhcmVudD4sIHBhcmVudD86IFBhcmVudCk6IFIge1xuICAgICAgICByZXR1cm4gdmlzaXRvci52aXNpdFRleHRLTm9kZSh0aGlzLCBwYXJlbnQpO1xuICAgIH1cblxuICAgIHB1YmxpYyB0b1N0cmluZygpOiBzdHJpbmcge1xuICAgICAgICByZXR1cm4gJ0tOb2RlLlRleHQnO1xuICAgIH1cbn1cblxuZXhwb3J0IGNsYXNzIENvbW1lbnQ8UGFyZW50ID0gTm9kZT4gZXh0ZW5kcyBLTm9kZTxQYXJlbnQ+IHtcbiAgICBwdWJsaWMgdmFsdWU6IHN0cmluZztcblxuICAgIGNvbnN0cnVjdG9yKHZhbHVlOiBzdHJpbmcsIGxpbmU6IG51bWJlciA9IDApIHtcbiAgICAgICAgc3VwZXIoKTtcbiAgICAgICAgdGhpcy50eXBlID0gJ2NvbW1lbnQnO1xuICAgICAgICB0aGlzLnZhbHVlID0gdmFsdWU7XG4gICAgICAgIHRoaXMubGluZSA9IGxpbmU7XG4gICAgfVxuXG4gICAgcHVibGljIGFjY2VwdDxSPih2aXNpdG9yOiBLTm9kZVZpc2l0b3I8UiwgUGFyZW50PiwgcGFyZW50PzogUGFyZW50KTogUiB7XG4gICAgICAgIHJldHVybiB2aXNpdG9yLnZpc2l0Q29tbWVudEtOb2RlKHRoaXMsIHBhcmVudCk7XG4gICAgfVxuXG4gICAgcHVibGljIHRvU3RyaW5nKCk6IHN0cmluZyB7XG4gICAgICAgIHJldHVybiAnS05vZGUuQ29tbWVudCc7XG4gICAgfVxufVxuXG5leHBvcnQgY2xhc3MgRG9jdHlwZTxQYXJlbnQgPSBOb2RlPiBleHRlbmRzIEtOb2RlPFBhcmVudD4ge1xuICAgIHB1YmxpYyB2YWx1ZTogc3RyaW5nO1xuXG4gICAgY29uc3RydWN0b3IodmFsdWU6IHN0cmluZywgbGluZTogbnVtYmVyID0gMCkge1xuICAgICAgICBzdXBlcigpO1xuICAgICAgICB0aGlzLnR5cGUgPSAnZG9jdHlwZSc7XG4gICAgICAgIHRoaXMudmFsdWUgPSB2YWx1ZTtcbiAgICAgICAgdGhpcy5saW5lID0gbGluZTtcbiAgICB9XG5cbiAgICBwdWJsaWMgYWNjZXB0PFI+KHZpc2l0b3I6IEtOb2RlVmlzaXRvcjxSLCBQYXJlbnQ+LCBwYXJlbnQ/OiBQYXJlbnQpOiBSIHtcbiAgICAgICAgcmV0dXJuIHZpc2l0b3IudmlzaXREb2N0eXBlS05vZGUodGhpcywgcGFyZW50KTtcbiAgICB9XG5cbiAgICBwdWJsaWMgdG9TdHJpbmcoKTogc3RyaW5nIHtcbiAgICAgICAgcmV0dXJuICdLTm9kZS5Eb2N0eXBlJztcbiAgICB9XG59XG5cbiIsImltcG9ydCB7IGludGVycG9sYXRpb25FbmQgfSBmcm9tIFwiLi9pbnRlcnBvbGF0aW9uXCI7XG5pbXBvcnQgKiBhcyBLRXJyb3JDb2RlIGZyb20gXCIuL3R5cGVzL2NvZGVzXCI7XG5pbXBvcnQgeyBLYXNwZXJFcnJvciwgS0Vycm9yQ29kZVR5cGUgfSBmcm9tIFwiLi90eXBlcy9lcnJvclwiO1xuaW1wb3J0ICogYXMgTm9kZSBmcm9tIFwiLi90eXBlcy9ub2Rlc1wiO1xuaW1wb3J0IHsgU2VsZkNsb3NpbmdUYWdzLCBXaGl0ZVNwYWNlcyB9IGZyb20gXCIuL3R5cGVzL3Rva2VuXCI7XG5cbmV4cG9ydCBjbGFzcyBUZW1wbGF0ZVBhcnNlciB7XG4gIHB1YmxpYyBjdXJyZW50OiBudW1iZXI7XG4gIHB1YmxpYyBsaW5lOiBudW1iZXI7XG4gIHB1YmxpYyBjb2w6IG51bWJlcjtcbiAgcHVibGljIHNvdXJjZTogc3RyaW5nO1xuICBwdWJsaWMgbm9kZXM6IE5vZGUuS05vZGVbXTtcblxuICBwdWJsaWMgcGFyc2Uoc291cmNlOiBzdHJpbmcpOiBOb2RlLktOb2RlW10ge1xuICAgIHRoaXMuY3VycmVudCA9IDA7XG4gICAgdGhpcy5saW5lID0gMTtcbiAgICB0aGlzLmNvbCA9IDE7XG4gICAgdGhpcy5zb3VyY2UgPSBzb3VyY2U7XG4gICAgdGhpcy5ub2RlcyA9IFtdO1xuXG4gICAgdGhpcy5jaGlsZHJlbih0aGlzLm5vZGVzKTtcbiAgICB0aGlzLnNvdXJjZSA9IFwiXCI7XG4gICAgcmV0dXJuIHRoaXMubm9kZXM7XG4gIH1cblxuICBwcml2YXRlIG1hdGNoKHRleHQ6IHN0cmluZyk6IGJvb2xlYW4ge1xuICAgIGlmICghdGhpcy5jaGVjayh0ZXh0KSkgcmV0dXJuIGZhbHNlO1xuICAgIHRoaXMuY3VycmVudCArPSB0ZXh0Lmxlbmd0aDtcbiAgICB0aGlzLmNvbCArPSB0ZXh0Lmxlbmd0aDtcbiAgICByZXR1cm4gdHJ1ZTtcbiAgfVxuXG4gIHByaXZhdGUgYWR2YW5jZShjbG9zaW5nPzogc3RyaW5nIHwgc3RyaW5nW10pOiB2b2lkIHtcbiAgICBpZiAodGhpcy5lb2YoKSkge1xuICAgICAgdGhpcy5lcnJvcihLRXJyb3JDb2RlLlVORVhQRUNURURfRU9GLCB7IGVvZkVycm9yOiBgRXhwZWN0ZWQgY2xvc2luZyAke2Nsb3Npbmd9YCB9KTtcbiAgICB9XG4gICAgaWYgKHRoaXMuc291cmNlW3RoaXMuY3VycmVudF0gPT09IFwiXFxuXCIpIHtcbiAgICAgIHRoaXMubGluZSArPSAxO1xuICAgICAgdGhpcy5jb2wgPSAwO1xuICAgIH1cbiAgICB0aGlzLmN1cnJlbnQrKztcbiAgICB0aGlzLmNvbCsrO1xuICB9XG5cbiAgcHJpdmF0ZSBjaGVjayh0ZXh0OiBzdHJpbmcpOiBib29sZWFuIHtcbiAgICByZXR1cm4gdGhpcy5zb3VyY2Uuc3RhcnRzV2l0aCh0ZXh0LCB0aGlzLmN1cnJlbnQpO1xuICB9XG5cbiAgcHJpdmF0ZSBlb2YoKTogYm9vbGVhbiB7XG4gICAgcmV0dXJuIHRoaXMuY3VycmVudCA+PSB0aGlzLnNvdXJjZS5sZW5ndGg7XG4gIH1cblxuICBwcml2YXRlIGVycm9yKGNvZGU6IEtFcnJvckNvZGVUeXBlLCBhcmdzOiBhbnkgPSB7fSk6IGFueSB7XG4gICAgdGhyb3cgbmV3IEthc3BlckVycm9yKGNvZGUsIGFyZ3MsIHRoaXMpO1xuICB9XG5cbiAgcHJpdmF0ZSBjaGlsZHJlbihub2RlczogTm9kZS5LTm9kZVtdLCBuYW1lPzogc3RyaW5nKSB7XG4gICAgdGhpcy53aGl0ZXNwYWNlKCk7XG4gICAgd2hpbGUgKCF0aGlzLmVvZigpKSB7XG4gICAgICBpZiAodGhpcy5tYXRjaChcIjwvXCIpKSB7XG4gICAgICAgIGlmICghbmFtZSkgdGhpcy5lcnJvcihLRXJyb3JDb2RlLlVORVhQRUNURURfQ0xPU0lOR19UQUcpO1xuICAgICAgICBpZiAodGhpcy5tYXRjaChuYW1lKSkge1xuICAgICAgICAgIHRoaXMud2hpdGVzcGFjZSgpO1xuICAgICAgICAgIGlmICh0aGlzLm1hdGNoKFwiPlwiKSkgcmV0dXJuO1xuICAgICAgICB9XG4gICAgICAgIGJyZWFrO1xuICAgICAgfVxuICAgICAgaWYgKHRoaXMubWF0Y2goXCI8IS0tXCIpKSB0aGlzLnVudGlsKFwiLS0+XCIpO1xuICAgICAgZWxzZSBpZiAodGhpcy5tYXRjaChcIjwhZG9jdHlwZVwiKSB8fCB0aGlzLm1hdGNoKFwiPCFET0NUWVBFXCIpKSB7XG4gICAgICAgIG5vZGVzLnB1c2gobmV3IE5vZGUuRG9jdHlwZSh0aGlzLnVudGlsKFwiPlwiKS50cmltKCksIHRoaXMubGluZSkpO1xuICAgICAgfSBlbHNlIGlmICh0aGlzLm1hdGNoKFwiPFwiKSkgbm9kZXMucHVzaCh0aGlzLmVsZW1lbnQoKSk7XG4gICAgICBlbHNlIHtcbiAgICAgICAgY29uc3QgdGV4dCA9IHRoaXMudGV4dCgpO1xuICAgICAgICBpZiAodGV4dCkgbm9kZXMucHVzaCh0ZXh0KTtcbiAgICAgIH1cbiAgICAgIHRoaXMud2hpdGVzcGFjZSgpO1xuICAgIH1cbiAgICBpZiAobmFtZSkgdGhpcy5lcnJvcihLRXJyb3JDb2RlLkVYUEVDVEVEX0NMT1NJTkdfVEFHLCB7IG5hbWU6IG5hbWUgfSk7XG4gIH1cblxuICBwcml2YXRlIGVsZW1lbnQoKTogTm9kZS5LTm9kZSB7XG4gICAgY29uc3QgbGluZSA9IHRoaXMubGluZTtcbiAgICBjb25zdCBuYW1lID0gdGhpcy5pZGVudGlmaWVyKFwiL1wiLCBcIj5cIik7XG4gICAgaWYgKCFuYW1lKSB7XG4gICAgICB0aGlzLmVycm9yKEtFcnJvckNvZGUuRVhQRUNURURfVEFHX05BTUUpO1xuICAgIH1cblxuICAgIGNvbnN0IGF0dHJpYnV0ZXMgPSB0aGlzLmF0dHJpYnV0ZXMoKTtcblxuICAgIGNvbnN0IGV4cGxpY2l0ID0gdGhpcy5tYXRjaChcIi8+XCIpO1xuICAgIGNvbnN0IHNlbGYgPSBleHBsaWNpdCB8fCBTZWxmQ2xvc2luZ1RhZ3MuaW5jbHVkZXMobmFtZSk7XG4gICAgaWYgKCFleHBsaWNpdCAmJiAhdGhpcy5tYXRjaChcIj5cIikpIHtcbiAgICAgIHRoaXMuZXJyb3IoS0Vycm9yQ29kZS5FWFBFQ1RFRF9DTE9TSU5HX0JSQUNLRVQpO1xuICAgIH1cbiAgICBjb25zdCBjaGlsZHJlbjogTm9kZS5LTm9kZVtdID0gW107XG4gICAgaWYgKCFzZWxmKSB0aGlzLmNoaWxkcmVuKGNoaWxkcmVuLCBuYW1lKTtcbiAgICByZXR1cm4gbmV3IE5vZGUuRWxlbWVudChuYW1lLCBhdHRyaWJ1dGVzLCBjaGlsZHJlbiwgc2VsZiwgbGluZSk7XG4gIH1cblxuICBwcml2YXRlIGF0dHJpYnV0ZXMoKTogTm9kZS5BdHRyaWJ1dGVbXSB7XG4gICAgY29uc3QgYXR0cmlidXRlczogTm9kZS5BdHRyaWJ1dGVbXSA9IFtdO1xuICAgIHdoaWxlICghdGhpcy5jaGVjayhcIj5cIikgJiYgIXRoaXMuY2hlY2soXCIvPlwiKSAmJiAhdGhpcy5lb2YoKSkge1xuICAgICAgY29uc3QgbGluZSA9IHRoaXMubGluZTtcbiAgICAgIGNvbnN0IG5hbWUgPSB0aGlzLmlkZW50aWZpZXIoXCI9XCIsIFwiPlwiLCBcIi8+XCIpO1xuICAgICAgaWYgKCFuYW1lKSB0aGlzLmVycm9yKEtFcnJvckNvZGUuQkxBTktfQVRUUklCVVRFX05BTUUpO1xuICAgICAgbGV0IHZhbHVlID0gXCJcIjtcbiAgICAgIGlmICh0aGlzLm1hdGNoKFwiPVwiKSkge1xuICAgICAgICB0aGlzLndoaXRlc3BhY2UoKTtcbiAgICAgICAgY29uc3QgcXVvdGUgPSB0aGlzLnNvdXJjZVt0aGlzLmN1cnJlbnRdO1xuICAgICAgICBpZiAodGhpcy5tYXRjaChcIidcIikgfHwgdGhpcy5tYXRjaCgnXCInKSkgdmFsdWUgPSB0aGlzLnVudGlsKHF1b3RlKTtcbiAgICAgICAgZWxzZSB2YWx1ZSA9IHRoaXMuaWRlbnRpZmllcihcIj5cIiwgXCIvPlwiKTtcbiAgICAgICAgdGhpcy53aGl0ZXNwYWNlKCk7XG4gICAgICB9XG4gICAgICBhdHRyaWJ1dGVzLnB1c2gobmV3IE5vZGUuQXR0cmlidXRlKG5hbWUsIHRoaXMuZGVjb2RlRW50aXRpZXModmFsdWUpLCBsaW5lKSk7XG4gICAgfVxuICAgIHJldHVybiBhdHRyaWJ1dGVzO1xuICB9XG5cbiAgcHJpdmF0ZSB0ZXh0KCk6IE5vZGUuS05vZGUge1xuICAgIGNvbnN0IHN0YXJ0ID0gdGhpcy5jdXJyZW50O1xuICAgIGNvbnN0IGxpbmUgPSB0aGlzLmxpbmU7XG4gICAgd2hpbGUgKCF0aGlzLmVvZigpICYmICF0aGlzLmNoZWNrKFwiPFwiKSkge1xuICAgICAgaWYgKHRoaXMubWF0Y2goXCJ7e1wiKSkge1xuICAgICAgICBjb25zdCBlbmQgPSBpbnRlcnBvbGF0aW9uRW5kKHRoaXMuc291cmNlLCB0aGlzLmN1cnJlbnQsIHRoaXMpO1xuICAgICAgICB3aGlsZSAodGhpcy5jdXJyZW50IDwgZW5kICsgMikgdGhpcy5hZHZhbmNlKCk7XG4gICAgICB9IGVsc2UgdGhpcy5hZHZhbmNlKCk7XG4gICAgfVxuICAgIGNvbnN0IHJhdyA9IHRoaXMuc291cmNlLnNsaWNlKHN0YXJ0LCB0aGlzLmN1cnJlbnQpLnRyaW0oKTtcbiAgICBpZiAoIXJhdykge1xuICAgICAgcmV0dXJuIG51bGw7XG4gICAgfVxuICAgIHJldHVybiBuZXcgTm9kZS5UZXh0KHRoaXMuZGVjb2RlRW50aXRpZXMocmF3KSwgbGluZSk7XG4gIH1cblxuICBwcml2YXRlIGRlY29kZUVudGl0aWVzKHRleHQ6IHN0cmluZyk6IHN0cmluZyB7XG4gICAgaWYgKCF0ZXh0LmluY2x1ZGVzKFwiJlwiKSkgcmV0dXJuIHRleHQ7XG4gICAgcmV0dXJuIHRleHRcbiAgICAgIC5yZXBsYWNlKC8mbmJzcDsvZywgXCJcXHUwMGEwXCIpXG4gICAgICAucmVwbGFjZSgvJmx0Oy9nLCBcIjxcIilcbiAgICAgIC5yZXBsYWNlKC8mZ3Q7L2csIFwiPlwiKVxuICAgICAgLnJlcGxhY2UoLyZxdW90Oy9nLCAnXCInKVxuICAgICAgLnJlcGxhY2UoLyZhcG9zOy9nLCBcIidcIilcbiAgICAgIC5yZXBsYWNlKC8mYW1wOy9nLCBcIiZcIik7IC8vIG11c3QgYmUgbGFzdCB0byBhdm9pZCBkb3VibGUtZGVjb2RpbmdcbiAgfVxuXG4gIHByaXZhdGUgd2hpdGVzcGFjZSgpOiB2b2lkIHtcbiAgICB3aGlsZSAoKFdoaXRlU3BhY2VzIGFzIHJlYWRvbmx5IHN0cmluZ1tdKS5pbmNsdWRlcyh0aGlzLnNvdXJjZVt0aGlzLmN1cnJlbnRdKSkgdGhpcy5hZHZhbmNlKCk7XG4gIH1cblxuICBwcml2YXRlIGlkZW50aWZpZXIoLi4uY2xvc2luZzogc3RyaW5nW10pOiBzdHJpbmcge1xuICAgIHRoaXMud2hpdGVzcGFjZSgpO1xuICAgIGNvbnN0IHN0YXJ0ID0gdGhpcy5jdXJyZW50O1xuICAgIGNvbnN0IGF0RGVsaW1pdGVyID0gKGNoYXI6IHN0cmluZykgPT4gdGhpcy5jaGVjayhjaGFyKTtcbiAgICB3aGlsZSAoIShXaGl0ZVNwYWNlcyBhcyByZWFkb25seSBzdHJpbmdbXSkuaW5jbHVkZXModGhpcy5zb3VyY2VbdGhpcy5jdXJyZW50XSkgJiZcbiAgICAgICAgICAgIWNsb3Npbmcuc29tZShhdERlbGltaXRlcikpIHRoaXMuYWR2YW5jZShjbG9zaW5nKTtcbiAgICBjb25zdCBuYW1lID0gdGhpcy5zb3VyY2Uuc2xpY2Uoc3RhcnQsIHRoaXMuY3VycmVudCkudHJpbSgpO1xuICAgIHRoaXMud2hpdGVzcGFjZSgpO1xuICAgIHJldHVybiBuYW1lO1xuICB9XG5cbiAgcHJpdmF0ZSB1bnRpbChjbG9zaW5nOiBzdHJpbmcpOiBzdHJpbmcge1xuICAgIGNvbnN0IHN0YXJ0ID0gdGhpcy5jdXJyZW50O1xuICAgIHdoaWxlICghdGhpcy5tYXRjaChjbG9zaW5nKSkgdGhpcy5hZHZhbmNlKGNsb3NpbmcpO1xuICAgIHJldHVybiB0aGlzLnNvdXJjZS5zbGljZShzdGFydCwgdGhpcy5jdXJyZW50IC0gY2xvc2luZy5sZW5ndGgpO1xuICB9XG59XG4iLCJpbXBvcnQgKiBhcyBLRXJyb3JDb2RlIGZyb20gXCIuL3R5cGVzL2NvZGVzXCI7XG5pbXBvcnQgeyBLYXNwZXJFcnJvciB9IGZyb20gXCIuL3R5cGVzL2Vycm9yXCI7XG5pbXBvcnQgeyB1bnRyYWNrZWQgfSBmcm9tIFwiLi9zaWduYWxcIjtcbmltcG9ydCB0eXBlIHsgQXR0cmlidXRlLCBLTm9kZSB9IGZyb20gXCIuL3R5cGVzL25vZGVzXCI7XG5cbmZ1bmN0aW9uIHJ1bnRpbWVFcnJvcihjYXVzZTogdW5rbm93biwgbWVzc2FnZSA9IFwiVW5rbm93biBlcnJvclwiKSB7XG4gIGNvbnN0IGVycm9yID0gbmV3IEthc3BlckVycm9yKEtFcnJvckNvZGUuUlVOVElNRV9FUlJPUiwgeyBtZXNzYWdlOiBtZXNzYWdlIH0pO1xuICBlcnJvci5jYXVzZSA9IGNhdXNlO1xuICByZXR1cm4gZXJyb3I7XG59XG5cbmZ1bmN0aW9uIGRpYWdub3N0aWMoY2F1c2U6IHVua25vd24sIHRhZz86IHN0cmluZykge1xuICB0cnkge1xuICAgIGlmIChjYXVzZSBpbnN0YW5jZW9mIEthc3BlckVycm9yKSB7XG4gICAgICAvLyBQcmVzZXJ2ZSBpbm5lciBsb2NhdGlvbnMgd2hpbGUgYW5ub3RhdGluZyBhIGZyZXNoIGNvcHkgb2YgYVxuICAgICAgLy8gc2hhcmVkIGVycm9yLiBGb3JtYXR0aW5nIGl0cyBhcmd1bWVudHMgdHdpY2UgY291bGQgaW52b2tlIGdldHRlcnMuXG4gICAgICBpZiAoY2F1c2UuZGlyZWN0aXZlIHx8ICh0YWcgJiYgY2F1c2UudGFnTmFtZSkpIHJldHVybiBjYXVzZTtcbiAgICAgIGNvbnN0IGNvcHkgPSBuZXcgS2FzcGVyRXJyb3IoY2F1c2UuY29kZSk7XG4gICAgICBjb3B5LmxpbmUgPSBjYXVzZS5saW5lO1xuICAgICAgY29weS5jb2wgPSBjYXVzZS5jb2w7XG4gICAgICBjb3B5LmFyZ3MgPSBjYXVzZS5hcmdzO1xuICAgICAgY29weS50YWdOYW1lID0gY2F1c2UudGFnTmFtZTtcbiAgICAgIGNvcHkubWVzc2FnZSA9IGNhdXNlLm1lc3NhZ2U7XG4gICAgICBjb3B5LmNhdXNlID0gY2F1c2U7XG4gICAgICByZXR1cm4gY29weTtcbiAgICB9XG4gICAgcmV0dXJuIHJ1bnRpbWVFcnJvcihjYXVzZSwgU3RyaW5nKChjYXVzZSBhcyBFcnJvcik/Lm1lc3NhZ2UgPz8gY2F1c2UpKTtcbiAgfSBjYXRjaCB7XG4gICAgcmV0dXJuIHJ1bnRpbWVFcnJvcihjYXVzZSk7XG4gIH1cbn1cblxuLy8gRm9ybWF0dGluZywgbWV0YWRhdGEgZ2V0dGVycyBhbmQgZXZlbiBpbnN0YW5jZW9mIGNhbiBmYWlsIGZvciB1c2VyIHZhbHVlcy5cbi8vIEtlZXAgdGhlIG9yaWdpbmFsIGNhdXNlIGFuZCBuZXZlciB0aHJvdyBhIGRpYWdub3N0aWMgaW50byB0aGUgd3JpdGluZyBhcHAuXG5leHBvcnQgZnVuY3Rpb24gYmluZGluZ0Vycm9yKGNhdXNlOiB1bmtub3duLCBpbnN0YW5jZTogYW55LCBub2RlOiBLTm9kZSwgbW9kZTogc3RyaW5nKSB7XG4gIHJldHVybiB1bnRyYWNrZWQoKCkgPT4ge1xuICAgIGNvbnN0IGVyciA9IGRpYWdub3N0aWMoY2F1c2UpO1xuICAgIHRyeSB7XG4gICAgICBpZiAoZXJyLmRpcmVjdGl2ZSkgcmV0dXJuIGVycjtcblxuICAgICAgY29uc3Qgc291cmNlID0gaW5zdGFuY2U/LmNvbnN0cnVjdG9yPy4kc291cmNlO1xuICAgICAgZXJyLmNvbXBvbmVudCA9IGluc3RhbmNlPy5jb25zdHJ1Y3Rvcj8ubmFtZTtcbiAgICAgIGVyci5maWxlID0gc291cmNlPy5maWxlO1xuICAgICAgZXJyLmxpbmUgPSAoc291cmNlPy5vZmZzZXQgPz8gMCkgKyBub2RlLmxpbmU7XG4gICAgICBlcnIuZGlyZWN0aXZlID0gbm9kZS50eXBlID09PSBcImF0dHJpYnV0ZVwiID8gKG5vZGUgYXMgQXR0cmlidXRlKS5uYW1lIDogXCJ7eyB9fVwiO1xuICAgICAgZXJyLm1lc3NhZ2UgKz0gYFxcbiAgYXQgJHtlcnIuZmlsZSA/PyBlcnIuY29tcG9uZW50ID8/IFwidGVtcGxhdGVcIn06JHtlcnIubGluZX0gKCR7ZXJyLmRpcmVjdGl2ZX0pYDtcblxuICAgICAgY29uc3QgbmFtZSA9IG1vZGUgPT09IFwiZGV2ZWxvcG1lbnRcIiAmJiBlcnIuY29kZSA9PT0gS0Vycm9yQ29kZS5OT1RfQV9GVU5DVElPTiAmJlxuICAgICAgICBPYmplY3QuZ2V0T3duUHJvcGVydHlEZXNjcmlwdG9yKGVyci5hcmdzLCBcIm5hbWVcIik/LnZhbHVlO1xuICAgICAgaWYgKHR5cGVvZiBuYW1lID09PSBcInN0cmluZ1wiICYmIG5hbWUgJiYgaW5zdGFuY2UpIHtcbiAgICAgICAgLy8gU3VnZ2VzdCBhIG1ldGhvZCBvbmUgaW5zZXJ0aW9uLCBkZWxldGlvbiBvciBzdWJzdGl0dXRpb24gYXdheS5cbiAgICAgICAgY29uc3Qgc2ltaWxhciA9IE9iamVjdC5rZXlzKGluc3RhbmNlKS5maW5kKGtleSA9PiB7XG4gICAgICAgICAgaWYgKGtleSA9PT0gbmFtZSkgcmV0dXJuIGZhbHNlO1xuICAgICAgICAgIGxldCBpID0gMDtcbiAgICAgICAgICB3aGlsZSAoa2V5W2ldID09PSBuYW1lW2ldKSBpKys7XG4gICAgICAgICAgcmV0dXJuIGtleS5zbGljZShpICsgTnVtYmVyKGtleS5sZW5ndGggPj0gbmFtZS5sZW5ndGgpKSA9PT0gbmFtZS5zbGljZShpICsgTnVtYmVyKG5hbWUubGVuZ3RoID49IGtleS5sZW5ndGgpKSAmJlxuICAgICAgICAgICAgdHlwZW9mIE9iamVjdC5nZXRPd25Qcm9wZXJ0eURlc2NyaXB0b3IoaW5zdGFuY2UsIGtleSk/LnZhbHVlID09PSBcImZ1bmN0aW9uXCI7XG4gICAgICAgIH0pO1xuICAgICAgICBlcnIuaGludCA9IHNpbWlsYXIgPyBgRGlkIHlvdSBtZWFuIFwiJHtzaW1pbGFyfVwiP2AgOiBcIkNoZWNrIHRoZSBtZXRob2QgbmFtZSBhbmQgdGVtcGxhdGUgaW1wb3J0cy5cIjtcbiAgICAgICAgZXJyLm1lc3NhZ2UgKz0gXCJcXG4gIFwiICsgZXJyLmhpbnQ7XG4gICAgICB9XG4gICAgICByZXR1cm4gZXJyO1xuICAgIH0gY2F0Y2gge1xuICAgICAgcmV0dXJuIHJ1bnRpbWVFcnJvcihjYXVzZSk7XG4gICAgfVxuICB9KTtcbn1cblxuZXhwb3J0IGZ1bmN0aW9uIGVsZW1lbnRFcnJvcihjYXVzZTogdW5rbm93biwgdGFnOiBzdHJpbmcpIHtcbiAgdHJ5IHsgcmV0dXJuIGRpYWdub3N0aWMoY2F1c2UsIHRhZykud2l0aFRhZyh0YWcpOyB9XG4gIGNhdGNoIHsgcmV0dXJuIHJ1bnRpbWVFcnJvcihjYXVzZSkud2l0aFRhZyh0YWcpOyB9XG59XG4iLCJpbXBvcnQgeyBhYm9ydE93bmVyIH0gZnJvbSBcIi4vYWJvcnRcIjtcbmltcG9ydCB7IHJlZnJlc2hDb21wb25lbnQsIHR5cGUgQ29tcG9uZW50IH0gZnJvbSBcIi4vY29tcG9uZW50XCI7XG5pbXBvcnQgeyBydW5UYXNrIH0gZnJvbSBcIi4vZXJyb3ItaGFuZGxlclwiO1xuXG5leHBvcnQgdHlwZSBCaW5kaW5nID0gKCgpID0+IHZvaWQpICYgeyBydW4/OiAoKSA9PiB2b2lkIH07XG5leHBvcnQgaW50ZXJmYWNlIEJvdW5kTm9kZSBleHRlbmRzIE5vZGUge1xuICAka2FzcGVyRWZmZWN0cz86IEJpbmRpbmdbXSB8IG51bGw7XG4gICRrYXNwZXJSZWZyZXNoPzogKCkgPT4gdm9pZDtcbiAgJGthc3BlckVuZD86IENvbW1lbnQ7XG4gICRrYXNwZXJJbnN0YW5jZT86IENvbXBvbmVudDtcbn1cblxuZXhwb3J0IGZ1bmN0aW9uIHRyYWNrRWZmZWN0KG5vZGU6IEJvdW5kTm9kZSwgc3RvcDogQmluZGluZykge1xuICAvLyBJbml0aWFsIGV2YWx1YXRpb24gY2FuIHN5bmNocm9ub3VzbHkgcmVwbGFjZSB0aGUgY29udGFpbmluZyBhcHAuXG4gIGNvbnN0IGVmZmVjdHMgPSBub2RlLiRrYXNwZXJFZmZlY3RzO1xuICBpZiAoZWZmZWN0cyA9PT0gbnVsbCkgcmV0dXJuIHN0b3AoKTtcbiAgaWYgKGVmZmVjdHMpIGVmZmVjdHMucHVzaChzdG9wKTtcbiAgZWxzZSBub2RlLiRrYXNwZXJFZmZlY3RzID0gW3N0b3BdO1xufVxuXG5leHBvcnQgZnVuY3Rpb24gcmVmcmVzaE5vZGUobm9kZTogQm91bmROb2RlKSB7XG4gIGlmIChub2RlLiRrYXNwZXJJbnN0YW5jZSAmJiBub2RlLiRrYXNwZXJSZWZyZXNoKSB7XG4gICAgcmVmcmVzaENvbXBvbmVudChub2RlLiRrYXNwZXJJbnN0YW5jZSwgKCkgPT4gcmVmcmVzaEJpbmRpbmdzKG5vZGUpKTtcbiAgfSBlbHNlIHJlZnJlc2hCaW5kaW5ncyhub2RlKTtcbn1cblxuZnVuY3Rpb24gcmVmcmVzaEJpbmRpbmdzKG5vZGU6IEJvdW5kTm9kZSkge1xuICBub2RlLiRrYXNwZXJSZWZyZXNoPy4oKTtcbiAgbm9kZS4ka2FzcGVyRWZmZWN0cz8uZm9yRWFjaChzdG9wID0+IHN0b3AucnVuPy4oKSk7XG4gIGlmIChub2RlLmZpcnN0Q2hpbGQpIHJlZnJlc2hDaGlsZHJlbihub2RlLmZpcnN0Q2hpbGQpO1xufVxuXG5leHBvcnQgZnVuY3Rpb24gcmVmcmVzaENoaWxkcmVuKGNoaWxkOiBCb3VuZE5vZGUgfCBudWxsLCBlbmQ/OiBOb2RlKSB7XG4gIHdoaWxlIChjaGlsZCAmJiBjaGlsZCAhPT0gZW5kKSB7XG4gICAgLy8gVGhlIHN0cnVjdHVyYWwgZWZmZWN0IHJlZnJlc2hlcyBpdHMgb3duIHJhbmdlLiBWaXNpdGluZyBpdCBoZXJlIHRvb1xuICAgIC8vIHdvdWxkIHJ1biBiaW5kaW5ncyB3aXRoIHN0YWxlIGxvb3AgdmFyaWFibGVzIGJlZm9yZSByZWNvbmNpbGlhdGlvbi5cbiAgICBjb25zdCBuZXh0ID0gKGNoaWxkLiRrYXNwZXJFbmQgPz8gY2hpbGQpLm5leHRTaWJsaW5nO1xuICAgIHJlZnJlc2hOb2RlKGNoaWxkKTtcbiAgICBjaGlsZCA9IG5leHQ7XG4gIH1cbn1cblxuZXhwb3J0IGZ1bmN0aW9uIGRlc3Ryb3lJbnN0YW5jZShub2RlOiBCb3VuZE5vZGUpIHtcbiAgY29uc3QgaW5zdGFuY2UgPSBub2RlLiRrYXNwZXJJbnN0YW5jZTtcbiAgaWYgKCFpbnN0YW5jZSkgcmV0dXJuO1xuICBkZWxldGUgbm9kZS4ka2FzcGVySW5zdGFuY2U7XG4gIGluc3RhbmNlLiRyZW5kZXIgPSB1bmRlZmluZWQ7XG4gIHRyeSB7XG4gICAgcnVuVGFzayhpbnN0YW5jZSwgXCJvbkRlc3Ryb3lcIik7XG4gIH0gZmluYWxseSB7XG4gICAgYWJvcnRPd25lcihpbnN0YW5jZS4kYWJvcnRDb250cm9sbGVyKTtcbiAgfVxufVxuXG4vLyBOYW1lZCBmb3JtIGNvbnRyb2xzIGNhbiBzaGFkb3cgbWV0aG9kcyBvbiB0aGVpciBwYXJlbnQuXG5leHBvcnQgZnVuY3Rpb24gZGV0YWNoKG5vZGU6IE5vZGUpIHtcbiAgY29uc3QgcGFyZW50ID0gbm9kZS5wYXJlbnROb2RlO1xuICBpZiAocGFyZW50KSBOb2RlLnByb3RvdHlwZS5yZW1vdmVDaGlsZC5jYWxsKHBhcmVudCwgbm9kZSk7XG59XG5cbmV4cG9ydCBmdW5jdGlvbiByZW1vdmVOb2RlKG5vZGU6IE5vZGUpIHtcbiAgZGVzdHJveU5vZGUobm9kZSk7XG4gIGRldGFjaChub2RlKTtcbn1cblxuZXhwb3J0IGZ1bmN0aW9uIGRlc3Ryb3lOb2RlKG5vZGU6IEJvdW5kTm9kZSkge1xuICBjb25zdCBlZmZlY3RzID0gbm9kZS4ka2FzcGVyRWZmZWN0cztcbiAgaWYgKGVmZmVjdHMgPT09IG51bGwpIHJldHVybjtcbiAgbm9kZS4ka2FzcGVyRWZmZWN0cyA9IG51bGw7XG4gIC8vIEhvb2tzIG1heSByZW1vdmUgdGhlaXIgb3duIGhvc3Qgb3Igc2libGluZ3MgZnJvbSBhIGxpdmUgTm9kZUxpc3QuXG4gIGNvbnN0IGNoaWxkcmVuID0gbm9kZS5maXJzdENoaWxkICYmIEFycmF5LmZyb20obm9kZS5jaGlsZE5vZGVzKTtcbiAgZGVzdHJveUluc3RhbmNlKG5vZGUpO1xuICBpZiAoZWZmZWN0cykgZm9yIChjb25zdCBzdG9wIG9mIGVmZmVjdHMpIHN0b3AoKTtcbiAgaWYgKG5vZGUuJGthc3BlclJlZnJlc2gpIGRlbGV0ZSBub2RlLiRrYXNwZXJSZWZyZXNoO1xuICBpZiAobm9kZS4ka2FzcGVyRW5kKSBkZWxldGUgbm9kZS4ka2FzcGVyRW5kO1xuICAvLyBWOCBjYW4gcmV0YWluIGEgZm9yRWFjaCByZWNlaXZlciBpbiB0aGUgc3RhY2sgb2YgYW4gYWJvcnQgcmVhc29uLlxuICBpZiAoY2hpbGRyZW4pIGZvciAoY29uc3QgY2hpbGQgb2YgY2hpbGRyZW4pIGRlc3Ryb3lOb2RlKGNoaWxkKTtcbn1cbiIsImltcG9ydCB7IENvbXBvbmVudCwgQ29tcG9uZW50Q2xhc3MgfSBmcm9tIFwiLi9jb21wb25lbnRcIjtcbmltcG9ydCB7IGhhbmRsZUVycm9yIH0gZnJvbSBcIi4vZXJyb3ItaGFuZGxlclwiO1xuaW1wb3J0ICogYXMgS0Vycm9yQ29kZSBmcm9tIFwiLi90eXBlcy9jb2Rlc1wiO1xuaW1wb3J0IHsgS2FzcGVyRXJyb3IgfSBmcm9tIFwiLi90eXBlcy9lcnJvclwiO1xuaW1wb3J0IHR5cGUgeyBLTm9kZSwgRWxlbWVudCwgQXR0cmlidXRlIH0gZnJvbSBcIi4vdHlwZXMvbm9kZXNcIjtcblxudHlwZSBHdWFyZCA9ICgpID0+IFByb21pc2U8Ym9vbGVhbj47XG5cbmV4cG9ydCBpbnRlcmZhY2UgUm91dGVDb25maWcge1xuICBwYXRoOiBzdHJpbmc7XG4gIGNvbXBvbmVudDogQ29tcG9uZW50Q2xhc3M7XG4gIGd1YXJkPzogR3VhcmQ7XG4gIHBhcmVudEd1YXJkcz86IHJlYWRvbmx5IEd1YXJkW107XG59XG5cbmV4cG9ydCBmdW5jdGlvbiB0ZW1wbGF0ZVJvdXRlcyhjaGlsZHJlbjogS05vZGVbXSwgcmVzb2x2ZTogKHNvdXJjZTogc3RyaW5nKSA9PiBhbnksIHBhcmVudHM6IEd1YXJkW10gPSBbXSk6IFJvdXRlQ29uZmlnW10ge1xuICBjb25zdCByb3V0ZXM6IFJvdXRlQ29uZmlnW10gPSBbXTtcbiAgY29uc3QgZ3VhcmRGb3IgPSAoYXR0cjogQXR0cmlidXRlKTogR3VhcmQgPT4ge1xuICAgIGNvbnN0IGd1YXJkID0gcmVzb2x2ZShhdHRyLnZhbHVlKTtcbiAgICBpZiAodHlwZW9mIGd1YXJkICE9PSBcImZ1bmN0aW9uXCIpIHtcbiAgICAgIHRocm93IG5ldyBLYXNwZXJFcnJvcihLRXJyb3JDb2RlLlJVTlRJTUVfRVJST1IsIHsgbWVzc2FnZTogYEV4cGVjdGVkIGEgZnVuY3Rpb24gZm9yICR7YXR0ci5uYW1lfT1cIiR7YXR0ci52YWx1ZX1cImAgfSk7XG4gICAgfVxuICAgIHJldHVybiBndWFyZDtcbiAgfTtcbiAgZm9yIChjb25zdCBjaGlsZCBvZiBjaGlsZHJlbikge1xuICAgIGlmIChjaGlsZC50eXBlICE9PSBcImVsZW1lbnRcIikgY29udGludWU7XG4gICAgY29uc3Qgbm9kZSA9IGNoaWxkIGFzIEVsZW1lbnQ7XG4gICAgY29uc3QgYXR0ciA9IChuYW1lOiBzdHJpbmcpID0+IChub2RlLmF0dHJpYnV0ZXMgYXMgQXR0cmlidXRlW10pLmZpbmQoYSA9PiBhLm5hbWUgPT09IG5hbWUpO1xuICAgIGlmIChub2RlLm5hbWUgPT09IFwiZ3VhcmRcIikge1xuICAgICAgY29uc3QgY2hlY2sgPSBhdHRyKFwiQGNoZWNrXCIpO1xuICAgICAgaWYgKCFjaGVjaykgdGhyb3cgbmV3IEthc3BlckVycm9yKEtFcnJvckNvZGUuTUlTU0lOR19SRVFVSVJFRF9BVFRSLCB7IG1lc3NhZ2U6IFwiPGd1YXJkPiByZXF1aXJlcyBAY2hlY2sgYXR0cmlidXRlLlwiIH0pO1xuICAgICAgcm91dGVzLnB1c2goLi4udGVtcGxhdGVSb3V0ZXMobm9kZS5jaGlsZHJlbiwgcmVzb2x2ZSwgWy4uLnBhcmVudHMsIGd1YXJkRm9yKGNoZWNrKV0pKTtcbiAgICB9IGVsc2UgaWYgKG5vZGUubmFtZSA9PT0gXCJyb3V0ZVwiKSB7XG4gICAgICBjb25zdCBwYXRoID0gYXR0cihcIkBwYXRoXCIpLCBjb21wb25lbnQgPSBhdHRyKFwiQGNvbXBvbmVudFwiKSwgZ3VhcmQgPSBhdHRyKFwiQGd1YXJkXCIpO1xuICAgICAgaWYgKCFwYXRoIHx8ICFjb21wb25lbnQpIHRocm93IG5ldyBLYXNwZXJFcnJvcihLRXJyb3JDb2RlLk1JU1NJTkdfUkVRVUlSRURfQVRUUiwgeyBtZXNzYWdlOiBcIjxyb3V0ZT4gcmVxdWlyZXMgQHBhdGggYW5kIEBjb21wb25lbnQgYXR0cmlidXRlcy5cIiB9KTtcbiAgICAgIHJvdXRlcy5wdXNoKHtcbiAgICAgICAgcGF0aDogcGF0aC52YWx1ZSwgY29tcG9uZW50OiByZXNvbHZlKGNvbXBvbmVudC52YWx1ZSksXG4gICAgICAgIHBhcmVudEd1YXJkczogZ3VhcmQgPyBwYXJlbnRzIDogcGFyZW50cy5zbGljZSgwLCAtMSksXG4gICAgICAgIGd1YXJkOiBndWFyZCA/IGd1YXJkRm9yKGd1YXJkKSA6IHBhcmVudHNbcGFyZW50cy5sZW5ndGggLSAxXSxcbiAgICAgIH0pO1xuICAgIH1cbiAgfVxuICByZXR1cm4gcm91dGVzO1xufVxuXG5leHBvcnQgZnVuY3Rpb24gbmF2aWdhdGUocGF0aDogc3RyaW5nKTogdm9pZCB7XG4gIGhpc3RvcnkucHVzaFN0YXRlKG51bGwsIFwiXCIsIHBhdGgpO1xuICB3aW5kb3cuZGlzcGF0Y2hFdmVudChuZXcgUG9wU3RhdGVFdmVudChcInBvcHN0YXRlXCIpKTtcbn1cblxuZnVuY3Rpb24gc2VnbWVudHMocGF0aDogc3RyaW5nKSB7XG4gIHJldHVybiBwYXRoLnNwbGl0KFwiL1wiKS5maWx0ZXIoQm9vbGVhbik7XG59XG5cbmV4cG9ydCBmdW5jdGlvbiBtYXRjaFBhdGgocGF0dGVybjogc3RyaW5nLCBwYXRobmFtZTogc3RyaW5nKTogUmVjb3JkPHN0cmluZywgc3RyaW5nPiB8IG51bGwge1xuICBpZiAocGF0dGVybiA9PT0gXCIqXCIpIHJldHVybiB7fTtcbiAgY29uc3QgcGF0dGVyblBhcnRzID0gc2VnbWVudHMocGF0dGVybik7XG4gIGNvbnN0IHBhdGhQYXJ0cyA9IHNlZ21lbnRzKHBhdGhuYW1lKTtcbiAgaWYgKHBhdHRlcm5QYXJ0cy5sZW5ndGggIT09IHBhdGhQYXJ0cy5sZW5ndGgpIHJldHVybiBudWxsO1xuICBjb25zdCBwYXJhbXM6IFJlY29yZDxzdHJpbmcsIHN0cmluZz4gPSB7fTtcbiAgZm9yIChsZXQgaSA9IDA7IGkgPCBwYXR0ZXJuUGFydHMubGVuZ3RoOyBpKyspIHtcbiAgICBjb25zdCBwYXJ0ID0gcGF0dGVyblBhcnRzW2ldO1xuICAgIGlmIChwYXJ0WzBdID09PSBcIjpcIikgcGFyYW1zW3BhcnQuc2xpY2UoMSldID0gcGF0aFBhcnRzW2ldO1xuICAgIGVsc2UgaWYgKHBhcnQgIT09IHBhdGhQYXJ0c1tpXSkgcmV0dXJuIG51bGw7XG4gIH1cbiAgcmV0dXJuIHBhcmFtcztcbn1cblxuLy8gU3RhbGxlZCBndWFyZHMgbWF5IG91dGxpdmUgdGhlIHJvdXRlci4gT25seSB0aGlzIGRldGFjaGVkIHZpc2l0IHNob3VsZFxuLy8gcmVtYWluIHJlYWNoYWJsZSBmcm9tIGEgZ3VhcmQncyBwcm9taXNlIGFmdGVyIGNhbmNlbGxhdGlvbi5cbmNsYXNzIFZpc2l0IHtcbiAgcHJpdmF0ZSByb3V0ZT86IFJvdXRlQ29uZmlnO1xuICBwcml2YXRlIHBhcmVudHM/OiByZWFkb25seSBHdWFyZFtdO1xuXG4gIGNvbnN0cnVjdG9yKHByaXZhdGUgcm91dGVyOiBSb3V0ZXIsIHByaXZhdGUgcm91dGVzOiBSb3V0ZUNvbmZpZ1tdKSB7fVxuXG4gIGNhbmNlbCgpIHtcbiAgICB0aGlzLnJvdXRlciA9IHRoaXMucm91dGVzID0gdGhpcy5yb3V0ZSA9IHRoaXMucGFyZW50cyA9IHVuZGVmaW5lZDtcbiAgfVxuXG4gIGFzeW5jIGZvbGxvdygpIHtcbiAgICBjb25zdCBjdXJyZW50ID0gKCkgPT4gISF0aGlzLnJvdXRlciAmJiAhdGhpcy5yb3V0ZXIuJGFib3J0Q29udHJvbGxlci5zaWduYWwuYWJvcnRlZDtcbiAgICB0cnkge1xuICAgICAgY29uc3QgcGF0aG5hbWUgPSB3aW5kb3cubG9jYXRpb24ucGF0aG5hbWU7XG4gICAgICBsZXQgcGFyYW1zOiBSZWNvcmQ8c3RyaW5nLCBzdHJpbmc+O1xuICAgICAgdGhpcy5yb3V0ZSA9IHRoaXMucm91dGVzLmZpbmQocm91dGUgPT4gKHBhcmFtcyA9IG1hdGNoUGF0aChyb3V0ZS5wYXRoLCBwYXRobmFtZSkpKTtcbiAgICAgIGlmICghdGhpcy5yb3V0ZSB8fCAhY3VycmVudCgpKSByZXR1cm47XG4gICAgICB0aGlzLnBhcmVudHMgPSB0aGlzLnJvdXRlLnBhcmVudEd1YXJkcztcbiAgICAgIGlmICghY3VycmVudCgpKSByZXR1cm47XG4gICAgICBmb3IgKGxldCBpID0gMDsgaSA8ICh0aGlzLnBhcmVudHM/Lmxlbmd0aCA/PyAwKTsgaSsrKSB7XG4gICAgICAgIC8vIEtlZXAgdGhlIGd1YXJkIGl0c2VsZiBvdXQgb2YgdGhlIHN1c3BlbmRlZCBmcmFtZSwgdG9vLlxuICAgICAgICBpZiAoIWF3YWl0IFJlZmxlY3QuYXBwbHkodGhpcy5wYXJlbnRzW2ldLCB1bmRlZmluZWQsIFtdKSB8fCAhY3VycmVudCgpKSByZXR1cm47XG4gICAgICB9XG4gICAgICBpZiAodGhpcy5yb3V0ZT8uZ3VhcmQgJiYgIWF3YWl0IHRoaXMucm91dGUuZ3VhcmQoKSkgcmV0dXJuO1xuICAgICAgaWYgKGN1cnJlbnQoKSAmJiB0aGlzLnJvdXRlci5yZWYpIHtcbiAgICAgICAgdGhpcy5yb3V0ZXIudHJhbnNwaWxlcj8ubW91bnRDb21wb25lbnQodGhpcy5yb3V0ZS5jb21wb25lbnQsIHRoaXMucm91dGVyLnJlZiBhcyBIVE1MRWxlbWVudCwgcGFyYW1zLCBjdXJyZW50KTtcbiAgICAgIH1cbiAgICB9IGNhdGNoIChlcnJvcikge1xuICAgICAgaWYgKGN1cnJlbnQoKSkgaGFuZGxlRXJyb3IoZXJyb3IsIFwicmVuZGVyXCIsIHRoaXMucm91dGVyKTtcbiAgICB9IGZpbmFsbHkgeyB0aGlzLmNhbmNlbCgpOyB9XG4gIH1cbn1cblxuZXhwb3J0IGNsYXNzIFJvdXRlciBleHRlbmRzIENvbXBvbmVudCB7XG4gIHByaXZhdGUgbmF2aWdhdGlvbj86IFZpc2l0O1xuICBwcml2YXRlIHJvdXRlczogUm91dGVDb25maWdbXSA9IFtdO1xuXG4gIHNldFJvdXRlcyhyb3V0ZXM6IFJvdXRlQ29uZmlnW10pOiB2b2lkIHtcbiAgICB0aGlzLnJvdXRlcyA9IHJvdXRlcztcbiAgfVxuXG4gIG9uTW91bnQoKTogdm9pZCB7XG4gICAgY29uc3QgeyBzaWduYWwgfSA9IHRoaXMuJGFib3J0Q29udHJvbGxlcjtcbiAgICBpZiAoc2lnbmFsLmFib3J0ZWQpIHJldHVybjtcbiAgICBjb25zdCBjYW5jZWwgPSAoKSA9PiB0aGlzLm5hdmlnYXRpb24/LmNhbmNlbCgpO1xuICAgIGNvbnN0IGdvID0gKCkgPT4ge1xuICAgICAgY2FuY2VsKCk7XG4gICAgICAvLyBDbGFpbSB0aGUgdmlzaXQgYmVmb3JlIGFueSByb3V0ZSBnZXR0ZXIgY2FuIHJlZGlyZWN0LlxuICAgICAgdGhpcy5uYXZpZ2F0aW9uID0gbmV3IFZpc2l0KHRoaXMsIHRoaXMucm91dGVzKTtcbiAgICAgIHZvaWQgdGhpcy5uYXZpZ2F0aW9uLmZvbGxvdygpO1xuICAgIH07XG4gICAgd2luZG93LmFkZEV2ZW50TGlzdGVuZXIoXCJwb3BzdGF0ZVwiLCBnbywgeyBzaWduYWw6IHNpZ25hbCB9KTtcbiAgICBzaWduYWwuYWRkRXZlbnRMaXN0ZW5lcihcImFib3J0XCIsIGNhbmNlbCwgeyBvbmNlOiB0cnVlIH0pO1xuICAgIGdvKCk7XG4gIH1cblxuICBvbkRlc3Ryb3koKSB7XG4gICAgdGhpcy5uYXZpZ2F0aW9uPy5jYW5jZWwoKTtcbiAgfVxufVxuIiwiaW1wb3J0IHsgdHJhY2tFZmZlY3QgfSBmcm9tIFwiLi9kb20tbGlmZWN5Y2xlXCI7XG5cbi8vIExpdGVyYWwga2V5IG1hdGNoaW5nIGFscmVhZHkgY292ZXJzIGFsaWFzZXMgc3VjaCBhcyBVcCBhbmQgRXNjLlxuY29uc3QgS0VZX01BUDogUmVjb3JkPHN0cmluZywgc3RyaW5nW10+ID0ge1xuICBlc2M6IFtcIkVzY2FwZVwiXSwgZXNjYXBlOiBbXCJFc2NcIl0sIHNwYWNlOiBbXCIgXCIsIFwiU3BhY2ViYXJcIl0sXG4gIHVwOiBbXCJBcnJvd1VwXCJdLCBkb3duOiBbXCJBcnJvd0Rvd25cIl0sIGxlZnQ6IFtcIkFycm93TGVmdFwiXSwgcmlnaHQ6IFtcIkFycm93UmlnaHRcIl0sXG4gIGRlbDogW1wiRGVsZXRlXCJdLCBkZWxldGU6IFtcIkRlbFwiXSwgaW5zOiBbXCJJbnNlcnRcIl0sXG4gIGRvdDogW1wiLlwiXSwgY29tbWE6IFtcIixcIl0sIHNsYXNoOiBbXCIvXCJdLCBiYWNrc2xhc2g6IFtcIlxcXFxcIl0sXG4gIHBsdXM6IFtcIitcIl0sIG1pbnVzOiBbXCItXCJdLCBlcXVhbDogW1wiPVwiXSxcbn07XG5cbmNvbnN0IGNvbnRyb2xzID0gW1wicHJldmVudFwiLCBcInN0b3BcIiwgXCJvbmNlXCIsIFwicGFzc2l2ZVwiLCBcImNhcHR1cmVcIiwgXCJjdHJsXCIsIFwic2hpZnRcIiwgXCJhbHRcIiwgXCJtZXRhXCJdO1xuXG5leHBvcnQgZnVuY3Rpb24gYmluZEV2ZW50KFxuICBlbGVtZW50OiBOb2RlLFxuICBkaXJlY3RpdmU6IHN0cmluZyxcbiAgc2lnbmFsOiBBYm9ydFNpZ25hbCB8IHVuZGVmaW5lZCxcbiAgZGlzcGF0Y2g6IChldmVudDogRXZlbnQpID0+IHZvaWRcbikge1xuICBjb25zdCBbbmFtZSwgLi4uZmxhZ3NdID0gZGlyZWN0aXZlLnNsaWNlKDQpLnNwbGl0KFwiLlwiKTtcbiAgY29uc3QgbW9kaWZpZXJzID0gZmxhZ3MubWFwKG0gPT4gbS50b0xvd2VyQ2FzZSgpKTtcbiAgY29uc3QgY2FwdHVyZSA9IG1vZGlmaWVycy5pbmNsdWRlcyhcImNhcHR1cmVcIik7XG4gIGNvbnN0IGtleXMgPSBtb2RpZmllcnMuZmlsdGVyKG0gPT4gIWNvbnRyb2xzLmluY2x1ZGVzKG0pKTtcbiAgY29uc3QgcmVtb3ZlID0gKCkgPT4gTm9kZS5wcm90b3R5cGUucmVtb3ZlRXZlbnRMaXN0ZW5lci5jYWxsKGVsZW1lbnQsIG5hbWUsIGxpc3RlbmVyLCBjYXB0dXJlKTtcblxuICBmdW5jdGlvbiBsaXN0ZW5lcihldmVudDogRXZlbnQgJiBQYXJ0aWFsPEtleWJvYXJkRXZlbnQ+KSB7XG4gICAgaWYgKGtleXMubGVuZ3RoICYmICFrZXlzLnNvbWUoa2V5ID0+XG4gICAgICBrZXkgPT09IGV2ZW50LmtleT8udG9Mb3dlckNhc2UoKSB8fCBLRVlfTUFQW2tleV0/LmluY2x1ZGVzPy4oZXZlbnQua2V5KVxuICAgICkpIHJldHVybjtcbiAgICBpZiAobW9kaWZpZXJzLmluY2x1ZGVzKFwiY3RybFwiKSAmJiAhZXZlbnQuY3RybEtleSkgcmV0dXJuO1xuICAgIGlmIChtb2RpZmllcnMuaW5jbHVkZXMoXCJzaGlmdFwiKSAmJiAhZXZlbnQuc2hpZnRLZXkpIHJldHVybjtcbiAgICBpZiAobW9kaWZpZXJzLmluY2x1ZGVzKFwiYWx0XCIpICYmICFldmVudC5hbHRLZXkpIHJldHVybjtcbiAgICBpZiAobW9kaWZpZXJzLmluY2x1ZGVzKFwibWV0YVwiKSAmJiAhZXZlbnQubWV0YUtleSkgcmV0dXJuO1xuXG4gICAgLy8gTmF0aXZlIG9uY2Ugd291bGQgY29uc3VtZSB0aGUgbGlzdGVuZXIgb24gdGhlIGZpcnN0IHVubWF0Y2hlZCBrZXkuXG4gICAgLy8gUmVtb3ZlIGJlZm9yZSBkaXNwYXRjaCBzbyBhIHN5bmNocm9ub3VzIG5lc3RlZCBldmVudCBjYW5ub3QgcmUtZW50ZXIuXG4gICAgaWYgKG1vZGlmaWVycy5pbmNsdWRlcyhcIm9uY2VcIikpIHJlbW92ZSgpO1xuICAgIGlmIChtb2RpZmllcnMuaW5jbHVkZXMoXCJwcmV2ZW50XCIpKSBldmVudC5wcmV2ZW50RGVmYXVsdCgpO1xuICAgIGlmIChtb2RpZmllcnMuaW5jbHVkZXMoXCJzdG9wXCIpKSBldmVudC5zdG9wUHJvcGFnYXRpb24oKTtcbiAgICBkaXNwYXRjaChldmVudCk7XG4gIH1cblxuICBlbGVtZW50LmFkZEV2ZW50TGlzdGVuZXIobmFtZSwgbGlzdGVuZXIsIHtcbiAgICBjYXB0dXJlOiBjYXB0dXJlLFxuICAgIHBhc3NpdmU6IG1vZGlmaWVycy5pbmNsdWRlcyhcInBhc3NpdmVcIiksXG4gICAgc2lnbmFsOiBzaWduYWwsXG4gIH0pO1xuICB0cmFja0VmZmVjdChlbGVtZW50LCByZW1vdmUpO1xufVxuIiwiaW1wb3J0IHR5cGUgeyBDb21wb25lbnQgfSBmcm9tIFwiLi9jb21wb25lbnRcIjtcbmltcG9ydCB7IHJ1blRhc2ssIGhhbmRsZUVycm9yIH0gZnJvbSBcIi4vZXJyb3ItaGFuZGxlclwiO1xuXG50eXBlIFRhc2sgPSAoKSA9PiB2b2lkO1xuXG50eXBlIFRhc2tzID0gTWFwPG9iamVjdCwgVGFzayB8IG51bGw+O1xuY29uc3QgcXVldWUgPSBuZXcgTWFwPENvbXBvbmVudCwgVGFza3M+KCk7XG5jb25zdCBuZXh0VGlja0NhbGxiYWNrczogVGFza1tdID0gW107XG5leHBvcnQgbGV0IHVwZGF0aW5nOiBDb21wb25lbnQgfCB1bmRlZmluZWQ7XG5sZXQgY3VycmVudFRhc2tzOiBUYXNrcyB8IHVuZGVmaW5lZDtcbmxldCBjb21taXRzOiBNYXA8b2JqZWN0LCBUYXNrPiB8IHVuZGVmaW5lZDtcbmxldCBpc1NjaGVkdWxlZCA9IGZhbHNlO1xuZXhwb3J0IGxldCBzeW5jTW91bnQ6IG9iamVjdCB8IG51bGwgPSBudWxsO1xuXG5mdW5jdGlvbiBmbHVzaCgpIHtcbiAgLy8gRGVsZXRlIGVhY2ggYnVja2V0IGJlZm9yZSBydW5uaW5nIGl0LiBBIGhvb2sgbWF5IGVucXVldWUgYW5vdGhlciB1cGRhdGVcbiAgLy8gZm9yIHRoaXMgY29tcG9uZW50LCB3aGljaCBtdXN0IGZpbmlzaCBiZWZvcmUgbmV4dFRpY2sgcmVzb2x2ZXMuXG4gIGNvbnN0IHBhc3NlcyA9IG5ldyBNYXA8Q29tcG9uZW50LCBudW1iZXI+KCk7XG4gIGZvciAoY29uc3QgW2luc3RhbmNlLCB0YXNrc10gb2YgcXVldWUpIHtcbiAgICBxdWV1ZS5kZWxldGUoaW5zdGFuY2UpO1xuICAgIGNvbnN0IGNvdW50ID0gKHBhc3Nlcy5nZXQoaW5zdGFuY2UpID8/IDApICsgMTtcbiAgICBwYXNzZXMuc2V0KGluc3RhbmNlLCBjb3VudCk7XG4gICAgaWYgKGNvdW50ID4gMTAwKSB7XG4gICAgICBpZiAoY291bnQgPT09IDEwMSkgaGFuZGxlRXJyb3IobmV3IEVycm9yKFwiUmVjdXJzaXZlIGNvbXBvbmVudCB1cGRhdGUgbGltaXQgZXhjZWVkZWRcIiksIFwicmVuZGVyXCIsIGluc3RhbmNlKTtcbiAgICAgIGNvbnRpbnVlO1xuICAgIH1cbiAgICB0cnkge1xuICAgICAgaWYgKGluc3RhbmNlLiRhYm9ydENvbnRyb2xsZXI/LnNpZ25hbC5hYm9ydGVkKSBjb250aW51ZTtcbiAgICAgIHVwZGF0aW5nID0gaW5zdGFuY2U7XG4gICAgICBjdXJyZW50VGFza3MgPSB0YXNrcztcbiAgICAgIHJ1blRhc2soaW5zdGFuY2UsIFwib25DaGFuZ2VzXCIpO1xuICAgICAgZm9yIChjb25zdCBbYmluZGluZywgdGFza10gb2YgdGFza3MpIHtcbiAgICAgICAgaWYgKGluc3RhbmNlLiRhYm9ydENvbnRyb2xsZXI/LnNpZ25hbC5hYm9ydGVkKSBicmVhaztcbiAgICAgICAgLy8gQSBudWxsIGVudHJ5IG1hcmtzIGEgY29uc3VtZWQgYmluZGluZy4gUmVwbGFjaW5nIGFuIGV4aXN0aW5nXG4gICAgICAgIC8vIE1hcCB2YWx1ZSBkb2VzIG5vdCBjaGFuZ2UgaXRlcmF0aW9uIG9yZGVyLlxuICAgICAgICB0YXNrcy5zZXQoYmluZGluZywgbnVsbCk7XG4gICAgICAgIHJ1blRhc2soaW5zdGFuY2UsIHRhc2spO1xuICAgICAgfVxuICAgICAgLy8gQSBwcm9wZXJ0eSBzZXR0ZXIgY2FuIHNjaGVkdWxlIGFub3RoZXIgcmVuZGVyLiBUaGUgY3VycmVudCB0YXNrXG4gICAgICAvLyBpdGVyYXRvciBpcyBleGhhdXN0ZWQsIHNvIHNlbmQgYW55IG5ldyB3b3JrIHRvIHRoZSBuZXh0IHBhc3MuXG4gICAgICB1cGRhdGluZyA9IHVuZGVmaW5lZDtcbiAgICAgIGlmIChjb21taXRzKSB7XG4gICAgICAgIGZvciAoY29uc3QgdGFzayBvZiBjb21taXRzLnZhbHVlcygpKSB7XG4gICAgICAgICAgaWYgKGluc3RhbmNlLiRhYm9ydENvbnRyb2xsZXI/LnNpZ25hbC5hYm9ydGVkKSBicmVhaztcbiAgICAgICAgICBydW5UYXNrKGluc3RhbmNlLCB0YXNrKTtcbiAgICAgICAgfVxuICAgICAgfVxuICAgICAgaWYgKCFpbnN0YW5jZS4kYWJvcnRDb250cm9sbGVyPy5zaWduYWwuYWJvcnRlZCkgcnVuVGFzayhpbnN0YW5jZSwgXCJvblJlbmRlclwiKTtcbiAgICB9IGNhdGNoIChlcnJvcikge1xuICAgICAgLy8gRXZlbiBhIHRocm93aW5nIGxpZmVjeWNsZSBwcm9wZXJ0eSBtdXN0IG5vdCBzdHJhbmQgdGhlIHJlc3Qgb2YgdGhlIHF1ZXVlLlxuICAgICAgaGFuZGxlRXJyb3IoZXJyb3IsIFwicmVuZGVyXCIsIGluc3RhbmNlKTtcbiAgICB9IGZpbmFsbHkge1xuICAgICAgY29tbWl0cyA9IHVuZGVmaW5lZDtcbiAgICAgIHVwZGF0aW5nID0gdW5kZWZpbmVkO1xuICAgICAgY3VycmVudFRhc2tzID0gdW5kZWZpbmVkO1xuICAgIH1cbiAgfVxuICBpc1NjaGVkdWxlZCA9IGZhbHNlO1xuXG4gIGZvciAoY29uc3QgY2Igb2YgbmV4dFRpY2tDYWxsYmFja3Muc3BsaWNlKDApKSBydW5UYXNrKHVuZGVmaW5lZCwgY2IpO1xufVxuXG5mdW5jdGlvbiBzY2hlZHVsZSgpIHtcbiAgaWYgKGlzU2NoZWR1bGVkKSByZXR1cm47XG4gIGlzU2NoZWR1bGVkID0gdHJ1ZTtcbiAgcXVldWVNaWNyb3Rhc2soZmx1c2gpO1xufVxuXG5leHBvcnQgZnVuY3Rpb24gcXVldWVVcGRhdGUoaW5zdGFuY2U6IENvbXBvbmVudCwgdGFzazogVGFzaywgYmluZGluZz86IG9iamVjdCkge1xuICAvLyBEaXJlY3QgdmlzaXRvciBjYWxscyBtYXkgaGF2ZSBubyBjb21wb25lbnQgdG8gc2NoZWR1bGUuXG4gIGlmIChzeW5jTW91bnQgfHwgIWluc3RhbmNlKSB7XG4gICAgdGFzaygpO1xuICAgIC8vIER1cmluZyBzeW5jIG1vdW50LCB3ZSBkb24ndCBjYWxsIG9uQ2hhbmdlcyBvciBvblJlbmRlciBoZXJlLlxuICAgIC8vIG9uUmVuZGVyIGlzIGNhbGxlZCBtYW51YWxseSBhdCB0aGUgZW5kIG9mIHRyYW5zcGlsZS9ib290c3RyYXAuXG4gICAgcmV0dXJuO1xuICB9XG5cbiAgLy8gTmV3IGJpbmRpbmdzIGNyZWF0ZWQgYnkgYSBzdHJ1Y3R1cmFsIGRpcmVjdGl2ZSBiZWxvbmcgdG8gaXRzIHJlbmRlci5cbiAgaWYgKGJpbmRpbmcgJiYgY3VycmVudFRhc2tzICYmIHVwZGF0aW5nID09PSBpbnN0YW5jZSAmJiBjdXJyZW50VGFza3MuZ2V0KGJpbmRpbmcpICE9PSBudWxsKSB7XG4gICAgY3VycmVudFRhc2tzLnNldChiaW5kaW5nLCB0YXNrKTtcbiAgICByZXR1cm47XG4gIH1cbiAgbGV0IHBlbmRpbmcgPSBxdWV1ZS5nZXQoaW5zdGFuY2UpO1xuICBpZiAoIXBlbmRpbmcpIHF1ZXVlLnNldChpbnN0YW5jZSwgcGVuZGluZyA9IG5ldyBNYXAoKSk7XG4gIHBlbmRpbmcuc2V0KGJpbmRpbmcgPz8ge30sIHRhc2spO1xuXG4gIHNjaGVkdWxlKCk7XG59XG5cbi8vIERPTSB3cml0ZXMgdGhhdCBkZXBlbmQgb24gdGhlIGZpbmFsIGNoaWxkIGxpc3QgKHN1Y2ggYXMgc2VsZWN0aW9uKVxuLy8gbXVzdCBmaW5pc2ggYmVmb3JlIG9uUmVuZGVyLCBldmVuIHdoZW4gb3B0aW9uIHVwZGF0ZXMgZW5xdWV1ZSBtb3JlIHdvcmsuXG5leHBvcnQgZnVuY3Rpb24gcXVldWVDb21taXQoaW5zdGFuY2U6IENvbXBvbmVudCwga2V5OiBvYmplY3QsIHRhc2s6IFRhc2spIHtcbiAgaWYgKHN5bmNNb3VudCkgdGFzaygpO1xuICBlbHNlIGlmICh1cGRhdGluZyA9PT0gaW5zdGFuY2UpIChjb21taXRzID8/PSBuZXcgTWFwKCkpLnNldChrZXksIHRhc2spO1xuICBlbHNlIHF1ZXVlVXBkYXRlKGluc3RhbmNlLCAoKSA9PiBxdWV1ZUNvbW1pdChpbnN0YW5jZSwga2V5LCB0YXNrKSwga2V5KTtcbn1cblxuZXhwb3J0IGZ1bmN0aW9uIGlzUGVuZGluZyhpbnN0YW5jZTogQ29tcG9uZW50LCBiaW5kaW5nOiBvYmplY3QpIHtcbiAgLy8gQ29uc3VsdCB0aGUgYWN0dWFsIHF1ZXVlcyBzbyBkcm9wcGVkIHdvcmsgY2Fubm90IGJsb2NrIGZ1dHVyZSByZW5kZXJzLlxuICByZXR1cm4gISEoY3VycmVudFRhc2tzPy5nZXQoYmluZGluZykgfHwgcXVldWUuZ2V0KGluc3RhbmNlKT8uaGFzKGJpbmRpbmcpKTtcbn1cblxuLy8gTmVzdGVkIGNvbXBvbmVudHMgc2hhcmUgdGhlIGluaXRpYWwgc3luY2hyb25vdXMgcmVuZGVyLiBBIG51bGwgbW91bnRcbi8vIHJlc3RvcmVzIG5vcm1hbCBzY2hlZHVsaW5nIGZvciBlZmZlY3RzIGNyZWF0ZWQgb3V0c2lkZSB0aGF0IHJlbmRlci5cbmV4cG9ydCBmdW5jdGlvbiBpbk1vdW50KGZuOiAoKSA9PiB2b2lkLCBtb3VudDogb2JqZWN0IHwgbnVsbCA9IHt9KSB7XG4gIGNvbnN0IHByZXYgPSBzeW5jTW91bnQ7XG4gIHN5bmNNb3VudCA9IG1vdW50O1xuICB0cnkgeyBmbigpOyB9IGZpbmFsbHkgeyBzeW5jTW91bnQgPSBwcmV2OyB9XG59XG5cbi8qKlxuICogUmV0dXJucyBhIHByb21pc2UgdGhhdCByZXNvbHZlcyBhZnRlciB0aGUgbmV4dCBmcmFtZXdvcmsgdXBkYXRlIGN5Y2xlLlxuICovXG5leHBvcnQgZnVuY3Rpb24gbmV4dFRpY2soKTogUHJvbWlzZTx2b2lkPjtcbmV4cG9ydCBmdW5jdGlvbiBuZXh0VGljayhjYjogVGFzayk6IHZvaWQ7XG5leHBvcnQgZnVuY3Rpb24gbmV4dFRpY2soY2I/OiBUYXNrKTogUHJvbWlzZTx2b2lkPiB8IHZvaWQge1xuICBpZiAoIWNiKSByZXR1cm4gbmV3IFByb21pc2U8dm9pZD4ocmVzb2x2ZSA9PiBuZXh0VGljayhyZXNvbHZlKSk7XG4gIG5leHRUaWNrQ2FsbGJhY2tzLnB1c2goY2IpO1xuICBzY2hlZHVsZSgpO1xufVxuIiwiaW1wb3J0IHR5cGUgeyBDb21wb25lbnQgfSBmcm9tIFwiLi9jb21wb25lbnRcIjtcbmltcG9ydCB7IHRyYWNrRWZmZWN0IH0gZnJvbSBcIi4vZG9tLWxpZmVjeWNsZVwiO1xuaW1wb3J0IHsgc3luY01vdW50LCBxdWV1ZUNvbW1pdCB9IGZyb20gXCIuL3NjaGVkdWxlclwiO1xuaW1wb3J0IHsgU2lnbmFsIH0gZnJvbSBcIi4vc2lnbmFsXCI7XG5cbmNvbnN0IHVwZGF0ZXMgPSBuZXcgV2Vha01hcDxOb2RlLCAoKSA9PiB2b2lkPigpO1xuXG5leHBvcnQgZnVuY3Rpb24gc3luY0NvbnRyb2woZWxlbWVudDogTm9kZSkge1xuICB1cGRhdGVzLmdldChlbGVtZW50KT8uKCk7XG59XG5cbmV4cG9ydCBmdW5jdGlvbiB3YXRjaENvbnRyb2woZWxlbWVudDogTm9kZSwgc3luYzogKCkgPT4gdm9pZCwgZmFsbGJhY2sgPSBmYWxzZSkge1xuICBpZiAoZmFsbGJhY2sgJiYgdXBkYXRlcy5oYXMoZWxlbWVudCkpIHJldHVybjtcbiAgdXBkYXRlcy5zZXQoZWxlbWVudCwgc3luYyk7XG4gIHRyYWNrRWZmZWN0KGVsZW1lbnQsICgpID0+IHVwZGF0ZXMuZGVsZXRlKGVsZW1lbnQpKTtcbn1cblxuLy8gTWFyayBzZWxlY3QgZGVzY2VuZGFudHMgb25jZS4gVW5yZWxhdGVkIHRleHQgYW5kIHN0cnVjdHVyYWwgdXBkYXRlc1xuLy8gc2hvdWxkIG5vdCB3YWxrIHRoZSBlbnRpcmUgRE9NIGFuY2VzdHJ5IGxvb2tpbmcgZm9yIGEgc2VsZWN0LlxuZXhwb3J0IGNvbnN0IHNlbGVjdGlvbiA9IG5ldyBXZWFrU2V0PE5vZGU+KCk7XG5cbi8vIFJlYXBwbHkgdGhlIG1vZGVsIG9uY2UgdGhlIG9wdGlvbiBsaXN0LCBsYWJlbHMgYW5kIHZhbHVlcyBoYXZlIHNldHRsZWQuXG4vLyBJbml0aWFsIG1vdW50aW5nIGFscmVhZHkgc2V0cyB0aGUgdmFsdWUgYWZ0ZXIgcmVuZGVyaW5nIGNoaWxkcmVuLlxuZXhwb3J0IGZ1bmN0aW9uIG9wdGlvbnNDaGFuZ2VkKHBhcmVudDogTm9kZSwgaW5zdGFuY2U6IENvbXBvbmVudCkge1xuICBpZiAoc3luY01vdW50IHx8ICFzZWxlY3Rpb24uaGFzKHBhcmVudCkgfHwgIWluc3RhbmNlKSByZXR1cm47XG4gIGNvbnN0IHNlbGVjdCA9IEVsZW1lbnQucHJvdG90eXBlLmNsb3Nlc3QuY2FsbChwYXJlbnQsIFwic2VsZWN0XCIpO1xuICBpZiAodXBkYXRlcy5oYXMoc2VsZWN0KSkgcXVldWVDb21taXQoaW5zdGFuY2UsIHNlbGVjdCwgKCkgPT4gc3luY0NvbnRyb2woc2VsZWN0KSk7XG59XG5cbmV4cG9ydCBmdW5jdGlvbiBjb250cm9sVmFsdWUoZWxlbWVudDogSFRNTElucHV0RWxlbWVudCB8IEhUTUxUZXh0QXJlYUVsZW1lbnQgfCBIVE1MU2VsZWN0RWxlbWVudCwgdmFsdWU6IHVua25vd24pIHtcbiAgaWYgKGVsZW1lbnQgaW5zdGFuY2VvZiBIVE1MU2VsZWN0RWxlbWVudCAmJiBlbGVtZW50Lm11bHRpcGxlICYmIEFycmF5LmlzQXJyYXkodmFsdWUpKSB7XG4gICAgY29uc3Qgc2VsZWN0ZWQgPSBuZXcgU2V0KHZhbHVlKTtcbiAgICBmb3IgKGNvbnN0IG9wdGlvbiBvZiBBcnJheS5mcm9tKGVsZW1lbnQub3B0aW9ucykpIG9wdGlvbi5zZWxlY3RlZCA9IHNlbGVjdGVkLmhhcyhvcHRpb24udmFsdWUpO1xuICB9IGVsc2Uge1xuICAgIGNvbnN0IG5leHQgPSBTdHJpbmcodmFsdWUgPz8gXCJcIik7XG4gICAgaWYgKChlbGVtZW50IGluc3RhbmNlb2YgSFRNTFNlbGVjdEVsZW1lbnQgfHwgZWxlbWVudC52YWx1ZSAhPT0gbmV4dCkgJiZcbiAgICAgICAgIShlbGVtZW50IGluc3RhbmNlb2YgSFRNTElucHV0RWxlbWVudCAmJiBlbGVtZW50LnR5cGUgPT09IFwiZmlsZVwiICYmIG5leHQpKSB7XG4gICAgICBlbGVtZW50LnZhbHVlID0gbmV4dDtcbiAgICB9XG4gIH1cbn1cblxuZXhwb3J0IGZ1bmN0aW9uIGJpbmRDb250cm9sKGVsZW1lbnQ6IE5vZGUsIHJlYWQ6ICgpID0+IHVua25vd24sIG9ic2VydmU6IChmbjogKCkgPT4gdm9pZCkgPT4gKCkgPT4gdm9pZCkge1xuICBjb25zdCBpbnB1dCA9IGVsZW1lbnQgaW5zdGFuY2VvZiBIVE1MSW5wdXRFbGVtZW50O1xuICBjb25zdCBzZWxlY3QgPSBlbGVtZW50IGluc3RhbmNlb2YgSFRNTFNlbGVjdEVsZW1lbnQ7XG4gIGlmICgoIWlucHV0ICYmICFzZWxlY3QgJiYgIShlbGVtZW50IGluc3RhbmNlb2YgSFRNTFRleHRBcmVhRWxlbWVudCkpIHx8IChpbnB1dCAmJiBlbGVtZW50LnR5cGUgPT09IFwiZmlsZVwiKSkge1xuICAgIHRocm93IG5ldyBFcnJvcihcIkBiaW5kIHJlcXVpcmVzIGEgbm9uLWZpbGUgaW5wdXQsIHRleHRhcmVhIG9yIHNlbGVjdFwiKTtcbiAgfVxuICBsZXQgdGFyZ2V0OiBTaWduYWw8YW55PjtcbiAgbGV0IGNvbXBvc2luZyA9IGZhbHNlO1xuICBsZXQgaW5pdGlhbDogU2lnbmFsPHVua25vd24+IHwgdW5kZWZpbmVkO1xuICBjb25zdCBzeW5jID0gKHZhbHVlOiB1bmtub3duKSA9PiB7XG4gICAgaWYgKGlucHV0ICYmIGVsZW1lbnQudHlwZSA9PT0gXCJjaGVja2JveFwiKSBlbGVtZW50LmNoZWNrZWQgPSAhIXZhbHVlO1xuICAgIGVsc2UgaWYgKGlucHV0ICYmIGVsZW1lbnQudHlwZSA9PT0gXCJyYWRpb1wiKSBlbGVtZW50LmNoZWNrZWQgPSBlbGVtZW50LnZhbHVlID09PSBTdHJpbmcodmFsdWUpO1xuICAgIGVsc2UgaWYgKCFjb21wb3NpbmcpIGNvbnRyb2xWYWx1ZShlbGVtZW50LCBzZWxlY3QgJiYgZWxlbWVudC5tdWx0aXBsZSAmJiAhQXJyYXkuaXNBcnJheSh2YWx1ZSkgPyBbXSA6IHZhbHVlKTtcbiAgfTtcbiAgY29uc3Qgc3RvcCA9IG9ic2VydmUoKCkgPT4ge1xuICAgIC8vIEEgZmFpbGVkIGV4cHJlc3Npb24gbXVzdCBub3QgbGVhdmUgYSBzdGFsZSBvciBub24tc2lnbmFsIHdyaXRlIHRhcmdldC5cbiAgICB0YXJnZXQgPSB1bmRlZmluZWQ7XG4gICAgY29uc3QgbmV4dCA9IHJlYWQoKTtcbiAgICBpZiAoIShuZXh0IGluc3RhbmNlb2YgU2lnbmFsKSB8fCAhbmV4dC53cml0YWJsZSkge1xuICAgICAgdGhyb3cgbmV3IEVycm9yKFwiQGJpbmQgZXhwZWN0cyBhIHdyaXRhYmxlIHNpZ25hbC4gVXNlIEBiaW5kPVxcXCJuYW1lXFxcIiBpbnN0ZWFkIG9mIG5hbWUudmFsdWVcIik7XG4gICAgfVxuICAgIHRhcmdldCA9IG5leHQ7XG4gICAgc3luYyh0YXJnZXQudmFsdWUpO1xuICB9KTtcbiAgdHJhY2tFZmZlY3QoZWxlbWVudCwgc3RvcCk7XG4gIGlmIChzZWxlY3QgfHwgKGlucHV0ICYmIGVsZW1lbnQudHlwZSA9PT0gXCJyYWRpb1wiKSkge1xuICAgIHdhdGNoQ29udHJvbChlbGVtZW50LCAoKSA9PiB7IGlmICh0YXJnZXQpIHN5bmModGFyZ2V0LnBlZWsoKSk7IH0pO1xuICB9XG4gIGNvbnN0IHVwZGF0ZSA9IChldmVudDogRXZlbnQpID0+IHtcbiAgICBpZiAoZXZlbnQudHlwZSA9PT0gXCJjb21wb3NpdGlvbnN0YXJ0XCIpIHtcbiAgICAgIGNvbXBvc2luZyA9IHRydWU7XG4gICAgICBpbml0aWFsID0gdGFyZ2V0O1xuICAgIH1cbiAgICBpZiAoZXZlbnQudHlwZSA9PT0gXCJjb21wb3NpdGlvbmVuZFwiKSB7XG4gICAgICBjb21wb3NpbmcgPSBmYWxzZTtcbiAgICAgIGNvbnN0IGNoYW5nZWQgPSBpbml0aWFsICE9PSB0YXJnZXQ7XG4gICAgICBpbml0aWFsID0gdW5kZWZpbmVkO1xuICAgICAgaWYgKGNoYW5nZWQgJiYgdGFyZ2V0KSByZXR1cm4gc3luYyh0YXJnZXQucGVlaygpKTtcbiAgICB9XG4gICAgaWYgKCF0YXJnZXQgfHwgY29tcG9zaW5nIHx8IChldmVudCBhcyBJbnB1dEV2ZW50KS5pc0NvbXBvc2luZykgcmV0dXJuO1xuICAgIGlmIChpbnB1dCAmJiBlbGVtZW50LnR5cGUgPT09IFwicmFkaW9cIiAmJiAhZWxlbWVudC5jaGVja2VkKSByZXR1cm47XG4gICAgaWYgKGlucHV0ICYmIGVsZW1lbnQudHlwZSA9PT0gXCJjaGVja2JveFwiKSB0YXJnZXQudmFsdWUgPSBlbGVtZW50LmNoZWNrZWQ7XG4gICAgZWxzZSBpZiAoaW5wdXQgJiYgW1wibnVtYmVyXCIsIFwicmFuZ2VcIl0uaW5jbHVkZXMoZWxlbWVudC50eXBlKSkgdGFyZ2V0LnZhbHVlID0gZWxlbWVudC52YWx1ZSA9PT0gXCJcIiA/IG51bGwgOiBOdW1iZXIoZWxlbWVudC52YWx1ZSk7XG4gICAgZWxzZSBpZiAoc2VsZWN0ICYmIGVsZW1lbnQubXVsdGlwbGUpIHRhcmdldC52YWx1ZSA9IEFycmF5LmZyb20oZWxlbWVudC5zZWxlY3RlZE9wdGlvbnMsIG9wdGlvbiA9PiBvcHRpb24udmFsdWUpO1xuICAgIGVsc2UgdGFyZ2V0LnZhbHVlID0gZWxlbWVudC52YWx1ZTtcbiAgfTtcbiAgY29uc3QgZXZlbnRzID0gc2VsZWN0IHx8IChpbnB1dCAmJiBbXCJjaGVja2JveFwiLCBcInJhZGlvXCJdLmluY2x1ZGVzKGVsZW1lbnQudHlwZSkpXG4gICAgPyBbXCJjaGFuZ2VcIl0gOiBbXCJpbnB1dFwiLCBcImNvbXBvc2l0aW9uc3RhcnRcIiwgXCJjb21wb3NpdGlvbmVuZFwiXTtcbiAgZm9yIChjb25zdCBuYW1lIG9mIGV2ZW50cykge1xuICAgIGVsZW1lbnQuYWRkRXZlbnRMaXN0ZW5lcihuYW1lLCB1cGRhdGUpO1xuICAgIHRyYWNrRWZmZWN0KGVsZW1lbnQsICgpID0+IGVsZW1lbnQucmVtb3ZlRXZlbnRMaXN0ZW5lcihuYW1lLCB1cGRhdGUpKTtcbiAgfVxufVxuIiwiaW1wb3J0IHR5cGUgeyBDb21wb25lbnQgfSBmcm9tIFwiLi9jb21wb25lbnRcIjtcbmltcG9ydCB7IG9wdGlvbnNDaGFuZ2VkLCBjb250cm9sVmFsdWUsIHdhdGNoQ29udHJvbCwgc3luY0NvbnRyb2wgfSBmcm9tIFwiLi9jb250cm9sc1wiO1xuXG4vLyBBIHdyaXRlciBiZWxvbmdzIHRvIG9uZSBtb3VudGVkIGF0dHJpYnV0ZS4gS2VlcCB0aGUgb3JpZ2luYWwgbWFya3VwXG4vLyBzZXBhcmF0ZSBmcm9tIHRoZSBwcmV2aW91cyBkeW5hbWljIG91dHB1dCBzbyB1cGRhdGVzIGNhbm5vdCBhY2N1bXVsYXRlLlxuZXhwb3J0IGZ1bmN0aW9uIGF0dHJpYnV0ZVdyaXRlcihlbGVtZW50OiBIVE1MRWxlbWVudCwgbmFtZTogc3RyaW5nLCBvd25lcjogQ29tcG9uZW50KSB7XG4gIGNvbnN0IHsgZ2V0QXR0cmlidXRlLCBzZXRBdHRyaWJ1dGUsIHJlbW92ZUF0dHJpYnV0ZSB9ID0gRWxlbWVudC5wcm90b3R5cGU7XG4gIGNvbnN0IGJhc2VzID0gbmFtZSA9PT0gXCJhdHRyXCIgPyBuZXcgTWFwPHN0cmluZywgc3RyaW5nIHwgbnVsbD4oKSA6IHVuZGVmaW5lZDtcbiAgY29uc3Qgc3R5bGUgPSBuYW1lID09PSBcInN0eWxlXCIgPyBnZXRBdHRyaWJ1dGUuY2FsbChlbGVtZW50LCBuYW1lKSA6IG51bGw7XG4gIGxldCBzZWxlY3RlZDogdW5rbm93bjtcbiAgaWYgKChuYW1lID09PSBcInZhbHVlXCIgfHwgYmFzZXMpICYmIGVsZW1lbnQgaW5zdGFuY2VvZiBIVE1MU2VsZWN0RWxlbWVudCkge1xuICAgIHdhdGNoQ29udHJvbChlbGVtZW50LCAoKSA9PiB7XG4gICAgICBpZiAoIWJhc2VzIHx8IGJhc2VzLmhhcyhcInZhbHVlXCIpKSBjb250cm9sVmFsdWUoZWxlbWVudCwgc2VsZWN0ZWQpO1xuICAgIH0sICEhYmFzZXMpO1xuICB9XG5cbiAgZnVuY3Rpb24gd3JpdGUoa2V5OiBzdHJpbmcsIHZhbHVlOiB1bmtub3duLCBiYXNlPzogc3RyaW5nIHwgbnVsbCkge1xuICAgIGlmIChrZXkuc3RhcnRzV2l0aChcImFyaWEtXCIpICYmIHZhbHVlID09PSBmYWxzZSkgdmFsdWUgPSBcImZhbHNlXCI7XG4gICAgY29uc3QgYWJzZW50ID0gdmFsdWUgPT0gbnVsbCB8fCB2YWx1ZSA9PT0gZmFsc2U7XG4gICAgaWYgKGtleSA9PT0gXCJzdHlsZVwiKSB7XG4gICAgICBpZiAoYWJzZW50KSB2YWx1ZSA9IGJhc2U7XG4gICAgICBlbHNlIGlmICh0eXBlb2YgdmFsdWUgPT09IFwib2JqZWN0XCIpIHtcbiAgICAgICAgaWYgKGJhc2UgPT0gbnVsbCkgcmVtb3ZlQXR0cmlidXRlLmNhbGwoZWxlbWVudCwga2V5KTtcbiAgICAgICAgZWxzZSBzZXRBdHRyaWJ1dGUuY2FsbChlbGVtZW50LCBrZXksIGJhc2UpO1xuICAgICAgICBmb3IgKGNvbnN0IFtwcm9wZXJ0eSwgY3NzXSBvZiBPYmplY3QuZW50cmllcyh2YWx1ZSkpIHtcbiAgICAgICAgICBpZiAoY3NzID09IG51bGwgfHwgY3NzID09PSBmYWxzZSkgY29udGludWU7XG4gICAgICAgICAgY29uc3QgcHJvcCA9IHByb3BlcnR5LnN0YXJ0c1dpdGgoXCItLVwiKSA/IHByb3BlcnR5IDogcHJvcGVydHkucmVwbGFjZSgvW0EtWl0vZywgYyA9PiBcIi1cIiArIGMudG9Mb3dlckNhc2UoKSk7XG4gICAgICAgICAgZWxlbWVudC5zdHlsZS5zZXRQcm9wZXJ0eShwcm9wLCBTdHJpbmcoY3NzKSk7XG4gICAgICAgIH1cbiAgICAgICAgcmV0dXJuO1xuICAgICAgfSBlbHNlIGlmIChiYXNlKSB2YWx1ZSA9IGJhc2UgKyBcIjsgXCIgKyB2YWx1ZTtcbiAgICB9IGVsc2UgaWYgKGtleSA9PT0gXCJjbGFzc1wiICYmIGJhc2UpIHtcbiAgICAgIHZhbHVlID0gYWJzZW50IHx8ICF2YWx1ZSA/IGJhc2UgOiBiYXNlICsgXCIgXCIgKyB2YWx1ZTtcbiAgICB9XG5cbiAgICBpZiAoa2V5ID09PSBcImNoZWNrZWRcIiAmJiBlbGVtZW50IGluc3RhbmNlb2YgSFRNTElucHV0RWxlbWVudCkgZWxlbWVudC5jaGVja2VkID0gIWFic2VudDtcbiAgICBpZiAoa2V5ID09PSBcInZhbHVlXCIgJiYgKGVsZW1lbnQgaW5zdGFuY2VvZiBIVE1MSW5wdXRFbGVtZW50IHx8XG4gICAgICAgIGVsZW1lbnQgaW5zdGFuY2VvZiBIVE1MVGV4dEFyZWFFbGVtZW50IHx8IGVsZW1lbnQgaW5zdGFuY2VvZiBIVE1MU2VsZWN0RWxlbWVudCkpIHtcbiAgICAgIHNlbGVjdGVkID0gYWJzZW50ID8gXCJcIiA6IHZhbHVlO1xuICAgICAgY29udHJvbFZhbHVlKGVsZW1lbnQsIHNlbGVjdGVkKTtcbiAgICB9XG4gICAgY29uc3QgdGV4dCA9IHZhbHVlID09IG51bGwgfHwgdmFsdWUgPT09IGZhbHNlID8gbnVsbCA6IFN0cmluZyh2YWx1ZSk7XG4gICAgaWYgKGdldEF0dHJpYnV0ZS5jYWxsKGVsZW1lbnQsIGtleSkgIT09IHRleHQpIHtcbiAgICAgIGlmICh0ZXh0ID09IG51bGwpIHJlbW92ZUF0dHJpYnV0ZS5jYWxsKGVsZW1lbnQsIGtleSk7XG4gICAgICBlbHNlIHNldEF0dHJpYnV0ZS5jYWxsKGVsZW1lbnQsIGtleSwgdGV4dCk7XG4gICAgfVxuICAgIGlmIChrZXkgPT09IFwidmFsdWVcIikge1xuICAgICAgaWYgKGVsZW1lbnQgaW5zdGFuY2VvZiBIVE1MT3B0aW9uRWxlbWVudCkgb3B0aW9uc0NoYW5nZWQoZWxlbWVudCwgb3duZXIpO1xuICAgICAgZWxzZSBpZiAoZWxlbWVudCBpbnN0YW5jZW9mIEhUTUxJbnB1dEVsZW1lbnQpIHN5bmNDb250cm9sKGVsZW1lbnQpO1xuICAgIH1cbiAgfVxuXG4gIHJldHVybiAodmFsdWU6IHVua25vd24pID0+IHtcbiAgICBpZiAoIWJhc2VzKSByZXR1cm4gd3JpdGUobmFtZSwgdmFsdWUsIHN0eWxlKTtcbiAgICBjb25zdCBhdHRycyA9IHZhbHVlICYmIHR5cGVvZiB2YWx1ZSA9PT0gXCJvYmplY3RcIiA/IHZhbHVlIDoge307XG4gICAgZm9yIChjb25zdCBba2V5LCBiYXNlXSBvZiBiYXNlcykge1xuICAgICAgaWYgKCFPYmplY3QucHJvdG90eXBlLmhhc093blByb3BlcnR5LmNhbGwoYXR0cnMsIGtleSkpIHtcbiAgICAgICAgd3JpdGUoa2V5LCBiYXNlKTtcbiAgICAgICAgYmFzZXMuZGVsZXRlKGtleSk7XG4gICAgICAgIGlmIChrZXkgPT09IFwidmFsdWVcIiAmJiBiYXNlID09IG51bGwpIHtcbiAgICAgICAgICBpZiAoZWxlbWVudCBpbnN0YW5jZW9mIEhUTUxUZXh0QXJlYUVsZW1lbnQpIGVsZW1lbnQudmFsdWUgPSBlbGVtZW50LmRlZmF1bHRWYWx1ZTtcbiAgICAgICAgICBpZiAoZWxlbWVudCBpbnN0YW5jZW9mIEhUTUxTZWxlY3RFbGVtZW50KSB7XG4gICAgICAgICAgICBlbGVtZW50LnNlbGVjdGVkSW5kZXggPSAtMTtcbiAgICAgICAgICAgIGZvciAoY29uc3Qgb3B0aW9uIG9mIEFycmF5LmZyb20oZWxlbWVudC5vcHRpb25zKSkge1xuICAgICAgICAgICAgICBpZiAob3B0aW9uLmRlZmF1bHRTZWxlY3RlZCB8fCAoIWVsZW1lbnQubXVsdGlwbGUgJiYgZWxlbWVudC5zaXplIDw9IDEgJiZcbiAgICAgICAgICAgICAgICAgIGVsZW1lbnQuc2VsZWN0ZWRJbmRleCA8IDAgJiYgIW9wdGlvbi5kaXNhYmxlZCAmJiAhb3B0aW9uLmNsb3Nlc3QoXCJvcHRncm91cFtkaXNhYmxlZF1cIikpKSB7XG4gICAgICAgICAgICAgICAgb3B0aW9uLnNlbGVjdGVkID0gdHJ1ZTtcbiAgICAgICAgICAgICAgfVxuICAgICAgICAgICAgfVxuICAgICAgICAgIH1cbiAgICAgICAgfVxuICAgICAgfVxuICAgIH1cbiAgICBmb3IgKGNvbnN0IFtrZXksIG5leHRdIG9mIE9iamVjdC5lbnRyaWVzKGF0dHJzKSkge1xuICAgICAgaWYgKC9eb24vaS50ZXN0KGtleSkpIGNvbnRpbnVlO1xuICAgICAgaWYgKCFiYXNlcy5oYXMoa2V5KSkgYmFzZXMuc2V0KGtleSwgZ2V0QXR0cmlidXRlLmNhbGwoZWxlbWVudCwga2V5KSk7XG4gICAgICB3cml0ZShrZXksIG5leHQsIGJhc2VzLmdldChrZXkpKTtcbiAgICB9XG4gIH07XG59XG4iLCJpbXBvcnQgeyB0eXBlIEJvdW5kTm9kZSwgZGVzdHJveUluc3RhbmNlLCBkZXN0cm95Tm9kZSwgcmVtb3ZlTm9kZSwgdHJhY2tFZmZlY3QgfSBmcm9tIFwiLi9kb20tbGlmZWN5Y2xlXCI7XG5pbXBvcnQgeyBoYW5kbGVFcnJvciB9IGZyb20gXCIuL2Vycm9yLWhhbmRsZXJcIjtcbmltcG9ydCB0eXBlIHsgUmV1c2VPd25lciB9IGZyb20gXCIuL2tleWVkXCI7XG5pbXBvcnQgdHlwZSB7IFNjb3BlIH0gZnJvbSBcIi4vc2NvcGVcIjtcbmltcG9ydCB7IG5leHRUaWNrIH0gZnJvbSBcIi4vc2NoZWR1bGVyXCI7XG5pbXBvcnQgdHlwZSB7IFRyYW5zcGlsZXIgfSBmcm9tIFwiLi90cmFuc3BpbGVyXCI7XG5pbXBvcnQgdHlwZSB7IENvbXBvbmVudCwgQ29tcG9uZW50Q2xhc3MsIENvbXBvbmVudFJlZ2lzdHJ5IH0gZnJvbSBcIi4vY29tcG9uZW50XCI7XG5pbXBvcnQgeyBUZW1wbGF0ZVBhcnNlciB9IGZyb20gXCIuL3RlbXBsYXRlLXBhcnNlclwiO1xuXG5leHBvcnQgZnVuY3Rpb24gcGFyc2VDb21wb25lbnQoY2xzOiBDb21wb25lbnRDbGFzcykge1xuICByZXR1cm4gbmV3IFRlbXBsYXRlUGFyc2VyKCkucGFyc2UoKGNscyBhcyB0eXBlb2YgQ29tcG9uZW50KS50ZW1wbGF0ZSA/PyBcIlwiKTtcbn1cblxudHlwZSBFbnRyeSA9IENvbXBvbmVudFJlZ2lzdHJ5W3N0cmluZ107XG50eXBlIEZpbmlzaCA9IChjbHM6IENvbXBvbmVudENsYXNzIHwgdW5kZWZpbmVkLCBmYWlsdXJlOiB1bmtub3duLCBzaWxlbnQ6IGJvb2xlYW4pID0+IHZvaWQ7XG5jb25zdCBwZW5kaW5nID0gbmV3IFdlYWtNYXA8RW50cnksIEF0dGVtcHQ+KCk7XG5cbi8vIEEgaGFuZGxlciBjYW4gcmV3cml0ZSB0aGUgc2FtZSBsaXN0IGFmdGVyIGV2ZXJ5IHJlamVjdGlvbi4gQ291bnQgYXR0ZW1wdHNcbi8vIHJhdGhlciB0aGFuIGhvc3RzLCBpc29sYXRpbmcgZGlmZmVyZW50IGFwcHMgYW5kIGRpZmZlcmVudCBpbXBvcnRzLiBTdG9wXG4vLyBmZWVkaW5nIGEgbG9vcCBmb3IgdGhpcyB0dXJuIGJ1dCBrZWVwIGVhY2ggcm93IGVsaWdpYmxlIGZvciBhIGxhdGVyIHJldHJ5LlxuY29uc3QgZmFpbHVyZXMgPSBuZXcgV2Vha01hcDxFbnRyeSwgV2Vha01hcDxvYmplY3QsIFNldDxBdHRlbXB0Pj4+KCk7XG5mdW5jdGlvbiByZXBlYXRlZChlbnRyeTogRW50cnksIG93bmVyOiBvYmplY3QsIGF0dGVtcHQ6IEF0dGVtcHQpIHtcbiAgbGV0IGFwcHMgPSBmYWlsdXJlcy5nZXQoZW50cnkpO1xuICBpZiAoIWFwcHMpIHtcbiAgICBmYWlsdXJlcy5zZXQoZW50cnksIGFwcHMgPSBuZXcgV2Vha01hcCgpKTtcbiAgICBzZXRUaW1lb3V0KCgpID0+IGZhaWx1cmVzLmRlbGV0ZShlbnRyeSkpO1xuICB9XG4gIGxldCBhdHRlbXB0cyA9IGFwcHMuZ2V0KG93bmVyKTtcbiAgaWYgKCFhdHRlbXB0cykgYXBwcy5zZXQob3duZXIsIGF0dGVtcHRzID0gbmV3IFNldCgpKTtcbiAgcmV0dXJuIGF0dGVtcHRzLmFkZChhdHRlbXB0KS5zaXplID4gMTAwO1xufVxuXG4vLyBBIHBlbmRpbmcgaW1wb3J0IGJlbG9uZ3MgdG8gdGhlIHJlZ2lzdHJ5IGVudHJ5LiBEZXRhY2hlZCBob3N0cyB1bnN1YnNjcmliZVxuLy8gaW1tZWRpYXRlbHksIGV2ZW4gd2hlbiB0aGUgbG9hZGVyIG5ldmVyIHNldHRsZXMuXG5jbGFzcyBBdHRlbXB0IGV4dGVuZHMgTWFwPEZpbmlzaCwgVHJhbnNwaWxlcj4ge1xuICAvLyBPbmx5IGxpdmUgcmVnaXN0cnkgZW50cmllcyBvciBob3N0cyBrZWVwIHRoZSBzdWJzY3JpYmVyIG1hcCByZWFjaGFibGUuXG4gIC8vIEtlZXAgdGhlIHN1c3BlbmRlZCBmcmFtZSBzZXBhcmF0ZSBmcm9tIHRoZSBob3N0IGFuZCBpdHMgcmVuZGVyIGNsb3N1cmUuXG4gIHN0YXRpYyBhc3luYyBsb2FkKGVudHJ5OiBFbnRyeSkge1xuICAgIGxldCBjbHM6IENvbXBvbmVudENsYXNzLCBmYWlsdXJlOiB1bmtub3duO1xuICAgIC8vIFRoZSBwdWJsaWMgcmVnaXN0cnkgY2FuIGRyb3AgaXRzIGxhc3QgcmVmZXJlbmNlIHdoaWxlIHRoZSBpbXBvcnQgaXMgcGVuZGluZy5cbiAgICBjb25zdCByZWYgPSB0eXBlb2YgV2Vha1JlZiAhPT0gXCJ1bmRlZmluZWRcIiAmJiBuZXcgV2Vha1JlZihlbnRyeSk7XG4gICAgdHJ5IHtcbiAgICAgIGNvbnN0IHJlcXVlc3QgPSAoZW50cnkuY29tcG9uZW50IGFzICgpID0+IFByb21pc2U8Q29tcG9uZW50Q2xhc3M+KSgpO1xuICAgICAgaWYgKHJlZikgZW50cnkgPSB1bmRlZmluZWQ7XG4gICAgICBjb25zdCBsb2FkZWQgPSBhd2FpdCByZXF1ZXN0O1xuICAgICAgaWYgKHJlZikgZW50cnkgPSByZWYuZGVyZWYoKTtcbiAgICAgIGlmICghZW50cnkpIHJldHVybjtcbiAgICAgIGVudHJ5Lm5vZGVzID0gcGFyc2VDb21wb25lbnQobG9hZGVkKTtcbiAgICAgIGVudHJ5LmNvbXBvbmVudCA9IGxvYWRlZDtcbiAgICAgIGRlbGV0ZSBlbnRyeS5sYXp5O1xuICAgICAgY2xzID0gbG9hZGVkO1xuICAgIH0gY2F0Y2ggKGVycm9yKSB7XG4gICAgICBpZiAocmVmKSBlbnRyeSA9IHJlZi5kZXJlZigpO1xuICAgICAgaWYgKCFlbnRyeSkgcmV0dXJuO1xuICAgICAgLy8gQSBzeW5jaHJvbm91cyB0aHJvdyBtdXN0IHN0aWxsIGxldCB0aGUgcGFyZW50IGZpbmlzaCBtb3VudGluZyBmaXJzdC5cbiAgICAgIGF3YWl0IHVuZGVmaW5lZDtcbiAgICAgIGZhaWx1cmUgPSBlcnJvcjtcbiAgICB9XG4gICAgLy8gQSBoYW5kbGVyIGNhbiBub3cgc3RhcnQgYSBuZXcgYXR0ZW1wdCB3aXRoIGEgZnJlc2ggc2V0IG9mIGhvc3RzLlxuICAgIGNvbnN0IGhvc3RzID0gcGVuZGluZy5nZXQoZW50cnkpO1xuICAgIHBlbmRpbmcuZGVsZXRlKGVudHJ5KTtcbiAgICBmb3IgKGNvbnN0IFtmaW5pc2gsIG93bmVyXSBvZiBob3N0cykgZmluaXNoKGNscywgZmFpbHVyZSwgIWNscyAmJiByZXBlYXRlZChlbnRyeSwgb3duZXIsIGhvc3RzKSk7XG4gICAgaG9zdHMuY2xlYXIoKTtcbiAgfVxufVxuXG4vLyBBIGZhbGxiYWNrIGFuZCBpdHMgcmVwbGFjZW1lbnQgc2hhcmUgb25lIGhvc3QsIGJ1dCBvbmx5IHRoZSByZXNvbHZlZFxuLy8gY29tcG9uZW50IGNhbiBpbnZhbGlkYXRlIHRoZSBvd25pbmcgcm93IG9uIGEgZmFpbGVkIG1vdW50LlxuZXhwb3J0IGZ1bmN0aW9uIG1vdW50TGF6eShcbiAgb3duZXI6IFRyYW5zcGlsZXIsIGVsZW1lbnQ6IEhUTUxFbGVtZW50ICYgQm91bmROb2RlLCBlbnRyeTogRW50cnksIHNjb3BlOiBTY29wZSxcbiAgYnJhbmNoOiBSZXVzZU93bmVyIHwgdW5kZWZpbmVkLFxuICByZW5kZXI6IChjbHM6IENvbXBvbmVudENsYXNzLCBmYWxsYmFjazogYm9vbGVhbiwgYXR0YWNoZWQ6ICgpID0+IGJvb2xlYW4pID0+IHZvaWRcbikge1xuICBjb25zdCBhdHRhY2hlZCA9ICgpID0+IHtcbiAgICBpZiAoZWxlbWVudC4ka2FzcGVyRWZmZWN0cyAhPT0gbnVsbCAmJiBlbGVtZW50LnBhcmVudE5vZGUpIHJldHVybiB0cnVlO1xuICAgIGRlc3Ryb3lOb2RlKGVsZW1lbnQpO1xuICAgIHJldHVybiBmYWxzZTtcbiAgfTtcbiAgaWYgKGVudHJ5LmZhbGxiYWNrKSByZW5kZXIoZW50cnkuZmFsbGJhY2ssIHRydWUsIGF0dGFjaGVkKTtcbiAgaWYgKCFhdHRhY2hlZCgpKSByZXR1cm47XG5cbiAgLy8gQSBxdWV1ZWQgc3RydWN0dXJhbCB1cGRhdGUgY2FuIHJldGlyZSB0aGlzIGhvc3Qgb3IgcmVwbGFjZSBpdHMgYXJndW1lbnRzLlxuICBjb25zdCBmaW5pc2g6IEZpbmlzaCA9IChjbHMsIGVycm9yLCBzaWxlbnQpID0+IHtcbiAgICBpZiAoIWF0dGFjaGVkKCkpIHJldHVybjtcbiAgICBjb25zdCBibG9ja2VyID0gYnJhbmNoPy5ib3VuZGFyeS5ibG9ja2VyO1xuICAgIGlmIChibG9ja2VyKSB7XG4gICAgICAvLyBKb2luIGEgcmV0cnkgYWxyZWFkeSBxdWV1ZWQgYnkgYW5vdGhlciBob3N0LiBPbmNlIHRoZSBsb29wIGxpbWl0XG4gICAgICAvLyB0cmlwcywgd2FpdCBmb3IgdGhhdCB1cGRhdGUgdG8gZmluaXNoIGJlZm9yZSBhbGxvd2luZyBhIG5ldyByZXRyeS5cbiAgICAgIGlmICghY2xzICYmICFzaWxlbnQpIGJyYW5jaC5mYWlsZWQgPSB0cnVlO1xuICAgICAgaWYgKCFibG9ja2VyLmRpc3Bvc2VkKSBuZXh0VGljaygoKSA9PiBmaW5pc2goY2xzLCBlcnJvciwgc2lsZW50KSk7XG4gICAgICByZXR1cm47XG4gICAgfVxuICAgIGlmIChjbHMpIHtcbiAgICAgIHRyeSB7XG4gICAgICAgIGRlc3Ryb3lJbnN0YW5jZShlbGVtZW50KTtcbiAgICAgICAgb3duZXIuZGVzdHJveShlbGVtZW50KTtcbiAgICAgICAgZWxlbWVudC5yZXBsYWNlQ2hpbGRyZW4oKTtcbiAgICAgICAgaWYgKCFhdHRhY2hlZCgpKSByZXR1cm47XG4gICAgICAgIHJlbmRlcihjbHMsIGZhbHNlLCBhdHRhY2hlZCk7XG4gICAgICAgIGF0dGFjaGVkKCk7XG4gICAgICAgIHJldHVybjtcbiAgICAgIH0gY2F0Y2ggKGNhdXNlKSB7XG4gICAgICAgIHJlbW92ZU5vZGUoZWxlbWVudCk7XG4gICAgICAgIGVycm9yID0gY2F1c2U7XG4gICAgICB9XG4gICAgfVxuICAgIGlmIChicmFuY2gpIGJyYW5jaC5mYWlsZWQgPSB0cnVlO1xuICAgIGlmICghc2lsZW50KSBoYW5kbGVFcnJvcihlcnJvciwgXCJyZW5kZXJcIiwgc2NvcGUuZ2V0KFwiJGluc3RhbmNlXCIpKTtcbiAgfTtcbiAgY29uc3QgY3VycmVudCA9IHBlbmRpbmcuZ2V0KGVudHJ5KTtcbiAgY29uc3QgaG9zdHMgPSBjdXJyZW50ID8/IG5ldyBBdHRlbXB0KCk7XG4gIGhvc3RzLnNldChmaW5pc2gsIG93bmVyKTtcbiAgaWYgKCFjdXJyZW50KSB7XG4gICAgcGVuZGluZy5zZXQoZW50cnksIGhvc3RzKTtcbiAgICB2b2lkIEF0dGVtcHQubG9hZChlbnRyeSk7XG4gIH1cbiAgdHJhY2tFZmZlY3QoZWxlbWVudCwgaG9zdHMuZGVsZXRlLmJpbmQoaG9zdHMsIGZpbmlzaCkpO1xufVxuIiwiaW1wb3J0IHR5cGUgeyBDb21wb25lbnQgfSBmcm9tIFwiLi9jb21wb25lbnRcIjtcbmltcG9ydCB7IHN5bmNNb3VudCwgaXNQZW5kaW5nIH0gZnJvbSBcIi4vc2NoZWR1bGVyXCI7XG5pbXBvcnQgeyBpc1F1ZXVlZCB9IGZyb20gXCIuL3NpZ25hbFwiO1xuaW1wb3J0IHsgZGV0YWNoLCBkZXN0cm95Tm9kZSwgdHJhY2tFZmZlY3QsIHR5cGUgQmluZGluZywgdHlwZSBCb3VuZE5vZGUgfSBmcm9tIFwiLi9kb20tbGlmZWN5Y2xlXCI7XG5cbi8vIFN0cnVjdHVyYWwgZGlyZWN0aXZlcyByZW5kZXIgaW50byBhIHJhbmdlIGJldHdlZW4gY29tbWVudHMsIHdoaWxlXG4vLyBvcmRpbmFyeSBjaGlsZHJlbiByZW5kZXIgaW50byBhIERPTSBub2RlLlxuZXhwb3J0IHR5cGUgUmVuZGVyUGFyZW50ID0gTm9kZSB8IEJvdW5kYXJ5O1xuXG4vLyBOYW1lZCBjb250cm9scyBjYW4gc2hhZG93IGFwcGVuZENoaWxkIGFuZCBpbnNlcnRCZWZvcmUgb24gYSBmb3JtLlxuZXhwb3J0IGZ1bmN0aW9uIGFwcGVuZChwYXJlbnQ6IFJlbmRlclBhcmVudCwgbm9kZTogTm9kZSkge1xuICBpZiAocGFyZW50IGluc3RhbmNlb2YgQm91bmRhcnkpIHtcbiAgICBjb25zdCB0YXJnZXQgPSBwYXJlbnQucGFyZW50O1xuICAgIGlmICh0YXJnZXQpIE5vZGUucHJvdG90eXBlLmluc2VydEJlZm9yZS5jYWxsKHRhcmdldCwgbm9kZSwgcGFyZW50LmVuZCk7XG4gIH0gZWxzZSBpZiAocGFyZW50KSBOb2RlLnByb3RvdHlwZS5hcHBlbmRDaGlsZC5jYWxsKHBhcmVudCwgbm9kZSk7XG59XG5cbmV4cG9ydCBjbGFzcyBCb3VuZGFyeSB7XG4gIHJlYWRvbmx5IHN0YXJ0OiBDb21tZW50ICYgQm91bmROb2RlO1xuICBwcml2YXRlIHJlZnJlc2g/OiAoKSA9PiB2b2lkO1xuICBwcml2YXRlIGNsZWFyaW5nID0gZmFsc2U7XG4gIHJlYWRvbmx5IGVuZDogQ29tbWVudDtcblxuICBnZXQgZGlzcG9zZWQoKSB7IHJldHVybiB0aGlzLnN0YXJ0LiRrYXNwZXJFZmZlY3RzID09PSBudWxsOyB9XG5cbiAgLy8gQSBjaGlsZCBtb3VudCBjYW4gdGVhciBkb3duIHRoZSBlbnRpcmUgcmFuZ2UgYmVmb3JlIHNldHVwIHJldHVybnMuXG4gIC8vIFVzZSB0aGUgbWFya2VyJ3Mgbm9ybWFsIGJpbmRpbmcgbGlzdCBmb3IgYm90aCByZWZyZXNoIGFuZCBkaXNwb3NhbC5cbiAgdHJhY2soc3RvcDogQmluZGluZykge1xuICAgIGlmICh0aGlzLmRpc3Bvc2VkKSByZXR1cm4gc3RvcCgpO1xuICAgIHRoaXMuc3RhcnQuJGthc3BlckVuZCA9IHRoaXMuZW5kO1xuICAgIHRoaXMucmVmcmVzaCA9IHN0b3AucnVuO1xuICAgIHRyYWNrRWZmZWN0KHRoaXMuc3RhcnQsIHN0b3ApO1xuICB9XG5cbiAgLy8gQSBzdHJ1Y3R1cmFsIHVwZGF0ZSBtYXkgc3RpbGwgYmUgaW4gdGhlIHNpZ25hbCBxdWV1ZSAoaW5jbHVkaW5nIGFuXG4gIC8vIGVhcmxpZXIgd3JpdGUgaW4gdGhlIHNhbWUgYmF0Y2gpIG9yIHdhaXRpbmcgZm9yIGl0cyBET00gY29tbWl0LlxuICBnZXQgYmxvY2tlcigpOiBCb3VuZGFyeSB8IHVuZGVmaW5lZCB7XG4gICAgLy8gQ2hpbGQgbW91bnQgaG9va3MgbmVlZCBhIGNvbXBsZXRlIGZpcnN0IHJlbmRlciwgZXZlbiBpZiBhbiBvdXRlclxuICAgIC8vIHVwZGF0ZSBpcyBhbHJlYWR5IHdhaXRpbmcgdG8gcmVwbGFjZSBpdC5cbiAgICBpZiAodGhpcy5kaXNwb3NlZCB8fCB0aGlzLmNsZWFyaW5nKSByZXR1cm4gdGhpcztcbiAgICBpZiAoc3luY01vdW50KSByZXR1cm47XG4gICAgaWYgKGlzUGVuZGluZyh0aGlzLm93bmVyLCB0aGlzKSB8fCBpc1F1ZXVlZCh0aGlzLnJlZnJlc2gpKSByZXR1cm4gdGhpcztcbiAgICByZXR1cm4gdGhpcy5vdXRlcj8uYmxvY2tlcjtcbiAgfVxuXG4gIGNvbnN0cnVjdG9yKHBhcmVudDogUmVuZGVyUGFyZW50LCBsYWJlbDogc3RyaW5nID0gXCJib3VuZGFyeVwiLCByZWFkb25seSBvdXRlcj86IEJvdW5kYXJ5LCByZWFkb25seSBvd25lcj86IENvbXBvbmVudCkge1xuICAgIHRoaXMuc3RhcnQgPSBkb2N1bWVudC5jcmVhdGVDb21tZW50KGAke2xhYmVsfS1zdGFydGApO1xuICAgIHRoaXMuZW5kID0gZG9jdW1lbnQuY3JlYXRlQ29tbWVudChgJHtsYWJlbH0tZW5kYCk7XG4gICAgYXBwZW5kKHBhcmVudCwgdGhpcy5zdGFydCk7XG4gICAgYXBwZW5kKHBhcmVudCwgdGhpcy5lbmQpO1xuICB9XG5cbiAgLy8gSG9va3MgbWF5IHdyaXRlIHNpZ25hbHMgcmVhZCBieSB0aGUgc3VidHJlZSBiZWluZyByZW1vdmVkLiBLZXllZFxuICAvLyByb3dzIHRoYXQgc3Vydml2ZSB3aWxsIGJlIHJlZnJlc2hlZCBhZnRlciB0aGUgcmVtb3ZhbCBwYXNzLlxuICByZW1vdmluZyhyZW1vdmU6ICgpID0+IHZvaWQpIHtcbiAgICB0aGlzLmNsZWFyaW5nID0gdHJ1ZTtcbiAgICB0cnkgeyByZW1vdmUoKTsgfSBmaW5hbGx5IHsgdGhpcy5jbGVhcmluZyA9IGZhbHNlOyB9XG4gIH1cblxuICBwdWJsaWMgY2xlYXIoKTogdm9pZCB7XG4gICAgdGhpcy5yZW1vdmluZygoKSA9PiB7XG4gICAgICAvLyBBIGRpc2Nvbm5lY3RlZENhbGxiYWNrIGNhbiByZWluc2VydCBpdHNlbGYgYmVmb3JlIHRoZSBzYW1lIG1hcmtlci5cbiAgICAgIGNvbnN0IG5vZGVzID0gdGhpcy5ub2RlcygpO1xuICAgICAgY29uc3QgcGFyZW50ID0gdGhpcy5wYXJlbnQ7XG4gICAgICBmb3IgKGNvbnN0IGNoaWxkIG9mIG5vZGVzKSBkZXN0cm95Tm9kZShjaGlsZCk7XG4gICAgICBmb3IgKGNvbnN0IGNoaWxkIG9mIG5vZGVzKSBpZiAoY2hpbGQucGFyZW50Tm9kZSA9PT0gcGFyZW50KSBkZXRhY2goY2hpbGQpO1xuICAgIH0pO1xuICB9XG5cbiAgcHVibGljIG5vZGVzKCk6IE5vZGVbXSB7XG4gICAgY29uc3QgcmVzdWx0OiBOb2RlW10gPSBbXTtcbiAgICBsZXQgY3VycmVudCA9IHRoaXMuc3RhcnQubmV4dFNpYmxpbmc7XG4gICAgd2hpbGUgKGN1cnJlbnQgJiYgY3VycmVudCAhPT0gdGhpcy5lbmQpIHtcbiAgICAgIHJlc3VsdC5wdXNoKGN1cnJlbnQpO1xuICAgICAgY3VycmVudCA9IGN1cnJlbnQubmV4dFNpYmxpbmc7XG4gICAgfVxuICAgIHJldHVybiByZXN1bHQ7XG4gIH1cblxuICBwdWJsaWMgZ2V0IHBhcmVudCgpOiBOb2RlIHwgbnVsbCB7XG4gICAgcmV0dXJuIHRoaXMuc3RhcnQucGFyZW50Tm9kZTtcbiAgfVxufVxuIiwiaW1wb3J0IHsgc3luY01vdW50IH0gZnJvbSBcIi4vc2NoZWR1bGVyXCI7XG5pbXBvcnQgeyBCb3VuZGFyeSB9IGZyb20gXCIuL2JvdW5kYXJ5XCI7XG5pbXBvcnQgeyByZW1vdmVOb2RlLCByZWZyZXNoTm9kZSwgcmVmcmVzaENoaWxkcmVuIH0gZnJvbSBcIi4vZG9tLWxpZmVjeWNsZVwiO1xuaW1wb3J0IHR5cGUgeyBTY29wZSB9IGZyb20gXCIuL3Njb3BlXCI7XG5cbi8vIFRoZSBuZWFyZXN0IHJldXNhYmxlIHJvdyBvciBjb25kaXRpb25hbCBvd25zIHJldHJpZXMgb2YgbGF6eSBkZXNjZW5kYW50cy5cbmV4cG9ydCB0eXBlIFJldXNlT3duZXIgPSB7IGJvdW5kYXJ5OiBCb3VuZGFyeTsgZmFpbGVkPzogYm9vbGVhbiB9O1xuZXhwb3J0IHR5cGUgUm93ID0gUmV1c2VPd25lciAmIHsgc2NvcGU6IFNjb3BlOyBjb250ZW50OiBOb2RlIHwgQm91bmRhcnkgfTtcblxuLy8gTmF0aXZlIG1vdmVzIHByZXNlcnZlIGxpdmUgaW5wdXQgZm9jdXMgYW5kIGlmcmFtZSBzdGF0ZSBvbiByZW9yZGVyLlxuZnVuY3Rpb24gbW92ZShwYXJlbnQ6IE5vZGUsIG5vZGU6IE5vZGUsIGJlZm9yZTogTm9kZSkge1xuICBpZiAobm9kZS5wYXJlbnROb2RlID09PSBwYXJlbnQgJiYgXCJtb3ZlQmVmb3JlXCIgaW4gcGFyZW50ICYmIHR5cGVvZiBwYXJlbnQubW92ZUJlZm9yZSA9PT0gXCJmdW5jdGlvblwiKSB7XG4gICAgcGFyZW50Lm1vdmVCZWZvcmUobm9kZSwgYmVmb3JlKTtcbiAgfSBlbHNlIE5vZGUucHJvdG90eXBlLmluc2VydEJlZm9yZS5jYWxsKHBhcmVudCwgbm9kZSwgYmVmb3JlKTtcbn1cblxuZnVuY3Rpb24gcmVtb3ZlKGNvbnRlbnQ6IFJvd1tcImNvbnRlbnRcIl0pIHtcbiAgaWYgKGNvbnRlbnQgaW5zdGFuY2VvZiBCb3VuZGFyeSkge1xuICAgIGNvbnRlbnQuY2xlYXIoKTtcbiAgICBjb250ZW50LnN0YXJ0LnJlbW92ZSgpO1xuICAgIGNvbnRlbnQuZW5kLnJlbW92ZSgpO1xuICB9IGVsc2UgcmVtb3ZlTm9kZShjb250ZW50KTtcbn1cblxuLy8gQSBub3JtYWwgcm93IG93bnMgb25lIG5vZGUuIFdyYXBwZXJsZXNzIHJvd3Mgb3duIGEgcmFuZ2UsIGluY2x1ZGluZyBhbnlcbi8vIG1hcmtlcnMgYWRkZWQgYnkgbmVzdGVkIHN0cnVjdHVyYWwgZGlyZWN0aXZlcyBhZnRlciB0aGUgaW5pdGlhbCByZW5kZXIuXG5leHBvcnQgZnVuY3Rpb24gcmVjb25jaWxlKFxuICBib3VuZGFyeTogQm91bmRhcnksXG4gIG1vdW50ZWQ6IE1hcDx1bmtub3duLCBSb3c+LFxuICBwZW5kaW5nOiBNYXA8dW5rbm93biwgU2NvcGU+LFxuICBncm91cGVkOiBib29sZWFuLFxuICByZW5kZXI6IChzY29wZTogU2NvcGUsIHBhcmVudDogQm91bmRhcnksIHJvdzogUm93KSA9PiBOb2RlXG4pIHtcbiAgYm91bmRhcnkucmVtb3ZpbmcoKCkgPT4ge1xuICAgIGZvciAoY29uc3QgW2tleSwgcm93XSBvZiBtb3VudGVkKSB7XG4gICAgICBpZiAoYm91bmRhcnkuZGlzcG9zZWQpIHJldHVybjtcbiAgICAgIC8vIEEgcmVqZWN0ZWQgbGF6eSBtb3VudCBjYW4gcmVtb3ZlIGEgaG9zdCBiZXR3ZWVuIGxpc3QgdXBkYXRlcy5cbiAgICAgIGlmIChyb3cuZmFpbGVkIHx8ICFwZW5kaW5nLmhhcyhrZXkpIHx8ICghKHJvdy5jb250ZW50IGluc3RhbmNlb2YgQm91bmRhcnkpICYmICFyb3cuY29udGVudC5wYXJlbnROb2RlKSkge1xuICAgICAgICBtb3VudGVkLmRlbGV0ZShrZXkpO1xuICAgICAgICByZW1vdmUocm93LmNvbnRlbnQpO1xuICAgICAgfVxuICAgIH1cbiAgfSk7XG5cbiAgbGV0IGZhaWx1cmU6IHsgZXJyb3I6IHVua25vd24gfSB8IHVuZGVmaW5lZDtcbiAgbGV0IGN1cnNvcjogTm9kZSA9IGJvdW5kYXJ5LnN0YXJ0O1xuICBmb3IgKGNvbnN0IFtrZXksIHNjb3BlXSBvZiBwZW5kaW5nKSB7XG4gICAgaWYgKGJvdW5kYXJ5LmRpc3Bvc2VkKSByZXR1cm47XG4gICAgbGV0IHJvdyA9IG1vdW50ZWQuZ2V0KGtleSk7XG4gICAgaWYgKHJvdykge1xuICAgICAgT2JqZWN0LmFzc2lnbihyb3cuc2NvcGUudmFsdWVzLCBzY29wZS52YWx1ZXMpO1xuICAgICAgY29uc3QgY29udGVudCA9IHJvdy5jb250ZW50O1xuICAgICAgaWYgKGNvbnRlbnQgaW5zdGFuY2VvZiBCb3VuZGFyeSkgcmVmcmVzaENoaWxkcmVuKGNvbnRlbnQuc3RhcnQubmV4dFNpYmxpbmcsIGNvbnRlbnQuZW5kKTtcbiAgICAgIGVsc2UgcmVmcmVzaE5vZGUoY29udGVudCk7XG4gICAgfSBlbHNlIHtcbiAgICAgIGNvbnN0IGdyb3VwID0gZ3JvdXBlZCAmJiBuZXcgQm91bmRhcnkoYm91bmRhcnksIFwicm93XCIpO1xuICAgICAgdHJ5IHtcbiAgICAgICAgY29uc3QgdGFyZ2V0ID0gZ3JvdXAgfHwgYm91bmRhcnk7XG4gICAgICAgIHJvdyA9IHsgc2NvcGU6IHNjb3BlLCBjb250ZW50OiB0YXJnZXQsIGJvdW5kYXJ5OiBib3VuZGFyeSB9O1xuICAgICAgICBjb25zdCBub2RlID0gcmVuZGVyKHNjb3BlLCB0YXJnZXQsIHJvdyk7XG4gICAgICAgIGlmICghZ3JvdXApIHJvdy5jb250ZW50ID0gbm9kZTtcbiAgICAgICAgbW91bnRlZC5zZXQoa2V5LCByb3cpO1xuICAgICAgfSBjYXRjaCAoZXJyb3IpIHtcbiAgICAgICAgaWYgKGdyb3VwKSByZW1vdmUoZ3JvdXApO1xuICAgICAgICBpZiAoc3luY01vdW50KSB0aHJvdyBlcnJvcjtcbiAgICAgICAgLy8gQSBmYWlsZWQgcmV0cnkgbXVzdCBub3Qgc3RyYW5kIGxhdGVyIHJvd3Mgd2l0aCBzdGFsZSBzY29wZXMuXG4gICAgICAgIGZhaWx1cmUgPz89IHsgZXJyb3I6IGVycm9yIH07XG4gICAgICAgIGNvbnRpbnVlO1xuICAgICAgfVxuICAgIH1cbiAgICBpZiAoYm91bmRhcnkuZGlzcG9zZWQpIHJldHVybjtcblxuICAgIGNvbnN0IGNvbnRlbnQgPSByb3cuY29udGVudDtcbiAgICBjb25zdCBiZWZvcmUgPSBjdXJzb3IubmV4dFNpYmxpbmc7XG4gICAgaWYgKGNvbnRlbnQgaW5zdGFuY2VvZiBCb3VuZGFyeSkge1xuICAgICAgaWYgKGJlZm9yZSAhPT0gY29udGVudC5zdGFydCkge1xuICAgICAgICBmb3IgKGNvbnN0IG5vZGUgb2YgW2NvbnRlbnQuc3RhcnQsIC4uLmNvbnRlbnQubm9kZXMoKSwgY29udGVudC5lbmRdKSB7XG4gICAgICAgICAgaWYgKGJvdW5kYXJ5LmRpc3Bvc2VkKSByZXR1cm47XG4gICAgICAgICAgbW92ZShib3VuZGFyeS5wYXJlbnQsIG5vZGUsIGJlZm9yZSk7XG4gICAgICAgIH1cbiAgICAgIH1cbiAgICAgIGN1cnNvciA9IGNvbnRlbnQuZW5kO1xuICAgIH0gZWxzZSB7XG4gICAgICBpZiAoYmVmb3JlICE9PSBjb250ZW50KSBtb3ZlKGJvdW5kYXJ5LnBhcmVudCwgY29udGVudCwgYmVmb3JlKTtcbiAgICAgIGN1cnNvciA9IGNvbnRlbnQ7XG4gICAgfVxuICB9XG4gIGlmIChmYWlsdXJlKSB0aHJvdyBmYWlsdXJlLmVycm9yO1xufVxuIiwiaW1wb3J0IHR5cGUgeyBBdHRyaWJ1dGUsIEVsZW1lbnQsIEtOb2RlIH0gZnJvbSBcIi4vdHlwZXMvbm9kZXNcIjtcblxuY2xhc3MgQmluZGluZ3Mge1xuICBwcml2YXRlIHNvdXJjZTogQXR0cmlidXRlW107XG4gIHByaXZhdGUgbmFtZXM6IHN0cmluZ1tdO1xuXG4gIGNvbnN0cnVjdG9yKHByaXZhdGUgdGFnOiBzdHJpbmcsIGF0dHJpYnV0ZXM6IEF0dHJpYnV0ZVtdKSB7XG4gICAgdGhpcy5zb3VyY2UgPSBhdHRyaWJ1dGVzLnNsaWNlKCk7XG4gICAgdGhpcy5uYW1lcyA9IGF0dHJpYnV0ZXMubWFwKGF0dHIgPT4gYXR0ci5uYW1lKTtcbiAgfVxuXG4gIC8vIFRlbXBsYXRlUGFyc2VyIGV4cG9zZXMgbXV0YWJsZSBub2Rlcy4gVmFsdWVzIGNhbiBjaGFuZ2UgaW4gcGxhY2UsIGJ1dFxuICAvLyBjaGFuZ2luZyBhIGRpcmVjdGl2ZSBuYW1lIG9yIHJlcGxhY2luZyBhbiBhdHRyaWJ1dGUgbmVlZHMgYSBuZXcgcGxhbi5cbiAgbWF0Y2hlcyhub2RlOiBFbGVtZW50KSB7XG4gICAgaWYgKG5vZGUubmFtZSAhPT0gdGhpcy50YWcgfHwgdGhpcy5zb3VyY2UubGVuZ3RoICE9PSBub2RlLmF0dHJpYnV0ZXMubGVuZ3RoKSByZXR1cm4gZmFsc2U7XG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCB0aGlzLnNvdXJjZS5sZW5ndGg7IGkrKykge1xuICAgICAgaWYgKHRoaXMuc291cmNlW2ldICE9PSBub2RlLmF0dHJpYnV0ZXNbaV0gfHwgdGhpcy5uYW1lc1tpXSAhPT0gdGhpcy5zb3VyY2VbaV0ubmFtZSkgcmV0dXJuIGZhbHNlO1xuICAgIH1cbiAgICByZXR1cm4gdHJ1ZTtcbiAgfVxuXG4gIHBsYWluOiBBdHRyaWJ1dGVbXSA9IFtdO1xuICBzaG9ydGhhbmQ6IEF0dHJpYnV0ZVtdID0gW107XG4gIGV2ZW50czogQXR0cmlidXRlW10gPSBbXTtcbiAgYXJnczogQXR0cmlidXRlW10gPSBbXTtcbiAgZGlyZWN0aXZlczogUmVjb3JkPHN0cmluZywgQXR0cmlidXRlPiA9IE9iamVjdC5jcmVhdGUobnVsbCk7XG59XG5cbmNvbnN0IGVtcHR5ID0gbmV3IEJpbmRpbmdzKFwiXCIsIFtdKTtcbmNvbnN0IGNhY2hlID0gbmV3IFdlYWtNYXA8RWxlbWVudCwgQmluZGluZ3M+KCk7XG5jb25zdCByZXNlcnZlZCA9IG5ldyBTZXQoW1wiQGlmXCIsIFwiQGVsc2VpZlwiLCBcIkBlbHNlXCIsIFwiQGVhY2hcIiwgXCJAbGV0XCIsIFwiQGtleVwiLCBcIkByZWZcIiwgXCJAYmluZFwiLCBcIkBzbG90XCJdKTtcblxuLy8gVGVtcGxhdGUgbm9kZXMgYXJlIHNoYXJlZCBhY3Jvc3Mgcm93cyBhbmQgaW5zdGFuY2VzLiBPbmx5IGNsYXNzaWZ5IHN5bnRheFxuLy8gaGVyZS4gU2NvcGVzLCBleHByZXNzaW9uIHJlc3VsdHMgYW5kIGRpc3Bvc2VycyBiZWxvbmcgdG8gaW5kaXZpZHVhbCBtb3VudHMuXG5leHBvcnQgZnVuY3Rpb24gYmluZGluZ3Mobm9kZTogRWxlbWVudCkge1xuICBpZiAoIW5vZGUuYXR0cmlidXRlcy5sZW5ndGgpIHJldHVybiBlbXB0eTtcbiAgbGV0IHJlc3VsdCA9IGNhY2hlLmdldChub2RlKTtcbiAgaWYgKHJlc3VsdD8ubWF0Y2hlcyhub2RlKSkgcmV0dXJuIHJlc3VsdDtcbiAgcmVzdWx0ID0gbmV3IEJpbmRpbmdzKG5vZGUubmFtZSwgbm9kZS5hdHRyaWJ1dGVzIGFzIEF0dHJpYnV0ZVtdKTtcbiAgZm9yIChjb25zdCBhdHRyIG9mIG5vZGUuYXR0cmlidXRlcyBhcyBBdHRyaWJ1dGVbXSkge1xuICAgIGNvbnN0IG5hbWUgPSBhdHRyLm5hbWU7XG4gICAgaWYgKCFuYW1lLnN0YXJ0c1dpdGgoXCJAXCIpKSByZXN1bHQucGxhaW4ucHVzaChhdHRyKTtcbiAgICBlbHNlIGlmIChuYW1lLnN0YXJ0c1dpdGgoXCJAb246XCIpKSByZXN1bHQuZXZlbnRzLnB1c2goYXR0cik7XG4gICAgZWxzZSBpZiAobmFtZS5zdGFydHNXaXRoKFwiQDpcIikpIHJlc3VsdC5hcmdzLnB1c2goYXR0cik7XG4gICAgZWxzZSBpZiAocmVzZXJ2ZWQuaGFzKG5hbWUpIHx8IChub2RlLm5hbWUgPT09IFwic2xvdFwiICYmIG5hbWUgPT09IFwiQG5hbWVcIikpIHtcbiAgICAgIHJlc3VsdC5kaXJlY3RpdmVzW25hbWVdID8/PSBhdHRyO1xuICAgIH0gZWxzZSByZXN1bHQuc2hvcnRoYW5kLnB1c2goYXR0cik7XG4gIH1cbiAgY2FjaGUuc2V0KG5vZGUsIHJlc3VsdCk7XG4gIHJldHVybiByZXN1bHQ7XG59XG5cbmV4cG9ydCBmdW5jdGlvbiBjYXB0dXJlU2xvdHMoY2hpbGRyZW46IEtOb2RlW10pIHtcbiAgY29uc3Qgc2xvdHM6IFJlY29yZDxzdHJpbmcsIEtOb2RlW10+ID0gT2JqZWN0LmNyZWF0ZShudWxsKTtcbiAgc2xvdHMuZGVmYXVsdCA9IFtdO1xuICBmb3IgKGNvbnN0IGNoaWxkIG9mIGNoaWxkcmVuKSB7XG4gICAgY29uc3QgYXR0ciA9IGNoaWxkLnR5cGUgPT09IFwiZWxlbWVudFwiICYmIGJpbmRpbmdzKGNoaWxkIGFzIEVsZW1lbnQpLmRpcmVjdGl2ZXNbXCJAc2xvdFwiXTtcbiAgICBjb25zdCBuYW1lID0gYXR0ciA/IGF0dHIudmFsdWUgOiBcImRlZmF1bHRcIjtcbiAgICAoc2xvdHNbbmFtZV0gPz89IFtdKS5wdXNoKGNoaWxkKTtcbiAgfVxuICByZXR1cm4gc2xvdHM7XG59XG4iLCJpbXBvcnQgeyBhYm9ydE93bmVyIH0gZnJvbSBcIi4vYWJvcnRcIjtcbmltcG9ydCB7IGJpbmRpbmdFcnJvciwgZWxlbWVudEVycm9yIH0gZnJvbSBcIi4vZGlhZ25vc3RpY3NcIjtcbmltcG9ydCB7IHR5cGUgQm91bmROb2RlLCB0cmFja0VmZmVjdCwgcmVmcmVzaENoaWxkcmVuLCBkZXN0cm95SW5zdGFuY2UsIGRlc3Ryb3lOb2RlLCByZW1vdmVOb2RlIH0gZnJvbSBcIi4vZG9tLWxpZmVjeWNsZVwiO1xuaW1wb3J0IHsgYmluZGluZ0ZhaWxlZCwga2V5ZWRBcmdzLCB0eXBlIENvbXBvbmVudCwgdHlwZSBDb21wb25lbnRDbGFzcywgdHlwZSBDb21wb25lbnRSZWdpc3RyeSB9IGZyb20gXCIuL2NvbXBvbmVudFwiO1xuaW1wb3J0IHsgVGVtcGxhdGVJbnRlcnByZXRlciB9IGZyb20gXCIuL2ludGVycHJldGVyXCI7XG5pbXBvcnQgeyBSb3V0ZXIsIFJvdXRlQ29uZmlnLCB0ZW1wbGF0ZVJvdXRlcyB9IGZyb20gXCIuL3JvdXRlclwiO1xuaW1wb3J0IHsgU2NvcGUsIENhbGxiYWNrU2NvcGUsIExvY2FsU2NvcGUgfSBmcm9tIFwiLi9zY29wZVwiO1xuaW1wb3J0IHsgYmluZEV2ZW50IH0gZnJvbSBcIi4vZXZlbnRzXCI7XG5pbXBvcnQgeyBhdHRyaWJ1dGVXcml0ZXIgfSBmcm9tIFwiLi9hdHRyaWJ1dGVzXCI7XG5pbXBvcnQgeyBiaW5kQ29udHJvbCwgc2VsZWN0aW9uLCBvcHRpb25zQ2hhbmdlZCwgc3luY0NvbnRyb2wgfSBmcm9tIFwiLi9jb250cm9sc1wiO1xuaW1wb3J0IHsgZWZmZWN0LCByZXRhaW5EZXBlbmRlbmNpZXMsIHVudHJhY2tlZCB9IGZyb20gXCIuL3NpZ25hbFwiO1xuaW1wb3J0IHsgcGFyc2VDb21wb25lbnQsIG1vdW50TGF6eSB9IGZyb20gXCIuL2xhenlcIjtcbmltcG9ydCB7IHJlY29uY2lsZSwgdHlwZSBSZXVzZU93bmVyLCB0eXBlIFJvdyB9IGZyb20gXCIuL2tleWVkXCI7XG5pbXBvcnQgeyBhcHBlbmQsIEJvdW5kYXJ5LCB0eXBlIFJlbmRlclBhcmVudCB9IGZyb20gXCIuL2JvdW5kYXJ5XCI7XG5pbXBvcnQgeyBiaW5kaW5ncywgY2FwdHVyZVNsb3RzIH0gZnJvbSBcIi4vdGVtcGxhdGUtYmluZGluZ3NcIjtcbmltcG9ydCB7IHF1ZXVlVXBkYXRlLCBpbk1vdW50LCBzeW5jTW91bnQsIHVwZGF0aW5nIH0gZnJvbSBcIi4vc2NoZWR1bGVyXCI7XG5pbXBvcnQgKiBhcyBLRXJyb3JDb2RlIGZyb20gXCIuL3R5cGVzL2NvZGVzXCI7XG5pbXBvcnQgeyBLYXNwZXJFcnJvciwgS0Vycm9yQ29kZVR5cGUgfSBmcm9tIFwiLi90eXBlcy9lcnJvclwiO1xuaW1wb3J0IHsgb2JzZXJ2ZVJlc3VsdCwgaGFuZGxlRXJyb3IsIHR5cGUgRXJyb3JIYW5kbGVyRm4gfSBmcm9tIFwiLi9lcnJvci1oYW5kbGVyXCI7XG5pbXBvcnQgKiBhcyBLTm9kZSBmcm9tIFwiLi90eXBlcy9ub2Rlc1wiO1xuXG4vLyBEaWZmZXJlbnQgYXBwcyBjYW4gc3luY2hyb25vdXNseSBjbGFpbSB0aGUgc2FtZSByb290IGR1cmluZyBjb25zdHJ1Y3Rpb25cbi8vIG9yIHRlYXJkb3duLiBPbmx5IHRoZSBsYXRlc3QgbW91bnQgbWF5IHJlcGxhY2UgaXRzIGNoaWxkcmVuLlxuY29uc3QgbW91bnRzID0gbmV3IFdlYWtNYXA8UmVuZGVyUGFyZW50LCBvYmplY3Q+KCk7XG5cbmZ1bmN0aW9uIGluc3RhbmNlU2NvcGUoZW50aXR5OiBvYmplY3QsIHBhcmVudD86IFNjb3BlKSB7XG4gIGNvbnN0IHNjb3BlID0gbmV3IFNjb3BlKHBhcmVudCwgZW50aXR5KTtcbiAgc2NvcGUuY2FsbGVyID0gcGFyZW50O1xuICBzY29wZS5zZXQoXCIkaW5zdGFuY2VcIiwgZW50aXR5KTtcbiAgcmV0dXJuIHNjb3BlO1xufVxuXG5mdW5jdGlvbiBxdWV1ZVN0cnVjdHVyZShib3VuZGFyeTogQm91bmRhcnksIHRhc2s6ICgpID0+IHZvaWQpIHtcbiAgY29uc3QgaW5zdGFuY2UgPSBib3VuZGFyeS5vd25lcjtcbiAgcXVldWVVcGRhdGUoaW5zdGFuY2UsICgpID0+IHtcbiAgICBpZiAoYm91bmRhcnkuZGlzcG9zZWQgfHwgYm91bmRhcnkub3V0ZXI/LmJsb2NrZXIpIHJldHVybjtcbiAgICB0YXNrKCk7XG4gICAgaWYgKCFib3VuZGFyeS5kaXNwb3NlZCkgb3B0aW9uc0NoYW5nZWQoYm91bmRhcnkucGFyZW50LCBpbnN0YW5jZSk7XG4gIH0sIGJvdW5kYXJ5KTtcbn1cblxuZnVuY3Rpb24gY2xhaW0oY29udGFpbmVyOiBCb3VuZE5vZGUpIHtcbiAgaWYgKGNvbnRhaW5lci4ka2FzcGVyRWZmZWN0cyA9PT0gbnVsbCkgZGVsZXRlIGNvbnRhaW5lci4ka2FzcGVyRWZmZWN0cztcbiAgY29uc3QgdG9rZW4gPSB7fTtcbiAgbW91bnRzLnNldChjb250YWluZXIsIHRva2VuKTtcbiAgcmV0dXJuIHRva2VuO1xufVxuXG5mdW5jdGlvbiBkaXNwb3NlZChwYXJlbnQ/OiBCb3VuZE5vZGUgfCBCb3VuZGFyeSkge1xuICByZXR1cm4gcGFyZW50IGluc3RhbmNlb2YgQm91bmRhcnkgPyBwYXJlbnQuZGlzcG9zZWQgOiBwYXJlbnQ/LiRrYXNwZXJFZmZlY3RzID09PSBudWxsO1xufVxuXG5mdW5jdGlvbiBpbnNlcnQocGFyZW50OiBSZW5kZXJQYXJlbnQsIGNoaWxkOiBCb3VuZE5vZGUsIHRva2VuPzogb2JqZWN0KSB7XG4gIC8vIEEgYmluZGluZyBvciBjb21wb25lbnQgYXJndW1lbnQgY2FuIHJlcGxhY2UgaXRzIG93biBtb3VudCBiZWZvcmUgdGhlXG4gIC8vIG5ldyBjaGlsZCBoYXMgYmVlbiBpbnNlcnRlZCBhbmQgYmVjb21lIHZpc2libGUgdG8gbm9ybWFsIHRlYXJkb3duLlxuICBpZiAoZGlzcG9zZWQocGFyZW50KSB8fCAodG9rZW4gJiYgbW91bnRzLmdldChwYXJlbnQpICE9PSB0b2tlbikpIHtcbiAgICBkZXN0cm95Tm9kZShjaGlsZCk7XG4gICAgcmV0dXJuIGZhbHNlO1xuICB9XG4gIGFwcGVuZChwYXJlbnQsIGNoaWxkKTtcbiAgcmV0dXJuIGNoaWxkLiRrYXNwZXJFZmZlY3RzICE9PSBudWxsO1xufVxuXG50eXBlIElmRWxzZU5vZGUgPSBbS05vZGUuRWxlbWVudDxSZW5kZXJQYXJlbnQ+LCBLTm9kZS5BdHRyaWJ1dGUsIEtOb2RlLkF0dHJpYnV0ZT9dO1xudHlwZSBCcmFuY2ggPSBSZXVzZU93bmVyICYgeyBzY29wZTogU2NvcGU7IG1hdGNoOiBJZkVsc2VOb2RlIH07XG5cbmV4cG9ydCBjbGFzcyBUcmFuc3BpbGVyIGltcGxlbWVudHMgS05vZGUuS05vZGVWaXNpdG9yPHZvaWQsIFJlbmRlclBhcmVudD4ge1xuICBwcml2YXRlIGJyYW5jaD86IFJldXNlT3duZXI7XG4gIHByaXZhdGUgaW50ZXJwcmV0ZXIgPSBuZXcgVGVtcGxhdGVJbnRlcnByZXRlcigpO1xuICBwdWJsaWMgcmVnaXN0cnk6IENvbXBvbmVudFJlZ2lzdHJ5O1xuICBwdWJsaWMgbW9kZTogXCJkZXZlbG9wbWVudFwiIHwgXCJwcm9kdWN0aW9uXCIgPSBcImRldmVsb3BtZW50XCI7XG5cbiAgcmVhZG9ubHkgb25FcnJvcj86IEVycm9ySGFuZGxlckZuO1xuXG4gIGNvbnN0cnVjdG9yKG9wdGlvbnM/OiB7IHJlZ2lzdHJ5OiBDb21wb25lbnRSZWdpc3RyeTsgb25FcnJvcj86IEVycm9ySGFuZGxlckZuIH0pIHtcbiAgICB0aGlzLm9uRXJyb3IgPSBvcHRpb25zPy5vbkVycm9yO1xuICAgIHRoaXMucmVnaXN0cnkgPSB7IHJvdXRlcjogeyBjb21wb25lbnQ6IFJvdXRlciB9LCAuLi5vcHRpb25zPy5yZWdpc3RyeSB9O1xuICB9XG5cbiAgLy8gQWxsIG1vdW50IHBhdGhzLCBpbmNsdWRpbmcgZGV2IGhvdCByZXBsYWNlbWVudCwgZW50ZXIgaGVyZS4gVGhlIGxleGljYWxcbiAgLy8gcGFyZW50IGNhbiBkaWZmZXIgZnJvbSB0aGUgYWN0aXZlIHNjb3BlIHdoZW4gYSBsYXp5IGltcG9ydCByZXNvbHZlcy5cbiAgcHJpdmF0ZSByZW5kZXJDb21wb25lbnRJbnN0YW5jZShcbiAgICBpbnN0YW5jZTogQ29tcG9uZW50ICYgeyAkc2xvdHM/OiBSZWNvcmQ8c3RyaW5nLCB1bmtub3duPiB9LFxuICAgIG5vZGVzOiBLTm9kZS5LTm9kZVtdLFxuICAgIGVsZW1lbnQ6IEhUTUxFbGVtZW50LFxuICAgIHBhcmVudD86IFNjb3BlLFxuICAgIHNsb3RzPzogUmVjb3JkPHN0cmluZywgdW5rbm93bj4sXG4gICAgYnJhbmNoID0gdGhpcy5icmFuY2hcbiAgKTogdm9pZCB7XG4gICAgbGV0IHJlbmRlcmluZyA9IGZhbHNlLCBwZW5kaW5nID0gZmFsc2U7XG4gICAgY29uc3QgY3JlYXRlZEluID0gcGFyZW50ICYmIHN5bmNNb3VudDtcbiAgICBjb25zdCByZW5kZXIgPSAoaW5pdGlhbDogYm9vbGVhbikgPT4gdW50cmFja2VkKCgpID0+IHRoaXMucmVuZGVySW4odGhpcy5pbnRlcnByZXRlci5zY29wZSwgYnJhbmNoLCAoKSA9PiB7XG4gICAgICBjb25zdCBzaWduYWwgPSBpbnN0YW5jZS4kYWJvcnRDb250cm9sbGVyPy5zaWduYWw7XG4gICAgICBpZiAoc2lnbmFsPy5hYm9ydGVkKSByZXR1cm47XG4gICAgICBpZiAocmVuZGVyaW5nKSB7XG4gICAgICAgIHBlbmRpbmcgPSB0cnVlO1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG4gICAgICByZW5kZXJpbmcgPSB0cnVlO1xuICAgICAgdHJ5IHtcbiAgICAgICAgbGV0IHBhc3MgPSAwO1xuICAgICAgICBkbyB7XG4gICAgICAgICAgaWYgKHBhc3MgPT09IDEwMCkgdGhyb3cgRXJyb3IoXCJSZWN1cnNpdmUgY29tcG9uZW50IHVwZGF0ZSBsaW1pdCBleGNlZWRlZFwiKTtcbiAgICAgICAgICBpZiAoIWluaXRpYWwgfHwgcGFzcykge1xuICAgICAgICAgICAgdGhpcy5kZXN0cm95KGVsZW1lbnQpO1xuICAgICAgICAgICAgaWYgKHNpZ25hbD8uYWJvcnRlZCkgcmV0dXJuO1xuICAgICAgICAgICAgZWxlbWVudC5yZXBsYWNlQ2hpbGRyZW4oKTtcbiAgICAgICAgICB9XG4gICAgICAgICAgLy8gUmVxdWVzdHMgZnJvbSBvbkRlc3Ryb3kgYXJlIHNhdGlzZmllZCBieSB0aGUgcmVuZGVyIGFib3V0IHRvIHJ1bi5cbiAgICAgICAgICBwZW5kaW5nID0gZmFsc2U7XG4gICAgICAgICAgaWYgKHNsb3RzKSBpbnN0YW5jZS4kc2xvdHMgPSBzbG90cztcbiAgICAgICAgICB0aGlzLmludGVycHJldGVyLnNjb3BlID0gaW5zdGFuY2VTY29wZShpbnN0YW5jZSwgcGFyZW50KTtcbiAgICAgICAgICAvLyBBIHNpYmxpbmcgY2FuIHJlcXVlc3QgcmVuZGVyKCkgZHVyaW5nIHNldHVwLiBTaGFyZSBpdHMgbW91bnRcbiAgICAgICAgICAvLyBvbmx5IHdoaWxlIHRoYXQgb3JpZ2luYWwgcmVuZGVyIGlzIHN0aWxsIGluIHByb2dyZXNzLlxuICAgICAgICAgIGNvbnN0IG1vdW50ID0gY3JlYXRlZEluICYmIGNyZWF0ZWRJbiA9PT0gc3luY01vdW50ID8gY3JlYXRlZEluIDogdW5kZWZpbmVkO1xuICAgICAgICAgIGluTW91bnQoKCkgPT4gdGhpcy5jcmVhdGVTaWJsaW5ncyhub2RlcywgZWxlbWVudCksIG1vdW50KTtcbiAgICAgICAgICBpZiAoaW5pdGlhbCAmJiAhcGFzcyAmJiAhc2lnbmFsPy5hYm9ydGVkKSBvYnNlcnZlUmVzdWx0KGluc3RhbmNlLm9uTW91bnQ/LigpLCBpbnN0YW5jZSk7XG4gICAgICAgICAgaWYgKCFwZW5kaW5nICYmICFzaWduYWw/LmFib3J0ZWQgJiYgdXBkYXRpbmcgIT09IGluc3RhbmNlKSBvYnNlcnZlUmVzdWx0KGluc3RhbmNlLm9uUmVuZGVyPy4oKSwgaW5zdGFuY2UpO1xuICAgICAgICAgIHBhc3MrKztcbiAgICAgICAgfSB3aGlsZSAocGVuZGluZyAmJiAhc2lnbmFsPy5hYm9ydGVkKTtcbiAgICAgIH0gY2F0Y2ggKGVycm9yKSB7XG4gICAgICAgIGlmICgoZWxlbWVudCBhcyBCb3VuZE5vZGUpLiRrYXNwZXJJbnN0YW5jZSA9PT0gaW5zdGFuY2UpIHtcbiAgICAgICAgICAvLyBUaGUgY2FsbGVyIG93bnMgdGhlIGhvc3QuIEhvdCByZXBsYWNlbWVudCBjYW4gcmV1c2UgaXQgYWZ0ZXJcbiAgICAgICAgICAvLyBhIGZhaWxlZCBlZGl0OyBtYW51YWwgcmVuZGVyKCkgY2FuIHJldHJ5IHdpdGggdGhlIHNhbWUgaW5zdGFuY2UuXG4gICAgICAgICAgaWYgKGluaXRpYWwpIHRoaXMuZGVzdHJveUluc3RhbmNlKGVsZW1lbnQpO1xuICAgICAgICAgIHRoaXMuZGVzdHJveShlbGVtZW50KTtcbiAgICAgICAgICBlbGVtZW50LnJlcGxhY2VDaGlsZHJlbigpO1xuICAgICAgICB9XG4gICAgICAgIHRocm93IGVycm9yO1xuICAgICAgfSBmaW5hbGx5IHtcbiAgICAgICAgcmVuZGVyaW5nID0gZmFsc2U7XG4gICAgICB9XG4gICAgfSkpO1xuICAgIGluc3RhbmNlLiRyZW5kZXIgPSAoKSA9PiByZW5kZXIoZmFsc2UpO1xuICAgIHJlbmRlcih0cnVlKTtcbiAgfVxuXG4gIHB1YmxpYyByZXNvbHZlTm9kZXModGFnOiBzdHJpbmcpOiBLTm9kZS5LTm9kZVtdIHtcbiAgICBjb25zdCBlbnRyeSA9IHRoaXMucmVnaXN0cnlbdGFnXTtcbiAgICByZXR1cm4gZW50cnkubm9kZXMgPz89IHBhcnNlQ29tcG9uZW50KGVudHJ5LmNvbXBvbmVudCBhcyBDb21wb25lbnRDbGFzcyk7XG4gIH1cblxuICBwcml2YXRlIGJpbmRNZXRob2RzKGVudGl0eTogYW55KTogdm9pZCB7XG4gICAgaWYgKCFlbnRpdHkgfHwgdHlwZW9mIGVudGl0eSAhPT0gXCJvYmplY3RcIikgcmV0dXJuO1xuXG4gICAgbGV0IHByb3RvID0gT2JqZWN0LmdldFByb3RvdHlwZU9mKGVudGl0eSk7XG4gICAgd2hpbGUgKHByb3RvICYmIHByb3RvICE9PSBPYmplY3QucHJvdG90eXBlKSB7XG4gICAgICBmb3IgKGNvbnN0IGtleSBvZiBPYmplY3QuZ2V0T3duUHJvcGVydHlOYW1lcyhwcm90bykpIHtcbiAgICAgICAgaWYgKE9iamVjdC5nZXRPd25Qcm9wZXJ0eURlc2NyaXB0b3IocHJvdG8sIGtleSk/LmdldCkgY29udGludWU7XG4gICAgICAgIGlmIChcbiAgICAgICAgICB0eXBlb2YgZW50aXR5W2tleV0gPT09IFwiZnVuY3Rpb25cIiAmJlxuICAgICAgICAgIGtleSAhPT0gXCJjb25zdHJ1Y3RvclwiICYmXG4gICAgICAgICAgIU9iamVjdC5wcm90b3R5cGUuaGFzT3duUHJvcGVydHkuY2FsbChlbnRpdHksIGtleSlcbiAgICAgICAgKSB7XG4gICAgICAgICAgZW50aXR5W2tleV0gPSBlbnRpdHlba2V5XS5iaW5kKGVudGl0eSk7XG4gICAgICAgIH1cbiAgICAgIH1cbiAgICAgIHByb3RvID0gT2JqZWN0LmdldFByb3RvdHlwZU9mKHByb3RvKTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHNjb3BlZEVmZmVjdChub2RlOiBLTm9kZS5LTm9kZSwgZm46ICgpID0+IHZvaWQpOiAoKSA9PiB2b2lkIHtcbiAgICByZXR1cm4gZWZmZWN0KHRoaXMuc2NvcGVkUmVmcmVzaChmbiwgbm9kZSkpO1xuICB9XG5cbiAgLy8gQm90aCBkaXJlY3Qga2V5ZWQgcmVmcmVzaGVzIGFuZCBlZmZlY3RzIHJ1biBpbiB0aGVpciBjYXB0dXJlZCBzY29wZS5cbiAgLy8gQSBzeW5jaHJvbm91cyBmYWlsdXJlIGR1cmluZyBlZmZlY3Qgc2V0dXAgbXVzdCByb2xsIGJhY2sgdGhlIG1vdW50LlxuICBwcml2YXRlIHNjb3BlZFJlZnJlc2goZm46ICgpID0+IHZvaWQsIG5vZGU/OiBLTm9kZS5LTm9kZSk6ICgpID0+IHZvaWQge1xuICAgIGNvbnN0IHNjb3BlID0gdGhpcy5pbnRlcnByZXRlci5zY29wZTtcbiAgICBjb25zdCBtb3VudCA9IHN5bmNNb3VudDtcbiAgICBjb25zdCBicmFuY2ggPSB0aGlzLmJyYW5jaDtcbiAgICBjb25zdCByZWZyZXNoID0gKCk6IHZvaWQgPT4ge1xuICAgICAgLy8gQSBob29rIGluIGFub3RoZXIgbW91bnQgbWF5IHdyaXRlIG9uZSBvZiBvdXIgc2lnbmFscy4gUHJlc2VydmVcbiAgICAgIC8vIHRoaXMgYmluZGluZydzIHF1ZXVlZCB1cGRhdGUgb3JkZXIgYW5kIGl0cyBvd24gZXJyb3IgaGFuZGxpbmcuXG4gICAgICBpZiAoc3luY01vdW50ICYmIHN5bmNNb3VudCAhPT0gbW91bnQpIHJldHVybiBpbk1vdW50KHJlZnJlc2gsIG51bGwpO1xuICAgICAgaWYgKG5vZGUgJiYgYnJhbmNoPy5ib3VuZGFyeS5ibG9ja2VyKSByZXR1cm4gcmV0YWluRGVwZW5kZW5jaWVzKCk7XG4gICAgICB0cnkge1xuICAgICAgICB0aGlzLnJlbmRlckluKHNjb3BlLCBicmFuY2gsIGZuKTtcbiAgICAgIH0gY2F0Y2ggKGNhdXNlKSB7XG4gICAgICAgIGNvbnN0IGluc3RhbmNlID0gc2NvcGUuZ2V0KFwiJGluc3RhbmNlXCIpO1xuICAgICAgICBjb25zdCBlcnJvciA9IG5vZGUgPyBiaW5kaW5nRXJyb3IoY2F1c2UsIGluc3RhbmNlLCBub2RlLCB0aGlzLm1vZGUpIDogY2F1c2U7XG4gICAgICAgIGlmIChub2RlICYmIHN5bmNNb3VudCkgdGhyb3cgZXJyb3I7XG4gICAgICAgIGJpbmRpbmdGYWlsZWQoY2F1c2UpO1xuICAgICAgICB1bnRyYWNrZWQoKCkgPT4gaGFuZGxlRXJyb3IoZXJyb3IsIFwicmVuZGVyXCIsIGluc3RhbmNlKSk7XG4gICAgICB9XG4gICAgfTtcbiAgICByZXR1cm4gcmVmcmVzaDtcbiAgfVxuXG4gIHB1YmxpYyB0cmFuc3BpbGUoXG4gICAgbm9kZXM6IEtOb2RlLktOb2RlW10sXG4gICAgZW50aXR5OiBhbnksXG4gICAgY29udGFpbmVyOiBFbGVtZW50XG4gICk6IE5vZGUge1xuICAgIGNvbnN0IG1vdW50ID0gY2xhaW0oY29udGFpbmVyKTtcbiAgICB0aGlzLmRlc3Ryb3koY29udGFpbmVyKTtcbiAgICBpZiAobW91bnRzLmdldChjb250YWluZXIpICE9PSBtb3VudCkgcmV0dXJuIGNvbnRhaW5lcjtcbiAgICBjb250YWluZXIucmVwbGFjZUNoaWxkcmVuKCk7XG4gICAgdGhpcy5iaW5kTWV0aG9kcyhlbnRpdHkpO1xuICAgIGNvbnN0IHNjb3BlID0gaW5zdGFuY2VTY29wZShlbnRpdHkpO1xuICAgIHRyeSB7XG4gICAgICB0aGlzLnJlbmRlckluKHNjb3BlLCB1bmRlZmluZWQsICgpID0+IGluTW91bnQoKCkgPT4gdGhpcy5jcmVhdGVTaWJsaW5ncyhub2RlcywgY29udGFpbmVyLCBtb3VudCksIG1vdW50KSk7XG4gICAgICByZXR1cm4gY29udGFpbmVyO1xuICAgIH0gY2F0Y2ggKGVycm9yKSB7XG4gICAgICBpZiAobW91bnRzLmdldChjb250YWluZXIpID09PSBtb3VudCkgdGhpcy5kZXN0cm95KGNvbnRhaW5lcik7XG4gICAgICBpZiAobW91bnRzLmdldChjb250YWluZXIpID09PSBtb3VudCkgY29udGFpbmVyLnJlcGxhY2VDaGlsZHJlbigpO1xuICAgICAgdGhyb3cgZXJyb3I7XG4gICAgfVxuICB9XG5cbiAgLy8gS2VlcCB0aGUgcHVibGljIERPTSB2aXNpdG9yIHNpZ25hdHVyZXMuIEludGVybmFsIHZpc2l0cyBjYW4gYWxzb1xuICAvLyB0YXJnZXQgdGhlIGNvbW1lbnQgcmFuZ2Ugb2YgYSBzdHJ1Y3R1cmFsIGRpcmVjdGl2ZS5cbiAgcHVibGljIHZpc2l0RWxlbWVudEtOb2RlKG5vZGU6IEtOb2RlLkVsZW1lbnQsIHBhcmVudD86IE5vZGUpOiB2b2lkO1xuICBwdWJsaWMgdmlzaXRFbGVtZW50S05vZGUobm9kZTogS05vZGUuRWxlbWVudCwgcGFyZW50PzogUmVuZGVyUGFyZW50KTogdm9pZCB7XG4gICAgdGhpcy5jcmVhdGVFbGVtZW50KG5vZGUsIHBhcmVudCk7XG4gIH1cblxuICBwdWJsaWMgdmlzaXRUZXh0S05vZGUobm9kZTogS05vZGUuVGV4dCwgcGFyZW50PzogTm9kZSk6IHZvaWQ7XG4gIHB1YmxpYyB2aXNpdFRleHRLTm9kZShub2RlOiBLTm9kZS5UZXh0LCBwYXJlbnQ/OiBSZW5kZXJQYXJlbnQpOiB2b2lkIHtcbiAgICBjb25zdCBkeW5hbWljID0gbm9kZS52YWx1ZS5pbmNsdWRlcyhcInt7XCIpO1xuICAgIGNvbnN0IHRleHQgPSBkb2N1bWVudC5jcmVhdGVUZXh0Tm9kZShkeW5hbWljID8gXCJcIiA6IG5vZGUudmFsdWUpO1xuICAgIGlmICghaW5zZXJ0KHBhcmVudCwgdGV4dCkgfHwgIWR5bmFtaWMpIHJldHVybjtcbiAgICBjb25zdCBib3VuZGFyeSA9IHRoaXMuYnJhbmNoPy5ib3VuZGFyeTtcbiAgICBjb25zdCBzdG9wID0gdGhpcy5zY29wZWRFZmZlY3Qobm9kZSwgKCkgPT4ge1xuICAgICAgY29uc3QgbmV3VmFsdWUgPSB0aGlzLmludGVycHJldGVyLnJlbmRlcihub2RlLnZhbHVlKTtcbiAgICAgIGNvbnN0IGluc3RhbmNlID0gdGhpcy5pbnRlcnByZXRlci5zY29wZS5nZXQoXCIkaW5zdGFuY2VcIik7XG4gICAgICBxdWV1ZVVwZGF0ZShpbnN0YW5jZSwgKCkgPT4ge1xuICAgICAgICBpZiAoIWRpc3Bvc2VkKHRleHQpICYmICFib3VuZGFyeT8uYmxvY2tlciAmJiB0ZXh0LmRhdGEgIT09IG5ld1ZhbHVlKSB7XG4gICAgICAgICAgdGV4dC5kYXRhID0gbmV3VmFsdWU7XG4gICAgICAgICAgb3B0aW9uc0NoYW5nZWQodGV4dC5wYXJlbnROb2RlLCBpbnN0YW5jZSk7XG4gICAgICAgIH1cbiAgICAgIH0sIHRleHQpO1xuICAgIH0pO1xuICAgIHRyYWNrRWZmZWN0KHRleHQsIHN0b3ApO1xuICB9XG5cbiAgcHVibGljIHZpc2l0QXR0cmlidXRlS05vZGUobm9kZTogS05vZGUuQXR0cmlidXRlLCBwYXJlbnQ/OiBOb2RlKTogdm9pZCB7XG4gICAgaWYgKCFwYXJlbnQpIHJldHVybjtcbiAgICBjb25zdCBlbGVtZW50ID0gcGFyZW50IGFzIEVsZW1lbnQ7XG4gICAgaWYgKCFub2RlLnZhbHVlLmluY2x1ZGVzKFwie3tcIikpIHtcbiAgICAgIGVsZW1lbnQuc2V0QXR0cmlidXRlKG5vZGUubmFtZSwgbm9kZS52YWx1ZSk7XG4gICAgICByZXR1cm47XG4gICAgfVxuICAgIC8vIEF0dHJpYnV0ZXMgY2FuIGJlIHJlcGxhY2VkIGluZGVwZW5kZW50bHkgb2YgdGhlaXIgZWxlbWVudC5cbiAgICB0cmFja0VmZmVjdChlbGVtZW50LCB0aGlzLnNjb3BlZEVmZmVjdChub2RlLCAoKSA9PiB7XG4gICAgICBFbGVtZW50LnByb3RvdHlwZS5zZXRBdHRyaWJ1dGUuY2FsbChlbGVtZW50LCBub2RlLm5hbWUsIHRoaXMuaW50ZXJwcmV0ZXIucmVuZGVyKG5vZGUudmFsdWUpKTtcbiAgICAgIGlmIChub2RlLm5hbWUgPT09IFwidmFsdWVcIikge1xuICAgICAgICBpZiAoZWxlbWVudCBpbnN0YW5jZW9mIEhUTUxPcHRpb25FbGVtZW50KSBvcHRpb25zQ2hhbmdlZChlbGVtZW50LCB0aGlzLmludGVycHJldGVyLnNjb3BlLmdldChcIiRpbnN0YW5jZVwiKSk7XG4gICAgICAgIGVsc2UgaWYgKGVsZW1lbnQgaW5zdGFuY2VvZiBIVE1MSW5wdXRFbGVtZW50KSBzeW5jQ29udHJvbChlbGVtZW50KTtcbiAgICAgIH1cbiAgICB9KSk7XG4gIH1cblxuICBwdWJsaWMgdmlzaXRDb21tZW50S05vZGUoX25vZGU6IEtOb2RlLkNvbW1lbnQsIF9wYXJlbnQ/OiBOb2RlKTogdm9pZCB7XG4gICAgLy8gdGVtcGxhdGUgY29tbWVudHMgYXJlIHN0cmlwcGVkIGZyb20gRE9NIG91dHB1dFxuICB9XG5cbiAgLy8gU2xvdCBjb250ZW50cyBoYXZlIHRoZSBjYWxsZXIncyBsZXhpY2FsIHNjb3BlIGJ1dCBiZWxvbmcgdG8gdGhlIGJyYW5jaFxuICAvLyB0aGF0IHJlbmRlcmVkIHRoZW0uIENhcnJ5IGJvdGggdGhyb3VnaCBuZXN0ZWQgc3RydWN0dXJhbCB1cGRhdGVzLlxuICBwcml2YXRlIHJlbmRlckluPFQ+KHNjb3BlOiBTY29wZSwgYnJhbmNoOiBSZXVzZU93bmVyIHwgdW5kZWZpbmVkLCByZW5kZXI6ICgpID0+IFQpOiBUIHtcbiAgICBjb25zdCBwcmV2aW91cyA9IHRoaXMuaW50ZXJwcmV0ZXIuc2NvcGU7XG4gICAgY29uc3QgZW5jbG9zaW5nID0gdGhpcy5icmFuY2g7XG4gICAgdGhpcy5pbnRlcnByZXRlci5zY29wZSA9IHNjb3BlO1xuICAgIHRoaXMuYnJhbmNoID0gYnJhbmNoO1xuICAgIHRyeSB7XG4gICAgICByZXR1cm4gcmVuZGVyKCk7XG4gICAgfSBmaW5hbGx5IHtcbiAgICAgIHRoaXMuYnJhbmNoID0gZW5jbG9zaW5nO1xuICAgICAgdGhpcy5pbnRlcnByZXRlci5zY29wZSA9IHByZXZpb3VzO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgZG9JZihleHByZXNzaW9uczogSWZFbHNlTm9kZVtdLCBwYXJlbnQ6IFJlbmRlclBhcmVudCk6IHZvaWQge1xuICAgIGNvbnN0IGJvdW5kYXJ5ID0gbmV3IEJvdW5kYXJ5KHBhcmVudCwgXCJpZlwiLCB0aGlzLmJyYW5jaD8uYm91bmRhcnksIHRoaXMuaW50ZXJwcmV0ZXIuc2NvcGUuZ2V0KFwiJGluc3RhbmNlXCIpKTtcbiAgICBsZXQgYWN0aXZlOiBCcmFuY2ggfCB1bmRlZmluZWQ7XG5cbiAgICBib3VuZGFyeS50cmFjayh0aGlzLnNjb3BlZEVmZmVjdChleHByZXNzaW9uc1swXVsxXSwgKCkgPT4ge1xuICAgICAgY29uc3QgcGFyZW50ID0gbmV3IFNjb3BlKHRoaXMuaW50ZXJwcmV0ZXIuc2NvcGUpO1xuICAgICAgbGV0IHNjb3BlID0gcGFyZW50O1xuICAgICAgbGV0IG1hdGNoOiBJZkVsc2VOb2RlIHwgdW5kZWZpbmVkO1xuICAgICAgbGV0IHNvdXJjZTogS05vZGUuQXR0cmlidXRlO1xuICAgICAgdHJ5IHtcbiAgICAgICAgLy8gQWx0ZXJuYXRlIGRlY2xhcmF0aW9ucyBhcmUgbG9jYWwgdG8gdGhlaXIgb3duIGNvbmRpdGlvbiBhbmQgYm9keS5cbiAgICAgICAgbWF0Y2ggPSBleHByZXNzaW9ucy5maW5kKChbLCBhdHRyLCBsb2NhbF0pID0+IHtcbiAgICAgICAgICBzY29wZSA9IGxvY2FsID8gbmV3IExvY2FsU2NvcGUocGFyZW50KSA6IHBhcmVudDtcbiAgICAgICAgICBpZiAobG9jYWwpIHtcbiAgICAgICAgICAgIHNvdXJjZSA9IGxvY2FsO1xuICAgICAgICAgICAgdGhpcy5pbnRlcnByZXRlci5leGVjdXRlKGxvY2FsLnZhbHVlLCBzY29wZSk7XG4gICAgICAgICAgfVxuICAgICAgICAgIHNvdXJjZSA9IGF0dHI7XG4gICAgICAgICAgcmV0dXJuIGF0dHIubmFtZSA9PT0gXCJAZWxzZVwiIHx8IHRoaXMuaW50ZXJwcmV0ZXIuZXhlY3V0ZShhdHRyLnZhbHVlLCBzY29wZSk7XG4gICAgICAgIH0pO1xuICAgICAgfSBjYXRjaCAoZXJyb3IpIHtcbiAgICAgICAgLy8gQSBmYWlsZWQgYnJhbmNoIG11c3Qgbm90IGxlYXZlIGNvbnRyb2xzIGJvdW5kIHRvIGEgcHJldmlvdXMgaXRlbS5cbiAgICAgICAgcXVldWVTdHJ1Y3R1cmUoYm91bmRhcnksICgpID0+IHtcbiAgICAgICAgICBhY3RpdmUgPSB1bmRlZmluZWQ7XG4gICAgICAgICAgYm91bmRhcnkuY2xlYXIoKTtcbiAgICAgICAgfSk7XG4gICAgICAgIGJpbmRpbmdGYWlsZWQoZXJyb3IpO1xuICAgICAgICB0aHJvdyBiaW5kaW5nRXJyb3IoZXJyb3IsIGJvdW5kYXJ5Lm93bmVyLCBzb3VyY2UsIHRoaXMubW9kZSk7XG4gICAgICB9XG4gICAgICBxdWV1ZVN0cnVjdHVyZShib3VuZGFyeSwgKCkgPT4ge1xuICAgICAgICBjb25zdCBmaXJzdCA9IGJvdW5kYXJ5LnN0YXJ0Lm5leHRTaWJsaW5nO1xuICAgICAgICBpZiAoYWN0aXZlICYmIGFjdGl2ZS5tYXRjaCA9PT0gbWF0Y2ggJiYgIWFjdGl2ZS5mYWlsZWQpIHtcbiAgICAgICAgICAvLyBSZWZyZXNoIGNvbmRpdGlvbiBhc3NpZ25tZW50cyB3aXRob3V0IGxvc2luZyB0aGUgbW91bnRlZCByZWZlcmVuY2UuXG4gICAgICAgICAgc2NvcGUuc2V0KFwiJHJlZlwiLCBhY3RpdmUuc2NvcGUudmFsdWVzLiRyZWYpO1xuICAgICAgICAgIGFjdGl2ZS5zY29wZS5wYXJlbnQgPSBzY29wZS5wYXJlbnQ7XG4gICAgICAgICAgYWN0aXZlLnNjb3BlLmluaXQoc2NvcGUudmFsdWVzKTtcbiAgICAgICAgICByZWZyZXNoQ2hpbGRyZW4oZmlyc3QsIGJvdW5kYXJ5LmVuZCk7XG4gICAgICAgICAgcmV0dXJuO1xuICAgICAgICB9XG4gICAgICAgIGFjdGl2ZSA9IHVuZGVmaW5lZDtcbiAgICAgICAgYm91bmRhcnkuY2xlYXIoKTtcbiAgICAgICAgaWYgKCFtYXRjaCB8fCBib3VuZGFyeS5kaXNwb3NlZCkgcmV0dXJuO1xuICAgICAgICBjb25zdCBicmFuY2ggPSB7IG1hdGNoOiBtYXRjaCwgc2NvcGU6IHNjb3BlLCBib3VuZGFyeTogYm91bmRhcnkgfTtcbiAgICAgICAgdHJ5IHtcbiAgICAgICAgICB0aGlzLnJlbmRlckluKHNjb3BlLCBicmFuY2gsICgpID0+IG1hdGNoWzBdLmFjY2VwdCh0aGlzLCBib3VuZGFyeSkpO1xuICAgICAgICAgIGlmIChzY29wZS5rZXllZCkgYWN0aXZlID0gYnJhbmNoO1xuICAgICAgICB9IGNhdGNoIChlcnJvcikge1xuICAgICAgICAgIC8vIEEgZnJhZ21lbnQgbWF5IGFscmVhZHkgaGF2ZSBtb3VudGVkIHNpYmxpbmdzIGJlZm9yZSBhIGNoaWxkIGZhaWxlZC5cbiAgICAgICAgICBib3VuZGFyeS5jbGVhcigpO1xuICAgICAgICAgIHRocm93IGVycm9yO1xuICAgICAgICB9XG4gICAgICB9KTtcbiAgICB9KSk7XG4gIH1cblxuICBwcml2YXRlIGRvRWFjaChlYWNoOiBLTm9kZS5BdHRyaWJ1dGUsIG5vZGU6IEtOb2RlLkVsZW1lbnQsIHBhcmVudDogUmVuZGVyUGFyZW50KSB7XG4gICAgY29uc3Qga2V5QXR0ciA9IGJpbmRpbmdzKG5vZGUpLmRpcmVjdGl2ZXNbXCJAa2V5XCJdO1xuICAgIGNvbnN0IG9yaWdpbmFsU2NvcGUgPSB0aGlzLmludGVycHJldGVyLnNjb3BlO1xuICAgIGNvbnN0IGJvdW5kYXJ5ID0gbmV3IEJvdW5kYXJ5KHBhcmVudCwgXCJlYWNoXCIsIHRoaXMuYnJhbmNoPy5ib3VuZGFyeSwgb3JpZ2luYWxTY29wZS5nZXQoXCIkaW5zdGFuY2VcIikpO1xuICAgIGNvbnN0IG1vdW50ZWQgPSBrZXlBdHRyICYmIG5ldyBNYXA8dW5rbm93biwgUm93PigpO1xuXG4gICAgY29uc3QgYnJhbmNoID0geyBib3VuZGFyeTogYm91bmRhcnkgfTtcbiAgICBjb25zdCByZW5kZXIgPSAoc2NvcGU6IFNjb3BlLCB0YXJnZXQ6IEJvdW5kYXJ5LCBvd25lciA9IGJyYW5jaCkgPT5cbiAgICAgIHRoaXMucmVuZGVySW4oc2NvcGUsIG93bmVyLCAoKSA9PiB0aGlzLmNyZWF0ZUVsZW1lbnQobm9kZSwgdGFyZ2V0KSk7XG5cbiAgICBib3VuZGFyeS50cmFjayh0aGlzLnNjb3BlZEVmZmVjdChlYWNoLCAoKSA9PiB7XG4gICAgICBsZXQgdGFzazogKCkgPT4gdm9pZDtcbiAgICAgIHRyeSB7XG4gICAgICAgIGNvbnN0IFtuYW1lLCBpbmRleEtleSwgaXRlcmFibGVdID0gdGhpcy5pbnRlcnByZXRlci5leGVjdXRlKGVhY2gudmFsdWUsIG9yaWdpbmFsU2NvcGUsIHRydWUpO1xuICAgICAgICBsZXQgaW5kZXggPSAwO1xuICAgICAgICBjb25zdCByb3dTY29wZSA9IChpdGVtOiB1bmtub3duKSA9PiB7XG4gICAgICAgICAgY29uc3Qgc2NvcGUgPSBuZXcgU2NvcGUob3JpZ2luYWxTY29wZSwgeyBbbmFtZV06IGl0ZW0gfSwgISFrZXlBdHRyKTtcbiAgICAgICAgICBpZiAoaW5kZXhLZXkpIHNjb3BlLnNldChpbmRleEtleSwgaW5kZXgrKyk7XG4gICAgICAgICAgcmV0dXJuIHNjb3BlO1xuICAgICAgICB9O1xuXG4gICAgICAgIC8vIEV2YWx1YXRlIGtleXMgd2hpbGUgdGhlIGxvb3AgZWZmZWN0IGlzIGFjdGl2ZSBzbyBzaWduYWwgcmVhZHMgYXJlIHRyYWNrZWQuXG4gICAgICAgIGlmIChrZXlBdHRyKSB7XG4gICAgICAgICAgY29uc3QgcGVuZGluZyA9IG5ldyBNYXA8dW5rbm93biwgU2NvcGU+KCk7XG4gICAgICAgICAgZm9yIChjb25zdCBpdGVtIG9mIGl0ZXJhYmxlKSB7XG4gICAgICAgICAgICBjb25zdCBzY29wZSA9IHJvd1Njb3BlKGl0ZW0pO1xuICAgICAgICAgICAgY29uc3Qga2V5ID0gdGhpcy5pbnRlcnByZXRlci5leGVjdXRlKGtleUF0dHIudmFsdWUsIHNjb3BlKTtcbiAgICAgICAgICAgIGlmICh0aGlzLm1vZGUgPT09IFwiZGV2ZWxvcG1lbnRcIiAmJiBwZW5kaW5nLmhhcyhrZXkpKSB7XG4gICAgICAgICAgICAgIGNvbnNvbGUud2FybihgW0thc3Blcl0gRHVwbGljYXRlIGtleSBkZXRlY3RlZCBpbiBAZWFjaDogXCIke2tleX1cIi4gVXNlIHVuaXF1ZSBrZXlzLmApO1xuICAgICAgICAgICAgfVxuICAgICAgICAgICAgcGVuZGluZy5zZXQoa2V5LCBzY29wZSk7XG4gICAgICAgICAgfVxuICAgICAgICAgIHRhc2sgPSAoKSA9PiByZWNvbmNpbGUoYm91bmRhcnksIG1vdW50ZWQsIHBlbmRpbmcsIG5vZGUubmFtZSA9PT0gXCJ2b2lkXCIgfHwgbm9kZS5uYW1lID09PSBcInNsb3RcIiwgcmVuZGVyKTtcbiAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICB0YXNrID0gKCkgPT4ge1xuICAgICAgICAgICAgYm91bmRhcnkuY2xlYXIoKTtcbiAgICAgICAgICAgIGZvciAoY29uc3QgaXRlbSBvZiBpdGVyYWJsZSkge1xuICAgICAgICAgICAgICBpZiAoYm91bmRhcnkuZGlzcG9zZWQpIGJyZWFrO1xuICAgICAgICAgICAgICByZW5kZXIocm93U2NvcGUoaXRlbSksIGJvdW5kYXJ5KTtcbiAgICAgICAgICAgIH1cbiAgICAgICAgICB9O1xuICAgICAgICB9XG4gICAgICB9IGNhdGNoIChlcnJvcikge1xuICAgICAgICBxdWV1ZVN0cnVjdHVyZShib3VuZGFyeSwgKCkgPT4ge1xuICAgICAgICAgIG1vdW50ZWQ/LmNsZWFyKCk7XG4gICAgICAgICAgYm91bmRhcnkuY2xlYXIoKTtcbiAgICAgICAgfSk7XG4gICAgICAgIHRocm93IGVycm9yO1xuICAgICAgfVxuICAgICAgcXVldWVTdHJ1Y3R1cmUoYm91bmRhcnksIHRhc2spO1xuICAgIH0pKTtcbiAgfVxuXG4gIHByaXZhdGUgY3JlYXRlU2libGluZ3Mobm9kZXM6IEtOb2RlLktOb2RlPFJlbmRlclBhcmVudD5bXSwgcGFyZW50PzogUmVuZGVyUGFyZW50LCBtb3VudCA9IG1vdW50cy5nZXQocGFyZW50KSk6IHZvaWQge1xuICAgIGxldCBjdXJyZW50ID0gMDtcbiAgICBjb25zdCBpbml0aWFsU2NvcGUgPSB0aGlzLmludGVycHJldGVyLnNjb3BlO1xuXG4gICAgY29uc3Qgb3duZXIgPSBpbml0aWFsU2NvcGUuZ2V0KFwiJGluc3RhbmNlXCIpPy4kYWJvcnRDb250cm9sbGVyPy5zaWduYWw7XG4gICAgd2hpbGUgKGN1cnJlbnQgPCBub2Rlcy5sZW5ndGggJiYgIW93bmVyPy5hYm9ydGVkKSB7XG4gICAgICBpZiAoZGlzcG9zZWQocGFyZW50KSB8fCAobW91bnQgJiYgbW91bnRzLmdldChwYXJlbnQpICE9PSBtb3VudCkpIGJyZWFrO1xuICAgICAgY29uc3Qgbm9kZSA9IG5vZGVzW2N1cnJlbnQrK107XG4gICAgICBpZiAobm9kZS50eXBlID09PSBcImVsZW1lbnRcIikge1xuICAgICAgICBjb25zdCBlbCA9IG5vZGUgYXMgS05vZGUuRWxlbWVudDtcblxuICAgICAgICAvLyAxLiBQcm9jZXNzIEBsZXQgKGxlYWtzIHRvIHNpYmxpbmdzIGFuZCBhdmFpbGFibGUgdG8gb3RoZXIgZGlyZWN0aXZlcyBvbiB0aGlzIG5vZGUpXG4gICAgICAgIGNvbnN0IGRpcmVjdGl2ZXMgPSBiaW5kaW5ncyhlbCkuZGlyZWN0aXZlcztcbiAgICAgICAgY29uc3QgJGxldCA9IGRpcmVjdGl2ZXNbXCJAbGV0XCJdO1xuICAgICAgICBpZiAoJGxldCkge1xuICAgICAgICAgIGNvbnN0IHNjb3BlID0gdGhpcy5pbnRlcnByZXRlci5zY29wZSA9IG5ldyBMb2NhbFNjb3BlKHRoaXMuaW50ZXJwcmV0ZXIuc2NvcGUpO1xuICAgICAgICAgIGlmIChpbml0aWFsU2NvcGUua2V5ZWQpIHtcbiAgICAgICAgICAgIC8vIEEgZGVjbGFyYXRpb24gY2FuIHByZWNlZGUgYSBmcmFnbWVudCBvciBhbiBlbXB0eSBjb25kaXRpb25hbC5cbiAgICAgICAgICAgIC8vIEtlZXAgaXRzIHJlZnJlc2ggaW4gZG9jdW1lbnQgb3JkZXIgYmVmb3JlIGFueSBkZXBlbmRlbnQgYmluZGluZy5cbiAgICAgICAgICAgIGNvbnN0IG1hcmtlcjogQm91bmROb2RlID0gZG9jdW1lbnQuY3JlYXRlQ29tbWVudChcImxldFwiKTtcbiAgICAgICAgICAgIG1hcmtlci4ka2FzcGVyUmVmcmVzaCA9IHRoaXMuc2NvcGVkUmVmcmVzaCgoKSA9PiB7XG4gICAgICAgICAgICAgIGNvbnN0IG9sZCA9IHNjb3BlLnZhbHVlcztcbiAgICAgICAgICAgICAgc2NvcGUuaW5pdCgpO1xuICAgICAgICAgICAgICB0cnkgeyB0aGlzLmludGVycHJldGVyLmV4ZWN1dGUoJGxldC52YWx1ZSk7IH1cbiAgICAgICAgICAgICAgZmluYWxseSB7XG4gICAgICAgICAgICAgICAgLy8gQSBmYWlsZWQgaW5pdGlhbGl6ZXIgbXVzdCBub3QgZXhwb3NlIGEgc2FtZS1uYW1lZCBwYXJlbnRcbiAgICAgICAgICAgICAgICAvLyBiaW5kaW5nIHRvIGFuIGlucHV0LiBQcmVzZXJ2ZSB0aGUgZWxlbWVudCdzIG93biByZWZlcmVuY2UuXG4gICAgICAgICAgICAgICAgZm9yIChjb25zdCBrZXkgb2YgT2JqZWN0LmtleXMob2xkKSkge1xuICAgICAgICAgICAgICAgICAgaWYgKCEoa2V5IGluIHNjb3BlLnZhbHVlcykpIHNjb3BlLnNldChrZXksIGtleSA9PT0gXCIkcmVmXCIgPyBvbGRba2V5XSA6IHVuZGVmaW5lZCk7XG4gICAgICAgICAgICAgICAgfVxuICAgICAgICAgICAgICB9XG4gICAgICAgICAgICB9KTtcbiAgICAgICAgICAgIGlmICghaW5zZXJ0KHBhcmVudCwgbWFya2VyLCBtb3VudCkpIGJyZWFrO1xuICAgICAgICAgICAgdW50cmFja2VkKCgpID0+IHRoaXMuaW50ZXJwcmV0ZXIuZXhlY3V0ZSgkbGV0LnZhbHVlKSk7XG4gICAgICAgICAgfSBlbHNlIHRoaXMuaW50ZXJwcmV0ZXIuZXhlY3V0ZSgkbGV0LnZhbHVlKTtcbiAgICAgICAgfVxuXG4gICAgICAgIC8vIDIuIFZhbGlkYXRpb246IFN0cnVjdHVyYWwgZGlyZWN0aXZlcyBhcmUgbXV0dWFsbHkgZXhjbHVzaXZlXG4gICAgICAgIGNvbnN0IGlmQXR0ciA9IGRpcmVjdGl2ZXNbXCJAaWZcIl07XG4gICAgICAgIGNvbnN0IGVsc2VpZkF0dHIgPSBkaXJlY3RpdmVzW1wiQGVsc2VpZlwiXTtcbiAgICAgICAgY29uc3QgZWxzZUF0dHIgPSBkaXJlY3RpdmVzW1wiQGVsc2VcIl07XG4gICAgICAgIGNvbnN0ICRlYWNoID0gZGlyZWN0aXZlc1tcIkBlYWNoXCJdO1xuXG4gICAgICAgIGlmICh0aGlzLm1vZGUgPT09IFwiZGV2ZWxvcG1lbnRcIikge1xuICAgICAgICAgIGNvbnN0IHN0cnVjdHVyYWxDb3VudCA9IFtpZkF0dHIsIGVsc2VpZkF0dHIsIGVsc2VBdHRyLCAkZWFjaF0uZmlsdGVyKGEgPT4gYSkubGVuZ3RoO1xuICAgICAgICAgIGlmIChzdHJ1Y3R1cmFsQ291bnQgPiAxKSB7XG4gICAgICAgICAgICB0aGlzLmVycm9yKEtFcnJvckNvZGUuTVVMVElQTEVfU1RSVUNUVVJBTF9ESVJFQ1RJVkVTLCB7fSwgZWwubmFtZSk7XG4gICAgICAgICAgfVxuICAgICAgICB9XG5cbiAgICAgICAgLy8gMy4gUHJvY2VzcyBzdHJ1Y3R1cmFsIGRpcmVjdGl2ZXMgKG9uZSB3aWxsIG1hdGNoIGFuZCBjb250aW51ZSlcbiAgICAgICAgaWYgKCRlYWNoKSB7XG4gICAgICAgICAgdGhpcy5kb0VhY2goJGVhY2gsIGVsLCBwYXJlbnQhKTtcbiAgICAgICAgICBjb250aW51ZTtcbiAgICAgICAgfVxuXG4gICAgICAgIGlmIChpZkF0dHIpIHtcbiAgICAgICAgICBjb25zdCBleHByZXNzaW9uczogSWZFbHNlTm9kZVtdID0gW1tlbCwgaWZBdHRyXV07XG5cbiAgICAgICAgICB3aGlsZSAoY3VycmVudCA8IG5vZGVzLmxlbmd0aCkge1xuICAgICAgICAgICAgY29uc3QgbmV4dCA9IG5vZGVzW2N1cnJlbnRdO1xuICAgICAgICAgICAgaWYgKG5leHQudHlwZSAhPT0gXCJlbGVtZW50XCIpIGJyZWFrO1xuICAgICAgICAgICAgY29uc3QgYXR0cnMgPSBiaW5kaW5ncyhuZXh0IGFzIEtOb2RlLkVsZW1lbnQpLmRpcmVjdGl2ZXM7XG4gICAgICAgICAgICBjb25zdCBhdHRyID0gYXR0cnNbXCJAZWxzZWlmXCJdID8/IGF0dHJzW1wiQGVsc2VcIl07XG4gICAgICAgICAgICBpZiAoYXR0cikge1xuICAgICAgICAgICAgICBleHByZXNzaW9ucy5wdXNoKFtuZXh0IGFzIEtOb2RlLkVsZW1lbnQsIGF0dHIsIGF0dHJzW1wiQGxldFwiXV0pO1xuICAgICAgICAgICAgICBjdXJyZW50ICs9IDE7XG4gICAgICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgICAgICBicmVhaztcbiAgICAgICAgICAgIH1cbiAgICAgICAgICB9XG5cbiAgICAgICAgICB0aGlzLmRvSWYoZXhwcmVzc2lvbnMsIHBhcmVudCEpO1xuICAgICAgICAgIGNvbnRpbnVlO1xuICAgICAgICB9XG4gICAgICAgIGNvbnN0IG1pc3BsYWNlZCA9IGVsc2VpZkF0dHIgPz8gZWxzZUF0dHI7XG4gICAgICAgIGlmIChtaXNwbGFjZWQpIHtcbiAgICAgICAgICB0aGlzLmVycm9yKEtFcnJvckNvZGUuTUlTUExBQ0VEX0NPTkRJVElPTkFMLCB7IG5hbWU6IG1pc3BsYWNlZC5uYW1lLnNsaWNlKDEpIH0sIGVsLm5hbWUpO1xuICAgICAgICB9XG4gICAgICB9XG4gICAgICBub2RlLmFjY2VwdCh0aGlzLCBwYXJlbnQpO1xuICAgIH1cblxuICAgIHRoaXMuaW50ZXJwcmV0ZXIuc2NvcGUgPSBpbml0aWFsU2NvcGU7XG4gIH1cblxuICBwcml2YXRlIGNyZWF0ZUluc3RhbmNlKENsYXNzOiBDb21wb25lbnRDbGFzcywgaG9zdDogTm9kZSwgYXJnczogUmVjb3JkPHN0cmluZywgdW5rbm93bj4pIHtcbiAgICAvLyBGaWVsZCBpbml0aWFsaXplcnMgY2FuIHN1YnNjcmliZSBiZWZvcmUgdGhlIGNvbnN0cnVjdG9yIHJldHVybnMuXG4gICAgY29uc3Qgb3duZXIgPSBuZXcgQWJvcnRDb250cm9sbGVyKCk7XG4gICAgdHJ5IHtcbiAgICAgIGNvbnN0IGluc3RhbmNlID0gdW50cmFja2VkKCgpID0+IG5ldyBDbGFzcyh7XG4gICAgICAgIGFyZ3M6IGFyZ3MsIHJlZjogaG9zdCwgdHJhbnNwaWxlcjogdGhpcywgJGFib3J0Q29udHJvbGxlcjogb3duZXIsXG4gICAgICB9KSk7XG4gICAgICB0aGlzLmJpbmRNZXRob2RzKGluc3RhbmNlKTtcbiAgICAgIChob3N0IGFzIEJvdW5kTm9kZSkuJGthc3Blckluc3RhbmNlID0gaW5zdGFuY2U7XG4gICAgICBpZiAoKGhvc3QgYXMgQm91bmROb2RlKS4ka2FzcGVyRWZmZWN0cyA9PT0gbnVsbCkgZGVzdHJveUluc3RhbmNlKGhvc3QpO1xuICAgICAgcmV0dXJuIGluc3RhbmNlO1xuICAgIH0gY2F0Y2ggKGVycm9yKSB7XG4gICAgICBhYm9ydE93bmVyKG93bmVyKTtcbiAgICAgIHRocm93IGVycm9yO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgY3JlYXRlRWxlbWVudChub2RlOiBLTm9kZS5FbGVtZW50LCBwYXJlbnQ/OiBSZW5kZXJQYXJlbnQpOiBOb2RlIHwgdW5kZWZpbmVkIHtcbiAgICBsZXQgZWxlbWVudDogSFRNTEVsZW1lbnQ7XG4gICAgY29uc3QgbW91bnQgPSBtb3VudHMuZ2V0KHBhcmVudCk7XG4gICAgY29uc3QgcmVzdG9yZVNjb3BlID0gdGhpcy5pbnRlcnByZXRlci5zY29wZTtcbiAgICB0cnkge1xuICAgICAgY29uc3QgYXR0cnMgPSBiaW5kaW5ncyhub2RlKTtcbiAgICAgIGlmIChub2RlLm5hbWUgPT09IFwic2xvdFwiKSB7XG4gICAgICAgIC8vIFByb2plY3QgaW4gdGhlIGNhbGxlcidzIGxleGljYWwgc2NvcGUuIFRoZSBzYW1lIGZpbmFsbHkgYmxvY2tcbiAgICAgICAgLy8gcmVzdG9yZXMgb3VyIHNjb3BlIGZvciBzbG90cywgZWxlbWVudHMgYW5kIGNvbXBvbmVudHMuXG4gICAgICAgIGNvbnN0IG5hbWUgPSBhdHRycy5kaXJlY3RpdmVzW1wiQG5hbWVcIl0/LnZhbHVlID8/IFwiZGVmYXVsdFwiO1xuICAgICAgICBjb25zdCBzbG90ID0gcmVzdG9yZVNjb3BlLmdldChcIiRzbG90c1wiKT8uW25hbWVdO1xuICAgICAgICBpZiAoc2xvdCkge1xuICAgICAgICAgIHRoaXMuaW50ZXJwcmV0ZXIuc2NvcGUgPSByZXN0b3JlU2NvcGUuY2FsbGVyID8/IHJlc3RvcmVTY29wZTtcbiAgICAgICAgICB0aGlzLmNyZWF0ZVNpYmxpbmdzKHNsb3QsIHBhcmVudCk7XG4gICAgICAgIH1cbiAgICAgICAgcmV0dXJuIHVuZGVmaW5lZDtcbiAgICAgIH1cblxuICAgICAgaWYgKG5vZGUubmFtZSA9PT0gXCJ2b2lkXCIpIHtcbiAgICAgICAgaWYgKCFub2RlLnNlbGYpIHRoaXMuY3JlYXRlU2libGluZ3Mobm9kZS5jaGlsZHJlbiwgcGFyZW50KTtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuXG4gICAgICBlbGVtZW50ID0gZG9jdW1lbnQuY3JlYXRlRWxlbWVudChub2RlLm5hbWUpO1xuICAgICAgaWYgKGVsZW1lbnQgaW5zdGFuY2VvZiBIVE1MU2VsZWN0RWxlbWVudCB8fCBzZWxlY3Rpb24uaGFzKHBhcmVudCBpbnN0YW5jZW9mIEJvdW5kYXJ5ID8gcGFyZW50LnBhcmVudCA6IHBhcmVudCkpIHtcbiAgICAgICAgc2VsZWN0aW9uLmFkZChlbGVtZW50KTtcbiAgICAgIH1cbiAgICAgIHJlc3RvcmVTY29wZS5zZXQoXCIkcmVmXCIsIGVsZW1lbnQpO1xuXG4gICAgICBpZiAodGhpcy5yZWdpc3RyeVtub2RlLm5hbWVdKSB7XG4gICAgICAgIGNvbnN0IGFyZ3NBdHRyID0gYXR0cnMuYXJncztcbiAgICAgICAgY29uc3QgYXJncyA9IHVudHJhY2tlZCgoKSA9PiB0aGlzLmNyZWF0ZUNvbXBvbmVudEFyZ3MoYXJnc0F0dHIpKTtcbiAgICAgICAgY29uc3Qgc2xvdHMgPSBjYXB0dXJlU2xvdHMobm9kZS5jaGlsZHJlbik7XG5cbiAgICAgICAgaWYgKCFpbnNlcnQocGFyZW50LCBlbGVtZW50LCBtb3VudCkpIHJldHVybjtcblxuICAgICAgICBpZiAoYXJnc0F0dHIubGVuZ3RoICYmIHJlc3RvcmVTY29wZS5rZXllZCkge1xuICAgICAgICAgIGtleWVkQXJncy5hZGQoYXJncyk7XG4gICAgICAgICAgKGVsZW1lbnQgYXMgQm91bmROb2RlKS4ka2FzcGVyUmVmcmVzaCA9IHRoaXMuc2NvcGVkUmVmcmVzaCgoKSA9PiB7XG4gICAgICAgICAgICBPYmplY3QuYXNzaWduKGFyZ3MsIHRoaXMuY3JlYXRlQ29tcG9uZW50QXJncyhhcmdzQXR0cikpO1xuICAgICAgICAgIH0pO1xuICAgICAgICB9XG5cbiAgICAgICAgY29uc3QgZW50cnkgPSB0aGlzLnJlZ2lzdHJ5W25vZGUubmFtZV07XG4gICAgICAgIGlmIChlbnRyeT8ubGF6eSkge1xuICAgICAgICAgIGNvbnN0IGJyYW5jaCA9IHRoaXMuYnJhbmNoO1xuICAgICAgICAgIG1vdW50TGF6eSh0aGlzLCBlbGVtZW50LCBlbnRyeSwgcmVzdG9yZVNjb3BlLCBicmFuY2gsIChjbHMsIGZhbGxiYWNrLCBhdHRhY2hlZCkgPT4ge1xuICAgICAgICAgICAgY29uc3Qgbm9kZXMgPSBmYWxsYmFjayA/IHBhcnNlQ29tcG9uZW50KGNscykgOiBlbnRyeS5ub2RlcztcbiAgICAgICAgICAgIGNvbnN0IG93bmVyID0gZmFsbGJhY2sgJiYgYnJhbmNoID8geyBib3VuZGFyeTogYnJhbmNoLmJvdW5kYXJ5IH0gOiBicmFuY2g7XG4gICAgICAgICAgICBjb25zdCBpbnN0YW5jZSA9IHRoaXMuY3JlYXRlSW5zdGFuY2UoY2xzLCBlbGVtZW50LCBmYWxsYmFjayA/IHt9IDogYXJncyk7XG4gICAgICAgICAgICBpZiAoYXR0YWNoZWQoKSkgdGhpcy5yZW5kZXJDb21wb25lbnRJbnN0YW5jZShpbnN0YW5jZSwgbm9kZXMsIGVsZW1lbnQsIHJlc3RvcmVTY29wZSwgc2xvdHMsIG93bmVyKTtcbiAgICAgICAgICB9KTtcbiAgICAgICAgICByZXR1cm4gZWxlbWVudDtcbiAgICAgICAgfVxuXG4gICAgICAgIGlmIChlbnRyeT8uY29tcG9uZW50KSB7XG4gICAgICAgICAgY29uc3QgY29tcG9uZW50ID0gdGhpcy5jcmVhdGVJbnN0YW5jZShlbnRyeS5jb21wb25lbnQgYXMgQ29tcG9uZW50Q2xhc3MsIGVsZW1lbnQsIGFyZ3MpO1xuICAgICAgICAgIGlmIChub2RlLm5hbWUgPT09IFwicm91dGVyXCIgJiYgY29tcG9uZW50IGluc3RhbmNlb2YgUm91dGVyKSB7XG4gICAgICAgICAgICBjb25zdCByb3V0ZVNjb3BlID0gbmV3IFNjb3BlKHJlc3RvcmVTY29wZSwgY29tcG9uZW50KTtcbiAgICAgICAgICAgIGNvbXBvbmVudC5zZXRSb3V0ZXModGhpcy5leHRyYWN0Um91dGVzKG5vZGUuY2hpbGRyZW4sIHVuZGVmaW5lZCwgcm91dGVTY29wZSkpO1xuICAgICAgICAgIH1cblxuICAgICAgICAgIHRoaXMucmVuZGVyQ29tcG9uZW50SW5zdGFuY2UoY29tcG9uZW50LCB0aGlzLnJlc29sdmVOb2Rlcyhub2RlLm5hbWUpLCBlbGVtZW50LCByZXN0b3JlU2NvcGUsIHNsb3RzKTtcbiAgICAgICAgfVxuICAgICAgICByZXR1cm4gZWxlbWVudDtcbiAgICAgIH1cblxuICAgICAgZm9yIChjb25zdCBldmVudCBvZiBhdHRycy5ldmVudHMpIHRoaXMuY3JlYXRlRXZlbnRMaXN0ZW5lcihlbGVtZW50LCBldmVudCk7XG4gICAgICBmb3IgKGNvbnN0IGF0dHIgb2YgYXR0cnMucGxhaW4pIGF0dHIuYWNjZXB0KHRoaXMsIGVsZW1lbnQpO1xuICAgICAgZm9yIChjb25zdCBhdHRyIG9mIGF0dHJzLnNob3J0aGFuZCkge1xuICAgICAgICBjb25zdCBpbnN0YW5jZSA9IHJlc3RvcmVTY29wZS5nZXQoXCIkaW5zdGFuY2VcIik7XG4gICAgICAgIGNvbnN0IGJvdW5kYXJ5ID0gdGhpcy5icmFuY2g/LmJvdW5kYXJ5O1xuICAgICAgICBjb25zdCB3cml0ZSA9IGF0dHJpYnV0ZVdyaXRlcihlbGVtZW50LCBhdHRyLm5hbWUuc2xpY2UoMSksIGluc3RhbmNlKTtcbiAgICAgICAgdHJhY2tFZmZlY3QoZWxlbWVudCwgdGhpcy5zY29wZWRFZmZlY3QoYXR0ciwgKCkgPT4ge1xuICAgICAgICAgIGNvbnN0IHZhbHVlID0gdGhpcy5pbnRlcnByZXRlci5leGVjdXRlKGF0dHIudmFsdWUpO1xuICAgICAgICAgIHF1ZXVlVXBkYXRlKGluc3RhbmNlLCAoKSA9PiB7XG4gICAgICAgICAgICBpZiAoIWRpc3Bvc2VkKGVsZW1lbnQpICYmICFib3VuZGFyeT8uYmxvY2tlcikgd3JpdGUodmFsdWUpO1xuICAgICAgICAgIH0sIHdyaXRlKTtcbiAgICAgICAgfSkpO1xuICAgICAgfVxuXG4gICAgICBpZiAoIWluc2VydChwYXJlbnQsIGVsZW1lbnQsIG1vdW50KSkgcmV0dXJuO1xuXG4gICAgICBjb25zdCByZWZBdHRyID0gYXR0cnMuZGlyZWN0aXZlc1tcIkByZWZcIl07XG4gICAgICBpZiAocmVmQXR0cikge1xuICAgICAgICBjb25zdCBwcm9wTmFtZSA9IHJlZkF0dHIudmFsdWUudHJpbSgpO1xuICAgICAgICBjb25zdCBpbnN0YW5jZSA9IHRoaXMuaW50ZXJwcmV0ZXIuc2NvcGUuZ2V0KFwiJGluc3RhbmNlXCIpO1xuICAgICAgICBpZiAoaW5zdGFuY2UpIHtcbiAgICAgICAgICBpbnN0YW5jZVtwcm9wTmFtZV0gPSBlbGVtZW50O1xuICAgICAgICAgIHRyYWNrRWZmZWN0KGVsZW1lbnQsICgpID0+IHtcbiAgICAgICAgICAgIHRyeSB7XG4gICAgICAgICAgICAgIGlmIChpbnN0YW5jZVtwcm9wTmFtZV0gPT09IGVsZW1lbnQpIGluc3RhbmNlW3Byb3BOYW1lXSA9IHVuZGVmaW5lZDtcbiAgICAgICAgICAgIH0gY2F0Y2ggKGVycm9yKSB7XG4gICAgICAgICAgICAgIGhhbmRsZUVycm9yKGVycm9yLCBcInJlbmRlclwiLCBpbnN0YW5jZSk7XG4gICAgICAgICAgICB9XG4gICAgICAgICAgfSk7XG4gICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgdGhpcy5pbnRlcnByZXRlci5zY29wZS5zZXQocHJvcE5hbWUsIGVsZW1lbnQpO1xuICAgICAgICB9XG4gICAgICB9XG5cbiAgICAgIGlmICghbm9kZS5zZWxmKSB0aGlzLmNyZWF0ZVNpYmxpbmdzKG5vZGUuY2hpbGRyZW4sIGVsZW1lbnQpO1xuICAgICAgY29uc3QgYmluZGluZyA9IGF0dHJzLmRpcmVjdGl2ZXNbXCJAYmluZFwiXTtcbiAgICAgIGlmIChiaW5kaW5nKSB7XG4gICAgICAgIGJpbmRDb250cm9sKGVsZW1lbnQsICgpID0+IHRoaXMuaW50ZXJwcmV0ZXIuZXhlY3V0ZShiaW5kaW5nLnZhbHVlKSwgZm4gPT4gdGhpcy5zY29wZWRFZmZlY3QoYmluZGluZywgZm4pKTtcbiAgICAgIH1cbiAgICAgIC8vIFNlbGVjdHMgY2Fubm90IGFwcGx5IHRoZSBpbml0aWFsIHZhbHVlIHVudGlsIHRoZWlyIG9wdGlvbnMgZXhpc3QuXG4gICAgICBpZiAoIWJpbmRpbmcgJiYgZWxlbWVudCBpbnN0YW5jZW9mIEhUTUxTZWxlY3RFbGVtZW50KSBzeW5jQ29udHJvbChlbGVtZW50KTtcbiAgICAgIHJldHVybiBlbGVtZW50O1xuICAgIH0gY2F0Y2ggKGUpIHtcbiAgICAgIC8vIEF0dHJpYnV0ZSBiaW5kaW5ncyBtYXkgYWxyZWFkeSBleGlzdCBiZWZvcmUgdGhlIGVsZW1lbnQgaXMgaW5zZXJ0ZWQuXG4gICAgICBpZiAoZWxlbWVudCkgcmVtb3ZlTm9kZShlbGVtZW50KTtcbiAgICAgIHRocm93IGVsZW1lbnRFcnJvcihlLCBub2RlLm5hbWUpO1xuICAgIH0gZmluYWxseSB7XG4gICAgICB0aGlzLmludGVycHJldGVyLnNjb3BlID0gcmVzdG9yZVNjb3BlO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgY3JlYXRlQ29tcG9uZW50QXJncyhhcmdzOiBLTm9kZS5BdHRyaWJ1dGVbXSk6IFJlY29yZDxzdHJpbmcsIGFueT4ge1xuICAgIGNvbnN0IHJlc3VsdDogUmVjb3JkPHN0cmluZywgYW55PiA9IHt9O1xuICAgIGZvciAoY29uc3QgYXJnIG9mIGFyZ3MpIHtcbiAgICAgIGNvbnN0IGtleSA9IGFyZy5uYW1lLnNwbGl0KFwiOlwiKVsxXTtcbiAgICAgIGlmICh0aGlzLm1vZGUgPT09IFwiZGV2ZWxvcG1lbnRcIiAmJiAvXm9uL2kudGVzdChrZXkpICYmXG4gICAgICAgICAgL15cXHMqW1xcdyQuXStcXHMqXFwoLipcXClcXHMqJC8udGVzdChhcmcudmFsdWUpICYmICFhcmcudmFsdWUuaW5jbHVkZXMoXCI9PlwiKSkge1xuICAgICAgICBjb25zb2xlLndhcm4oYFtLYXNwZXJdIEA6JHtrZXl9PVwiJHthcmcudmFsdWV9XCIgcnVucyBkdXJpbmcgcmVuZGVyLiBQYXNzIGEgaGFuZGxlci5gKTtcbiAgICAgIH1cbiAgICAgIHJlc3VsdFtrZXldID0gdGhpcy5pbnRlcnByZXRlci5leGVjdXRlKGFyZy52YWx1ZSk7XG4gICAgfVxuICAgIHJldHVybiByZXN1bHQ7XG4gIH1cblxuICAvLyBBIHBlbmRpbmcgcmVzdWx0IG11c3Qgbm90IGhvbGQgdGhlIGV2ZW50J3Mgcm93IHNjb3BlIGFmdGVyIHJlbW92YWwuXG4gIHByaXZhdGUgZXZlbnRSZXBvcnRlcihpbnN0YW5jZTogQ29tcG9uZW50LCBhdHRyOiBLTm9kZS5BdHRyaWJ1dGUpIHtcbiAgICByZXR1cm4gKGVycm9yOiB1bmtub3duKSA9PiBoYW5kbGVFcnJvcihiaW5kaW5nRXJyb3IoZXJyb3IsIGluc3RhbmNlLCBhdHRyLCB0aGlzLm1vZGUpLCBcImV2ZW50XCIsIGluc3RhbmNlKTtcbiAgfVxuXG4gIHByaXZhdGUgY3JlYXRlRXZlbnRMaXN0ZW5lcihlbGVtZW50OiBOb2RlLCBhdHRyOiBLTm9kZS5BdHRyaWJ1dGUpOiB2b2lkIHtcbiAgICBjb25zdCBvd25lciA9IHRoaXMuaW50ZXJwcmV0ZXIuc2NvcGU7XG4gICAgY29uc3QgaW5zdGFuY2UgPSBvd25lci5nZXQoXCIkaW5zdGFuY2VcIik7XG4gICAgYmluZEV2ZW50KGVsZW1lbnQsIGF0dHIubmFtZSwgaW5zdGFuY2U/LiRhYm9ydENvbnRyb2xsZXI/LnNpZ25hbCwgZXZlbnQgPT4ge1xuICAgICAgY29uc3QgbGlzdGVuZXJTY29wZSA9IG5ldyBDYWxsYmFja1Njb3BlKG93bmVyLCB7ICRldmVudDogZXZlbnQgfSk7XG4gICAgICBjb25zdCByZXBvcnQgPSB0aGlzLmV2ZW50UmVwb3J0ZXIoaW5zdGFuY2UsIGF0dHIpO1xuICAgICAgdHJ5IHtcbiAgICAgICAgdGhpcy5pbnRlcnByZXRlci5leGVjdXRlKGF0dHIudmFsdWUsIGxpc3RlbmVyU2NvcGUsIGZhbHNlLCByZXN1bHQgPT4gb2JzZXJ2ZVJlc3VsdChyZXN1bHQsIGluc3RhbmNlLCByZXBvcnQpKTtcbiAgICAgIH0gY2F0Y2ggKGVycm9yKSB7XG4gICAgICAgIHJlcG9ydChlcnJvcik7XG4gICAgICB9XG4gICAgfSk7XG4gIH1cblxuICAvLyBUaGUgZGV2ZWxvcG1lbnQgaG90LXJlcGxhY2VtZW50IGVuZ2luZSBkaXNwb3NlcyBhIGhvc3QgaW5kZXBlbmRlbnRseS5cbiAgcHJpdmF0ZSBkZXN0cm95SW5zdGFuY2Uobm9kZTogTm9kZSkgeyBkZXN0cm95SW5zdGFuY2Uobm9kZSk7IH1cblxuICBwdWJsaWMgZGVzdHJveShjb250YWluZXI6IEVsZW1lbnQpOiB2b2lkIHtcbiAgICBmb3IgKGNvbnN0IGNoaWxkIG9mIEFycmF5LmZyb20oY29udGFpbmVyLmNoaWxkTm9kZXMpKSBkZXN0cm95Tm9kZShjaGlsZCk7XG4gIH1cblxuICBwdWJsaWMgbW91bnRSb290KGNvbnRhaW5lcjogRWxlbWVudCwgdGFnOiBzdHJpbmcsIGFyZ3M6IFJlY29yZDxzdHJpbmcsIHVua25vd24+ID0ge30pIHtcbiAgICBjb25zdCBub2RlcyA9IHRoaXMucmVzb2x2ZU5vZGVzKHRhZyk7XG4gICAgY29uc3QgQ2xhc3MgPSB0aGlzLnJlZ2lzdHJ5W3RhZ10uY29tcG9uZW50IGFzIENvbXBvbmVudENsYXNzO1xuICAgIHJldHVybiB0aGlzLm1vdW50SG9zdChjb250YWluZXIsIHRhZywgQ2xhc3MsIGFyZ3MsIG5vZGVzKTtcbiAgfVxuXG4gIHB1YmxpYyBtb3VudENvbXBvbmVudChDbGFzczogQ29tcG9uZW50Q2xhc3MsIGNvbnRhaW5lcjogSFRNTEVsZW1lbnQsIHBhcmFtczogUmVjb3JkPHN0cmluZywgc3RyaW5nPiA9IHt9LCBjdXJyZW50PzogKCkgPT4gYm9vbGVhbik6IHZvaWQge1xuICAgIGNvbnN0IG5vZGVzID0gcGFyc2VDb21wb25lbnQoQ2xhc3MpO1xuICAgIHRoaXMubW91bnRIb3N0KGNvbnRhaW5lciwgXCJkaXZcIiwgQ2xhc3MsIHsgcGFyYW1zOiBwYXJhbXMgfSwgbm9kZXMsIGN1cnJlbnQpO1xuICB9XG5cbiAgcHJpdmF0ZSBtb3VudEhvc3QoY29udGFpbmVyOiBFbGVtZW50LCB0YWc6IHN0cmluZywgQ2xhc3M6IENvbXBvbmVudENsYXNzLCBhcmdzOiBSZWNvcmQ8c3RyaW5nLCB1bmtub3duPiwgbm9kZXM6IEtOb2RlLktOb2RlW10sIGN1cnJlbnQ/OiAoKSA9PiBib29sZWFuKSB7XG4gICAgY29uc3QgaG9zdCA9IGRvY3VtZW50LmNyZWF0ZUVsZW1lbnQodGFnKTtcbiAgICBjb25zdCBtb3VudCA9IGNsYWltKGNvbnRhaW5lcik7XG4gICAgY29uc3Qgc3RhbGUgPSAoKSA9PiBtb3VudHMuZ2V0KGNvbnRhaW5lcikgIT09IG1vdW50IHx8IChjdXJyZW50ICYmICFjdXJyZW50KCkpO1xuICAgIGNvbnN0IGluc3RhbmNlID0gdGhpcy5jcmVhdGVJbnN0YW5jZShDbGFzcywgaG9zdCwgYXJncyk7XG4gICAgLy8gQSBjb25zdHJ1Y3RvciBvciBvbkRlc3Ryb3kgaG9vayBjYW4gc3luY2hyb25vdXNseSBuYXZpZ2F0ZSBhZ2Fpbi5cbiAgICBpZiAoc3RhbGUoKSkge1xuICAgICAgdGhpcy5kZXN0cm95SW5zdGFuY2UoaG9zdCk7XG4gICAgICByZXR1cm47XG4gICAgfVxuICAgIGNvbnN0IHByZXZpb3VzID0gY29udGFpbmVyLmZpcnN0Q2hpbGQ7XG4gICAgdGhpcy5kZXN0cm95KGNvbnRhaW5lcik7XG4gICAgaWYgKHN0YWxlKCkpIHtcbiAgICAgIGlmIChwcmV2aW91cz8ucGFyZW50Tm9kZSA9PT0gY29udGFpbmVyKSBwcmV2aW91cy5yZW1vdmUoKTtcbiAgICAgIHRoaXMuZGVzdHJveUluc3RhbmNlKGhvc3QpO1xuICAgICAgcmV0dXJuO1xuICAgIH1cbiAgICBjb250YWluZXIucmVwbGFjZUNoaWxkcmVuKGhvc3QpO1xuICAgIHRyeSB7XG4gICAgICB0aGlzLnJlbmRlckNvbXBvbmVudEluc3RhbmNlKGluc3RhbmNlLCBub2RlcywgaG9zdCk7XG4gICAgICByZXR1cm4gaW5zdGFuY2U7XG4gICAgfSBjYXRjaCAoZXJyb3IpIHtcbiAgICAgIGhvc3QucmVtb3ZlKCk7XG4gICAgICB0aHJvdyBlcnJvcjtcbiAgICB9XG4gIH1cblxuICBwdWJsaWMgZXh0cmFjdFJvdXRlcyhjaGlsZHJlbjogS05vZGUuS05vZGVbXSwgcGFyZW50R3VhcmQ/OiAoKSA9PiBQcm9taXNlPGJvb2xlYW4+LCBzY29wZT86IFNjb3BlKTogUm91dGVDb25maWdbXSB7XG4gICAgcmV0dXJuIHRlbXBsYXRlUm91dGVzKGNoaWxkcmVuLCBzb3VyY2UgPT4gdGhpcy5pbnRlcnByZXRlci5leGVjdXRlKHNvdXJjZSwgc2NvcGUpLCBwYXJlbnRHdWFyZCA/IFtwYXJlbnRHdWFyZF0gOiBbXSk7XG4gIH1cblxuICBwdWJsaWMgdmlzaXREb2N0eXBlS05vZGUoX25vZGU6IEtOb2RlLkRvY3R5cGUpOiB2b2lkIHtcbiAgICByZXR1cm47XG4gICAgLy8gcmV0dXJuIGRvY3VtZW50LmltcGxlbWVudGF0aW9uLmNyZWF0ZURvY3VtZW50VHlwZShcImh0bWxcIiwgXCJcIiwgXCJcIik7XG4gIH1cblxuICBwdWJsaWMgZXJyb3IoY29kZTogS0Vycm9yQ29kZVR5cGUsIGFyZ3M6IGFueSwgdGFnTmFtZT86IHN0cmluZyk6IHZvaWQge1xuICAgIGlmICh0eXBlb2YgYXJncyA9PT0gXCJzdHJpbmdcIikgYXJncyA9IHsgbWVzc2FnZTogYXJncy5yZXBsYWNlKFwiUnVudGltZSBFcnJvcjogXCIsIFwiXCIpIH07XG4gICAgdGhyb3cgbmV3IEthc3BlckVycm9yKGNvZGUsIGFyZ3MsIHsgdGFnOiB0YWdOYW1lIH0pO1xuICB9XG59XG4iLCJpbXBvcnQgeyBDb21wb25lbnRDbGFzcywgQ29tcG9uZW50UmVnaXN0cnkgfSBmcm9tIFwiLi9jb21wb25lbnRcIjtcbmltcG9ydCB7IFRlbXBsYXRlUGFyc2VyIH0gZnJvbSBcIi4vdGVtcGxhdGUtcGFyc2VyXCI7XG5pbXBvcnQgeyBUcmFuc3BpbGVyIH0gZnJvbSBcIi4vdHJhbnNwaWxlclwiO1xuaW1wb3J0ICogYXMgS0Vycm9yQ29kZSBmcm9tIFwiLi90eXBlcy9jb2Rlc1wiO1xuaW1wb3J0IHsgS2FzcGVyRXJyb3IgfSBmcm9tIFwiLi90eXBlcy9lcnJvclwiO1xuaW1wb3J0IHR5cGUgeyBFcnJvckhhbmRsZXJGbiB9IGZyb20gXCIuL2Vycm9yLWhhbmRsZXJcIjtcblxuZnVuY3Rpb24gaW1wb3J0ZWQobTogUmVjb3JkPHN0cmluZywgQ29tcG9uZW50Q2xhc3M+KSB7XG4gIHJldHVybiBPYmplY3QudmFsdWVzKG0pWzBdO1xufVxuXG5leHBvcnQgZnVuY3Rpb24gbGF6eShcbiAgaW1wb3J0ZXI6ICgpID0+IFByb21pc2U8UmVjb3JkPHN0cmluZywgQ29tcG9uZW50Q2xhc3M+PlxuKTogeyBjb21wb25lbnQ6ICgpID0+IFByb21pc2U8Q29tcG9uZW50Q2xhc3M+OyBsYXp5OiB0cnVlIH0ge1xuICByZXR1cm4ge1xuICAgIGxhenk6IHRydWUsXG4gICAgY29tcG9uZW50OiAoKSA9PiBpbXBvcnRlcigpLnRoZW4oaW1wb3J0ZWQpLFxuICB9O1xufVxuXG5leHBvcnQgZnVuY3Rpb24gZXhlY3V0ZShzb3VyY2U6IHN0cmluZyk6IHN0cmluZyB7XG4gIGNvbnN0IHBhcnNlciA9IG5ldyBUZW1wbGF0ZVBhcnNlcigpO1xuICB0cnkge1xuICAgIGNvbnN0IG5vZGVzID0gcGFyc2VyLnBhcnNlKHNvdXJjZSk7XG4gICAgcmV0dXJuIEpTT04uc3RyaW5naWZ5KG5vZGVzKTtcbiAgfSBjYXRjaCAoZSkge1xuICAgIHJldHVybiBKU09OLnN0cmluZ2lmeShbZSBpbnN0YW5jZW9mIEVycm9yID8gZS5tZXNzYWdlIDogU3RyaW5nKGUpXSk7XG4gIH1cbn1cblxuZXhwb3J0IGZ1bmN0aW9uIHRyYW5zcGlsZShcbiAgc291cmNlOiBzdHJpbmcsXG4gIGVudGl0eT86IHsgW2tleTogc3RyaW5nXTogYW55IH0sXG4gIGNvbnRhaW5lcj86IEhUTUxFbGVtZW50LFxuICByZWdpc3RyeT86IENvbXBvbmVudFJlZ2lzdHJ5XG4pOiBOb2RlIHtcbiAgY29uc3QgcGFyc2VyID0gbmV3IFRlbXBsYXRlUGFyc2VyKCk7XG4gIGNvbnN0IG5vZGVzID0gcGFyc2VyLnBhcnNlKHNvdXJjZSk7XG4gIGNvbnN0IHRyYW5zcGlsZXIgPSBuZXcgVHJhbnNwaWxlcih7IHJlZ2lzdHJ5OiByZWdpc3RyeSB8fCB7fSB9KTtcbiAgY29uc3QgcmVzdWx0ID0gdHJhbnNwaWxlci50cmFuc3BpbGUobm9kZXMsIGVudGl0eSB8fCB7fSwgY29udGFpbmVyKTtcbiAgcmV0dXJuIHJlc3VsdDtcbn1cblxuZXhwb3J0IGludGVyZmFjZSBLYXNwZXJDb25maWcge1xuICByb290Pzogc3RyaW5nIHwgSFRNTEVsZW1lbnQ7XG4gIGVudHJ5Pzogc3RyaW5nO1xuICBhcmdzPzogUmVjb3JkPHN0cmluZywgdW5rbm93bj47XG4gIHJlZ2lzdHJ5OiBDb21wb25lbnRSZWdpc3RyeTtcbiAgbW9kZT86IFwiZGV2ZWxvcG1lbnRcIiB8IFwicHJvZHVjdGlvblwiO1xuICBvbkVycm9yPzogRXJyb3JIYW5kbGVyRm47XG59XG5cbmV4cG9ydCBmdW5jdGlvbiBib290c3RyYXAoY29uZmlnOiBLYXNwZXJDb25maWcpIHtcbiAgY29uc3Qgcm9vdCA9XG4gICAgdHlwZW9mIGNvbmZpZy5yb290ID09PSBcInN0cmluZ1wiXG4gICAgICA/IGRvY3VtZW50LnF1ZXJ5U2VsZWN0b3IoY29uZmlnLnJvb3QpXG4gICAgICA6IGNvbmZpZy5yb290O1xuXG4gIGlmICghcm9vdCkge1xuICAgIHRocm93IG5ldyBLYXNwZXJFcnJvcihcbiAgICAgIEtFcnJvckNvZGUuUk9PVF9FTEVNRU5UX05PVF9GT1VORCxcbiAgICAgIHsgcm9vdDogY29uZmlnLnJvb3QgfVxuICAgICk7XG4gIH1cblxuICBjb25zdCBlbnRyeVRhZyA9IGNvbmZpZy5lbnRyeSB8fCBcImthc3Blci1hcHBcIjtcbiAgaWYgKCFjb25maWcucmVnaXN0cnlbZW50cnlUYWddKSB7XG4gICAgdGhyb3cgbmV3IEthc3BlckVycm9yKFxuICAgICAgS0Vycm9yQ29kZS5FTlRSWV9DT01QT05FTlRfTk9UX0ZPVU5ELFxuICAgICAgeyB0YWc6IGVudHJ5VGFnIH1cbiAgICApO1xuICB9XG5cbiAgY29uc3QgdHJhbnNwaWxlciA9IG5ldyBUcmFuc3BpbGVyKHsgcmVnaXN0cnk6IGNvbmZpZy5yZWdpc3RyeSwgb25FcnJvcjogY29uZmlnLm9uRXJyb3IgfSk7XG5cbiAgaWYgKGNvbmZpZy5tb2RlKSB7XG4gICAgdHJhbnNwaWxlci5tb2RlID0gY29uZmlnLm1vZGU7XG4gIH1cblxuICByZXR1cm4gdHJhbnNwaWxlci5tb3VudFJvb3Qocm9vdCwgZW50cnlUYWcsIGNvbmZpZy5hcmdzKTtcbn1cbiIsImltcG9ydCB0eXBlIHsgQ29tcG9uZW50LCBDb21wb25lbnRDbGFzcywgQ29tcG9uZW50UmVnaXN0cnkgfSBmcm9tIFwiLi9jb21wb25lbnRcIjtcbmltcG9ydCB7IGJvb3RzdHJhcCB9IGZyb20gXCIuL2thc3BlclwiO1xuaW1wb3J0IHsgc2lnbmFsLCB0eXBlIFNpZ25hbCB9IGZyb20gXCIuL3NpZ25hbFwiO1xuXG5leHBvcnQgaW50ZXJmYWNlIEVsZW1lbnRPcHRpb25zIHtcbiAgYXR0cmlidXRlcz86IHJlYWRvbmx5IHN0cmluZ1tdO1xuICByZWdpc3RyeT86IENvbXBvbmVudFJlZ2lzdHJ5O1xuICBtb2RlPzogXCJkZXZlbG9wbWVudFwiIHwgXCJwcm9kdWN0aW9uXCI7XG59XG5cbi8qKiBBZGFwdCBhIGNvbXBvbmVudCB0byB0aGUgbmF0aXZlIEN1c3RvbSBFbGVtZW50cyByZWdpc3RyeSBpbiBhIGJyb3dzZXIuICovXG5leHBvcnQgZnVuY3Rpb24ga2FzcGVyRWxlbWVudChjb21wb25lbnQ6IENvbXBvbmVudENsYXNzLCBvcHRpb25zOiBFbGVtZW50T3B0aW9ucyA9IHt9KTogdHlwZW9mIEhUTUxFbGVtZW50IHtcbiAgY29uc3QgbmFtZXMgPSBbLi4ubmV3IFNldChvcHRpb25zLmF0dHJpYnV0ZXMgPz8gW10pXTtcbiAgcmV0dXJuIGNsYXNzIGV4dGVuZHMgSFRNTEVsZW1lbnQge1xuICAgIHN0YXRpYyBvYnNlcnZlZEF0dHJpYnV0ZXMgPSBuYW1lcztcbiAgICBwcml2YXRlIGFwcD86IENvbXBvbmVudDtcbiAgICBwcml2YXRlIG1vdW50aW5nID0gZmFsc2U7XG4gICAgcHJpdmF0ZSBpbnB1dHM6IFJlY29yZDxzdHJpbmcsIFNpZ25hbDxzdHJpbmcgfCBudWxsPj4gPSBPYmplY3QuY3JlYXRlKG51bGwpO1xuXG4gICAgY29ubmVjdGVkQ2FsbGJhY2soKSB7XG4gICAgICBpZiAodGhpcy5tb3VudGluZyB8fCAhdGhpcy5pc0Nvbm5lY3RlZCkgcmV0dXJuO1xuICAgICAgLy8gQW4gZW5jbG9zaW5nIGFwcCBjYW4gdGVhciBkb3duIG91ciBob3N0IGJlZm9yZSBkaXNjb25uZWN0IHNldHRsZXMuXG4gICAgICBpZiAodGhpcy5hcHAgJiYgIXRoaXMuYXBwLiRhYm9ydENvbnRyb2xsZXIuc2lnbmFsLmFib3J0ZWQpIHJldHVybjtcbiAgICAgIHRoaXMubW91bnRpbmcgPSB0cnVlO1xuICAgICAgdGhpcy5hcHAgPSB1bmRlZmluZWQ7XG4gICAgICB0aGlzLmlucHV0cyA9IE9iamVjdC5jcmVhdGUobnVsbCk7XG4gICAgICB0cnkge1xuICAgICAgICBmb3IgKGNvbnN0IG5hbWUgb2YgbmFtZXMpIHRoaXMuaW5wdXRzW25hbWVdID0gc2lnbmFsKHRoaXMuZ2V0QXR0cmlidXRlKG5hbWUpKTtcbiAgICAgICAgdGhpcy5hcHAgPSBib290c3RyYXAoe1xuICAgICAgICAgIHJvb3Q6IHRoaXMsXG4gICAgICAgICAgZW50cnk6IFwia2FzcGVyXCIsXG4gICAgICAgICAgcmVnaXN0cnk6IHsgLi4ub3B0aW9ucy5yZWdpc3RyeSwga2FzcGVyOiB7IGNvbXBvbmVudDogY29tcG9uZW50IH0gfSxcbiAgICAgICAgICBhcmdzOiB0aGlzLmlucHV0cyxcbiAgICAgICAgICBtb2RlOiBvcHRpb25zLm1vZGUsXG4gICAgICAgIH0pO1xuICAgICAgfSBmaW5hbGx5IHtcbiAgICAgICAgdGhpcy5tb3VudGluZyA9IGZhbHNlO1xuICAgICAgfVxuICAgIH1cblxuICAgIGF0dHJpYnV0ZUNoYW5nZWRDYWxsYmFjayhuYW1lOiBzdHJpbmcsIF9vbGRWYWx1ZTogc3RyaW5nIHwgbnVsbCwgdmFsdWU6IHN0cmluZyB8IG51bGwpIHtcbiAgICAgIGlmICh0aGlzLmlucHV0c1tuYW1lXSkgdGhpcy5pbnB1dHNbbmFtZV0udmFsdWUgPSB2YWx1ZTtcbiAgICB9XG5cbiAgICBkaXNjb25uZWN0ZWRDYWxsYmFjaygpIHtcbiAgICAgIC8vIEEgc3luY2hyb25vdXMgRE9NIG1vdmUgYWxzbyB0cmlnZ2VycyBkaXNjb25uZWN0IGFuZCByZWNvbm5lY3QuXG4gICAgICBjb25zdCBwcmV2aW91cyA9IHRoaXMuYXBwO1xuICAgICAgcXVldWVNaWNyb3Rhc2soKCkgPT4ge1xuICAgICAgICBjb25zdCBhcHAgPSB0aGlzLmFwcDtcbiAgICAgICAgaWYgKCFhcHApIHJldHVybjtcbiAgICAgICAgaWYgKHRoaXMuaXNDb25uZWN0ZWQpIHtcbiAgICAgICAgICBpZiAoYXBwID09PSBwcmV2aW91cyAmJiBhcHAuJGFib3J0Q29udHJvbGxlci5zaWduYWwuYWJvcnRlZCkgdGhpcy5jb25uZWN0ZWRDYWxsYmFjaygpO1xuICAgICAgICAgIHJldHVybjtcbiAgICAgICAgfVxuICAgICAgICB0aGlzLmFwcCA9IHVuZGVmaW5lZDtcbiAgICAgICAgdGhpcy5pbnB1dHMgPSBPYmplY3QuY3JlYXRlKG51bGwpO1xuICAgICAgICBhcHAudHJhbnNwaWxlcj8uZGVzdHJveSh0aGlzKTtcbiAgICAgICAgLy8gQSBkZXN0cm95IGhvb2sgbWF5IGhhdmUgcmVjb25uZWN0ZWQgYW5kIG1vdW50ZWQgYSBzdWNjZXNzb3IuXG4gICAgICAgIGlmICghdGhpcy5hcHApIHRoaXMucmVwbGFjZUNoaWxkcmVuKCk7XG4gICAgICB9KTtcbiAgICB9XG4gIH07XG59XG4iXSwibmFtZXMiOlsic2V0dGxlIiwicGVuZGluZyIsImZsdXNoIiwiS0Vycm9yQ29kZS5DSVJDVUxBUl9DT01QVVRFRCIsIndhdGNoIiwiZGlzcG9zZWQiLCJmYWlsdXJlcyIsInJhd0VmZmVjdCIsInJhd0NvbXB1dGVkIiwiU2V0IiwiVGVtcGxhdGUiLCJTdHJpbmciLCJOdW1iZXIiLCJQaXBlbGluZSIsIkRlYnVnIiwiTmV3IiwiVHlwZW9mIiwiVm9pZCIsIlRva2VuVHlwZS5Fb2YiLCJLRXJyb3JDb2RlLlVORVhQRUNURURfVE9LRU4iLCJUb2tlblR5cGUuSWRlbnRpZmllciIsIlRva2VuVHlwZS5XaXRoIiwiVG9rZW5UeXBlLk9mIiwiRXhwci5FYWNoIiwiVG9rZW5UeXBlLlNlbWljb2xvbiIsIlRva2VuVHlwZS5FcXVhbCIsIkV4cHIuQmluYXJ5IiwiRXhwci5WYXJpYWJsZSIsIkV4cHIuQXNzaWduIiwiRXhwci5HZXQiLCJFeHByLlNldCIsIktFcnJvckNvZGUuSU5WQUxJRF9MVkFMVUUiLCJUb2tlblR5cGUuUGlwZWxpbmUiLCJFeHByLlBpcGVsaW5lIiwiVG9rZW5UeXBlLlF1ZXN0aW9uIiwiVG9rZW5UeXBlLkNvbG9uIiwiRXhwci5UZXJuYXJ5IiwiVG9rZW5UeXBlLlF1ZXN0aW9uUXVlc3Rpb24iLCJFeHByLk51bGxDb2FsZXNjaW5nIiwiTm9kZSIsIlRva2VuVHlwZS5BbmQiLCJUb2tlblR5cGUuT3IiLCJFeHByLkxvZ2ljYWwiLCJUb2tlblR5cGUuVHlwZW9mIiwiVG9rZW5UeXBlLk1pbnVzIiwiVG9rZW5UeXBlLkJhbmciLCJUb2tlblR5cGUuVGlsZGUiLCJUb2tlblR5cGUuRG9sbGFyIiwiVG9rZW5UeXBlLlBsdXNQbHVzIiwiVG9rZW5UeXBlLk1pbnVzTWludXMiLCJFeHByLlR5cGVvZiIsIkV4cHIuVW5hcnkiLCJFeHByLlBvc3RmaXgiLCJUb2tlblR5cGUuTmV3IiwiVG9rZW5UeXBlLlF1ZXN0aW9uRG90IiwiVG9rZW5UeXBlLkxlZnRQYXJlbiIsIlRva2VuVHlwZS5SaWdodFBhcmVuIiwiRXhwci5OZXciLCJFeHByLkNhbGwiLCJUb2tlblR5cGUuTGVmdEJyYWNrZXQiLCJUb2tlblR5cGUuUmlnaHRCcmFja2V0IiwiVG9rZW5UeXBlLkRvdCIsIkV4cHIuS2V5IiwiVG9rZW5UeXBlLkNvbW1hIiwiVG9rZW5UeXBlLkFycm93IiwiVG9rZW5UeXBlLkRvdERvdERvdCIsIkV4cHIuU3ByZWFkIiwiVG9rZW5UeXBlLlJpZ2h0QnJhY2UiLCJUb2tlblR5cGUuRmFsc2UiLCJFeHByLkxpdGVyYWwiLCJUb2tlblR5cGUuVHJ1ZSIsIlRva2VuVHlwZS5OdWxsIiwiVG9rZW5UeXBlLlVuZGVmaW5lZCIsIlRva2VuVHlwZS5OdW1iZXIiLCJUb2tlblR5cGUuU3RyaW5nIiwiVG9rZW5UeXBlLlRlbXBsYXRlIiwiRXhwci5UZW1wbGF0ZSIsIkV4cHIuQXJyb3dGdW5jdGlvbiIsIkV4cHIuR3JvdXBpbmciLCJUb2tlblR5cGUuTGVmdEJyYWNlIiwiRXhwci5MaXN0IiwiVG9rZW5UeXBlLlZvaWQiLCJFeHByLlZvaWQiLCJUb2tlblR5cGUuRGVidWciLCJFeHByLkRlYnVnIiwiS0Vycm9yQ29kZS5FWFBFQ1RFRF9FWFBSRVNTSU9OIiwiRXhwci5EaWN0aW9uYXJ5IiwiS0Vycm9yQ29kZS5JTlZBTElEX0RJQ1RJT05BUllfS0VZIiwiS0Vycm9yQ29kZS5VTlRFUk1JTkFURURfU1RSSU5HIiwiVXRpbHMuaXNEaWdpdCIsIlV0aWxzLmlzQWxwaGFOdW1lcmljIiwiVXRpbHMuaXNBbHBoYSIsIktFcnJvckNvZGUuVU5URVJNSU5BVEVEX0NPTU1FTlQiLCJLRXJyb3JDb2RlLlVORVhQRUNURURfQ0hBUkFDVEVSIiwiaW1wb3J0ZWQiLCJQYXJzZXIiLCJLRXJyb3JDb2RlLk5PVF9BX0ZVTkNUSU9OIiwiS0Vycm9yQ29kZS5JTlZBTElEX1BSRUZJWF9SVkFMVUUiLCJLRXJyb3JDb2RlLklOVkFMSURfUE9TVEZJWF9MVkFMVUUiLCJUb2tlblR5cGUuTWludXNFcXVhbCIsIlRva2VuVHlwZS5TbGFzaCIsIlRva2VuVHlwZS5TbGFzaEVxdWFsIiwiVG9rZW5UeXBlLlN0YXIiLCJUb2tlblR5cGUuU3RhckVxdWFsIiwiVG9rZW5UeXBlLlBlcmNlbnQiLCJUb2tlblR5cGUuUGVyY2VudEVxdWFsIiwiVG9rZW5UeXBlLlBsdXMiLCJUb2tlblR5cGUuUGx1c0VxdWFsIiwiVG9rZW5UeXBlLlBpcGUiLCJUb2tlblR5cGUuQ2FyZXQiLCJUb2tlblR5cGUuR3JlYXRlciIsIlRva2VuVHlwZS5HcmVhdGVyRXF1YWwiLCJUb2tlblR5cGUuTGVzcyIsIlRva2VuVHlwZS5MZXNzRXF1YWwiLCJUb2tlblR5cGUuRXF1YWxFcXVhbCIsIlRva2VuVHlwZS5FcXVhbEVxdWFsRXF1YWwiLCJUb2tlblR5cGUuQmFuZ0VxdWFsIiwiVG9rZW5UeXBlLkJhbmdFcXVhbEVxdWFsIiwiVG9rZW5UeXBlLkluc3RhbmNlb2YiLCJUb2tlblR5cGUuSW4iLCJUb2tlblR5cGUuTGVmdFNoaWZ0IiwiVG9rZW5UeXBlLlJpZ2h0U2hpZnQiLCJLRXJyb3JDb2RlLlVOS05PV05fQklOQVJZX09QRVJBVE9SIiwiS0Vycm9yQ29kZS5VTktOT1dOX1VOQVJZX09QRVJBVE9SIiwiS0Vycm9yQ29kZS5OT1RfQV9DTEFTUyIsIm9ic2VydmUiLCJFbGVtZW50IiwiS0Vycm9yQ29kZS5VTkVYUEVDVEVEX0VPRiIsIktFcnJvckNvZGUuVU5FWFBFQ1RFRF9DTE9TSU5HX1RBRyIsIk5vZGUuRG9jdHlwZSIsIktFcnJvckNvZGUuRVhQRUNURURfQ0xPU0lOR19UQUciLCJLRXJyb3JDb2RlLkVYUEVDVEVEX1RBR19OQU1FIiwiS0Vycm9yQ29kZS5FWFBFQ1RFRF9DTE9TSU5HX0JSQUNLRVQiLCJOb2RlLkVsZW1lbnQiLCJLRXJyb3JDb2RlLkJMQU5LX0FUVFJJQlVURV9OQU1FIiwiTm9kZS5BdHRyaWJ1dGUiLCJOb2RlLlRleHQiLCJjYXVzZSIsIktFcnJvckNvZGUuUlVOVElNRV9FUlJPUiIsImVmZmVjdHMiLCJLRXJyb3JDb2RlLk1JU1NJTkdfUkVRVUlSRURfQVRUUiIsInNpZ25hbCIsInJlbW92ZSIsImZhaWx1cmUiLCJjb250ZW50IiwicGFyZW50IiwiS0Vycm9yQ29kZS5NVUxUSVBMRV9TVFJVQ1RVUkFMX0RJUkVDVElWRVMiLCJLRXJyb3JDb2RlLk1JU1BMQUNFRF9DT05ESVRJT05BTCIsIktFcnJvckNvZGUuUk9PVF9FTEVNRU5UX05PVF9GT1VORCIsIktFcnJvckNvZGUuRU5UUllfQ09NUE9ORU5UX05PVF9GT1VORCJdLCJtYXBwaW5ncyI6IkFBV0EsSUFBSSxnQkFBdUM7QUFPM0MsU0FBUyxVQUFVLE9BQWdCO0FBQ2pDLE1BQUk7QUFBRSxXQUFPLGlCQUFpQixRQUFRLFFBQVEsSUFBSSxNQUFNLE9BQU8sS0FBSyxDQUFDO0FBQUEsRUFBRyxRQUNsRTtBQUFFLFdBQU8sSUFBSSxNQUFNLGVBQWU7QUFBQSxFQUFHO0FBQzdDO0FBR0EsTUFBTSwrQkFBK0IsUUFBQTtBQUlyQyxTQUFTLE9BQU8sS0FBc0Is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
