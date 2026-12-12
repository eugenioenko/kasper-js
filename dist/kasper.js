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
//# sourceMappingURL=data:application/json;charset=utf-8;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoia2FzcGVyLmpzIiwic291cmNlcyI6WyIuLi9zcmMvZXJyb3ItaGFuZGxlci50cyIsIi4uL3NyYy9hYm9ydC50cyIsIi4uL3NyYy90eXBlcy9jb2Rlcy50cyIsIi4uL3NyYy90eXBlcy9lcnJvci1jb2Rlcy50cyIsIi4uL3NyYy90eXBlcy9lcnJvci50cyIsIi4uL3NyYy9zaWduYWwudHMiLCIuLi9zcmMvcmVzb3VyY2UudHMiLCIuLi9zcmMvY29tcG9uZW50LnRzIiwiLi4vc3JjL3R5cGVzL2V4cHJlc3Npb25zLnRzIiwiLi4vc3JjL3R5cGVzL3Rva2VuLnRzIiwiLi4vc3JjL3R5cGVzL3Rva2VuLWlkcy50cyIsIi4uL3NyYy9leHByZXNzaW9uLXBhcnNlci50cyIsIi4uL3NyYy9pbnRlcnBvbGF0aW9uLnRzIiwiLi4vc3JjL3V0aWxzLnRzIiwiLi4vc3JjL3NjYW5uZXIudHMiLCIuLi9zcmMvc2NvcGUudHMiLCIuLi9zcmMvaW50ZXJwcmV0ZXIudHMiLCIuLi9zcmMvdHlwZXMvbm9kZXMudHMiLCIuLi9zcmMvdGVtcGxhdGUtcGFyc2VyLnRzIiwiLi4vc3JjL2RpYWdub3N0aWNzLnRzIiwiLi4vc3JjL2RvbS1saWZlY3ljbGUudHMiLCIuLi9zcmMvcm91dGVyLnRzIiwiLi4vc3JjL2V2ZW50cy50cyIsIi4uL3NyYy9zY2hlZHVsZXIudHMiLCIuLi9zcmMvY29udHJvbHMudHMiLCIuLi9zcmMvYXR0cmlidXRlcy50cyIsIi4uL3NyYy9sYXp5LnRzIiwiLi4vc3JjL2JvdW5kYXJ5LnRzIiwiLi4vc3JjL2tleWVkLnRzIiwiLi4vc3JjL3RlbXBsYXRlLWJpbmRpbmdzLnRzIiwiLi4vc3JjL3RyYW5zcGlsZXIudHMiLCIuLi9zcmMva2FzcGVyLnRzIiwiLi4vc3JjL2VsZW1lbnRzLnRzIl0sInNvdXJjZXNDb250ZW50IjpbIi8vLyA8cmVmZXJlbmNlIGxpYj1cImVzMjAyMS53ZWFrcmVmXCIgLz5cblxuaW1wb3J0IHR5cGUgeyBDb21wb25lbnQgfSBmcm9tIFwiLi9jb21wb25lbnRcIjtcblxuZXhwb3J0IHR5cGUgRXJyb3JQaGFzZSA9ICdyZW5kZXInIHwgJ3dhdGNoZXInIHwgJ2V2ZW50JztcblxuZXhwb3J0IHR5cGUgRXJyb3JIYW5kbGVyRm4gPSAoXG4gIGVycm9yOiBFcnJvcixcbiAgY29udGV4dDogeyBjb21wb25lbnQ/OiBhbnk7IHBoYXNlOiBFcnJvclBoYXNlIH1cbikgPT4gdm9pZDtcblxubGV0IGdsb2JhbEhhbmRsZXI6IEVycm9ySGFuZGxlckZuIHwgbnVsbCA9IG51bGw7XG5cbmV4cG9ydCBmdW5jdGlvbiBzZXRFcnJvckhhbmRsZXIoaGFuZGxlcjogRXJyb3JIYW5kbGVyRm4gfCB1bmRlZmluZWQpOiB2b2lkIHtcbiAgZ2xvYmFsSGFuZGxlciA9IGhhbmRsZXIgPz8gbnVsbDtcbn1cblxuLy8gVGhyb3duIHZhbHVlcyBtYXkgbGFjayBhIHByb3RvdHlwZSBvciB0aHJvdyBkdXJpbmcgY29udmVyc2lvbi5cbmZ1bmN0aW9uIG5vcm1hbGl6ZShlcnJvcjogdW5rbm93bikge1xuICB0cnkgeyByZXR1cm4gZXJyb3IgaW5zdGFuY2VvZiBFcnJvciA/IGVycm9yIDogbmV3IEVycm9yKFN0cmluZyhlcnJvcikpOyB9XG4gIGNhdGNoIHsgcmV0dXJuIG5ldyBFcnJvcihcIlVua25vd24gZXJyb3JcIik7IH1cbn1cblxudHlwZSBSZXBvcnQgPSAoZXJyb3I6IHVua25vd24pID0+IHZvaWQ7XG5jb25zdCBoYW5kbGVycyA9IC8qIEBfX1BVUkVfXyAqLyBuZXcgV2Vha01hcDxvYmplY3QsIFdlYWtNYXA8V2Vha1JlZjxvYmplY3Q+LCBSZXBvcnQ+PigpO1xuXG4vLyBBIHBlbmRpbmcgcHJvbWlzZSBjYW4gb3V0bGl2ZSBhbiBlbnRpcmUgYXBwLiBLZWVwIHRoZSByZXBvcnRlciBhbGl2ZSBvbmx5XG4vLyB3aGlsZSBib3RoIGl0cyBvd25lciBhbmQgdGhpcyBwYXJ0aWN1bGFyIHByb21pc2UgcmVhY3Rpb24gYXJlIHJlYWNoYWJsZS5cbmZ1bmN0aW9uIHJlamVjdChyZWY6IFdlYWtSZWY8b2JqZWN0PiwgZXJyb3I6IHVua25vd24pIHtcbiAgY29uc3Qgb3duZXIgPSByZWYuZGVyZWYoKTtcbiAgaWYgKG93bmVyKSBoYW5kbGVycy5nZXQob3duZXIpPy5nZXQocmVmKT8uKGVycm9yKTtcbn1cblxuLy8gS2VlcCBhd2FpdCBpbiBpdHMgb3duIGZyYW1lIHNvIGEgc3VzcGVuZGVkIGNvbnRpbnVhdGlvbiBjYW5ub3QgcmV0YWluIHRoZVxuLy8gb3duZXIuIE5hdGl2ZSBhc3NpbWlsYXRpb24gYWxzbyBoYW5kbGVzIHRoZW5hYmxlcyB3aXRob3V0IHJlYWRpbmcgdGhlbiB0d2ljZS5cbmFzeW5jIGZ1bmN0aW9uIHNldHRsZShyZXN1bHQ6IHVua25vd24sIHJlcG9ydDogUmVwb3J0KSB7XG4gIHRyeSB7IGF3YWl0IHJlc3VsdDsgfSBjYXRjaCAoZXJyb3IpIHsgcmVwb3J0KGVycm9yKTsgfVxufVxuXG5mdW5jdGlvbiByZW5kZXJGYWlsdXJlKG93bmVyOiBvYmplY3QgfCB1bmRlZmluZWQsIGVycm9yOiB1bmtub3duKSB7XG4gIGhhbmRsZUVycm9yKGVycm9yLCBcInJlbmRlclwiLCBvd25lcik7XG59XG5cbmV4cG9ydCBmdW5jdGlvbiBvYnNlcnZlUmVzdWx0KHJlc3VsdDogdW5rbm93biwgb3duZXI/OiBvYmplY3QsIHJlcG9ydD86IFJlcG9ydCkge1xuICBpZiAoIXJlc3VsdCB8fCAodHlwZW9mIHJlc3VsdCAhPT0gXCJvYmplY3RcIiAmJiB0eXBlb2YgcmVzdWx0ICE9PSBcImZ1bmN0aW9uXCIpKSByZXR1cm47XG4gIC8vIEF2b2lkIHNjaGVkdWxpbmcgd29yayBmb3Igc3luY2hyb25vdXMgb2JqZWN0IHJlc3VsdHMuIEZvciBhIGN1c3RvbVxuICAvLyB0aGVuYWJsZSwgcmVhZCB0aGUgbWV0aG9kIG9uY2UgYW5kIGtlZXAgb25seSBpdHMgYWRvcHRlZCBwcm9taXNlLlxuICB0cnkge1xuICAgIGlmICghKHJlc3VsdCBpbnN0YW5jZW9mIFByb21pc2UpKSB7XG4gICAgICBjb25zdCB0aGVuID0gKHJlc3VsdCBhcyBQcm9taXNlTGlrZTx1bmtub3duPikudGhlbjtcbiAgICAgIGlmICh0eXBlb2YgdGhlbiAhPT0gXCJmdW5jdGlvblwiKSByZXR1cm47XG4gICAgICByZXN1bHQgPSBQcm9taXNlLnJlc29sdmUoeyB0aGVuOiBGdW5jdGlvbi5wcm90b3R5cGUuYmluZC5jYWxsKHRoZW4sIHJlc3VsdCkgfSk7XG4gICAgfVxuICB9IGNhdGNoIChlcnJvcikge1xuICAgIHJlc3VsdCA9IFByb21pc2UucmVqZWN0KGVycm9yKTtcbiAgfVxuICByZXBvcnQgPz89IHJlbmRlckZhaWx1cmUuYmluZChudWxsLCBvd25lcik7XG4gIGlmIChvd25lciAmJiB0eXBlb2YgV2Vha1JlZiAhPT0gXCJ1bmRlZmluZWRcIikge1xuICAgIGxldCBwZW5kaW5nID0gaGFuZGxlcnMuZ2V0KG93bmVyKTtcbiAgICBpZiAoIXBlbmRpbmcpIGhhbmRsZXJzLnNldChvd25lciwgcGVuZGluZyA9IG5ldyBXZWFrTWFwKCkpO1xuICAgIGNvbnN0IHJlZiA9IG5ldyBXZWFrUmVmKG93bmVyKTtcbiAgICBwZW5kaW5nLnNldChyZWYsIHJlcG9ydCk7XG4gICAgLy8gQSBjbG9zdXJlIGhlcmUgY2FuIGNhcHR1cmUgb3duZXIgYWZ0ZXIgbWluaWZpZXIgaW5saW5pbmcuXG4gICAgcmVwb3J0ID0gcmVqZWN0LmJpbmQobnVsbCwgcmVmKTtcbiAgfVxuICB2b2lkIHNldHRsZShyZXN1bHQsIHJlcG9ydCk7XG59XG5cbmV4cG9ydCBmdW5jdGlvbiBydW5UYXNrKGluc3RhbmNlOiBDb21wb25lbnQgfCB1bmRlZmluZWQsIHRhc2s6ICgoKSA9PiB2b2lkKSB8IFwib25DaGFuZ2VzXCIgfCBcIm9uUmVuZGVyXCIgfCBcIm9uRGVzdHJveVwiKSB7XG4gIHRyeSB7XG4gICAgb2JzZXJ2ZVJlc3VsdCh0eXBlb2YgdGFzayA9PT0gXCJmdW5jdGlvblwiID8gdGFzaygpIDogaW5zdGFuY2VbdGFza10/LigpLCBpbnN0YW5jZSk7XG4gIH0gY2F0Y2ggKGVycm9yKSB7XG4gICAgaGFuZGxlRXJyb3IoZXJyb3IsIFwicmVuZGVyXCIsIGluc3RhbmNlKTtcbiAgfVxufVxuXG5leHBvcnQgZnVuY3Rpb24gaGFuZGxlRXJyb3IoZXJyb3I6IHVua25vd24sIHBoYXNlOiBFcnJvclBoYXNlLCBjb21wb25lbnQ/OiBhbnkpOiB2b2lkIHtcbiAgY29uc3QgZXJyID0gbm9ybWFsaXplKGVycm9yKTtcbiAgY29uc3QgbG9nID0gKCkgPT4ge1xuICAgIHRyeSB7IGNvbnNvbGUuZXJyb3IoYFtLYXNwZXJdIEVycm9yIGR1cmluZyAke3BoYXNlfTpgLCBlcnIpOyB9XG4gICAgY2F0Y2ggeyAvKiBhIGJyb2tlbiBsb2dnZXIgbXVzdCBub3QgaW50ZXJydXB0IG90aGVyIGFwcGxpY2F0aW9ucyAqLyB9XG4gIH07XG4gIGNvbnN0IGZhbGxiYWNrID0gKCkgPT4ge1xuICAgIHRyeSB7XG4gICAgICBjb25zdCBoYW5kbGVyID0gY29tcG9uZW50Py50cmFuc3BpbGVyPy5vbkVycm9yID8/IGdsb2JhbEhhbmRsZXI7XG4gICAgICBpZiAoaGFuZGxlcikgcmV0dXJuIG9ic2VydmVSZXN1bHQoaGFuZGxlcihlcnIsIHsgY29tcG9uZW50OiBjb21wb25lbnQsIHBoYXNlOiBwaGFzZSB9KSwgY29tcG9uZW50LCBsb2cpO1xuICAgIH0gY2F0Y2ggeyAvKiBsb2cgdGhlIG9yaWdpbmFsIGZhaWx1cmUgKi8gfVxuICAgIGxvZygpO1xuICB9O1xuICB0cnkge1xuICAgIGNvbnN0IGxvY2FsID0gY29tcG9uZW50Py5vbkVycm9yO1xuICAgIGlmICh0eXBlb2YgbG9jYWwgPT09IFwiZnVuY3Rpb25cIikgcmV0dXJuIG9ic2VydmVSZXN1bHQoUmVmbGVjdC5hcHBseShsb2NhbCwgY29tcG9uZW50LCBbZXJyLCBwaGFzZV0pLCBjb21wb25lbnQsIGZhbGxiYWNrKTtcbiAgfSBjYXRjaCB7IC8qIHRyeSB0aGUgYXBwbGljYXRpb24gaGFuZGxlciAqLyB9XG4gIGZhbGxiYWNrKCk7XG59XG4iLCIvLyBWOCBtYXkga2VlcCBldmVyeSByZWNlaXZlciBvbiB0aGUgY2FsbCBzdGFjayByZWFjaGFibGUgdmlhIHNpZ25hbC5yZWFzb24uXG4vLyBSZXNvbHZlIHRoZSBsYXp5IHN0YWNrIGJlZm9yZSBzaGFyaW5nIGEgZnJlc2ggY2FuY2VsbGF0aW9uIHdpdGggbGlzdGVuZXJzLlxuZXhwb3J0IGZ1bmN0aW9uIGFib3J0T3duZXIob3duZXI/OiBBYm9ydENvbnRyb2xsZXIpIHtcbiAgaWYgKCFvd25lcikgcmV0dXJuO1xuICBjb25zdCByZWFzb24gPSBuZXcgRE9NRXhjZXB0aW9uKFwiT3BlcmF0aW9uIGFib3J0ZWRcIiwgXCJBYm9ydEVycm9yXCIpO1xuICB0cnkgeyB2b2lkIHJlYXNvbi5zdGFjazsgfSBjYXRjaCB7IC8qIGN1c3RvbSBzdGFjayBmb3JtYXR0ZXIgKi8gfVxuICBvd25lci5hYm9ydChyZWFzb24pO1xufVxuXG5leHBvcnQgZnVuY3Rpb24gb25BYm9ydChzaWduYWw6IEFib3J0U2lnbmFsIHwgdW5kZWZpbmVkLCBzdG9wOiAoKSA9PiB2b2lkKSB7XG4gIGlmIChzaWduYWw/LmFib3J0ZWQpIHN0b3AoKTtcbiAgZWxzZSBzaWduYWw/LmFkZEV2ZW50TGlzdGVuZXIoXCJhYm9ydFwiLCBzdG9wLCB7IG9uY2U6IHRydWUgfSk7XG59XG4iLCIvLyBHZW5lcmF0ZWQgZnJvbSBlcnJvci1jb2Rlcy50cyBieSBwbnBtIGdlbmVyYXRvci5cbmV4cG9ydCBjb25zdCBST09UX0VMRU1FTlRfTk9UX0ZPVU5EID0gXCJLMDAxLTFcIjtcbmV4cG9ydCBjb25zdCBFTlRSWV9DT01QT05FTlRfTk9UX0ZPVU5EID0gXCJLMDAxLTJcIjtcbmV4cG9ydCBjb25zdCBVTlRFUk1JTkFURURfQ09NTUVOVCA9IFwiSzAwMi0xXCI7XG5leHBvcnQgY29uc3QgVU5URVJNSU5BVEVEX1NUUklORyA9IFwiSzAwMi0yXCI7XG5leHBvcnQgY29uc3QgVU5FWFBFQ1RFRF9DSEFSQUNURVIgPSBcIkswMDItM1wiO1xuZXhwb3J0IGNvbnN0IFVORVhQRUNURURfRU9GID0gXCJLMDAzLTFcIjtcbmV4cG9ydCBjb25zdCBVTkVYUEVDVEVEX0NMT1NJTkdfVEFHID0gXCJLMDAzLTJcIjtcbmV4cG9ydCBjb25zdCBFWFBFQ1RFRF9UQUdfTkFNRSA9IFwiSzAwMy0zXCI7XG5leHBvcnQgY29uc3QgRVhQRUNURURfQ0xPU0lOR19CUkFDS0VUID0gXCJLMDAzLTRcIjtcbmV4cG9ydCBjb25zdCBFWFBFQ1RFRF9DTE9TSU5HX1RBRyA9IFwiSzAwMy01XCI7XG5leHBvcnQgY29uc3QgQkxBTktfQVRUUklCVVRFX05BTUUgPSBcIkswMDMtNlwiO1xuZXhwb3J0IGNvbnN0IE1JU1BMQUNFRF9DT05ESVRJT05BTCA9IFwiSzAwMy03XCI7XG5leHBvcnQgY29uc3QgRFVQTElDQVRFX0lGID0gXCJLMDAzLThcIjtcbmV4cG9ydCBjb25zdCBNVUxUSVBMRV9TVFJVQ1RVUkFMX0RJUkVDVElWRVMgPSBcIkswMDMtOVwiO1xuZXhwb3J0IGNvbnN0IFVORVhQRUNURURfVE9LRU4gPSBcIkswMDQtMVwiO1xuZXhwb3J0IGNvbnN0IElOVkFMSURfTFZBTFVFID0gXCJLMDA0LTJcIjtcbmV4cG9ydCBjb25zdCBFWFBFQ1RFRF9FWFBSRVNTSU9OID0gXCJLMDA0LTNcIjtcbmV4cG9ydCBjb25zdCBJTlZBTElEX0RJQ1RJT05BUllfS0VZID0gXCJLMDA0LTRcIjtcbmV4cG9ydCBjb25zdCBJTlZBTElEX1BPU1RGSVhfTFZBTFVFID0gXCJLMDA1LTFcIjtcbmV4cG9ydCBjb25zdCBVTktOT1dOX0JJTkFSWV9PUEVSQVRPUiA9IFwiSzAwNS0yXCI7XG5leHBvcnQgY29uc3QgSU5WQUxJRF9QUkVGSVhfUlZBTFVFID0gXCJLMDA1LTNcIjtcbmV4cG9ydCBjb25zdCBVTktOT1dOX1VOQVJZX09QRVJBVE9SID0gXCJLMDA1LTRcIjtcbmV4cG9ydCBjb25zdCBOT1RfQV9GVU5DVElPTiA9IFwiSzAwNS01XCI7XG5leHBvcnQgY29uc3QgTk9UX0FfQ0xBU1MgPSBcIkswMDUtNlwiO1xuZXhwb3J0IGNvbnN0IENJUkNVTEFSX0NPTVBVVEVEID0gXCJLMDA2LTFcIjtcbmV4cG9ydCBjb25zdCBSVU5USU1FX0VSUk9SID0gXCJLMDA3LTFcIjtcbmV4cG9ydCBjb25zdCBNSVNTSU5HX1JFUVVJUkVEX0FUVFIgPSBcIkswMDctMlwiO1xuIiwiLy8gUHVibGljIG5hbWVzLCB2YWx1ZXMgYW5kIGVudW1lcmF0aW9uIG9yZGVyLiBSdW4gcG5wbSBnZW5lcmF0b3IgYWZ0ZXIgZWRpdGluZy5cbmV4cG9ydCBjb25zdCBLRXJyb3JDb2RlID0ge1xuICAvLyBCb290c3RyYXBcbiAgUk9PVF9FTEVNRU5UX05PVF9GT1VORDogXCJLMDAxLTFcIixcbiAgRU5UUllfQ09NUE9ORU5UX05PVF9GT1VORDogXCJLMDAxLTJcIixcbiAgLy8gU2Nhbm5lclxuICBVTlRFUk1JTkFURURfQ09NTUVOVDogXCJLMDAyLTFcIixcbiAgVU5URVJNSU5BVEVEX1NUUklORzogXCJLMDAyLTJcIixcbiAgVU5FWFBFQ1RFRF9DSEFSQUNURVI6IFwiSzAwMi0zXCIsXG4gIC8vIFRlbXBsYXRlIFBhcnNlclxuICBVTkVYUEVDVEVEX0VPRjogXCJLMDAzLTFcIixcbiAgVU5FWFBFQ1RFRF9DTE9TSU5HX1RBRzogXCJLMDAzLTJcIixcbiAgRVhQRUNURURfVEFHX05BTUU6IFwiSzAwMy0zXCIsXG4gIEVYUEVDVEVEX0NMT1NJTkdfQlJBQ0tFVDogXCJLMDAzLTRcIixcbiAgRVhQRUNURURfQ0xPU0lOR19UQUc6IFwiSzAwMy01XCIsXG4gIEJMQU5LX0FUVFJJQlVURV9OQU1FOiBcIkswMDMtNlwiLFxuICBNSVNQTEFDRURfQ09ORElUSU9OQUw6IFwiSzAwMy03XCIsXG4gIERVUExJQ0FURV9JRjogXCJLMDAzLThcIixcbiAgTVVMVElQTEVfU1RSVUNUVVJBTF9ESVJFQ1RJVkVTOiBcIkswMDMtOVwiLFxuICAvLyBFeHByZXNzaW9uIFBhcnNlclxuICBVTkVYUEVDVEVEX1RPS0VOOiBcIkswMDQtMVwiLFxuICBJTlZBTElEX0xWQUxVRTogXCJLMDA0LTJcIixcbiAgRVhQRUNURURfRVhQUkVTU0lPTjogXCJLMDA0LTNcIixcbiAgSU5WQUxJRF9ESUNUSU9OQVJZX0tFWTogXCJLMDA0LTRcIixcbiAgLy8gSW50ZXJwcmV0ZXJcbiAgSU5WQUxJRF9QT1NURklYX0xWQUxVRTogXCJLMDA1LTFcIixcbiAgVU5LTk9XTl9CSU5BUllfT1BFUkFUT1I6IFwiSzAwNS0yXCIsXG4gIElOVkFMSURfUFJFRklYX1JWQUxVRTogXCJLMDA1LTNcIixcbiAgVU5LTk9XTl9VTkFSWV9PUEVSQVRPUjogXCJLMDA1LTRcIixcbiAgTk9UX0FfRlVOQ1RJT046IFwiSzAwNS01XCIsXG4gIE5PVF9BX0NMQVNTOiBcIkswMDUtNlwiLFxuICAvLyBSZWFjdGl2aXR5XG4gIENJUkNVTEFSX0NPTVBVVEVEOiBcIkswMDYtMVwiLFxuICAvLyBSdW50aW1lXG4gIFJVTlRJTUVfRVJST1I6IFwiSzAwNy0xXCIsXG4gIE1JU1NJTkdfUkVRVUlSRURfQVRUUjogXCJLMDA3LTJcIixcbn0gYXMgY29uc3Q7XG4iLCJpbXBvcnQgdHlwZSB7IEtFcnJvckNvZGUgfSBmcm9tIFwiLi9lcnJvci1jb2Rlc1wiO1xuZXhwb3J0IHsgS0Vycm9yQ29kZSB9IGZyb20gXCIuL2Vycm9yLWNvZGVzXCI7XG5cbmV4cG9ydCB0eXBlIEtFcnJvckNvZGVUeXBlID0gKHR5cGVvZiBLRXJyb3JDb2RlKVtrZXlvZiB0eXBlb2YgS0Vycm9yQ29kZV07XG5cbmV4cG9ydCBjb25zdCBFcnJvclRlbXBsYXRlczogUmVjb3JkPEtFcnJvckNvZGVUeXBlLCAoYXJnczogYW55KSA9PiBzdHJpbmc+ID0ge1xuICBcIkswMDEtMVwiOiAoYSkgPT4gYFJvb3QgZWxlbWVudCBub3QgZm91bmQ6ICR7YS5yb290fWAsXG4gIFwiSzAwMS0yXCI6IChhKSA9PiBgRW50cnkgY29tcG9uZW50IDwke2EudGFnfT4gbm90IGZvdW5kIGluIHJlZ2lzdHJ5LmAsXG4gIFxuICBcIkswMDItMVwiOiAoKSA9PiAnVW50ZXJtaW5hdGVkIGNvbW1lbnQuIEV4cGVjdGVkIFwiKi9cIicsXG4gIFwiSzAwMi0yXCI6IChhKSA9PiBgVW50ZXJtaW5hdGVkIHN0cmluZy4gRXhwZWN0ZWQgJHthLnF1b3RlfWAsXG4gIFwiSzAwMi0zXCI6IChhKSA9PiBgVW5leHBlY3RlZCBjaGFyYWN0ZXIgJyR7YS5jaGFyfSdgLFxuXG4gIFwiSzAwMy0xXCI6IChhKSA9PiBgVW5leHBlY3RlZCBlbmQgb2YgZmlsZS4gJHthLmVvZkVycm9yfWAsXG4gIFwiSzAwMy0yXCI6ICgpID0+IFwiVW5leHBlY3RlZCBjbG9zaW5nIHRhZ1wiLFxuICBcIkswMDMtM1wiOiAoKSA9PiBcIkV4cGVjdGVkIGEgdGFnIG5hbWVcIixcbiAgXCJLMDAzLTRcIjogKCkgPT4gXCJFeHBlY3RlZCBjbG9zaW5nIHRhZyA+XCIsXG4gIFwiSzAwMy01XCI6IChhKSA9PiBgRXhwZWN0ZWQgPC8ke2EubmFtZX0+YCxcbiAgXCJLMDAzLTZcIjogKCkgPT4gXCJCbGFuayBhdHRyaWJ1dGUgbmFtZVwiLFxuICBcIkswMDMtN1wiOiAoYSkgPT4gYEAke2EubmFtZX0gbXVzdCBiZSBwcmVjZWRlZCBieSBhbiBAaWYgb3IgQGVsc2VpZiBibG9jay5gLFxuICBcIkswMDMtOFwiOiAoKSA9PiBcIlVzZSBvbmx5IG9uZSBvZiBAaWYsIEBlbHNlaWYgb3IgQGVsc2UgcGVyIGVsZW1lbnQuXCIsXG4gIFwiSzAwMy05XCI6ICgpID0+IFwiTXVsdGlwbGUgc3RydWN0dXJhbCBkaXJlY3RpdmVzLiBOZXN0IEBpZiBhbmQgQGVhY2ggdXNpbmcgPHZvaWQ+LlwiLFxuXG4gIFwiSzAwNC0xXCI6IChhKSA9PiBgJHthLm1lc3NhZ2V9LCB1bmV4cGVjdGVkIHRva2VuIFwiJHthLnRva2VufVwiYCxcbiAgXCJLMDA0LTJcIjogKCkgPT4gXCJJbnZhbGlkIGFzc2lnbm1lbnQgdGFyZ2V0LlwiLFxuICBcIkswMDQtM1wiOiAoYSkgPT4gYEV4cGVjdGVkIGV4cHJlc3Npb24sIHVuZXhwZWN0ZWQgdG9rZW4gXCIke2EudG9rZW59XCJgLFxuICBcIkswMDQtNFwiOiAoYSkgPT4gYEV4cGVjdGVkIGEgc3RyaW5nLCBudW1iZXIgb3IgaWRlbnRpZmllciBhcyBrZXksIHVuZXhwZWN0ZWQgdG9rZW4gJHthLnRva2VufWAsXG5cbiAgXCJLMDA1LTFcIjogKGEpID0+IGBJbnZhbGlkIHBvc3RmaXggdGFyZ2V0OiAke2EuZW50aXR5fWAsXG4gIFwiSzAwNS0yXCI6IChhKSA9PiBgVW5rbm93biBiaW5hcnkgb3BlcmF0b3IgJHthLm9wZXJhdG9yfWAsXG4gIFwiSzAwNS0zXCI6IChhKSA9PiBgSW52YWxpZCBwcmVmaXggdGFyZ2V0OiAke2EucmlnaHR9YCxcbiAgXCJLMDA1LTRcIjogKGEpID0+IGBVbmtub3duIHVuYXJ5IG9wZXJhdG9yICR7YS5vcGVyYXRvcn1gLFxuICBcIkswMDUtNVwiOiAoYSkgPT4gYCR7YS5jYWxsZWV9IGlzIG5vdCBhIGZ1bmN0aW9uYCxcbiAgXCJLMDA1LTZcIjogKGEpID0+IGAnJHthLmNsYXp6fScgaXMgbm90IGEgY29uc3RydWN0b3IuYCxcblxuICBcIkswMDYtMVwiOiAoKSA9PiBcIkNpcmN1bGFyIGRlcGVuZGVuY3kgZGV0ZWN0ZWQgaW4gY29tcHV0ZWQgc2lnbmFsXCIsXG5cbiAgXCJLMDA3LTFcIjogKGEpID0+IGEubWVzc2FnZSxcbiAgXCJLMDA3LTJcIjogKGEpID0+IGEubWVzc2FnZSxcbn07XG5cbmZ1bmN0aW9uIGNvZGVTbmlwcGV0KHNvdXJjZTogc3RyaW5nLCBsaW5lOiBudW1iZXIsIGNvbDogbnVtYmVyKTogc3RyaW5nIHtcbiAgY29uc3QgbGluZXMgPSBzb3VyY2Uuc3BsaXQoXCJcXG5cIik7XG4gIGNvbnN0IGVycm9yTGluZSA9IGxpbmUgLSAxO1xuICBjb25zdCBzdGFydCA9IE1hdGgubWF4KDAsIGVycm9yTGluZSAtIDIpO1xuXG4gIGxldCByZXN1bHQgPSBcIlwiO1xuICBmb3IgKGxldCBpID0gc3RhcnQ7IGkgPCBsaW5lcy5sZW5ndGggJiYgaSA8PSBlcnJvckxpbmUgKyAyOyBpKyspIHtcbiAgICByZXN1bHQgKz0gYFxcbiAgJHtpID09PSBlcnJvckxpbmUgPyBcIj5cIiA6IFwiIFwifSB8ICR7bGluZXNbaV19YDtcbiAgICBpZiAoaSA9PT0gZXJyb3JMaW5lICYmIGNvbCA+IDApIHJlc3VsdCArPSBcIlxcblwiICsgXCIgXCIucmVwZWF0KDUgKyBjb2wpICsgXCJeXCI7XG4gIH1cbiAgcmV0dXJuIHJlc3VsdDtcbn1cblxuZXhwb3J0IGludGVyZmFjZSBLYXNwZXJFcnJvck9wdGlvbnMge1xuICBsaW5lPzogbnVtYmVyO1xuICBjb2w/OiBudW1iZXI7XG4gIHRhZz86IHN0cmluZztcbiAgc291cmNlPzogc3RyaW5nO1xufVxuXG5leHBvcnQgaW50ZXJmYWNlIEthc3BlckRpYWdub3N0aWMge1xuICBjb2RlOiBLRXJyb3JDb2RlVHlwZTtcbiAgbWVzc2FnZTogc3RyaW5nO1xuICBmaWxlPzogc3RyaW5nO1xuICBsaW5lPzogbnVtYmVyO1xuICBjb2x1bW4/OiBudW1iZXI7XG4gIGNvbXBvbmVudD86IHN0cmluZztcbiAgdGFnPzogc3RyaW5nO1xuICBkaXJlY3RpdmU/OiBzdHJpbmc7XG4gIGhpbnQ/OiBzdHJpbmc7XG59XG5cbmV4cG9ydCBjbGFzcyBLYXNwZXJFcnJvciBleHRlbmRzIEVycm9yIHtcbiAgcHVibGljIGxpbmU/OiBudW1iZXI7XG4gIHB1YmxpYyBjb2w/OiBudW1iZXI7XG4gIHB1YmxpYyB0YWdOYW1lPzogc3RyaW5nO1xuICBwdWJsaWMgZmlsZT86IHN0cmluZztcbiAgcHVibGljIGNvbXBvbmVudD86IHN0cmluZztcbiAgcHVibGljIGRpcmVjdGl2ZT86IHN0cmluZztcbiAgcHVibGljIGhpbnQ/OiBzdHJpbmc7XG4gIHB1YmxpYyBjYXVzZT86IHVua25vd247XG5cbiAgY29uc3RydWN0b3IoXG4gICAgcHVibGljIGNvZGU6IEtFcnJvckNvZGVUeXBlLFxuICAgIHB1YmxpYyBhcmdzOiBhbnkgPSB7fSxcbiAgICBvcHRpb25zOiBLYXNwZXJFcnJvck9wdGlvbnMgPSB7fVxuICApIHtcbiAgICBjb25zdCB7IGxpbmUsIGNvbCwgdGFnLCBzb3VyY2UgfSA9IG9wdGlvbnM7XG5cbiAgICBjb25zdCBpc0RldiA9XG4gICAgICB0eXBlb2YgcHJvY2VzcyAhPT0gXCJ1bmRlZmluZWRcIlxuICAgICAgICA/IHByb2Nlc3MuZW52Lk5PREVfRU5WICE9PSBcInByb2R1Y3Rpb25cIlxuICAgICAgICA6IChpbXBvcnQubWV0YSBhcyBhbnkpLmVudj8uTU9ERSAhPT0gXCJwcm9kdWN0aW9uXCI7XG5cbiAgICBjb25zdCB0ZW1wbGF0ZSA9IEVycm9yVGVtcGxhdGVzW2NvZGVdO1xuICAgIGNvbnN0IG1lc3NhZ2UgPSB0ZW1wbGF0ZVxuICAgICAgPyB0ZW1wbGF0ZShhcmdzKVxuICAgICAgOiAodHlwZW9mIGFyZ3MgPT09ICdzdHJpbmcnID8gYXJncyA6IFwiVW5rbm93biBlcnJvclwiKTtcblxuICAgIGxldCB0ZXh0ID0gYFske2NvZGV9XSAke21lc3NhZ2V9YDtcbiAgICBpZiAodGFnKSB0ZXh0ICs9IGBcXG4gIGF0IDwke3RhZ30+YDtcbiAgICBpZiAobGluZSAhPT0gdW5kZWZpbmVkICYmIHNvdXJjZSkgdGV4dCArPSBjb2RlU25pcHBldChzb3VyY2UsIGxpbmUsIGNvbCA/PyAwKTtcbiAgICBpZiAoaXNEZXYpIHRleHQgKz0gYFxcblxcblNlZTogaHR0cHM6Ly9rYXNwZXJqcy50b3AvcmVmZXJlbmNlL2Vycm9ycyMke2NvZGUudG9Mb3dlckNhc2UoKS5yZXBsYWNlKFwiLlwiLCBcIlwiKX1cXG5gO1xuICAgIHN1cGVyKHRleHQpO1xuICAgIHRoaXMubmFtZSA9IFwiS2FzcGVyRXJyb3JcIjtcbiAgICB0aGlzLmxpbmUgPSBsaW5lO1xuICAgIHRoaXMuY29sID0gY29sO1xuICAgIHRoaXMudGFnTmFtZSA9IHRhZztcbiAgfVxuXG4gIHB1YmxpYyB0b0pTT04oKTogS2FzcGVyRGlhZ25vc3RpYyB7XG4gICAgY29uc3QgeyBjb2RlLCBtZXNzYWdlLCBmaWxlLCBsaW5lLCBjb2wsIGNvbXBvbmVudCwgdGFnTmFtZSwgZGlyZWN0aXZlLCBoaW50IH0gPSB0aGlzO1xuICAgIC8vIERvIG5vdCBzZXJpYWxpemUgdXNlciBhcmd1bWVudHMsIERPTSBvYmplY3RzIG9yIGNpcmN1bGFyIGVycm9yIGNhdXNlcy5cbiAgICByZXR1cm4geyBjb2RlOiBjb2RlLCBtZXNzYWdlOiBtZXNzYWdlLCBmaWxlOiBmaWxlLCBsaW5lOiBsaW5lLCBjb2x1bW46IGNvbCxcbiAgICAgIGNvbXBvbmVudDogY29tcG9uZW50LCB0YWc6IHRhZ05hbWUsIGRpcmVjdGl2ZTogZGlyZWN0aXZlLCBoaW50OiBoaW50IH07XG4gIH1cblxuICBwdWJsaWMgd2l0aFRhZyh0YWdOYW1lOiBzdHJpbmcpOiB0aGlzIHtcbiAgICBpZiAoIXRoaXMudGFnTmFtZSkge1xuICAgICAgdGhpcy50YWdOYW1lID0gdGFnTmFtZTtcbiAgICAgIHRoaXMubWVzc2FnZSArPSBgXFxuICBhdCA8JHt0YWdOYW1lfT5gO1xuICAgIH1cbiAgICByZXR1cm4gdGhpcztcbiAgfVxufVxuIiwiaW1wb3J0IHsgb25BYm9ydCB9IGZyb20gXCIuL2Fib3J0XCI7XG5pbXBvcnQgKiBhcyBLRXJyb3JDb2RlIGZyb20gXCIuL3R5cGVzL2NvZGVzXCI7XG5pbXBvcnQgeyBLYXNwZXJFcnJvciB9IGZyb20gXCIuL3R5cGVzL2Vycm9yXCI7XG5pbXBvcnQgeyBvYnNlcnZlUmVzdWx0LCBoYW5kbGVFcnJvciB9IGZyb20gXCIuL2Vycm9yLWhhbmRsZXJcIjtcblxudHlwZSBMaXN0ZW5lciA9ICgpID0+IHZvaWQ7XG4vLyBUaGUgc2FtZSBjYWxsYWJsZSBvd25zIGl0cyByZWFkIGN1cnNvciwgZGVwZW5kZW5jaWVzIGFuZCBxdWV1ZSBlbnRyeS5cbnR5cGUgU3Vic2NyaWJlciA9IExpc3RlbmVyICYge1xuICBkZXJpdmVkPzogQ29tcHV0ZWRTaWduYWw8YW55PjtcbiAgY2F1c2U/OiBXcml0ZSB8IG51bGw7XG4gIGN1cnNvcj86IG51bWJlcjtcbiAgZGVwcz86IFNpZ25hbDxhbnk+W107XG4gIHN0b3BwZWQ/OiBib29sZWFuO1xufTtcblxuZXhwb3J0IGZ1bmN0aW9uIGlzUXVldWVkKHJ1bj86IFN1YnNjcmliZXIpIHtcbiAgcmV0dXJuIHJ1bj8uY2F1c2UgIT09IHVuZGVmaW5lZDtcbn1cblxubGV0IGFjdGl2ZUVmZmVjdDogU3Vic2NyaWJlciB8IHVuZGVmaW5lZDtcblxuLy8gQSBzdHJ1Y3R1cmFsIHJlbmRlciBtYXkgYmUgY2FuY2VsZWQuIExlYXZlIHRoZSBjdXJyZW50IGJpbmRpbmcnc1xuLy8gc3Vic2NyaXB0aW9ucyBpbnRhY3QgdW50aWwgaXQgaXMgYWN0dWFsbHkgcmVmcmVzaGVkIG9yIGRpc3Bvc2VkLlxuZXhwb3J0IGZ1bmN0aW9uIHJldGFpbkRlcGVuZGVuY2llcygpIHtcbiAgaWYgKGFjdGl2ZUVmZmVjdCkgYWN0aXZlRWZmZWN0LmN1cnNvciA9IGFjdGl2ZUVmZmVjdC5kZXBzLmxlbmd0aDtcbn1cblxuZnVuY3Rpb24gdHJpbShvYnNlcnZlcjogU3Vic2NyaWJlciwgbGVuZ3RoOiBudW1iZXIpIHtcbiAgd2hpbGUgKG9ic2VydmVyLmRlcHMubGVuZ3RoID4gbGVuZ3RoKSBvYnNlcnZlci5kZXBzLnBvcCgpIS51bnN1YnNjcmliZShvYnNlcnZlcik7XG59XG5cbmV4cG9ydCBmdW5jdGlvbiB1bnRyYWNrZWQ8VD4oZm46ICgpID0+IFQpOiBUIHtcbiAgY29uc3QgcGFyZW50ID0gYWN0aXZlRWZmZWN0O1xuICBhY3RpdmVFZmZlY3QgPSB1bmRlZmluZWQ7XG4gIHRyeSB7IHJldHVybiBmbigpOyB9IGZpbmFsbHkgeyBhY3RpdmVFZmZlY3QgPSBwYXJlbnQ7IH1cbn1cblxubGV0IGJhdGNoaW5nID0gZmFsc2U7XG5sZXQgZmx1c2hpbmcgPSBmYWxzZTtcbmNvbnN0IGNvbXB1dGVkUXVldWU6IENvbXB1dGVkU2lnbmFsPGFueT5bXSA9IFtdO1xubGV0IGdlbmVyYXRpb24gPSAxO1xubGV0IG1hcmtJbmRleCA9IDA7XG5sZXQgc2V0dGxpbmcgPSBmYWxzZTtcbmxldCBuZXN0aW5nID0gMDtcbmxldCBsaW1pdDogRXJyb3IgfCB1bmRlZmluZWQ7XG5sZXQgc2V0dGxlbWVudCA9IDA7XG4vLyBEaXJlY3QgcmVhZHMgY2FuIHRocm93IGltbWVkaWF0ZWx5LiBTdXJmYWNlIHRoZSBmaXJzdCBxdWV1ZWQgZmFpbHVyZSBhZnRlclxuLy8gYWxsIG90aGVyIHN1YnNjcmliZXJzIGhhdmUgaGFkIGEgY2hhbmNlIHRvIHJ1bi5cbmxldCBmYWlsdXJlOiB7IGVycm9yOiB1bmtub3duIH0gfCB1bmRlZmluZWQ7XG5jb25zdCBlZmZlY3RzOiBTdWJzY3JpYmVyW10gPSBbXTtcbmNvbnN0IG5vdGlmaWNhdGlvbnM6IExpc3RlbmVyW10gPSBbXTtcbi8vIFB1cmUgY29tcHV0ZWQgcHJvcGFnYXRpb24gcGFzc2VzIHRoZSBpbmNvbWluZyBsaW5rIHRocm91Z2ggdW5jaGFuZ2VkLlxuLy8gQ291bnQgZWFjaCBkZXN0aW5hdGlvbiBvbmNlIHBlciBydW4sIGtlZXBpbmcgaW5kaXZpZHVhbCBub3RpZmljYXRpb25zIGRpc3RpbmN0LlxudHlwZSBXcml0ZSA9IHsgdGFyZ2V0OiBTaWduYWw8YW55PjsgcGFyZW50OiBXcml0ZSB8IG51bGw7IHJlcGxheXM/OiBudW1iZXIgfTtcbmxldCBjYXVzZTogV3JpdGUgfCBudWxsID0gbnVsbDtcbmxldCBkZXN0aW5hdGlvbnM6IChXcml0ZSAmIHsgb3RoZXJzPzogU2V0PFNpZ25hbDxhbnk+PiB9KSB8IHVuZGVmaW5lZDtcbnR5cGUgQW5jZXN0cnkgPSBXZWFrU2V0PFdyaXRlPjtcbmxldCBydW5zOiBNYXA8U2lnbmFsPGFueT4sIG51bWJlciB8IEFuY2VzdHJ5PiB8IHVuZGVmaW5lZDtcbmxldCB3YXRjaGVyOiBXYXRjaGVyPGFueT4gfCB1bmRlZmluZWQ7XG5sZXQgYmxvY2tlZDogTWFwPFdhdGNoZXI8YW55PiwgV3JpdGU+IHwgdW5kZWZpbmVkO1xuXG5mdW5jdGlvbiBmaXJzdFdyaXRlKHRhcmdldDogU2lnbmFsPGFueT4sIGxpbms6IFdyaXRlIHwgbnVsbCwgaGlzdG9yeT86IEFuY2VzdHJ5KSB7XG4gIC8vIEEgbWlzcyBydWxlcyBvdXQgZXZlcnkgYW5jZXN0b3IgdmlzaXRlZC4gQ2FjaGUganVzdCB0aGUgbWlkcG9pbnQgc29cbiAgLy8gc2libGluZyByZWxheXMgc2hhcmUgcHJvZ3Jlc3Mgd2l0aG91dCByZXRhaW5pbmcgdGhlIGVudGlyZSBwYXRoLlxuICBsZXQgZmlyc3Q6IFdyaXRlIHwgdW5kZWZpbmVkO1xuICBsZXQgbWlkZGxlID0gbGluaywgc3RlcCA9IGZhbHNlO1xuICBmb3IgKDsgbGluayAmJiAhaGlzdG9yeT8uaGFzKGxpbmspOyBsaW5rID0gbGluay5wYXJlbnQpIHtcbiAgICBpZiAobGluay50YXJnZXQgPT09IHRhcmdldCkgZmlyc3QgPSBsaW5rO1xuICAgIGlmIChzdGVwKSBtaWRkbGUgPSBtaWRkbGUucGFyZW50O1xuICAgIHN0ZXAgPSAhc3RlcDtcbiAgfVxuICBpZiAoIWZpcnN0KSBoaXN0b3J5Py5hZGQobWlkZGxlKTtcbiAgcmV0dXJuIGZpcnN0O1xufVxuXG5mdW5jdGlvbiB0cmFjZVdyaXRlKHRhcmdldDogU2lnbmFsPGFueT4pIHtcbiAgaWYgKCFmbHVzaGluZyAmJiAhc2V0dGxpbmcpIHJldHVybiBudWxsO1xuICBjb25zdCBsaW5rOiBXcml0ZSA9IHsgdGFyZ2V0OiB0YXJnZXQsIHBhcmVudDogY2F1c2UgfTtcbiAgaWYgKCFjYXVzZSB8fCBkZXN0aW5hdGlvbnM/LnRhcmdldCA9PT0gdGFyZ2V0IHx8IGRlc3RpbmF0aW9ucz8ub3RoZXJzPy5oYXModGFyZ2V0KSkgcmV0dXJuIGxpbms7XG4gIHJ1bnMgPz89IG5ldyBNYXAoKTtcbiAgY29uc3QgaGlzdG9yeSA9IHJ1bnMuZ2V0KHRhcmdldCkgPz8gMDtcbiAgLy8gT25seSBjaGVjayBhbmNlc3RyeSBvbmNlIGEgc2lnbmFsIGlzIHdyaXR0ZW4gZnJlcXVlbnRseSBpbiB0aGlzIGZsdXNoLlxuICBpZiAodHlwZW9mIGhpc3RvcnkgPT09IFwibnVtYmVyXCIpIHtcbiAgICBydW5zLnNldCh0YXJnZXQsIGhpc3RvcnkgPCA5OSA/IGhpc3RvcnkgKyAxIDogbmV3IFdlYWtTZXQoKSk7XG4gIH0gZWxzZSB7XG4gICAgY29uc3QgZmlyc3QgPSBmaXJzdFdyaXRlKHRhcmdldCwgY2F1c2UsIGhpc3RvcnkpO1xuICAgIGlmIChmaXJzdCAmJiAoZmlyc3QucmVwbGF5cyA9IChmaXJzdC5yZXBsYXlzID8/IDApICsgMSkgPj0gMTAwKSB7XG4gICAgICBpZiAod2F0Y2hlcikgKGJsb2NrZWQgPz89IG5ldyBNYXAoKSkuc2V0KHdhdGNoZXIsIGZpcnN0KTtcbiAgICAgIHRocm93IEVycm9yKFwiUmVjdXJzaXZlIHNpZ25hbCB1cGRhdGUgbGltaXQgZXhjZWVkZWRcIik7XG4gICAgfVxuICB9XG4gIGlmICghZGVzdGluYXRpb25zKSBkZXN0aW5hdGlvbnMgPSBsaW5rO1xuICBlbHNlIChkZXN0aW5hdGlvbnMub3RoZXJzID8/PSBuZXcgU2V0KCkpLmFkZCh0YXJnZXQpO1xuICByZXR1cm4gbGluaztcbn1cblxuLy8gRHJhaW4gb25seSBkZXJpdmVkIHZhbHVlcy4gQSByZWFkIGluc2lkZSBhIGJhdGNoIG11c3Qgbm90IHJlbGVhc2UgcGVuZGluZ1xuLy8gZWZmZWN0cyBvciB3YXRjaGVycy4gSXRlcmF0aW9uIGluY2x1ZGVzIG5ldyB3b3JrIGFwcGVuZGVkIGJ5IGVhcmxpZXIgaXRlbXMuXG5mdW5jdGlvbiBzZXR0bGUodGFyZ2V0PzogQ29tcHV0ZWRTaWduYWw8YW55Pikge1xuICB3aGlsZSAobWFya0luZGV4IDwgY29tcHV0ZWRRdWV1ZS5sZW5ndGgpIGNvbXB1dGVkUXVldWVbbWFya0luZGV4KytdLm1hcmtEZXBlbmRlbnRzKCk7XG4gIC8vIEFuIGV4cGxpY2l0IHJlYWQgaW5zaWRlIGEgYmF0Y2ggc2hvdWxkIG5vdCBleHBvc2UgaW50ZXJtZWRpYXRlIHZhbHVlc1xuICAvLyBmcm9tIHVucmVsYXRlZCBicmFuY2hlcy4gV2FsayBvbmx5IHRoZSByZXF1ZXN0ZWQgaW5wdXRzLCB3aXRob3V0IHJlY3Vyc2lvbi5cbiAgbGV0IG5lZWRlZDogU2V0PENvbXB1dGVkU2lnbmFsPGFueT4+IHwgdW5kZWZpbmVkO1xuICBpZiAodGFyZ2V0KSB7XG4gICAgaWYgKHRhcmdldC5tYXJrZWQgIT09IGdlbmVyYXRpb24pIHJldHVybjtcbiAgICBuZWVkZWQgPSBuZXcgU2V0KFt0YXJnZXRdKTtcbiAgICBmb3IgKGNvbnN0IG5vZGUgb2YgbmVlZGVkKSB7XG4gICAgICBmb3IgKGNvbnN0IGlucHV0IG9mIG5vZGUucnVuLmRlcHMpIHtcbiAgICAgICAgaWYgKGlucHV0IGluc3RhbmNlb2YgQ29tcHV0ZWRTaWduYWwgJiYgaW5wdXQubWFya2VkID09PSBnZW5lcmF0aW9uKSBuZWVkZWQuYWRkKGlucHV0KTtcbiAgICAgIH1cbiAgICB9XG4gIH1cbiAgc2V0dGxpbmcgPSB0cnVlO1xuICBzZXR0bGVtZW50Kys7XG4gIGZvciAoY29uc3QgaXRlbSBvZiBjb21wdXRlZFF1ZXVlKSB7XG4gICAgaWYgKCFpdGVtLmRpcnR5IHx8IChuZWVkZWQgJiYgIW5lZWRlZC5oYXMoaXRlbSkpKSBjb250aW51ZTtcbiAgICB0cnkgeyBpdGVtLnJlZnJlc2goKTsgfSBjYXRjaCAoZXJyb3IpIHtcbiAgICAgIGZhaWx1cmUgPz89IHsgZXJyb3I6IGVycm9yIH07XG4gICAgfVxuICB9XG4gIHNldHRsaW5nID0gZmFsc2U7XG4gIGlmICghdGFyZ2V0KSB7XG4gICAgbWFya0luZGV4ID0gY29tcHV0ZWRRdWV1ZS5sZW5ndGggPSAwO1xuICAgIGdlbmVyYXRpb24rKztcbiAgfVxufVxuXG5mdW5jdGlvbiBmbHVzaCgpIHtcbiAgaWYgKGJhdGNoaW5nIHx8IGZsdXNoaW5nKSByZXR1cm47XG4gIGZsdXNoaW5nID0gdHJ1ZTtcbiAgY29uc3QgcGFyZW50ID0gYWN0aXZlRWZmZWN0O1xuICBhY3RpdmVFZmZlY3QgPSB1bmRlZmluZWQ7XG4gIGxldCBlZmZlY3RJbmRleCA9IDAsIGluZGV4ID0gMDtcbiAgdHJ5IHtcbiAgICB3aGlsZSAodHJ1ZSkge1xuICAgICAgaWYgKGNvbXB1dGVkUXVldWUubGVuZ3RoKSBzZXR0bGUoKTtcbiAgICAgIGlmIChlZmZlY3RJbmRleCA8IGVmZmVjdHMubGVuZ3RoKSB7XG4gICAgICAgIGNvbnN0IHJ1biA9IGVmZmVjdHNbZWZmZWN0SW5kZXgrK107XG4gICAgICAgIHdhdGNoZXIgPSBkZXN0aW5hdGlvbnMgPSB1bmRlZmluZWQ7XG4gICAgICAgIGNhdXNlID0gcnVuLmNhdXNlITtcbiAgICAgICAgcnVuLmNhdXNlID0gdW5kZWZpbmVkO1xuICAgICAgICB0cnkgeyBydW4oKTsgfSBjYXRjaCAoZXJyb3IpIHtcbiAgICAgICAgICBmYWlsdXJlID8/PSB7IGVycm9yOiBlcnJvciB9O1xuICAgICAgICB9XG4gICAgICB9IGVsc2UgaWYgKGluZGV4IDwgbm90aWZpY2F0aW9ucy5sZW5ndGgpIHtcbiAgICAgICAgdHJ5IHsgbm90aWZpY2F0aW9uc1tpbmRleCsrXSgpOyB9IGNhdGNoIChlcnJvcikgeyB3YXRjaGVyRXJyb3IoZXJyb3IpOyB9XG4gICAgICB9IGVsc2UgYnJlYWs7XG4gICAgfVxuICB9IGZpbmFsbHkge1xuICAgIGNhdXNlID0gbnVsbDtcbiAgICB3YXRjaGVyID0gZGVzdGluYXRpb25zID0gcnVucyA9IGJsb2NrZWQgPSB1bmRlZmluZWQ7XG4gICAgZWZmZWN0cy5sZW5ndGggPSBub3RpZmljYXRpb25zLmxlbmd0aCA9IDA7XG4gICAgYWN0aXZlRWZmZWN0ID0gcGFyZW50O1xuICAgIGZsdXNoaW5nID0gZmFsc2U7XG4gIH1cbiAgaWYgKGZhaWx1cmUpIHtcbiAgICBjb25zdCB7IGVycm9yIH0gPSBmYWlsdXJlO1xuICAgIGZhaWx1cmUgPSB1bmRlZmluZWQ7XG4gICAgdGhyb3cgZXJyb3I7XG4gIH1cbn1cblxuZnVuY3Rpb24gd2F0Y2hlckVycm9yKGVycm9yOiB1bmtub3duKSB7XG4gIGhhbmRsZUVycm9yKGVycm9yLCBcIndhdGNoZXJcIik7XG59XG5cbnR5cGUgV2F0Y2hlcjxUPiA9IChuZXdWYWx1ZTogVCwgb2xkVmFsdWU6IFQpID0+IHZvaWQ7XG5cbmV4cG9ydCBpbnRlcmZhY2UgU2lnbmFsT3B0aW9ucyB7XG4gIHNpZ25hbD86IEFib3J0U2lnbmFsO1xufVxuXG5leHBvcnQgY2xhc3MgU2lnbmFsPFQ+IHtcbiAgcHJvdGVjdGVkIF92YWx1ZTogVDtcbiAgcHJpdmF0ZSBzdWJzY3JpYmVyczogTWFwPFN1YnNjcmliZXIsIG51bWJlcj4gfCB1bmRlZmluZWQgPSB1bmRlZmluZWQ7XG4gIHByaXZhdGUgd2F0Y2hlcnM/OiBTZXQ8V2F0Y2hlcjxUPj47XG5cbiAgY29uc3RydWN0b3IoaW5pdGlhbFZhbHVlOiBUKSB7XG4gICAgdGhpcy5fdmFsdWUgPSBpbml0aWFsVmFsdWU7XG4gIH1cblxuICBwcm90ZWN0ZWQgdHJhY2soKSB7XG4gICAgY29uc3Qgb2JzZXJ2ZXIgPSBhY3RpdmVFZmZlY3Q7XG4gICAgaWYgKCFvYnNlcnZlciB8fCBvYnNlcnZlci5zdG9wcGVkKSByZXR1cm47XG4gICAgLy8gTW9zdCBydW5zIHJlYWQgdGhlIHNhbWUgc2lnbmFscyBpbiBvcmRlci4gS2VlcCB0aGF0IHByZWZpeCBzdWJzY3JpYmVkXG4gICAgLy8gYW5kIG9ubHkgcmVwbGFjZSB0aGUgdGFpbCB3aGVuIGEgYnJhbmNoIGNoYW5nZXMuXG4gICAgaWYgKG9ic2VydmVyLmRlcHNbb2JzZXJ2ZXIuY3Vyc29yXSAhPT0gdGhpcykge1xuICAgICAgY29uc3QgaW5kZXggPSB0aGlzLnN1YnNjcmliZXJzPy5nZXQob2JzZXJ2ZXIpO1xuICAgICAgaWYgKGluZGV4ICE9PSB1bmRlZmluZWQgJiYgaW5kZXggPCBvYnNlcnZlci5jdXJzb3IpIHJldHVybjtcbiAgICAgIC8vIEEgc2luZ2xlIGRlcGVuZGVuY3kgaXMgY29tbW9uLiBTdGFydCB3aXRoIG9uZSBzbG90IGFuZCByZXVzZSB0aGVcbiAgICAgIC8vIHNhbWUgYXJyYXkgd2hlbiBsYXRlciBydW5zIGNoYW5nZSB0aGUgZmlyc3QgZGVwZW5kZW5jeS5cbiAgICAgIGlmICghb2JzZXJ2ZXIuZGVwcy5sZW5ndGgpIG9ic2VydmVyLmRlcHMgPSBbdGhpc107XG4gICAgICBlbHNlIHtcbiAgICAgICAgdHJpbShvYnNlcnZlciwgb2JzZXJ2ZXIuY3Vyc29yKTtcbiAgICAgICAgb2JzZXJ2ZXIuZGVwcy5wdXNoKHRoaXMpO1xuICAgICAgfVxuICAgICAgKHRoaXMuc3Vic2NyaWJlcnMgPz89IG5ldyBNYXAoKSkuc2V0KG9ic2VydmVyLCBvYnNlcnZlci5jdXJzb3IpO1xuICAgIH1cbiAgICBvYnNlcnZlci5jdXJzb3IrKztcbiAgfVxuXG4gIGdldCB2YWx1ZSgpOiBUIHtcbiAgICB0aGlzLnRyYWNrKCk7XG4gICAgcmV0dXJuIHRoaXMuX3ZhbHVlO1xuICB9XG5cbiAgcHJvdGVjdGVkIG5vdGlmeShtYXJrT25seSA9IGZhbHNlLCBzb3VyY2UgPSBjYXVzZSkge1xuICAgIGlmICghdGhpcy5zdWJzY3JpYmVycykgcmV0dXJuO1xuICAgIGZvciAoY29uc3QgW3N1YiwgaW5kZXhdIG9mIHRoaXMuc3Vic2NyaWJlcnMpIHtcbiAgICAgIC8vIER1cmluZyBldmFsdWF0aW9uIG9ubHkgdGhlIGFscmVhZHktcmVhZCBwcmVmaXggaXMgbGl2ZS4gVGhpcyBhbHNvXG4gICAgICAvLyBhcHBsaWVzIHdoZW4gYSBuZXN0ZWQgb2JzZXJ2ZXIgaXMgcnVubmluZyBvbiBiZWhhbGYgb2YgaXRzIHBhcmVudC5cbiAgICAgIGlmIChpbmRleCA+PSBzdWIuY3Vyc29yKSBjb250aW51ZTtcbiAgICAgIGNvbnN0IGl0ZW0gPSBzdWIuZGVyaXZlZDtcbiAgICAgIGlmIChpdGVtKSB7XG4gICAgICAgIGlmIChtYXJrT25seSA/IGl0ZW0ubWFya2VkID09PSBnZW5lcmF0aW9uIDogaXRlbS5kaXJ0eSkgY29udGludWU7XG4gICAgICAgIGlmICghbWFya09ubHkpIHtcbiAgICAgICAgICBpdGVtLmRpcnR5ID0gdHJ1ZTtcbiAgICAgICAgICBpdGVtLmNhdXNlID0gc291cmNlO1xuICAgICAgICB9XG4gICAgICAgIGl0ZW0ubWFya2VkID0gZ2VuZXJhdGlvbjtcbiAgICAgICAgY29tcHV0ZWRRdWV1ZS5wdXNoKGl0ZW0pO1xuICAgICAgfSBlbHNlIGlmICghbWFya09ubHkgJiYgc3ViLmNhdXNlID09PSB1bmRlZmluZWQpIHtcbiAgICAgICAgc3ViLmNhdXNlID0gc291cmNlO1xuICAgICAgICBlZmZlY3RzLnB1c2goc3ViKTtcbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICBzZXQgdmFsdWUobmV3VmFsdWU6IFQpIHtcbiAgICBpZiAodGhpcy5fdmFsdWUgIT09IG5ld1ZhbHVlKSB7XG4gICAgICBpZiAoIXRoaXMuc3Vic2NyaWJlcnMgJiYgIXRoaXMud2F0Y2hlcnMpIHtcbiAgICAgICAgdGhpcy5fdmFsdWUgPSBuZXdWYWx1ZTtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuICAgICAgbGV0IHNvdXJjZSA9IGNhdXNlO1xuICAgICAgaWYgKHRoaXMud3JpdGFibGUpIHtcbiAgICAgICAgaWYgKGFjdGl2ZUVmZmVjdD8uZGVyaXZlZCAmJiAodGhpcy5zdWJzY3JpYmVycz8uZ2V0KGFjdGl2ZUVmZmVjdCkgPz8gSW5maW5pdHkpIDwgYWN0aXZlRWZmZWN0LmN1cnNvcikge1xuICAgICAgICAgIHRocm93IG5ldyBLYXNwZXJFcnJvcihLRXJyb3JDb2RlLkNJUkNVTEFSX0NPTVBVVEVEKTtcbiAgICAgICAgfVxuICAgICAgICBzb3VyY2UgPSB0cmFjZVdyaXRlKHRoaXMpO1xuICAgICAgICBpZiAoIXNvdXJjZSAmJiB0aGlzLndhdGNoZXJzKSBzb3VyY2UgPSB7IHRhcmdldDogdGhpcywgcGFyZW50OiBudWxsIH07XG4gICAgICB9XG4gICAgICBjb25zdCBvbGRWYWx1ZSA9IHRoaXMuX3ZhbHVlO1xuICAgICAgdGhpcy5fdmFsdWUgPSBuZXdWYWx1ZTtcbiAgICAgIHRoaXMubm90aWZ5KGZhbHNlLCBzb3VyY2UpO1xuICAgICAgaWYgKHRoaXMud2F0Y2hlcnMpIGZvciAoY29uc3QgZm4gb2YgdGhpcy53YXRjaGVycykge1xuICAgICAgICBub3RpZmljYXRpb25zLnB1c2goKCkgPT4ge1xuICAgICAgICAgIGlmICghdGhpcy53YXRjaGVycz8uaGFzKGZuKSkgcmV0dXJuO1xuICAgICAgICAgIGNvbnN0IGxvb3AgPSBibG9ja2VkPy5nZXQoZm4pO1xuICAgICAgICAgIGlmIChsb29wICYmIGZpcnN0V3JpdGUobG9vcC50YXJnZXQsIHNvdXJjZSkgPT09IGxvb3ApIHJldHVybjtcbiAgICAgICAgICB3YXRjaGVyID0gZm47XG4gICAgICAgICAgZGVzdGluYXRpb25zID0gdW5kZWZpbmVkO1xuICAgICAgICAgIGNhdXNlID0gc291cmNlO1xuICAgICAgICAgIGZuKG5ld1ZhbHVlLCBvbGRWYWx1ZSk7XG4gICAgICAgIH0pO1xuICAgICAgfVxuICAgICAgZmx1c2goKTtcbiAgICB9XG4gIH1cblxuICBvbkNoYW5nZShmbjogV2F0Y2hlcjxUPiwgb3B0aW9ucz86IFNpZ25hbE9wdGlvbnMpOiAoKSA9PiB2b2lkIHtcbiAgICBsZXQgYWJvcnQgPSBvcHRpb25zPy5zaWduYWw7XG4gICAgLy8gUmV0YWluaW5nIGEgc3RvcHBlZCBoYW5kbGUgbXVzdCBub3QgcGluIHRoZSBzaWduYWwgb3IgY2FsbGJhY2suXG4gICAgLy8gZXNsaW50LWRpc2FibGUtbmV4dC1saW5lIEB0eXBlc2NyaXB0LWVzbGludC9uby10aGlzLWFsaWFzIC0tIGNsZWFyIHRoZSByZWZlcmVuY2Ugb24gc3RvcFxuICAgIGxldCBzb3VyY2U6IHRoaXMgfCB1bmRlZmluZWQgPSB0aGlzO1xuICAgIGNvbnN0IHdhdGNoOiBXYXRjaGVyPFQ+ID0gKHZhbHVlLCBvbGQpID0+IG9ic2VydmVSZXN1bHQoZm4odmFsdWUsIG9sZCksIHVuZGVmaW5lZCwgd2F0Y2hlckVycm9yKTtcbiAgICAodGhpcy53YXRjaGVycyA/Pz0gbmV3IFNldCgpKS5hZGQod2F0Y2gpO1xuICAgIGNvbnN0IHN0b3AgPSAoKSA9PiB7XG4gICAgICBpZiAoIXNvdXJjZSkgcmV0dXJuO1xuICAgICAgc291cmNlLndhdGNoZXJzIS5kZWxldGUod2F0Y2gpO1xuICAgICAgaWYgKCFzb3VyY2Uud2F0Y2hlcnMhLnNpemUpIHNvdXJjZS53YXRjaGVycyA9IHVuZGVmaW5lZDtcbiAgICAgIGFib3J0Py5yZW1vdmVFdmVudExpc3RlbmVyKFwiYWJvcnRcIiwgc3RvcCk7XG4gICAgICBzb3VyY2UgPSBmbiA9IGFib3J0ID0gdW5kZWZpbmVkO1xuICAgIH07XG4gICAgb25BYm9ydChhYm9ydCwgc3RvcCk7XG4gICAgcmV0dXJuIHN0b3A7XG4gIH1cblxuICB1bnN1YnNjcmliZShmbjogTGlzdGVuZXIpIHtcbiAgICBpZiAodGhpcy5zdWJzY3JpYmVycz8uZGVsZXRlKGZuKSAmJiAhdGhpcy5zdWJzY3JpYmVycy5zaXplKSB0aGlzLnN1YnNjcmliZXJzID0gdW5kZWZpbmVkO1xuICB9XG5cbiAgZ2V0IHdyaXRhYmxlKCk6IGJvb2xlYW4geyByZXR1cm4gdHJ1ZTsgfVxuICB0b1N0cmluZygpIHsgcmV0dXJuIFN0cmluZyh0aGlzLnZhbHVlKTsgfVxuICBwZWVrKCkgeyByZXR1cm4gdGhpcy5fdmFsdWU7IH1cbn1cblxuY2xhc3MgQ29tcHV0ZWRTaWduYWw8VD4gZXh0ZW5kcyBTaWduYWw8VD4ge1xuICBnZXQgd3JpdGFibGUoKTogYm9vbGVhbiB7IHJldHVybiBmYWxzZTsgfVxuICBydW46IFN1YnNjcmliZXI7XG4gIG1hcmtlZCA9IDA7XG4gIGRpcnR5ID0gZmFsc2U7XG4gIGNhdXNlOiBXcml0ZSB8IG51bGwgPSBudWxsO1xuICBwcml2YXRlIGNvbXB1dGluZyA9IGZhbHNlO1xuICBwcml2YXRlIGZhaWx1cmU/OiB7IGVycm9yOiB1bmtub3duOyBwYXNzOiBudW1iZXIgfTtcblxuICBjb25zdHJ1Y3RvcihmbjogKCkgPT4gVCwgb3B0aW9ucz86IFNpZ25hbE9wdGlvbnMpIHtcbiAgICBzdXBlcih1bmRlZmluZWQgYXMgVCk7XG4gICAgb2JzZXJ2ZSgoKSA9PiB7XG4gICAgICB0aGlzLmNvbXB1dGluZyA9IHRydWU7XG4gICAgICB0cnkge1xuICAgICAgICBjb25zdCBuZXh0ID0gZm4oKTtcbiAgICAgICAgaWYgKGxpbWl0KSB0aHJvdyBsaW1pdDtcbiAgICAgICAgLy8gQSBmYWlsZWQgcmVhZCBjYW4gcmVjb3ZlciB0byBpdHMgcHJldmlvdXMgdmFsdWUuIFJldHJ5IGRlcGVuZGVudHNcbiAgICAgICAgLy8gd2l0aG91dCBmYWJyaWNhdGluZyBhIHZhbHVlIGNoYW5nZSBmb3Igd2F0Y2hlcnMuXG4gICAgICAgIGlmICh0aGlzLmZhaWx1cmUgJiYgbmV4dCA9PT0gdGhpcy5fdmFsdWUpIHRoaXMubm90aWZ5KCk7XG4gICAgICAgIHRoaXMuZmFpbHVyZSA9IHVuZGVmaW5lZDtcbiAgICAgICAgc3VwZXIudmFsdWUgPSBuZXh0O1xuICAgICAgfSBjYXRjaCAoZXJyb3IpIHtcbiAgICAgICAgaWYgKGxpbWl0KSB7XG4gICAgICAgICAgdGhpcy5mYWlsdXJlID0geyBlcnJvcjogbGltaXQsIHBhc3M6IC0xIH07XG4gICAgICAgICAgdGhyb3cgbGltaXQ7XG4gICAgICAgIH1cbiAgICAgICAgLy8gUmVmcmVzaCBlcnJvciBjb25zdW1lcnMgb25jZSBwZXIgcGFzcywgZXZlbiBvbiBjb25zZWN1dGl2ZSBmYWlsdXJlcy5cbiAgICAgICAgaWYgKHRoaXMuZmFpbHVyZT8ucGFzcyAhPT0gc2V0dGxlbWVudCkgdGhpcy5ub3RpZnkoKTtcbiAgICAgICAgdGhpcy5mYWlsdXJlID0geyBlcnJvcjogZXJyb3IsIHBhc3M6IHNldHRsZW1lbnQgfTtcbiAgICAgICAgdGhyb3cgZXJyb3I7XG4gICAgICB9IGZpbmFsbHkge1xuICAgICAgICB0aGlzLmNvbXB1dGluZyA9IGZhbHNlO1xuICAgICAgfVxuICAgIH0sIG9wdGlvbnM/LnNpZ25hbCwgdGhpcyk7XG4gIH1cblxuICBtYXJrRGVwZW5kZW50cygpIHtcbiAgICB0aGlzLm5vdGlmeSh0cnVlKTtcbiAgfVxuXG4gIC8vIFdhbGsgcG90ZW50aWFsbHkgc3RhbGUgaW5wdXRzIHdpdGhvdXQgdXNpbmcgdGhlIEphdmFTY3JpcHQgY2FsbCBzdGFjay5cbiAgLy8gQXMgc29vbiBhcyBhbiBpbnB1dCBjaGFuZ2VzLCBydW4gdGhlIGNhbGxiYWNrLiBJdHMgbmV3IGJyYW5jaCBkZWNpZGVzXG4gIC8vIHdoaWNoIGVkZ2VzIGFyZSBzdGlsbCBsaXZlIGFuZCB3aGV0aGVyIHRoZXJlIGlzIGEgcmVhbCBjeWNsZS5cbiAgcHJpdmF0ZSB2YWxpZGF0ZSgpIHtcbiAgICBjb25zdCBwYXRoID0gW3sgbm9kZTogdGhpcyBhcyBDb21wdXRlZFNpZ25hbDxhbnk+LCBpbmRleDogMCB9XTtcbiAgICB3aGlsZSAocGF0aC5sZW5ndGgpIHtcbiAgICAgIGNvbnN0IGZyYW1lID0gcGF0aFtwYXRoLmxlbmd0aCAtIDFdO1xuICAgICAgY29uc3Qgbm9kZSA9IGZyYW1lLm5vZGU7XG4gICAgICBpZiAoIW5vZGUuZGlydHkgJiYgZnJhbWUuaW5kZXggPCBub2RlLnJ1bi5kZXBzLmxlbmd0aCkge1xuICAgICAgICBjb25zdCBpbnB1dCA9IG5vZGUucnVuLmRlcHNbZnJhbWUuaW5kZXgrK107XG4gICAgICAgIGlmIChpbnB1dCBpbnN0YW5jZW9mIENvbXB1dGVkU2lnbmFsKSB7XG4gICAgICAgICAgaWYgKGlucHV0LmNvbXB1dGluZykgbm9kZS5kaXJ0eSA9IHRydWU7XG4gICAgICAgICAgZWxzZSBpZiAoaW5wdXQubWFya2VkID09PSBnZW5lcmF0aW9uKSB7XG4gICAgICAgICAgICBpbnB1dC5tYXJrZWQgPSAwO1xuICAgICAgICAgICAgcGF0aC5wdXNoKHsgbm9kZTogaW5wdXQsIGluZGV4OiAwIH0pO1xuICAgICAgICAgIH1cbiAgICAgICAgfVxuICAgICAgICBjb250aW51ZTtcbiAgICAgIH1cbiAgICAgIHBhdGgucG9wKCk7XG4gICAgICBpZiAocGF0aC5sZW5ndGggJiYgbm9kZS5kaXJ0eSkge1xuICAgICAgICAvLyBUaGUgZGVwZW5kZW50IG1heSBjYXRjaCBhbmQgcmVjb3ZlciBmcm9tIHRoaXMgZmFpbGVkIHJlYWQuXG4gICAgICAgIHRyeSB7IG5vZGUucmVmcmVzaCgpOyB9IGNhdGNoIHsgcGF0aFtwYXRoLmxlbmd0aCAtIDFdLm5vZGUuZGlydHkgPSB0cnVlOyB9XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgcmVmcmVzaCgpIHtcbiAgICBpZiAoIXRoaXMuZGlydHkpIHtcbiAgICAgIHRoaXMubWFya2VkID0gMDtcbiAgICAgIHRoaXMudmFsaWRhdGUoKTtcbiAgICAgIGlmICghdGhpcy5kaXJ0eSkgcmV0dXJuO1xuICAgIH1cbiAgICBpZiAodGhpcy5jb21wdXRpbmcpIHRocm93IG5ldyBLYXNwZXJFcnJvcihLRXJyb3JDb2RlLkNJUkNVTEFSX0NPTVBVVEVEKTtcbiAgICAvLyBOZXcgYnJhbmNoZXMgY2FuIG9ubHkgYmUgZGlzY292ZXJlZCBpbnNpZGUgdXNlciBjYWxsYmFja3MuIEtlZXAgdGhlXG4gICAgLy8gbmV4dCBub2RlIHF1ZXVlZCBpZiBhIG5lc3RlZCBwdWxsIGFwcHJvYWNoZXMgbmF0aXZlIHN0YWNrIGxpbWl0cy5cbiAgICBpZiAobmVzdGluZyA+PSA1MTIpIHtcbiAgICAgIGNvbnN0IGVycm9yID0gbGltaXQgPSBFcnJvcihcIk5lc3RlZCBjb21wdXRlZCByZWFkIGxpbWl0IGV4Y2VlZGVkXCIpO1xuICAgICAgLy8gUmV0cnkgZmFpbGVkIHJlYWRlcnMgZXZlbiBpZiB0aGlzIGlucHV0IHNldHRsZXMgdG8gdGhlIHNhbWUgdmFsdWUuXG4gICAgICB0aGlzLmZhaWx1cmUgPSB7IGVycm9yOiBlcnJvciwgcGFzczogLTEgfTtcbiAgICAgIHRocm93IGVycm9yO1xuICAgIH1cbiAgICB0aGlzLm1hcmtlZCA9IDA7XG4gICAgdGhpcy5kaXJ0eSA9IGZhbHNlO1xuICAgIGNvbnN0IHByZXZpb3VzID0gY2F1c2UsIHByZXZpb3VzV2F0Y2hlciA9IHdhdGNoZXI7XG4gICAgY29uc3QgcHJldmlvdXNEZXN0aW5hdGlvbnMgPSBkZXN0aW5hdGlvbnM7XG4gICAgd2F0Y2hlciA9IGRlc3RpbmF0aW9ucyA9IHVuZGVmaW5lZDtcbiAgICBjYXVzZSA9IHRoaXMuY2F1c2U7XG4gICAgdGhpcy5jYXVzZSA9IG51bGw7XG4gICAgbmVzdGluZysrO1xuICAgIHRyeSB7XG4gICAgICB0aGlzLnJ1bigpO1xuICAgIH0gZmluYWxseSB7XG4gICAgICBuZXN0aW5nLS07XG4gICAgICBpZiAoIW5lc3RpbmcpIGxpbWl0ID0gdW5kZWZpbmVkO1xuICAgICAgY2F1c2UgPSBwcmV2aW91cztcbiAgICAgIHdhdGNoZXIgPSBwcmV2aW91c1dhdGNoZXI7XG4gICAgICBkZXN0aW5hdGlvbnMgPSBwcmV2aW91c0Rlc3RpbmF0aW9ucztcbiAgICB9XG4gIH1cblxuICBwZWVrKCk6IFQge1xuICAgIGlmICh0aGlzLmNvbXB1dGluZykgdGhyb3cgbmV3IEthc3BlckVycm9yKEtFcnJvckNvZGUuQ0lSQ1VMQVJfQ09NUFVURUQpO1xuICAgIGlmIChjb21wdXRlZFF1ZXVlLmxlbmd0aCkge1xuICAgICAgaWYgKCFzZXR0bGluZykgc2V0dGxlKHRoaXMpO1xuICAgICAgZWxzZSBpZiAodGhpcy5tYXJrZWQgPT09IGdlbmVyYXRpb24pIHRoaXMucmVmcmVzaCgpO1xuICAgIH1cbiAgICBpZiAodGhpcy5mYWlsdXJlKSB7XG4gICAgICBpZiAobmVzdGluZyAmJiB0aGlzLmZhaWx1cmUucGFzcyA8IDApIGxpbWl0ID0gdGhpcy5mYWlsdXJlLmVycm9yIGFzIEVycm9yO1xuICAgICAgdGhyb3cgdGhpcy5mYWlsdXJlLmVycm9yO1xuICAgIH1cbiAgICByZXR1cm4gdGhpcy5fdmFsdWU7XG4gIH1cblxuICBnZXQgdmFsdWUoKTogVCB7XG4gICAgLy8gVHJhY2sgYWZ0ZXIgcHVsbGluZywgaW5jbHVkaW5nIGZhaWxlZCByZWFkcyB0aGF0IG1heSBsYXRlciByZWNvdmVyLlxuICAgIHRyeSB7IHJldHVybiB0aGlzLnBlZWsoKTsgfSBmaW5hbGx5IHsgdGhpcy50cmFjaygpOyB9XG4gIH1cblxuICBzZXQgdmFsdWUoX3Y6IFQpIHtcbiAgICAvLyBDb21wdXRlZCBzaWduYWxzIGFyZSByZWFkLW9ubHkgZnJvbSBvdXRzaWRlXG4gIH1cbn1cblxuZXhwb3J0IGZ1bmN0aW9uIGVmZmVjdChmbjogTGlzdGVuZXIsIG9wdGlvbnM/OiBTaWduYWxPcHRpb25zKTogKCkgPT4gdm9pZCB7XG4gIHJldHVybiBvYnNlcnZlKGZuLCBvcHRpb25zPy5zaWduYWwpO1xufVxuXG5leHBvcnQgZnVuY3Rpb24gb2JzZXJ2ZShmbjogTGlzdGVuZXIsIGFib3J0PzogQWJvcnRTaWduYWwsIGRlcml2ZWQ/OiBDb21wdXRlZFNpZ25hbDxhbnk+KSB7XG4gIGxldCBydW5uaW5nID0gZmFsc2U7XG4gIGNvbnN0IG9ic2VydmVyOiBTdWJzY3JpYmVyID0gKCkgPT4ge1xuICAgIC8vIEEga2V5ZWQgcmVmcmVzaCBtYXkgcmVxdWVzdCBhIGJpbmRpbmcgYWxyZWFkeSBxdWV1ZWQgYnkgYSBuZXcgcHJvcC5cbiAgICBpZiAob2JzZXJ2ZXIuc3RvcHBlZCB8fCBpc1F1ZXVlZChvYnNlcnZlcikpIHJldHVybjtcbiAgICBpZiAocnVubmluZykgdGhyb3cgRXJyb3IoXCJSZWN1cnNpdmUgZWZmZWN0XCIpO1xuICAgIG9ic2VydmVyLmN1cnNvciA9IDA7XG4gICAgcnVubmluZyA9IHRydWU7XG4gICAgY29uc3QgcGFyZW50ID0gYWN0aXZlRWZmZWN0O1xuICAgIGFjdGl2ZUVmZmVjdCA9IG9ic2VydmVyO1xuICAgIHRyeSB7XG4gICAgICBjb25zdCByZXN1bHQ6IHVua25vd24gPSBmbigpO1xuICAgICAgaWYgKHJlc3VsdCkge1xuICAgICAgICAvLyBBIHJldHVybmVkIHRoZW5hYmxlJ3MgZ2V0dGVycyBhcmUgbm90IHBhcnQgb2YgdGhlIGVmZmVjdC5cbiAgICAgICAgYWN0aXZlRWZmZWN0ID0gdW5kZWZpbmVkO1xuICAgICAgICBvYnNlcnZlUmVzdWx0KHJlc3VsdCwgdW5kZWZpbmVkLCB3YXRjaGVyRXJyb3IpO1xuICAgICAgfVxuICAgIH0gZmluYWxseSB7XG4gICAgICBydW5uaW5nID0gZmFsc2U7XG4gICAgICBhY3RpdmVFZmZlY3QgPSBwYXJlbnQ7XG4gICAgICB0cmltKG9ic2VydmVyLCBvYnNlcnZlci5jdXJzb3IpO1xuICAgIH1cbiAgfTtcbiAgb2JzZXJ2ZXIuZGVwcyA9IFtdO1xuICBvYnNlcnZlci5kZXJpdmVkID0gZGVyaXZlZDtcbiAgaWYgKGRlcml2ZWQpIGRlcml2ZWQucnVuID0gb2JzZXJ2ZXI7XG4gIGNvbnN0IHN0b3AgPSAoKSA9PiB7XG4gICAgb2JzZXJ2ZXIuc3RvcHBlZCA9IHRydWU7XG4gICAgLy8gQSByZXRhaW5lZCBjb21wdXRlZCBvciBkaXNwb3NlciBtdXN0IHJlbGVhc2UgdGhlIG93bmVyJ3MgY2FsbGJhY2suXG4gICAgZm4gPSB1bmRlZmluZWQ7XG4gICAgdHJpbShvYnNlcnZlciwgMCk7XG4gICAgYWJvcnQ/LnJlbW92ZUV2ZW50TGlzdGVuZXIoXCJhYm9ydFwiLCBzdG9wKTtcbiAgICBhYm9ydCA9IHVuZGVmaW5lZDtcbiAgfTtcbiAgc3RvcC5ydW4gPSBvYnNlcnZlcjtcbiAgb25BYm9ydChhYm9ydCwgc3RvcCk7XG4gIHRyeSB7XG4gICAgb2JzZXJ2ZXIoKTtcbiAgfSBjYXRjaCAoZXJyb3IpIHtcbiAgICAvLyBBIGZhaWxlZCBmaXJzdCBydW4gbmV2ZXIgcmV0dXJucyBpdHMgZGlzcG9zZXIgdG8gdGhlIGNhbGxlci5cbiAgICBzdG9wKCk7XG4gICAgdGhyb3cgZXJyb3I7XG4gIH1cbiAgcmV0dXJuIHN0b3A7XG59XG5cbmV4cG9ydCBmdW5jdGlvbiBzaWduYWw8VD4oaW5pdGlhbFZhbHVlOiBUKTogU2lnbmFsPFQ+IHtcbiAgcmV0dXJuIG5ldyBTaWduYWwoaW5pdGlhbFZhbHVlKTtcbn1cblxuLyoqXG4gKiBGdW5jdGlvbmFsIGFsaWFzIGZvciBTaWduYWwub25DaGFuZ2UoKVxuICovXG5leHBvcnQgZnVuY3Rpb24gd2F0Y2g8VD4oc2lnOiBTaWduYWw8VD4sIGZuOiBXYXRjaGVyPFQ+LCBvcHRpb25zPzogU2lnbmFsT3B0aW9ucyk6ICgpID0+IHZvaWQge1xuICByZXR1cm4gc2lnLm9uQ2hhbmdlKGZuLCBvcHRpb25zKTtcbn1cblxuZXhwb3J0IGZ1bmN0aW9uIGJhdGNoKGZuOiAoKSA9PiB2b2lkKTogdm9pZCB7XG4gIGlmIChiYXRjaGluZykge1xuICAgIGZuKCk7XG4gICAgcmV0dXJuO1xuICB9XG4gIGJhdGNoaW5nID0gdHJ1ZTtcbiAgdHJ5IHtcbiAgICBmbigpO1xuICB9IGZpbmFsbHkge1xuICAgIGJhdGNoaW5nID0gZmFsc2U7XG4gICAgZmx1c2goKTtcbiAgfVxufVxuXG5leHBvcnQgZnVuY3Rpb24gY29tcHV0ZWQ8VD4oZm46ICgpID0+IFQsIG9wdGlvbnM/OiBTaWduYWxPcHRpb25zKTogU2lnbmFsPFQ+IHtcbiAgcmV0dXJuIG5ldyBDb21wdXRlZFNpZ25hbChmbiwgb3B0aW9ucyk7XG59XG4iLCJpbXBvcnQgeyBhYm9ydE93bmVyLCBvbkFib3J0IH0gZnJvbSBcIi4vYWJvcnRcIjtcbmltcG9ydCB0eXBlIHsgQ29tcG9uZW50IH0gZnJvbSBcIi4vY29tcG9uZW50XCI7XG5pbXBvcnQgeyBoYW5kbGVFcnJvciB9IGZyb20gXCIuL2Vycm9yLWhhbmRsZXJcIjtcbmltcG9ydCB7IG9ic2VydmUsIHNpZ25hbCwgU2lnbmFsT3B0aW9ucywgdW50cmFja2VkIH0gZnJvbSBcIi4vc2lnbmFsXCI7XG5cbnR5cGUgUmVzdWx0PFQ+ID0geyB2YWx1ZTogVCB9IHwgeyBlcnJvcjogdW5rbm93biB9O1xuXG4vLyBBIHByb21pc2UgY2FuIG91dGxpdmUgZXZlcnkgY29tcG9uZW50IHRoYXQgdXNlZCBpdC4gR2l2ZSBpdCBvbmx5IGFcbi8vIGRldGFjaGFibGUgY2FsbGJhY2ssIG5ldmVyIGEgY2xvc3VyZSBvdmVyIHRoZSBsb2FkZXIgb3IgcHJldmlvdXMgdmFsdWUuXG5jbGFzcyBSZXF1ZXN0PFQ+IHtcbiAgY29udHJvbGxlciA9IG5ldyBBYm9ydENvbnRyb2xsZXIoKTtcbiAgY29tbWl0PzogKHJlc3VsdDogUmVzdWx0PFQ+KSA9PiB2b2lkO1xuXG4gIGFib3J0KCkge1xuICAgIHRoaXMuY29tbWl0ID0gdW5kZWZpbmVkO1xuICAgIGFib3J0T3duZXIodGhpcy5jb250cm9sbGVyKTtcbiAgICB0aGlzLmNvbnRyb2xsZXIgPSB1bmRlZmluZWQ7XG4gIH1cblxuICBhc3luYyBsaXN0ZW4ocHJvbWlzZTogUHJvbWlzZUxpa2U8VD4gfCBUKSB7XG4gICAgbGV0IHJlc3VsdDogUmVzdWx0PFQ+O1xuICAgIHRyeSB7IHJlc3VsdCA9IHsgdmFsdWU6IGF3YWl0IHByb21pc2UgfTsgfVxuICAgIGNhdGNoIChlcnJvcikgeyByZXN1bHQgPSB7IGVycm9yOiBlcnJvciB9OyB9XG4gICAgdGhpcy5jb21taXQ/LihyZXN1bHQpO1xuICAgIHRoaXMuY29tbWl0ID0gdW5kZWZpbmVkO1xuICB9XG59XG5cbi8qKiBEZXBlbmRlbmNpZXMgcmVhZCBzeW5jaHJvbm91c2x5IGJ5IGxvYWQgcmVzdGFydCB0aGUgcmVxdWVzdC4gKi9cbmV4cG9ydCBmdW5jdGlvbiByZXNvdXJjZTxUPihsb2FkOiAoYWJvcnQ6IEFib3J0U2lnbmFsKSA9PiBQcm9taXNlTGlrZTxUPiB8IFQsIG9wdGlvbnM/OiBTaWduYWxPcHRpb25zKSB7XG4gIHJldHVybiBjcmVhdGVSZXNvdXJjZShsb2FkLCBvcHRpb25zKTtcbn1cblxuZXhwb3J0IGZ1bmN0aW9uIGNyZWF0ZVJlc291cmNlPFQ+KFxuICBsb2FkOiAoYWJvcnQ6IEFib3J0U2lnbmFsKSA9PiBQcm9taXNlTGlrZTxUPiB8IFQsIG9wdGlvbnM/OiBTaWduYWxPcHRpb25zLCBvd25lcj86IENvbXBvbmVudFxuKSB7XG4gIGxldCBhYm9ydCA9IG9wdGlvbnM/LnNpZ25hbDtcbiAgY29uc3QgcmV2aXNpb24gPSBzaWduYWwoMCk7XG4gIGxldCBkaXNwb3NlZCA9IGZhbHNlO1xuICBjb25zdCBzdGF0ZSA9IHNpZ25hbDx7IHZhbHVlPzogVDsgbG9hZGluZzogYm9vbGVhbjsgZXJyb3I/OiB1bmtub3duIH0+KHsgbG9hZGluZzogZmFsc2UgfSk7XG4gIGxldCBjdXJyZW50OiBSZXF1ZXN0PFQ+IHwgdW5kZWZpbmVkO1xuICBjb25zdCBwdWJsaXNoID0gKG5leHQ6IHR5cGVvZiBzdGF0ZS52YWx1ZSkgPT4ge1xuICAgIHRyeSB7IHN0YXRlLnZhbHVlID0gbmV4dDsgfSBjYXRjaCAoZXJyb3IpIHtcbiAgICAgIC8vIEFuIG9ic2VydmVyIGZhaWx1cmUgc2hvdWxkIG5vdCB0dXJuIGEgc3VjY2Vzc2Z1bCBsb2FkIGludG8gYSBmYWlsdXJlLlxuICAgICAgaGFuZGxlRXJyb3IoZXJyb3IsIFwid2F0Y2hlclwiLCBvd25lcik7XG4gICAgfVxuICB9O1xuICBjb25zdCBjYW5jZWwgPSAoKSA9PiB1bnRyYWNrZWQoKCkgPT4ge1xuICAgIGNvbnN0IHJlcXVlc3QgPSBjdXJyZW50O1xuICAgIHJlcXVlc3Q/LmFib3J0KCk7XG4gICAgaWYgKHJlcXVlc3QgPT09IGN1cnJlbnQgJiYgc3RhdGUucGVlaygpLmxvYWRpbmcpIHB1Ymxpc2goeyB2YWx1ZTogc3RhdGUucGVlaygpLnZhbHVlLCBsb2FkaW5nOiBmYWxzZSB9KTtcbiAgfSk7XG4gIGNvbnN0IHN0b3AgPSBvYnNlcnZlKCgpID0+IHtcbiAgICB2b2lkIHJldmlzaW9uLnZhbHVlO1xuICAgIGNvbnN0IHByaW9yID0gY3VycmVudDtcbiAgICAvLyBEdXJpbmcgYWJvcnQgY2FsbGJhY2tzIGNhbmNlbCgpIHN0aWxsIHJlZmVycyB0byB0aGUgb2xkIHJlcXVlc3QuIElmXG4gICAgLy8gaXQgYWJvcnRlZCB0aGUgcmVwbGFjZW1lbnQsIGxvYWQgd291bGQgbmV2ZXIgcmUtcmVhZCBpdHMgZGVwZW5kZW5jaWVzLlxuICAgIGlmIChwcmlvcikgdW50cmFja2VkKCgpID0+IHByaW9yLmFib3J0KCkpO1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuO1xuICAgIGNvbnN0IHJlcXVlc3QgPSBjdXJyZW50ID0gbmV3IFJlcXVlc3Q8VD4oKTtcbiAgICBjb25zdCBwcmV2aW91cyA9IHN0YXRlLnBlZWsoKS52YWx1ZTtcbiAgICBwdWJsaXNoKHsgdmFsdWU6IHByZXZpb3VzLCBsb2FkaW5nOiB0cnVlIH0pO1xuICAgIGlmICghcmVxdWVzdC5jb250cm9sbGVyKSByZXR1cm47XG4gICAgcmVxdWVzdC5jb21taXQgPSByZXN1bHQgPT4gcHVibGlzaCh7IHZhbHVlOiBwcmV2aW91cywgLi4ucmVzdWx0LCBsb2FkaW5nOiBmYWxzZSB9KTtcbiAgICB0cnkge1xuICAgICAgdm9pZCByZXF1ZXN0Lmxpc3Rlbihsb2FkKHJlcXVlc3QuY29udHJvbGxlci5zaWduYWwpKTtcbiAgICB9IGNhdGNoIChlcnJvcikge1xuICAgICAgcmVxdWVzdC5jb21taXQ/Lih7IGVycm9yOiBlcnJvciB9KTtcbiAgICB9XG4gIH0sIGFib3J0KTtcbiAgY29uc3QgZGlzcG9zZSA9ICgpID0+IHtcbiAgICBkaXNwb3NlZCA9IHRydWU7XG4gICAgYWJvcnQ/LnJlbW92ZUV2ZW50TGlzdGVuZXIoXCJhYm9ydFwiLCBkaXNwb3NlKTtcbiAgICBzdG9wKCk7XG4gICAgY2FuY2VsKCk7XG4gICAgLy8gQSByZXRhaW5lZCByZXF1ZXN0IGhhbmRsZSBzaG91bGQgcmVsZWFzZSBpdHMgbG9hZGVyIGFuZCBvd25lciB0b28uXG4gICAgbG9hZCA9IG93bmVyID0gYWJvcnQgPSB1bmRlZmluZWQ7XG4gIH07XG4gIG9uQWJvcnQoYWJvcnQsIGRpc3Bvc2UpO1xuICBjb25zdCByZWZldGNoID0gKCkgPT4geyByZXZpc2lvbi52YWx1ZSA9IHJldmlzaW9uLnBlZWsoKSArIDE7IH07XG4gIHJldHVybiB7XG4gICAgZ2V0IHZhbHVlKCkgeyByZXR1cm4gc3RhdGUudmFsdWUudmFsdWU7IH0sXG4gICAgZ2V0IGxvYWRpbmcoKSB7IHJldHVybiBzdGF0ZS52YWx1ZS5sb2FkaW5nOyB9LFxuICAgIGdldCBlcnJvcigpIHsgcmV0dXJuIHN0YXRlLnZhbHVlLmVycm9yOyB9LFxuICAgIGNhbmNlbDogY2FuY2VsLCByZWZldGNoOiByZWZldGNoLCByZXRyeTogcmVmZXRjaCwgZGlzcG9zZTogZGlzcG9zZSxcbiAgfTtcbn1cbiIsImltcG9ydCB7IG9ic2VydmVSZXN1bHQsIGhhbmRsZUVycm9yIH0gZnJvbSBcIi4vZXJyb3ItaGFuZGxlclwiO1xuaW1wb3J0IHsgY3JlYXRlUmVzb3VyY2UgfSBmcm9tIFwiLi9yZXNvdXJjZVwiO1xuaW1wb3J0IHsgYmF0Y2gsIHNpZ25hbCwgU2lnbmFsLCBlZmZlY3QgYXMgcmF3RWZmZWN0LCBjb21wdXRlZCBhcyByYXdDb21wdXRlZCwgdW50cmFja2VkIH0gZnJvbSBcIi4vc2lnbmFsXCI7XG5pbXBvcnQgeyBUcmFuc3BpbGVyIH0gZnJvbSBcIi4vdHJhbnNwaWxlclwiO1xuaW1wb3J0IHsgS05vZGUgfSBmcm9tIFwiLi90eXBlcy9ub2Rlc1wiO1xuXG50eXBlIFdhdGNoZXI8VD4gPSAobmV3VmFsdWU6IFQsIG9sZFZhbHVlOiBUKSA9PiB2b2lkO1xuXG5mdW5jdGlvbiByZXBvcnRXYXRjaGVyKG93bmVyOiBDb21wb25lbnQsIGVycm9yOiB1bmtub3duKSB7XG4gIHVudHJhY2tlZCgoKSA9PiBoYW5kbGVFcnJvcihlcnJvciwgXCJ3YXRjaGVyXCIsIG93bmVyKSk7XG59XG5cbi8vIFNoYXJlZCBzaWduYWxzIGNhbiBiZSB3cml0dGVuIGJ5IGFub3RoZXIgYXBwbGljYXRpb24uIFJlcG9ydCBmYWlsdXJlcyB0b1xuLy8gdGhlIG9ic2VydmVyJ3Mgb3duZXIsIGluY2x1ZGluZyByZWplY3Rpb25zIGFmdGVyIHRoZSBpbml0aWF0aW5nIGV2ZW50IGVuZHMuXG5mdW5jdGlvbiBvd25lZENhbGxiYWNrPEFyZ3MgZXh0ZW5kcyB1bmtub3duW10+KG93bmVyOiBDb21wb25lbnQsIGZuOiAoLi4uYXJnczogQXJncykgPT4gdW5rbm93bikge1xuICBjb25zdCByZXBvcnQgPSByZXBvcnRXYXRjaGVyLmJpbmQobnVsbCwgb3duZXIpO1xuICByZXR1cm4gKC4uLmFyZ3M6IEFyZ3MpID0+IHtcbiAgICB0cnkge1xuICAgICAgY29uc3QgcmVzdWx0ID0gZm4oLi4uYXJncyk7XG4gICAgICBpZiAocmVzdWx0KSB1bnRyYWNrZWQoKCkgPT4gb2JzZXJ2ZVJlc3VsdChyZXN1bHQsIG93bmVyLCByZXBvcnQpKTtcbiAgICB9IGNhdGNoIChlcnJvcikge1xuICAgICAgYmluZGluZ0ZhaWxlZChlcnJvcik7XG4gICAgICByZXBvcnQoZXJyb3IpO1xuICAgIH1cbiAgfTtcbn1cblxuLy8gTW9zdCBwcm9wcyBhcmUgc25hcHNob3RzLiBPbmx5IHJldXNlZCBob3N0cyB3aXRoIGNvbXBvbmVudC1vd25lZFxuLy8gb2JzZXJ2ZXJzIG5lZWQgdG8gdHJhY2sgcmVwbGFjZW1lbnQgb2YgaW5kaXZpZHVhbCBhcmd1bWVudCB2YWx1ZXMuXG5leHBvcnQgY29uc3Qga2V5ZWRBcmdzID0gLyogQF9fUFVSRV9fICovIG5ldyBXZWFrU2V0PG9iamVjdD4oKTtcbmZ1bmN0aW9uIGxpZmV0aW1lKG93bmVyOiBDb21wb25lbnQpIHtcbiAgY29uc3QgYXJncyA9IG93bmVyLmFyZ3M7XG4gIGlmIChrZXllZEFyZ3MuZGVsZXRlKGFyZ3MpKSB7XG4gICAgZm9yIChjb25zdCBrZXkgb2YgT2JqZWN0LmtleXMoYXJncykpIHtcbiAgICAgIGNvbnN0IHNsb3QgPSBzaWduYWwoYXJnc1trZXldKTtcbiAgICAgIE9iamVjdC5kZWZpbmVQcm9wZXJ0eShhcmdzLCBrZXksIHtcbiAgICAgICAgZ2V0OiAoKSA9PiBzbG90LnZhbHVlLFxuICAgICAgICBzZXQ6IHZhbHVlID0+IHsgc2xvdC52YWx1ZSA9IHZhbHVlOyB9LFxuICAgICAgfSk7XG4gICAgfVxuICB9XG4gIHJldHVybiBvd25lci4kYWJvcnRDb250cm9sbGVyO1xufVxuXG4vLyBBIGtleWVkIHN1YnRyZWUgc2hhcmVzIG9uZSBzaWduYWwgYmF0Y2ggc28gZm9yd2FyZGVkIHByb3BzIGFuZCBjb21wdXRlZFxuLy8gcGFyZW50cyBzZXR0bGUgdG9nZXRoZXIuIE9ubHkgdW5oYW5kbGVkIGVycm9ycyBuZWVkIGEgZmluYWwgb3duZXIgbG9va3VwLlxubGV0IGZhaWx1cmVzOiBNYXA8dW5rbm93biwgQ29tcG9uZW50IHwgbnVsbD4gfCB1bmRlZmluZWQ7XG5cbmV4cG9ydCBmdW5jdGlvbiBiaW5kaW5nRmFpbGVkKGVycm9yOiB1bmtub3duKSB7XG4gIGZhaWx1cmVzPy5zZXQoZXJyb3IsIG51bGwpO1xufVxuXG5leHBvcnQgZnVuY3Rpb24gcmVmcmVzaENvbXBvbmVudChvd25lcjogQ29tcG9uZW50LCByZWZyZXNoOiAoKSA9PiB2b2lkKSB7XG4gIGlmIChmYWlsdXJlcykgcmV0dXJuIHJlZnJlc2goKTtcbiAgZmFpbHVyZXMgPSBuZXcgTWFwKCk7XG4gIHRyeSB7IGJhdGNoKHJlZnJlc2gpOyB9XG4gIGNhdGNoIChlcnJvcikge1xuICAgIGNvbnN0IHNvdXJjZSA9IGZhaWx1cmVzLmdldChlcnJvcik7XG4gICAgaWYgKHNvdXJjZSAhPT0gbnVsbCkgaGFuZGxlRXJyb3IoZXJyb3IsIFwicmVuZGVyXCIsIHNvdXJjZSA/PyBvd25lcik7XG4gIH0gZmluYWxseSB7XG4gICAgZmFpbHVyZXMgPSB1bmRlZmluZWQ7XG4gIH1cbn1cblxuaW50ZXJmYWNlIENvbXBvbmVudEFyZ3M8VEFyZ3MgZXh0ZW5kcyBSZWNvcmQ8c3RyaW5nLCBhbnk+ID0gUmVjb3JkPHN0cmluZywgYW55Pj4ge1xuICBhcmdzOiBUQXJncztcbiAgJGFib3J0Q29udHJvbGxlcj86IEFib3J0Q29udHJvbGxlcjtcbiAgcmVmPzogTm9kZTtcbiAgdHJhbnNwaWxlcj86IFRyYW5zcGlsZXI7XG59XG5cbmV4cG9ydCBjbGFzcyBDb21wb25lbnQ8VEFyZ3MgZXh0ZW5kcyBSZWNvcmQ8c3RyaW5nLCBhbnk+ID0gUmVjb3JkPHN0cmluZywgYW55Pj4ge1xuICBzdGF0aWMgdGVtcGxhdGU/OiBzdHJpbmc7XG4gIGFyZ3M6IFRBcmdzO1xuICByZWY/OiBOb2RlO1xuICB0cmFuc3BpbGVyPzogVHJhbnNwaWxlcjtcbiAgJGFib3J0Q29udHJvbGxlcjogQWJvcnRDb250cm9sbGVyO1xuICAkcmVuZGVyPzogKCkgPT4gdm9pZDtcblxuICBjb25zdHJ1Y3Rvcihwcm9wcz86IENvbXBvbmVudEFyZ3M8VEFyZ3M+KSB7XG4gICAgdGhpcy4kYWJvcnRDb250cm9sbGVyID0gcHJvcHM/LiRhYm9ydENvbnRyb2xsZXIgPz8gbmV3IEFib3J0Q29udHJvbGxlcigpO1xuICAgIHRoaXMuYXJncyA9IHByb3BzPy5hcmdzID8/IHt9IGFzIFRBcmdzO1xuICAgIGlmIChwcm9wcz8ucmVmKSB7XG4gICAgICB0aGlzLnJlZiA9IHByb3BzLnJlZjtcbiAgICAgIGNvbnN0IHNjb3BlID0gKHRoaXMuY29uc3RydWN0b3IgYXMgYW55KS4kc2NvcGU7XG4gICAgICBpZiAoc2NvcGUgIT09IHVuZGVmaW5lZCAmJiB0aGlzLnJlZiBpbnN0YW5jZW9mIEVsZW1lbnQpIHRoaXMucmVmLnNldEF0dHJpYnV0ZShcImRhdGEtay1zY29wZVwiLCBzY29wZSk7XG4gICAgfVxuICAgIGlmIChwcm9wcz8udHJhbnNwaWxlcikge1xuICAgICAgdGhpcy50cmFuc3BpbGVyID0gcHJvcHMudHJhbnNwaWxlcjtcbiAgICB9XG4gIH1cblxuICAvKipcbiAgICogQ3JlYXRlcyBhIHJlYWN0aXZlIGVmZmVjdCB0aWVkIHRvIHRoZSBjb21wb25lbnQncyBsaWZlY3ljbGUuXG4gICAqIFJ1bnMgaW1tZWRpYXRlbHkgYW5kIHJlLXJ1bnMgd2hlbiBhbnkgc2lnbmFsIGRlcGVuZGVuY3kgY2hhbmdlcy5cbiAgICovXG4gIGVmZmVjdChmbjogKCkgPT4gdm9pZCk6IHZvaWQge1xuICAgIHJhd0VmZmVjdChvd25lZENhbGxiYWNrKHRoaXMsIGZuKSwgbGlmZXRpbWUodGhpcykpO1xuICB9XG5cbiAgLyoqXG4gICAqIFdhdGNoZXMgYSBzcGVjaWZpYyBzaWduYWwgZm9yIGNoYW5nZXMuXG4gICAqIERvZXMgTk9UIHJ1biBpbW1lZGlhdGVseS5cbiAgICovXG4gIHdhdGNoPFQ+KHNpZzogU2lnbmFsPFQ+LCBmbjogV2F0Y2hlcjxUPik6IHZvaWQge1xuICAgIHNpZy5vbkNoYW5nZShvd25lZENhbGxiYWNrKHRoaXMsIGZuKSwgeyBzaWduYWw6IHRoaXMuJGFib3J0Q29udHJvbGxlci5zaWduYWwgfSk7XG4gIH1cblxuICAvKipcbiAgICogQ3JlYXRlcyBhIGNvbXB1dGVkIHNpZ25hbCB0aWVkIHRvIHRoZSBjb21wb25lbnQncyBsaWZlY3ljbGUuXG4gICAqIFRoZSBpbnRlcm5hbCBlZmZlY3QgaXMgYXV0b21hdGljYWxseSBjbGVhbmVkIHVwIHdoZW4gdGhlIGNvbXBvbmVudCBpcyBkZXN0cm95ZWQuXG4gICAqL1xuICBjb21wdXRlZDxUPihmbjogKCkgPT4gVCk6IFNpZ25hbDxUPiB7XG4gICAgcmV0dXJuIHJhd0NvbXB1dGVkKCgpID0+IHtcbiAgICAgIHRyeSB7IHJldHVybiBmbigpOyB9XG4gICAgICBjYXRjaCAoZXJyb3IpIHtcbiAgICAgICAgaWYgKGZhaWx1cmVzICYmICFmYWlsdXJlcy5oYXMoZXJyb3IpKSBmYWlsdXJlcy5zZXQoZXJyb3IsIHRoaXMpO1xuICAgICAgICB0aHJvdyBlcnJvcjtcbiAgICAgIH1cbiAgICB9LCBsaWZldGltZSh0aGlzKSk7XG4gIH1cblxuICByZXNvdXJjZTxUPihsb2FkOiAoYWJvcnQ6IEFib3J0U2lnbmFsKSA9PiBQcm9taXNlTGlrZTxUPiB8IFQpIHtcbiAgICByZXR1cm4gY3JlYXRlUmVzb3VyY2UobG9hZCwgbGlmZXRpbWUodGhpcyksIHRoaXMpO1xuICB9XG5cbiAgb25Nb3VudCgpIHsgfVxuICBvblJlbmRlcigpIHsgfVxuICBvbkNoYW5nZXMoKSB7IH1cbiAgb25EZXN0cm95KCkgeyB9XG4gIG9uRXJyb3I/KGVycm9yOiBFcnJvciwgcGhhc2U6IHN0cmluZyk6IHZvaWQ7XG5cbiAgcmVuZGVyKCkge1xuICAgIHRoaXMuJHJlbmRlcj8uKCk7XG4gIH1cbn1cblxuZXhwb3J0IHR5cGUgS2FzcGVyRW50aXR5ID0gQ29tcG9uZW50IHwgUmVjb3JkPHN0cmluZywgYW55PiB8IG51bGwgfCB1bmRlZmluZWQ7XG5cbmV4cG9ydCB0eXBlIENvbXBvbmVudENsYXNzID0geyBuZXcoYXJncz86IENvbXBvbmVudEFyZ3M8YW55Pik6IENvbXBvbmVudCB9O1xuZXhwb3J0IGludGVyZmFjZSBDb21wb25lbnRSZWdpc3RyeSB7XG4gIFt0YWdOYW1lOiBzdHJpbmddOiB7XG4gICAgY29tcG9uZW50OiBDb21wb25lbnRDbGFzcyB8ICgoKSA9PiBQcm9taXNlPENvbXBvbmVudENsYXNzPik7XG4gICAgbm9kZXM/OiBLTm9kZVtdO1xuICAgIGxhenk/OiBib29sZWFuO1xuICAgIGZhbGxiYWNrPzogQ29tcG9uZW50Q2xhc3M7XG4gIH07XG59XG4iLCJpbXBvcnQgeyBUb2tlbiwgVG9rZW5UeXBlIH0gZnJvbSAnLi90b2tlbic7XG5cbmV4cG9ydCBhYnN0cmFjdCBjbGFzcyBFeHByIHtcbiAgcHVibGljIHJlc3VsdDogYW55O1xuICBwdWJsaWMgbGluZTogbnVtYmVyO1xuICAvLyB0c2xpbnQ6ZGlzYWJsZS1uZXh0LWxpbmVcbiAgY29uc3RydWN0b3IoKSB7IH1cbiAgcHVibGljIGFic3RyYWN0IGFjY2VwdDxSPih2aXNpdG9yOiBFeHByVmlzaXRvcjxSPik6IFI7XG59XG5cbi8vIHRzbGludDpkaXNhYmxlLW5leHQtbGluZVxuZXhwb3J0IGludGVyZmFjZSBFeHByVmlzaXRvcjxSPiB7XG4gICAgdmlzaXRBcnJvd0Z1bmN0aW9uRXhwcihleHByOiBBcnJvd0Z1bmN0aW9uKTogUjtcbiAgICB2aXNpdEFzc2lnbkV4cHIoZXhwcjogQXNzaWduKTogUjtcbiAgICB2aXNpdEJpbmFyeUV4cHIoZXhwcjogQmluYXJ5KTogUjtcbiAgICB2aXNpdENhbGxFeHByKGV4cHI6IENhbGwpOiBSO1xuICAgIHZpc2l0RGVidWdFeHByKGV4cHI6IERlYnVnKTogUjtcbiAgICB2aXNpdERpY3Rpb25hcnlFeHByKGV4cHI6IERpY3Rpb25hcnkpOiBSO1xuICAgIHZpc2l0RWFjaEV4cHIoZXhwcjogRWFjaCk6IFI7XG4gICAgdmlzaXRHZXRFeHByKGV4cHI6IEdldCk6IFI7XG4gICAgdmlzaXRHcm91cGluZ0V4cHIoZXhwcjogR3JvdXBpbmcpOiBSO1xuICAgIHZpc2l0S2V5RXhwcihleHByOiBLZXkpOiBSO1xuICAgIHZpc2l0TG9naWNhbEV4cHIoZXhwcjogTG9naWNhbCk6IFI7XG4gICAgdmlzaXRMaXN0RXhwcihleHByOiBMaXN0KTogUjtcbiAgICB2aXNpdExpdGVyYWxFeHByKGV4cHI6IExpdGVyYWwpOiBSO1xuICAgIHZpc2l0TmV3RXhwcihleHByOiBOZXcpOiBSO1xuICAgIHZpc2l0TnVsbENvYWxlc2NpbmdFeHByKGV4cHI6IE51bGxDb2FsZXNjaW5nKTogUjtcbiAgICB2aXNpdFBvc3RmaXhFeHByKGV4cHI6IFBvc3RmaXgpOiBSO1xuICAgIHZpc2l0U2V0RXhwcihleHByOiBTZXQpOiBSO1xuICAgIHZpc2l0UGlwZWxpbmVFeHByKGV4cHI6IFBpcGVsaW5lKTogUjtcbiAgICB2aXNpdFNwcmVhZEV4cHIoZXhwcjogU3ByZWFkKTogUjtcbiAgICB2aXNpdFRlbXBsYXRlRXhwcihleHByOiBUZW1wbGF0ZSk6IFI7XG4gICAgdmlzaXRUZXJuYXJ5RXhwcihleHByOiBUZXJuYXJ5KTogUjtcbiAgICB2aXNpdFR5cGVvZkV4cHIoZXhwcjogVHlwZW9mKTogUjtcbiAgICB2aXNpdFVuYXJ5RXhwcihleHByOiBVbmFyeSk6IFI7XG4gICAgdmlzaXRWYXJpYWJsZUV4cHIoZXhwcjogVmFyaWFibGUpOiBSO1xuICAgIHZpc2l0Vm9pZEV4cHIoZXhwcjogVm9pZCk6IFI7XG59XG5cbmV4cG9ydCBjbGFzcyBBcnJvd0Z1bmN0aW9uIGV4dGVuZHMgRXhwciB7XG4gICAgcHVibGljIHBhcmFtczogVG9rZW5bXTtcbiAgICBwdWJsaWMgYm9keTogRXhwcjtcblxuICAgIGNvbnN0cnVjdG9yKHBhcmFtczogVG9rZW5bXSwgYm9keTogRXhwciwgbGluZTogbnVtYmVyKSB7XG4gICAgICAgIHN1cGVyKCk7XG4gICAgICAgIHRoaXMucGFyYW1zID0gcGFyYW1zO1xuICAgICAgICB0aGlzLmJvZHkgPSBib2R5O1xuICAgICAgICB0aGlzLmxpbmUgPSBsaW5lO1xuICAgIH1cblxuICBwdWJsaWMgYWNjZXB0PFI+KHZpc2l0b3I6IEV4cHJWaXNpdG9yPFI+KTogUiB7XG4gICAgICByZXR1cm4gdmlzaXRvci52aXNpdEFycm93RnVuY3Rpb25FeHByKHRoaXMpO1xuICB9XG5cbiAgcHVibGljIHRvU3RyaW5nKCk6IHN0cmluZyB7XG4gICAgICByZXR1cm4gJ0V4cHIuQXJyb3dGdW5jdGlvbic7XG4gIH1cbn1cblxuZXhwb3J0IGNsYXNzIEFzc2lnbiBleHRlbmRzIEV4cHIge1xuICAgIHB1YmxpYyBuYW1lOiBUb2tlbjtcbiAgICBwdWJsaWMgdmFsdWU6IEV4cHI7XG5cbiAgICBjb25zdHJ1Y3RvcihuYW1lOiBUb2tlbiwgdmFsdWU6IEV4cHIsIGxpbmU6IG51bWJlcikge1xuICAgICAgICBzdXBlcigpO1xuICAgICAgICB0aGlzLm5hbWUgPSBuYW1lO1xuICAgICAgICB0aGlzLnZhbHVlID0gdmFsdWU7XG4gICAgICAgIHRoaXMubGluZSA9IGxpbmU7XG4gICAgfVxuXG4gIHB1YmxpYyBhY2NlcHQ8Uj4odmlzaXRvcjogRXhwclZpc2l0b3I8Uj4pOiBSIHtcbiAgICAgIHJldHVybiB2aXNpdG9yLnZpc2l0QXNzaWduRXhwcih0aGlzKTtcbiAgfVxuXG4gIHB1YmxpYyB0b1N0cmluZygpOiBzdHJpbmcge1xuICAgICAgcmV0dXJuICdFeHByLkFzc2lnbic7XG4gIH1cbn1cblxuZXhwb3J0IGNsYXNzIEJpbmFyeSBleHRlbmRzIEV4cHIge1xuICAgIHB1YmxpYyBsZWZ0OiBFeHByO1xuICAgIHB1YmxpYyBvcGVyYXRvcjogVG9rZW47XG4gICAgcHVibGljIHJpZ2h0OiBFeHByO1xuXG4gICAgY29uc3RydWN0b3IobGVmdDogRXhwciwgb3BlcmF0b3I6IFRva2VuLCByaWdodDogRXhwciwgbGluZTogbnVtYmVyKSB7XG4gICAgICAgIHN1cGVyKCk7XG4gICAgICAgIHRoaXMubGVmdCA9IGxlZnQ7XG4gICAgICAgIHRoaXMub3BlcmF0b3IgPSBvcGVyYXRvcjtcbiAgICAgICAgdGhpcy5yaWdodCA9IHJpZ2h0O1xuICAgICAgICB0aGlzLmxpbmUgPSBsaW5lO1xuICAgIH1cblxuICBwdWJsaWMgYWNjZXB0PFI+KHZpc2l0b3I6IEV4cHJWaXNpdG9yPFI+KTogUiB7XG4gICAgICByZXR1cm4gdmlzaXRvci52aXNpdEJpbmFyeUV4cHIodGhpcyk7XG4gIH1cblxuICBwdWJsaWMgdG9TdHJpbmcoKTogc3RyaW5nIHtcbiAgICAgIHJldHVybiAnRXhwci5CaW5hcnknO1xuICB9XG59XG5cbmV4cG9ydCBjbGFzcyBDYWxsIGV4dGVuZHMgRXhwciB7XG4gICAgcHVibGljIGNhbGxlZTogRXhwcjtcbiAgICBwdWJsaWMgcGFyZW46IFRva2VuO1xuICAgIHB1YmxpYyBhcmdzOiBFeHByW107XG4gICAgcHVibGljIG9wdGlvbmFsOiBib29sZWFuO1xuXG4gICAgY29uc3RydWN0b3IoY2FsbGVlOiBFeHByLCBwYXJlbjogVG9rZW4sIGFyZ3M6IEV4cHJbXSwgbGluZTogbnVtYmVyLCBvcHRpb25hbCA9IGZhbHNlKSB7XG4gICAgICAgIHN1cGVyKCk7XG4gICAgICAgIHRoaXMuY2FsbGVlID0gY2FsbGVlO1xuICAgICAgICB0aGlzLnBhcmVuID0gcGFyZW47XG4gICAgICAgIHRoaXMuYXJncyA9IGFyZ3M7XG4gICAgICAgIHRoaXMubGluZSA9IGxpbmU7XG4gICAgICAgIHRoaXMub3B0aW9uYWwgPSBvcHRpb25hbDtcbiAgICB9XG5cbiAgcHVibGljIGFjY2VwdDxSPih2aXNpdG9yOiBFeHByVmlzaXRvcjxSPik6IFIge1xuICAgICAgcmV0dXJuIHZpc2l0b3IudmlzaXRDYWxsRXhwcih0aGlzKTtcbiAgfVxuXG4gIHB1YmxpYyB0b1N0cmluZygpOiBzdHJpbmcge1xuICAgICAgcmV0dXJuICdFeHByLkNhbGwnO1xuICB9XG59XG5cbmV4cG9ydCBjbGFzcyBEZWJ1ZyBleHRlbmRzIEV4cHIge1xuICAgIHB1YmxpYyB2YWx1ZTogRXhwcjtcblxuICAgIGNvbnN0cnVjdG9yKHZhbHVlOiBFeHByLCBsaW5lOiBudW1iZXIpIHtcbiAgICAgICAgc3VwZXIoKTtcbiAgICAgICAgdGhpcy52YWx1ZSA9IHZhbHVlO1xuICAgICAgICB0aGlzLmxpbmUgPSBsaW5lO1xuICAgIH1cblxuICBwdWJsaWMgYWNjZXB0PFI+KHZpc2l0b3I6IEV4cHJWaXNpdG9yPFI+KTogUiB7XG4gICAgICByZXR1cm4gdmlzaXRvci52aXNpdERlYnVnRXhwcih0aGlzKTtcbiAgfVxuXG4gIHB1YmxpYyB0b1N0cmluZygpOiBzdHJpbmcge1xuICAgICAgcmV0dXJuICdFeHByLkRlYnVnJztcbiAgfVxufVxuXG5leHBvcnQgY2xhc3MgRGljdGlvbmFyeSBleHRlbmRzIEV4cHIge1xuICAgIHB1YmxpYyBwcm9wZXJ0aWVzOiBFeHByW107XG5cbiAgICBjb25zdHJ1Y3Rvcihwcm9wZXJ0aWVzOiBFeHByW10sIGxpbmU6IG51bWJlcikge1xuICAgICAgICBzdXBlcigpO1xuICAgICAgICB0aGlzLnByb3BlcnRpZXMgPSBwcm9wZXJ0aWVzO1xuICAgICAgICB0aGlzLmxpbmUgPSBsaW5lO1xuICAgIH1cblxuICBwdWJsaWMgYWNjZXB0PFI+KHZpc2l0b3I6IEV4cHJWaXNpdG9yPFI+KTogUiB7XG4gICAgICByZXR1cm4gdmlzaXRvci52aXNpdERpY3Rpb25hcnlFeHByKHRoaXMpO1xuICB9XG5cbiAgcHVibGljIHRvU3RyaW5nKCk6IHN0cmluZyB7XG4gICAgICByZXR1cm4gJ0V4cHIuRGljdGlvbmFyeSc7XG4gIH1cbn1cblxuZXhwb3J0IGNsYXNzIEVhY2ggZXh0ZW5kcyBFeHByIHtcbiAgICBwdWJsaWMgbmFtZTogVG9rZW47XG4gICAgcHVibGljIGtleTogVG9rZW47XG4gICAgcHVibGljIGl0ZXJhYmxlOiBFeHByO1xuXG4gICAgY29uc3RydWN0b3IobmFtZTogVG9rZW4sIGtleTogVG9rZW4sIGl0ZXJhYmxlOiBFeHByLCBsaW5lOiBudW1iZXIpIHtcbiAgICAgICAgc3VwZXIoKTtcbiAgICAgICAgdGhpcy5uYW1lID0gbmFtZTtcbiAgICAgICAgdGhpcy5rZXkgPSBrZXk7XG4gICAgICAgIHRoaXMuaXRlcmFibGUgPSBpdGVyYWJsZTtcbiAgICAgICAgdGhpcy5saW5lID0gbGluZTtcbiAgICB9XG5cbiAgcHVibGljIGFjY2VwdDxSPih2aXNpdG9yOiBFeHByVmlzaXRvcjxSPik6IFIge1xuICAgICAgcmV0dXJuIHZpc2l0b3IudmlzaXRFYWNoRXhwcih0aGlzKTtcbiAgfVxuXG4gIHB1YmxpYyB0b1N0cmluZygpOiBzdHJpbmcge1xuICAgICAgcmV0dXJuICdFeHByLkVhY2gnO1xuICB9XG59XG5cbmV4cG9ydCBjbGFzcyBHZXQgZXh0ZW5kcyBFeHByIHtcbiAgICBwdWJsaWMgZW50aXR5OiBFeHByO1xuICAgIHB1YmxpYyBrZXk6IEV4cHI7XG4gICAgcHVibGljIHR5cGU6IFRva2VuVHlwZTtcblxuICAgIGNvbnN0cnVjdG9yKGVudGl0eTogRXhwciwga2V5OiBFeHByLCB0eXBlOiBUb2tlblR5cGUsIGxpbmU6IG51bWJlcikge1xuICAgICAgICBzdXBlcigpO1xuICAgICAgICB0aGlzLmVudGl0eSA9IGVudGl0eTtcbiAgICAgICAgdGhpcy5rZXkgPSBrZXk7XG4gICAgICAgIHRoaXMudHlwZSA9IHR5cGU7XG4gICAgICAgIHRoaXMubGluZSA9IGxpbmU7XG4gICAgfVxuXG4gIHB1YmxpYyBhY2NlcHQ8Uj4odmlzaXRvcjogRXhwclZpc2l0b3I8Uj4pOiBSIHtcbiAgICAgIHJldHVybiB2aXNpdG9yLnZpc2l0R2V0RXhwcih0aGlzKTtcbiAgfVxuXG4gIHB1YmxpYyB0b1N0cmluZygpOiBzdHJpbmcge1xuICAgICAgcmV0dXJuICdFeHByLkdldCc7XG4gIH1cbn1cblxuZXhwb3J0IGNsYXNzIEdyb3VwaW5nIGV4dGVuZHMgRXhwciB7XG4gICAgcHVibGljIGV4cHJlc3Npb246IEV4cHI7XG5cbiAgICBjb25zdHJ1Y3RvcihleHByZXNzaW9uOiBFeHByLCBsaW5lOiBudW1iZXIpIHtcbiAgICAgICAgc3VwZXIoKTtcbiAgICAgICAgdGhpcy5leHByZXNzaW9uID0gZXhwcmVzc2lvbjtcbiAgICAgICAgdGhpcy5saW5lID0gbGluZTtcbiAgICB9XG5cbiAgcHVibGljIGFjY2VwdDxSPih2aXNpdG9yOiBFeHByVmlzaXRvcjxSPik6IFIge1xuICAgICAgcmV0dXJuIHZpc2l0b3IudmlzaXRHcm91cGluZ0V4cHIodGhpcyk7XG4gIH1cblxuICBwdWJsaWMgdG9TdHJpbmcoKTogc3RyaW5nIHtcbiAgICAgIHJldHVybiAnRXhwci5Hcm91cGluZyc7XG4gIH1cbn1cblxuZXhwb3J0IGNsYXNzIEtleSBleHRlbmRzIEV4cHIge1xuICAgIHB1YmxpYyBuYW1lOiBUb2tlbjtcblxuICAgIGNvbnN0cnVjdG9yKG5hbWU6IFRva2VuLCBsaW5lOiBudW1iZXIpIHtcbiAgICAgICAgc3VwZXIoKTtcbiAgICAgICAgdGhpcy5uYW1lID0gbmFtZTtcbiAgICAgICAgdGhpcy5saW5lID0gbGluZTtcbiAgICB9XG5cbiAgcHVibGljIGFjY2VwdDxSPih2aXNpdG9yOiBFeHByVmlzaXRvcjxSPik6IFIge1xuICAgICAgcmV0dXJuIHZpc2l0b3IudmlzaXRLZXlFeHByKHRoaXMpO1xuICB9XG5cbiAgcHVibGljIHRvU3RyaW5nKCk6IHN0cmluZyB7XG4gICAgICByZXR1cm4gJ0V4cHIuS2V5JztcbiAgfVxufVxuXG5leHBvcnQgY2xhc3MgTG9naWNhbCBleHRlbmRzIEV4cHIge1xuICAgIHB1YmxpYyBsZWZ0OiBFeHByO1xuICAgIHB1YmxpYyBvcGVyYXRvcjogVG9rZW47XG4gICAgcHVibGljIHJpZ2h0OiBFeHByO1xuXG4gICAgY29uc3RydWN0b3IobGVmdDogRXhwciwgb3BlcmF0b3I6IFRva2VuLCByaWdodDogRXhwciwgbGluZTogbnVtYmVyKSB7XG4gICAgICAgIHN1cGVyKCk7XG4gICAgICAgIHRoaXMubGVmdCA9IGxlZnQ7XG4gICAgICAgIHRoaXMub3BlcmF0b3IgPSBvcGVyYXRvcjtcbiAgICAgICAgdGhpcy5yaWdodCA9IHJpZ2h0O1xuICAgICAgICB0aGlzLmxpbmUgPSBsaW5lO1xuICAgIH1cblxuICBwdWJsaWMgYWNjZXB0PFI+KHZpc2l0b3I6IEV4cHJWaXNpdG9yPFI+KTogUiB7XG4gICAgICByZXR1cm4gdmlzaXRvci52aXNpdExvZ2ljYWxFeHByKHRoaXMpO1xuICB9XG5cbiAgcHVibGljIHRvU3RyaW5nKCk6IHN0cmluZyB7XG4gICAgICByZXR1cm4gJ0V4cHIuTG9naWNhbCc7XG4gIH1cbn1cblxuZXhwb3J0IGNsYXNzIExpc3QgZXh0ZW5kcyBFeHByIHtcbiAgICBwdWJsaWMgdmFsdWU6IEV4cHJbXTtcblxuICAgIGNvbnN0cnVjdG9yKHZhbHVlOiBFeHByW10sIGxpbmU6IG51bWJlcikge1xuICAgICAgICBzdXBlcigpO1xuICAgICAgICB0aGlzLnZhbHVlID0gdmFsdWU7XG4gICAgICAgIHRoaXMubGluZSA9IGxpbmU7XG4gICAgfVxuXG4gIHB1YmxpYyBhY2NlcHQ8Uj4odmlzaXRvcjogRXhwclZpc2l0b3I8Uj4pOiBSIHtcbiAgICAgIHJldHVybiB2aXNpdG9yLnZpc2l0TGlzdEV4cHIodGhpcyk7XG4gIH1cblxuICBwdWJsaWMgdG9TdHJpbmcoKTogc3RyaW5nIHtcbiAgICAgIHJldHVybiAnRXhwci5MaXN0JztcbiAgfVxufVxuXG5leHBvcnQgY2xhc3MgTGl0ZXJhbCBleHRlbmRzIEV4cHIge1xuICAgIHB1YmxpYyB2YWx1ZTogYW55O1xuXG4gICAgY29uc3RydWN0b3IodmFsdWU6IGFueSwgbGluZTogbnVtYmVyKSB7XG4gICAgICAgIHN1cGVyKCk7XG4gICAgICAgIHRoaXMudmFsdWUgPSB2YWx1ZTtcbiAgICAgICAgdGhpcy5saW5lID0gbGluZTtcbiAgICB9XG5cbiAgcHVibGljIGFjY2VwdDxSPih2aXNpdG9yOiBFeHByVmlzaXRvcjxSPik6IFIge1xuICAgICAgcmV0dXJuIHZpc2l0b3IudmlzaXRMaXRlcmFsRXhwcih0aGlzKTtcbiAgfVxuXG4gIHB1YmxpYyB0b1N0cmluZygpOiBzdHJpbmcge1xuICAgICAgcmV0dXJuICdFeHByLkxpdGVyYWwnO1xuICB9XG59XG5cbmV4cG9ydCBjbGFzcyBOZXcgZXh0ZW5kcyBFeHByIHtcbiAgICBwdWJsaWMgY2xheno6IEV4cHI7XG4gICAgcHVibGljIGFyZ3M6IEV4cHJbXTtcblxuICAgIGNvbnN0cnVjdG9yKGNsYXp6OiBFeHByLCBhcmdzOiBFeHByW10sIGxpbmU6IG51bWJlcikge1xuICAgICAgICBzdXBlcigpO1xuICAgICAgICB0aGlzLmNsYXp6ID0gY2xheno7XG4gICAgICAgIHRoaXMuYXJncyA9IGFyZ3M7XG4gICAgICAgIHRoaXMubGluZSA9IGxpbmU7XG4gICAgfVxuXG4gIHB1YmxpYyBhY2NlcHQ8Uj4odmlzaXRvcjogRXhwclZpc2l0b3I8Uj4pOiBSIHtcbiAgICAgIHJldHVybiB2aXNpdG9yLnZpc2l0TmV3RXhwcih0aGlzKTtcbiAgfVxuXG4gIHB1YmxpYyB0b1N0cmluZygpOiBzdHJpbmcge1xuICAgICAgcmV0dXJuICdFeHByLk5ldyc7XG4gIH1cbn1cblxuZXhwb3J0IGNsYXNzIE51bGxDb2FsZXNjaW5nIGV4dGVuZHMgRXhwciB7XG4gICAgcHVibGljIGxlZnQ6IEV4cHI7XG4gICAgcHVibGljIHJpZ2h0OiBFeHByO1xuXG4gICAgY29uc3RydWN0b3IobGVmdDogRXhwciwgcmlnaHQ6IEV4cHIsIGxpbmU6IG51bWJlcikge1xuICAgICAgICBzdXBlcigpO1xuICAgICAgICB0aGlzLmxlZnQgPSBsZWZ0O1xuICAgICAgICB0aGlzLnJpZ2h0ID0gcmlnaHQ7XG4gICAgICAgIHRoaXMubGluZSA9IGxpbmU7XG4gICAgfVxuXG4gIHB1YmxpYyBhY2NlcHQ8Uj4odmlzaXRvcjogRXhwclZpc2l0b3I8Uj4pOiBSIHtcbiAgICAgIHJldHVybiB2aXNpdG9yLnZpc2l0TnVsbENvYWxlc2NpbmdFeHByKHRoaXMpO1xuICB9XG5cbiAgcHVibGljIHRvU3RyaW5nKCk6IHN0cmluZyB7XG4gICAgICByZXR1cm4gJ0V4cHIuTnVsbENvYWxlc2NpbmcnO1xuICB9XG59XG5cbmV4cG9ydCBjbGFzcyBQb3N0Zml4IGV4dGVuZHMgRXhwciB7XG4gICAgcHVibGljIGVudGl0eTogRXhwcjtcbiAgICBwdWJsaWMgaW5jcmVtZW50OiBudW1iZXI7XG5cbiAgICBjb25zdHJ1Y3RvcihlbnRpdHk6IEV4cHIsIGluY3JlbWVudDogbnVtYmVyLCBsaW5lOiBudW1iZXIpIHtcbiAgICAgICAgc3VwZXIoKTtcbiAgICAgICAgdGhpcy5lbnRpdHkgPSBlbnRpdHk7XG4gICAgICAgIHRoaXMuaW5jcmVtZW50ID0gaW5jcmVtZW50O1xuICAgICAgICB0aGlzLmxpbmUgPSBsaW5lO1xuICAgIH1cblxuICBwdWJsaWMgYWNjZXB0PFI+KHZpc2l0b3I6IEV4cHJWaXNpdG9yPFI+KTogUiB7XG4gICAgICByZXR1cm4gdmlzaXRvci52aXNpdFBvc3RmaXhFeHByKHRoaXMpO1xuICB9XG5cbiAgcHVibGljIHRvU3RyaW5nKCk6IHN0cmluZyB7XG4gICAgICByZXR1cm4gJ0V4cHIuUG9zdGZpeCc7XG4gIH1cbn1cblxuZXhwb3J0IGNsYXNzIFNldCBleHRlbmRzIEV4cHIge1xuICAgIHB1YmxpYyBlbnRpdHk6IEV4cHI7XG4gICAgcHVibGljIGtleTogRXhwcjtcbiAgICBwdWJsaWMgdmFsdWU6IEV4cHI7XG5cbiAgICBjb25zdHJ1Y3RvcihlbnRpdHk6IEV4cHIsIGtleTogRXhwciwgdmFsdWU6IEV4cHIsIGxpbmU6IG51bWJlcikge1xuICAgICAgICBzdXBlcigpO1xuICAgICAgICB0aGlzLmVudGl0eSA9IGVudGl0eTtcbiAgICAgICAgdGhpcy5rZXkgPSBrZXk7XG4gICAgICAgIHRoaXMudmFsdWUgPSB2YWx1ZTtcbiAgICAgICAgdGhpcy5saW5lID0gbGluZTtcbiAgICB9XG5cbiAgcHVibGljIGFjY2VwdDxSPih2aXNpdG9yOiBFeHByVmlzaXRvcjxSPik6IFIge1xuICAgICAgcmV0dXJuIHZpc2l0b3IudmlzaXRTZXRFeHByKHRoaXMpO1xuICB9XG5cbiAgcHVibGljIHRvU3RyaW5nKCk6IHN0cmluZyB7XG4gICAgICByZXR1cm4gJ0V4cHIuU2V0JztcbiAgfVxufVxuXG5leHBvcnQgY2xhc3MgUGlwZWxpbmUgZXh0ZW5kcyBFeHByIHtcbiAgICBwdWJsaWMgbGVmdDogRXhwcjtcbiAgICBwdWJsaWMgcmlnaHQ6IEV4cHI7XG5cbiAgICBjb25zdHJ1Y3RvcihsZWZ0OiBFeHByLCByaWdodDogRXhwciwgbGluZTogbnVtYmVyKSB7XG4gICAgICAgIHN1cGVyKCk7XG4gICAgICAgIHRoaXMubGVmdCA9IGxlZnQ7XG4gICAgICAgIHRoaXMucmlnaHQgPSByaWdodDtcbiAgICAgICAgdGhpcy5saW5lID0gbGluZTtcbiAgICB9XG5cbiAgcHVibGljIGFjY2VwdDxSPih2aXNpdG9yOiBFeHByVmlzaXRvcjxSPik6IFIge1xuICAgICAgcmV0dXJuIHZpc2l0b3IudmlzaXRQaXBlbGluZUV4cHIodGhpcyk7XG4gIH1cblxuICBwdWJsaWMgdG9TdHJpbmcoKTogc3RyaW5nIHtcbiAgICAgIHJldHVybiAnRXhwci5QaXBlbGluZSc7XG4gIH1cbn1cblxuZXhwb3J0IGNsYXNzIFNwcmVhZCBleHRlbmRzIEV4cHIge1xuICAgIHB1YmxpYyB2YWx1ZTogRXhwcjtcblxuICAgIGNvbnN0cnVjdG9yKHZhbHVlOiBFeHByLCBsaW5lOiBudW1iZXIpIHtcbiAgICAgICAgc3VwZXIoKTtcbiAgICAgICAgdGhpcy52YWx1ZSA9IHZhbHVlO1xuICAgICAgICB0aGlzLmxpbmUgPSBsaW5lO1xuICAgIH1cblxuICBwdWJsaWMgYWNjZXB0PFI+KHZpc2l0b3I6IEV4cHJWaXNpdG9yPFI+KTogUiB7XG4gICAgICByZXR1cm4gdmlzaXRvci52aXNpdFNwcmVhZEV4cHIodGhpcyk7XG4gIH1cblxuICBwdWJsaWMgdG9TdHJpbmcoKTogc3RyaW5nIHtcbiAgICAgIHJldHVybiAnRXhwci5TcHJlYWQnO1xuICB9XG59XG5cbmV4cG9ydCBjbGFzcyBUZW1wbGF0ZSBleHRlbmRzIEV4cHIge1xuICAgIHB1YmxpYyB2YWx1ZTogc3RyaW5nO1xuXG4gICAgY29uc3RydWN0b3IodmFsdWU6IHN0cmluZywgbGluZTogbnVtYmVyKSB7XG4gICAgICAgIHN1cGVyKCk7XG4gICAgICAgIHRoaXMudmFsdWUgPSB2YWx1ZTtcbiAgICAgICAgdGhpcy5saW5lID0gbGluZTtcbiAgICB9XG5cbiAgcHVibGljIGFjY2VwdDxSPih2aXNpdG9yOiBFeHByVmlzaXRvcjxSPik6IFIge1xuICAgICAgcmV0dXJuIHZpc2l0b3IudmlzaXRUZW1wbGF0ZUV4cHIodGhpcyk7XG4gIH1cblxuICBwdWJsaWMgdG9TdHJpbmcoKTogc3RyaW5nIHtcbiAgICAgIHJldHVybiAnRXhwci5UZW1wbGF0ZSc7XG4gIH1cbn1cblxuZXhwb3J0IGNsYXNzIFRlcm5hcnkgZXh0ZW5kcyBFeHByIHtcbiAgICBwdWJsaWMgY29uZGl0aW9uOiBFeHByO1xuICAgIHB1YmxpYyB0aGVuRXhwcjogRXhwcjtcbiAgICBwdWJsaWMgZWxzZUV4cHI6IEV4cHI7XG5cbiAgICBjb25zdHJ1Y3Rvcihjb25kaXRpb246IEV4cHIsIHRoZW5FeHByOiBFeHByLCBlbHNlRXhwcjogRXhwciwgbGluZTogbnVtYmVyKSB7XG4gICAgICAgIHN1cGVyKCk7XG4gICAgICAgIHRoaXMuY29uZGl0aW9uID0gY29uZGl0aW9uO1xuICAgICAgICB0aGlzLnRoZW5FeHByID0gdGhlbkV4cHI7XG4gICAgICAgIHRoaXMuZWxzZUV4cHIgPSBlbHNlRXhwcjtcbiAgICAgICAgdGhpcy5saW5lID0gbGluZTtcbiAgICB9XG5cbiAgcHVibGljIGFjY2VwdDxSPih2aXNpdG9yOiBFeHByVmlzaXRvcjxSPik6IFIge1xuICAgICAgcmV0dXJuIHZpc2l0b3IudmlzaXRUZXJuYXJ5RXhwcih0aGlzKTtcbiAgfVxuXG4gIHB1YmxpYyB0b1N0cmluZygpOiBzdHJpbmcge1xuICAgICAgcmV0dXJuICdFeHByLlRlcm5hcnknO1xuICB9XG59XG5cbmV4cG9ydCBjbGFzcyBUeXBlb2YgZXh0ZW5kcyBFeHByIHtcbiAgICBwdWJsaWMgdmFsdWU6IEV4cHI7XG5cbiAgICBjb25zdHJ1Y3Rvcih2YWx1ZTogRXhwciwgbGluZTogbnVtYmVyKSB7XG4gICAgICAgIHN1cGVyKCk7XG4gICAgICAgIHRoaXMudmFsdWUgPSB2YWx1ZTtcbiAgICAgICAgdGhpcy5saW5lID0gbGluZTtcbiAgICB9XG5cbiAgcHVibGljIGFjY2VwdDxSPih2aXNpdG9yOiBFeHByVmlzaXRvcjxSPik6IFIge1xuICAgICAgcmV0dXJuIHZpc2l0b3IudmlzaXRUeXBlb2ZFeHByKHRoaXMpO1xuICB9XG5cbiAgcHVibGljIHRvU3RyaW5nKCk6IHN0cmluZyB7XG4gICAgICByZXR1cm4gJ0V4cHIuVHlwZW9mJztcbiAgfVxufVxuXG5leHBvcnQgY2xhc3MgVW5hcnkgZXh0ZW5kcyBFeHByIHtcbiAgICBwdWJsaWMgb3BlcmF0b3I6IFRva2VuO1xuICAgIHB1YmxpYyByaWdodDogRXhwcjtcblxuICAgIGNvbnN0cnVjdG9yKG9wZXJhdG9yOiBUb2tlbiwgcmlnaHQ6IEV4cHIsIGxpbmU6IG51bWJlcikge1xuICAgICAgICBzdXBlcigpO1xuICAgICAgICB0aGlzLm9wZXJhdG9yID0gb3BlcmF0b3I7XG4gICAgICAgIHRoaXMucmlnaHQgPSByaWdodDtcbiAgICAgICAgdGhpcy5saW5lID0gbGluZTtcbiAgICB9XG5cbiAgcHVibGljIGFjY2VwdDxSPih2aXNpdG9yOiBFeHByVmlzaXRvcjxSPik6IFIge1xuICAgICAgcmV0dXJuIHZpc2l0b3IudmlzaXRVbmFyeUV4cHIodGhpcyk7XG4gIH1cblxuICBwdWJsaWMgdG9TdHJpbmcoKTogc3RyaW5nIHtcbiAgICAgIHJldHVybiAnRXhwci5VbmFyeSc7XG4gIH1cbn1cblxuZXhwb3J0IGNsYXNzIFZhcmlhYmxlIGV4dGVuZHMgRXhwciB7XG4gICAgcHVibGljIG5hbWU6IFRva2VuO1xuXG4gICAgY29uc3RydWN0b3IobmFtZTogVG9rZW4sIGxpbmU6IG51bWJlcikge1xuICAgICAgICBzdXBlcigpO1xuICAgICAgICB0aGlzLm5hbWUgPSBuYW1lO1xuICAgICAgICB0aGlzLmxpbmUgPSBsaW5lO1xuICAgIH1cblxuICBwdWJsaWMgYWNjZXB0PFI+KHZpc2l0b3I6IEV4cHJWaXNpdG9yPFI+KTogUiB7XG4gICAgICByZXR1cm4gdmlzaXRvci52aXNpdFZhcmlhYmxlRXhwcih0aGlzKTtcbiAgfVxuXG4gIHB1YmxpYyB0b1N0cmluZygpOiBzdHJpbmcge1xuICAgICAgcmV0dXJuICdFeHByLlZhcmlhYmxlJztcbiAgfVxufVxuXG5leHBvcnQgY2xhc3MgVm9pZCBleHRlbmRzIEV4cHIge1xuICAgIHB1YmxpYyB2YWx1ZTogRXhwcjtcblxuICAgIGNvbnN0cnVjdG9yKHZhbHVlOiBFeHByLCBsaW5lOiBudW1iZXIpIHtcbiAgICAgICAgc3VwZXIoKTtcbiAgICAgICAgdGhpcy52YWx1ZSA9IHZhbHVlO1xuICAgICAgICB0aGlzLmxpbmUgPSBsaW5lO1xuICAgIH1cblxuICBwdWJsaWMgYWNjZXB0PFI+KHZpc2l0b3I6IEV4cHJWaXNpdG9yPFI+KTogUiB7XG4gICAgICByZXR1cm4gdmlzaXRvci52aXNpdFZvaWRFeHByKHRoaXMpO1xuICB9XG5cbiAgcHVibGljIHRvU3RyaW5nKCk6IHN0cmluZyB7XG4gICAgICByZXR1cm4gJ0V4cHIuVm9pZCc7XG4gIH1cbn1cblxuIiwiLy8gQXNzaWdubWVudCBpcyB3ZWFrZXN0LiBCaW5hcnkgb3BlcmF0b3JzIGZvbGxvdyBpbiBpbmNyZWFzaW5nIHByZWNlZGVuY2UuXG4vLyBPdGhlciB0b2tlbnMsIGluY2x1ZGluZyBwaXBlbGluZSwgdGVybmFyeSBhbmQgPz8sIGhhdmUgdGhlaXIgb3duIGdyYW1tYXIuXG5leHBvcnQgY29uc3QgQVNTSUdOTUVOVCA9IDE7XG5jb25zdCBMT0dJQ0FMX09SID0gMjtcbmNvbnN0IExPR0lDQUxfQU5EID0gMztcbmNvbnN0IEJJVFdJU0VfT1IgPSA0O1xuY29uc3QgQklUV0lTRV9YT1IgPSA1O1xuY29uc3QgRVFVQUxJVFkgPSA2O1xuY29uc3QgUkVMQVRJT05BTCA9IDc7XG5jb25zdCBTSElGVCA9IDg7XG5jb25zdCBBRERJVElWRSA9IDk7XG5jb25zdCBNVUxUSVBMSUNBVElWRSA9IDEwO1xuXG4vLyBFbnRyaWVzIGdpdmUgdGhlIHB1YmxpYyB0b2tlbiBuYW1lLCBvcHRpb25hbCBwcmVjZWRlbmNlIGFuZCBvcGVyYXRvciBzcGVsbGluZ3MuXG4vLyBPcmRlciBkZWZpbmVzIHRoZSBudW1lcmljIElEcyBleHBvc2VkIGJ5IFNjYW5uZXIuIEtlZXAga2V5d29yZHMgbGFzdC5cbmV4cG9ydCBjb25zdCBkZWZpbml0aW9ucyA9IFtcbiAgLy8gUGFyc2VyIFRva2Vuc1xuICBbXCJFb2ZcIl0sXG4gIFtcIlBhbmljXCJdLFxuXG4gIC8vIFNpbmdsZSBDaGFyYWN0ZXIgVG9rZW5zXG4gIFtcIkFtcGVyc2FuZFwiLCAwLCBcIiZcIl0sXG4gIFtcIkF0U2lnblwiXSxcbiAgW1wiQ2FyZXRcIiwgQklUV0lTRV9YT1IsIFwiXlwiXSxcbiAgW1wiQ29tbWFcIiwgMCwgXCIsXCJdLFxuICBbXCJEb2xsYXJcIl0sXG4gIFtcIkRvdFwiLCAwLCBcIi5cIl0sXG4gIFtcIkhhc2hcIiwgMCwgXCIjXCJdLFxuICBbXCJMZWZ0QnJhY2VcIiwgMCwgXCJ7XCJdLFxuICBbXCJMZWZ0QnJhY2tldFwiLCAwLCBcIltcIl0sXG4gIFtcIkxlZnRQYXJlblwiLCAwLCBcIihcIl0sXG4gIFtcIlBlcmNlbnRcIiwgTVVMVElQTElDQVRJVkUsIFwiJVwiXSxcbiAgW1wiUGlwZVwiLCBCSVRXSVNFX09SLCBcInxcIl0sXG4gIFtcIlJpZ2h0QnJhY2VcIiwgMCwgXCJ9XCJdLFxuICBbXCJSaWdodEJyYWNrZXRcIiwgMCwgXCJdXCJdLFxuICBbXCJSaWdodFBhcmVuXCIsIDAsIFwiKVwiXSxcbiAgW1wiU2VtaWNvbG9uXCIsIDAsIFwiO1wiXSxcbiAgW1wiU2xhc2hcIiwgTVVMVElQTElDQVRJVkUsIFwiL1wiXSxcbiAgW1wiU3RhclwiLCBNVUxUSVBMSUNBVElWRSwgXCIqXCJdLFxuXG4gIC8vIE9wZXJhdG9ycyBhbmQgdGhlaXIgcHJlZml4ZXNcbiAgW1wiQXJyb3dcIiwgMCwgXCI9PlwiLCBcIjo9XCJdLFxuICBbXCJCYW5nXCIsIDAsIFwiIVwiXSxcbiAgW1wiQmFuZ0VxdWFsXCIsIEVRVUFMSVRZLCBcIiE9XCJdLFxuICBbXCJCYW5nRXF1YWxFcXVhbFwiLCBFUVVBTElUWSwgXCIhPT1cIl0sXG4gIFtcIkNvbG9uXCIsIDAsIFwiOlwiXSxcbiAgW1wiRXF1YWxcIiwgQVNTSUdOTUVOVCwgXCI9XCJdLFxuICBbXCJFcXVhbEVxdWFsXCIsIEVRVUFMSVRZLCBcIj09XCJdLFxuICBbXCJFcXVhbEVxdWFsRXF1YWxcIiwgRVFVQUxJVFksIFwiPT09XCJdLFxuICBbXCJHcmVhdGVyXCIsIFJFTEFUSU9OQUwsIFwiPlwiXSxcbiAgW1wiR3JlYXRlckVxdWFsXCIsIFJFTEFUSU9OQUwsIFwiPj1cIl0sXG4gIFtcIkxlc3NcIiwgUkVMQVRJT05BTCwgXCI8XCJdLFxuICBbXCJMZXNzRXF1YWxcIiwgUkVMQVRJT05BTCwgXCI8PVwiXSxcbiAgW1wiTWludXNcIiwgQURESVRJVkUsIFwiLVwiXSxcbiAgW1wiTWludXNFcXVhbFwiLCBBU1NJR05NRU5ULCBcIi09XCJdLFxuICBbXCJNaW51c01pbnVzXCIsIDAsIFwiLS1cIl0sXG4gIFtcIlBlcmNlbnRFcXVhbFwiLCBBU1NJR05NRU5ULCBcIiU9XCJdLFxuICBbXCJQbHVzXCIsIEFERElUSVZFLCBcIitcIl0sXG4gIFtcIlBsdXNFcXVhbFwiLCBBU1NJR05NRU5ULCBcIis9XCJdLFxuICBbXCJQbHVzUGx1c1wiLCAwLCBcIisrXCJdLFxuICBbXCJRdWVzdGlvblwiLCAwLCBcIj9cIl0sXG4gIFtcIlF1ZXN0aW9uRG90XCIsIDAsIFwiPy5cIl0sXG4gIFtcIlF1ZXN0aW9uUXVlc3Rpb25cIiwgMCwgXCI/P1wiXSxcbiAgW1wiU2xhc2hFcXVhbFwiLCBBU1NJR05NRU5ULCBcIi89XCJdLFxuICBbXCJTdGFyRXF1YWxcIiwgQVNTSUdOTUVOVCwgXCIqPVwiXSxcbiAgW1wiRG90RG90XCIsIDAsIFwiLi5cIl0sXG4gIFtcIkRvdERvdERvdFwiLCAwLCBcIi4uLlwiXSxcbiAgW1wiTGVzc0VxdWFsR3JlYXRlclwiLCAwLCBcIjw9PlwiXSxcblxuICAvLyBMaXRlcmFsc1xuICBbXCJJZGVudGlmaWVyXCJdLFxuICBbXCJUZW1wbGF0ZVwiXSxcbiAgW1wiU3RyaW5nXCJdLFxuICBbXCJOdW1iZXJcIl0sXG5cbiAgLy8gU2hpZnRzLCBwaXBlbGluZSBhbmQgYml0d2lzZSBjb21wbGVtZW50XG4gIFtcIkxlZnRTaGlmdFwiLCBTSElGVCwgXCI8PFwiXSxcbiAgW1wiUmlnaHRTaGlmdFwiLCBTSElGVCwgXCI+PlwiXSxcbiAgW1wiUGlwZWxpbmVcIiwgMCwgXCJ8PlwiXSxcbiAgW1wiVGlsZGVcIiwgMCwgXCJ+XCJdLFxuXG4gIC8vIEtleXdvcmRzXG4gIFtcIkFuZFwiLCBMT0dJQ0FMX0FORCwgXCImJlwiXSxcbiAgW1wiQ29uc3RcIl0sXG4gIFtcIkRlYnVnXCJdLFxuICBbXCJGYWxzZVwiXSxcbiAgW1wiSW5cIiwgUkVMQVRJT05BTF0sXG4gIFtcIkluc3RhbmNlb2ZcIiwgUkVMQVRJT05BTF0sXG4gIFtcIk5ld1wiXSxcbiAgW1wiTnVsbFwiXSxcbiAgW1wiVW5kZWZpbmVkXCJdLFxuICBbXCJPZlwiXSxcbiAgW1wiT3JcIiwgTE9HSUNBTF9PUiwgXCJ8fFwiXSxcbiAgW1wiVHJ1ZVwiXSxcbiAgW1wiVHlwZW9mXCJdLFxuICBbXCJWb2lkXCJdLFxuICBbXCJXaXRoXCJdLFxuXSBhcyBjb25zdCBzYXRpc2ZpZXMgcmVhZG9ubHkgKHJlYWRvbmx5IFtuYW1lOiBzdHJpbmcsIHJhbms/OiBudW1iZXIsIC4uLnN5bWJvbHM6IHN0cmluZ1tdXSlbXTtcblxuZXhwb3J0IGZ1bmN0aW9uIHByZWNlZGVuY2UodHlwZTogVG9rZW5UeXBlKSB7XG4gIHJldHVybiBkZWZpbml0aW9uc1t0eXBlXT8uWzFdID8/IDA7XG59XG5cbnR5cGUgSW5kZXggPSBFeHRyYWN0PGtleW9mIHR5cGVvZiBkZWZpbml0aW9ucywgYCR7bnVtYmVyfWA+O1xudHlwZSBUb2tlbklkcyA9IHtcbiAgW0kgaW4gSW5kZXggYXMgdHlwZW9mIGRlZmluaXRpb25zW0ldWzBdXTogSSBleHRlbmRzIGAke2luZmVyIE4gZXh0ZW5kcyBudW1iZXJ9YCA/IE4gOiBuZXZlcjtcbn07XG5leHBvcnQgdHlwZSBUb2tlbk5hbWUgPSBrZXlvZiBUb2tlbklkcztcbmV4cG9ydCB0eXBlIFRva2VuVHlwZSA9IFRva2VuSWRzW1Rva2VuTmFtZV07XG5cbi8vIEtlZXAgYm90aCBlbnVtIGxvb2t1cHMgd2l0aG91dCBlbWl0dGluZyBhIHNlcGFyYXRlIGFzc2lnbm1lbnQgcGVyIHRva2VuLlxuZnVuY3Rpb24gdG9rZW5UYWJsZSgpIHtcbiAgY29uc3QgdGFibGU6IFJlY29yZDxzdHJpbmcsIHN0cmluZyB8IG51bWJlcj4gPSB7fTtcbiAgZGVmaW5pdGlvbnMuZm9yRWFjaCgoW25hbWVdLCBpKSA9PiB7XG4gICAgdGFibGVbbmFtZV0gPSBpO1xuICAgIHRhYmxlW2ldID0gbmFtZTtcbiAgfSk7XG4gIHJldHVybiB0YWJsZSBhcyBUb2tlbklkcyAmIFJlY29yZDxudW1iZXIsIFRva2VuTmFtZT47XG59XG5leHBvcnQgY29uc3QgVG9rZW5UeXBlID0gLyogQF9fUFVSRV9fICovIHRva2VuVGFibGUoKTtcblxuZXhwb3J0IGNsYXNzIFRva2VuIHtcbiAgcHVibGljIG5hbWU6IHN0cmluZztcbiAgcHVibGljIGxpbmU6IG51bWJlcjtcbiAgcHVibGljIGNvbDogbnVtYmVyO1xuICBwdWJsaWMgdHlwZTogVG9rZW5UeXBlO1xuICBwdWJsaWMgbGl0ZXJhbDogYW55O1xuICBwdWJsaWMgbGV4ZW1lOiBzdHJpbmc7XG5cbiAgY29uc3RydWN0b3IoXG4gICAgdHlwZTogVG9rZW5UeXBlLFxuICAgIGxleGVtZTogc3RyaW5nLFxuICAgIGxpdGVyYWw6IGFueSxcbiAgICBsaW5lOiBudW1iZXIsXG4gICAgY29sOiBudW1iZXJcbiAgKSB7XG4gICAgdGhpcy5uYW1lID0gZGVmaW5pdGlvbnNbdHlwZV0/LlswXTtcbiAgICB0aGlzLnR5cGUgPSB0eXBlO1xuICAgIHRoaXMubGV4ZW1lID0gbGV4ZW1lO1xuICAgIHRoaXMubGl0ZXJhbCA9IGxpdGVyYWw7XG4gICAgdGhpcy5saW5lID0gbGluZTtcbiAgICB0aGlzLmNvbCA9IGNvbDtcbiAgfVxuXG4gIHB1YmxpYyB0b1N0cmluZygpIHtcbiAgICByZXR1cm4gYFsoJHt0aGlzLmxpbmV9KTpcIiR7dGhpcy5sZXhlbWV9XCJdYDtcbiAgfVxufVxuXG5leHBvcnQgY29uc3QgV2hpdGVTcGFjZXMgPSBbXCIgXCIsIFwiXFxuXCIsIFwiXFx0XCIsIFwiXFxyXCJdIGFzIGNvbnN0O1xuXG5leHBvcnQgY29uc3QgU2VsZkNsb3NpbmdUYWdzID0gW1xuICBcImFyZWFcIixcbiAgXCJiYXNlXCIsXG4gIFwiYnJcIixcbiAgXCJjb2xcIixcbiAgXCJlbWJlZFwiLFxuICBcImhyXCIsXG4gIFwiaW1nXCIsXG4gIFwiaW5wdXRcIixcbiAgXCJsaW5rXCIsXG4gIFwibWV0YVwiLFxuICBcInBhcmFtXCIsXG4gIFwic291cmNlXCIsXG4gIFwidHJhY2tcIixcbiAgXCJ3YnJcIixcbl07XG4iLCIvLyBHZW5lcmF0ZWQgZnJvbSB0b2tlbi50cyBieSBwbnBtIGdlbmVyYXRvci5cbmV4cG9ydCBjb25zdCBFb2YgPSAwO1xuZXhwb3J0IGNvbnN0IFBhbmljID0gMTtcbmV4cG9ydCBjb25zdCBBbXBlcnNhbmQgPSAyO1xuZXhwb3J0IGNvbnN0IEF0U2lnbiA9IDM7XG5leHBvcnQgY29uc3QgQ2FyZXQgPSA0O1xuZXhwb3J0IGNvbnN0IENvbW1hID0gNTtcbmV4cG9ydCBjb25zdCBEb2xsYXIgPSA2O1xuZXhwb3J0IGNvbnN0IERvdCA9IDc7XG5leHBvcnQgY29uc3QgSGFzaCA9IDg7XG5leHBvcnQgY29uc3QgTGVmdEJyYWNlID0gOTtcbmV4cG9ydCBjb25zdCBMZWZ0QnJhY2tldCA9IDEwO1xuZXhwb3J0IGNvbnN0IExlZnRQYXJlbiA9IDExO1xuZXhwb3J0IGNvbnN0IFBlcmNlbnQgPSAxMjtcbmV4cG9ydCBjb25zdCBQaXBlID0gMTM7XG5leHBvcnQgY29uc3QgUmlnaHRCcmFjZSA9IDE0O1xuZXhwb3J0IGNvbnN0IFJpZ2h0QnJhY2tldCA9IDE1O1xuZXhwb3J0IGNvbnN0IFJpZ2h0UGFyZW4gPSAxNjtcbmV4cG9ydCBjb25zdCBTZW1pY29sb24gPSAxNztcbmV4cG9ydCBjb25zdCBTbGFzaCA9IDE4O1xuZXhwb3J0IGNvbnN0IFN0YXIgPSAxOTtcbmV4cG9ydCBjb25zdCBBcnJvdyA9IDIwO1xuZXhwb3J0IGNvbnN0IEJhbmcgPSAyMTtcbmV4cG9ydCBjb25zdCBCYW5nRXF1YWwgPSAyMjtcbmV4cG9ydCBjb25zdCBCYW5nRXF1YWxFcXVhbCA9IDIzO1xuZXhwb3J0IGNvbnN0IENvbG9uID0gMjQ7XG5leHBvcnQgY29uc3QgRXF1YWwgPSAyNTtcbmV4cG9ydCBjb25zdCBFcXVhbEVxdWFsID0gMjY7XG5leHBvcnQgY29uc3QgRXF1YWxFcXVhbEVxdWFsID0gMjc7XG5leHBvcnQgY29uc3QgR3JlYXRlciA9IDI4O1xuZXhwb3J0IGNvbnN0IEdyZWF0ZXJFcXVhbCA9IDI5O1xuZXhwb3J0IGNvbnN0IExlc3MgPSAzMDtcbmV4cG9ydCBjb25zdCBMZXNzRXF1YWwgPSAzMTtcbmV4cG9ydCBjb25zdCBNaW51cyA9IDMyO1xuZXhwb3J0IGNvbnN0IE1pbnVzRXF1YWwgPSAzMztcbmV4cG9ydCBjb25zdCBNaW51c01pbnVzID0gMzQ7XG5leHBvcnQgY29uc3QgUGVyY2VudEVxdWFsID0gMzU7XG5leHBvcnQgY29uc3QgUGx1cyA9IDM2O1xuZXhwb3J0IGNvbnN0IFBsdXNFcXVhbCA9IDM3O1xuZXhwb3J0IGNvbnN0IFBsdXNQbHVzID0gMzg7XG5leHBvcnQgY29uc3QgUXVlc3Rpb24gPSAzOTtcbmV4cG9ydCBjb25zdCBRdWVzdGlvbkRvdCA9IDQwO1xuZXhwb3J0IGNvbnN0IFF1ZXN0aW9uUXVlc3Rpb24gPSA0MTtcbmV4cG9ydCBjb25zdCBTbGFzaEVxdWFsID0gNDI7XG5leHBvcnQgY29uc3QgU3RhckVxdWFsID0gNDM7XG5leHBvcnQgY29uc3QgRG90RG90ID0gNDQ7XG5leHBvcnQgY29uc3QgRG90RG90RG90ID0gNDU7XG5leHBvcnQgY29uc3QgTGVzc0VxdWFsR3JlYXRlciA9IDQ2O1xuZXhwb3J0IGNvbnN0IElkZW50aWZpZXIgPSA0NztcbmV4cG9ydCBjb25zdCBUZW1wbGF0ZSA9IDQ4O1xuZXhwb3J0IGNvbnN0IFN0cmluZyA9IDQ5O1xuZXhwb3J0IGNvbnN0IE51bWJlciA9IDUwO1xuZXhwb3J0IGNvbnN0IExlZnRTaGlmdCA9IDUxO1xuZXhwb3J0IGNvbnN0IFJpZ2h0U2hpZnQgPSA1MjtcbmV4cG9ydCBjb25zdCBQaXBlbGluZSA9IDUzO1xuZXhwb3J0IGNvbnN0IFRpbGRlID0gNTQ7XG5leHBvcnQgY29uc3QgQW5kID0gNTU7XG5leHBvcnQgY29uc3QgQ29uc3QgPSA1NjtcbmV4cG9ydCBjb25zdCBEZWJ1ZyA9IDU3O1xuZXhwb3J0IGNvbnN0IEZhbHNlID0gNTg7XG5leHBvcnQgY29uc3QgSW4gPSA1OTtcbmV4cG9ydCBjb25zdCBJbnN0YW5jZW9mID0gNjA7XG5leHBvcnQgY29uc3QgTmV3ID0gNjE7XG5leHBvcnQgY29uc3QgTnVsbCA9IDYyO1xuZXhwb3J0IGNvbnN0IFVuZGVmaW5lZCA9IDYzO1xuZXhwb3J0IGNvbnN0IE9mID0gNjQ7XG5leHBvcnQgY29uc3QgT3IgPSA2NTtcbmV4cG9ydCBjb25zdCBUcnVlID0gNjY7XG5leHBvcnQgY29uc3QgVHlwZW9mID0gNjc7XG5leHBvcnQgY29uc3QgVm9pZCA9IDY4O1xuZXhwb3J0IGNvbnN0IFdpdGggPSA2OTtcbiIsImltcG9ydCAqIGFzIEtFcnJvckNvZGUgZnJvbSBcIi4vdHlwZXMvY29kZXNcIjtcbmltcG9ydCB7IEthc3BlckVycm9yLCBLRXJyb3JDb2RlVHlwZSB9IGZyb20gXCIuL3R5cGVzL2Vycm9yXCI7XG5pbXBvcnQgKiBhcyBFeHByIGZyb20gXCIuL3R5cGVzL2V4cHJlc3Npb25zXCI7XG5pbXBvcnQgeyBBU1NJR05NRU5ULCBwcmVjZWRlbmNlLCBUb2tlbiwgdHlwZSBUb2tlblR5cGUgYXMgVG9rZW5JZCB9IGZyb20gXCIuL3R5cGVzL3Rva2VuXCI7XG5pbXBvcnQgKiBhcyBUb2tlblR5cGUgZnJvbSBcIi4vdHlwZXMvdG9rZW4taWRzXCI7XG5cbmV4cG9ydCBjbGFzcyBFeHByZXNzaW9uUGFyc2VyIHtcbiAgcHJpdmF0ZSBjdXJyZW50OiBudW1iZXI7XG4gIHByaXZhdGUgdG9rZW5zOiBUb2tlbltdO1xuICBwcml2YXRlIHNvdXJjZTogc3RyaW5nO1xuXG4gIHB1YmxpYyBwYXJzZSh0b2tlbnM6IFRva2VuW10sIHNvdXJjZSA9IFwiXCIpOiBFeHByLkV4cHJbXSB7XG4gICAgdGhpcy5jdXJyZW50ID0gMDtcbiAgICB0aGlzLnRva2VucyA9IHRva2VucztcbiAgICB0aGlzLnNvdXJjZSA9IHNvdXJjZTtcbiAgICBjb25zdCBleHByZXNzaW9uczogRXhwci5FeHByW10gPSBbXTtcbiAgICB3aGlsZSAoIXRoaXMuZW9mKCkpIHtcbiAgICAgIGV4cHJlc3Npb25zLnB1c2godGhpcy5leHByZXNzaW9uKCkpO1xuICAgIH1cbiAgICByZXR1cm4gZXhwcmVzc2lvbnM7XG4gIH1cblxuICBwcml2YXRlIG1hdGNoKC4uLnR5cGVzOiBUb2tlbklkW10pOiBUb2tlbiB8IHVuZGVmaW5lZCB7XG4gICAgZm9yIChjb25zdCB0eXBlIG9mIHR5cGVzKSB7XG4gICAgICBpZiAodGhpcy5jaGVjayh0eXBlKSkgcmV0dXJuIHRoaXMuYWR2YW5jZSgpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgYWR2YW5jZSgpOiBUb2tlbiB7XG4gICAgY29uc3QgdG9rZW4gPSB0aGlzLnBlZWsoKTtcbiAgICBpZiAodG9rZW4udHlwZSAhPT0gVG9rZW5UeXBlLkVvZikgdGhpcy5jdXJyZW50Kys7XG4gICAgcmV0dXJuIHRva2VuO1xuICB9XG5cbiAgcHJpdmF0ZSBwZWVrKCk6IFRva2VuIHtcbiAgICByZXR1cm4gdGhpcy50b2tlbnNbdGhpcy5jdXJyZW50XTtcbiAgfVxuXG4gIHByaXZhdGUgcHJldmlvdXMoKTogVG9rZW4ge1xuICAgIHJldHVybiB0aGlzLnRva2Vuc1t0aGlzLmN1cnJlbnQgLSAxXTtcbiAgfVxuXG4gIHByaXZhdGUgY2hlY2sodHlwZTogVG9rZW5JZCk6IGJvb2xlYW4ge1xuICAgIHJldHVybiB0aGlzLnBlZWsoKS50eXBlID09PSB0eXBlO1xuICB9XG5cbiAgcHJpdmF0ZSBlb2YoKTogYm9vbGVhbiB7XG4gICAgcmV0dXJuIHRoaXMuY2hlY2soVG9rZW5UeXBlLkVvZik7XG4gIH1cblxuICBwcml2YXRlIGNvbnN1bWUodHlwZTogVG9rZW5JZCwgbWVzc2FnZTogc3RyaW5nKTogVG9rZW4ge1xuICAgIGNvbnN0IHRva2VuID0gdGhpcy5wZWVrKCk7XG4gICAgaWYgKHRva2VuLnR5cGUgPT09IHR5cGUpIHJldHVybiB0aGlzLmFkdmFuY2UoKTtcbiAgICByZXR1cm4gdGhpcy5lcnJvcihLRXJyb3JDb2RlLlVORVhQRUNURURfVE9LRU4sIHRva2VuLCB7IG1lc3NhZ2U6IG1lc3NhZ2UsIHRva2VuOiB0b2tlbi5sZXhlbWUgfSk7XG4gIH1cblxuICBwcml2YXRlIGVycm9yKGNvZGU6IEtFcnJvckNvZGVUeXBlLCB0b2tlbjogVG9rZW4sIGFyZ3M6IGFueSA9IHt9KTogYW55IHtcbiAgICB0aHJvdyBuZXcgS2FzcGVyRXJyb3IoY29kZSwgYXJncywgeyBsaW5lOiB0b2tlbi5saW5lLCBjb2w6IHRva2VuLmNvbCwgc291cmNlOiB0aGlzLnNvdXJjZSB9KTtcbiAgfVxuXG4gIHB1YmxpYyBmb3JlYWNoKHRva2VuczogVG9rZW5bXSwgc291cmNlID0gXCJcIik6IEV4cHIuRXhwciB7XG4gICAgdGhpcy5zb3VyY2UgPSBzb3VyY2U7XG4gICAgdGhpcy5jdXJyZW50ID0gMDtcbiAgICB0aGlzLnRva2VucyA9IHRva2VucztcblxuICAgIGNvbnN0IG5hbWUgPSB0aGlzLmNvbnN1bWUoVG9rZW5UeXBlLklkZW50aWZpZXIsIFwiRXhwZWN0ZWQgYW4gQGVhY2ggdmFyaWFibGVcIik7XG4gICAgY29uc3Qga2V5ID0gdGhpcy5tYXRjaChUb2tlblR5cGUuV2l0aClcbiAgICAgID8gdGhpcy5jb25zdW1lKFRva2VuVHlwZS5JZGVudGlmaWVyLCAnRXhwZWN0ZWQgYSBuYW1lIGFmdGVyIFwid2l0aFwiJykgOiBudWxsO1xuICAgIHRoaXMuY29uc3VtZShUb2tlblR5cGUuT2YsICdFeHBlY3RlZCBcIm9mXCIgaW4gQGVhY2gnKTtcbiAgICBjb25zdCBpdGVyYWJsZSA9IHRoaXMuZXhwcmVzc2lvbigpO1xuICAgIHRoaXMuY29uc3VtZShUb2tlblR5cGUuRW9mLCBcIkV4cGVjdGVkIGVuZCBvZiBAZWFjaFwiKTtcblxuICAgIHJldHVybiBuZXcgRXhwci5FYWNoKG5hbWUsIGtleSwgaXRlcmFibGUsIG5hbWUubGluZSk7XG4gIH1cblxuICBwcml2YXRlIGV4cHJlc3Npb24oKTogRXhwci5FeHByIHtcbiAgICBjb25zdCBleHByZXNzaW9uID0gdGhpcy5hc3NpZ25tZW50KCk7XG4gICAgd2hpbGUgKHRoaXMubWF0Y2goVG9rZW5UeXBlLlNlbWljb2xvbikpIHsgLyogc2tpcCBzZXBhcmF0b3JzICovIH1cbiAgICByZXR1cm4gZXhwcmVzc2lvbjtcbiAgfVxuXG4gIHByaXZhdGUgYXNzaWdubWVudCgpOiBFeHByLkV4cHIge1xuICAgIGNvbnN0IGV4cHI6IEV4cHIuRXhwciA9IHRoaXMucGlwZWxpbmUoKTtcbiAgICBpZiAocHJlY2VkZW5jZSh0aGlzLnBlZWsoKS50eXBlKSA9PT0gQVNTSUdOTUVOVCkge1xuICAgICAgY29uc3Qgb3BlcmF0b3IgPSB0aGlzLmFkdmFuY2UoKTtcbiAgICAgIGNvbnN0IHJpZ2h0ID0gdGhpcy5hc3NpZ25tZW50KCk7XG4gICAgICAvLyBLZWVwIHRoZSBvcmlnaW5hbCB0YXJnZXQgaW4gdGhlIGNvbXBvdW5kIG9wZXJhdGlvbi4gVGhlIGludGVycHJldGVyXG4gICAgICAvLyBjYW4gdGhlbiByZXVzZSBpdHMgcmVzb2x2ZWQgcmVjZWl2ZXIgYW5kIGluZGV4IGZvciB0aGUgd3JpdGUuXG4gICAgICBjb25zdCB2YWx1ZSA9IG9wZXJhdG9yLnR5cGUgPT09IFRva2VuVHlwZS5FcXVhbFxuICAgICAgICA/IHJpZ2h0IDogbmV3IEV4cHIuQmluYXJ5KGV4cHIsIG9wZXJhdG9yLCByaWdodCwgb3BlcmF0b3IubGluZSk7XG4gICAgICBpZiAoZXhwciBpbnN0YW5jZW9mIEV4cHIuVmFyaWFibGUpIHJldHVybiBuZXcgRXhwci5Bc3NpZ24oZXhwci5uYW1lLCB2YWx1ZSwgZXhwci5saW5lKTtcbiAgICAgIGlmIChleHByIGluc3RhbmNlb2YgRXhwci5HZXQpIHJldHVybiBuZXcgRXhwci5TZXQoZXhwci5lbnRpdHksIGV4cHIua2V5LCB2YWx1ZSwgZXhwci5saW5lKTtcbiAgICAgIHRoaXMuZXJyb3IoS0Vycm9yQ29kZS5JTlZBTElEX0xWQUxVRSwgb3BlcmF0b3IpO1xuICAgIH1cbiAgICByZXR1cm4gZXhwcjtcbiAgfVxuXG4gIHByaXZhdGUgcGlwZWxpbmUoKTogRXhwci5FeHByIHtcbiAgICBsZXQgZXhwciA9IHRoaXMudGVybmFyeSgpO1xuICAgIHdoaWxlICh0aGlzLm1hdGNoKFRva2VuVHlwZS5QaXBlbGluZSkpIHtcbiAgICAgIGNvbnN0IHJpZ2h0ID0gdGhpcy50ZXJuYXJ5KCk7XG4gICAgICBleHByID0gbmV3IEV4cHIuUGlwZWxpbmUoZXhwciwgcmlnaHQsIGV4cHIubGluZSk7XG4gICAgfVxuICAgIHJldHVybiBleHByO1xuICB9XG5cbiAgcHJpdmF0ZSB0ZXJuYXJ5KCk6IEV4cHIuRXhwciB7XG4gICAgY29uc3QgZXhwciA9IHRoaXMubnVsbENvYWxlc2NpbmcoKTtcbiAgICBpZiAodGhpcy5tYXRjaChUb2tlblR5cGUuUXVlc3Rpb24pKSB7XG4gICAgICBjb25zdCB0aGVuRXhwcjogRXhwci5FeHByID0gdGhpcy50ZXJuYXJ5KCk7XG4gICAgICB0aGlzLmNvbnN1bWUoVG9rZW5UeXBlLkNvbG9uLCBgRXhwZWN0ZWQgXCI6XCIgYWZ0ZXIgdGVybmFyeSA/IGV4cHJlc3Npb25gKTtcbiAgICAgIGNvbnN0IGVsc2VFeHByOiBFeHByLkV4cHIgPSB0aGlzLnRlcm5hcnkoKTtcbiAgICAgIHJldHVybiBuZXcgRXhwci5UZXJuYXJ5KGV4cHIsIHRoZW5FeHByLCBlbHNlRXhwciwgZXhwci5saW5lKTtcbiAgICB9XG4gICAgcmV0dXJuIGV4cHI7XG4gIH1cblxuICBwcml2YXRlIG51bGxDb2FsZXNjaW5nKCk6IEV4cHIuRXhwciB7XG4gICAgY29uc3QgZXhwciA9IHRoaXMuYmluYXJ5KCk7XG4gICAgaWYgKHRoaXMubWF0Y2goVG9rZW5UeXBlLlF1ZXN0aW9uUXVlc3Rpb24pKSB7XG4gICAgICBjb25zdCByaWdodEV4cHI6IEV4cHIuRXhwciA9IHRoaXMubnVsbENvYWxlc2NpbmcoKTtcbiAgICAgIHJldHVybiBuZXcgRXhwci5OdWxsQ29hbGVzY2luZyhleHByLCByaWdodEV4cHIsIGV4cHIubGluZSk7XG4gICAgfVxuICAgIHJldHVybiBleHByO1xuICB9XG5cbiAgLy8gQmluYXJ5IG9wZXJhdG9ycyBhc3NvY2lhdGUgdG8gdGhlIGxlZnQuXG4gIHByaXZhdGUgYmluYXJ5KG1pbiA9IEFTU0lHTk1FTlQgKyAxKTogRXhwci5FeHByIHtcbiAgICBsZXQgbGVmdCA9IHRoaXMudW5hcnkoKTtcbiAgICB3aGlsZSAodHJ1ZSkge1xuICAgICAgY29uc3QgcmFuayA9IHByZWNlZGVuY2UodGhpcy5wZWVrKCkudHlwZSk7XG4gICAgICBpZiAocmFuayA8IG1pbikgcmV0dXJuIGxlZnQ7XG4gICAgICBjb25zdCBvcGVyYXRvciA9IHRoaXMuYWR2YW5jZSgpO1xuICAgICAgY29uc3QgcmlnaHQgPSB0aGlzLmJpbmFyeShyYW5rICsgMSk7XG4gICAgICBjb25zdCBOb2RlID0gb3BlcmF0b3IudHlwZSA9PT0gVG9rZW5UeXBlLkFuZCB8fCBvcGVyYXRvci50eXBlID09PSBUb2tlblR5cGUuT3JcbiAgICAgICAgPyBFeHByLkxvZ2ljYWwgOiBFeHByLkJpbmFyeTtcbiAgICAgIGxlZnQgPSBuZXcgTm9kZShsZWZ0LCBvcGVyYXRvciwgcmlnaHQsIG9wZXJhdG9yLmxpbmUpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgdW5hcnkoKTogRXhwci5FeHByIHtcbiAgICBjb25zdCBvcGVyYXRvciA9IHRoaXMubWF0Y2goXG4gICAgICBUb2tlblR5cGUuVHlwZW9mLFxuICAgICAgVG9rZW5UeXBlLk1pbnVzLFxuICAgICAgVG9rZW5UeXBlLkJhbmcsXG4gICAgICBUb2tlblR5cGUuVGlsZGUsXG4gICAgICBUb2tlblR5cGUuRG9sbGFyLFxuICAgICAgVG9rZW5UeXBlLlBsdXNQbHVzLFxuICAgICAgVG9rZW5UeXBlLk1pbnVzTWludXNcbiAgICApO1xuICAgIGlmIChvcGVyYXRvcikge1xuICAgICAgY29uc3QgcmlnaHQ6IEV4cHIuRXhwciA9IHRoaXMudW5hcnkoKTtcbiAgICAgIHJldHVybiBvcGVyYXRvci50eXBlID09PSBUb2tlblR5cGUuVHlwZW9mXG4gICAgICAgID8gbmV3IEV4cHIuVHlwZW9mKHJpZ2h0LCBvcGVyYXRvci5saW5lKSA6IG5ldyBFeHByLlVuYXJ5KG9wZXJhdG9yLCByaWdodCwgb3BlcmF0b3IubGluZSk7XG4gICAgfVxuICAgIGNvbnN0IGV4cHIgPSB0aGlzLmNhbGwoKTtcbiAgICBjb25zdCBwb3N0Zml4ID0gdGhpcy5tYXRjaChUb2tlblR5cGUuUGx1c1BsdXMsIFRva2VuVHlwZS5NaW51c01pbnVzKTtcbiAgICByZXR1cm4gcG9zdGZpeFxuICAgICAgPyBuZXcgRXhwci5Qb3N0Zml4KGV4cHIsIHBvc3RmaXgudHlwZSA9PT0gVG9rZW5UeXBlLlBsdXNQbHVzID8gMSA6IC0xLCBleHByLmxpbmUpIDogZXhwcjtcbiAgfVxuXG4gIHByaXZhdGUgY2FsbCgpOiBFeHByLkV4cHIge1xuICAgIGxldCBjb25zdHJ1Y3QgPSB0aGlzLm1hdGNoKFRva2VuVHlwZS5OZXcpO1xuICAgIGxldCBleHByID0gdGhpcy5wcmltYXJ5KCk7XG4gICAgd2hpbGUgKHRydWUpIHtcbiAgICAgIGNvbnN0IG9wdGlvbmFsID0gdGhpcy5tYXRjaChUb2tlblR5cGUuUXVlc3Rpb25Eb3QpO1xuICAgICAgaWYgKHRoaXMubWF0Y2goVG9rZW5UeXBlLkxlZnRQYXJlbikpIHtcbiAgICAgICAgLy8gT25seSB0aGUgZmlyc3QgYXJndW1lbnQgbGlzdCBiZWxvbmdzIHRvIHRoZSBjb25zdHJ1Y3Rvci5cbiAgICAgICAgY29uc3QgYXJncyA9IHRoaXMuZW50cmllcyhUb2tlblR5cGUuUmlnaHRQYXJlbiwgJ0V4cGVjdGVkIFwiKVwiIGFmdGVyIGFyZ3VtZW50cycpO1xuICAgICAgICBjb25zdCBjbG9zZSA9IHRoaXMucHJldmlvdXMoKTtcbiAgICAgICAgZXhwciA9IGNvbnN0cnVjdCA/IG5ldyBFeHByLk5ldyhleHByLCBhcmdzLCBjb25zdHJ1Y3QubGluZSlcbiAgICAgICAgICA6IG5ldyBFeHByLkNhbGwoZXhwciwgY2xvc2UsIGFyZ3MsIGNsb3NlLmxpbmUsICEhb3B0aW9uYWwpO1xuICAgICAgICBjb25zdHJ1Y3QgPSB1bmRlZmluZWQ7XG4gICAgICB9IGVsc2UgaWYgKHRoaXMubWF0Y2goVG9rZW5UeXBlLkxlZnRCcmFja2V0KSkge1xuICAgICAgICBjb25zdCBvcGVyYXRvciA9IG9wdGlvbmFsID8/IHRoaXMucHJldmlvdXMoKTtcbiAgICAgICAgY29uc3Qga2V5ID0gdGhpcy5leHByZXNzaW9uKCk7XG4gICAgICAgIHRoaXMuY29uc3VtZShUb2tlblR5cGUuUmlnaHRCcmFja2V0LCAnRXhwZWN0ZWQgXCJdXCIgYWZ0ZXIgYW4gaW5kZXgnKTtcbiAgICAgICAgZXhwciA9IG5ldyBFeHByLkdldChleHByLCBrZXksIG9wZXJhdG9yLnR5cGUsIG9wZXJhdG9yLmxpbmUpO1xuICAgICAgfSBlbHNlIGlmIChvcHRpb25hbCB8fCB0aGlzLm1hdGNoKFRva2VuVHlwZS5Eb3QpKSB7XG4gICAgICAgIGNvbnN0IG9wZXJhdG9yID0gdGhpcy5wcmV2aW91cygpO1xuICAgICAgICBjb25zdCBuYW1lID0gdGhpcy5wcm9wZXJ0eU5hbWUoKSA/IHRoaXMuYWR2YW5jZSgpXG4gICAgICAgICAgOiB0aGlzLmNvbnN1bWUoVG9rZW5UeXBlLklkZW50aWZpZXIsIFwiRXhwZWN0IHByb3BlcnR5IG5hbWUgYWZ0ZXIgJy4nXCIpO1xuICAgICAgICBleHByID0gbmV3IEV4cHIuR2V0KGV4cHIsIG5ldyBFeHByLktleShuYW1lLCBuYW1lLmxpbmUpLCBvcGVyYXRvci50eXBlLCBuYW1lLmxpbmUpO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgcmV0dXJuIGNvbnN0cnVjdCA/IG5ldyBFeHByLk5ldyhleHByLCBbXSwgY29uc3RydWN0LmxpbmUpIDogZXhwcjtcbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICAvLyBSZXN0b3JlIHRoZSBvcGVuaW5nIHBvc2l0aW9uIHdoZW4gdGhlIHBhcmVudGhlc2VzIGFyZSBhIGdyb3VwaW5nLlxuICBwcml2YXRlIGFycm93UGFyYW1zKCk6IFRva2VuW10gfCB1bmRlZmluZWQge1xuICAgIGNvbnN0IHN0YXJ0ID0gdGhpcy5jdXJyZW50O1xuICAgIGNvbnN0IHBhcmFtczogVG9rZW5bXSA9IFtdO1xuICAgIGlmICghdGhpcy5jaGVjayhUb2tlblR5cGUuUmlnaHRQYXJlbikpIHtcbiAgICAgIGRvIHtcbiAgICAgICAgY29uc3QgcGFyYW0gPSB0aGlzLm1hdGNoKFRva2VuVHlwZS5JZGVudGlmaWVyKTtcbiAgICAgICAgaWYgKCFwYXJhbSkge1xuICAgICAgICAgIHRoaXMuY3VycmVudCA9IHN0YXJ0O1xuICAgICAgICAgIHJldHVybjtcbiAgICAgICAgfVxuICAgICAgICBwYXJhbXMucHVzaChwYXJhbSk7XG4gICAgICB9IHdoaWxlICh0aGlzLm1hdGNoKFRva2VuVHlwZS5Db21tYSkpO1xuICAgIH1cbiAgICBpZiAodGhpcy5tYXRjaChUb2tlblR5cGUuUmlnaHRQYXJlbikgJiYgdGhpcy5tYXRjaChUb2tlblR5cGUuQXJyb3cpKSByZXR1cm4gcGFyYW1zO1xuICAgIHRoaXMuY3VycmVudCA9IHN0YXJ0O1xuICB9XG5cbiAgLy8gQ2FsbHMsIGxpc3RzIGFuZCBkaWN0aW9uYXJpZXMgc2hhcmUgc2VwYXJhdG9yIGFuZCBzcHJlYWQgc3ludGF4LlxuICBwcml2YXRlIGVudHJpZXMoY2xvc2U6IFRva2VuSWQsIG1lc3NhZ2U6IHN0cmluZyk6IEV4cHIuRXhwcltdIHtcbiAgICBjb25zdCB2YWx1ZXM6IEV4cHIuRXhwcltdID0gW107XG4gICAgaWYgKCF0aGlzLmNoZWNrKGNsb3NlKSkge1xuICAgICAgZG8ge1xuICAgICAgICBpZiAodGhpcy5tYXRjaChUb2tlblR5cGUuRG90RG90RG90KSkge1xuICAgICAgICAgIHZhbHVlcy5wdXNoKG5ldyBFeHByLlNwcmVhZCh0aGlzLmV4cHJlc3Npb24oKSwgdGhpcy5wcmV2aW91cygpLmxpbmUpKTtcbiAgICAgICAgfSBlbHNlIGlmIChjbG9zZSA9PT0gVG9rZW5UeXBlLlJpZ2h0QnJhY2UpIHtcbiAgICAgICAgICBjb25zdCBrZXkgPSB0aGlzLnByb3BlcnR5S2V5KCk7XG4gICAgICAgICAgY29uc3QgdmFsdWUgPSB0aGlzLm1hdGNoKFRva2VuVHlwZS5Db2xvbikgPyB0aGlzLmV4cHJlc3Npb24oKSA6IG5ldyBFeHByLlZhcmlhYmxlKGtleSwga2V5LmxpbmUpO1xuICAgICAgICAgIHZhbHVlcy5wdXNoKG5ldyBFeHByLlNldChudWxsLCBuZXcgRXhwci5LZXkoa2V5LCBrZXkubGluZSksIHZhbHVlLCBrZXkubGluZSkpO1xuICAgICAgICB9IGVsc2UgdmFsdWVzLnB1c2godGhpcy5leHByZXNzaW9uKCkpO1xuICAgICAgfSB3aGlsZSAodGhpcy5tYXRjaChUb2tlblR5cGUuQ29tbWEpKTtcbiAgICB9XG4gICAgdGhpcy5jb25zdW1lKGNsb3NlLCBtZXNzYWdlKTtcbiAgICByZXR1cm4gdmFsdWVzO1xuICB9XG5cbiAgcHJpdmF0ZSBwcm9wZXJ0eU5hbWUoKSB7XG4gICAgY29uc3QgdG9rZW4gPSB0aGlzLnBlZWsoKTtcbiAgICAvLyBUaGUgc3ltYm9saWMgJiYgYW5kIHx8IHRva2VucyBzaGFyZSBJRHMgd2l0aCBrZXl3b3JkIGFsaWFzZXMuXG4gICAgcmV0dXJuIHRva2VuLnR5cGUgPT09IFRva2VuVHlwZS5JZGVudGlmaWVyIHx8ICh0b2tlbi50eXBlID49IFRva2VuVHlwZS5BbmQgJiYgdG9rZW4ubGl0ZXJhbCAhPSBudWxsKTtcbiAgfVxuXG4gIHByaXZhdGUgcHJpbWFyeSgpOiBFeHByLkV4cHIge1xuICAgIGNvbnN0IHRva2VuID0gdGhpcy5hZHZhbmNlKCk7XG4gICAgY29uc3QgbGluZSA9IHRva2VuLmxpbmU7XG4gICAgc3dpdGNoICh0b2tlbi50eXBlKSB7XG4gICAgICBjYXNlIFRva2VuVHlwZS5GYWxzZTogcmV0dXJuIG5ldyBFeHByLkxpdGVyYWwoZmFsc2UsIGxpbmUpO1xuICAgICAgY2FzZSBUb2tlblR5cGUuVHJ1ZTogcmV0dXJuIG5ldyBFeHByLkxpdGVyYWwodHJ1ZSwgbGluZSk7XG4gICAgICBjYXNlIFRva2VuVHlwZS5OdWxsOiByZXR1cm4gbmV3IEV4cHIuTGl0ZXJhbChudWxsLCBsaW5lKTtcbiAgICAgIGNhc2UgVG9rZW5UeXBlLlVuZGVmaW5lZDogcmV0dXJuIG5ldyBFeHByLkxpdGVyYWwodW5kZWZpbmVkLCBsaW5lKTtcbiAgICAgIGNhc2UgVG9rZW5UeXBlLk51bWJlcjpcbiAgICAgIGNhc2UgVG9rZW5UeXBlLlN0cmluZzogcmV0dXJuIG5ldyBFeHByLkxpdGVyYWwodG9rZW4ubGl0ZXJhbCwgbGluZSk7XG4gICAgICBjYXNlIFRva2VuVHlwZS5UZW1wbGF0ZTogcmV0dXJuIG5ldyBFeHByLlRlbXBsYXRlKHRva2VuLmxpdGVyYWwsIGxpbmUpO1xuICAgICAgY2FzZSBUb2tlblR5cGUuSWRlbnRpZmllcjpcbiAgICAgICAgaWYgKHRoaXMubWF0Y2goVG9rZW5UeXBlLkFycm93KSkgcmV0dXJuIG5ldyBFeHByLkFycm93RnVuY3Rpb24oW3Rva2VuXSwgdGhpcy5leHByZXNzaW9uKCksIGxpbmUpO1xuICAgICAgICByZXR1cm4gbmV3IEV4cHIuVmFyaWFibGUodG9rZW4sIGxpbmUpO1xuICAgICAgY2FzZSBUb2tlblR5cGUuTGVmdFBhcmVuOiB7XG4gICAgICAgIGNvbnN0IHBhcmFtcyA9IHRoaXMuYXJyb3dQYXJhbXMoKTtcbiAgICAgICAgaWYgKHBhcmFtcykgcmV0dXJuIG5ldyBFeHByLkFycm93RnVuY3Rpb24ocGFyYW1zLCB0aGlzLmV4cHJlc3Npb24oKSwgdGhpcy5wcmV2aW91cygpLmxpbmUpO1xuICAgICAgICBjb25zdCBleHByID0gdGhpcy5leHByZXNzaW9uKCk7XG4gICAgICAgIHRoaXMuY29uc3VtZShUb2tlblR5cGUuUmlnaHRQYXJlbiwgJ0V4cGVjdGVkIFwiKVwiIGFmdGVyIGV4cHJlc3Npb24nKTtcbiAgICAgICAgcmV0dXJuIG5ldyBFeHByLkdyb3VwaW5nKGV4cHIsIGV4cHIubGluZSk7XG4gICAgICB9XG4gICAgICBjYXNlIFRva2VuVHlwZS5MZWZ0QnJhY2U6IHJldHVybiB0aGlzLmRpY3Rpb25hcnkoKTtcbiAgICAgIGNhc2UgVG9rZW5UeXBlLkxlZnRCcmFja2V0OiB7XG4gICAgICAgIGNvbnN0IHZhbHVlcyA9IHRoaXMuZW50cmllcyhUb2tlblR5cGUuUmlnaHRCcmFja2V0LCAnRXhwZWN0ZWQgXCJdXCIgYWZ0ZXIgYXJyYXknKTtcbiAgICAgICAgcmV0dXJuIG5ldyBFeHByLkxpc3QodmFsdWVzLCB2YWx1ZXMubGVuZ3RoID8gbGluZSA6IHRoaXMucHJldmlvdXMoKS5saW5lKTtcbiAgICAgIH1cbiAgICAgIGNhc2UgVG9rZW5UeXBlLlZvaWQ6IHJldHVybiBuZXcgRXhwci5Wb2lkKHRoaXMuZXhwcmVzc2lvbigpLCB0aGlzLnByZXZpb3VzKCkubGluZSk7XG4gICAgICBjYXNlIFRva2VuVHlwZS5EZWJ1ZzogcmV0dXJuIG5ldyBFeHByLkRlYnVnKHRoaXMuZXhwcmVzc2lvbigpLCB0aGlzLnByZXZpb3VzKCkubGluZSk7XG4gICAgICBkZWZhdWx0OiByZXR1cm4gdGhpcy5lcnJvcihLRXJyb3JDb2RlLkVYUEVDVEVEX0VYUFJFU1NJT04sIHRva2VuLCB7IHRva2VuOiB0b2tlbi5sZXhlbWUgfSk7XG4gICAgfVxuICB9XG5cbiAgcHVibGljIGRpY3Rpb25hcnkoKTogRXhwci5FeHByIHtcbiAgICBjb25zdCBsaW5lID0gdGhpcy5wcmV2aW91cygpLmxpbmU7XG4gICAgY29uc3QgcHJvcGVydGllcyA9IHRoaXMuZW50cmllcyhUb2tlblR5cGUuUmlnaHRCcmFjZSwgJ0V4cGVjdGVkIFwifVwiIGFmdGVyIG9iamVjdCcpO1xuICAgIHJldHVybiBuZXcgRXhwci5EaWN0aW9uYXJ5KHByb3BlcnRpZXMsIHByb3BlcnRpZXMubGVuZ3RoID8gbGluZSA6IHRoaXMucHJldmlvdXMoKS5saW5lKTtcbiAgfVxuXG4gIHByaXZhdGUgcHJvcGVydHlLZXkoKTogVG9rZW4ge1xuICAgIGNvbnN0IGtleSA9IHRoaXMucGVlaygpO1xuICAgIGNvbnN0IG5hbWVkID0gdGhpcy5wcm9wZXJ0eU5hbWUoKSAmJiB0aGlzLnRva2Vuc1t0aGlzLmN1cnJlbnQgKyAxXS50eXBlID09PSBUb2tlblR5cGUuQ29sb247XG4gICAgaWYgKCFuYW1lZCAmJiBrZXkudHlwZSAhPT0gVG9rZW5UeXBlLklkZW50aWZpZXIgJiYga2V5LnR5cGUgIT09IFRva2VuVHlwZS5TdHJpbmcgJiYga2V5LnR5cGUgIT09IFRva2VuVHlwZS5OdW1iZXIpIHtcbiAgICAgIHRoaXMuZXJyb3IoS0Vycm9yQ29kZS5JTlZBTElEX0RJQ1RJT05BUllfS0VZLCBrZXksIHsgdG9rZW46IGtleS5sZXhlbWUgfSk7XG4gICAgfVxuICAgIHJldHVybiB0aGlzLmFkdmFuY2UoKTtcbiAgfVxufVxuIiwiaW1wb3J0IHsgVU5FWFBFQ1RFRF9FT0YsIFVOVEVSTUlOQVRFRF9DT01NRU5ULCBVTlRFUk1JTkFURURfU1RSSU5HIH0gZnJvbSBcIi4vdHlwZXMvY29kZXNcIjtcbmltcG9ydCB7IEthc3BlckVycm9yLCB0eXBlIEthc3BlckVycm9yT3B0aW9ucyB9IGZyb20gXCIuL3R5cGVzL2Vycm9yXCI7XG5cbi8vIEVuZCBvZmZzZXQgYWZ0ZXIgYSBjb21tZW50IHN0YXJ0aW5nIGF0IHRoZSBzbGFzaCwgemVybyBmb3IgZGl2aXNpb24sXG4vLyBvciAtMSBmb3IgYW4gdW50ZXJtaW5hdGVkIGJsb2NrLiBMaW5lIGNvbW1lbnRzIGNhbiBlbmQgYXQgRU9GLlxuZXhwb3J0IGZ1bmN0aW9uIGNvbW1lbnRFbmQodGV4dDogc3RyaW5nLCBzbGFzaDogbnVtYmVyKSB7XG4gIGNvbnN0IGtpbmQgPSB0ZXh0W3NsYXNoICsgMV07XG4gIGlmIChraW5kICE9PSBcIi9cIiAmJiBraW5kICE9PSBcIipcIikgcmV0dXJuIDA7XG4gIGNvbnN0IGxpbmUgPSBraW5kID09PSBcIi9cIjtcbiAgY29uc3QgZW5kID0gdGV4dC5pbmRleE9mKGxpbmUgPyBcIlxcblwiIDogXCIqL1wiLCBzbGFzaCArIDIpO1xuICByZXR1cm4gZW5kIDwgMCA/IChsaW5lID8gdGV4dC5sZW5ndGggOiAtMSkgOiBlbmQgKyAobGluZSA/IDEgOiAyKTtcbn1cblxuLy8gc3RhcnQgcG9pbnRzIGp1c3QgcGFzdCB0aGUgb3BlbmVyLiBDb3VudCBpbmRpdmlkdWFsIG9iamVjdCBicmFjZXMsIGlnbm9yaW5nXG4vLyBkZWxpbWl0ZXJzIGluc2lkZSB0aGUgc3RyaW5nIGFuZCBjb21tZW50IGZvcm1zIGFjY2VwdGVkIGJ5IFNjYW5uZXIuXG5leHBvcnQgZnVuY3Rpb24gaW50ZXJwb2xhdGlvbkVuZCh0ZXh0OiBzdHJpbmcsIHN0YXJ0OiBudW1iZXIsIHJhdz86IEthc3BlckVycm9yT3B0aW9ucykge1xuICBsZXQgZGVwdGggPSAwLCBxdW90ZSA9IFwiXCI7XG4gIGZvciAobGV0IGkgPSBzdGFydDsgaSA8IHRleHQubGVuZ3RoOyBpKyspIHtcbiAgICBsZXQgYyA9IHRleHRbaV07XG4gICAgaWYgKHJhdyAmJiBjID09PSBcIiZcIikge1xuICAgICAgaWYgKHRleHQuc3RhcnRzV2l0aChcIiZxdW90O1wiLCBpKSkgYyA9ICdcIic7XG4gICAgICBpZiAodGV4dC5zdGFydHNXaXRoKFwiJmFwb3M7XCIsIGkpKSBjID0gXCInXCI7XG4gICAgfVxuICAgIGlmIChxdW90ZSkge1xuICAgICAgaWYgKGMgPT09IHF1b3RlKSBxdW90ZSA9IFwiXCI7XG4gICAgfSBlbHNlIGlmIChjID09PSAnXCInIHx8IGMgPT09IFwiJ1wiIHx8IGMgPT09IFwiYFwiKSBxdW90ZSA9IGM7XG4gICAgZWxzZSBpZiAoYyA9PT0gXCJ7XCIpIGRlcHRoKys7XG4gICAgZWxzZSBpZiAoYyA9PT0gXCJ9XCIpIHtcbiAgICAgIGlmIChkZXB0aCkgZGVwdGgtLTtcbiAgICAgIGVsc2UgaWYgKHRleHRbc3RhcnQgLSAyXSA9PT0gXCIkXCIgfHwgdGV4dFtpICsgMV0gPT09IFwifVwiKSByZXR1cm4gaTtcbiAgICB9IGVsc2UgaWYgKGMgPT09IFwiL1wiKSB7XG4gICAgICBjb25zdCBlbmQgPSBjb21tZW50RW5kKHRleHQsIGkpO1xuICAgICAgaWYgKGVuZCA8IDApIHRocm93IG5ldyBLYXNwZXJFcnJvcihVTlRFUk1JTkFURURfQ09NTUVOVCwge30sIHJhdyk7XG4gICAgICBpZiAoZW5kKSBpID0gZW5kIC0gMTtcbiAgICB9XG4gIH1cbiAgaWYgKHF1b3RlKSB0aHJvdyBuZXcgS2FzcGVyRXJyb3IoVU5URVJNSU5BVEVEX1NUUklORywgeyBxdW90ZTogcXVvdGUgfSwgcmF3KTtcbiAgdGhyb3cgbmV3IEthc3BlckVycm9yKFVORVhQRUNURURfRU9GLCB7IGVvZkVycm9yOiBcIlVuY2xvc2VkIGludGVycG9sYXRpb25cIiB9LCByYXcpO1xufVxuIiwiZXhwb3J0IGZ1bmN0aW9uIGlzRGlnaXQoY2hhcjogc3RyaW5nKTogYm9vbGVhbiB7XG4gIHJldHVybiBjaGFyID49IFwiMFwiICYmIGNoYXIgPD0gXCI5XCI7XG59XG5cbmV4cG9ydCBmdW5jdGlvbiBpc0FscGhhKGNoYXI6IHN0cmluZyk6IGJvb2xlYW4ge1xuICByZXR1cm4gKFxuICAgIChjaGFyID49IFwiYVwiICYmIGNoYXIgPD0gXCJ6XCIpIHx8IChjaGFyID49IFwiQVwiICYmIGNoYXIgPD0gXCJaXCIpIHx8IGNoYXIgPT09IFwiJFwiIHx8IGNoYXIgPT09IFwiX1wiXG4gICk7XG59XG5cbmV4cG9ydCBmdW5jdGlvbiBpc0FscGhhTnVtZXJpYyhjaGFyOiBzdHJpbmcpOiBib29sZWFuIHtcbiAgcmV0dXJuIGlzQWxwaGEoY2hhcikgfHwgaXNEaWdpdChjaGFyKTtcbn1cbiIsImltcG9ydCB7IGNvbW1lbnRFbmQgfSBmcm9tIFwiLi9pbnRlcnBvbGF0aW9uXCI7XG5pbXBvcnQgKiBhcyBVdGlscyBmcm9tIFwiLi91dGlsc1wiO1xuaW1wb3J0IHsgZGVmaW5pdGlvbnMsIFRva2VuLCB0eXBlIFRva2VuVHlwZSBhcyBUb2tlbklkIH0gZnJvbSBcIi4vdHlwZXMvdG9rZW5cIjtcbmltcG9ydCAqIGFzIFRva2VuVHlwZSBmcm9tIFwiLi90eXBlcy90b2tlbi1pZHNcIjtcbmltcG9ydCAqIGFzIEtFcnJvckNvZGUgZnJvbSBcIi4vdHlwZXMvY29kZXNcIjtcbmltcG9ydCB7IEthc3BlckVycm9yLCBLRXJyb3JDb2RlVHlwZSB9IGZyb20gXCIuL3R5cGVzL2Vycm9yXCI7XG5cbmludGVyZmFjZSBPcGVyYXRvciB7XG4gIHR5cGU/OiBUb2tlbklkO1xuICBuZXh0OiBPcGVyYXRvcltdIHwgdW5kZWZpbmVkO1xufVxuXG4vLyBFYWNoIHByZWZpeCBvZiBhIG11bHRpLWNoYXJhY3RlciBvcGVyYXRvciBpcyBpdHNlbGYgYSB2YWxpZCB0b2tlbi5cbi8vIEJ1aWxkIGEgcHJlZml4IHRyZWUgb25jZSB0byBtYXRjaCB0aGUgbG9uZ2VzdCBzcGVsbGluZyB3aXRob3V0IG1ha2luZ1xuLy8gdGVtcG9yYXJ5IHN1YnN0cmluZ3Mgb24gZWFjaCBzY2FuLlxuZnVuY3Rpb24gbG9va3VwVGFibGVzKCkge1xuICBjb25zdCB3b3JkczogUmVjb3JkPHN0cmluZywgVG9rZW5JZD4gPSBPYmplY3QuY3JlYXRlKG51bGwpO1xuICBjb25zdCByb290OiBPcGVyYXRvciA9IHsgbmV4dDogdW5kZWZpbmVkIH07XG4gIGZvciAoY29uc3QgW2luZGV4LCBbbmFtZSwgLCAuLi5zeW1ib2xzXV0gb2YgZGVmaW5pdGlvbnMuZW50cmllcygpKSB7XG4gICAgY29uc3QgdHlwZSA9IGluZGV4IGFzIFRva2VuSWQ7XG4gICAgaWYgKHR5cGUgPj0gVG9rZW5UeXBlLkFuZCkgd29yZHNbbmFtZS50b0xvd2VyQ2FzZSgpXSA9IHR5cGU7XG4gICAgZm9yIChjb25zdCBzeW1ib2wgb2Ygc3ltYm9scykge1xuICAgICAgbGV0IG5vZGUgPSByb290O1xuICAgICAgZm9yIChjb25zdCBjaGFyIG9mIHN5bWJvbCkge1xuICAgICAgICBjb25zdCBuZXh0ID0gbm9kZS5uZXh0ID8/PSBbXTtcbiAgICAgICAgbm9kZSA9IG5leHRbY2hhci5jaGFyQ29kZUF0KDApXSA/Pz0geyBuZXh0OiB1bmRlZmluZWQgfTtcbiAgICAgIH1cbiAgICAgIG5vZGUudHlwZSA9IHR5cGU7XG4gICAgfVxuICB9XG4gIHJldHVybiB7IHdvcmRzOiB3b3Jkcywgb3BlcmF0b3JzOiByb290Lm5leHQgfTtcbn1cbmNvbnN0IHRhYmxlcyA9IC8qIEBfX1BVUkVfXyAqLyBsb29rdXBUYWJsZXMoKTtcblxuZXhwb3J0IGNsYXNzIFNjYW5uZXIge1xuICAvKiogc2NyaXB0cyBzb3VyY2UgY29kZSAqL1xuICBwdWJsaWMgc291cmNlOiBzdHJpbmc7XG4gIC8qKiBjb250YWlucyB0aGUgc291cmNlIGNvZGUgcmVwcmVzZW50ZWQgYXMgbGlzdCBvZiB0b2tlbnMgKi9cbiAgcHVibGljIHRva2VuczogVG9rZW5bXTtcbiAgLyoqIHBvaW50cyB0byB0aGUgY3VycmVudCBjaGFyYWN0ZXIgYmVpbmcgdG9rZW5pemVkICovXG4gIHByaXZhdGUgY3VycmVudDogbnVtYmVyO1xuICAvKiogcG9pbnRzIHRvIHRoZSBzdGFydCBvZiB0aGUgdG9rZW4gICovXG4gIHByaXZhdGUgc3RhcnQ6IG51bWJlcjtcbiAgLyoqIGN1cnJlbnQgbGluZSBvZiBzb3VyY2UgY29kZSBiZWluZyB0b2tlbml6ZWQgKi9cbiAgcHJpdmF0ZSBsaW5lOiBudW1iZXI7XG4gIC8qKiBjdXJyZW50IGNvbHVtbiBvZiB0aGUgY2hhcmFjdGVyIGJlaW5nIHRva2VuaXplZCAqL1xuICBwcml2YXRlIGNvbDogbnVtYmVyO1xuXG4gIHB1YmxpYyBzY2FuKHNvdXJjZTogc3RyaW5nKTogVG9rZW5bXSB7XG4gICAgdGhpcy5zb3VyY2UgPSBzb3VyY2U7XG4gICAgdGhpcy50b2tlbnMgPSBbXTtcbiAgICB0aGlzLmN1cnJlbnQgPSAwO1xuICAgIHRoaXMuc3RhcnQgPSAwO1xuICAgIHRoaXMubGluZSA9IDE7XG4gICAgdGhpcy5jb2wgPSAxO1xuXG4gICAgd2hpbGUgKCF0aGlzLmVvZigpKSB7XG4gICAgICB0aGlzLnN0YXJ0ID0gdGhpcy5jdXJyZW50O1xuICAgICAgdGhpcy5nZXRUb2tlbigpO1xuICAgIH1cbiAgICB0aGlzLnRva2Vucy5wdXNoKG5ldyBUb2tlbihUb2tlblR5cGUuRW9mLCBcIlwiLCBudWxsLCB0aGlzLmxpbmUsIDApKTtcbiAgICByZXR1cm4gdGhpcy50b2tlbnM7XG4gIH1cblxuICBwcml2YXRlIGVvZigpOiBib29sZWFuIHtcbiAgICByZXR1cm4gdGhpcy5jdXJyZW50ID49IHRoaXMuc291cmNlLmxlbmd0aDtcbiAgfVxuXG4gIHByaXZhdGUgYWR2YW5jZSgpOiBzdHJpbmcge1xuICAgIGNvbnN0IGNoYXIgPSB0aGlzLnNvdXJjZVt0aGlzLmN1cnJlbnQrK107XG4gICAgaWYgKGNoYXIgPT09IFwiXFxuXCIpIHtcbiAgICAgIHRoaXMubGluZSsrO1xuICAgICAgdGhpcy5jb2wgPSAxO1xuICAgIH0gZWxzZSB0aGlzLmNvbCsrO1xuICAgIHJldHVybiBjaGFyO1xuICB9XG5cbiAgcHJpdmF0ZSBhZGRUb2tlbih0b2tlblR5cGU6IFRva2VuSWQsIGxpdGVyYWw6IGFueSk6IHZvaWQge1xuICAgIGNvbnN0IHRleHQgPSB0aGlzLnNvdXJjZS5zbGljZSh0aGlzLnN0YXJ0LCB0aGlzLmN1cnJlbnQpO1xuICAgIHRoaXMudG9rZW5zLnB1c2gobmV3IFRva2VuKHRva2VuVHlwZSwgdGV4dCwgbGl0ZXJhbCwgdGhpcy5saW5lLCB0aGlzLmNvbCkpO1xuICB9XG5cbiAgcHJpdmF0ZSBwZWVrKG9mZnNldCA9IDApOiBzdHJpbmcge1xuICAgIHJldHVybiB0aGlzLnNvdXJjZS5jaGFyQXQodGhpcy5jdXJyZW50ICsgb2Zmc2V0KTtcbiAgfVxuXG4gIHByaXZhdGUgc3RyaW5nKHF1b3RlOiBzdHJpbmcpOiB2b2lkIHtcbiAgICB3aGlsZSAodGhpcy5wZWVrKCkgIT09IHF1b3RlICYmICF0aGlzLmVvZigpKSB7XG4gICAgICB0aGlzLmFkdmFuY2UoKTtcbiAgICB9XG5cbiAgICBpZiAodGhpcy5lb2YoKSkgdGhpcy5lcnJvcihLRXJyb3JDb2RlLlVOVEVSTUlOQVRFRF9TVFJJTkcsIHsgcXVvdGU6IHF1b3RlIH0pO1xuICAgIHRoaXMuYWR2YW5jZSgpO1xuICAgIGNvbnN0IHZhbHVlID0gdGhpcy5zb3VyY2Uuc2xpY2UodGhpcy5zdGFydCArIDEsIHRoaXMuY3VycmVudCAtIDEpO1xuICAgIHRoaXMuYWRkVG9rZW4ocXVvdGUgIT09IFwiYFwiID8gVG9rZW5UeXBlLlN0cmluZyA6IFRva2VuVHlwZS5UZW1wbGF0ZSwgdmFsdWUpO1xuICB9XG5cbiAgcHJpdmF0ZSBudW1iZXIoKTogdm9pZCB7XG4gICAgd2hpbGUgKFV0aWxzLmlzRGlnaXQodGhpcy5wZWVrKCkpKSB0aGlzLmFkdmFuY2UoKTtcbiAgICBpZiAodGhpcy5wZWVrKCkgPT09IFwiLlwiICYmIFV0aWxzLmlzRGlnaXQodGhpcy5wZWVrKDEpKSkge1xuICAgICAgdGhpcy5hZHZhbmNlKCk7XG4gICAgICB3aGlsZSAoVXRpbHMuaXNEaWdpdCh0aGlzLnBlZWsoKSkpIHRoaXMuYWR2YW5jZSgpO1xuICAgIH1cbiAgICBpZiAodGhpcy5wZWVrKCkgPT09IFwiZVwiIHx8IHRoaXMucGVlaygpID09PSBcIkVcIikge1xuICAgICAgdGhpcy5hZHZhbmNlKCk7XG4gICAgICBpZiAodGhpcy5wZWVrKCkgPT09IFwiLVwiIHx8IHRoaXMucGVlaygpID09PSBcIitcIikgdGhpcy5hZHZhbmNlKCk7XG4gICAgICB3aGlsZSAoVXRpbHMuaXNEaWdpdCh0aGlzLnBlZWsoKSkpIHRoaXMuYWR2YW5jZSgpO1xuICAgIH1cblxuICAgIGNvbnN0IHZhbHVlID0gdGhpcy5zb3VyY2Uuc2xpY2UodGhpcy5zdGFydCwgdGhpcy5jdXJyZW50KTtcbiAgICB0aGlzLmFkZFRva2VuKFRva2VuVHlwZS5OdW1iZXIsIE51bWJlcih2YWx1ZSkpO1xuICB9XG5cbiAgcHJpdmF0ZSBpZGVudGlmaWVyKCk6IHZvaWQge1xuICAgIHdoaWxlIChVdGlscy5pc0FscGhhTnVtZXJpYyh0aGlzLnBlZWsoKSkpIHtcbiAgICAgIHRoaXMuYWR2YW5jZSgpO1xuICAgIH1cblxuICAgIGNvbnN0IHZhbHVlID0gdGhpcy5zb3VyY2Uuc2xpY2UodGhpcy5zdGFydCwgdGhpcy5jdXJyZW50KTtcbiAgICB0aGlzLmFkZFRva2VuKHRhYmxlcy53b3Jkc1t2YWx1ZS50b0xvd2VyQ2FzZSgpXSA/PyBUb2tlblR5cGUuSWRlbnRpZmllciwgdmFsdWUpO1xuICB9XG5cbiAgcHJpdmF0ZSBnZXRUb2tlbigpOiB2b2lkIHtcbiAgICBjb25zdCBjaGFyID0gdGhpcy5hZHZhbmNlKCk7XG4gICAgaWYgKGNoYXIgPT09IFwiIFwiIHx8IGNoYXIgPT09IFwiXFxuXCIgfHwgY2hhciA9PT0gXCJcXHRcIiB8fCBjaGFyID09PSBcIlxcclwiKSByZXR1cm47XG4gICAgaWYgKFV0aWxzLmlzQWxwaGEoY2hhcikpIHJldHVybiB0aGlzLmlkZW50aWZpZXIoKTtcbiAgICBpZiAoVXRpbHMuaXNEaWdpdChjaGFyKSkgcmV0dXJuIHRoaXMubnVtYmVyKCk7XG4gICAgaWYgKGNoYXIgPT09IFwiJ1wiIHx8IGNoYXIgPT09ICdcIicgfHwgY2hhciA9PT0gXCJgXCIpIHJldHVybiB0aGlzLnN0cmluZyhjaGFyKTtcbiAgICBpZiAoY2hhciA9PT0gXCIvXCIpIHtcbiAgICAgIGNvbnN0IGVuZCA9IGNvbW1lbnRFbmQodGhpcy5zb3VyY2UsIHRoaXMuc3RhcnQpO1xuICAgICAgaWYgKGVuZCkge1xuICAgICAgICB3aGlsZSAodGhpcy5jdXJyZW50IDwgZW5kIHx8IChlbmQgPCAwICYmICF0aGlzLmVvZigpKSkgdGhpcy5hZHZhbmNlKCk7XG4gICAgICAgIGlmIChlbmQgPCAwKSB0aGlzLmVycm9yKEtFcnJvckNvZGUuVU5URVJNSU5BVEVEX0NPTU1FTlQpO1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG4gICAgfVxuICAgIGxldCBvcCA9IHRhYmxlcy5vcGVyYXRvcnNbY2hhci5jaGFyQ29kZUF0KDApXTtcbiAgICBpZiAoIW9wKSB0aGlzLmVycm9yKEtFcnJvckNvZGUuVU5FWFBFQ1RFRF9DSEFSQUNURVIsIHsgY2hhcjogY2hhciB9KTtcbiAgICB3aGlsZSAob3AubmV4dCkge1xuICAgICAgY29uc3QgbG9uZ2VyID0gb3AubmV4dFt0aGlzLnNvdXJjZS5jaGFyQ29kZUF0KHRoaXMuY3VycmVudCldO1xuICAgICAgaWYgKCFsb25nZXIpIGJyZWFrO1xuICAgICAgdGhpcy5hZHZhbmNlKCk7XG4gICAgICBvcCA9IGxvbmdlcjtcbiAgICB9XG4gICAgdGhpcy5hZGRUb2tlbihvcC50eXBlLCBudWxsKTtcbiAgfVxuXG4gIHByaXZhdGUgZXJyb3IoY29kZTogS0Vycm9yQ29kZVR5cGUsIGFyZ3M6IGFueSA9IHt9KTogbmV2ZXIge1xuICAgIHRocm93IG5ldyBLYXNwZXJFcnJvcihjb2RlLCBhcmdzLCB7IGxpbmU6IHRoaXMubGluZSwgY29sOiB0aGlzLmNvbCwgc291cmNlOiB0aGlzLnNvdXJjZSB9KTtcbiAgfVxufVxuIiwiZXhwb3J0IGNsYXNzIFNjb3BlIHtcbiAgcHVibGljIHZhbHVlczogUmVjb3JkPHN0cmluZywgYW55PjtcbiAgcHVibGljIHBhcmVudDogU2NvcGU7XG4gIC8vIFByb2plY3Rpb24gYmVsb25ncyB0byB0aGUgbGl2ZSByZW5kZXIsIG5ldmVyIHRvIHJldGFpbmVkIHNsb3QgYXJyYXlzLlxuICBwdWJsaWMgY2FsbGVyPzogU2NvcGU7XG5cbiAgY29uc3RydWN0b3IocGFyZW50PzogU2NvcGUsIGVudGl0eT86IFJlY29yZDxzdHJpbmcsIGFueT4sIHB1YmxpYyBrZXllZDogYm9vbGVhbiA9IHBhcmVudD8ua2V5ZWQgPz8gZmFsc2UpIHtcbiAgICB0aGlzLnBhcmVudCA9IHBhcmVudCA/PyBudWxsO1xuICAgIHRoaXMuY2FsbGVyID0gcGFyZW50Py5jYWxsZXI7XG4gICAgdGhpcy52YWx1ZXMgPSBlbnRpdHkgPz8ge307XG4gIH1cblxuICBwdWJsaWMgaW5pdChlbnRpdHk/OiBSZWNvcmQ8c3RyaW5nLCBhbnk+KTogdm9pZCB7XG4gICAgdGhpcy52YWx1ZXMgPSBlbnRpdHkgPz8ge307XG4gIH1cblxuICBwdWJsaWMgc2V0KG5hbWU6IHN0cmluZywgdmFsdWU6IGFueSkge1xuICAgIHRoaXMudmFsdWVzW25hbWVdID0gdmFsdWU7XG4gIH1cblxuICBwdWJsaWMgZ2V0KGtleTogc3RyaW5nKTogYW55IHtcbiAgICBjb25zdCB2YWx1ZSA9IHRoaXMudmFsdWVzW2tleV07XG4gICAgaWYgKHZhbHVlICE9PSB1bmRlZmluZWQpIHJldHVybiB2YWx1ZTtcblxuICAgIGNvbnN0IGltcG9ydGVkID0gKHRoaXMudmFsdWVzLmNvbnN0cnVjdG9yIGFzIGFueSk/LiRpbXBvcnRzPy5ba2V5XTtcbiAgICBpZiAoaW1wb3J0ZWQgIT09IHVuZGVmaW5lZCkgcmV0dXJuIGltcG9ydGVkO1xuXG4gICAgaWYgKHRoaXMucGFyZW50ICE9PSBudWxsKSB7XG4gICAgICByZXR1cm4gdGhpcy5wYXJlbnQuZ2V0KGtleSk7XG4gICAgfVxuXG4gICAgcmV0dXJuIHdpbmRvd1trZXkgYXMga2V5b2YgdHlwZW9mIHdpbmRvd107XG4gIH1cbn1cblxuLy8gQW4gdW5kZWZpbmVkIGJpbmRpbmcgc3RpbGwgc2hhZG93cyB0aGUgb3V0ZXIgbmFtZS5cbmV4cG9ydCBjbGFzcyBMb2NhbFNjb3BlIGV4dGVuZHMgU2NvcGUge1xuICBwdWJsaWMgZ2V0KGtleTogc3RyaW5nKTogYW55IHtcbiAgICByZXR1cm4ga2V5IGluIHRoaXMudmFsdWVzID8gdGhpcy52YWx1ZXNba2V5XSA6IHRoaXMucGFyZW50LmdldChrZXkpO1xuICB9XG59XG5cbi8vIEV2ZW50cyBhbmQgYXJyb3dzIGludHJvZHVjZSB0ZW1wb3JhcnkgYmluZGluZ3MuIEV4aXN0aW5nIG5hbWVzIGJlbG9uZyB0b1xuLy8gdGhlaXIgbmVhcmVzdCBsZXhpY2FsIHNjb3BlLiBOZXZlciBhc3NpZ24gdGhyb3VnaCBhIGNvbXBvbmVudCBib3VuZGFyeS5cbmV4cG9ydCBjbGFzcyBDYWxsYmFja1Njb3BlIGV4dGVuZHMgTG9jYWxTY29wZSB7XG4gIHB1YmxpYyBzZXQobmFtZTogc3RyaW5nLCB2YWx1ZTogYW55KSB7XG4gICAgaWYgKG5hbWUgaW4gdGhpcy52YWx1ZXMpIHJldHVybiBzdXBlci5zZXQobmFtZSwgdmFsdWUpO1xuICAgIGZvciAobGV0IHNjb3BlID0gdGhpcy5wYXJlbnQ7IHNjb3BlOyBzY29wZSA9IHNjb3BlLnBhcmVudCkge1xuICAgICAgaWYgKG5hbWUgaW4gc2NvcGUudmFsdWVzKSB7XG4gICAgICAgIHNjb3BlLnZhbHVlc1tuYW1lXSA9IHZhbHVlO1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG4gICAgICBpZiAoXCIkaW5zdGFuY2VcIiBpbiBzY29wZS52YWx1ZXMpIGJyZWFrO1xuICAgIH1cbiAgICBzdXBlci5zZXQobmFtZSwgdmFsdWUpO1xuICB9XG59XG4iLCJpbXBvcnQgeyBpbnRlcnBvbGF0aW9uRW5kIH0gZnJvbSBcIi4vaW50ZXJwb2xhdGlvblwiO1xuaW1wb3J0ICogYXMgRXhwciBmcm9tIFwiLi90eXBlcy9leHByZXNzaW9uc1wiO1xuaW1wb3J0IHsgU2Nhbm5lciB9IGZyb20gXCIuL3NjYW5uZXJcIjtcbmltcG9ydCB7IEV4cHJlc3Npb25QYXJzZXIgYXMgUGFyc2VyIH0gZnJvbSBcIi4vZXhwcmVzc2lvbi1wYXJzZXJcIjtcbmltcG9ydCB7IFNjb3BlLCBDYWxsYmFja1Njb3BlIH0gZnJvbSBcIi4vc2NvcGVcIjtcbmltcG9ydCAqIGFzIFRva2VuVHlwZSBmcm9tIFwiLi90eXBlcy90b2tlbi1pZHNcIjtcbmltcG9ydCAqIGFzIEtFcnJvckNvZGUgZnJvbSBcIi4vdHlwZXMvY29kZXNcIjtcbmltcG9ydCB7IEthc3BlckVycm9yLCBLRXJyb3JDb2RlVHlwZSB9IGZyb20gXCIuL3R5cGVzL2Vycm9yXCI7XG5cbi8vIE9ubHkgYW4gdW5icm9rZW4gbWVtYmVyL2NhbGwgY2hhaW4gcHJvcGFnYXRlcyBhIHNob3J0IGNpcmN1aXQuIEEgbm9ybWFsXG4vLyB1bmRlZmluZWQgcmVzdWx0IChpbmNsdWRpbmcgb25lIGZyb20gYSBtZXRob2QpIHN0aWxsIHJlcXVpcmVzIGEgbmV3ID8uXG5jb25zdCBza2lwcGVkID0gU3ltYm9sKCk7XG5jb25zdCB1bndyYXAgPSAodmFsdWU6IGFueSkgPT4gdmFsdWUgPT09IHNraXBwZWQgPyB1bmRlZmluZWQgOiB2YWx1ZTtcblxuZXhwb3J0IGNsYXNzIEludGVycHJldGVyIGltcGxlbWVudHMgRXhwci5FeHByVmlzaXRvcjxhbnk+IHtcbiAgcHVibGljIHNjb3BlID0gbmV3IFNjb3BlKCk7XG4gIHByaXZhdGUgc2Nhbm5lciA9IG5ldyBTY2FubmVyKCk7XG4gIHByaXZhdGUgcGFyc2VyID0gbmV3IFBhcnNlcigpO1xuXG4gIC8vIENhY2hlZCB0cmVlcyBtdXN0IG5ldmVyIHJldGFpbiBjb21wb25lbnQgaW5zdGFuY2VzIG9yIGV2ZW50IG9iamVjdHMuXG4gIGNvbnN0cnVjdG9yKHByaXZhdGUgcmVjb3JkUmVzdWx0cyA9IHRydWUpIHt9XG5cbiAgLyoqIEV2YWx1YXRlIG9uZSBleHByZXNzaW9uLiBBIGNvbnRpbnVvdXMgbWVtYmVyL2NhbGwgY2hhaW4gcmVzb2x2ZXMgYXMgYSB1bml0LiAqL1xuICBwdWJsaWMgZXZhbHVhdGUoZXhwcjogRXhwci5FeHByKTogYW55IHtcbiAgICBjb25zdCByZXN1bHQgPSBleHByLmFjY2VwdCh0aGlzKTtcbiAgICBpZiAodGhpcy5yZWNvcmRSZXN1bHRzKSBleHByLnJlc3VsdCA9IHJlc3VsdDtcbiAgICByZXR1cm4gcmVzdWx0O1xuICB9XG5cbiAgcHJpdmF0ZSBtZW1iZXIoZXhwcjogRXhwci5HZXQsIHJlZj86IHsgcmVjZWl2ZXI/OiBhbnkgfSkge1xuICAgIGNvbnN0IHJlY2VpdmVyID0gZXhwci5lbnRpdHkgaW5zdGFuY2VvZiBFeHByLlZhcmlhYmxlID8gdGhpcy5ldmFsdWF0ZShleHByLmVudGl0eSkgOiB0aGlzLmNoYWluKGV4cHIuZW50aXR5KTtcbiAgICBpZiAocmVmKSByZWYucmVjZWl2ZXIgPSByZWNlaXZlcjtcbiAgICBpZiAocmVjZWl2ZXIgPT09IHNraXBwZWQgfHwgKHJlY2VpdmVyID09IG51bGwgJiYgZXhwci50eXBlID09PSBUb2tlblR5cGUuUXVlc3Rpb25Eb3QpKSByZXR1cm4gc2tpcHBlZDtcbiAgICByZXR1cm4gcmVjZWl2ZXJbdGhpcy5ldmFsdWF0ZShleHByLmtleSldO1xuICB9XG5cbiAgcHJpdmF0ZSBjaGFpbihleHByOiBFeHByLkV4cHIsIHJlZj86IHsgcmVjZWl2ZXI/OiBhbnkgfSk6IGFueSB7XG4gICAgbGV0IHZhbHVlO1xuICAgIGlmIChleHByIGluc3RhbmNlb2YgRXhwci5HZXQpIHtcbiAgICAgIHZhbHVlID0gdGhpcy5tZW1iZXIoZXhwciwgcmVmKTtcbiAgICB9IGVsc2UgaWYgKGV4cHIgaW5zdGFuY2VvZiBFeHByLkNhbGwpIHtcbiAgICAgIHZhbHVlID0gdGhpcy5pbnZva2UoZXhwci5jYWxsZWUsIGV4cHIuYXJncywgZXhwci5vcHRpb25hbCk7XG4gICAgfSBlbHNlIGlmIChyZWYgJiYgZXhwciBpbnN0YW5jZW9mIEV4cHIuR3JvdXBpbmcpIHtcbiAgICAgIC8vIFBhcmVudGhlc2VzIGVuZCBvcHRpb25hbCBjaGFpbmluZyBidXQgcHJlc2VydmUgYSBtZXRob2QgcmVjZWl2ZXIuXG4gICAgICB2YWx1ZSA9IHVud3JhcCh0aGlzLmNoYWluKGV4cHIuZXhwcmVzc2lvbiwgcmVmKSk7XG4gICAgfSBlbHNlIHtcbiAgICAgIHJldHVybiB0aGlzLmV2YWx1YXRlKGV4cHIpO1xuICAgIH1cbiAgICBpZiAodGhpcy5yZWNvcmRSZXN1bHRzKSBleHByLnJlc3VsdCA9IHVud3JhcCh2YWx1ZSk7XG4gICAgcmV0dXJuIHZhbHVlO1xuICB9XG5cbiAgcHJpdmF0ZSBpbnZva2UodGFyZ2V0OiBFeHByLkV4cHIsIGFyZ3M6IEV4cHIuRXhwcltdLCBvcHRpb25hbDogYm9vbGVhbiwgaW5pdGlhbDogYW55W10gPSBbXSkge1xuICAgIGNvbnN0IHJlZjogeyByZWNlaXZlcj86IGFueSB9ID0ge307XG4gICAgY29uc3QgZm4gPSB0aGlzLmNoYWluKHRhcmdldCwgcmVmKTtcbiAgICBpZiAoZm4gPT09IHNraXBwZWQgfHwgKG9wdGlvbmFsICYmIGZuID09IG51bGwpKSByZXR1cm4gc2tpcHBlZDtcbiAgICBjb25zdCB2YWx1ZXMgPSB0aGlzLnZhbHVlcyhhcmdzLCBpbml0aWFsKTtcbiAgICBpZiAodHlwZW9mIGZuICE9PSBcImZ1bmN0aW9uXCIpIHtcbiAgICAgIGNvbnN0IG5hbWUgPSB0YXJnZXQgaW5zdGFuY2VvZiBFeHByLlZhcmlhYmxlID8gdGFyZ2V0Lm5hbWUubGV4ZW1lIDogdW5kZWZpbmVkO1xuICAgICAgdGhpcy5lcnJvcihLRXJyb3JDb2RlLk5PVF9BX0ZVTkNUSU9OLCB7IGNhbGxlZTogbmFtZSA/PyBmbiwgbmFtZTogbmFtZSB9LCB0YXJnZXQubGluZSk7XG4gICAgfVxuICAgIHJldHVybiBSZWZsZWN0LmFwcGx5KGZuLCByZWYucmVjZWl2ZXIsIHZhbHVlcyk7XG4gIH1cblxuICBwdWJsaWMgdmlzaXRQaXBlbGluZUV4cHIoZXhwcjogRXhwci5QaXBlbGluZSk6IGFueSB7XG4gICAgY29uc3QgYXJncyA9IFt0aGlzLmV2YWx1YXRlKGV4cHIubGVmdCldO1xuICAgIGNvbnN0IHJpZ2h0ID0gZXhwci5yaWdodDtcbiAgICByZXR1cm4gdW53cmFwKHJpZ2h0IGluc3RhbmNlb2YgRXhwci5DYWxsXG4gICAgICA/IHRoaXMuaW52b2tlKHJpZ2h0LmNhbGxlZSwgcmlnaHQuYXJncywgcmlnaHQub3B0aW9uYWwsIGFyZ3MpXG4gICAgICA6IHRoaXMuaW52b2tlKHJpZ2h0LCBbXSwgZmFsc2UsIGFyZ3MpKTtcbiAgfVxuXG4gIHB1YmxpYyB2aXNpdEFycm93RnVuY3Rpb25FeHByKGV4cHI6IEV4cHIuQXJyb3dGdW5jdGlvbik6IGFueSB7XG4gICAgY29uc3QgY2FwdHVyZWRTY29wZSA9IHRoaXMuc2NvcGU7XG4gICAgcmV0dXJuICguLi5hcmdzOiBhbnlbXSkgPT4ge1xuICAgICAgY29uc3QgcHJldiA9IHRoaXMuc2NvcGU7XG4gICAgICBjb25zdCBsb2NhbHMgPSBPYmplY3QuY3JlYXRlKG51bGwpO1xuICAgICAgZm9yIChsZXQgaSA9IDA7IGkgPCBleHByLnBhcmFtcy5sZW5ndGg7IGkrKykge1xuICAgICAgICBsb2NhbHNbZXhwci5wYXJhbXNbaV0ubGV4ZW1lXSA9IGFyZ3NbaV07XG4gICAgICB9XG4gICAgICB0aGlzLnNjb3BlID0gbmV3IENhbGxiYWNrU2NvcGUoY2FwdHVyZWRTY29wZSwgbG9jYWxzKTtcbiAgICAgIHRyeSB7XG4gICAgICAgIHJldHVybiB0aGlzLmV2YWx1YXRlKGV4cHIuYm9keSk7XG4gICAgICB9IGZpbmFsbHkge1xuICAgICAgICB0aGlzLnNjb3BlID0gcHJldjtcbiAgICAgIH1cbiAgICB9O1xuICB9XG5cbiAgcHVibGljIGVycm9yKGNvZGU6IEtFcnJvckNvZGVUeXBlLCBhcmdzOiBhbnkgPSB7fSwgbGluZT86IG51bWJlciwgY29sPzogbnVtYmVyKTogdm9pZCB7XG4gICAgdGhyb3cgbmV3IEthc3BlckVycm9yKGNvZGUsIGFyZ3MsIHsgbGluZTogbGluZSwgY29sOiBjb2wgfSk7XG4gIH1cblxuICBwdWJsaWMgdmlzaXRWYXJpYWJsZUV4cHIoZXhwcjogRXhwci5WYXJpYWJsZSk6IGFueSB7XG4gICAgcmV0dXJuIHRoaXMuc2NvcGUuZ2V0KGV4cHIubmFtZS5sZXhlbWUpO1xuICB9XG5cbiAgcHVibGljIHZpc2l0QXNzaWduRXhwcihleHByOiBFeHByLkFzc2lnbik6IGFueSB7XG4gICAgY29uc3QgdmFsdWUgPSB0aGlzLmV2YWx1YXRlKGV4cHIudmFsdWUpO1xuICAgIHRoaXMuc2NvcGUuc2V0KGV4cHIubmFtZS5sZXhlbWUsIHZhbHVlKTtcbiAgICByZXR1cm4gdmFsdWU7XG4gIH1cblxuICBwdWJsaWMgdmlzaXRLZXlFeHByKGV4cHI6IEV4cHIuS2V5KTogYW55IHtcbiAgICByZXR1cm4gZXhwci5uYW1lLmxpdGVyYWw7XG4gIH1cblxuICBwdWJsaWMgdmlzaXRHZXRFeHByKGV4cHI6IEV4cHIuR2V0KTogYW55IHtcbiAgICByZXR1cm4gdW53cmFwKHRoaXMubWVtYmVyKGV4cHIpKTtcbiAgfVxuXG4gIHB1YmxpYyB2aXNpdFNldEV4cHIoZXhwcjogRXhwci5TZXQpOiBhbnkge1xuICAgIGNvbnN0IGVudGl0eSA9IHRoaXMuZXZhbHVhdGUoZXhwci5lbnRpdHkpO1xuICAgIGNvbnN0IGtleSA9IHRoaXMuZXZhbHVhdGUoZXhwci5rZXkpO1xuICAgIGNvbnN0IHJocyA9IGV4cHIudmFsdWU7XG4gICAgLy8gQ29tcG91bmQgYXNzaWdubWVudHMgc2hhcmUgdGhlIHNhbWUgdGFyZ2V0IG5vZGVzIHdpdGggdGhlIGJpbmFyeVxuICAgIC8vIGV4cHJlc3Npb24uIEFuIGluZGVwZW5kZW50IFJIUyBtdXN0IHN0aWxsIGV2YWx1YXRlIGl0cyBvd24gb3BlcmFuZHMuXG4gICAgaWYgKHJocyBpbnN0YW5jZW9mIEV4cHIuQmluYXJ5ICYmIHJocy5sZWZ0IGluc3RhbmNlb2YgRXhwci5HZXQgJiZcbiAgICAgICAgcmhzLmxlZnQuZW50aXR5ID09PSBleHByLmVudGl0eSAmJiByaHMubGVmdC5rZXkgPT09IGV4cHIua2V5KSB7XG4gICAgICBjb25zdCBsZWZ0ID0gZW50aXR5W2tleV07XG4gICAgICBpZiAodGhpcy5yZWNvcmRSZXN1bHRzKSByaHMubGVmdC5yZXN1bHQgPSBsZWZ0O1xuICAgICAgY29uc3QgdmFsdWUgPSB0aGlzLmJpbmFyeShyaHMsIGxlZnQpO1xuICAgICAgaWYgKHRoaXMucmVjb3JkUmVzdWx0cykgcmhzLnJlc3VsdCA9IHZhbHVlO1xuICAgICAgcmV0dXJuIGVudGl0eVtrZXldID0gdmFsdWU7XG4gICAgfVxuICAgIHJldHVybiBlbnRpdHlba2V5XSA9IHRoaXMuZXZhbHVhdGUocmhzKTtcbiAgfVxuXG4gIHByaXZhdGUgdXBkYXRlKHRhcmdldDogRXhwci5FeHByLCBpbmNyZW1lbnQ6IG51bWJlciwgcHJlZml4OiBib29sZWFuKSB7XG4gICAgbGV0IHJlY2VpdmVyOiBhbnksIGtleTogUHJvcGVydHlLZXksIHZhbHVlOiBhbnk7XG4gICAgaWYgKHRhcmdldCBpbnN0YW5jZW9mIEV4cHIuVmFyaWFibGUpIHtcbiAgICAgIHZhbHVlID0gdGhpcy5ldmFsdWF0ZSh0YXJnZXQpO1xuICAgIH0gZWxzZSBpZiAodGFyZ2V0IGluc3RhbmNlb2YgRXhwci5HZXQpIHtcbiAgICAgIHJlY2VpdmVyID0gdGhpcy5ldmFsdWF0ZSh0YXJnZXQuZW50aXR5KTtcbiAgICAgIGtleSA9IHRoaXMuZXZhbHVhdGUodGFyZ2V0LmtleSk7XG4gICAgICB2YWx1ZSA9IHJlY2VpdmVyW2tleV07XG4gICAgICBpZiAodGhpcy5yZWNvcmRSZXN1bHRzKSB0YXJnZXQucmVzdWx0ID0gdmFsdWU7XG4gICAgfSBlbHNlIGlmIChwcmVmaXgpIHtcbiAgICAgIHJldHVybiB0aGlzLmVycm9yKEtFcnJvckNvZGUuSU5WQUxJRF9QUkVGSVhfUlZBTFVFLCB7IHJpZ2h0OiB0YXJnZXQgfSwgdGFyZ2V0LmxpbmUpO1xuICAgIH0gZWxzZSB7XG4gICAgICByZXR1cm4gdGhpcy5lcnJvcihLRXJyb3JDb2RlLklOVkFMSURfUE9TVEZJWF9MVkFMVUUsIHsgZW50aXR5OiB0YXJnZXQgfSwgdGFyZ2V0LmxpbmUpO1xuICAgIH1cblxuICAgIGNvbnN0IHByZXZpb3VzID0gaW5jcmVtZW50ID09PSAxID8gdmFsdWUrKyA6IHZhbHVlLS07XG4gICAgaWYgKHRhcmdldCBpbnN0YW5jZW9mIEV4cHIuVmFyaWFibGUpIHRoaXMuc2NvcGUuc2V0KHRhcmdldC5uYW1lLmxleGVtZSwgdmFsdWUpO1xuICAgIGVsc2UgcmVjZWl2ZXJba2V5XSA9IHZhbHVlO1xuICAgIHJldHVybiBwcmVmaXggPyB2YWx1ZSA6IHByZXZpb3VzO1xuICB9XG5cbiAgcHVibGljIHZpc2l0UG9zdGZpeEV4cHIoZXhwcjogRXhwci5Qb3N0Zml4KTogYW55IHtcbiAgICByZXR1cm4gdGhpcy51cGRhdGUoZXhwci5lbnRpdHksIGV4cHIuaW5jcmVtZW50LCBmYWxzZSk7XG4gIH1cblxuICBwcml2YXRlIHZhbHVlcyhleHByZXNzaW9uczogRXhwci5FeHByW10sIHZhbHVlczogYW55W10gPSBbXSkge1xuICAgIGZvciAoY29uc3QgZXhwciBvZiBleHByZXNzaW9ucykge1xuICAgICAgaWYgKGV4cHIgaW5zdGFuY2VvZiBFeHByLlNwcmVhZCkgdmFsdWVzLnB1c2goLi4udGhpcy5ldmFsdWF0ZShleHByLnZhbHVlKSk7XG4gICAgICBlbHNlIHZhbHVlcy5wdXNoKHRoaXMuZXZhbHVhdGUoZXhwcikpO1xuICAgIH1cbiAgICByZXR1cm4gdmFsdWVzO1xuICB9XG5cbiAgcHVibGljIHZpc2l0TGlzdEV4cHIoZXhwcjogRXhwci5MaXN0KTogYW55IHtcbiAgICByZXR1cm4gdGhpcy52YWx1ZXMoZXhwci52YWx1ZSk7XG4gIH1cblxuICBwdWJsaWMgdmlzaXRTcHJlYWRFeHByKGV4cHI6IEV4cHIuU3ByZWFkKTogYW55IHtcbiAgICByZXR1cm4gdGhpcy5ldmFsdWF0ZShleHByLnZhbHVlKTtcbiAgfVxuXG4gIHByb3RlY3RlZCB0ZW1wbGF0ZVBhcnNlKHNvdXJjZTogc3RyaW5nLCBlYWNoID0gZmFsc2UpIHtcbiAgICBjb25zdCB0b2tlbnMgPSB0aGlzLnNjYW5uZXIuc2Nhbihzb3VyY2UpO1xuICAgIHJldHVybiBlYWNoID8gW3RoaXMucGFyc2VyLmZvcmVhY2godG9rZW5zLCBzb3VyY2UpXSA6IHRoaXMucGFyc2VyLnBhcnNlKHRva2Vucywgc291cmNlKTtcbiAgfVxuXG4gIHByb3RlY3RlZCBzdGF0aWMgaW50ZXJwb2xhdGUodGV4dDogc3RyaW5nLCByZXNvbHZlOiAoc291cmNlOiBzdHJpbmcsIG9mZnNldDogbnVtYmVyKSA9PiBzdHJpbmcsIGxpdGVyYWwgPSBmYWxzZSkge1xuICAgIC8vIEluIGAke3tuYW1lfX1gIHRoZSBkb2xsYXIgaXMgYSBjdXJyZW5jeSBwcmVmaXggb24gYSBsZWdhY3kgcGxhY2Vob2xkZXIuXG4gICAgY29uc3Qgb3BlbiA9IGxpdGVyYWwgPyAvXFx7XFx7fFxcJFxceyg/IVxceykvZyA6IC9cXHtcXHsvZztcbiAgICBsZXQgcmVzdWx0ID0gXCJcIiwgY3Vyc29yID0gMDtcbiAgICB3aGlsZSAob3Blbi50ZXN0KHRleHQpKSB7XG4gICAgICBjb25zdCBzdGFydCA9IG9wZW4ubGFzdEluZGV4O1xuICAgICAgY29uc3QgZW5kID0gaW50ZXJwb2xhdGlvbkVuZCh0ZXh0LCBzdGFydCk7XG4gICAgICBpZiAoZW5kID09PSBzdGFydCkgY29udGludWU7XG4gICAgICByZXN1bHQgKz0gdGV4dC5zbGljZShjdXJzb3IsIHN0YXJ0IC0gMikgKyByZXNvbHZlKHRleHQuc2xpY2Uoc3RhcnQsIGVuZCksIHN0YXJ0KTtcbiAgICAgIGN1cnNvciA9IG9wZW4ubGFzdEluZGV4ID0gZW5kICsgKHRleHRbc3RhcnQgLSAyXSA9PT0gXCIkXCIgPyAxIDogMik7XG4gICAgfVxuICAgIHJldHVybiByZXN1bHQgKyB0ZXh0LnNsaWNlKGN1cnNvcik7XG4gIH1cblxuICBwcm90ZWN0ZWQgaW50ZXJwb2xhdGVUZW1wbGF0ZSh0ZXh0OiBzdHJpbmcsIGxpdGVyYWwgPSBmYWxzZSk6IHN0cmluZyB7XG4gICAgcmV0dXJuIEludGVycHJldGVyLmludGVycG9sYXRlKHRleHQsIHNvdXJjZSA9PiB7XG4gICAgICBsZXQgcmVzdWx0ID0gXCJcIjtcbiAgICAgIGZvciAoY29uc3QgZXhwcmVzc2lvbiBvZiB0aGlzLnRlbXBsYXRlUGFyc2Uoc291cmNlKSkgcmVzdWx0ICs9IFN0cmluZyh0aGlzLmV2YWx1YXRlKGV4cHJlc3Npb24pKTtcbiAgICAgIHJldHVybiByZXN1bHQ7XG4gICAgfSwgbGl0ZXJhbCk7XG4gIH1cblxuICBwdWJsaWMgdmlzaXRUZW1wbGF0ZUV4cHIoZXhwcjogRXhwci5UZW1wbGF0ZSk6IGFueSB7XG4gICAgcmV0dXJuIHRoaXMuaW50ZXJwb2xhdGVUZW1wbGF0ZShleHByLnZhbHVlLCB0cnVlKTtcbiAgfVxuXG4gIHB1YmxpYyB2aXNpdEJpbmFyeUV4cHIoZXhwcjogRXhwci5CaW5hcnkpOiBhbnkge1xuICAgIHJldHVybiB0aGlzLmJpbmFyeShleHByLCB0aGlzLmV2YWx1YXRlKGV4cHIubGVmdCkpO1xuICB9XG5cbiAgcHJpdmF0ZSBiaW5hcnkoZXhwcjogRXhwci5CaW5hcnksIGxlZnQ6IGFueSkge1xuICAgIGNvbnN0IHJpZ2h0ID0gdGhpcy5ldmFsdWF0ZShleHByLnJpZ2h0KTtcblxuICAgIHN3aXRjaCAoZXhwci5vcGVyYXRvci50eXBlKSB7XG4gICAgICBjYXNlIFRva2VuVHlwZS5NaW51czpcbiAgICAgIGNhc2UgVG9rZW5UeXBlLk1pbnVzRXF1YWw6XG4gICAgICAgIHJldHVybiBsZWZ0IC0gcmlnaHQ7XG4gICAgICBjYXNlIFRva2VuVHlwZS5TbGFzaDpcbiAgICAgIGNhc2UgVG9rZW5UeXBlLlNsYXNoRXF1YWw6XG4gICAgICAgIHJldHVybiBsZWZ0IC8gcmlnaHQ7XG4gICAgICBjYXNlIFRva2VuVHlwZS5TdGFyOlxuICAgICAgY2FzZSBUb2tlblR5cGUuU3RhckVxdWFsOlxuICAgICAgICByZXR1cm4gbGVmdCAqIHJpZ2h0O1xuICAgICAgY2FzZSBUb2tlblR5cGUuUGVyY2VudDpcbiAgICAgIGNhc2UgVG9rZW5UeXBlLlBlcmNlbnRFcXVhbDpcbiAgICAgICAgcmV0dXJuIGxlZnQgJSByaWdodDtcbiAgICAgIGNhc2UgVG9rZW5UeXBlLlBsdXM6XG4gICAgICBjYXNlIFRva2VuVHlwZS5QbHVzRXF1YWw6XG4gICAgICAgIHJldHVybiBsZWZ0ICsgcmlnaHQ7XG4gICAgICBjYXNlIFRva2VuVHlwZS5QaXBlOlxuICAgICAgICByZXR1cm4gbGVmdCB8IHJpZ2h0O1xuICAgICAgY2FzZSBUb2tlblR5cGUuQ2FyZXQ6XG4gICAgICAgIHJldHVybiBsZWZ0IF4gcmlnaHQ7XG4gICAgICBjYXNlIFRva2VuVHlwZS5HcmVhdGVyOlxuICAgICAgICByZXR1cm4gbGVmdCA+IHJpZ2h0O1xuICAgICAgY2FzZSBUb2tlblR5cGUuR3JlYXRlckVxdWFsOlxuICAgICAgICByZXR1cm4gbGVmdCA+PSByaWdodDtcbiAgICAgIGNhc2UgVG9rZW5UeXBlLkxlc3M6XG4gICAgICAgIHJldHVybiBsZWZ0IDwgcmlnaHQ7XG4gICAgICBjYXNlIFRva2VuVHlwZS5MZXNzRXF1YWw6XG4gICAgICAgIHJldHVybiBsZWZ0IDw9IHJpZ2h0O1xuICAgICAgY2FzZSBUb2tlblR5cGUuRXF1YWxFcXVhbDpcbiAgICAgIGNhc2UgVG9rZW5UeXBlLkVxdWFsRXF1YWxFcXVhbDpcbiAgICAgICAgcmV0dXJuIGxlZnQgPT09IHJpZ2h0O1xuICAgICAgY2FzZSBUb2tlblR5cGUuQmFuZ0VxdWFsOlxuICAgICAgY2FzZSBUb2tlblR5cGUuQmFuZ0VxdWFsRXF1YWw6XG4gICAgICAgIHJldHVybiBsZWZ0ICE9PSByaWdodDtcbiAgICAgIGNhc2UgVG9rZW5UeXBlLkluc3RhbmNlb2Y6XG4gICAgICAgIHJldHVybiBsZWZ0IGluc3RhbmNlb2YgcmlnaHQ7XG4gICAgICBjYXNlIFRva2VuVHlwZS5JbjpcbiAgICAgICAgcmV0dXJuIGxlZnQgaW4gcmlnaHQ7XG4gICAgICBjYXNlIFRva2VuVHlwZS5MZWZ0U2hpZnQ6XG4gICAgICAgIHJldHVybiBsZWZ0IDw8IHJpZ2h0O1xuICAgICAgY2FzZSBUb2tlblR5cGUuUmlnaHRTaGlmdDpcbiAgICAgICAgcmV0dXJuIGxlZnQgPj4gcmlnaHQ7XG4gICAgICBkZWZhdWx0OlxuICAgICAgICB0aGlzLmVycm9yKEtFcnJvckNvZGUuVU5LTk9XTl9CSU5BUllfT1BFUkFUT1IsIHsgb3BlcmF0b3I6IGV4cHIub3BlcmF0b3IgfSwgZXhwci5saW5lKTtcbiAgICAgICAgcmV0dXJuIG51bGw7IC8vIHVucmVhY2hhYmxlXG4gICAgfVxuICB9XG5cbiAgcHVibGljIHZpc2l0TG9naWNhbEV4cHIoZXhwcjogRXhwci5Mb2dpY2FsKTogYW55IHtcbiAgICBjb25zdCBsZWZ0ID0gdGhpcy5ldmFsdWF0ZShleHByLmxlZnQpO1xuXG4gICAgcmV0dXJuIGV4cHIub3BlcmF0b3IudHlwZSA9PT0gVG9rZW5UeXBlLk9yXG4gICAgICA/IGxlZnQgfHwgdGhpcy5ldmFsdWF0ZShleHByLnJpZ2h0KVxuICAgICAgOiBsZWZ0ICYmIHRoaXMuZXZhbHVhdGUoZXhwci5yaWdodCk7XG4gIH1cblxuICBwdWJsaWMgdmlzaXRUZXJuYXJ5RXhwcihleHByOiBFeHByLlRlcm5hcnkpOiBhbnkge1xuICAgIHJldHVybiB0aGlzLmV2YWx1YXRlKGV4cHIuY29uZGl0aW9uKVxuICAgICAgPyB0aGlzLmV2YWx1YXRlKGV4cHIudGhlbkV4cHIpXG4gICAgICA6IHRoaXMuZXZhbHVhdGUoZXhwci5lbHNlRXhwcik7XG4gIH1cblxuICBwdWJsaWMgdmlzaXROdWxsQ29hbGVzY2luZ0V4cHIoZXhwcjogRXhwci5OdWxsQ29hbGVzY2luZyk6IGFueSB7XG4gICAgY29uc3QgbGVmdCA9IHRoaXMuZXZhbHVhdGUoZXhwci5sZWZ0KTtcbiAgICBpZiAobGVmdCA9PSBudWxsKSB7XG4gICAgICByZXR1cm4gdGhpcy5ldmFsdWF0ZShleHByLnJpZ2h0KTtcbiAgICB9XG4gICAgcmV0dXJuIGxlZnQ7XG4gIH1cblxuICBwdWJsaWMgdmlzaXRHcm91cGluZ0V4cHIoZXhwcjogRXhwci5Hcm91cGluZyk6IGFueSB7XG4gICAgcmV0dXJuIHRoaXMuZXZhbHVhdGUoZXhwci5leHByZXNzaW9uKTtcbiAgfVxuXG4gIHB1YmxpYyB2aXNpdExpdGVyYWxFeHByKGV4cHI6IEV4cHIuTGl0ZXJhbCk6IGFueSB7XG4gICAgcmV0dXJuIGV4cHIudmFsdWU7XG4gIH1cblxuICBwdWJsaWMgdmlzaXRVbmFyeUV4cHIoZXhwcjogRXhwci5VbmFyeSk6IGFueSB7XG4gICAgc3dpdGNoIChleHByLm9wZXJhdG9yLnR5cGUpIHtcbiAgICAgIGNhc2UgVG9rZW5UeXBlLk1pbnVzOlxuICAgICAgICByZXR1cm4gLXRoaXMuZXZhbHVhdGUoZXhwci5yaWdodCk7XG4gICAgICBjYXNlIFRva2VuVHlwZS5CYW5nOlxuICAgICAgICByZXR1cm4gIXRoaXMuZXZhbHVhdGUoZXhwci5yaWdodCk7XG4gICAgICBjYXNlIFRva2VuVHlwZS5UaWxkZTpcbiAgICAgICAgcmV0dXJuIH50aGlzLmV2YWx1YXRlKGV4cHIucmlnaHQpO1xuICAgICAgY2FzZSBUb2tlblR5cGUuUGx1c1BsdXM6XG4gICAgICBjYXNlIFRva2VuVHlwZS5NaW51c01pbnVzOlxuICAgICAgICByZXR1cm4gdGhpcy51cGRhdGUoZXhwci5yaWdodCwgZXhwci5vcGVyYXRvci50eXBlID09PSBUb2tlblR5cGUuUGx1c1BsdXMgPyAxIDogLTEsIHRydWUpO1xuICAgICAgZGVmYXVsdDpcbiAgICAgICAgdGhpcy5lcnJvcihLRXJyb3JDb2RlLlVOS05PV05fVU5BUllfT1BFUkFUT1IsIHsgb3BlcmF0b3I6IGV4cHIub3BlcmF0b3IgfSwgZXhwci5saW5lKTtcbiAgICAgICAgcmV0dXJuIG51bGw7IC8vIHNob3VsZCBiZSB1bnJlYWNoYWJsZVxuICAgIH1cbiAgfVxuXG4gIHB1YmxpYyB2aXNpdENhbGxFeHByKGV4cHI6IEV4cHIuQ2FsbCk6IGFueSB7XG4gICAgcmV0dXJuIHVud3JhcCh0aGlzLmludm9rZShleHByLmNhbGxlZSwgZXhwci5hcmdzLCBleHByLm9wdGlvbmFsKSk7XG4gIH1cblxuICBwdWJsaWMgdmlzaXROZXdFeHByKGV4cHI6IEV4cHIuTmV3KTogYW55IHtcbiAgICBjb25zdCBjbGF6eiA9IHRoaXMuZXZhbHVhdGUoZXhwci5jbGF6eik7XG5cbiAgICBpZiAodHlwZW9mIGNsYXp6ICE9PSBcImZ1bmN0aW9uXCIpIHtcbiAgICAgIHRoaXMuZXJyb3IoXG4gICAgICAgIEtFcnJvckNvZGUuTk9UX0FfQ0xBU1MsXG4gICAgICAgIHsgY2xheno6IGNsYXp6IH0sXG4gICAgICAgIGV4cHIubGluZVxuICAgICAgKTtcbiAgICB9XG5cbiAgICByZXR1cm4gbmV3IGNsYXp6KC4uLnRoaXMudmFsdWVzKGV4cHIuYXJncykpO1xuICB9XG5cbiAgcHVibGljIHZpc2l0RGljdGlvbmFyeUV4cHIoZXhwcjogRXhwci5EaWN0aW9uYXJ5KTogYW55IHtcbiAgICBjb25zdCBkaWN0OiBhbnkgPSB7fTtcbiAgICBmb3IgKGNvbnN0IHByb3BlcnR5IG9mIGV4cHIucHJvcGVydGllcykge1xuICAgICAgaWYgKHByb3BlcnR5IGluc3RhbmNlb2YgRXhwci5TcHJlYWQpIHtcbiAgICAgICAgT2JqZWN0LmFzc2lnbihkaWN0LCB0aGlzLmV2YWx1YXRlKChwcm9wZXJ0eSBhcyBFeHByLlNwcmVhZCkudmFsdWUpKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIGNvbnN0IGtleSA9IHRoaXMuZXZhbHVhdGUoKHByb3BlcnR5IGFzIEV4cHIuU2V0KS5rZXkpO1xuICAgICAgICBjb25zdCB2YWx1ZSA9IHRoaXMuZXZhbHVhdGUoKHByb3BlcnR5IGFzIEV4cHIuU2V0KS52YWx1ZSk7XG4gICAgICAgIGRpY3Rba2V5XSA9IHZhbHVlO1xuICAgICAgfVxuICAgIH1cbiAgICByZXR1cm4gZGljdDtcbiAgfVxuXG4gIHB1YmxpYyB2aXNpdFR5cGVvZkV4cHIoZXhwcjogRXhwci5UeXBlb2YpOiBhbnkge1xuICAgIHJldHVybiB0eXBlb2YgdGhpcy5ldmFsdWF0ZShleHByLnZhbHVlKTtcbiAgfVxuXG4gIHB1YmxpYyB2aXNpdEVhY2hFeHByKGV4cHI6IEV4cHIuRWFjaCk6IGFueSB7XG4gICAgcmV0dXJuIFtcbiAgICAgIGV4cHIubmFtZS5sZXhlbWUsXG4gICAgICBleHByLmtleSA/IGV4cHIua2V5LmxleGVtZSA6IG51bGwsXG4gICAgICB0aGlzLmV2YWx1YXRlKGV4cHIuaXRlcmFibGUpLFxuICAgIF07XG4gIH1cblxuICB2aXNpdFZvaWRFeHByKGV4cHI6IEV4cHIuVm9pZCk6IGFueSB7XG4gICAgdGhpcy5ldmFsdWF0ZShleHByLnZhbHVlKTtcbiAgICByZXR1cm4gXCJcIjtcbiAgfVxuXG4gIHZpc2l0RGVidWdFeHByKGV4cHI6IEV4cHIuVm9pZCk6IGFueSB7XG4gICAgY29uc3QgcmVzdWx0ID0gdGhpcy5ldmFsdWF0ZShleHByLnZhbHVlKTtcbiAgICBjb25zb2xlLmxvZyhyZXN1bHQpO1xuICAgIHJldHVybiBcIlwiO1xuICB9XG59XG5cbi8vIFRoZSByZW5kZXJlciByZXVzZXMgc3ludGF4IHRyZWVzIGFjcm9zcyBzY29wZXMuIFN0YW5kYWxvbmUgaW50ZXJwcmV0ZXJzXG4vLyBjYW4gcmVjb3JkIHJlc3VsdHMgb24gdGhvc2UgdHJlZXMsIHNvIG9ubHkgY2FjaGUgaW4gdGhpcyBpbXBsZW1lbnRhdGlvbi5cbmV4cG9ydCBjbGFzcyBUZW1wbGF0ZUludGVycHJldGVyIGV4dGVuZHMgSW50ZXJwcmV0ZXIge1xuICBwcml2YXRlIGV4cHJlc3Npb25zID0gbmV3IE1hcDxzdHJpbmcsIEV4cHIuRXhwcltdPigpO1xuXG4gIGNvbnN0cnVjdG9yKCkgeyBzdXBlcihmYWxzZSk7IH1cblxuICBwcm90ZWN0ZWQgdGVtcGxhdGVQYXJzZShzb3VyY2U6IHN0cmluZywgZWFjaCA9IGZhbHNlKSB7XG4gICAgY29uc3Qga2V5ID0gKGVhY2ggPyBcImVhY2g6XCIgOiBcImV4cHI6XCIpICsgc291cmNlO1xuICAgIGNvbnN0IGNhY2hlZCA9IHRoaXMuZXhwcmVzc2lvbnMuZ2V0KGtleSk7XG4gICAgaWYgKGNhY2hlZCkgcmV0dXJuIGNhY2hlZDtcbiAgICBjb25zdCBleHByZXNzaW9ucyA9IHN1cGVyLnRlbXBsYXRlUGFyc2Uoc291cmNlLCBlYWNoKTtcbiAgICBpZiAodGhpcy5leHByZXNzaW9ucy5zaXplID49IDUxMikgdGhpcy5leHByZXNzaW9ucy5kZWxldGUodGhpcy5leHByZXNzaW9ucy5rZXlzKCkubmV4dCgpLnZhbHVlISk7XG4gICAgdGhpcy5leHByZXNzaW9ucy5zZXQoa2V5LCBleHByZXNzaW9ucyk7XG4gICAgcmV0dXJuIGV4cHJlc3Npb25zO1xuICB9XG5cbiAgcHVibGljIGV4ZWN1dGUoc291cmNlOiBzdHJpbmcsIHNjb3BlID0gdGhpcy5zY29wZSwgZWFjaCA9IGZhbHNlLCBvYnNlcnZlPzogKHZhbHVlOiB1bmtub3duKSA9PiB2b2lkKSB7XG4gICAgY29uc3QgcHJldmlvdXMgPSB0aGlzLnNjb3BlO1xuICAgIHRoaXMuc2NvcGUgPSBzY29wZTtcbiAgICB0cnkge1xuICAgICAgbGV0IHJlc3VsdDtcbiAgICAgIGZvciAoY29uc3QgZXhwcmVzc2lvbiBvZiB0aGlzLnRlbXBsYXRlUGFyc2Uoc291cmNlLCBlYWNoKSkge1xuICAgICAgICByZXN1bHQgPSB0aGlzLmV2YWx1YXRlKGV4cHJlc3Npb24pO1xuICAgICAgICAvLyBBIGxhdGVyIHN0YXRlbWVudCBjYW4gdGhyb3cgYmVmb3JlIHRoZSBldmVudCBoYW5kbGVyIHJldHVybnMuXG4gICAgICAgIG9ic2VydmU/LihyZXN1bHQpO1xuICAgICAgfVxuICAgICAgcmV0dXJuIHJlc3VsdDtcbiAgICB9IGZpbmFsbHkge1xuICAgICAgdGhpcy5zY29wZSA9IHByZXZpb3VzO1xuICAgIH1cbiAgfVxuXG4gIHB1YmxpYyByZW5kZXIodGV4dDogc3RyaW5nKSB7XG4gICAgcmV0dXJuIHRoaXMuaW50ZXJwb2xhdGVUZW1wbGF0ZSh0ZXh0KTtcbiAgfVxufVxuIiwiZXhwb3J0IGFic3RyYWN0IGNsYXNzIEtOb2RlPFBhcmVudCA9IE5vZGU+IHtcbiAgICBwdWJsaWMgbGluZTogbnVtYmVyO1xuICAgIHB1YmxpYyB0eXBlOiBzdHJpbmc7XG4gICAgcHVibGljIGFic3RyYWN0IGFjY2VwdDxSPih2aXNpdG9yOiBLTm9kZVZpc2l0b3I8UiwgUGFyZW50PiwgcGFyZW50PzogUGFyZW50KTogUjtcbn1cblxuZXhwb3J0IGludGVyZmFjZSBLTm9kZVZpc2l0b3I8UiwgUGFyZW50ID0gTm9kZT4ge1xuICAgIHZpc2l0RWxlbWVudEtOb2RlKGtub2RlOiBFbGVtZW50PFBhcmVudD4sIHBhcmVudD86IFBhcmVudCk6IFI7XG4gICAgdmlzaXRBdHRyaWJ1dGVLTm9kZShrbm9kZTogQXR0cmlidXRlPFBhcmVudD4sIHBhcmVudD86IFBhcmVudCk6IFI7XG4gICAgdmlzaXRUZXh0S05vZGUoa25vZGU6IFRleHQ8UGFyZW50PiwgcGFyZW50PzogUGFyZW50KTogUjtcbiAgICB2aXNpdENvbW1lbnRLTm9kZShrbm9kZTogQ29tbWVudDxQYXJlbnQ+LCBwYXJlbnQ/OiBQYXJlbnQpOiBSO1xuICAgIHZpc2l0RG9jdHlwZUtOb2RlKGtub2RlOiBEb2N0eXBlPFBhcmVudD4sIHBhcmVudD86IFBhcmVudCk6IFI7XG59XG5cbmV4cG9ydCBjbGFzcyBFbGVtZW50PFBhcmVudCA9IE5vZGU+IGV4dGVuZHMgS05vZGU8UGFyZW50PiB7XG4gICAgcHVibGljIG5hbWU6IHN0cmluZztcbiAgICBwdWJsaWMgYXR0cmlidXRlczogS05vZGVbXTtcbiAgICBwdWJsaWMgY2hpbGRyZW46IEtOb2RlW107XG4gICAgcHVibGljIHNlbGY6IGJvb2xlYW47XG5cbiAgICBjb25zdHJ1Y3RvcihuYW1lOiBzdHJpbmcsIGF0dHJpYnV0ZXM6IEtOb2RlW10sIGNoaWxkcmVuOiBLTm9kZVtdLCBzZWxmOiBib29sZWFuLCBsaW5lOiBudW1iZXIgPSAwKSB7XG4gICAgICAgIHN1cGVyKCk7XG4gICAgICAgIHRoaXMudHlwZSA9ICdlbGVtZW50JztcbiAgICAgICAgdGhpcy5uYW1lID0gbmFtZTtcbiAgICAgICAgdGhpcy5hdHRyaWJ1dGVzID0gYXR0cmlidXRlcztcbiAgICAgICAgdGhpcy5jaGlsZHJlbiA9IGNoaWxkcmVuO1xuICAgICAgICB0aGlzLnNlbGYgPSBzZWxmO1xuICAgICAgICB0aGlzLmxpbmUgPSBsaW5lO1xuICAgIH1cblxuICAgIHB1YmxpYyBhY2NlcHQ8Uj4odmlzaXRvcjogS05vZGVWaXNpdG9yPFIsIFBhcmVudD4sIHBhcmVudD86IFBhcmVudCk6IFIge1xuICAgICAgICByZXR1cm4gdmlzaXRvci52aXNpdEVsZW1lbnRLTm9kZSh0aGlzLCBwYXJlbnQpO1xuICAgIH1cblxuICAgIHB1YmxpYyB0b1N0cmluZygpOiBzdHJpbmcge1xuICAgICAgICByZXR1cm4gJ0tOb2RlLkVsZW1lbnQnO1xuICAgIH1cbn1cblxuZXhwb3J0IGNsYXNzIEF0dHJpYnV0ZTxQYXJlbnQgPSBOb2RlPiBleHRlbmRzIEtOb2RlPFBhcmVudD4ge1xuICAgIHB1YmxpYyBuYW1lOiBzdHJpbmc7XG4gICAgcHVibGljIHZhbHVlOiBzdHJpbmc7XG5cbiAgICBjb25zdHJ1Y3RvcihuYW1lOiBzdHJpbmcsIHZhbHVlOiBzdHJpbmcsIGxpbmU6IG51bWJlciA9IDApIHtcbiAgICAgICAgc3VwZXIoKTtcbiAgICAgICAgdGhpcy50eXBlID0gJ2F0dHJpYnV0ZSc7XG4gICAgICAgIHRoaXMubmFtZSA9IG5hbWU7XG4gICAgICAgIHRoaXMudmFsdWUgPSB2YWx1ZTtcbiAgICAgICAgdGhpcy5saW5lID0gbGluZTtcbiAgICB9XG5cbiAgICBwdWJsaWMgYWNjZXB0PFI+KHZpc2l0b3I6IEtOb2RlVmlzaXRvcjxSLCBQYXJlbnQ+LCBwYXJlbnQ/OiBQYXJlbnQpOiBSIHtcbiAgICAgICAgcmV0dXJuIHZpc2l0b3IudmlzaXRBdHRyaWJ1dGVLTm9kZSh0aGlzLCBwYXJlbnQpO1xuICAgIH1cblxuICAgIHB1YmxpYyB0b1N0cmluZygpOiBzdHJpbmcge1xuICAgICAgICByZXR1cm4gJ0tOb2RlLkF0dHJpYnV0ZSc7XG4gICAgfVxufVxuXG5leHBvcnQgY2xhc3MgVGV4dDxQYXJlbnQgPSBOb2RlPiBleHRlbmRzIEtOb2RlPFBhcmVudD4ge1xuICAgIHB1YmxpYyB2YWx1ZTogc3RyaW5nO1xuXG4gICAgY29uc3RydWN0b3IodmFsdWU6IHN0cmluZywgbGluZTogbnVtYmVyID0gMCkge1xuICAgICAgICBzdXBlcigpO1xuICAgICAgICB0aGlzLnR5cGUgPSAndGV4dCc7XG4gICAgICAgIHRoaXMudmFsdWUgPSB2YWx1ZTtcbiAgICAgICAgdGhpcy5saW5lID0gbGluZTtcbiAgICB9XG5cbiAgICBwdWJsaWMgYWNjZXB0PFI+KHZpc2l0b3I6IEtOb2RlVmlzaXRvcjxSLCBQYXJlbnQ+LCBwYXJlbnQ/OiBQYXJlbnQpOiBSIHtcbiAgICAgICAgcmV0dXJuIHZpc2l0b3IudmlzaXRUZXh0S05vZGUodGhpcywgcGFyZW50KTtcbiAgICB9XG5cbiAgICBwdWJsaWMgdG9TdHJpbmcoKTogc3RyaW5nIHtcbiAgICAgICAgcmV0dXJuICdLTm9kZS5UZXh0JztcbiAgICB9XG59XG5cbmV4cG9ydCBjbGFzcyBDb21tZW50PFBhcmVudCA9IE5vZGU+IGV4dGVuZHMgS05vZGU8UGFyZW50PiB7XG4gICAgcHVibGljIHZhbHVlOiBzdHJpbmc7XG5cbiAgICBjb25zdHJ1Y3Rvcih2YWx1ZTogc3RyaW5nLCBsaW5lOiBudW1iZXIgPSAwKSB7XG4gICAgICAgIHN1cGVyKCk7XG4gICAgICAgIHRoaXMudHlwZSA9ICdjb21tZW50JztcbiAgICAgICAgdGhpcy52YWx1ZSA9IHZhbHVlO1xuICAgICAgICB0aGlzLmxpbmUgPSBsaW5lO1xuICAgIH1cblxuICAgIHB1YmxpYyBhY2NlcHQ8Uj4odmlzaXRvcjogS05vZGVWaXNpdG9yPFIsIFBhcmVudD4sIHBhcmVudD86IFBhcmVudCk6IFIge1xuICAgICAgICByZXR1cm4gdmlzaXRvci52aXNpdENvbW1lbnRLTm9kZSh0aGlzLCBwYXJlbnQpO1xuICAgIH1cblxuICAgIHB1YmxpYyB0b1N0cmluZygpOiBzdHJpbmcge1xuICAgICAgICByZXR1cm4gJ0tOb2RlLkNvbW1lbnQnO1xuICAgIH1cbn1cblxuZXhwb3J0IGNsYXNzIERvY3R5cGU8UGFyZW50ID0gTm9kZT4gZXh0ZW5kcyBLTm9kZTxQYXJlbnQ+IHtcbiAgICBwdWJsaWMgdmFsdWU6IHN0cmluZztcblxuICAgIGNvbnN0cnVjdG9yKHZhbHVlOiBzdHJpbmcsIGxpbmU6IG51bWJlciA9IDApIHtcbiAgICAgICAgc3VwZXIoKTtcbiAgICAgICAgdGhpcy50eXBlID0gJ2RvY3R5cGUnO1xuICAgICAgICB0aGlzLnZhbHVlID0gdmFsdWU7XG4gICAgICAgIHRoaXMubGluZSA9IGxpbmU7XG4gICAgfVxuXG4gICAgcHVibGljIGFjY2VwdDxSPih2aXNpdG9yOiBLTm9kZVZpc2l0b3I8UiwgUGFyZW50PiwgcGFyZW50PzogUGFyZW50KTogUiB7XG4gICAgICAgIHJldHVybiB2aXNpdG9yLnZpc2l0RG9jdHlwZUtOb2RlKHRoaXMsIHBhcmVudCk7XG4gICAgfVxuXG4gICAgcHVibGljIHRvU3RyaW5nKCk6IHN0cmluZyB7XG4gICAgICAgIHJldHVybiAnS05vZGUuRG9jdHlwZSc7XG4gICAgfVxufVxuXG4iLCJpbXBvcnQgeyBpbnRlcnBvbGF0aW9uRW5kIH0gZnJvbSBcIi4vaW50ZXJwb2xhdGlvblwiO1xuaW1wb3J0ICogYXMgS0Vycm9yQ29kZSBmcm9tIFwiLi90eXBlcy9jb2Rlc1wiO1xuaW1wb3J0IHsgS2FzcGVyRXJyb3IsIEtFcnJvckNvZGVUeXBlIH0gZnJvbSBcIi4vdHlwZXMvZXJyb3JcIjtcbmltcG9ydCAqIGFzIE5vZGUgZnJvbSBcIi4vdHlwZXMvbm9kZXNcIjtcbmltcG9ydCB7IFNlbGZDbG9zaW5nVGFncywgV2hpdGVTcGFjZXMgfSBmcm9tIFwiLi90eXBlcy90b2tlblwiO1xuXG5leHBvcnQgY2xhc3MgVGVtcGxhdGVQYXJzZXIge1xuICBwdWJsaWMgY3VycmVudDogbnVtYmVyO1xuICBwdWJsaWMgbGluZTogbnVtYmVyO1xuICBwdWJsaWMgY29sOiBudW1iZXI7XG4gIHB1YmxpYyBzb3VyY2U6IHN0cmluZztcbiAgcHVibGljIG5vZGVzOiBOb2RlLktOb2RlW107XG5cbiAgcHVibGljIHBhcnNlKHNvdXJjZTogc3RyaW5nKTogTm9kZS5LTm9kZVtdIHtcbiAgICB0aGlzLmN1cnJlbnQgPSAwO1xuICAgIHRoaXMubGluZSA9IDE7XG4gICAgdGhpcy5jb2wgPSAxO1xuICAgIHRoaXMuc291cmNlID0gc291cmNlO1xuICAgIHRoaXMubm9kZXMgPSBbXTtcblxuICAgIHRoaXMuY2hpbGRyZW4odGhpcy5ub2Rlcyk7XG4gICAgdGhpcy5zb3VyY2UgPSBcIlwiO1xuICAgIHJldHVybiB0aGlzLm5vZGVzO1xuICB9XG5cbiAgcHJpdmF0ZSBtYXRjaCh0ZXh0OiBzdHJpbmcpOiBib29sZWFuIHtcbiAgICBpZiAoIXRoaXMuY2hlY2sodGV4dCkpIHJldHVybiBmYWxzZTtcbiAgICB0aGlzLmN1cnJlbnQgKz0gdGV4dC5sZW5ndGg7XG4gICAgdGhpcy5jb2wgKz0gdGV4dC5sZW5ndGg7XG4gICAgcmV0dXJuIHRydWU7XG4gIH1cblxuICBwcml2YXRlIGFkdmFuY2UoY2xvc2luZz86IHN0cmluZyB8IHN0cmluZ1tdKTogdm9pZCB7XG4gICAgaWYgKHRoaXMuZW9mKCkpIHtcbiAgICAgIHRoaXMuZXJyb3IoS0Vycm9yQ29kZS5VTkVYUEVDVEVEX0VPRiwgeyBlb2ZFcnJvcjogYEV4cGVjdGVkIGNsb3NpbmcgJHtjbG9zaW5nfWAgfSk7XG4gICAgfVxuICAgIGlmICh0aGlzLnNvdXJjZVt0aGlzLmN1cnJlbnRdID09PSBcIlxcblwiKSB7XG4gICAgICB0aGlzLmxpbmUgKz0gMTtcbiAgICAgIHRoaXMuY29sID0gMDtcbiAgICB9XG4gICAgdGhpcy5jdXJyZW50Kys7XG4gICAgdGhpcy5jb2wrKztcbiAgfVxuXG4gIHByaXZhdGUgY2hlY2sodGV4dDogc3RyaW5nKTogYm9vbGVhbiB7XG4gICAgcmV0dXJuIHRoaXMuc291cmNlLnN0YXJ0c1dpdGgodGV4dCwgdGhpcy5jdXJyZW50KTtcbiAgfVxuXG4gIHByaXZhdGUgZW9mKCk6IGJvb2xlYW4ge1xuICAgIHJldHVybiB0aGlzLmN1cnJlbnQgPj0gdGhpcy5zb3VyY2UubGVuZ3RoO1xuICB9XG5cbiAgcHJpdmF0ZSBlcnJvcihjb2RlOiBLRXJyb3JDb2RlVHlwZSwgYXJnczogYW55ID0ge30pOiBhbnkge1xuICAgIHRocm93IG5ldyBLYXNwZXJFcnJvcihjb2RlLCBhcmdzLCB0aGlzKTtcbiAgfVxuXG4gIHByaXZhdGUgY2hpbGRyZW4obm9kZXM6IE5vZGUuS05vZGVbXSwgbmFtZT86IHN0cmluZykge1xuICAgIHRoaXMud2hpdGVzcGFjZSgpO1xuICAgIHdoaWxlICghdGhpcy5lb2YoKSkge1xuICAgICAgaWYgKHRoaXMubWF0Y2goXCI8L1wiKSkge1xuICAgICAgICBpZiAoIW5hbWUpIHRoaXMuZXJyb3IoS0Vycm9yQ29kZS5VTkVYUEVDVEVEX0NMT1NJTkdfVEFHKTtcbiAgICAgICAgaWYgKHRoaXMubWF0Y2gobmFtZSkpIHtcbiAgICAgICAgICB0aGlzLndoaXRlc3BhY2UoKTtcbiAgICAgICAgICBpZiAodGhpcy5tYXRjaChcIj5cIikpIHJldHVybjtcbiAgICAgICAgfVxuICAgICAgICBicmVhaztcbiAgICAgIH1cbiAgICAgIGlmICh0aGlzLm1hdGNoKFwiPCEtLVwiKSkgdGhpcy51bnRpbChcIi0tPlwiKTtcbiAgICAgIGVsc2UgaWYgKHRoaXMubWF0Y2goXCI8IWRvY3R5cGVcIikgfHwgdGhpcy5tYXRjaChcIjwhRE9DVFlQRVwiKSkge1xuICAgICAgICBub2Rlcy5wdXNoKG5ldyBOb2RlLkRvY3R5cGUodGhpcy51bnRpbChcIj5cIikudHJpbSgpLCB0aGlzLmxpbmUpKTtcbiAgICAgIH0gZWxzZSBpZiAodGhpcy5tYXRjaChcIjxcIikpIG5vZGVzLnB1c2godGhpcy5lbGVtZW50KCkpO1xuICAgICAgZWxzZSB7XG4gICAgICAgIGNvbnN0IHRleHQgPSB0aGlzLnRleHQoKTtcbiAgICAgICAgaWYgKHRleHQpIG5vZGVzLnB1c2godGV4dCk7XG4gICAgICB9XG4gICAgICB0aGlzLndoaXRlc3BhY2UoKTtcbiAgICB9XG4gICAgaWYgKG5hbWUpIHRoaXMuZXJyb3IoS0Vycm9yQ29kZS5FWFBFQ1RFRF9DTE9TSU5HX1RBRywgeyBuYW1lOiBuYW1lIH0pO1xuICB9XG5cbiAgcHJpdmF0ZSBlbGVtZW50KCk6IE5vZGUuS05vZGUge1xuICAgIGNvbnN0IGxpbmUgPSB0aGlzLmxpbmU7XG4gICAgY29uc3QgbmFtZSA9IHRoaXMuaWRlbnRpZmllcihcIi9cIiwgXCI+XCIpO1xuICAgIGlmICghbmFtZSkge1xuICAgICAgdGhpcy5lcnJvcihLRXJyb3JDb2RlLkVYUEVDVEVEX1RBR19OQU1FKTtcbiAgICB9XG5cbiAgICBjb25zdCBhdHRyaWJ1dGVzID0gdGhpcy5hdHRyaWJ1dGVzKCk7XG5cbiAgICBjb25zdCBleHBsaWNpdCA9IHRoaXMubWF0Y2goXCIvPlwiKTtcbiAgICBjb25zdCBzZWxmID0gZXhwbGljaXQgfHwgU2VsZkNsb3NpbmdUYWdzLmluY2x1ZGVzKG5hbWUpO1xuICAgIGlmICghZXhwbGljaXQgJiYgIXRoaXMubWF0Y2goXCI+XCIpKSB7XG4gICAgICB0aGlzLmVycm9yKEtFcnJvckNvZGUuRVhQRUNURURfQ0xPU0lOR19CUkFDS0VUKTtcbiAgICB9XG4gICAgY29uc3QgY2hpbGRyZW46IE5vZGUuS05vZGVbXSA9IFtdO1xuICAgIGlmICghc2VsZikgdGhpcy5jaGlsZHJlbihjaGlsZHJlbiwgbmFtZSk7XG4gICAgcmV0dXJuIG5ldyBOb2RlLkVsZW1lbnQobmFtZSwgYXR0cmlidXRlcywgY2hpbGRyZW4sIHNlbGYsIGxpbmUpO1xuICB9XG5cbiAgcHJpdmF0ZSBhdHRyaWJ1dGVzKCk6IE5vZGUuQXR0cmlidXRlW10ge1xuICAgIGNvbnN0IGF0dHJpYnV0ZXM6IE5vZGUuQXR0cmlidXRlW10gPSBbXTtcbiAgICB3aGlsZSAoIXRoaXMuY2hlY2soXCI+XCIpICYmICF0aGlzLmNoZWNrKFwiLz5cIikgJiYgIXRoaXMuZW9mKCkpIHtcbiAgICAgIGNvbnN0IGxpbmUgPSB0aGlzLmxpbmU7XG4gICAgICBjb25zdCBuYW1lID0gdGhpcy5pZGVudGlmaWVyKFwiPVwiLCBcIj5cIiwgXCIvPlwiKTtcbiAgICAgIGlmICghbmFtZSkgdGhpcy5lcnJvcihLRXJyb3JDb2RlLkJMQU5LX0FUVFJJQlVURV9OQU1FKTtcbiAgICAgIGxldCB2YWx1ZSA9IFwiXCI7XG4gICAgICBpZiAodGhpcy5tYXRjaChcIj1cIikpIHtcbiAgICAgICAgdGhpcy53aGl0ZXNwYWNlKCk7XG4gICAgICAgIGNvbnN0IHF1b3RlID0gdGhpcy5zb3VyY2VbdGhpcy5jdXJyZW50XTtcbiAgICAgICAgaWYgKHRoaXMubWF0Y2goXCInXCIpIHx8IHRoaXMubWF0Y2goJ1wiJykpIHZhbHVlID0gdGhpcy51bnRpbChxdW90ZSk7XG4gICAgICAgIGVsc2UgdmFsdWUgPSB0aGlzLmlkZW50aWZpZXIoXCI+XCIsIFwiLz5cIik7XG4gICAgICAgIHRoaXMud2hpdGVzcGFjZSgpO1xuICAgICAgfVxuICAgICAgYXR0cmlidXRlcy5wdXNoKG5ldyBOb2RlLkF0dHJpYnV0ZShuYW1lLCB0aGlzLmRlY29kZUVudGl0aWVzKHZhbHVlKSwgbGluZSkpO1xuICAgIH1cbiAgICByZXR1cm4gYXR0cmlidXRlcztcbiAgfVxuXG4gIHByaXZhdGUgdGV4dCgpOiBOb2RlLktOb2RlIHtcbiAgICBjb25zdCBzdGFydCA9IHRoaXMuY3VycmVudDtcbiAgICBjb25zdCBsaW5lID0gdGhpcy5saW5lO1xuICAgIHdoaWxlICghdGhpcy5lb2YoKSAmJiAhdGhpcy5jaGVjayhcIjxcIikpIHtcbiAgICAgIGlmICh0aGlzLm1hdGNoKFwie3tcIikpIHtcbiAgICAgICAgY29uc3QgZW5kID0gaW50ZXJwb2xhdGlvbkVuZCh0aGlzLnNvdXJjZSwgdGhpcy5jdXJyZW50LCB0aGlzKTtcbiAgICAgICAgd2hpbGUgKHRoaXMuY3VycmVudCA8IGVuZCArIDIpIHRoaXMuYWR2YW5jZSgpO1xuICAgICAgfSBlbHNlIHRoaXMuYWR2YW5jZSgpO1xuICAgIH1cbiAgICBjb25zdCByYXcgPSB0aGlzLnNvdXJjZS5zbGljZShzdGFydCwgdGhpcy5jdXJyZW50KS50cmltKCk7XG4gICAgaWYgKCFyYXcpIHtcbiAgICAgIHJldHVybiBudWxsO1xuICAgIH1cbiAgICByZXR1cm4gbmV3IE5vZGUuVGV4dCh0aGlzLmRlY29kZUVudGl0aWVzKHJhdyksIGxpbmUpO1xuICB9XG5cbiAgcHJpdmF0ZSBkZWNvZGVFbnRpdGllcyh0ZXh0OiBzdHJpbmcpOiBzdHJpbmcge1xuICAgIGlmICghdGV4dC5pbmNsdWRlcyhcIiZcIikpIHJldHVybiB0ZXh0O1xuICAgIHJldHVybiB0ZXh0XG4gICAgICAucmVwbGFjZSgvJm5ic3A7L2csIFwiXFx1MDBhMFwiKVxuICAgICAgLnJlcGxhY2UoLyZsdDsvZywgXCI8XCIpXG4gICAgICAucmVwbGFjZSgvJmd0Oy9nLCBcIj5cIilcbiAgICAgIC5yZXBsYWNlKC8mcXVvdDsvZywgJ1wiJylcbiAgICAgIC5yZXBsYWNlKC8mYXBvczsvZywgXCInXCIpXG4gICAgICAucmVwbGFjZSgvJmFtcDsvZywgXCImXCIpOyAvLyBtdXN0IGJlIGxhc3QgdG8gYXZvaWQgZG91YmxlLWRlY29kaW5nXG4gIH1cblxuICBwcml2YXRlIHdoaXRlc3BhY2UoKTogdm9pZCB7XG4gICAgd2hpbGUgKChXaGl0ZVNwYWNlcyBhcyByZWFkb25seSBzdHJpbmdbXSkuaW5jbHVkZXModGhpcy5zb3VyY2VbdGhpcy5jdXJyZW50XSkpIHRoaXMuYWR2YW5jZSgpO1xuICB9XG5cbiAgcHJpdmF0ZSBpZGVudGlmaWVyKC4uLmNsb3Npbmc6IHN0cmluZ1tdKTogc3RyaW5nIHtcbiAgICB0aGlzLndoaXRlc3BhY2UoKTtcbiAgICBjb25zdCBzdGFydCA9IHRoaXMuY3VycmVudDtcbiAgICBjb25zdCBhdERlbGltaXRlciA9IChjaGFyOiBzdHJpbmcpID0+IHRoaXMuY2hlY2soY2hhcik7XG4gICAgd2hpbGUgKCEoV2hpdGVTcGFjZXMgYXMgcmVhZG9ubHkgc3RyaW5nW10pLmluY2x1ZGVzKHRoaXMuc291cmNlW3RoaXMuY3VycmVudF0pICYmXG4gICAgICAgICAgICFjbG9zaW5nLnNvbWUoYXREZWxpbWl0ZXIpKSB0aGlzLmFkdmFuY2UoY2xvc2luZyk7XG4gICAgY29uc3QgbmFtZSA9IHRoaXMuc291cmNlLnNsaWNlKHN0YXJ0LCB0aGlzLmN1cnJlbnQpLnRyaW0oKTtcbiAgICB0aGlzLndoaXRlc3BhY2UoKTtcbiAgICByZXR1cm4gbmFtZTtcbiAgfVxuXG4gIHByaXZhdGUgdW50aWwoY2xvc2luZzogc3RyaW5nKTogc3RyaW5nIHtcbiAgICBjb25zdCBzdGFydCA9IHRoaXMuY3VycmVudDtcbiAgICB3aGlsZSAoIXRoaXMubWF0Y2goY2xvc2luZykpIHRoaXMuYWR2YW5jZShjbG9zaW5nKTtcbiAgICByZXR1cm4gdGhpcy5zb3VyY2Uuc2xpY2Uoc3RhcnQsIHRoaXMuY3VycmVudCAtIGNsb3NpbmcubGVuZ3RoKTtcbiAgfVxufVxuIiwiaW1wb3J0ICogYXMgS0Vycm9yQ29kZSBmcm9tIFwiLi90eXBlcy9jb2Rlc1wiO1xuaW1wb3J0IHsgS2FzcGVyRXJyb3IgfSBmcm9tIFwiLi90eXBlcy9lcnJvclwiO1xuaW1wb3J0IHsgdW50cmFja2VkIH0gZnJvbSBcIi4vc2lnbmFsXCI7XG5pbXBvcnQgdHlwZSB7IEF0dHJpYnV0ZSwgS05vZGUgfSBmcm9tIFwiLi90eXBlcy9ub2Rlc1wiO1xuXG5mdW5jdGlvbiBydW50aW1lRXJyb3IoY2F1c2U6IHVua25vd24sIG1lc3NhZ2UgPSBcIlVua25vd24gZXJyb3JcIikge1xuICBjb25zdCBlcnJvciA9IG5ldyBLYXNwZXJFcnJvcihLRXJyb3JDb2RlLlJVTlRJTUVfRVJST1IsIHsgbWVzc2FnZTogbWVzc2FnZSB9KTtcbiAgZXJyb3IuY2F1c2UgPSBjYXVzZTtcbiAgcmV0dXJuIGVycm9yO1xufVxuXG5mdW5jdGlvbiBkaWFnbm9zdGljKGNhdXNlOiB1bmtub3duLCB0YWc/OiBzdHJpbmcpIHtcbiAgdHJ5IHtcbiAgICBpZiAoY2F1c2UgaW5zdGFuY2VvZiBLYXNwZXJFcnJvcikge1xuICAgICAgLy8gUHJlc2VydmUgaW5uZXIgbG9jYXRpb25zIHdoaWxlIGFubm90YXRpbmcgYSBmcmVzaCBjb3B5IG9mIGFcbiAgICAgIC8vIHNoYXJlZCBlcnJvci4gRm9ybWF0dGluZyBpdHMgYXJndW1lbnRzIHR3aWNlIGNvdWxkIGludm9rZSBnZXR0ZXJzLlxuICAgICAgaWYgKGNhdXNlLmRpcmVjdGl2ZSB8fCAodGFnICYmIGNhdXNlLnRhZ05hbWUpKSByZXR1cm4gY2F1c2U7XG4gICAgICBjb25zdCBjb3B5ID0gbmV3IEthc3BlckVycm9yKGNhdXNlLmNvZGUpO1xuICAgICAgY29weS5saW5lID0gY2F1c2UubGluZTtcbiAgICAgIGNvcHkuY29sID0gY2F1c2UuY29sO1xuICAgICAgY29weS5hcmdzID0gY2F1c2UuYXJncztcbiAgICAgIGNvcHkudGFnTmFtZSA9IGNhdXNlLnRhZ05hbWU7XG4gICAgICBjb3B5Lm1lc3NhZ2UgPSBjYXVzZS5tZXNzYWdlO1xuICAgICAgY29weS5jYXVzZSA9IGNhdXNlO1xuICAgICAgcmV0dXJuIGNvcHk7XG4gICAgfVxuICAgIHJldHVybiBydW50aW1lRXJyb3IoY2F1c2UsIFN0cmluZygoY2F1c2UgYXMgRXJyb3IpPy5tZXNzYWdlID8/IGNhdXNlKSk7XG4gIH0gY2F0Y2gge1xuICAgIHJldHVybiBydW50aW1lRXJyb3IoY2F1c2UpO1xuICB9XG59XG5cbi8vIEZvcm1hdHRpbmcsIG1ldGFkYXRhIGdldHRlcnMgYW5kIGV2ZW4gaW5zdGFuY2VvZiBjYW4gZmFpbCBmb3IgdXNlciB2YWx1ZXMuXG4vLyBLZWVwIHRoZSBvcmlnaW5hbCBjYXVzZSBhbmQgbmV2ZXIgdGhyb3cgYSBkaWFnbm9zdGljIGludG8gdGhlIHdyaXRpbmcgYXBwLlxuZXhwb3J0IGZ1bmN0aW9uIGJpbmRpbmdFcnJvcihjYXVzZTogdW5rbm93biwgaW5zdGFuY2U6IGFueSwgbm9kZTogS05vZGUsIG1vZGU6IHN0cmluZykge1xuICByZXR1cm4gdW50cmFja2VkKCgpID0+IHtcbiAgICBjb25zdCBlcnIgPSBkaWFnbm9zdGljKGNhdXNlKTtcbiAgICB0cnkge1xuICAgICAgaWYgKGVyci5kaXJlY3RpdmUpIHJldHVybiBlcnI7XG5cbiAgICAgIGNvbnN0IHNvdXJjZSA9IGluc3RhbmNlPy5jb25zdHJ1Y3Rvcj8uJHNvdXJjZTtcbiAgICAgIGVyci5jb21wb25lbnQgPSBpbnN0YW5jZT8uY29uc3RydWN0b3I/Lm5hbWU7XG4gICAgICBlcnIuZmlsZSA9IHNvdXJjZT8uZmlsZTtcbiAgICAgIGVyci5saW5lID0gKHNvdXJjZT8ub2Zmc2V0ID8/IDApICsgbm9kZS5saW5lO1xuICAgICAgZXJyLmRpcmVjdGl2ZSA9IG5vZGUudHlwZSA9PT0gXCJhdHRyaWJ1dGVcIiA/IChub2RlIGFzIEF0dHJpYnV0ZSkubmFtZSA6IFwie3sgfX1cIjtcbiAgICAgIGVyci5tZXNzYWdlICs9IGBcXG4gIGF0ICR7ZXJyLmZpbGUgPz8gZXJyLmNvbXBvbmVudCA/PyBcInRlbXBsYXRlXCJ9OiR7ZXJyLmxpbmV9ICgke2Vyci5kaXJlY3RpdmV9KWA7XG5cbiAgICAgIGNvbnN0IG5hbWUgPSBtb2RlID09PSBcImRldmVsb3BtZW50XCIgJiYgZXJyLmNvZGUgPT09IEtFcnJvckNvZGUuTk9UX0FfRlVOQ1RJT04gJiZcbiAgICAgICAgT2JqZWN0LmdldE93blByb3BlcnR5RGVzY3JpcHRvcihlcnIuYXJncywgXCJuYW1lXCIpPy52YWx1ZTtcbiAgICAgIGlmICh0eXBlb2YgbmFtZSA9PT0gXCJzdHJpbmdcIiAmJiBuYW1lICYmIGluc3RhbmNlKSB7XG4gICAgICAgIC8vIFN1Z2dlc3QgYSBtZXRob2Qgb25lIGluc2VydGlvbiwgZGVsZXRpb24gb3Igc3Vic3RpdHV0aW9uIGF3YXkuXG4gICAgICAgIGNvbnN0IHNpbWlsYXIgPSBPYmplY3Qua2V5cyhpbnN0YW5jZSkuZmluZChrZXkgPT4ge1xuICAgICAgICAgIGlmIChrZXkgPT09IG5hbWUpIHJldHVybiBmYWxzZTtcbiAgICAgICAgICBsZXQgaSA9IDA7XG4gICAgICAgICAgd2hpbGUgKGtleVtpXSA9PT0gbmFtZVtpXSkgaSsrO1xuICAgICAgICAgIHJldHVybiBrZXkuc2xpY2UoaSArIE51bWJlcihrZXkubGVuZ3RoID49IG5hbWUubGVuZ3RoKSkgPT09IG5hbWUuc2xpY2UoaSArIE51bWJlcihuYW1lLmxlbmd0aCA+PSBrZXkubGVuZ3RoKSkgJiZcbiAgICAgICAgICAgIHR5cGVvZiBPYmplY3QuZ2V0T3duUHJvcGVydHlEZXNjcmlwdG9yKGluc3RhbmNlLCBrZXkpPy52YWx1ZSA9PT0gXCJmdW5jdGlvblwiO1xuICAgICAgICB9KTtcbiAgICAgICAgZXJyLmhpbnQgPSBzaW1pbGFyID8gYERpZCB5b3UgbWVhbiBcIiR7c2ltaWxhcn1cIj9gIDogXCJDaGVjayB0aGUgbWV0aG9kIG5hbWUgYW5kIHRlbXBsYXRlIGltcG9ydHMuXCI7XG4gICAgICAgIGVyci5tZXNzYWdlICs9IFwiXFxuICBcIiArIGVyci5oaW50O1xuICAgICAgfVxuICAgICAgcmV0dXJuIGVycjtcbiAgICB9IGNhdGNoIHtcbiAgICAgIHJldHVybiBydW50aW1lRXJyb3IoY2F1c2UpO1xuICAgIH1cbiAgfSk7XG59XG5cbmV4cG9ydCBmdW5jdGlvbiBlbGVtZW50RXJyb3IoY2F1c2U6IHVua25vd24sIHRhZzogc3RyaW5nKSB7XG4gIHRyeSB7IHJldHVybiBkaWFnbm9zdGljKGNhdXNlLCB0YWcpLndpdGhUYWcodGFnKTsgfVxuICBjYXRjaCB7IHJldHVybiBydW50aW1lRXJyb3IoY2F1c2UpLndpdGhUYWcodGFnKTsgfVxufVxuIiwiaW1wb3J0IHsgYWJvcnRPd25lciB9IGZyb20gXCIuL2Fib3J0XCI7XG5pbXBvcnQgeyByZWZyZXNoQ29tcG9uZW50LCB0eXBlIENvbXBvbmVudCB9IGZyb20gXCIuL2NvbXBvbmVudFwiO1xuaW1wb3J0IHsgcnVuVGFzayB9IGZyb20gXCIuL2Vycm9yLWhhbmRsZXJcIjtcblxuZXhwb3J0IHR5cGUgQmluZGluZyA9ICgoKSA9PiB2b2lkKSAmIHsgcnVuPzogKCkgPT4gdm9pZCB9O1xuZXhwb3J0IGludGVyZmFjZSBCb3VuZE5vZGUgZXh0ZW5kcyBOb2RlIHtcbiAgJGthc3BlckVmZmVjdHM/OiBCaW5kaW5nW10gfCBudWxsO1xuICAka2FzcGVyUmVmcmVzaD86ICgpID0+IHZvaWQ7XG4gICRrYXNwZXJFbmQ/OiBDb21tZW50O1xuICAka2FzcGVySW5zdGFuY2U/OiBDb21wb25lbnQ7XG59XG5cbmV4cG9ydCBmdW5jdGlvbiB0cmFja0VmZmVjdChub2RlOiBCb3VuZE5vZGUsIHN0b3A6IEJpbmRpbmcpIHtcbiAgLy8gSW5pdGlhbCBldmFsdWF0aW9uIGNhbiBzeW5jaHJvbm91c2x5IHJlcGxhY2UgdGhlIGNvbnRhaW5pbmcgYXBwLlxuICBjb25zdCBlZmZlY3RzID0gbm9kZS4ka2FzcGVyRWZmZWN0cztcbiAgaWYgKGVmZmVjdHMgPT09IG51bGwpIHJldHVybiBzdG9wKCk7XG4gIGlmIChlZmZlY3RzKSBlZmZlY3RzLnB1c2goc3RvcCk7XG4gIGVsc2Ugbm9kZS4ka2FzcGVyRWZmZWN0cyA9IFtzdG9wXTtcbn1cblxuZXhwb3J0IGZ1bmN0aW9uIHJlZnJlc2hOb2RlKG5vZGU6IEJvdW5kTm9kZSkge1xuICBpZiAobm9kZS4ka2FzcGVySW5zdGFuY2UgJiYgbm9kZS4ka2FzcGVyUmVmcmVzaCkge1xuICAgIHJlZnJlc2hDb21wb25lbnQobm9kZS4ka2FzcGVySW5zdGFuY2UsICgpID0+IHJlZnJlc2hCaW5kaW5ncyhub2RlKSk7XG4gIH0gZWxzZSByZWZyZXNoQmluZGluZ3Mobm9kZSk7XG59XG5cbmZ1bmN0aW9uIHJlZnJlc2hCaW5kaW5ncyhub2RlOiBCb3VuZE5vZGUpIHtcbiAgbm9kZS4ka2FzcGVyUmVmcmVzaD8uKCk7XG4gIG5vZGUuJGthc3BlckVmZmVjdHM/LmZvckVhY2goc3RvcCA9PiBzdG9wLnJ1bj8uKCkpO1xuICBpZiAobm9kZS5maXJzdENoaWxkKSByZWZyZXNoQ2hpbGRyZW4obm9kZS5maXJzdENoaWxkKTtcbn1cblxuZXhwb3J0IGZ1bmN0aW9uIHJlZnJlc2hDaGlsZHJlbihjaGlsZDogQm91bmROb2RlIHwgbnVsbCwgZW5kPzogTm9kZSkge1xuICB3aGlsZSAoY2hpbGQgJiYgY2hpbGQgIT09IGVuZCkge1xuICAgIC8vIFRoZSBzdHJ1Y3R1cmFsIGVmZmVjdCByZWZyZXNoZXMgaXRzIG93biByYW5nZS4gVmlzaXRpbmcgaXQgaGVyZSB0b29cbiAgICAvLyB3b3VsZCBydW4gYmluZGluZ3Mgd2l0aCBzdGFsZSBsb29wIHZhcmlhYmxlcyBiZWZvcmUgcmVjb25jaWxpYXRpb24uXG4gICAgY29uc3QgbmV4dCA9IChjaGlsZC4ka2FzcGVyRW5kID8/IGNoaWxkKS5uZXh0U2libGluZztcbiAgICByZWZyZXNoTm9kZShjaGlsZCk7XG4gICAgY2hpbGQgPSBuZXh0O1xuICB9XG59XG5cbmV4cG9ydCBmdW5jdGlvbiBkZXN0cm95SW5zdGFuY2Uobm9kZTogQm91bmROb2RlKSB7XG4gIGNvbnN0IGluc3RhbmNlID0gbm9kZS4ka2FzcGVySW5zdGFuY2U7XG4gIGlmICghaW5zdGFuY2UpIHJldHVybjtcbiAgZGVsZXRlIG5vZGUuJGthc3Blckluc3RhbmNlO1xuICBpbnN0YW5jZS4kcmVuZGVyID0gdW5kZWZpbmVkO1xuICB0cnkge1xuICAgIHJ1blRhc2soaW5zdGFuY2UsIFwib25EZXN0cm95XCIpO1xuICB9IGZpbmFsbHkge1xuICAgIGFib3J0T3duZXIoaW5zdGFuY2UuJGFib3J0Q29udHJvbGxlcik7XG4gIH1cbn1cblxuLy8gTmFtZWQgZm9ybSBjb250cm9scyBjYW4gc2hhZG93IG1ldGhvZHMgb24gdGhlaXIgcGFyZW50LlxuZXhwb3J0IGZ1bmN0aW9uIGRldGFjaChub2RlOiBOb2RlKSB7XG4gIGNvbnN0IHBhcmVudCA9IG5vZGUucGFyZW50Tm9kZTtcbiAgaWYgKHBhcmVudCkgTm9kZS5wcm90b3R5cGUucmVtb3ZlQ2hpbGQuY2FsbChwYXJlbnQsIG5vZGUpO1xufVxuXG5leHBvcnQgZnVuY3Rpb24gcmVtb3ZlTm9kZShub2RlOiBOb2RlKSB7XG4gIGRlc3Ryb3lOb2RlKG5vZGUpO1xuICBkZXRhY2gobm9kZSk7XG59XG5cbmV4cG9ydCBmdW5jdGlvbiBkZXN0cm95Tm9kZShub2RlOiBCb3VuZE5vZGUpIHtcbiAgY29uc3QgZWZmZWN0cyA9IG5vZGUuJGthc3BlckVmZmVjdHM7XG4gIGlmIChlZmZlY3RzID09PSBudWxsKSByZXR1cm47XG4gIG5vZGUuJGthc3BlckVmZmVjdHMgPSBudWxsO1xuICAvLyBIb29rcyBtYXkgcmVtb3ZlIHRoZWlyIG93biBob3N0IG9yIHNpYmxpbmdzIGZyb20gYSBsaXZlIE5vZGVMaXN0LlxuICBjb25zdCBjaGlsZHJlbiA9IG5vZGUuZmlyc3RDaGlsZCAmJiBBcnJheS5mcm9tKG5vZGUuY2hpbGROb2Rlcyk7XG4gIGRlc3Ryb3lJbnN0YW5jZShub2RlKTtcbiAgaWYgKGVmZmVjdHMpIGZvciAoY29uc3Qgc3RvcCBvZiBlZmZlY3RzKSBzdG9wKCk7XG4gIGlmIChub2RlLiRrYXNwZXJSZWZyZXNoKSBkZWxldGUgbm9kZS4ka2FzcGVyUmVmcmVzaDtcbiAgaWYgKG5vZGUuJGthc3BlckVuZCkgZGVsZXRlIG5vZGUuJGthc3BlckVuZDtcbiAgLy8gVjggY2FuIHJldGFpbiBhIGZvckVhY2ggcmVjZWl2ZXIgaW4gdGhlIHN0YWNrIG9mIGFuIGFib3J0IHJlYXNvbi5cbiAgaWYgKGNoaWxkcmVuKSBmb3IgKGNvbnN0IGNoaWxkIG9mIGNoaWxkcmVuKSBkZXN0cm95Tm9kZShjaGlsZCk7XG59XG4iLCJpbXBvcnQgeyBDb21wb25lbnQsIENvbXBvbmVudENsYXNzIH0gZnJvbSBcIi4vY29tcG9uZW50XCI7XG5pbXBvcnQgeyBoYW5kbGVFcnJvciB9IGZyb20gXCIuL2Vycm9yLWhhbmRsZXJcIjtcbmltcG9ydCAqIGFzIEtFcnJvckNvZGUgZnJvbSBcIi4vdHlwZXMvY29kZXNcIjtcbmltcG9ydCB7IEthc3BlckVycm9yIH0gZnJvbSBcIi4vdHlwZXMvZXJyb3JcIjtcbmltcG9ydCB0eXBlIHsgS05vZGUsIEVsZW1lbnQsIEF0dHJpYnV0ZSB9IGZyb20gXCIuL3R5cGVzL25vZGVzXCI7XG5cbnR5cGUgR3VhcmQgPSAoKSA9PiBQcm9taXNlPGJvb2xlYW4+O1xuXG5leHBvcnQgaW50ZXJmYWNlIFJvdXRlQ29uZmlnIHtcbiAgcGF0aDogc3RyaW5nO1xuICBjb21wb25lbnQ6IENvbXBvbmVudENsYXNzO1xuICBndWFyZD86IEd1YXJkO1xuICBwYXJlbnRHdWFyZHM/OiByZWFkb25seSBHdWFyZFtdO1xufVxuXG5leHBvcnQgZnVuY3Rpb24gdGVtcGxhdGVSb3V0ZXMoY2hpbGRyZW46IEtOb2RlW10sIHJlc29sdmU6IChzb3VyY2U6IHN0cmluZykgPT4gYW55LCBwYXJlbnRzOiBHdWFyZFtdID0gW10pOiBSb3V0ZUNvbmZpZ1tdIHtcbiAgY29uc3Qgcm91dGVzOiBSb3V0ZUNvbmZpZ1tdID0gW107XG4gIGNvbnN0IGd1YXJkRm9yID0gKGF0dHI6IEF0dHJpYnV0ZSk6IEd1YXJkID0+IHtcbiAgICBjb25zdCBndWFyZCA9IHJlc29sdmUoYXR0ci52YWx1ZSk7XG4gICAgaWYgKHR5cGVvZiBndWFyZCAhPT0gXCJmdW5jdGlvblwiKSB7XG4gICAgICB0aHJvdyBuZXcgS2FzcGVyRXJyb3IoS0Vycm9yQ29kZS5SVU5USU1FX0VSUk9SLCB7IG1lc3NhZ2U6IGBFeHBlY3RlZCBhIGZ1bmN0aW9uIGZvciAke2F0dHIubmFtZX09XCIke2F0dHIudmFsdWV9XCJgIH0pO1xuICAgIH1cbiAgICByZXR1cm4gZ3VhcmQ7XG4gIH07XG4gIGZvciAoY29uc3QgY2hpbGQgb2YgY2hpbGRyZW4pIHtcbiAgICBpZiAoY2hpbGQudHlwZSAhPT0gXCJlbGVtZW50XCIpIGNvbnRpbnVlO1xuICAgIGNvbnN0IG5vZGUgPSBjaGlsZCBhcyBFbGVtZW50O1xuICAgIGNvbnN0IGF0dHIgPSAobmFtZTogc3RyaW5nKSA9PiAobm9kZS5hdHRyaWJ1dGVzIGFzIEF0dHJpYnV0ZVtdKS5maW5kKGEgPT4gYS5uYW1lID09PSBuYW1lKTtcbiAgICBpZiAobm9kZS5uYW1lID09PSBcImd1YXJkXCIpIHtcbiAgICAgIGNvbnN0IGNoZWNrID0gYXR0cihcIkBjaGVja1wiKTtcbiAgICAgIGlmICghY2hlY2spIHRocm93IG5ldyBLYXNwZXJFcnJvcihLRXJyb3JDb2RlLk1JU1NJTkdfUkVRVUlSRURfQVRUUiwgeyBtZXNzYWdlOiBcIjxndWFyZD4gcmVxdWlyZXMgQGNoZWNrIGF0dHJpYnV0ZS5cIiB9KTtcbiAgICAgIHJvdXRlcy5wdXNoKC4uLnRlbXBsYXRlUm91dGVzKG5vZGUuY2hpbGRyZW4sIHJlc29sdmUsIFsuLi5wYXJlbnRzLCBndWFyZEZvcihjaGVjayldKSk7XG4gICAgfSBlbHNlIGlmIChub2RlLm5hbWUgPT09IFwicm91dGVcIikge1xuICAgICAgY29uc3QgcGF0aCA9IGF0dHIoXCJAcGF0aFwiKSwgY29tcG9uZW50ID0gYXR0cihcIkBjb21wb25lbnRcIiksIGd1YXJkID0gYXR0cihcIkBndWFyZFwiKTtcbiAgICAgIGlmICghcGF0aCB8fCAhY29tcG9uZW50KSB0aHJvdyBuZXcgS2FzcGVyRXJyb3IoS0Vycm9yQ29kZS5NSVNTSU5HX1JFUVVJUkVEX0FUVFIsIHsgbWVzc2FnZTogXCI8cm91dGU+IHJlcXVpcmVzIEBwYXRoIGFuZCBAY29tcG9uZW50IGF0dHJpYnV0ZXMuXCIgfSk7XG4gICAgICByb3V0ZXMucHVzaCh7XG4gICAgICAgIHBhdGg6IHBhdGgudmFsdWUsIGNvbXBvbmVudDogcmVzb2x2ZShjb21wb25lbnQudmFsdWUpLFxuICAgICAgICBwYXJlbnRHdWFyZHM6IGd1YXJkID8gcGFyZW50cyA6IHBhcmVudHMuc2xpY2UoMCwgLTEpLFxuICAgICAgICBndWFyZDogZ3VhcmQgPyBndWFyZEZvcihndWFyZCkgOiBwYXJlbnRzW3BhcmVudHMubGVuZ3RoIC0gMV0sXG4gICAgICB9KTtcbiAgICB9XG4gIH1cbiAgcmV0dXJuIHJvdXRlcztcbn1cblxuZXhwb3J0IGZ1bmN0aW9uIG5hdmlnYXRlKHBhdGg6IHN0cmluZyk6IHZvaWQge1xuICBoaXN0b3J5LnB1c2hTdGF0ZShudWxsLCBcIlwiLCBwYXRoKTtcbiAgd2luZG93LmRpc3BhdGNoRXZlbnQobmV3IFBvcFN0YXRlRXZlbnQoXCJwb3BzdGF0ZVwiKSk7XG59XG5cbmZ1bmN0aW9uIHNlZ21lbnRzKHBhdGg6IHN0cmluZykge1xuICByZXR1cm4gcGF0aC5zcGxpdChcIi9cIikuZmlsdGVyKEJvb2xlYW4pO1xufVxuXG5leHBvcnQgZnVuY3Rpb24gbWF0Y2hQYXRoKHBhdHRlcm46IHN0cmluZywgcGF0aG5hbWU6IHN0cmluZyk6IFJlY29yZDxzdHJpbmcsIHN0cmluZz4gfCBudWxsIHtcbiAgaWYgKHBhdHRlcm4gPT09IFwiKlwiKSByZXR1cm4ge307XG4gIGNvbnN0IHBhdHRlcm5QYXJ0cyA9IHNlZ21lbnRzKHBhdHRlcm4pO1xuICBjb25zdCBwYXRoUGFydHMgPSBzZWdtZW50cyhwYXRobmFtZSk7XG4gIGlmIChwYXR0ZXJuUGFydHMubGVuZ3RoICE9PSBwYXRoUGFydHMubGVuZ3RoKSByZXR1cm4gbnVsbDtcbiAgY29uc3QgcGFyYW1zOiBSZWNvcmQ8c3RyaW5nLCBzdHJpbmc+ID0ge307XG4gIGZvciAobGV0IGkgPSAwOyBpIDwgcGF0dGVyblBhcnRzLmxlbmd0aDsgaSsrKSB7XG4gICAgY29uc3QgcGFydCA9IHBhdHRlcm5QYXJ0c1tpXTtcbiAgICBpZiAocGFydFswXSA9PT0gXCI6XCIpIHBhcmFtc1twYXJ0LnNsaWNlKDEpXSA9IHBhdGhQYXJ0c1tpXTtcbiAgICBlbHNlIGlmIChwYXJ0ICE9PSBwYXRoUGFydHNbaV0pIHJldHVybiBudWxsO1xuICB9XG4gIHJldHVybiBwYXJhbXM7XG59XG5cbi8vIFN0YWxsZWQgZ3VhcmRzIG1heSBvdXRsaXZlIHRoZSByb3V0ZXIuIE9ubHkgdGhpcyBkZXRhY2hlZCB2aXNpdCBzaG91bGRcbi8vIHJlbWFpbiByZWFjaGFibGUgZnJvbSBhIGd1YXJkJ3MgcHJvbWlzZSBhZnRlciBjYW5jZWxsYXRpb24uXG5jbGFzcyBWaXNpdCB7XG4gIHByaXZhdGUgcm91dGU/OiBSb3V0ZUNvbmZpZztcbiAgcHJpdmF0ZSBwYXJlbnRzPzogcmVhZG9ubHkgR3VhcmRbXTtcblxuICBjb25zdHJ1Y3Rvcihwcml2YXRlIHJvdXRlcjogUm91dGVyLCBwcml2YXRlIHJvdXRlczogUm91dGVDb25maWdbXSkge31cblxuICBjYW5jZWwoKSB7XG4gICAgdGhpcy5yb3V0ZXIgPSB0aGlzLnJvdXRlcyA9IHRoaXMucm91dGUgPSB0aGlzLnBhcmVudHMgPSB1bmRlZmluZWQ7XG4gIH1cblxuICBhc3luYyBmb2xsb3coKSB7XG4gICAgY29uc3QgY3VycmVudCA9ICgpID0+ICEhdGhpcy5yb3V0ZXIgJiYgIXRoaXMucm91dGVyLiRhYm9ydENvbnRyb2xsZXIuc2lnbmFsLmFib3J0ZWQ7XG4gICAgdHJ5IHtcbiAgICAgIGNvbnN0IHBhdGhuYW1lID0gd2luZG93LmxvY2F0aW9uLnBhdGhuYW1lO1xuICAgICAgbGV0IHBhcmFtczogUmVjb3JkPHN0cmluZywgc3RyaW5nPjtcbiAgICAgIHRoaXMucm91dGUgPSB0aGlzLnJvdXRlcy5maW5kKHJvdXRlID0+IChwYXJhbXMgPSBtYXRjaFBhdGgocm91dGUucGF0aCwgcGF0aG5hbWUpKSk7XG4gICAgICBpZiAoIXRoaXMucm91dGUgfHwgIWN1cnJlbnQoKSkgcmV0dXJuO1xuICAgICAgdGhpcy5wYXJlbnRzID0gdGhpcy5yb3V0ZS5wYXJlbnRHdWFyZHM7XG4gICAgICBpZiAoIWN1cnJlbnQoKSkgcmV0dXJuO1xuICAgICAgZm9yIChsZXQgaSA9IDA7IGkgPCAodGhpcy5wYXJlbnRzPy5sZW5ndGggPz8gMCk7IGkrKykge1xuICAgICAgICAvLyBLZWVwIHRoZSBndWFyZCBpdHNlbGYgb3V0IG9mIHRoZSBzdXNwZW5kZWQgZnJhbWUsIHRvby5cbiAgICAgICAgaWYgKCFhd2FpdCBSZWZsZWN0LmFwcGx5KHRoaXMucGFyZW50c1tpXSwgdW5kZWZpbmVkLCBbXSkgfHwgIWN1cnJlbnQoKSkgcmV0dXJuO1xuICAgICAgfVxuICAgICAgaWYgKHRoaXMucm91dGU/Lmd1YXJkICYmICFhd2FpdCB0aGlzLnJvdXRlLmd1YXJkKCkpIHJldHVybjtcbiAgICAgIGlmIChjdXJyZW50KCkgJiYgdGhpcy5yb3V0ZXIucmVmKSB7XG4gICAgICAgIHRoaXMucm91dGVyLnRyYW5zcGlsZXI/Lm1vdW50Q29tcG9uZW50KHRoaXMucm91dGUuY29tcG9uZW50LCB0aGlzLnJvdXRlci5yZWYgYXMgSFRNTEVsZW1lbnQsIHBhcmFtcywgY3VycmVudCk7XG4gICAgICB9XG4gICAgfSBjYXRjaCAoZXJyb3IpIHtcbiAgICAgIGlmIChjdXJyZW50KCkpIGhhbmRsZUVycm9yKGVycm9yLCBcInJlbmRlclwiLCB0aGlzLnJvdXRlcik7XG4gICAgfSBmaW5hbGx5IHsgdGhpcy5jYW5jZWwoKTsgfVxuICB9XG59XG5cbmV4cG9ydCBjbGFzcyBSb3V0ZXIgZXh0ZW5kcyBDb21wb25lbnQge1xuICBwcml2YXRlIG5hdmlnYXRpb24/OiBWaXNpdDtcbiAgcHJpdmF0ZSByb3V0ZXM6IFJvdXRlQ29uZmlnW10gPSBbXTtcblxuICBzZXRSb3V0ZXMocm91dGVzOiBSb3V0ZUNvbmZpZ1tdKTogdm9pZCB7XG4gICAgdGhpcy5yb3V0ZXMgPSByb3V0ZXM7XG4gIH1cblxuICBvbk1vdW50KCk6IHZvaWQge1xuICAgIGNvbnN0IHsgc2lnbmFsIH0gPSB0aGlzLiRhYm9ydENvbnRyb2xsZXI7XG4gICAgaWYgKHNpZ25hbC5hYm9ydGVkKSByZXR1cm47XG4gICAgY29uc3QgY2FuY2VsID0gKCkgPT4gdGhpcy5uYXZpZ2F0aW9uPy5jYW5jZWwoKTtcbiAgICBjb25zdCBnbyA9ICgpID0+IHtcbiAgICAgIGNhbmNlbCgpO1xuICAgICAgLy8gQ2xhaW0gdGhlIHZpc2l0IGJlZm9yZSBhbnkgcm91dGUgZ2V0dGVyIGNhbiByZWRpcmVjdC5cbiAgICAgIHRoaXMubmF2aWdhdGlvbiA9IG5ldyBWaXNpdCh0aGlzLCB0aGlzLnJvdXRlcyk7XG4gICAgICB2b2lkIHRoaXMubmF2aWdhdGlvbi5mb2xsb3coKTtcbiAgICB9O1xuICAgIHdpbmRvdy5hZGRFdmVudExpc3RlbmVyKFwicG9wc3RhdGVcIiwgZ28sIHsgc2lnbmFsOiBzaWduYWwgfSk7XG4gICAgc2lnbmFsLmFkZEV2ZW50TGlzdGVuZXIoXCJhYm9ydFwiLCBjYW5jZWwsIHsgb25jZTogdHJ1ZSB9KTtcbiAgICBnbygpO1xuICB9XG5cbiAgb25EZXN0cm95KCkge1xuICAgIHRoaXMubmF2aWdhdGlvbj8uY2FuY2VsKCk7XG4gIH1cbn1cbiIsImltcG9ydCB7IHRyYWNrRWZmZWN0IH0gZnJvbSBcIi4vZG9tLWxpZmVjeWNsZVwiO1xuXG4vLyBMaXRlcmFsIGtleSBtYXRjaGluZyBhbHJlYWR5IGNvdmVycyBhbGlhc2VzIHN1Y2ggYXMgVXAgYW5kIEVzYy5cbmNvbnN0IEtFWV9NQVA6IFJlY29yZDxzdHJpbmcsIHN0cmluZ1tdPiA9IHtcbiAgZXNjOiBbXCJFc2NhcGVcIl0sIGVzY2FwZTogW1wiRXNjXCJdLCBzcGFjZTogW1wiIFwiLCBcIlNwYWNlYmFyXCJdLFxuICB1cDogW1wiQXJyb3dVcFwiXSwgZG93bjogW1wiQXJyb3dEb3duXCJdLCBsZWZ0OiBbXCJBcnJvd0xlZnRcIl0sIHJpZ2h0OiBbXCJBcnJvd1JpZ2h0XCJdLFxuICBkZWw6IFtcIkRlbGV0ZVwiXSwgZGVsZXRlOiBbXCJEZWxcIl0sIGluczogW1wiSW5zZXJ0XCJdLFxuICBkb3Q6IFtcIi5cIl0sIGNvbW1hOiBbXCIsXCJdLCBzbGFzaDogW1wiL1wiXSwgYmFja3NsYXNoOiBbXCJcXFxcXCJdLFxuICBwbHVzOiBbXCIrXCJdLCBtaW51czogW1wiLVwiXSwgZXF1YWw6IFtcIj1cIl0sXG59O1xuXG5jb25zdCBjb250cm9scyA9IFtcInByZXZlbnRcIiwgXCJzdG9wXCIsIFwib25jZVwiLCBcInBhc3NpdmVcIiwgXCJjYXB0dXJlXCIsIFwiY3RybFwiLCBcInNoaWZ0XCIsIFwiYWx0XCIsIFwibWV0YVwiXTtcblxuZXhwb3J0IGZ1bmN0aW9uIGJpbmRFdmVudChcbiAgZWxlbWVudDogTm9kZSxcbiAgZGlyZWN0aXZlOiBzdHJpbmcsXG4gIHNpZ25hbDogQWJvcnRTaWduYWwgfCB1bmRlZmluZWQsXG4gIGRpc3BhdGNoOiAoZXZlbnQ6IEV2ZW50KSA9PiB2b2lkXG4pIHtcbiAgY29uc3QgW25hbWUsIC4uLmZsYWdzXSA9IGRpcmVjdGl2ZS5zbGljZSg0KS5zcGxpdChcIi5cIik7XG4gIGNvbnN0IG1vZGlmaWVycyA9IGZsYWdzLm1hcChtID0+IG0udG9Mb3dlckNhc2UoKSk7XG4gIGNvbnN0IGNhcHR1cmUgPSBtb2RpZmllcnMuaW5jbHVkZXMoXCJjYXB0dXJlXCIpO1xuICBjb25zdCBrZXlzID0gbW9kaWZpZXJzLmZpbHRlcihtID0+ICFjb250cm9scy5pbmNsdWRlcyhtKSk7XG4gIGNvbnN0IHJlbW92ZSA9ICgpID0+IE5vZGUucHJvdG90eXBlLnJlbW92ZUV2ZW50TGlzdGVuZXIuY2FsbChlbGVtZW50LCBuYW1lLCBsaXN0ZW5lciwgY2FwdHVyZSk7XG5cbiAgZnVuY3Rpb24gbGlzdGVuZXIoZXZlbnQ6IEV2ZW50ICYgUGFydGlhbDxLZXlib2FyZEV2ZW50Pikge1xuICAgIGlmIChrZXlzLmxlbmd0aCAmJiAha2V5cy5zb21lKGtleSA9PlxuICAgICAga2V5ID09PSBldmVudC5rZXk/LnRvTG93ZXJDYXNlKCkgfHwgS0VZX01BUFtrZXldPy5pbmNsdWRlcz8uKGV2ZW50LmtleSlcbiAgICApKSByZXR1cm47XG4gICAgaWYgKG1vZGlmaWVycy5pbmNsdWRlcyhcImN0cmxcIikgJiYgIWV2ZW50LmN0cmxLZXkpIHJldHVybjtcbiAgICBpZiAobW9kaWZpZXJzLmluY2x1ZGVzKFwic2hpZnRcIikgJiYgIWV2ZW50LnNoaWZ0S2V5KSByZXR1cm47XG4gICAgaWYgKG1vZGlmaWVycy5pbmNsdWRlcyhcImFsdFwiKSAmJiAhZXZlbnQuYWx0S2V5KSByZXR1cm47XG4gICAgaWYgKG1vZGlmaWVycy5pbmNsdWRlcyhcIm1ldGFcIikgJiYgIWV2ZW50Lm1ldGFLZXkpIHJldHVybjtcblxuICAgIC8vIE5hdGl2ZSBvbmNlIHdvdWxkIGNvbnN1bWUgdGhlIGxpc3RlbmVyIG9uIHRoZSBmaXJzdCB1bm1hdGNoZWQga2V5LlxuICAgIC8vIFJlbW92ZSBiZWZvcmUgZGlzcGF0Y2ggc28gYSBzeW5jaHJvbm91cyBuZXN0ZWQgZXZlbnQgY2Fubm90IHJlLWVudGVyLlxuICAgIGlmIChtb2RpZmllcnMuaW5jbHVkZXMoXCJvbmNlXCIpKSByZW1vdmUoKTtcbiAgICBpZiAobW9kaWZpZXJzLmluY2x1ZGVzKFwicHJldmVudFwiKSkgZXZlbnQucHJldmVudERlZmF1bHQoKTtcbiAgICBpZiAobW9kaWZpZXJzLmluY2x1ZGVzKFwic3RvcFwiKSkgZXZlbnQuc3RvcFByb3BhZ2F0aW9uKCk7XG4gICAgZGlzcGF0Y2goZXZlbnQpO1xuICB9XG5cbiAgZWxlbWVudC5hZGRFdmVudExpc3RlbmVyKG5hbWUsIGxpc3RlbmVyLCB7XG4gICAgY2FwdHVyZTogY2FwdHVyZSxcbiAgICBwYXNzaXZlOiBtb2RpZmllcnMuaW5jbHVkZXMoXCJwYXNzaXZlXCIpLFxuICAgIHNpZ25hbDogc2lnbmFsLFxuICB9KTtcbiAgdHJhY2tFZmZlY3QoZWxlbWVudCwgcmVtb3ZlKTtcbn1cbiIsImltcG9ydCB0eXBlIHsgQ29tcG9uZW50IH0gZnJvbSBcIi4vY29tcG9uZW50XCI7XG5pbXBvcnQgeyBydW5UYXNrLCBoYW5kbGVFcnJvciB9IGZyb20gXCIuL2Vycm9yLWhhbmRsZXJcIjtcblxudHlwZSBUYXNrID0gKCkgPT4gdm9pZDtcblxudHlwZSBUYXNrcyA9IE1hcDxvYmplY3QsIFRhc2sgfCBudWxsPjtcbmNvbnN0IHF1ZXVlID0gbmV3IE1hcDxDb21wb25lbnQsIFRhc2tzPigpO1xuY29uc3QgbmV4dFRpY2tDYWxsYmFja3M6IFRhc2tbXSA9IFtdO1xuZXhwb3J0IGxldCB1cGRhdGluZzogQ29tcG9uZW50IHwgdW5kZWZpbmVkO1xubGV0IGN1cnJlbnRUYXNrczogVGFza3MgfCB1bmRlZmluZWQ7XG5sZXQgY29tbWl0czogTWFwPG9iamVjdCwgVGFzaz4gfCB1bmRlZmluZWQ7XG5sZXQgaXNTY2hlZHVsZWQgPSBmYWxzZTtcbmV4cG9ydCBsZXQgc3luY01vdW50OiBvYmplY3QgfCBudWxsID0gbnVsbDtcblxuZnVuY3Rpb24gZmx1c2goKSB7XG4gIC8vIERlbGV0ZSBlYWNoIGJ1Y2tldCBiZWZvcmUgcnVubmluZyBpdC4gQSBob29rIG1heSBlbnF1ZXVlIGFub3RoZXIgdXBkYXRlXG4gIC8vIGZvciB0aGlzIGNvbXBvbmVudCwgd2hpY2ggbXVzdCBmaW5pc2ggYmVmb3JlIG5leHRUaWNrIHJlc29sdmVzLlxuICBjb25zdCBwYXNzZXMgPSBuZXcgTWFwPENvbXBvbmVudCwgbnVtYmVyPigpO1xuICBmb3IgKGNvbnN0IFtpbnN0YW5jZSwgdGFza3NdIG9mIHF1ZXVlKSB7XG4gICAgcXVldWUuZGVsZXRlKGluc3RhbmNlKTtcbiAgICBjb25zdCBjb3VudCA9IChwYXNzZXMuZ2V0KGluc3RhbmNlKSA/PyAwKSArIDE7XG4gICAgcGFzc2VzLnNldChpbnN0YW5jZSwgY291bnQpO1xuICAgIGlmIChjb3VudCA+IDEwMCkge1xuICAgICAgaWYgKGNvdW50ID09PSAxMDEpIGhhbmRsZUVycm9yKG5ldyBFcnJvcihcIlJlY3Vyc2l2ZSBjb21wb25lbnQgdXBkYXRlIGxpbWl0IGV4Y2VlZGVkXCIpLCBcInJlbmRlclwiLCBpbnN0YW5jZSk7XG4gICAgICBjb250aW51ZTtcbiAgICB9XG4gICAgdHJ5IHtcbiAgICAgIGlmIChpbnN0YW5jZS4kYWJvcnRDb250cm9sbGVyPy5zaWduYWwuYWJvcnRlZCkgY29udGludWU7XG4gICAgICB1cGRhdGluZyA9IGluc3RhbmNlO1xuICAgICAgY3VycmVudFRhc2tzID0gdGFza3M7XG4gICAgICBydW5UYXNrKGluc3RhbmNlLCBcIm9uQ2hhbmdlc1wiKTtcbiAgICAgIGZvciAoY29uc3QgW2JpbmRpbmcsIHRhc2tdIG9mIHRhc2tzKSB7XG4gICAgICAgIGlmIChpbnN0YW5jZS4kYWJvcnRDb250cm9sbGVyPy5zaWduYWwuYWJvcnRlZCkgYnJlYWs7XG4gICAgICAgIC8vIEEgbnVsbCBlbnRyeSBtYXJrcyBhIGNvbnN1bWVkIGJpbmRpbmcuIFJlcGxhY2luZyBhbiBleGlzdGluZ1xuICAgICAgICAvLyBNYXAgdmFsdWUgZG9lcyBub3QgY2hhbmdlIGl0ZXJhdGlvbiBvcmRlci5cbiAgICAgICAgdGFza3Muc2V0KGJpbmRpbmcsIG51bGwpO1xuICAgICAgICBydW5UYXNrKGluc3RhbmNlLCB0YXNrKTtcbiAgICAgIH1cbiAgICAgIC8vIEEgcHJvcGVydHkgc2V0dGVyIGNhbiBzY2hlZHVsZSBhbm90aGVyIHJlbmRlci4gVGhlIGN1cnJlbnQgdGFza1xuICAgICAgLy8gaXRlcmF0b3IgaXMgZXhoYXVzdGVkLCBzbyBzZW5kIGFueSBuZXcgd29yayB0byB0aGUgbmV4dCBwYXNzLlxuICAgICAgdXBkYXRpbmcgPSB1bmRlZmluZWQ7XG4gICAgICBpZiAoY29tbWl0cykge1xuICAgICAgICBmb3IgKGNvbnN0IHRhc2sgb2YgY29tbWl0cy52YWx1ZXMoKSkge1xuICAgICAgICAgIGlmIChpbnN0YW5jZS4kYWJvcnRDb250cm9sbGVyPy5zaWduYWwuYWJvcnRlZCkgYnJlYWs7XG4gICAgICAgICAgcnVuVGFzayhpbnN0YW5jZSwgdGFzayk7XG4gICAgICAgIH1cbiAgICAgIH1cbiAgICAgIGlmICghaW5zdGFuY2UuJGFib3J0Q29udHJvbGxlcj8uc2lnbmFsLmFib3J0ZWQpIHJ1blRhc2soaW5zdGFuY2UsIFwib25SZW5kZXJcIik7XG4gICAgfSBjYXRjaCAoZXJyb3IpIHtcbiAgICAgIC8vIEV2ZW4gYSB0aHJvd2luZyBsaWZlY3ljbGUgcHJvcGVydHkgbXVzdCBub3Qgc3RyYW5kIHRoZSByZXN0IG9mIHRoZSBxdWV1ZS5cbiAgICAgIGhhbmRsZUVycm9yKGVycm9yLCBcInJlbmRlclwiLCBpbnN0YW5jZSk7XG4gICAgfSBmaW5hbGx5IHtcbiAgICAgIGNvbW1pdHMgPSB1bmRlZmluZWQ7XG4gICAgICB1cGRhdGluZyA9IHVuZGVmaW5lZDtcbiAgICAgIGN1cnJlbnRUYXNrcyA9IHVuZGVmaW5lZDtcbiAgICB9XG4gIH1cbiAgaXNTY2hlZHVsZWQgPSBmYWxzZTtcblxuICBmb3IgKGNvbnN0IGNiIG9mIG5leHRUaWNrQ2FsbGJhY2tzLnNwbGljZSgwKSkgcnVuVGFzayh1bmRlZmluZWQsIGNiKTtcbn1cblxuZnVuY3Rpb24gc2NoZWR1bGUoKSB7XG4gIGlmIChpc1NjaGVkdWxlZCkgcmV0dXJuO1xuICBpc1NjaGVkdWxlZCA9IHRydWU7XG4gIHF1ZXVlTWljcm90YXNrKGZsdXNoKTtcbn1cblxuZXhwb3J0IGZ1bmN0aW9uIHF1ZXVlVXBkYXRlKGluc3RhbmNlOiBDb21wb25lbnQsIHRhc2s6IFRhc2ssIGJpbmRpbmc/OiBvYmplY3QpIHtcbiAgLy8gRGlyZWN0IHZpc2l0b3IgY2FsbHMgbWF5IGhhdmUgbm8gY29tcG9uZW50IHRvIHNjaGVkdWxlLlxuICBpZiAoc3luY01vdW50IHx8ICFpbnN0YW5jZSkge1xuICAgIHRhc2soKTtcbiAgICAvLyBEdXJpbmcgc3luYyBtb3VudCwgd2UgZG9uJ3QgY2FsbCBvbkNoYW5nZXMgb3Igb25SZW5kZXIgaGVyZS5cbiAgICAvLyBvblJlbmRlciBpcyBjYWxsZWQgbWFudWFsbHkgYXQgdGhlIGVuZCBvZiB0cmFuc3BpbGUvYm9vdHN0cmFwLlxuICAgIHJldHVybjtcbiAgfVxuXG4gIC8vIE5ldyBiaW5kaW5ncyBjcmVhdGVkIGJ5IGEgc3RydWN0dXJhbCBkaXJlY3RpdmUgYmVsb25nIHRvIGl0cyByZW5kZXIuXG4gIGlmIChiaW5kaW5nICYmIHVwZGF0aW5nID09PSBpbnN0YW5jZSAmJiBjdXJyZW50VGFza3MuZ2V0KGJpbmRpbmcpICE9PSBudWxsKSB7XG4gICAgY3VycmVudFRhc2tzLnNldChiaW5kaW5nLCB0YXNrKTtcbiAgICByZXR1cm47XG4gIH1cbiAgbGV0IHBlbmRpbmcgPSBxdWV1ZS5nZXQoaW5zdGFuY2UpO1xuICBpZiAoIXBlbmRpbmcpIHF1ZXVlLnNldChpbnN0YW5jZSwgcGVuZGluZyA9IG5ldyBNYXAoKSk7XG4gIHBlbmRpbmcuc2V0KGJpbmRpbmcgPz8ge30sIHRhc2spO1xuXG4gIHNjaGVkdWxlKCk7XG59XG5cbi8vIERPTSB3cml0ZXMgdGhhdCBkZXBlbmQgb24gdGhlIGZpbmFsIGNoaWxkIGxpc3QgKHN1Y2ggYXMgc2VsZWN0aW9uKVxuLy8gbXVzdCBmaW5pc2ggYmVmb3JlIG9uUmVuZGVyLCBldmVuIHdoZW4gb3B0aW9uIHVwZGF0ZXMgZW5xdWV1ZSBtb3JlIHdvcmsuXG5leHBvcnQgZnVuY3Rpb24gcXVldWVDb21taXQoaW5zdGFuY2U6IENvbXBvbmVudCwga2V5OiBvYmplY3QsIHRhc2s6IFRhc2spIHtcbiAgaWYgKHN5bmNNb3VudCkgdGFzaygpO1xuICBlbHNlIGlmICh1cGRhdGluZyA9PT0gaW5zdGFuY2UpIChjb21taXRzID8/PSBuZXcgTWFwKCkpLnNldChrZXksIHRhc2spO1xuICBlbHNlIHF1ZXVlVXBkYXRlKGluc3RhbmNlLCAoKSA9PiBxdWV1ZUNvbW1pdChpbnN0YW5jZSwga2V5LCB0YXNrKSwga2V5KTtcbn1cblxuZXhwb3J0IGZ1bmN0aW9uIGlzUGVuZGluZyhpbnN0YW5jZTogQ29tcG9uZW50LCBiaW5kaW5nOiBvYmplY3QpIHtcbiAgLy8gQ29uc3VsdCB0aGUgYWN0dWFsIHF1ZXVlcyBzbyBkcm9wcGVkIHdvcmsgY2Fubm90IGJsb2NrIGZ1dHVyZSByZW5kZXJzLlxuICByZXR1cm4gISEoY3VycmVudFRhc2tzPy5nZXQoYmluZGluZykgfHwgcXVldWUuZ2V0KGluc3RhbmNlKT8uaGFzKGJpbmRpbmcpKTtcbn1cblxuLy8gTmVzdGVkIGNvbXBvbmVudHMgc2hhcmUgdGhlIGluaXRpYWwgc3luY2hyb25vdXMgcmVuZGVyLiBBIG51bGwgbW91bnRcbi8vIHJlc3RvcmVzIG5vcm1hbCBzY2hlZHVsaW5nIGZvciBlZmZlY3RzIGNyZWF0ZWQgb3V0c2lkZSB0aGF0IHJlbmRlci5cbmV4cG9ydCBmdW5jdGlvbiBpbk1vdW50KGZuOiAoKSA9PiB2b2lkLCBtb3VudDogb2JqZWN0IHwgbnVsbCA9IHt9KSB7XG4gIGNvbnN0IHByZXYgPSBzeW5jTW91bnQ7XG4gIHN5bmNNb3VudCA9IG1vdW50O1xuICB0cnkgeyBmbigpOyB9IGZpbmFsbHkgeyBzeW5jTW91bnQgPSBwcmV2OyB9XG59XG5cbi8qKlxuICogUmV0dXJucyBhIHByb21pc2UgdGhhdCByZXNvbHZlcyBhZnRlciB0aGUgbmV4dCBmcmFtZXdvcmsgdXBkYXRlIGN5Y2xlLlxuICovXG5leHBvcnQgZnVuY3Rpb24gbmV4dFRpY2soKTogUHJvbWlzZTx2b2lkPjtcbmV4cG9ydCBmdW5jdGlvbiBuZXh0VGljayhjYjogVGFzayk6IHZvaWQ7XG5leHBvcnQgZnVuY3Rpb24gbmV4dFRpY2soY2I/OiBUYXNrKTogUHJvbWlzZTx2b2lkPiB8IHZvaWQge1xuICBpZiAoIWNiKSByZXR1cm4gbmV3IFByb21pc2U8dm9pZD4ocmVzb2x2ZSA9PiBuZXh0VGljayhyZXNvbHZlKSk7XG4gIG5leHRUaWNrQ2FsbGJhY2tzLnB1c2goY2IpO1xuICBzY2hlZHVsZSgpO1xufVxuIiwiaW1wb3J0IHR5cGUgeyBDb21wb25lbnQgfSBmcm9tIFwiLi9jb21wb25lbnRcIjtcbmltcG9ydCB7IHRyYWNrRWZmZWN0IH0gZnJvbSBcIi4vZG9tLWxpZmVjeWNsZVwiO1xuaW1wb3J0IHsgc3luY01vdW50LCBxdWV1ZUNvbW1pdCB9IGZyb20gXCIuL3NjaGVkdWxlclwiO1xuaW1wb3J0IHsgU2lnbmFsIH0gZnJvbSBcIi4vc2lnbmFsXCI7XG5cbmNvbnN0IHVwZGF0ZXMgPSBuZXcgV2Vha01hcDxOb2RlLCAoKSA9PiB2b2lkPigpO1xuXG5leHBvcnQgZnVuY3Rpb24gc3luY0NvbnRyb2woZWxlbWVudDogTm9kZSkge1xuICB1cGRhdGVzLmdldChlbGVtZW50KT8uKCk7XG59XG5cbmV4cG9ydCBmdW5jdGlvbiB3YXRjaENvbnRyb2woZWxlbWVudDogTm9kZSwgc3luYzogKCkgPT4gdm9pZCwgZmFsbGJhY2sgPSBmYWxzZSkge1xuICBpZiAoZmFsbGJhY2sgJiYgdXBkYXRlcy5oYXMoZWxlbWVudCkpIHJldHVybjtcbiAgdXBkYXRlcy5zZXQoZWxlbWVudCwgc3luYyk7XG4gIHRyYWNrRWZmZWN0KGVsZW1lbnQsICgpID0+IHVwZGF0ZXMuZGVsZXRlKGVsZW1lbnQpKTtcbn1cblxuLy8gTWFyayBzZWxlY3QgZGVzY2VuZGFudHMgb25jZS4gVW5yZWxhdGVkIHRleHQgYW5kIHN0cnVjdHVyYWwgdXBkYXRlc1xuLy8gc2hvdWxkIG5vdCB3YWxrIHRoZSBlbnRpcmUgRE9NIGFuY2VzdHJ5IGxvb2tpbmcgZm9yIGEgc2VsZWN0LlxuZXhwb3J0IGNvbnN0IHNlbGVjdGlvbiA9IG5ldyBXZWFrU2V0PE5vZGU+KCk7XG5cbi8vIFJlYXBwbHkgdGhlIG1vZGVsIG9uY2UgdGhlIG9wdGlvbiBsaXN0LCBsYWJlbHMgYW5kIHZhbHVlcyBoYXZlIHNldHRsZWQuXG4vLyBJbml0aWFsIG1vdW50aW5nIGFscmVhZHkgc2V0cyB0aGUgdmFsdWUgYWZ0ZXIgcmVuZGVyaW5nIGNoaWxkcmVuLlxuZXhwb3J0IGZ1bmN0aW9uIG9wdGlvbnNDaGFuZ2VkKHBhcmVudDogTm9kZSwgaW5zdGFuY2U6IENvbXBvbmVudCkge1xuICBpZiAoc3luY01vdW50IHx8ICFzZWxlY3Rpb24uaGFzKHBhcmVudCkgfHwgIWluc3RhbmNlKSByZXR1cm47XG4gIGNvbnN0IHNlbGVjdCA9IEVsZW1lbnQucHJvdG90eXBlLmNsb3Nlc3QuY2FsbChwYXJlbnQsIFwic2VsZWN0XCIpO1xuICBpZiAodXBkYXRlcy5oYXMoc2VsZWN0KSkgcXVldWVDb21taXQoaW5zdGFuY2UsIHNlbGVjdCwgKCkgPT4gc3luY0NvbnRyb2woc2VsZWN0KSk7XG59XG5cbmV4cG9ydCBmdW5jdGlvbiBjb250cm9sVmFsdWUoZWxlbWVudDogSFRNTElucHV0RWxlbWVudCB8IEhUTUxUZXh0QXJlYUVsZW1lbnQgfCBIVE1MU2VsZWN0RWxlbWVudCwgdmFsdWU6IHVua25vd24pIHtcbiAgaWYgKGVsZW1lbnQgaW5zdGFuY2VvZiBIVE1MU2VsZWN0RWxlbWVudCAmJiBlbGVtZW50Lm11bHRpcGxlICYmIEFycmF5LmlzQXJyYXkodmFsdWUpKSB7XG4gICAgY29uc3Qgc2VsZWN0ZWQgPSBuZXcgU2V0KHZhbHVlKTtcbiAgICBmb3IgKGNvbnN0IG9wdGlvbiBvZiBBcnJheS5mcm9tKGVsZW1lbnQub3B0aW9ucykpIG9wdGlvbi5zZWxlY3RlZCA9IHNlbGVjdGVkLmhhcyhvcHRpb24udmFsdWUpO1xuICB9IGVsc2Uge1xuICAgIGNvbnN0IG5leHQgPSBTdHJpbmcodmFsdWUgPz8gXCJcIik7XG4gICAgaWYgKChlbGVtZW50IGluc3RhbmNlb2YgSFRNTFNlbGVjdEVsZW1lbnQgfHwgZWxlbWVudC52YWx1ZSAhPT0gbmV4dCkgJiZcbiAgICAgICAgIShlbGVtZW50IGluc3RhbmNlb2YgSFRNTElucHV0RWxlbWVudCAmJiBlbGVtZW50LnR5cGUgPT09IFwiZmlsZVwiICYmIG5leHQpKSB7XG4gICAgICBlbGVtZW50LnZhbHVlID0gbmV4dDtcbiAgICB9XG4gIH1cbn1cblxuZXhwb3J0IGZ1bmN0aW9uIGJpbmRDb250cm9sKGVsZW1lbnQ6IE5vZGUsIHJlYWQ6ICgpID0+IHVua25vd24sIG9ic2VydmU6IChmbjogKCkgPT4gdm9pZCkgPT4gKCkgPT4gdm9pZCkge1xuICBjb25zdCBpbnB1dCA9IGVsZW1lbnQgaW5zdGFuY2VvZiBIVE1MSW5wdXRFbGVtZW50O1xuICBjb25zdCBzZWxlY3QgPSBlbGVtZW50IGluc3RhbmNlb2YgSFRNTFNlbGVjdEVsZW1lbnQ7XG4gIGlmICgoIWlucHV0ICYmICFzZWxlY3QgJiYgIShlbGVtZW50IGluc3RhbmNlb2YgSFRNTFRleHRBcmVhRWxlbWVudCkpIHx8IChpbnB1dCAmJiBlbGVtZW50LnR5cGUgPT09IFwiZmlsZVwiKSkge1xuICAgIHRocm93IG5ldyBFcnJvcihcIkBiaW5kIHJlcXVpcmVzIGEgbm9uLWZpbGUgaW5wdXQsIHRleHRhcmVhIG9yIHNlbGVjdFwiKTtcbiAgfVxuICBsZXQgdGFyZ2V0OiBTaWduYWw8YW55PjtcbiAgbGV0IGNvbXBvc2luZyA9IGZhbHNlO1xuICBsZXQgaW5pdGlhbDogU2lnbmFsPHVua25vd24+IHwgdW5kZWZpbmVkO1xuICBjb25zdCBzeW5jID0gKHZhbHVlOiB1bmtub3duKSA9PiB7XG4gICAgaWYgKGlucHV0ICYmIGVsZW1lbnQudHlwZSA9PT0gXCJjaGVja2JveFwiKSBlbGVtZW50LmNoZWNrZWQgPSAhIXZhbHVlO1xuICAgIGVsc2UgaWYgKGlucHV0ICYmIGVsZW1lbnQudHlwZSA9PT0gXCJyYWRpb1wiKSBlbGVtZW50LmNoZWNrZWQgPSBlbGVtZW50LnZhbHVlID09PSBTdHJpbmcodmFsdWUpO1xuICAgIGVsc2UgaWYgKCFjb21wb3NpbmcpIGNvbnRyb2xWYWx1ZShlbGVtZW50LCBzZWxlY3QgJiYgZWxlbWVudC5tdWx0aXBsZSAmJiAhQXJyYXkuaXNBcnJheSh2YWx1ZSkgPyBbXSA6IHZhbHVlKTtcbiAgfTtcbiAgY29uc3Qgc3RvcCA9IG9ic2VydmUoKCkgPT4ge1xuICAgIC8vIEEgZmFpbGVkIGV4cHJlc3Npb24gbXVzdCBub3QgbGVhdmUgYSBzdGFsZSBvciBub24tc2lnbmFsIHdyaXRlIHRhcmdldC5cbiAgICB0YXJnZXQgPSB1bmRlZmluZWQ7XG4gICAgY29uc3QgbmV4dCA9IHJlYWQoKTtcbiAgICBpZiAoIShuZXh0IGluc3RhbmNlb2YgU2lnbmFsKSB8fCAhbmV4dC53cml0YWJsZSkge1xuICAgICAgdGhyb3cgbmV3IEVycm9yKFwiQGJpbmQgZXhwZWN0cyBhIHdyaXRhYmxlIHNpZ25hbC4gVXNlIEBiaW5kPVxcXCJuYW1lXFxcIiBpbnN0ZWFkIG9mIG5hbWUudmFsdWVcIik7XG4gICAgfVxuICAgIHRhcmdldCA9IG5leHQ7XG4gICAgc3luYyh0YXJnZXQudmFsdWUpO1xuICB9KTtcbiAgdHJhY2tFZmZlY3QoZWxlbWVudCwgc3RvcCk7XG4gIGlmIChzZWxlY3QgfHwgKGlucHV0ICYmIGVsZW1lbnQudHlwZSA9PT0gXCJyYWRpb1wiKSkge1xuICAgIHdhdGNoQ29udHJvbChlbGVtZW50LCAoKSA9PiB7IGlmICh0YXJnZXQpIHN5bmModGFyZ2V0LnBlZWsoKSk7IH0pO1xuICB9XG4gIGNvbnN0IHVwZGF0ZSA9IChldmVudDogRXZlbnQpID0+IHtcbiAgICBpZiAoZXZlbnQudHlwZSA9PT0gXCJjb21wb3NpdGlvbnN0YXJ0XCIpIHtcbiAgICAgIGNvbXBvc2luZyA9IHRydWU7XG4gICAgICBpbml0aWFsID0gdGFyZ2V0O1xuICAgIH1cbiAgICBpZiAoZXZlbnQudHlwZSA9PT0gXCJjb21wb3NpdGlvbmVuZFwiKSB7XG4gICAgICBjb21wb3NpbmcgPSBmYWxzZTtcbiAgICAgIGNvbnN0IGNoYW5nZWQgPSBpbml0aWFsICE9PSB0YXJnZXQ7XG4gICAgICBpbml0aWFsID0gdW5kZWZpbmVkO1xuICAgICAgaWYgKGNoYW5nZWQgJiYgdGFyZ2V0KSByZXR1cm4gc3luYyh0YXJnZXQucGVlaygpKTtcbiAgICB9XG4gICAgaWYgKCF0YXJnZXQgfHwgY29tcG9zaW5nIHx8IChldmVudCBhcyBJbnB1dEV2ZW50KS5pc0NvbXBvc2luZykgcmV0dXJuO1xuICAgIGlmIChpbnB1dCAmJiBlbGVtZW50LnR5cGUgPT09IFwicmFkaW9cIiAmJiAhZWxlbWVudC5jaGVja2VkKSByZXR1cm47XG4gICAgaWYgKGlucHV0ICYmIGVsZW1lbnQudHlwZSA9PT0gXCJjaGVja2JveFwiKSB0YXJnZXQudmFsdWUgPSBlbGVtZW50LmNoZWNrZWQ7XG4gICAgZWxzZSBpZiAoaW5wdXQgJiYgW1wibnVtYmVyXCIsIFwicmFuZ2VcIl0uaW5jbHVkZXMoZWxlbWVudC50eXBlKSkgdGFyZ2V0LnZhbHVlID0gZWxlbWVudC52YWx1ZSA9PT0gXCJcIiA/IG51bGwgOiBOdW1iZXIoZWxlbWVudC52YWx1ZSk7XG4gICAgZWxzZSBpZiAoc2VsZWN0ICYmIGVsZW1lbnQubXVsdGlwbGUpIHRhcmdldC52YWx1ZSA9IEFycmF5LmZyb20oZWxlbWVudC5zZWxlY3RlZE9wdGlvbnMsIG9wdGlvbiA9PiBvcHRpb24udmFsdWUpO1xuICAgIGVsc2UgdGFyZ2V0LnZhbHVlID0gZWxlbWVudC52YWx1ZTtcbiAgfTtcbiAgY29uc3QgZXZlbnRzID0gc2VsZWN0IHx8IChpbnB1dCAmJiBbXCJjaGVja2JveFwiLCBcInJhZGlvXCJdLmluY2x1ZGVzKGVsZW1lbnQudHlwZSkpXG4gICAgPyBbXCJjaGFuZ2VcIl0gOiBbXCJpbnB1dFwiLCBcImNvbXBvc2l0aW9uc3RhcnRcIiwgXCJjb21wb3NpdGlvbmVuZFwiXTtcbiAgZm9yIChjb25zdCBuYW1lIG9mIGV2ZW50cykge1xuICAgIGVsZW1lbnQuYWRkRXZlbnRMaXN0ZW5lcihuYW1lLCB1cGRhdGUpO1xuICAgIHRyYWNrRWZmZWN0KGVsZW1lbnQsICgpID0+IGVsZW1lbnQucmVtb3ZlRXZlbnRMaXN0ZW5lcihuYW1lLCB1cGRhdGUpKTtcbiAgfVxufVxuIiwiaW1wb3J0IHR5cGUgeyBDb21wb25lbnQgfSBmcm9tIFwiLi9jb21wb25lbnRcIjtcbmltcG9ydCB7IG9wdGlvbnNDaGFuZ2VkLCBjb250cm9sVmFsdWUsIHdhdGNoQ29udHJvbCwgc3luY0NvbnRyb2wgfSBmcm9tIFwiLi9jb250cm9sc1wiO1xuXG4vLyBBIHdyaXRlciBiZWxvbmdzIHRvIG9uZSBtb3VudGVkIGF0dHJpYnV0ZS4gS2VlcCB0aGUgb3JpZ2luYWwgbWFya3VwXG4vLyBzZXBhcmF0ZSBmcm9tIHRoZSBwcmV2aW91cyBkeW5hbWljIG91dHB1dCBzbyB1cGRhdGVzIGNhbm5vdCBhY2N1bXVsYXRlLlxuZXhwb3J0IGZ1bmN0aW9uIGF0dHJpYnV0ZVdyaXRlcihlbGVtZW50OiBIVE1MRWxlbWVudCwgbmFtZTogc3RyaW5nLCBvd25lcjogQ29tcG9uZW50KSB7XG4gIGNvbnN0IHsgZ2V0QXR0cmlidXRlLCBzZXRBdHRyaWJ1dGUsIHJlbW92ZUF0dHJpYnV0ZSB9ID0gRWxlbWVudC5wcm90b3R5cGU7XG4gIGNvbnN0IGJhc2VzID0gbmFtZSA9PT0gXCJhdHRyXCIgPyBuZXcgTWFwPHN0cmluZywgc3RyaW5nIHwgbnVsbD4oKSA6IHVuZGVmaW5lZDtcbiAgY29uc3Qgc3R5bGUgPSBuYW1lID09PSBcInN0eWxlXCIgPyBnZXRBdHRyaWJ1dGUuY2FsbChlbGVtZW50LCBuYW1lKSA6IG51bGw7XG4gIGxldCBzZWxlY3RlZDogdW5rbm93bjtcbiAgaWYgKChuYW1lID09PSBcInZhbHVlXCIgfHwgYmFzZXMpICYmIGVsZW1lbnQgaW5zdGFuY2VvZiBIVE1MU2VsZWN0RWxlbWVudCkge1xuICAgIHdhdGNoQ29udHJvbChlbGVtZW50LCAoKSA9PiB7XG4gICAgICBpZiAoIWJhc2VzIHx8IGJhc2VzLmhhcyhcInZhbHVlXCIpKSBjb250cm9sVmFsdWUoZWxlbWVudCwgc2VsZWN0ZWQpO1xuICAgIH0sICEhYmFzZXMpO1xuICB9XG5cbiAgZnVuY3Rpb24gd3JpdGUoa2V5OiBzdHJpbmcsIHZhbHVlOiB1bmtub3duLCBiYXNlPzogc3RyaW5nIHwgbnVsbCkge1xuICAgIGlmIChrZXkuc3RhcnRzV2l0aChcImFyaWEtXCIpICYmIHZhbHVlID09PSBmYWxzZSkgdmFsdWUgPSBcImZhbHNlXCI7XG4gICAgY29uc3QgYWJzZW50ID0gdmFsdWUgPT0gbnVsbCB8fCB2YWx1ZSA9PT0gZmFsc2U7XG4gICAgaWYgKGtleSA9PT0gXCJzdHlsZVwiKSB7XG4gICAgICBpZiAoYWJzZW50KSB2YWx1ZSA9IGJhc2U7XG4gICAgICBlbHNlIGlmICh0eXBlb2YgdmFsdWUgPT09IFwib2JqZWN0XCIpIHtcbiAgICAgICAgaWYgKGJhc2UgPT0gbnVsbCkgcmVtb3ZlQXR0cmlidXRlLmNhbGwoZWxlbWVudCwga2V5KTtcbiAgICAgICAgZWxzZSBzZXRBdHRyaWJ1dGUuY2FsbChlbGVtZW50LCBrZXksIGJhc2UpO1xuICAgICAgICBmb3IgKGNvbnN0IFtwcm9wZXJ0eSwgY3NzXSBvZiBPYmplY3QuZW50cmllcyh2YWx1ZSkpIHtcbiAgICAgICAgICBpZiAoY3NzID09IG51bGwgfHwgY3NzID09PSBmYWxzZSkgY29udGludWU7XG4gICAgICAgICAgY29uc3QgcHJvcCA9IHByb3BlcnR5LnN0YXJ0c1dpdGgoXCItLVwiKSA/IHByb3BlcnR5IDogcHJvcGVydHkucmVwbGFjZSgvW0EtWl0vZywgYyA9PiBcIi1cIiArIGMudG9Mb3dlckNhc2UoKSk7XG4gICAgICAgICAgZWxlbWVudC5zdHlsZS5zZXRQcm9wZXJ0eShwcm9wLCBTdHJpbmcoY3NzKSk7XG4gICAgICAgIH1cbiAgICAgICAgcmV0dXJuO1xuICAgICAgfSBlbHNlIGlmIChiYXNlKSB2YWx1ZSA9IGJhc2UgKyBcIjsgXCIgKyB2YWx1ZTtcbiAgICB9IGVsc2UgaWYgKGtleSA9PT0gXCJjbGFzc1wiICYmIGJhc2UpIHtcbiAgICAgIHZhbHVlID0gYWJzZW50IHx8ICF2YWx1ZSA/IGJhc2UgOiBiYXNlICsgXCIgXCIgKyB2YWx1ZTtcbiAgICB9XG5cbiAgICBpZiAoa2V5ID09PSBcImNoZWNrZWRcIiAmJiBlbGVtZW50IGluc3RhbmNlb2YgSFRNTElucHV0RWxlbWVudCkgZWxlbWVudC5jaGVja2VkID0gIWFic2VudDtcbiAgICBpZiAoa2V5ID09PSBcInZhbHVlXCIgJiYgKGVsZW1lbnQgaW5zdGFuY2VvZiBIVE1MSW5wdXRFbGVtZW50IHx8XG4gICAgICAgIGVsZW1lbnQgaW5zdGFuY2VvZiBIVE1MVGV4dEFyZWFFbGVtZW50IHx8IGVsZW1lbnQgaW5zdGFuY2VvZiBIVE1MU2VsZWN0RWxlbWVudCkpIHtcbiAgICAgIHNlbGVjdGVkID0gYWJzZW50ID8gXCJcIiA6IHZhbHVlO1xuICAgICAgY29udHJvbFZhbHVlKGVsZW1lbnQsIHNlbGVjdGVkKTtcbiAgICB9XG4gICAgY29uc3QgdGV4dCA9IHZhbHVlID09IG51bGwgfHwgdmFsdWUgPT09IGZhbHNlID8gbnVsbCA6IFN0cmluZyh2YWx1ZSk7XG4gICAgaWYgKGdldEF0dHJpYnV0ZS5jYWxsKGVsZW1lbnQsIGtleSkgIT09IHRleHQpIHtcbiAgICAgIGlmICh0ZXh0ID09IG51bGwpIHJlbW92ZUF0dHJpYnV0ZS5jYWxsKGVsZW1lbnQsIGtleSk7XG4gICAgICBlbHNlIHNldEF0dHJpYnV0ZS5jYWxsKGVsZW1lbnQsIGtleSwgdGV4dCk7XG4gICAgfVxuICAgIGlmIChrZXkgPT09IFwidmFsdWVcIikge1xuICAgICAgaWYgKGVsZW1lbnQgaW5zdGFuY2VvZiBIVE1MT3B0aW9uRWxlbWVudCkgb3B0aW9uc0NoYW5nZWQoZWxlbWVudCwgb3duZXIpO1xuICAgICAgZWxzZSBpZiAoZWxlbWVudCBpbnN0YW5jZW9mIEhUTUxJbnB1dEVsZW1lbnQpIHN5bmNDb250cm9sKGVsZW1lbnQpO1xuICAgIH1cbiAgfVxuXG4gIHJldHVybiAodmFsdWU6IHVua25vd24pID0+IHtcbiAgICBpZiAoIWJhc2VzKSByZXR1cm4gd3JpdGUobmFtZSwgdmFsdWUsIHN0eWxlKTtcbiAgICBjb25zdCBhdHRycyA9IHZhbHVlICYmIHR5cGVvZiB2YWx1ZSA9PT0gXCJvYmplY3RcIiA/IHZhbHVlIDoge307XG4gICAgZm9yIChjb25zdCBba2V5LCBiYXNlXSBvZiBiYXNlcykge1xuICAgICAgaWYgKCFPYmplY3QucHJvdG90eXBlLmhhc093blByb3BlcnR5LmNhbGwoYXR0cnMsIGtleSkpIHtcbiAgICAgICAgd3JpdGUoa2V5LCBiYXNlKTtcbiAgICAgICAgYmFzZXMuZGVsZXRlKGtleSk7XG4gICAgICAgIGlmIChrZXkgPT09IFwidmFsdWVcIiAmJiBiYXNlID09IG51bGwpIHtcbiAgICAgICAgICBpZiAoZWxlbWVudCBpbnN0YW5jZW9mIEhUTUxUZXh0QXJlYUVsZW1lbnQpIGVsZW1lbnQudmFsdWUgPSBlbGVtZW50LmRlZmF1bHRWYWx1ZTtcbiAgICAgICAgICBpZiAoZWxlbWVudCBpbnN0YW5jZW9mIEhUTUxTZWxlY3RFbGVtZW50KSB7XG4gICAgICAgICAgICBlbGVtZW50LnNlbGVjdGVkSW5kZXggPSAtMTtcbiAgICAgICAgICAgIGZvciAoY29uc3Qgb3B0aW9uIG9mIEFycmF5LmZyb20oZWxlbWVudC5vcHRpb25zKSkge1xuICAgICAgICAgICAgICBpZiAob3B0aW9uLmRlZmF1bHRTZWxlY3RlZCB8fCAoIWVsZW1lbnQubXVsdGlwbGUgJiYgZWxlbWVudC5zaXplIDw9IDEgJiZcbiAgICAgICAgICAgICAgICAgIGVsZW1lbnQuc2VsZWN0ZWRJbmRleCA8IDAgJiYgIW9wdGlvbi5kaXNhYmxlZCAmJiAhb3B0aW9uLmNsb3Nlc3QoXCJvcHRncm91cFtkaXNhYmxlZF1cIikpKSB7XG4gICAgICAgICAgICAgICAgb3B0aW9uLnNlbGVjdGVkID0gdHJ1ZTtcbiAgICAgICAgICAgICAgfVxuICAgICAgICAgICAgfVxuICAgICAgICAgIH1cbiAgICAgICAgfVxuICAgICAgfVxuICAgIH1cbiAgICBmb3IgKGNvbnN0IFtrZXksIG5leHRdIG9mIE9iamVjdC5lbnRyaWVzKGF0dHJzKSkge1xuICAgICAgaWYgKC9eb24vaS50ZXN0KGtleSkpIGNvbnRpbnVlO1xuICAgICAgaWYgKCFiYXNlcy5oYXMoa2V5KSkgYmFzZXMuc2V0KGtleSwgZ2V0QXR0cmlidXRlLmNhbGwoZWxlbWVudCwga2V5KSk7XG4gICAgICB3cml0ZShrZXksIG5leHQsIGJhc2VzLmdldChrZXkpKTtcbiAgICB9XG4gIH07XG59XG4iLCJpbXBvcnQgeyB0eXBlIEJvdW5kTm9kZSwgZGVzdHJveUluc3RhbmNlLCBkZXN0cm95Tm9kZSwgcmVtb3ZlTm9kZSwgdHJhY2tFZmZlY3QgfSBmcm9tIFwiLi9kb20tbGlmZWN5Y2xlXCI7XG5pbXBvcnQgeyBoYW5kbGVFcnJvciB9IGZyb20gXCIuL2Vycm9yLWhhbmRsZXJcIjtcbmltcG9ydCB0eXBlIHsgUmV1c2VPd25lciB9IGZyb20gXCIuL2tleWVkXCI7XG5pbXBvcnQgdHlwZSB7IFNjb3BlIH0gZnJvbSBcIi4vc2NvcGVcIjtcbmltcG9ydCB7IG5leHRUaWNrIH0gZnJvbSBcIi4vc2NoZWR1bGVyXCI7XG5pbXBvcnQgdHlwZSB7IFRyYW5zcGlsZXIgfSBmcm9tIFwiLi90cmFuc3BpbGVyXCI7XG5pbXBvcnQgdHlwZSB7IENvbXBvbmVudCwgQ29tcG9uZW50Q2xhc3MsIENvbXBvbmVudFJlZ2lzdHJ5IH0gZnJvbSBcIi4vY29tcG9uZW50XCI7XG5pbXBvcnQgeyBUZW1wbGF0ZVBhcnNlciB9IGZyb20gXCIuL3RlbXBsYXRlLXBhcnNlclwiO1xuXG5leHBvcnQgZnVuY3Rpb24gcGFyc2VDb21wb25lbnQoY2xzOiBDb21wb25lbnRDbGFzcykge1xuICByZXR1cm4gbmV3IFRlbXBsYXRlUGFyc2VyKCkucGFyc2UoKGNscyBhcyB0eXBlb2YgQ29tcG9uZW50KS50ZW1wbGF0ZSA/PyBcIlwiKTtcbn1cblxudHlwZSBFbnRyeSA9IENvbXBvbmVudFJlZ2lzdHJ5W3N0cmluZ107XG50eXBlIEZpbmlzaCA9IChjbHM6IENvbXBvbmVudENsYXNzIHwgdW5kZWZpbmVkLCBmYWlsdXJlOiB1bmtub3duLCBzaWxlbnQ6IGJvb2xlYW4pID0+IHZvaWQ7XG5jb25zdCBwZW5kaW5nID0gbmV3IFdlYWtNYXA8RW50cnksIEF0dGVtcHQ+KCk7XG5cbi8vIEEgaGFuZGxlciBjYW4gcmV3cml0ZSB0aGUgc2FtZSBsaXN0IGFmdGVyIGV2ZXJ5IHJlamVjdGlvbi4gQ291bnQgYXR0ZW1wdHNcbi8vIHJhdGhlciB0aGFuIGhvc3RzLCBpc29sYXRpbmcgZGlmZmVyZW50IGFwcHMgYW5kIGRpZmZlcmVudCBpbXBvcnRzLiBTdG9wXG4vLyBmZWVkaW5nIGEgbG9vcCBmb3IgdGhpcyB0dXJuIGJ1dCBrZWVwIGVhY2ggcm93IGVsaWdpYmxlIGZvciBhIGxhdGVyIHJldHJ5LlxuY29uc3QgZmFpbHVyZXMgPSBuZXcgV2Vha01hcDxFbnRyeSwgV2Vha01hcDxvYmplY3QsIFNldDxBdHRlbXB0Pj4+KCk7XG5mdW5jdGlvbiByZXBlYXRlZChlbnRyeTogRW50cnksIG93bmVyOiBvYmplY3QsIGF0dGVtcHQ6IEF0dGVtcHQpIHtcbiAgbGV0IGFwcHMgPSBmYWlsdXJlcy5nZXQoZW50cnkpO1xuICBpZiAoIWFwcHMpIHtcbiAgICBmYWlsdXJlcy5zZXQoZW50cnksIGFwcHMgPSBuZXcgV2Vha01hcCgpKTtcbiAgICBzZXRUaW1lb3V0KCgpID0+IGZhaWx1cmVzLmRlbGV0ZShlbnRyeSkpO1xuICB9XG4gIGxldCBhdHRlbXB0cyA9IGFwcHMuZ2V0KG93bmVyKTtcbiAgaWYgKCFhdHRlbXB0cykgYXBwcy5zZXQob3duZXIsIGF0dGVtcHRzID0gbmV3IFNldCgpKTtcbiAgcmV0dXJuIGF0dGVtcHRzLmFkZChhdHRlbXB0KS5zaXplID4gMTAwO1xufVxuXG4vLyBBIHBlbmRpbmcgaW1wb3J0IGJlbG9uZ3MgdG8gdGhlIHJlZ2lzdHJ5IGVudHJ5LiBEZXRhY2hlZCBob3N0cyB1bnN1YnNjcmliZVxuLy8gaW1tZWRpYXRlbHksIGV2ZW4gd2hlbiB0aGUgbG9hZGVyIG5ldmVyIHNldHRsZXMuXG5jbGFzcyBBdHRlbXB0IGV4dGVuZHMgTWFwPEZpbmlzaCwgVHJhbnNwaWxlcj4ge1xuICAvLyBPbmx5IGxpdmUgcmVnaXN0cnkgZW50cmllcyBvciBob3N0cyBrZWVwIHRoZSBzdWJzY3JpYmVyIG1hcCByZWFjaGFibGUuXG4gIC8vIEtlZXAgdGhlIHN1c3BlbmRlZCBmcmFtZSBzZXBhcmF0ZSBmcm9tIHRoZSBob3N0IGFuZCBpdHMgcmVuZGVyIGNsb3N1cmUuXG4gIHN0YXRpYyBhc3luYyBsb2FkKGVudHJ5OiBFbnRyeSkge1xuICAgIGxldCBjbHM6IENvbXBvbmVudENsYXNzLCBmYWlsdXJlOiB1bmtub3duO1xuICAgIC8vIFRoZSBwdWJsaWMgcmVnaXN0cnkgY2FuIGRyb3AgaXRzIGxhc3QgcmVmZXJlbmNlIHdoaWxlIHRoZSBpbXBvcnQgaXMgcGVuZGluZy5cbiAgICBjb25zdCByZWYgPSB0eXBlb2YgV2Vha1JlZiAhPT0gXCJ1bmRlZmluZWRcIiAmJiBuZXcgV2Vha1JlZihlbnRyeSk7XG4gICAgdHJ5IHtcbiAgICAgIGNvbnN0IHJlcXVlc3QgPSAoZW50cnkuY29tcG9uZW50IGFzICgpID0+IFByb21pc2U8Q29tcG9uZW50Q2xhc3M+KSgpO1xuICAgICAgaWYgKHJlZikgZW50cnkgPSB1bmRlZmluZWQ7XG4gICAgICBjb25zdCBsb2FkZWQgPSBhd2FpdCByZXF1ZXN0O1xuICAgICAgaWYgKHJlZikgZW50cnkgPSByZWYuZGVyZWYoKTtcbiAgICAgIGlmICghZW50cnkpIHJldHVybjtcbiAgICAgIGVudHJ5Lm5vZGVzID0gcGFyc2VDb21wb25lbnQobG9hZGVkKTtcbiAgICAgIGVudHJ5LmNvbXBvbmVudCA9IGxvYWRlZDtcbiAgICAgIGRlbGV0ZSBlbnRyeS5sYXp5O1xuICAgICAgY2xzID0gbG9hZGVkO1xuICAgIH0gY2F0Y2ggKGVycm9yKSB7XG4gICAgICBpZiAocmVmKSBlbnRyeSA9IHJlZi5kZXJlZigpO1xuICAgICAgaWYgKCFlbnRyeSkgcmV0dXJuO1xuICAgICAgLy8gQSBzeW5jaHJvbm91cyB0aHJvdyBtdXN0IHN0aWxsIGxldCB0aGUgcGFyZW50IGZpbmlzaCBtb3VudGluZyBmaXJzdC5cbiAgICAgIGF3YWl0IHVuZGVmaW5lZDtcbiAgICAgIGZhaWx1cmUgPSBlcnJvcjtcbiAgICB9XG4gICAgLy8gQSBoYW5kbGVyIGNhbiBub3cgc3RhcnQgYSBuZXcgYXR0ZW1wdCB3aXRoIGEgZnJlc2ggc2V0IG9mIGhvc3RzLlxuICAgIGNvbnN0IGhvc3RzID0gcGVuZGluZy5nZXQoZW50cnkpO1xuICAgIHBlbmRpbmcuZGVsZXRlKGVudHJ5KTtcbiAgICBmb3IgKGNvbnN0IFtmaW5pc2gsIG93bmVyXSBvZiBob3N0cykgZmluaXNoKGNscywgZmFpbHVyZSwgIWNscyAmJiByZXBlYXRlZChlbnRyeSwgb3duZXIsIGhvc3RzKSk7XG4gICAgaG9zdHMuY2xlYXIoKTtcbiAgfVxufVxuXG4vLyBBIGZhbGxiYWNrIGFuZCBpdHMgcmVwbGFjZW1lbnQgc2hhcmUgb25lIGhvc3QsIGJ1dCBvbmx5IHRoZSByZXNvbHZlZFxuLy8gY29tcG9uZW50IGNhbiBpbnZhbGlkYXRlIHRoZSBvd25pbmcgcm93IG9uIGEgZmFpbGVkIG1vdW50LlxuZXhwb3J0IGZ1bmN0aW9uIG1vdW50TGF6eShcbiAgb3duZXI6IFRyYW5zcGlsZXIsIGVsZW1lbnQ6IEhUTUxFbGVtZW50ICYgQm91bmROb2RlLCBlbnRyeTogRW50cnksIHNjb3BlOiBTY29wZSxcbiAgYnJhbmNoOiBSZXVzZU93bmVyIHwgdW5kZWZpbmVkLFxuICByZW5kZXI6IChjbHM6IENvbXBvbmVudENsYXNzLCBmYWxsYmFjazogYm9vbGVhbiwgYXR0YWNoZWQ6ICgpID0+IGJvb2xlYW4pID0+IHZvaWRcbikge1xuICBjb25zdCBhdHRhY2hlZCA9ICgpID0+IHtcbiAgICBpZiAoZWxlbWVudC4ka2FzcGVyRWZmZWN0cyAhPT0gbnVsbCAmJiBlbGVtZW50LnBhcmVudE5vZGUpIHJldHVybiB0cnVlO1xuICAgIGRlc3Ryb3lOb2RlKGVsZW1lbnQpO1xuICAgIHJldHVybiBmYWxzZTtcbiAgfTtcbiAgaWYgKGVudHJ5LmZhbGxiYWNrKSByZW5kZXIoZW50cnkuZmFsbGJhY2ssIHRydWUsIGF0dGFjaGVkKTtcbiAgaWYgKCFhdHRhY2hlZCgpKSByZXR1cm47XG5cbiAgLy8gQSBxdWV1ZWQgc3RydWN0dXJhbCB1cGRhdGUgY2FuIHJldGlyZSB0aGlzIGhvc3Qgb3IgcmVwbGFjZSBpdHMgYXJndW1lbnRzLlxuICBjb25zdCBmaW5pc2g6IEZpbmlzaCA9IChjbHMsIGVycm9yLCBzaWxlbnQpID0+IHtcbiAgICBpZiAoIWF0dGFjaGVkKCkpIHJldHVybjtcbiAgICBjb25zdCBibG9ja2VyID0gYnJhbmNoPy5ib3VuZGFyeS5ibG9ja2VyO1xuICAgIGlmIChibG9ja2VyKSB7XG4gICAgICAvLyBKb2luIGEgcmV0cnkgYWxyZWFkeSBxdWV1ZWQgYnkgYW5vdGhlciBob3N0LiBPbmNlIHRoZSBsb29wIGxpbWl0XG4gICAgICAvLyB0cmlwcywgd2FpdCBmb3IgdGhhdCB1cGRhdGUgdG8gZmluaXNoIGJlZm9yZSBhbGxvd2luZyBhIG5ldyByZXRyeS5cbiAgICAgIGlmICghY2xzICYmICFzaWxlbnQpIGJyYW5jaC5mYWlsZWQgPSB0cnVlO1xuICAgICAgaWYgKCFibG9ja2VyLmRpc3Bvc2VkKSBuZXh0VGljaygoKSA9PiBmaW5pc2goY2xzLCBlcnJvciwgc2lsZW50KSk7XG4gICAgICByZXR1cm47XG4gICAgfVxuICAgIGlmIChjbHMpIHtcbiAgICAgIHRyeSB7XG4gICAgICAgIGRlc3Ryb3lJbnN0YW5jZShlbGVtZW50KTtcbiAgICAgICAgb3duZXIuZGVzdHJveShlbGVtZW50KTtcbiAgICAgICAgZWxlbWVudC5yZXBsYWNlQ2hpbGRyZW4oKTtcbiAgICAgICAgaWYgKCFhdHRhY2hlZCgpKSByZXR1cm47XG4gICAgICAgIHJlbmRlcihjbHMsIGZhbHNlLCBhdHRhY2hlZCk7XG4gICAgICAgIGF0dGFjaGVkKCk7XG4gICAgICAgIHJldHVybjtcbiAgICAgIH0gY2F0Y2ggKGNhdXNlKSB7XG4gICAgICAgIHJlbW92ZU5vZGUoZWxlbWVudCk7XG4gICAgICAgIGVycm9yID0gY2F1c2U7XG4gICAgICB9XG4gICAgfVxuICAgIGlmIChicmFuY2gpIGJyYW5jaC5mYWlsZWQgPSB0cnVlO1xuICAgIGlmICghc2lsZW50KSBoYW5kbGVFcnJvcihlcnJvciwgXCJyZW5kZXJcIiwgc2NvcGUuZ2V0KFwiJGluc3RhbmNlXCIpKTtcbiAgfTtcbiAgY29uc3QgY3VycmVudCA9IHBlbmRpbmcuZ2V0KGVudHJ5KTtcbiAgY29uc3QgaG9zdHMgPSBjdXJyZW50ID8/IG5ldyBBdHRlbXB0KCk7XG4gIGhvc3RzLnNldChmaW5pc2gsIG93bmVyKTtcbiAgaWYgKCFjdXJyZW50KSB7XG4gICAgcGVuZGluZy5zZXQoZW50cnksIGhvc3RzKTtcbiAgICB2b2lkIEF0dGVtcHQubG9hZChlbnRyeSk7XG4gIH1cbiAgdHJhY2tFZmZlY3QoZWxlbWVudCwgaG9zdHMuZGVsZXRlLmJpbmQoaG9zdHMsIGZpbmlzaCkpO1xufVxuIiwiaW1wb3J0IHR5cGUgeyBDb21wb25lbnQgfSBmcm9tIFwiLi9jb21wb25lbnRcIjtcbmltcG9ydCB7IHN5bmNNb3VudCwgaXNQZW5kaW5nIH0gZnJvbSBcIi4vc2NoZWR1bGVyXCI7XG5pbXBvcnQgeyBpc1F1ZXVlZCB9IGZyb20gXCIuL3NpZ25hbFwiO1xuaW1wb3J0IHsgZGV0YWNoLCBkZXN0cm95Tm9kZSwgdHJhY2tFZmZlY3QsIHR5cGUgQmluZGluZywgdHlwZSBCb3VuZE5vZGUgfSBmcm9tIFwiLi9kb20tbGlmZWN5Y2xlXCI7XG5cbi8vIFN0cnVjdHVyYWwgZGlyZWN0aXZlcyByZW5kZXIgaW50byBhIHJhbmdlIGJldHdlZW4gY29tbWVudHMsIHdoaWxlXG4vLyBvcmRpbmFyeSBjaGlsZHJlbiByZW5kZXIgaW50byBhIERPTSBub2RlLlxuZXhwb3J0IHR5cGUgUmVuZGVyUGFyZW50ID0gTm9kZSB8IEJvdW5kYXJ5O1xuXG4vLyBOYW1lZCBjb250cm9scyBjYW4gc2hhZG93IGFwcGVuZENoaWxkIGFuZCBpbnNlcnRCZWZvcmUgb24gYSBmb3JtLlxuZXhwb3J0IGZ1bmN0aW9uIGFwcGVuZChwYXJlbnQ6IFJlbmRlclBhcmVudCwgbm9kZTogTm9kZSkge1xuICBpZiAocGFyZW50IGluc3RhbmNlb2YgQm91bmRhcnkpIHtcbiAgICBjb25zdCB0YXJnZXQgPSBwYXJlbnQucGFyZW50O1xuICAgIGlmICh0YXJnZXQpIE5vZGUucHJvdG90eXBlLmluc2VydEJlZm9yZS5jYWxsKHRhcmdldCwgbm9kZSwgcGFyZW50LmVuZCk7XG4gIH0gZWxzZSBpZiAocGFyZW50KSBOb2RlLnByb3RvdHlwZS5hcHBlbmRDaGlsZC5jYWxsKHBhcmVudCwgbm9kZSk7XG59XG5cbmV4cG9ydCBjbGFzcyBCb3VuZGFyeSB7XG4gIHJlYWRvbmx5IHN0YXJ0OiBDb21tZW50ICYgQm91bmROb2RlO1xuICBwcml2YXRlIHJlZnJlc2g/OiAoKSA9PiB2b2lkO1xuICBwcml2YXRlIGNsZWFyaW5nID0gZmFsc2U7XG4gIHJlYWRvbmx5IGVuZDogQ29tbWVudDtcblxuICBnZXQgZGlzcG9zZWQoKSB7IHJldHVybiB0aGlzLnN0YXJ0LiRrYXNwZXJFZmZlY3RzID09PSBudWxsOyB9XG5cbiAgLy8gQSBjaGlsZCBtb3VudCBjYW4gdGVhciBkb3duIHRoZSBlbnRpcmUgcmFuZ2UgYmVmb3JlIHNldHVwIHJldHVybnMuXG4gIC8vIFVzZSB0aGUgbWFya2VyJ3Mgbm9ybWFsIGJpbmRpbmcgbGlzdCBmb3IgYm90aCByZWZyZXNoIGFuZCBkaXNwb3NhbC5cbiAgdHJhY2soc3RvcDogQmluZGluZykge1xuICAgIGlmICh0aGlzLmRpc3Bvc2VkKSByZXR1cm4gc3RvcCgpO1xuICAgIHRoaXMuc3RhcnQuJGthc3BlckVuZCA9IHRoaXMuZW5kO1xuICAgIHRoaXMucmVmcmVzaCA9IHN0b3AucnVuO1xuICAgIHRyYWNrRWZmZWN0KHRoaXMuc3RhcnQsIHN0b3ApO1xuICB9XG5cbiAgLy8gQSBzdHJ1Y3R1cmFsIHVwZGF0ZSBtYXkgc3RpbGwgYmUgaW4gdGhlIHNpZ25hbCBxdWV1ZSAoaW5jbHVkaW5nIGFuXG4gIC8vIGVhcmxpZXIgd3JpdGUgaW4gdGhlIHNhbWUgYmF0Y2gpIG9yIHdhaXRpbmcgZm9yIGl0cyBET00gY29tbWl0LlxuICBnZXQgYmxvY2tlcigpOiBCb3VuZGFyeSB8IHVuZGVmaW5lZCB7XG4gICAgLy8gQ2hpbGQgbW91bnQgaG9va3MgbmVlZCBhIGNvbXBsZXRlIGZpcnN0IHJlbmRlciwgZXZlbiBpZiBhbiBvdXRlclxuICAgIC8vIHVwZGF0ZSBpcyBhbHJlYWR5IHdhaXRpbmcgdG8gcmVwbGFjZSBpdC5cbiAgICBpZiAodGhpcy5kaXNwb3NlZCB8fCB0aGlzLmNsZWFyaW5nKSByZXR1cm4gdGhpcztcbiAgICBpZiAoc3luY01vdW50KSByZXR1cm47XG4gICAgaWYgKGlzUGVuZGluZyh0aGlzLm93bmVyLCB0aGlzKSB8fCBpc1F1ZXVlZCh0aGlzLnJlZnJlc2gpKSByZXR1cm4gdGhpcztcbiAgICByZXR1cm4gdGhpcy5vdXRlcj8uYmxvY2tlcjtcbiAgfVxuXG4gIGNvbnN0cnVjdG9yKHBhcmVudDogUmVuZGVyUGFyZW50LCBsYWJlbDogc3RyaW5nID0gXCJib3VuZGFyeVwiLCByZWFkb25seSBvdXRlcj86IEJvdW5kYXJ5LCByZWFkb25seSBvd25lcj86IENvbXBvbmVudCkge1xuICAgIHRoaXMuc3RhcnQgPSBkb2N1bWVudC5jcmVhdGVDb21tZW50KGAke2xhYmVsfS1zdGFydGApO1xuICAgIHRoaXMuZW5kID0gZG9jdW1lbnQuY3JlYXRlQ29tbWVudChgJHtsYWJlbH0tZW5kYCk7XG4gICAgYXBwZW5kKHBhcmVudCwgdGhpcy5zdGFydCk7XG4gICAgYXBwZW5kKHBhcmVudCwgdGhpcy5lbmQpO1xuICB9XG5cbiAgLy8gSG9va3MgbWF5IHdyaXRlIHNpZ25hbHMgcmVhZCBieSB0aGUgc3VidHJlZSBiZWluZyByZW1vdmVkLiBLZXllZFxuICAvLyByb3dzIHRoYXQgc3Vydml2ZSB3aWxsIGJlIHJlZnJlc2hlZCBhZnRlciB0aGUgcmVtb3ZhbCBwYXNzLlxuICByZW1vdmluZyhyZW1vdmU6ICgpID0+IHZvaWQpIHtcbiAgICB0aGlzLmNsZWFyaW5nID0gdHJ1ZTtcbiAgICB0cnkgeyByZW1vdmUoKTsgfSBmaW5hbGx5IHsgdGhpcy5jbGVhcmluZyA9IGZhbHNlOyB9XG4gIH1cblxuICBwdWJsaWMgY2xlYXIoKTogdm9pZCB7XG4gICAgdGhpcy5yZW1vdmluZygoKSA9PiB7XG4gICAgICAvLyBBIGRpc2Nvbm5lY3RlZENhbGxiYWNrIGNhbiByZWluc2VydCBpdHNlbGYgYmVmb3JlIHRoZSBzYW1lIG1hcmtlci5cbiAgICAgIGNvbnN0IG5vZGVzID0gdGhpcy5ub2RlcygpO1xuICAgICAgY29uc3QgcGFyZW50ID0gdGhpcy5wYXJlbnQ7XG4gICAgICBmb3IgKGNvbnN0IGNoaWxkIG9mIG5vZGVzKSBkZXN0cm95Tm9kZShjaGlsZCk7XG4gICAgICBmb3IgKGNvbnN0IGNoaWxkIG9mIG5vZGVzKSBpZiAoY2hpbGQucGFyZW50Tm9kZSA9PT0gcGFyZW50KSBkZXRhY2goY2hpbGQpO1xuICAgIH0pO1xuICB9XG5cbiAgcHVibGljIG5vZGVzKCk6IE5vZGVbXSB7XG4gICAgY29uc3QgcmVzdWx0OiBOb2RlW10gPSBbXTtcbiAgICBsZXQgY3VycmVudCA9IHRoaXMuc3RhcnQubmV4dFNpYmxpbmc7XG4gICAgd2hpbGUgKGN1cnJlbnQgJiYgY3VycmVudCAhPT0gdGhpcy5lbmQpIHtcbiAgICAgIHJlc3VsdC5wdXNoKGN1cnJlbnQpO1xuICAgICAgY3VycmVudCA9IGN1cnJlbnQubmV4dFNpYmxpbmc7XG4gICAgfVxuICAgIHJldHVybiByZXN1bHQ7XG4gIH1cblxuICBwdWJsaWMgZ2V0IHBhcmVudCgpOiBOb2RlIHwgbnVsbCB7XG4gICAgcmV0dXJuIHRoaXMuc3RhcnQucGFyZW50Tm9kZTtcbiAgfVxufVxuIiwiaW1wb3J0IHsgc3luY01vdW50IH0gZnJvbSBcIi4vc2NoZWR1bGVyXCI7XG5pbXBvcnQgeyBCb3VuZGFyeSB9IGZyb20gXCIuL2JvdW5kYXJ5XCI7XG5pbXBvcnQgeyByZW1vdmVOb2RlLCByZWZyZXNoTm9kZSwgcmVmcmVzaENoaWxkcmVuIH0gZnJvbSBcIi4vZG9tLWxpZmVjeWNsZVwiO1xuaW1wb3J0IHR5cGUgeyBTY29wZSB9IGZyb20gXCIuL3Njb3BlXCI7XG5cbi8vIFRoZSBuZWFyZXN0IHJldXNhYmxlIHJvdyBvciBjb25kaXRpb25hbCBvd25zIHJldHJpZXMgb2YgbGF6eSBkZXNjZW5kYW50cy5cbmV4cG9ydCB0eXBlIFJldXNlT3duZXIgPSB7IGJvdW5kYXJ5OiBCb3VuZGFyeTsgZmFpbGVkPzogYm9vbGVhbiB9O1xuZXhwb3J0IHR5cGUgUm93ID0gUmV1c2VPd25lciAmIHsgc2NvcGU6IFNjb3BlOyBjb250ZW50OiBOb2RlIHwgQm91bmRhcnkgfTtcblxuLy8gTmF0aXZlIG1vdmVzIHByZXNlcnZlIGxpdmUgaW5wdXQgZm9jdXMgYW5kIGlmcmFtZSBzdGF0ZSBvbiByZW9yZGVyLlxuZnVuY3Rpb24gbW92ZShwYXJlbnQ6IE5vZGUsIG5vZGU6IE5vZGUsIGJlZm9yZTogTm9kZSkge1xuICBpZiAobm9kZS5wYXJlbnROb2RlID09PSBwYXJlbnQgJiYgXCJtb3ZlQmVmb3JlXCIgaW4gcGFyZW50ICYmIHR5cGVvZiBwYXJlbnQubW92ZUJlZm9yZSA9PT0gXCJmdW5jdGlvblwiKSB7XG4gICAgcGFyZW50Lm1vdmVCZWZvcmUobm9kZSwgYmVmb3JlKTtcbiAgfSBlbHNlIE5vZGUucHJvdG90eXBlLmluc2VydEJlZm9yZS5jYWxsKHBhcmVudCwgbm9kZSwgYmVmb3JlKTtcbn1cblxuZnVuY3Rpb24gcmVtb3ZlKGNvbnRlbnQ6IFJvd1tcImNvbnRlbnRcIl0pIHtcbiAgaWYgKGNvbnRlbnQgaW5zdGFuY2VvZiBCb3VuZGFyeSkge1xuICAgIGNvbnRlbnQuY2xlYXIoKTtcbiAgICBjb250ZW50LnN0YXJ0LnJlbW92ZSgpO1xuICAgIGNvbnRlbnQuZW5kLnJlbW92ZSgpO1xuICB9IGVsc2UgcmVtb3ZlTm9kZShjb250ZW50KTtcbn1cblxuLy8gQSBub3JtYWwgcm93IG93bnMgb25lIG5vZGUuIFdyYXBwZXJsZXNzIHJvd3Mgb3duIGEgcmFuZ2UsIGluY2x1ZGluZyBhbnlcbi8vIG1hcmtlcnMgYWRkZWQgYnkgbmVzdGVkIHN0cnVjdHVyYWwgZGlyZWN0aXZlcyBhZnRlciB0aGUgaW5pdGlhbCByZW5kZXIuXG5leHBvcnQgZnVuY3Rpb24gcmVjb25jaWxlKFxuICBib3VuZGFyeTogQm91bmRhcnksXG4gIG1vdW50ZWQ6IE1hcDx1bmtub3duLCBSb3c+LFxuICBwZW5kaW5nOiBNYXA8dW5rbm93biwgU2NvcGU+LFxuICBncm91cGVkOiBib29sZWFuLFxuICByZW5kZXI6IChzY29wZTogU2NvcGUsIHBhcmVudDogQm91bmRhcnksIHJvdzogUm93KSA9PiBOb2RlXG4pIHtcbiAgYm91bmRhcnkucmVtb3ZpbmcoKCkgPT4ge1xuICAgIGZvciAoY29uc3QgW2tleSwgcm93XSBvZiBtb3VudGVkKSB7XG4gICAgICBpZiAoYm91bmRhcnkuZGlzcG9zZWQpIHJldHVybjtcbiAgICAgIC8vIEEgcmVqZWN0ZWQgbGF6eSBtb3VudCBjYW4gcmVtb3ZlIGEgaG9zdCBiZXR3ZWVuIGxpc3QgdXBkYXRlcy5cbiAgICAgIGlmIChyb3cuZmFpbGVkIHx8ICFwZW5kaW5nLmhhcyhrZXkpIHx8ICghKHJvdy5jb250ZW50IGluc3RhbmNlb2YgQm91bmRhcnkpICYmICFyb3cuY29udGVudC5wYXJlbnROb2RlKSkge1xuICAgICAgICBtb3VudGVkLmRlbGV0ZShrZXkpO1xuICAgICAgICByZW1vdmUocm93LmNvbnRlbnQpO1xuICAgICAgfVxuICAgIH1cbiAgfSk7XG5cbiAgbGV0IGZhaWx1cmU6IHsgZXJyb3I6IHVua25vd24gfSB8IHVuZGVmaW5lZDtcbiAgbGV0IGN1cnNvcjogTm9kZSA9IGJvdW5kYXJ5LnN0YXJ0O1xuICBmb3IgKGNvbnN0IFtrZXksIHNjb3BlXSBvZiBwZW5kaW5nKSB7XG4gICAgaWYgKGJvdW5kYXJ5LmRpc3Bvc2VkKSByZXR1cm47XG4gICAgbGV0IHJvdyA9IG1vdW50ZWQuZ2V0KGtleSk7XG4gICAgaWYgKHJvdykge1xuICAgICAgT2JqZWN0LmFzc2lnbihyb3cuc2NvcGUudmFsdWVzLCBzY29wZS52YWx1ZXMpO1xuICAgICAgY29uc3QgY29udGVudCA9IHJvdy5jb250ZW50O1xuICAgICAgaWYgKGNvbnRlbnQgaW5zdGFuY2VvZiBCb3VuZGFyeSkgcmVmcmVzaENoaWxkcmVuKGNvbnRlbnQuc3RhcnQubmV4dFNpYmxpbmcsIGNvbnRlbnQuZW5kKTtcbiAgICAgIGVsc2UgcmVmcmVzaE5vZGUoY29udGVudCk7XG4gICAgfSBlbHNlIHtcbiAgICAgIGNvbnN0IGdyb3VwID0gZ3JvdXBlZCAmJiBuZXcgQm91bmRhcnkoYm91bmRhcnksIFwicm93XCIpO1xuICAgICAgdHJ5IHtcbiAgICAgICAgY29uc3QgdGFyZ2V0ID0gZ3JvdXAgfHwgYm91bmRhcnk7XG4gICAgICAgIHJvdyA9IHsgc2NvcGU6IHNjb3BlLCBjb250ZW50OiB0YXJnZXQsIGJvdW5kYXJ5OiBib3VuZGFyeSB9O1xuICAgICAgICBjb25zdCBub2RlID0gcmVuZGVyKHNjb3BlLCB0YXJnZXQsIHJvdyk7XG4gICAgICAgIGlmICghZ3JvdXApIHJvdy5jb250ZW50ID0gbm9kZTtcbiAgICAgICAgbW91bnRlZC5zZXQoa2V5LCByb3cpO1xuICAgICAgfSBjYXRjaCAoZXJyb3IpIHtcbiAgICAgICAgaWYgKGdyb3VwKSByZW1vdmUoZ3JvdXApO1xuICAgICAgICBpZiAoc3luY01vdW50KSB0aHJvdyBlcnJvcjtcbiAgICAgICAgLy8gQSBmYWlsZWQgcmV0cnkgbXVzdCBub3Qgc3RyYW5kIGxhdGVyIHJvd3Mgd2l0aCBzdGFsZSBzY29wZXMuXG4gICAgICAgIGZhaWx1cmUgPz89IHsgZXJyb3I6IGVycm9yIH07XG4gICAgICAgIGNvbnRpbnVlO1xuICAgICAgfVxuICAgIH1cbiAgICBpZiAoYm91bmRhcnkuZGlzcG9zZWQpIHJldHVybjtcblxuICAgIGNvbnN0IGNvbnRlbnQgPSByb3cuY29udGVudDtcbiAgICBjb25zdCBiZWZvcmUgPSBjdXJzb3IubmV4dFNpYmxpbmc7XG4gICAgaWYgKGNvbnRlbnQgaW5zdGFuY2VvZiBCb3VuZGFyeSkge1xuICAgICAgaWYgKGJlZm9yZSAhPT0gY29udGVudC5zdGFydCkge1xuICAgICAgICBmb3IgKGNvbnN0IG5vZGUgb2YgW2NvbnRlbnQuc3RhcnQsIC4uLmNvbnRlbnQubm9kZXMoKSwgY29udGVudC5lbmRdKSB7XG4gICAgICAgICAgaWYgKGJvdW5kYXJ5LmRpc3Bvc2VkKSByZXR1cm47XG4gICAgICAgICAgbW92ZShib3VuZGFyeS5wYXJlbnQsIG5vZGUsIGJlZm9yZSk7XG4gICAgICAgIH1cbiAgICAgIH1cbiAgICAgIGN1cnNvciA9IGNvbnRlbnQuZW5kO1xuICAgIH0gZWxzZSB7XG4gICAgICBpZiAoYmVmb3JlICE9PSBjb250ZW50KSBtb3ZlKGJvdW5kYXJ5LnBhcmVudCwgY29udGVudCwgYmVmb3JlKTtcbiAgICAgIGN1cnNvciA9IGNvbnRlbnQ7XG4gICAgfVxuICB9XG4gIGlmIChmYWlsdXJlKSB0aHJvdyBmYWlsdXJlLmVycm9yO1xufVxuIiwiaW1wb3J0IHR5cGUgeyBBdHRyaWJ1dGUsIEVsZW1lbnQsIEtOb2RlIH0gZnJvbSBcIi4vdHlwZXMvbm9kZXNcIjtcblxuY2xhc3MgQmluZGluZ3Mge1xuICBwcml2YXRlIHNvdXJjZTogQXR0cmlidXRlW107XG4gIHByaXZhdGUgbmFtZXM6IHN0cmluZ1tdO1xuXG4gIGNvbnN0cnVjdG9yKHByaXZhdGUgdGFnOiBzdHJpbmcsIGF0dHJpYnV0ZXM6IEF0dHJpYnV0ZVtdKSB7XG4gICAgdGhpcy5zb3VyY2UgPSBhdHRyaWJ1dGVzLnNsaWNlKCk7XG4gICAgdGhpcy5uYW1lcyA9IGF0dHJpYnV0ZXMubWFwKGF0dHIgPT4gYXR0ci5uYW1lKTtcbiAgfVxuXG4gIC8vIFRlbXBsYXRlUGFyc2VyIGV4cG9zZXMgbXV0YWJsZSBub2Rlcy4gVmFsdWVzIGNhbiBjaGFuZ2UgaW4gcGxhY2UsIGJ1dFxuICAvLyBjaGFuZ2luZyBhIGRpcmVjdGl2ZSBuYW1lIG9yIHJlcGxhY2luZyBhbiBhdHRyaWJ1dGUgbmVlZHMgYSBuZXcgcGxhbi5cbiAgbWF0Y2hlcyhub2RlOiBFbGVtZW50KSB7XG4gICAgaWYgKG5vZGUubmFtZSAhPT0gdGhpcy50YWcgfHwgdGhpcy5zb3VyY2UubGVuZ3RoICE9PSBub2RlLmF0dHJpYnV0ZXMubGVuZ3RoKSByZXR1cm4gZmFsc2U7XG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCB0aGlzLnNvdXJjZS5sZW5ndGg7IGkrKykge1xuICAgICAgaWYgKHRoaXMuc291cmNlW2ldICE9PSBub2RlLmF0dHJpYnV0ZXNbaV0gfHwgdGhpcy5uYW1lc1tpXSAhPT0gdGhpcy5zb3VyY2VbaV0ubmFtZSkgcmV0dXJuIGZhbHNlO1xuICAgIH1cbiAgICByZXR1cm4gdHJ1ZTtcbiAgfVxuXG4gIHBsYWluOiBBdHRyaWJ1dGVbXSA9IFtdO1xuICBzaG9ydGhhbmQ6IEF0dHJpYnV0ZVtdID0gW107XG4gIGV2ZW50czogQXR0cmlidXRlW10gPSBbXTtcbiAgYXJnczogQXR0cmlidXRlW10gPSBbXTtcbiAgZGlyZWN0aXZlczogUmVjb3JkPHN0cmluZywgQXR0cmlidXRlPiA9IE9iamVjdC5jcmVhdGUobnVsbCk7XG59XG5cbmNvbnN0IGVtcHR5ID0gbmV3IEJpbmRpbmdzKFwiXCIsIFtdKTtcbmNvbnN0IGNhY2hlID0gbmV3IFdlYWtNYXA8RWxlbWVudCwgQmluZGluZ3M+KCk7XG5jb25zdCByZXNlcnZlZCA9IG5ldyBTZXQoW1wiQGlmXCIsIFwiQGVsc2VpZlwiLCBcIkBlbHNlXCIsIFwiQGVhY2hcIiwgXCJAbGV0XCIsIFwiQGtleVwiLCBcIkByZWZcIiwgXCJAYmluZFwiLCBcIkBzbG90XCJdKTtcblxuLy8gVGVtcGxhdGUgbm9kZXMgYXJlIHNoYXJlZCBhY3Jvc3Mgcm93cyBhbmQgaW5zdGFuY2VzLiBPbmx5IGNsYXNzaWZ5IHN5bnRheFxuLy8gaGVyZS4gU2NvcGVzLCBleHByZXNzaW9uIHJlc3VsdHMgYW5kIGRpc3Bvc2VycyBiZWxvbmcgdG8gaW5kaXZpZHVhbCBtb3VudHMuXG5leHBvcnQgZnVuY3Rpb24gYmluZGluZ3Mobm9kZTogRWxlbWVudCkge1xuICBpZiAoIW5vZGUuYXR0cmlidXRlcy5sZW5ndGgpIHJldHVybiBlbXB0eTtcbiAgbGV0IHJlc3VsdCA9IGNhY2hlLmdldChub2RlKTtcbiAgaWYgKHJlc3VsdD8ubWF0Y2hlcyhub2RlKSkgcmV0dXJuIHJlc3VsdDtcbiAgcmVzdWx0ID0gbmV3IEJpbmRpbmdzKG5vZGUubmFtZSwgbm9kZS5hdHRyaWJ1dGVzIGFzIEF0dHJpYnV0ZVtdKTtcbiAgZm9yIChjb25zdCBhdHRyIG9mIG5vZGUuYXR0cmlidXRlcyBhcyBBdHRyaWJ1dGVbXSkge1xuICAgIGNvbnN0IG5hbWUgPSBhdHRyLm5hbWU7XG4gICAgaWYgKCFuYW1lLnN0YXJ0c1dpdGgoXCJAXCIpKSByZXN1bHQucGxhaW4ucHVzaChhdHRyKTtcbiAgICBlbHNlIGlmIChuYW1lLnN0YXJ0c1dpdGgoXCJAb246XCIpKSByZXN1bHQuZXZlbnRzLnB1c2goYXR0cik7XG4gICAgZWxzZSBpZiAobmFtZS5zdGFydHNXaXRoKFwiQDpcIikpIHJlc3VsdC5hcmdzLnB1c2goYXR0cik7XG4gICAgZWxzZSBpZiAocmVzZXJ2ZWQuaGFzKG5hbWUpIHx8IChub2RlLm5hbWUgPT09IFwic2xvdFwiICYmIG5hbWUgPT09IFwiQG5hbWVcIikpIHtcbiAgICAgIHJlc3VsdC5kaXJlY3RpdmVzW25hbWVdID8/PSBhdHRyO1xuICAgIH0gZWxzZSByZXN1bHQuc2hvcnRoYW5kLnB1c2goYXR0cik7XG4gIH1cbiAgY2FjaGUuc2V0KG5vZGUsIHJlc3VsdCk7XG4gIHJldHVybiByZXN1bHQ7XG59XG5cbmV4cG9ydCBmdW5jdGlvbiBjYXB0dXJlU2xvdHMoY2hpbGRyZW46IEtOb2RlW10pIHtcbiAgY29uc3Qgc2xvdHM6IFJlY29yZDxzdHJpbmcsIEtOb2RlW10+ID0gT2JqZWN0LmNyZWF0ZShudWxsKTtcbiAgc2xvdHMuZGVmYXVsdCA9IFtdO1xuICBmb3IgKGNvbnN0IGNoaWxkIG9mIGNoaWxkcmVuKSB7XG4gICAgY29uc3QgYXR0ciA9IGNoaWxkLnR5cGUgPT09IFwiZWxlbWVudFwiICYmIGJpbmRpbmdzKGNoaWxkIGFzIEVsZW1lbnQpLmRpcmVjdGl2ZXNbXCJAc2xvdFwiXTtcbiAgICBjb25zdCBuYW1lID0gYXR0ciA/IGF0dHIudmFsdWUgOiBcImRlZmF1bHRcIjtcbiAgICAoc2xvdHNbbmFtZV0gPz89IFtdKS5wdXNoKGNoaWxkKTtcbiAgfVxuICByZXR1cm4gc2xvdHM7XG59XG4iLCJpbXBvcnQgeyBhYm9ydE93bmVyIH0gZnJvbSBcIi4vYWJvcnRcIjtcbmltcG9ydCB7IGJpbmRpbmdFcnJvciwgZWxlbWVudEVycm9yIH0gZnJvbSBcIi4vZGlhZ25vc3RpY3NcIjtcbmltcG9ydCB7IHR5cGUgQm91bmROb2RlLCB0cmFja0VmZmVjdCwgcmVmcmVzaENoaWxkcmVuLCBkZXN0cm95SW5zdGFuY2UsIGRlc3Ryb3lOb2RlLCByZW1vdmVOb2RlIH0gZnJvbSBcIi4vZG9tLWxpZmVjeWNsZVwiO1xuaW1wb3J0IHsgYmluZGluZ0ZhaWxlZCwga2V5ZWRBcmdzLCB0eXBlIENvbXBvbmVudCwgdHlwZSBDb21wb25lbnRDbGFzcywgdHlwZSBDb21wb25lbnRSZWdpc3RyeSB9IGZyb20gXCIuL2NvbXBvbmVudFwiO1xuaW1wb3J0IHsgVGVtcGxhdGVJbnRlcnByZXRlciB9IGZyb20gXCIuL2ludGVycHJldGVyXCI7XG5pbXBvcnQgeyBSb3V0ZXIsIFJvdXRlQ29uZmlnLCB0ZW1wbGF0ZVJvdXRlcyB9IGZyb20gXCIuL3JvdXRlclwiO1xuaW1wb3J0IHsgU2NvcGUsIENhbGxiYWNrU2NvcGUsIExvY2FsU2NvcGUgfSBmcm9tIFwiLi9zY29wZVwiO1xuaW1wb3J0IHsgYmluZEV2ZW50IH0gZnJvbSBcIi4vZXZlbnRzXCI7XG5pbXBvcnQgeyBhdHRyaWJ1dGVXcml0ZXIgfSBmcm9tIFwiLi9hdHRyaWJ1dGVzXCI7XG5pbXBvcnQgeyBiaW5kQ29udHJvbCwgc2VsZWN0aW9uLCBvcHRpb25zQ2hhbmdlZCwgc3luY0NvbnRyb2wgfSBmcm9tIFwiLi9jb250cm9sc1wiO1xuaW1wb3J0IHsgZWZmZWN0LCByZXRhaW5EZXBlbmRlbmNpZXMsIHVudHJhY2tlZCB9IGZyb20gXCIuL3NpZ25hbFwiO1xuaW1wb3J0IHsgcGFyc2VDb21wb25lbnQsIG1vdW50TGF6eSB9IGZyb20gXCIuL2xhenlcIjtcbmltcG9ydCB7IHJlY29uY2lsZSwgdHlwZSBSZXVzZU93bmVyLCB0eXBlIFJvdyB9IGZyb20gXCIuL2tleWVkXCI7XG5pbXBvcnQgeyBhcHBlbmQsIEJvdW5kYXJ5LCB0eXBlIFJlbmRlclBhcmVudCB9IGZyb20gXCIuL2JvdW5kYXJ5XCI7XG5pbXBvcnQgeyBiaW5kaW5ncywgY2FwdHVyZVNsb3RzIH0gZnJvbSBcIi4vdGVtcGxhdGUtYmluZGluZ3NcIjtcbmltcG9ydCB7IHF1ZXVlVXBkYXRlLCBpbk1vdW50LCBzeW5jTW91bnQsIHVwZGF0aW5nIH0gZnJvbSBcIi4vc2NoZWR1bGVyXCI7XG5pbXBvcnQgKiBhcyBLRXJyb3JDb2RlIGZyb20gXCIuL3R5cGVzL2NvZGVzXCI7XG5pbXBvcnQgeyBLYXNwZXJFcnJvciwgS0Vycm9yQ29kZVR5cGUgfSBmcm9tIFwiLi90eXBlcy9lcnJvclwiO1xuaW1wb3J0IHsgb2JzZXJ2ZVJlc3VsdCwgaGFuZGxlRXJyb3IsIHR5cGUgRXJyb3JIYW5kbGVyRm4gfSBmcm9tIFwiLi9lcnJvci1oYW5kbGVyXCI7XG5pbXBvcnQgKiBhcyBLTm9kZSBmcm9tIFwiLi90eXBlcy9ub2Rlc1wiO1xuXG4vLyBEaWZmZXJlbnQgYXBwcyBjYW4gc3luY2hyb25vdXNseSBjbGFpbSB0aGUgc2FtZSByb290IGR1cmluZyBjb25zdHJ1Y3Rpb25cbi8vIG9yIHRlYXJkb3duLiBPbmx5IHRoZSBsYXRlc3QgbW91bnQgbWF5IHJlcGxhY2UgaXRzIGNoaWxkcmVuLlxuY29uc3QgbW91bnRzID0gbmV3IFdlYWtNYXA8UmVuZGVyUGFyZW50LCBvYmplY3Q+KCk7XG5cbmZ1bmN0aW9uIGluc3RhbmNlU2NvcGUoZW50aXR5OiBvYmplY3QsIHBhcmVudD86IFNjb3BlKSB7XG4gIGNvbnN0IHNjb3BlID0gbmV3IFNjb3BlKHBhcmVudCwgZW50aXR5KTtcbiAgc2NvcGUuY2FsbGVyID0gcGFyZW50O1xuICBzY29wZS5zZXQoXCIkaW5zdGFuY2VcIiwgZW50aXR5KTtcbiAgcmV0dXJuIHNjb3BlO1xufVxuXG5mdW5jdGlvbiBxdWV1ZVN0cnVjdHVyZShib3VuZGFyeTogQm91bmRhcnksIHRhc2s6ICgpID0+IHZvaWQpIHtcbiAgY29uc3QgaW5zdGFuY2UgPSBib3VuZGFyeS5vd25lcjtcbiAgcXVldWVVcGRhdGUoaW5zdGFuY2UsICgpID0+IHtcbiAgICBpZiAoYm91bmRhcnkuZGlzcG9zZWQgfHwgYm91bmRhcnkub3V0ZXI/LmJsb2NrZXIpIHJldHVybjtcbiAgICB0YXNrKCk7XG4gICAgaWYgKCFib3VuZGFyeS5kaXNwb3NlZCkgb3B0aW9uc0NoYW5nZWQoYm91bmRhcnkucGFyZW50LCBpbnN0YW5jZSk7XG4gIH0sIGJvdW5kYXJ5KTtcbn1cblxuZnVuY3Rpb24gY2xhaW0oY29udGFpbmVyOiBCb3VuZE5vZGUpIHtcbiAgaWYgKGNvbnRhaW5lci4ka2FzcGVyRWZmZWN0cyA9PT0gbnVsbCkgZGVsZXRlIGNvbnRhaW5lci4ka2FzcGVyRWZmZWN0cztcbiAgY29uc3QgdG9rZW4gPSB7fTtcbiAgbW91bnRzLnNldChjb250YWluZXIsIHRva2VuKTtcbiAgcmV0dXJuIHRva2VuO1xufVxuXG5mdW5jdGlvbiBkaXNwb3NlZChwYXJlbnQ/OiBCb3VuZE5vZGUgfCBCb3VuZGFyeSkge1xuICByZXR1cm4gcGFyZW50IGluc3RhbmNlb2YgQm91bmRhcnkgPyBwYXJlbnQuZGlzcG9zZWQgOiBwYXJlbnQ/LiRrYXNwZXJFZmZlY3RzID09PSBudWxsO1xufVxuXG5mdW5jdGlvbiBpbnNlcnQocGFyZW50OiBSZW5kZXJQYXJlbnQsIGNoaWxkOiBCb3VuZE5vZGUsIHRva2VuPzogb2JqZWN0KSB7XG4gIC8vIEEgYmluZGluZyBvciBjb21wb25lbnQgYXJndW1lbnQgY2FuIHJlcGxhY2UgaXRzIG93biBtb3VudCBiZWZvcmUgdGhlXG4gIC8vIG5ldyBjaGlsZCBoYXMgYmVlbiBpbnNlcnRlZCBhbmQgYmVjb21lIHZpc2libGUgdG8gbm9ybWFsIHRlYXJkb3duLlxuICBpZiAoZGlzcG9zZWQocGFyZW50KSB8fCAodG9rZW4gJiYgbW91bnRzLmdldChwYXJlbnQpICE9PSB0b2tlbikpIHtcbiAgICBkZXN0cm95Tm9kZShjaGlsZCk7XG4gICAgcmV0dXJuIGZhbHNlO1xuICB9XG4gIGFwcGVuZChwYXJlbnQsIGNoaWxkKTtcbiAgcmV0dXJuIGNoaWxkLiRrYXNwZXJFZmZlY3RzICE9PSBudWxsO1xufVxuXG50eXBlIElmRWxzZU5vZGUgPSBbS05vZGUuRWxlbWVudDxSZW5kZXJQYXJlbnQ+LCBLTm9kZS5BdHRyaWJ1dGUsIEtOb2RlLkF0dHJpYnV0ZT9dO1xudHlwZSBCcmFuY2ggPSBSZXVzZU93bmVyICYgeyBzY29wZTogU2NvcGU7IG1hdGNoOiBJZkVsc2VOb2RlIH07XG5cbmV4cG9ydCBjbGFzcyBUcmFuc3BpbGVyIGltcGxlbWVudHMgS05vZGUuS05vZGVWaXNpdG9yPHZvaWQsIFJlbmRlclBhcmVudD4ge1xuICBwcml2YXRlIGJyYW5jaD86IFJldXNlT3duZXI7XG4gIHByaXZhdGUgaW50ZXJwcmV0ZXIgPSBuZXcgVGVtcGxhdGVJbnRlcnByZXRlcigpO1xuICBwdWJsaWMgcmVnaXN0cnk6IENvbXBvbmVudFJlZ2lzdHJ5O1xuICBwdWJsaWMgbW9kZTogXCJkZXZlbG9wbWVudFwiIHwgXCJwcm9kdWN0aW9uXCIgPSBcImRldmVsb3BtZW50XCI7XG5cbiAgcmVhZG9ubHkgb25FcnJvcj86IEVycm9ySGFuZGxlckZuO1xuXG4gIGNvbnN0cnVjdG9yKG9wdGlvbnM/OiB7IHJlZ2lzdHJ5OiBDb21wb25lbnRSZWdpc3RyeTsgb25FcnJvcj86IEVycm9ySGFuZGxlckZuIH0pIHtcbiAgICB0aGlzLm9uRXJyb3IgPSBvcHRpb25zPy5vbkVycm9yO1xuICAgIHRoaXMucmVnaXN0cnkgPSB7IHJvdXRlcjogeyBjb21wb25lbnQ6IFJvdXRlciB9LCAuLi5vcHRpb25zPy5yZWdpc3RyeSB9O1xuICB9XG5cbiAgLy8gQWxsIG1vdW50IHBhdGhzLCBpbmNsdWRpbmcgZGV2IGhvdCByZXBsYWNlbWVudCwgZW50ZXIgaGVyZS4gVGhlIGxleGljYWxcbiAgLy8gcGFyZW50IGNhbiBkaWZmZXIgZnJvbSB0aGUgYWN0aXZlIHNjb3BlIHdoZW4gYSBsYXp5IGltcG9ydCByZXNvbHZlcy5cbiAgcHJpdmF0ZSByZW5kZXJDb21wb25lbnRJbnN0YW5jZShcbiAgICBpbnN0YW5jZTogQ29tcG9uZW50ICYgeyAkc2xvdHM/OiBSZWNvcmQ8c3RyaW5nLCB1bmtub3duPiB9LFxuICAgIG5vZGVzOiBLTm9kZS5LTm9kZVtdLFxuICAgIGVsZW1lbnQ6IEhUTUxFbGVtZW50LFxuICAgIHBhcmVudD86IFNjb3BlLFxuICAgIHNsb3RzPzogUmVjb3JkPHN0cmluZywgdW5rbm93bj4sXG4gICAgYnJhbmNoID0gdGhpcy5icmFuY2hcbiAgKTogdm9pZCB7XG4gICAgbGV0IHJlbmRlcmluZyA9IGZhbHNlLCBwZW5kaW5nID0gZmFsc2U7XG4gICAgY29uc3QgY3JlYXRlZEluID0gcGFyZW50ICYmIHN5bmNNb3VudDtcbiAgICBjb25zdCByZW5kZXIgPSAoaW5pdGlhbDogYm9vbGVhbikgPT4gdW50cmFja2VkKCgpID0+IHRoaXMucmVuZGVySW4odGhpcy5pbnRlcnByZXRlci5zY29wZSwgYnJhbmNoLCAoKSA9PiB7XG4gICAgICBjb25zdCBzaWduYWwgPSBpbnN0YW5jZS4kYWJvcnRDb250cm9sbGVyPy5zaWduYWw7XG4gICAgICBpZiAoc2lnbmFsPy5hYm9ydGVkKSByZXR1cm47XG4gICAgICBpZiAocmVuZGVyaW5nKSB7XG4gICAgICAgIHBlbmRpbmcgPSB0cnVlO1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG4gICAgICByZW5kZXJpbmcgPSB0cnVlO1xuICAgICAgdHJ5IHtcbiAgICAgICAgbGV0IHBhc3MgPSAwO1xuICAgICAgICBkbyB7XG4gICAgICAgICAgaWYgKHBhc3MgPT09IDEwMCkgdGhyb3cgRXJyb3IoXCJSZWN1cnNpdmUgY29tcG9uZW50IHVwZGF0ZSBsaW1pdCBleGNlZWRlZFwiKTtcbiAgICAgICAgICBpZiAoIWluaXRpYWwgfHwgcGFzcykge1xuICAgICAgICAgICAgdGhpcy5kZXN0cm95KGVsZW1lbnQpO1xuICAgICAgICAgICAgaWYgKHNpZ25hbD8uYWJvcnRlZCkgcmV0dXJuO1xuICAgICAgICAgICAgZWxlbWVudC5yZXBsYWNlQ2hpbGRyZW4oKTtcbiAgICAgICAgICB9XG4gICAgICAgICAgLy8gUmVxdWVzdHMgZnJvbSBvbkRlc3Ryb3kgYXJlIHNhdGlzZmllZCBieSB0aGUgcmVuZGVyIGFib3V0IHRvIHJ1bi5cbiAgICAgICAgICBwZW5kaW5nID0gZmFsc2U7XG4gICAgICAgICAgaWYgKHNsb3RzKSBpbnN0YW5jZS4kc2xvdHMgPSBzbG90cztcbiAgICAgICAgICB0aGlzLmludGVycHJldGVyLnNjb3BlID0gaW5zdGFuY2VTY29wZShpbnN0YW5jZSwgcGFyZW50KTtcbiAgICAgICAgICAvLyBBIHNpYmxpbmcgY2FuIHJlcXVlc3QgcmVuZGVyKCkgZHVyaW5nIHNldHVwLiBTaGFyZSBpdHMgbW91bnRcbiAgICAgICAgICAvLyBvbmx5IHdoaWxlIHRoYXQgb3JpZ2luYWwgcmVuZGVyIGlzIHN0aWxsIGluIHByb2dyZXNzLlxuICAgICAgICAgIGNvbnN0IG1vdW50ID0gY3JlYXRlZEluICYmIGNyZWF0ZWRJbiA9PT0gc3luY01vdW50ID8gY3JlYXRlZEluIDogdW5kZWZpbmVkO1xuICAgICAgICAgIGluTW91bnQoKCkgPT4gdGhpcy5jcmVhdGVTaWJsaW5ncyhub2RlcywgZWxlbWVudCksIG1vdW50KTtcbiAgICAgICAgICBpZiAoaW5pdGlhbCAmJiAhcGFzcyAmJiAhc2lnbmFsPy5hYm9ydGVkKSBvYnNlcnZlUmVzdWx0KGluc3RhbmNlLm9uTW91bnQ/LigpLCBpbnN0YW5jZSk7XG4gICAgICAgICAgaWYgKCFwZW5kaW5nICYmICFzaWduYWw/LmFib3J0ZWQgJiYgdXBkYXRpbmcgIT09IGluc3RhbmNlKSBvYnNlcnZlUmVzdWx0KGluc3RhbmNlLm9uUmVuZGVyPy4oKSwgaW5zdGFuY2UpO1xuICAgICAgICAgIHBhc3MrKztcbiAgICAgICAgfSB3aGlsZSAocGVuZGluZyAmJiAhc2lnbmFsPy5hYm9ydGVkKTtcbiAgICAgIH0gY2F0Y2ggKGVycm9yKSB7XG4gICAgICAgIGlmICgoZWxlbWVudCBhcyBCb3VuZE5vZGUpLiRrYXNwZXJJbnN0YW5jZSA9PT0gaW5zdGFuY2UpIHtcbiAgICAgICAgICAvLyBUaGUgY2FsbGVyIG93bnMgdGhlIGhvc3QuIEhvdCByZXBsYWNlbWVudCBjYW4gcmV1c2UgaXQgYWZ0ZXJcbiAgICAgICAgICAvLyBhIGZhaWxlZCBlZGl0OyBtYW51YWwgcmVuZGVyKCkgY2FuIHJldHJ5IHdpdGggdGhlIHNhbWUgaW5zdGFuY2UuXG4gICAgICAgICAgaWYgKGluaXRpYWwpIHRoaXMuZGVzdHJveUluc3RhbmNlKGVsZW1lbnQpO1xuICAgICAgICAgIHRoaXMuZGVzdHJveShlbGVtZW50KTtcbiAgICAgICAgICBlbGVtZW50LnJlcGxhY2VDaGlsZHJlbigpO1xuICAgICAgICB9XG4gICAgICAgIHRocm93IGVycm9yO1xuICAgICAgfSBmaW5hbGx5IHtcbiAgICAgICAgcmVuZGVyaW5nID0gZmFsc2U7XG4gICAgICB9XG4gICAgfSkpO1xuICAgIGluc3RhbmNlLiRyZW5kZXIgPSAoKSA9PiByZW5kZXIoZmFsc2UpO1xuICAgIHJlbmRlcih0cnVlKTtcbiAgfVxuXG4gIHB1YmxpYyByZXNvbHZlTm9kZXModGFnOiBzdHJpbmcpOiBLTm9kZS5LTm9kZVtdIHtcbiAgICBjb25zdCBlbnRyeSA9IHRoaXMucmVnaXN0cnlbdGFnXTtcbiAgICByZXR1cm4gZW50cnkubm9kZXMgPz89IHBhcnNlQ29tcG9uZW50KGVudHJ5LmNvbXBvbmVudCBhcyBDb21wb25lbnRDbGFzcyk7XG4gIH1cblxuICBwcml2YXRlIGJpbmRNZXRob2RzKGVudGl0eTogYW55KTogdm9pZCB7XG4gICAgaWYgKCFlbnRpdHkgfHwgdHlwZW9mIGVudGl0eSAhPT0gXCJvYmplY3RcIikgcmV0dXJuO1xuXG4gICAgbGV0IHByb3RvID0gT2JqZWN0LmdldFByb3RvdHlwZU9mKGVudGl0eSk7XG4gICAgd2hpbGUgKHByb3RvICYmIHByb3RvICE9PSBPYmplY3QucHJvdG90eXBlKSB7XG4gICAgICBmb3IgKGNvbnN0IGtleSBvZiBPYmplY3QuZ2V0T3duUHJvcGVydHlOYW1lcyhwcm90bykpIHtcbiAgICAgICAgaWYgKE9iamVjdC5nZXRPd25Qcm9wZXJ0eURlc2NyaXB0b3IocHJvdG8sIGtleSk/LmdldCkgY29udGludWU7XG4gICAgICAgIGlmIChcbiAgICAgICAgICB0eXBlb2YgZW50aXR5W2tleV0gPT09IFwiZnVuY3Rpb25cIiAmJlxuICAgICAgICAgIGtleSAhPT0gXCJjb25zdHJ1Y3RvclwiICYmXG4gICAgICAgICAgIU9iamVjdC5wcm90b3R5cGUuaGFzT3duUHJvcGVydHkuY2FsbChlbnRpdHksIGtleSlcbiAgICAgICAgKSB7XG4gICAgICAgICAgZW50aXR5W2tleV0gPSBlbnRpdHlba2V5XS5iaW5kKGVudGl0eSk7XG4gICAgICAgIH1cbiAgICAgIH1cbiAgICAgIHByb3RvID0gT2JqZWN0LmdldFByb3RvdHlwZU9mKHByb3RvKTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHNjb3BlZEVmZmVjdChub2RlOiBLTm9kZS5LTm9kZSwgZm46ICgpID0+IHZvaWQpOiAoKSA9PiB2b2lkIHtcbiAgICByZXR1cm4gZWZmZWN0KHRoaXMuc2NvcGVkUmVmcmVzaChmbiwgbm9kZSkpO1xuICB9XG5cbiAgLy8gQm90aCBkaXJlY3Qga2V5ZWQgcmVmcmVzaGVzIGFuZCBlZmZlY3RzIHJ1biBpbiB0aGVpciBjYXB0dXJlZCBzY29wZS5cbiAgLy8gQSBzeW5jaHJvbm91cyBmYWlsdXJlIGR1cmluZyBlZmZlY3Qgc2V0dXAgbXVzdCByb2xsIGJhY2sgdGhlIG1vdW50LlxuICBwcml2YXRlIHNjb3BlZFJlZnJlc2goZm46ICgpID0+IHZvaWQsIG5vZGU/OiBLTm9kZS5LTm9kZSk6ICgpID0+IHZvaWQge1xuICAgIGNvbnN0IHNjb3BlID0gdGhpcy5pbnRlcnByZXRlci5zY29wZTtcbiAgICBjb25zdCBtb3VudCA9IHN5bmNNb3VudDtcbiAgICBjb25zdCBicmFuY2ggPSB0aGlzLmJyYW5jaDtcbiAgICBjb25zdCByZWZyZXNoID0gKCk6IHZvaWQgPT4ge1xuICAgICAgLy8gQSBob29rIGluIGFub3RoZXIgbW91bnQgbWF5IHdyaXRlIG9uZSBvZiBvdXIgc2lnbmFscy4gUHJlc2VydmVcbiAgICAgIC8vIHRoaXMgYmluZGluZydzIHF1ZXVlZCB1cGRhdGUgb3JkZXIgYW5kIGl0cyBvd24gZXJyb3IgaGFuZGxpbmcuXG4gICAgICBpZiAoc3luY01vdW50ICYmIHN5bmNNb3VudCAhPT0gbW91bnQpIHJldHVybiBpbk1vdW50KHJlZnJlc2gsIG51bGwpO1xuICAgICAgaWYgKG5vZGUgJiYgYnJhbmNoPy5ib3VuZGFyeS5ibG9ja2VyKSByZXR1cm4gcmV0YWluRGVwZW5kZW5jaWVzKCk7XG4gICAgICB0cnkge1xuICAgICAgICB0aGlzLnJlbmRlckluKHNjb3BlLCBicmFuY2gsIGZuKTtcbiAgICAgIH0gY2F0Y2ggKGNhdXNlKSB7XG4gICAgICAgIGNvbnN0IGluc3RhbmNlID0gc2NvcGUuZ2V0KFwiJGluc3RhbmNlXCIpO1xuICAgICAgICBjb25zdCBlcnJvciA9IG5vZGUgPyBiaW5kaW5nRXJyb3IoY2F1c2UsIGluc3RhbmNlLCBub2RlLCB0aGlzLm1vZGUpIDogY2F1c2U7XG4gICAgICAgIGlmIChub2RlICYmIHN5bmNNb3VudCkgdGhyb3cgZXJyb3I7XG4gICAgICAgIGJpbmRpbmdGYWlsZWQoY2F1c2UpO1xuICAgICAgICB1bnRyYWNrZWQoKCkgPT4gaGFuZGxlRXJyb3IoZXJyb3IsIFwicmVuZGVyXCIsIGluc3RhbmNlKSk7XG4gICAgICB9XG4gICAgfTtcbiAgICByZXR1cm4gcmVmcmVzaDtcbiAgfVxuXG4gIHB1YmxpYyB0cmFuc3BpbGUoXG4gICAgbm9kZXM6IEtOb2RlLktOb2RlW10sXG4gICAgZW50aXR5OiBhbnksXG4gICAgY29udGFpbmVyOiBFbGVtZW50XG4gICk6IE5vZGUge1xuICAgIGNvbnN0IG1vdW50ID0gY2xhaW0oY29udGFpbmVyKTtcbiAgICB0aGlzLmRlc3Ryb3koY29udGFpbmVyKTtcbiAgICBpZiAobW91bnRzLmdldChjb250YWluZXIpICE9PSBtb3VudCkgcmV0dXJuIGNvbnRhaW5lcjtcbiAgICBjb250YWluZXIucmVwbGFjZUNoaWxkcmVuKCk7XG4gICAgdGhpcy5iaW5kTWV0aG9kcyhlbnRpdHkpO1xuICAgIGNvbnN0IHNjb3BlID0gaW5zdGFuY2VTY29wZShlbnRpdHkpO1xuICAgIHRyeSB7XG4gICAgICB0aGlzLnJlbmRlckluKHNjb3BlLCB1bmRlZmluZWQsICgpID0+IGluTW91bnQoKCkgPT4gdGhpcy5jcmVhdGVTaWJsaW5ncyhub2RlcywgY29udGFpbmVyLCBtb3VudCksIG1vdW50KSk7XG4gICAgICByZXR1cm4gY29udGFpbmVyO1xuICAgIH0gY2F0Y2ggKGVycm9yKSB7XG4gICAgICBpZiAobW91bnRzLmdldChjb250YWluZXIpID09PSBtb3VudCkgdGhpcy5kZXN0cm95KGNvbnRhaW5lcik7XG4gICAgICBpZiAobW91bnRzLmdldChjb250YWluZXIpID09PSBtb3VudCkgY29udGFpbmVyLnJlcGxhY2VDaGlsZHJlbigpO1xuICAgICAgdGhyb3cgZXJyb3I7XG4gICAgfVxuICB9XG5cbiAgLy8gS2VlcCB0aGUgcHVibGljIERPTSB2aXNpdG9yIHNpZ25hdHVyZXMuIEludGVybmFsIHZpc2l0cyBjYW4gYWxzb1xuICAvLyB0YXJnZXQgdGhlIGNvbW1lbnQgcmFuZ2Ugb2YgYSBzdHJ1Y3R1cmFsIGRpcmVjdGl2ZS5cbiAgcHVibGljIHZpc2l0RWxlbWVudEtOb2RlKG5vZGU6IEtOb2RlLkVsZW1lbnQsIHBhcmVudD86IE5vZGUpOiB2b2lkO1xuICBwdWJsaWMgdmlzaXRFbGVtZW50S05vZGUobm9kZTogS05vZGUuRWxlbWVudCwgcGFyZW50PzogUmVuZGVyUGFyZW50KTogdm9pZCB7XG4gICAgdGhpcy5jcmVhdGVFbGVtZW50KG5vZGUsIHBhcmVudCk7XG4gIH1cblxuICBwdWJsaWMgdmlzaXRUZXh0S05vZGUobm9kZTogS05vZGUuVGV4dCwgcGFyZW50PzogTm9kZSk6IHZvaWQ7XG4gIHB1YmxpYyB2aXNpdFRleHRLTm9kZShub2RlOiBLTm9kZS5UZXh0LCBwYXJlbnQ/OiBSZW5kZXJQYXJlbnQpOiB2b2lkIHtcbiAgICBjb25zdCBkeW5hbWljID0gbm9kZS52YWx1ZS5pbmNsdWRlcyhcInt7XCIpO1xuICAgIGNvbnN0IHRleHQgPSBkb2N1bWVudC5jcmVhdGVUZXh0Tm9kZShkeW5hbWljID8gXCJcIiA6IG5vZGUudmFsdWUpO1xuICAgIGlmICghaW5zZXJ0KHBhcmVudCwgdGV4dCkgfHwgIWR5bmFtaWMpIHJldHVybjtcbiAgICBjb25zdCBib3VuZGFyeSA9IHRoaXMuYnJhbmNoPy5ib3VuZGFyeTtcbiAgICBjb25zdCBzdG9wID0gdGhpcy5zY29wZWRFZmZlY3Qobm9kZSwgKCkgPT4ge1xuICAgICAgY29uc3QgbmV3VmFsdWUgPSB0aGlzLmludGVycHJldGVyLnJlbmRlcihub2RlLnZhbHVlKTtcbiAgICAgIGNvbnN0IGluc3RhbmNlID0gdGhpcy5pbnRlcnByZXRlci5zY29wZS5nZXQoXCIkaW5zdGFuY2VcIik7XG4gICAgICBxdWV1ZVVwZGF0ZShpbnN0YW5jZSwgKCkgPT4ge1xuICAgICAgICBpZiAoIWRpc3Bvc2VkKHRleHQpICYmICFib3VuZGFyeT8uYmxvY2tlciAmJiB0ZXh0LmRhdGEgIT09IG5ld1ZhbHVlKSB7XG4gICAgICAgICAgdGV4dC5kYXRhID0gbmV3VmFsdWU7XG4gICAgICAgICAgb3B0aW9uc0NoYW5nZWQodGV4dC5wYXJlbnROb2RlLCBpbnN0YW5jZSk7XG4gICAgICAgIH1cbiAgICAgIH0sIHRleHQpO1xuICAgIH0pO1xuICAgIHRyYWNrRWZmZWN0KHRleHQsIHN0b3ApO1xuICB9XG5cbiAgcHVibGljIHZpc2l0QXR0cmlidXRlS05vZGUobm9kZTogS05vZGUuQXR0cmlidXRlLCBwYXJlbnQ/OiBOb2RlKTogdm9pZCB7XG4gICAgaWYgKCFwYXJlbnQpIHJldHVybjtcbiAgICBjb25zdCBlbGVtZW50ID0gcGFyZW50IGFzIEVsZW1lbnQ7XG4gICAgaWYgKCFub2RlLnZhbHVlLmluY2x1ZGVzKFwie3tcIikpIHtcbiAgICAgIGVsZW1lbnQuc2V0QXR0cmlidXRlKG5vZGUubmFtZSwgbm9kZS52YWx1ZSk7XG4gICAgICByZXR1cm47XG4gICAgfVxuICAgIC8vIEF0dHJpYnV0ZXMgY2FuIGJlIHJlcGxhY2VkIGluZGVwZW5kZW50bHkgb2YgdGhlaXIgZWxlbWVudC5cbiAgICB0cmFja0VmZmVjdChlbGVtZW50LCB0aGlzLnNjb3BlZEVmZmVjdChub2RlLCAoKSA9PiB7XG4gICAgICBFbGVtZW50LnByb3RvdHlwZS5zZXRBdHRyaWJ1dGUuY2FsbChlbGVtZW50LCBub2RlLm5hbWUsIHRoaXMuaW50ZXJwcmV0ZXIucmVuZGVyKG5vZGUudmFsdWUpKTtcbiAgICAgIGlmIChub2RlLm5hbWUgPT09IFwidmFsdWVcIikge1xuICAgICAgICBpZiAoZWxlbWVudCBpbnN0YW5jZW9mIEhUTUxPcHRpb25FbGVtZW50KSBvcHRpb25zQ2hhbmdlZChlbGVtZW50LCB0aGlzLmludGVycHJldGVyLnNjb3BlLmdldChcIiRpbnN0YW5jZVwiKSk7XG4gICAgICAgIGVsc2UgaWYgKGVsZW1lbnQgaW5zdGFuY2VvZiBIVE1MSW5wdXRFbGVtZW50KSBzeW5jQ29udHJvbChlbGVtZW50KTtcbiAgICAgIH1cbiAgICB9KSk7XG4gIH1cblxuICBwdWJsaWMgdmlzaXRDb21tZW50S05vZGUoX25vZGU6IEtOb2RlLkNvbW1lbnQsIF9wYXJlbnQ/OiBOb2RlKTogdm9pZCB7XG4gICAgLy8gdGVtcGxhdGUgY29tbWVudHMgYXJlIHN0cmlwcGVkIGZyb20gRE9NIG91dHB1dFxuICB9XG5cbiAgLy8gU2xvdCBjb250ZW50cyBoYXZlIHRoZSBjYWxsZXIncyBsZXhpY2FsIHNjb3BlIGJ1dCBiZWxvbmcgdG8gdGhlIGJyYW5jaFxuICAvLyB0aGF0IHJlbmRlcmVkIHRoZW0uIENhcnJ5IGJvdGggdGhyb3VnaCBuZXN0ZWQgc3RydWN0dXJhbCB1cGRhdGVzLlxuICBwcml2YXRlIHJlbmRlckluPFQ+KHNjb3BlOiBTY29wZSwgYnJhbmNoOiBSZXVzZU93bmVyIHwgdW5kZWZpbmVkLCByZW5kZXI6ICgpID0+IFQpOiBUIHtcbiAgICBjb25zdCBwcmV2aW91cyA9IHRoaXMuaW50ZXJwcmV0ZXIuc2NvcGU7XG4gICAgY29uc3QgZW5jbG9zaW5nID0gdGhpcy5icmFuY2g7XG4gICAgdGhpcy5pbnRlcnByZXRlci5zY29wZSA9IHNjb3BlO1xuICAgIHRoaXMuYnJhbmNoID0gYnJhbmNoO1xuICAgIHRyeSB7XG4gICAgICByZXR1cm4gcmVuZGVyKCk7XG4gICAgfSBmaW5hbGx5IHtcbiAgICAgIHRoaXMuYnJhbmNoID0gZW5jbG9zaW5nO1xuICAgICAgdGhpcy5pbnRlcnByZXRlci5zY29wZSA9IHByZXZpb3VzO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgZG9JZihleHByZXNzaW9uczogSWZFbHNlTm9kZVtdLCBwYXJlbnQ6IFJlbmRlclBhcmVudCk6IHZvaWQge1xuICAgIGNvbnN0IGJvdW5kYXJ5ID0gbmV3IEJvdW5kYXJ5KHBhcmVudCwgXCJpZlwiLCB0aGlzLmJyYW5jaD8uYm91bmRhcnksIHRoaXMuaW50ZXJwcmV0ZXIuc2NvcGUuZ2V0KFwiJGluc3RhbmNlXCIpKTtcbiAgICBsZXQgYWN0aXZlOiBCcmFuY2ggfCB1bmRlZmluZWQ7XG5cbiAgICBib3VuZGFyeS50cmFjayh0aGlzLnNjb3BlZEVmZmVjdChleHByZXNzaW9uc1swXVsxXSwgKCkgPT4ge1xuICAgICAgY29uc3QgcGFyZW50ID0gbmV3IFNjb3BlKHRoaXMuaW50ZXJwcmV0ZXIuc2NvcGUpO1xuICAgICAgbGV0IHNjb3BlID0gcGFyZW50O1xuICAgICAgbGV0IG1hdGNoOiBJZkVsc2VOb2RlIHwgdW5kZWZpbmVkO1xuICAgICAgbGV0IHNvdXJjZTogS05vZGUuQXR0cmlidXRlO1xuICAgICAgdHJ5IHtcbiAgICAgICAgLy8gQWx0ZXJuYXRlIGRlY2xhcmF0aW9ucyBhcmUgbG9jYWwgdG8gdGhlaXIgb3duIGNvbmRpdGlvbiBhbmQgYm9keS5cbiAgICAgICAgbWF0Y2ggPSBleHByZXNzaW9ucy5maW5kKChbLCBhdHRyLCBsb2NhbF0pID0+IHtcbiAgICAgICAgICBzY29wZSA9IGxvY2FsID8gbmV3IExvY2FsU2NvcGUocGFyZW50KSA6IHBhcmVudDtcbiAgICAgICAgICBpZiAobG9jYWwpIHtcbiAgICAgICAgICAgIHNvdXJjZSA9IGxvY2FsO1xuICAgICAgICAgICAgdGhpcy5pbnRlcnByZXRlci5leGVjdXRlKGxvY2FsLnZhbHVlLCBzY29wZSk7XG4gICAgICAgICAgfVxuICAgICAgICAgIHNvdXJjZSA9IGF0dHI7XG4gICAgICAgICAgcmV0dXJuIGF0dHIubmFtZSA9PT0gXCJAZWxzZVwiIHx8IHRoaXMuaW50ZXJwcmV0ZXIuZXhlY3V0ZShhdHRyLnZhbHVlLCBzY29wZSk7XG4gICAgICAgIH0pO1xuICAgICAgfSBjYXRjaCAoZXJyb3IpIHtcbiAgICAgICAgLy8gQSBmYWlsZWQgYnJhbmNoIG11c3Qgbm90IGxlYXZlIGNvbnRyb2xzIGJvdW5kIHRvIGEgcHJldmlvdXMgaXRlbS5cbiAgICAgICAgcXVldWVTdHJ1Y3R1cmUoYm91bmRhcnksICgpID0+IHtcbiAgICAgICAgICBhY3RpdmUgPSB1bmRlZmluZWQ7XG4gICAgICAgICAgYm91bmRhcnkuY2xlYXIoKTtcbiAgICAgICAgfSk7XG4gICAgICAgIGJpbmRpbmdGYWlsZWQoZXJyb3IpO1xuICAgICAgICB0aHJvdyBiaW5kaW5nRXJyb3IoZXJyb3IsIGJvdW5kYXJ5Lm93bmVyLCBzb3VyY2UsIHRoaXMubW9kZSk7XG4gICAgICB9XG4gICAgICBxdWV1ZVN0cnVjdHVyZShib3VuZGFyeSwgKCkgPT4ge1xuICAgICAgICBjb25zdCBmaXJzdCA9IGJvdW5kYXJ5LnN0YXJ0Lm5leHRTaWJsaW5nO1xuICAgICAgICBpZiAoYWN0aXZlICYmIGFjdGl2ZS5tYXRjaCA9PT0gbWF0Y2ggJiYgIWFjdGl2ZS5mYWlsZWQpIHtcbiAgICAgICAgICAvLyBSZWZyZXNoIGNvbmRpdGlvbiBhc3NpZ25tZW50cyB3aXRob3V0IGxvc2luZyB0aGUgbW91bnRlZCByZWZlcmVuY2UuXG4gICAgICAgICAgc2NvcGUuc2V0KFwiJHJlZlwiLCBhY3RpdmUuc2NvcGUudmFsdWVzLiRyZWYpO1xuICAgICAgICAgIGFjdGl2ZS5zY29wZS5wYXJlbnQgPSBzY29wZS5wYXJlbnQ7XG4gICAgICAgICAgYWN0aXZlLnNjb3BlLmluaXQoc2NvcGUudmFsdWVzKTtcbiAgICAgICAgICByZWZyZXNoQ2hpbGRyZW4oZmlyc3QsIGJvdW5kYXJ5LmVuZCk7XG4gICAgICAgICAgcmV0dXJuO1xuICAgICAgICB9XG4gICAgICAgIGFjdGl2ZSA9IHVuZGVmaW5lZDtcbiAgICAgICAgYm91bmRhcnkuY2xlYXIoKTtcbiAgICAgICAgaWYgKCFtYXRjaCB8fCBib3VuZGFyeS5kaXNwb3NlZCkgcmV0dXJuO1xuICAgICAgICBjb25zdCBicmFuY2ggPSB7IG1hdGNoOiBtYXRjaCwgc2NvcGU6IHNjb3BlLCBib3VuZGFyeTogYm91bmRhcnkgfTtcbiAgICAgICAgdHJ5IHtcbiAgICAgICAgICB0aGlzLnJlbmRlckluKHNjb3BlLCBicmFuY2gsICgpID0+IG1hdGNoWzBdLmFjY2VwdCh0aGlzLCBib3VuZGFyeSkpO1xuICAgICAgICAgIGlmIChzY29wZS5rZXllZCkgYWN0aXZlID0gYnJhbmNoO1xuICAgICAgICB9IGNhdGNoIChlcnJvcikge1xuICAgICAgICAgIC8vIEEgZnJhZ21lbnQgbWF5IGFscmVhZHkgaGF2ZSBtb3VudGVkIHNpYmxpbmdzIGJlZm9yZSBhIGNoaWxkIGZhaWxlZC5cbiAgICAgICAgICBib3VuZGFyeS5jbGVhcigpO1xuICAgICAgICAgIHRocm93IGVycm9yO1xuICAgICAgICB9XG4gICAgICB9KTtcbiAgICB9KSk7XG4gIH1cblxuICBwcml2YXRlIGRvRWFjaChlYWNoOiBLTm9kZS5BdHRyaWJ1dGUsIG5vZGU6IEtOb2RlLkVsZW1lbnQsIHBhcmVudDogUmVuZGVyUGFyZW50KSB7XG4gICAgY29uc3Qga2V5QXR0ciA9IGJpbmRpbmdzKG5vZGUpLmRpcmVjdGl2ZXNbXCJAa2V5XCJdO1xuICAgIGNvbnN0IG9yaWdpbmFsU2NvcGUgPSB0aGlzLmludGVycHJldGVyLnNjb3BlO1xuICAgIGNvbnN0IGJvdW5kYXJ5ID0gbmV3IEJvdW5kYXJ5KHBhcmVudCwgXCJlYWNoXCIsIHRoaXMuYnJhbmNoPy5ib3VuZGFyeSwgb3JpZ2luYWxTY29wZS5nZXQoXCIkaW5zdGFuY2VcIikpO1xuICAgIGNvbnN0IG1vdW50ZWQgPSBrZXlBdHRyICYmIG5ldyBNYXA8dW5rbm93biwgUm93PigpO1xuXG4gICAgY29uc3QgYnJhbmNoID0geyBib3VuZGFyeTogYm91bmRhcnkgfTtcbiAgICBjb25zdCByZW5kZXIgPSAoc2NvcGU6IFNjb3BlLCB0YXJnZXQ6IEJvdW5kYXJ5LCBvd25lciA9IGJyYW5jaCkgPT5cbiAgICAgIHRoaXMucmVuZGVySW4oc2NvcGUsIG93bmVyLCAoKSA9PiB0aGlzLmNyZWF0ZUVsZW1lbnQobm9kZSwgdGFyZ2V0KSk7XG5cbiAgICBib3VuZGFyeS50cmFjayh0aGlzLnNjb3BlZEVmZmVjdChlYWNoLCAoKSA9PiB7XG4gICAgICBsZXQgdGFzazogKCkgPT4gdm9pZDtcbiAgICAgIHRyeSB7XG4gICAgICAgIGNvbnN0IFtuYW1lLCBpbmRleEtleSwgaXRlcmFibGVdID0gdGhpcy5pbnRlcnByZXRlci5leGVjdXRlKGVhY2gudmFsdWUsIG9yaWdpbmFsU2NvcGUsIHRydWUpO1xuICAgICAgICBsZXQgaW5kZXggPSAwO1xuICAgICAgICBjb25zdCByb3dTY29wZSA9IChpdGVtOiB1bmtub3duKSA9PiB7XG4gICAgICAgICAgY29uc3Qgc2NvcGUgPSBuZXcgU2NvcGUob3JpZ2luYWxTY29wZSwgeyBbbmFtZV06IGl0ZW0gfSwgISFrZXlBdHRyKTtcbiAgICAgICAgICBpZiAoaW5kZXhLZXkpIHNjb3BlLnNldChpbmRleEtleSwgaW5kZXgrKyk7XG4gICAgICAgICAgcmV0dXJuIHNjb3BlO1xuICAgICAgICB9O1xuXG4gICAgICAgIC8vIEV2YWx1YXRlIGtleXMgd2hpbGUgdGhlIGxvb3AgZWZmZWN0IGlzIGFjdGl2ZSBzbyBzaWduYWwgcmVhZHMgYXJlIHRyYWNrZWQuXG4gICAgICAgIGlmIChrZXlBdHRyKSB7XG4gICAgICAgICAgY29uc3QgcGVuZGluZyA9IG5ldyBNYXA8dW5rbm93biwgU2NvcGU+KCk7XG4gICAgICAgICAgZm9yIChjb25zdCBpdGVtIG9mIGl0ZXJhYmxlKSB7XG4gICAgICAgICAgICBjb25zdCBzY29wZSA9IHJvd1Njb3BlKGl0ZW0pO1xuICAgICAgICAgICAgY29uc3Qga2V5ID0gdGhpcy5pbnRlcnByZXRlci5leGVjdXRlKGtleUF0dHIudmFsdWUsIHNjb3BlKTtcbiAgICAgICAgICAgIGlmICh0aGlzLm1vZGUgPT09IFwiZGV2ZWxvcG1lbnRcIiAmJiBwZW5kaW5nLmhhcyhrZXkpKSB7XG4gICAgICAgICAgICAgIGNvbnNvbGUud2FybihgW0thc3Blcl0gRHVwbGljYXRlIGtleSBkZXRlY3RlZCBpbiBAZWFjaDogXCIke2tleX1cIi4gVXNlIHVuaXF1ZSBrZXlzLmApO1xuICAgICAgICAgICAgfVxuICAgICAgICAgICAgcGVuZGluZy5zZXQoa2V5LCBzY29wZSk7XG4gICAgICAgICAgfVxuICAgICAgICAgIHRhc2sgPSAoKSA9PiByZWNvbmNpbGUoYm91bmRhcnksIG1vdW50ZWQsIHBlbmRpbmcsIG5vZGUubmFtZSA9PT0gXCJ2b2lkXCIgfHwgbm9kZS5uYW1lID09PSBcInNsb3RcIiwgcmVuZGVyKTtcbiAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICB0YXNrID0gKCkgPT4ge1xuICAgICAgICAgICAgYm91bmRhcnkuY2xlYXIoKTtcbiAgICAgICAgICAgIGZvciAoY29uc3QgaXRlbSBvZiBpdGVyYWJsZSkge1xuICAgICAgICAgICAgICBpZiAoYm91bmRhcnkuZGlzcG9zZWQpIGJyZWFrO1xuICAgICAgICAgICAgICByZW5kZXIocm93U2NvcGUoaXRlbSksIGJvdW5kYXJ5KTtcbiAgICAgICAgICAgIH1cbiAgICAgICAgICB9O1xuICAgICAgICB9XG4gICAgICB9IGNhdGNoIChlcnJvcikge1xuICAgICAgICBxdWV1ZVN0cnVjdHVyZShib3VuZGFyeSwgKCkgPT4ge1xuICAgICAgICAgIG1vdW50ZWQ/LmNsZWFyKCk7XG4gICAgICAgICAgYm91bmRhcnkuY2xlYXIoKTtcbiAgICAgICAgfSk7XG4gICAgICAgIHRocm93IGVycm9yO1xuICAgICAgfVxuICAgICAgcXVldWVTdHJ1Y3R1cmUoYm91bmRhcnksIHRhc2spO1xuICAgIH0pKTtcbiAgfVxuXG4gIHByaXZhdGUgY3JlYXRlU2libGluZ3Mobm9kZXM6IEtOb2RlLktOb2RlPFJlbmRlclBhcmVudD5bXSwgcGFyZW50PzogUmVuZGVyUGFyZW50LCBtb3VudCA9IG1vdW50cy5nZXQocGFyZW50KSk6IHZvaWQge1xuICAgIGxldCBjdXJyZW50ID0gMDtcbiAgICBjb25zdCBpbml0aWFsU2NvcGUgPSB0aGlzLmludGVycHJldGVyLnNjb3BlO1xuXG4gICAgY29uc3Qgb3duZXIgPSBpbml0aWFsU2NvcGUuZ2V0KFwiJGluc3RhbmNlXCIpPy4kYWJvcnRDb250cm9sbGVyPy5zaWduYWw7XG4gICAgd2hpbGUgKGN1cnJlbnQgPCBub2Rlcy5sZW5ndGggJiYgIW93bmVyPy5hYm9ydGVkKSB7XG4gICAgICBpZiAoZGlzcG9zZWQocGFyZW50KSB8fCAobW91bnQgJiYgbW91bnRzLmdldChwYXJlbnQpICE9PSBtb3VudCkpIGJyZWFrO1xuICAgICAgY29uc3Qgbm9kZSA9IG5vZGVzW2N1cnJlbnQrK107XG4gICAgICBpZiAobm9kZS50eXBlID09PSBcImVsZW1lbnRcIikge1xuICAgICAgICBjb25zdCBlbCA9IG5vZGUgYXMgS05vZGUuRWxlbWVudDtcblxuICAgICAgICAvLyAxLiBQcm9jZXNzIEBsZXQgKGxlYWtzIHRvIHNpYmxpbmdzIGFuZCBhdmFpbGFibGUgdG8gb3RoZXIgZGlyZWN0aXZlcyBvbiB0aGlzIG5vZGUpXG4gICAgICAgIGNvbnN0IGRpcmVjdGl2ZXMgPSBiaW5kaW5ncyhlbCkuZGlyZWN0aXZlcztcbiAgICAgICAgY29uc3QgJGxldCA9IGRpcmVjdGl2ZXNbXCJAbGV0XCJdO1xuICAgICAgICBpZiAoJGxldCkge1xuICAgICAgICAgIGNvbnN0IHNjb3BlID0gdGhpcy5pbnRlcnByZXRlci5zY29wZSA9IG5ldyBMb2NhbFNjb3BlKHRoaXMuaW50ZXJwcmV0ZXIuc2NvcGUpO1xuICAgICAgICAgIGlmIChpbml0aWFsU2NvcGUua2V5ZWQpIHtcbiAgICAgICAgICAgIC8vIEEgZGVjbGFyYXRpb24gY2FuIHByZWNlZGUgYSBmcmFnbWVudCBvciBhbiBlbXB0eSBjb25kaXRpb25hbC5cbiAgICAgICAgICAgIC8vIEtlZXAgaXRzIHJlZnJlc2ggaW4gZG9jdW1lbnQgb3JkZXIgYmVmb3JlIGFueSBkZXBlbmRlbnQgYmluZGluZy5cbiAgICAgICAgICAgIGNvbnN0IG1hcmtlcjogQm91bmROb2RlID0gZG9jdW1lbnQuY3JlYXRlQ29tbWVudChcImxldFwiKTtcbiAgICAgICAgICAgIG1hcmtlci4ka2FzcGVyUmVmcmVzaCA9IHRoaXMuc2NvcGVkUmVmcmVzaCgoKSA9PiB7XG4gICAgICAgICAgICAgIGNvbnN0IG9sZCA9IHNjb3BlLnZhbHVlcztcbiAgICAgICAgICAgICAgc2NvcGUuaW5pdCgpO1xuICAgICAgICAgICAgICB0cnkgeyB0aGlzLmludGVycHJldGVyLmV4ZWN1dGUoJGxldC52YWx1ZSk7IH1cbiAgICAgICAgICAgICAgZmluYWxseSB7XG4gICAgICAgICAgICAgICAgLy8gQSBmYWlsZWQgaW5pdGlhbGl6ZXIgbXVzdCBub3QgZXhwb3NlIGEgc2FtZS1uYW1lZCBwYXJlbnRcbiAgICAgICAgICAgICAgICAvLyBiaW5kaW5nIHRvIGFuIGlucHV0LiBQcmVzZXJ2ZSB0aGUgZWxlbWVudCdzIG93biByZWZlcmVuY2UuXG4gICAgICAgICAgICAgICAgZm9yIChjb25zdCBrZXkgb2YgT2JqZWN0LmtleXMob2xkKSkge1xuICAgICAgICAgICAgICAgICAgaWYgKCEoa2V5IGluIHNjb3BlLnZhbHVlcykpIHNjb3BlLnNldChrZXksIGtleSA9PT0gXCIkcmVmXCIgPyBvbGRba2V5XSA6IHVuZGVmaW5lZCk7XG4gICAgICAgICAgICAgICAgfVxuICAgICAgICAgICAgICB9XG4gICAgICAgICAgICB9KTtcbiAgICAgICAgICAgIGlmICghaW5zZXJ0KHBhcmVudCwgbWFya2VyLCBtb3VudCkpIGJyZWFrO1xuICAgICAgICAgICAgdW50cmFja2VkKCgpID0+IHRoaXMuaW50ZXJwcmV0ZXIuZXhlY3V0ZSgkbGV0LnZhbHVlKSk7XG4gICAgICAgICAgfSBlbHNlIHRoaXMuaW50ZXJwcmV0ZXIuZXhlY3V0ZSgkbGV0LnZhbHVlKTtcbiAgICAgICAgfVxuXG4gICAgICAgIC8vIDIuIFZhbGlkYXRpb246IFN0cnVjdHVyYWwgZGlyZWN0aXZlcyBhcmUgbXV0dWFsbHkgZXhjbHVzaXZlXG4gICAgICAgIGNvbnN0IGlmQXR0ciA9IGRpcmVjdGl2ZXNbXCJAaWZcIl07XG4gICAgICAgIGNvbnN0IGVsc2VpZkF0dHIgPSBkaXJlY3RpdmVzW1wiQGVsc2VpZlwiXTtcbiAgICAgICAgY29uc3QgZWxzZUF0dHIgPSBkaXJlY3RpdmVzW1wiQGVsc2VcIl07XG4gICAgICAgIGNvbnN0ICRlYWNoID0gZGlyZWN0aXZlc1tcIkBlYWNoXCJdO1xuXG4gICAgICAgIGlmICh0aGlzLm1vZGUgPT09IFwiZGV2ZWxvcG1lbnRcIikge1xuICAgICAgICAgIGNvbnN0IHN0cnVjdHVyYWxDb3VudCA9IFtpZkF0dHIsIGVsc2VpZkF0dHIsIGVsc2VBdHRyLCAkZWFjaF0uZmlsdGVyKGEgPT4gYSkubGVuZ3RoO1xuICAgICAgICAgIGlmIChzdHJ1Y3R1cmFsQ291bnQgPiAxKSB7XG4gICAgICAgICAgICB0aGlzLmVycm9yKEtFcnJvckNvZGUuTVVMVElQTEVfU1RSVUNUVVJBTF9ESVJFQ1RJVkVTLCB7fSwgZWwubmFtZSk7XG4gICAgICAgICAgfVxuICAgICAgICB9XG5cbiAgICAgICAgLy8gMy4gUHJvY2VzcyBzdHJ1Y3R1cmFsIGRpcmVjdGl2ZXMgKG9uZSB3aWxsIG1hdGNoIGFuZCBjb250aW51ZSlcbiAgICAgICAgaWYgKCRlYWNoKSB7XG4gICAgICAgICAgdGhpcy5kb0VhY2goJGVhY2gsIGVsLCBwYXJlbnQhKTtcbiAgICAgICAgICBjb250aW51ZTtcbiAgICAgICAgfVxuXG4gICAgICAgIGlmIChpZkF0dHIpIHtcbiAgICAgICAgICBjb25zdCBleHByZXNzaW9uczogSWZFbHNlTm9kZVtdID0gW1tlbCwgaWZBdHRyXV07XG5cbiAgICAgICAgICB3aGlsZSAoY3VycmVudCA8IG5vZGVzLmxlbmd0aCkge1xuICAgICAgICAgICAgY29uc3QgbmV4dCA9IG5vZGVzW2N1cnJlbnRdO1xuICAgICAgICAgICAgaWYgKG5leHQudHlwZSAhPT0gXCJlbGVtZW50XCIpIGJyZWFrO1xuICAgICAgICAgICAgY29uc3QgYXR0cnMgPSBiaW5kaW5ncyhuZXh0IGFzIEtOb2RlLkVsZW1lbnQpLmRpcmVjdGl2ZXM7XG4gICAgICAgICAgICBjb25zdCBhdHRyID0gYXR0cnNbXCJAZWxzZWlmXCJdID8/IGF0dHJzW1wiQGVsc2VcIl07XG4gICAgICAgICAgICBpZiAoYXR0cikge1xuICAgICAgICAgICAgICBleHByZXNzaW9ucy5wdXNoKFtuZXh0IGFzIEtOb2RlLkVsZW1lbnQsIGF0dHIsIGF0dHJzW1wiQGxldFwiXV0pO1xuICAgICAgICAgICAgICBjdXJyZW50ICs9IDE7XG4gICAgICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgICAgICBicmVhaztcbiAgICAgICAgICAgIH1cbiAgICAgICAgICB9XG5cbiAgICAgICAgICB0aGlzLmRvSWYoZXhwcmVzc2lvbnMsIHBhcmVudCEpO1xuICAgICAgICAgIGNvbnRpbnVlO1xuICAgICAgICB9XG4gICAgICAgIGNvbnN0IG1pc3BsYWNlZCA9IGVsc2VpZkF0dHIgPz8gZWxzZUF0dHI7XG4gICAgICAgIGlmIChtaXNwbGFjZWQpIHtcbiAgICAgICAgICB0aGlzLmVycm9yKEtFcnJvckNvZGUuTUlTUExBQ0VEX0NPTkRJVElPTkFMLCB7IG5hbWU6IG1pc3BsYWNlZC5uYW1lLnNsaWNlKDEpIH0sIGVsLm5hbWUpO1xuICAgICAgICB9XG4gICAgICB9XG4gICAgICBub2RlLmFjY2VwdCh0aGlzLCBwYXJlbnQpO1xuICAgIH1cblxuICAgIHRoaXMuaW50ZXJwcmV0ZXIuc2NvcGUgPSBpbml0aWFsU2NvcGU7XG4gIH1cblxuICBwcml2YXRlIGNyZWF0ZUluc3RhbmNlKENsYXNzOiBDb21wb25lbnRDbGFzcywgaG9zdDogTm9kZSwgYXJnczogUmVjb3JkPHN0cmluZywgdW5rbm93bj4pIHtcbiAgICAvLyBGaWVsZCBpbml0aWFsaXplcnMgY2FuIHN1YnNjcmliZSBiZWZvcmUgdGhlIGNvbnN0cnVjdG9yIHJldHVybnMuXG4gICAgY29uc3Qgb3duZXIgPSBuZXcgQWJvcnRDb250cm9sbGVyKCk7XG4gICAgdHJ5IHtcbiAgICAgIGNvbnN0IGluc3RhbmNlID0gdW50cmFja2VkKCgpID0+IG5ldyBDbGFzcyh7XG4gICAgICAgIGFyZ3M6IGFyZ3MsIHJlZjogaG9zdCwgdHJhbnNwaWxlcjogdGhpcywgJGFib3J0Q29udHJvbGxlcjogb3duZXIsXG4gICAgICB9KSk7XG4gICAgICB0aGlzLmJpbmRNZXRob2RzKGluc3RhbmNlKTtcbiAgICAgIChob3N0IGFzIEJvdW5kTm9kZSkuJGthc3Blckluc3RhbmNlID0gaW5zdGFuY2U7XG4gICAgICBpZiAoKGhvc3QgYXMgQm91bmROb2RlKS4ka2FzcGVyRWZmZWN0cyA9PT0gbnVsbCkgZGVzdHJveUluc3RhbmNlKGhvc3QpO1xuICAgICAgcmV0dXJuIGluc3RhbmNlO1xuICAgIH0gY2F0Y2ggKGVycm9yKSB7XG4gICAgICBhYm9ydE93bmVyKG93bmVyKTtcbiAgICAgIHRocm93IGVycm9yO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgY3JlYXRlRWxlbWVudChub2RlOiBLTm9kZS5FbGVtZW50LCBwYXJlbnQ/OiBSZW5kZXJQYXJlbnQpOiBOb2RlIHwgdW5kZWZpbmVkIHtcbiAgICBsZXQgZWxlbWVudDogSFRNTEVsZW1lbnQ7XG4gICAgY29uc3QgbW91bnQgPSBtb3VudHMuZ2V0KHBhcmVudCk7XG4gICAgY29uc3QgcmVzdG9yZVNjb3BlID0gdGhpcy5pbnRlcnByZXRlci5zY29wZTtcbiAgICB0cnkge1xuICAgICAgY29uc3QgYXR0cnMgPSBiaW5kaW5ncyhub2RlKTtcbiAgICAgIGlmIChub2RlLm5hbWUgPT09IFwic2xvdFwiKSB7XG4gICAgICAgIC8vIFByb2plY3QgaW4gdGhlIGNhbGxlcidzIGxleGljYWwgc2NvcGUuIFRoZSBzYW1lIGZpbmFsbHkgYmxvY2tcbiAgICAgICAgLy8gcmVzdG9yZXMgb3VyIHNjb3BlIGZvciBzbG90cywgZWxlbWVudHMgYW5kIGNvbXBvbmVudHMuXG4gICAgICAgIGNvbnN0IG5hbWUgPSBhdHRycy5kaXJlY3RpdmVzW1wiQG5hbWVcIl0/LnZhbHVlID8/IFwiZGVmYXVsdFwiO1xuICAgICAgICBjb25zdCBzbG90ID0gcmVzdG9yZVNjb3BlLmdldChcIiRzbG90c1wiKT8uW25hbWVdO1xuICAgICAgICBpZiAoc2xvdCkge1xuICAgICAgICAgIHRoaXMuaW50ZXJwcmV0ZXIuc2NvcGUgPSByZXN0b3JlU2NvcGUuY2FsbGVyID8/IHJlc3RvcmVTY29wZTtcbiAgICAgICAgICB0aGlzLmNyZWF0ZVNpYmxpbmdzKHNsb3QsIHBhcmVudCk7XG4gICAgICAgIH1cbiAgICAgICAgcmV0dXJuIHVuZGVmaW5lZDtcbiAgICAgIH1cblxuICAgICAgaWYgKG5vZGUubmFtZSA9PT0gXCJ2b2lkXCIpIHtcbiAgICAgICAgaWYgKCFub2RlLnNlbGYpIHRoaXMuY3JlYXRlU2libGluZ3Mobm9kZS5jaGlsZHJlbiwgcGFyZW50KTtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuXG4gICAgICBlbGVtZW50ID0gZG9jdW1lbnQuY3JlYXRlRWxlbWVudChub2RlLm5hbWUpO1xuICAgICAgaWYgKGVsZW1lbnQgaW5zdGFuY2VvZiBIVE1MU2VsZWN0RWxlbWVudCB8fCBzZWxlY3Rpb24uaGFzKHBhcmVudCBpbnN0YW5jZW9mIEJvdW5kYXJ5ID8gcGFyZW50LnBhcmVudCA6IHBhcmVudCkpIHtcbiAgICAgICAgc2VsZWN0aW9uLmFkZChlbGVtZW50KTtcbiAgICAgIH1cbiAgICAgIHJlc3RvcmVTY29wZS5zZXQoXCIkcmVmXCIsIGVsZW1lbnQpO1xuXG4gICAgICBpZiAodGhpcy5yZWdpc3RyeVtub2RlLm5hbWVdKSB7XG4gICAgICAgIGNvbnN0IGFyZ3NBdHRyID0gYXR0cnMuYXJncztcbiAgICAgICAgY29uc3QgYXJncyA9IHVudHJhY2tlZCgoKSA9PiB0aGlzLmNyZWF0ZUNvbXBvbmVudEFyZ3MoYXJnc0F0dHIpKTtcbiAgICAgICAgY29uc3Qgc2xvdHMgPSBjYXB0dXJlU2xvdHMobm9kZS5jaGlsZHJlbik7XG5cbiAgICAgICAgaWYgKCFpbnNlcnQocGFyZW50LCBlbGVtZW50LCBtb3VudCkpIHJldHVybjtcblxuICAgICAgICBpZiAoYXJnc0F0dHIubGVuZ3RoICYmIHJlc3RvcmVTY29wZS5rZXllZCkge1xuICAgICAgICAgIGtleWVkQXJncy5hZGQoYXJncyk7XG4gICAgICAgICAgKGVsZW1lbnQgYXMgQm91bmROb2RlKS4ka2FzcGVyUmVmcmVzaCA9IHRoaXMuc2NvcGVkUmVmcmVzaCgoKSA9PiB7XG4gICAgICAgICAgICBPYmplY3QuYXNzaWduKGFyZ3MsIHRoaXMuY3JlYXRlQ29tcG9uZW50QXJncyhhcmdzQXR0cikpO1xuICAgICAgICAgIH0pO1xuICAgICAgICB9XG5cbiAgICAgICAgY29uc3QgZW50cnkgPSB0aGlzLnJlZ2lzdHJ5W25vZGUubmFtZV07XG4gICAgICAgIGlmIChlbnRyeT8ubGF6eSkge1xuICAgICAgICAgIGNvbnN0IGJyYW5jaCA9IHRoaXMuYnJhbmNoO1xuICAgICAgICAgIG1vdW50TGF6eSh0aGlzLCBlbGVtZW50LCBlbnRyeSwgcmVzdG9yZVNjb3BlLCBicmFuY2gsIChjbHMsIGZhbGxiYWNrLCBhdHRhY2hlZCkgPT4ge1xuICAgICAgICAgICAgY29uc3Qgbm9kZXMgPSBmYWxsYmFjayA/IHBhcnNlQ29tcG9uZW50KGNscykgOiBlbnRyeS5ub2RlcztcbiAgICAgICAgICAgIGNvbnN0IG93bmVyID0gZmFsbGJhY2sgJiYgYnJhbmNoID8geyBib3VuZGFyeTogYnJhbmNoLmJvdW5kYXJ5IH0gOiBicmFuY2g7XG4gICAgICAgICAgICBjb25zdCBpbnN0YW5jZSA9IHRoaXMuY3JlYXRlSW5zdGFuY2UoY2xzLCBlbGVtZW50LCBmYWxsYmFjayA/IHt9IDogYXJncyk7XG4gICAgICAgICAgICBpZiAoYXR0YWNoZWQoKSkgdGhpcy5yZW5kZXJDb21wb25lbnRJbnN0YW5jZShpbnN0YW5jZSwgbm9kZXMsIGVsZW1lbnQsIHJlc3RvcmVTY29wZSwgc2xvdHMsIG93bmVyKTtcbiAgICAgICAgICB9KTtcbiAgICAgICAgICByZXR1cm4gZWxlbWVudDtcbiAgICAgICAgfVxuXG4gICAgICAgIGlmIChlbnRyeT8uY29tcG9uZW50KSB7XG4gICAgICAgICAgY29uc3QgY29tcG9uZW50ID0gdGhpcy5jcmVhdGVJbnN0YW5jZShlbnRyeS5jb21wb25lbnQgYXMgQ29tcG9uZW50Q2xhc3MsIGVsZW1lbnQsIGFyZ3MpO1xuICAgICAgICAgIGlmIChub2RlLm5hbWUgPT09IFwicm91dGVyXCIgJiYgY29tcG9uZW50IGluc3RhbmNlb2YgUm91dGVyKSB7XG4gICAgICAgICAgICBjb25zdCByb3V0ZVNjb3BlID0gbmV3IFNjb3BlKHJlc3RvcmVTY29wZSwgY29tcG9uZW50KTtcbiAgICAgICAgICAgIGNvbXBvbmVudC5zZXRSb3V0ZXModGhpcy5leHRyYWN0Um91dGVzKG5vZGUuY2hpbGRyZW4sIHVuZGVmaW5lZCwgcm91dGVTY29wZSkpO1xuICAgICAgICAgIH1cblxuICAgICAgICAgIHRoaXMucmVuZGVyQ29tcG9uZW50SW5zdGFuY2UoY29tcG9uZW50LCB0aGlzLnJlc29sdmVOb2Rlcyhub2RlLm5hbWUpLCBlbGVtZW50LCByZXN0b3JlU2NvcGUsIHNsb3RzKTtcbiAgICAgICAgfVxuICAgICAgICByZXR1cm4gZWxlbWVudDtcbiAgICAgIH1cblxuICAgICAgZm9yIChjb25zdCBldmVudCBvZiBhdHRycy5ldmVudHMpIHRoaXMuY3JlYXRlRXZlbnRMaXN0ZW5lcihlbGVtZW50LCBldmVudCk7XG4gICAgICBmb3IgKGNvbnN0IGF0dHIgb2YgYXR0cnMucGxhaW4pIGF0dHIuYWNjZXB0KHRoaXMsIGVsZW1lbnQpO1xuICAgICAgZm9yIChjb25zdCBhdHRyIG9mIGF0dHJzLnNob3J0aGFuZCkge1xuICAgICAgICBjb25zdCBpbnN0YW5jZSA9IHJlc3RvcmVTY29wZS5nZXQoXCIkaW5zdGFuY2VcIik7XG4gICAgICAgIGNvbnN0IGJvdW5kYXJ5ID0gdGhpcy5icmFuY2g/LmJvdW5kYXJ5O1xuICAgICAgICBjb25zdCB3cml0ZSA9IGF0dHJpYnV0ZVdyaXRlcihlbGVtZW50LCBhdHRyLm5hbWUuc2xpY2UoMSksIGluc3RhbmNlKTtcbiAgICAgICAgdHJhY2tFZmZlY3QoZWxlbWVudCwgdGhpcy5zY29wZWRFZmZlY3QoYXR0ciwgKCkgPT4ge1xuICAgICAgICAgIGNvbnN0IHZhbHVlID0gdGhpcy5pbnRlcnByZXRlci5leGVjdXRlKGF0dHIudmFsdWUpO1xuICAgICAgICAgIHF1ZXVlVXBkYXRlKGluc3RhbmNlLCAoKSA9PiB7XG4gICAgICAgICAgICBpZiAoIWRpc3Bvc2VkKGVsZW1lbnQpICYmICFib3VuZGFyeT8uYmxvY2tlcikgd3JpdGUodmFsdWUpO1xuICAgICAgICAgIH0sIHdyaXRlKTtcbiAgICAgICAgfSkpO1xuICAgICAgfVxuXG4gICAgICBpZiAoIWluc2VydChwYXJlbnQsIGVsZW1lbnQsIG1vdW50KSkgcmV0dXJuO1xuXG4gICAgICBjb25zdCByZWZBdHRyID0gYXR0cnMuZGlyZWN0aXZlc1tcIkByZWZcIl07XG4gICAgICBpZiAocmVmQXR0cikge1xuICAgICAgICBjb25zdCBwcm9wTmFtZSA9IHJlZkF0dHIudmFsdWUudHJpbSgpO1xuICAgICAgICBjb25zdCBpbnN0YW5jZSA9IHRoaXMuaW50ZXJwcmV0ZXIuc2NvcGUuZ2V0KFwiJGluc3RhbmNlXCIpO1xuICAgICAgICBpZiAoaW5zdGFuY2UpIHtcbiAgICAgICAgICBpbnN0YW5jZVtwcm9wTmFtZV0gPSBlbGVtZW50O1xuICAgICAgICAgIHRyYWNrRWZmZWN0KGVsZW1lbnQsICgpID0+IHtcbiAgICAgICAgICAgIHRyeSB7XG4gICAgICAgICAgICAgIGlmIChpbnN0YW5jZVtwcm9wTmFtZV0gPT09IGVsZW1lbnQpIGluc3RhbmNlW3Byb3BOYW1lXSA9IHVuZGVmaW5lZDtcbiAgICAgICAgICAgIH0gY2F0Y2ggKGVycm9yKSB7XG4gICAgICAgICAgICAgIGhhbmRsZUVycm9yKGVycm9yLCBcInJlbmRlclwiLCBpbnN0YW5jZSk7XG4gICAgICAgICAgICB9XG4gICAgICAgICAgfSk7XG4gICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgdGhpcy5pbnRlcnByZXRlci5zY29wZS5zZXQocHJvcE5hbWUsIGVsZW1lbnQpO1xuICAgICAgICB9XG4gICAgICB9XG5cbiAgICAgIGlmICghbm9kZS5zZWxmKSB0aGlzLmNyZWF0ZVNpYmxpbmdzKG5vZGUuY2hpbGRyZW4sIGVsZW1lbnQpO1xuICAgICAgY29uc3QgYmluZGluZyA9IGF0dHJzLmRpcmVjdGl2ZXNbXCJAYmluZFwiXTtcbiAgICAgIGlmIChiaW5kaW5nKSB7XG4gICAgICAgIGJpbmRDb250cm9sKGVsZW1lbnQsICgpID0+IHRoaXMuaW50ZXJwcmV0ZXIuZXhlY3V0ZShiaW5kaW5nLnZhbHVlKSwgZm4gPT4gdGhpcy5zY29wZWRFZmZlY3QoYmluZGluZywgZm4pKTtcbiAgICAgIH1cbiAgICAgIC8vIFNlbGVjdHMgY2Fubm90IGFwcGx5IHRoZSBpbml0aWFsIHZhbHVlIHVudGlsIHRoZWlyIG9wdGlvbnMgZXhpc3QuXG4gICAgICBpZiAoIWJpbmRpbmcgJiYgZWxlbWVudCBpbnN0YW5jZW9mIEhUTUxTZWxlY3RFbGVtZW50KSBzeW5jQ29udHJvbChlbGVtZW50KTtcbiAgICAgIHJldHVybiBlbGVtZW50O1xuICAgIH0gY2F0Y2ggKGUpIHtcbiAgICAgIC8vIEF0dHJpYnV0ZSBiaW5kaW5ncyBtYXkgYWxyZWFkeSBleGlzdCBiZWZvcmUgdGhlIGVsZW1lbnQgaXMgaW5zZXJ0ZWQuXG4gICAgICBpZiAoZWxlbWVudCkgcmVtb3ZlTm9kZShlbGVtZW50KTtcbiAgICAgIHRocm93IGVsZW1lbnRFcnJvcihlLCBub2RlLm5hbWUpO1xuICAgIH0gZmluYWxseSB7XG4gICAgICB0aGlzLmludGVycHJldGVyLnNjb3BlID0gcmVzdG9yZVNjb3BlO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgY3JlYXRlQ29tcG9uZW50QXJncyhhcmdzOiBLTm9kZS5BdHRyaWJ1dGVbXSk6IFJlY29yZDxzdHJpbmcsIGFueT4ge1xuICAgIGNvbnN0IHJlc3VsdDogUmVjb3JkPHN0cmluZywgYW55PiA9IHt9O1xuICAgIGZvciAoY29uc3QgYXJnIG9mIGFyZ3MpIHtcbiAgICAgIGNvbnN0IGtleSA9IGFyZy5uYW1lLnNwbGl0KFwiOlwiKVsxXTtcbiAgICAgIGlmICh0aGlzLm1vZGUgPT09IFwiZGV2ZWxvcG1lbnRcIiAmJiAvXm9uL2kudGVzdChrZXkpICYmXG4gICAgICAgICAgL15cXHMqW1xcdyQuXStcXHMqXFwoLipcXClcXHMqJC8udGVzdChhcmcudmFsdWUpICYmICFhcmcudmFsdWUuaW5jbHVkZXMoXCI9PlwiKSkge1xuICAgICAgICBjb25zb2xlLndhcm4oYFtLYXNwZXJdIEA6JHtrZXl9PVwiJHthcmcudmFsdWV9XCIgcnVucyBkdXJpbmcgcmVuZGVyLiBQYXNzIGEgaGFuZGxlci5gKTtcbiAgICAgIH1cbiAgICAgIHJlc3VsdFtrZXldID0gdGhpcy5pbnRlcnByZXRlci5leGVjdXRlKGFyZy52YWx1ZSk7XG4gICAgfVxuICAgIHJldHVybiByZXN1bHQ7XG4gIH1cblxuICAvLyBBIHBlbmRpbmcgcmVzdWx0IG11c3Qgbm90IGhvbGQgdGhlIGV2ZW50J3Mgcm93IHNjb3BlIGFmdGVyIHJlbW92YWwuXG4gIHByaXZhdGUgZXZlbnRSZXBvcnRlcihpbnN0YW5jZTogQ29tcG9uZW50LCBhdHRyOiBLTm9kZS5BdHRyaWJ1dGUpIHtcbiAgICByZXR1cm4gKGVycm9yOiB1bmtub3duKSA9PiBoYW5kbGVFcnJvcihiaW5kaW5nRXJyb3IoZXJyb3IsIGluc3RhbmNlLCBhdHRyLCB0aGlzLm1vZGUpLCBcImV2ZW50XCIsIGluc3RhbmNlKTtcbiAgfVxuXG4gIHByaXZhdGUgY3JlYXRlRXZlbnRMaXN0ZW5lcihlbGVtZW50OiBOb2RlLCBhdHRyOiBLTm9kZS5BdHRyaWJ1dGUpOiB2b2lkIHtcbiAgICBjb25zdCBvd25lciA9IHRoaXMuaW50ZXJwcmV0ZXIuc2NvcGU7XG4gICAgY29uc3QgaW5zdGFuY2UgPSBvd25lci5nZXQoXCIkaW5zdGFuY2VcIik7XG4gICAgYmluZEV2ZW50KGVsZW1lbnQsIGF0dHIubmFtZSwgaW5zdGFuY2U/LiRhYm9ydENvbnRyb2xsZXI/LnNpZ25hbCwgZXZlbnQgPT4ge1xuICAgICAgY29uc3QgbGlzdGVuZXJTY29wZSA9IG5ldyBDYWxsYmFja1Njb3BlKG93bmVyLCB7ICRldmVudDogZXZlbnQgfSk7XG4gICAgICBjb25zdCByZXBvcnQgPSB0aGlzLmV2ZW50UmVwb3J0ZXIoaW5zdGFuY2UsIGF0dHIpO1xuICAgICAgdHJ5IHtcbiAgICAgICAgdGhpcy5pbnRlcnByZXRlci5leGVjdXRlKGF0dHIudmFsdWUsIGxpc3RlbmVyU2NvcGUsIGZhbHNlLCByZXN1bHQgPT4gb2JzZXJ2ZVJlc3VsdChyZXN1bHQsIGluc3RhbmNlLCByZXBvcnQpKTtcbiAgICAgIH0gY2F0Y2ggKGVycm9yKSB7XG4gICAgICAgIHJlcG9ydChlcnJvcik7XG4gICAgICB9XG4gICAgfSk7XG4gIH1cblxuICAvLyBUaGUgZGV2ZWxvcG1lbnQgaG90LXJlcGxhY2VtZW50IGVuZ2luZSBkaXNwb3NlcyBhIGhvc3QgaW5kZXBlbmRlbnRseS5cbiAgcHJpdmF0ZSBkZXN0cm95SW5zdGFuY2Uobm9kZTogTm9kZSkgeyBkZXN0cm95SW5zdGFuY2Uobm9kZSk7IH1cblxuICBwdWJsaWMgZGVzdHJveShjb250YWluZXI6IEVsZW1lbnQpOiB2b2lkIHtcbiAgICBmb3IgKGNvbnN0IGNoaWxkIG9mIEFycmF5LmZyb20oY29udGFpbmVyLmNoaWxkTm9kZXMpKSBkZXN0cm95Tm9kZShjaGlsZCk7XG4gIH1cblxuICBwdWJsaWMgbW91bnRSb290KGNvbnRhaW5lcjogRWxlbWVudCwgdGFnOiBzdHJpbmcsIGFyZ3M6IFJlY29yZDxzdHJpbmcsIHVua25vd24+ID0ge30pIHtcbiAgICBjb25zdCBub2RlcyA9IHRoaXMucmVzb2x2ZU5vZGVzKHRhZyk7XG4gICAgY29uc3QgQ2xhc3MgPSB0aGlzLnJlZ2lzdHJ5W3RhZ10uY29tcG9uZW50IGFzIENvbXBvbmVudENsYXNzO1xuICAgIHJldHVybiB0aGlzLm1vdW50SG9zdChjb250YWluZXIsIHRhZywgQ2xhc3MsIGFyZ3MsIG5vZGVzKTtcbiAgfVxuXG4gIHB1YmxpYyBtb3VudENvbXBvbmVudChDbGFzczogQ29tcG9uZW50Q2xhc3MsIGNvbnRhaW5lcjogSFRNTEVsZW1lbnQsIHBhcmFtczogUmVjb3JkPHN0cmluZywgc3RyaW5nPiA9IHt9LCBjdXJyZW50PzogKCkgPT4gYm9vbGVhbik6IHZvaWQge1xuICAgIGNvbnN0IG5vZGVzID0gcGFyc2VDb21wb25lbnQoQ2xhc3MpO1xuICAgIHRoaXMubW91bnRIb3N0KGNvbnRhaW5lciwgXCJkaXZcIiwgQ2xhc3MsIHsgcGFyYW1zOiBwYXJhbXMgfSwgbm9kZXMsIGN1cnJlbnQpO1xuICB9XG5cbiAgcHJpdmF0ZSBtb3VudEhvc3QoY29udGFpbmVyOiBFbGVtZW50LCB0YWc6IHN0cmluZywgQ2xhc3M6IENvbXBvbmVudENsYXNzLCBhcmdzOiBSZWNvcmQ8c3RyaW5nLCB1bmtub3duPiwgbm9kZXM6IEtOb2RlLktOb2RlW10sIGN1cnJlbnQ/OiAoKSA9PiBib29sZWFuKSB7XG4gICAgY29uc3QgaG9zdCA9IGRvY3VtZW50LmNyZWF0ZUVsZW1lbnQodGFnKTtcbiAgICBjb25zdCBtb3VudCA9IGNsYWltKGNvbnRhaW5lcik7XG4gICAgY29uc3Qgc3RhbGUgPSAoKSA9PiBtb3VudHMuZ2V0KGNvbnRhaW5lcikgIT09IG1vdW50IHx8IChjdXJyZW50ICYmICFjdXJyZW50KCkpO1xuICAgIGNvbnN0IGluc3RhbmNlID0gdGhpcy5jcmVhdGVJbnN0YW5jZShDbGFzcywgaG9zdCwgYXJncyk7XG4gICAgLy8gQSBjb25zdHJ1Y3RvciBvciBvbkRlc3Ryb3kgaG9vayBjYW4gc3luY2hyb25vdXNseSBuYXZpZ2F0ZSBhZ2Fpbi5cbiAgICBpZiAoc3RhbGUoKSkge1xuICAgICAgdGhpcy5kZXN0cm95SW5zdGFuY2UoaG9zdCk7XG4gICAgICByZXR1cm47XG4gICAgfVxuICAgIGNvbnN0IHByZXZpb3VzID0gY29udGFpbmVyLmZpcnN0Q2hpbGQ7XG4gICAgdGhpcy5kZXN0cm95KGNvbnRhaW5lcik7XG4gICAgaWYgKHN0YWxlKCkpIHtcbiAgICAgIGlmIChwcmV2aW91cz8ucGFyZW50Tm9kZSA9PT0gY29udGFpbmVyKSBwcmV2aW91cy5yZW1vdmUoKTtcbiAgICAgIHRoaXMuZGVzdHJveUluc3RhbmNlKGhvc3QpO1xuICAgICAgcmV0dXJuO1xuICAgIH1cbiAgICBjb250YWluZXIucmVwbGFjZUNoaWxkcmVuKGhvc3QpO1xuICAgIHRyeSB7XG4gICAgICB0aGlzLnJlbmRlckNvbXBvbmVudEluc3RhbmNlKGluc3RhbmNlLCBub2RlcywgaG9zdCk7XG4gICAgICByZXR1cm4gaW5zdGFuY2U7XG4gICAgfSBjYXRjaCAoZXJyb3IpIHtcbiAgICAgIGhvc3QucmVtb3ZlKCk7XG4gICAgICB0aHJvdyBlcnJvcjtcbiAgICB9XG4gIH1cblxuICBwdWJsaWMgZXh0cmFjdFJvdXRlcyhjaGlsZHJlbjogS05vZGUuS05vZGVbXSwgcGFyZW50R3VhcmQ/OiAoKSA9PiBQcm9taXNlPGJvb2xlYW4+LCBzY29wZT86IFNjb3BlKTogUm91dGVDb25maWdbXSB7XG4gICAgcmV0dXJuIHRlbXBsYXRlUm91dGVzKGNoaWxkcmVuLCBzb3VyY2UgPT4gdGhpcy5pbnRlcnByZXRlci5leGVjdXRlKHNvdXJjZSwgc2NvcGUpLCBwYXJlbnRHdWFyZCA/IFtwYXJlbnRHdWFyZF0gOiBbXSk7XG4gIH1cblxuICBwdWJsaWMgdmlzaXREb2N0eXBlS05vZGUoX25vZGU6IEtOb2RlLkRvY3R5cGUpOiB2b2lkIHtcbiAgICByZXR1cm47XG4gICAgLy8gcmV0dXJuIGRvY3VtZW50LmltcGxlbWVudGF0aW9uLmNyZWF0ZURvY3VtZW50VHlwZShcImh0bWxcIiwgXCJcIiwgXCJcIik7XG4gIH1cblxuICBwdWJsaWMgZXJyb3IoY29kZTogS0Vycm9yQ29kZVR5cGUsIGFyZ3M6IGFueSwgdGFnTmFtZT86IHN0cmluZyk6IHZvaWQge1xuICAgIGlmICh0eXBlb2YgYXJncyA9PT0gXCJzdHJpbmdcIikgYXJncyA9IHsgbWVzc2FnZTogYXJncy5yZXBsYWNlKFwiUnVudGltZSBFcnJvcjogXCIsIFwiXCIpIH07XG4gICAgdGhyb3cgbmV3IEthc3BlckVycm9yKGNvZGUsIGFyZ3MsIHsgdGFnOiB0YWdOYW1lIH0pO1xuICB9XG59XG4iLCJpbXBvcnQgeyBDb21wb25lbnRDbGFzcywgQ29tcG9uZW50UmVnaXN0cnkgfSBmcm9tIFwiLi9jb21wb25lbnRcIjtcbmltcG9ydCB7IFRlbXBsYXRlUGFyc2VyIH0gZnJvbSBcIi4vdGVtcGxhdGUtcGFyc2VyXCI7XG5pbXBvcnQgeyBUcmFuc3BpbGVyIH0gZnJvbSBcIi4vdHJhbnNwaWxlclwiO1xuaW1wb3J0ICogYXMgS0Vycm9yQ29kZSBmcm9tIFwiLi90eXBlcy9jb2Rlc1wiO1xuaW1wb3J0IHsgS2FzcGVyRXJyb3IgfSBmcm9tIFwiLi90eXBlcy9lcnJvclwiO1xuaW1wb3J0IHR5cGUgeyBFcnJvckhhbmRsZXJGbiB9IGZyb20gXCIuL2Vycm9yLWhhbmRsZXJcIjtcblxuZnVuY3Rpb24gaW1wb3J0ZWQobTogUmVjb3JkPHN0cmluZywgQ29tcG9uZW50Q2xhc3M+KSB7XG4gIHJldHVybiBPYmplY3QudmFsdWVzKG0pWzBdO1xufVxuXG5leHBvcnQgZnVuY3Rpb24gbGF6eShcbiAgaW1wb3J0ZXI6ICgpID0+IFByb21pc2U8UmVjb3JkPHN0cmluZywgQ29tcG9uZW50Q2xhc3M+PlxuKTogeyBjb21wb25lbnQ6ICgpID0+IFByb21pc2U8Q29tcG9uZW50Q2xhc3M+OyBsYXp5OiB0cnVlIH0ge1xuICByZXR1cm4ge1xuICAgIGxhenk6IHRydWUsXG4gICAgY29tcG9uZW50OiAoKSA9PiBpbXBvcnRlcigpLnRoZW4oaW1wb3J0ZWQpLFxuICB9O1xufVxuXG5leHBvcnQgZnVuY3Rpb24gZXhlY3V0ZShzb3VyY2U6IHN0cmluZyk6IHN0cmluZyB7XG4gIGNvbnN0IHBhcnNlciA9IG5ldyBUZW1wbGF0ZVBhcnNlcigpO1xuICB0cnkge1xuICAgIGNvbnN0IG5vZGVzID0gcGFyc2VyLnBhcnNlKHNvdXJjZSk7XG4gICAgcmV0dXJuIEpTT04uc3RyaW5naWZ5KG5vZGVzKTtcbiAgfSBjYXRjaCAoZSkge1xuICAgIHJldHVybiBKU09OLnN0cmluZ2lmeShbZSBpbnN0YW5jZW9mIEVycm9yID8gZS5tZXNzYWdlIDogU3RyaW5nKGUpXSk7XG4gIH1cbn1cblxuZXhwb3J0IGZ1bmN0aW9uIHRyYW5zcGlsZShcbiAgc291cmNlOiBzdHJpbmcsXG4gIGVudGl0eT86IHsgW2tleTogc3RyaW5nXTogYW55IH0sXG4gIGNvbnRhaW5lcj86IEhUTUxFbGVtZW50LFxuICByZWdpc3RyeT86IENvbXBvbmVudFJlZ2lzdHJ5XG4pOiBOb2RlIHtcbiAgY29uc3QgcGFyc2VyID0gbmV3IFRlbXBsYXRlUGFyc2VyKCk7XG4gIGNvbnN0IG5vZGVzID0gcGFyc2VyLnBhcnNlKHNvdXJjZSk7XG4gIGNvbnN0IHRyYW5zcGlsZXIgPSBuZXcgVHJhbnNwaWxlcih7IHJlZ2lzdHJ5OiByZWdpc3RyeSB8fCB7fSB9KTtcbiAgY29uc3QgcmVzdWx0ID0gdHJhbnNwaWxlci50cmFuc3BpbGUobm9kZXMsIGVudGl0eSB8fCB7fSwgY29udGFpbmVyKTtcbiAgcmV0dXJuIHJlc3VsdDtcbn1cblxuZXhwb3J0IGludGVyZmFjZSBLYXNwZXJDb25maWcge1xuICByb290Pzogc3RyaW5nIHwgSFRNTEVsZW1lbnQ7XG4gIGVudHJ5Pzogc3RyaW5nO1xuICBhcmdzPzogUmVjb3JkPHN0cmluZywgdW5rbm93bj47XG4gIHJlZ2lzdHJ5OiBDb21wb25lbnRSZWdpc3RyeTtcbiAgbW9kZT86IFwiZGV2ZWxvcG1lbnRcIiB8IFwicHJvZHVjdGlvblwiO1xuICBvbkVycm9yPzogRXJyb3JIYW5kbGVyRm47XG59XG5cbmV4cG9ydCBmdW5jdGlvbiBib290c3RyYXAoY29uZmlnOiBLYXNwZXJDb25maWcpIHtcbiAgY29uc3Qgcm9vdCA9XG4gICAgdHlwZW9mIGNvbmZpZy5yb290ID09PSBcInN0cmluZ1wiXG4gICAgICA/IGRvY3VtZW50LnF1ZXJ5U2VsZWN0b3IoY29uZmlnLnJvb3QpXG4gICAgICA6IGNvbmZpZy5yb290O1xuXG4gIGlmICghcm9vdCkge1xuICAgIHRocm93IG5ldyBLYXNwZXJFcnJvcihcbiAgICAgIEtFcnJvckNvZGUuUk9PVF9FTEVNRU5UX05PVF9GT1VORCxcbiAgICAgIHsgcm9vdDogY29uZmlnLnJvb3QgfVxuICAgICk7XG4gIH1cblxuICBjb25zdCBlbnRyeVRhZyA9IGNvbmZpZy5lbnRyeSB8fCBcImthc3Blci1hcHBcIjtcbiAgaWYgKCFjb25maWcucmVnaXN0cnlbZW50cnlUYWddKSB7XG4gICAgdGhyb3cgbmV3IEthc3BlckVycm9yKFxuICAgICAgS0Vycm9yQ29kZS5FTlRSWV9DT01QT05FTlRfTk9UX0ZPVU5ELFxuICAgICAgeyB0YWc6IGVudHJ5VGFnIH1cbiAgICApO1xuICB9XG5cbiAgY29uc3QgdHJhbnNwaWxlciA9IG5ldyBUcmFuc3BpbGVyKHsgcmVnaXN0cnk6IGNvbmZpZy5yZWdpc3RyeSwgb25FcnJvcjogY29uZmlnLm9uRXJyb3IgfSk7XG5cbiAgaWYgKGNvbmZpZy5tb2RlKSB7XG4gICAgdHJhbnNwaWxlci5tb2RlID0gY29uZmlnLm1vZGU7XG4gIH1cblxuICByZXR1cm4gdHJhbnNwaWxlci5tb3VudFJvb3Qocm9vdCwgZW50cnlUYWcsIGNvbmZpZy5hcmdzKTtcbn1cbiIsImltcG9ydCB0eXBlIHsgQ29tcG9uZW50LCBDb21wb25lbnRDbGFzcywgQ29tcG9uZW50UmVnaXN0cnkgfSBmcm9tIFwiLi9jb21wb25lbnRcIjtcbmltcG9ydCB7IGJvb3RzdHJhcCB9IGZyb20gXCIuL2thc3BlclwiO1xuaW1wb3J0IHsgc2lnbmFsLCB0eXBlIFNpZ25hbCB9IGZyb20gXCIuL3NpZ25hbFwiO1xuXG5leHBvcnQgaW50ZXJmYWNlIEVsZW1lbnRPcHRpb25zIHtcbiAgYXR0cmlidXRlcz86IHJlYWRvbmx5IHN0cmluZ1tdO1xuICByZWdpc3RyeT86IENvbXBvbmVudFJlZ2lzdHJ5O1xuICBtb2RlPzogXCJkZXZlbG9wbWVudFwiIHwgXCJwcm9kdWN0aW9uXCI7XG59XG5cbi8qKiBBZGFwdCBhIGNvbXBvbmVudCB0byB0aGUgbmF0aXZlIEN1c3RvbSBFbGVtZW50cyByZWdpc3RyeSBpbiBhIGJyb3dzZXIuICovXG5leHBvcnQgZnVuY3Rpb24ga2FzcGVyRWxlbWVudChjb21wb25lbnQ6IENvbXBvbmVudENsYXNzLCBvcHRpb25zOiBFbGVtZW50T3B0aW9ucyA9IHt9KTogdHlwZW9mIEhUTUxFbGVtZW50IHtcbiAgY29uc3QgbmFtZXMgPSBbLi4ubmV3IFNldChvcHRpb25zLmF0dHJpYnV0ZXMgPz8gW10pXTtcbiAgcmV0dXJuIGNsYXNzIGV4dGVuZHMgSFRNTEVsZW1lbnQge1xuICAgIHN0YXRpYyBvYnNlcnZlZEF0dHJpYnV0ZXMgPSBuYW1lcztcbiAgICBwcml2YXRlIGFwcD86IENvbXBvbmVudDtcbiAgICBwcml2YXRlIG1vdW50aW5nID0gZmFsc2U7XG4gICAgcHJpdmF0ZSBpbnB1dHM6IFJlY29yZDxzdHJpbmcsIFNpZ25hbDxzdHJpbmcgfCBudWxsPj4gPSBPYmplY3QuY3JlYXRlKG51bGwpO1xuXG4gICAgY29ubmVjdGVkQ2FsbGJhY2soKSB7XG4gICAgICBpZiAodGhpcy5tb3VudGluZyB8fCAhdGhpcy5pc0Nvbm5lY3RlZCkgcmV0dXJuO1xuICAgICAgLy8gQW4gZW5jbG9zaW5nIGFwcCBjYW4gdGVhciBkb3duIG91ciBob3N0IGJlZm9yZSBkaXNjb25uZWN0IHNldHRsZXMuXG4gICAgICBpZiAodGhpcy5hcHAgJiYgIXRoaXMuYXBwLiRhYm9ydENvbnRyb2xsZXIuc2lnbmFsLmFib3J0ZWQpIHJldHVybjtcbiAgICAgIHRoaXMubW91bnRpbmcgPSB0cnVlO1xuICAgICAgdGhpcy5hcHAgPSB1bmRlZmluZWQ7XG4gICAgICB0aGlzLmlucHV0cyA9IE9iamVjdC5jcmVhdGUobnVsbCk7XG4gICAgICB0cnkge1xuICAgICAgICBmb3IgKGNvbnN0IG5hbWUgb2YgbmFtZXMpIHRoaXMuaW5wdXRzW25hbWVdID0gc2lnbmFsKHRoaXMuZ2V0QXR0cmlidXRlKG5hbWUpKTtcbiAgICAgICAgdGhpcy5hcHAgPSBib290c3RyYXAoe1xuICAgICAgICAgIHJvb3Q6IHRoaXMsXG4gICAgICAgICAgZW50cnk6IFwia2FzcGVyXCIsXG4gICAgICAgICAgcmVnaXN0cnk6IHsgLi4ub3B0aW9ucy5yZWdpc3RyeSwga2FzcGVyOiB7IGNvbXBvbmVudDogY29tcG9uZW50IH0gfSxcbiAgICAgICAgICBhcmdzOiB0aGlzLmlucHV0cyxcbiAgICAgICAgICBtb2RlOiBvcHRpb25zLm1vZGUsXG4gICAgICAgIH0pO1xuICAgICAgfSBmaW5hbGx5IHtcbiAgICAgICAgdGhpcy5tb3VudGluZyA9IGZhbHNlO1xuICAgICAgfVxuICAgIH1cblxuICAgIGF0dHJpYnV0ZUNoYW5nZWRDYWxsYmFjayhuYW1lOiBzdHJpbmcsIF9vbGRWYWx1ZTogc3RyaW5nIHwgbnVsbCwgdmFsdWU6IHN0cmluZyB8IG51bGwpIHtcbiAgICAgIGlmICh0aGlzLmlucHV0c1tuYW1lXSkgdGhpcy5pbnB1dHNbbmFtZV0udmFsdWUgPSB2YWx1ZTtcbiAgICB9XG5cbiAgICBkaXNjb25uZWN0ZWRDYWxsYmFjaygpIHtcbiAgICAgIC8vIEEgc3luY2hyb25vdXMgRE9NIG1vdmUgYWxzbyB0cmlnZ2VycyBkaXNjb25uZWN0IGFuZCByZWNvbm5lY3QuXG4gICAgICBjb25zdCBwcmV2aW91cyA9IHRoaXMuYXBwO1xuICAgICAgcXVldWVNaWNyb3Rhc2soKCkgPT4ge1xuICAgICAgICBjb25zdCBhcHAgPSB0aGlzLmFwcDtcbiAgICAgICAgaWYgKCFhcHApIHJldHVybjtcbiAgICAgICAgaWYgKHRoaXMuaXNDb25uZWN0ZWQpIHtcbiAgICAgICAgICBpZiAoYXBwID09PSBwcmV2aW91cyAmJiBhcHAuJGFib3J0Q29udHJvbGxlci5zaWduYWwuYWJvcnRlZCkgdGhpcy5jb25uZWN0ZWRDYWxsYmFjaygpO1xuICAgICAgICAgIHJldHVybjtcbiAgICAgICAgfVxuICAgICAgICB0aGlzLmFwcCA9IHVuZGVmaW5lZDtcbiAgICAgICAgdGhpcy5pbnB1dHMgPSBPYmplY3QuY3JlYXRlKG51bGwpO1xuICAgICAgICBhcHAudHJhbnNwaWxlcj8uZGVzdHJveSh0aGlzKTtcbiAgICAgICAgLy8gQSBkZXN0cm95IGhvb2sgbWF5IGhhdmUgcmVjb25uZWN0ZWQgYW5kIG1vdW50ZWQgYSBzdWNjZXNzb3IuXG4gICAgICAgIGlmICghdGhpcy5hcHApIHRoaXMucmVwbGFjZUNoaWxkcmVuKCk7XG4gICAgICB9KTtcbiAgICB9XG4gIH07XG59XG4iXSwibmFtZXMiOlsic2V0dGxlIiwicGVuZGluZyIsInNpZ25hbCIsImhpc3RvcnkiLCJmbHVzaCIsIktFcnJvckNvZGUuQ0lSQ1VMQVJfQ09NUFVURUQiLCJ3YXRjaCIsImRpc3Bvc2VkIiwiZmFpbHVyZXMiLCJyYXdFZmZlY3QiLCJyYXdDb21wdXRlZCIsIlNldCIsIlRlbXBsYXRlIiwiU3RyaW5nIiwiTnVtYmVyIiwiUGlwZWxpbmUiLCJEZWJ1ZyIsIk5ldyIsIlR5cGVvZiIsIlZvaWQiLCJUb2tlblR5cGUuRW9mIiwiS0Vycm9yQ29kZS5VTkVYUEVDVEVEX1RPS0VOIiwiVG9rZW5UeXBlLklkZW50aWZpZXIiLCJUb2tlblR5cGUuV2l0aCIsIlRva2VuVHlwZS5PZiIsIkV4cHIuRWFjaCIsIlRva2VuVHlwZS5TZW1pY29sb24iLCJUb2tlblR5cGUuRXF1YWwiLCJFeHByLkJpbmFyeSIsIkV4cHIuVmFyaWFibGUiLCJFeHByLkFzc2lnbiIsIkV4cHIuR2V0IiwiRXhwci5TZXQiLCJLRXJyb3JDb2RlLklOVkFMSURfTFZBTFVFIiwiVG9rZW5UeXBlLlBpcGVsaW5lIiwiRXhwci5QaXBlbGluZSIsIlRva2VuVHlwZS5RdWVzdGlvbiIsIlRva2VuVHlwZS5Db2xvbiIsIkV4cHIuVGVybmFyeSIsIlRva2VuVHlwZS5RdWVzdGlvblF1ZXN0aW9uIiwiRXhwci5OdWxsQ29hbGVzY2luZyIsIk5vZGUiLCJUb2tlblR5cGUuQW5kIiwiVG9rZW5UeXBlLk9yIiwiRXhwci5Mb2dpY2FsIiwiVG9rZW5UeXBlLlR5cGVvZiIsIlRva2VuVHlwZS5NaW51cyIsIlRva2VuVHlwZS5CYW5nIiwiVG9rZW5UeXBlLlRpbGRlIiwiVG9rZW5UeXBlLkRvbGxhciIsIlRva2VuVHlwZS5QbHVzUGx1cyIsIlRva2VuVHlwZS5NaW51c01pbnVzIiwiRXhwci5UeXBlb2YiLCJFeHByLlVuYXJ5IiwiRXhwci5Qb3N0Zml4IiwiVG9rZW5UeXBlLk5ldyIsIlRva2VuVHlwZS5RdWVzdGlvbkRvdCIsIlRva2VuVHlwZS5MZWZ0UGFyZW4iLCJUb2tlblR5cGUuUmlnaHRQYXJlbiIsIkV4cHIuTmV3IiwiRXhwci5DYWxsIiwiVG9rZW5UeXBlLkxlZnRCcmFja2V0IiwiVG9rZW5UeXBlLlJpZ2h0QnJhY2tldCIsIlRva2VuVHlwZS5Eb3QiLCJFeHByLktleSIsIlRva2VuVHlwZS5Db21tYSIsIlRva2VuVHlwZS5BcnJvdyIsIlRva2VuVHlwZS5Eb3REb3REb3QiLCJFeHByLlNwcmVhZCIsIlRva2VuVHlwZS5SaWdodEJyYWNlIiwiVG9rZW5UeXBlLkZhbHNlIiwiRXhwci5MaXRlcmFsIiwiVG9rZW5UeXBlLlRydWUiLCJUb2tlblR5cGUuTnVsbCIsIlRva2VuVHlwZS5VbmRlZmluZWQiLCJUb2tlblR5cGUuTnVtYmVyIiwiVG9rZW5UeXBlLlN0cmluZyIsIlRva2VuVHlwZS5UZW1wbGF0ZSIsIkV4cHIuVGVtcGxhdGUiLCJFeHByLkFycm93RnVuY3Rpb24iLCJFeHByLkdyb3VwaW5nIiwiVG9rZW5UeXBlLkxlZnRCcmFjZSIsIkV4cHIuTGlzdCIsIlRva2VuVHlwZS5Wb2lkIiwiRXhwci5Wb2lkIiwiVG9rZW5UeXBlLkRlYnVnIiwiRXhwci5EZWJ1ZyIsIktFcnJvckNvZGUuRVhQRUNURURfRVhQUkVTU0lPTiIsIkV4cHIuRGljdGlvbmFyeSIsIktFcnJvckNvZGUuSU5WQUxJRF9ESUNUSU9OQVJZX0tFWSIsIktFcnJvckNvZGUuVU5URVJNSU5BVEVEX1NUUklORyIsIlV0aWxzLmlzRGlnaXQiLCJVdGlscy5pc0FscGhhTnVtZXJpYyIsIlV0aWxzLmlzQWxwaGEiLCJLRXJyb3JDb2RlLlVOVEVSTUlOQVRFRF9DT01NRU5UIiwiS0Vycm9yQ29kZS5VTkVYUEVDVEVEX0NIQVJBQ1RFUiIsImltcG9ydGVkIiwiUGFyc2VyIiwiS0Vycm9yQ29kZS5OT1RfQV9GVU5DVElPTiIsIktFcnJvckNvZGUuSU5WQUxJRF9QUkVGSVhfUlZBTFVFIiwiS0Vycm9yQ29kZS5JTlZBTElEX1BPU1RGSVhfTFZBTFVFIiwiVG9rZW5UeXBlLk1pbnVzRXF1YWwiLCJUb2tlblR5cGUuU2xhc2giLCJUb2tlblR5cGUuU2xhc2hFcXVhbCIsIlRva2VuVHlwZS5TdGFyIiwiVG9rZW5UeXBlLlN0YXJFcXVhbCIsIlRva2VuVHlwZS5QZXJjZW50IiwiVG9rZW5UeXBlLlBlcmNlbnRFcXVhbCIsIlRva2VuVHlwZS5QbHVzIiwiVG9rZW5UeXBlLlBsdXNFcXVhbCIsIlRva2VuVHlwZS5QaXBlIiwiVG9rZW5UeXBlLkNhcmV0IiwiVG9rZW5UeXBlLkdyZWF0ZXIiLCJUb2tlblR5cGUuR3JlYXRlckVxdWFsIiwiVG9rZW5UeXBlLkxlc3MiLCJUb2tlblR5cGUuTGVzc0VxdWFsIiwiVG9rZW5UeXBlLkVxdWFsRXF1YWwiLCJUb2tlblR5cGUuRXF1YWxFcXVhbEVxdWFsIiwiVG9rZW5UeXBlLkJhbmdFcXVhbCIsIlRva2VuVHlwZS5CYW5nRXF1YWxFcXVhbCIsIlRva2VuVHlwZS5JbnN0YW5jZW9mIiwiVG9rZW5UeXBlLkluIiwiVG9rZW5UeXBlLkxlZnRTaGlmdCIsIlRva2VuVHlwZS5SaWdodFNoaWZ0IiwiS0Vycm9yQ29kZS5VTktOT1dOX0JJTkFSWV9PUEVSQVRPUiIsIktFcnJvckNvZGUuVU5LTk9XTl9VTkFSWV9PUEVSQVRPUiIsIktFcnJvckNvZGUuTk9UX0FfQ0xBU1MiLCJvYnNlcnZlIiwiRWxlbWVudCIsIktFcnJvckNvZGUuVU5FWFBFQ1RFRF9FT0YiLCJLRXJyb3JDb2RlLlVORVhQRUNURURfQ0xPU0lOR19UQUciLCJOb2RlLkRvY3R5cGUiLCJLRXJyb3JDb2RlLkVYUEVDVEVEX0NMT1NJTkdfVEFHIiwiS0Vycm9yQ29kZS5FWFBFQ1RFRF9UQUdfTkFNRSIsIktFcnJvckNvZGUuRVhQRUNURURfQ0xPU0lOR19CUkFDS0VUIiwiTm9kZS5FbGVtZW50IiwiS0Vycm9yQ29kZS5CTEFOS19BVFRSSUJVVEVfTkFNRSIsIk5vZGUuQXR0cmlidXRlIiwiTm9kZS5UZXh0IiwiY2F1c2UiLCJLRXJyb3JDb2RlLlJVTlRJTUVfRVJST1IiLCJlZmZlY3RzIiwiS0Vycm9yQ29kZS5NSVNTSU5HX1JFUVVJUkVEX0FUVFIiLCJyZW1vdmUiLCJmYWlsdXJlIiwiY29udGVudCIsInBhcmVudCIsIktFcnJvckNvZGUuTVVMVElQTEVfU1RSVUNUVVJBTF9ESVJFQ1RJVkVTIiwiS0Vycm9yQ29kZS5NSVNQTEFDRURfQ09ORElUSU9OQUwiLCJLRXJyb3JDb2RlLlJPT1RfRUxFTUVOVF9OT1RfRk9VTkQiLCJLRXJyb3JDb2RlLkVOVFJZX0NPTVBPTkVOVF9OT1RfRk9VTkQiXSwibWFwcGluZ3MiOiJBQVdBLElBQUksZ0JBQXVDO0FBTzNDLFNBQVMsVUFBVSxPQUFnQjtBQUNqQyxNQUFJO0FBQUUsV0FBTyxpQkFBaUIsUUFBUSxRQUFRLElBQUksTUFBTSxPQUFPLEtBQUssQ0FBQztBQUFBLEVBQUcsUUFDbEU7QUFBRSxXQUFPLElBQUksTUFBTSxlQUFlO0FBQUEsRUFBRztBQUM3QztBQUdBLE1BQU0sK0JBQStCLFFBQUE7QUFJckMsU0FBUyxPQUFPLEtBQXNCLE9BQWdCO0FBQ3BELFFBQU0sUUFBUSxJQUFJLE1BQUE7QUFDbEIsTUFBSSxnQkFBZ0IsSUFBSSxLQUFLLEdBQUcsSUFBSSxHQUFHLElBQUksS0FBSztBQUNsRDtBQUlBLGVBQWVBLFNBQU8sUUFBaUIsUUFBZ0I7QUFDckQsTUFBSTtBQUFFLFVBQU07QUFBQSxFQUFRLFNBQVMsT0FBTztBQUFFLFdBQU8sS0FBSztBQUFBLEVBQUc7QUFDdkQ7QUFFQSxTQUFTLGNBQWMsT0FBMkIsT0FBZ0I7QUFDaEUsY0FBWSxPQUFPLFVBQVUsS0FBSztBQUNwQztBQUVPLFNBQVMsY0FBYyxRQUFpQixPQUFnQixRQUFpQjtBQUM5RSxNQUFJLENBQUMsVUFBVyxPQUFPLFdBQVcsWUFBWSxPQUFPLFdBQVcsV0FBYTtBQUc3RSxNQUFJO0FBQ0YsUUFBSSxFQUFFLGtCQUFrQixVQUFVO0FBQ2hDLFlBQU0sT0FBUSxPQUFnQztBQUM5QyxVQUFJLE9BQU8sU0FBUyxXQUFZO0FBQ2hDLGVBQVMsUUFBUSxRQUFRLEVBQUUsTUFBTSxTQUFTLFVBQVUsS0FBSyxLQUFLLE1BQU0sTUFBTSxFQUFBLENBQUc7QUFBQSxJQUMvRTtBQUFBLEVBQ0Ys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
