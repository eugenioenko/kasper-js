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
  let abort = options?.signal;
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
    } catch (error) {
      request.commit?.({ error });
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
  return owner.$abortController;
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
  const children = firstChild(node) && Array.from(childNodes(node));
  destroyInstance(node);
  if (effects2) for (const stop of effects2) stop();
  if (node.$kasperRefresh) delete node.$kasperRefresh;
  if (node.$kasperEnd) delete node.$kasperEnd;
  if (children) for (const child of children) destroyNode(child);
}
function parentMethods(node) {
  return "tagName" in node ? Element.prototype : node;
}
function replaceChildren(container, ...nodes) {
  parentMethods(container).replaceChildren.apply(container, nodes);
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
function syncControl(element) {
  updates.get(element)?.();
}
function valueChanged(element, owner) {
  if (element instanceof HTMLOptionElement) optionsChanged(element, owner);
  else if (element instanceof HTMLInputElement) syncControl(element);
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
function set(element, key, value) {
  if (value == null) Element.prototype.removeAttribute.call(element, key);
  else Element.prototype.setAttribute.call(element, key, value);
}
function attributeWriter(element, name, owner) {
  const bases = name === "attr" ? /* @__PURE__ */ new Map() : void 0;
  const style = name === "style" ? Element.prototype.getAttribute.call(element, name) : null;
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
        set(element, key, base);
        const declaration = Reflect.get(HTMLElement.prototype, "style", element);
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
    if (key === "checked" && element instanceof HTMLInputElement) element.checked = !absent;
    if (key === "value" && (element instanceof HTMLInputElement || element instanceof HTMLTextAreaElement || element instanceof HTMLSelectElement)) {
      selected = absent ? "" : value;
      controlValue(element, selected);
    }
    const text = value == null || value === false ? null : String(value);
    if (Element.prototype.getAttribute.call(element, key) !== text) set(element, key, text);
    if (key === "value") valueChanged(element, owner);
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
      if (!bases.has(key)) bases.set(key, Element.prototype.getAttribute.call(element, key));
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
    if (element.$kasperEffects !== null && parentNode(element)) return true;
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
        replaceChildren(element);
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
      } catch (error) {
        if (group) remove(group);
        if (syncMount) throw error;
        failure2 ?? (failure2 = { error });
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
            replaceChildren(element);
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
          replaceChildren(element);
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
    replaceChildren(container);
    this.bindMethods(entity);
    const scope = instanceScope(entity);
    try {
      this.renderIn(scope, void 0, () => inMount(() => this.createSiblings(nodes, container, mount), mount));
      return container;
    } catch (error) {
      if (mounts.get(container) === mount) this.destroy(container);
      if (mounts.get(container) === mount) replaceChildren(container);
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
      if (node.name === "value") valueChanged(element, this.interpreter.scope.get("$instance"));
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
    } catch (error) {
      detach(host);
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
//# sourceMappingURL=data:application/json;charset=utf-8;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoia2FzcGVyLmpzIiwic291cmNlcyI6WyIuLi9zcmMvZXJyb3ItaGFuZGxlci50cyIsIi4uL3NyYy9hYm9ydC50cyIsIi4uL3NyYy90eXBlcy9jb2Rlcy50cyIsIi4uL3NyYy90eXBlcy9lcnJvci1jb2Rlcy50cyIsIi4uL3NyYy90eXBlcy9lcnJvci50cyIsIi4uL3NyYy9zaWduYWwudHMiLCIuLi9zcmMvcmVzb3VyY2UudHMiLCIuLi9zcmMvY29tcG9uZW50LnRzIiwiLi4vc3JjL3R5cGVzL2V4cHJlc3Npb25zLnRzIiwiLi4vc3JjL3R5cGVzL3Rva2VuLnRzIiwiLi4vc3JjL3R5cGVzL3Rva2VuLWlkcy50cyIsIi4uL3NyYy9leHByZXNzaW9uLXBhcnNlci50cyIsIi4uL3NyYy9pbnRlcnBvbGF0aW9uLnRzIiwiLi4vc3JjL3V0aWxzLnRzIiwiLi4vc3JjL3NjYW5uZXIudHMiLCIuLi9zcmMvc2NvcGUudHMiLCIuLi9zcmMvaW50ZXJwcmV0ZXIudHMiLCIuLi9zcmMvdHlwZXMvbm9kZXMudHMiLCIuLi9zcmMvdGVtcGxhdGUtcGFyc2VyLnRzIiwiLi4vc3JjL2RpYWdub3N0aWNzLnRzIiwiLi4vc3JjL2RvbS1saWZlY3ljbGUudHMiLCIuLi9zcmMvcm91dGVyLnRzIiwiLi4vc3JjL2V2ZW50cy50cyIsIi4uL3NyYy9zY2hlZHVsZXIudHMiLCIuLi9zcmMvY29udHJvbHMudHMiLCIuLi9zcmMvYXR0cmlidXRlcy50cyIsIi4uL3NyYy9sYXp5LnRzIiwiLi4vc3JjL2JvdW5kYXJ5LnRzIiwiLi4vc3JjL2tleWVkLnRzIiwiLi4vc3JjL3RlbXBsYXRlLWJpbmRpbmdzLnRzIiwiLi4vc3JjL3RyYW5zcGlsZXIudHMiLCIuLi9zcmMva2FzcGVyLnRzIiwiLi4vc3JjL2VsZW1lbnRzLnRzIl0sInNvdXJjZXNDb250ZW50IjpbIi8vLyA8cmVmZXJlbmNlIGxpYj1cImVzMjAyMS53ZWFrcmVmXCIgLz5cblxuaW1wb3J0IHR5cGUgeyBDb21wb25lbnQgfSBmcm9tIFwiLi9jb21wb25lbnRcIjtcblxuZXhwb3J0IHR5cGUgRXJyb3JQaGFzZSA9ICdyZW5kZXInIHwgJ3dhdGNoZXInIHwgJ2V2ZW50JztcblxuZXhwb3J0IHR5cGUgRXJyb3JIYW5kbGVyRm4gPSAoXG4gIGVycm9yOiBFcnJvcixcbiAgY29udGV4dDogeyBjb21wb25lbnQ/OiBhbnk7IHBoYXNlOiBFcnJvclBoYXNlIH1cbikgPT4gdm9pZDtcblxubGV0IGdsb2JhbEhhbmRsZXI6IEVycm9ySGFuZGxlckZuIHwgbnVsbCA9IG51bGw7XG5cbmV4cG9ydCBmdW5jdGlvbiBzZXRFcnJvckhhbmRsZXIoaGFuZGxlcjogRXJyb3JIYW5kbGVyRm4gfCB1bmRlZmluZWQpOiB2b2lkIHtcbiAgZ2xvYmFsSGFuZGxlciA9IGhhbmRsZXIgPz8gbnVsbDtcbn1cblxuLy8gVGhyb3duIHZhbHVlcyBtYXkgbGFjayBhIHByb3RvdHlwZSBvciB0aHJvdyBkdXJpbmcgY29udmVyc2lvbi5cbmZ1bmN0aW9uIG5vcm1hbGl6ZShlcnJvcjogdW5rbm93bikge1xuICB0cnkgeyByZXR1cm4gZXJyb3IgaW5zdGFuY2VvZiBFcnJvciA/IGVycm9yIDogbmV3IEVycm9yKFN0cmluZyhlcnJvcikpOyB9XG4gIGNhdGNoIHsgcmV0dXJuIG5ldyBFcnJvcihcIlVua25vd24gZXJyb3JcIik7IH1cbn1cblxudHlwZSBSZXBvcnQgPSAoZXJyb3I6IHVua25vd24pID0+IHZvaWQ7XG5jb25zdCBoYW5kbGVycyA9IC8qIEBfX1BVUkVfXyAqLyBuZXcgV2Vha01hcDxvYmplY3QsIFdlYWtNYXA8V2Vha1JlZjxvYmplY3Q+LCBSZXBvcnQ+PigpO1xuXG4vLyBBIHBlbmRpbmcgcHJvbWlzZSBjYW4gb3V0bGl2ZSBhbiBlbnRpcmUgYXBwLiBLZWVwIHRoZSByZXBvcnRlciBhbGl2ZSBvbmx5XG4vLyB3aGlsZSBib3RoIGl0cyBvd25lciBhbmQgdGhpcyBwYXJ0aWN1bGFyIHByb21pc2UgcmVhY3Rpb24gYXJlIHJlYWNoYWJsZS5cbmZ1bmN0aW9uIHJlamVjdChyZWY6IFdlYWtSZWY8b2JqZWN0PiwgZXJyb3I6IHVua25vd24pIHtcbiAgY29uc3Qgb3duZXIgPSByZWYuZGVyZWYoKTtcbiAgaWYgKG93bmVyKSBoYW5kbGVycy5nZXQob3duZXIpPy5nZXQocmVmKT8uKGVycm9yKTtcbn1cblxuLy8gS2VlcCBhd2FpdCBpbiBpdHMgb3duIGZyYW1lIHNvIGEgc3VzcGVuZGVkIGNvbnRpbnVhdGlvbiBjYW5ub3QgcmV0YWluIHRoZVxuLy8gb3duZXIuIE5hdGl2ZSBhc3NpbWlsYXRpb24gYWxzbyBoYW5kbGVzIHRoZW5hYmxlcyB3aXRob3V0IHJlYWRpbmcgdGhlbiB0d2ljZS5cbmFzeW5jIGZ1bmN0aW9uIHNldHRsZShyZXN1bHQ6IHVua25vd24sIHJlcG9ydDogUmVwb3J0KSB7XG4gIHRyeSB7IGF3YWl0IHJlc3VsdDsgfSBjYXRjaCAoZXJyb3IpIHsgcmVwb3J0KGVycm9yKTsgfVxufVxuXG5mdW5jdGlvbiByZW5kZXJGYWlsdXJlKG93bmVyOiBvYmplY3QgfCB1bmRlZmluZWQsIGVycm9yOiB1bmtub3duKSB7XG4gIGhhbmRsZUVycm9yKGVycm9yLCBcInJlbmRlclwiLCBvd25lcik7XG59XG5cbmV4cG9ydCBmdW5jdGlvbiBvYnNlcnZlUmVzdWx0KHJlc3VsdDogdW5rbm93biwgb3duZXI/OiBvYmplY3QsIHJlcG9ydD86IFJlcG9ydCkge1xuICBpZiAoIXJlc3VsdCB8fCAodHlwZW9mIHJlc3VsdCAhPT0gXCJvYmplY3RcIiAmJiB0eXBlb2YgcmVzdWx0ICE9PSBcImZ1bmN0aW9uXCIpKSByZXR1cm47XG4gIC8vIEF2b2lkIHNjaGVkdWxpbmcgd29yayBmb3Igc3luY2hyb25vdXMgb2JqZWN0IHJlc3VsdHMuIEZvciBhIGN1c3RvbVxuICAvLyB0aGVuYWJsZSwgcmVhZCB0aGUgbWV0aG9kIG9uY2UgYW5kIGtlZXAgb25seSBpdHMgYWRvcHRlZCBwcm9taXNlLlxuICB0cnkge1xuICAgIGlmICghKHJlc3VsdCBpbnN0YW5jZW9mIFByb21pc2UpKSB7XG4gICAgICBjb25zdCB0aGVuID0gKHJlc3VsdCBhcyBQcm9taXNlTGlrZTx1bmtub3duPikudGhlbjtcbiAgICAgIGlmICh0eXBlb2YgdGhlbiAhPT0gXCJmdW5jdGlvblwiKSByZXR1cm47XG4gICAgICByZXN1bHQgPSBQcm9taXNlLnJlc29sdmUoeyB0aGVuOiBGdW5jdGlvbi5wcm90b3R5cGUuYmluZC5jYWxsKHRoZW4sIHJlc3VsdCkgfSk7XG4gICAgfVxuICB9IGNhdGNoIChlcnJvcikge1xuICAgIHJlc3VsdCA9IFByb21pc2UucmVqZWN0KGVycm9yKTtcbiAgfVxuICByZXBvcnQgPz89IHJlbmRlckZhaWx1cmUuYmluZChudWxsLCBvd25lcik7XG4gIGlmIChvd25lciAmJiB0eXBlb2YgV2Vha1JlZiAhPT0gXCJ1bmRlZmluZWRcIikge1xuICAgIGxldCBwZW5kaW5nID0gaGFuZGxlcnMuZ2V0KG93bmVyKTtcbiAgICBpZiAoIXBlbmRpbmcpIGhhbmRsZXJzLnNldChvd25lciwgcGVuZGluZyA9IG5ldyBXZWFrTWFwKCkpO1xuICAgIGNvbnN0IHJlZiA9IG5ldyBXZWFrUmVmKG93bmVyKTtcbiAgICBwZW5kaW5nLnNldChyZWYsIHJlcG9ydCk7XG4gICAgLy8gQSBjbG9zdXJlIGhlcmUgY2FuIGNhcHR1cmUgb3duZXIgYWZ0ZXIgbWluaWZpZXIgaW5saW5pbmcuXG4gICAgcmVwb3J0ID0gcmVqZWN0LmJpbmQobnVsbCwgcmVmKTtcbiAgfVxuICB2b2lkIHNldHRsZShyZXN1bHQsIHJlcG9ydCk7XG59XG5cbmV4cG9ydCBmdW5jdGlvbiBydW5UYXNrKGluc3RhbmNlOiBDb21wb25lbnQgfCB1bmRlZmluZWQsIHRhc2s6ICgoKSA9PiB2b2lkKSB8IFwib25DaGFuZ2VzXCIgfCBcIm9uUmVuZGVyXCIgfCBcIm9uRGVzdHJveVwiKSB7XG4gIHRyeSB7XG4gICAgb2JzZXJ2ZVJlc3VsdCh0eXBlb2YgdGFzayA9PT0gXCJmdW5jdGlvblwiID8gdGFzaygpIDogaW5zdGFuY2VbdGFza10/LigpLCBpbnN0YW5jZSk7XG4gIH0gY2F0Y2ggKGVycm9yKSB7XG4gICAgaGFuZGxlRXJyb3IoZXJyb3IsIFwicmVuZGVyXCIsIGluc3RhbmNlKTtcbiAgfVxufVxuXG5leHBvcnQgZnVuY3Rpb24gaGFuZGxlRXJyb3IoZXJyb3I6IHVua25vd24sIHBoYXNlOiBFcnJvclBoYXNlLCBjb21wb25lbnQ/OiBhbnkpOiB2b2lkIHtcbiAgY29uc3QgZXJyID0gbm9ybWFsaXplKGVycm9yKTtcbiAgY29uc3QgbG9nID0gKCkgPT4ge1xuICAgIHRyeSB7IGNvbnNvbGUuZXJyb3IoYFtLYXNwZXJdIEVycm9yIGR1cmluZyAke3BoYXNlfTpgLCBlcnIpOyB9XG4gICAgY2F0Y2ggeyAvKiBhIGJyb2tlbiBsb2dnZXIgbXVzdCBub3QgaW50ZXJydXB0IG90aGVyIGFwcGxpY2F0aW9ucyAqLyB9XG4gIH07XG4gIGNvbnN0IGZhbGxiYWNrID0gKCkgPT4ge1xuICAgIHRyeSB7XG4gICAgICBjb25zdCBoYW5kbGVyID0gY29tcG9uZW50Py50cmFuc3BpbGVyPy5vbkVycm9yID8/IGdsb2JhbEhhbmRsZXI7XG4gICAgICBpZiAoaGFuZGxlcikgcmV0dXJuIG9ic2VydmVSZXN1bHQoaGFuZGxlcihlcnIsIHsgY29tcG9uZW50OiBjb21wb25lbnQsIHBoYXNlOiBwaGFzZSB9KSwgY29tcG9uZW50LCBsb2cpO1xuICAgIH0gY2F0Y2ggeyAvKiBsb2cgdGhlIG9yaWdpbmFsIGZhaWx1cmUgKi8gfVxuICAgIGxvZygpO1xuICB9O1xuICB0cnkge1xuICAgIGNvbnN0IGxvY2FsID0gY29tcG9uZW50Py5vbkVycm9yO1xuICAgIGlmICh0eXBlb2YgbG9jYWwgPT09IFwiZnVuY3Rpb25cIikgcmV0dXJuIG9ic2VydmVSZXN1bHQoUmVmbGVjdC5hcHBseShsb2NhbCwgY29tcG9uZW50LCBbZXJyLCBwaGFzZV0pLCBjb21wb25lbnQsIGZhbGxiYWNrKTtcbiAgfSBjYXRjaCB7IC8qIHRyeSB0aGUgYXBwbGljYXRpb24gaGFuZGxlciAqLyB9XG4gIGZhbGxiYWNrKCk7XG59XG4iLCIvLyBWOCBtYXkga2VlcCBldmVyeSByZWNlaXZlciBvbiB0aGUgY2FsbCBzdGFjayByZWFjaGFibGUgdmlhIHNpZ25hbC5yZWFzb24uXG4vLyBSZXNvbHZlIHRoZSBsYXp5IHN0YWNrIGJlZm9yZSBzaGFyaW5nIGEgZnJlc2ggY2FuY2VsbGF0aW9uIHdpdGggbGlzdGVuZXJzLlxuZXhwb3J0IGZ1bmN0aW9uIGFib3J0T3duZXIob3duZXI/OiBBYm9ydENvbnRyb2xsZXIpIHtcbiAgaWYgKCFvd25lcikgcmV0dXJuO1xuICBjb25zdCByZWFzb24gPSBuZXcgRE9NRXhjZXB0aW9uKFwiT3BlcmF0aW9uIGFib3J0ZWRcIiwgXCJBYm9ydEVycm9yXCIpO1xuICB0cnkgeyB2b2lkIHJlYXNvbi5zdGFjazsgfSBjYXRjaCB7IC8qIGN1c3RvbSBzdGFjayBmb3JtYXR0ZXIgKi8gfVxuICBvd25lci5hYm9ydChyZWFzb24pO1xufVxuXG5leHBvcnQgZnVuY3Rpb24gb25BYm9ydChzaWduYWw6IEFib3J0U2lnbmFsIHwgdW5kZWZpbmVkLCBzdG9wOiAoKSA9PiB2b2lkKSB7XG4gIGlmIChzaWduYWw/LmFib3J0ZWQpIHN0b3AoKTtcbiAgZWxzZSBzaWduYWw/LmFkZEV2ZW50TGlzdGVuZXIoXCJhYm9ydFwiLCBzdG9wLCB7IG9uY2U6IHRydWUgfSk7XG59XG4iLCIvLyBHZW5lcmF0ZWQgZnJvbSBlcnJvci1jb2Rlcy50cyBieSBwbnBtIGdlbmVyYXRvci5cbmV4cG9ydCBjb25zdCBST09UX0VMRU1FTlRfTk9UX0ZPVU5EID0gXCJLMDAxLTFcIjtcbmV4cG9ydCBjb25zdCBFTlRSWV9DT01QT05FTlRfTk9UX0ZPVU5EID0gXCJLMDAxLTJcIjtcbmV4cG9ydCBjb25zdCBVTlRFUk1JTkFURURfQ09NTUVOVCA9IFwiSzAwMi0xXCI7XG5leHBvcnQgY29uc3QgVU5URVJNSU5BVEVEX1NUUklORyA9IFwiSzAwMi0yXCI7XG5leHBvcnQgY29uc3QgVU5FWFBFQ1RFRF9DSEFSQUNURVIgPSBcIkswMDItM1wiO1xuZXhwb3J0IGNvbnN0IFVORVhQRUNURURfRU9GID0gXCJLMDAzLTFcIjtcbmV4cG9ydCBjb25zdCBVTkVYUEVDVEVEX0NMT1NJTkdfVEFHID0gXCJLMDAzLTJcIjtcbmV4cG9ydCBjb25zdCBFWFBFQ1RFRF9UQUdfTkFNRSA9IFwiSzAwMy0zXCI7XG5leHBvcnQgY29uc3QgRVhQRUNURURfQ0xPU0lOR19CUkFDS0VUID0gXCJLMDAzLTRcIjtcbmV4cG9ydCBjb25zdCBFWFBFQ1RFRF9DTE9TSU5HX1RBRyA9IFwiSzAwMy01XCI7XG5leHBvcnQgY29uc3QgQkxBTktfQVRUUklCVVRFX05BTUUgPSBcIkswMDMtNlwiO1xuZXhwb3J0IGNvbnN0IE1JU1BMQUNFRF9DT05ESVRJT05BTCA9IFwiSzAwMy03XCI7XG5leHBvcnQgY29uc3QgRFVQTElDQVRFX0lGID0gXCJLMDAzLThcIjtcbmV4cG9ydCBjb25zdCBNVUxUSVBMRV9TVFJVQ1RVUkFMX0RJUkVDVElWRVMgPSBcIkswMDMtOVwiO1xuZXhwb3J0IGNvbnN0IFVORVhQRUNURURfVE9LRU4gPSBcIkswMDQtMVwiO1xuZXhwb3J0IGNvbnN0IElOVkFMSURfTFZBTFVFID0gXCJLMDA0LTJcIjtcbmV4cG9ydCBjb25zdCBFWFBFQ1RFRF9FWFBSRVNTSU9OID0gXCJLMDA0LTNcIjtcbmV4cG9ydCBjb25zdCBJTlZBTElEX0RJQ1RJT05BUllfS0VZID0gXCJLMDA0LTRcIjtcbmV4cG9ydCBjb25zdCBJTlZBTElEX1BPU1RGSVhfTFZBTFVFID0gXCJLMDA1LTFcIjtcbmV4cG9ydCBjb25zdCBVTktOT1dOX0JJTkFSWV9PUEVSQVRPUiA9IFwiSzAwNS0yXCI7XG5leHBvcnQgY29uc3QgSU5WQUxJRF9QUkVGSVhfUlZBTFVFID0gXCJLMDA1LTNcIjtcbmV4cG9ydCBjb25zdCBVTktOT1dOX1VOQVJZX09QRVJBVE9SID0gXCJLMDA1LTRcIjtcbmV4cG9ydCBjb25zdCBOT1RfQV9GVU5DVElPTiA9IFwiSzAwNS01XCI7XG5leHBvcnQgY29uc3QgTk9UX0FfQ0xBU1MgPSBcIkswMDUtNlwiO1xuZXhwb3J0IGNvbnN0IENJUkNVTEFSX0NPTVBVVEVEID0gXCJLMDA2LTFcIjtcbmV4cG9ydCBjb25zdCBSVU5USU1FX0VSUk9SID0gXCJLMDA3LTFcIjtcbmV4cG9ydCBjb25zdCBNSVNTSU5HX1JFUVVJUkVEX0FUVFIgPSBcIkswMDctMlwiO1xuIiwiLy8gUHVibGljIG5hbWVzLCB2YWx1ZXMgYW5kIGVudW1lcmF0aW9uIG9yZGVyLiBSdW4gcG5wbSBnZW5lcmF0b3IgYWZ0ZXIgZWRpdGluZy5cbmV4cG9ydCBjb25zdCBLRXJyb3JDb2RlID0ge1xuICAvLyBCb290c3RyYXBcbiAgUk9PVF9FTEVNRU5UX05PVF9GT1VORDogXCJLMDAxLTFcIixcbiAgRU5UUllfQ09NUE9ORU5UX05PVF9GT1VORDogXCJLMDAxLTJcIixcbiAgLy8gU2Nhbm5lclxuICBVTlRFUk1JTkFURURfQ09NTUVOVDogXCJLMDAyLTFcIixcbiAgVU5URVJNSU5BVEVEX1NUUklORzogXCJLMDAyLTJcIixcbiAgVU5FWFBFQ1RFRF9DSEFSQUNURVI6IFwiSzAwMi0zXCIsXG4gIC8vIFRlbXBsYXRlIFBhcnNlclxuICBVTkVYUEVDVEVEX0VPRjogXCJLMDAzLTFcIixcbiAgVU5FWFBFQ1RFRF9DTE9TSU5HX1RBRzogXCJLMDAzLTJcIixcbiAgRVhQRUNURURfVEFHX05BTUU6IFwiSzAwMy0zXCIsXG4gIEVYUEVDVEVEX0NMT1NJTkdfQlJBQ0tFVDogXCJLMDAzLTRcIixcbiAgRVhQRUNURURfQ0xPU0lOR19UQUc6IFwiSzAwMy01XCIsXG4gIEJMQU5LX0FUVFJJQlVURV9OQU1FOiBcIkswMDMtNlwiLFxuICBNSVNQTEFDRURfQ09ORElUSU9OQUw6IFwiSzAwMy03XCIsXG4gIERVUExJQ0FURV9JRjogXCJLMDAzLThcIixcbiAgTVVMVElQTEVfU1RSVUNUVVJBTF9ESVJFQ1RJVkVTOiBcIkswMDMtOVwiLFxuICAvLyBFeHByZXNzaW9uIFBhcnNlclxuICBVTkVYUEVDVEVEX1RPS0VOOiBcIkswMDQtMVwiLFxuICBJTlZBTElEX0xWQUxVRTogXCJLMDA0LTJcIixcbiAgRVhQRUNURURfRVhQUkVTU0lPTjogXCJLMDA0LTNcIixcbiAgSU5WQUxJRF9ESUNUSU9OQVJZX0tFWTogXCJLMDA0LTRcIixcbiAgLy8gSW50ZXJwcmV0ZXJcbiAgSU5WQUxJRF9QT1NURklYX0xWQUxVRTogXCJLMDA1LTFcIixcbiAgVU5LTk9XTl9CSU5BUllfT1BFUkFUT1I6IFwiSzAwNS0yXCIsXG4gIElOVkFMSURfUFJFRklYX1JWQUxVRTogXCJLMDA1LTNcIixcbiAgVU5LTk9XTl9VTkFSWV9PUEVSQVRPUjogXCJLMDA1LTRcIixcbiAgTk9UX0FfRlVOQ1RJT046IFwiSzAwNS01XCIsXG4gIE5PVF9BX0NMQVNTOiBcIkswMDUtNlwiLFxuICAvLyBSZWFjdGl2aXR5XG4gIENJUkNVTEFSX0NPTVBVVEVEOiBcIkswMDYtMVwiLFxuICAvLyBSdW50aW1lXG4gIFJVTlRJTUVfRVJST1I6IFwiSzAwNy0xXCIsXG4gIE1JU1NJTkdfUkVRVUlSRURfQVRUUjogXCJLMDA3LTJcIixcbn0gYXMgY29uc3Q7XG4iLCJpbXBvcnQgdHlwZSB7IEtFcnJvckNvZGUgfSBmcm9tIFwiLi9lcnJvci1jb2Rlc1wiO1xuZXhwb3J0IHsgS0Vycm9yQ29kZSB9IGZyb20gXCIuL2Vycm9yLWNvZGVzXCI7XG5cbmV4cG9ydCB0eXBlIEtFcnJvckNvZGVUeXBlID0gKHR5cGVvZiBLRXJyb3JDb2RlKVtrZXlvZiB0eXBlb2YgS0Vycm9yQ29kZV07XG5cbmV4cG9ydCBjb25zdCBFcnJvclRlbXBsYXRlczogUmVjb3JkPEtFcnJvckNvZGVUeXBlLCAoYXJnczogYW55KSA9PiBzdHJpbmc+ID0ge1xuICBcIkswMDEtMVwiOiAoYSkgPT4gYFJvb3QgZWxlbWVudCBub3QgZm91bmQ6ICR7YS5yb290fWAsXG4gIFwiSzAwMS0yXCI6IChhKSA9PiBgRW50cnkgY29tcG9uZW50IDwke2EudGFnfT4gbm90IGZvdW5kIGluIHJlZ2lzdHJ5LmAsXG4gIFxuICBcIkswMDItMVwiOiAoKSA9PiAnVW50ZXJtaW5hdGVkIGNvbW1lbnQuIEV4cGVjdGVkIFwiKi9cIicsXG4gIFwiSzAwMi0yXCI6IChhKSA9PiBgVW50ZXJtaW5hdGVkIHN0cmluZy4gRXhwZWN0ZWQgJHthLnF1b3RlfWAsXG4gIFwiSzAwMi0zXCI6IChhKSA9PiBgVW5leHBlY3RlZCBjaGFyYWN0ZXIgJyR7YS5jaGFyfSdgLFxuXG4gIFwiSzAwMy0xXCI6IChhKSA9PiBgVW5leHBlY3RlZCBlbmQgb2YgZmlsZS4gJHthLmVvZkVycm9yfWAsXG4gIFwiSzAwMy0yXCI6ICgpID0+IFwiVW5leHBlY3RlZCBjbG9zaW5nIHRhZ1wiLFxuICBcIkswMDMtM1wiOiAoKSA9PiBcIkV4cGVjdGVkIGEgdGFnIG5hbWVcIixcbiAgXCJLMDAzLTRcIjogKCkgPT4gXCJFeHBlY3RlZCBjbG9zaW5nIHRhZyA+XCIsXG4gIFwiSzAwMy01XCI6IChhKSA9PiBgRXhwZWN0ZWQgPC8ke2EubmFtZX0+YCxcbiAgXCJLMDAzLTZcIjogKCkgPT4gXCJCbGFuayBhdHRyaWJ1dGUgbmFtZVwiLFxuICBcIkswMDMtN1wiOiAoYSkgPT4gYEAke2EubmFtZX0gbXVzdCBiZSBwcmVjZWRlZCBieSBhbiBAaWYgb3IgQGVsc2VpZiBibG9jay5gLFxuICBcIkswMDMtOFwiOiAoKSA9PiBcIlVzZSBvbmx5IG9uZSBvZiBAaWYsIEBlbHNlaWYgb3IgQGVsc2UgcGVyIGVsZW1lbnQuXCIsXG4gIFwiSzAwMy05XCI6ICgpID0+IFwiTXVsdGlwbGUgc3RydWN0dXJhbCBkaXJlY3RpdmVzLiBOZXN0IEBpZiBhbmQgQGVhY2ggdXNpbmcgPHZvaWQ+LlwiLFxuXG4gIFwiSzAwNC0xXCI6IChhKSA9PiBgJHthLm1lc3NhZ2V9LCB1bmV4cGVjdGVkIHRva2VuIFwiJHthLnRva2VufVwiYCxcbiAgXCJLMDA0LTJcIjogKCkgPT4gXCJJbnZhbGlkIGFzc2lnbm1lbnQgdGFyZ2V0LlwiLFxuICBcIkswMDQtM1wiOiAoYSkgPT4gYEV4cGVjdGVkIGV4cHJlc3Npb24sIHVuZXhwZWN0ZWQgdG9rZW4gXCIke2EudG9rZW59XCJgLFxuICBcIkswMDQtNFwiOiAoYSkgPT4gYEV4cGVjdGVkIGEgc3RyaW5nLCBudW1iZXIgb3IgaWRlbnRpZmllciBhcyBrZXksIHVuZXhwZWN0ZWQgdG9rZW4gJHthLnRva2VufWAsXG5cbiAgXCJLMDA1LTFcIjogKGEpID0+IGBJbnZhbGlkIHBvc3RmaXggdGFyZ2V0OiAke2EuZW50aXR5fWAsXG4gIFwiSzAwNS0yXCI6IChhKSA9PiBgVW5rbm93biBiaW5hcnkgb3BlcmF0b3IgJHthLm9wZXJhdG9yfWAsXG4gIFwiSzAwNS0zXCI6IChhKSA9PiBgSW52YWxpZCBwcmVmaXggdGFyZ2V0OiAke2EucmlnaHR9YCxcbiAgXCJLMDA1LTRcIjogKGEpID0+IGBVbmtub3duIHVuYXJ5IG9wZXJhdG9yICR7YS5vcGVyYXRvcn1gLFxuICBcIkswMDUtNVwiOiAoYSkgPT4gYCR7YS5jYWxsZWV9IGlzIG5vdCBhIGZ1bmN0aW9uYCxcbiAgXCJLMDA1LTZcIjogKGEpID0+IGAnJHthLmNsYXp6fScgaXMgbm90IGEgY29uc3RydWN0b3IuYCxcblxuICBcIkswMDYtMVwiOiAoKSA9PiBcIkNpcmN1bGFyIGRlcGVuZGVuY3kgZGV0ZWN0ZWQgaW4gY29tcHV0ZWQgc2lnbmFsXCIsXG5cbiAgXCJLMDA3LTFcIjogKGEpID0+IGEubWVzc2FnZSxcbiAgXCJLMDA3LTJcIjogKGEpID0+IGEubWVzc2FnZSxcbn07XG5cbmZ1bmN0aW9uIGNvZGVTbmlwcGV0KHNvdXJjZTogc3RyaW5nLCBsaW5lOiBudW1iZXIsIGNvbDogbnVtYmVyKTogc3RyaW5nIHtcbiAgY29uc3QgbGluZXMgPSBzb3VyY2Uuc3BsaXQoXCJcXG5cIik7XG4gIGNvbnN0IGVycm9yTGluZSA9IGxpbmUgLSAxO1xuICBjb25zdCBzdGFydCA9IE1hdGgubWF4KDAsIGVycm9yTGluZSAtIDIpO1xuXG4gIGxldCByZXN1bHQgPSBcIlwiO1xuICBmb3IgKGxldCBpID0gc3RhcnQ7IGkgPCBsaW5lcy5sZW5ndGggJiYgaSA8PSBlcnJvckxpbmUgKyAyOyBpKyspIHtcbiAgICByZXN1bHQgKz0gYFxcbiAgJHtpID09PSBlcnJvckxpbmUgPyBcIj5cIiA6IFwiIFwifSB8ICR7bGluZXNbaV19YDtcbiAgICBpZiAoaSA9PT0gZXJyb3JMaW5lICYmIGNvbCA+IDApIHJlc3VsdCArPSBcIlxcblwiICsgXCIgXCIucmVwZWF0KDUgKyBjb2wpICsgXCJeXCI7XG4gIH1cbiAgcmV0dXJuIHJlc3VsdDtcbn1cblxuZXhwb3J0IGludGVyZmFjZSBLYXNwZXJFcnJvck9wdGlvbnMge1xuICBsaW5lPzogbnVtYmVyO1xuICBjb2w/OiBudW1iZXI7XG4gIHRhZz86IHN0cmluZztcbiAgc291cmNlPzogc3RyaW5nO1xufVxuXG5leHBvcnQgaW50ZXJmYWNlIEthc3BlckRpYWdub3N0aWMge1xuICBjb2RlOiBLRXJyb3JDb2RlVHlwZTtcbiAgbWVzc2FnZTogc3RyaW5nO1xuICBmaWxlPzogc3RyaW5nO1xuICBsaW5lPzogbnVtYmVyO1xuICBjb2x1bW4/OiBudW1iZXI7XG4gIGNvbXBvbmVudD86IHN0cmluZztcbiAgdGFnPzogc3RyaW5nO1xuICBkaXJlY3RpdmU/OiBzdHJpbmc7XG4gIGhpbnQ/OiBzdHJpbmc7XG59XG5cbmV4cG9ydCBjbGFzcyBLYXNwZXJFcnJvciBleHRlbmRzIEVycm9yIHtcbiAgcHVibGljIGxpbmU/OiBudW1iZXI7XG4gIHB1YmxpYyBjb2w/OiBudW1iZXI7XG4gIHB1YmxpYyB0YWdOYW1lPzogc3RyaW5nO1xuICBwdWJsaWMgZmlsZT86IHN0cmluZztcbiAgcHVibGljIGNvbXBvbmVudD86IHN0cmluZztcbiAgcHVibGljIGRpcmVjdGl2ZT86IHN0cmluZztcbiAgcHVibGljIGhpbnQ/OiBzdHJpbmc7XG4gIHB1YmxpYyBjYXVzZT86IHVua25vd247XG5cbiAgY29uc3RydWN0b3IoXG4gICAgcHVibGljIGNvZGU6IEtFcnJvckNvZGVUeXBlLFxuICAgIHB1YmxpYyBhcmdzOiBhbnkgPSB7fSxcbiAgICBvcHRpb25zOiBLYXNwZXJFcnJvck9wdGlvbnMgPSB7fVxuICApIHtcbiAgICBjb25zdCB7IGxpbmUsIGNvbCwgdGFnLCBzb3VyY2UgfSA9IG9wdGlvbnM7XG5cbiAgICBjb25zdCBpc0RldiA9XG4gICAgICAoaW1wb3J0Lm1ldGEgYXMgYW55KS5lbnY/Lk1PREUgIT09IFwicHJvZHVjdGlvblwiICYmXG4gICAgICAodHlwZW9mIHByb2Nlc3MgPT09IFwidW5kZWZpbmVkXCIgfHwgcHJvY2Vzcy5lbnY/Lk5PREVfRU5WICE9PSBcInByb2R1Y3Rpb25cIik7XG5cbiAgICBjb25zdCB0ZW1wbGF0ZSA9IEVycm9yVGVtcGxhdGVzW2NvZGVdO1xuICAgIGNvbnN0IG1lc3NhZ2UgPSB0ZW1wbGF0ZVxuICAgICAgPyB0ZW1wbGF0ZShhcmdzKVxuICAgICAgOiAodHlwZW9mIGFyZ3MgPT09ICdzdHJpbmcnID8gYXJncyA6IFwiVW5rbm93biBlcnJvclwiKTtcblxuICAgIGxldCB0ZXh0ID0gYFske2NvZGV9XSAke21lc3NhZ2V9YDtcbiAgICBpZiAodGFnKSB0ZXh0ICs9IGBcXG4gIGF0IDwke3RhZ30+YDtcbiAgICBpZiAobGluZSAhPT0gdW5kZWZpbmVkICYmIHNvdXJjZSkgdGV4dCArPSBjb2RlU25pcHBldChzb3VyY2UsIGxpbmUsIGNvbCA/PyAwKTtcbiAgICBpZiAoaXNEZXYpIHRleHQgKz0gYFxcblxcblNlZTogaHR0cHM6Ly9rYXNwZXJqcy50b3AvcmVmZXJlbmNlL2Vycm9ycyMke2NvZGUudG9Mb3dlckNhc2UoKS5yZXBsYWNlKFwiLlwiLCBcIlwiKX1cXG5gO1xuICAgIHN1cGVyKHRleHQpO1xuICAgIHRoaXMubmFtZSA9IFwiS2FzcGVyRXJyb3JcIjtcbiAgICB0aGlzLmxpbmUgPSBsaW5lO1xuICAgIHRoaXMuY29sID0gY29sO1xuICAgIHRoaXMudGFnTmFtZSA9IHRhZztcbiAgfVxuXG4gIHB1YmxpYyB0b0pTT04oKTogS2FzcGVyRGlhZ25vc3RpYyB7XG4gICAgY29uc3QgeyBjb2RlLCBtZXNzYWdlLCBmaWxlLCBsaW5lLCBjb2wsIGNvbXBvbmVudCwgdGFnTmFtZSwgZGlyZWN0aXZlLCBoaW50IH0gPSB0aGlzO1xuICAgIC8vIERvIG5vdCBzZXJpYWxpemUgdXNlciBhcmd1bWVudHMsIERPTSBvYmplY3RzIG9yIGNpcmN1bGFyIGVycm9yIGNhdXNlcy5cbiAgICByZXR1cm4geyBjb2RlOiBjb2RlLCBtZXNzYWdlOiBtZXNzYWdlLCBmaWxlOiBmaWxlLCBsaW5lOiBsaW5lLCBjb2x1bW46IGNvbCxcbiAgICAgIGNvbXBvbmVudDogY29tcG9uZW50LCB0YWc6IHRhZ05hbWUsIGRpcmVjdGl2ZTogZGlyZWN0aXZlLCBoaW50OiBoaW50IH07XG4gIH1cblxuICBwdWJsaWMgd2l0aFRhZyh0YWdOYW1lOiBzdHJpbmcpOiB0aGlzIHtcbiAgICBpZiAoIXRoaXMudGFnTmFtZSkge1xuICAgICAgdGhpcy50YWdOYW1lID0gdGFnTmFtZTtcbiAgICAgIHRoaXMubWVzc2FnZSArPSBgXFxuICBhdCA8JHt0YWdOYW1lfT5gO1xuICAgIH1cbiAgICByZXR1cm4gdGhpcztcbiAgfVxufVxuIiwiaW1wb3J0IHsgb25BYm9ydCB9IGZyb20gXCIuL2Fib3J0XCI7XG5pbXBvcnQgKiBhcyBLRXJyb3JDb2RlIGZyb20gXCIuL3R5cGVzL2NvZGVzXCI7XG5pbXBvcnQgeyBLYXNwZXJFcnJvciB9IGZyb20gXCIuL3R5cGVzL2Vycm9yXCI7XG5pbXBvcnQgeyBvYnNlcnZlUmVzdWx0LCBoYW5kbGVFcnJvciB9IGZyb20gXCIuL2Vycm9yLWhhbmRsZXJcIjtcblxudHlwZSBMaXN0ZW5lciA9ICgpID0+IHZvaWQ7XG4vLyBUaGUgc2FtZSBjYWxsYWJsZSBvd25zIGl0cyByZWFkIGN1cnNvciwgZGVwZW5kZW5jaWVzIGFuZCBxdWV1ZSBlbnRyeS5cbnR5cGUgU3Vic2NyaWJlciA9IExpc3RlbmVyICYge1xuICBkZXJpdmVkPzogQ29tcHV0ZWRTaWduYWw8YW55PjtcbiAgY2F1c2U/OiBXcml0ZSB8IG51bGw7XG4gIGN1cnNvcj86IG51bWJlcjtcbiAgZGVwcz86IFNpZ25hbDxhbnk+W107XG4gIHN0b3BwZWQ/OiBib29sZWFuO1xufTtcblxuZXhwb3J0IGZ1bmN0aW9uIGlzUXVldWVkKHJ1bj86IFN1YnNjcmliZXIpIHtcbiAgcmV0dXJuIHJ1bj8uY2F1c2UgIT09IHVuZGVmaW5lZDtcbn1cblxubGV0IGFjdGl2ZUVmZmVjdDogU3Vic2NyaWJlciB8IHVuZGVmaW5lZDtcblxuLy8gQSBzdHJ1Y3R1cmFsIHJlbmRlciBtYXkgYmUgY2FuY2VsZWQuIExlYXZlIHRoZSBjdXJyZW50IGJpbmRpbmcnc1xuLy8gc3Vic2NyaXB0aW9ucyBpbnRhY3QgdW50aWwgaXQgaXMgYWN0dWFsbHkgcmVmcmVzaGVkIG9yIGRpc3Bvc2VkLlxuZXhwb3J0IGZ1bmN0aW9uIHJldGFpbkRlcGVuZGVuY2llcygpIHtcbiAgaWYgKGFjdGl2ZUVmZmVjdCkgYWN0aXZlRWZmZWN0LmN1cnNvciA9IGFjdGl2ZUVmZmVjdC5kZXBzLmxlbmd0aDtcbn1cblxuZnVuY3Rpb24gdHJpbShvYnNlcnZlcjogU3Vic2NyaWJlciwgbGVuZ3RoOiBudW1iZXIpIHtcbiAgd2hpbGUgKG9ic2VydmVyLmRlcHMubGVuZ3RoID4gbGVuZ3RoKSBvYnNlcnZlci5kZXBzLnBvcCgpIS51bnN1YnNjcmliZShvYnNlcnZlcik7XG59XG5cbmV4cG9ydCBmdW5jdGlvbiB1bnRyYWNrZWQ8VD4oZm46ICgpID0+IFQpOiBUIHtcbiAgY29uc3QgcGFyZW50ID0gYWN0aXZlRWZmZWN0O1xuICBhY3RpdmVFZmZlY3QgPSB1bmRlZmluZWQ7XG4gIHRyeSB7IHJldHVybiBmbigpOyB9IGZpbmFsbHkgeyBhY3RpdmVFZmZlY3QgPSBwYXJlbnQ7IH1cbn1cblxubGV0IGJhdGNoaW5nID0gZmFsc2U7XG5sZXQgZmx1c2hpbmcgPSBmYWxzZTtcbmNvbnN0IGNvbXB1dGVkUXVldWU6IENvbXB1dGVkU2lnbmFsPGFueT5bXSA9IFtdO1xubGV0IGdlbmVyYXRpb24gPSAxO1xubGV0IG1hcmtJbmRleCA9IDA7XG5sZXQgc2V0dGxpbmcgPSBmYWxzZTtcbmxldCBuZXN0aW5nID0gMDtcbmxldCBsaW1pdDogRXJyb3IgfCB1bmRlZmluZWQ7XG5sZXQgc2V0dGxlbWVudCA9IDA7XG4vLyBEaXJlY3QgcmVhZHMgY2FuIHRocm93IGltbWVkaWF0ZWx5LiBTdXJmYWNlIHRoZSBmaXJzdCBxdWV1ZWQgZmFpbHVyZSBhZnRlclxuLy8gYWxsIG90aGVyIHN1YnNjcmliZXJzIGhhdmUgaGFkIGEgY2hhbmNlIHRvIHJ1bi5cbmxldCBmYWlsdXJlOiB7IGVycm9yOiB1bmtub3duIH0gfCB1bmRlZmluZWQ7XG5jb25zdCBlZmZlY3RzOiBTdWJzY3JpYmVyW10gPSBbXTtcbmNvbnN0IG5vdGlmaWNhdGlvbnM6IExpc3RlbmVyW10gPSBbXTtcbi8vIFB1cmUgY29tcHV0ZWQgcHJvcGFnYXRpb24gcGFzc2VzIHRoZSBpbmNvbWluZyBsaW5rIHRocm91Z2ggdW5jaGFuZ2VkLlxuLy8gQ291bnQgZWFjaCBkZXN0aW5hdGlvbiBvbmNlIHBlciBydW4sIGtlZXBpbmcgaW5kaXZpZHVhbCBub3RpZmljYXRpb25zIGRpc3RpbmN0LlxudHlwZSBXcml0ZSA9IHsgdGFyZ2V0OiBTaWduYWw8YW55PjsgcGFyZW50OiBXcml0ZSB8IG51bGw7IHJlcGxheXM/OiBudW1iZXIgfTtcbmxldCBjYXVzZTogV3JpdGUgfCBudWxsID0gbnVsbDtcbmxldCBkZXN0aW5hdGlvbnM6IChXcml0ZSAmIHsgb3RoZXJzPzogU2V0PFNpZ25hbDxhbnk+PiB9KSB8IHVuZGVmaW5lZDtcbnR5cGUgQW5jZXN0cnkgPSBXZWFrU2V0PFdyaXRlPjtcbmxldCBydW5zOiBNYXA8U2lnbmFsPGFueT4sIG51bWJlciB8IEFuY2VzdHJ5PiB8IHVuZGVmaW5lZDtcbmxldCB3YXRjaGVyOiBXYXRjaGVyPGFueT4gfCB1bmRlZmluZWQ7XG5sZXQgYmxvY2tlZDogTWFwPFdhdGNoZXI8YW55PiwgV3JpdGU+IHwgdW5kZWZpbmVkO1xuXG5mdW5jdGlvbiBmaXJzdFdyaXRlKHRhcmdldDogU2lnbmFsPGFueT4sIGxpbms6IFdyaXRlIHwgbnVsbCwgaGlzdG9yeT86IEFuY2VzdHJ5KSB7XG4gIC8vIEEgbWlzcyBydWxlcyBvdXQgZXZlcnkgYW5jZXN0b3IgdmlzaXRlZC4gQ2FjaGUganVzdCB0aGUgbWlkcG9pbnQgc29cbiAgLy8gc2libGluZyByZWxheXMgc2hhcmUgcHJvZ3Jlc3Mgd2l0aG91dCByZXRhaW5pbmcgdGhlIGVudGlyZSBwYXRoLlxuICBsZXQgZmlyc3Q6IFdyaXRlIHwgdW5kZWZpbmVkO1xuICBsZXQgbWlkZGxlID0gbGluaywgc3RlcCA9IGZhbHNlO1xuICBmb3IgKDsgbGluayAmJiAhaGlzdG9yeT8uaGFzKGxpbmspOyBsaW5rID0gbGluay5wYXJlbnQpIHtcbiAgICBpZiAobGluay50YXJnZXQgPT09IHRhcmdldCkgZmlyc3QgPSBsaW5rO1xuICAgIGlmIChzdGVwKSBtaWRkbGUgPSBtaWRkbGUucGFyZW50O1xuICAgIHN0ZXAgPSAhc3RlcDtcbiAgfVxuICBpZiAoIWZpcnN0KSBoaXN0b3J5Py5hZGQobWlkZGxlKTtcbiAgcmV0dXJuIGZpcnN0O1xufVxuXG5mdW5jdGlvbiB0cmFjZVdyaXRlKHRhcmdldDogU2lnbmFsPGFueT4pIHtcbiAgaWYgKCFmbHVzaGluZyAmJiAhc2V0dGxpbmcpIHJldHVybiBudWxsO1xuICBjb25zdCBsaW5rOiBXcml0ZSA9IHsgdGFyZ2V0OiB0YXJnZXQsIHBhcmVudDogY2F1c2UgfTtcbiAgaWYgKCFjYXVzZSB8fCBkZXN0aW5hdGlvbnM/LnRhcmdldCA9PT0gdGFyZ2V0IHx8IGRlc3RpbmF0aW9ucz8ub3RoZXJzPy5oYXModGFyZ2V0KSkgcmV0dXJuIGxpbms7XG4gIHJ1bnMgPz89IG5ldyBNYXAoKTtcbiAgY29uc3QgaGlzdG9yeSA9IHJ1bnMuZ2V0KHRhcmdldCkgPz8gMDtcbiAgLy8gT25seSBjaGVjayBhbmNlc3RyeSBvbmNlIGEgc2lnbmFsIGlzIHdyaXR0ZW4gZnJlcXVlbnRseSBpbiB0aGlzIGZsdXNoLlxuICBpZiAodHlwZW9mIGhpc3RvcnkgPT09IFwibnVtYmVyXCIpIHtcbiAgICBydW5zLnNldCh0YXJnZXQsIGhpc3RvcnkgPCA5OSA/IGhpc3RvcnkgKyAxIDogbmV3IFdlYWtTZXQoKSk7XG4gIH0gZWxzZSB7XG4gICAgY29uc3QgZmlyc3QgPSBmaXJzdFdyaXRlKHRhcmdldCwgY2F1c2UsIGhpc3RvcnkpO1xuICAgIGlmIChmaXJzdCAmJiAoZmlyc3QucmVwbGF5cyA9IChmaXJzdC5yZXBsYXlzID8/IDApICsgMSkgPj0gMTAwKSB7XG4gICAgICBpZiAod2F0Y2hlcikgKGJsb2NrZWQgPz89IG5ldyBNYXAoKSkuc2V0KHdhdGNoZXIsIGZpcnN0KTtcbiAgICAgIHRocm93IEVycm9yKFwiUmVjdXJzaXZlIHNpZ25hbCB1cGRhdGUgbGltaXQgZXhjZWVkZWRcIik7XG4gICAgfVxuICB9XG4gIGlmICghZGVzdGluYXRpb25zKSBkZXN0aW5hdGlvbnMgPSBsaW5rO1xuICBlbHNlIChkZXN0aW5hdGlvbnMub3RoZXJzID8/PSBuZXcgU2V0KCkpLmFkZCh0YXJnZXQpO1xuICByZXR1cm4gbGluaztcbn1cblxuLy8gRHJhaW4gb25seSBkZXJpdmVkIHZhbHVlcy4gQSByZWFkIGluc2lkZSBhIGJhdGNoIG11c3Qgbm90IHJlbGVhc2UgcGVuZGluZ1xuLy8gZWZmZWN0cyBvciB3YXRjaGVycy4gSXRlcmF0aW9uIGluY2x1ZGVzIG5ldyB3b3JrIGFwcGVuZGVkIGJ5IGVhcmxpZXIgaXRlbXMuXG5mdW5jdGlvbiBzZXR0bGUodGFyZ2V0PzogQ29tcHV0ZWRTaWduYWw8YW55Pikge1xuICB3aGlsZSAobWFya0luZGV4IDwgY29tcHV0ZWRRdWV1ZS5sZW5ndGgpIGNvbXB1dGVkUXVldWVbbWFya0luZGV4KytdLm1hcmtEZXBlbmRlbnRzKCk7XG4gIC8vIEFuIGV4cGxpY2l0IHJlYWQgaW5zaWRlIGEgYmF0Y2ggc2hvdWxkIG5vdCBleHBvc2UgaW50ZXJtZWRpYXRlIHZhbHVlc1xuICAvLyBmcm9tIHVucmVsYXRlZCBicmFuY2hlcy4gV2FsayBvbmx5IHRoZSByZXF1ZXN0ZWQgaW5wdXRzLCB3aXRob3V0IHJlY3Vyc2lvbi5cbiAgbGV0IG5lZWRlZDogU2V0PENvbXB1dGVkU2lnbmFsPGFueT4+IHwgdW5kZWZpbmVkO1xuICBpZiAodGFyZ2V0KSB7XG4gICAgaWYgKHRhcmdldC5tYXJrZWQgIT09IGdlbmVyYXRpb24pIHJldHVybjtcbiAgICBuZWVkZWQgPSBuZXcgU2V0KFt0YXJnZXRdKTtcbiAgICBmb3IgKGNvbnN0IG5vZGUgb2YgbmVlZGVkKSB7XG4gICAgICBmb3IgKGNvbnN0IGlucHV0IG9mIG5vZGUucnVuLmRlcHMpIHtcbiAgICAgICAgaWYgKGlucHV0IGluc3RhbmNlb2YgQ29tcHV0ZWRTaWduYWwgJiYgaW5wdXQubWFya2VkID09PSBnZW5lcmF0aW9uKSBuZWVkZWQuYWRkKGlucHV0KTtcbiAgICAgIH1cbiAgICB9XG4gIH1cbiAgc2V0dGxpbmcgPSB0cnVlO1xuICBzZXR0bGVtZW50Kys7XG4gIGZvciAoY29uc3QgaXRlbSBvZiBjb21wdXRlZFF1ZXVlKSB7XG4gICAgaWYgKCFpdGVtLmRpcnR5IHx8IChuZWVkZWQgJiYgIW5lZWRlZC5oYXMoaXRlbSkpKSBjb250aW51ZTtcbiAgICB0cnkgeyBpdGVtLnJlZnJlc2goKTsgfSBjYXRjaCAoZXJyb3IpIHtcbiAgICAgIGZhaWx1cmUgPz89IHsgZXJyb3I6IGVycm9yIH07XG4gICAgfVxuICB9XG4gIHNldHRsaW5nID0gZmFsc2U7XG4gIGlmICghdGFyZ2V0KSB7XG4gICAgbWFya0luZGV4ID0gY29tcHV0ZWRRdWV1ZS5sZW5ndGggPSAwO1xuICAgIGdlbmVyYXRpb24rKztcbiAgfVxufVxuXG5mdW5jdGlvbiBmbHVzaCgpIHtcbiAgaWYgKGJhdGNoaW5nIHx8IGZsdXNoaW5nKSByZXR1cm47XG4gIGZsdXNoaW5nID0gdHJ1ZTtcbiAgY29uc3QgcGFyZW50ID0gYWN0aXZlRWZmZWN0O1xuICBhY3RpdmVFZmZlY3QgPSB1bmRlZmluZWQ7XG4gIGxldCBlZmZlY3RJbmRleCA9IDAsIGluZGV4ID0gMDtcbiAgdHJ5IHtcbiAgICB3aGlsZSAodHJ1ZSkge1xuICAgICAgaWYgKGNvbXB1dGVkUXVldWUubGVuZ3RoKSBzZXR0bGUoKTtcbiAgICAgIGlmIChlZmZlY3RJbmRleCA8IGVmZmVjdHMubGVuZ3RoKSB7XG4gICAgICAgIGNvbnN0IHJ1biA9IGVmZmVjdHNbZWZmZWN0SW5kZXgrK107XG4gICAgICAgIHdhdGNoZXIgPSBkZXN0aW5hdGlvbnMgPSB1bmRlZmluZWQ7XG4gICAgICAgIGNhdXNlID0gcnVuLmNhdXNlITtcbiAgICAgICAgcnVuLmNhdXNlID0gdW5kZWZpbmVkO1xuICAgICAgICB0cnkgeyBydW4oKTsgfSBjYXRjaCAoZXJyb3IpIHtcbiAgICAgICAgICBmYWlsdXJlID8/PSB7IGVycm9yOiBlcnJvciB9O1xuICAgICAgICB9XG4gICAgICB9IGVsc2UgaWYgKGluZGV4IDwgbm90aWZpY2F0aW9ucy5sZW5ndGgpIHtcbiAgICAgICAgdHJ5IHsgbm90aWZpY2F0aW9uc1tpbmRleCsrXSgpOyB9IGNhdGNoIChlcnJvcikgeyB3YXRjaGVyRXJyb3IoZXJyb3IpOyB9XG4gICAgICB9IGVsc2UgYnJlYWs7XG4gICAgfVxuICB9IGZpbmFsbHkge1xuICAgIGNhdXNlID0gbnVsbDtcbiAgICB3YXRjaGVyID0gZGVzdGluYXRpb25zID0gcnVucyA9IGJsb2NrZWQgPSB1bmRlZmluZWQ7XG4gICAgZWZmZWN0cy5sZW5ndGggPSBub3RpZmljYXRpb25zLmxlbmd0aCA9IDA7XG4gICAgYWN0aXZlRWZmZWN0ID0gcGFyZW50O1xuICAgIGZsdXNoaW5nID0gZmFsc2U7XG4gIH1cbiAgaWYgKGZhaWx1cmUpIHtcbiAgICBjb25zdCB7IGVycm9yIH0gPSBmYWlsdXJlO1xuICAgIGZhaWx1cmUgPSB1bmRlZmluZWQ7XG4gICAgdGhyb3cgZXJyb3I7XG4gIH1cbn1cblxuZnVuY3Rpb24gd2F0Y2hlckVycm9yKGVycm9yOiB1bmtub3duKSB7XG4gIGhhbmRsZUVycm9yKGVycm9yLCBcIndhdGNoZXJcIik7XG59XG5cbnR5cGUgV2F0Y2hlcjxUPiA9IChuZXdWYWx1ZTogVCwgb2xkVmFsdWU6IFQpID0+IHZvaWQ7XG5cbmV4cG9ydCBpbnRlcmZhY2UgU2lnbmFsT3B0aW9ucyB7XG4gIHNpZ25hbD86IEFib3J0U2lnbmFsO1xufVxuXG5leHBvcnQgY2xhc3MgU2lnbmFsPFQ+IHtcbiAgcHJvdGVjdGVkIF92YWx1ZTogVDtcbiAgcHJpdmF0ZSBzdWJzY3JpYmVyczogTWFwPFN1YnNjcmliZXIsIG51bWJlcj4gfCB1bmRlZmluZWQgPSB1bmRlZmluZWQ7XG4gIHByaXZhdGUgd2F0Y2hlcnM/OiBTZXQ8V2F0Y2hlcjxUPj47XG5cbiAgY29uc3RydWN0b3IoaW5pdGlhbFZhbHVlOiBUKSB7XG4gICAgdGhpcy5fdmFsdWUgPSBpbml0aWFsVmFsdWU7XG4gIH1cblxuICBwcm90ZWN0ZWQgdHJhY2soKSB7XG4gICAgY29uc3Qgb2JzZXJ2ZXIgPSBhY3RpdmVFZmZlY3Q7XG4gICAgaWYgKCFvYnNlcnZlciB8fCBvYnNlcnZlci5zdG9wcGVkKSByZXR1cm47XG4gICAgLy8gTW9zdCBydW5zIHJlYWQgdGhlIHNhbWUgc2lnbmFscyBpbiBvcmRlci4gS2VlcCB0aGF0IHByZWZpeCBzdWJzY3JpYmVkXG4gICAgLy8gYW5kIG9ubHkgcmVwbGFjZSB0aGUgdGFpbCB3aGVuIGEgYnJhbmNoIGNoYW5nZXMuXG4gICAgaWYgKG9ic2VydmVyLmRlcHNbb2JzZXJ2ZXIuY3Vyc29yXSAhPT0gdGhpcykge1xuICAgICAgY29uc3QgaW5kZXggPSB0aGlzLnN1YnNjcmliZXJzPy5nZXQob2JzZXJ2ZXIpO1xuICAgICAgaWYgKGluZGV4ICE9PSB1bmRlZmluZWQgJiYgaW5kZXggPCBvYnNlcnZlci5jdXJzb3IpIHJldHVybjtcbiAgICAgIC8vIEEgc2luZ2xlIGRlcGVuZGVuY3kgaXMgY29tbW9uLiBTdGFydCB3aXRoIG9uZSBzbG90IGFuZCByZXVzZSB0aGVcbiAgICAgIC8vIHNhbWUgYXJyYXkgd2hlbiBsYXRlciBydW5zIGNoYW5nZSB0aGUgZmlyc3QgZGVwZW5kZW5jeS5cbiAgICAgIGlmICghb2JzZXJ2ZXIuZGVwcy5sZW5ndGgpIG9ic2VydmVyLmRlcHMgPSBbdGhpc107XG4gICAgICBlbHNlIHtcbiAgICAgICAgdHJpbShvYnNlcnZlciwgb2JzZXJ2ZXIuY3Vyc29yKTtcbiAgICAgICAgb2JzZXJ2ZXIuZGVwcy5wdXNoKHRoaXMpO1xuICAgICAgfVxuICAgICAgKHRoaXMuc3Vic2NyaWJlcnMgPz89IG5ldyBNYXAoKSkuc2V0KG9ic2VydmVyLCBvYnNlcnZlci5jdXJzb3IpO1xuICAgIH1cbiAgICBvYnNlcnZlci5jdXJzb3IrKztcbiAgfVxuXG4gIGdldCB2YWx1ZSgpOiBUIHtcbiAgICB0aGlzLnRyYWNrKCk7XG4gICAgcmV0dXJuIHRoaXMuX3ZhbHVlO1xuICB9XG5cbiAgcHJvdGVjdGVkIG5vdGlmeShtYXJrT25seSA9IGZhbHNlLCBzb3VyY2UgPSBjYXVzZSkge1xuICAgIGlmICghdGhpcy5zdWJzY3JpYmVycykgcmV0dXJuO1xuICAgIGZvciAoY29uc3QgW3N1YiwgaW5kZXhdIG9mIHRoaXMuc3Vic2NyaWJlcnMpIHtcbiAgICAgIC8vIER1cmluZyBldmFsdWF0aW9uIG9ubHkgdGhlIGFscmVhZHktcmVhZCBwcmVmaXggaXMgbGl2ZS4gVGhpcyBhbHNvXG4gICAgICAvLyBhcHBsaWVzIHdoZW4gYSBuZXN0ZWQgb2JzZXJ2ZXIgaXMgcnVubmluZyBvbiBiZWhhbGYgb2YgaXRzIHBhcmVudC5cbiAgICAgIGlmIChpbmRleCA+PSBzdWIuY3Vyc29yKSBjb250aW51ZTtcbiAgICAgIGNvbnN0IGl0ZW0gPSBzdWIuZGVyaXZlZDtcbiAgICAgIGlmIChpdGVtKSB7XG4gICAgICAgIGlmIChtYXJrT25seSA/IGl0ZW0ubWFya2VkID09PSBnZW5lcmF0aW9uIDogaXRlbS5kaXJ0eSkgY29udGludWU7XG4gICAgICAgIGlmICghbWFya09ubHkpIHtcbiAgICAgICAgICBpdGVtLmRpcnR5ID0gdHJ1ZTtcbiAgICAgICAgICBpdGVtLmNhdXNlID0gc291cmNlO1xuICAgICAgICB9XG4gICAgICAgIGl0ZW0ubWFya2VkID0gZ2VuZXJhdGlvbjtcbiAgICAgICAgY29tcHV0ZWRRdWV1ZS5wdXNoKGl0ZW0pO1xuICAgICAgfSBlbHNlIGlmICghbWFya09ubHkgJiYgc3ViLmNhdXNlID09PSB1bmRlZmluZWQpIHtcbiAgICAgICAgc3ViLmNhdXNlID0gc291cmNlO1xuICAgICAgICBlZmZlY3RzLnB1c2goc3ViKTtcbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICBzZXQgdmFsdWUobmV3VmFsdWU6IFQpIHtcbiAgICBpZiAodGhpcy5fdmFsdWUgIT09IG5ld1ZhbHVlKSB7XG4gICAgICBpZiAoIXRoaXMuc3Vic2NyaWJlcnMgJiYgIXRoaXMud2F0Y2hlcnMpIHtcbiAgICAgICAgdGhpcy5fdmFsdWUgPSBuZXdWYWx1ZTtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuICAgICAgbGV0IHNvdXJjZSA9IGNhdXNlO1xuICAgICAgaWYgKHRoaXMud3JpdGFibGUpIHtcbiAgICAgICAgaWYgKGFjdGl2ZUVmZmVjdD8uZGVyaXZlZCAmJiAodGhpcy5zdWJzY3JpYmVycz8uZ2V0KGFjdGl2ZUVmZmVjdCkgPz8gSW5maW5pdHkpIDwgYWN0aXZlRWZmZWN0LmN1cnNvcikge1xuICAgICAgICAgIHRocm93IG5ldyBLYXNwZXJFcnJvcihLRXJyb3JDb2RlLkNJUkNVTEFSX0NPTVBVVEVEKTtcbiAgICAgICAgfVxuICAgICAgICBzb3VyY2UgPSB0cmFjZVdyaXRlKHRoaXMpO1xuICAgICAgICBpZiAoIXNvdXJjZSAmJiB0aGlzLndhdGNoZXJzKSBzb3VyY2UgPSB7IHRhcmdldDogdGhpcywgcGFyZW50OiBudWxsIH07XG4gICAgICB9XG4gICAgICBjb25zdCBvbGRWYWx1ZSA9IHRoaXMuX3ZhbHVlO1xuICAgICAgdGhpcy5fdmFsdWUgPSBuZXdWYWx1ZTtcbiAgICAgIHRoaXMubm90aWZ5KGZhbHNlLCBzb3VyY2UpO1xuICAgICAgaWYgKHRoaXMud2F0Y2hlcnMpIGZvciAoY29uc3QgZm4gb2YgdGhpcy53YXRjaGVycykge1xuICAgICAgICBub3RpZmljYXRpb25zLnB1c2goKCkgPT4ge1xuICAgICAgICAgIGlmICghdGhpcy53YXRjaGVycz8uaGFzKGZuKSkgcmV0dXJuO1xuICAgICAgICAgIGNvbnN0IGxvb3AgPSBibG9ja2VkPy5nZXQoZm4pO1xuICAgICAgICAgIGlmIChsb29wICYmIGZpcnN0V3JpdGUobG9vcC50YXJnZXQsIHNvdXJjZSkgPT09IGxvb3ApIHJldHVybjtcbiAgICAgICAgICB3YXRjaGVyID0gZm47XG4gICAgICAgICAgZGVzdGluYXRpb25zID0gdW5kZWZpbmVkO1xuICAgICAgICAgIGNhdXNlID0gc291cmNlO1xuICAgICAgICAgIGZuKG5ld1ZhbHVlLCBvbGRWYWx1ZSk7XG4gICAgICAgIH0pO1xuICAgICAgfVxuICAgICAgZmx1c2goKTtcbiAgICB9XG4gIH1cblxuICBvbkNoYW5nZShmbjogV2F0Y2hlcjxUPiwgb3B0aW9ucz86IFNpZ25hbE9wdGlvbnMpOiAoKSA9PiB2b2lkIHtcbiAgICBsZXQgYWJvcnQgPSBvcHRpb25zPy5zaWduYWw7XG4gICAgLy8gUmV0YWluaW5nIGEgc3RvcHBlZCBoYW5kbGUgbXVzdCBub3QgcGluIHRoZSBzaWduYWwgb3IgY2FsbGJhY2suXG4gICAgLy8gZXNsaW50LWRpc2FibGUtbmV4dC1saW5lIEB0eXBlc2NyaXB0LWVzbGludC9uby10aGlzLWFsaWFzIC0tIGNsZWFyIHRoZSByZWZlcmVuY2Ugb24gc3RvcFxuICAgIGxldCBzb3VyY2U6IHRoaXMgfCB1bmRlZmluZWQgPSB0aGlzO1xuICAgIGNvbnN0IHdhdGNoOiBXYXRjaGVyPFQ+ID0gKHZhbHVlLCBvbGQpID0+IG9ic2VydmVSZXN1bHQoZm4odmFsdWUsIG9sZCksIHVuZGVmaW5lZCwgd2F0Y2hlckVycm9yKTtcbiAgICAodGhpcy53YXRjaGVycyA/Pz0gbmV3IFNldCgpKS5hZGQod2F0Y2gpO1xuICAgIGNvbnN0IHN0b3AgPSAoKSA9PiB7XG4gICAgICBpZiAoIXNvdXJjZSkgcmV0dXJuO1xuICAgICAgc291cmNlLndhdGNoZXJzIS5kZWxldGUod2F0Y2gpO1xuICAgICAgaWYgKCFzb3VyY2Uud2F0Y2hlcnMhLnNpemUpIHNvdXJjZS53YXRjaGVycyA9IHVuZGVmaW5lZDtcbiAgICAgIGFib3J0Py5yZW1vdmVFdmVudExpc3RlbmVyKFwiYWJvcnRcIiwgc3RvcCk7XG4gICAgICBzb3VyY2UgPSBmbiA9IGFib3J0ID0gdW5kZWZpbmVkO1xuICAgIH07XG4gICAgb25BYm9ydChhYm9ydCwgc3RvcCk7XG4gICAgcmV0dXJuIHN0b3A7XG4gIH1cblxuICB1bnN1YnNjcmliZShmbjogTGlzdGVuZXIpIHtcbiAgICBpZiAodGhpcy5zdWJzY3JpYmVycz8uZGVsZXRlKGZuKSAmJiAhdGhpcy5zdWJzY3JpYmVycy5zaXplKSB0aGlzLnN1YnNjcmliZXJzID0gdW5kZWZpbmVkO1xuICB9XG5cbiAgZ2V0IHdyaXRhYmxlKCk6IGJvb2xlYW4geyByZXR1cm4gdHJ1ZTsgfVxuICB0b1N0cmluZygpIHsgcmV0dXJuIFN0cmluZyh0aGlzLnZhbHVlKTsgfVxuICBwZWVrKCkgeyByZXR1cm4gdGhpcy5fdmFsdWU7IH1cbn1cblxuY2xhc3MgQ29tcHV0ZWRTaWduYWw8VD4gZXh0ZW5kcyBTaWduYWw8VD4ge1xuICBnZXQgd3JpdGFibGUoKTogYm9vbGVhbiB7IHJldHVybiBmYWxzZTsgfVxuICBydW46IFN1YnNjcmliZXI7XG4gIG1hcmtlZCA9IDA7XG4gIGRpcnR5ID0gZmFsc2U7XG4gIGNhdXNlOiBXcml0ZSB8IG51bGwgPSBudWxsO1xuICBwcml2YXRlIGNvbXB1dGluZyA9IGZhbHNlO1xuICBwcml2YXRlIGZhaWx1cmU/OiB7IGVycm9yOiB1bmtub3duOyBwYXNzOiBudW1iZXIgfTtcblxuICBjb25zdHJ1Y3RvcihmbjogKCkgPT4gVCwgb3B0aW9ucz86IFNpZ25hbE9wdGlvbnMpIHtcbiAgICBzdXBlcih1bmRlZmluZWQgYXMgVCk7XG4gICAgb2JzZXJ2ZSgoKSA9PiB7XG4gICAgICB0aGlzLmNvbXB1dGluZyA9IHRydWU7XG4gICAgICB0cnkge1xuICAgICAgICBjb25zdCBuZXh0ID0gZm4oKTtcbiAgICAgICAgaWYgKGxpbWl0KSB0aHJvdyBsaW1pdDtcbiAgICAgICAgLy8gQSBmYWlsZWQgcmVhZCBjYW4gcmVjb3ZlciB0byBpdHMgcHJldmlvdXMgdmFsdWUuIFJldHJ5IGRlcGVuZGVudHNcbiAgICAgICAgLy8gd2l0aG91dCBmYWJyaWNhdGluZyBhIHZhbHVlIGNoYW5nZSBmb3Igd2F0Y2hlcnMuXG4gICAgICAgIGlmICh0aGlzLmZhaWx1cmUgJiYgbmV4dCA9PT0gdGhpcy5fdmFsdWUpIHRoaXMubm90aWZ5KCk7XG4gICAgICAgIHRoaXMuZmFpbHVyZSA9IHVuZGVmaW5lZDtcbiAgICAgICAgc3VwZXIudmFsdWUgPSBuZXh0O1xuICAgICAgfSBjYXRjaCAoZXJyb3IpIHtcbiAgICAgICAgaWYgKGxpbWl0KSB7XG4gICAgICAgICAgdGhpcy5mYWlsdXJlID0geyBlcnJvcjogbGltaXQsIHBhc3M6IC0xIH07XG4gICAgICAgICAgdGhyb3cgbGltaXQ7XG4gICAgICAgIH1cbiAgICAgICAgLy8gUmVmcmVzaCBlcnJvciBjb25zdW1lcnMgb25jZSBwZXIgcGFzcywgZXZlbiBvbiBjb25zZWN1dGl2ZSBmYWlsdXJlcy5cbiAgICAgICAgaWYgKHRoaXMuZmFpbHVyZT8ucGFzcyAhPT0gc2V0dGxlbWVudCkgdGhpcy5ub3RpZnkoKTtcbiAgICAgICAgdGhpcy5mYWlsdXJlID0geyBlcnJvcjogZXJyb3IsIHBhc3M6IHNldHRsZW1lbnQgfTtcbiAgICAgICAgdGhyb3cgZXJyb3I7XG4gICAgICB9IGZpbmFsbHkge1xuICAgICAgICB0aGlzLmNvbXB1dGluZyA9IGZhbHNlO1xuICAgICAgfVxuICAgIH0sIG9wdGlvbnM/LnNpZ25hbCwgdGhpcyk7XG4gIH1cblxuICBtYXJrRGVwZW5kZW50cygpIHtcbiAgICB0aGlzLm5vdGlmeSh0cnVlKTtcbiAgfVxuXG4gIC8vIFdhbGsgcG90ZW50aWFsbHkgc3RhbGUgaW5wdXRzIHdpdGhvdXQgdXNpbmcgdGhlIEphdmFTY3JpcHQgY2FsbCBzdGFjay5cbiAgLy8gQXMgc29vbiBhcyBhbiBpbnB1dCBjaGFuZ2VzLCBydW4gdGhlIGNhbGxiYWNrLiBJdHMgbmV3IGJyYW5jaCBkZWNpZGVzXG4gIC8vIHdoaWNoIGVkZ2VzIGFyZSBzdGlsbCBsaXZlIGFuZCB3aGV0aGVyIHRoZXJlIGlzIGEgcmVhbCBjeWNsZS5cbiAgcHJpdmF0ZSB2YWxpZGF0ZSgpIHtcbiAgICBjb25zdCBwYXRoID0gW3sgbm9kZTogdGhpcyBhcyBDb21wdXRlZFNpZ25hbDxhbnk+LCBpbmRleDogMCB9XTtcbiAgICB3aGlsZSAocGF0aC5sZW5ndGgpIHtcbiAgICAgIGNvbnN0IGZyYW1lID0gcGF0aFtwYXRoLmxlbmd0aCAtIDFdO1xuICAgICAgY29uc3Qgbm9kZSA9IGZyYW1lLm5vZGU7XG4gICAgICBpZiAoIW5vZGUuZGlydHkgJiYgZnJhbWUuaW5kZXggPCBub2RlLnJ1bi5kZXBzLmxlbmd0aCkge1xuICAgICAgICBjb25zdCBpbnB1dCA9IG5vZGUucnVuLmRlcHNbZnJhbWUuaW5kZXgrK107XG4gICAgICAgIGlmIChpbnB1dCBpbnN0YW5jZW9mIENvbXB1dGVkU2lnbmFsKSB7XG4gICAgICAgICAgaWYgKGlucHV0LmNvbXB1dGluZykgbm9kZS5kaXJ0eSA9IHRydWU7XG4gICAgICAgICAgZWxzZSBpZiAoaW5wdXQubWFya2VkID09PSBnZW5lcmF0aW9uKSB7XG4gICAgICAgICAgICBpbnB1dC5tYXJrZWQgPSAwO1xuICAgICAgICAgICAgcGF0aC5wdXNoKHsgbm9kZTogaW5wdXQsIGluZGV4OiAwIH0pO1xuICAgICAgICAgIH1cbiAgICAgICAgfVxuICAgICAgICBjb250aW51ZTtcbiAgICAgIH1cbiAgICAgIHBhdGgucG9wKCk7XG4gICAgICBpZiAocGF0aC5sZW5ndGggJiYgbm9kZS5kaXJ0eSkge1xuICAgICAgICAvLyBUaGUgZGVwZW5kZW50IG1heSBjYXRjaCBhbmQgcmVjb3ZlciBmcm9tIHRoaXMgZmFpbGVkIHJlYWQuXG4gICAgICAgIHRyeSB7IG5vZGUucmVmcmVzaCgpOyB9IGNhdGNoIHsgcGF0aFtwYXRoLmxlbmd0aCAtIDFdLm5vZGUuZGlydHkgPSB0cnVlOyB9XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgcmVmcmVzaCgpIHtcbiAgICBpZiAoIXRoaXMuZGlydHkpIHtcbiAgICAgIHRoaXMubWFya2VkID0gMDtcbiAgICAgIHRoaXMudmFsaWRhdGUoKTtcbiAgICAgIGlmICghdGhpcy5kaXJ0eSkgcmV0dXJuO1xuICAgIH1cbiAgICBpZiAodGhpcy5jb21wdXRpbmcpIHRocm93IG5ldyBLYXNwZXJFcnJvcihLRXJyb3JDb2RlLkNJUkNVTEFSX0NPTVBVVEVEKTtcbiAgICAvLyBOZXcgYnJhbmNoZXMgY2FuIG9ubHkgYmUgZGlzY292ZXJlZCBpbnNpZGUgdXNlciBjYWxsYmFja3MuIEtlZXAgdGhlXG4gICAgLy8gbmV4dCBub2RlIHF1ZXVlZCBpZiBhIG5lc3RlZCBwdWxsIGFwcHJvYWNoZXMgbmF0aXZlIHN0YWNrIGxpbWl0cy5cbiAgICBpZiAobmVzdGluZyA+PSA1MTIpIHtcbiAgICAgIGNvbnN0IGVycm9yID0gbGltaXQgPSBFcnJvcihcIk5lc3RlZCBjb21wdXRlZCByZWFkIGxpbWl0IGV4Y2VlZGVkXCIpO1xuICAgICAgLy8gUmV0cnkgZmFpbGVkIHJlYWRlcnMgZXZlbiBpZiB0aGlzIGlucHV0IHNldHRsZXMgdG8gdGhlIHNhbWUgdmFsdWUuXG4gICAgICB0aGlzLmZhaWx1cmUgPSB7IGVycm9yOiBlcnJvciwgcGFzczogLTEgfTtcbiAgICAgIHRocm93IGVycm9yO1xuICAgIH1cbiAgICB0aGlzLm1hcmtlZCA9IDA7XG4gICAgdGhpcy5kaXJ0eSA9IGZhbHNlO1xuICAgIGNvbnN0IHByZXZpb3VzID0gY2F1c2UsIHByZXZpb3VzV2F0Y2hlciA9IHdhdGNoZXI7XG4gICAgY29uc3QgcHJldmlvdXNEZXN0aW5hdGlvbnMgPSBkZXN0aW5hdGlvbnM7XG4gICAgd2F0Y2hlciA9IGRlc3RpbmF0aW9ucyA9IHVuZGVmaW5lZDtcbiAgICBjYXVzZSA9IHRoaXMuY2F1c2U7XG4gICAgdGhpcy5jYXVzZSA9IG51bGw7XG4gICAgbmVzdGluZysrO1xuICAgIHRyeSB7XG4gICAgICB0aGlzLnJ1bigpO1xuICAgIH0gZmluYWxseSB7XG4gICAgICBuZXN0aW5nLS07XG4gICAgICBpZiAoIW5lc3RpbmcpIGxpbWl0ID0gdW5kZWZpbmVkO1xuICAgICAgY2F1c2UgPSBwcmV2aW91cztcbiAgICAgIHdhdGNoZXIgPSBwcmV2aW91c1dhdGNoZXI7XG4gICAgICBkZXN0aW5hdGlvbnMgPSBwcmV2aW91c0Rlc3RpbmF0aW9ucztcbiAgICB9XG4gIH1cblxuICBwZWVrKCk6IFQge1xuICAgIGlmICh0aGlzLmNvbXB1dGluZykgdGhyb3cgbmV3IEthc3BlckVycm9yKEtFcnJvckNvZGUuQ0lSQ1VMQVJfQ09NUFVURUQpO1xuICAgIGlmIChjb21wdXRlZFF1ZXVlLmxlbmd0aCkge1xuICAgICAgaWYgKCFzZXR0bGluZykgc2V0dGxlKHRoaXMpO1xuICAgICAgZWxzZSBpZiAodGhpcy5tYXJrZWQgPT09IGdlbmVyYXRpb24pIHRoaXMucmVmcmVzaCgpO1xuICAgIH1cbiAgICBpZiAodGhpcy5mYWlsdXJlKSB7XG4gICAgICBpZiAobmVzdGluZyAmJiB0aGlzLmZhaWx1cmUucGFzcyA8IDApIGxpbWl0ID0gdGhpcy5mYWlsdXJlLmVycm9yIGFzIEVycm9yO1xuICAgICAgdGhyb3cgdGhpcy5mYWlsdXJlLmVycm9yO1xuICAgIH1cbiAgICByZXR1cm4gdGhpcy5fdmFsdWU7XG4gIH1cblxuICBnZXQgdmFsdWUoKTogVCB7XG4gICAgLy8gVHJhY2sgYWZ0ZXIgcHVsbGluZywgaW5jbHVkaW5nIGZhaWxlZCByZWFkcyB0aGF0IG1heSBsYXRlciByZWNvdmVyLlxuICAgIHRyeSB7IHJldHVybiB0aGlzLnBlZWsoKTsgfSBmaW5hbGx5IHsgdGhpcy50cmFjaygpOyB9XG4gIH1cblxuICBzZXQgdmFsdWUoX3Y6IFQpIHtcbiAgICAvLyBDb21wdXRlZCBzaWduYWxzIGFyZSByZWFkLW9ubHkgZnJvbSBvdXRzaWRlXG4gIH1cbn1cblxuZXhwb3J0IGZ1bmN0aW9uIGVmZmVjdChmbjogTGlzdGVuZXIsIG9wdGlvbnM/OiBTaWduYWxPcHRpb25zKTogKCkgPT4gdm9pZCB7XG4gIHJldHVybiBvYnNlcnZlKGZuLCBvcHRpb25zPy5zaWduYWwpO1xufVxuXG5leHBvcnQgZnVuY3Rpb24gb2JzZXJ2ZShmbjogTGlzdGVuZXIsIGFib3J0PzogQWJvcnRTaWduYWwsIGRlcml2ZWQ/OiBDb21wdXRlZFNpZ25hbDxhbnk+KSB7XG4gIGxldCBydW5uaW5nID0gZmFsc2U7XG4gIGNvbnN0IG9ic2VydmVyOiBTdWJzY3JpYmVyID0gKCkgPT4ge1xuICAgIC8vIEEga2V5ZWQgcmVmcmVzaCBtYXkgcmVxdWVzdCBhIGJpbmRpbmcgYWxyZWFkeSBxdWV1ZWQgYnkgYSBuZXcgcHJvcC5cbiAgICBpZiAob2JzZXJ2ZXIuc3RvcHBlZCB8fCBpc1F1ZXVlZChvYnNlcnZlcikpIHJldHVybjtcbiAgICBpZiAocnVubmluZykgdGhyb3cgRXJyb3IoXCJSZWN1cnNpdmUgZWZmZWN0XCIpO1xuICAgIG9ic2VydmVyLmN1cnNvciA9IDA7XG4gICAgcnVubmluZyA9IHRydWU7XG4gICAgY29uc3QgcGFyZW50ID0gYWN0aXZlRWZmZWN0O1xuICAgIGFjdGl2ZUVmZmVjdCA9IG9ic2VydmVyO1xuICAgIHRyeSB7XG4gICAgICBjb25zdCByZXN1bHQ6IHVua25vd24gPSBmbigpO1xuICAgICAgaWYgKHJlc3VsdCkge1xuICAgICAgICAvLyBBIHJldHVybmVkIHRoZW5hYmxlJ3MgZ2V0dGVycyBhcmUgbm90IHBhcnQgb2YgdGhlIGVmZmVjdC5cbiAgICAgICAgYWN0aXZlRWZmZWN0ID0gdW5kZWZpbmVkO1xuICAgICAgICBvYnNlcnZlUmVzdWx0KHJlc3VsdCwgdW5kZWZpbmVkLCB3YXRjaGVyRXJyb3IpO1xuICAgICAgfVxuICAgIH0gZmluYWxseSB7XG4gICAgICBydW5uaW5nID0gZmFsc2U7XG4gICAgICBhY3RpdmVFZmZlY3QgPSBwYXJlbnQ7XG4gICAgICB0cmltKG9ic2VydmVyLCBvYnNlcnZlci5jdXJzb3IpO1xuICAgIH1cbiAgfTtcbiAgb2JzZXJ2ZXIuZGVwcyA9IFtdO1xuICBvYnNlcnZlci5kZXJpdmVkID0gZGVyaXZlZDtcbiAgaWYgKGRlcml2ZWQpIGRlcml2ZWQucnVuID0gb2JzZXJ2ZXI7XG4gIGNvbnN0IHN0b3AgPSAoKSA9PiB7XG4gICAgb2JzZXJ2ZXIuc3RvcHBlZCA9IHRydWU7XG4gICAgLy8gQSByZXRhaW5lZCBjb21wdXRlZCBvciBkaXNwb3NlciBtdXN0IHJlbGVhc2UgdGhlIG93bmVyJ3MgY2FsbGJhY2suXG4gICAgZm4gPSB1bmRlZmluZWQ7XG4gICAgdHJpbShvYnNlcnZlciwgMCk7XG4gICAgYWJvcnQ/LnJlbW92ZUV2ZW50TGlzdGVuZXIoXCJhYm9ydFwiLCBzdG9wKTtcbiAgICBhYm9ydCA9IHVuZGVmaW5lZDtcbiAgfTtcbiAgc3RvcC5ydW4gPSBvYnNlcnZlcjtcbiAgb25BYm9ydChhYm9ydCwgc3RvcCk7XG4gIHRyeSB7XG4gICAgb2JzZXJ2ZXIoKTtcbiAgfSBjYXRjaCAoZXJyb3IpIHtcbiAgICAvLyBBIGZhaWxlZCBmaXJzdCBydW4gbmV2ZXIgcmV0dXJucyBpdHMgZGlzcG9zZXIgdG8gdGhlIGNhbGxlci5cbiAgICBzdG9wKCk7XG4gICAgdGhyb3cgZXJyb3I7XG4gIH1cbiAgcmV0dXJuIHN0b3A7XG59XG5cbmV4cG9ydCBmdW5jdGlvbiBzaWduYWw8VD4oaW5pdGlhbFZhbHVlOiBUKTogU2lnbmFsPFQ+IHtcbiAgcmV0dXJuIG5ldyBTaWduYWwoaW5pdGlhbFZhbHVlKTtcbn1cblxuLyoqXG4gKiBGdW5jdGlvbmFsIGFsaWFzIGZvciBTaWduYWwub25DaGFuZ2UoKVxuICovXG5leHBvcnQgZnVuY3Rpb24gd2F0Y2g8VD4oc2lnOiBTaWduYWw8VD4sIGZuOiBXYXRjaGVyPFQ+LCBvcHRpb25zPzogU2lnbmFsT3B0aW9ucyk6ICgpID0+IHZvaWQge1xuICByZXR1cm4gc2lnLm9uQ2hhbmdlKGZuLCBvcHRpb25zKTtcbn1cblxuZXhwb3J0IGZ1bmN0aW9uIGJhdGNoKGZuOiAoKSA9PiB2b2lkKTogdm9pZCB7XG4gIGlmIChiYXRjaGluZykge1xuICAgIGZuKCk7XG4gICAgcmV0dXJuO1xuICB9XG4gIGJhdGNoaW5nID0gdHJ1ZTtcbiAgdHJ5IHtcbiAgICBmbigpO1xuICB9IGZpbmFsbHkge1xuICAgIGJhdGNoaW5nID0gZmFsc2U7XG4gICAgZmx1c2goKTtcbiAgfVxufVxuXG5leHBvcnQgZnVuY3Rpb24gY29tcHV0ZWQ8VD4oZm46ICgpID0+IFQsIG9wdGlvbnM/OiBTaWduYWxPcHRpb25zKTogU2lnbmFsPFQ+IHtcbiAgcmV0dXJuIG5ldyBDb21wdXRlZFNpZ25hbChmbiwgb3B0aW9ucyk7XG59XG4iLCJpbXBvcnQgeyBhYm9ydE93bmVyLCBvbkFib3J0IH0gZnJvbSBcIi4vYWJvcnRcIjtcbmltcG9ydCB0eXBlIHsgQ29tcG9uZW50IH0gZnJvbSBcIi4vY29tcG9uZW50XCI7XG5pbXBvcnQgeyBoYW5kbGVFcnJvciB9IGZyb20gXCIuL2Vycm9yLWhhbmRsZXJcIjtcbmltcG9ydCB7IG9ic2VydmUsIHNpZ25hbCwgU2lnbmFsT3B0aW9ucywgdW50cmFja2VkIH0gZnJvbSBcIi4vc2lnbmFsXCI7XG5cbnR5cGUgUmVzdWx0PFQ+ID0geyB2YWx1ZTogVCB9IHwgeyBlcnJvcjogdW5rbm93biB9O1xuXG4vLyBBIHByb21pc2UgY2FuIG91dGxpdmUgZXZlcnkgY29tcG9uZW50IHRoYXQgdXNlZCBpdC4gR2l2ZSBpdCBvbmx5IGFcbi8vIGRldGFjaGFibGUgY2FsbGJhY2ssIG5ldmVyIGEgY2xvc3VyZSBvdmVyIHRoZSBsb2FkZXIgb3IgcHJldmlvdXMgdmFsdWUuXG5jbGFzcyBSZXF1ZXN0PFQ+IHtcbiAgY29udHJvbGxlciA9IG5ldyBBYm9ydENvbnRyb2xsZXIoKTtcbiAgY29tbWl0PzogKHJlc3VsdDogUmVzdWx0PFQ+KSA9PiB2b2lkO1xuXG4gIGFib3J0KCkge1xuICAgIHRoaXMuY29tbWl0ID0gdW5kZWZpbmVkO1xuICAgIGFib3J0T3duZXIodGhpcy5jb250cm9sbGVyKTtcbiAgICB0aGlzLmNvbnRyb2xsZXIgPSB1bmRlZmluZWQ7XG4gIH1cblxuICBhc3luYyBsaXN0ZW4ocHJvbWlzZTogUHJvbWlzZUxpa2U8VD4gfCBUKSB7XG4gICAgbGV0IHJlc3VsdDogUmVzdWx0PFQ+O1xuICAgIHRyeSB7IHJlc3VsdCA9IHsgdmFsdWU6IGF3YWl0IHByb21pc2UgfTsgfVxuICAgIGNhdGNoIChlcnJvcikgeyByZXN1bHQgPSB7IGVycm9yOiBlcnJvciB9OyB9XG4gICAgdGhpcy5jb21taXQ/LihyZXN1bHQpO1xuICAgIHRoaXMuY29tbWl0ID0gdW5kZWZpbmVkO1xuICB9XG59XG5cbi8qKiBEZXBlbmRlbmNpZXMgcmVhZCBzeW5jaHJvbm91c2x5IGJ5IGxvYWQgcmVzdGFydCB0aGUgcmVxdWVzdC4gKi9cbmV4cG9ydCBmdW5jdGlvbiByZXNvdXJjZTxUPihsb2FkOiAoYWJvcnQ6IEFib3J0U2lnbmFsKSA9PiBQcm9taXNlTGlrZTxUPiB8IFQsIG9wdGlvbnM/OiBTaWduYWxPcHRpb25zKSB7XG4gIHJldHVybiBjcmVhdGVSZXNvdXJjZShsb2FkLCBvcHRpb25zKTtcbn1cblxuZXhwb3J0IGZ1bmN0aW9uIGNyZWF0ZVJlc291cmNlPFQ+KFxuICBsb2FkOiAoYWJvcnQ6IEFib3J0U2lnbmFsKSA9PiBQcm9taXNlTGlrZTxUPiB8IFQsIG9wdGlvbnM/OiBTaWduYWxPcHRpb25zLCBvd25lcj86IENvbXBvbmVudFxuKSB7XG4gIGxldCBhYm9ydCA9IG9wdGlvbnM/LnNpZ25hbDtcbiAgY29uc3QgcmV2aXNpb24gPSBzaWduYWwoMCk7XG4gIGxldCBkaXNwb3NlZCA9IGZhbHNlO1xuICBjb25zdCBzdGF0ZSA9IHNpZ25hbDx7IHZhbHVlPzogVDsgbG9hZGluZzogYm9vbGVhbjsgZXJyb3I/OiB1bmtub3duIH0+KHsgbG9hZGluZzogZmFsc2UgfSk7XG4gIGxldCBjdXJyZW50OiBSZXF1ZXN0PFQ+IHwgdW5kZWZpbmVkO1xuICBjb25zdCBwdWJsaXNoID0gKG5leHQ6IHR5cGVvZiBzdGF0ZS52YWx1ZSkgPT4ge1xuICAgIHRyeSB7IHN0YXRlLnZhbHVlID0gbmV4dDsgfSBjYXRjaCAoZXJyb3IpIHtcbiAgICAgIC8vIEFuIG9ic2VydmVyIGZhaWx1cmUgc2hvdWxkIG5vdCB0dXJuIGEgc3VjY2Vzc2Z1bCBsb2FkIGludG8gYSBmYWlsdXJlLlxuICAgICAgaGFuZGxlRXJyb3IoZXJyb3IsIFwid2F0Y2hlclwiLCBvd25lcik7XG4gICAgfVxuICB9O1xuICBjb25zdCBjYW5jZWwgPSAoKSA9PiB1bnRyYWNrZWQoKCkgPT4ge1xuICAgIGNvbnN0IHJlcXVlc3QgPSBjdXJyZW50O1xuICAgIHJlcXVlc3Q/LmFib3J0KCk7XG4gICAgaWYgKHJlcXVlc3QgPT09IGN1cnJlbnQgJiYgc3RhdGUucGVlaygpLmxvYWRpbmcpIHB1Ymxpc2goeyB2YWx1ZTogc3RhdGUucGVlaygpLnZhbHVlLCBsb2FkaW5nOiBmYWxzZSB9KTtcbiAgfSk7XG4gIGNvbnN0IHN0b3AgPSBvYnNlcnZlKCgpID0+IHtcbiAgICB2b2lkIHJldmlzaW9uLnZhbHVlO1xuICAgIGNvbnN0IHByaW9yID0gY3VycmVudDtcbiAgICAvLyBEdXJpbmcgYWJvcnQgY2FsbGJhY2tzIGNhbmNlbCgpIHN0aWxsIHJlZmVycyB0byB0aGUgb2xkIHJlcXVlc3QuIElmXG4gICAgLy8gaXQgYWJvcnRlZCB0aGUgcmVwbGFjZW1lbnQsIGxvYWQgd291bGQgbmV2ZXIgcmUtcmVhZCBpdHMgZGVwZW5kZW5jaWVzLlxuICAgIGlmIChwcmlvcikgdW50cmFja2VkKCgpID0+IHByaW9yLmFib3J0KCkpO1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuO1xuICAgIGNvbnN0IHJlcXVlc3QgPSBjdXJyZW50ID0gbmV3IFJlcXVlc3Q8VD4oKTtcbiAgICBjb25zdCBwcmV2aW91cyA9IHN0YXRlLnBlZWsoKS52YWx1ZTtcbiAgICBwdWJsaXNoKHsgdmFsdWU6IHByZXZpb3VzLCBsb2FkaW5nOiB0cnVlIH0pO1xuICAgIGlmICghcmVxdWVzdC5jb250cm9sbGVyKSByZXR1cm47XG4gICAgcmVxdWVzdC5jb21taXQgPSByZXN1bHQgPT4gcHVibGlzaCh7IHZhbHVlOiBwcmV2aW91cywgLi4ucmVzdWx0LCBsb2FkaW5nOiBmYWxzZSB9KTtcbiAgICB0cnkge1xuICAgICAgdm9pZCByZXF1ZXN0Lmxpc3Rlbihsb2FkKHJlcXVlc3QuY29udHJvbGxlci5zaWduYWwpKTtcbiAgICB9IGNhdGNoIChlcnJvcikge1xuICAgICAgcmVxdWVzdC5jb21taXQ/Lih7IGVycm9yOiBlcnJvciB9KTtcbiAgICB9XG4gIH0sIGFib3J0KTtcbiAgY29uc3QgZGlzcG9zZSA9ICgpID0+IHtcbiAgICBkaXNwb3NlZCA9IHRydWU7XG4gICAgYWJvcnQ/LnJlbW92ZUV2ZW50TGlzdGVuZXIoXCJhYm9ydFwiLCBkaXNwb3NlKTtcbiAgICBzdG9wKCk7XG4gICAgY2FuY2VsKCk7XG4gICAgLy8gQSByZXRhaW5lZCByZXF1ZXN0IGhhbmRsZSBzaG91bGQgcmVsZWFzZSBpdHMgbG9hZGVyIGFuZCBvd25lciB0b28uXG4gICAgbG9hZCA9IG93bmVyID0gYWJvcnQgPSB1bmRlZmluZWQ7XG4gIH07XG4gIG9uQWJvcnQoYWJvcnQsIGRpc3Bvc2UpO1xuICBjb25zdCByZWZldGNoID0gKCkgPT4geyByZXZpc2lvbi52YWx1ZSA9IHJldmlzaW9uLnBlZWsoKSArIDE7IH07XG4gIHJldHVybiB7XG4gICAgZ2V0IHZhbHVlKCkgeyByZXR1cm4gc3RhdGUudmFsdWUudmFsdWU7IH0sXG4gICAgZ2V0IGxvYWRpbmcoKSB7IHJldHVybiBzdGF0ZS52YWx1ZS5sb2FkaW5nOyB9LFxuICAgIGdldCBlcnJvcigpIHsgcmV0dXJuIHN0YXRlLnZhbHVlLmVycm9yOyB9LFxuICAgIGNhbmNlbDogY2FuY2VsLCByZWZldGNoOiByZWZldGNoLCByZXRyeTogcmVmZXRjaCwgZGlzcG9zZTogZGlzcG9zZSxcbiAgfTtcbn1cbiIsImltcG9ydCB7IG9ic2VydmVSZXN1bHQsIGhhbmRsZUVycm9yIH0gZnJvbSBcIi4vZXJyb3ItaGFuZGxlclwiO1xuaW1wb3J0IHsgY3JlYXRlUmVzb3VyY2UgfSBmcm9tIFwiLi9yZXNvdXJjZVwiO1xuaW1wb3J0IHsgYmF0Y2gsIHNpZ25hbCwgU2lnbmFsLCBlZmZlY3QgYXMgcmF3RWZmZWN0LCBjb21wdXRlZCBhcyByYXdDb21wdXRlZCwgdW50cmFja2VkIH0gZnJvbSBcIi4vc2lnbmFsXCI7XG5pbXBvcnQgeyBUcmFuc3BpbGVyIH0gZnJvbSBcIi4vdHJhbnNwaWxlclwiO1xuaW1wb3J0IHsgS05vZGUgfSBmcm9tIFwiLi90eXBlcy9ub2Rlc1wiO1xuXG50eXBlIFdhdGNoZXI8VD4gPSAobmV3VmFsdWU6IFQsIG9sZFZhbHVlOiBUKSA9PiB2b2lkO1xuXG5mdW5jdGlvbiByZXBvcnRXYXRjaGVyKG93bmVyOiBDb21wb25lbnQsIGVycm9yOiB1bmtub3duKSB7XG4gIHVudHJhY2tlZCgoKSA9PiBoYW5kbGVFcnJvcihlcnJvciwgXCJ3YXRjaGVyXCIsIG93bmVyKSk7XG59XG5cbi8vIFNoYXJlZCBzaWduYWxzIGNhbiBiZSB3cml0dGVuIGJ5IGFub3RoZXIgYXBwbGljYXRpb24uIFJlcG9ydCBmYWlsdXJlcyB0b1xuLy8gdGhlIG9ic2VydmVyJ3Mgb3duZXIsIGluY2x1ZGluZyByZWplY3Rpb25zIGFmdGVyIHRoZSBpbml0aWF0aW5nIGV2ZW50IGVuZHMuXG5mdW5jdGlvbiBvd25lZENhbGxiYWNrPEFyZ3MgZXh0ZW5kcyB1bmtub3duW10+KG93bmVyOiBDb21wb25lbnQsIGZuOiAoLi4uYXJnczogQXJncykgPT4gdW5rbm93bikge1xuICBjb25zdCByZXBvcnQgPSByZXBvcnRXYXRjaGVyLmJpbmQobnVsbCwgb3duZXIpO1xuICByZXR1cm4gKC4uLmFyZ3M6IEFyZ3MpID0+IHtcbiAgICB0cnkge1xuICAgICAgY29uc3QgcmVzdWx0ID0gZm4oLi4uYXJncyk7XG4gICAgICBpZiAocmVzdWx0KSB1bnRyYWNrZWQoKCkgPT4gb2JzZXJ2ZVJlc3VsdChyZXN1bHQsIG93bmVyLCByZXBvcnQpKTtcbiAgICB9IGNhdGNoIChlcnJvcikge1xuICAgICAgYmluZGluZ0ZhaWxlZChlcnJvcik7XG4gICAgICByZXBvcnQoZXJyb3IpO1xuICAgIH1cbiAgfTtcbn1cblxuLy8gTW9zdCBwcm9wcyBhcmUgc25hcHNob3RzLiBPbmx5IHJldXNlZCBob3N0cyB3aXRoIGNvbXBvbmVudC1vd25lZFxuLy8gb2JzZXJ2ZXJzIG5lZWQgdG8gdHJhY2sgcmVwbGFjZW1lbnQgb2YgaW5kaXZpZHVhbCBhcmd1bWVudCB2YWx1ZXMuXG5leHBvcnQgY29uc3Qga2V5ZWRBcmdzID0gLyogQF9fUFVSRV9fICovIG5ldyBXZWFrU2V0PG9iamVjdD4oKTtcbmZ1bmN0aW9uIGxpZmV0aW1lKG93bmVyOiBDb21wb25lbnQpIHtcbiAgY29uc3QgYXJncyA9IG93bmVyLmFyZ3M7XG4gIGlmIChrZXllZEFyZ3MuZGVsZXRlKGFyZ3MpKSB7XG4gICAgZm9yIChjb25zdCBrZXkgb2YgT2JqZWN0LmtleXMoYXJncykpIHtcbiAgICAgIGNvbnN0IHNsb3QgPSBzaWduYWwoYXJnc1trZXldKTtcbiAgICAgIE9iamVjdC5kZWZpbmVQcm9wZXJ0eShhcmdzLCBrZXksIHtcbiAgICAgICAgZ2V0OiAoKSA9PiBzbG90LnZhbHVlLFxuICAgICAgICBzZXQ6IHZhbHVlID0+IHsgc2xvdC52YWx1ZSA9IHZhbHVlOyB9LFxuICAgICAgfSk7XG4gICAgfVxuICB9XG4gIHJldHVybiBvd25lci4kYWJvcnRDb250cm9sbGVyO1xufVxuXG4vLyBBIGtleWVkIHN1YnRyZWUgc2hhcmVzIG9uZSBzaWduYWwgYmF0Y2ggc28gZm9yd2FyZGVkIHByb3BzIGFuZCBjb21wdXRlZFxuLy8gcGFyZW50cyBzZXR0bGUgdG9nZXRoZXIuIE9ubHkgdW5oYW5kbGVkIGVycm9ycyBuZWVkIGEgZmluYWwgb3duZXIgbG9va3VwLlxubGV0IGZhaWx1cmVzOiBNYXA8dW5rbm93biwgQ29tcG9uZW50IHwgbnVsbD4gfCB1bmRlZmluZWQ7XG5cbmV4cG9ydCBmdW5jdGlvbiBiaW5kaW5nRmFpbGVkKGVycm9yOiB1bmtub3duKSB7XG4gIGZhaWx1cmVzPy5zZXQoZXJyb3IsIG51bGwpO1xufVxuXG5leHBvcnQgZnVuY3Rpb24gcmVmcmVzaENvbXBvbmVudChvd25lcjogQ29tcG9uZW50LCByZWZyZXNoOiAoKSA9PiB2b2lkKSB7XG4gIGlmIChmYWlsdXJlcykgcmV0dXJuIHJlZnJlc2goKTtcbiAgZmFpbHVyZXMgPSBuZXcgTWFwKCk7XG4gIHRyeSB7IGJhdGNoKHJlZnJlc2gpOyB9XG4gIGNhdGNoIChlcnJvcikge1xuICAgIGNvbnN0IHNvdXJjZSA9IGZhaWx1cmVzLmdldChlcnJvcik7XG4gICAgaWYgKHNvdXJjZSAhPT0gbnVsbCkgaGFuZGxlRXJyb3IoZXJyb3IsIFwicmVuZGVyXCIsIHNvdXJjZSA/PyBvd25lcik7XG4gIH0gZmluYWxseSB7XG4gICAgZmFpbHVyZXMgPSB1bmRlZmluZWQ7XG4gIH1cbn1cblxuaW50ZXJmYWNlIENvbXBvbmVudEFyZ3M8VEFyZ3MgZXh0ZW5kcyBSZWNvcmQ8c3RyaW5nLCBhbnk+ID0gUmVjb3JkPHN0cmluZywgYW55Pj4ge1xuICBhcmdzOiBUQXJncztcbiAgJGFib3J0Q29udHJvbGxlcj86IEFib3J0Q29udHJvbGxlcjtcbiAgcmVmPzogTm9kZTtcbiAgdHJhbnNwaWxlcj86IFRyYW5zcGlsZXI7XG59XG5cbmV4cG9ydCBjbGFzcyBDb21wb25lbnQ8VEFyZ3MgZXh0ZW5kcyBSZWNvcmQ8c3RyaW5nLCBhbnk+ID0gUmVjb3JkPHN0cmluZywgYW55Pj4ge1xuICBzdGF0aWMgdGVtcGxhdGU/OiBzdHJpbmc7XG4gIGFyZ3M6IFRBcmdzO1xuICByZWY/OiBOb2RlO1xuICB0cmFuc3BpbGVyPzogVHJhbnNwaWxlcjtcbiAgJGFib3J0Q29udHJvbGxlcjogQWJvcnRDb250cm9sbGVyO1xuICAkcmVuZGVyPzogKCkgPT4gdm9pZDtcblxuICBjb25zdHJ1Y3Rvcihwcm9wcz86IENvbXBvbmVudEFyZ3M8VEFyZ3M+KSB7XG4gICAgdGhpcy4kYWJvcnRDb250cm9sbGVyID0gcHJvcHM/LiRhYm9ydENvbnRyb2xsZXIgPz8gbmV3IEFib3J0Q29udHJvbGxlcigpO1xuICAgIHRoaXMuYXJncyA9IHByb3BzPy5hcmdzID8/IHt9IGFzIFRBcmdzO1xuICAgIGlmIChwcm9wcz8ucmVmKSB7XG4gICAgICB0aGlzLnJlZiA9IHByb3BzLnJlZjtcbiAgICAgIGNvbnN0IHNjb3BlID0gKHRoaXMuY29uc3RydWN0b3IgYXMgYW55KS4kc2NvcGU7XG4gICAgICBpZiAoc2NvcGUgIT09IHVuZGVmaW5lZCAmJiB0aGlzLnJlZiBpbnN0YW5jZW9mIEVsZW1lbnQpIHRoaXMucmVmLnNldEF0dHJpYnV0ZShcImRhdGEtay1zY29wZVwiLCBzY29wZSk7XG4gICAgfVxuICAgIGlmIChwcm9wcz8udHJhbnNwaWxlcikge1xuICAgICAgdGhpcy50cmFuc3BpbGVyID0gcHJvcHMudHJhbnNwaWxlcjtcbiAgICB9XG4gIH1cblxuICAvKipcbiAgICogQ3JlYXRlcyBhIHJlYWN0aXZlIGVmZmVjdCB0aWVkIHRvIHRoZSBjb21wb25lbnQncyBsaWZlY3ljbGUuXG4gICAqIFJ1bnMgaW1tZWRpYXRlbHkgYW5kIHJlLXJ1bnMgd2hlbiBhbnkgc2lnbmFsIGRlcGVuZGVuY3kgY2hhbmdlcy5cbiAgICovXG4gIGVmZmVjdChmbjogKCkgPT4gdm9pZCk6IHZvaWQge1xuICAgIHJhd0VmZmVjdChvd25lZENhbGxiYWNrKHRoaXMsIGZuKSwgbGlmZXRpbWUodGhpcykpO1xuICB9XG5cbiAgLyoqXG4gICAqIFdhdGNoZXMgYSBzcGVjaWZpYyBzaWduYWwgZm9yIGNoYW5nZXMuXG4gICAqIERvZXMgTk9UIHJ1biBpbW1lZGlhdGVseS5cbiAgICovXG4gIHdhdGNoPFQ+KHNpZzogU2lnbmFsPFQ+LCBmbjogV2F0Y2hlcjxUPik6IHZvaWQge1xuICAgIHNpZy5vbkNoYW5nZShvd25lZENhbGxiYWNrKHRoaXMsIGZuKSwgeyBzaWduYWw6IHRoaXMuJGFib3J0Q29udHJvbGxlci5zaWduYWwgfSk7XG4gIH1cblxuICAvKipcbiAgICogQ3JlYXRlcyBhIGNvbXB1dGVkIHNpZ25hbCB0aWVkIHRvIHRoZSBjb21wb25lbnQncyBsaWZlY3ljbGUuXG4gICAqIFRoZSBpbnRlcm5hbCBlZmZlY3QgaXMgYXV0b21hdGljYWxseSBjbGVhbmVkIHVwIHdoZW4gdGhlIGNvbXBvbmVudCBpcyBkZXN0cm95ZWQuXG4gICAqL1xuICBjb21wdXRlZDxUPihmbjogKCkgPT4gVCk6IFNpZ25hbDxUPiB7XG4gICAgcmV0dXJuIHJhd0NvbXB1dGVkKCgpID0+IHtcbiAgICAgIHRyeSB7IHJldHVybiBmbigpOyB9XG4gICAgICBjYXRjaCAoZXJyb3IpIHtcbiAgICAgICAgaWYgKGZhaWx1cmVzICYmICFmYWlsdXJlcy5oYXMoZXJyb3IpKSBmYWlsdXJlcy5zZXQoZXJyb3IsIHRoaXMpO1xuICAgICAgICB0aHJvdyBlcnJvcjtcbiAgICAgIH1cbiAgICB9LCBsaWZldGltZSh0aGlzKSk7XG4gIH1cblxuICByZXNvdXJjZTxUPihsb2FkOiAoYWJvcnQ6IEFib3J0U2lnbmFsKSA9PiBQcm9taXNlTGlrZTxUPiB8IFQpIHtcbiAgICByZXR1cm4gY3JlYXRlUmVzb3VyY2UobG9hZCwgbGlmZXRpbWUodGhpcyksIHRoaXMpO1xuICB9XG5cbiAgb25Nb3VudCgpIHsgfVxuICBvblJlbmRlcigpIHsgfVxuICBvbkNoYW5nZXMoKSB7IH1cbiAgb25EZXN0cm95KCkgeyB9XG4gIG9uRXJyb3I/KGVycm9yOiBFcnJvciwgcGhhc2U6IHN0cmluZyk6IHZvaWQ7XG5cbiAgcmVuZGVyKCkge1xuICAgIHRoaXMuJHJlbmRlcj8uKCk7XG4gIH1cbn1cblxuZXhwb3J0IHR5cGUgS2FzcGVyRW50aXR5ID0gQ29tcG9uZW50IHwgUmVjb3JkPHN0cmluZywgYW55PiB8IG51bGwgfCB1bmRlZmluZWQ7XG5cbmV4cG9ydCB0eXBlIENvbXBvbmVudENsYXNzID0geyBuZXcoYXJncz86IENvbXBvbmVudEFyZ3M8YW55Pik6IENvbXBvbmVudCB9O1xuZXhwb3J0IGludGVyZmFjZSBDb21wb25lbnRSZWdpc3RyeSB7XG4gIFt0YWdOYW1lOiBzdHJpbmddOiB7XG4gICAgY29tcG9uZW50OiBDb21wb25lbnRDbGFzcyB8ICgoKSA9PiBQcm9taXNlPENvbXBvbmVudENsYXNzPik7XG4gICAgbm9kZXM/OiBLTm9kZVtdO1xuICAgIGxhenk/OiBib29sZWFuO1xuICAgIGZhbGxiYWNrPzogQ29tcG9uZW50Q2xhc3M7XG4gIH07XG59XG4iLCJpbXBvcnQgeyBUb2tlbiwgVG9rZW5UeXBlIH0gZnJvbSAnLi90b2tlbic7XG5cbmV4cG9ydCBhYnN0cmFjdCBjbGFzcyBFeHByIHtcbiAgcHVibGljIHJlc3VsdDogYW55O1xuICBwdWJsaWMgbGluZTogbnVtYmVyO1xuICAvLyB0c2xpbnQ6ZGlzYWJsZS1uZXh0LWxpbmVcbiAgY29uc3RydWN0b3IoKSB7IH1cbiAgcHVibGljIGFic3RyYWN0IGFjY2VwdDxSPih2aXNpdG9yOiBFeHByVmlzaXRvcjxSPik6IFI7XG59XG5cbi8vIHRzbGludDpkaXNhYmxlLW5leHQtbGluZVxuZXhwb3J0IGludGVyZmFjZSBFeHByVmlzaXRvcjxSPiB7XG4gICAgdmlzaXRBcnJvd0Z1bmN0aW9uRXhwcihleHByOiBBcnJvd0Z1bmN0aW9uKTogUjtcbiAgICB2aXNpdEFzc2lnbkV4cHIoZXhwcjogQXNzaWduKTogUjtcbiAgICB2aXNpdEJpbmFyeUV4cHIoZXhwcjogQmluYXJ5KTogUjtcbiAgICB2aXNpdENhbGxFeHByKGV4cHI6IENhbGwpOiBSO1xuICAgIHZpc2l0RGVidWdFeHByKGV4cHI6IERlYnVnKTogUjtcbiAgICB2aXNpdERpY3Rpb25hcnlFeHByKGV4cHI6IERpY3Rpb25hcnkpOiBSO1xuICAgIHZpc2l0RWFjaEV4cHIoZXhwcjogRWFjaCk6IFI7XG4gICAgdmlzaXRHZXRFeHByKGV4cHI6IEdldCk6IFI7XG4gICAgdmlzaXRHcm91cGluZ0V4cHIoZXhwcjogR3JvdXBpbmcpOiBSO1xuICAgIHZpc2l0S2V5RXhwcihleHByOiBLZXkpOiBSO1xuICAgIHZpc2l0TG9naWNhbEV4cHIoZXhwcjogTG9naWNhbCk6IFI7XG4gICAgdmlzaXRMaXN0RXhwcihleHByOiBMaXN0KTogUjtcbiAgICB2aXNpdExpdGVyYWxFeHByKGV4cHI6IExpdGVyYWwpOiBSO1xuICAgIHZpc2l0TmV3RXhwcihleHByOiBOZXcpOiBSO1xuICAgIHZpc2l0TnVsbENvYWxlc2NpbmdFeHByKGV4cHI6IE51bGxDb2FsZXNjaW5nKTogUjtcbiAgICB2aXNpdFBvc3RmaXhFeHByKGV4cHI6IFBvc3RmaXgpOiBSO1xuICAgIHZpc2l0U2V0RXhwcihleHByOiBTZXQpOiBSO1xuICAgIHZpc2l0UGlwZWxpbmVFeHByKGV4cHI6IFBpcGVsaW5lKTogUjtcbiAgICB2aXNpdFNwcmVhZEV4cHIoZXhwcjogU3ByZWFkKTogUjtcbiAgICB2aXNpdFRlbXBsYXRlRXhwcihleHByOiBUZW1wbGF0ZSk6IFI7XG4gICAgdmlzaXRUZXJuYXJ5RXhwcihleHByOiBUZXJuYXJ5KTogUjtcbiAgICB2aXNpdFR5cGVvZkV4cHIoZXhwcjogVHlwZW9mKTogUjtcbiAgICB2aXNpdFVuYXJ5RXhwcihleHByOiBVbmFyeSk6IFI7XG4gICAgdmlzaXRWYXJpYWJsZUV4cHIoZXhwcjogVmFyaWFibGUpOiBSO1xuICAgIHZpc2l0Vm9pZEV4cHIoZXhwcjogVm9pZCk6IFI7XG59XG5cbmV4cG9ydCBjbGFzcyBBcnJvd0Z1bmN0aW9uIGV4dGVuZHMgRXhwciB7XG4gICAgcHVibGljIHBhcmFtczogVG9rZW5bXTtcbiAgICBwdWJsaWMgYm9keTogRXhwcjtcblxuICAgIGNvbnN0cnVjdG9yKHBhcmFtczogVG9rZW5bXSwgYm9keTogRXhwciwgbGluZTogbnVtYmVyKSB7XG4gICAgICAgIHN1cGVyKCk7XG4gICAgICAgIHRoaXMucGFyYW1zID0gcGFyYW1zO1xuICAgICAgICB0aGlzLmJvZHkgPSBib2R5O1xuICAgICAgICB0aGlzLmxpbmUgPSBsaW5lO1xuICAgIH1cblxuICBwdWJsaWMgYWNjZXB0PFI+KHZpc2l0b3I6IEV4cHJWaXNpdG9yPFI+KTogUiB7XG4gICAgICByZXR1cm4gdmlzaXRvci52aXNpdEFycm93RnVuY3Rpb25FeHByKHRoaXMpO1xuICB9XG5cbiAgcHVibGljIHRvU3RyaW5nKCk6IHN0cmluZyB7XG4gICAgICByZXR1cm4gJ0V4cHIuQXJyb3dGdW5jdGlvbic7XG4gIH1cbn1cblxuZXhwb3J0IGNsYXNzIEFzc2lnbiBleHRlbmRzIEV4cHIge1xuICAgIHB1YmxpYyBuYW1lOiBUb2tlbjtcbiAgICBwdWJsaWMgdmFsdWU6IEV4cHI7XG5cbiAgICBjb25zdHJ1Y3RvcihuYW1lOiBUb2tlbiwgdmFsdWU6IEV4cHIsIGxpbmU6IG51bWJlcikge1xuICAgICAgICBzdXBlcigpO1xuICAgICAgICB0aGlzLm5hbWUgPSBuYW1lO1xuICAgICAgICB0aGlzLnZhbHVlID0gdmFsdWU7XG4gICAgICAgIHRoaXMubGluZSA9IGxpbmU7XG4gICAgfVxuXG4gIHB1YmxpYyBhY2NlcHQ8Uj4odmlzaXRvcjogRXhwclZpc2l0b3I8Uj4pOiBSIHtcbiAgICAgIHJldHVybiB2aXNpdG9yLnZpc2l0QXNzaWduRXhwcih0aGlzKTtcbiAgfVxuXG4gIHB1YmxpYyB0b1N0cmluZygpOiBzdHJpbmcge1xuICAgICAgcmV0dXJuICdFeHByLkFzc2lnbic7XG4gIH1cbn1cblxuZXhwb3J0IGNsYXNzIEJpbmFyeSBleHRlbmRzIEV4cHIge1xuICAgIHB1YmxpYyBsZWZ0OiBFeHByO1xuICAgIHB1YmxpYyBvcGVyYXRvcjogVG9rZW47XG4gICAgcHVibGljIHJpZ2h0OiBFeHByO1xuXG4gICAgY29uc3RydWN0b3IobGVmdDogRXhwciwgb3BlcmF0b3I6IFRva2VuLCByaWdodDogRXhwciwgbGluZTogbnVtYmVyKSB7XG4gICAgICAgIHN1cGVyKCk7XG4gICAgICAgIHRoaXMubGVmdCA9IGxlZnQ7XG4gICAgICAgIHRoaXMub3BlcmF0b3IgPSBvcGVyYXRvcjtcbiAgICAgICAgdGhpcy5yaWdodCA9IHJpZ2h0O1xuICAgICAgICB0aGlzLmxpbmUgPSBsaW5lO1xuICAgIH1cblxuICBwdWJsaWMgYWNjZXB0PFI+KHZpc2l0b3I6IEV4cHJWaXNpdG9yPFI+KTogUiB7XG4gICAgICByZXR1cm4gdmlzaXRvci52aXNpdEJpbmFyeUV4cHIodGhpcyk7XG4gIH1cblxuICBwdWJsaWMgdG9TdHJpbmcoKTogc3RyaW5nIHtcbiAgICAgIHJldHVybiAnRXhwci5CaW5hcnknO1xuICB9XG59XG5cbmV4cG9ydCBjbGFzcyBDYWxsIGV4dGVuZHMgRXhwciB7XG4gICAgcHVibGljIGNhbGxlZTogRXhwcjtcbiAgICBwdWJsaWMgcGFyZW46IFRva2VuO1xuICAgIHB1YmxpYyBhcmdzOiBFeHByW107XG4gICAgcHVibGljIG9wdGlvbmFsOiBib29sZWFuO1xuXG4gICAgY29uc3RydWN0b3IoY2FsbGVlOiBFeHByLCBwYXJlbjogVG9rZW4sIGFyZ3M6IEV4cHJbXSwgbGluZTogbnVtYmVyLCBvcHRpb25hbCA9IGZhbHNlKSB7XG4gICAgICAgIHN1cGVyKCk7XG4gICAgICAgIHRoaXMuY2FsbGVlID0gY2FsbGVlO1xuICAgICAgICB0aGlzLnBhcmVuID0gcGFyZW47XG4gICAgICAgIHRoaXMuYXJncyA9IGFyZ3M7XG4gICAgICAgIHRoaXMubGluZSA9IGxpbmU7XG4gICAgICAgIHRoaXMub3B0aW9uYWwgPSBvcHRpb25hbDtcbiAgICB9XG5cbiAgcHVibGljIGFjY2VwdDxSPih2aXNpdG9yOiBFeHByVmlzaXRvcjxSPik6IFIge1xuICAgICAgcmV0dXJuIHZpc2l0b3IudmlzaXRDYWxsRXhwcih0aGlzKTtcbiAgfVxuXG4gIHB1YmxpYyB0b1N0cmluZygpOiBzdHJpbmcge1xuICAgICAgcmV0dXJuICdFeHByLkNhbGwnO1xuICB9XG59XG5cbmV4cG9ydCBjbGFzcyBEZWJ1ZyBleHRlbmRzIEV4cHIge1xuICAgIHB1YmxpYyB2YWx1ZTogRXhwcjtcblxuICAgIGNvbnN0cnVjdG9yKHZhbHVlOiBFeHByLCBsaW5lOiBudW1iZXIpIHtcbiAgICAgICAgc3VwZXIoKTtcbiAgICAgICAgdGhpcy52YWx1ZSA9IHZhbHVlO1xuICAgICAgICB0aGlzLmxpbmUgPSBsaW5lO1xuICAgIH1cblxuICBwdWJsaWMgYWNjZXB0PFI+KHZpc2l0b3I6IEV4cHJWaXNpdG9yPFI+KTogUiB7XG4gICAgICByZXR1cm4gdmlzaXRvci52aXNpdERlYnVnRXhwcih0aGlzKTtcbiAgfVxuXG4gIHB1YmxpYyB0b1N0cmluZygpOiBzdHJpbmcge1xuICAgICAgcmV0dXJuICdFeHByLkRlYnVnJztcbiAgfVxufVxuXG5leHBvcnQgY2xhc3MgRGljdGlvbmFyeSBleHRlbmRzIEV4cHIge1xuICAgIHB1YmxpYyBwcm9wZXJ0aWVzOiBFeHByW107XG5cbiAgICBjb25zdHJ1Y3Rvcihwcm9wZXJ0aWVzOiBFeHByW10sIGxpbmU6IG51bWJlcikge1xuICAgICAgICBzdXBlcigpO1xuICAgICAgICB0aGlzLnByb3BlcnRpZXMgPSBwcm9wZXJ0aWVzO1xuICAgICAgICB0aGlzLmxpbmUgPSBsaW5lO1xuICAgIH1cblxuICBwdWJsaWMgYWNjZXB0PFI+KHZpc2l0b3I6IEV4cHJWaXNpdG9yPFI+KTogUiB7XG4gICAgICByZXR1cm4gdmlzaXRvci52aXNpdERpY3Rpb25hcnlFeHByKHRoaXMpO1xuICB9XG5cbiAgcHVibGljIHRvU3RyaW5nKCk6IHN0cmluZyB7XG4gICAgICByZXR1cm4gJ0V4cHIuRGljdGlvbmFyeSc7XG4gIH1cbn1cblxuZXhwb3J0IGNsYXNzIEVhY2ggZXh0ZW5kcyBFeHByIHtcbiAgICBwdWJsaWMgbmFtZTogVG9rZW47XG4gICAgcHVibGljIGtleTogVG9rZW47XG4gICAgcHVibGljIGl0ZXJhYmxlOiBFeHByO1xuXG4gICAgY29uc3RydWN0b3IobmFtZTogVG9rZW4sIGtleTogVG9rZW4sIGl0ZXJhYmxlOiBFeHByLCBsaW5lOiBudW1iZXIpIHtcbiAgICAgICAgc3VwZXIoKTtcbiAgICAgICAgdGhpcy5uYW1lID0gbmFtZTtcbiAgICAgICAgdGhpcy5rZXkgPSBrZXk7XG4gICAgICAgIHRoaXMuaXRlcmFibGUgPSBpdGVyYWJsZTtcbiAgICAgICAgdGhpcy5saW5lID0gbGluZTtcbiAgICB9XG5cbiAgcHVibGljIGFjY2VwdDxSPih2aXNpdG9yOiBFeHByVmlzaXRvcjxSPik6IFIge1xuICAgICAgcmV0dXJuIHZpc2l0b3IudmlzaXRFYWNoRXhwcih0aGlzKTtcbiAgfVxuXG4gIHB1YmxpYyB0b1N0cmluZygpOiBzdHJpbmcge1xuICAgICAgcmV0dXJuICdFeHByLkVhY2gnO1xuICB9XG59XG5cbmV4cG9ydCBjbGFzcyBHZXQgZXh0ZW5kcyBFeHByIHtcbiAgICBwdWJsaWMgZW50aXR5OiBFeHByO1xuICAgIHB1YmxpYyBrZXk6IEV4cHI7XG4gICAgcHVibGljIHR5cGU6IFRva2VuVHlwZTtcblxuICAgIGNvbnN0cnVjdG9yKGVudGl0eTogRXhwciwga2V5OiBFeHByLCB0eXBlOiBUb2tlblR5cGUsIGxpbmU6IG51bWJlcikge1xuICAgICAgICBzdXBlcigpO1xuICAgICAgICB0aGlzLmVudGl0eSA9IGVudGl0eTtcbiAgICAgICAgdGhpcy5rZXkgPSBrZXk7XG4gICAgICAgIHRoaXMudHlwZSA9IHR5cGU7XG4gICAgICAgIHRoaXMubGluZSA9IGxpbmU7XG4gICAgfVxuXG4gIHB1YmxpYyBhY2NlcHQ8Uj4odmlzaXRvcjogRXhwclZpc2l0b3I8Uj4pOiBSIHtcbiAgICAgIHJldHVybiB2aXNpdG9yLnZpc2l0R2V0RXhwcih0aGlzKTtcbiAgfVxuXG4gIHB1YmxpYyB0b1N0cmluZygpOiBzdHJpbmcge1xuICAgICAgcmV0dXJuICdFeHByLkdldCc7XG4gIH1cbn1cblxuZXhwb3J0IGNsYXNzIEdyb3VwaW5nIGV4dGVuZHMgRXhwciB7XG4gICAgcHVibGljIGV4cHJlc3Npb246IEV4cHI7XG5cbiAgICBjb25zdHJ1Y3RvcihleHByZXNzaW9uOiBFeHByLCBsaW5lOiBudW1iZXIpIHtcbiAgICAgICAgc3VwZXIoKTtcbiAgICAgICAgdGhpcy5leHByZXNzaW9uID0gZXhwcmVzc2lvbjtcbiAgICAgICAgdGhpcy5saW5lID0gbGluZTtcbiAgICB9XG5cbiAgcHVibGljIGFjY2VwdDxSPih2aXNpdG9yOiBFeHByVmlzaXRvcjxSPik6IFIge1xuICAgICAgcmV0dXJuIHZpc2l0b3IudmlzaXRHcm91cGluZ0V4cHIodGhpcyk7XG4gIH1cblxuICBwdWJsaWMgdG9TdHJpbmcoKTogc3RyaW5nIHtcbiAgICAgIHJldHVybiAnRXhwci5Hcm91cGluZyc7XG4gIH1cbn1cblxuZXhwb3J0IGNsYXNzIEtleSBleHRlbmRzIEV4cHIge1xuICAgIHB1YmxpYyBuYW1lOiBUb2tlbjtcblxuICAgIGNvbnN0cnVjdG9yKG5hbWU6IFRva2VuLCBsaW5lOiBudW1iZXIpIHtcbiAgICAgICAgc3VwZXIoKTtcbiAgICAgICAgdGhpcy5uYW1lID0gbmFtZTtcbiAgICAgICAgdGhpcy5saW5lID0gbGluZTtcbiAgICB9XG5cbiAgcHVibGljIGFjY2VwdDxSPih2aXNpdG9yOiBFeHByVmlzaXRvcjxSPik6IFIge1xuICAgICAgcmV0dXJuIHZpc2l0b3IudmlzaXRLZXlFeHByKHRoaXMpO1xuICB9XG5cbiAgcHVibGljIHRvU3RyaW5nKCk6IHN0cmluZyB7XG4gICAgICByZXR1cm4gJ0V4cHIuS2V5JztcbiAgfVxufVxuXG5leHBvcnQgY2xhc3MgTG9naWNhbCBleHRlbmRzIEV4cHIge1xuICAgIHB1YmxpYyBsZWZ0OiBFeHByO1xuICAgIHB1YmxpYyBvcGVyYXRvcjogVG9rZW47XG4gICAgcHVibGljIHJpZ2h0OiBFeHByO1xuXG4gICAgY29uc3RydWN0b3IobGVmdDogRXhwciwgb3BlcmF0b3I6IFRva2VuLCByaWdodDogRXhwciwgbGluZTogbnVtYmVyKSB7XG4gICAgICAgIHN1cGVyKCk7XG4gICAgICAgIHRoaXMubGVmdCA9IGxlZnQ7XG4gICAgICAgIHRoaXMub3BlcmF0b3IgPSBvcGVyYXRvcjtcbiAgICAgICAgdGhpcy5yaWdodCA9IHJpZ2h0O1xuICAgICAgICB0aGlzLmxpbmUgPSBsaW5lO1xuICAgIH1cblxuICBwdWJsaWMgYWNjZXB0PFI+KHZpc2l0b3I6IEV4cHJWaXNpdG9yPFI+KTogUiB7XG4gICAgICByZXR1cm4gdmlzaXRvci52aXNpdExvZ2ljYWxFeHByKHRoaXMpO1xuICB9XG5cbiAgcHVibGljIHRvU3RyaW5nKCk6IHN0cmluZyB7XG4gICAgICByZXR1cm4gJ0V4cHIuTG9naWNhbCc7XG4gIH1cbn1cblxuZXhwb3J0IGNsYXNzIExpc3QgZXh0ZW5kcyBFeHByIHtcbiAgICBwdWJsaWMgdmFsdWU6IEV4cHJbXTtcblxuICAgIGNvbnN0cnVjdG9yKHZhbHVlOiBFeHByW10sIGxpbmU6IG51bWJlcikge1xuICAgICAgICBzdXBlcigpO1xuICAgICAgICB0aGlzLnZhbHVlID0gdmFsdWU7XG4gICAgICAgIHRoaXMubGluZSA9IGxpbmU7XG4gICAgfVxuXG4gIHB1YmxpYyBhY2NlcHQ8Uj4odmlzaXRvcjogRXhwclZpc2l0b3I8Uj4pOiBSIHtcbiAgICAgIHJldHVybiB2aXNpdG9yLnZpc2l0TGlzdEV4cHIodGhpcyk7XG4gIH1cblxuICBwdWJsaWMgdG9TdHJpbmcoKTogc3RyaW5nIHtcbiAgICAgIHJldHVybiAnRXhwci5MaXN0JztcbiAgfVxufVxuXG5leHBvcnQgY2xhc3MgTGl0ZXJhbCBleHRlbmRzIEV4cHIge1xuICAgIHB1YmxpYyB2YWx1ZTogYW55O1xuXG4gICAgY29uc3RydWN0b3IodmFsdWU6IGFueSwgbGluZTogbnVtYmVyKSB7XG4gICAgICAgIHN1cGVyKCk7XG4gICAgICAgIHRoaXMudmFsdWUgPSB2YWx1ZTtcbiAgICAgICAgdGhpcy5saW5lID0gbGluZTtcbiAgICB9XG5cbiAgcHVibGljIGFjY2VwdDxSPih2aXNpdG9yOiBFeHByVmlzaXRvcjxSPik6IFIge1xuICAgICAgcmV0dXJuIHZpc2l0b3IudmlzaXRMaXRlcmFsRXhwcih0aGlzKTtcbiAgfVxuXG4gIHB1YmxpYyB0b1N0cmluZygpOiBzdHJpbmcge1xuICAgICAgcmV0dXJuICdFeHByLkxpdGVyYWwnO1xuICB9XG59XG5cbmV4cG9ydCBjbGFzcyBOZXcgZXh0ZW5kcyBFeHByIHtcbiAgICBwdWJsaWMgY2xheno6IEV4cHI7XG4gICAgcHVibGljIGFyZ3M6IEV4cHJbXTtcblxuICAgIGNvbnN0cnVjdG9yKGNsYXp6OiBFeHByLCBhcmdzOiBFeHByW10sIGxpbmU6IG51bWJlcikge1xuICAgICAgICBzdXBlcigpO1xuICAgICAgICB0aGlzLmNsYXp6ID0gY2xheno7XG4gICAgICAgIHRoaXMuYXJncyA9IGFyZ3M7XG4gICAgICAgIHRoaXMubGluZSA9IGxpbmU7XG4gICAgfVxuXG4gIHB1YmxpYyBhY2NlcHQ8Uj4odmlzaXRvcjogRXhwclZpc2l0b3I8Uj4pOiBSIHtcbiAgICAgIHJldHVybiB2aXNpdG9yLnZpc2l0TmV3RXhwcih0aGlzKTtcbiAgfVxuXG4gIHB1YmxpYyB0b1N0cmluZygpOiBzdHJpbmcge1xuICAgICAgcmV0dXJuICdFeHByLk5ldyc7XG4gIH1cbn1cblxuZXhwb3J0IGNsYXNzIE51bGxDb2FsZXNjaW5nIGV4dGVuZHMgRXhwciB7XG4gICAgcHVibGljIGxlZnQ6IEV4cHI7XG4gICAgcHVibGljIHJpZ2h0OiBFeHByO1xuXG4gICAgY29uc3RydWN0b3IobGVmdDogRXhwciwgcmlnaHQ6IEV4cHIsIGxpbmU6IG51bWJlcikge1xuICAgICAgICBzdXBlcigpO1xuICAgICAgICB0aGlzLmxlZnQgPSBsZWZ0O1xuICAgICAgICB0aGlzLnJpZ2h0ID0gcmlnaHQ7XG4gICAgICAgIHRoaXMubGluZSA9IGxpbmU7XG4gICAgfVxuXG4gIHB1YmxpYyBhY2NlcHQ8Uj4odmlzaXRvcjogRXhwclZpc2l0b3I8Uj4pOiBSIHtcbiAgICAgIHJldHVybiB2aXNpdG9yLnZpc2l0TnVsbENvYWxlc2NpbmdFeHByKHRoaXMpO1xuICB9XG5cbiAgcHVibGljIHRvU3RyaW5nKCk6IHN0cmluZyB7XG4gICAgICByZXR1cm4gJ0V4cHIuTnVsbENvYWxlc2NpbmcnO1xuICB9XG59XG5cbmV4cG9ydCBjbGFzcyBQb3N0Zml4IGV4dGVuZHMgRXhwciB7XG4gICAgcHVibGljIGVudGl0eTogRXhwcjtcbiAgICBwdWJsaWMgaW5jcmVtZW50OiBudW1iZXI7XG5cbiAgICBjb25zdHJ1Y3RvcihlbnRpdHk6IEV4cHIsIGluY3JlbWVudDogbnVtYmVyLCBsaW5lOiBudW1iZXIpIHtcbiAgICAgICAgc3VwZXIoKTtcbiAgICAgICAgdGhpcy5lbnRpdHkgPSBlbnRpdHk7XG4gICAgICAgIHRoaXMuaW5jcmVtZW50ID0gaW5jcmVtZW50O1xuICAgICAgICB0aGlzLmxpbmUgPSBsaW5lO1xuICAgIH1cblxuICBwdWJsaWMgYWNjZXB0PFI+KHZpc2l0b3I6IEV4cHJWaXNpdG9yPFI+KTogUiB7XG4gICAgICByZXR1cm4gdmlzaXRvci52aXNpdFBvc3RmaXhFeHByKHRoaXMpO1xuICB9XG5cbiAgcHVibGljIHRvU3RyaW5nKCk6IHN0cmluZyB7XG4gICAgICByZXR1cm4gJ0V4cHIuUG9zdGZpeCc7XG4gIH1cbn1cblxuZXhwb3J0IGNsYXNzIFNldCBleHRlbmRzIEV4cHIge1xuICAgIHB1YmxpYyBlbnRpdHk6IEV4cHI7XG4gICAgcHVibGljIGtleTogRXhwcjtcbiAgICBwdWJsaWMgdmFsdWU6IEV4cHI7XG5cbiAgICBjb25zdHJ1Y3RvcihlbnRpdHk6IEV4cHIsIGtleTogRXhwciwgdmFsdWU6IEV4cHIsIGxpbmU6IG51bWJlcikge1xuICAgICAgICBzdXBlcigpO1xuICAgICAgICB0aGlzLmVudGl0eSA9IGVudGl0eTtcbiAgICAgICAgdGhpcy5rZXkgPSBrZXk7XG4gICAgICAgIHRoaXMudmFsdWUgPSB2YWx1ZTtcbiAgICAgICAgdGhpcy5saW5lID0gbGluZTtcbiAgICB9XG5cbiAgcHVibGljIGFjY2VwdDxSPih2aXNpdG9yOiBFeHByVmlzaXRvcjxSPik6IFIge1xuICAgICAgcmV0dXJuIHZpc2l0b3IudmlzaXRTZXRFeHByKHRoaXMpO1xuICB9XG5cbiAgcHVibGljIHRvU3RyaW5nKCk6IHN0cmluZyB7XG4gICAgICByZXR1cm4gJ0V4cHIuU2V0JztcbiAgfVxufVxuXG5leHBvcnQgY2xhc3MgUGlwZWxpbmUgZXh0ZW5kcyBFeHByIHtcbiAgICBwdWJsaWMgbGVmdDogRXhwcjtcbiAgICBwdWJsaWMgcmlnaHQ6IEV4cHI7XG5cbiAgICBjb25zdHJ1Y3RvcihsZWZ0OiBFeHByLCByaWdodDogRXhwciwgbGluZTogbnVtYmVyKSB7XG4gICAgICAgIHN1cGVyKCk7XG4gICAgICAgIHRoaXMubGVmdCA9IGxlZnQ7XG4gICAgICAgIHRoaXMucmlnaHQgPSByaWdodDtcbiAgICAgICAgdGhpcy5saW5lID0gbGluZTtcbiAgICB9XG5cbiAgcHVibGljIGFjY2VwdDxSPih2aXNpdG9yOiBFeHByVmlzaXRvcjxSPik6IFIge1xuICAgICAgcmV0dXJuIHZpc2l0b3IudmlzaXRQaXBlbGluZUV4cHIodGhpcyk7XG4gIH1cblxuICBwdWJsaWMgdG9TdHJpbmcoKTogc3RyaW5nIHtcbiAgICAgIHJldHVybiAnRXhwci5QaXBlbGluZSc7XG4gIH1cbn1cblxuZXhwb3J0IGNsYXNzIFNwcmVhZCBleHRlbmRzIEV4cHIge1xuICAgIHB1YmxpYyB2YWx1ZTogRXhwcjtcblxuICAgIGNvbnN0cnVjdG9yKHZhbHVlOiBFeHByLCBsaW5lOiBudW1iZXIpIHtcbiAgICAgICAgc3VwZXIoKTtcbiAgICAgICAgdGhpcy52YWx1ZSA9IHZhbHVlO1xuICAgICAgICB0aGlzLmxpbmUgPSBsaW5lO1xuICAgIH1cblxuICBwdWJsaWMgYWNjZXB0PFI+KHZpc2l0b3I6IEV4cHJWaXNpdG9yPFI+KTogUiB7XG4gICAgICByZXR1cm4gdmlzaXRvci52aXNpdFNwcmVhZEV4cHIodGhpcyk7XG4gIH1cblxuICBwdWJsaWMgdG9TdHJpbmcoKTogc3RyaW5nIHtcbiAgICAgIHJldHVybiAnRXhwci5TcHJlYWQnO1xuICB9XG59XG5cbmV4cG9ydCBjbGFzcyBUZW1wbGF0ZSBleHRlbmRzIEV4cHIge1xuICAgIHB1YmxpYyB2YWx1ZTogc3RyaW5nO1xuXG4gICAgY29uc3RydWN0b3IodmFsdWU6IHN0cmluZywgbGluZTogbnVtYmVyKSB7XG4gICAgICAgIHN1cGVyKCk7XG4gICAgICAgIHRoaXMudmFsdWUgPSB2YWx1ZTtcbiAgICAgICAgdGhpcy5saW5lID0gbGluZTtcbiAgICB9XG5cbiAgcHVibGljIGFjY2VwdDxSPih2aXNpdG9yOiBFeHByVmlzaXRvcjxSPik6IFIge1xuICAgICAgcmV0dXJuIHZpc2l0b3IudmlzaXRUZW1wbGF0ZUV4cHIodGhpcyk7XG4gIH1cblxuICBwdWJsaWMgdG9TdHJpbmcoKTogc3RyaW5nIHtcbiAgICAgIHJldHVybiAnRXhwci5UZW1wbGF0ZSc7XG4gIH1cbn1cblxuZXhwb3J0IGNsYXNzIFRlcm5hcnkgZXh0ZW5kcyBFeHByIHtcbiAgICBwdWJsaWMgY29uZGl0aW9uOiBFeHByO1xuICAgIHB1YmxpYyB0aGVuRXhwcjogRXhwcjtcbiAgICBwdWJsaWMgZWxzZUV4cHI6IEV4cHI7XG5cbiAgICBjb25zdHJ1Y3Rvcihjb25kaXRpb246IEV4cHIsIHRoZW5FeHByOiBFeHByLCBlbHNlRXhwcjogRXhwciwgbGluZTogbnVtYmVyKSB7XG4gICAgICAgIHN1cGVyKCk7XG4gICAgICAgIHRoaXMuY29uZGl0aW9uID0gY29uZGl0aW9uO1xuICAgICAgICB0aGlzLnRoZW5FeHByID0gdGhlbkV4cHI7XG4gICAgICAgIHRoaXMuZWxzZUV4cHIgPSBlbHNlRXhwcjtcbiAgICAgICAgdGhpcy5saW5lID0gbGluZTtcbiAgICB9XG5cbiAgcHVibGljIGFjY2VwdDxSPih2aXNpdG9yOiBFeHByVmlzaXRvcjxSPik6IFIge1xuICAgICAgcmV0dXJuIHZpc2l0b3IudmlzaXRUZXJuYXJ5RXhwcih0aGlzKTtcbiAgfVxuXG4gIHB1YmxpYyB0b1N0cmluZygpOiBzdHJpbmcge1xuICAgICAgcmV0dXJuICdFeHByLlRlcm5hcnknO1xuICB9XG59XG5cbmV4cG9ydCBjbGFzcyBUeXBlb2YgZXh0ZW5kcyBFeHByIHtcbiAgICBwdWJsaWMgdmFsdWU6IEV4cHI7XG5cbiAgICBjb25zdHJ1Y3Rvcih2YWx1ZTogRXhwciwgbGluZTogbnVtYmVyKSB7XG4gICAgICAgIHN1cGVyKCk7XG4gICAgICAgIHRoaXMudmFsdWUgPSB2YWx1ZTtcbiAgICAgICAgdGhpcy5saW5lID0gbGluZTtcbiAgICB9XG5cbiAgcHVibGljIGFjY2VwdDxSPih2aXNpdG9yOiBFeHByVmlzaXRvcjxSPik6IFIge1xuICAgICAgcmV0dXJuIHZpc2l0b3IudmlzaXRUeXBlb2ZFeHByKHRoaXMpO1xuICB9XG5cbiAgcHVibGljIHRvU3RyaW5nKCk6IHN0cmluZyB7XG4gICAgICByZXR1cm4gJ0V4cHIuVHlwZW9mJztcbiAgfVxufVxuXG5leHBvcnQgY2xhc3MgVW5hcnkgZXh0ZW5kcyBFeHByIHtcbiAgICBwdWJsaWMgb3BlcmF0b3I6IFRva2VuO1xuICAgIHB1YmxpYyByaWdodDogRXhwcjtcblxuICAgIGNvbnN0cnVjdG9yKG9wZXJhdG9yOiBUb2tlbiwgcmlnaHQ6IEV4cHIsIGxpbmU6IG51bWJlcikge1xuICAgICAgICBzdXBlcigpO1xuICAgICAgICB0aGlzLm9wZXJhdG9yID0gb3BlcmF0b3I7XG4gICAgICAgIHRoaXMucmlnaHQgPSByaWdodDtcbiAgICAgICAgdGhpcy5saW5lID0gbGluZTtcbiAgICB9XG5cbiAgcHVibGljIGFjY2VwdDxSPih2aXNpdG9yOiBFeHByVmlzaXRvcjxSPik6IFIge1xuICAgICAgcmV0dXJuIHZpc2l0b3IudmlzaXRVbmFyeUV4cHIodGhpcyk7XG4gIH1cblxuICBwdWJsaWMgdG9TdHJpbmcoKTogc3RyaW5nIHtcbiAgICAgIHJldHVybiAnRXhwci5VbmFyeSc7XG4gIH1cbn1cblxuZXhwb3J0IGNsYXNzIFZhcmlhYmxlIGV4dGVuZHMgRXhwciB7XG4gICAgcHVibGljIG5hbWU6IFRva2VuO1xuXG4gICAgY29uc3RydWN0b3IobmFtZTogVG9rZW4sIGxpbmU6IG51bWJlcikge1xuICAgICAgICBzdXBlcigpO1xuICAgICAgICB0aGlzLm5hbWUgPSBuYW1lO1xuICAgICAgICB0aGlzLmxpbmUgPSBsaW5lO1xuICAgIH1cblxuICBwdWJsaWMgYWNjZXB0PFI+KHZpc2l0b3I6IEV4cHJWaXNpdG9yPFI+KTogUiB7XG4gICAgICByZXR1cm4gdmlzaXRvci52aXNpdFZhcmlhYmxlRXhwcih0aGlzKTtcbiAgfVxuXG4gIHB1YmxpYyB0b1N0cmluZygpOiBzdHJpbmcge1xuICAgICAgcmV0dXJuICdFeHByLlZhcmlhYmxlJztcbiAgfVxufVxuXG5leHBvcnQgY2xhc3MgVm9pZCBleHRlbmRzIEV4cHIge1xuICAgIHB1YmxpYyB2YWx1ZTogRXhwcjtcblxuICAgIGNvbnN0cnVjdG9yKHZhbHVlOiBFeHByLCBsaW5lOiBudW1iZXIpIHtcbiAgICAgICAgc3VwZXIoKTtcbiAgICAgICAgdGhpcy52YWx1ZSA9IHZhbHVlO1xuICAgICAgICB0aGlzLmxpbmUgPSBsaW5lO1xuICAgIH1cblxuICBwdWJsaWMgYWNjZXB0PFI+KHZpc2l0b3I6IEV4cHJWaXNpdG9yPFI+KTogUiB7XG4gICAgICByZXR1cm4gdmlzaXRvci52aXNpdFZvaWRFeHByKHRoaXMpO1xuICB9XG5cbiAgcHVibGljIHRvU3RyaW5nKCk6IHN0cmluZyB7XG4gICAgICByZXR1cm4gJ0V4cHIuVm9pZCc7XG4gIH1cbn1cblxuIiwiLy8gQXNzaWdubWVudCBpcyB3ZWFrZXN0LiBCaW5hcnkgb3BlcmF0b3JzIGZvbGxvdyBpbiBpbmNyZWFzaW5nIHByZWNlZGVuY2UuXG4vLyBPdGhlciB0b2tlbnMsIGluY2x1ZGluZyBwaXBlbGluZSwgdGVybmFyeSBhbmQgPz8sIGhhdmUgdGhlaXIgb3duIGdyYW1tYXIuXG5leHBvcnQgY29uc3QgQVNTSUdOTUVOVCA9IDE7XG5jb25zdCBMT0dJQ0FMX09SID0gMjtcbmNvbnN0IExPR0lDQUxfQU5EID0gMztcbmNvbnN0IEJJVFdJU0VfT1IgPSA0O1xuY29uc3QgQklUV0lTRV9YT1IgPSA1O1xuY29uc3QgRVFVQUxJVFkgPSA2O1xuY29uc3QgUkVMQVRJT05BTCA9IDc7XG5jb25zdCBTSElGVCA9IDg7XG5jb25zdCBBRERJVElWRSA9IDk7XG5jb25zdCBNVUxUSVBMSUNBVElWRSA9IDEwO1xuXG4vLyBFbnRyaWVzIGdpdmUgdGhlIHB1YmxpYyB0b2tlbiBuYW1lLCBvcHRpb25hbCBwcmVjZWRlbmNlIGFuZCBvcGVyYXRvciBzcGVsbGluZ3MuXG4vLyBPcmRlciBkZWZpbmVzIHRoZSBudW1lcmljIElEcyBleHBvc2VkIGJ5IFNjYW5uZXIuIEtlZXAga2V5d29yZHMgbGFzdC5cbmV4cG9ydCBjb25zdCBkZWZpbml0aW9ucyA9IFtcbiAgLy8gUGFyc2VyIFRva2Vuc1xuICBbXCJFb2ZcIl0sXG4gIFtcIlBhbmljXCJdLFxuXG4gIC8vIFNpbmdsZSBDaGFyYWN0ZXIgVG9rZW5zXG4gIFtcIkFtcGVyc2FuZFwiLCAwLCBcIiZcIl0sXG4gIFtcIkF0U2lnblwiXSxcbiAgW1wiQ2FyZXRcIiwgQklUV0lTRV9YT1IsIFwiXlwiXSxcbiAgW1wiQ29tbWFcIiwgMCwgXCIsXCJdLFxuICBbXCJEb2xsYXJcIl0sXG4gIFtcIkRvdFwiLCAwLCBcIi5cIl0sXG4gIFtcIkhhc2hcIiwgMCwgXCIjXCJdLFxuICBbXCJMZWZ0QnJhY2VcIiwgMCwgXCJ7XCJdLFxuICBbXCJMZWZ0QnJhY2tldFwiLCAwLCBcIltcIl0sXG4gIFtcIkxlZnRQYXJlblwiLCAwLCBcIihcIl0sXG4gIFtcIlBlcmNlbnRcIiwgTVVMVElQTElDQVRJVkUsIFwiJVwiXSxcbiAgW1wiUGlwZVwiLCBCSVRXSVNFX09SLCBcInxcIl0sXG4gIFtcIlJpZ2h0QnJhY2VcIiwgMCwgXCJ9XCJdLFxuICBbXCJSaWdodEJyYWNrZXRcIiwgMCwgXCJdXCJdLFxuICBbXCJSaWdodFBhcmVuXCIsIDAsIFwiKVwiXSxcbiAgW1wiU2VtaWNvbG9uXCIsIDAsIFwiO1wiXSxcbiAgW1wiU2xhc2hcIiwgTVVMVElQTElDQVRJVkUsIFwiL1wiXSxcbiAgW1wiU3RhclwiLCBNVUxUSVBMSUNBVElWRSwgXCIqXCJdLFxuXG4gIC8vIE9wZXJhdG9ycyBhbmQgdGhlaXIgcHJlZml4ZXNcbiAgW1wiQXJyb3dcIiwgMCwgXCI9PlwiLCBcIjo9XCJdLFxuICBbXCJCYW5nXCIsIDAsIFwiIVwiXSxcbiAgW1wiQmFuZ0VxdWFsXCIsIEVRVUFMSVRZLCBcIiE9XCJdLFxuICBbXCJCYW5nRXF1YWxFcXVhbFwiLCBFUVVBTElUWSwgXCIhPT1cIl0sXG4gIFtcIkNvbG9uXCIsIDAsIFwiOlwiXSxcbiAgW1wiRXF1YWxcIiwgQVNTSUdOTUVOVCwgXCI9XCJdLFxuICBbXCJFcXVhbEVxdWFsXCIsIEVRVUFMSVRZLCBcIj09XCJdLFxuICBbXCJFcXVhbEVxdWFsRXF1YWxcIiwgRVFVQUxJVFksIFwiPT09XCJdLFxuICBbXCJHcmVhdGVyXCIsIFJFTEFUSU9OQUwsIFwiPlwiXSxcbiAgW1wiR3JlYXRlckVxdWFsXCIsIFJFTEFUSU9OQUwsIFwiPj1cIl0sXG4gIFtcIkxlc3NcIiwgUkVMQVRJT05BTCwgXCI8XCJdLFxuICBbXCJMZXNzRXF1YWxcIiwgUkVMQVRJT05BTCwgXCI8PVwiXSxcbiAgW1wiTWludXNcIiwgQURESVRJVkUsIFwiLVwiXSxcbiAgW1wiTWludXNFcXVhbFwiLCBBU1NJR05NRU5ULCBcIi09XCJdLFxuICBbXCJNaW51c01pbnVzXCIsIDAsIFwiLS1cIl0sXG4gIFtcIlBlcmNlbnRFcXVhbFwiLCBBU1NJR05NRU5ULCBcIiU9XCJdLFxuICBbXCJQbHVzXCIsIEFERElUSVZFLCBcIitcIl0sXG4gIFtcIlBsdXNFcXVhbFwiLCBBU1NJR05NRU5ULCBcIis9XCJdLFxuICBbXCJQbHVzUGx1c1wiLCAwLCBcIisrXCJdLFxuICBbXCJRdWVzdGlvblwiLCAwLCBcIj9cIl0sXG4gIFtcIlF1ZXN0aW9uRG90XCIsIDAsIFwiPy5cIl0sXG4gIFtcIlF1ZXN0aW9uUXVlc3Rpb25cIiwgMCwgXCI/P1wiXSxcbiAgW1wiU2xhc2hFcXVhbFwiLCBBU1NJR05NRU5ULCBcIi89XCJdLFxuICBbXCJTdGFyRXF1YWxcIiwgQVNTSUdOTUVOVCwgXCIqPVwiXSxcbiAgW1wiRG90RG90XCIsIDAsIFwiLi5cIl0sXG4gIFtcIkRvdERvdERvdFwiLCAwLCBcIi4uLlwiXSxcbiAgW1wiTGVzc0VxdWFsR3JlYXRlclwiLCAwLCBcIjw9PlwiXSxcblxuICAvLyBMaXRlcmFsc1xuICBbXCJJZGVudGlmaWVyXCJdLFxuICBbXCJUZW1wbGF0ZVwiXSxcbiAgW1wiU3RyaW5nXCJdLFxuICBbXCJOdW1iZXJcIl0sXG5cbiAgLy8gU2hpZnRzLCBwaXBlbGluZSBhbmQgYml0d2lzZSBjb21wbGVtZW50XG4gIFtcIkxlZnRTaGlmdFwiLCBTSElGVCwgXCI8PFwiXSxcbiAgW1wiUmlnaHRTaGlmdFwiLCBTSElGVCwgXCI+PlwiXSxcbiAgW1wiUGlwZWxpbmVcIiwgMCwgXCJ8PlwiXSxcbiAgW1wiVGlsZGVcIiwgMCwgXCJ+XCJdLFxuXG4gIC8vIEtleXdvcmRzXG4gIFtcIkFuZFwiLCBMT0dJQ0FMX0FORCwgXCImJlwiXSxcbiAgW1wiQ29uc3RcIl0sXG4gIFtcIkRlYnVnXCJdLFxuICBbXCJGYWxzZVwiXSxcbiAgW1wiSW5cIiwgUkVMQVRJT05BTF0sXG4gIFtcIkluc3RhbmNlb2ZcIiwgUkVMQVRJT05BTF0sXG4gIFtcIk5ld1wiXSxcbiAgW1wiTnVsbFwiXSxcbiAgW1wiVW5kZWZpbmVkXCJdLFxuICBbXCJPZlwiXSxcbiAgW1wiT3JcIiwgTE9HSUNBTF9PUiwgXCJ8fFwiXSxcbiAgW1wiVHJ1ZVwiXSxcbiAgW1wiVHlwZW9mXCJdLFxuICBbXCJWb2lkXCJdLFxuICBbXCJXaXRoXCJdLFxuXSBhcyBjb25zdCBzYXRpc2ZpZXMgcmVhZG9ubHkgKHJlYWRvbmx5IFtuYW1lOiBzdHJpbmcsIHJhbms/OiBudW1iZXIsIC4uLnN5bWJvbHM6IHN0cmluZ1tdXSlbXTtcblxuZXhwb3J0IGZ1bmN0aW9uIHByZWNlZGVuY2UodHlwZTogVG9rZW5UeXBlKSB7XG4gIHJldHVybiBkZWZpbml0aW9uc1t0eXBlXT8uWzFdID8/IDA7XG59XG5cbnR5cGUgSW5kZXggPSBFeHRyYWN0PGtleW9mIHR5cGVvZiBkZWZpbml0aW9ucywgYCR7bnVtYmVyfWA+O1xudHlwZSBUb2tlbklkcyA9IHtcbiAgW0kgaW4gSW5kZXggYXMgdHlwZW9mIGRlZmluaXRpb25zW0ldWzBdXTogSSBleHRlbmRzIGAke2luZmVyIE4gZXh0ZW5kcyBudW1iZXJ9YCA/IE4gOiBuZXZlcjtcbn07XG5leHBvcnQgdHlwZSBUb2tlbk5hbWUgPSBrZXlvZiBUb2tlbklkcztcbmV4cG9ydCB0eXBlIFRva2VuVHlwZSA9IFRva2VuSWRzW1Rva2VuTmFtZV07XG5cbi8vIEtlZXAgYm90aCBlbnVtIGxvb2t1cHMgd2l0aG91dCBlbWl0dGluZyBhIHNlcGFyYXRlIGFzc2lnbm1lbnQgcGVyIHRva2VuLlxuZnVuY3Rpb24gdG9rZW5UYWJsZSgpIHtcbiAgY29uc3QgdGFibGU6IFJlY29yZDxzdHJpbmcsIHN0cmluZyB8IG51bWJlcj4gPSB7fTtcbiAgZGVmaW5pdGlvbnMuZm9yRWFjaCgoW25hbWVdLCBpKSA9PiB7XG4gICAgdGFibGVbbmFtZV0gPSBpO1xuICAgIHRhYmxlW2ldID0gbmFtZTtcbiAgfSk7XG4gIHJldHVybiB0YWJsZSBhcyBUb2tlbklkcyAmIFJlY29yZDxudW1iZXIsIFRva2VuTmFtZT47XG59XG5leHBvcnQgY29uc3QgVG9rZW5UeXBlID0gLyogQF9fUFVSRV9fICovIHRva2VuVGFibGUoKTtcblxuZXhwb3J0IGNsYXNzIFRva2VuIHtcbiAgcHVibGljIG5hbWU6IHN0cmluZztcbiAgcHVibGljIGxpbmU6IG51bWJlcjtcbiAgcHVibGljIGNvbDogbnVtYmVyO1xuICBwdWJsaWMgdHlwZTogVG9rZW5UeXBlO1xuICBwdWJsaWMgbGl0ZXJhbDogYW55O1xuICBwdWJsaWMgbGV4ZW1lOiBzdHJpbmc7XG5cbiAgY29uc3RydWN0b3IoXG4gICAgdHlwZTogVG9rZW5UeXBlLFxuICAgIGxleGVtZTogc3RyaW5nLFxuICAgIGxpdGVyYWw6IGFueSxcbiAgICBsaW5lOiBudW1iZXIsXG4gICAgY29sOiBudW1iZXJcbiAgKSB7XG4gICAgdGhpcy5uYW1lID0gZGVmaW5pdGlvbnNbdHlwZV0/LlswXTtcbiAgICB0aGlzLnR5cGUgPSB0eXBlO1xuICAgIHRoaXMubGV4ZW1lID0gbGV4ZW1lO1xuICAgIHRoaXMubGl0ZXJhbCA9IGxpdGVyYWw7XG4gICAgdGhpcy5saW5lID0gbGluZTtcbiAgICB0aGlzLmNvbCA9IGNvbDtcbiAgfVxuXG4gIHB1YmxpYyB0b1N0cmluZygpIHtcbiAgICByZXR1cm4gYFsoJHt0aGlzLmxpbmV9KTpcIiR7dGhpcy5sZXhlbWV9XCJdYDtcbiAgfVxufVxuXG5leHBvcnQgY29uc3QgV2hpdGVTcGFjZXMgPSBbXCIgXCIsIFwiXFxuXCIsIFwiXFx0XCIsIFwiXFxyXCJdIGFzIGNvbnN0O1xuXG5leHBvcnQgY29uc3QgU2VsZkNsb3NpbmdUYWdzID0gW1xuICBcImFyZWFcIixcbiAgXCJiYXNlXCIsXG4gIFwiYnJcIixcbiAgXCJjb2xcIixcbiAgXCJlbWJlZFwiLFxuICBcImhyXCIsXG4gIFwiaW1nXCIsXG4gIFwiaW5wdXRcIixcbiAgXCJsaW5rXCIsXG4gIFwibWV0YVwiLFxuICBcInBhcmFtXCIsXG4gIFwic291cmNlXCIsXG4gIFwidHJhY2tcIixcbiAgXCJ3YnJcIixcbl07XG4iLCIvLyBHZW5lcmF0ZWQgZnJvbSB0b2tlbi50cyBieSBwbnBtIGdlbmVyYXRvci5cbmV4cG9ydCBjb25zdCBFb2YgPSAwO1xuZXhwb3J0IGNvbnN0IFBhbmljID0gMTtcbmV4cG9ydCBjb25zdCBBbXBlcnNhbmQgPSAyO1xuZXhwb3J0IGNvbnN0IEF0U2lnbiA9IDM7XG5leHBvcnQgY29uc3QgQ2FyZXQgPSA0O1xuZXhwb3J0IGNvbnN0IENvbW1hID0gNTtcbmV4cG9ydCBjb25zdCBEb2xsYXIgPSA2O1xuZXhwb3J0IGNvbnN0IERvdCA9IDc7XG5leHBvcnQgY29uc3QgSGFzaCA9IDg7XG5leHBvcnQgY29uc3QgTGVmdEJyYWNlID0gOTtcbmV4cG9ydCBjb25zdCBMZWZ0QnJhY2tldCA9IDEwO1xuZXhwb3J0IGNvbnN0IExlZnRQYXJlbiA9IDExO1xuZXhwb3J0IGNvbnN0IFBlcmNlbnQgPSAxMjtcbmV4cG9ydCBjb25zdCBQaXBlID0gMTM7XG5leHBvcnQgY29uc3QgUmlnaHRCcmFjZSA9IDE0O1xuZXhwb3J0IGNvbnN0IFJpZ2h0QnJhY2tldCA9IDE1O1xuZXhwb3J0IGNvbnN0IFJpZ2h0UGFyZW4gPSAxNjtcbmV4cG9ydCBjb25zdCBTZW1pY29sb24gPSAxNztcbmV4cG9ydCBjb25zdCBTbGFzaCA9IDE4O1xuZXhwb3J0IGNvbnN0IFN0YXIgPSAxOTtcbmV4cG9ydCBjb25zdCBBcnJvdyA9IDIwO1xuZXhwb3J0IGNvbnN0IEJhbmcgPSAyMTtcbmV4cG9ydCBjb25zdCBCYW5nRXF1YWwgPSAyMjtcbmV4cG9ydCBjb25zdCBCYW5nRXF1YWxFcXVhbCA9IDIzO1xuZXhwb3J0IGNvbnN0IENvbG9uID0gMjQ7XG5leHBvcnQgY29uc3QgRXF1YWwgPSAyNTtcbmV4cG9ydCBjb25zdCBFcXVhbEVxdWFsID0gMjY7XG5leHBvcnQgY29uc3QgRXF1YWxFcXVhbEVxdWFsID0gMjc7XG5leHBvcnQgY29uc3QgR3JlYXRlciA9IDI4O1xuZXhwb3J0IGNvbnN0IEdyZWF0ZXJFcXVhbCA9IDI5O1xuZXhwb3J0IGNvbnN0IExlc3MgPSAzMDtcbmV4cG9ydCBjb25zdCBMZXNzRXF1YWwgPSAzMTtcbmV4cG9ydCBjb25zdCBNaW51cyA9IDMyO1xuZXhwb3J0IGNvbnN0IE1pbnVzRXF1YWwgPSAzMztcbmV4cG9ydCBjb25zdCBNaW51c01pbnVzID0gMzQ7XG5leHBvcnQgY29uc3QgUGVyY2VudEVxdWFsID0gMzU7XG5leHBvcnQgY29uc3QgUGx1cyA9IDM2O1xuZXhwb3J0IGNvbnN0IFBsdXNFcXVhbCA9IDM3O1xuZXhwb3J0IGNvbnN0IFBsdXNQbHVzID0gMzg7XG5leHBvcnQgY29uc3QgUXVlc3Rpb24gPSAzOTtcbmV4cG9ydCBjb25zdCBRdWVzdGlvbkRvdCA9IDQwO1xuZXhwb3J0IGNvbnN0IFF1ZXN0aW9uUXVlc3Rpb24gPSA0MTtcbmV4cG9ydCBjb25zdCBTbGFzaEVxdWFsID0gNDI7XG5leHBvcnQgY29uc3QgU3RhckVxdWFsID0gNDM7XG5leHBvcnQgY29uc3QgRG90RG90ID0gNDQ7XG5leHBvcnQgY29uc3QgRG90RG90RG90ID0gNDU7XG5leHBvcnQgY29uc3QgTGVzc0VxdWFsR3JlYXRlciA9IDQ2O1xuZXhwb3J0IGNvbnN0IElkZW50aWZpZXIgPSA0NztcbmV4cG9ydCBjb25zdCBUZW1wbGF0ZSA9IDQ4O1xuZXhwb3J0IGNvbnN0IFN0cmluZyA9IDQ5O1xuZXhwb3J0IGNvbnN0IE51bWJlciA9IDUwO1xuZXhwb3J0IGNvbnN0IExlZnRTaGlmdCA9IDUxO1xuZXhwb3J0IGNvbnN0IFJpZ2h0U2hpZnQgPSA1MjtcbmV4cG9ydCBjb25zdCBQaXBlbGluZSA9IDUzO1xuZXhwb3J0IGNvbnN0IFRpbGRlID0gNTQ7XG5leHBvcnQgY29uc3QgQW5kID0gNTU7XG5leHBvcnQgY29uc3QgQ29uc3QgPSA1NjtcbmV4cG9ydCBjb25zdCBEZWJ1ZyA9IDU3O1xuZXhwb3J0IGNvbnN0IEZhbHNlID0gNTg7XG5leHBvcnQgY29uc3QgSW4gPSA1OTtcbmV4cG9ydCBjb25zdCBJbnN0YW5jZW9mID0gNjA7XG5leHBvcnQgY29uc3QgTmV3ID0gNjE7XG5leHBvcnQgY29uc3QgTnVsbCA9IDYyO1xuZXhwb3J0IGNvbnN0IFVuZGVmaW5lZCA9IDYzO1xuZXhwb3J0IGNvbnN0IE9mID0gNjQ7XG5leHBvcnQgY29uc3QgT3IgPSA2NTtcbmV4cG9ydCBjb25zdCBUcnVlID0gNjY7XG5leHBvcnQgY29uc3QgVHlwZW9mID0gNjc7XG5leHBvcnQgY29uc3QgVm9pZCA9IDY4O1xuZXhwb3J0IGNvbnN0IFdpdGggPSA2OTtcbiIsImltcG9ydCAqIGFzIEtFcnJvckNvZGUgZnJvbSBcIi4vdHlwZXMvY29kZXNcIjtcbmltcG9ydCB7IEthc3BlckVycm9yLCBLRXJyb3JDb2RlVHlwZSB9IGZyb20gXCIuL3R5cGVzL2Vycm9yXCI7XG5pbXBvcnQgKiBhcyBFeHByIGZyb20gXCIuL3R5cGVzL2V4cHJlc3Npb25zXCI7XG5pbXBvcnQgeyBBU1NJR05NRU5ULCBwcmVjZWRlbmNlLCBUb2tlbiwgdHlwZSBUb2tlblR5cGUgYXMgVG9rZW5JZCB9IGZyb20gXCIuL3R5cGVzL3Rva2VuXCI7XG5pbXBvcnQgKiBhcyBUb2tlblR5cGUgZnJvbSBcIi4vdHlwZXMvdG9rZW4taWRzXCI7XG5cbmV4cG9ydCBjbGFzcyBFeHByZXNzaW9uUGFyc2VyIHtcbiAgcHJpdmF0ZSBjdXJyZW50OiBudW1iZXI7XG4gIHByaXZhdGUgdG9rZW5zOiBUb2tlbltdO1xuICBwcml2YXRlIHNvdXJjZTogc3RyaW5nO1xuXG4gIHB1YmxpYyBwYXJzZSh0b2tlbnM6IFRva2VuW10sIHNvdXJjZSA9IFwiXCIpOiBFeHByLkV4cHJbXSB7XG4gICAgdGhpcy5jdXJyZW50ID0gMDtcbiAgICB0aGlzLnRva2VucyA9IHRva2VucztcbiAgICB0aGlzLnNvdXJjZSA9IHNvdXJjZTtcbiAgICBjb25zdCBleHByZXNzaW9uczogRXhwci5FeHByW10gPSBbXTtcbiAgICB3aGlsZSAoIXRoaXMuZW9mKCkpIHtcbiAgICAgIGV4cHJlc3Npb25zLnB1c2godGhpcy5leHByZXNzaW9uKCkpO1xuICAgIH1cbiAgICByZXR1cm4gZXhwcmVzc2lvbnM7XG4gIH1cblxuICBwcml2YXRlIG1hdGNoKC4uLnR5cGVzOiBUb2tlbklkW10pOiBUb2tlbiB8IHVuZGVmaW5lZCB7XG4gICAgZm9yIChjb25zdCB0eXBlIG9mIHR5cGVzKSB7XG4gICAgICBpZiAodGhpcy5jaGVjayh0eXBlKSkgcmV0dXJuIHRoaXMuYWR2YW5jZSgpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgYWR2YW5jZSgpOiBUb2tlbiB7XG4gICAgY29uc3QgdG9rZW4gPSB0aGlzLnBlZWsoKTtcbiAgICBpZiAodG9rZW4udHlwZSAhPT0gVG9rZW5UeXBlLkVvZikgdGhpcy5jdXJyZW50Kys7XG4gICAgcmV0dXJuIHRva2VuO1xuICB9XG5cbiAgcHJpdmF0ZSBwZWVrKCk6IFRva2VuIHtcbiAgICByZXR1cm4gdGhpcy50b2tlbnNbdGhpcy5jdXJyZW50XTtcbiAgfVxuXG4gIHByaXZhdGUgcHJldmlvdXMoKTogVG9rZW4ge1xuICAgIHJldHVybiB0aGlzLnRva2Vuc1t0aGlzLmN1cnJlbnQgLSAxXTtcbiAgfVxuXG4gIHByaXZhdGUgY2hlY2sodHlwZTogVG9rZW5JZCk6IGJvb2xlYW4ge1xuICAgIHJldHVybiB0aGlzLnBlZWsoKS50eXBlID09PSB0eXBlO1xuICB9XG5cbiAgcHJpdmF0ZSBlb2YoKTogYm9vbGVhbiB7XG4gICAgcmV0dXJuIHRoaXMuY2hlY2soVG9rZW5UeXBlLkVvZik7XG4gIH1cblxuICBwcml2YXRlIGNvbnN1bWUodHlwZTogVG9rZW5JZCwgbWVzc2FnZTogc3RyaW5nKTogVG9rZW4ge1xuICAgIGNvbnN0IHRva2VuID0gdGhpcy5wZWVrKCk7XG4gICAgaWYgKHRva2VuLnR5cGUgPT09IHR5cGUpIHJldHVybiB0aGlzLmFkdmFuY2UoKTtcbiAgICByZXR1cm4gdGhpcy5lcnJvcihLRXJyb3JDb2RlLlVORVhQRUNURURfVE9LRU4sIHRva2VuLCB7IG1lc3NhZ2U6IG1lc3NhZ2UsIHRva2VuOiB0b2tlbi5sZXhlbWUgfSk7XG4gIH1cblxuICBwcml2YXRlIGVycm9yKGNvZGU6IEtFcnJvckNvZGVUeXBlLCB0b2tlbjogVG9rZW4sIGFyZ3M6IGFueSA9IHt9KTogYW55IHtcbiAgICB0aHJvdyBuZXcgS2FzcGVyRXJyb3IoY29kZSwgYXJncywgeyBsaW5lOiB0b2tlbi5saW5lLCBjb2w6IHRva2VuLmNvbCwgc291cmNlOiB0aGlzLnNvdXJjZSB9KTtcbiAgfVxuXG4gIHB1YmxpYyBmb3JlYWNoKHRva2VuczogVG9rZW5bXSwgc291cmNlID0gXCJcIik6IEV4cHIuRXhwciB7XG4gICAgdGhpcy5zb3VyY2UgPSBzb3VyY2U7XG4gICAgdGhpcy5jdXJyZW50ID0gMDtcbiAgICB0aGlzLnRva2VucyA9IHRva2VucztcblxuICAgIGNvbnN0IG5hbWUgPSB0aGlzLmNvbnN1bWUoVG9rZW5UeXBlLklkZW50aWZpZXIsIFwiRXhwZWN0ZWQgYW4gQGVhY2ggdmFyaWFibGVcIik7XG4gICAgY29uc3Qga2V5ID0gdGhpcy5tYXRjaChUb2tlblR5cGUuV2l0aClcbiAgICAgID8gdGhpcy5jb25zdW1lKFRva2VuVHlwZS5JZGVudGlmaWVyLCAnRXhwZWN0ZWQgYSBuYW1lIGFmdGVyIFwid2l0aFwiJykgOiBudWxsO1xuICAgIHRoaXMuY29uc3VtZShUb2tlblR5cGUuT2YsICdFeHBlY3RlZCBcIm9mXCIgaW4gQGVhY2gnKTtcbiAgICBjb25zdCBpdGVyYWJsZSA9IHRoaXMuZXhwcmVzc2lvbigpO1xuICAgIHRoaXMuY29uc3VtZShUb2tlblR5cGUuRW9mLCBcIkV4cGVjdGVkIGVuZCBvZiBAZWFjaFwiKTtcblxuICAgIHJldHVybiBuZXcgRXhwci5FYWNoKG5hbWUsIGtleSwgaXRlcmFibGUsIG5hbWUubGluZSk7XG4gIH1cblxuICBwcml2YXRlIGV4cHJlc3Npb24oKTogRXhwci5FeHByIHtcbiAgICBjb25zdCBleHByZXNzaW9uID0gdGhpcy5hc3NpZ25tZW50KCk7XG4gICAgd2hpbGUgKHRoaXMubWF0Y2goVG9rZW5UeXBlLlNlbWljb2xvbikpIHsgLyogc2tpcCBzZXBhcmF0b3JzICovIH1cbiAgICByZXR1cm4gZXhwcmVzc2lvbjtcbiAgfVxuXG4gIHByaXZhdGUgYXNzaWdubWVudCgpOiBFeHByLkV4cHIge1xuICAgIGNvbnN0IGV4cHI6IEV4cHIuRXhwciA9IHRoaXMucGlwZWxpbmUoKTtcbiAgICBpZiAocHJlY2VkZW5jZSh0aGlzLnBlZWsoKS50eXBlKSA9PT0gQVNTSUdOTUVOVCkge1xuICAgICAgY29uc3Qgb3BlcmF0b3IgPSB0aGlzLmFkdmFuY2UoKTtcbiAgICAgIGNvbnN0IHJpZ2h0ID0gdGhpcy5hc3NpZ25tZW50KCk7XG4gICAgICAvLyBLZWVwIHRoZSBvcmlnaW5hbCB0YXJnZXQgaW4gdGhlIGNvbXBvdW5kIG9wZXJhdGlvbi4gVGhlIGludGVycHJldGVyXG4gICAgICAvLyBjYW4gdGhlbiByZXVzZSBpdHMgcmVzb2x2ZWQgcmVjZWl2ZXIgYW5kIGluZGV4IGZvciB0aGUgd3JpdGUuXG4gICAgICBjb25zdCB2YWx1ZSA9IG9wZXJhdG9yLnR5cGUgPT09IFRva2VuVHlwZS5FcXVhbFxuICAgICAgICA/IHJpZ2h0IDogbmV3IEV4cHIuQmluYXJ5KGV4cHIsIG9wZXJhdG9yLCByaWdodCwgb3BlcmF0b3IubGluZSk7XG4gICAgICBpZiAoZXhwciBpbnN0YW5jZW9mIEV4cHIuVmFyaWFibGUpIHJldHVybiBuZXcgRXhwci5Bc3NpZ24oZXhwci5uYW1lLCB2YWx1ZSwgZXhwci5saW5lKTtcbiAgICAgIGlmIChleHByIGluc3RhbmNlb2YgRXhwci5HZXQpIHJldHVybiBuZXcgRXhwci5TZXQoZXhwci5lbnRpdHksIGV4cHIua2V5LCB2YWx1ZSwgZXhwci5saW5lKTtcbiAgICAgIHRoaXMuZXJyb3IoS0Vycm9yQ29kZS5JTlZBTElEX0xWQUxVRSwgb3BlcmF0b3IpO1xuICAgIH1cbiAgICByZXR1cm4gZXhwcjtcbiAgfVxuXG4gIHByaXZhdGUgcGlwZWxpbmUoKTogRXhwci5FeHByIHtcbiAgICBsZXQgZXhwciA9IHRoaXMudGVybmFyeSgpO1xuICAgIHdoaWxlICh0aGlzLm1hdGNoKFRva2VuVHlwZS5QaXBlbGluZSkpIHtcbiAgICAgIGNvbnN0IHJpZ2h0ID0gdGhpcy50ZXJuYXJ5KCk7XG4gICAgICBleHByID0gbmV3IEV4cHIuUGlwZWxpbmUoZXhwciwgcmlnaHQsIGV4cHIubGluZSk7XG4gICAgfVxuICAgIHJldHVybiBleHByO1xuICB9XG5cbiAgcHJpdmF0ZSB0ZXJuYXJ5KCk6IEV4cHIuRXhwciB7XG4gICAgY29uc3QgZXhwciA9IHRoaXMubnVsbENvYWxlc2NpbmcoKTtcbiAgICBpZiAodGhpcy5tYXRjaChUb2tlblR5cGUuUXVlc3Rpb24pKSB7XG4gICAgICBjb25zdCB0aGVuRXhwcjogRXhwci5FeHByID0gdGhpcy50ZXJuYXJ5KCk7XG4gICAgICB0aGlzLmNvbnN1bWUoVG9rZW5UeXBlLkNvbG9uLCBgRXhwZWN0ZWQgXCI6XCIgYWZ0ZXIgdGVybmFyeSA/IGV4cHJlc3Npb25gKTtcbiAgICAgIGNvbnN0IGVsc2VFeHByOiBFeHByLkV4cHIgPSB0aGlzLnRlcm5hcnkoKTtcbiAgICAgIHJldHVybiBuZXcgRXhwci5UZXJuYXJ5KGV4cHIsIHRoZW5FeHByLCBlbHNlRXhwciwgZXhwci5saW5lKTtcbiAgICB9XG4gICAgcmV0dXJuIGV4cHI7XG4gIH1cblxuICBwcml2YXRlIG51bGxDb2FsZXNjaW5nKCk6IEV4cHIuRXhwciB7XG4gICAgY29uc3QgZXhwciA9IHRoaXMuYmluYXJ5KCk7XG4gICAgaWYgKHRoaXMubWF0Y2goVG9rZW5UeXBlLlF1ZXN0aW9uUXVlc3Rpb24pKSB7XG4gICAgICBjb25zdCByaWdodEV4cHI6IEV4cHIuRXhwciA9IHRoaXMubnVsbENvYWxlc2NpbmcoKTtcbiAgICAgIHJldHVybiBuZXcgRXhwci5OdWxsQ29hbGVzY2luZyhleHByLCByaWdodEV4cHIsIGV4cHIubGluZSk7XG4gICAgfVxuICAgIHJldHVybiBleHByO1xuICB9XG5cbiAgLy8gQmluYXJ5IG9wZXJhdG9ycyBhc3NvY2lhdGUgdG8gdGhlIGxlZnQuXG4gIHByaXZhdGUgYmluYXJ5KG1pbiA9IEFTU0lHTk1FTlQgKyAxKTogRXhwci5FeHByIHtcbiAgICBsZXQgbGVmdCA9IHRoaXMudW5hcnkoKTtcbiAgICB3aGlsZSAodHJ1ZSkge1xuICAgICAgY29uc3QgcmFuayA9IHByZWNlZGVuY2UodGhpcy5wZWVrKCkudHlwZSk7XG4gICAgICBpZiAocmFuayA8IG1pbikgcmV0dXJuIGxlZnQ7XG4gICAgICBjb25zdCBvcGVyYXRvciA9IHRoaXMuYWR2YW5jZSgpO1xuICAgICAgY29uc3QgcmlnaHQgPSB0aGlzLmJpbmFyeShyYW5rICsgMSk7XG4gICAgICBjb25zdCBOb2RlID0gb3BlcmF0b3IudHlwZSA9PT0gVG9rZW5UeXBlLkFuZCB8fCBvcGVyYXRvci50eXBlID09PSBUb2tlblR5cGUuT3JcbiAgICAgICAgPyBFeHByLkxvZ2ljYWwgOiBFeHByLkJpbmFyeTtcbiAgICAgIGxlZnQgPSBuZXcgTm9kZShsZWZ0LCBvcGVyYXRvciwgcmlnaHQsIG9wZXJhdG9yLmxpbmUpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgdW5hcnkoKTogRXhwci5FeHByIHtcbiAgICBjb25zdCBvcGVyYXRvciA9IHRoaXMubWF0Y2goXG4gICAgICBUb2tlblR5cGUuVHlwZW9mLFxuICAgICAgVG9rZW5UeXBlLk1pbnVzLFxuICAgICAgVG9rZW5UeXBlLkJhbmcsXG4gICAgICBUb2tlblR5cGUuVGlsZGUsXG4gICAgICBUb2tlblR5cGUuRG9sbGFyLFxuICAgICAgVG9rZW5UeXBlLlBsdXNQbHVzLFxuICAgICAgVG9rZW5UeXBlLk1pbnVzTWludXNcbiAgICApO1xuICAgIGlmIChvcGVyYXRvcikge1xuICAgICAgY29uc3QgcmlnaHQ6IEV4cHIuRXhwciA9IHRoaXMudW5hcnkoKTtcbiAgICAgIHJldHVybiBvcGVyYXRvci50eXBlID09PSBUb2tlblR5cGUuVHlwZW9mXG4gICAgICAgID8gbmV3IEV4cHIuVHlwZW9mKHJpZ2h0LCBvcGVyYXRvci5saW5lKSA6IG5ldyBFeHByLlVuYXJ5KG9wZXJhdG9yLCByaWdodCwgb3BlcmF0b3IubGluZSk7XG4gICAgfVxuICAgIGNvbnN0IGV4cHIgPSB0aGlzLmNhbGwoKTtcbiAgICBjb25zdCBwb3N0Zml4ID0gdGhpcy5tYXRjaChUb2tlblR5cGUuUGx1c1BsdXMsIFRva2VuVHlwZS5NaW51c01pbnVzKTtcbiAgICByZXR1cm4gcG9zdGZpeFxuICAgICAgPyBuZXcgRXhwci5Qb3N0Zml4KGV4cHIsIHBvc3RmaXgudHlwZSA9PT0gVG9rZW5UeXBlLlBsdXNQbHVzID8gMSA6IC0xLCBleHByLmxpbmUpIDogZXhwcjtcbiAgfVxuXG4gIHByaXZhdGUgY2FsbCgpOiBFeHByLkV4cHIge1xuICAgIGxldCBjb25zdHJ1Y3QgPSB0aGlzLm1hdGNoKFRva2VuVHlwZS5OZXcpO1xuICAgIGxldCBleHByID0gdGhpcy5wcmltYXJ5KCk7XG4gICAgd2hpbGUgKHRydWUpIHtcbiAgICAgIGNvbnN0IG9wdGlvbmFsID0gdGhpcy5tYXRjaChUb2tlblR5cGUuUXVlc3Rpb25Eb3QpO1xuICAgICAgaWYgKHRoaXMubWF0Y2goVG9rZW5UeXBlLkxlZnRQYXJlbikpIHtcbiAgICAgICAgLy8gT25seSB0aGUgZmlyc3QgYXJndW1lbnQgbGlzdCBiZWxvbmdzIHRvIHRoZSBjb25zdHJ1Y3Rvci5cbiAgICAgICAgY29uc3QgYXJncyA9IHRoaXMuZW50cmllcyhUb2tlblR5cGUuUmlnaHRQYXJlbiwgJ0V4cGVjdGVkIFwiKVwiIGFmdGVyIGFyZ3VtZW50cycpO1xuICAgICAgICBjb25zdCBjbG9zZSA9IHRoaXMucHJldmlvdXMoKTtcbiAgICAgICAgZXhwciA9IGNvbnN0cnVjdCA/IG5ldyBFeHByLk5ldyhleHByLCBhcmdzLCBjb25zdHJ1Y3QubGluZSlcbiAgICAgICAgICA6IG5ldyBFeHByLkNhbGwoZXhwciwgY2xvc2UsIGFyZ3MsIGNsb3NlLmxpbmUsICEhb3B0aW9uYWwpO1xuICAgICAgICBjb25zdHJ1Y3QgPSB1bmRlZmluZWQ7XG4gICAgICB9IGVsc2UgaWYgKHRoaXMubWF0Y2goVG9rZW5UeXBlLkxlZnRCcmFja2V0KSkge1xuICAgICAgICBjb25zdCBvcGVyYXRvciA9IG9wdGlvbmFsID8/IHRoaXMucHJldmlvdXMoKTtcbiAgICAgICAgY29uc3Qga2V5ID0gdGhpcy5leHByZXNzaW9uKCk7XG4gICAgICAgIHRoaXMuY29uc3VtZShUb2tlblR5cGUuUmlnaHRCcmFja2V0LCAnRXhwZWN0ZWQgXCJdXCIgYWZ0ZXIgYW4gaW5kZXgnKTtcbiAgICAgICAgZXhwciA9IG5ldyBFeHByLkdldChleHByLCBrZXksIG9wZXJhdG9yLnR5cGUsIG9wZXJhdG9yLmxpbmUpO1xuICAgICAgfSBlbHNlIGlmIChvcHRpb25hbCB8fCB0aGlzLm1hdGNoKFRva2VuVHlwZS5Eb3QpKSB7XG4gICAgICAgIGNvbnN0IG9wZXJhdG9yID0gdGhpcy5wcmV2aW91cygpO1xuICAgICAgICBjb25zdCBuYW1lID0gdGhpcy5wcm9wZXJ0eU5hbWUoKSA/IHRoaXMuYWR2YW5jZSgpXG4gICAgICAgICAgOiB0aGlzLmNvbnN1bWUoVG9rZW5UeXBlLklkZW50aWZpZXIsIFwiRXhwZWN0IHByb3BlcnR5IG5hbWUgYWZ0ZXIgJy4nXCIpO1xuICAgICAgICBleHByID0gbmV3IEV4cHIuR2V0KGV4cHIsIG5ldyBFeHByLktleShuYW1lLCBuYW1lLmxpbmUpLCBvcGVyYXRvci50eXBlLCBuYW1lLmxpbmUpO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgcmV0dXJuIGNvbnN0cnVjdCA/IG5ldyBFeHByLk5ldyhleHByLCBbXSwgY29uc3RydWN0LmxpbmUpIDogZXhwcjtcbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICAvLyBSZXN0b3JlIHRoZSBvcGVuaW5nIHBvc2l0aW9uIHdoZW4gdGhlIHBhcmVudGhlc2VzIGFyZSBhIGdyb3VwaW5nLlxuICBwcml2YXRlIGFycm93UGFyYW1zKCk6IFRva2VuW10gfCB1bmRlZmluZWQge1xuICAgIGNvbnN0IHN0YXJ0ID0gdGhpcy5jdXJyZW50O1xuICAgIGNvbnN0IHBhcmFtczogVG9rZW5bXSA9IFtdO1xuICAgIGlmICghdGhpcy5jaGVjayhUb2tlblR5cGUuUmlnaHRQYXJlbikpIHtcbiAgICAgIGRvIHtcbiAgICAgICAgY29uc3QgcGFyYW0gPSB0aGlzLm1hdGNoKFRva2VuVHlwZS5JZGVudGlmaWVyKTtcbiAgICAgICAgaWYgKCFwYXJhbSkge1xuICAgICAgICAgIHRoaXMuY3VycmVudCA9IHN0YXJ0O1xuICAgICAgICAgIHJldHVybjtcbiAgICAgICAgfVxuICAgICAgICBwYXJhbXMucHVzaChwYXJhbSk7XG4gICAgICB9IHdoaWxlICh0aGlzLm1hdGNoKFRva2VuVHlwZS5Db21tYSkpO1xuICAgIH1cbiAgICBpZiAodGhpcy5tYXRjaChUb2tlblR5cGUuUmlnaHRQYXJlbikgJiYgdGhpcy5tYXRjaChUb2tlblR5cGUuQXJyb3cpKSByZXR1cm4gcGFyYW1zO1xuICAgIHRoaXMuY3VycmVudCA9IHN0YXJ0O1xuICB9XG5cbiAgLy8gQ2FsbHMsIGxpc3RzIGFuZCBkaWN0aW9uYXJpZXMgc2hhcmUgc2VwYXJhdG9yIGFuZCBzcHJlYWQgc3ludGF4LlxuICBwcml2YXRlIGVudHJpZXMoY2xvc2U6IFRva2VuSWQsIG1lc3NhZ2U6IHN0cmluZyk6IEV4cHIuRXhwcltdIHtcbiAgICBjb25zdCB2YWx1ZXM6IEV4cHIuRXhwcltdID0gW107XG4gICAgaWYgKCF0aGlzLmNoZWNrKGNsb3NlKSkge1xuICAgICAgZG8ge1xuICAgICAgICBpZiAodGhpcy5tYXRjaChUb2tlblR5cGUuRG90RG90RG90KSkge1xuICAgICAgICAgIHZhbHVlcy5wdXNoKG5ldyBFeHByLlNwcmVhZCh0aGlzLmV4cHJlc3Npb24oKSwgdGhpcy5wcmV2aW91cygpLmxpbmUpKTtcbiAgICAgICAgfSBlbHNlIGlmIChjbG9zZSA9PT0gVG9rZW5UeXBlLlJpZ2h0QnJhY2UpIHtcbiAgICAgICAgICBjb25zdCBrZXkgPSB0aGlzLnByb3BlcnR5S2V5KCk7XG4gICAgICAgICAgY29uc3QgdmFsdWUgPSB0aGlzLm1hdGNoKFRva2VuVHlwZS5Db2xvbikgPyB0aGlzLmV4cHJlc3Npb24oKSA6IG5ldyBFeHByLlZhcmlhYmxlKGtleSwga2V5LmxpbmUpO1xuICAgICAgICAgIHZhbHVlcy5wdXNoKG5ldyBFeHByLlNldChudWxsLCBuZXcgRXhwci5LZXkoa2V5LCBrZXkubGluZSksIHZhbHVlLCBrZXkubGluZSkpO1xuICAgICAgICB9IGVsc2UgdmFsdWVzLnB1c2godGhpcy5leHByZXNzaW9uKCkpO1xuICAgICAgfSB3aGlsZSAodGhpcy5tYXRjaChUb2tlblR5cGUuQ29tbWEpKTtcbiAgICB9XG4gICAgdGhpcy5jb25zdW1lKGNsb3NlLCBtZXNzYWdlKTtcbiAgICByZXR1cm4gdmFsdWVzO1xuICB9XG5cbiAgcHJpdmF0ZSBwcm9wZXJ0eU5hbWUoKSB7XG4gICAgY29uc3QgdG9rZW4gPSB0aGlzLnBlZWsoKTtcbiAgICAvLyBUaGUgc3ltYm9saWMgJiYgYW5kIHx8IHRva2VucyBzaGFyZSBJRHMgd2l0aCBrZXl3b3JkIGFsaWFzZXMuXG4gICAgcmV0dXJuIHRva2VuLnR5cGUgPT09IFRva2VuVHlwZS5JZGVudGlmaWVyIHx8ICh0b2tlbi50eXBlID49IFRva2VuVHlwZS5BbmQgJiYgdG9rZW4ubGl0ZXJhbCAhPSBudWxsKTtcbiAgfVxuXG4gIHByaXZhdGUgcHJpbWFyeSgpOiBFeHByLkV4cHIge1xuICAgIGNvbnN0IHRva2VuID0gdGhpcy5hZHZhbmNlKCk7XG4gICAgY29uc3QgbGluZSA9IHRva2VuLmxpbmU7XG4gICAgc3dpdGNoICh0b2tlbi50eXBlKSB7XG4gICAgICBjYXNlIFRva2VuVHlwZS5GYWxzZTogcmV0dXJuIG5ldyBFeHByLkxpdGVyYWwoZmFsc2UsIGxpbmUpO1xuICAgICAgY2FzZSBUb2tlblR5cGUuVHJ1ZTogcmV0dXJuIG5ldyBFeHByLkxpdGVyYWwodHJ1ZSwgbGluZSk7XG4gICAgICBjYXNlIFRva2VuVHlwZS5OdWxsOiByZXR1cm4gbmV3IEV4cHIuTGl0ZXJhbChudWxsLCBsaW5lKTtcbiAgICAgIGNhc2UgVG9rZW5UeXBlLlVuZGVmaW5lZDogcmV0dXJuIG5ldyBFeHByLkxpdGVyYWwodW5kZWZpbmVkLCBsaW5lKTtcbiAgICAgIGNhc2UgVG9rZW5UeXBlLk51bWJlcjpcbiAgICAgIGNhc2UgVG9rZW5UeXBlLlN0cmluZzogcmV0dXJuIG5ldyBFeHByLkxpdGVyYWwodG9rZW4ubGl0ZXJhbCwgbGluZSk7XG4gICAgICBjYXNlIFRva2VuVHlwZS5UZW1wbGF0ZTogcmV0dXJuIG5ldyBFeHByLlRlbXBsYXRlKHRva2VuLmxpdGVyYWwsIGxpbmUpO1xuICAgICAgY2FzZSBUb2tlblR5cGUuSWRlbnRpZmllcjpcbiAgICAgICAgaWYgKHRoaXMubWF0Y2goVG9rZW5UeXBlLkFycm93KSkgcmV0dXJuIG5ldyBFeHByLkFycm93RnVuY3Rpb24oW3Rva2VuXSwgdGhpcy5leHByZXNzaW9uKCksIGxpbmUpO1xuICAgICAgICByZXR1cm4gbmV3IEV4cHIuVmFyaWFibGUodG9rZW4sIGxpbmUpO1xuICAgICAgY2FzZSBUb2tlblR5cGUuTGVmdFBhcmVuOiB7XG4gICAgICAgIGNvbnN0IHBhcmFtcyA9IHRoaXMuYXJyb3dQYXJhbXMoKTtcbiAgICAgICAgaWYgKHBhcmFtcykgcmV0dXJuIG5ldyBFeHByLkFycm93RnVuY3Rpb24ocGFyYW1zLCB0aGlzLmV4cHJlc3Npb24oKSwgdGhpcy5wcmV2aW91cygpLmxpbmUpO1xuICAgICAgICBjb25zdCBleHByID0gdGhpcy5leHByZXNzaW9uKCk7XG4gICAgICAgIHRoaXMuY29uc3VtZShUb2tlblR5cGUuUmlnaHRQYXJlbiwgJ0V4cGVjdGVkIFwiKVwiIGFmdGVyIGV4cHJlc3Npb24nKTtcbiAgICAgICAgcmV0dXJuIG5ldyBFeHByLkdyb3VwaW5nKGV4cHIsIGV4cHIubGluZSk7XG4gICAgICB9XG4gICAgICBjYXNlIFRva2VuVHlwZS5MZWZ0QnJhY2U6IHJldHVybiB0aGlzLmRpY3Rpb25hcnkoKTtcbiAgICAgIGNhc2UgVG9rZW5UeXBlLkxlZnRCcmFja2V0OiB7XG4gICAgICAgIGNvbnN0IHZhbHVlcyA9IHRoaXMuZW50cmllcyhUb2tlblR5cGUuUmlnaHRCcmFja2V0LCAnRXhwZWN0ZWQgXCJdXCIgYWZ0ZXIgYXJyYXknKTtcbiAgICAgICAgcmV0dXJuIG5ldyBFeHByLkxpc3QodmFsdWVzLCB2YWx1ZXMubGVuZ3RoID8gbGluZSA6IHRoaXMucHJldmlvdXMoKS5saW5lKTtcbiAgICAgIH1cbiAgICAgIGNhc2UgVG9rZW5UeXBlLlZvaWQ6IHJldHVybiBuZXcgRXhwci5Wb2lkKHRoaXMuZXhwcmVzc2lvbigpLCB0aGlzLnByZXZpb3VzKCkubGluZSk7XG4gICAgICBjYXNlIFRva2VuVHlwZS5EZWJ1ZzogcmV0dXJuIG5ldyBFeHByLkRlYnVnKHRoaXMuZXhwcmVzc2lvbigpLCB0aGlzLnByZXZpb3VzKCkubGluZSk7XG4gICAgICBkZWZhdWx0OiByZXR1cm4gdGhpcy5lcnJvcihLRXJyb3JDb2RlLkVYUEVDVEVEX0VYUFJFU1NJT04sIHRva2VuLCB7IHRva2VuOiB0b2tlbi5sZXhlbWUgfSk7XG4gICAgfVxuICB9XG5cbiAgcHVibGljIGRpY3Rpb25hcnkoKTogRXhwci5FeHByIHtcbiAgICBjb25zdCBsaW5lID0gdGhpcy5wcmV2aW91cygpLmxpbmU7XG4gICAgY29uc3QgcHJvcGVydGllcyA9IHRoaXMuZW50cmllcyhUb2tlblR5cGUuUmlnaHRCcmFjZSwgJ0V4cGVjdGVkIFwifVwiIGFmdGVyIG9iamVjdCcpO1xuICAgIHJldHVybiBuZXcgRXhwci5EaWN0aW9uYXJ5KHByb3BlcnRpZXMsIHByb3BlcnRpZXMubGVuZ3RoID8gbGluZSA6IHRoaXMucHJldmlvdXMoKS5saW5lKTtcbiAgfVxuXG4gIHByaXZhdGUgcHJvcGVydHlLZXkoKTogVG9rZW4ge1xuICAgIGNvbnN0IGtleSA9IHRoaXMucGVlaygpO1xuICAgIGNvbnN0IG5hbWVkID0gdGhpcy5wcm9wZXJ0eU5hbWUoKSAmJiB0aGlzLnRva2Vuc1t0aGlzLmN1cnJlbnQgKyAxXS50eXBlID09PSBUb2tlblR5cGUuQ29sb247XG4gICAgaWYgKCFuYW1lZCAmJiBrZXkudHlwZSAhPT0gVG9rZW5UeXBlLklkZW50aWZpZXIgJiYga2V5LnR5cGUgIT09IFRva2VuVHlwZS5TdHJpbmcgJiYga2V5LnR5cGUgIT09IFRva2VuVHlwZS5OdW1iZXIpIHtcbiAgICAgIHRoaXMuZXJyb3IoS0Vycm9yQ29kZS5JTlZBTElEX0RJQ1RJT05BUllfS0VZLCBrZXksIHsgdG9rZW46IGtleS5sZXhlbWUgfSk7XG4gICAgfVxuICAgIHJldHVybiB0aGlzLmFkdmFuY2UoKTtcbiAgfVxufVxuIiwiaW1wb3J0IHsgVU5FWFBFQ1RFRF9FT0YsIFVOVEVSTUlOQVRFRF9DT01NRU5ULCBVTlRFUk1JTkFURURfU1RSSU5HIH0gZnJvbSBcIi4vdHlwZXMvY29kZXNcIjtcbmltcG9ydCB7IEthc3BlckVycm9yLCB0eXBlIEthc3BlckVycm9yT3B0aW9ucyB9IGZyb20gXCIuL3R5cGVzL2Vycm9yXCI7XG5cbi8vIEVuZCBvZmZzZXQgYWZ0ZXIgYSBjb21tZW50IHN0YXJ0aW5nIGF0IHRoZSBzbGFzaCwgemVybyBmb3IgZGl2aXNpb24sXG4vLyBvciAtMSBmb3IgYW4gdW50ZXJtaW5hdGVkIGJsb2NrLiBMaW5lIGNvbW1lbnRzIGNhbiBlbmQgYXQgRU9GLlxuZXhwb3J0IGZ1bmN0aW9uIGNvbW1lbnRFbmQodGV4dDogc3RyaW5nLCBzbGFzaDogbnVtYmVyKSB7XG4gIGNvbnN0IGtpbmQgPSB0ZXh0W3NsYXNoICsgMV07XG4gIGlmIChraW5kICE9PSBcIi9cIiAmJiBraW5kICE9PSBcIipcIikgcmV0dXJuIDA7XG4gIGNvbnN0IGxpbmUgPSBraW5kID09PSBcIi9cIjtcbiAgY29uc3QgZW5kID0gdGV4dC5pbmRleE9mKGxpbmUgPyBcIlxcblwiIDogXCIqL1wiLCBzbGFzaCArIDIpO1xuICByZXR1cm4gZW5kIDwgMCA/IChsaW5lID8gdGV4dC5sZW5ndGggOiAtMSkgOiBlbmQgKyAobGluZSA/IDEgOiAyKTtcbn1cblxuLy8gc3RhcnQgcG9pbnRzIGp1c3QgcGFzdCB0aGUgb3BlbmVyLiBDb3VudCBpbmRpdmlkdWFsIG9iamVjdCBicmFjZXMsIGlnbm9yaW5nXG4vLyBkZWxpbWl0ZXJzIGluc2lkZSB0aGUgc3RyaW5nIGFuZCBjb21tZW50IGZvcm1zIGFjY2VwdGVkIGJ5IFNjYW5uZXIuXG5leHBvcnQgZnVuY3Rpb24gaW50ZXJwb2xhdGlvbkVuZCh0ZXh0OiBzdHJpbmcsIHN0YXJ0OiBudW1iZXIsIHJhdz86IEthc3BlckVycm9yT3B0aW9ucykge1xuICBsZXQgZGVwdGggPSAwLCBxdW90ZSA9IFwiXCI7XG4gIGZvciAobGV0IGkgPSBzdGFydDsgaSA8IHRleHQubGVuZ3RoOyBpKyspIHtcbiAgICBsZXQgYyA9IHRleHRbaV07XG4gICAgaWYgKHJhdyAmJiBjID09PSBcIiZcIikge1xuICAgICAgaWYgKHRleHQuc3RhcnRzV2l0aChcIiZxdW90O1wiLCBpKSkgYyA9ICdcIic7XG4gICAgICBpZiAodGV4dC5zdGFydHNXaXRoKFwiJmFwb3M7XCIsIGkpKSBjID0gXCInXCI7XG4gICAgfVxuICAgIGlmIChxdW90ZSkge1xuICAgICAgaWYgKGMgPT09IHF1b3RlKSBxdW90ZSA9IFwiXCI7XG4gICAgfSBlbHNlIGlmIChjID09PSAnXCInIHx8IGMgPT09IFwiJ1wiIHx8IGMgPT09IFwiYFwiKSBxdW90ZSA9IGM7XG4gICAgZWxzZSBpZiAoYyA9PT0gXCJ7XCIpIGRlcHRoKys7XG4gICAgZWxzZSBpZiAoYyA9PT0gXCJ9XCIpIHtcbiAgICAgIGlmIChkZXB0aCkgZGVwdGgtLTtcbiAgICAgIGVsc2UgaWYgKHRleHRbc3RhcnQgLSAyXSA9PT0gXCIkXCIgfHwgdGV4dFtpICsgMV0gPT09IFwifVwiKSByZXR1cm4gaTtcbiAgICB9IGVsc2UgaWYgKGMgPT09IFwiL1wiKSB7XG4gICAgICBjb25zdCBlbmQgPSBjb21tZW50RW5kKHRleHQsIGkpO1xuICAgICAgaWYgKGVuZCA8IDApIHRocm93IG5ldyBLYXNwZXJFcnJvcihVTlRFUk1JTkFURURfQ09NTUVOVCwge30sIHJhdyk7XG4gICAgICBpZiAoZW5kKSBpID0gZW5kIC0gMTtcbiAgICB9XG4gIH1cbiAgaWYgKHF1b3RlKSB0aHJvdyBuZXcgS2FzcGVyRXJyb3IoVU5URVJNSU5BVEVEX1NUUklORywgeyBxdW90ZTogcXVvdGUgfSwgcmF3KTtcbiAgdGhyb3cgbmV3IEthc3BlckVycm9yKFVORVhQRUNURURfRU9GLCB7IGVvZkVycm9yOiBcIlVuY2xvc2VkIGludGVycG9sYXRpb25cIiB9LCByYXcpO1xufVxuIiwiZXhwb3J0IGZ1bmN0aW9uIGlzRGlnaXQoY2hhcjogc3RyaW5nKTogYm9vbGVhbiB7XG4gIHJldHVybiBjaGFyID49IFwiMFwiICYmIGNoYXIgPD0gXCI5XCI7XG59XG5cbmV4cG9ydCBmdW5jdGlvbiBpc0FscGhhKGNoYXI6IHN0cmluZyk6IGJvb2xlYW4ge1xuICByZXR1cm4gKFxuICAgIChjaGFyID49IFwiYVwiICYmIGNoYXIgPD0gXCJ6XCIpIHx8IChjaGFyID49IFwiQVwiICYmIGNoYXIgPD0gXCJaXCIpIHx8IGNoYXIgPT09IFwiJFwiIHx8IGNoYXIgPT09IFwiX1wiXG4gICk7XG59XG5cbmV4cG9ydCBmdW5jdGlvbiBpc0FscGhhTnVtZXJpYyhjaGFyOiBzdHJpbmcpOiBib29sZWFuIHtcbiAgcmV0dXJuIGlzQWxwaGEoY2hhcikgfHwgaXNEaWdpdChjaGFyKTtcbn1cbiIsImltcG9ydCB7IGNvbW1lbnRFbmQgfSBmcm9tIFwiLi9pbnRlcnBvbGF0aW9uXCI7XG5pbXBvcnQgKiBhcyBVdGlscyBmcm9tIFwiLi91dGlsc1wiO1xuaW1wb3J0IHsgZGVmaW5pdGlvbnMsIFRva2VuLCB0eXBlIFRva2VuVHlwZSBhcyBUb2tlbklkIH0gZnJvbSBcIi4vdHlwZXMvdG9rZW5cIjtcbmltcG9ydCAqIGFzIFRva2VuVHlwZSBmcm9tIFwiLi90eXBlcy90b2tlbi1pZHNcIjtcbmltcG9ydCAqIGFzIEtFcnJvckNvZGUgZnJvbSBcIi4vdHlwZXMvY29kZXNcIjtcbmltcG9ydCB7IEthc3BlckVycm9yLCBLRXJyb3JDb2RlVHlwZSB9IGZyb20gXCIuL3R5cGVzL2Vycm9yXCI7XG5cbmludGVyZmFjZSBPcGVyYXRvciB7XG4gIHR5cGU/OiBUb2tlbklkO1xuICBuZXh0OiBPcGVyYXRvcltdIHwgdW5kZWZpbmVkO1xufVxuXG4vLyBFYWNoIHByZWZpeCBvZiBhIG11bHRpLWNoYXJhY3RlciBvcGVyYXRvciBpcyBpdHNlbGYgYSB2YWxpZCB0b2tlbi5cbi8vIEJ1aWxkIGEgcHJlZml4IHRyZWUgb25jZSB0byBtYXRjaCB0aGUgbG9uZ2VzdCBzcGVsbGluZyB3aXRob3V0IG1ha2luZ1xuLy8gdGVtcG9yYXJ5IHN1YnN0cmluZ3Mgb24gZWFjaCBzY2FuLlxuZnVuY3Rpb24gbG9va3VwVGFibGVzKCkge1xuICBjb25zdCB3b3JkczogUmVjb3JkPHN0cmluZywgVG9rZW5JZD4gPSBPYmplY3QuY3JlYXRlKG51bGwpO1xuICBjb25zdCByb290OiBPcGVyYXRvciA9IHsgbmV4dDogdW5kZWZpbmVkIH07XG4gIGZvciAoY29uc3QgW2luZGV4LCBbbmFtZSwgLCAuLi5zeW1ib2xzXV0gb2YgZGVmaW5pdGlvbnMuZW50cmllcygpKSB7XG4gICAgY29uc3QgdHlwZSA9IGluZGV4IGFzIFRva2VuSWQ7XG4gICAgaWYgKHR5cGUgPj0gVG9rZW5UeXBlLkFuZCkgd29yZHNbbmFtZS50b0xvd2VyQ2FzZSgpXSA9IHR5cGU7XG4gICAgZm9yIChjb25zdCBzeW1ib2wgb2Ygc3ltYm9scykge1xuICAgICAgbGV0IG5vZGUgPSByb290O1xuICAgICAgZm9yIChjb25zdCBjaGFyIG9mIHN5bWJvbCkge1xuICAgICAgICBjb25zdCBuZXh0ID0gbm9kZS5uZXh0ID8/PSBbXTtcbiAgICAgICAgbm9kZSA9IG5leHRbY2hhci5jaGFyQ29kZUF0KDApXSA/Pz0geyBuZXh0OiB1bmRlZmluZWQgfTtcbiAgICAgIH1cbiAgICAgIG5vZGUudHlwZSA9IHR5cGU7XG4gICAgfVxuICB9XG4gIHJldHVybiB7IHdvcmRzOiB3b3Jkcywgb3BlcmF0b3JzOiByb290Lm5leHQgfTtcbn1cbmNvbnN0IHRhYmxlcyA9IC8qIEBfX1BVUkVfXyAqLyBsb29rdXBUYWJsZXMoKTtcblxuZXhwb3J0IGNsYXNzIFNjYW5uZXIge1xuICAvKiogc2NyaXB0cyBzb3VyY2UgY29kZSAqL1xuICBwdWJsaWMgc291cmNlOiBzdHJpbmc7XG4gIC8qKiBjb250YWlucyB0aGUgc291cmNlIGNvZGUgcmVwcmVzZW50ZWQgYXMgbGlzdCBvZiB0b2tlbnMgKi9cbiAgcHVibGljIHRva2VuczogVG9rZW5bXTtcbiAgLyoqIHBvaW50cyB0byB0aGUgY3VycmVudCBjaGFyYWN0ZXIgYmVpbmcgdG9rZW5pemVkICovXG4gIHByaXZhdGUgY3VycmVudDogbnVtYmVyO1xuICAvKiogcG9pbnRzIHRvIHRoZSBzdGFydCBvZiB0aGUgdG9rZW4gICovXG4gIHByaXZhdGUgc3RhcnQ6IG51bWJlcjtcbiAgLyoqIGN1cnJlbnQgbGluZSBvZiBzb3VyY2UgY29kZSBiZWluZyB0b2tlbml6ZWQgKi9cbiAgcHJpdmF0ZSBsaW5lOiBudW1iZXI7XG4gIC8qKiBjdXJyZW50IGNvbHVtbiBvZiB0aGUgY2hhcmFjdGVyIGJlaW5nIHRva2VuaXplZCAqL1xuICBwcml2YXRlIGNvbDogbnVtYmVyO1xuXG4gIHB1YmxpYyBzY2FuKHNvdXJjZTogc3RyaW5nKTogVG9rZW5bXSB7XG4gICAgdGhpcy5zb3VyY2UgPSBzb3VyY2U7XG4gICAgdGhpcy50b2tlbnMgPSBbXTtcbiAgICB0aGlzLmN1cnJlbnQgPSAwO1xuICAgIHRoaXMuc3RhcnQgPSAwO1xuICAgIHRoaXMubGluZSA9IDE7XG4gICAgdGhpcy5jb2wgPSAxO1xuXG4gICAgd2hpbGUgKCF0aGlzLmVvZigpKSB7XG4gICAgICB0aGlzLnN0YXJ0ID0gdGhpcy5jdXJyZW50O1xuICAgICAgdGhpcy5nZXRUb2tlbigpO1xuICAgIH1cbiAgICB0aGlzLnRva2Vucy5wdXNoKG5ldyBUb2tlbihUb2tlblR5cGUuRW9mLCBcIlwiLCBudWxsLCB0aGlzLmxpbmUsIDApKTtcbiAgICByZXR1cm4gdGhpcy50b2tlbnM7XG4gIH1cblxuICBwcml2YXRlIGVvZigpOiBib29sZWFuIHtcbiAgICByZXR1cm4gdGhpcy5jdXJyZW50ID49IHRoaXMuc291cmNlLmxlbmd0aDtcbiAgfVxuXG4gIHByaXZhdGUgYWR2YW5jZSgpOiBzdHJpbmcge1xuICAgIGNvbnN0IGNoYXIgPSB0aGlzLnNvdXJjZVt0aGlzLmN1cnJlbnQrK107XG4gICAgaWYgKGNoYXIgPT09IFwiXFxuXCIpIHtcbiAgICAgIHRoaXMubGluZSsrO1xuICAgICAgdGhpcy5jb2wgPSAxO1xuICAgIH0gZWxzZSB0aGlzLmNvbCsrO1xuICAgIHJldHVybiBjaGFyO1xuICB9XG5cbiAgcHJpdmF0ZSBhZGRUb2tlbih0b2tlblR5cGU6IFRva2VuSWQsIGxpdGVyYWw6IGFueSk6IHZvaWQge1xuICAgIGNvbnN0IHRleHQgPSB0aGlzLnNvdXJjZS5zbGljZSh0aGlzLnN0YXJ0LCB0aGlzLmN1cnJlbnQpO1xuICAgIHRoaXMudG9rZW5zLnB1c2gobmV3IFRva2VuKHRva2VuVHlwZSwgdGV4dCwgbGl0ZXJhbCwgdGhpcy5saW5lLCB0aGlzLmNvbCkpO1xuICB9XG5cbiAgcHJpdmF0ZSBwZWVrKG9mZnNldCA9IDApOiBzdHJpbmcge1xuICAgIHJldHVybiB0aGlzLnNvdXJjZS5jaGFyQXQodGhpcy5jdXJyZW50ICsgb2Zmc2V0KTtcbiAgfVxuXG4gIHByaXZhdGUgc3RyaW5nKHF1b3RlOiBzdHJpbmcpOiB2b2lkIHtcbiAgICB3aGlsZSAodGhpcy5wZWVrKCkgIT09IHF1b3RlICYmICF0aGlzLmVvZigpKSB7XG4gICAgICB0aGlzLmFkdmFuY2UoKTtcbiAgICB9XG5cbiAgICBpZiAodGhpcy5lb2YoKSkgdGhpcy5lcnJvcihLRXJyb3JDb2RlLlVOVEVSTUlOQVRFRF9TVFJJTkcsIHsgcXVvdGU6IHF1b3RlIH0pO1xuICAgIHRoaXMuYWR2YW5jZSgpO1xuICAgIGNvbnN0IHZhbHVlID0gdGhpcy5zb3VyY2Uuc2xpY2UodGhpcy5zdGFydCArIDEsIHRoaXMuY3VycmVudCAtIDEpO1xuICAgIHRoaXMuYWRkVG9rZW4ocXVvdGUgIT09IFwiYFwiID8gVG9rZW5UeXBlLlN0cmluZyA6IFRva2VuVHlwZS5UZW1wbGF0ZSwgdmFsdWUpO1xuICB9XG5cbiAgcHJpdmF0ZSBudW1iZXIoKTogdm9pZCB7XG4gICAgd2hpbGUgKFV0aWxzLmlzRGlnaXQodGhpcy5wZWVrKCkpKSB0aGlzLmFkdmFuY2UoKTtcbiAgICBpZiAodGhpcy5wZWVrKCkgPT09IFwiLlwiICYmIFV0aWxzLmlzRGlnaXQodGhpcy5wZWVrKDEpKSkge1xuICAgICAgdGhpcy5hZHZhbmNlKCk7XG4gICAgICB3aGlsZSAoVXRpbHMuaXNEaWdpdCh0aGlzLnBlZWsoKSkpIHRoaXMuYWR2YW5jZSgpO1xuICAgIH1cbiAgICBpZiAodGhpcy5wZWVrKCkgPT09IFwiZVwiIHx8IHRoaXMucGVlaygpID09PSBcIkVcIikge1xuICAgICAgdGhpcy5hZHZhbmNlKCk7XG4gICAgICBpZiAodGhpcy5wZWVrKCkgPT09IFwiLVwiIHx8IHRoaXMucGVlaygpID09PSBcIitcIikgdGhpcy5hZHZhbmNlKCk7XG4gICAgICB3aGlsZSAoVXRpbHMuaXNEaWdpdCh0aGlzLnBlZWsoKSkpIHRoaXMuYWR2YW5jZSgpO1xuICAgIH1cblxuICAgIGNvbnN0IHZhbHVlID0gdGhpcy5zb3VyY2Uuc2xpY2UodGhpcy5zdGFydCwgdGhpcy5jdXJyZW50KTtcbiAgICB0aGlzLmFkZFRva2VuKFRva2VuVHlwZS5OdW1iZXIsIE51bWJlcih2YWx1ZSkpO1xuICB9XG5cbiAgcHJpdmF0ZSBpZGVudGlmaWVyKCk6IHZvaWQge1xuICAgIHdoaWxlIChVdGlscy5pc0FscGhhTnVtZXJpYyh0aGlzLnBlZWsoKSkpIHtcbiAgICAgIHRoaXMuYWR2YW5jZSgpO1xuICAgIH1cblxuICAgIGNvbnN0IHZhbHVlID0gdGhpcy5zb3VyY2Uuc2xpY2UodGhpcy5zdGFydCwgdGhpcy5jdXJyZW50KTtcbiAgICB0aGlzLmFkZFRva2VuKHRhYmxlcy53b3Jkc1t2YWx1ZS50b0xvd2VyQ2FzZSgpXSA/PyBUb2tlblR5cGUuSWRlbnRpZmllciwgdmFsdWUpO1xuICB9XG5cbiAgcHJpdmF0ZSBnZXRUb2tlbigpOiB2b2lkIHtcbiAgICBjb25zdCBjaGFyID0gdGhpcy5hZHZhbmNlKCk7XG4gICAgaWYgKGNoYXIgPT09IFwiIFwiIHx8IGNoYXIgPT09IFwiXFxuXCIgfHwgY2hhciA9PT0gXCJcXHRcIiB8fCBjaGFyID09PSBcIlxcclwiKSByZXR1cm47XG4gICAgaWYgKFV0aWxzLmlzQWxwaGEoY2hhcikpIHJldHVybiB0aGlzLmlkZW50aWZpZXIoKTtcbiAgICBpZiAoVXRpbHMuaXNEaWdpdChjaGFyKSkgcmV0dXJuIHRoaXMubnVtYmVyKCk7XG4gICAgaWYgKGNoYXIgPT09IFwiJ1wiIHx8IGNoYXIgPT09ICdcIicgfHwgY2hhciA9PT0gXCJgXCIpIHJldHVybiB0aGlzLnN0cmluZyhjaGFyKTtcbiAgICBpZiAoY2hhciA9PT0gXCIvXCIpIHtcbiAgICAgIGNvbnN0IGVuZCA9IGNvbW1lbnRFbmQodGhpcy5zb3VyY2UsIHRoaXMuc3RhcnQpO1xuICAgICAgaWYgKGVuZCkge1xuICAgICAgICB3aGlsZSAodGhpcy5jdXJyZW50IDwgZW5kIHx8IChlbmQgPCAwICYmICF0aGlzLmVvZigpKSkgdGhpcy5hZHZhbmNlKCk7XG4gICAgICAgIGlmIChlbmQgPCAwKSB0aGlzLmVycm9yKEtFcnJvckNvZGUuVU5URVJNSU5BVEVEX0NPTU1FTlQpO1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG4gICAgfVxuICAgIGxldCBvcCA9IHRhYmxlcy5vcGVyYXRvcnNbY2hhci5jaGFyQ29kZUF0KDApXTtcbiAgICBpZiAoIW9wKSB0aGlzLmVycm9yKEtFcnJvckNvZGUuVU5FWFBFQ1RFRF9DSEFSQUNURVIsIHsgY2hhcjogY2hhciB9KTtcbiAgICB3aGlsZSAob3AubmV4dCkge1xuICAgICAgY29uc3QgbG9uZ2VyID0gb3AubmV4dFt0aGlzLnNvdXJjZS5jaGFyQ29kZUF0KHRoaXMuY3VycmVudCldO1xuICAgICAgaWYgKCFsb25nZXIpIGJyZWFrO1xuICAgICAgdGhpcy5hZHZhbmNlKCk7XG4gICAgICBvcCA9IGxvbmdlcjtcbiAgICB9XG4gICAgdGhpcy5hZGRUb2tlbihvcC50eXBlLCBudWxsKTtcbiAgfVxuXG4gIHByaXZhdGUgZXJyb3IoY29kZTogS0Vycm9yQ29kZVR5cGUsIGFyZ3M6IGFueSA9IHt9KTogbmV2ZXIge1xuICAgIHRocm93IG5ldyBLYXNwZXJFcnJvcihjb2RlLCBhcmdzLCB7IGxpbmU6IHRoaXMubGluZSwgY29sOiB0aGlzLmNvbCwgc291cmNlOiB0aGlzLnNvdXJjZSB9KTtcbiAgfVxufVxuIiwiZXhwb3J0IGNsYXNzIFNjb3BlIHtcbiAgcHVibGljIHZhbHVlczogUmVjb3JkPHN0cmluZywgYW55PjtcbiAgcHVibGljIHBhcmVudDogU2NvcGU7XG4gIC8vIFByb2plY3Rpb24gYmVsb25ncyB0byB0aGUgbGl2ZSByZW5kZXIsIG5ldmVyIHRvIHJldGFpbmVkIHNsb3QgYXJyYXlzLlxuICBwdWJsaWMgY2FsbGVyPzogU2NvcGU7XG5cbiAgY29uc3RydWN0b3IocGFyZW50PzogU2NvcGUsIGVudGl0eT86IFJlY29yZDxzdHJpbmcsIGFueT4sIHB1YmxpYyBrZXllZDogYm9vbGVhbiA9IHBhcmVudD8ua2V5ZWQgPz8gZmFsc2UpIHtcbiAgICB0aGlzLnBhcmVudCA9IHBhcmVudCA/PyBudWxsO1xuICAgIHRoaXMuY2FsbGVyID0gcGFyZW50Py5jYWxsZXI7XG4gICAgdGhpcy52YWx1ZXMgPSBlbnRpdHkgPz8ge307XG4gIH1cblxuICBwdWJsaWMgaW5pdChlbnRpdHk/OiBSZWNvcmQ8c3RyaW5nLCBhbnk+KTogdm9pZCB7XG4gICAgdGhpcy52YWx1ZXMgPSBlbnRpdHkgPz8ge307XG4gIH1cblxuICBwdWJsaWMgc2V0KG5hbWU6IHN0cmluZywgdmFsdWU6IGFueSkge1xuICAgIHRoaXMudmFsdWVzW25hbWVdID0gdmFsdWU7XG4gIH1cblxuICBwdWJsaWMgZ2V0KGtleTogc3RyaW5nKTogYW55IHtcbiAgICBjb25zdCB2YWx1ZSA9IHRoaXMudmFsdWVzW2tleV07XG4gICAgaWYgKHZhbHVlICE9PSB1bmRlZmluZWQpIHJldHVybiB2YWx1ZTtcblxuICAgIGNvbnN0IGltcG9ydGVkID0gKHRoaXMudmFsdWVzLmNvbnN0cnVjdG9yIGFzIGFueSk/LiRpbXBvcnRzPy5ba2V5XTtcbiAgICBpZiAoaW1wb3J0ZWQgIT09IHVuZGVmaW5lZCkgcmV0dXJuIGltcG9ydGVkO1xuXG4gICAgaWYgKHRoaXMucGFyZW50ICE9PSBudWxsKSB7XG4gICAgICByZXR1cm4gdGhpcy5wYXJlbnQuZ2V0KGtleSk7XG4gICAgfVxuXG4gICAgcmV0dXJuIHdpbmRvd1trZXkgYXMga2V5b2YgdHlwZW9mIHdpbmRvd107XG4gIH1cbn1cblxuLy8gQW4gdW5kZWZpbmVkIGJpbmRpbmcgc3RpbGwgc2hhZG93cyB0aGUgb3V0ZXIgbmFtZS5cbmV4cG9ydCBjbGFzcyBMb2NhbFNjb3BlIGV4dGVuZHMgU2NvcGUge1xuICBwdWJsaWMgZ2V0KGtleTogc3RyaW5nKTogYW55IHtcbiAgICByZXR1cm4ga2V5IGluIHRoaXMudmFsdWVzID8gdGhpcy52YWx1ZXNba2V5XSA6IHRoaXMucGFyZW50LmdldChrZXkpO1xuICB9XG59XG5cbi8vIEV2ZW50cyBhbmQgYXJyb3dzIGludHJvZHVjZSB0ZW1wb3JhcnkgYmluZGluZ3MuIEV4aXN0aW5nIG5hbWVzIGJlbG9uZyB0b1xuLy8gdGhlaXIgbmVhcmVzdCBsZXhpY2FsIHNjb3BlLiBOZXZlciBhc3NpZ24gdGhyb3VnaCBhIGNvbXBvbmVudCBib3VuZGFyeS5cbmV4cG9ydCBjbGFzcyBDYWxsYmFja1Njb3BlIGV4dGVuZHMgTG9jYWxTY29wZSB7XG4gIHB1YmxpYyBzZXQobmFtZTogc3RyaW5nLCB2YWx1ZTogYW55KSB7XG4gICAgaWYgKG5hbWUgaW4gdGhpcy52YWx1ZXMpIHJldHVybiBzdXBlci5zZXQobmFtZSwgdmFsdWUpO1xuICAgIGZvciAobGV0IHNjb3BlID0gdGhpcy5wYXJlbnQ7IHNjb3BlOyBzY29wZSA9IHNjb3BlLnBhcmVudCkge1xuICAgICAgaWYgKG5hbWUgaW4gc2NvcGUudmFsdWVzKSB7XG4gICAgICAgIHNjb3BlLnZhbHVlc1tuYW1lXSA9IHZhbHVlO1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG4gICAgICBpZiAoXCIkaW5zdGFuY2VcIiBpbiBzY29wZS52YWx1ZXMpIGJyZWFrO1xuICAgIH1cbiAgICBzdXBlci5zZXQobmFtZSwgdmFsdWUpO1xuICB9XG59XG4iLCJpbXBvcnQgeyBpbnRlcnBvbGF0aW9uRW5kIH0gZnJvbSBcIi4vaW50ZXJwb2xhdGlvblwiO1xuaW1wb3J0ICogYXMgRXhwciBmcm9tIFwiLi90eXBlcy9leHByZXNzaW9uc1wiO1xuaW1wb3J0IHsgU2Nhbm5lciB9IGZyb20gXCIuL3NjYW5uZXJcIjtcbmltcG9ydCB7IEV4cHJlc3Npb25QYXJzZXIgYXMgUGFyc2VyIH0gZnJvbSBcIi4vZXhwcmVzc2lvbi1wYXJzZXJcIjtcbmltcG9ydCB7IFNjb3BlLCBDYWxsYmFja1Njb3BlIH0gZnJvbSBcIi4vc2NvcGVcIjtcbmltcG9ydCAqIGFzIFRva2VuVHlwZSBmcm9tIFwiLi90eXBlcy90b2tlbi1pZHNcIjtcbmltcG9ydCAqIGFzIEtFcnJvckNvZGUgZnJvbSBcIi4vdHlwZXMvY29kZXNcIjtcbmltcG9ydCB7IEthc3BlckVycm9yLCBLRXJyb3JDb2RlVHlwZSB9IGZyb20gXCIuL3R5cGVzL2Vycm9yXCI7XG5cbi8vIE9ubHkgYW4gdW5icm9rZW4gbWVtYmVyL2NhbGwgY2hhaW4gcHJvcGFnYXRlcyBhIHNob3J0IGNpcmN1aXQuIEEgbm9ybWFsXG4vLyB1bmRlZmluZWQgcmVzdWx0IChpbmNsdWRpbmcgb25lIGZyb20gYSBtZXRob2QpIHN0aWxsIHJlcXVpcmVzIGEgbmV3ID8uXG5jb25zdCBza2lwcGVkID0gU3ltYm9sKCk7XG5jb25zdCB1bndyYXAgPSAodmFsdWU6IGFueSkgPT4gdmFsdWUgPT09IHNraXBwZWQgPyB1bmRlZmluZWQgOiB2YWx1ZTtcblxuZXhwb3J0IGNsYXNzIEludGVycHJldGVyIGltcGxlbWVudHMgRXhwci5FeHByVmlzaXRvcjxhbnk+IHtcbiAgcHVibGljIHNjb3BlID0gbmV3IFNjb3BlKCk7XG4gIHByaXZhdGUgc2Nhbm5lciA9IG5ldyBTY2FubmVyKCk7XG4gIHByaXZhdGUgcGFyc2VyID0gbmV3IFBhcnNlcigpO1xuXG4gIC8vIENhY2hlZCB0cmVlcyBtdXN0IG5ldmVyIHJldGFpbiBjb21wb25lbnQgaW5zdGFuY2VzIG9yIGV2ZW50IG9iamVjdHMuXG4gIGNvbnN0cnVjdG9yKHByaXZhdGUgcmVjb3JkUmVzdWx0cyA9IHRydWUpIHt9XG5cbiAgLyoqIEV2YWx1YXRlIG9uZSBleHByZXNzaW9uLiBBIGNvbnRpbnVvdXMgbWVtYmVyL2NhbGwgY2hhaW4gcmVzb2x2ZXMgYXMgYSB1bml0LiAqL1xuICBwdWJsaWMgZXZhbHVhdGUoZXhwcjogRXhwci5FeHByKTogYW55IHtcbiAgICBjb25zdCByZXN1bHQgPSBleHByLmFjY2VwdCh0aGlzKTtcbiAgICBpZiAodGhpcy5yZWNvcmRSZXN1bHRzKSBleHByLnJlc3VsdCA9IHJlc3VsdDtcbiAgICByZXR1cm4gcmVzdWx0O1xuICB9XG5cbiAgcHJpdmF0ZSBtZW1iZXIoZXhwcjogRXhwci5HZXQsIHJlZj86IHsgcmVjZWl2ZXI/OiBhbnkgfSkge1xuICAgIGNvbnN0IHJlY2VpdmVyID0gZXhwci5lbnRpdHkgaW5zdGFuY2VvZiBFeHByLlZhcmlhYmxlID8gdGhpcy5ldmFsdWF0ZShleHByLmVudGl0eSkgOiB0aGlzLmNoYWluKGV4cHIuZW50aXR5KTtcbiAgICBpZiAocmVmKSByZWYucmVjZWl2ZXIgPSByZWNlaXZlcjtcbiAgICBpZiAocmVjZWl2ZXIgPT09IHNraXBwZWQgfHwgKHJlY2VpdmVyID09IG51bGwgJiYgZXhwci50eXBlID09PSBUb2tlblR5cGUuUXVlc3Rpb25Eb3QpKSByZXR1cm4gc2tpcHBlZDtcbiAgICByZXR1cm4gcmVjZWl2ZXJbdGhpcy5ldmFsdWF0ZShleHByLmtleSldO1xuICB9XG5cbiAgcHJpdmF0ZSBjaGFpbihleHByOiBFeHByLkV4cHIsIHJlZj86IHsgcmVjZWl2ZXI/OiBhbnkgfSk6IGFueSB7XG4gICAgbGV0IHZhbHVlO1xuICAgIGlmIChleHByIGluc3RhbmNlb2YgRXhwci5HZXQpIHtcbiAgICAgIHZhbHVlID0gdGhpcy5tZW1iZXIoZXhwciwgcmVmKTtcbiAgICB9IGVsc2UgaWYgKGV4cHIgaW5zdGFuY2VvZiBFeHByLkNhbGwpIHtcbiAgICAgIHZhbHVlID0gdGhpcy5pbnZva2UoZXhwci5jYWxsZWUsIGV4cHIuYXJncywgZXhwci5vcHRpb25hbCk7XG4gICAgfSBlbHNlIGlmIChyZWYgJiYgZXhwciBpbnN0YW5jZW9mIEV4cHIuR3JvdXBpbmcpIHtcbiAgICAgIC8vIFBhcmVudGhlc2VzIGVuZCBvcHRpb25hbCBjaGFpbmluZyBidXQgcHJlc2VydmUgYSBtZXRob2QgcmVjZWl2ZXIuXG4gICAgICB2YWx1ZSA9IHVud3JhcCh0aGlzLmNoYWluKGV4cHIuZXhwcmVzc2lvbiwgcmVmKSk7XG4gICAgfSBlbHNlIHtcbiAgICAgIHJldHVybiB0aGlzLmV2YWx1YXRlKGV4cHIpO1xuICAgIH1cbiAgICBpZiAodGhpcy5yZWNvcmRSZXN1bHRzKSBleHByLnJlc3VsdCA9IHVud3JhcCh2YWx1ZSk7XG4gICAgcmV0dXJuIHZhbHVlO1xuICB9XG5cbiAgcHJpdmF0ZSBpbnZva2UodGFyZ2V0OiBFeHByLkV4cHIsIGFyZ3M6IEV4cHIuRXhwcltdLCBvcHRpb25hbDogYm9vbGVhbiwgaW5pdGlhbDogYW55W10gPSBbXSkge1xuICAgIGNvbnN0IHJlZjogeyByZWNlaXZlcj86IGFueSB9ID0ge307XG4gICAgY29uc3QgZm4gPSB0aGlzLmNoYWluKHRhcmdldCwgcmVmKTtcbiAgICBpZiAoZm4gPT09IHNraXBwZWQgfHwgKG9wdGlvbmFsICYmIGZuID09IG51bGwpKSByZXR1cm4gc2tpcHBlZDtcbiAgICBjb25zdCB2YWx1ZXMgPSB0aGlzLnZhbHVlcyhhcmdzLCBpbml0aWFsKTtcbiAgICBpZiAodHlwZW9mIGZuICE9PSBcImZ1bmN0aW9uXCIpIHtcbiAgICAgIGNvbnN0IG5hbWUgPSB0YXJnZXQgaW5zdGFuY2VvZiBFeHByLlZhcmlhYmxlID8gdGFyZ2V0Lm5hbWUubGV4ZW1lIDogdW5kZWZpbmVkO1xuICAgICAgdGhpcy5lcnJvcihLRXJyb3JDb2RlLk5PVF9BX0ZVTkNUSU9OLCB7IGNhbGxlZTogbmFtZSA/PyBmbiwgbmFtZTogbmFtZSB9LCB0YXJnZXQubGluZSk7XG4gICAgfVxuICAgIHJldHVybiBSZWZsZWN0LmFwcGx5KGZuLCByZWYucmVjZWl2ZXIsIHZhbHVlcyk7XG4gIH1cblxuICBwdWJsaWMgdmlzaXRQaXBlbGluZUV4cHIoZXhwcjogRXhwci5QaXBlbGluZSk6IGFueSB7XG4gICAgY29uc3QgYXJncyA9IFt0aGlzLmV2YWx1YXRlKGV4cHIubGVmdCldO1xuICAgIGNvbnN0IHJpZ2h0ID0gZXhwci5yaWdodDtcbiAgICByZXR1cm4gdW53cmFwKHJpZ2h0IGluc3RhbmNlb2YgRXhwci5DYWxsXG4gICAgICA/IHRoaXMuaW52b2tlKHJpZ2h0LmNhbGxlZSwgcmlnaHQuYXJncywgcmlnaHQub3B0aW9uYWwsIGFyZ3MpXG4gICAgICA6IHRoaXMuaW52b2tlKHJpZ2h0LCBbXSwgZmFsc2UsIGFyZ3MpKTtcbiAgfVxuXG4gIHB1YmxpYyB2aXNpdEFycm93RnVuY3Rpb25FeHByKGV4cHI6IEV4cHIuQXJyb3dGdW5jdGlvbik6IGFueSB7XG4gICAgY29uc3QgY2FwdHVyZWRTY29wZSA9IHRoaXMuc2NvcGU7XG4gICAgcmV0dXJuICguLi5hcmdzOiBhbnlbXSkgPT4ge1xuICAgICAgY29uc3QgcHJldiA9IHRoaXMuc2NvcGU7XG4gICAgICBjb25zdCBsb2NhbHMgPSBPYmplY3QuY3JlYXRlKG51bGwpO1xuICAgICAgZm9yIChsZXQgaSA9IDA7IGkgPCBleHByLnBhcmFtcy5sZW5ndGg7IGkrKykge1xuICAgICAgICBsb2NhbHNbZXhwci5wYXJhbXNbaV0ubGV4ZW1lXSA9IGFyZ3NbaV07XG4gICAgICB9XG4gICAgICB0aGlzLnNjb3BlID0gbmV3IENhbGxiYWNrU2NvcGUoY2FwdHVyZWRTY29wZSwgbG9jYWxzKTtcbiAgICAgIHRyeSB7XG4gICAgICAgIHJldHVybiB0aGlzLmV2YWx1YXRlKGV4cHIuYm9keSk7XG4gICAgICB9IGZpbmFsbHkge1xuICAgICAgICB0aGlzLnNjb3BlID0gcHJldjtcbiAgICAgIH1cbiAgICB9O1xuICB9XG5cbiAgcHVibGljIGVycm9yKGNvZGU6IEtFcnJvckNvZGVUeXBlLCBhcmdzOiBhbnkgPSB7fSwgbGluZT86IG51bWJlciwgY29sPzogbnVtYmVyKTogdm9pZCB7XG4gICAgdGhyb3cgbmV3IEthc3BlckVycm9yKGNvZGUsIGFyZ3MsIHsgbGluZTogbGluZSwgY29sOiBjb2wgfSk7XG4gIH1cblxuICBwdWJsaWMgdmlzaXRWYXJpYWJsZUV4cHIoZXhwcjogRXhwci5WYXJpYWJsZSk6IGFueSB7XG4gICAgcmV0dXJuIHRoaXMuc2NvcGUuZ2V0KGV4cHIubmFtZS5sZXhlbWUpO1xuICB9XG5cbiAgcHVibGljIHZpc2l0QXNzaWduRXhwcihleHByOiBFeHByLkFzc2lnbik6IGFueSB7XG4gICAgY29uc3QgdmFsdWUgPSB0aGlzLmV2YWx1YXRlKGV4cHIudmFsdWUpO1xuICAgIHRoaXMuc2NvcGUuc2V0KGV4cHIubmFtZS5sZXhlbWUsIHZhbHVlKTtcbiAgICByZXR1cm4gdmFsdWU7XG4gIH1cblxuICBwdWJsaWMgdmlzaXRLZXlFeHByKGV4cHI6IEV4cHIuS2V5KTogYW55IHtcbiAgICByZXR1cm4gZXhwci5uYW1lLmxpdGVyYWw7XG4gIH1cblxuICBwdWJsaWMgdmlzaXRHZXRFeHByKGV4cHI6IEV4cHIuR2V0KTogYW55IHtcbiAgICByZXR1cm4gdW53cmFwKHRoaXMubWVtYmVyKGV4cHIpKTtcbiAgfVxuXG4gIHB1YmxpYyB2aXNpdFNldEV4cHIoZXhwcjogRXhwci5TZXQpOiBhbnkge1xuICAgIGNvbnN0IGVudGl0eSA9IHRoaXMuZXZhbHVhdGUoZXhwci5lbnRpdHkpO1xuICAgIGNvbnN0IGtleSA9IHRoaXMuZXZhbHVhdGUoZXhwci5rZXkpO1xuICAgIGNvbnN0IHJocyA9IGV4cHIudmFsdWU7XG4gICAgLy8gQ29tcG91bmQgYXNzaWdubWVudHMgc2hhcmUgdGhlIHNhbWUgdGFyZ2V0IG5vZGVzIHdpdGggdGhlIGJpbmFyeVxuICAgIC8vIGV4cHJlc3Npb24uIEFuIGluZGVwZW5kZW50IFJIUyBtdXN0IHN0aWxsIGV2YWx1YXRlIGl0cyBvd24gb3BlcmFuZHMuXG4gICAgaWYgKHJocyBpbnN0YW5jZW9mIEV4cHIuQmluYXJ5ICYmIHJocy5sZWZ0IGluc3RhbmNlb2YgRXhwci5HZXQgJiZcbiAgICAgICAgcmhzLmxlZnQuZW50aXR5ID09PSBleHByLmVudGl0eSAmJiByaHMubGVmdC5rZXkgPT09IGV4cHIua2V5KSB7XG4gICAgICBjb25zdCBsZWZ0ID0gZW50aXR5W2tleV07XG4gICAgICBpZiAodGhpcy5yZWNvcmRSZXN1bHRzKSByaHMubGVmdC5yZXN1bHQgPSBsZWZ0O1xuICAgICAgY29uc3QgdmFsdWUgPSB0aGlzLmJpbmFyeShyaHMsIGxlZnQpO1xuICAgICAgaWYgKHRoaXMucmVjb3JkUmVzdWx0cykgcmhzLnJlc3VsdCA9IHZhbHVlO1xuICAgICAgcmV0dXJuIGVudGl0eVtrZXldID0gdmFsdWU7XG4gICAgfVxuICAgIHJldHVybiBlbnRpdHlba2V5XSA9IHRoaXMuZXZhbHVhdGUocmhzKTtcbiAgfVxuXG4gIHByaXZhdGUgdXBkYXRlKHRhcmdldDogRXhwci5FeHByLCBpbmNyZW1lbnQ6IG51bWJlciwgcHJlZml4OiBib29sZWFuKSB7XG4gICAgbGV0IHJlY2VpdmVyOiBhbnksIGtleTogUHJvcGVydHlLZXksIHZhbHVlOiBhbnk7XG4gICAgaWYgKHRhcmdldCBpbnN0YW5jZW9mIEV4cHIuVmFyaWFibGUpIHtcbiAgICAgIHZhbHVlID0gdGhpcy5ldmFsdWF0ZSh0YXJnZXQpO1xuICAgIH0gZWxzZSBpZiAodGFyZ2V0IGluc3RhbmNlb2YgRXhwci5HZXQpIHtcbiAgICAgIHJlY2VpdmVyID0gdGhpcy5ldmFsdWF0ZSh0YXJnZXQuZW50aXR5KTtcbiAgICAgIGtleSA9IHRoaXMuZXZhbHVhdGUodGFyZ2V0LmtleSk7XG4gICAgICB2YWx1ZSA9IHJlY2VpdmVyW2tleV07XG4gICAgICBpZiAodGhpcy5yZWNvcmRSZXN1bHRzKSB0YXJnZXQucmVzdWx0ID0gdmFsdWU7XG4gICAgfSBlbHNlIGlmIChwcmVmaXgpIHtcbiAgICAgIHJldHVybiB0aGlzLmVycm9yKEtFcnJvckNvZGUuSU5WQUxJRF9QUkVGSVhfUlZBTFVFLCB7IHJpZ2h0OiB0YXJnZXQgfSwgdGFyZ2V0LmxpbmUpO1xuICAgIH0gZWxzZSB7XG4gICAgICByZXR1cm4gdGhpcy5lcnJvcihLRXJyb3JDb2RlLklOVkFMSURfUE9TVEZJWF9MVkFMVUUsIHsgZW50aXR5OiB0YXJnZXQgfSwgdGFyZ2V0LmxpbmUpO1xuICAgIH1cblxuICAgIGNvbnN0IHByZXZpb3VzID0gaW5jcmVtZW50ID09PSAxID8gdmFsdWUrKyA6IHZhbHVlLS07XG4gICAgaWYgKHRhcmdldCBpbnN0YW5jZW9mIEV4cHIuVmFyaWFibGUpIHRoaXMuc2NvcGUuc2V0KHRhcmdldC5uYW1lLmxleGVtZSwgdmFsdWUpO1xuICAgIGVsc2UgcmVjZWl2ZXJba2V5XSA9IHZhbHVlO1xuICAgIHJldHVybiBwcmVmaXggPyB2YWx1ZSA6IHByZXZpb3VzO1xuICB9XG5cbiAgcHVibGljIHZpc2l0UG9zdGZpeEV4cHIoZXhwcjogRXhwci5Qb3N0Zml4KTogYW55IHtcbiAgICByZXR1cm4gdGhpcy51cGRhdGUoZXhwci5lbnRpdHksIGV4cHIuaW5jcmVtZW50LCBmYWxzZSk7XG4gIH1cblxuICBwcml2YXRlIHZhbHVlcyhleHByZXNzaW9uczogRXhwci5FeHByW10sIHZhbHVlczogYW55W10gPSBbXSkge1xuICAgIGZvciAoY29uc3QgZXhwciBvZiBleHByZXNzaW9ucykge1xuICAgICAgaWYgKGV4cHIgaW5zdGFuY2VvZiBFeHByLlNwcmVhZCkgdmFsdWVzLnB1c2goLi4udGhpcy5ldmFsdWF0ZShleHByLnZhbHVlKSk7XG4gICAgICBlbHNlIHZhbHVlcy5wdXNoKHRoaXMuZXZhbHVhdGUoZXhwcikpO1xuICAgIH1cbiAgICByZXR1cm4gdmFsdWVzO1xuICB9XG5cbiAgcHVibGljIHZpc2l0TGlzdEV4cHIoZXhwcjogRXhwci5MaXN0KTogYW55IHtcbiAgICByZXR1cm4gdGhpcy52YWx1ZXMoZXhwci52YWx1ZSk7XG4gIH1cblxuICBwdWJsaWMgdmlzaXRTcHJlYWRFeHByKGV4cHI6IEV4cHIuU3ByZWFkKTogYW55IHtcbiAgICByZXR1cm4gdGhpcy5ldmFsdWF0ZShleHByLnZhbHVlKTtcbiAgfVxuXG4gIHByb3RlY3RlZCB0ZW1wbGF0ZVBhcnNlKHNvdXJjZTogc3RyaW5nLCBlYWNoID0gZmFsc2UpIHtcbiAgICBjb25zdCB0b2tlbnMgPSB0aGlzLnNjYW5uZXIuc2Nhbihzb3VyY2UpO1xuICAgIHJldHVybiBlYWNoID8gW3RoaXMucGFyc2VyLmZvcmVhY2godG9rZW5zLCBzb3VyY2UpXSA6IHRoaXMucGFyc2VyLnBhcnNlKHRva2Vucywgc291cmNlKTtcbiAgfVxuXG4gIHByb3RlY3RlZCBzdGF0aWMgaW50ZXJwb2xhdGUodGV4dDogc3RyaW5nLCByZXNvbHZlOiAoc291cmNlOiBzdHJpbmcsIG9mZnNldDogbnVtYmVyKSA9PiBzdHJpbmcsIGxpdGVyYWwgPSBmYWxzZSkge1xuICAgIC8vIEluIGAke3tuYW1lfX1gIHRoZSBkb2xsYXIgaXMgYSBjdXJyZW5jeSBwcmVmaXggb24gYSBsZWdhY3kgcGxhY2Vob2xkZXIuXG4gICAgY29uc3Qgb3BlbiA9IGxpdGVyYWwgPyAvXFx7XFx7fFxcJFxceyg/IVxceykvZyA6IC9cXHtcXHsvZztcbiAgICBsZXQgcmVzdWx0ID0gXCJcIiwgY3Vyc29yID0gMDtcbiAgICB3aGlsZSAob3Blbi50ZXN0KHRleHQpKSB7XG4gICAgICBjb25zdCBzdGFydCA9IG9wZW4ubGFzdEluZGV4O1xuICAgICAgY29uc3QgZW5kID0gaW50ZXJwb2xhdGlvbkVuZCh0ZXh0LCBzdGFydCk7XG4gICAgICBpZiAoZW5kID09PSBzdGFydCkgY29udGludWU7XG4gICAgICByZXN1bHQgKz0gdGV4dC5zbGljZShjdXJzb3IsIHN0YXJ0IC0gMikgKyByZXNvbHZlKHRleHQuc2xpY2Uoc3RhcnQsIGVuZCksIHN0YXJ0KTtcbiAgICAgIGN1cnNvciA9IG9wZW4ubGFzdEluZGV4ID0gZW5kICsgKHRleHRbc3RhcnQgLSAyXSA9PT0gXCIkXCIgPyAxIDogMik7XG4gICAgfVxuICAgIHJldHVybiByZXN1bHQgKyB0ZXh0LnNsaWNlKGN1cnNvcik7XG4gIH1cblxuICBwcm90ZWN0ZWQgaW50ZXJwb2xhdGVUZW1wbGF0ZSh0ZXh0OiBzdHJpbmcsIGxpdGVyYWwgPSBmYWxzZSk6IHN0cmluZyB7XG4gICAgcmV0dXJuIEludGVycHJldGVyLmludGVycG9sYXRlKHRleHQsIHNvdXJjZSA9PiB7XG4gICAgICBsZXQgcmVzdWx0ID0gXCJcIjtcbiAgICAgIGZvciAoY29uc3QgZXhwcmVzc2lvbiBvZiB0aGlzLnRlbXBsYXRlUGFyc2Uoc291cmNlKSkgcmVzdWx0ICs9IFN0cmluZyh0aGlzLmV2YWx1YXRlKGV4cHJlc3Npb24pKTtcbiAgICAgIHJldHVybiByZXN1bHQ7XG4gICAgfSwgbGl0ZXJhbCk7XG4gIH1cblxuICBwdWJsaWMgdmlzaXRUZW1wbGF0ZUV4cHIoZXhwcjogRXhwci5UZW1wbGF0ZSk6IGFueSB7XG4gICAgcmV0dXJuIHRoaXMuaW50ZXJwb2xhdGVUZW1wbGF0ZShleHByLnZhbHVlLCB0cnVlKTtcbiAgfVxuXG4gIHB1YmxpYyB2aXNpdEJpbmFyeUV4cHIoZXhwcjogRXhwci5CaW5hcnkpOiBhbnkge1xuICAgIHJldHVybiB0aGlzLmJpbmFyeShleHByLCB0aGlzLmV2YWx1YXRlKGV4cHIubGVmdCkpO1xuICB9XG5cbiAgcHJpdmF0ZSBiaW5hcnkoZXhwcjogRXhwci5CaW5hcnksIGxlZnQ6IGFueSkge1xuICAgIGNvbnN0IHJpZ2h0ID0gdGhpcy5ldmFsdWF0ZShleHByLnJpZ2h0KTtcblxuICAgIHN3aXRjaCAoZXhwci5vcGVyYXRvci50eXBlKSB7XG4gICAgICBjYXNlIFRva2VuVHlwZS5NaW51czpcbiAgICAgIGNhc2UgVG9rZW5UeXBlLk1pbnVzRXF1YWw6XG4gICAgICAgIHJldHVybiBsZWZ0IC0gcmlnaHQ7XG4gICAgICBjYXNlIFRva2VuVHlwZS5TbGFzaDpcbiAgICAgIGNhc2UgVG9rZW5UeXBlLlNsYXNoRXF1YWw6XG4gICAgICAgIHJldHVybiBsZWZ0IC8gcmlnaHQ7XG4gICAgICBjYXNlIFRva2VuVHlwZS5TdGFyOlxuICAgICAgY2FzZSBUb2tlblR5cGUuU3RhckVxdWFsOlxuICAgICAgICByZXR1cm4gbGVmdCAqIHJpZ2h0O1xuICAgICAgY2FzZSBUb2tlblR5cGUuUGVyY2VudDpcbiAgICAgIGNhc2UgVG9rZW5UeXBlLlBlcmNlbnRFcXVhbDpcbiAgICAgICAgcmV0dXJuIGxlZnQgJSByaWdodDtcbiAgICAgIGNhc2UgVG9rZW5UeXBlLlBsdXM6XG4gICAgICBjYXNlIFRva2VuVHlwZS5QbHVzRXF1YWw6XG4gICAgICAgIHJldHVybiBsZWZ0ICsgcmlnaHQ7XG4gICAgICBjYXNlIFRva2VuVHlwZS5QaXBlOlxuICAgICAgICByZXR1cm4gbGVmdCB8IHJpZ2h0O1xuICAgICAgY2FzZSBUb2tlblR5cGUuQ2FyZXQ6XG4gICAgICAgIHJldHVybiBsZWZ0IF4gcmlnaHQ7XG4gICAgICBjYXNlIFRva2VuVHlwZS5HcmVhdGVyOlxuICAgICAgICByZXR1cm4gbGVmdCA+IHJpZ2h0O1xuICAgICAgY2FzZSBUb2tlblR5cGUuR3JlYXRlckVxdWFsOlxuICAgICAgICByZXR1cm4gbGVmdCA+PSByaWdodDtcbiAgICAgIGNhc2UgVG9rZW5UeXBlLkxlc3M6XG4gICAgICAgIHJldHVybiBsZWZ0IDwgcmlnaHQ7XG4gICAgICBjYXNlIFRva2VuVHlwZS5MZXNzRXF1YWw6XG4gICAgICAgIHJldHVybiBsZWZ0IDw9IHJpZ2h0O1xuICAgICAgY2FzZSBUb2tlblR5cGUuRXF1YWxFcXVhbDpcbiAgICAgIGNhc2UgVG9rZW5UeXBlLkVxdWFsRXF1YWxFcXVhbDpcbiAgICAgICAgcmV0dXJuIGxlZnQgPT09IHJpZ2h0O1xuICAgICAgY2FzZSBUb2tlblR5cGUuQmFuZ0VxdWFsOlxuICAgICAgY2FzZSBUb2tlblR5cGUuQmFuZ0VxdWFsRXF1YWw6XG4gICAgICAgIHJldHVybiBsZWZ0ICE9PSByaWdodDtcbiAgICAgIGNhc2UgVG9rZW5UeXBlLkluc3RhbmNlb2Y6XG4gICAgICAgIHJldHVybiBsZWZ0IGluc3RhbmNlb2YgcmlnaHQ7XG4gICAgICBjYXNlIFRva2VuVHlwZS5JbjpcbiAgICAgICAgcmV0dXJuIGxlZnQgaW4gcmlnaHQ7XG4gICAgICBjYXNlIFRva2VuVHlwZS5MZWZ0U2hpZnQ6XG4gICAgICAgIHJldHVybiBsZWZ0IDw8IHJpZ2h0O1xuICAgICAgY2FzZSBUb2tlblR5cGUuUmlnaHRTaGlmdDpcbiAgICAgICAgcmV0dXJuIGxlZnQgPj4gcmlnaHQ7XG4gICAgICBkZWZhdWx0OlxuICAgICAgICB0aGlzLmVycm9yKEtFcnJvckNvZGUuVU5LTk9XTl9CSU5BUllfT1BFUkFUT1IsIHsgb3BlcmF0b3I6IGV4cHIub3BlcmF0b3IgfSwgZXhwci5saW5lKTtcbiAgICAgICAgcmV0dXJuIG51bGw7IC8vIHVucmVhY2hhYmxlXG4gICAgfVxuICB9XG5cbiAgcHVibGljIHZpc2l0TG9naWNhbEV4cHIoZXhwcjogRXhwci5Mb2dpY2FsKTogYW55IHtcbiAgICBjb25zdCBsZWZ0ID0gdGhpcy5ldmFsdWF0ZShleHByLmxlZnQpO1xuXG4gICAgcmV0dXJuIGV4cHIub3BlcmF0b3IudHlwZSA9PT0gVG9rZW5UeXBlLk9yXG4gICAgICA/IGxlZnQgfHwgdGhpcy5ldmFsdWF0ZShleHByLnJpZ2h0KVxuICAgICAgOiBsZWZ0ICYmIHRoaXMuZXZhbHVhdGUoZXhwci5yaWdodCk7XG4gIH1cblxuICBwdWJsaWMgdmlzaXRUZXJuYXJ5RXhwcihleHByOiBFeHByLlRlcm5hcnkpOiBhbnkge1xuICAgIHJldHVybiB0aGlzLmV2YWx1YXRlKGV4cHIuY29uZGl0aW9uKVxuICAgICAgPyB0aGlzLmV2YWx1YXRlKGV4cHIudGhlbkV4cHIpXG4gICAgICA6IHRoaXMuZXZhbHVhdGUoZXhwci5lbHNlRXhwcik7XG4gIH1cblxuICBwdWJsaWMgdmlzaXROdWxsQ29hbGVzY2luZ0V4cHIoZXhwcjogRXhwci5OdWxsQ29hbGVzY2luZyk6IGFueSB7XG4gICAgY29uc3QgbGVmdCA9IHRoaXMuZXZhbHVhdGUoZXhwci5sZWZ0KTtcbiAgICBpZiAobGVmdCA9PSBudWxsKSB7XG4gICAgICByZXR1cm4gdGhpcy5ldmFsdWF0ZShleHByLnJpZ2h0KTtcbiAgICB9XG4gICAgcmV0dXJuIGxlZnQ7XG4gIH1cblxuICBwdWJsaWMgdmlzaXRHcm91cGluZ0V4cHIoZXhwcjogRXhwci5Hcm91cGluZyk6IGFueSB7XG4gICAgcmV0dXJuIHRoaXMuZXZhbHVhdGUoZXhwci5leHByZXNzaW9uKTtcbiAgfVxuXG4gIHB1YmxpYyB2aXNpdExpdGVyYWxFeHByKGV4cHI6IEV4cHIuTGl0ZXJhbCk6IGFueSB7XG4gICAgcmV0dXJuIGV4cHIudmFsdWU7XG4gIH1cblxuICBwdWJsaWMgdmlzaXRVbmFyeUV4cHIoZXhwcjogRXhwci5VbmFyeSk6IGFueSB7XG4gICAgc3dpdGNoIChleHByLm9wZXJhdG9yLnR5cGUpIHtcbiAgICAgIGNhc2UgVG9rZW5UeXBlLk1pbnVzOlxuICAgICAgICByZXR1cm4gLXRoaXMuZXZhbHVhdGUoZXhwci5yaWdodCk7XG4gICAgICBjYXNlIFRva2VuVHlwZS5CYW5nOlxuICAgICAgICByZXR1cm4gIXRoaXMuZXZhbHVhdGUoZXhwci5yaWdodCk7XG4gICAgICBjYXNlIFRva2VuVHlwZS5UaWxkZTpcbiAgICAgICAgcmV0dXJuIH50aGlzLmV2YWx1YXRlKGV4cHIucmlnaHQpO1xuICAgICAgY2FzZSBUb2tlblR5cGUuUGx1c1BsdXM6XG4gICAgICBjYXNlIFRva2VuVHlwZS5NaW51c01pbnVzOlxuICAgICAgICByZXR1cm4gdGhpcy51cGRhdGUoZXhwci5yaWdodCwgZXhwci5vcGVyYXRvci50eXBlID09PSBUb2tlblR5cGUuUGx1c1BsdXMgPyAxIDogLTEsIHRydWUpO1xuICAgICAgZGVmYXVsdDpcbiAgICAgICAgdGhpcy5lcnJvcihLRXJyb3JDb2RlLlVOS05PV05fVU5BUllfT1BFUkFUT1IsIHsgb3BlcmF0b3I6IGV4cHIub3BlcmF0b3IgfSwgZXhwci5saW5lKTtcbiAgICAgICAgcmV0dXJuIG51bGw7IC8vIHNob3VsZCBiZSB1bnJlYWNoYWJsZVxuICAgIH1cbiAgfVxuXG4gIHB1YmxpYyB2aXNpdENhbGxFeHByKGV4cHI6IEV4cHIuQ2FsbCk6IGFueSB7XG4gICAgcmV0dXJuIHVud3JhcCh0aGlzLmludm9rZShleHByLmNhbGxlZSwgZXhwci5hcmdzLCBleHByLm9wdGlvbmFsKSk7XG4gIH1cblxuICBwdWJsaWMgdmlzaXROZXdFeHByKGV4cHI6IEV4cHIuTmV3KTogYW55IHtcbiAgICBjb25zdCBjbGF6eiA9IHRoaXMuZXZhbHVhdGUoZXhwci5jbGF6eik7XG5cbiAgICBpZiAodHlwZW9mIGNsYXp6ICE9PSBcImZ1bmN0aW9uXCIpIHtcbiAgICAgIHRoaXMuZXJyb3IoXG4gICAgICAgIEtFcnJvckNvZGUuTk9UX0FfQ0xBU1MsXG4gICAgICAgIHsgY2xheno6IGNsYXp6IH0sXG4gICAgICAgIGV4cHIubGluZVxuICAgICAgKTtcbiAgICB9XG5cbiAgICByZXR1cm4gbmV3IGNsYXp6KC4uLnRoaXMudmFsdWVzKGV4cHIuYXJncykpO1xuICB9XG5cbiAgcHVibGljIHZpc2l0RGljdGlvbmFyeUV4cHIoZXhwcjogRXhwci5EaWN0aW9uYXJ5KTogYW55IHtcbiAgICBjb25zdCBkaWN0OiBhbnkgPSB7fTtcbiAgICBmb3IgKGNvbnN0IHByb3BlcnR5IG9mIGV4cHIucHJvcGVydGllcykge1xuICAgICAgaWYgKHByb3BlcnR5IGluc3RhbmNlb2YgRXhwci5TcHJlYWQpIHtcbiAgICAgICAgT2JqZWN0LmFzc2lnbihkaWN0LCB0aGlzLmV2YWx1YXRlKChwcm9wZXJ0eSBhcyBFeHByLlNwcmVhZCkudmFsdWUpKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIGNvbnN0IGtleSA9IHRoaXMuZXZhbHVhdGUoKHByb3BlcnR5IGFzIEV4cHIuU2V0KS5rZXkpO1xuICAgICAgICBjb25zdCB2YWx1ZSA9IHRoaXMuZXZhbHVhdGUoKHByb3BlcnR5IGFzIEV4cHIuU2V0KS52YWx1ZSk7XG4gICAgICAgIGRpY3Rba2V5XSA9IHZhbHVlO1xuICAgICAgfVxuICAgIH1cbiAgICByZXR1cm4gZGljdDtcbiAgfVxuXG4gIHB1YmxpYyB2aXNpdFR5cGVvZkV4cHIoZXhwcjogRXhwci5UeXBlb2YpOiBhbnkge1xuICAgIHJldHVybiB0eXBlb2YgdGhpcy5ldmFsdWF0ZShleHByLnZhbHVlKTtcbiAgfVxuXG4gIHB1YmxpYyB2aXNpdEVhY2hFeHByKGV4cHI6IEV4cHIuRWFjaCk6IGFueSB7XG4gICAgcmV0dXJuIFtcbiAgICAgIGV4cHIubmFtZS5sZXhlbWUsXG4gICAgICBleHByLmtleSA/IGV4cHIua2V5LmxleGVtZSA6IG51bGwsXG4gICAgICB0aGlzLmV2YWx1YXRlKGV4cHIuaXRlcmFibGUpLFxuICAgIF07XG4gIH1cblxuICB2aXNpdFZvaWRFeHByKGV4cHI6IEV4cHIuVm9pZCk6IGFueSB7XG4gICAgdGhpcy5ldmFsdWF0ZShleHByLnZhbHVlKTtcbiAgICByZXR1cm4gXCJcIjtcbiAgfVxuXG4gIHZpc2l0RGVidWdFeHByKGV4cHI6IEV4cHIuVm9pZCk6IGFueSB7XG4gICAgY29uc3QgcmVzdWx0ID0gdGhpcy5ldmFsdWF0ZShleHByLnZhbHVlKTtcbiAgICBjb25zb2xlLmxvZyhyZXN1bHQpO1xuICAgIHJldHVybiBcIlwiO1xuICB9XG59XG5cbi8vIFRoZSByZW5kZXJlciByZXVzZXMgc3ludGF4IHRyZWVzIGFjcm9zcyBzY29wZXMuIFN0YW5kYWxvbmUgaW50ZXJwcmV0ZXJzXG4vLyBjYW4gcmVjb3JkIHJlc3VsdHMgb24gdGhvc2UgdHJlZXMsIHNvIG9ubHkgY2FjaGUgaW4gdGhpcyBpbXBsZW1lbnRhdGlvbi5cbmV4cG9ydCBjbGFzcyBUZW1wbGF0ZUludGVycHJldGVyIGV4dGVuZHMgSW50ZXJwcmV0ZXIge1xuICBwcml2YXRlIGV4cHJlc3Npb25zID0gbmV3IE1hcDxzdHJpbmcsIEV4cHIuRXhwcltdPigpO1xuXG4gIGNvbnN0cnVjdG9yKCkgeyBzdXBlcihmYWxzZSk7IH1cblxuICBwcm90ZWN0ZWQgdGVtcGxhdGVQYXJzZShzb3VyY2U6IHN0cmluZywgZWFjaCA9IGZhbHNlKSB7XG4gICAgY29uc3Qga2V5ID0gKGVhY2ggPyBcImVhY2g6XCIgOiBcImV4cHI6XCIpICsgc291cmNlO1xuICAgIGNvbnN0IGNhY2hlZCA9IHRoaXMuZXhwcmVzc2lvbnMuZ2V0KGtleSk7XG4gICAgaWYgKGNhY2hlZCkgcmV0dXJuIGNhY2hlZDtcbiAgICBjb25zdCBleHByZXNzaW9ucyA9IHN1cGVyLnRlbXBsYXRlUGFyc2Uoc291cmNlLCBlYWNoKTtcbiAgICBpZiAodGhpcy5leHByZXNzaW9ucy5zaXplID49IDUxMikgdGhpcy5leHByZXNzaW9ucy5kZWxldGUodGhpcy5leHByZXNzaW9ucy5rZXlzKCkubmV4dCgpLnZhbHVlISk7XG4gICAgdGhpcy5leHByZXNzaW9ucy5zZXQoa2V5LCBleHByZXNzaW9ucyk7XG4gICAgcmV0dXJuIGV4cHJlc3Npb25zO1xuICB9XG5cbiAgcHVibGljIGV4ZWN1dGUoc291cmNlOiBzdHJpbmcsIHNjb3BlID0gdGhpcy5zY29wZSwgZWFjaCA9IGZhbHNlLCBvYnNlcnZlPzogKHZhbHVlOiB1bmtub3duKSA9PiB2b2lkKSB7XG4gICAgY29uc3QgcHJldmlvdXMgPSB0aGlzLnNjb3BlO1xuICAgIHRoaXMuc2NvcGUgPSBzY29wZTtcbiAgICB0cnkge1xuICAgICAgbGV0IHJlc3VsdDtcbiAgICAgIGZvciAoY29uc3QgZXhwcmVzc2lvbiBvZiB0aGlzLnRlbXBsYXRlUGFyc2Uoc291cmNlLCBlYWNoKSkge1xuICAgICAgICByZXN1bHQgPSB0aGlzLmV2YWx1YXRlKGV4cHJlc3Npb24pO1xuICAgICAgICAvLyBBIGxhdGVyIHN0YXRlbWVudCBjYW4gdGhyb3cgYmVmb3JlIHRoZSBldmVudCBoYW5kbGVyIHJldHVybnMuXG4gICAgICAgIG9ic2VydmU/LihyZXN1bHQpO1xuICAgICAgfVxuICAgICAgcmV0dXJuIHJlc3VsdDtcbiAgICB9IGZpbmFsbHkge1xuICAgICAgdGhpcy5zY29wZSA9IHByZXZpb3VzO1xuICAgIH1cbiAgfVxuXG4gIHB1YmxpYyByZW5kZXIodGV4dDogc3RyaW5nKSB7XG4gICAgcmV0dXJuIHRoaXMuaW50ZXJwb2xhdGVUZW1wbGF0ZSh0ZXh0KTtcbiAgfVxufVxuIiwiZXhwb3J0IGFic3RyYWN0IGNsYXNzIEtOb2RlPFBhcmVudCA9IE5vZGU+IHtcbiAgICBwdWJsaWMgbGluZTogbnVtYmVyO1xuICAgIHB1YmxpYyB0eXBlOiBzdHJpbmc7XG4gICAgcHVibGljIGFic3RyYWN0IGFjY2VwdDxSPih2aXNpdG9yOiBLTm9kZVZpc2l0b3I8UiwgUGFyZW50PiwgcGFyZW50PzogUGFyZW50KTogUjtcbn1cblxuZXhwb3J0IGludGVyZmFjZSBLTm9kZVZpc2l0b3I8UiwgUGFyZW50ID0gTm9kZT4ge1xuICAgIHZpc2l0RWxlbWVudEtOb2RlKGtub2RlOiBFbGVtZW50PFBhcmVudD4sIHBhcmVudD86IFBhcmVudCk6IFI7XG4gICAgdmlzaXRBdHRyaWJ1dGVLTm9kZShrbm9kZTogQXR0cmlidXRlPFBhcmVudD4sIHBhcmVudD86IFBhcmVudCk6IFI7XG4gICAgdmlzaXRUZXh0S05vZGUoa25vZGU6IFRleHQ8UGFyZW50PiwgcGFyZW50PzogUGFyZW50KTogUjtcbiAgICB2aXNpdENvbW1lbnRLTm9kZShrbm9kZTogQ29tbWVudDxQYXJlbnQ+LCBwYXJlbnQ/OiBQYXJlbnQpOiBSO1xuICAgIHZpc2l0RG9jdHlwZUtOb2RlKGtub2RlOiBEb2N0eXBlPFBhcmVudD4sIHBhcmVudD86IFBhcmVudCk6IFI7XG59XG5cbmV4cG9ydCBjbGFzcyBFbGVtZW50PFBhcmVudCA9IE5vZGU+IGV4dGVuZHMgS05vZGU8UGFyZW50PiB7XG4gICAgcHVibGljIG5hbWU6IHN0cmluZztcbiAgICBwdWJsaWMgYXR0cmlidXRlczogS05vZGVbXTtcbiAgICBwdWJsaWMgY2hpbGRyZW46IEtOb2RlW107XG4gICAgcHVibGljIHNlbGY6IGJvb2xlYW47XG5cbiAgICBjb25zdHJ1Y3RvcihuYW1lOiBzdHJpbmcsIGF0dHJpYnV0ZXM6IEtOb2RlW10sIGNoaWxkcmVuOiBLTm9kZVtdLCBzZWxmOiBib29sZWFuLCBsaW5lOiBudW1iZXIgPSAwKSB7XG4gICAgICAgIHN1cGVyKCk7XG4gICAgICAgIHRoaXMudHlwZSA9ICdlbGVtZW50JztcbiAgICAgICAgdGhpcy5uYW1lID0gbmFtZTtcbiAgICAgICAgdGhpcy5hdHRyaWJ1dGVzID0gYXR0cmlidXRlcztcbiAgICAgICAgdGhpcy5jaGlsZHJlbiA9IGNoaWxkcmVuO1xuICAgICAgICB0aGlzLnNlbGYgPSBzZWxmO1xuICAgICAgICB0aGlzLmxpbmUgPSBsaW5lO1xuICAgIH1cblxuICAgIHB1YmxpYyBhY2NlcHQ8Uj4odmlzaXRvcjogS05vZGVWaXNpdG9yPFIsIFBhcmVudD4sIHBhcmVudD86IFBhcmVudCk6IFIge1xuICAgICAgICByZXR1cm4gdmlzaXRvci52aXNpdEVsZW1lbnRLTm9kZSh0aGlzLCBwYXJlbnQpO1xuICAgIH1cblxuICAgIHB1YmxpYyB0b1N0cmluZygpOiBzdHJpbmcge1xuICAgICAgICByZXR1cm4gJ0tOb2RlLkVsZW1lbnQnO1xuICAgIH1cbn1cblxuZXhwb3J0IGNsYXNzIEF0dHJpYnV0ZTxQYXJlbnQgPSBOb2RlPiBleHRlbmRzIEtOb2RlPFBhcmVudD4ge1xuICAgIHB1YmxpYyBuYW1lOiBzdHJpbmc7XG4gICAgcHVibGljIHZhbHVlOiBzdHJpbmc7XG5cbiAgICBjb25zdHJ1Y3RvcihuYW1lOiBzdHJpbmcsIHZhbHVlOiBzdHJpbmcsIGxpbmU6IG51bWJlciA9IDApIHtcbiAgICAgICAgc3VwZXIoKTtcbiAgICAgICAgdGhpcy50eXBlID0gJ2F0dHJpYnV0ZSc7XG4gICAgICAgIHRoaXMubmFtZSA9IG5hbWU7XG4gICAgICAgIHRoaXMudmFsdWUgPSB2YWx1ZTtcbiAgICAgICAgdGhpcy5saW5lID0gbGluZTtcbiAgICB9XG5cbiAgICBwdWJsaWMgYWNjZXB0PFI+KHZpc2l0b3I6IEtOb2RlVmlzaXRvcjxSLCBQYXJlbnQ+LCBwYXJlbnQ/OiBQYXJlbnQpOiBSIHtcbiAgICAgICAgcmV0dXJuIHZpc2l0b3IudmlzaXRBdHRyaWJ1dGVLTm9kZSh0aGlzLCBwYXJlbnQpO1xuICAgIH1cblxuICAgIHB1YmxpYyB0b1N0cmluZygpOiBzdHJpbmcge1xuICAgICAgICByZXR1cm4gJ0tOb2RlLkF0dHJpYnV0ZSc7XG4gICAgfVxufVxuXG5leHBvcnQgY2xhc3MgVGV4dDxQYXJlbnQgPSBOb2RlPiBleHRlbmRzIEtOb2RlPFBhcmVudD4ge1xuICAgIHB1YmxpYyB2YWx1ZTogc3RyaW5nO1xuXG4gICAgY29uc3RydWN0b3IodmFsdWU6IHN0cmluZywgbGluZTogbnVtYmVyID0gMCkge1xuICAgICAgICBzdXBlcigpO1xuICAgICAgICB0aGlzLnR5cGUgPSAndGV4dCc7XG4gICAgICAgIHRoaXMudmFsdWUgPSB2YWx1ZTtcbiAgICAgICAgdGhpcy5saW5lID0gbGluZTtcbiAgICB9XG5cbiAgICBwdWJsaWMgYWNjZXB0PFI+KHZpc2l0b3I6IEtOb2RlVmlzaXRvcjxSLCBQYXJlbnQ+LCBwYXJlbnQ/OiBQYXJlbnQpOiBSIHtcbiAgICAgICAgcmV0dXJuIHZpc2l0b3IudmlzaXRUZXh0S05vZGUodGhpcywgcGFyZW50KTtcbiAgICB9XG5cbiAgICBwdWJsaWMgdG9TdHJpbmcoKTogc3RyaW5nIHtcbiAgICAgICAgcmV0dXJuICdLTm9kZS5UZXh0JztcbiAgICB9XG59XG5cbmV4cG9ydCBjbGFzcyBDb21tZW50PFBhcmVudCA9IE5vZGU+IGV4dGVuZHMgS05vZGU8UGFyZW50PiB7XG4gICAgcHVibGljIHZhbHVlOiBzdHJpbmc7XG5cbiAgICBjb25zdHJ1Y3Rvcih2YWx1ZTogc3RyaW5nLCBsaW5lOiBudW1iZXIgPSAwKSB7XG4gICAgICAgIHN1cGVyKCk7XG4gICAgICAgIHRoaXMudHlwZSA9ICdjb21tZW50JztcbiAgICAgICAgdGhpcy52YWx1ZSA9IHZhbHVlO1xuICAgICAgICB0aGlzLmxpbmUgPSBsaW5lO1xuICAgIH1cblxuICAgIHB1YmxpYyBhY2NlcHQ8Uj4odmlzaXRvcjogS05vZGVWaXNpdG9yPFIsIFBhcmVudD4sIHBhcmVudD86IFBhcmVudCk6IFIge1xuICAgICAgICByZXR1cm4gdmlzaXRvci52aXNpdENvbW1lbnRLTm9kZSh0aGlzLCBwYXJlbnQpO1xuICAgIH1cblxuICAgIHB1YmxpYyB0b1N0cmluZygpOiBzdHJpbmcge1xuICAgICAgICByZXR1cm4gJ0tOb2RlLkNvbW1lbnQnO1xuICAgIH1cbn1cblxuZXhwb3J0IGNsYXNzIERvY3R5cGU8UGFyZW50ID0gTm9kZT4gZXh0ZW5kcyBLTm9kZTxQYXJlbnQ+IHtcbiAgICBwdWJsaWMgdmFsdWU6IHN0cmluZztcblxuICAgIGNvbnN0cnVjdG9yKHZhbHVlOiBzdHJpbmcsIGxpbmU6IG51bWJlciA9IDApIHtcbiAgICAgICAgc3VwZXIoKTtcbiAgICAgICAgdGhpcy50eXBlID0gJ2RvY3R5cGUnO1xuICAgICAgICB0aGlzLnZhbHVlID0gdmFsdWU7XG4gICAgICAgIHRoaXMubGluZSA9IGxpbmU7XG4gICAgfVxuXG4gICAgcHVibGljIGFjY2VwdDxSPih2aXNpdG9yOiBLTm9kZVZpc2l0b3I8UiwgUGFyZW50PiwgcGFyZW50PzogUGFyZW50KTogUiB7XG4gICAgICAgIHJldHVybiB2aXNpdG9yLnZpc2l0RG9jdHlwZUtOb2RlKHRoaXMsIHBhcmVudCk7XG4gICAgfVxuXG4gICAgcHVibGljIHRvU3RyaW5nKCk6IHN0cmluZyB7XG4gICAgICAgIHJldHVybiAnS05vZGUuRG9jdHlwZSc7XG4gICAgfVxufVxuXG4iLCJpbXBvcnQgeyBpbnRlcnBvbGF0aW9uRW5kIH0gZnJvbSBcIi4vaW50ZXJwb2xhdGlvblwiO1xuaW1wb3J0ICogYXMgS0Vycm9yQ29kZSBmcm9tIFwiLi90eXBlcy9jb2Rlc1wiO1xuaW1wb3J0IHsgS2FzcGVyRXJyb3IsIEtFcnJvckNvZGVUeXBlIH0gZnJvbSBcIi4vdHlwZXMvZXJyb3JcIjtcbmltcG9ydCAqIGFzIE5vZGUgZnJvbSBcIi4vdHlwZXMvbm9kZXNcIjtcbmltcG9ydCB7IFNlbGZDbG9zaW5nVGFncywgV2hpdGVTcGFjZXMgfSBmcm9tIFwiLi90eXBlcy90b2tlblwiO1xuXG5leHBvcnQgY2xhc3MgVGVtcGxhdGVQYXJzZXIge1xuICBwdWJsaWMgY3VycmVudDogbnVtYmVyO1xuICBwdWJsaWMgbGluZTogbnVtYmVyO1xuICBwdWJsaWMgY29sOiBudW1iZXI7XG4gIHB1YmxpYyBzb3VyY2U6IHN0cmluZztcbiAgcHVibGljIG5vZGVzOiBOb2RlLktOb2RlW107XG5cbiAgcHVibGljIHBhcnNlKHNvdXJjZTogc3RyaW5nKTogTm9kZS5LTm9kZVtdIHtcbiAgICB0aGlzLmN1cnJlbnQgPSAwO1xuICAgIHRoaXMubGluZSA9IDE7XG4gICAgdGhpcy5jb2wgPSAxO1xuICAgIHRoaXMuc291cmNlID0gc291cmNlO1xuICAgIHRoaXMubm9kZXMgPSBbXTtcblxuICAgIHRoaXMuY2hpbGRyZW4odGhpcy5ub2Rlcyk7XG4gICAgdGhpcy5zb3VyY2UgPSBcIlwiO1xuICAgIHJldHVybiB0aGlzLm5vZGVzO1xuICB9XG5cbiAgcHJpdmF0ZSBtYXRjaCh0ZXh0OiBzdHJpbmcpOiBib29sZWFuIHtcbiAgICBpZiAoIXRoaXMuY2hlY2sodGV4dCkpIHJldHVybiBmYWxzZTtcbiAgICB0aGlzLmN1cnJlbnQgKz0gdGV4dC5sZW5ndGg7XG4gICAgdGhpcy5jb2wgKz0gdGV4dC5sZW5ndGg7XG4gICAgcmV0dXJuIHRydWU7XG4gIH1cblxuICBwcml2YXRlIGFkdmFuY2UoY2xvc2luZz86IHN0cmluZyB8IHN0cmluZ1tdKTogdm9pZCB7XG4gICAgaWYgKHRoaXMuZW9mKCkpIHtcbiAgICAgIHRoaXMuZXJyb3IoS0Vycm9yQ29kZS5VTkVYUEVDVEVEX0VPRiwgeyBlb2ZFcnJvcjogYEV4cGVjdGVkIGNsb3NpbmcgJHtjbG9zaW5nfWAgfSk7XG4gICAgfVxuICAgIGlmICh0aGlzLnNvdXJjZVt0aGlzLmN1cnJlbnRdID09PSBcIlxcblwiKSB7XG4gICAgICB0aGlzLmxpbmUgKz0gMTtcbiAgICAgIHRoaXMuY29sID0gMDtcbiAgICB9XG4gICAgdGhpcy5jdXJyZW50Kys7XG4gICAgdGhpcy5jb2wrKztcbiAgfVxuXG4gIHByaXZhdGUgY2hlY2sodGV4dDogc3RyaW5nKTogYm9vbGVhbiB7XG4gICAgcmV0dXJuIHRoaXMuc291cmNlLnN0YXJ0c1dpdGgodGV4dCwgdGhpcy5jdXJyZW50KTtcbiAgfVxuXG4gIHByaXZhdGUgZW9mKCk6IGJvb2xlYW4ge1xuICAgIHJldHVybiB0aGlzLmN1cnJlbnQgPj0gdGhpcy5zb3VyY2UubGVuZ3RoO1xuICB9XG5cbiAgcHJpdmF0ZSBlcnJvcihjb2RlOiBLRXJyb3JDb2RlVHlwZSwgYXJnczogYW55ID0ge30pOiBhbnkge1xuICAgIHRocm93IG5ldyBLYXNwZXJFcnJvcihjb2RlLCBhcmdzLCB0aGlzKTtcbiAgfVxuXG4gIHByaXZhdGUgY2hpbGRyZW4obm9kZXM6IE5vZGUuS05vZGVbXSwgbmFtZT86IHN0cmluZykge1xuICAgIHRoaXMud2hpdGVzcGFjZSgpO1xuICAgIHdoaWxlICghdGhpcy5lb2YoKSkge1xuICAgICAgaWYgKHRoaXMubWF0Y2goXCI8L1wiKSkge1xuICAgICAgICBpZiAoIW5hbWUpIHRoaXMuZXJyb3IoS0Vycm9yQ29kZS5VTkVYUEVDVEVEX0NMT1NJTkdfVEFHKTtcbiAgICAgICAgaWYgKHRoaXMubWF0Y2gobmFtZSkpIHtcbiAgICAgICAgICB0aGlzLndoaXRlc3BhY2UoKTtcbiAgICAgICAgICBpZiAodGhpcy5tYXRjaChcIj5cIikpIHJldHVybjtcbiAgICAgICAgfVxuICAgICAgICBicmVhaztcbiAgICAgIH1cbiAgICAgIGlmICh0aGlzLm1hdGNoKFwiPCEtLVwiKSkgdGhpcy51bnRpbChcIi0tPlwiKTtcbiAgICAgIGVsc2UgaWYgKHRoaXMubWF0Y2goXCI8IWRvY3R5cGVcIikgfHwgdGhpcy5tYXRjaChcIjwhRE9DVFlQRVwiKSkge1xuICAgICAgICBub2Rlcy5wdXNoKG5ldyBOb2RlLkRvY3R5cGUodGhpcy51bnRpbChcIj5cIikudHJpbSgpLCB0aGlzLmxpbmUpKTtcbiAgICAgIH0gZWxzZSBpZiAodGhpcy5tYXRjaChcIjxcIikpIG5vZGVzLnB1c2godGhpcy5lbGVtZW50KCkpO1xuICAgICAgZWxzZSB7XG4gICAgICAgIGNvbnN0IHRleHQgPSB0aGlzLnRleHQoKTtcbiAgICAgICAgaWYgKHRleHQpIG5vZGVzLnB1c2godGV4dCk7XG4gICAgICB9XG4gICAgICB0aGlzLndoaXRlc3BhY2UoKTtcbiAgICB9XG4gICAgaWYgKG5hbWUpIHRoaXMuZXJyb3IoS0Vycm9yQ29kZS5FWFBFQ1RFRF9DTE9TSU5HX1RBRywgeyBuYW1lOiBuYW1lIH0pO1xuICB9XG5cbiAgcHJpdmF0ZSBlbGVtZW50KCk6IE5vZGUuS05vZGUge1xuICAgIGNvbnN0IGxpbmUgPSB0aGlzLmxpbmU7XG4gICAgY29uc3QgbmFtZSA9IHRoaXMuaWRlbnRpZmllcihcIi9cIiwgXCI+XCIpO1xuICAgIGlmICghbmFtZSkge1xuICAgICAgdGhpcy5lcnJvcihLRXJyb3JDb2RlLkVYUEVDVEVEX1RBR19OQU1FKTtcbiAgICB9XG5cbiAgICBjb25zdCBhdHRyaWJ1dGVzID0gdGhpcy5hdHRyaWJ1dGVzKCk7XG5cbiAgICBjb25zdCBleHBsaWNpdCA9IHRoaXMubWF0Y2goXCIvPlwiKTtcbiAgICBjb25zdCBzZWxmID0gZXhwbGljaXQgfHwgU2VsZkNsb3NpbmdUYWdzLmluY2x1ZGVzKG5hbWUpO1xuICAgIGlmICghZXhwbGljaXQgJiYgIXRoaXMubWF0Y2goXCI+XCIpKSB7XG4gICAgICB0aGlzLmVycm9yKEtFcnJvckNvZGUuRVhQRUNURURfQ0xPU0lOR19CUkFDS0VUKTtcbiAgICB9XG4gICAgY29uc3QgY2hpbGRyZW46IE5vZGUuS05vZGVbXSA9IFtdO1xuICAgIGlmICghc2VsZikgdGhpcy5jaGlsZHJlbihjaGlsZHJlbiwgbmFtZSk7XG4gICAgcmV0dXJuIG5ldyBOb2RlLkVsZW1lbnQobmFtZSwgYXR0cmlidXRlcywgY2hpbGRyZW4sIHNlbGYsIGxpbmUpO1xuICB9XG5cbiAgcHJpdmF0ZSBhdHRyaWJ1dGVzKCk6IE5vZGUuQXR0cmlidXRlW10ge1xuICAgIGNvbnN0IGF0dHJpYnV0ZXM6IE5vZGUuQXR0cmlidXRlW10gPSBbXTtcbiAgICB3aGlsZSAoIXRoaXMuY2hlY2soXCI+XCIpICYmICF0aGlzLmNoZWNrKFwiLz5cIikgJiYgIXRoaXMuZW9mKCkpIHtcbiAgICAgIGNvbnN0IGxpbmUgPSB0aGlzLmxpbmU7XG4gICAgICBjb25zdCBuYW1lID0gdGhpcy5pZGVudGlmaWVyKFwiPVwiLCBcIj5cIiwgXCIvPlwiKTtcbiAgICAgIGlmICghbmFtZSkgdGhpcy5lcnJvcihLRXJyb3JDb2RlLkJMQU5LX0FUVFJJQlVURV9OQU1FKTtcbiAgICAgIGxldCB2YWx1ZSA9IFwiXCI7XG4gICAgICBpZiAodGhpcy5tYXRjaChcIj1cIikpIHtcbiAgICAgICAgdGhpcy53aGl0ZXNwYWNlKCk7XG4gICAgICAgIGNvbnN0IHF1b3RlID0gdGhpcy5zb3VyY2VbdGhpcy5jdXJyZW50XTtcbiAgICAgICAgaWYgKHRoaXMubWF0Y2goXCInXCIpIHx8IHRoaXMubWF0Y2goJ1wiJykpIHZhbHVlID0gdGhpcy51bnRpbChxdW90ZSk7XG4gICAgICAgIGVsc2UgdmFsdWUgPSB0aGlzLmlkZW50aWZpZXIoXCI+XCIsIFwiLz5cIik7XG4gICAgICAgIHRoaXMud2hpdGVzcGFjZSgpO1xuICAgICAgfVxuICAgICAgYXR0cmlidXRlcy5wdXNoKG5ldyBOb2RlLkF0dHJpYnV0ZShuYW1lLCB0aGlzLmRlY29kZUVudGl0aWVzKHZhbHVlKSwgbGluZSkpO1xuICAgIH1cbiAgICByZXR1cm4gYXR0cmlidXRlcztcbiAgfVxuXG4gIHByaXZhdGUgdGV4dCgpOiBOb2RlLktOb2RlIHtcbiAgICBjb25zdCBzdGFydCA9IHRoaXMuY3VycmVudDtcbiAgICBjb25zdCBsaW5lID0gdGhpcy5saW5lO1xuICAgIHdoaWxlICghdGhpcy5lb2YoKSAmJiAhdGhpcy5jaGVjayhcIjxcIikpIHtcbiAgICAgIGlmICh0aGlzLm1hdGNoKFwie3tcIikpIHtcbiAgICAgICAgY29uc3QgZW5kID0gaW50ZXJwb2xhdGlvbkVuZCh0aGlzLnNvdXJjZSwgdGhpcy5jdXJyZW50LCB0aGlzKTtcbiAgICAgICAgd2hpbGUgKHRoaXMuY3VycmVudCA8IGVuZCArIDIpIHRoaXMuYWR2YW5jZSgpO1xuICAgICAgfSBlbHNlIHRoaXMuYWR2YW5jZSgpO1xuICAgIH1cbiAgICBjb25zdCByYXcgPSB0aGlzLnNvdXJjZS5zbGljZShzdGFydCwgdGhpcy5jdXJyZW50KS50cmltKCk7XG4gICAgaWYgKCFyYXcpIHtcbiAgICAgIHJldHVybiBudWxsO1xuICAgIH1cbiAgICByZXR1cm4gbmV3IE5vZGUuVGV4dCh0aGlzLmRlY29kZUVudGl0aWVzKHJhdyksIGxpbmUpO1xuICB9XG5cbiAgcHJpdmF0ZSBkZWNvZGVFbnRpdGllcyh0ZXh0OiBzdHJpbmcpOiBzdHJpbmcge1xuICAgIGlmICghdGV4dC5pbmNsdWRlcyhcIiZcIikpIHJldHVybiB0ZXh0O1xuICAgIHJldHVybiB0ZXh0XG4gICAgICAucmVwbGFjZSgvJm5ic3A7L2csIFwiXFx1MDBhMFwiKVxuICAgICAgLnJlcGxhY2UoLyZsdDsvZywgXCI8XCIpXG4gICAgICAucmVwbGFjZSgvJmd0Oy9nLCBcIj5cIilcbiAgICAgIC5yZXBsYWNlKC8mcXVvdDsvZywgJ1wiJylcbiAgICAgIC5yZXBsYWNlKC8mYXBvczsvZywgXCInXCIpXG4gICAgICAucmVwbGFjZSgvJmFtcDsvZywgXCImXCIpOyAvLyBtdXN0IGJlIGxhc3QgdG8gYXZvaWQgZG91YmxlLWRlY29kaW5nXG4gIH1cblxuICBwcml2YXRlIHdoaXRlc3BhY2UoKTogdm9pZCB7XG4gICAgd2hpbGUgKChXaGl0ZVNwYWNlcyBhcyByZWFkb25seSBzdHJpbmdbXSkuaW5jbHVkZXModGhpcy5zb3VyY2VbdGhpcy5jdXJyZW50XSkpIHRoaXMuYWR2YW5jZSgpO1xuICB9XG5cbiAgcHJpdmF0ZSBpZGVudGlmaWVyKC4uLmNsb3Npbmc6IHN0cmluZ1tdKTogc3RyaW5nIHtcbiAgICB0aGlzLndoaXRlc3BhY2UoKTtcbiAgICBjb25zdCBzdGFydCA9IHRoaXMuY3VycmVudDtcbiAgICBjb25zdCBhdERlbGltaXRlciA9IChjaGFyOiBzdHJpbmcpID0+IHRoaXMuY2hlY2soY2hhcik7XG4gICAgd2hpbGUgKCEoV2hpdGVTcGFjZXMgYXMgcmVhZG9ubHkgc3RyaW5nW10pLmluY2x1ZGVzKHRoaXMuc291cmNlW3RoaXMuY3VycmVudF0pICYmXG4gICAgICAgICAgICFjbG9zaW5nLnNvbWUoYXREZWxpbWl0ZXIpKSB0aGlzLmFkdmFuY2UoY2xvc2luZyk7XG4gICAgY29uc3QgbmFtZSA9IHRoaXMuc291cmNlLnNsaWNlKHN0YXJ0LCB0aGlzLmN1cnJlbnQpLnRyaW0oKTtcbiAgICB0aGlzLndoaXRlc3BhY2UoKTtcbiAgICByZXR1cm4gbmFtZTtcbiAgfVxuXG4gIHByaXZhdGUgdW50aWwoY2xvc2luZzogc3RyaW5nKTogc3RyaW5nIHtcbiAgICBjb25zdCBzdGFydCA9IHRoaXMuY3VycmVudDtcbiAgICB3aGlsZSAoIXRoaXMubWF0Y2goY2xvc2luZykpIHRoaXMuYWR2YW5jZShjbG9zaW5nKTtcbiAgICByZXR1cm4gdGhpcy5zb3VyY2Uuc2xpY2Uoc3RhcnQsIHRoaXMuY3VycmVudCAtIGNsb3NpbmcubGVuZ3RoKTtcbiAgfVxufVxuIiwiaW1wb3J0ICogYXMgS0Vycm9yQ29kZSBmcm9tIFwiLi90eXBlcy9jb2Rlc1wiO1xuaW1wb3J0IHsgS2FzcGVyRXJyb3IgfSBmcm9tIFwiLi90eXBlcy9lcnJvclwiO1xuaW1wb3J0IHsgdW50cmFja2VkIH0gZnJvbSBcIi4vc2lnbmFsXCI7XG5pbXBvcnQgdHlwZSB7IEF0dHJpYnV0ZSwgS05vZGUgfSBmcm9tIFwiLi90eXBlcy9ub2Rlc1wiO1xuXG5mdW5jdGlvbiBydW50aW1lRXJyb3IoY2F1c2U6IHVua25vd24sIG1lc3NhZ2UgPSBcIlVua25vd24gZXJyb3JcIikge1xuICBjb25zdCBlcnJvciA9IG5ldyBLYXNwZXJFcnJvcihLRXJyb3JDb2RlLlJVTlRJTUVfRVJST1IsIHsgbWVzc2FnZTogbWVzc2FnZSB9KTtcbiAgZXJyb3IuY2F1c2UgPSBjYXVzZTtcbiAgcmV0dXJuIGVycm9yO1xufVxuXG5mdW5jdGlvbiBkaWFnbm9zdGljKGNhdXNlOiB1bmtub3duLCB0YWc/OiBzdHJpbmcpIHtcbiAgdHJ5IHtcbiAgICBpZiAoY2F1c2UgaW5zdGFuY2VvZiBLYXNwZXJFcnJvcikge1xuICAgICAgLy8gUHJlc2VydmUgaW5uZXIgbG9jYXRpb25zIHdoaWxlIGFubm90YXRpbmcgYSBmcmVzaCBjb3B5IG9mIGFcbiAgICAgIC8vIHNoYXJlZCBlcnJvci4gRm9ybWF0dGluZyBpdHMgYXJndW1lbnRzIHR3aWNlIGNvdWxkIGludm9rZSBnZXR0ZXJzLlxuICAgICAgaWYgKGNhdXNlLmRpcmVjdGl2ZSB8fCAodGFnICYmIGNhdXNlLnRhZ05hbWUpKSByZXR1cm4gY2F1c2U7XG4gICAgICBjb25zdCBjb3B5ID0gbmV3IEthc3BlckVycm9yKGNhdXNlLmNvZGUpO1xuICAgICAgY29weS5saW5lID0gY2F1c2UubGluZTtcbiAgICAgIGNvcHkuY29sID0gY2F1c2UuY29sO1xuICAgICAgY29weS5hcmdzID0gY2F1c2UuYXJncztcbiAgICAgIGNvcHkudGFnTmFtZSA9IGNhdXNlLnRhZ05hbWU7XG4gICAgICBjb3B5Lm1lc3NhZ2UgPSBjYXVzZS5tZXNzYWdlO1xuICAgICAgY29weS5jYXVzZSA9IGNhdXNlO1xuICAgICAgcmV0dXJuIGNvcHk7XG4gICAgfVxuICAgIHJldHVybiBydW50aW1lRXJyb3IoY2F1c2UsIFN0cmluZygoY2F1c2UgYXMgRXJyb3IpPy5tZXNzYWdlID8/IGNhdXNlKSk7XG4gIH0gY2F0Y2gge1xuICAgIHJldHVybiBydW50aW1lRXJyb3IoY2F1c2UpO1xuICB9XG59XG5cbi8vIEZvcm1hdHRpbmcsIG1ldGFkYXRhIGdldHRlcnMgYW5kIGV2ZW4gaW5zdGFuY2VvZiBjYW4gZmFpbCBmb3IgdXNlciB2YWx1ZXMuXG4vLyBLZWVwIHRoZSBvcmlnaW5hbCBjYXVzZSBhbmQgbmV2ZXIgdGhyb3cgYSBkaWFnbm9zdGljIGludG8gdGhlIHdyaXRpbmcgYXBwLlxuZXhwb3J0IGZ1bmN0aW9uIGJpbmRpbmdFcnJvcihjYXVzZTogdW5rbm93biwgaW5zdGFuY2U6IGFueSwgbm9kZTogS05vZGUsIG1vZGU6IHN0cmluZykge1xuICByZXR1cm4gdW50cmFja2VkKCgpID0+IHtcbiAgICBjb25zdCBlcnIgPSBkaWFnbm9zdGljKGNhdXNlKTtcbiAgICB0cnkge1xuICAgICAgaWYgKGVyci5kaXJlY3RpdmUpIHJldHVybiBlcnI7XG5cbiAgICAgIGNvbnN0IHNvdXJjZSA9IGluc3RhbmNlPy5jb25zdHJ1Y3Rvcj8uJHNvdXJjZTtcbiAgICAgIGVyci5jb21wb25lbnQgPSBpbnN0YW5jZT8uY29uc3RydWN0b3I/Lm5hbWU7XG4gICAgICBlcnIuZmlsZSA9IHNvdXJjZT8uZmlsZTtcbiAgICAgIGVyci5saW5lID0gKHNvdXJjZT8ub2Zmc2V0ID8/IDApICsgbm9kZS5saW5lO1xuICAgICAgZXJyLmRpcmVjdGl2ZSA9IG5vZGUudHlwZSA9PT0gXCJhdHRyaWJ1dGVcIiA/IChub2RlIGFzIEF0dHJpYnV0ZSkubmFtZSA6IFwie3sgfX1cIjtcbiAgICAgIGVyci5tZXNzYWdlICs9IGBcXG4gIGF0ICR7ZXJyLmZpbGUgPz8gZXJyLmNvbXBvbmVudCA/PyBcInRlbXBsYXRlXCJ9OiR7ZXJyLmxpbmV9ICgke2Vyci5kaXJlY3RpdmV9KWA7XG5cbiAgICAgIGNvbnN0IG5hbWUgPSBtb2RlID09PSBcImRldmVsb3BtZW50XCIgJiYgZXJyLmNvZGUgPT09IEtFcnJvckNvZGUuTk9UX0FfRlVOQ1RJT04gJiZcbiAgICAgICAgT2JqZWN0LmdldE93blByb3BlcnR5RGVzY3JpcHRvcihlcnIuYXJncywgXCJuYW1lXCIpPy52YWx1ZTtcbiAgICAgIGlmICh0eXBlb2YgbmFtZSA9PT0gXCJzdHJpbmdcIiAmJiBuYW1lICYmIGluc3RhbmNlKSB7XG4gICAgICAgIC8vIFN1Z2dlc3QgYSBtZXRob2Qgb25lIGluc2VydGlvbiwgZGVsZXRpb24gb3Igc3Vic3RpdHV0aW9uIGF3YXkuXG4gICAgICAgIGNvbnN0IHNpbWlsYXIgPSBPYmplY3Qua2V5cyhpbnN0YW5jZSkuZmluZChrZXkgPT4ge1xuICAgICAgICAgIGlmIChrZXkgPT09IG5hbWUpIHJldHVybiBmYWxzZTtcbiAgICAgICAgICBsZXQgaSA9IDA7XG4gICAgICAgICAgd2hpbGUgKGtleVtpXSA9PT0gbmFtZVtpXSkgaSsrO1xuICAgICAgICAgIHJldHVybiBrZXkuc2xpY2UoaSArIE51bWJlcihrZXkubGVuZ3RoID49IG5hbWUubGVuZ3RoKSkgPT09IG5hbWUuc2xpY2UoaSArIE51bWJlcihuYW1lLmxlbmd0aCA+PSBrZXkubGVuZ3RoKSkgJiZcbiAgICAgICAgICAgIHR5cGVvZiBPYmplY3QuZ2V0T3duUHJvcGVydHlEZXNjcmlwdG9yKGluc3RhbmNlLCBrZXkpPy52YWx1ZSA9PT0gXCJmdW5jdGlvblwiO1xuICAgICAgICB9KTtcbiAgICAgICAgZXJyLmhpbnQgPSBzaW1pbGFyID8gYERpZCB5b3UgbWVhbiBcIiR7c2ltaWxhcn1cIj9gIDogXCJDaGVjayB0aGUgbWV0aG9kIG5hbWUgYW5kIHRlbXBsYXRlIGltcG9ydHMuXCI7XG4gICAgICAgIGVyci5tZXNzYWdlICs9IFwiXFxuICBcIiArIGVyci5oaW50O1xuICAgICAgfVxuICAgICAgcmV0dXJuIGVycjtcbiAgICB9IGNhdGNoIHtcbiAgICAgIHJldHVybiBydW50aW1lRXJyb3IoY2F1c2UpO1xuICAgIH1cbiAgfSk7XG59XG5cbmV4cG9ydCBmdW5jdGlvbiBlbGVtZW50RXJyb3IoY2F1c2U6IHVua25vd24sIHRhZzogc3RyaW5nKSB7XG4gIHRyeSB7IHJldHVybiBkaWFnbm9zdGljKGNhdXNlLCB0YWcpLndpdGhUYWcodGFnKTsgfVxuICBjYXRjaCB7IHJldHVybiBydW50aW1lRXJyb3IoY2F1c2UpLndpdGhUYWcodGFnKTsgfVxufVxuIiwiaW1wb3J0IHsgYWJvcnRPd25lciB9IGZyb20gXCIuL2Fib3J0XCI7XG5pbXBvcnQgeyByZWZyZXNoQ29tcG9uZW50LCB0eXBlIENvbXBvbmVudCB9IGZyb20gXCIuL2NvbXBvbmVudFwiO1xuaW1wb3J0IHsgcnVuVGFzayB9IGZyb20gXCIuL2Vycm9yLWhhbmRsZXJcIjtcblxuZXhwb3J0IHR5cGUgQmluZGluZyA9ICgoKSA9PiB2b2lkKSAmIHsgcnVuPzogKCkgPT4gdm9pZCB9O1xuZXhwb3J0IGludGVyZmFjZSBCb3VuZE5vZGUgZXh0ZW5kcyBOb2RlIHtcbiAgJGthc3BlckVmZmVjdHM/OiBCaW5kaW5nW10gfCBudWxsO1xuICAka2FzcGVyUmVmcmVzaD86ICgpID0+IHZvaWQ7XG4gICRrYXNwZXJFbmQ/OiBDb21tZW50O1xuICAka2FzcGVySW5zdGFuY2U/OiBDb21wb25lbnQ7XG59XG5cbi8vIEEgZm9ybSBjb250cm9sIG5hbWVkIGFmdGVyIGEgRE9NIHByb3BlcnR5IHNoYWRvd3MgdGhlIG5hdGl2ZSBnZXR0ZXIuXG5mdW5jdGlvbiBuYXRpdmU8SyBleHRlbmRzIGtleW9mIE5vZGU+KGtleTogSykge1xuICBsZXQgZ2V0OiAoKSA9PiBOb2RlW0tdO1xuICByZXR1cm4gKG5vZGU6IE5vZGUpOiBOb2RlW0tdID0+IChnZXQgPz89IE9iamVjdC5nZXRPd25Qcm9wZXJ0eURlc2NyaXB0b3IoTm9kZS5wcm90b3R5cGUsIGtleSkuZ2V0KS5jYWxsKG5vZGUpO1xufVxuXG5leHBvcnQgY29uc3QgbmV4dFNpYmxpbmcgPSAvKiBAX19QVVJFX18gKi8gbmF0aXZlKFwibmV4dFNpYmxpbmdcIik7XG5leHBvcnQgY29uc3QgZmlyc3RDaGlsZCA9IC8qIEBfX1BVUkVfXyAqLyBuYXRpdmUoXCJmaXJzdENoaWxkXCIpO1xuZXhwb3J0IGNvbnN0IHBhcmVudE5vZGUgPSAvKiBAX19QVVJFX18gKi8gbmF0aXZlKFwicGFyZW50Tm9kZVwiKTtcbmV4cG9ydCBjb25zdCBjaGlsZE5vZGVzID0gLyogQF9fUFVSRV9fICovIG5hdGl2ZShcImNoaWxkTm9kZXNcIik7XG5cbmV4cG9ydCBmdW5jdGlvbiB0cmFja0VmZmVjdChub2RlOiBCb3VuZE5vZGUsIHN0b3A6IEJpbmRpbmcpIHtcbiAgLy8gSW5pdGlhbCBldmFsdWF0aW9uIGNhbiBzeW5jaHJvbm91c2x5IHJlcGxhY2UgdGhlIGNvbnRhaW5pbmcgYXBwLlxuICBjb25zdCBlZmZlY3RzID0gbm9kZS4ka2FzcGVyRWZmZWN0cztcbiAgaWYgKGVmZmVjdHMgPT09IG51bGwpIHJldHVybiBzdG9wKCk7XG4gIGlmIChlZmZlY3RzKSBlZmZlY3RzLnB1c2goc3RvcCk7XG4gIGVsc2Ugbm9kZS4ka2FzcGVyRWZmZWN0cyA9IFtzdG9wXTtcbn1cblxuZXhwb3J0IGZ1bmN0aW9uIHJlZnJlc2hOb2RlKG5vZGU6IEJvdW5kTm9kZSkge1xuICBpZiAobm9kZS4ka2FzcGVySW5zdGFuY2UgJiYgbm9kZS4ka2FzcGVyUmVmcmVzaCkge1xuICAgIHJlZnJlc2hDb21wb25lbnQobm9kZS4ka2FzcGVySW5zdGFuY2UsICgpID0+IHJlZnJlc2hCaW5kaW5ncyhub2RlKSk7XG4gIH0gZWxzZSByZWZyZXNoQmluZGluZ3Mobm9kZSk7XG59XG5cbmZ1bmN0aW9uIHJlZnJlc2hCaW5kaW5ncyhub2RlOiBCb3VuZE5vZGUpIHtcbiAgbm9kZS4ka2FzcGVyUmVmcmVzaD8uKCk7XG4gIG5vZGUuJGthc3BlckVmZmVjdHM/LmZvckVhY2goc3RvcCA9PiBzdG9wLnJ1bj8uKCkpO1xuICByZWZyZXNoQ2hpbGRyZW4oZmlyc3RDaGlsZChub2RlKSk7XG59XG5cbmV4cG9ydCBmdW5jdGlvbiByZWZyZXNoQ2hpbGRyZW4oY2hpbGQ6IEJvdW5kTm9kZSB8IG51bGwsIGVuZD86IE5vZGUpIHtcbiAgd2hpbGUgKGNoaWxkICYmIGNoaWxkICE9PSBlbmQpIHtcbiAgICAvLyBUaGUgc3RydWN0dXJhbCBlZmZlY3QgcmVmcmVzaGVzIGl0cyBvd24gcmFuZ2UuIFZpc2l0aW5nIGl0IGhlcmUgdG9vXG4gICAgLy8gd291bGQgcnVuIGJpbmRpbmdzIHdpdGggc3RhbGUgbG9vcCB2YXJpYWJsZXMgYmVmb3JlIHJlY29uY2lsaWF0aW9uLlxuICAgIGNvbnN0IG5leHQgPSBuZXh0U2libGluZyhjaGlsZC4ka2FzcGVyRW5kID8/IGNoaWxkKTtcbiAgICByZWZyZXNoTm9kZShjaGlsZCk7XG4gICAgY2hpbGQgPSBuZXh0O1xuICB9XG59XG5cbmV4cG9ydCBmdW5jdGlvbiBkZXN0cm95SW5zdGFuY2Uobm9kZTogQm91bmROb2RlKSB7XG4gIGNvbnN0IGluc3RhbmNlID0gbm9kZS4ka2FzcGVySW5zdGFuY2U7XG4gIGlmICghaW5zdGFuY2UpIHJldHVybjtcbiAgZGVsZXRlIG5vZGUuJGthc3Blckluc3RhbmNlO1xuICBpbnN0YW5jZS4kcmVuZGVyID0gdW5kZWZpbmVkO1xuICB0cnkge1xuICAgIHJ1blRhc2soaW5zdGFuY2UsIFwib25EZXN0cm95XCIpO1xuICB9IGZpbmFsbHkge1xuICAgIGFib3J0T3duZXIoaW5zdGFuY2UuJGFib3J0Q29udHJvbGxlcik7XG4gIH1cbn1cblxuLy8gTmFtZWQgZm9ybSBjb250cm9scyBjYW4gc2hhZG93IG1ldGhvZHMgb24gdGhlaXIgcGFyZW50LlxuZXhwb3J0IGZ1bmN0aW9uIGRldGFjaChub2RlOiBOb2RlLCBleHBlY3RlZD86IE5vZGUpIHtcbiAgY29uc3QgcGFyZW50ID0gcGFyZW50Tm9kZShub2RlKTtcbiAgaWYgKHBhcmVudCAmJiAoZXhwZWN0ZWQgPT09IHVuZGVmaW5lZCB8fCBwYXJlbnQgPT09IGV4cGVjdGVkKSkgTm9kZS5wcm90b3R5cGUucmVtb3ZlQ2hpbGQuY2FsbChwYXJlbnQsIG5vZGUpO1xufVxuXG5leHBvcnQgZnVuY3Rpb24gcmVtb3ZlTm9kZShub2RlOiBOb2RlKSB7XG4gIGRlc3Ryb3lOb2RlKG5vZGUpO1xuICBkZXRhY2gobm9kZSk7XG59XG5cbmV4cG9ydCBmdW5jdGlvbiBkZXN0cm95Tm9kZShub2RlOiBCb3VuZE5vZGUpIHtcbiAgY29uc3QgZWZmZWN0cyA9IG5vZGUuJGthc3BlckVmZmVjdHM7XG4gIGlmIChlZmZlY3RzID09PSBudWxsKSByZXR1cm47XG4gIG5vZGUuJGthc3BlckVmZmVjdHMgPSBudWxsO1xuICAvLyBIb29rcyBtYXkgcmVtb3ZlIHRoZWlyIG93biBob3N0IG9yIHNpYmxpbmdzIGZyb20gYSBsaXZlIE5vZGVMaXN0LlxuICBjb25zdCBjaGlsZHJlbiA9IGZpcnN0Q2hpbGQobm9kZSkgJiYgQXJyYXkuZnJvbShjaGlsZE5vZGVzKG5vZGUpKTtcbiAgZGVzdHJveUluc3RhbmNlKG5vZGUpO1xuICBpZiAoZWZmZWN0cykgZm9yIChjb25zdCBzdG9wIG9mIGVmZmVjdHMpIHN0b3AoKTtcbiAgaWYgKG5vZGUuJGthc3BlclJlZnJlc2gpIGRlbGV0ZSBub2RlLiRrYXNwZXJSZWZyZXNoO1xuICBpZiAobm9kZS4ka2FzcGVyRW5kKSBkZWxldGUgbm9kZS4ka2FzcGVyRW5kO1xuICAvLyBWOCBjYW4gcmV0YWluIGEgZm9yRWFjaCByZWNlaXZlciBpbiB0aGUgc3RhY2sgb2YgYW4gYWJvcnQgcmVhc29uLlxuICBpZiAoY2hpbGRyZW4pIGZvciAoY29uc3QgY2hpbGQgb2YgY2hpbGRyZW4pIGRlc3Ryb3lOb2RlKGNoaWxkKTtcbn1cblxuLy8gS2VlcCBEb2N1bWVudEZyYWdtZW50IGFuZCBTaGFkb3dSb290IG1ldGhvZHMgb24gdGhlaXIgb3duIHJlY2VpdmVyLlxuZXhwb3J0IGZ1bmN0aW9uIHBhcmVudE1ldGhvZHMobm9kZTogTm9kZSkge1xuICByZXR1cm4gKFwidGFnTmFtZVwiIGluIG5vZGUgPyBFbGVtZW50LnByb3RvdHlwZSA6IG5vZGUpIGFzIFBhcmVudE5vZGUgJiB7XG4gICAgbW92ZUJlZm9yZT8oY2hpbGQ6IE5vZGUsIGJlZm9yZTogTm9kZSB8IG51bGwpOiB2b2lkO1xuICB9O1xufVxuXG5leHBvcnQgZnVuY3Rpb24gcmVwbGFjZUNoaWxkcmVuKGNvbnRhaW5lcjogRWxlbWVudCwgLi4ubm9kZXM6IE5vZGVbXSkge1xuICBwYXJlbnRNZXRob2RzKGNvbnRhaW5lcikucmVwbGFjZUNoaWxkcmVuLmFwcGx5KGNvbnRhaW5lciwgbm9kZXMpO1xufVxuIiwiaW1wb3J0IHsgQ29tcG9uZW50LCBDb21wb25lbnRDbGFzcyB9IGZyb20gXCIuL2NvbXBvbmVudFwiO1xuaW1wb3J0IHsgaGFuZGxlRXJyb3IgfSBmcm9tIFwiLi9lcnJvci1oYW5kbGVyXCI7XG5pbXBvcnQgKiBhcyBLRXJyb3JDb2RlIGZyb20gXCIuL3R5cGVzL2NvZGVzXCI7XG5pbXBvcnQgeyBLYXNwZXJFcnJvciB9IGZyb20gXCIuL3R5cGVzL2Vycm9yXCI7XG5pbXBvcnQgdHlwZSB7IEtOb2RlLCBFbGVtZW50LCBBdHRyaWJ1dGUgfSBmcm9tIFwiLi90eXBlcy9ub2Rlc1wiO1xuXG50eXBlIEd1YXJkID0gKCkgPT4gUHJvbWlzZTxib29sZWFuPjtcblxuZXhwb3J0IGludGVyZmFjZSBSb3V0ZUNvbmZpZyB7XG4gIHBhdGg6IHN0cmluZztcbiAgY29tcG9uZW50OiBDb21wb25lbnRDbGFzcztcbiAgZ3VhcmQ/OiBHdWFyZDtcbiAgcGFyZW50R3VhcmRzPzogcmVhZG9ubHkgR3VhcmRbXTtcbn1cblxuZXhwb3J0IGZ1bmN0aW9uIHRlbXBsYXRlUm91dGVzKGNoaWxkcmVuOiBLTm9kZVtdLCByZXNvbHZlOiAoc291cmNlOiBzdHJpbmcpID0+IGFueSwgcGFyZW50czogR3VhcmRbXSA9IFtdKTogUm91dGVDb25maWdbXSB7XG4gIGNvbnN0IHJvdXRlczogUm91dGVDb25maWdbXSA9IFtdO1xuICBjb25zdCBndWFyZEZvciA9IChhdHRyOiBBdHRyaWJ1dGUpOiBHdWFyZCA9PiB7XG4gICAgY29uc3QgZ3VhcmQgPSByZXNvbHZlKGF0dHIudmFsdWUpO1xuICAgIGlmICh0eXBlb2YgZ3VhcmQgIT09IFwiZnVuY3Rpb25cIikge1xuICAgICAgdGhyb3cgbmV3IEthc3BlckVycm9yKEtFcnJvckNvZGUuUlVOVElNRV9FUlJPUiwgeyBtZXNzYWdlOiBgRXhwZWN0ZWQgYSBmdW5jdGlvbiBmb3IgJHthdHRyLm5hbWV9PVwiJHthdHRyLnZhbHVlfVwiYCB9KTtcbiAgICB9XG4gICAgcmV0dXJuIGd1YXJkO1xuICB9O1xuICBmb3IgKGNvbnN0IGNoaWxkIG9mIGNoaWxkcmVuKSB7XG4gICAgaWYgKGNoaWxkLnR5cGUgIT09IFwiZWxlbWVudFwiKSBjb250aW51ZTtcbiAgICBjb25zdCBub2RlID0gY2hpbGQgYXMgRWxlbWVudDtcbiAgICBjb25zdCBhdHRyID0gKG5hbWU6IHN0cmluZykgPT4gKG5vZGUuYXR0cmlidXRlcyBhcyBBdHRyaWJ1dGVbXSkuZmluZChhID0+IGEubmFtZSA9PT0gbmFtZSk7XG4gICAgaWYgKG5vZGUubmFtZSA9PT0gXCJndWFyZFwiKSB7XG4gICAgICBjb25zdCBjaGVjayA9IGF0dHIoXCJAY2hlY2tcIik7XG4gICAgICBpZiAoIWNoZWNrKSB0aHJvdyBuZXcgS2FzcGVyRXJyb3IoS0Vycm9yQ29kZS5NSVNTSU5HX1JFUVVJUkVEX0FUVFIsIHsgbWVzc2FnZTogXCI8Z3VhcmQ+IHJlcXVpcmVzIEBjaGVjayBhdHRyaWJ1dGUuXCIgfSk7XG4gICAgICByb3V0ZXMucHVzaCguLi50ZW1wbGF0ZVJvdXRlcyhub2RlLmNoaWxkcmVuLCByZXNvbHZlLCBbLi4ucGFyZW50cywgZ3VhcmRGb3IoY2hlY2spXSkpO1xuICAgIH0gZWxzZSBpZiAobm9kZS5uYW1lID09PSBcInJvdXRlXCIpIHtcbiAgICAgIGNvbnN0IHBhdGggPSBhdHRyKFwiQHBhdGhcIiksIGNvbXBvbmVudCA9IGF0dHIoXCJAY29tcG9uZW50XCIpLCBndWFyZCA9IGF0dHIoXCJAZ3VhcmRcIik7XG4gICAgICBpZiAoIXBhdGggfHwgIWNvbXBvbmVudCkgdGhyb3cgbmV3IEthc3BlckVycm9yKEtFcnJvckNvZGUuTUlTU0lOR19SRVFVSVJFRF9BVFRSLCB7IG1lc3NhZ2U6IFwiPHJvdXRlPiByZXF1aXJlcyBAcGF0aCBhbmQgQGNvbXBvbmVudCBhdHRyaWJ1dGVzLlwiIH0pO1xuICAgICAgcm91dGVzLnB1c2goe1xuICAgICAgICBwYXRoOiBwYXRoLnZhbHVlLCBjb21wb25lbnQ6IHJlc29sdmUoY29tcG9uZW50LnZhbHVlKSxcbiAgICAgICAgcGFyZW50R3VhcmRzOiBndWFyZCA/IHBhcmVudHMgOiBwYXJlbnRzLnNsaWNlKDAsIC0xKSxcbiAgICAgICAgZ3VhcmQ6IGd1YXJkID8gZ3VhcmRGb3IoZ3VhcmQpIDogcGFyZW50c1twYXJlbnRzLmxlbmd0aCAtIDFdLFxuICAgICAgfSk7XG4gICAgfVxuICB9XG4gIHJldHVybiByb3V0ZXM7XG59XG5cbmV4cG9ydCBmdW5jdGlvbiBuYXZpZ2F0ZShwYXRoOiBzdHJpbmcpOiB2b2lkIHtcbiAgaGlzdG9yeS5wdXNoU3RhdGUobnVsbCwgXCJcIiwgcGF0aCk7XG4gIHdpbmRvdy5kaXNwYXRjaEV2ZW50KG5ldyBQb3BTdGF0ZUV2ZW50KFwicG9wc3RhdGVcIikpO1xufVxuXG5mdW5jdGlvbiBzZWdtZW50cyhwYXRoOiBzdHJpbmcpIHtcbiAgcmV0dXJuIHBhdGguc3BsaXQoXCIvXCIpLmZpbHRlcihCb29sZWFuKTtcbn1cblxuZXhwb3J0IGZ1bmN0aW9uIG1hdGNoUGF0aChwYXR0ZXJuOiBzdHJpbmcsIHBhdGhuYW1lOiBzdHJpbmcpOiBSZWNvcmQ8c3RyaW5nLCBzdHJpbmc+IHwgbnVsbCB7XG4gIGlmIChwYXR0ZXJuID09PSBcIipcIikgcmV0dXJuIHt9O1xuICBjb25zdCBwYXR0ZXJuUGFydHMgPSBzZWdtZW50cyhwYXR0ZXJuKTtcbiAgY29uc3QgcGF0aFBhcnRzID0gc2VnbWVudHMocGF0aG5hbWUpO1xuICBpZiAocGF0dGVyblBhcnRzLmxlbmd0aCAhPT0gcGF0aFBhcnRzLmxlbmd0aCkgcmV0dXJuIG51bGw7XG4gIGNvbnN0IHBhcmFtczogUmVjb3JkPHN0cmluZywgc3RyaW5nPiA9IHt9O1xuICBmb3IgKGxldCBpID0gMDsgaSA8IHBhdHRlcm5QYXJ0cy5sZW5ndGg7IGkrKykge1xuICAgIGNvbnN0IHBhcnQgPSBwYXR0ZXJuUGFydHNbaV07XG4gICAgaWYgKHBhcnRbMF0gPT09IFwiOlwiKSBwYXJhbXNbcGFydC5zbGljZSgxKV0gPSBwYXRoUGFydHNbaV07XG4gICAgZWxzZSBpZiAocGFydCAhPT0gcGF0aFBhcnRzW2ldKSByZXR1cm4gbnVsbDtcbiAgfVxuICByZXR1cm4gcGFyYW1zO1xufVxuXG4vLyBTdGFsbGVkIGd1YXJkcyBtYXkgb3V0bGl2ZSB0aGUgcm91dGVyLiBPbmx5IHRoaXMgZGV0YWNoZWQgdmlzaXQgc2hvdWxkXG4vLyByZW1haW4gcmVhY2hhYmxlIGZyb20gYSBndWFyZCdzIHByb21pc2UgYWZ0ZXIgY2FuY2VsbGF0aW9uLlxuY2xhc3MgVmlzaXQge1xuICBwcml2YXRlIHJvdXRlPzogUm91dGVDb25maWc7XG4gIHByaXZhdGUgcGFyZW50cz86IHJlYWRvbmx5IEd1YXJkW107XG5cbiAgY29uc3RydWN0b3IocHJpdmF0ZSByb3V0ZXI6IFJvdXRlciwgcHJpdmF0ZSByb3V0ZXM6IFJvdXRlQ29uZmlnW10pIHt9XG5cbiAgY2FuY2VsKCkge1xuICAgIHRoaXMucm91dGVyID0gdGhpcy5yb3V0ZXMgPSB0aGlzLnJvdXRlID0gdGhpcy5wYXJlbnRzID0gdW5kZWZpbmVkO1xuICB9XG5cbiAgYXN5bmMgZm9sbG93KCkge1xuICAgIGNvbnN0IGN1cnJlbnQgPSAoKSA9PiAhIXRoaXMucm91dGVyICYmICF0aGlzLnJvdXRlci4kYWJvcnRDb250cm9sbGVyLnNpZ25hbC5hYm9ydGVkO1xuICAgIHRyeSB7XG4gICAgICBjb25zdCBwYXRobmFtZSA9IHdpbmRvdy5sb2NhdGlvbi5wYXRobmFtZTtcbiAgICAgIGxldCBwYXJhbXM6IFJlY29yZDxzdHJpbmcsIHN0cmluZz47XG4gICAgICB0aGlzLnJvdXRlID0gdGhpcy5yb3V0ZXMuZmluZChyb3V0ZSA9PiAocGFyYW1zID0gbWF0Y2hQYXRoKHJvdXRlLnBhdGgsIHBhdGhuYW1lKSkpO1xuICAgICAgaWYgKCF0aGlzLnJvdXRlIHx8ICFjdXJyZW50KCkpIHJldHVybjtcbiAgICAgIHRoaXMucGFyZW50cyA9IHRoaXMucm91dGUucGFyZW50R3VhcmRzO1xuICAgICAgaWYgKCFjdXJyZW50KCkpIHJldHVybjtcbiAgICAgIGZvciAobGV0IGkgPSAwOyBpIDwgKHRoaXMucGFyZW50cz8ubGVuZ3RoID8/IDApOyBpKyspIHtcbiAgICAgICAgLy8gS2VlcCB0aGUgZ3VhcmQgaXRzZWxmIG91dCBvZiB0aGUgc3VzcGVuZGVkIGZyYW1lLCB0b28uXG4gICAgICAgIGlmICghYXdhaXQgUmVmbGVjdC5hcHBseSh0aGlzLnBhcmVudHNbaV0sIHVuZGVmaW5lZCwgW10pIHx8ICFjdXJyZW50KCkpIHJldHVybjtcbiAgICAgIH1cbiAgICAgIGlmICh0aGlzLnJvdXRlPy5ndWFyZCAmJiAhYXdhaXQgdGhpcy5yb3V0ZS5ndWFyZCgpKSByZXR1cm47XG4gICAgICBpZiAoY3VycmVudCgpICYmIHRoaXMucm91dGVyLnJlZikge1xuICAgICAgICB0aGlzLnJvdXRlci50cmFuc3BpbGVyPy5tb3VudENvbXBvbmVudCh0aGlzLnJvdXRlLmNvbXBvbmVudCwgdGhpcy5yb3V0ZXIucmVmIGFzIEhUTUxFbGVtZW50LCBwYXJhbXMsIGN1cnJlbnQpO1xuICAgICAgfVxuICAgIH0gY2F0Y2ggKGVycm9yKSB7XG4gICAgICBpZiAoY3VycmVudCgpKSBoYW5kbGVFcnJvcihlcnJvciwgXCJyZW5kZXJcIiwgdGhpcy5yb3V0ZXIpO1xuICAgIH0gZmluYWxseSB7IHRoaXMuY2FuY2VsKCk7IH1cbiAgfVxufVxuXG5leHBvcnQgY2xhc3MgUm91dGVyIGV4dGVuZHMgQ29tcG9uZW50IHtcbiAgcHJpdmF0ZSBuYXZpZ2F0aW9uPzogVmlzaXQ7XG4gIHByaXZhdGUgcm91dGVzOiBSb3V0ZUNvbmZpZ1tdID0gW107XG5cbiAgc2V0Um91dGVzKHJvdXRlczogUm91dGVDb25maWdbXSk6IHZvaWQge1xuICAgIHRoaXMucm91dGVzID0gcm91dGVzO1xuICB9XG5cbiAgb25Nb3VudCgpOiB2b2lkIHtcbiAgICBjb25zdCB7IHNpZ25hbCB9ID0gdGhpcy4kYWJvcnRDb250cm9sbGVyO1xuICAgIGlmIChzaWduYWwuYWJvcnRlZCkgcmV0dXJuO1xuICAgIGNvbnN0IGNhbmNlbCA9ICgpID0+IHRoaXMubmF2aWdhdGlvbj8uY2FuY2VsKCk7XG4gICAgY29uc3QgZ28gPSAoKSA9PiB7XG4gICAgICBjYW5jZWwoKTtcbiAgICAgIC8vIENsYWltIHRoZSB2aXNpdCBiZWZvcmUgYW55IHJvdXRlIGdldHRlciBjYW4gcmVkaXJlY3QuXG4gICAgICB0aGlzLm5hdmlnYXRpb24gPSBuZXcgVmlzaXQodGhpcywgdGhpcy5yb3V0ZXMpO1xuICAgICAgdm9pZCB0aGlzLm5hdmlnYXRpb24uZm9sbG93KCk7XG4gICAgfTtcbiAgICB3aW5kb3cuYWRkRXZlbnRMaXN0ZW5lcihcInBvcHN0YXRlXCIsIGdvLCB7IHNpZ25hbDogc2lnbmFsIH0pO1xuICAgIHNpZ25hbC5hZGRFdmVudExpc3RlbmVyKFwiYWJvcnRcIiwgY2FuY2VsLCB7IG9uY2U6IHRydWUgfSk7XG4gICAgZ28oKTtcbiAgfVxuXG4gIG9uRGVzdHJveSgpIHtcbiAgICB0aGlzLm5hdmlnYXRpb24/LmNhbmNlbCgpO1xuICB9XG59XG4iLCJpbXBvcnQgeyB0cmFja0VmZmVjdCB9IGZyb20gXCIuL2RvbS1saWZlY3ljbGVcIjtcblxuLy8gTGl0ZXJhbCBrZXkgbWF0Y2hpbmcgYWxyZWFkeSBjb3ZlcnMgYWxpYXNlcyBzdWNoIGFzIFVwIGFuZCBFc2MuXG5jb25zdCBLRVlfTUFQOiBSZWNvcmQ8c3RyaW5nLCBzdHJpbmdbXT4gPSB7XG4gIGVzYzogW1wiRXNjYXBlXCJdLCBlc2NhcGU6IFtcIkVzY1wiXSwgc3BhY2U6IFtcIiBcIiwgXCJTcGFjZWJhclwiXSxcbiAgdXA6IFtcIkFycm93VXBcIl0sIGRvd246IFtcIkFycm93RG93blwiXSwgbGVmdDogW1wiQXJyb3dMZWZ0XCJdLCByaWdodDogW1wiQXJyb3dSaWdodFwiXSxcbiAgZGVsOiBbXCJEZWxldGVcIl0sIGRlbGV0ZTogW1wiRGVsXCJdLCBpbnM6IFtcIkluc2VydFwiXSxcbiAgZG90OiBbXCIuXCJdLCBjb21tYTogW1wiLFwiXSwgc2xhc2g6IFtcIi9cIl0sIGJhY2tzbGFzaDogW1wiXFxcXFwiXSxcbiAgcGx1czogW1wiK1wiXSwgbWludXM6IFtcIi1cIl0sIGVxdWFsOiBbXCI9XCJdLFxufTtcblxuY29uc3QgY29udHJvbHMgPSBbXCJwcmV2ZW50XCIsIFwic3RvcFwiLCBcIm9uY2VcIiwgXCJwYXNzaXZlXCIsIFwiY2FwdHVyZVwiLCBcImN0cmxcIiwgXCJzaGlmdFwiLCBcImFsdFwiLCBcIm1ldGFcIl07XG5cbmV4cG9ydCBmdW5jdGlvbiBiaW5kRXZlbnQoXG4gIGVsZW1lbnQ6IE5vZGUsXG4gIGRpcmVjdGl2ZTogc3RyaW5nLFxuICBzaWduYWw6IEFib3J0U2lnbmFsIHwgdW5kZWZpbmVkLFxuICBkaXNwYXRjaDogKGV2ZW50OiBFdmVudCkgPT4gdm9pZFxuKSB7XG4gIGNvbnN0IFtuYW1lLCAuLi5mbGFnc10gPSBkaXJlY3RpdmUuc2xpY2UoNCkuc3BsaXQoXCIuXCIpO1xuICBjb25zdCBtb2RpZmllcnMgPSBmbGFncy5tYXAobSA9PiBtLnRvTG93ZXJDYXNlKCkpO1xuICBjb25zdCBjYXB0dXJlID0gbW9kaWZpZXJzLmluY2x1ZGVzKFwiY2FwdHVyZVwiKTtcbiAgY29uc3Qga2V5cyA9IG1vZGlmaWVycy5maWx0ZXIobSA9PiAhY29udHJvbHMuaW5jbHVkZXMobSkpO1xuICBjb25zdCByZW1vdmUgPSAoKSA9PiBOb2RlLnByb3RvdHlwZS5yZW1vdmVFdmVudExpc3RlbmVyLmNhbGwoZWxlbWVudCwgbmFtZSwgbGlzdGVuZXIsIGNhcHR1cmUpO1xuXG4gIGZ1bmN0aW9uIGxpc3RlbmVyKGV2ZW50OiBFdmVudCAmIFBhcnRpYWw8S2V5Ym9hcmRFdmVudD4pIHtcbiAgICBpZiAoa2V5cy5sZW5ndGggJiYgIWtleXMuc29tZShrZXkgPT5cbiAgICAgIGtleSA9PT0gZXZlbnQua2V5Py50b0xvd2VyQ2FzZSgpIHx8IEtFWV9NQVBba2V5XT8uaW5jbHVkZXM/LihldmVudC5rZXkpXG4gICAgKSkgcmV0dXJuO1xuICAgIGlmIChtb2RpZmllcnMuaW5jbHVkZXMoXCJjdHJsXCIpICYmICFldmVudC5jdHJsS2V5KSByZXR1cm47XG4gICAgaWYgKG1vZGlmaWVycy5pbmNsdWRlcyhcInNoaWZ0XCIpICYmICFldmVudC5zaGlmdEtleSkgcmV0dXJuO1xuICAgIGlmIChtb2RpZmllcnMuaW5jbHVkZXMoXCJhbHRcIikgJiYgIWV2ZW50LmFsdEtleSkgcmV0dXJuO1xuICAgIGlmIChtb2RpZmllcnMuaW5jbHVkZXMoXCJtZXRhXCIpICYmICFldmVudC5tZXRhS2V5KSByZXR1cm47XG5cbiAgICAvLyBOYXRpdmUgb25jZSB3b3VsZCBjb25zdW1lIHRoZSBsaXN0ZW5lciBvbiB0aGUgZmlyc3QgdW5tYXRjaGVkIGtleS5cbiAgICAvLyBSZW1vdmUgYmVmb3JlIGRpc3BhdGNoIHNvIGEgc3luY2hyb25vdXMgbmVzdGVkIGV2ZW50IGNhbm5vdCByZS1lbnRlci5cbiAgICBpZiAobW9kaWZpZXJzLmluY2x1ZGVzKFwib25jZVwiKSkgcmVtb3ZlKCk7XG4gICAgaWYgKG1vZGlmaWVycy5pbmNsdWRlcyhcInByZXZlbnRcIikpIGV2ZW50LnByZXZlbnREZWZhdWx0KCk7XG4gICAgaWYgKG1vZGlmaWVycy5pbmNsdWRlcyhcInN0b3BcIikpIGV2ZW50LnN0b3BQcm9wYWdhdGlvbigpO1xuICAgIGRpc3BhdGNoKGV2ZW50KTtcbiAgfVxuXG4gIGVsZW1lbnQuYWRkRXZlbnRMaXN0ZW5lcihuYW1lLCBsaXN0ZW5lciwge1xuICAgIGNhcHR1cmU6IGNhcHR1cmUsXG4gICAgcGFzc2l2ZTogbW9kaWZpZXJzLmluY2x1ZGVzKFwicGFzc2l2ZVwiKSxcbiAgICBzaWduYWw6IHNpZ25hbCxcbiAgfSk7XG4gIHRyYWNrRWZmZWN0KGVsZW1lbnQsIHJlbW92ZSk7XG59XG4iLCJpbXBvcnQgdHlwZSB7IENvbXBvbmVudCB9IGZyb20gXCIuL2NvbXBvbmVudFwiO1xuaW1wb3J0IHsgcnVuVGFzaywgaGFuZGxlRXJyb3IgfSBmcm9tIFwiLi9lcnJvci1oYW5kbGVyXCI7XG5cbnR5cGUgVGFzayA9ICgpID0+IHZvaWQ7XG5cbnR5cGUgVGFza3MgPSBNYXA8b2JqZWN0LCBUYXNrIHwgbnVsbD47XG5jb25zdCBxdWV1ZSA9IG5ldyBNYXA8Q29tcG9uZW50LCBUYXNrcz4oKTtcbmNvbnN0IG5leHRUaWNrQ2FsbGJhY2tzOiBUYXNrW10gPSBbXTtcbmV4cG9ydCBsZXQgdXBkYXRpbmc6IENvbXBvbmVudCB8IHVuZGVmaW5lZDtcbmxldCBjdXJyZW50VGFza3M6IFRhc2tzIHwgdW5kZWZpbmVkO1xubGV0IGNvbW1pdHM6IE1hcDxvYmplY3QsIFRhc2s+IHwgdW5kZWZpbmVkO1xubGV0IGlzU2NoZWR1bGVkID0gZmFsc2U7XG5leHBvcnQgbGV0IHN5bmNNb3VudDogb2JqZWN0IHwgbnVsbCA9IG51bGw7XG5cbmZ1bmN0aW9uIGZsdXNoKCkge1xuICAvLyBEZWxldGUgZWFjaCBidWNrZXQgYmVmb3JlIHJ1bm5pbmcgaXQuIEEgaG9vayBtYXkgZW5xdWV1ZSBhbm90aGVyIHVwZGF0ZVxuICAvLyBmb3IgdGhpcyBjb21wb25lbnQsIHdoaWNoIG11c3QgZmluaXNoIGJlZm9yZSBuZXh0VGljayByZXNvbHZlcy5cbiAgY29uc3QgcGFzc2VzID0gbmV3IE1hcDxDb21wb25lbnQsIG51bWJlcj4oKTtcbiAgZm9yIChjb25zdCBbaW5zdGFuY2UsIHRhc2tzXSBvZiBxdWV1ZSkge1xuICAgIHF1ZXVlLmRlbGV0ZShpbnN0YW5jZSk7XG4gICAgY29uc3QgY291bnQgPSAocGFzc2VzLmdldChpbnN0YW5jZSkgPz8gMCkgKyAxO1xuICAgIHBhc3Nlcy5zZXQoaW5zdGFuY2UsIGNvdW50KTtcbiAgICBpZiAoY291bnQgPiAxMDApIHtcbiAgICAgIGlmIChjb3VudCA9PT0gMTAxKSBoYW5kbGVFcnJvcihuZXcgRXJyb3IoXCJSZWN1cnNpdmUgY29tcG9uZW50IHVwZGF0ZSBsaW1pdCBleGNlZWRlZFwiKSwgXCJyZW5kZXJcIiwgaW5zdGFuY2UpO1xuICAgICAgY29udGludWU7XG4gICAgfVxuICAgIHRyeSB7XG4gICAgICBpZiAoaW5zdGFuY2UuJGFib3J0Q29udHJvbGxlcj8uc2lnbmFsLmFib3J0ZWQpIGNvbnRpbnVlO1xuICAgICAgdXBkYXRpbmcgPSBpbnN0YW5jZTtcbiAgICAgIGN1cnJlbnRUYXNrcyA9IHRhc2tzO1xuICAgICAgcnVuVGFzayhpbnN0YW5jZSwgXCJvbkNoYW5nZXNcIik7XG4gICAgICBmb3IgKGNvbnN0IFtiaW5kaW5nLCB0YXNrXSBvZiB0YXNrcykge1xuICAgICAgICBpZiAoaW5zdGFuY2UuJGFib3J0Q29udHJvbGxlcj8uc2lnbmFsLmFib3J0ZWQpIGJyZWFrO1xuICAgICAgICAvLyBBIG51bGwgZW50cnkgbWFya3MgYSBjb25zdW1lZCBiaW5kaW5nLiBSZXBsYWNpbmcgYW4gZXhpc3RpbmdcbiAgICAgICAgLy8gTWFwIHZhbHVlIGRvZXMgbm90IGNoYW5nZSBpdGVyYXRpb24gb3JkZXIuXG4gICAgICAgIHRhc2tzLnNldChiaW5kaW5nLCBudWxsKTtcbiAgICAgICAgcnVuVGFzayhpbnN0YW5jZSwgdGFzayk7XG4gICAgICB9XG4gICAgICAvLyBBIHByb3BlcnR5IHNldHRlciBjYW4gc2NoZWR1bGUgYW5vdGhlciByZW5kZXIuIFRoZSBjdXJyZW50IHRhc2tcbiAgICAgIC8vIGl0ZXJhdG9yIGlzIGV4aGF1c3RlZCwgc28gc2VuZCBhbnkgbmV3IHdvcmsgdG8gdGhlIG5leHQgcGFzcy5cbiAgICAgIHVwZGF0aW5nID0gdW5kZWZpbmVkO1xuICAgICAgaWYgKGNvbW1pdHMpIHtcbiAgICAgICAgZm9yIChjb25zdCB0YXNrIG9mIGNvbW1pdHMudmFsdWVzKCkpIHtcbiAgICAgICAgICBpZiAoaW5zdGFuY2UuJGFib3J0Q29udHJvbGxlcj8uc2lnbmFsLmFib3J0ZWQpIGJyZWFrO1xuICAgICAgICAgIHJ1blRhc2soaW5zdGFuY2UsIHRhc2spO1xuICAgICAgICB9XG4gICAgICB9XG4gICAgICBpZiAoIWluc3RhbmNlLiRhYm9ydENvbnRyb2xsZXI/LnNpZ25hbC5hYm9ydGVkKSBydW5UYXNrKGluc3RhbmNlLCBcIm9uUmVuZGVyXCIpO1xuICAgIH0gY2F0Y2ggKGVycm9yKSB7XG4gICAgICAvLyBFdmVuIGEgdGhyb3dpbmcgbGlmZWN5Y2xlIHByb3BlcnR5IG11c3Qgbm90IHN0cmFuZCB0aGUgcmVzdCBvZiB0aGUgcXVldWUuXG4gICAgICBoYW5kbGVFcnJvcihlcnJvciwgXCJyZW5kZXJcIiwgaW5zdGFuY2UpO1xuICAgIH0gZmluYWxseSB7XG4gICAgICBjb21taXRzID0gdW5kZWZpbmVkO1xuICAgICAgdXBkYXRpbmcgPSB1bmRlZmluZWQ7XG4gICAgICBjdXJyZW50VGFza3MgPSB1bmRlZmluZWQ7XG4gICAgfVxuICB9XG4gIGlzU2NoZWR1bGVkID0gZmFsc2U7XG5cbiAgZm9yIChjb25zdCBjYiBvZiBuZXh0VGlja0NhbGxiYWNrcy5zcGxpY2UoMCkpIHJ1blRhc2sodW5kZWZpbmVkLCBjYik7XG59XG5cbmZ1bmN0aW9uIHNjaGVkdWxlKCkge1xuICBpZiAoaXNTY2hlZHVsZWQpIHJldHVybjtcbiAgaXNTY2hlZHVsZWQgPSB0cnVlO1xuICBxdWV1ZU1pY3JvdGFzayhmbHVzaCk7XG59XG5cbmV4cG9ydCBmdW5jdGlvbiBxdWV1ZVVwZGF0ZShpbnN0YW5jZTogQ29tcG9uZW50LCB0YXNrOiBUYXNrLCBiaW5kaW5nPzogb2JqZWN0KSB7XG4gIC8vIERpcmVjdCB2aXNpdG9yIGNhbGxzIG1heSBoYXZlIG5vIGNvbXBvbmVudCB0byBzY2hlZHVsZS5cbiAgaWYgKHN5bmNNb3VudCB8fCAhaW5zdGFuY2UpIHtcbiAgICB0YXNrKCk7XG4gICAgLy8gRHVyaW5nIHN5bmMgbW91bnQsIHdlIGRvbid0IGNhbGwgb25DaGFuZ2VzIG9yIG9uUmVuZGVyIGhlcmUuXG4gICAgLy8gb25SZW5kZXIgaXMgY2FsbGVkIG1hbnVhbGx5IGF0IHRoZSBlbmQgb2YgdHJhbnNwaWxlL2Jvb3RzdHJhcC5cbiAgICByZXR1cm47XG4gIH1cblxuICAvLyBOZXcgYmluZGluZ3MgY3JlYXRlZCBieSBhIHN0cnVjdHVyYWwgZGlyZWN0aXZlIGJlbG9uZyB0byBpdHMgcmVuZGVyLlxuICBpZiAoYmluZGluZyAmJiB1cGRhdGluZyA9PT0gaW5zdGFuY2UgJiYgY3VycmVudFRhc2tzLmdldChiaW5kaW5nKSAhPT0gbnVsbCkge1xuICAgIGN1cnJlbnRUYXNrcy5zZXQoYmluZGluZywgdGFzayk7XG4gICAgcmV0dXJuO1xuICB9XG4gIGxldCBwZW5kaW5nID0gcXVldWUuZ2V0KGluc3RhbmNlKTtcbiAgaWYgKCFwZW5kaW5nKSBxdWV1ZS5zZXQoaW5zdGFuY2UsIHBlbmRpbmcgPSBuZXcgTWFwKCkpO1xuICBwZW5kaW5nLnNldChiaW5kaW5nID8/IHt9LCB0YXNrKTtcblxuICBzY2hlZHVsZSgpO1xufVxuXG4vLyBET00gd3JpdGVzIHRoYXQgZGVwZW5kIG9uIHRoZSBmaW5hbCBjaGlsZCBsaXN0IChzdWNoIGFzIHNlbGVjdGlvbilcbi8vIG11c3QgZmluaXNoIGJlZm9yZSBvblJlbmRlciwgZXZlbiB3aGVuIG9wdGlvbiB1cGRhdGVzIGVucXVldWUgbW9yZSB3b3JrLlxuZXhwb3J0IGZ1bmN0aW9uIHF1ZXVlQ29tbWl0KGluc3RhbmNlOiBDb21wb25lbnQsIGtleTogb2JqZWN0LCB0YXNrOiBUYXNrKSB7XG4gIGlmIChzeW5jTW91bnQpIHRhc2soKTtcbiAgZWxzZSBpZiAodXBkYXRpbmcgPT09IGluc3RhbmNlKSAoY29tbWl0cyA/Pz0gbmV3IE1hcCgpKS5zZXQoa2V5LCB0YXNrKTtcbiAgZWxzZSBxdWV1ZVVwZGF0ZShpbnN0YW5jZSwgKCkgPT4gcXVldWVDb21taXQoaW5zdGFuY2UsIGtleSwgdGFzayksIGtleSk7XG59XG5cbmV4cG9ydCBmdW5jdGlvbiBpc1BlbmRpbmcoaW5zdGFuY2U6IENvbXBvbmVudCwgYmluZGluZzogb2JqZWN0KSB7XG4gIC8vIENvbnN1bHQgdGhlIGFjdHVhbCBxdWV1ZXMgc28gZHJvcHBlZCB3b3JrIGNhbm5vdCBibG9jayBmdXR1cmUgcmVuZGVycy5cbiAgcmV0dXJuICEhKGN1cnJlbnRUYXNrcz8uZ2V0KGJpbmRpbmcpIHx8IHF1ZXVlLmdldChpbnN0YW5jZSk/LmhhcyhiaW5kaW5nKSk7XG59XG5cbi8vIE5lc3RlZCBjb21wb25lbnRzIHNoYXJlIHRoZSBpbml0aWFsIHN5bmNocm9ub3VzIHJlbmRlci4gQSBudWxsIG1vdW50XG4vLyByZXN0b3JlcyBub3JtYWwgc2NoZWR1bGluZyBmb3IgZWZmZWN0cyBjcmVhdGVkIG91dHNpZGUgdGhhdCByZW5kZXIuXG5leHBvcnQgZnVuY3Rpb24gaW5Nb3VudChmbjogKCkgPT4gdm9pZCwgbW91bnQ6IG9iamVjdCB8IG51bGwgPSB7fSkge1xuICBjb25zdCBwcmV2ID0gc3luY01vdW50O1xuICBzeW5jTW91bnQgPSBtb3VudDtcbiAgdHJ5IHsgZm4oKTsgfSBmaW5hbGx5IHsgc3luY01vdW50ID0gcHJldjsgfVxufVxuXG4vKipcbiAqIFJldHVybnMgYSBwcm9taXNlIHRoYXQgcmVzb2x2ZXMgYWZ0ZXIgdGhlIG5leHQgZnJhbWV3b3JrIHVwZGF0ZSBjeWNsZS5cbiAqL1xuZXhwb3J0IGZ1bmN0aW9uIG5leHRUaWNrKCk6IFByb21pc2U8dm9pZD47XG5leHBvcnQgZnVuY3Rpb24gbmV4dFRpY2soY2I6IFRhc2spOiB2b2lkO1xuZXhwb3J0IGZ1bmN0aW9uIG5leHRUaWNrKGNiPzogVGFzayk6IFByb21pc2U8dm9pZD4gfCB2b2lkIHtcbiAgaWYgKCFjYikgcmV0dXJuIG5ldyBQcm9taXNlPHZvaWQ+KHJlc29sdmUgPT4gbmV4dFRpY2socmVzb2x2ZSkpO1xuICBuZXh0VGlja0NhbGxiYWNrcy5wdXNoKGNiKTtcbiAgc2NoZWR1bGUoKTtcbn1cbiIsImltcG9ydCB0eXBlIHsgQ29tcG9uZW50IH0gZnJvbSBcIi4vY29tcG9uZW50XCI7XG5pbXBvcnQgeyB0cmFja0VmZmVjdCB9IGZyb20gXCIuL2RvbS1saWZlY3ljbGVcIjtcbmltcG9ydCB7IHN5bmNNb3VudCwgcXVldWVDb21taXQgfSBmcm9tIFwiLi9zY2hlZHVsZXJcIjtcbmltcG9ydCB7IFNpZ25hbCB9IGZyb20gXCIuL3NpZ25hbFwiO1xuXG5jb25zdCB1cGRhdGVzID0gbmV3IFdlYWtNYXA8Tm9kZSwgKCkgPT4gdm9pZD4oKTtcblxuZXhwb3J0IGZ1bmN0aW9uIHN5bmNDb250cm9sKGVsZW1lbnQ6IE5vZGUpIHtcbiAgdXBkYXRlcy5nZXQoZWxlbWVudCk/LigpO1xufVxuXG5leHBvcnQgZnVuY3Rpb24gdmFsdWVDaGFuZ2VkKGVsZW1lbnQ6IEVsZW1lbnQsIG93bmVyOiBDb21wb25lbnQpIHtcbiAgaWYgKGVsZW1lbnQgaW5zdGFuY2VvZiBIVE1MT3B0aW9uRWxlbWVudCkgb3B0aW9uc0NoYW5nZWQoZWxlbWVudCwgb3duZXIpO1xuICBlbHNlIGlmIChlbGVtZW50IGluc3RhbmNlb2YgSFRNTElucHV0RWxlbWVudCkgc3luY0NvbnRyb2woZWxlbWVudCk7XG59XG5cbmV4cG9ydCBmdW5jdGlvbiB3YXRjaENvbnRyb2woZWxlbWVudDogTm9kZSwgc3luYzogKCkgPT4gdm9pZCwgZmFsbGJhY2sgPSBmYWxzZSkge1xuICBpZiAoZmFsbGJhY2sgJiYgdXBkYXRlcy5oYXMoZWxlbWVudCkpIHJldHVybjtcbiAgdXBkYXRlcy5zZXQoZWxlbWVudCwgc3luYyk7XG4gIHRyYWNrRWZmZWN0KGVsZW1lbnQsICgpID0+IHVwZGF0ZXMuZGVsZXRlKGVsZW1lbnQpKTtcbn1cblxuLy8gTWFyayBzZWxlY3QgZGVzY2VuZGFudHMgb25jZS4gVW5yZWxhdGVkIHRleHQgYW5kIHN0cnVjdHVyYWwgdXBkYXRlc1xuLy8gc2hvdWxkIG5vdCB3YWxrIHRoZSBlbnRpcmUgRE9NIGFuY2VzdHJ5IGxvb2tpbmcgZm9yIGEgc2VsZWN0LlxuZXhwb3J0IGNvbnN0IHNlbGVjdGlvbiA9IG5ldyBXZWFrU2V0PE5vZGU+KCk7XG5cbi8vIFJlYXBwbHkgdGhlIG1vZGVsIG9uY2UgdGhlIG9wdGlvbiBsaXN0LCBsYWJlbHMgYW5kIHZhbHVlcyBoYXZlIHNldHRsZWQuXG4vLyBJbml0aWFsIG1vdW50aW5nIGFscmVhZHkgc2V0cyB0aGUgdmFsdWUgYWZ0ZXIgcmVuZGVyaW5nIGNoaWxkcmVuLlxuZXhwb3J0IGZ1bmN0aW9uIG9wdGlvbnNDaGFuZ2VkKHBhcmVudDogTm9kZSwgaW5zdGFuY2U6IENvbXBvbmVudCkge1xuICBpZiAoc3luY01vdW50IHx8ICFzZWxlY3Rpb24uaGFzKHBhcmVudCkgfHwgIWluc3RhbmNlKSByZXR1cm47XG4gIGNvbnN0IHNlbGVjdCA9IEVsZW1lbnQucHJvdG90eXBlLmNsb3Nlc3QuY2FsbChwYXJlbnQsIFwic2VsZWN0XCIpO1xuICBpZiAodXBkYXRlcy5oYXMoc2VsZWN0KSkgcXVldWVDb21taXQoaW5zdGFuY2UsIHNlbGVjdCwgKCkgPT4gc3luY0NvbnRyb2woc2VsZWN0KSk7XG59XG5cbmV4cG9ydCBmdW5jdGlvbiBjb250cm9sVmFsdWUoZWxlbWVudDogSFRNTElucHV0RWxlbWVudCB8IEhUTUxUZXh0QXJlYUVsZW1lbnQgfCBIVE1MU2VsZWN0RWxlbWVudCwgdmFsdWU6IHVua25vd24pIHtcbiAgaWYgKGVsZW1lbnQgaW5zdGFuY2VvZiBIVE1MU2VsZWN0RWxlbWVudCAmJiBlbGVtZW50Lm11bHRpcGxlICYmIEFycmF5LmlzQXJyYXkodmFsdWUpKSB7XG4gICAgY29uc3Qgc2VsZWN0ZWQgPSBuZXcgU2V0KHZhbHVlKTtcbiAgICBmb3IgKGNvbnN0IG9wdGlvbiBvZiBBcnJheS5mcm9tKGVsZW1lbnQub3B0aW9ucykpIG9wdGlvbi5zZWxlY3RlZCA9IHNlbGVjdGVkLmhhcyhvcHRpb24udmFsdWUpO1xuICB9IGVsc2Uge1xuICAgIGNvbnN0IG5leHQgPSBTdHJpbmcodmFsdWUgPz8gXCJcIik7XG4gICAgaWYgKChlbGVtZW50IGluc3RhbmNlb2YgSFRNTFNlbGVjdEVsZW1lbnQgfHwgZWxlbWVudC52YWx1ZSAhPT0gbmV4dCkgJiZcbiAgICAgICAgIShlbGVtZW50IGluc3RhbmNlb2YgSFRNTElucHV0RWxlbWVudCAmJiBlbGVtZW50LnR5cGUgPT09IFwiZmlsZVwiICYmIG5leHQpKSB7XG4gICAgICBlbGVtZW50LnZhbHVlID0gbmV4dDtcbiAgICB9XG4gIH1cbn1cblxuZXhwb3J0IGZ1bmN0aW9uIGJpbmRDb250cm9sKGVsZW1lbnQ6IE5vZGUsIHJlYWQ6ICgpID0+IHVua25vd24sIG9ic2VydmU6IChmbjogKCkgPT4gdm9pZCkgPT4gKCkgPT4gdm9pZCkge1xuICBjb25zdCBpbnB1dCA9IGVsZW1lbnQgaW5zdGFuY2VvZiBIVE1MSW5wdXRFbGVtZW50O1xuICBjb25zdCBzZWxlY3QgPSBlbGVtZW50IGluc3RhbmNlb2YgSFRNTFNlbGVjdEVsZW1lbnQ7XG4gIGlmICgoIWlucHV0ICYmICFzZWxlY3QgJiYgIShlbGVtZW50IGluc3RhbmNlb2YgSFRNTFRleHRBcmVhRWxlbWVudCkpIHx8IChpbnB1dCAmJiBlbGVtZW50LnR5cGUgPT09IFwiZmlsZVwiKSkge1xuICAgIHRocm93IG5ldyBFcnJvcihcIkBiaW5kIHJlcXVpcmVzIGEgbm9uLWZpbGUgaW5wdXQsIHRleHRhcmVhIG9yIHNlbGVjdFwiKTtcbiAgfVxuICBsZXQgdGFyZ2V0OiBTaWduYWw8YW55PjtcbiAgbGV0IGNvbXBvc2luZyA9IGZhbHNlO1xuICBsZXQgaW5pdGlhbDogU2lnbmFsPHVua25vd24+IHwgdW5kZWZpbmVkO1xuICBjb25zdCBzeW5jID0gKHZhbHVlOiB1bmtub3duKSA9PiB7XG4gICAgaWYgKGlucHV0ICYmIGVsZW1lbnQudHlwZSA9PT0gXCJjaGVja2JveFwiKSBlbGVtZW50LmNoZWNrZWQgPSAhIXZhbHVlO1xuICAgIGVsc2UgaWYgKGlucHV0ICYmIGVsZW1lbnQudHlwZSA9PT0gXCJyYWRpb1wiKSBlbGVtZW50LmNoZWNrZWQgPSBlbGVtZW50LnZhbHVlID09PSBTdHJpbmcodmFsdWUpO1xuICAgIGVsc2UgaWYgKCFjb21wb3NpbmcpIGNvbnRyb2xWYWx1ZShlbGVtZW50LCBzZWxlY3QgJiYgZWxlbWVudC5tdWx0aXBsZSAmJiAhQXJyYXkuaXNBcnJheSh2YWx1ZSkgPyBbXSA6IHZhbHVlKTtcbiAgfTtcbiAgY29uc3Qgc3RvcCA9IG9ic2VydmUoKCkgPT4ge1xuICAgIC8vIEEgZmFpbGVkIGV4cHJlc3Npb24gbXVzdCBub3QgbGVhdmUgYSBzdGFsZSBvciBub24tc2lnbmFsIHdyaXRlIHRhcmdldC5cbiAgICB0YXJnZXQgPSB1bmRlZmluZWQ7XG4gICAgY29uc3QgbmV4dCA9IHJlYWQoKTtcbiAgICBpZiAoIShuZXh0IGluc3RhbmNlb2YgU2lnbmFsKSB8fCAhbmV4dC53cml0YWJsZSkge1xuICAgICAgdGhyb3cgbmV3IEVycm9yKFwiQGJpbmQgZXhwZWN0cyBhIHdyaXRhYmxlIHNpZ25hbC4gVXNlIEBiaW5kPVxcXCJuYW1lXFxcIiBpbnN0ZWFkIG9mIG5hbWUudmFsdWVcIik7XG4gICAgfVxuICAgIHRhcmdldCA9IG5leHQ7XG4gICAgc3luYyh0YXJnZXQudmFsdWUpO1xuICB9KTtcbiAgdHJhY2tFZmZlY3QoZWxlbWVudCwgc3RvcCk7XG4gIGlmIChzZWxlY3QgfHwgKGlucHV0ICYmIGVsZW1lbnQudHlwZSA9PT0gXCJyYWRpb1wiKSkge1xuICAgIHdhdGNoQ29udHJvbChlbGVtZW50LCAoKSA9PiB7IGlmICh0YXJnZXQpIHN5bmModGFyZ2V0LnBlZWsoKSk7IH0pO1xuICB9XG4gIGNvbnN0IHVwZGF0ZSA9IChldmVudDogRXZlbnQpID0+IHtcbiAgICBpZiAoZXZlbnQudHlwZSA9PT0gXCJjb21wb3NpdGlvbnN0YXJ0XCIpIHtcbiAgICAgIGNvbXBvc2luZyA9IHRydWU7XG4gICAgICBpbml0aWFsID0gdGFyZ2V0O1xuICAgIH1cbiAgICBpZiAoZXZlbnQudHlwZSA9PT0gXCJjb21wb3NpdGlvbmVuZFwiKSB7XG4gICAgICBjb21wb3NpbmcgPSBmYWxzZTtcbiAgICAgIGNvbnN0IGNoYW5nZWQgPSBpbml0aWFsICE9PSB0YXJnZXQ7XG4gICAgICBpbml0aWFsID0gdW5kZWZpbmVkO1xuICAgICAgaWYgKGNoYW5nZWQgJiYgdGFyZ2V0KSByZXR1cm4gc3luYyh0YXJnZXQucGVlaygpKTtcbiAgICB9XG4gICAgaWYgKCF0YXJnZXQgfHwgY29tcG9zaW5nIHx8IChldmVudCBhcyBJbnB1dEV2ZW50KS5pc0NvbXBvc2luZykgcmV0dXJuO1xuICAgIGlmIChpbnB1dCAmJiBlbGVtZW50LnR5cGUgPT09IFwicmFkaW9cIiAmJiAhZWxlbWVudC5jaGVja2VkKSByZXR1cm47XG4gICAgaWYgKGlucHV0ICYmIGVsZW1lbnQudHlwZSA9PT0gXCJjaGVja2JveFwiKSB0YXJnZXQudmFsdWUgPSBlbGVtZW50LmNoZWNrZWQ7XG4gICAgZWxzZSBpZiAoaW5wdXQgJiYgW1wibnVtYmVyXCIsIFwicmFuZ2VcIl0uaW5jbHVkZXMoZWxlbWVudC50eXBlKSkgdGFyZ2V0LnZhbHVlID0gZWxlbWVudC52YWx1ZSA9PT0gXCJcIiA/IG51bGwgOiBOdW1iZXIoZWxlbWVudC52YWx1ZSk7XG4gICAgZWxzZSBpZiAoc2VsZWN0ICYmIGVsZW1lbnQubXVsdGlwbGUpIHRhcmdldC52YWx1ZSA9IEFycmF5LmZyb20oZWxlbWVudC5zZWxlY3RlZE9wdGlvbnMsIG9wdGlvbiA9PiBvcHRpb24udmFsdWUpO1xuICAgIGVsc2UgdGFyZ2V0LnZhbHVlID0gZWxlbWVudC52YWx1ZTtcbiAgfTtcbiAgY29uc3QgZXZlbnRzID0gc2VsZWN0IHx8IChpbnB1dCAmJiBbXCJjaGVja2JveFwiLCBcInJhZGlvXCJdLmluY2x1ZGVzKGVsZW1lbnQudHlwZSkpXG4gICAgPyBbXCJjaGFuZ2VcIl0gOiBbXCJpbnB1dFwiLCBcImNvbXBvc2l0aW9uc3RhcnRcIiwgXCJjb21wb3NpdGlvbmVuZFwiXTtcbiAgZm9yIChjb25zdCBuYW1lIG9mIGV2ZW50cykge1xuICAgIGVsZW1lbnQuYWRkRXZlbnRMaXN0ZW5lcihuYW1lLCB1cGRhdGUpO1xuICAgIHRyYWNrRWZmZWN0KGVsZW1lbnQsICgpID0+IGVsZW1lbnQucmVtb3ZlRXZlbnRMaXN0ZW5lcihuYW1lLCB1cGRhdGUpKTtcbiAgfVxufVxuIiwiaW1wb3J0IHR5cGUgeyBDb21wb25lbnQgfSBmcm9tIFwiLi9jb21wb25lbnRcIjtcbmltcG9ydCB7IHZhbHVlQ2hhbmdlZCwgY29udHJvbFZhbHVlLCB3YXRjaENvbnRyb2wgfSBmcm9tIFwiLi9jb250cm9sc1wiO1xuXG5mdW5jdGlvbiBzZXQoZWxlbWVudDogSFRNTEVsZW1lbnQsIGtleTogc3RyaW5nLCB2YWx1ZTogc3RyaW5nIHwgbnVsbCkge1xuICBpZiAodmFsdWUgPT0gbnVsbCkgRWxlbWVudC5wcm90b3R5cGUucmVtb3ZlQXR0cmlidXRlLmNhbGwoZWxlbWVudCwga2V5KTtcbiAgZWxzZSBFbGVtZW50LnByb3RvdHlwZS5zZXRBdHRyaWJ1dGUuY2FsbChlbGVtZW50LCBrZXksIHZhbHVlKTtcbn1cblxuLy8gQSB3cml0ZXIgYmVsb25ncyB0byBvbmUgbW91bnRlZCBhdHRyaWJ1dGUuIEtlZXAgdGhlIG9yaWdpbmFsIG1hcmt1cFxuLy8gc2VwYXJhdGUgZnJvbSB0aGUgcHJldmlvdXMgZHluYW1pYyBvdXRwdXQgc28gdXBkYXRlcyBjYW5ub3QgYWNjdW11bGF0ZS5cbmV4cG9ydCBmdW5jdGlvbiBhdHRyaWJ1dGVXcml0ZXIoZWxlbWVudDogSFRNTEVsZW1lbnQsIG5hbWU6IHN0cmluZywgb3duZXI6IENvbXBvbmVudCkge1xuICBjb25zdCBiYXNlcyA9IG5hbWUgPT09IFwiYXR0clwiID8gbmV3IE1hcDxzdHJpbmcsIHN0cmluZyB8IG51bGw+KCkgOiB1bmRlZmluZWQ7XG4gIGNvbnN0IHN0eWxlID0gbmFtZSA9PT0gXCJzdHlsZVwiID8gRWxlbWVudC5wcm90b3R5cGUuZ2V0QXR0cmlidXRlLmNhbGwoZWxlbWVudCwgbmFtZSkgOiBudWxsO1xuICBsZXQgc2VsZWN0ZWQ6IHVua25vd247XG4gIGlmICgobmFtZSA9PT0gXCJ2YWx1ZVwiIHx8IGJhc2VzKSAmJiBlbGVtZW50IGluc3RhbmNlb2YgSFRNTFNlbGVjdEVsZW1lbnQpIHtcbiAgICB3YXRjaENvbnRyb2woZWxlbWVudCwgKCkgPT4ge1xuICAgICAgaWYgKCFiYXNlcyB8fCBiYXNlcy5oYXMoXCJ2YWx1ZVwiKSkgY29udHJvbFZhbHVlKGVsZW1lbnQsIHNlbGVjdGVkKTtcbiAgICB9LCAhIWJhc2VzKTtcbiAgfVxuXG4gIGZ1bmN0aW9uIHdyaXRlKGtleTogc3RyaW5nLCB2YWx1ZTogdW5rbm93biwgYmFzZT86IHN0cmluZyB8IG51bGwpIHtcbiAgICBpZiAoa2V5LnN0YXJ0c1dpdGgoXCJhcmlhLVwiKSAmJiB2YWx1ZSA9PT0gZmFsc2UpIHZhbHVlID0gXCJmYWxzZVwiO1xuICAgIGNvbnN0IGFic2VudCA9IHZhbHVlID09IG51bGwgfHwgdmFsdWUgPT09IGZhbHNlO1xuICAgIGlmIChrZXkgPT09IFwic3R5bGVcIikge1xuICAgICAgaWYgKGFic2VudCkgdmFsdWUgPSBiYXNlO1xuICAgICAgZWxzZSBpZiAodHlwZW9mIHZhbHVlID09PSBcIm9iamVjdFwiKSB7XG4gICAgICAgIHNldChlbGVtZW50LCBrZXksIGJhc2UpO1xuICAgICAgICBjb25zdCBkZWNsYXJhdGlvbiA9IFJlZmxlY3QuZ2V0KEhUTUxFbGVtZW50LnByb3RvdHlwZSwgXCJzdHlsZVwiLCBlbGVtZW50KTtcbiAgICAgICAgZm9yIChjb25zdCBbcHJvcGVydHksIGNzc10gb2YgT2JqZWN0LmVudHJpZXModmFsdWUpKSB7XG4gICAgICAgICAgaWYgKGNzcyA9PSBudWxsIHx8IGNzcyA9PT0gZmFsc2UpIGNvbnRpbnVlO1xuICAgICAgICAgIGNvbnN0IHByb3AgPSBwcm9wZXJ0eS5zdGFydHNXaXRoKFwiLS1cIikgPyBwcm9wZXJ0eSA6IHByb3BlcnR5LnJlcGxhY2UoL1tBLVpdL2csIGMgPT4gXCItXCIgKyBjLnRvTG93ZXJDYXNlKCkpO1xuICAgICAgICAgIGRlY2xhcmF0aW9uLnNldFByb3BlcnR5KHByb3AsIFN0cmluZyhjc3MpKTtcbiAgICAgICAgfVxuICAgICAgICByZXR1cm47XG4gICAgICB9IGVsc2UgaWYgKGJhc2UpIHZhbHVlID0gYmFzZSArIFwiOyBcIiArIHZhbHVlO1xuICAgIH0gZWxzZSBpZiAoa2V5ID09PSBcImNsYXNzXCIgJiYgYmFzZSkge1xuICAgICAgdmFsdWUgPSBhYnNlbnQgfHwgIXZhbHVlID8gYmFzZSA6IGJhc2UgKyBcIiBcIiArIHZhbHVlO1xuICAgIH1cblxuICAgIGlmIChrZXkgPT09IFwiY2hlY2tlZFwiICYmIGVsZW1lbnQgaW5zdGFuY2VvZiBIVE1MSW5wdXRFbGVtZW50KSBlbGVtZW50LmNoZWNrZWQgPSAhYWJzZW50O1xuICAgIGlmIChrZXkgPT09IFwidmFsdWVcIiAmJiAoZWxlbWVudCBpbnN0YW5jZW9mIEhUTUxJbnB1dEVsZW1lbnQgfHxcbiAgICAgICAgZWxlbWVudCBpbnN0YW5jZW9mIEhUTUxUZXh0QXJlYUVsZW1lbnQgfHwgZWxlbWVudCBpbnN0YW5jZW9mIEhUTUxTZWxlY3RFbGVtZW50KSkge1xuICAgICAgc2VsZWN0ZWQgPSBhYnNlbnQgPyBcIlwiIDogdmFsdWU7XG4gICAgICBjb250cm9sVmFsdWUoZWxlbWVudCwgc2VsZWN0ZWQpO1xuICAgIH1cbiAgICBjb25zdCB0ZXh0ID0gdmFsdWUgPT0gbnVsbCB8fCB2YWx1ZSA9PT0gZmFsc2UgPyBudWxsIDogU3RyaW5nKHZhbHVlKTtcbiAgICBpZiAoRWxlbWVudC5wcm90b3R5cGUuZ2V0QXR0cmlidXRlLmNhbGwoZWxlbWVudCwga2V5KSAhPT0gdGV4dCkgc2V0KGVsZW1lbnQsIGtleSwgdGV4dCk7XG4gICAgaWYgKGtleSA9PT0gXCJ2YWx1ZVwiKSB2YWx1ZUNoYW5nZWQoZWxlbWVudCwgb3duZXIpO1xuICB9XG5cbiAgcmV0dXJuICh2YWx1ZTogdW5rbm93bikgPT4ge1xuICAgIGlmICghYmFzZXMpIHJldHVybiB3cml0ZShuYW1lLCB2YWx1ZSwgc3R5bGUpO1xuICAgIGNvbnN0IGF0dHJzID0gdmFsdWUgJiYgdHlwZW9mIHZhbHVlID09PSBcIm9iamVjdFwiID8gdmFsdWUgOiB7fTtcbiAgICBmb3IgKGNvbnN0IFtrZXksIGJhc2VdIG9mIGJhc2VzKSB7XG4gICAgICBpZiAoIU9iamVjdC5wcm90b3R5cGUuaGFzT3duUHJvcGVydHkuY2FsbChhdHRycywga2V5KSkge1xuICAgICAgICB3cml0ZShrZXksIGJhc2UpO1xuICAgICAgICBiYXNlcy5kZWxldGUoa2V5KTtcbiAgICAgICAgaWYgKGtleSA9PT0gXCJ2YWx1ZVwiICYmIGJhc2UgPT0gbnVsbCkge1xuICAgICAgICAgIGlmIChlbGVtZW50IGluc3RhbmNlb2YgSFRNTFRleHRBcmVhRWxlbWVudCkgZWxlbWVudC52YWx1ZSA9IGVsZW1lbnQuZGVmYXVsdFZhbHVlO1xuICAgICAgICAgIGlmIChlbGVtZW50IGluc3RhbmNlb2YgSFRNTFNlbGVjdEVsZW1lbnQpIHtcbiAgICAgICAgICAgIGVsZW1lbnQuc2VsZWN0ZWRJbmRleCA9IC0xO1xuICAgICAgICAgICAgZm9yIChjb25zdCBvcHRpb24gb2YgQXJyYXkuZnJvbShlbGVtZW50Lm9wdGlvbnMpKSB7XG4gICAgICAgICAgICAgIGlmIChvcHRpb24uZGVmYXVsdFNlbGVjdGVkIHx8ICghZWxlbWVudC5tdWx0aXBsZSAmJiBlbGVtZW50LnNpemUgPD0gMSAmJlxuICAgICAgICAgICAgICAgICAgZWxlbWVudC5zZWxlY3RlZEluZGV4IDwgMCAmJiAhb3B0aW9uLmRpc2FibGVkICYmICFvcHRpb24uY2xvc2VzdChcIm9wdGdyb3VwW2Rpc2FibGVkXVwiKSkpIHtcbiAgICAgICAgICAgICAgICBvcHRpb24uc2VsZWN0ZWQgPSB0cnVlO1xuICAgICAgICAgICAgICB9XG4gICAgICAgICAgICB9XG4gICAgICAgICAgfVxuICAgICAgICB9XG4gICAgICB9XG4gICAgfVxuICAgIGZvciAoY29uc3QgW2tleSwgbmV4dF0gb2YgT2JqZWN0LmVudHJpZXMoYXR0cnMpKSB7XG4gICAgICBpZiAoL15vbi9pLnRlc3Qoa2V5KSkgY29udGludWU7XG4gICAgICBpZiAoIWJhc2VzLmhhcyhrZXkpKSBiYXNlcy5zZXQoa2V5LCBFbGVtZW50LnByb3RvdHlwZS5nZXRBdHRyaWJ1dGUuY2FsbChlbGVtZW50LCBrZXkpKTtcbiAgICAgIHdyaXRlKGtleSwgbmV4dCwgYmFzZXMuZ2V0KGtleSkpO1xuICAgIH1cbiAgfTtcbn1cbiIsImltcG9ydCB7IHR5cGUgQm91bmROb2RlLCBwYXJlbnROb2RlLCByZXBsYWNlQ2hpbGRyZW4sIGRlc3Ryb3lJbnN0YW5jZSwgZGVzdHJveU5vZGUsIHJlbW92ZU5vZGUsIHRyYWNrRWZmZWN0IH0gZnJvbSBcIi4vZG9tLWxpZmVjeWNsZVwiO1xuaW1wb3J0IHsgaGFuZGxlRXJyb3IgfSBmcm9tIFwiLi9lcnJvci1oYW5kbGVyXCI7XG5pbXBvcnQgdHlwZSB7IFJldXNlT3duZXIgfSBmcm9tIFwiLi9rZXllZFwiO1xuaW1wb3J0IHR5cGUgeyBTY29wZSB9IGZyb20gXCIuL3Njb3BlXCI7XG5pbXBvcnQgeyBuZXh0VGljayB9IGZyb20gXCIuL3NjaGVkdWxlclwiO1xuaW1wb3J0IHR5cGUgeyBUcmFuc3BpbGVyIH0gZnJvbSBcIi4vdHJhbnNwaWxlclwiO1xuaW1wb3J0IHR5cGUgeyBDb21wb25lbnQsIENvbXBvbmVudENsYXNzLCBDb21wb25lbnRSZWdpc3RyeSB9IGZyb20gXCIuL2NvbXBvbmVudFwiO1xuaW1wb3J0IHsgVGVtcGxhdGVQYXJzZXIgfSBmcm9tIFwiLi90ZW1wbGF0ZS1wYXJzZXJcIjtcblxuZXhwb3J0IGZ1bmN0aW9uIHBhcnNlQ29tcG9uZW50KGNsczogQ29tcG9uZW50Q2xhc3MpIHtcbiAgcmV0dXJuIG5ldyBUZW1wbGF0ZVBhcnNlcigpLnBhcnNlKChjbHMgYXMgdHlwZW9mIENvbXBvbmVudCkudGVtcGxhdGUgPz8gXCJcIik7XG59XG5cbnR5cGUgRW50cnkgPSBDb21wb25lbnRSZWdpc3RyeVtzdHJpbmddO1xudHlwZSBGaW5pc2ggPSAoY2xzOiBDb21wb25lbnRDbGFzcyB8IHVuZGVmaW5lZCwgZmFpbHVyZTogdW5rbm93biwgc2lsZW50OiBib29sZWFuKSA9PiB2b2lkO1xuY29uc3QgcGVuZGluZyA9IG5ldyBXZWFrTWFwPEVudHJ5LCBBdHRlbXB0PigpO1xuXG4vLyBBIGhhbmRsZXIgY2FuIHJld3JpdGUgdGhlIHNhbWUgbGlzdCBhZnRlciBldmVyeSByZWplY3Rpb24uIENvdW50IGF0dGVtcHRzXG4vLyByYXRoZXIgdGhhbiBob3N0cywgaXNvbGF0aW5nIGRpZmZlcmVudCBhcHBzIGFuZCBkaWZmZXJlbnQgaW1wb3J0cy4gU3RvcFxuLy8gZmVlZGluZyBhIGxvb3AgZm9yIHRoaXMgdHVybiBidXQga2VlcCBlYWNoIHJvdyBlbGlnaWJsZSBmb3IgYSBsYXRlciByZXRyeS5cbmNvbnN0IGZhaWx1cmVzID0gbmV3IFdlYWtNYXA8RW50cnksIFdlYWtNYXA8b2JqZWN0LCBTZXQ8QXR0ZW1wdD4+PigpO1xuZnVuY3Rpb24gcmVwZWF0ZWQoZW50cnk6IEVudHJ5LCBvd25lcjogb2JqZWN0LCBhdHRlbXB0OiBBdHRlbXB0KSB7XG4gIGxldCBhcHBzID0gZmFpbHVyZXMuZ2V0KGVudHJ5KTtcbiAgaWYgKCFhcHBzKSB7XG4gICAgZmFpbHVyZXMuc2V0KGVudHJ5LCBhcHBzID0gbmV3IFdlYWtNYXAoKSk7XG4gICAgc2V0VGltZW91dCgoKSA9PiBmYWlsdXJlcy5kZWxldGUoZW50cnkpKTtcbiAgfVxuICBsZXQgYXR0ZW1wdHMgPSBhcHBzLmdldChvd25lcik7XG4gIGlmICghYXR0ZW1wdHMpIGFwcHMuc2V0KG93bmVyLCBhdHRlbXB0cyA9IG5ldyBTZXQoKSk7XG4gIHJldHVybiBhdHRlbXB0cy5hZGQoYXR0ZW1wdCkuc2l6ZSA+IDEwMDtcbn1cblxuLy8gQSBwZW5kaW5nIGltcG9ydCBiZWxvbmdzIHRvIHRoZSByZWdpc3RyeSBlbnRyeS4gRGV0YWNoZWQgaG9zdHMgdW5zdWJzY3JpYmVcbi8vIGltbWVkaWF0ZWx5LCBldmVuIHdoZW4gdGhlIGxvYWRlciBuZXZlciBzZXR0bGVzLlxuY2xhc3MgQXR0ZW1wdCBleHRlbmRzIE1hcDxGaW5pc2gsIFRyYW5zcGlsZXI+IHtcbiAgLy8gT25seSBsaXZlIHJlZ2lzdHJ5IGVudHJpZXMgb3IgaG9zdHMga2VlcCB0aGUgc3Vic2NyaWJlciBtYXAgcmVhY2hhYmxlLlxuICAvLyBLZWVwIHRoZSBzdXNwZW5kZWQgZnJhbWUgc2VwYXJhdGUgZnJvbSB0aGUgaG9zdCBhbmQgaXRzIHJlbmRlciBjbG9zdXJlLlxuICBzdGF0aWMgYXN5bmMgbG9hZChlbnRyeTogRW50cnkpIHtcbiAgICBsZXQgY2xzOiBDb21wb25lbnRDbGFzcywgZmFpbHVyZTogdW5rbm93bjtcbiAgICAvLyBUaGUgcHVibGljIHJlZ2lzdHJ5IGNhbiBkcm9wIGl0cyBsYXN0IHJlZmVyZW5jZSB3aGlsZSB0aGUgaW1wb3J0IGlzIHBlbmRpbmcuXG4gICAgY29uc3QgcmVmID0gdHlwZW9mIFdlYWtSZWYgIT09IFwidW5kZWZpbmVkXCIgJiYgbmV3IFdlYWtSZWYoZW50cnkpO1xuICAgIHRyeSB7XG4gICAgICBjb25zdCByZXF1ZXN0ID0gKGVudHJ5LmNvbXBvbmVudCBhcyAoKSA9PiBQcm9taXNlPENvbXBvbmVudENsYXNzPikoKTtcbiAgICAgIGlmIChyZWYpIGVudHJ5ID0gdW5kZWZpbmVkO1xuICAgICAgY29uc3QgbG9hZGVkID0gYXdhaXQgcmVxdWVzdDtcbiAgICAgIGlmIChyZWYpIGVudHJ5ID0gcmVmLmRlcmVmKCk7XG4gICAgICBpZiAoIWVudHJ5KSByZXR1cm47XG4gICAgICBlbnRyeS5ub2RlcyA9IHBhcnNlQ29tcG9uZW50KGxvYWRlZCk7XG4gICAgICBlbnRyeS5jb21wb25lbnQgPSBsb2FkZWQ7XG4gICAgICBkZWxldGUgZW50cnkubGF6eTtcbiAgICAgIGNscyA9IGxvYWRlZDtcbiAgICB9IGNhdGNoIChlcnJvcikge1xuICAgICAgaWYgKHJlZikgZW50cnkgPSByZWYuZGVyZWYoKTtcbiAgICAgIGlmICghZW50cnkpIHJldHVybjtcbiAgICAgIC8vIEEgc3luY2hyb25vdXMgdGhyb3cgbXVzdCBzdGlsbCBsZXQgdGhlIHBhcmVudCBmaW5pc2ggbW91bnRpbmcgZmlyc3QuXG4gICAgICBhd2FpdCB1bmRlZmluZWQ7XG4gICAgICBmYWlsdXJlID0gZXJyb3I7XG4gICAgfVxuICAgIC8vIEEgaGFuZGxlciBjYW4gbm93IHN0YXJ0IGEgbmV3IGF0dGVtcHQgd2l0aCBhIGZyZXNoIHNldCBvZiBob3N0cy5cbiAgICBjb25zdCBob3N0cyA9IHBlbmRpbmcuZ2V0KGVudHJ5KTtcbiAgICBwZW5kaW5nLmRlbGV0ZShlbnRyeSk7XG4gICAgZm9yIChjb25zdCBbZmluaXNoLCBvd25lcl0gb2YgaG9zdHMpIGZpbmlzaChjbHMsIGZhaWx1cmUsICFjbHMgJiYgcmVwZWF0ZWQoZW50cnksIG93bmVyLCBob3N0cykpO1xuICAgIGhvc3RzLmNsZWFyKCk7XG4gIH1cbn1cblxuLy8gQSBmYWxsYmFjayBhbmQgaXRzIHJlcGxhY2VtZW50IHNoYXJlIG9uZSBob3N0LCBidXQgb25seSB0aGUgcmVzb2x2ZWRcbi8vIGNvbXBvbmVudCBjYW4gaW52YWxpZGF0ZSB0aGUgb3duaW5nIHJvdyBvbiBhIGZhaWxlZCBtb3VudC5cbmV4cG9ydCBmdW5jdGlvbiBtb3VudExhenkoXG4gIG93bmVyOiBUcmFuc3BpbGVyLCBlbGVtZW50OiBIVE1MRWxlbWVudCAmIEJvdW5kTm9kZSwgZW50cnk6IEVudHJ5LCBzY29wZTogU2NvcGUsXG4gIGJyYW5jaDogUmV1c2VPd25lciB8IHVuZGVmaW5lZCxcbiAgcmVuZGVyOiAoY2xzOiBDb21wb25lbnRDbGFzcywgZmFsbGJhY2s6IGJvb2xlYW4sIGF0dGFjaGVkOiAoKSA9PiBib29sZWFuKSA9PiB2b2lkXG4pIHtcbiAgY29uc3QgYXR0YWNoZWQgPSAoKSA9PiB7XG4gICAgaWYgKGVsZW1lbnQuJGthc3BlckVmZmVjdHMgIT09IG51bGwgJiYgcGFyZW50Tm9kZShlbGVtZW50KSkgcmV0dXJuIHRydWU7XG4gICAgZGVzdHJveU5vZGUoZWxlbWVudCk7XG4gICAgcmV0dXJuIGZhbHNlO1xuICB9O1xuICBpZiAoZW50cnkuZmFsbGJhY2spIHJlbmRlcihlbnRyeS5mYWxsYmFjaywgdHJ1ZSwgYXR0YWNoZWQpO1xuICBpZiAoIWF0dGFjaGVkKCkpIHJldHVybjtcblxuICAvLyBBIHF1ZXVlZCBzdHJ1Y3R1cmFsIHVwZGF0ZSBjYW4gcmV0aXJlIHRoaXMgaG9zdCBvciByZXBsYWNlIGl0cyBhcmd1bWVudHMuXG4gIGNvbnN0IGZpbmlzaDogRmluaXNoID0gKGNscywgZXJyb3IsIHNpbGVudCkgPT4ge1xuICAgIGlmICghYXR0YWNoZWQoKSkgcmV0dXJuO1xuICAgIGNvbnN0IGJsb2NrZXIgPSBicmFuY2g/LmJvdW5kYXJ5LmJsb2NrZXI7XG4gICAgaWYgKGJsb2NrZXIpIHtcbiAgICAgIC8vIEpvaW4gYSByZXRyeSBhbHJlYWR5IHF1ZXVlZCBieSBhbm90aGVyIGhvc3QuIE9uY2UgdGhlIGxvb3AgbGltaXRcbiAgICAgIC8vIHRyaXBzLCB3YWl0IGZvciB0aGF0IHVwZGF0ZSB0byBmaW5pc2ggYmVmb3JlIGFsbG93aW5nIGEgbmV3IHJldHJ5LlxuICAgICAgaWYgKCFjbHMgJiYgIXNpbGVudCkgYnJhbmNoLmZhaWxlZCA9IHRydWU7XG4gICAgICBpZiAoIWJsb2NrZXIuZGlzcG9zZWQpIG5leHRUaWNrKCgpID0+IGZpbmlzaChjbHMsIGVycm9yLCBzaWxlbnQpKTtcbiAgICAgIHJldHVybjtcbiAgICB9XG4gICAgaWYgKGNscykge1xuICAgICAgdHJ5IHtcbiAgICAgICAgZGVzdHJveUluc3RhbmNlKGVsZW1lbnQpO1xuICAgICAgICBvd25lci5kZXN0cm95KGVsZW1lbnQpO1xuICAgICAgICByZXBsYWNlQ2hpbGRyZW4oZWxlbWVudCk7XG4gICAgICAgIGlmICghYXR0YWNoZWQoKSkgcmV0dXJuO1xuICAgICAgICByZW5kZXIoY2xzLCBmYWxzZSwgYXR0YWNoZWQpO1xuICAgICAgICBhdHRhY2hlZCgpO1xuICAgICAgICByZXR1cm47XG4gICAgICB9IGNhdGNoIChjYXVzZSkge1xuICAgICAgICByZW1vdmVOb2RlKGVsZW1lbnQpO1xuICAgICAgICBlcnJvciA9IGNhdXNlO1xuICAgICAgfVxuICAgIH1cbiAgICBpZiAoYnJhbmNoKSBicmFuY2guZmFpbGVkID0gdHJ1ZTtcbiAgICBpZiAoIXNpbGVudCkgaGFuZGxlRXJyb3IoZXJyb3IsIFwicmVuZGVyXCIsIHNjb3BlLmdldChcIiRpbnN0YW5jZVwiKSk7XG4gIH07XG4gIGNvbnN0IGN1cnJlbnQgPSBwZW5kaW5nLmdldChlbnRyeSk7XG4gIGNvbnN0IGhvc3RzID0gY3VycmVudCA/PyBuZXcgQXR0ZW1wdCgpO1xuICBob3N0cy5zZXQoZmluaXNoLCBvd25lcik7XG4gIGlmICghY3VycmVudCkge1xuICAgIHBlbmRpbmcuc2V0KGVudHJ5LCBob3N0cyk7XG4gICAgdm9pZCBBdHRlbXB0LmxvYWQoZW50cnkpO1xuICB9XG4gIHRyYWNrRWZmZWN0KGVsZW1lbnQsIGhvc3RzLmRlbGV0ZS5iaW5kKGhvc3RzLCBmaW5pc2gpKTtcbn1cbiIsImltcG9ydCB0eXBlIHsgQ29tcG9uZW50IH0gZnJvbSBcIi4vY29tcG9uZW50XCI7XG5pbXBvcnQgeyBzeW5jTW91bnQsIGlzUGVuZGluZyB9IGZyb20gXCIuL3NjaGVkdWxlclwiO1xuaW1wb3J0IHsgaXNRdWV1ZWQgfSBmcm9tIFwiLi9zaWduYWxcIjtcbmltcG9ydCB7IGRldGFjaCwgZGVzdHJveU5vZGUsIG5leHRTaWJsaW5nLCB0cmFja0VmZmVjdCwgdHlwZSBCaW5kaW5nLCB0eXBlIEJvdW5kTm9kZSB9IGZyb20gXCIuL2RvbS1saWZlY3ljbGVcIjtcblxuLy8gU3RydWN0dXJhbCBkaXJlY3RpdmVzIHJlbmRlciBpbnRvIGEgcmFuZ2UgYmV0d2VlbiBjb21tZW50cywgd2hpbGVcbi8vIG9yZGluYXJ5IGNoaWxkcmVuIHJlbmRlciBpbnRvIGEgRE9NIG5vZGUuXG5leHBvcnQgdHlwZSBSZW5kZXJQYXJlbnQgPSBOb2RlIHwgQm91bmRhcnk7XG5cbi8vIE5hbWVkIGNvbnRyb2xzIGNhbiBzaGFkb3cgYXBwZW5kQ2hpbGQgYW5kIGluc2VydEJlZm9yZSBvbiBhIGZvcm0uXG5leHBvcnQgZnVuY3Rpb24gYXBwZW5kKHBhcmVudDogUmVuZGVyUGFyZW50LCBub2RlOiBOb2RlKSB7XG4gIGlmIChwYXJlbnQgaW5zdGFuY2VvZiBCb3VuZGFyeSkge1xuICAgIGNvbnN0IHRhcmdldCA9IHBhcmVudC5wYXJlbnQ7XG4gICAgaWYgKHRhcmdldCkgTm9kZS5wcm90b3R5cGUuaW5zZXJ0QmVmb3JlLmNhbGwodGFyZ2V0LCBub2RlLCBwYXJlbnQuZW5kKTtcbiAgfSBlbHNlIGlmIChwYXJlbnQpIE5vZGUucHJvdG90eXBlLmFwcGVuZENoaWxkLmNhbGwocGFyZW50LCBub2RlKTtcbn1cblxuZXhwb3J0IGNsYXNzIEJvdW5kYXJ5IHtcbiAgcmVhZG9ubHkgc3RhcnQ6IENvbW1lbnQgJiBCb3VuZE5vZGU7XG4gIHByaXZhdGUgcmVmcmVzaD86ICgpID0+IHZvaWQ7XG4gIHByaXZhdGUgY2xlYXJpbmcgPSBmYWxzZTtcbiAgcmVhZG9ubHkgZW5kOiBDb21tZW50O1xuXG4gIGdldCBkaXNwb3NlZCgpIHsgcmV0dXJuIHRoaXMuc3RhcnQuJGthc3BlckVmZmVjdHMgPT09IG51bGw7IH1cblxuICAvLyBBIGNoaWxkIG1vdW50IGNhbiB0ZWFyIGRvd24gdGhlIGVudGlyZSByYW5nZSBiZWZvcmUgc2V0dXAgcmV0dXJucy5cbiAgLy8gVXNlIHRoZSBtYXJrZXIncyBub3JtYWwgYmluZGluZyBsaXN0IGZvciBib3RoIHJlZnJlc2ggYW5kIGRpc3Bvc2FsLlxuICB0cmFjayhzdG9wOiBCaW5kaW5nKSB7XG4gICAgaWYgKHRoaXMuZGlzcG9zZWQpIHJldHVybiBzdG9wKCk7XG4gICAgdGhpcy5zdGFydC4ka2FzcGVyRW5kID0gdGhpcy5lbmQ7XG4gICAgdGhpcy5yZWZyZXNoID0gc3RvcC5ydW47XG4gICAgdHJhY2tFZmZlY3QodGhpcy5zdGFydCwgc3RvcCk7XG4gIH1cblxuICAvLyBBIHN0cnVjdHVyYWwgdXBkYXRlIG1heSBzdGlsbCBiZSBpbiB0aGUgc2lnbmFsIHF1ZXVlIChpbmNsdWRpbmcgYW5cbiAgLy8gZWFybGllciB3cml0ZSBpbiB0aGUgc2FtZSBiYXRjaCkgb3Igd2FpdGluZyBmb3IgaXRzIERPTSBjb21taXQuXG4gIGdldCBibG9ja2VyKCk6IEJvdW5kYXJ5IHwgdW5kZWZpbmVkIHtcbiAgICAvLyBDaGlsZCBtb3VudCBob29rcyBuZWVkIGEgY29tcGxldGUgZmlyc3QgcmVuZGVyLCBldmVuIGlmIGFuIG91dGVyXG4gICAgLy8gdXBkYXRlIGlzIGFscmVhZHkgd2FpdGluZyB0byByZXBsYWNlIGl0LlxuICAgIGlmICh0aGlzLmRpc3Bvc2VkIHx8IHRoaXMuY2xlYXJpbmcpIHJldHVybiB0aGlzO1xuICAgIGlmIChzeW5jTW91bnQpIHJldHVybjtcbiAgICBpZiAoaXNQZW5kaW5nKHRoaXMub3duZXIsIHRoaXMpIHx8IGlzUXVldWVkKHRoaXMucmVmcmVzaCkpIHJldHVybiB0aGlzO1xuICAgIHJldHVybiB0aGlzLm91dGVyPy5ibG9ja2VyO1xuICB9XG5cbiAgY29uc3RydWN0b3IocGFyZW50OiBSZW5kZXJQYXJlbnQsIGxhYmVsOiBzdHJpbmcgPSBcImJvdW5kYXJ5XCIsIHJlYWRvbmx5IG91dGVyPzogQm91bmRhcnksIHJlYWRvbmx5IG93bmVyPzogQ29tcG9uZW50KSB7XG4gICAgdGhpcy5zdGFydCA9IGRvY3VtZW50LmNyZWF0ZUNvbW1lbnQoYCR7bGFiZWx9LXN0YXJ0YCk7XG4gICAgdGhpcy5lbmQgPSBkb2N1bWVudC5jcmVhdGVDb21tZW50KGAke2xhYmVsfS1lbmRgKTtcbiAgICBhcHBlbmQocGFyZW50LCB0aGlzLnN0YXJ0KTtcbiAgICBhcHBlbmQocGFyZW50LCB0aGlzLmVuZCk7XG4gIH1cblxuICAvLyBIb29rcyBtYXkgd3JpdGUgc2lnbmFscyByZWFkIGJ5IHRoZSBzdWJ0cmVlIGJlaW5nIHJlbW92ZWQuIEtleWVkXG4gIC8vIHJvd3MgdGhhdCBzdXJ2aXZlIHdpbGwgYmUgcmVmcmVzaGVkIGFmdGVyIHRoZSByZW1vdmFsIHBhc3MuXG4gIHJlbW92aW5nKHJlbW92ZTogKCkgPT4gdm9pZCkge1xuICAgIHRoaXMuY2xlYXJpbmcgPSB0cnVlO1xuICAgIHRyeSB7IHJlbW92ZSgpOyB9IGZpbmFsbHkgeyB0aGlzLmNsZWFyaW5nID0gZmFsc2U7IH1cbiAgfVxuXG4gIHB1YmxpYyBjbGVhcigpOiB2b2lkIHtcbiAgICB0aGlzLnJlbW92aW5nKCgpID0+IHtcbiAgICAgIC8vIEEgZGlzY29ubmVjdGVkQ2FsbGJhY2sgY2FuIHJlaW5zZXJ0IGl0c2VsZiBiZWZvcmUgdGhlIHNhbWUgbWFya2VyLlxuICAgICAgY29uc3Qgbm9kZXMgPSB0aGlzLm5vZGVzKCk7XG4gICAgICBjb25zdCBwYXJlbnQgPSB0aGlzLnBhcmVudDtcbiAgICAgIGZvciAoY29uc3QgY2hpbGQgb2Ygbm9kZXMpIGRlc3Ryb3lOb2RlKGNoaWxkKTtcbiAgICAgIGZvciAoY29uc3QgY2hpbGQgb2Ygbm9kZXMpIGRldGFjaChjaGlsZCwgcGFyZW50KTtcbiAgICB9KTtcbiAgfVxuXG4gIHB1YmxpYyBub2RlcygpOiBOb2RlW10ge1xuICAgIGNvbnN0IHJlc3VsdDogTm9kZVtdID0gW107XG4gICAgbGV0IGN1cnJlbnQgPSB0aGlzLnN0YXJ0Lm5leHRTaWJsaW5nO1xuICAgIHdoaWxlIChjdXJyZW50ICYmIGN1cnJlbnQgIT09IHRoaXMuZW5kKSB7XG4gICAgICByZXN1bHQucHVzaChjdXJyZW50KTtcbiAgICAgIGN1cnJlbnQgPSBuZXh0U2libGluZyhjdXJyZW50KTtcbiAgICB9XG4gICAgcmV0dXJuIHJlc3VsdDtcbiAgfVxuXG4gIHB1YmxpYyBnZXQgcGFyZW50KCk6IE5vZGUgfCBudWxsIHtcbiAgICByZXR1cm4gdGhpcy5zdGFydC5wYXJlbnROb2RlO1xuICB9XG59XG4iLCJpbXBvcnQgeyBzeW5jTW91bnQgfSBmcm9tIFwiLi9zY2hlZHVsZXJcIjtcbmltcG9ydCB7IEJvdW5kYXJ5IH0gZnJvbSBcIi4vYm91bmRhcnlcIjtcbmltcG9ydCB7IG5leHRTaWJsaW5nLCBwYXJlbnROb2RlLCBwYXJlbnRNZXRob2RzLCByZW1vdmVOb2RlLCByZWZyZXNoTm9kZSwgcmVmcmVzaENoaWxkcmVuIH0gZnJvbSBcIi4vZG9tLWxpZmVjeWNsZVwiO1xuaW1wb3J0IHR5cGUgeyBTY29wZSB9IGZyb20gXCIuL3Njb3BlXCI7XG5cbi8vIFRoZSBuZWFyZXN0IHJldXNhYmxlIHJvdyBvciBjb25kaXRpb25hbCBvd25zIHJldHJpZXMgb2YgbGF6eSBkZXNjZW5kYW50cy5cbmV4cG9ydCB0eXBlIFJldXNlT3duZXIgPSB7IGJvdW5kYXJ5OiBCb3VuZGFyeTsgZmFpbGVkPzogYm9vbGVhbiB9O1xuZXhwb3J0IHR5cGUgUm93ID0gUmV1c2VPd25lciAmIHsgc2NvcGU6IFNjb3BlOyBjb250ZW50OiBOb2RlIHwgQm91bmRhcnkgfTtcblxuLy8gTmF0aXZlIG1vdmVzIHByZXNlcnZlIGxpdmUgaW5wdXQgZm9jdXMgYW5kIGlmcmFtZSBzdGF0ZSBvbiByZW9yZGVyLlxuZnVuY3Rpb24gbW92ZShwYXJlbnQ6IE5vZGUsIG5vZGU6IE5vZGUsIGJlZm9yZTogTm9kZSkge1xuICBjb25zdCBtb3ZlQmVmb3JlID0gcGFyZW50TWV0aG9kcyhwYXJlbnQpLm1vdmVCZWZvcmU7XG4gIGlmIChwYXJlbnROb2RlKG5vZGUpID09PSBwYXJlbnQgJiYgdHlwZW9mIG1vdmVCZWZvcmUgPT09IFwiZnVuY3Rpb25cIikge1xuICAgIG1vdmVCZWZvcmUuY2FsbChwYXJlbnQsIG5vZGUsIGJlZm9yZSk7XG4gIH0gZWxzZSBOb2RlLnByb3RvdHlwZS5pbnNlcnRCZWZvcmUuY2FsbChwYXJlbnQsIG5vZGUsIGJlZm9yZSk7XG59XG5cbmZ1bmN0aW9uIHJlbW92ZShjb250ZW50OiBSb3dbXCJjb250ZW50XCJdKSB7XG4gIGlmIChjb250ZW50IGluc3RhbmNlb2YgQm91bmRhcnkpIHtcbiAgICBjb250ZW50LmNsZWFyKCk7XG4gICAgY29udGVudC5zdGFydC5yZW1vdmUoKTtcbiAgICBjb250ZW50LmVuZC5yZW1vdmUoKTtcbiAgfSBlbHNlIHJlbW92ZU5vZGUoY29udGVudCk7XG59XG5cbi8vIEEgbm9ybWFsIHJvdyBvd25zIG9uZSBub2RlLiBXcmFwcGVybGVzcyByb3dzIG93biBhIHJhbmdlLCBpbmNsdWRpbmcgYW55XG4vLyBtYXJrZXJzIGFkZGVkIGJ5IG5lc3RlZCBzdHJ1Y3R1cmFsIGRpcmVjdGl2ZXMgYWZ0ZXIgdGhlIGluaXRpYWwgcmVuZGVyLlxuZXhwb3J0IGZ1bmN0aW9uIHJlY29uY2lsZShcbiAgYm91bmRhcnk6IEJvdW5kYXJ5LFxuICBtb3VudGVkOiBNYXA8dW5rbm93biwgUm93PixcbiAgcGVuZGluZzogTWFwPHVua25vd24sIFNjb3BlPixcbiAgZ3JvdXBlZDogYm9vbGVhbixcbiAgcmVuZGVyOiAoc2NvcGU6IFNjb3BlLCBwYXJlbnQ6IEJvdW5kYXJ5LCByb3c6IFJvdykgPT4gTm9kZVxuKSB7XG4gIGJvdW5kYXJ5LnJlbW92aW5nKCgpID0+IHtcbiAgICBmb3IgKGNvbnN0IFtrZXksIHJvd10gb2YgbW91bnRlZCkge1xuICAgICAgaWYgKGJvdW5kYXJ5LmRpc3Bvc2VkKSByZXR1cm47XG4gICAgICAvLyBBIHJlamVjdGVkIGxhenkgbW91bnQgY2FuIHJlbW92ZSBhIGhvc3QgYmV0d2VlbiBsaXN0IHVwZGF0ZXMuXG4gICAgICBpZiAocm93LmZhaWxlZCB8fCAhcGVuZGluZy5oYXMoa2V5KSB8fCAoIShyb3cuY29udGVudCBpbnN0YW5jZW9mIEJvdW5kYXJ5KSAmJiAhcGFyZW50Tm9kZShyb3cuY29udGVudCkpKSB7XG4gICAgICAgIG1vdW50ZWQuZGVsZXRlKGtleSk7XG4gICAgICAgIHJlbW92ZShyb3cuY29udGVudCk7XG4gICAgICB9XG4gICAgfVxuICB9KTtcblxuICBsZXQgZmFpbHVyZTogeyBlcnJvcjogdW5rbm93biB9IHwgdW5kZWZpbmVkO1xuICBsZXQgY3Vyc29yOiBOb2RlID0gYm91bmRhcnkuc3RhcnQ7XG4gIGZvciAoY29uc3QgW2tleSwgc2NvcGVdIG9mIHBlbmRpbmcpIHtcbiAgICBpZiAoYm91bmRhcnkuZGlzcG9zZWQpIHJldHVybjtcbiAgICBsZXQgcm93ID0gbW91bnRlZC5nZXQoa2V5KTtcbiAgICBpZiAocm93KSB7XG4gICAgICBPYmplY3QuYXNzaWduKHJvdy5zY29wZS52YWx1ZXMsIHNjb3BlLnZhbHVlcyk7XG4gICAgICBjb25zdCBjb250ZW50ID0gcm93LmNvbnRlbnQ7XG4gICAgICBpZiAoY29udGVudCBpbnN0YW5jZW9mIEJvdW5kYXJ5KSByZWZyZXNoQ2hpbGRyZW4oY29udGVudC5zdGFydC5uZXh0U2libGluZywgY29udGVudC5lbmQpO1xuICAgICAgZWxzZSByZWZyZXNoTm9kZShjb250ZW50KTtcbiAgICB9IGVsc2Uge1xuICAgICAgY29uc3QgZ3JvdXAgPSBncm91cGVkICYmIG5ldyBCb3VuZGFyeShib3VuZGFyeSwgXCJyb3dcIik7XG4gICAgICB0cnkge1xuICAgICAgICBjb25zdCB0YXJnZXQgPSBncm91cCB8fCBib3VuZGFyeTtcbiAgICAgICAgcm93ID0geyBzY29wZTogc2NvcGUsIGNvbnRlbnQ6IHRhcmdldCwgYm91bmRhcnk6IGJvdW5kYXJ5IH07XG4gICAgICAgIGNvbnN0IG5vZGUgPSByZW5kZXIoc2NvcGUsIHRhcmdldCwgcm93KTtcbiAgICAgICAgaWYgKCFncm91cCkgcm93LmNvbnRlbnQgPSBub2RlO1xuICAgICAgICBtb3VudGVkLnNldChrZXksIHJvdyk7XG4gICAgICB9IGNhdGNoIChlcnJvcikge1xuICAgICAgICBpZiAoZ3JvdXApIHJlbW92ZShncm91cCk7XG4gICAgICAgIGlmIChzeW5jTW91bnQpIHRocm93IGVycm9yO1xuICAgICAgICAvLyBBIGZhaWxlZCByZXRyeSBtdXN0IG5vdCBzdHJhbmQgbGF0ZXIgcm93cyB3aXRoIHN0YWxlIHNjb3Blcy5cbiAgICAgICAgZmFpbHVyZSA/Pz0geyBlcnJvcjogZXJyb3IgfTtcbiAgICAgICAgY29udGludWU7XG4gICAgICB9XG4gICAgfVxuICAgIGlmIChib3VuZGFyeS5kaXNwb3NlZCkgcmV0dXJuO1xuXG4gICAgY29uc3QgY29udGVudCA9IHJvdy5jb250ZW50O1xuICAgIGNvbnN0IGJlZm9yZSA9IG5leHRTaWJsaW5nKGN1cnNvcik7XG4gICAgaWYgKGNvbnRlbnQgaW5zdGFuY2VvZiBCb3VuZGFyeSkge1xuICAgICAgaWYgKGJlZm9yZSAhPT0gY29udGVudC5zdGFydCkge1xuICAgICAgICBmb3IgKGNvbnN0IG5vZGUgb2YgW2NvbnRlbnQuc3RhcnQsIC4uLmNvbnRlbnQubm9kZXMoKSwgY29udGVudC5lbmRdKSB7XG4gICAgICAgICAgaWYgKGJvdW5kYXJ5LmRpc3Bvc2VkKSByZXR1cm47XG4gICAgICAgICAgbW92ZShib3VuZGFyeS5wYXJlbnQsIG5vZGUsIGJlZm9yZSk7XG4gICAgICAgIH1cbiAgICAgIH1cbiAgICAgIGN1cnNvciA9IGNvbnRlbnQuZW5kO1xuICAgIH0gZWxzZSB7XG4gICAgICBpZiAoYmVmb3JlICE9PSBjb250ZW50KSBtb3ZlKGJvdW5kYXJ5LnBhcmVudCwgY29udGVudCwgYmVmb3JlKTtcbiAgICAgIGN1cnNvciA9IGNvbnRlbnQ7XG4gICAgfVxuICB9XG4gIGlmIChmYWlsdXJlKSB0aHJvdyBmYWlsdXJlLmVycm9yO1xufVxuIiwiaW1wb3J0IHR5cGUgeyBBdHRyaWJ1dGUsIEVsZW1lbnQsIEtOb2RlIH0gZnJvbSBcIi4vdHlwZXMvbm9kZXNcIjtcblxuY2xhc3MgQmluZGluZ3Mge1xuICBwcml2YXRlIHNvdXJjZTogQXR0cmlidXRlW107XG4gIHByaXZhdGUgbmFtZXM6IHN0cmluZ1tdO1xuXG4gIGNvbnN0cnVjdG9yKHByaXZhdGUgdGFnOiBzdHJpbmcsIGF0dHJpYnV0ZXM6IEF0dHJpYnV0ZVtdKSB7XG4gICAgdGhpcy5zb3VyY2UgPSBhdHRyaWJ1dGVzLnNsaWNlKCk7XG4gICAgdGhpcy5uYW1lcyA9IGF0dHJpYnV0ZXMubWFwKGF0dHIgPT4gYXR0ci5uYW1lKTtcbiAgfVxuXG4gIC8vIFRlbXBsYXRlUGFyc2VyIGV4cG9zZXMgbXV0YWJsZSBub2Rlcy4gVmFsdWVzIGNhbiBjaGFuZ2UgaW4gcGxhY2UsIGJ1dFxuICAvLyBjaGFuZ2luZyBhIGRpcmVjdGl2ZSBuYW1lIG9yIHJlcGxhY2luZyBhbiBhdHRyaWJ1dGUgbmVlZHMgYSBuZXcgcGxhbi5cbiAgbWF0Y2hlcyhub2RlOiBFbGVtZW50KSB7XG4gICAgaWYgKG5vZGUubmFtZSAhPT0gdGhpcy50YWcgfHwgdGhpcy5zb3VyY2UubGVuZ3RoICE9PSBub2RlLmF0dHJpYnV0ZXMubGVuZ3RoKSByZXR1cm4gZmFsc2U7XG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCB0aGlzLnNvdXJjZS5sZW5ndGg7IGkrKykge1xuICAgICAgaWYgKHRoaXMuc291cmNlW2ldICE9PSBub2RlLmF0dHJpYnV0ZXNbaV0gfHwgdGhpcy5uYW1lc1tpXSAhPT0gdGhpcy5zb3VyY2VbaV0ubmFtZSkgcmV0dXJuIGZhbHNlO1xuICAgIH1cbiAgICByZXR1cm4gdHJ1ZTtcbiAgfVxuXG4gIHBsYWluOiBBdHRyaWJ1dGVbXSA9IFtdO1xuICBzaG9ydGhhbmQ6IEF0dHJpYnV0ZVtdID0gW107XG4gIGV2ZW50czogQXR0cmlidXRlW10gPSBbXTtcbiAgYXJnczogQXR0cmlidXRlW10gPSBbXTtcbiAgZGlyZWN0aXZlczogUmVjb3JkPHN0cmluZywgQXR0cmlidXRlPiA9IE9iamVjdC5jcmVhdGUobnVsbCk7XG59XG5cbmNvbnN0IGVtcHR5ID0gbmV3IEJpbmRpbmdzKFwiXCIsIFtdKTtcbmNvbnN0IGNhY2hlID0gbmV3IFdlYWtNYXA8RWxlbWVudCwgQmluZGluZ3M+KCk7XG5jb25zdCByZXNlcnZlZCA9IG5ldyBTZXQoW1wiQGlmXCIsIFwiQGVsc2VpZlwiLCBcIkBlbHNlXCIsIFwiQGVhY2hcIiwgXCJAbGV0XCIsIFwiQGtleVwiLCBcIkByZWZcIiwgXCJAYmluZFwiLCBcIkBzbG90XCJdKTtcblxuLy8gVGVtcGxhdGUgbm9kZXMgYXJlIHNoYXJlZCBhY3Jvc3Mgcm93cyBhbmQgaW5zdGFuY2VzLiBPbmx5IGNsYXNzaWZ5IHN5bnRheFxuLy8gaGVyZS4gU2NvcGVzLCBleHByZXNzaW9uIHJlc3VsdHMgYW5kIGRpc3Bvc2VycyBiZWxvbmcgdG8gaW5kaXZpZHVhbCBtb3VudHMuXG5leHBvcnQgZnVuY3Rpb24gYmluZGluZ3Mobm9kZTogRWxlbWVudCkge1xuICBpZiAoIW5vZGUuYXR0cmlidXRlcy5sZW5ndGgpIHJldHVybiBlbXB0eTtcbiAgbGV0IHJlc3VsdCA9IGNhY2hlLmdldChub2RlKTtcbiAgaWYgKHJlc3VsdD8ubWF0Y2hlcyhub2RlKSkgcmV0dXJuIHJlc3VsdDtcbiAgcmVzdWx0ID0gbmV3IEJpbmRpbmdzKG5vZGUubmFtZSwgbm9kZS5hdHRyaWJ1dGVzIGFzIEF0dHJpYnV0ZVtdKTtcbiAgZm9yIChjb25zdCBhdHRyIG9mIG5vZGUuYXR0cmlidXRlcyBhcyBBdHRyaWJ1dGVbXSkge1xuICAgIGNvbnN0IG5hbWUgPSBhdHRyLm5hbWU7XG4gICAgaWYgKCFuYW1lLnN0YXJ0c1dpdGgoXCJAXCIpKSByZXN1bHQucGxhaW4ucHVzaChhdHRyKTtcbiAgICBlbHNlIGlmIChuYW1lLnN0YXJ0c1dpdGgoXCJAb246XCIpKSByZXN1bHQuZXZlbnRzLnB1c2goYXR0cik7XG4gICAgZWxzZSBpZiAobmFtZS5zdGFydHNXaXRoKFwiQDpcIikpIHJlc3VsdC5hcmdzLnB1c2goYXR0cik7XG4gICAgZWxzZSBpZiAocmVzZXJ2ZWQuaGFzKG5hbWUpIHx8IChub2RlLm5hbWUgPT09IFwic2xvdFwiICYmIG5hbWUgPT09IFwiQG5hbWVcIikpIHtcbiAgICAgIHJlc3VsdC5kaXJlY3RpdmVzW25hbWVdID8/PSBhdHRyO1xuICAgIH0gZWxzZSByZXN1bHQuc2hvcnRoYW5kLnB1c2goYXR0cik7XG4gIH1cbiAgY2FjaGUuc2V0KG5vZGUsIHJlc3VsdCk7XG4gIHJldHVybiByZXN1bHQ7XG59XG5cbmV4cG9ydCBmdW5jdGlvbiBjYXB0dXJlU2xvdHMoY2hpbGRyZW46IEtOb2RlW10pIHtcbiAgY29uc3Qgc2xvdHM6IFJlY29yZDxzdHJpbmcsIEtOb2RlW10+ID0gT2JqZWN0LmNyZWF0ZShudWxsKTtcbiAgc2xvdHMuZGVmYXVsdCA9IFtdO1xuICBmb3IgKGNvbnN0IGNoaWxkIG9mIGNoaWxkcmVuKSB7XG4gICAgY29uc3QgYXR0ciA9IGNoaWxkLnR5cGUgPT09IFwiZWxlbWVudFwiICYmIGJpbmRpbmdzKGNoaWxkIGFzIEVsZW1lbnQpLmRpcmVjdGl2ZXNbXCJAc2xvdFwiXTtcbiAgICBjb25zdCBuYW1lID0gYXR0ciA/IGF0dHIudmFsdWUgOiBcImRlZmF1bHRcIjtcbiAgICAoc2xvdHNbbmFtZV0gPz89IFtdKS5wdXNoKGNoaWxkKTtcbiAgfVxuICByZXR1cm4gc2xvdHM7XG59XG4iLCJpbXBvcnQgeyBhYm9ydE93bmVyIH0gZnJvbSBcIi4vYWJvcnRcIjtcbmltcG9ydCB7IGJpbmRpbmdFcnJvciwgZWxlbWVudEVycm9yIH0gZnJvbSBcIi4vZGlhZ25vc3RpY3NcIjtcbmltcG9ydCB7IHR5cGUgQm91bmROb2RlLCByZXBsYWNlQ2hpbGRyZW4sIGZpcnN0Q2hpbGQsIGNoaWxkTm9kZXMsIGRldGFjaCwgdHJhY2tFZmZlY3QsIHJlZnJlc2hDaGlsZHJlbiwgZGVzdHJveUluc3RhbmNlLCBkZXN0cm95Tm9kZSwgcmVtb3ZlTm9kZSB9IGZyb20gXCIuL2RvbS1saWZlY3ljbGVcIjtcbmltcG9ydCB7IGJpbmRpbmdGYWlsZWQsIGtleWVkQXJncywgdHlwZSBDb21wb25lbnQsIHR5cGUgQ29tcG9uZW50Q2xhc3MsIHR5cGUgQ29tcG9uZW50UmVnaXN0cnkgfSBmcm9tIFwiLi9jb21wb25lbnRcIjtcbmltcG9ydCB7IFRlbXBsYXRlSW50ZXJwcmV0ZXIgfSBmcm9tIFwiLi9pbnRlcnByZXRlclwiO1xuaW1wb3J0IHsgUm91dGVyLCBSb3V0ZUNvbmZpZywgdGVtcGxhdGVSb3V0ZXMgfSBmcm9tIFwiLi9yb3V0ZXJcIjtcbmltcG9ydCB7IFNjb3BlLCBDYWxsYmFja1Njb3BlLCBMb2NhbFNjb3BlIH0gZnJvbSBcIi4vc2NvcGVcIjtcbmltcG9ydCB7IGJpbmRFdmVudCB9IGZyb20gXCIuL2V2ZW50c1wiO1xuaW1wb3J0IHsgYXR0cmlidXRlV3JpdGVyIH0gZnJvbSBcIi4vYXR0cmlidXRlc1wiO1xuaW1wb3J0IHsgYmluZENvbnRyb2wsIHNlbGVjdGlvbiwgb3B0aW9uc0NoYW5nZWQsIHN5bmNDb250cm9sLCB2YWx1ZUNoYW5nZWQgfSBmcm9tIFwiLi9jb250cm9sc1wiO1xuaW1wb3J0IHsgZWZmZWN0LCByZXRhaW5EZXBlbmRlbmNpZXMsIHVudHJhY2tlZCB9IGZyb20gXCIuL3NpZ25hbFwiO1xuaW1wb3J0IHsgcGFyc2VDb21wb25lbnQsIG1vdW50TGF6eSB9IGZyb20gXCIuL2xhenlcIjtcbmltcG9ydCB7IHJlY29uY2lsZSwgdHlwZSBSZXVzZU93bmVyLCB0eXBlIFJvdyB9IGZyb20gXCIuL2tleWVkXCI7XG5pbXBvcnQgeyBhcHBlbmQsIEJvdW5kYXJ5LCB0eXBlIFJlbmRlclBhcmVudCB9IGZyb20gXCIuL2JvdW5kYXJ5XCI7XG5pbXBvcnQgeyBiaW5kaW5ncywgY2FwdHVyZVNsb3RzIH0gZnJvbSBcIi4vdGVtcGxhdGUtYmluZGluZ3NcIjtcbmltcG9ydCB7IHF1ZXVlVXBkYXRlLCBpbk1vdW50LCBzeW5jTW91bnQsIHVwZGF0aW5nIH0gZnJvbSBcIi4vc2NoZWR1bGVyXCI7XG5pbXBvcnQgKiBhcyBLRXJyb3JDb2RlIGZyb20gXCIuL3R5cGVzL2NvZGVzXCI7XG5pbXBvcnQgeyBLYXNwZXJFcnJvciwgS0Vycm9yQ29kZVR5cGUgfSBmcm9tIFwiLi90eXBlcy9lcnJvclwiO1xuaW1wb3J0IHsgb2JzZXJ2ZVJlc3VsdCwgaGFuZGxlRXJyb3IsIHR5cGUgRXJyb3JIYW5kbGVyRm4gfSBmcm9tIFwiLi9lcnJvci1oYW5kbGVyXCI7XG5pbXBvcnQgKiBhcyBLTm9kZSBmcm9tIFwiLi90eXBlcy9ub2Rlc1wiO1xuXG4vLyBEaWZmZXJlbnQgYXBwcyBjYW4gc3luY2hyb25vdXNseSBjbGFpbSB0aGUgc2FtZSByb290IGR1cmluZyBjb25zdHJ1Y3Rpb25cbi8vIG9yIHRlYXJkb3duLiBPbmx5IHRoZSBsYXRlc3QgbW91bnQgbWF5IHJlcGxhY2UgaXRzIGNoaWxkcmVuLlxuY29uc3QgbW91bnRzID0gbmV3IFdlYWtNYXA8UmVuZGVyUGFyZW50LCBvYmplY3Q+KCk7XG5cbmZ1bmN0aW9uIGluc3RhbmNlU2NvcGUoZW50aXR5OiBvYmplY3QsIHBhcmVudD86IFNjb3BlKSB7XG4gIGNvbnN0IHNjb3BlID0gbmV3IFNjb3BlKHBhcmVudCwgZW50aXR5KTtcbiAgc2NvcGUuY2FsbGVyID0gcGFyZW50O1xuICBzY29wZS5zZXQoXCIkaW5zdGFuY2VcIiwgZW50aXR5KTtcbiAgcmV0dXJuIHNjb3BlO1xufVxuXG5mdW5jdGlvbiBxdWV1ZVN0cnVjdHVyZShib3VuZGFyeTogQm91bmRhcnksIHRhc2s6ICgpID0+IHZvaWQpIHtcbiAgY29uc3QgaW5zdGFuY2UgPSBib3VuZGFyeS5vd25lcjtcbiAgcXVldWVVcGRhdGUoaW5zdGFuY2UsICgpID0+IHtcbiAgICBpZiAoYm91bmRhcnkuZGlzcG9zZWQgfHwgYm91bmRhcnkub3V0ZXI/LmJsb2NrZXIpIHJldHVybjtcbiAgICB0YXNrKCk7XG4gICAgaWYgKCFib3VuZGFyeS5kaXNwb3NlZCkgb3B0aW9uc0NoYW5nZWQoYm91bmRhcnkucGFyZW50LCBpbnN0YW5jZSk7XG4gIH0sIGJvdW5kYXJ5KTtcbn1cblxuZnVuY3Rpb24gY2xhaW0oY29udGFpbmVyOiBCb3VuZE5vZGUpIHtcbiAgaWYgKGNvbnRhaW5lci4ka2FzcGVyRWZmZWN0cyA9PT0gbnVsbCkgZGVsZXRlIGNvbnRhaW5lci4ka2FzcGVyRWZmZWN0cztcbiAgY29uc3QgdG9rZW4gPSB7fTtcbiAgbW91bnRzLnNldChjb250YWluZXIsIHRva2VuKTtcbiAgcmV0dXJuIHRva2VuO1xufVxuXG5mdW5jdGlvbiBkaXNwb3NlZChwYXJlbnQ/OiBCb3VuZE5vZGUgfCBCb3VuZGFyeSkge1xuICByZXR1cm4gcGFyZW50IGluc3RhbmNlb2YgQm91bmRhcnkgPyBwYXJlbnQuZGlzcG9zZWQgOiBwYXJlbnQ/LiRrYXNwZXJFZmZlY3RzID09PSBudWxsO1xufVxuXG5mdW5jdGlvbiBpbnNlcnQocGFyZW50OiBSZW5kZXJQYXJlbnQsIGNoaWxkOiBCb3VuZE5vZGUsIHRva2VuPzogb2JqZWN0KSB7XG4gIC8vIEEgYmluZGluZyBvciBjb21wb25lbnQgYXJndW1lbnQgY2FuIHJlcGxhY2UgaXRzIG93biBtb3VudCBiZWZvcmUgdGhlXG4gIC8vIG5ldyBjaGlsZCBoYXMgYmVlbiBpbnNlcnRlZCBhbmQgYmVjb21lIHZpc2libGUgdG8gbm9ybWFsIHRlYXJkb3duLlxuICBpZiAoZGlzcG9zZWQocGFyZW50KSB8fCAodG9rZW4gJiYgbW91bnRzLmdldChwYXJlbnQpICE9PSB0b2tlbikpIHtcbiAgICBkZXN0cm95Tm9kZShjaGlsZCk7XG4gICAgcmV0dXJuIGZhbHNlO1xuICB9XG4gIGFwcGVuZChwYXJlbnQsIGNoaWxkKTtcbiAgcmV0dXJuIGNoaWxkLiRrYXNwZXJFZmZlY3RzICE9PSBudWxsO1xufVxuXG50eXBlIElmRWxzZU5vZGUgPSBbS05vZGUuRWxlbWVudDxSZW5kZXJQYXJlbnQ+LCBLTm9kZS5BdHRyaWJ1dGUsIEtOb2RlLkF0dHJpYnV0ZT9dO1xudHlwZSBCcmFuY2ggPSBSZXVzZU93bmVyICYgeyBzY29wZTogU2NvcGU7IG1hdGNoOiBJZkVsc2VOb2RlIH07XG5cbmV4cG9ydCBjbGFzcyBUcmFuc3BpbGVyIGltcGxlbWVudHMgS05vZGUuS05vZGVWaXNpdG9yPHZvaWQsIFJlbmRlclBhcmVudD4ge1xuICBwcml2YXRlIGJyYW5jaD86IFJldXNlT3duZXI7XG4gIHByaXZhdGUgaW50ZXJwcmV0ZXIgPSBuZXcgVGVtcGxhdGVJbnRlcnByZXRlcigpO1xuICBwdWJsaWMgcmVnaXN0cnk6IENvbXBvbmVudFJlZ2lzdHJ5O1xuICBwdWJsaWMgbW9kZTogXCJkZXZlbG9wbWVudFwiIHwgXCJwcm9kdWN0aW9uXCIgPSBcImRldmVsb3BtZW50XCI7XG5cbiAgcmVhZG9ubHkgb25FcnJvcj86IEVycm9ySGFuZGxlckZuO1xuXG4gIGNvbnN0cnVjdG9yKG9wdGlvbnM/OiB7IHJlZ2lzdHJ5OiBDb21wb25lbnRSZWdpc3RyeTsgb25FcnJvcj86IEVycm9ySGFuZGxlckZuIH0pIHtcbiAgICB0aGlzLm9uRXJyb3IgPSBvcHRpb25zPy5vbkVycm9yO1xuICAgIHRoaXMucmVnaXN0cnkgPSB7IHJvdXRlcjogeyBjb21wb25lbnQ6IFJvdXRlciB9LCAuLi5vcHRpb25zPy5yZWdpc3RyeSB9O1xuICB9XG5cbiAgLy8gQWxsIG1vdW50IHBhdGhzLCBpbmNsdWRpbmcgZGV2IGhvdCByZXBsYWNlbWVudCwgZW50ZXIgaGVyZS4gVGhlIGxleGljYWxcbiAgLy8gcGFyZW50IGNhbiBkaWZmZXIgZnJvbSB0aGUgYWN0aXZlIHNjb3BlIHdoZW4gYSBsYXp5IGltcG9ydCByZXNvbHZlcy5cbiAgcHJpdmF0ZSByZW5kZXJDb21wb25lbnRJbnN0YW5jZShcbiAgICBpbnN0YW5jZTogQ29tcG9uZW50ICYgeyAkc2xvdHM/OiBSZWNvcmQ8c3RyaW5nLCB1bmtub3duPiB9LFxuICAgIG5vZGVzOiBLTm9kZS5LTm9kZVtdLFxuICAgIGVsZW1lbnQ6IEhUTUxFbGVtZW50LFxuICAgIHBhcmVudD86IFNjb3BlLFxuICAgIHNsb3RzPzogUmVjb3JkPHN0cmluZywgdW5rbm93bj4sXG4gICAgYnJhbmNoID0gdGhpcy5icmFuY2hcbiAgKTogdm9pZCB7XG4gICAgbGV0IHJlbmRlcmluZyA9IGZhbHNlLCBwZW5kaW5nID0gZmFsc2U7XG4gICAgY29uc3QgY3JlYXRlZEluID0gcGFyZW50ICYmIHN5bmNNb3VudDtcbiAgICBjb25zdCByZW5kZXIgPSAoaW5pdGlhbDogYm9vbGVhbikgPT4gdW50cmFja2VkKCgpID0+IHRoaXMucmVuZGVySW4odGhpcy5pbnRlcnByZXRlci5zY29wZSwgYnJhbmNoLCAoKSA9PiB7XG4gICAgICBjb25zdCBzaWduYWwgPSBpbnN0YW5jZS4kYWJvcnRDb250cm9sbGVyPy5zaWduYWw7XG4gICAgICBpZiAoc2lnbmFsPy5hYm9ydGVkKSByZXR1cm47XG4gICAgICBpZiAocmVuZGVyaW5nKSB7XG4gICAgICAgIHBlbmRpbmcgPSB0cnVlO1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG4gICAgICByZW5kZXJpbmcgPSB0cnVlO1xuICAgICAgdHJ5IHtcbiAgICAgICAgbGV0IHBhc3MgPSAwO1xuICAgICAgICBkbyB7XG4gICAgICAgICAgaWYgKHBhc3MgPT09IDEwMCkgdGhyb3cgRXJyb3IoXCJSZWN1cnNpdmUgY29tcG9uZW50IHVwZGF0ZSBsaW1pdCBleGNlZWRlZFwiKTtcbiAgICAgICAgICBpZiAoIWluaXRpYWwgfHwgcGFzcykge1xuICAgICAgICAgICAgdGhpcy5kZXN0cm95KGVsZW1lbnQpO1xuICAgICAgICAgICAgaWYgKHNpZ25hbD8uYWJvcnRlZCkgcmV0dXJuO1xuICAgICAgICAgICAgcmVwbGFjZUNoaWxkcmVuKGVsZW1lbnQpO1xuICAgICAgICAgIH1cbiAgICAgICAgICAvLyBSZXF1ZXN0cyBmcm9tIG9uRGVzdHJveSBhcmUgc2F0aXNmaWVkIGJ5IHRoZSByZW5kZXIgYWJvdXQgdG8gcnVuLlxuICAgICAgICAgIHBlbmRpbmcgPSBmYWxzZTtcbiAgICAgICAgICBpZiAoc2xvdHMpIGluc3RhbmNlLiRzbG90cyA9IHNsb3RzO1xuICAgICAgICAgIHRoaXMuaW50ZXJwcmV0ZXIuc2NvcGUgPSBpbnN0YW5jZVNjb3BlKGluc3RhbmNlLCBwYXJlbnQpO1xuICAgICAgICAgIC8vIEEgc2libGluZyBjYW4gcmVxdWVzdCByZW5kZXIoKSBkdXJpbmcgc2V0dXAuIFNoYXJlIGl0cyBtb3VudFxuICAgICAgICAgIC8vIG9ubHkgd2hpbGUgdGhhdCBvcmlnaW5hbCByZW5kZXIgaXMgc3RpbGwgaW4gcHJvZ3Jlc3MuXG4gICAgICAgICAgY29uc3QgbW91bnQgPSBjcmVhdGVkSW4gJiYgY3JlYXRlZEluID09PSBzeW5jTW91bnQgPyBjcmVhdGVkSW4gOiB1bmRlZmluZWQ7XG4gICAgICAgICAgaW5Nb3VudCgoKSA9PiB0aGlzLmNyZWF0ZVNpYmxpbmdzKG5vZGVzLCBlbGVtZW50KSwgbW91bnQpO1xuICAgICAgICAgIGlmIChpbml0aWFsICYmICFwYXNzICYmICFzaWduYWw/LmFib3J0ZWQpIG9ic2VydmVSZXN1bHQoaW5zdGFuY2Uub25Nb3VudD8uKCksIGluc3RhbmNlKTtcbiAgICAgICAgICBpZiAoIXBlbmRpbmcgJiYgIXNpZ25hbD8uYWJvcnRlZCAmJiB1cGRhdGluZyAhPT0gaW5zdGFuY2UpIG9ic2VydmVSZXN1bHQoaW5zdGFuY2Uub25SZW5kZXI/LigpLCBpbnN0YW5jZSk7XG4gICAgICAgICAgcGFzcysrO1xuICAgICAgICB9IHdoaWxlIChwZW5kaW5nICYmICFzaWduYWw/LmFib3J0ZWQpO1xuICAgICAgfSBjYXRjaCAoZXJyb3IpIHtcbiAgICAgICAgaWYgKChlbGVtZW50IGFzIEJvdW5kTm9kZSkuJGthc3Blckluc3RhbmNlID09PSBpbnN0YW5jZSkge1xuICAgICAgICAgIC8vIFRoZSBjYWxsZXIgb3ducyB0aGUgaG9zdC4gSG90IHJlcGxhY2VtZW50IGNhbiByZXVzZSBpdCBhZnRlclxuICAgICAgICAgIC8vIGEgZmFpbGVkIGVkaXQ7IG1hbnVhbCByZW5kZXIoKSBjYW4gcmV0cnkgd2l0aCB0aGUgc2FtZSBpbnN0YW5jZS5cbiAgICAgICAgICBpZiAoaW5pdGlhbCkgdGhpcy5kZXN0cm95SW5zdGFuY2UoZWxlbWVudCk7XG4gICAgICAgICAgdGhpcy5kZXN0cm95KGVsZW1lbnQpO1xuICAgICAgICAgIHJlcGxhY2VDaGlsZHJlbihlbGVtZW50KTtcbiAgICAgICAgfVxuICAgICAgICB0aHJvdyBlcnJvcjtcbiAgICAgIH0gZmluYWxseSB7XG4gICAgICAgIHJlbmRlcmluZyA9IGZhbHNlO1xuICAgICAgfVxuICAgIH0pKTtcbiAgICBpbnN0YW5jZS4kcmVuZGVyID0gKCkgPT4gcmVuZGVyKGZhbHNlKTtcbiAgICByZW5kZXIodHJ1ZSk7XG4gIH1cblxuICBwdWJsaWMgcmVzb2x2ZU5vZGVzKHRhZzogc3RyaW5nKTogS05vZGUuS05vZGVbXSB7XG4gICAgY29uc3QgZW50cnkgPSB0aGlzLnJlZ2lzdHJ5W3RhZ107XG4gICAgcmV0dXJuIGVudHJ5Lm5vZGVzID8/PSBwYXJzZUNvbXBvbmVudChlbnRyeS5jb21wb25lbnQgYXMgQ29tcG9uZW50Q2xhc3MpO1xuICB9XG5cbiAgcHJpdmF0ZSBiaW5kTWV0aG9kcyhlbnRpdHk6IGFueSk6IHZvaWQge1xuICAgIGlmICghZW50aXR5IHx8IHR5cGVvZiBlbnRpdHkgIT09IFwib2JqZWN0XCIpIHJldHVybjtcblxuICAgIGxldCBwcm90byA9IE9iamVjdC5nZXRQcm90b3R5cGVPZihlbnRpdHkpO1xuICAgIHdoaWxlIChwcm90byAmJiBwcm90byAhPT0gT2JqZWN0LnByb3RvdHlwZSkge1xuICAgICAgZm9yIChjb25zdCBrZXkgb2YgT2JqZWN0LmdldE93blByb3BlcnR5TmFtZXMocHJvdG8pKSB7XG4gICAgICAgIGlmIChPYmplY3QuZ2V0T3duUHJvcGVydHlEZXNjcmlwdG9yKHByb3RvLCBrZXkpPy5nZXQpIGNvbnRpbnVlO1xuICAgICAgICBpZiAoXG4gICAgICAgICAgdHlwZW9mIGVudGl0eVtrZXldID09PSBcImZ1bmN0aW9uXCIgJiZcbiAgICAgICAgICBrZXkgIT09IFwiY29uc3RydWN0b3JcIiAmJlxuICAgICAgICAgICFPYmplY3QucHJvdG90eXBlLmhhc093blByb3BlcnR5LmNhbGwoZW50aXR5LCBrZXkpXG4gICAgICAgICkge1xuICAgICAgICAgIGVudGl0eVtrZXldID0gZW50aXR5W2tleV0uYmluZChlbnRpdHkpO1xuICAgICAgICB9XG4gICAgICB9XG4gICAgICBwcm90byA9IE9iamVjdC5nZXRQcm90b3R5cGVPZihwcm90byk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBzY29wZWRFZmZlY3Qobm9kZTogS05vZGUuS05vZGUsIGZuOiAoKSA9PiB2b2lkKTogKCkgPT4gdm9pZCB7XG4gICAgcmV0dXJuIGVmZmVjdCh0aGlzLnNjb3BlZFJlZnJlc2goZm4sIG5vZGUpKTtcbiAgfVxuXG4gIC8vIEJvdGggZGlyZWN0IGtleWVkIHJlZnJlc2hlcyBhbmQgZWZmZWN0cyBydW4gaW4gdGhlaXIgY2FwdHVyZWQgc2NvcGUuXG4gIC8vIEEgc3luY2hyb25vdXMgZmFpbHVyZSBkdXJpbmcgZWZmZWN0IHNldHVwIG11c3Qgcm9sbCBiYWNrIHRoZSBtb3VudC5cbiAgcHJpdmF0ZSBzY29wZWRSZWZyZXNoKGZuOiAoKSA9PiB2b2lkLCBub2RlPzogS05vZGUuS05vZGUpOiAoKSA9PiB2b2lkIHtcbiAgICBjb25zdCBzY29wZSA9IHRoaXMuaW50ZXJwcmV0ZXIuc2NvcGU7XG4gICAgY29uc3QgbW91bnQgPSBzeW5jTW91bnQ7XG4gICAgY29uc3QgYnJhbmNoID0gdGhpcy5icmFuY2g7XG4gICAgY29uc3QgcmVmcmVzaCA9ICgpOiB2b2lkID0+IHtcbiAgICAgIC8vIEEgaG9vayBpbiBhbm90aGVyIG1vdW50IG1heSB3cml0ZSBvbmUgb2Ygb3VyIHNpZ25hbHMuIFByZXNlcnZlXG4gICAgICAvLyB0aGlzIGJpbmRpbmcncyBxdWV1ZWQgdXBkYXRlIG9yZGVyIGFuZCBpdHMgb3duIGVycm9yIGhhbmRsaW5nLlxuICAgICAgaWYgKHN5bmNNb3VudCAmJiBzeW5jTW91bnQgIT09IG1vdW50KSByZXR1cm4gaW5Nb3VudChyZWZyZXNoLCBudWxsKTtcbiAgICAgIGlmIChub2RlICYmIGJyYW5jaD8uYm91bmRhcnkuYmxvY2tlcikgcmV0dXJuIHJldGFpbkRlcGVuZGVuY2llcygpO1xuICAgICAgdHJ5IHtcbiAgICAgICAgdGhpcy5yZW5kZXJJbihzY29wZSwgYnJhbmNoLCBmbik7XG4gICAgICB9IGNhdGNoIChjYXVzZSkge1xuICAgICAgICBjb25zdCBpbnN0YW5jZSA9IHNjb3BlLmdldChcIiRpbnN0YW5jZVwiKTtcbiAgICAgICAgY29uc3QgZXJyb3IgPSBub2RlID8gYmluZGluZ0Vycm9yKGNhdXNlLCBpbnN0YW5jZSwgbm9kZSwgdGhpcy5tb2RlKSA6IGNhdXNlO1xuICAgICAgICBpZiAobm9kZSAmJiBzeW5jTW91bnQpIHRocm93IGVycm9yO1xuICAgICAgICBiaW5kaW5nRmFpbGVkKGNhdXNlKTtcbiAgICAgICAgdW50cmFja2VkKCgpID0+IGhhbmRsZUVycm9yKGVycm9yLCBcInJlbmRlclwiLCBpbnN0YW5jZSkpO1xuICAgICAgfVxuICAgIH07XG4gICAgcmV0dXJuIHJlZnJlc2g7XG4gIH1cblxuICBwdWJsaWMgdHJhbnNwaWxlKFxuICAgIG5vZGVzOiBLTm9kZS5LTm9kZVtdLFxuICAgIGVudGl0eTogYW55LFxuICAgIGNvbnRhaW5lcjogRWxlbWVudFxuICApOiBOb2RlIHtcbiAgICBjb25zdCBtb3VudCA9IGNsYWltKGNvbnRhaW5lcik7XG4gICAgdGhpcy5kZXN0cm95KGNvbnRhaW5lcik7XG4gICAgaWYgKG1vdW50cy5nZXQoY29udGFpbmVyKSAhPT0gbW91bnQpIHJldHVybiBjb250YWluZXI7XG4gICAgcmVwbGFjZUNoaWxkcmVuKGNvbnRhaW5lcik7XG4gICAgdGhpcy5iaW5kTWV0aG9kcyhlbnRpdHkpO1xuICAgIGNvbnN0IHNjb3BlID0gaW5zdGFuY2VTY29wZShlbnRpdHkpO1xuICAgIHRyeSB7XG4gICAgICB0aGlzLnJlbmRlckluKHNjb3BlLCB1bmRlZmluZWQsICgpID0+IGluTW91bnQoKCkgPT4gdGhpcy5jcmVhdGVTaWJsaW5ncyhub2RlcywgY29udGFpbmVyLCBtb3VudCksIG1vdW50KSk7XG4gICAgICByZXR1cm4gY29udGFpbmVyO1xuICAgIH0gY2F0Y2ggKGVycm9yKSB7XG4gICAgICBpZiAobW91bnRzLmdldChjb250YWluZXIpID09PSBtb3VudCkgdGhpcy5kZXN0cm95KGNvbnRhaW5lcik7XG4gICAgICBpZiAobW91bnRzLmdldChjb250YWluZXIpID09PSBtb3VudCkgcmVwbGFjZUNoaWxkcmVuKGNvbnRhaW5lcik7XG4gICAgICB0aHJvdyBlcnJvcjtcbiAgICB9XG4gIH1cblxuICAvLyBLZWVwIHRoZSBwdWJsaWMgRE9NIHZpc2l0b3Igc2lnbmF0dXJlcy4gSW50ZXJuYWwgdmlzaXRzIGNhbiBhbHNvXG4gIC8vIHRhcmdldCB0aGUgY29tbWVudCByYW5nZSBvZiBhIHN0cnVjdHVyYWwgZGlyZWN0aXZlLlxuICBwdWJsaWMgdmlzaXRFbGVtZW50S05vZGUobm9kZTogS05vZGUuRWxlbWVudCwgcGFyZW50PzogTm9kZSk6IHZvaWQ7XG4gIHB1YmxpYyB2aXNpdEVsZW1lbnRLTm9kZShub2RlOiBLTm9kZS5FbGVtZW50LCBwYXJlbnQ/OiBSZW5kZXJQYXJlbnQpOiB2b2lkIHtcbiAgICB0aGlzLmNyZWF0ZUVsZW1lbnQobm9kZSwgcGFyZW50KTtcbiAgfVxuXG4gIHB1YmxpYyB2aXNpdFRleHRLTm9kZShub2RlOiBLTm9kZS5UZXh0LCBwYXJlbnQ/OiBOb2RlKTogdm9pZDtcbiAgcHVibGljIHZpc2l0VGV4dEtOb2RlKG5vZGU6IEtOb2RlLlRleHQsIHBhcmVudD86IFJlbmRlclBhcmVudCk6IHZvaWQge1xuICAgIGNvbnN0IGR5bmFtaWMgPSBub2RlLnZhbHVlLmluY2x1ZGVzKFwie3tcIik7XG4gICAgY29uc3QgdGV4dCA9IGRvY3VtZW50LmNyZWF0ZVRleHROb2RlKGR5bmFtaWMgPyBcIlwiIDogbm9kZS52YWx1ZSk7XG4gICAgaWYgKCFpbnNlcnQocGFyZW50LCB0ZXh0KSB8fCAhZHluYW1pYykgcmV0dXJuO1xuICAgIGNvbnN0IGJvdW5kYXJ5ID0gdGhpcy5icmFuY2g/LmJvdW5kYXJ5O1xuICAgIGNvbnN0IHN0b3AgPSB0aGlzLnNjb3BlZEVmZmVjdChub2RlLCAoKSA9PiB7XG4gICAgICBjb25zdCBuZXdWYWx1ZSA9IHRoaXMuaW50ZXJwcmV0ZXIucmVuZGVyKG5vZGUudmFsdWUpO1xuICAgICAgY29uc3QgaW5zdGFuY2UgPSB0aGlzLmludGVycHJldGVyLnNjb3BlLmdldChcIiRpbnN0YW5jZVwiKTtcbiAgICAgIHF1ZXVlVXBkYXRlKGluc3RhbmNlLCAoKSA9PiB7XG4gICAgICAgIGlmICghZGlzcG9zZWQodGV4dCkgJiYgIWJvdW5kYXJ5Py5ibG9ja2VyICYmIHRleHQuZGF0YSAhPT0gbmV3VmFsdWUpIHtcbiAgICAgICAgICB0ZXh0LmRhdGEgPSBuZXdWYWx1ZTtcbiAgICAgICAgICBvcHRpb25zQ2hhbmdlZCh0ZXh0LnBhcmVudE5vZGUsIGluc3RhbmNlKTtcbiAgICAgICAgfVxuICAgICAgfSwgdGV4dCk7XG4gICAgfSk7XG4gICAgdHJhY2tFZmZlY3QodGV4dCwgc3RvcCk7XG4gIH1cblxuICBwdWJsaWMgdmlzaXRBdHRyaWJ1dGVLTm9kZShub2RlOiBLTm9kZS5BdHRyaWJ1dGUsIHBhcmVudD86IE5vZGUpOiB2b2lkIHtcbiAgICBpZiAoIXBhcmVudCkgcmV0dXJuO1xuICAgIGNvbnN0IGVsZW1lbnQgPSBwYXJlbnQgYXMgRWxlbWVudDtcbiAgICBpZiAoIW5vZGUudmFsdWUuaW5jbHVkZXMoXCJ7e1wiKSkge1xuICAgICAgZWxlbWVudC5zZXRBdHRyaWJ1dGUobm9kZS5uYW1lLCBub2RlLnZhbHVlKTtcbiAgICAgIHJldHVybjtcbiAgICB9XG4gICAgLy8gQXR0cmlidXRlcyBjYW4gYmUgcmVwbGFjZWQgaW5kZXBlbmRlbnRseSBvZiB0aGVpciBlbGVtZW50LlxuICAgIHRyYWNrRWZmZWN0KGVsZW1lbnQsIHRoaXMuc2NvcGVkRWZmZWN0KG5vZGUsICgpID0+IHtcbiAgICAgIEVsZW1lbnQucHJvdG90eXBlLnNldEF0dHJpYnV0ZS5jYWxsKGVsZW1lbnQsIG5vZGUubmFtZSwgdGhpcy5pbnRlcnByZXRlci5yZW5kZXIobm9kZS52YWx1ZSkpO1xuICAgICAgaWYgKG5vZGUubmFtZSA9PT0gXCJ2YWx1ZVwiKSB2YWx1ZUNoYW5nZWQoZWxlbWVudCwgdGhpcy5pbnRlcnByZXRlci5zY29wZS5nZXQoXCIkaW5zdGFuY2VcIikpO1xuICAgIH0pKTtcbiAgfVxuXG4gIHB1YmxpYyB2aXNpdENvbW1lbnRLTm9kZShfbm9kZTogS05vZGUuQ29tbWVudCwgX3BhcmVudD86IE5vZGUpOiB2b2lkIHtcbiAgICAvLyB0ZW1wbGF0ZSBjb21tZW50cyBhcmUgc3RyaXBwZWQgZnJvbSBET00gb3V0cHV0XG4gIH1cblxuICAvLyBTbG90IGNvbnRlbnRzIGhhdmUgdGhlIGNhbGxlcidzIGxleGljYWwgc2NvcGUgYnV0IGJlbG9uZyB0byB0aGUgYnJhbmNoXG4gIC8vIHRoYXQgcmVuZGVyZWQgdGhlbS4gQ2FycnkgYm90aCB0aHJvdWdoIG5lc3RlZCBzdHJ1Y3R1cmFsIHVwZGF0ZXMuXG4gIHByaXZhdGUgcmVuZGVySW48VD4oc2NvcGU6IFNjb3BlLCBicmFuY2g6IFJldXNlT3duZXIgfCB1bmRlZmluZWQsIHJlbmRlcjogKCkgPT4gVCk6IFQge1xuICAgIGNvbnN0IHByZXZpb3VzID0gdGhpcy5pbnRlcnByZXRlci5zY29wZTtcbiAgICBjb25zdCBlbmNsb3NpbmcgPSB0aGlzLmJyYW5jaDtcbiAgICB0aGlzLmludGVycHJldGVyLnNjb3BlID0gc2NvcGU7XG4gICAgdGhpcy5icmFuY2ggPSBicmFuY2g7XG4gICAgdHJ5IHtcbiAgICAgIHJldHVybiByZW5kZXIoKTtcbiAgICB9IGZpbmFsbHkge1xuICAgICAgdGhpcy5icmFuY2ggPSBlbmNsb3Npbmc7XG4gICAgICB0aGlzLmludGVycHJldGVyLnNjb3BlID0gcHJldmlvdXM7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBkb0lmKGV4cHJlc3Npb25zOiBJZkVsc2VOb2RlW10sIHBhcmVudDogUmVuZGVyUGFyZW50KTogdm9pZCB7XG4gICAgY29uc3QgYm91bmRhcnkgPSBuZXcgQm91bmRhcnkocGFyZW50LCBcImlmXCIsIHRoaXMuYnJhbmNoPy5ib3VuZGFyeSwgdGhpcy5pbnRlcnByZXRlci5zY29wZS5nZXQoXCIkaW5zdGFuY2VcIikpO1xuICAgIGxldCBhY3RpdmU6IEJyYW5jaCB8IHVuZGVmaW5lZDtcblxuICAgIGJvdW5kYXJ5LnRyYWNrKHRoaXMuc2NvcGVkRWZmZWN0KGV4cHJlc3Npb25zWzBdWzFdLCAoKSA9PiB7XG4gICAgICBjb25zdCBwYXJlbnQgPSBuZXcgU2NvcGUodGhpcy5pbnRlcnByZXRlci5zY29wZSk7XG4gICAgICBsZXQgc2NvcGUgPSBwYXJlbnQ7XG4gICAgICBsZXQgbWF0Y2g6IElmRWxzZU5vZGUgfCB1bmRlZmluZWQ7XG4gICAgICBsZXQgc291cmNlOiBLTm9kZS5BdHRyaWJ1dGU7XG4gICAgICB0cnkge1xuICAgICAgICAvLyBBbHRlcm5hdGUgZGVjbGFyYXRpb25zIGFyZSBsb2NhbCB0byB0aGVpciBvd24gY29uZGl0aW9uIGFuZCBib2R5LlxuICAgICAgICBtYXRjaCA9IGV4cHJlc3Npb25zLmZpbmQoKFssIGF0dHIsIGxvY2FsXSkgPT4ge1xuICAgICAgICAgIHNjb3BlID0gbG9jYWwgPyBuZXcgTG9jYWxTY29wZShwYXJlbnQpIDogcGFyZW50O1xuICAgICAgICAgIGlmIChsb2NhbCkge1xuICAgICAgICAgICAgc291cmNlID0gbG9jYWw7XG4gICAgICAgICAgICB0aGlzLmludGVycHJldGVyLmV4ZWN1dGUobG9jYWwudmFsdWUsIHNjb3BlKTtcbiAgICAgICAgICB9XG4gICAgICAgICAgc291cmNlID0gYXR0cjtcbiAgICAgICAgICByZXR1cm4gYXR0ci5uYW1lID09PSBcIkBlbHNlXCIgfHwgdGhpcy5pbnRlcnByZXRlci5leGVjdXRlKGF0dHIudmFsdWUsIHNjb3BlKTtcbiAgICAgICAgfSk7XG4gICAgICB9IGNhdGNoIChlcnJvcikge1xuICAgICAgICAvLyBBIGZhaWxlZCBicmFuY2ggbXVzdCBub3QgbGVhdmUgY29udHJvbHMgYm91bmQgdG8gYSBwcmV2aW91cyBpdGVtLlxuICAgICAgICBxdWV1ZVN0cnVjdHVyZShib3VuZGFyeSwgKCkgPT4ge1xuICAgICAgICAgIGFjdGl2ZSA9IHVuZGVmaW5lZDtcbiAgICAgICAgICBib3VuZGFyeS5jbGVhcigpO1xuICAgICAgICB9KTtcbiAgICAgICAgYmluZGluZ0ZhaWxlZChlcnJvcik7XG4gICAgICAgIHRocm93IGJpbmRpbmdFcnJvcihlcnJvciwgYm91bmRhcnkub3duZXIsIHNvdXJjZSwgdGhpcy5tb2RlKTtcbiAgICAgIH1cbiAgICAgIHF1ZXVlU3RydWN0dXJlKGJvdW5kYXJ5LCAoKSA9PiB7XG4gICAgICAgIGNvbnN0IGZpcnN0ID0gYm91bmRhcnkuc3RhcnQubmV4dFNpYmxpbmc7XG4gICAgICAgIGlmIChhY3RpdmUgJiYgYWN0aXZlLm1hdGNoID09PSBtYXRjaCAmJiAhYWN0aXZlLmZhaWxlZCkge1xuICAgICAgICAgIC8vIFJlZnJlc2ggY29uZGl0aW9uIGFzc2lnbm1lbnRzIHdpdGhvdXQgbG9zaW5nIHRoZSBtb3VudGVkIHJlZmVyZW5jZS5cbiAgICAgICAgICBzY29wZS5zZXQoXCIkcmVmXCIsIGFjdGl2ZS5zY29wZS52YWx1ZXMuJHJlZik7XG4gICAgICAgICAgYWN0aXZlLnNjb3BlLnBhcmVudCA9IHNjb3BlLnBhcmVudDtcbiAgICAgICAgICBhY3RpdmUuc2NvcGUuaW5pdChzY29wZS52YWx1ZXMpO1xuICAgICAgICAgIHJlZnJlc2hDaGlsZHJlbihmaXJzdCwgYm91bmRhcnkuZW5kKTtcbiAgICAgICAgICByZXR1cm47XG4gICAgICAgIH1cbiAgICAgICAgYWN0aXZlID0gdW5kZWZpbmVkO1xuICAgICAgICBib3VuZGFyeS5jbGVhcigpO1xuICAgICAgICBpZiAoIW1hdGNoIHx8IGJvdW5kYXJ5LmRpc3Bvc2VkKSByZXR1cm47XG4gICAgICAgIGNvbnN0IGJyYW5jaCA9IHsgbWF0Y2g6IG1hdGNoLCBzY29wZTogc2NvcGUsIGJvdW5kYXJ5OiBib3VuZGFyeSB9O1xuICAgICAgICB0cnkge1xuICAgICAgICAgIHRoaXMucmVuZGVySW4oc2NvcGUsIGJyYW5jaCwgKCkgPT4gbWF0Y2hbMF0uYWNjZXB0KHRoaXMsIGJvdW5kYXJ5KSk7XG4gICAgICAgICAgaWYgKHNjb3BlLmtleWVkKSBhY3RpdmUgPSBicmFuY2g7XG4gICAgICAgIH0gY2F0Y2ggKGVycm9yKSB7XG4gICAgICAgICAgLy8gQSBmcmFnbWVudCBtYXkgYWxyZWFkeSBoYXZlIG1vdW50ZWQgc2libGluZ3MgYmVmb3JlIGEgY2hpbGQgZmFpbGVkLlxuICAgICAgICAgIGJvdW5kYXJ5LmNsZWFyKCk7XG4gICAgICAgICAgdGhyb3cgZXJyb3I7XG4gICAgICAgIH1cbiAgICAgIH0pO1xuICAgIH0pKTtcbiAgfVxuXG4gIHByaXZhdGUgZG9FYWNoKGVhY2g6IEtOb2RlLkF0dHJpYnV0ZSwgbm9kZTogS05vZGUuRWxlbWVudCwgcGFyZW50OiBSZW5kZXJQYXJlbnQpIHtcbiAgICBjb25zdCBrZXlBdHRyID0gYmluZGluZ3Mobm9kZSkuZGlyZWN0aXZlc1tcIkBrZXlcIl07XG4gICAgY29uc3Qgb3JpZ2luYWxTY29wZSA9IHRoaXMuaW50ZXJwcmV0ZXIuc2NvcGU7XG4gICAgY29uc3QgYm91bmRhcnkgPSBuZXcgQm91bmRhcnkocGFyZW50LCBcImVhY2hcIiwgdGhpcy5icmFuY2g/LmJvdW5kYXJ5LCBvcmlnaW5hbFNjb3BlLmdldChcIiRpbnN0YW5jZVwiKSk7XG4gICAgY29uc3QgbW91bnRlZCA9IGtleUF0dHIgJiYgbmV3IE1hcDx1bmtub3duLCBSb3c+KCk7XG5cbiAgICBjb25zdCBicmFuY2ggPSB7IGJvdW5kYXJ5OiBib3VuZGFyeSB9O1xuICAgIGNvbnN0IHJlbmRlciA9IChzY29wZTogU2NvcGUsIHRhcmdldDogQm91bmRhcnksIG93bmVyID0gYnJhbmNoKSA9PlxuICAgICAgdGhpcy5yZW5kZXJJbihzY29wZSwgb3duZXIsICgpID0+IHRoaXMuY3JlYXRlRWxlbWVudChub2RlLCB0YXJnZXQpKTtcblxuICAgIGJvdW5kYXJ5LnRyYWNrKHRoaXMuc2NvcGVkRWZmZWN0KGVhY2gsICgpID0+IHtcbiAgICAgIGxldCB0YXNrOiAoKSA9PiB2b2lkO1xuICAgICAgdHJ5IHtcbiAgICAgICAgY29uc3QgW25hbWUsIGluZGV4S2V5LCBpdGVyYWJsZV0gPSB0aGlzLmludGVycHJldGVyLmV4ZWN1dGUoZWFjaC52YWx1ZSwgb3JpZ2luYWxTY29wZSwgdHJ1ZSk7XG4gICAgICAgIGxldCBpbmRleCA9IDA7XG4gICAgICAgIGNvbnN0IHJvd1Njb3BlID0gKGl0ZW06IHVua25vd24pID0+IHtcbiAgICAgICAgICBjb25zdCBzY29wZSA9IG5ldyBTY29wZShvcmlnaW5hbFNjb3BlLCB7IFtuYW1lXTogaXRlbSB9LCAhIWtleUF0dHIpO1xuICAgICAgICAgIGlmIChpbmRleEtleSkgc2NvcGUuc2V0KGluZGV4S2V5LCBpbmRleCsrKTtcbiAgICAgICAgICByZXR1cm4gc2NvcGU7XG4gICAgICAgIH07XG5cbiAgICAgICAgLy8gRXZhbHVhdGUga2V5cyB3aGlsZSB0aGUgbG9vcCBlZmZlY3QgaXMgYWN0aXZlIHNvIHNpZ25hbCByZWFkcyBhcmUgdHJhY2tlZC5cbiAgICAgICAgaWYgKGtleUF0dHIpIHtcbiAgICAgICAgICBjb25zdCBwZW5kaW5nID0gbmV3IE1hcDx1bmtub3duLCBTY29wZT4oKTtcbiAgICAgICAgICBmb3IgKGNvbnN0IGl0ZW0gb2YgaXRlcmFibGUpIHtcbiAgICAgICAgICAgIGNvbnN0IHNjb3BlID0gcm93U2NvcGUoaXRlbSk7XG4gICAgICAgICAgICBjb25zdCBrZXkgPSB0aGlzLmludGVycHJldGVyLmV4ZWN1dGUoa2V5QXR0ci52YWx1ZSwgc2NvcGUpO1xuICAgICAgICAgICAgaWYgKHRoaXMubW9kZSA9PT0gXCJkZXZlbG9wbWVudFwiICYmIHBlbmRpbmcuaGFzKGtleSkpIHtcbiAgICAgICAgICAgICAgY29uc29sZS53YXJuKGBbS2FzcGVyXSBEdXBsaWNhdGUga2V5IGRldGVjdGVkIGluIEBlYWNoOiBcIiR7a2V5fVwiLiBVc2UgdW5pcXVlIGtleXMuYCk7XG4gICAgICAgICAgICB9XG4gICAgICAgICAgICBwZW5kaW5nLnNldChrZXksIHNjb3BlKTtcbiAgICAgICAgICB9XG4gICAgICAgICAgdGFzayA9ICgpID0+IHJlY29uY2lsZShib3VuZGFyeSwgbW91bnRlZCwgcGVuZGluZywgbm9kZS5uYW1lID09PSBcInZvaWRcIiB8fCBub2RlLm5hbWUgPT09IFwic2xvdFwiLCByZW5kZXIpO1xuICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgIHRhc2sgPSAoKSA9PiB7XG4gICAgICAgICAgICBib3VuZGFyeS5jbGVhcigpO1xuICAgICAgICAgICAgZm9yIChjb25zdCBpdGVtIG9mIGl0ZXJhYmxlKSB7XG4gICAgICAgICAgICAgIGlmIChib3VuZGFyeS5kaXNwb3NlZCkgYnJlYWs7XG4gICAgICAgICAgICAgIHJlbmRlcihyb3dTY29wZShpdGVtKSwgYm91bmRhcnkpO1xuICAgICAgICAgICAgfVxuICAgICAgICAgIH07XG4gICAgICAgIH1cbiAgICAgIH0gY2F0Y2ggKGVycm9yKSB7XG4gICAgICAgIHF1ZXVlU3RydWN0dXJlKGJvdW5kYXJ5LCAoKSA9PiB7XG4gICAgICAgICAgbW91bnRlZD8uY2xlYXIoKTtcbiAgICAgICAgICBib3VuZGFyeS5jbGVhcigpO1xuICAgICAgICB9KTtcbiAgICAgICAgdGhyb3cgZXJyb3I7XG4gICAgICB9XG4gICAgICBxdWV1ZVN0cnVjdHVyZShib3VuZGFyeSwgdGFzayk7XG4gICAgfSkpO1xuICB9XG5cbiAgcHJpdmF0ZSBjcmVhdGVTaWJsaW5ncyhub2RlczogS05vZGUuS05vZGU8UmVuZGVyUGFyZW50PltdLCBwYXJlbnQ/OiBSZW5kZXJQYXJlbnQsIG1vdW50ID0gbW91bnRzLmdldChwYXJlbnQpKTogdm9pZCB7XG4gICAgbGV0IGN1cnJlbnQgPSAwO1xuICAgIGNvbnN0IGluaXRpYWxTY29wZSA9IHRoaXMuaW50ZXJwcmV0ZXIuc2NvcGU7XG5cbiAgICBjb25zdCBvd25lciA9IGluaXRpYWxTY29wZS5nZXQoXCIkaW5zdGFuY2VcIik/LiRhYm9ydENvbnRyb2xsZXI/LnNpZ25hbDtcbiAgICB3aGlsZSAoY3VycmVudCA8IG5vZGVzLmxlbmd0aCAmJiAhb3duZXI/LmFib3J0ZWQpIHtcbiAgICAgIGlmIChkaXNwb3NlZChwYXJlbnQpIHx8IChtb3VudCAmJiBtb3VudHMuZ2V0KHBhcmVudCkgIT09IG1vdW50KSkgYnJlYWs7XG4gICAgICBjb25zdCBub2RlID0gbm9kZXNbY3VycmVudCsrXTtcbiAgICAgIGlmIChub2RlLnR5cGUgPT09IFwiZWxlbWVudFwiKSB7XG4gICAgICAgIGNvbnN0IGVsID0gbm9kZSBhcyBLTm9kZS5FbGVtZW50O1xuXG4gICAgICAgIC8vIDEuIFByb2Nlc3MgQGxldCAobGVha3MgdG8gc2libGluZ3MgYW5kIGF2YWlsYWJsZSB0byBvdGhlciBkaXJlY3RpdmVzIG9uIHRoaXMgbm9kZSlcbiAgICAgICAgY29uc3QgZGlyZWN0aXZlcyA9IGJpbmRpbmdzKGVsKS5kaXJlY3RpdmVzO1xuICAgICAgICBjb25zdCAkbGV0ID0gZGlyZWN0aXZlc1tcIkBsZXRcIl07XG4gICAgICAgIGlmICgkbGV0KSB7XG4gICAgICAgICAgY29uc3Qgc2NvcGUgPSB0aGlzLmludGVycHJldGVyLnNjb3BlID0gbmV3IExvY2FsU2NvcGUodGhpcy5pbnRlcnByZXRlci5zY29wZSk7XG4gICAgICAgICAgaWYgKGluaXRpYWxTY29wZS5rZXllZCkge1xuICAgICAgICAgICAgLy8gQSBkZWNsYXJhdGlvbiBjYW4gcHJlY2VkZSBhIGZyYWdtZW50IG9yIGFuIGVtcHR5IGNvbmRpdGlvbmFsLlxuICAgICAgICAgICAgLy8gS2VlcCBpdHMgcmVmcmVzaCBpbiBkb2N1bWVudCBvcmRlciBiZWZvcmUgYW55IGRlcGVuZGVudCBiaW5kaW5nLlxuICAgICAgICAgICAgY29uc3QgbWFya2VyOiBCb3VuZE5vZGUgPSBkb2N1bWVudC5jcmVhdGVDb21tZW50KFwibGV0XCIpO1xuICAgICAgICAgICAgbWFya2VyLiRrYXNwZXJSZWZyZXNoID0gdGhpcy5zY29wZWRSZWZyZXNoKCgpID0+IHtcbiAgICAgICAgICAgICAgY29uc3Qgb2xkID0gc2NvcGUudmFsdWVzO1xuICAgICAgICAgICAgICBzY29wZS5pbml0KCk7XG4gICAgICAgICAgICAgIHRyeSB7IHRoaXMuaW50ZXJwcmV0ZXIuZXhlY3V0ZSgkbGV0LnZhbHVlKTsgfVxuICAgICAgICAgICAgICBmaW5hbGx5IHtcbiAgICAgICAgICAgICAgICAvLyBBIGZhaWxlZCBpbml0aWFsaXplciBtdXN0IG5vdCBleHBvc2UgYSBzYW1lLW5hbWVkIHBhcmVudFxuICAgICAgICAgICAgICAgIC8vIGJpbmRpbmcgdG8gYW4gaW5wdXQuIFByZXNlcnZlIHRoZSBlbGVtZW50J3Mgb3duIHJlZmVyZW5jZS5cbiAgICAgICAgICAgICAgICBmb3IgKGNvbnN0IGtleSBvZiBPYmplY3Qua2V5cyhvbGQpKSB7XG4gICAgICAgICAgICAgICAgICBpZiAoIShrZXkgaW4gc2NvcGUudmFsdWVzKSkgc2NvcGUuc2V0KGtleSwga2V5ID09PSBcIiRyZWZcIiA/IG9sZFtrZXldIDogdW5kZWZpbmVkKTtcbiAgICAgICAgICAgICAgICB9XG4gICAgICAgICAgICAgIH1cbiAgICAgICAgICAgIH0pO1xuICAgICAgICAgICAgaWYgKCFpbnNlcnQocGFyZW50LCBtYXJrZXIsIG1vdW50KSkgYnJlYWs7XG4gICAgICAgICAgICB1bnRyYWNrZWQoKCkgPT4gdGhpcy5pbnRlcnByZXRlci5leGVjdXRlKCRsZXQudmFsdWUpKTtcbiAgICAgICAgICB9IGVsc2UgdGhpcy5pbnRlcnByZXRlci5leGVjdXRlKCRsZXQudmFsdWUpO1xuICAgICAgICB9XG5cbiAgICAgICAgLy8gMi4gVmFsaWRhdGlvbjogU3RydWN0dXJhbCBkaXJlY3RpdmVzIGFyZSBtdXR1YWxseSBleGNsdXNpdmVcbiAgICAgICAgY29uc3QgaWZBdHRyID0gZGlyZWN0aXZlc1tcIkBpZlwiXTtcbiAgICAgICAgY29uc3QgZWxzZWlmQXR0ciA9IGRpcmVjdGl2ZXNbXCJAZWxzZWlmXCJdO1xuICAgICAgICBjb25zdCBlbHNlQXR0ciA9IGRpcmVjdGl2ZXNbXCJAZWxzZVwiXTtcbiAgICAgICAgY29uc3QgJGVhY2ggPSBkaXJlY3RpdmVzW1wiQGVhY2hcIl07XG5cbiAgICAgICAgaWYgKHRoaXMubW9kZSA9PT0gXCJkZXZlbG9wbWVudFwiKSB7XG4gICAgICAgICAgY29uc3Qgc3RydWN0dXJhbENvdW50ID0gW2lmQXR0ciwgZWxzZWlmQXR0ciwgZWxzZUF0dHIsICRlYWNoXS5maWx0ZXIoYSA9PiBhKS5sZW5ndGg7XG4gICAgICAgICAgaWYgKHN0cnVjdHVyYWxDb3VudCA+IDEpIHtcbiAgICAgICAgICAgIHRoaXMuZXJyb3IoS0Vycm9yQ29kZS5NVUxUSVBMRV9TVFJVQ1RVUkFMX0RJUkVDVElWRVMsIHt9LCBlbC5uYW1lKTtcbiAgICAgICAgICB9XG4gICAgICAgIH1cblxuICAgICAgICAvLyAzLiBQcm9jZXNzIHN0cnVjdHVyYWwgZGlyZWN0aXZlcyAob25lIHdpbGwgbWF0Y2ggYW5kIGNvbnRpbnVlKVxuICAgICAgICBpZiAoJGVhY2gpIHtcbiAgICAgICAgICB0aGlzLmRvRWFjaCgkZWFjaCwgZWwsIHBhcmVudCEpO1xuICAgICAgICAgIGNvbnRpbnVlO1xuICAgICAgICB9XG5cbiAgICAgICAgaWYgKGlmQXR0cikge1xuICAgICAgICAgIGNvbnN0IGV4cHJlc3Npb25zOiBJZkVsc2VOb2RlW10gPSBbW2VsLCBpZkF0dHJdXTtcblxuICAgICAgICAgIHdoaWxlIChjdXJyZW50IDwgbm9kZXMubGVuZ3RoKSB7XG4gICAgICAgICAgICBjb25zdCBuZXh0ID0gbm9kZXNbY3VycmVudF07XG4gICAgICAgICAgICBpZiAobmV4dC50eXBlICE9PSBcImVsZW1lbnRcIikgYnJlYWs7XG4gICAgICAgICAgICBjb25zdCBhdHRycyA9IGJpbmRpbmdzKG5leHQgYXMgS05vZGUuRWxlbWVudCkuZGlyZWN0aXZlcztcbiAgICAgICAgICAgIGNvbnN0IGF0dHIgPSBhdHRyc1tcIkBlbHNlaWZcIl0gPz8gYXR0cnNbXCJAZWxzZVwiXTtcbiAgICAgICAgICAgIGlmIChhdHRyKSB7XG4gICAgICAgICAgICAgIGV4cHJlc3Npb25zLnB1c2goW25leHQgYXMgS05vZGUuRWxlbWVudCwgYXR0ciwgYXR0cnNbXCJAbGV0XCJdXSk7XG4gICAgICAgICAgICAgIGN1cnJlbnQgKz0gMTtcbiAgICAgICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgICAgIGJyZWFrO1xuICAgICAgICAgICAgfVxuICAgICAgICAgIH1cblxuICAgICAgICAgIHRoaXMuZG9JZihleHByZXNzaW9ucywgcGFyZW50ISk7XG4gICAgICAgICAgY29udGludWU7XG4gICAgICAgIH1cbiAgICAgICAgY29uc3QgbWlzcGxhY2VkID0gZWxzZWlmQXR0ciA/PyBlbHNlQXR0cjtcbiAgICAgICAgaWYgKG1pc3BsYWNlZCkge1xuICAgICAgICAgIHRoaXMuZXJyb3IoS0Vycm9yQ29kZS5NSVNQTEFDRURfQ09ORElUSU9OQUwsIHsgbmFtZTogbWlzcGxhY2VkLm5hbWUuc2xpY2UoMSkgfSwgZWwubmFtZSk7XG4gICAgICAgIH1cbiAgICAgIH1cbiAgICAgIG5vZGUuYWNjZXB0KHRoaXMsIHBhcmVudCk7XG4gICAgfVxuXG4gICAgdGhpcy5pbnRlcnByZXRlci5zY29wZSA9IGluaXRpYWxTY29wZTtcbiAgfVxuXG4gIHByaXZhdGUgY3JlYXRlSW5zdGFuY2UoQ2xhc3M6IENvbXBvbmVudENsYXNzLCBob3N0OiBOb2RlLCBhcmdzOiBSZWNvcmQ8c3RyaW5nLCB1bmtub3duPikge1xuICAgIC8vIEZpZWxkIGluaXRpYWxpemVycyBjYW4gc3Vic2NyaWJlIGJlZm9yZSB0aGUgY29uc3RydWN0b3IgcmV0dXJucy5cbiAgICBjb25zdCBvd25lciA9IG5ldyBBYm9ydENvbnRyb2xsZXIoKTtcbiAgICB0cnkge1xuICAgICAgY29uc3QgaW5zdGFuY2UgPSB1bnRyYWNrZWQoKCkgPT4gbmV3IENsYXNzKHtcbiAgICAgICAgYXJnczogYXJncywgcmVmOiBob3N0LCB0cmFuc3BpbGVyOiB0aGlzLCAkYWJvcnRDb250cm9sbGVyOiBvd25lcixcbiAgICAgIH0pKTtcbiAgICAgIHRoaXMuYmluZE1ldGhvZHMoaW5zdGFuY2UpO1xuICAgICAgKGhvc3QgYXMgQm91bmROb2RlKS4ka2FzcGVySW5zdGFuY2UgPSBpbnN0YW5jZTtcbiAgICAgIGlmICgoaG9zdCBhcyBCb3VuZE5vZGUpLiRrYXNwZXJFZmZlY3RzID09PSBudWxsKSBkZXN0cm95SW5zdGFuY2UoaG9zdCk7XG4gICAgICByZXR1cm4gaW5zdGFuY2U7XG4gICAgfSBjYXRjaCAoZXJyb3IpIHtcbiAgICAgIGFib3J0T3duZXIob3duZXIpO1xuICAgICAgdGhyb3cgZXJyb3I7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBjcmVhdGVFbGVtZW50KG5vZGU6IEtOb2RlLkVsZW1lbnQsIHBhcmVudD86IFJlbmRlclBhcmVudCk6IE5vZGUgfCB1bmRlZmluZWQge1xuICAgIGxldCBlbGVtZW50OiBIVE1MRWxlbWVudDtcbiAgICBjb25zdCBtb3VudCA9IG1vdW50cy5nZXQocGFyZW50KTtcbiAgICBjb25zdCByZXN0b3JlU2NvcGUgPSB0aGlzLmludGVycHJldGVyLnNjb3BlO1xuICAgIHRyeSB7XG4gICAgICBjb25zdCBhdHRycyA9IGJpbmRpbmdzKG5vZGUpO1xuICAgICAgaWYgKG5vZGUubmFtZSA9PT0gXCJzbG90XCIpIHtcbiAgICAgICAgLy8gUHJvamVjdCBpbiB0aGUgY2FsbGVyJ3MgbGV4aWNhbCBzY29wZS4gVGhlIHNhbWUgZmluYWxseSBibG9ja1xuICAgICAgICAvLyByZXN0b3JlcyBvdXIgc2NvcGUgZm9yIHNsb3RzLCBlbGVtZW50cyBhbmQgY29tcG9uZW50cy5cbiAgICAgICAgY29uc3QgbmFtZSA9IGF0dHJzLmRpcmVjdGl2ZXNbXCJAbmFtZVwiXT8udmFsdWUgPz8gXCJkZWZhdWx0XCI7XG4gICAgICAgIGNvbnN0IHNsb3QgPSByZXN0b3JlU2NvcGUuZ2V0KFwiJHNsb3RzXCIpPy5bbmFtZV07XG4gICAgICAgIGlmIChzbG90KSB7XG4gICAgICAgICAgdGhpcy5pbnRlcnByZXRlci5zY29wZSA9IHJlc3RvcmVTY29wZS5jYWxsZXIgPz8gcmVzdG9yZVNjb3BlO1xuICAgICAgICAgIHRoaXMuY3JlYXRlU2libGluZ3Moc2xvdCwgcGFyZW50KTtcbiAgICAgICAgfVxuICAgICAgICByZXR1cm4gdW5kZWZpbmVkO1xuICAgICAgfVxuXG4gICAgICBpZiAobm9kZS5uYW1lID09PSBcInZvaWRcIikge1xuICAgICAgICBpZiAoIW5vZGUuc2VsZikgdGhpcy5jcmVhdGVTaWJsaW5ncyhub2RlLmNoaWxkcmVuLCBwYXJlbnQpO1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG5cbiAgICAgIGVsZW1lbnQgPSBkb2N1bWVudC5jcmVhdGVFbGVtZW50KG5vZGUubmFtZSk7XG4gICAgICBpZiAoZWxlbWVudCBpbnN0YW5jZW9mIEhUTUxTZWxlY3RFbGVtZW50IHx8IHNlbGVjdGlvbi5oYXMocGFyZW50IGluc3RhbmNlb2YgQm91bmRhcnkgPyBwYXJlbnQucGFyZW50IDogcGFyZW50KSkge1xuICAgICAgICBzZWxlY3Rpb24uYWRkKGVsZW1lbnQpO1xuICAgICAgfVxuICAgICAgcmVzdG9yZVNjb3BlLnNldChcIiRyZWZcIiwgZWxlbWVudCk7XG5cbiAgICAgIGlmICh0aGlzLnJlZ2lzdHJ5W25vZGUubmFtZV0pIHtcbiAgICAgICAgY29uc3QgYXJnc0F0dHIgPSBhdHRycy5hcmdzO1xuICAgICAgICBjb25zdCBhcmdzID0gdW50cmFja2VkKCgpID0+IHRoaXMuY3JlYXRlQ29tcG9uZW50QXJncyhhcmdzQXR0cikpO1xuICAgICAgICBjb25zdCBzbG90cyA9IGNhcHR1cmVTbG90cyhub2RlLmNoaWxkcmVuKTtcblxuICAgICAgICBpZiAoIWluc2VydChwYXJlbnQsIGVsZW1lbnQsIG1vdW50KSkgcmV0dXJuO1xuXG4gICAgICAgIGlmIChhcmdzQXR0ci5sZW5ndGggJiYgcmVzdG9yZVNjb3BlLmtleWVkKSB7XG4gICAgICAgICAga2V5ZWRBcmdzLmFkZChhcmdzKTtcbiAgICAgICAgICAoZWxlbWVudCBhcyBCb3VuZE5vZGUpLiRrYXNwZXJSZWZyZXNoID0gdGhpcy5zY29wZWRSZWZyZXNoKCgpID0+IHtcbiAgICAgICAgICAgIE9iamVjdC5hc3NpZ24oYXJncywgdGhpcy5jcmVhdGVDb21wb25lbnRBcmdzKGFyZ3NBdHRyKSk7XG4gICAgICAgICAgfSk7XG4gICAgICAgIH1cblxuICAgICAgICBjb25zdCBlbnRyeSA9IHRoaXMucmVnaXN0cnlbbm9kZS5uYW1lXTtcbiAgICAgICAgaWYgKGVudHJ5Py5sYXp5KSB7XG4gICAgICAgICAgY29uc3QgYnJhbmNoID0gdGhpcy5icmFuY2g7XG4gICAgICAgICAgbW91bnRMYXp5KHRoaXMsIGVsZW1lbnQsIGVudHJ5LCByZXN0b3JlU2NvcGUsIGJyYW5jaCwgKGNscywgZmFsbGJhY2ssIGF0dGFjaGVkKSA9PiB7XG4gICAgICAgICAgICBjb25zdCBub2RlcyA9IGZhbGxiYWNrID8gcGFyc2VDb21wb25lbnQoY2xzKSA6IGVudHJ5Lm5vZGVzO1xuICAgICAgICAgICAgY29uc3Qgb3duZXIgPSBmYWxsYmFjayAmJiBicmFuY2ggPyB7IGJvdW5kYXJ5OiBicmFuY2guYm91bmRhcnkgfSA6IGJyYW5jaDtcbiAgICAgICAgICAgIGNvbnN0IGluc3RhbmNlID0gdGhpcy5jcmVhdGVJbnN0YW5jZShjbHMsIGVsZW1lbnQsIGZhbGxiYWNrID8ge30gOiBhcmdzKTtcbiAgICAgICAgICAgIGlmIChhdHRhY2hlZCgpKSB0aGlzLnJlbmRlckNvbXBvbmVudEluc3RhbmNlKGluc3RhbmNlLCBub2RlcywgZWxlbWVudCwgcmVzdG9yZVNjb3BlLCBzbG90cywgb3duZXIpO1xuICAgICAgICAgIH0pO1xuICAgICAgICAgIHJldHVybiBlbGVtZW50O1xuICAgICAgICB9XG5cbiAgICAgICAgaWYgKGVudHJ5Py5jb21wb25lbnQpIHtcbiAgICAgICAgICBjb25zdCBjb21wb25lbnQgPSB0aGlzLmNyZWF0ZUluc3RhbmNlKGVudHJ5LmNvbXBvbmVudCBhcyBDb21wb25lbnRDbGFzcywgZWxlbWVudCwgYXJncyk7XG4gICAgICAgICAgaWYgKG5vZGUubmFtZSA9PT0gXCJyb3V0ZXJcIiAmJiBjb21wb25lbnQgaW5zdGFuY2VvZiBSb3V0ZXIpIHtcbiAgICAgICAgICAgIGNvbnN0IHJvdXRlU2NvcGUgPSBuZXcgU2NvcGUocmVzdG9yZVNjb3BlLCBjb21wb25lbnQpO1xuICAgICAgICAgICAgY29tcG9uZW50LnNldFJvdXRlcyh0aGlzLmV4dHJhY3RSb3V0ZXMobm9kZS5jaGlsZHJlbiwgdW5kZWZpbmVkLCByb3V0ZVNjb3BlKSk7XG4gICAgICAgICAgfVxuXG4gICAgICAgICAgdGhpcy5yZW5kZXJDb21wb25lbnRJbnN0YW5jZShjb21wb25lbnQsIHRoaXMucmVzb2x2ZU5vZGVzKG5vZGUubmFtZSksIGVsZW1lbnQsIHJlc3RvcmVTY29wZSwgc2xvdHMpO1xuICAgICAgICB9XG4gICAgICAgIHJldHVybiBlbGVtZW50O1xuICAgICAgfVxuXG4gICAgICBmb3IgKGNvbnN0IGV2ZW50IG9mIGF0dHJzLmV2ZW50cykgdGhpcy5jcmVhdGVFdmVudExpc3RlbmVyKGVsZW1lbnQsIGV2ZW50KTtcbiAgICAgIGZvciAoY29uc3QgYXR0ciBvZiBhdHRycy5wbGFpbikgYXR0ci5hY2NlcHQodGhpcywgZWxlbWVudCk7XG4gICAgICBmb3IgKGNvbnN0IGF0dHIgb2YgYXR0cnMuc2hvcnRoYW5kKSB7XG4gICAgICAgIGNvbnN0IGluc3RhbmNlID0gcmVzdG9yZVNjb3BlLmdldChcIiRpbnN0YW5jZVwiKTtcbiAgICAgICAgY29uc3QgYm91bmRhcnkgPSB0aGlzLmJyYW5jaD8uYm91bmRhcnk7XG4gICAgICAgIGNvbnN0IHdyaXRlID0gYXR0cmlidXRlV3JpdGVyKGVsZW1lbnQsIGF0dHIubmFtZS5zbGljZSgxKSwgaW5zdGFuY2UpO1xuICAgICAgICB0cmFja0VmZmVjdChlbGVtZW50LCB0aGlzLnNjb3BlZEVmZmVjdChhdHRyLCAoKSA9PiB7XG4gICAgICAgICAgY29uc3QgdmFsdWUgPSB0aGlzLmludGVycHJldGVyLmV4ZWN1dGUoYXR0ci52YWx1ZSk7XG4gICAgICAgICAgcXVldWVVcGRhdGUoaW5zdGFuY2UsICgpID0+IHtcbiAgICAgICAgICAgIGlmICghZGlzcG9zZWQoZWxlbWVudCkgJiYgIWJvdW5kYXJ5Py5ibG9ja2VyKSB3cml0ZSh2YWx1ZSk7XG4gICAgICAgICAgfSwgd3JpdGUpO1xuICAgICAgICB9KSk7XG4gICAgICB9XG5cbiAgICAgIGlmICghaW5zZXJ0KHBhcmVudCwgZWxlbWVudCwgbW91bnQpKSByZXR1cm47XG5cbiAgICAgIGNvbnN0IHJlZkF0dHIgPSBhdHRycy5kaXJlY3RpdmVzW1wiQHJlZlwiXTtcbiAgICAgIGlmIChyZWZBdHRyKSB7XG4gICAgICAgIGNvbnN0IHByb3BOYW1lID0gcmVmQXR0ci52YWx1ZS50cmltKCk7XG4gICAgICAgIGNvbnN0IGluc3RhbmNlID0gdGhpcy5pbnRlcnByZXRlci5zY29wZS5nZXQoXCIkaW5zdGFuY2VcIik7XG4gICAgICAgIGlmIChpbnN0YW5jZSkge1xuICAgICAgICAgIGluc3RhbmNlW3Byb3BOYW1lXSA9IGVsZW1lbnQ7XG4gICAgICAgICAgdHJhY2tFZmZlY3QoZWxlbWVudCwgKCkgPT4ge1xuICAgICAgICAgICAgdHJ5IHtcbiAgICAgICAgICAgICAgaWYgKGluc3RhbmNlW3Byb3BOYW1lXSA9PT0gZWxlbWVudCkgaW5zdGFuY2VbcHJvcE5hbWVdID0gdW5kZWZpbmVkO1xuICAgICAgICAgICAgfSBjYXRjaCAoZXJyb3IpIHtcbiAgICAgICAgICAgICAgaGFuZGxlRXJyb3IoZXJyb3IsIFwicmVuZGVyXCIsIGluc3RhbmNlKTtcbiAgICAgICAgICAgIH1cbiAgICAgICAgICB9KTtcbiAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICB0aGlzLmludGVycHJldGVyLnNjb3BlLnNldChwcm9wTmFtZSwgZWxlbWVudCk7XG4gICAgICAgIH1cbiAgICAgIH1cblxuICAgICAgaWYgKCFub2RlLnNlbGYpIHRoaXMuY3JlYXRlU2libGluZ3Mobm9kZS5jaGlsZHJlbiwgZWxlbWVudCk7XG4gICAgICBjb25zdCBiaW5kaW5nID0gYXR0cnMuZGlyZWN0aXZlc1tcIkBiaW5kXCJdO1xuICAgICAgaWYgKGJpbmRpbmcpIHtcbiAgICAgICAgYmluZENvbnRyb2woZWxlbWVudCwgKCkgPT4gdGhpcy5pbnRlcnByZXRlci5leGVjdXRlKGJpbmRpbmcudmFsdWUpLCBmbiA9PiB0aGlzLnNjb3BlZEVmZmVjdChiaW5kaW5nLCBmbikpO1xuICAgICAgfVxuICAgICAgLy8gU2VsZWN0cyBjYW5ub3QgYXBwbHkgdGhlIGluaXRpYWwgdmFsdWUgdW50aWwgdGhlaXIgb3B0aW9ucyBleGlzdC5cbiAgICAgIGlmICghYmluZGluZyAmJiBlbGVtZW50IGluc3RhbmNlb2YgSFRNTFNlbGVjdEVsZW1lbnQpIHN5bmNDb250cm9sKGVsZW1lbnQpO1xuICAgICAgcmV0dXJuIGVsZW1lbnQ7XG4gICAgfSBjYXRjaCAoZSkge1xuICAgICAgLy8gQXR0cmlidXRlIGJpbmRpbmdzIG1heSBhbHJlYWR5IGV4aXN0IGJlZm9yZSB0aGUgZWxlbWVudCBpcyBpbnNlcnRlZC5cbiAgICAgIGlmIChlbGVtZW50KSByZW1vdmVOb2RlKGVsZW1lbnQpO1xuICAgICAgdGhyb3cgZWxlbWVudEVycm9yKGUsIG5vZGUubmFtZSk7XG4gICAgfSBmaW5hbGx5IHtcbiAgICAgIHRoaXMuaW50ZXJwcmV0ZXIuc2NvcGUgPSByZXN0b3JlU2NvcGU7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBjcmVhdGVDb21wb25lbnRBcmdzKGFyZ3M6IEtOb2RlLkF0dHJpYnV0ZVtdKTogUmVjb3JkPHN0cmluZywgYW55PiB7XG4gICAgY29uc3QgcmVzdWx0OiBSZWNvcmQ8c3RyaW5nLCBhbnk+ID0ge307XG4gICAgZm9yIChjb25zdCBhcmcgb2YgYXJncykge1xuICAgICAgY29uc3Qga2V5ID0gYXJnLm5hbWUuc3BsaXQoXCI6XCIpWzFdO1xuICAgICAgaWYgKHRoaXMubW9kZSA9PT0gXCJkZXZlbG9wbWVudFwiICYmIC9eb24vaS50ZXN0KGtleSkgJiZcbiAgICAgICAgICAvXlxccypbXFx3JC5dK1xccypcXCguKlxcKVxccyokLy50ZXN0KGFyZy52YWx1ZSkgJiYgIWFyZy52YWx1ZS5pbmNsdWRlcyhcIj0+XCIpKSB7XG4gICAgICAgIGNvbnNvbGUud2FybihgW0thc3Blcl0gQDoke2tleX09XCIke2FyZy52YWx1ZX1cIiBydW5zIGR1cmluZyByZW5kZXIuIFBhc3MgYSBoYW5kbGVyLmApO1xuICAgICAgfVxuICAgICAgcmVzdWx0W2tleV0gPSB0aGlzLmludGVycHJldGVyLmV4ZWN1dGUoYXJnLnZhbHVlKTtcbiAgICB9XG4gICAgcmV0dXJuIHJlc3VsdDtcbiAgfVxuXG4gIC8vIEEgcGVuZGluZyByZXN1bHQgbXVzdCBub3QgaG9sZCB0aGUgZXZlbnQncyByb3cgc2NvcGUgYWZ0ZXIgcmVtb3ZhbC5cbiAgcHJpdmF0ZSBldmVudFJlcG9ydGVyKGluc3RhbmNlOiBDb21wb25lbnQsIGF0dHI6IEtOb2RlLkF0dHJpYnV0ZSkge1xuICAgIHJldHVybiAoZXJyb3I6IHVua25vd24pID0+IGhhbmRsZUVycm9yKGJpbmRpbmdFcnJvcihlcnJvciwgaW5zdGFuY2UsIGF0dHIsIHRoaXMubW9kZSksIFwiZXZlbnRcIiwgaW5zdGFuY2UpO1xuICB9XG5cbiAgcHJpdmF0ZSBjcmVhdGVFdmVudExpc3RlbmVyKGVsZW1lbnQ6IE5vZGUsIGF0dHI6IEtOb2RlLkF0dHJpYnV0ZSk6IHZvaWQge1xuICAgIGNvbnN0IG93bmVyID0gdGhpcy5pbnRlcnByZXRlci5zY29wZTtcbiAgICBjb25zdCBpbnN0YW5jZSA9IG93bmVyLmdldChcIiRpbnN0YW5jZVwiKTtcbiAgICBiaW5kRXZlbnQoZWxlbWVudCwgYXR0ci5uYW1lLCBpbnN0YW5jZT8uJGFib3J0Q29udHJvbGxlcj8uc2lnbmFsLCBldmVudCA9PiB7XG4gICAgICBjb25zdCBsaXN0ZW5lclNjb3BlID0gbmV3IENhbGxiYWNrU2NvcGUob3duZXIsIHsgJGV2ZW50OiBldmVudCB9KTtcbiAgICAgIGNvbnN0IHJlcG9ydCA9IHRoaXMuZXZlbnRSZXBvcnRlcihpbnN0YW5jZSwgYXR0cik7XG4gICAgICB0cnkge1xuICAgICAgICB0aGlzLmludGVycHJldGVyLmV4ZWN1dGUoYXR0ci52YWx1ZSwgbGlzdGVuZXJTY29wZSwgZmFsc2UsIHJlc3VsdCA9PiBvYnNlcnZlUmVzdWx0KHJlc3VsdCwgaW5zdGFuY2UsIHJlcG9ydCkpO1xuICAgICAgfSBjYXRjaCAoZXJyb3IpIHtcbiAgICAgICAgcmVwb3J0KGVycm9yKTtcbiAgICAgIH1cbiAgICB9KTtcbiAgfVxuXG4gIC8vIFRoZSBkZXZlbG9wbWVudCBob3QtcmVwbGFjZW1lbnQgZW5naW5lIGRpc3Bvc2VzIGEgaG9zdCBpbmRlcGVuZGVudGx5LlxuICBwcml2YXRlIGRlc3Ryb3lJbnN0YW5jZShub2RlOiBOb2RlKSB7IGRlc3Ryb3lJbnN0YW5jZShub2RlKTsgfVxuXG4gIHB1YmxpYyBkZXN0cm95KGNvbnRhaW5lcjogRWxlbWVudCk6IHZvaWQge1xuICAgIGZvciAoY29uc3QgY2hpbGQgb2YgQXJyYXkuZnJvbShjaGlsZE5vZGVzKGNvbnRhaW5lcikpKSBkZXN0cm95Tm9kZShjaGlsZCk7XG4gIH1cblxuICBwdWJsaWMgbW91bnRSb290KGNvbnRhaW5lcjogRWxlbWVudCwgdGFnOiBzdHJpbmcsIGFyZ3M6IFJlY29yZDxzdHJpbmcsIHVua25vd24+ID0ge30pIHtcbiAgICBjb25zdCBub2RlcyA9IHRoaXMucmVzb2x2ZU5vZGVzKHRhZyk7XG4gICAgY29uc3QgQ2xhc3MgPSB0aGlzLnJlZ2lzdHJ5W3RhZ10uY29tcG9uZW50IGFzIENvbXBvbmVudENsYXNzO1xuICAgIHJldHVybiB0aGlzLm1vdW50SG9zdChjb250YWluZXIsIHRhZywgQ2xhc3MsIGFyZ3MsIG5vZGVzKTtcbiAgfVxuXG4gIHB1YmxpYyBtb3VudENvbXBvbmVudChDbGFzczogQ29tcG9uZW50Q2xhc3MsIGNvbnRhaW5lcjogSFRNTEVsZW1lbnQsIHBhcmFtczogUmVjb3JkPHN0cmluZywgc3RyaW5nPiA9IHt9LCBjdXJyZW50PzogKCkgPT4gYm9vbGVhbik6IHZvaWQge1xuICAgIGNvbnN0IG5vZGVzID0gcGFyc2VDb21wb25lbnQoQ2xhc3MpO1xuICAgIHRoaXMubW91bnRIb3N0KGNvbnRhaW5lciwgXCJkaXZcIiwgQ2xhc3MsIHsgcGFyYW1zOiBwYXJhbXMgfSwgbm9kZXMsIGN1cnJlbnQpO1xuICB9XG5cbiAgcHJpdmF0ZSBtb3VudEhvc3QoY29udGFpbmVyOiBFbGVtZW50LCB0YWc6IHN0cmluZywgQ2xhc3M6IENvbXBvbmVudENsYXNzLCBhcmdzOiBSZWNvcmQ8c3RyaW5nLCB1bmtub3duPiwgbm9kZXM6IEtOb2RlLktOb2RlW10sIGN1cnJlbnQ/OiAoKSA9PiBib29sZWFuKSB7XG4gICAgY29uc3QgaG9zdCA9IGRvY3VtZW50LmNyZWF0ZUVsZW1lbnQodGFnKTtcbiAgICBjb25zdCBtb3VudCA9IGNsYWltKGNvbnRhaW5lcik7XG4gICAgY29uc3Qgc3RhbGUgPSAoKSA9PiBtb3VudHMuZ2V0KGNvbnRhaW5lcikgIT09IG1vdW50IHx8IChjdXJyZW50ICYmICFjdXJyZW50KCkpO1xuICAgIGNvbnN0IGluc3RhbmNlID0gdGhpcy5jcmVhdGVJbnN0YW5jZShDbGFzcywgaG9zdCwgYXJncyk7XG4gICAgLy8gQSBjb25zdHJ1Y3RvciBvciBvbkRlc3Ryb3kgaG9vayBjYW4gc3luY2hyb25vdXNseSBuYXZpZ2F0ZSBhZ2Fpbi5cbiAgICBpZiAoc3RhbGUoKSkge1xuICAgICAgdGhpcy5kZXN0cm95SW5zdGFuY2UoaG9zdCk7XG4gICAgICByZXR1cm47XG4gICAgfVxuICAgIGNvbnN0IHByZXZpb3VzID0gZmlyc3RDaGlsZChjb250YWluZXIpO1xuICAgIHRoaXMuZGVzdHJveShjb250YWluZXIpO1xuICAgIGlmIChzdGFsZSgpKSB7XG4gICAgICBpZiAocHJldmlvdXMpIGRldGFjaChwcmV2aW91cywgY29udGFpbmVyKTtcbiAgICAgIHRoaXMuZGVzdHJveUluc3RhbmNlKGhvc3QpO1xuICAgICAgcmV0dXJuO1xuICAgIH1cbiAgICByZXBsYWNlQ2hpbGRyZW4oY29udGFpbmVyLCBob3N0KTtcbiAgICB0cnkge1xuICAgICAgdGhpcy5yZW5kZXJDb21wb25lbnRJbnN0YW5jZShpbnN0YW5jZSwgbm9kZXMsIGhvc3QpO1xuICAgICAgcmV0dXJuIGluc3RhbmNlO1xuICAgIH0gY2F0Y2ggKGVycm9yKSB7XG4gICAgICBkZXRhY2goaG9zdCk7XG4gICAgICB0aHJvdyBlcnJvcjtcbiAgICB9XG4gIH1cblxuICBwdWJsaWMgZXh0cmFjdFJvdXRlcyhjaGlsZHJlbjogS05vZGUuS05vZGVbXSwgcGFyZW50R3VhcmQ/OiAoKSA9PiBQcm9taXNlPGJvb2xlYW4+LCBzY29wZT86IFNjb3BlKTogUm91dGVDb25maWdbXSB7XG4gICAgcmV0dXJuIHRlbXBsYXRlUm91dGVzKGNoaWxkcmVuLCBzb3VyY2UgPT4gdGhpcy5pbnRlcnByZXRlci5leGVjdXRlKHNvdXJjZSwgc2NvcGUpLCBwYXJlbnRHdWFyZCA/IFtwYXJlbnRHdWFyZF0gOiBbXSk7XG4gIH1cblxuICBwdWJsaWMgdmlzaXREb2N0eXBlS05vZGUoX25vZGU6IEtOb2RlLkRvY3R5cGUpOiB2b2lkIHtcbiAgICByZXR1cm47XG4gICAgLy8gcmV0dXJuIGRvY3VtZW50LmltcGxlbWVudGF0aW9uLmNyZWF0ZURvY3VtZW50VHlwZShcImh0bWxcIiwgXCJcIiwgXCJcIik7XG4gIH1cblxuICBwdWJsaWMgZXJyb3IoY29kZTogS0Vycm9yQ29kZVR5cGUsIGFyZ3M6IGFueSwgdGFnTmFtZT86IHN0cmluZyk6IHZvaWQge1xuICAgIGlmICh0eXBlb2YgYXJncyA9PT0gXCJzdHJpbmdcIikgYXJncyA9IHsgbWVzc2FnZTogYXJncy5yZXBsYWNlKFwiUnVudGltZSBFcnJvcjogXCIsIFwiXCIpIH07XG4gICAgdGhyb3cgbmV3IEthc3BlckVycm9yKGNvZGUsIGFyZ3MsIHsgdGFnOiB0YWdOYW1lIH0pO1xuICB9XG59XG4iLCJpbXBvcnQgeyBDb21wb25lbnRDbGFzcywgQ29tcG9uZW50UmVnaXN0cnkgfSBmcm9tIFwiLi9jb21wb25lbnRcIjtcbmltcG9ydCB7IFRlbXBsYXRlUGFyc2VyIH0gZnJvbSBcIi4vdGVtcGxhdGUtcGFyc2VyXCI7XG5pbXBvcnQgeyBUcmFuc3BpbGVyIH0gZnJvbSBcIi4vdHJhbnNwaWxlclwiO1xuaW1wb3J0ICogYXMgS0Vycm9yQ29kZSBmcm9tIFwiLi90eXBlcy9jb2Rlc1wiO1xuaW1wb3J0IHsgS2FzcGVyRXJyb3IgfSBmcm9tIFwiLi90eXBlcy9lcnJvclwiO1xuaW1wb3J0IHR5cGUgeyBFcnJvckhhbmRsZXJGbiB9IGZyb20gXCIuL2Vycm9yLWhhbmRsZXJcIjtcblxuZnVuY3Rpb24gaW1wb3J0ZWQobTogUmVjb3JkPHN0cmluZywgQ29tcG9uZW50Q2xhc3M+KSB7XG4gIHJldHVybiBPYmplY3QudmFsdWVzKG0pWzBdO1xufVxuXG5leHBvcnQgZnVuY3Rpb24gbGF6eShcbiAgaW1wb3J0ZXI6ICgpID0+IFByb21pc2U8UmVjb3JkPHN0cmluZywgQ29tcG9uZW50Q2xhc3M+PlxuKTogeyBjb21wb25lbnQ6ICgpID0+IFByb21pc2U8Q29tcG9uZW50Q2xhc3M+OyBsYXp5OiB0cnVlIH0ge1xuICByZXR1cm4ge1xuICAgIGxhenk6IHRydWUsXG4gICAgY29tcG9uZW50OiAoKSA9PiBpbXBvcnRlcigpLnRoZW4oaW1wb3J0ZWQpLFxuICB9O1xufVxuXG5leHBvcnQgZnVuY3Rpb24gZXhlY3V0ZShzb3VyY2U6IHN0cmluZyk6IHN0cmluZyB7XG4gIGNvbnN0IHBhcnNlciA9IG5ldyBUZW1wbGF0ZVBhcnNlcigpO1xuICB0cnkge1xuICAgIGNvbnN0IG5vZGVzID0gcGFyc2VyLnBhcnNlKHNvdXJjZSk7XG4gICAgcmV0dXJuIEpTT04uc3RyaW5naWZ5KG5vZGVzKTtcbiAgfSBjYXRjaCAoZSkge1xuICAgIHJldHVybiBKU09OLnN0cmluZ2lmeShbZSBpbnN0YW5jZW9mIEVycm9yID8gZS5tZXNzYWdlIDogU3RyaW5nKGUpXSk7XG4gIH1cbn1cblxuZXhwb3J0IGZ1bmN0aW9uIHRyYW5zcGlsZShcbiAgc291cmNlOiBzdHJpbmcsXG4gIGVudGl0eT86IHsgW2tleTogc3RyaW5nXTogYW55IH0sXG4gIGNvbnRhaW5lcj86IEhUTUxFbGVtZW50LFxuICByZWdpc3RyeT86IENvbXBvbmVudFJlZ2lzdHJ5XG4pOiBOb2RlIHtcbiAgY29uc3QgcGFyc2VyID0gbmV3IFRlbXBsYXRlUGFyc2VyKCk7XG4gIGNvbnN0IG5vZGVzID0gcGFyc2VyLnBhcnNlKHNvdXJjZSk7XG4gIGNvbnN0IHRyYW5zcGlsZXIgPSBuZXcgVHJhbnNwaWxlcih7IHJlZ2lzdHJ5OiByZWdpc3RyeSB8fCB7fSB9KTtcbiAgY29uc3QgcmVzdWx0ID0gdHJhbnNwaWxlci50cmFuc3BpbGUobm9kZXMsIGVudGl0eSB8fCB7fSwgY29udGFpbmVyKTtcbiAgcmV0dXJuIHJlc3VsdDtcbn1cblxuZXhwb3J0IGludGVyZmFjZSBLYXNwZXJDb25maWcge1xuICByb290Pzogc3RyaW5nIHwgSFRNTEVsZW1lbnQ7XG4gIGVudHJ5Pzogc3RyaW5nO1xuICBhcmdzPzogUmVjb3JkPHN0cmluZywgdW5rbm93bj47XG4gIHJlZ2lzdHJ5OiBDb21wb25lbnRSZWdpc3RyeTtcbiAgbW9kZT86IFwiZGV2ZWxvcG1lbnRcIiB8IFwicHJvZHVjdGlvblwiO1xuICBvbkVycm9yPzogRXJyb3JIYW5kbGVyRm47XG59XG5cbmV4cG9ydCBmdW5jdGlvbiBib290c3RyYXAoY29uZmlnOiBLYXNwZXJDb25maWcpIHtcbiAgY29uc3Qgcm9vdCA9XG4gICAgdHlwZW9mIGNvbmZpZy5yb290ID09PSBcInN0cmluZ1wiXG4gICAgICA/IGRvY3VtZW50LnF1ZXJ5U2VsZWN0b3IoY29uZmlnLnJvb3QpXG4gICAgICA6IGNvbmZpZy5yb290O1xuXG4gIGlmICghcm9vdCkge1xuICAgIHRocm93IG5ldyBLYXNwZXJFcnJvcihcbiAgICAgIEtFcnJvckNvZGUuUk9PVF9FTEVNRU5UX05PVF9GT1VORCxcbiAgICAgIHsgcm9vdDogY29uZmlnLnJvb3QgfVxuICAgICk7XG4gIH1cblxuICBjb25zdCBlbnRyeVRhZyA9IGNvbmZpZy5lbnRyeSB8fCBcImthc3Blci1hcHBcIjtcbiAgaWYgKCFjb25maWcucmVnaXN0cnlbZW50cnlUYWddKSB7XG4gICAgdGhyb3cgbmV3IEthc3BlckVycm9yKFxuICAgICAgS0Vycm9yQ29kZS5FTlRSWV9DT01QT05FTlRfTk9UX0ZPVU5ELFxuICAgICAgeyB0YWc6IGVudHJ5VGFnIH1cbiAgICApO1xuICB9XG5cbiAgY29uc3QgdHJhbnNwaWxlciA9IG5ldyBUcmFuc3BpbGVyKHsgcmVnaXN0cnk6IGNvbmZpZy5yZWdpc3RyeSwgb25FcnJvcjogY29uZmlnLm9uRXJyb3IgfSk7XG5cbiAgaWYgKGNvbmZpZy5tb2RlKSB7XG4gICAgdHJhbnNwaWxlci5tb2RlID0gY29uZmlnLm1vZGU7XG4gIH1cblxuICByZXR1cm4gdHJhbnNwaWxlci5tb3VudFJvb3Qocm9vdCwgZW50cnlUYWcsIGNvbmZpZy5hcmdzKTtcbn1cbiIsImltcG9ydCB0eXBlIHsgQ29tcG9uZW50LCBDb21wb25lbnRDbGFzcywgQ29tcG9uZW50UmVnaXN0cnkgfSBmcm9tIFwiLi9jb21wb25lbnRcIjtcbmltcG9ydCB7IGJvb3RzdHJhcCB9IGZyb20gXCIuL2thc3BlclwiO1xuaW1wb3J0IHsgc2lnbmFsLCB0eXBlIFNpZ25hbCB9IGZyb20gXCIuL3NpZ25hbFwiO1xuXG5leHBvcnQgaW50ZXJmYWNlIEVsZW1lbnRPcHRpb25zIHtcbiAgYXR0cmlidXRlcz86IHJlYWRvbmx5IHN0cmluZ1tdO1xuICByZWdpc3RyeT86IENvbXBvbmVudFJlZ2lzdHJ5O1xuICBtb2RlPzogXCJkZXZlbG9wbWVudFwiIHwgXCJwcm9kdWN0aW9uXCI7XG59XG5cbi8qKiBBZGFwdCBhIGNvbXBvbmVudCB0byB0aGUgbmF0aXZlIEN1c3RvbSBFbGVtZW50cyByZWdpc3RyeSBpbiBhIGJyb3dzZXIuICovXG5leHBvcnQgZnVuY3Rpb24ga2FzcGVyRWxlbWVudChjb21wb25lbnQ6IENvbXBvbmVudENsYXNzLCBvcHRpb25zOiBFbGVtZW50T3B0aW9ucyA9IHt9KTogdHlwZW9mIEhUTUxFbGVtZW50IHtcbiAgY29uc3QgbmFtZXMgPSBbLi4ubmV3IFNldChvcHRpb25zLmF0dHJpYnV0ZXMgPz8gW10pXTtcbiAgcmV0dXJuIGNsYXNzIGV4dGVuZHMgSFRNTEVsZW1lbnQge1xuICAgIHN0YXRpYyBvYnNlcnZlZEF0dHJpYnV0ZXMgPSBuYW1lcztcbiAgICBwcml2YXRlIGFwcD86IENvbXBvbmVudDtcbiAgICBwcml2YXRlIG1vdW50aW5nID0gZmFsc2U7XG4gICAgcHJpdmF0ZSBpbnB1dHM6IFJlY29yZDxzdHJpbmcsIFNpZ25hbDxzdHJpbmcgfCBudWxsPj4gPSBPYmplY3QuY3JlYXRlKG51bGwpO1xuXG4gICAgY29ubmVjdGVkQ2FsbGJhY2soKSB7XG4gICAgICBpZiAodGhpcy5tb3VudGluZyB8fCAhdGhpcy5pc0Nvbm5lY3RlZCkgcmV0dXJuO1xuICAgICAgLy8gQW4gZW5jbG9zaW5nIGFwcCBjYW4gdGVhciBkb3duIG91ciBob3N0IGJlZm9yZSBkaXNjb25uZWN0IHNldHRsZXMuXG4gICAgICBpZiAodGhpcy5hcHAgJiYgIXRoaXMuYXBwLiRhYm9ydENvbnRyb2xsZXIuc2lnbmFsLmFib3J0ZWQpIHJldHVybjtcbiAgICAgIHRoaXMubW91bnRpbmcgPSB0cnVlO1xuICAgICAgdGhpcy5hcHAgPSB1bmRlZmluZWQ7XG4gICAgICB0aGlzLmlucHV0cyA9IE9iamVjdC5jcmVhdGUobnVsbCk7XG4gICAgICB0cnkge1xuICAgICAgICBmb3IgKGNvbnN0IG5hbWUgb2YgbmFtZXMpIHRoaXMuaW5wdXRzW25hbWVdID0gc2lnbmFsKHRoaXMuZ2V0QXR0cmlidXRlKG5hbWUpKTtcbiAgICAgICAgdGhpcy5hcHAgPSBib290c3RyYXAoe1xuICAgICAgICAgIHJvb3Q6IHRoaXMsXG4gICAgICAgICAgZW50cnk6IFwia2FzcGVyXCIsXG4gICAgICAgICAgcmVnaXN0cnk6IHsgLi4ub3B0aW9ucy5yZWdpc3RyeSwga2FzcGVyOiB7IGNvbXBvbmVudDogY29tcG9uZW50IH0gfSxcbiAgICAgICAgICBhcmdzOiB0aGlzLmlucHV0cyxcbiAgICAgICAgICBtb2RlOiBvcHRpb25zLm1vZGUsXG4gICAgICAgIH0pO1xuICAgICAgfSBmaW5hbGx5IHtcbiAgICAgICAgdGhpcy5tb3VudGluZyA9IGZhbHNlO1xuICAgICAgfVxuICAgIH1cblxuICAgIGF0dHJpYnV0ZUNoYW5nZWRDYWxsYmFjayhuYW1lOiBzdHJpbmcsIF9vbGRWYWx1ZTogc3RyaW5nIHwgbnVsbCwgdmFsdWU6IHN0cmluZyB8IG51bGwpIHtcbiAgICAgIGlmICh0aGlzLmlucHV0c1tuYW1lXSkgdGhpcy5pbnB1dHNbbmFtZV0udmFsdWUgPSB2YWx1ZTtcbiAgICB9XG5cbiAgICBkaXNjb25uZWN0ZWRDYWxsYmFjaygpIHtcbiAgICAgIC8vIEEgc3luY2hyb25vdXMgRE9NIG1vdmUgYWxzbyB0cmlnZ2VycyBkaXNjb25uZWN0IGFuZCByZWNvbm5lY3QuXG4gICAgICBjb25zdCBwcmV2aW91cyA9IHRoaXMuYXBwO1xuICAgICAgcXVldWVNaWNyb3Rhc2soKCkgPT4ge1xuICAgICAgICBjb25zdCBhcHAgPSB0aGlzLmFwcDtcbiAgICAgICAgaWYgKCFhcHApIHJldHVybjtcbiAgICAgICAgaWYgKHRoaXMuaXNDb25uZWN0ZWQpIHtcbiAgICAgICAgICBpZiAoYXBwID09PSBwcmV2aW91cyAmJiBhcHAuJGFib3J0Q29udHJvbGxlci5zaWduYWwuYWJvcnRlZCkgdGhpcy5jb25uZWN0ZWRDYWxsYmFjaygpO1xuICAgICAgICAgIHJldHVybjtcbiAgICAgICAgfVxuICAgICAgICB0aGlzLmFwcCA9IHVuZGVmaW5lZDtcbiAgICAgICAgdGhpcy5pbnB1dHMgPSBPYmplY3QuY3JlYXRlKG51bGwpO1xuICAgICAgICBhcHAudHJhbnNwaWxlcj8uZGVzdHJveSh0aGlzKTtcbiAgICAgICAgLy8gQSBkZXN0cm95IGhvb2sgbWF5IGhhdmUgcmVjb25uZWN0ZWQgYW5kIG1vdW50ZWQgYSBzdWNjZXNzb3IuXG4gICAgICAgIGlmICghdGhpcy5hcHApIHRoaXMucmVwbGFjZUNoaWxkcmVuKCk7XG4gICAgICB9KTtcbiAgICB9XG4gIH07XG59XG4iXSwibmFtZXMiOlsic2V0dGxlIiwicGVuZGluZyIsInNpZ25hbCIsImhpc3RvcnkiLCJmbHVzaCIsIktFcnJvckNvZGUuQ0lSQ1VMQVJfQ09NUFVURUQiLCJ3YXRjaCIsImRpc3Bvc2VkIiwiZmFpbHVyZXMiLCJyYXdFZmZlY3QiLCJyYXdDb21wdXRlZCIsIlNldCIsIlRlbXBsYXRlIiwiU3RyaW5nIiwiTnVtYmVyIiwiUGlwZWxpbmUiLCJEZWJ1ZyIsIk5ldyIsIlR5cGVvZiIsIlZvaWQiLCJUb2tlblR5cGUuRW9mIiwiS0Vycm9yQ29kZS5VTkVYUEVDVEVEX1RPS0VOIiwiVG9rZW5UeXBlLklkZW50aWZpZXIiLCJUb2tlblR5cGUuV2l0aCIsIlRva2VuVHlwZS5PZiIsIkV4cHIuRWFjaCIsIlRva2VuVHlwZS5TZW1pY29sb24iLCJUb2tlblR5cGUuRXF1YWwiLCJFeHByLkJpbmFyeSIsIkV4cHIuVmFyaWFibGUiLCJFeHByLkFzc2lnbiIsIkV4cHIuR2V0IiwiRXhwci5TZXQiLCJLRXJyb3JDb2RlLklOVkFMSURfTFZBTFVFIiwiVG9rZW5UeXBlLlBpcGVsaW5lIiwiRXhwci5QaXBlbGluZSIsIlRva2VuVHlwZS5RdWVzdGlvbiIsIlRva2VuVHlwZS5Db2xvbiIsIkV4cHIuVGVybmFyeSIsIlRva2VuVHlwZS5RdWVzdGlvblF1ZXN0aW9uIiwiRXhwci5OdWxsQ29hbGVzY2luZyIsIk5vZGUiLCJUb2tlblR5cGUuQW5kIiwiVG9rZW5UeXBlLk9yIiwiRXhwci5Mb2dpY2FsIiwiVG9rZW5UeXBlLlR5cGVvZiIsIlRva2VuVHlwZS5NaW51cyIsIlRva2VuVHlwZS5CYW5nIiwiVG9rZW5UeXBlLlRpbGRlIiwiVG9rZW5UeXBlLkRvbGxhciIsIlRva2VuVHlwZS5QbHVzUGx1cyIsIlRva2VuVHlwZS5NaW51c01pbnVzIiwiRXhwci5UeXBlb2YiLCJFeHByLlVuYXJ5IiwiRXhwci5Qb3N0Zml4IiwiVG9rZW5UeXBlLk5ldyIsIlRva2VuVHlwZS5RdWVzdGlvbkRvdCIsIlRva2VuVHlwZS5MZWZ0UGFyZW4iLCJUb2tlblR5cGUuUmlnaHRQYXJlbiIsIkV4cHIuTmV3IiwiRXhwci5DYWxsIiwiVG9rZW5UeXBlLkxlZnRCcmFja2V0IiwiVG9rZW5UeXBlLlJpZ2h0QnJhY2tldCIsIlRva2VuVHlwZS5Eb3QiLCJFeHByLktleSIsIlRva2VuVHlwZS5Db21tYSIsIlRva2VuVHlwZS5BcnJvdyIsIlRva2VuVHlwZS5Eb3REb3REb3QiLCJFeHByLlNwcmVhZCIsIlRva2VuVHlwZS5SaWdodEJyYWNlIiwiVG9rZW5UeXBlLkZhbHNlIiwiRXhwci5MaXRlcmFsIiwiVG9rZW5UeXBlLlRydWUiLCJUb2tlblR5cGUuTnVsbCIsIlRva2VuVHlwZS5VbmRlZmluZWQiLCJUb2tlblR5cGUuTnVtYmVyIiwiVG9rZW5UeXBlLlN0cmluZyIsIlRva2VuVHlwZS5UZW1wbGF0ZSIsIkV4cHIuVGVtcGxhdGUiLCJFeHByLkFycm93RnVuY3Rpb24iLCJFeHByLkdyb3VwaW5nIiwiVG9rZW5UeXBlLkxlZnRCcmFjZSIsIkV4cHIuTGlzdCIsIlRva2VuVHlwZS5Wb2lkIiwiRXhwci5Wb2lkIiwiVG9rZW5UeXBlLkRlYnVnIiwiRXhwci5EZWJ1ZyIsIktFcnJvckNvZGUuRVhQRUNURURfRVhQUkVTU0lPTiIsIkV4cHIuRGljdGlvbmFyeSIsIktFcnJvckNvZGUuSU5WQUxJRF9ESUNUSU9OQVJZX0tFWSIsIktFcnJvckNvZGUuVU5URVJNSU5BVEVEX1NUUklORyIsIlV0aWxzLmlzRGlnaXQiLCJVdGlscy5pc0FscGhhTnVtZXJpYyIsIlV0aWxzLmlzQWxwaGEiLCJLRXJyb3JDb2RlLlVOVEVSTUlOQVRFRF9DT01NRU5UIiwiS0Vycm9yQ29kZS5VTkVYUEVDVEVEX0NIQVJBQ1RFUiIsImltcG9ydGVkIiwiUGFyc2VyIiwiS0Vycm9yQ29kZS5OT1RfQV9GVU5DVElPTiIsIktFcnJvckNvZGUuSU5WQUxJRF9QUkVGSVhfUlZBTFVFIiwiS0Vycm9yQ29kZS5JTlZBTElEX1BPU1RGSVhfTFZBTFVFIiwiVG9rZW5UeXBlLk1pbnVzRXF1YWwiLCJUb2tlblR5cGUuU2xhc2giLCJUb2tlblR5cGUuU2xhc2hFcXVhbCIsIlRva2VuVHlwZS5TdGFyIiwiVG9rZW5UeXBlLlN0YXJFcXVhbCIsIlRva2VuVHlwZS5QZXJjZW50IiwiVG9rZW5UeXBlLlBlcmNlbnRFcXVhbCIsIlRva2VuVHlwZS5QbHVzIiwiVG9rZW5UeXBlLlBsdXNFcXVhbCIsIlRva2VuVHlwZS5QaXBlIiwiVG9rZW5UeXBlLkNhcmV0IiwiVG9rZW5UeXBlLkdyZWF0ZXIiLCJUb2tlblR5cGUuR3JlYXRlckVxdWFsIiwiVG9rZW5UeXBlLkxlc3MiLCJUb2tlblR5cGUuTGVzc0VxdWFsIiwiVG9rZW5UeXBlLkVxdWFsRXF1YWwiLCJUb2tlblR5cGUuRXF1YWxFcXVhbEVxdWFsIiwiVG9rZW5UeXBlLkJhbmdFcXVhbCIsIlRva2VuVHlwZS5CYW5nRXF1YWxFcXVhbCIsIlRva2VuVHlwZS5JbnN0YW5jZW9mIiwiVG9rZW5UeXBlLkluIiwiVG9rZW5UeXBlLkxlZnRTaGlmdCIsIlRva2VuVHlwZS5SaWdodFNoaWZ0IiwiS0Vycm9yQ29kZS5VTktOT1dOX0JJTkFSWV9PUEVSQVRPUiIsIktFcnJvckNvZGUuVU5LTk9XTl9VTkFSWV9PUEVSQVRPUiIsIktFcnJvckNvZGUuTk9UX0FfQ0xBU1MiLCJvYnNlcnZlIiwiRWxlbWVudCIsIktFcnJvckNvZGUuVU5FWFBFQ1RFRF9FT0YiLCJLRXJyb3JDb2RlLlVORVhQRUNURURfQ0xPU0lOR19UQUciLCJOb2RlLkRvY3R5cGUiLCJLRXJyb3JDb2RlLkVYUEVDVEVEX0NMT1NJTkdfVEFHIiwiS0Vycm9yQ29kZS5FWFBFQ1RFRF9UQUdfTkFNRSIsIktFcnJvckNvZGUuRVhQRUNURURfQ0xPU0lOR19CUkFDS0VUIiwiTm9kZS5FbGVtZW50IiwiS0Vycm9yQ29kZS5CTEFOS19BVFRSSUJVVEVfTkFNRSIsIk5vZGUuQXR0cmlidXRlIiwiTm9kZS5UZXh0IiwiY2F1c2UiLCJLRXJyb3JDb2RlLlJVTlRJTUVfRVJST1IiLCJlZmZlY3RzIiwiS0Vycm9yQ29kZS5NSVNTSU5HX1JFUVVJUkVEX0FUVFIiLCJyZW1vdmUiLCJmYWlsdXJlIiwiY29udGVudCIsInBhcmVudCIsIktFcnJvckNvZGUuTVVMVElQTEVfU1RSVUNUVVJBTF9ESVJFQ1RJVkVTIiwiS0Vycm9yQ29kZS5NSVNQTEFDRURfQ09ORElUSU9OQUwiLCJLRXJyb3JDb2RlLlJPT1RfRUxFTUVOVF9OT1RfRk9VTkQiLCJLRXJyb3JDb2RlLkVOVFJZX0NPTVBPTkVOVF9OT1RfRk9VTkQiXSwibWFwcGluZ3MiOiJBQVdBLElBQUksZ0JBQXVDO0FBTzNDLFNBQVMsVUFBVSxPQUFnQjtBQUNqQyxNQUFJO0FBQUUsV0FBTyxpQkFBaUIsUUFBUSxRQUFRLElBQUksTUFBTSxPQUFPLEtBQUssQ0FBQztBQUFBLEVBQUcsUUFDbEU7QUFBRSxXQUFPLElBQUksTUFBTSxlQUFlO0FBQUEsRUFBRztBQUM3QztBQUdBLE1BQU0sK0JBQStCLFFBQUE7QUFJckMsU0FBUyxPQUFPLEtBQXNCLE9BQWdCO0FBQ3BELFFBQU0sUUFBUSxJQUFJLE1BQUE7QUFDbEIsTUFBSSxnQkFBZ0IsSUFBSSxLQUFLLEdBQUcsSUFBSSxHQUFHLElBQUksS0FBSztBQUNsRDtBQUlBLGVBQWVBLFNBQU8sUUFBaUIsUUFBZ0I7QUFDckQsTUFBSTtBQUFFLFVBQU07QUFBQSxFQUFRLFNBQVMsT0FBTztBQUFFLFdBQU8sS0FBSztBQUFBLEVBQUc7QUFDdkQ7QUFFQSxTQUFTLGNBQWMsT0FBMkIsT0FBZ0I7QUFDaEUsY0FBWSxPQUFPLFVBQVUsS0FBSztBQUNwQztBQUVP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
