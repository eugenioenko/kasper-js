let globalHandler = null;
function handleError(error, phase, component) {
  const err = error instanceof Error ? error : new Error(String(error));
  try {
    if (typeof component?.onError === "function") {
      component.onError(err, phase);
      return;
    }
  } catch {
  }
  const handler = component?.transpiler?.onError ?? globalHandler;
  if (handler) {
    try {
      handler(err, { component, phase });
      return;
    } catch {
    }
  }
  console.error(`[Kasper] Error during ${phase}:`, err);
}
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
  // Signals
  CIRCULAR_COMPUTED: "K006-1",
  // Transpiler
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
function codeSnippet(source, line, col, context = 2) {
  const lines = source.split("\n");
  const errorLine = line - 1;
  const start = Math.max(0, errorLine - context);
  const end = Math.min(lines.length - 1, errorLine + context);
  const result = [""];
  for (let i = start; i <= end; i++) {
    const indicator = i === errorLine ? ">" : " ";
    result.push(`  ${indicator} | ${lines[i]}`);
    if (i === errorLine && col > 0) {
      const pointer = " ".repeat(6 + col - 1) + "^";
      result.push(pointer);
    }
  }
  return result.join("\n");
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
          handleError(error, "watcher");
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
          throw new KasperError(KErrorCode.CIRCULAR_COMPUTED);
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
      callback(value, old);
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
    if (this.computing) throw new KasperError(KErrorCode.CIRCULAR_COMPUTED);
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
    if (this.computing) throw new KasperError(KErrorCode.CIRCULAR_COMPUTED);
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
        fn();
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
function ownedCallback(owner, fn) {
  const report = (error) => untracked(() => handleError(error, "watcher", owner));
  return (...args) => {
    try {
      const result = fn(...args);
      if (typeof result?.then === "function") Promise.resolve(result).catch(report);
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
      if (this.check(type)) {
        this.advance();
        return true;
      }
    }
    return false;
  }
  advance() {
    if (!this.eof()) {
      this.current++;
    }
    return this.previous();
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
      KErrorCode.UNEXPECTED_TOKEN,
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
    if (this.match(
      TokenType.Equal,
      TokenType.PlusEqual,
      TokenType.MinusEqual,
      TokenType.StarEqual,
      TokenType.SlashEqual,
      TokenType.PercentEqual
    )) {
      const operator = this.previous();
      const right = this.assignment();
      const value = operator.type === TokenType.Equal ? right : new Binary(expr, operator, right, operator.line);
      if (expr instanceof Variable) return new Assign(expr.name, value, expr.line);
      if (expr instanceof Get) return new Set$1(expr.entity, expr.key, value, expr.line);
      this.error(KErrorCode.INVALID_LVALUE, operator);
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
    if (this.match(TokenType.Typeof)) {
      const operator = this.previous();
      return new Typeof(this.unary(), operator.line);
    }
    if (this.match(
      TokenType.Minus,
      TokenType.Bang,
      TokenType.Tilde,
      TokenType.Dollar,
      TokenType.PlusPlus,
      TokenType.MinusMinus
    )) {
      const operator = this.previous();
      const right = this.unary();
      return new Unary(operator, right, operator.line);
    }
    const expr = this.call();
    if (this.match(TokenType.PlusPlus)) {
      return new Postfix(expr, 1, expr.line);
    }
    if (this.match(TokenType.MinusMinus)) {
      return new Postfix(expr, -1, expr.line);
    }
    return expr;
  }
  call() {
    let construct = this.match(TokenType.New) ? this.previous() : null;
    let expr = this.primary();
    while (true) {
      const optional = this.match(TokenType.QuestionDot) ? this.previous() : null;
      if (this.match(TokenType.LeftParen)) {
        expr = this.finishCall(expr, !!optional, construct);
        construct = null;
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
    const token = this.peek();
    const line = token.line;
    this.advance();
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
        return this.error(KErrorCode.EXPECTED_EXPRESSION, token, { token: token.lexeme });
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
      this.error(KErrorCode.INVALID_DICTIONARY_KEY, key, { token: key.lexeme });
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
    if (this.eof()) this.error(KErrorCode.UNTERMINATED_COMMENT);
    this.advance();
    this.advance();
  }
  string(quote) {
    while (this.peek() !== quote && !this.eof()) {
      this.advance();
    }
    if (this.eof()) this.error(KErrorCode.UNTERMINATED_STRING, { quote });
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
        return this.error(KErrorCode.UNEXPECTED_CHARACTER, { char });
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
      this.error(KErrorCode.NOT_A_FUNCTION, { callee: name ?? fn, name }, target.line);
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
      return this.error(KErrorCode.INVALID_PREFIX_RVALUE, { right: target }, target.line);
    } else {
      return this.error(KErrorCode.INVALID_POSTFIX_LVALUE, { entity: target }, target.line);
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
        this.error(KErrorCode.UNKNOWN_BINARY_OPERATOR, { operator: expr.operator }, expr.line);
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
        this.error(KErrorCode.UNKNOWN_UNARY_OPERATOR, { operator: expr.operator }, expr.line);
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
        KErrorCode.NOT_A_CLASS,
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
      this.error(KErrorCode.UNEXPECTED_EOF, { eofError });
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
      this.error(KErrorCode.UNEXPECTED_CLOSING_TAG);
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
      this.error(KErrorCode.EXPECTED_TAG_NAME);
    }
    const attributes = this.attributes();
    if (this.match("/>") || SelfClosingTags.includes(name) && this.match(">")) {
      return new Element$1(name, attributes, [], true, line);
    }
    if (!this.match(">")) {
      this.error(KErrorCode.EXPECTED_CLOSING_BRACKET);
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
      this.error(KErrorCode.EXPECTED_CLOSING_TAG, { name });
    }
    if (!this.match(name)) {
      this.error(KErrorCode.EXPECTED_CLOSING_TAG, { name });
    }
    this.whitespace();
    if (!this.match(">")) {
      this.error(KErrorCode.EXPECTED_CLOSING_TAG, { name });
    }
  }
  children(parent) {
    const children = [];
    do {
      if (this.eof()) {
        this.error(KErrorCode.EXPECTED_CLOSING_TAG, { name: parent });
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
        this.error(KErrorCode.BLANK_ATTRIBUTE_NAME);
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
    instance.onDestroy?.();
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
      throw new KasperError(KErrorCode.RUNTIME_ERROR, { message: `Expected a function for ${attr.name}="${attr.value}"` });
    }
    return guard;
  };
  for (const child of children) {
    if (child.type !== "element") continue;
    const node = child;
    const attr = (name) => node.attributes.find((a) => a.name === name);
    if (node.name === "guard") {
      const check = attr("@check");
      if (!check) throw new KasperError(KErrorCode.MISSING_REQUIRED_ATTR, { message: "<guard> requires @check attribute." });
      routes.push(...templateRoutes(node.children, resolve, [...parents, guardFor(check)]));
    } else if (node.name === "route") {
      const path = attr("@path"), component = attr("@component"), guard = attr("@guard");
      if (!path || !component) throw new KasperError(KErrorCode.MISSING_REQUIRED_ATTR, { message: "<route> requires @path and @component attributes." });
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
    if (typeof task === "function") task();
    else instance[task]?.();
  } catch (error) {
    handleError(error, "render", instance);
  }
}
function flush() {
  const passes = /* @__PURE__ */ new Map();
  for (const [instance, tasks] of queue) {
    queue.delete(instance);
    if (instance.$abortController?.signal.aborted) continue;
    const count = (passes.get(instance) ?? 0) + 1;
    passes.set(instance, count);
    if (count > 100) {
      if (count === 101) handleError(new Error("Recursive component update limit exceeded"), "render", instance);
      continue;
    }
    updating = instance;
    currentTasks = tasks;
    processed = /* @__PURE__ */ new Set();
    try {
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
    } finally {
      commits = void 0;
      updating = void 0;
      currentTasks = void 0;
      processed = void 0;
    }
    if (!instance.$abortController?.signal.aborted) run(instance, "onRender");
  }
  isScheduled = false;
  const callbacks = nextTickCallbacks.splice(0);
  for (const cb of callbacks) {
    try {
      cb();
    } catch (e) {
      handleError(e, "render");
    }
  }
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
  if (!isScheduled) {
    isScheduled = true;
    queueMicrotask(flush);
  }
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
  if (cb) {
    nextTickCallbacks.push(cb);
    if (!isScheduled) {
      isScheduled = true;
      queueMicrotask(flush);
    }
    return;
  }
  return new Promise((resolve) => {
    nextTickCallbacks.push(resolve);
    if (!isScheduled) {
      isScheduled = true;
      queueMicrotask(flush);
    }
  });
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
          if (initial && !pass && !signal2?.aborted) instance.onMount?.();
          if (!pending2 && !signal2?.aborted && !isUpdating(instance)) instance.onRender?.();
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
  bindingError(error, instance, node) {
    const err = error instanceof KasperError ? error : new KasperError(
      KErrorCode.RUNTIME_ERROR,
      { message: error instanceof Error ? error.message : String(error) }
    );
    if (err !== error) err.cause = error;
    if (err.directive) return err;
    const source = instance?.constructor?.$source;
    err.component = instance?.constructor?.name;
    err.file = source?.file;
    err.line = (source?.offset ?? 0) + node.line;
    err.directive = node.type === "attribute" ? node.name : "{{ }}";
    err.message += `
  at ${err.file ?? err.component ?? "template"}:${err.line} (${err.directive})`;
    const name = err.code === KErrorCode.NOT_A_FUNCTION && err.args.name;
    if (name && instance && this.mode === "development") {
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
  }
  // Creates an effect that restores the current scope on every re-run,
  // so effects set up inside @each always evaluate in their item scope.
  scopedEffect(node, fn) {
    const scope = this.interpreter.scope;
    return effect(() => {
      const prev = this.interpreter.scope;
      this.interpreter.scope = scope;
      try {
        fn();
      } catch (e) {
        const instance = scope.get("$instance");
        const error = this.bindingError(e, instance, node);
        if (!isBatching()) throw error;
        bindingFailed(e);
        untracked(() => handleError(error, "render", instance));
      } finally {
        this.interpreter.scope = prev;
      }
    });
  }
  // Wraps a refresh function so it restores the correct scope when called
  // directly by refreshNode (outside of the signal effect machinery).
  scopedRefresh(fn) {
    const scope = this.interpreter.scope;
    return () => {
      const prev = this.interpreter.scope;
      this.interpreter.scope = scope;
      try {
        fn();
      } catch (error) {
        bindingFailed(error);
        handleError(error, "render", scope.get("$instance"));
      } finally {
        this.interpreter.scope = prev;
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
        throw this.bindingError(error, instance, source);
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
            this.error(KErrorCode.MULTIPLE_STRUCTURAL_DIRECTIVES, {}, el.name);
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
          this.error(KErrorCode.MISPLACED_CONDITIONAL, { name: misplaced.name.slice(1) }, el.name);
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
      if (e instanceof KasperError) throw e.withTag(node.name);
      this.error(KErrorCode.RUNTIME_ERROR, { message: e?.message || String(e) }, node.name);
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
  createEventListener(element, attr) {
    const owner = this.interpreter.scope;
    const instance = owner.get("$instance");
    bindEvent(element, attr.name, instance?.$abortController?.signal, (event) => {
      const listenerScope = new CallbackScope(owner, { $event: event });
      const report = (error) => {
        handleError(this.bindingError(error, instance, attr), "event", instance);
      };
      try {
        const result = this.interpreter.execute(attr.value, listenerScope);
        if (typeof result?.then === "function") Promise.resolve(result).catch(report);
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
    let finalArgs = args;
    if (typeof args === "string") {
      const cleanMessage = args.includes("Runtime Error") ? args.replace("Runtime Error: ", "") : args;
      finalArgs = { message: cleanMessage };
    }
    throw new KasperError(code, finalArgs, { tag: tagName });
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
      KErrorCode.ROOT_ELEMENT_NOT_FOUND,
      { root: config.root }
    );
  }
  const entryTag = config.entry || "kasper-app";
  if (!config.registry[entryTag]) {
    throw new KasperError(
      KErrorCode.ENTRY_COMPONENT_NOT_FOUND,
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
//# sourceMappingURL=data:application/json;charset=utf-8;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoia2FzcGVyLmpzIiwic291cmNlcyI6WyIuLi9zcmMvZXJyb3ItaGFuZGxlci50cyIsIi4uL3NyYy90eXBlcy9lcnJvci50cyIsIi4uL3NyYy9zaWduYWwudHMiLCIuLi9zcmMvcmVzb3VyY2UudHMiLCIuLi9zcmMvY29tcG9uZW50LnRzIiwiLi4vc3JjL3R5cGVzL2V4cHJlc3Npb25zLnRzIiwiLi4vc3JjL3R5cGVzL3Rva2VuLnRzIiwiLi4vc3JjL2V4cHJlc3Npb24tcGFyc2VyLnRzIiwiLi4vc3JjL3V0aWxzLnRzIiwiLi4vc3JjL3NjYW5uZXIudHMiLCIuLi9zcmMvc2NvcGUudHMiLCIuLi9zcmMvaW50ZXJwcmV0ZXIudHMiLCIuLi9zcmMvdHlwZXMvbm9kZXMudHMiLCIuLi9zcmMvdGVtcGxhdGUtcGFyc2VyLnRzIiwiLi4vc3JjL2RvbS1saWZlY3ljbGUudHMiLCIuLi9zcmMvcm91dGVyLnRzIiwiLi4vc3JjL2V2ZW50cy50cyIsIi4uL3NyYy9zY2hlZHVsZXIudHMiLCIuLi9zcmMvY29udHJvbHMudHMiLCIuLi9zcmMvYXR0cmlidXRlcy50cyIsIi4uL3NyYy9sYXp5LnRzIiwiLi4vc3JjL2JvdW5kYXJ5LnRzIiwiLi4vc3JjL2tleWVkLnRzIiwiLi4vc3JjL3RlbXBsYXRlLWJpbmRpbmdzLnRzIiwiLi4vc3JjL3RyYW5zcGlsZXIudHMiLCIuLi9zcmMva2FzcGVyLnRzIiwiLi4vc3JjL2VsZW1lbnRzLnRzIl0sInNvdXJjZXNDb250ZW50IjpbImV4cG9ydCB0eXBlIEVycm9yUGhhc2UgPSAncmVuZGVyJyB8ICd3YXRjaGVyJyB8ICdldmVudCc7XG5cbmV4cG9ydCB0eXBlIEVycm9ySGFuZGxlckZuID0gKFxuICBlcnJvcjogRXJyb3IsXG4gIGNvbnRleHQ6IHsgY29tcG9uZW50PzogYW55OyBwaGFzZTogRXJyb3JQaGFzZSB9XG4pID0+IHZvaWQ7XG5cbmxldCBnbG9iYWxIYW5kbGVyOiBFcnJvckhhbmRsZXJGbiB8IG51bGwgPSBudWxsO1xuXG5leHBvcnQgZnVuY3Rpb24gc2V0RXJyb3JIYW5kbGVyKGhhbmRsZXI6IEVycm9ySGFuZGxlckZuIHwgdW5kZWZpbmVkKTogdm9pZCB7XG4gIGdsb2JhbEhhbmRsZXIgPSBoYW5kbGVyID8/IG51bGw7XG59XG5cbmV4cG9ydCBmdW5jdGlvbiBoYW5kbGVFcnJvcihlcnJvcjogdW5rbm93biwgcGhhc2U6IEVycm9yUGhhc2UsIGNvbXBvbmVudD86IGFueSk6IHZvaWQge1xuICBjb25zdCBlcnIgPSBlcnJvciBpbnN0YW5jZW9mIEVycm9yID8gZXJyb3IgOiBuZXcgRXJyb3IoU3RyaW5nKGVycm9yKSk7XG5cbiAgdHJ5IHtcbiAgICBpZiAodHlwZW9mIGNvbXBvbmVudD8ub25FcnJvciA9PT0gJ2Z1bmN0aW9uJykge1xuICAgICAgY29tcG9uZW50Lm9uRXJyb3IoZXJyLCBwaGFzZSk7XG4gICAgICByZXR1cm47XG4gICAgfVxuICB9IGNhdGNoIHtcbiAgICAvLyBBIGZhaWxpbmcgaGFuZGxlciBvciBnZXR0ZXIgbXVzdCBub3QgaW50ZXJydXB0IHNpYmxpbmcgdXBkYXRlcy5cbiAgfVxuXG4gIGNvbnN0IGhhbmRsZXIgPSBjb21wb25lbnQ/LnRyYW5zcGlsZXI/Lm9uRXJyb3IgPz8gZ2xvYmFsSGFuZGxlcjtcbiAgaWYgKGhhbmRsZXIpIHtcbiAgICB0cnkge1xuICAgICAgaGFuZGxlcihlcnIsIHsgY29tcG9uZW50OiBjb21wb25lbnQsIHBoYXNlOiBwaGFzZSB9KTtcbiAgICAgIHJldHVybjtcbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIGhhbmRsZXIgdGhyZXcsIGZhbGwgdGhyb3VnaFxuICAgIH1cbiAgfVxuXG4gIGNvbnNvbGUuZXJyb3IoYFtLYXNwZXJdIEVycm9yIGR1cmluZyAke3BoYXNlfTpgLCBlcnIpO1xufVxuIiwiZXhwb3J0IGNvbnN0IEtFcnJvckNvZGUgPSB7XG4gIC8vIEJvb3RzdHJhcFxuICBST09UX0VMRU1FTlRfTk9UX0ZPVU5EOiBcIkswMDEtMVwiLFxuICBFTlRSWV9DT01QT05FTlRfTk9UX0ZPVU5EOiBcIkswMDEtMlwiLFxuXG4gIC8vIFNjYW5uZXJcbiAgVU5URVJNSU5BVEVEX0NPTU1FTlQ6IFwiSzAwMi0xXCIsXG4gIFVOVEVSTUlOQVRFRF9TVFJJTkc6IFwiSzAwMi0yXCIsXG4gIFVORVhQRUNURURfQ0hBUkFDVEVSOiBcIkswMDItM1wiLFxuXG4gIC8vIFRlbXBsYXRlIFBhcnNlclxuICBVTkVYUEVDVEVEX0VPRjogXCJLMDAzLTFcIixcbiAgVU5FWFBFQ1RFRF9DTE9TSU5HX1RBRzogXCJLMDAzLTJcIixcbiAgRVhQRUNURURfVEFHX05BTUU6IFwiSzAwMy0zXCIsXG4gIEVYUEVDVEVEX0NMT1NJTkdfQlJBQ0tFVDogXCJLMDAzLTRcIixcbiAgRVhQRUNURURfQ0xPU0lOR19UQUc6IFwiSzAwMy01XCIsXG4gIEJMQU5LX0FUVFJJQlVURV9OQU1FOiBcIkswMDMtNlwiLFxuICBNSVNQTEFDRURfQ09ORElUSU9OQUw6IFwiSzAwMy03XCIsXG4gIERVUExJQ0FURV9JRjogXCJLMDAzLThcIixcbiAgTVVMVElQTEVfU1RSVUNUVVJBTF9ESVJFQ1RJVkVTOiBcIkswMDMtOVwiLFxuXG4gIC8vIEV4cHJlc3Npb24gUGFyc2VyXG4gIFVORVhQRUNURURfVE9LRU46IFwiSzAwNC0xXCIsXG4gIElOVkFMSURfTFZBTFVFOiBcIkswMDQtMlwiLFxuICBFWFBFQ1RFRF9FWFBSRVNTSU9OOiBcIkswMDQtM1wiLFxuICBJTlZBTElEX0RJQ1RJT05BUllfS0VZOiBcIkswMDQtNFwiLFxuXG4gIC8vIEludGVycHJldGVyXG4gIElOVkFMSURfUE9TVEZJWF9MVkFMVUU6IFwiSzAwNS0xXCIsXG4gIFVOS05PV05fQklOQVJZX09QRVJBVE9SOiBcIkswMDUtMlwiLFxuICBJTlZBTElEX1BSRUZJWF9SVkFMVUU6IFwiSzAwNS0zXCIsXG4gIFVOS05PV05fVU5BUllfT1BFUkFUT1I6IFwiSzAwNS00XCIsXG4gIE5PVF9BX0ZVTkNUSU9OOiBcIkswMDUtNVwiLFxuICBOT1RfQV9DTEFTUzogXCJLMDA1LTZcIixcblxuICAvLyBTaWduYWxzXG4gIENJUkNVTEFSX0NPTVBVVEVEOiBcIkswMDYtMVwiLFxuXG4gIC8vIFRyYW5zcGlsZXJcbiAgUlVOVElNRV9FUlJPUjogXCJLMDA3LTFcIixcbiAgTUlTU0lOR19SRVFVSVJFRF9BVFRSOiBcIkswMDctMlwiLFxufSBhcyBjb25zdDtcblxuZXhwb3J0IHR5cGUgS0Vycm9yQ29kZVR5cGUgPSAodHlwZW9mIEtFcnJvckNvZGUpW2tleW9mIHR5cGVvZiBLRXJyb3JDb2RlXTtcblxuZXhwb3J0IGNvbnN0IEVycm9yVGVtcGxhdGVzOiBSZWNvcmQ8c3RyaW5nLCAoYXJnczogYW55KSA9PiBzdHJpbmc+ID0ge1xuICBcIkswMDEtMVwiOiAoYSkgPT4gYFJvb3QgZWxlbWVudCBub3QgZm91bmQ6ICR7YS5yb290fWAsXG4gIFwiSzAwMS0yXCI6IChhKSA9PiBgRW50cnkgY29tcG9uZW50IDwke2EudGFnfT4gbm90IGZvdW5kIGluIHJlZ2lzdHJ5LmAsXG4gIFxuICBcIkswMDItMVwiOiAoKSA9PiAnVW50ZXJtaW5hdGVkIGNvbW1lbnQuIEV4cGVjdGVkIFwiKi9cIicsXG4gIFwiSzAwMi0yXCI6IChhKSA9PiBgVW50ZXJtaW5hdGVkIHN0cmluZy4gRXhwZWN0ZWQgJHthLnF1b3RlfWAsXG4gIFwiSzAwMi0zXCI6IChhKSA9PiBgVW5leHBlY3RlZCBjaGFyYWN0ZXIgJyR7YS5jaGFyfSdgLFxuXG4gIFwiSzAwMy0xXCI6IChhKSA9PiBgVW5leHBlY3RlZCBlbmQgb2YgZmlsZS4gJHthLmVvZkVycm9yfWAsXG4gIFwiSzAwMy0yXCI6ICgpID0+IFwiVW5leHBlY3RlZCBjbG9zaW5nIHRhZ1wiLFxuICBcIkswMDMtM1wiOiAoKSA9PiBcIkV4cGVjdGVkIGEgdGFnIG5hbWVcIixcbiAgXCJLMDAzLTRcIjogKCkgPT4gXCJFeHBlY3RlZCBjbG9zaW5nIHRhZyA+XCIsXG4gIFwiSzAwMy01XCI6IChhKSA9PiBgRXhwZWN0ZWQgPC8ke2EubmFtZX0+YCxcbiAgXCJLMDAzLTZcIjogKCkgPT4gXCJCbGFuayBhdHRyaWJ1dGUgbmFtZVwiLFxuICBcIkswMDMtN1wiOiAoYSkgPT4gYEAke2EubmFtZX0gbXVzdCBiZSBwcmVjZWRlZCBieSBhbiBAaWYgb3IgQGVsc2VpZiBibG9jay5gLFxuICBcIkswMDMtOFwiOiAoKSA9PiBcIlVzZSBvbmx5IG9uZSBvZiBAaWYsIEBlbHNlaWYgb3IgQGVsc2UgcGVyIGVsZW1lbnQuXCIsXG4gIFwiSzAwMy05XCI6ICgpID0+IFwiTXVsdGlwbGUgc3RydWN0dXJhbCBkaXJlY3RpdmVzLiBOZXN0IEBpZiBhbmQgQGVhY2ggdXNpbmcgPHZvaWQ+LlwiLFxuXG4gIFwiSzAwNC0xXCI6IChhKSA9PiBgJHthLm1lc3NhZ2V9LCB1bmV4cGVjdGVkIHRva2VuIFwiJHthLnRva2VufVwiYCxcbiAgXCJLMDA0LTJcIjogKCkgPT4gXCJJbnZhbGlkIGFzc2lnbm1lbnQgdGFyZ2V0LlwiLFxuICBcIkswMDQtM1wiOiAoYSkgPT4gYEV4cGVjdGVkIGV4cHJlc3Npb24sIHVuZXhwZWN0ZWQgdG9rZW4gXCIke2EudG9rZW59XCJgLFxuICBcIkswMDQtNFwiOiAoYSkgPT4gYEV4cGVjdGVkIGEgc3RyaW5nLCBudW1iZXIgb3IgaWRlbnRpZmllciBhcyBrZXksIHVuZXhwZWN0ZWQgdG9rZW4gJHthLnRva2VufWAsXG5cbiAgXCJLMDA1LTFcIjogKGEpID0+IGBJbnZhbGlkIHBvc3RmaXggdGFyZ2V0OiAke2EuZW50aXR5fWAsXG4gIFwiSzAwNS0yXCI6IChhKSA9PiBgVW5rbm93biBiaW5hcnkgb3BlcmF0b3IgJHthLm9wZXJhdG9yfWAsXG4gIFwiSzAwNS0zXCI6IChhKSA9PiBgSW52YWxpZCBwcmVmaXggdGFyZ2V0OiAke2EucmlnaHR9YCxcbiAgXCJLMDA1LTRcIjogKGEpID0+IGBVbmtub3duIHVuYXJ5IG9wZXJhdG9yICR7YS5vcGVyYXRvcn1gLFxuICBcIkswMDUtNVwiOiAoYSkgPT4gYCR7YS5jYWxsZWV9IGlzIG5vdCBhIGZ1bmN0aW9uYCxcbiAgXCJLMDA1LTZcIjogKGEpID0+IGAnJHthLmNsYXp6fScgaXMgbm90IGEgY29uc3RydWN0b3IuYCxcblxuICBcIkswMDYtMVwiOiAoKSA9PiBcIkNpcmN1bGFyIGRlcGVuZGVuY3kgZGV0ZWN0ZWQgaW4gY29tcHV0ZWQgc2lnbmFsXCIsXG5cbiAgXCJLMDA3LTFcIjogKGEpID0+IGEubWVzc2FnZSxcbiAgXCJLMDA3LTJcIjogKGEpID0+IGEubWVzc2FnZSxcbn07XG5cbmZ1bmN0aW9uIGNvZGVTbmlwcGV0KHNvdXJjZTogc3RyaW5nLCBsaW5lOiBudW1iZXIsIGNvbDogbnVtYmVyLCBjb250ZXh0ID0gMik6IHN0cmluZyB7XG4gIGNvbnN0IGxpbmVzID0gc291cmNlLnNwbGl0KFwiXFxuXCIpO1xuICBjb25zdCBlcnJvckxpbmUgPSBsaW5lIC0gMTtcbiAgY29uc3Qgc3RhcnQgPSBNYXRoLm1heCgwLCBlcnJvckxpbmUgLSBjb250ZXh0KTtcbiAgY29uc3QgZW5kID0gTWF0aC5taW4obGluZXMubGVuZ3RoIC0gMSwgZXJyb3JMaW5lICsgY29udGV4dCk7XG5cbiAgY29uc3QgcmVzdWx0OiBzdHJpbmdbXSA9IFtcIlwiXTtcbiAgZm9yIChsZXQgaSA9IHN0YXJ0OyBpIDw9IGVuZDsgaSsrKSB7XG4gICAgY29uc3QgaW5kaWNhdG9yID0gaSA9PT0gZXJyb3JMaW5lID8gXCI+XCIgOiBcIiBcIjtcbiAgICByZXN1bHQucHVzaChgICAke2luZGljYXRvcn0gfCAke2xpbmVzW2ldfWApO1xuICAgIGlmIChpID09PSBlcnJvckxpbmUgJiYgY29sID4gMCkge1xuICAgICAgY29uc3QgcG9pbnRlciA9IFwiIFwiLnJlcGVhdCg2ICsgY29sIC0gMSkgKyBcIl5cIjtcbiAgICAgIHJlc3VsdC5wdXNoKHBvaW50ZXIpO1xuICAgIH1cbiAgfVxuICByZXR1cm4gcmVzdWx0LmpvaW4oXCJcXG5cIik7XG59XG5cbmV4cG9ydCBpbnRlcmZhY2UgS2FzcGVyRXJyb3JPcHRpb25zIHtcbiAgbGluZT86IG51bWJlcjtcbiAgY29sPzogbnVtYmVyO1xuICB0YWc/OiBzdHJpbmc7XG4gIHNvdXJjZT86IHN0cmluZztcbn1cblxuZXhwb3J0IGludGVyZmFjZSBLYXNwZXJEaWFnbm9zdGljIHtcbiAgY29kZTogS0Vycm9yQ29kZVR5cGU7XG4gIG1lc3NhZ2U6IHN0cmluZztcbiAgZmlsZT86IHN0cmluZztcbiAgbGluZT86IG51bWJlcjtcbiAgY29sdW1uPzogbnVtYmVyO1xuICBjb21wb25lbnQ/OiBzdHJpbmc7XG4gIHRhZz86IHN0cmluZztcbiAgZGlyZWN0aXZlPzogc3RyaW5nO1xuICBoaW50Pzogc3RyaW5nO1xufVxuXG5leHBvcnQgY2xhc3MgS2FzcGVyRXJyb3IgZXh0ZW5kcyBFcnJvciB7XG4gIHB1YmxpYyBsaW5lPzogbnVtYmVyO1xuICBwdWJsaWMgY29sPzogbnVtYmVyO1xuICBwdWJsaWMgdGFnTmFtZT86IHN0cmluZztcbiAgcHVibGljIGZpbGU/OiBzdHJpbmc7XG4gIHB1YmxpYyBjb21wb25lbnQ/OiBzdHJpbmc7XG4gIHB1YmxpYyBkaXJlY3RpdmU/OiBzdHJpbmc7XG4gIHB1YmxpYyBoaW50Pzogc3RyaW5nO1xuICBwdWJsaWMgY2F1c2U/OiB1bmtub3duO1xuXG4gIGNvbnN0cnVjdG9yKFxuICAgIHB1YmxpYyBjb2RlOiBLRXJyb3JDb2RlVHlwZSxcbiAgICBwdWJsaWMgYXJnczogYW55ID0ge30sXG4gICAgb3B0aW9uczogS2FzcGVyRXJyb3JPcHRpb25zID0ge31cbiAgKSB7XG4gICAgY29uc3QgeyBsaW5lLCBjb2wsIHRhZywgc291cmNlIH0gPSBvcHRpb25zO1xuXG4gICAgY29uc3QgaXNEZXYgPVxuICAgICAgdHlwZW9mIHByb2Nlc3MgIT09IFwidW5kZWZpbmVkXCJcbiAgICAgICAgPyBwcm9jZXNzLmVudi5OT0RFX0VOViAhPT0gXCJwcm9kdWN0aW9uXCJcbiAgICAgICAgOiAoaW1wb3J0Lm1ldGEgYXMgYW55KS5lbnY/Lk1PREUgIT09IFwicHJvZHVjdGlvblwiO1xuXG4gICAgY29uc3QgdGVtcGxhdGUgPSBFcnJvclRlbXBsYXRlc1tjb2RlXTtcbiAgICBjb25zdCBtZXNzYWdlID0gdGVtcGxhdGVcbiAgICAgID8gdGVtcGxhdGUoYXJncylcbiAgICAgIDogKHR5cGVvZiBhcmdzID09PSAnc3RyaW5nJyA/IGFyZ3MgOiBcIlVua25vd24gZXJyb3JcIik7XG5cbiAgICBjb25zdCB0YWdJbmZvID0gdGFnID8gYFxcbiAgYXQgPCR7dGFnfT5gIDogXCJcIjtcbiAgICBjb25zdCBzbmlwcGV0ID0gbGluZSAhPT0gdW5kZWZpbmVkICYmIHNvdXJjZSA/IGNvZGVTbmlwcGV0KHNvdXJjZSwgbGluZSwgY29sID8/IDApIDogXCJcIjtcbiAgICBjb25zdCBsaW5rID0gaXNEZXZcbiAgICAgID8gYFxcblxcblNlZTogaHR0cHM6Ly9rYXNwZXJqcy50b3AvcmVmZXJlbmNlL2Vycm9ycyMke2NvZGUudG9Mb3dlckNhc2UoKS5yZXBsYWNlKFwiLlwiLCBcIlwiKX1cXG5gXG4gICAgICA6IFwiXCI7XG5cbiAgICBzdXBlcihgWyR7Y29kZX1dICR7bWVzc2FnZX0ke3RhZ0luZm99JHtzbmlwcGV0fSR7bGlua31gKTtcbiAgICB0aGlzLm5hbWUgPSBcIkthc3BlckVycm9yXCI7XG4gICAgdGhpcy5saW5lID0gbGluZTtcbiAgICB0aGlzLmNvbCA9IGNvbDtcbiAgICB0aGlzLnRhZ05hbWUgPSB0YWc7XG4gIH1cblxuICBwdWJsaWMgdG9KU09OKCk6IEthc3BlckRpYWdub3N0aWMge1xuICAgIGNvbnN0IHsgY29kZSwgbWVzc2FnZSwgZmlsZSwgbGluZSwgY29sLCBjb21wb25lbnQsIHRhZ05hbWUsIGRpcmVjdGl2ZSwgaGludCB9ID0gdGhpcztcbiAgICAvLyBEbyBub3Qgc2VyaWFsaXplIHVzZXIgYXJndW1lbnRzLCBET00gb2JqZWN0cyBvciBjaXJjdWxhciBlcnJvciBjYXVzZXMuXG4gICAgcmV0dXJuIHsgY29kZTogY29kZSwgbWVzc2FnZTogbWVzc2FnZSwgZmlsZTogZmlsZSwgbGluZTogbGluZSwgY29sdW1uOiBjb2wsXG4gICAgICBjb21wb25lbnQ6IGNvbXBvbmVudCwgdGFnOiB0YWdOYW1lLCBkaXJlY3RpdmU6IGRpcmVjdGl2ZSwgaGludDogaGludCB9O1xuICB9XG5cbiAgcHVibGljIHdpdGhUYWcodGFnTmFtZTogc3RyaW5nKTogdGhpcyB7XG4gICAgaWYgKCF0aGlzLnRhZ05hbWUpIHtcbiAgICAgIHRoaXMudGFnTmFtZSA9IHRhZ05hbWU7XG4gICAgICB0aGlzLm1lc3NhZ2UgKz0gYFxcbiAgYXQgPCR7dGFnTmFtZX0+YDtcbiAgICB9XG4gICAgcmV0dXJuIHRoaXM7XG4gIH1cbn1cbiIsImltcG9ydCB7IEthc3BlckVycm9yLCBLRXJyb3JDb2RlIH0gZnJvbSBcIi4vdHlwZXMvZXJyb3JcIjtcbmltcG9ydCB7IGhhbmRsZUVycm9yIH0gZnJvbSBcIi4vZXJyb3ItaGFuZGxlclwiO1xuXG50eXBlIExpc3RlbmVyID0gKCkgPT4gdm9pZDtcbnR5cGUgU3Vic2NyaWJlciA9IExpc3RlbmVyICYgeyBkZXJpdmVkPzogQ29tcHV0ZWRTaWduYWw8YW55PjsgY2F1c2U/OiBXcml0ZSB8IG51bGw7IGN1cnNvcj86IG51bWJlciB9O1xuXG5pbnRlcmZhY2UgT2JzZXJ2ZXIge1xuICBmbjogU3Vic2NyaWJlcjtcbiAgZGVwczogU2lnbmFsPGFueT5bXTtcbiAgc3RvcHBlZDogYm9vbGVhbjtcbn1cbmxldCBhY3RpdmVFZmZlY3Q6IE9ic2VydmVyIHwgdW5kZWZpbmVkO1xuXG5mdW5jdGlvbiB0cmltKG9ic2VydmVyOiBPYnNlcnZlciwgbGVuZ3RoOiBudW1iZXIpIHtcbiAgd2hpbGUgKG9ic2VydmVyLmRlcHMubGVuZ3RoID4gbGVuZ3RoKSBvYnNlcnZlci5kZXBzLnBvcCgpIS51bnN1YnNjcmliZShvYnNlcnZlci5mbik7XG59XG5cbmV4cG9ydCBmdW5jdGlvbiB1bnRyYWNrZWQ8VD4oZm46ICgpID0+IFQpOiBUIHtcbiAgY29uc3QgcGFyZW50ID0gYWN0aXZlRWZmZWN0O1xuICBhY3RpdmVFZmZlY3QgPSB1bmRlZmluZWQ7XG4gIHRyeSB7IHJldHVybiBmbigpOyB9IGZpbmFsbHkgeyBhY3RpdmVFZmZlY3QgPSBwYXJlbnQ7IH1cbn1cblxubGV0IGJhdGNoaW5nID0gZmFsc2U7XG5sZXQgZmx1c2hpbmcgPSBmYWxzZTtcbmNvbnN0IGNvbXB1dGVkUXVldWU6IENvbXB1dGVkU2lnbmFsPGFueT5bXSA9IFtdO1xubGV0IGdlbmVyYXRpb24gPSAxO1xubGV0IG1hcmtJbmRleCA9IDA7XG5sZXQgc2V0dGxpbmcgPSBmYWxzZTtcbmxldCBuZXN0aW5nID0gMDtcbmxldCBsaW1pdDogRXJyb3IgfCB1bmRlZmluZWQ7XG5sZXQgc2V0dGxlbWVudCA9IDA7XG4vLyBEaXJlY3QgcmVhZHMgY2FuIHRocm93IGltbWVkaWF0ZWx5LiBTdXJmYWNlIHRoZSBmaXJzdCBxdWV1ZWQgZmFpbHVyZSBhZnRlclxuLy8gYWxsIG90aGVyIHN1YnNjcmliZXJzIGhhdmUgaGFkIGEgY2hhbmNlIHRvIHJ1bi5cbmxldCBmYWlsdXJlOiB7IGVycm9yOiB1bmtub3duIH0gfCB1bmRlZmluZWQ7XG5jb25zdCBlZmZlY3RzOiBTdWJzY3JpYmVyW10gPSBbXTtcbmNvbnN0IG5vdGlmaWNhdGlvbnM6IExpc3RlbmVyW10gPSBbXTtcbi8vIFB1cmUgY29tcHV0ZWQgcHJvcGFnYXRpb24gcGFzc2VzIHRoZSBpbmNvbWluZyBsaW5rIHRocm91Z2ggdW5jaGFuZ2VkLlxuLy8gQ291bnQgZWFjaCBkZXN0aW5hdGlvbiBvbmNlIHBlciBydW4sIGtlZXBpbmcgaW5kaXZpZHVhbCBub3RpZmljYXRpb25zIGRpc3RpbmN0LlxudHlwZSBXcml0ZSA9IHsgdGFyZ2V0OiBTaWduYWw8YW55PjsgcGFyZW50OiBXcml0ZSB8IG51bGw7IHJlcGxheXM/OiBudW1iZXIgfTtcbmxldCBjYXVzZTogV3JpdGUgfCBudWxsID0gbnVsbDtcbmxldCBkZXN0aW5hdGlvbnM6IChXcml0ZSAmIHsgb3RoZXJzPzogU2V0PFNpZ25hbDxhbnk+PiB9KSB8IHVuZGVmaW5lZDtcbmxldCBydW5zOiBNYXA8U2lnbmFsPGFueT4sIG51bWJlcj4gfCB1bmRlZmluZWQ7XG5sZXQgd2F0Y2hlcjogV2F0Y2hlcjxhbnk+IHwgdW5kZWZpbmVkO1xubGV0IGJsb2NrZWQ6IE1hcDxXYXRjaGVyPGFueT4sIFdyaXRlPiB8IHVuZGVmaW5lZDtcblxuZnVuY3Rpb24gZmlyc3RXcml0ZSh0YXJnZXQ6IFNpZ25hbDxhbnk+LCBsaW5rOiBXcml0ZSB8IG51bGwpIHtcbiAgbGV0IGZpcnN0OiBXcml0ZSB8IHVuZGVmaW5lZDtcbiAgZm9yICg7IGxpbms7IGxpbmsgPSBsaW5rLnBhcmVudCkgaWYgKGxpbmsudGFyZ2V0ID09PSB0YXJnZXQpIGZpcnN0ID0gbGluaztcbiAgcmV0dXJuIGZpcnN0O1xufVxuXG5mdW5jdGlvbiB0cmFjZVdyaXRlKHRhcmdldDogU2lnbmFsPGFueT4pIHtcbiAgaWYgKCFmbHVzaGluZyAmJiAhc2V0dGxpbmcpIHJldHVybiBudWxsO1xuICBjb25zdCBsaW5rID0geyB0YXJnZXQ6IHRhcmdldCwgcGFyZW50OiBjYXVzZSB9O1xuICBpZiAoZGVzdGluYXRpb25zPy50YXJnZXQgPT09IHRhcmdldCB8fCBkZXN0aW5hdGlvbnM/Lm90aGVycz8uaGFzKHRhcmdldCkpIHJldHVybiBsaW5rO1xuICBpZiAoY2F1c2UpIHtcbiAgICBydW5zID8/PSBuZXcgTWFwKCk7XG4gICAgY29uc3QgY291bnQgPSBydW5zLmdldCh0YXJnZXQpID8/IDA7XG4gICAgLy8gT25seSBpbnNwZWN0IGFuY2VzdHJ5IGZvciBmcmVxdWVudGx5IHdyaXR0ZW4gc2lnbmFscy4gQ2hhcmdlIHRoZVxuICAgIC8vIG9yaWdpbmFsIHdyaXRlLCBrZWVwaW5nIGluZGVwZW5kZW50IHVwZGF0ZXMgaW4gb25lIGJhdGNoIHNlcGFyYXRlLlxuICAgIGlmIChjb3VudCA+PSAxMDApIHtcbiAgICAgIGNvbnN0IGZpcnN0ID0gZmlyc3RXcml0ZSh0YXJnZXQsIGNhdXNlKTtcbiAgICAgIGlmIChmaXJzdCAmJiAoZmlyc3QucmVwbGF5cyA9IChmaXJzdC5yZXBsYXlzID8/IDApICsgMSkgPj0gMTAwKSB7XG4gICAgICAgIGlmICh3YXRjaGVyKSAoYmxvY2tlZCA/Pz0gbmV3IE1hcCgpKS5zZXQod2F0Y2hlciwgZmlyc3QpO1xuICAgICAgICB0aHJvdyBFcnJvcihcIlJlY3Vyc2l2ZSBzaWduYWwgdXBkYXRlIGxpbWl0IGV4Y2VlZGVkXCIpO1xuICAgICAgfVxuICAgIH1cbiAgICBydW5zLnNldCh0YXJnZXQsIGNvdW50ICsgMSk7XG4gIH1cbiAgaWYgKCFkZXN0aW5hdGlvbnMpIGRlc3RpbmF0aW9ucyA9IGxpbms7XG4gIGVsc2UgKGRlc3RpbmF0aW9ucy5vdGhlcnMgPz89IG5ldyBTZXQoKSkuYWRkKHRhcmdldCk7XG4gIHJldHVybiBsaW5rO1xufVxuXG4vLyBEcmFpbiBvbmx5IGRlcml2ZWQgdmFsdWVzLiBBIHJlYWQgaW5zaWRlIGEgYmF0Y2ggbXVzdCBub3QgcmVsZWFzZSBwZW5kaW5nXG4vLyBlZmZlY3RzIG9yIHdhdGNoZXJzLiBJdGVyYXRpb24gaW5jbHVkZXMgbmV3IHdvcmsgYXBwZW5kZWQgYnkgZWFybGllciBpdGVtcy5cbmZ1bmN0aW9uIHNldHRsZSh0YXJnZXQ/OiBDb21wdXRlZFNpZ25hbDxhbnk+KSB7XG4gIHdoaWxlIChtYXJrSW5kZXggPCBjb21wdXRlZFF1ZXVlLmxlbmd0aCkgY29tcHV0ZWRRdWV1ZVttYXJrSW5kZXgrK10ubWFya0RlcGVuZGVudHMoKTtcbiAgLy8gQW4gZXhwbGljaXQgcmVhZCBpbnNpZGUgYSBiYXRjaCBzaG91bGQgbm90IGV4cG9zZSBpbnRlcm1lZGlhdGUgdmFsdWVzXG4gIC8vIGZyb20gdW5yZWxhdGVkIGJyYW5jaGVzLiBXYWxrIG9ubHkgdGhlIHJlcXVlc3RlZCBpbnB1dHMsIHdpdGhvdXQgcmVjdXJzaW9uLlxuICBsZXQgbmVlZGVkOiBTZXQ8Q29tcHV0ZWRTaWduYWw8YW55Pj4gfCB1bmRlZmluZWQ7XG4gIGlmICh0YXJnZXQpIHtcbiAgICBpZiAodGFyZ2V0Lm1hcmtlZCAhPT0gZ2VuZXJhdGlvbikgcmV0dXJuO1xuICAgIG5lZWRlZCA9IG5ldyBTZXQoW3RhcmdldF0pO1xuICAgIGZvciAoY29uc3Qgbm9kZSBvZiBuZWVkZWQpIHtcbiAgICAgIGZvciAoY29uc3QgaW5wdXQgb2Ygbm9kZS5pbnB1dHMpIHtcbiAgICAgICAgaWYgKGlucHV0IGluc3RhbmNlb2YgQ29tcHV0ZWRTaWduYWwgJiYgaW5wdXQubWFya2VkID09PSBnZW5lcmF0aW9uKSBuZWVkZWQuYWRkKGlucHV0KTtcbiAgICAgIH1cbiAgICB9XG4gIH1cbiAgc2V0dGxpbmcgPSB0cnVlO1xuICBzZXR0bGVtZW50Kys7XG4gIGZvciAoY29uc3QgaXRlbSBvZiBjb21wdXRlZFF1ZXVlKSB7XG4gICAgaWYgKCFpdGVtLmRpcnR5IHx8IChuZWVkZWQgJiYgIW5lZWRlZC5oYXMoaXRlbSkpKSBjb250aW51ZTtcbiAgICB0cnkgeyBpdGVtLnJlZnJlc2goKTsgfSBjYXRjaCAoZXJyb3IpIHtcbiAgICAgIGZhaWx1cmUgPz89IHsgZXJyb3I6IGVycm9yIH07XG4gICAgfVxuICB9XG4gIHNldHRsaW5nID0gZmFsc2U7XG4gIGlmICghdGFyZ2V0KSB7XG4gICAgbWFya0luZGV4ID0gY29tcHV0ZWRRdWV1ZS5sZW5ndGggPSAwO1xuICAgIGdlbmVyYXRpb24rKztcbiAgfVxufVxuXG5mdW5jdGlvbiBmbHVzaCgpIHtcbiAgaWYgKGJhdGNoaW5nIHx8IGZsdXNoaW5nKSByZXR1cm47XG4gIGZsdXNoaW5nID0gdHJ1ZTtcbiAgY29uc3QgcGFyZW50ID0gYWN0aXZlRWZmZWN0O1xuICBhY3RpdmVFZmZlY3QgPSB1bmRlZmluZWQ7XG4gIGxldCBlZmZlY3RJbmRleCA9IDAsIGluZGV4ID0gMDtcbiAgdHJ5IHtcbiAgICB3aGlsZSAoY29tcHV0ZWRRdWV1ZS5sZW5ndGggfHwgZWZmZWN0SW5kZXggPCBlZmZlY3RzLmxlbmd0aCB8fCBpbmRleCA8IG5vdGlmaWNhdGlvbnMubGVuZ3RoKSB7XG4gICAgICBpZiAoY29tcHV0ZWRRdWV1ZS5sZW5ndGgpIHNldHRsZSgpO1xuICAgICAgd2hpbGUgKGVmZmVjdEluZGV4IDwgZWZmZWN0cy5sZW5ndGgpIHtcbiAgICAgICAgY29uc3QgcnVuID0gZWZmZWN0c1tlZmZlY3RJbmRleCsrXTtcbiAgICAgICAgd2F0Y2hlciA9IGRlc3RpbmF0aW9ucyA9IHVuZGVmaW5lZDtcbiAgICAgICAgY2F1c2UgPSBydW4uY2F1c2UhO1xuICAgICAgICBydW4uY2F1c2UgPSB1bmRlZmluZWQ7XG4gICAgICAgIHRyeSB7IHJ1bigpOyB9IGNhdGNoIChlcnJvcikge1xuICAgICAgICAgIGZhaWx1cmUgPz89IHsgZXJyb3I6IGVycm9yIH07XG4gICAgICAgIH1cbiAgICAgICAgaWYgKGNvbXB1dGVkUXVldWUubGVuZ3RoKSBicmVhaztcbiAgICAgIH1cbiAgICAgIGlmICghY29tcHV0ZWRRdWV1ZS5sZW5ndGggJiYgaW5kZXggPCBub3RpZmljYXRpb25zLmxlbmd0aCkge1xuICAgICAgICB0cnkgeyBub3RpZmljYXRpb25zW2luZGV4KytdKCk7IH0gY2F0Y2ggKGVycm9yKSB7IGhhbmRsZUVycm9yKGVycm9yLCBcIndhdGNoZXJcIik7IH1cbiAgICAgIH1cbiAgICB9XG4gIH0gZmluYWxseSB7XG4gICAgY2F1c2UgPSBudWxsO1xuICAgIHdhdGNoZXIgPSBkZXN0aW5hdGlvbnMgPSBydW5zID0gYmxvY2tlZCA9IHVuZGVmaW5lZDtcbiAgICBlZmZlY3RzLmxlbmd0aCA9IG5vdGlmaWNhdGlvbnMubGVuZ3RoID0gMDtcbiAgICBhY3RpdmVFZmZlY3QgPSBwYXJlbnQ7XG4gICAgZmx1c2hpbmcgPSBmYWxzZTtcbiAgfVxuICBpZiAoZmFpbHVyZSkge1xuICAgIGNvbnN0IHsgZXJyb3IgfSA9IGZhaWx1cmU7XG4gICAgZmFpbHVyZSA9IHVuZGVmaW5lZDtcbiAgICB0aHJvdyBlcnJvcjtcbiAgfVxufVxuXG50eXBlIFdhdGNoZXI8VD4gPSAobmV3VmFsdWU6IFQsIG9sZFZhbHVlOiBUKSA9PiB2b2lkO1xuXG5leHBvcnQgaW50ZXJmYWNlIFNpZ25hbE9wdGlvbnMge1xuICBzaWduYWw/OiBBYm9ydFNpZ25hbDtcbn1cblxuZXhwb3J0IGNsYXNzIFNpZ25hbDxUPiB7XG4gIHByb3RlY3RlZCBfdmFsdWU6IFQ7XG4gIHByaXZhdGUgc3Vic2NyaWJlcnM6IE1hcDxTdWJzY3JpYmVyLCBudW1iZXI+IHwgdW5kZWZpbmVkID0gdW5kZWZpbmVkO1xuICBwcml2YXRlIHdhdGNoZXJzPzogU2V0PFdhdGNoZXI8VD4+O1xuXG4gIGNvbnN0cnVjdG9yKGluaXRpYWxWYWx1ZTogVCkge1xuICAgIHRoaXMuX3ZhbHVlID0gaW5pdGlhbFZhbHVlO1xuICB9XG5cbiAgcHJvdGVjdGVkIHRyYWNrKCkge1xuICAgIGNvbnN0IG9ic2VydmVyID0gYWN0aXZlRWZmZWN0O1xuICAgIGlmICghb2JzZXJ2ZXIgfHwgb2JzZXJ2ZXIuc3RvcHBlZCkgcmV0dXJuO1xuICAgIC8vIE1vc3QgcnVucyByZWFkIHRoZSBzYW1lIHNpZ25hbHMgaW4gb3JkZXIuIEtlZXAgdGhhdCBwcmVmaXggc3Vic2NyaWJlZFxuICAgIC8vIGFuZCBvbmx5IHJlcGxhY2UgdGhlIHRhaWwgd2hlbiBhIGJyYW5jaCBjaGFuZ2VzLlxuICAgIGNvbnN0IHJ1biA9IG9ic2VydmVyLmZuO1xuICAgIGlmIChvYnNlcnZlci5kZXBzW3J1bi5jdXJzb3JdICE9PSB0aGlzKSB7XG4gICAgICBjb25zdCBpbmRleCA9IHRoaXMuc3Vic2NyaWJlcnM/LmdldChydW4pO1xuICAgICAgaWYgKGluZGV4ICE9PSB1bmRlZmluZWQgJiYgaW5kZXggPCBydW4uY3Vyc29yKSByZXR1cm47XG4gICAgICB0cmltKG9ic2VydmVyLCBydW4uY3Vyc29yKTtcbiAgICAgICh0aGlzLnN1YnNjcmliZXJzID8/PSBuZXcgTWFwKCkpLnNldChydW4sIHJ1bi5jdXJzb3IpO1xuICAgICAgb2JzZXJ2ZXIuZGVwcy5wdXNoKHRoaXMpO1xuICAgIH1cbiAgICBydW4uY3Vyc29yKys7XG4gIH1cblxuICBnZXQgdmFsdWUoKTogVCB7XG4gICAgdGhpcy50cmFjaygpO1xuICAgIHJldHVybiB0aGlzLl92YWx1ZTtcbiAgfVxuXG4gIHByb3RlY3RlZCBub3RpZnkobWFya09ubHkgPSBmYWxzZSwgc291cmNlID0gY2F1c2UpIHtcbiAgICBpZiAoIXRoaXMuc3Vic2NyaWJlcnMpIHJldHVybjtcbiAgICBmb3IgKGNvbnN0IFtzdWIsIGluZGV4XSBvZiB0aGlzLnN1YnNjcmliZXJzKSB7XG4gICAgICAvLyBEdXJpbmcgZXZhbHVhdGlvbiBvbmx5IHRoZSBhbHJlYWR5LXJlYWQgcHJlZml4IGlzIGxpdmUuIFRoaXMgYWxzb1xuICAgICAgLy8gYXBwbGllcyB3aGVuIGEgbmVzdGVkIG9ic2VydmVyIGlzIHJ1bm5pbmcgb24gYmVoYWxmIG9mIGl0cyBwYXJlbnQuXG4gICAgICBpZiAoaW5kZXggPj0gc3ViLmN1cnNvcikgY29udGludWU7XG4gICAgICBjb25zdCBpdGVtID0gc3ViLmRlcml2ZWQ7XG4gICAgICBpZiAoaXRlbSkge1xuICAgICAgICBpZiAobWFya09ubHkgPyBpdGVtLm1hcmtlZCA9PT0gZ2VuZXJhdGlvbiA6IGl0ZW0uZGlydHkpIGNvbnRpbnVlO1xuICAgICAgICBpZiAoIW1hcmtPbmx5KSB7XG4gICAgICAgICAgaXRlbS5kaXJ0eSA9IHRydWU7XG4gICAgICAgICAgaXRlbS5jYXVzZSA9IHNvdXJjZTtcbiAgICAgICAgfVxuICAgICAgICBpdGVtLm1hcmtlZCA9IGdlbmVyYXRpb247XG4gICAgICAgIGNvbXB1dGVkUXVldWUucHVzaChpdGVtKTtcbiAgICAgIH0gZWxzZSBpZiAoIW1hcmtPbmx5ICYmIHN1Yi5jYXVzZSA9PT0gdW5kZWZpbmVkKSB7XG4gICAgICAgIHN1Yi5jYXVzZSA9IHNvdXJjZTtcbiAgICAgICAgZWZmZWN0cy5wdXNoKHN1Yik7XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgc2V0IHZhbHVlKG5ld1ZhbHVlOiBUKSB7XG4gICAgaWYgKHRoaXMuX3ZhbHVlICE9PSBuZXdWYWx1ZSkge1xuICAgICAgaWYgKCF0aGlzLnN1YnNjcmliZXJzICYmICF0aGlzLndhdGNoZXJzKSB7XG4gICAgICAgIHRoaXMuX3ZhbHVlID0gbmV3VmFsdWU7XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cbiAgICAgIGxldCBzb3VyY2UgPSBjYXVzZTtcbiAgICAgIGlmICh0aGlzLndyaXRhYmxlKSB7XG4gICAgICAgIGlmIChhY3RpdmVFZmZlY3Q/LmZuLmRlcml2ZWQgJiYgKHRoaXMuc3Vic2NyaWJlcnM/LmdldChhY3RpdmVFZmZlY3QuZm4pID8/IEluZmluaXR5KSA8IGFjdGl2ZUVmZmVjdC5mbi5jdXJzb3IpIHtcbiAgICAgICAgICB0aHJvdyBuZXcgS2FzcGVyRXJyb3IoS0Vycm9yQ29kZS5DSVJDVUxBUl9DT01QVVRFRCk7XG4gICAgICAgIH1cbiAgICAgICAgc291cmNlID0gdHJhY2VXcml0ZSh0aGlzKTtcbiAgICAgICAgaWYgKCFzb3VyY2UgJiYgdGhpcy53YXRjaGVycykgc291cmNlID0geyB0YXJnZXQ6IHRoaXMsIHBhcmVudDogbnVsbCB9O1xuICAgICAgfVxuICAgICAgY29uc3Qgb2xkVmFsdWUgPSB0aGlzLl92YWx1ZTtcbiAgICAgIHRoaXMuX3ZhbHVlID0gbmV3VmFsdWU7XG4gICAgICB0aGlzLm5vdGlmeShmYWxzZSwgc291cmNlKTtcbiAgICAgIGlmICh0aGlzLndhdGNoZXJzKSBmb3IgKGNvbnN0IGZuIG9mIHRoaXMud2F0Y2hlcnMpIHtcbiAgICAgICAgbm90aWZpY2F0aW9ucy5wdXNoKCgpID0+IHtcbiAgICAgICAgICBpZiAoIXRoaXMud2F0Y2hlcnM/LmhhcyhmbikpIHJldHVybjtcbiAgICAgICAgICBjb25zdCBsb29wID0gYmxvY2tlZD8uZ2V0KGZuKTtcbiAgICAgICAgICBpZiAobG9vcCAmJiBmaXJzdFdyaXRlKGxvb3AudGFyZ2V0LCBzb3VyY2UpID09PSBsb29wKSByZXR1cm47XG4gICAgICAgICAgd2F0Y2hlciA9IGZuO1xuICAgICAgICAgIGRlc3RpbmF0aW9ucyA9IHVuZGVmaW5lZDtcbiAgICAgICAgICBjYXVzZSA9IHNvdXJjZTtcbiAgICAgICAgICBmbihuZXdWYWx1ZSwgb2xkVmFsdWUpO1xuICAgICAgICB9KTtcbiAgICAgIH1cbiAgICAgIGZsdXNoKCk7XG4gICAgfVxuICB9XG5cbiAgb25DaGFuZ2UoZm46IFdhdGNoZXI8VD4sIG9wdGlvbnM/OiBTaWduYWxPcHRpb25zKTogKCkgPT4gdm9pZCB7XG4gICAgaWYgKG9wdGlvbnM/LnNpZ25hbD8uYWJvcnRlZCkgcmV0dXJuICgpID0+IHt9O1xuICAgIC8vIFJldGFpbmluZyBhIHN0b3BwZWQgaGFuZGxlIG11c3Qgbm90IHBpbiB0aGUgc2lnbmFsIG9yIGNhbGxiYWNrLlxuICAgIGxldCByZWdpc3RyYXRpb24gPSB7IHNvdXJjZTogdGhpcywgZm46IGZuLCBhYm9ydDogb3B0aW9ucz8uc2lnbmFsIH07XG4gICAgY29uc3Qgd2F0Y2g6IFdhdGNoZXI8VD4gPSAodmFsdWUsIG9sZCkgPT4ge1xuICAgICAgY29uc3QgY2FsbGJhY2sgPSByZWdpc3RyYXRpb24uZm47XG4gICAgICBjYWxsYmFjayh2YWx1ZSwgb2xkKTtcbiAgICB9O1xuICAgICh0aGlzLndhdGNoZXJzID8/PSBuZXcgU2V0KCkpLmFkZCh3YXRjaCk7XG4gICAgY29uc3Qgc3RvcCA9ICgpID0+IHtcbiAgICAgIGlmICghcmVnaXN0cmF0aW9uKSByZXR1cm47XG4gICAgICBjb25zdCB7IHNvdXJjZSwgYWJvcnQgfSA9IHJlZ2lzdHJhdGlvbjtcbiAgICAgIHJlZ2lzdHJhdGlvbiA9IHVuZGVmaW5lZDtcbiAgICAgIHNvdXJjZS53YXRjaGVycyEuZGVsZXRlKHdhdGNoKTtcbiAgICAgIGlmICghc291cmNlLndhdGNoZXJzIS5zaXplKSBzb3VyY2Uud2F0Y2hlcnMgPSB1bmRlZmluZWQ7XG4gICAgICBhYm9ydD8ucmVtb3ZlRXZlbnRMaXN0ZW5lcihcImFib3J0XCIsIHN0b3ApO1xuICAgIH07XG4gICAgcmVnaXN0cmF0aW9uLmFib3J0Py5hZGRFdmVudExpc3RlbmVyKFwiYWJvcnRcIiwgc3RvcCwgeyBvbmNlOiB0cnVlIH0pO1xuICAgIHJldHVybiBzdG9wO1xuICB9XG5cbiAgdW5zdWJzY3JpYmUoZm46IExpc3RlbmVyKSB7XG4gICAgaWYgKHRoaXMuc3Vic2NyaWJlcnM/LmRlbGV0ZShmbikgJiYgIXRoaXMuc3Vic2NyaWJlcnMuc2l6ZSkgdGhpcy5zdWJzY3JpYmVycyA9IHVuZGVmaW5lZDtcbiAgfVxuXG4gIGdldCB3cml0YWJsZSgpOiBib29sZWFuIHsgcmV0dXJuIHRydWU7IH1cbiAgdG9TdHJpbmcoKSB7IHJldHVybiBTdHJpbmcodGhpcy52YWx1ZSk7IH1cbiAgcGVlaygpIHsgcmV0dXJuIHRoaXMuX3ZhbHVlOyB9XG59XG5cbmNsYXNzIENvbXB1dGVkU2lnbmFsPFQ+IGV4dGVuZHMgU2lnbmFsPFQ+IHtcbiAgZ2V0IHdyaXRhYmxlKCk6IGJvb2xlYW4geyByZXR1cm4gZmFsc2U7IH1cbiAgaW5wdXRzOiBTaWduYWw8YW55PltdO1xuICBtYXJrZWQgPSAwO1xuICBkaXJ0eSA9IGZhbHNlO1xuICBjYXVzZTogV3JpdGUgfCBudWxsID0gbnVsbDtcbiAgcHJpdmF0ZSBjb21wdXRpbmcgPSBmYWxzZTtcbiAgcHJpdmF0ZSBmYWlsdXJlPzogeyBlcnJvcjogdW5rbm93bjsgcGFzczogbnVtYmVyIH07XG4gIHByaXZhdGUgcnVuOiBMaXN0ZW5lcjtcblxuICBjb25zdHJ1Y3RvcihmbjogKCkgPT4gVCwgb3B0aW9ucz86IFNpZ25hbE9wdGlvbnMpIHtcbiAgICBzdXBlcih1bmRlZmluZWQgYXMgVCk7XG4gICAgY29uc3Qgc3RvcCA9IG9ic2VydmUoKCkgPT4ge1xuICAgICAgdGhpcy5jb21wdXRpbmcgPSB0cnVlO1xuICAgICAgdHJ5IHtcbiAgICAgICAgY29uc3QgbmV4dCA9IGZuKCk7XG4gICAgICAgIGlmIChsaW1pdCkgdGhyb3cgbGltaXQ7XG4gICAgICAgIC8vIEEgZmFpbGVkIHJlYWQgY2FuIHJlY292ZXIgdG8gaXRzIHByZXZpb3VzIHZhbHVlLiBSZXRyeSBkZXBlbmRlbnRzXG4gICAgICAgIC8vIHdpdGhvdXQgZmFicmljYXRpbmcgYSB2YWx1ZSBjaGFuZ2UgZm9yIHdhdGNoZXJzLlxuICAgICAgICBpZiAodGhpcy5mYWlsdXJlICYmIG5leHQgPT09IHRoaXMuX3ZhbHVlKSB0aGlzLm5vdGlmeSgpO1xuICAgICAgICB0aGlzLmZhaWx1cmUgPSB1bmRlZmluZWQ7XG4gICAgICAgIHN1cGVyLnZhbHVlID0gbmV4dDtcbiAgICAgIH0gY2F0Y2ggKGVycm9yKSB7XG4gICAgICAgIGlmIChsaW1pdCkge1xuICAgICAgICAgIHRoaXMuZmFpbHVyZSA9IHsgZXJyb3I6IGxpbWl0LCBwYXNzOiAtMSB9O1xuICAgICAgICAgIHRocm93IGxpbWl0O1xuICAgICAgICB9XG4gICAgICAgIC8vIFJlZnJlc2ggZXJyb3IgY29uc3VtZXJzIG9uY2UgcGVyIHBhc3MsIGV2ZW4gb24gY29uc2VjdXRpdmUgZmFpbHVyZXMuXG4gICAgICAgIGlmICh0aGlzLmZhaWx1cmU/LnBhc3MgIT09IHNldHRsZW1lbnQpIHRoaXMubm90aWZ5KCk7XG4gICAgICAgIHRoaXMuZmFpbHVyZSA9IHsgZXJyb3I6IGVycm9yLCBwYXNzOiBzZXR0bGVtZW50IH07XG4gICAgICAgIHRocm93IGVycm9yO1xuICAgICAgfSBmaW5hbGx5IHtcbiAgICAgICAgdGhpcy5jb21wdXRpbmcgPSBmYWxzZTtcbiAgICAgIH1cbiAgICB9LCBvcHRpb25zLCB0aGlzKTtcbiAgICB0aGlzLnJ1biA9IHN0b3AucnVuO1xuICB9XG5cbiAgbWFya0RlcGVuZGVudHMoKSB7XG4gICAgdGhpcy5ub3RpZnkodHJ1ZSk7XG4gIH1cblxuICAvLyBXYWxrIHBvdGVudGlhbGx5IHN0YWxlIGlucHV0cyB3aXRob3V0IHVzaW5nIHRoZSBKYXZhU2NyaXB0IGNhbGwgc3RhY2suXG4gIC8vIEFzIHNvb24gYXMgYW4gaW5wdXQgY2hhbmdlcywgcnVuIHRoZSBjYWxsYmFjay4gSXRzIG5ldyBicmFuY2ggZGVjaWRlc1xuICAvLyB3aGljaCBlZGdlcyBhcmUgc3RpbGwgbGl2ZSBhbmQgd2hldGhlciB0aGVyZSBpcyBhIHJlYWwgY3ljbGUuXG4gIHByaXZhdGUgdmFsaWRhdGUoKSB7XG4gICAgY29uc3QgcGF0aCA9IFt7IG5vZGU6IHRoaXMgYXMgQ29tcHV0ZWRTaWduYWw8YW55PiwgaW5kZXg6IDAgfV07XG4gICAgd2hpbGUgKHBhdGgubGVuZ3RoKSB7XG4gICAgICBjb25zdCBmcmFtZSA9IHBhdGhbcGF0aC5sZW5ndGggLSAxXTtcbiAgICAgIGNvbnN0IG5vZGUgPSBmcmFtZS5ub2RlO1xuICAgICAgaWYgKCFub2RlLmRpcnR5ICYmIGZyYW1lLmluZGV4IDwgbm9kZS5pbnB1dHMubGVuZ3RoKSB7XG4gICAgICAgIGNvbnN0IGlucHV0ID0gbm9kZS5pbnB1dHNbZnJhbWUuaW5kZXgrK107XG4gICAgICAgIGlmIChpbnB1dCBpbnN0YW5jZW9mIENvbXB1dGVkU2lnbmFsKSB7XG4gICAgICAgICAgaWYgKGlucHV0LmNvbXB1dGluZykgbm9kZS5kaXJ0eSA9IHRydWU7XG4gICAgICAgICAgZWxzZSBpZiAoaW5wdXQubWFya2VkID09PSBnZW5lcmF0aW9uKSB7XG4gICAgICAgICAgICBpbnB1dC5tYXJrZWQgPSAwO1xuICAgICAgICAgICAgcGF0aC5wdXNoKHsgbm9kZTogaW5wdXQsIGluZGV4OiAwIH0pO1xuICAgICAgICAgIH1cbiAgICAgICAgfVxuICAgICAgICBjb250aW51ZTtcbiAgICAgIH1cbiAgICAgIHBhdGgucG9wKCk7XG4gICAgICBpZiAocGF0aC5sZW5ndGggJiYgbm9kZS5kaXJ0eSkge1xuICAgICAgICAvLyBUaGUgZGVwZW5kZW50IG1heSBjYXRjaCBhbmQgcmVjb3ZlciBmcm9tIHRoaXMgZmFpbGVkIHJlYWQuXG4gICAgICAgIHRyeSB7IG5vZGUucmVmcmVzaCgpOyB9IGNhdGNoIHsgcGF0aFtwYXRoLmxlbmd0aCAtIDFdLm5vZGUuZGlydHkgPSB0cnVlOyB9XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgcmVmcmVzaCgpIHtcbiAgICBpZiAoIXRoaXMuZGlydHkpIHtcbiAgICAgIHRoaXMubWFya2VkID0gMDtcbiAgICAgIHRoaXMudmFsaWRhdGUoKTtcbiAgICAgIGlmICghdGhpcy5kaXJ0eSkgcmV0dXJuO1xuICAgIH1cbiAgICBpZiAodGhpcy5jb21wdXRpbmcpIHRocm93IG5ldyBLYXNwZXJFcnJvcihLRXJyb3JDb2RlLkNJUkNVTEFSX0NPTVBVVEVEKTtcbiAgICAvLyBOZXcgYnJhbmNoZXMgY2FuIG9ubHkgYmUgZGlzY292ZXJlZCBpbnNpZGUgdXNlciBjYWxsYmFja3MuIEtlZXAgdGhlXG4gICAgLy8gbmV4dCBub2RlIHF1ZXVlZCBpZiBhIG5lc3RlZCBwdWxsIGFwcHJvYWNoZXMgbmF0aXZlIHN0YWNrIGxpbWl0cy5cbiAgICBpZiAobmVzdGluZyA+PSA1MTIpIHtcbiAgICAgIGNvbnN0IGVycm9yID0gbGltaXQgPSBFcnJvcihcIk5lc3RlZCBjb21wdXRlZCByZWFkIGxpbWl0IGV4Y2VlZGVkXCIpO1xuICAgICAgLy8gUmV0cnkgZmFpbGVkIHJlYWRlcnMgZXZlbiBpZiB0aGlzIGlucHV0IHNldHRsZXMgdG8gdGhlIHNhbWUgdmFsdWUuXG4gICAgICB0aGlzLmZhaWx1cmUgPSB7IGVycm9yOiBlcnJvciwgcGFzczogLTEgfTtcbiAgICAgIHRocm93IGVycm9yO1xuICAgIH1cbiAgICB0aGlzLm1hcmtlZCA9IDA7XG4gICAgdGhpcy5kaXJ0eSA9IGZhbHNlO1xuICAgIGNvbnN0IHByZXZpb3VzID0gY2F1c2UsIHByZXZpb3VzV2F0Y2hlciA9IHdhdGNoZXI7XG4gICAgY29uc3QgcHJldmlvdXNEZXN0aW5hdGlvbnMgPSBkZXN0aW5hdGlvbnM7XG4gICAgd2F0Y2hlciA9IGRlc3RpbmF0aW9ucyA9IHVuZGVmaW5lZDtcbiAgICBjYXVzZSA9IHRoaXMuY2F1c2U7XG4gICAgdGhpcy5jYXVzZSA9IG51bGw7XG4gICAgbmVzdGluZysrO1xuICAgIHRyeSB7XG4gICAgICB0aGlzLnJ1bigpO1xuICAgIH0gZmluYWxseSB7XG4gICAgICBuZXN0aW5nLS07XG4gICAgICBpZiAoIW5lc3RpbmcpIGxpbWl0ID0gdW5kZWZpbmVkO1xuICAgICAgY2F1c2UgPSBwcmV2aW91cztcbiAgICAgIHdhdGNoZXIgPSBwcmV2aW91c1dhdGNoZXI7XG4gICAgICBkZXN0aW5hdGlvbnMgPSBwcmV2aW91c0Rlc3RpbmF0aW9ucztcbiAgICB9XG4gIH1cblxuICBwZWVrKCk6IFQge1xuICAgIGlmICh0aGlzLmNvbXB1dGluZykgdGhyb3cgbmV3IEthc3BlckVycm9yKEtFcnJvckNvZGUuQ0lSQ1VMQVJfQ09NUFVURUQpO1xuICAgIGlmIChjb21wdXRlZFF1ZXVlLmxlbmd0aCkge1xuICAgICAgaWYgKCFzZXR0bGluZykgc2V0dGxlKHRoaXMpO1xuICAgICAgZWxzZSBpZiAodGhpcy5tYXJrZWQgPT09IGdlbmVyYXRpb24pIHRoaXMucmVmcmVzaCgpO1xuICAgIH1cbiAgICBpZiAodGhpcy5mYWlsdXJlKSB7XG4gICAgICBpZiAobmVzdGluZyAmJiB0aGlzLmZhaWx1cmUucGFzcyA8IDApIGxpbWl0ID0gdGhpcy5mYWlsdXJlLmVycm9yIGFzIEVycm9yO1xuICAgICAgdGhyb3cgdGhpcy5mYWlsdXJlLmVycm9yO1xuICAgIH1cbiAgICByZXR1cm4gdGhpcy5fdmFsdWU7XG4gIH1cblxuICBnZXQgdmFsdWUoKTogVCB7XG4gICAgLy8gVHJhY2sgYWZ0ZXIgcHVsbGluZywgaW5jbHVkaW5nIGZhaWxlZCByZWFkcyB0aGF0IG1heSBsYXRlciByZWNvdmVyLlxuICAgIHRyeSB7IHJldHVybiB0aGlzLnBlZWsoKTsgfSBmaW5hbGx5IHsgdGhpcy50cmFjaygpOyB9XG4gIH1cblxuICBzZXQgdmFsdWUoX3Y6IFQpIHtcbiAgICAvLyBDb21wdXRlZCBzaWduYWxzIGFyZSByZWFkLW9ubHkgZnJvbSBvdXRzaWRlXG4gIH1cbn1cblxuZXhwb3J0IGZ1bmN0aW9uIGVmZmVjdChmbjogTGlzdGVuZXIsIG9wdGlvbnM/OiBTaWduYWxPcHRpb25zKTogKCkgPT4gdm9pZCB7XG4gIHJldHVybiBvYnNlcnZlKGZuLCBvcHRpb25zKTtcbn1cblxuZnVuY3Rpb24gb2JzZXJ2ZShmbjogTGlzdGVuZXIsIG9wdGlvbnM/OiBTaWduYWxPcHRpb25zLCBkZXJpdmVkPzogQ29tcHV0ZWRTaWduYWw8YW55Pikge1xuICBsZXQgcnVubmluZyA9IGZhbHNlO1xuICBjb25zdCBvYnNlcnZlcjogT2JzZXJ2ZXIgPSB7XG4gICAgc3RvcHBlZDogISFvcHRpb25zPy5zaWduYWw/LmFib3J0ZWQsXG4gICAgZGVwczogW10sXG4gICAgZm46ICgpID0+IHtcbiAgICAgIC8vIEEga2V5ZWQgcmVmcmVzaCBtYXkgcmVxdWVzdCBhIGJpbmRpbmcgYWxyZWFkeSBxdWV1ZWQgYnkgYSBuZXcgcHJvcC5cbiAgICAgIGlmIChvYnNlcnZlci5zdG9wcGVkIHx8IG9ic2VydmVyLmZuLmNhdXNlICE9PSB1bmRlZmluZWQpIHJldHVybjtcbiAgICAgIGlmIChydW5uaW5nKSB0aHJvdyBFcnJvcihcIlJlY3Vyc2l2ZSBlZmZlY3RcIik7XG4gICAgICBvYnNlcnZlci5mbi5jdXJzb3IgPSAwO1xuICAgICAgcnVubmluZyA9IHRydWU7XG4gICAgICBjb25zdCBwYXJlbnQgPSBhY3RpdmVFZmZlY3Q7XG4gICAgICBhY3RpdmVFZmZlY3QgPSBvYnNlcnZlcjtcbiAgICAgIHRyeSB7IGZuKCk7IH0gZmluYWxseSB7XG4gICAgICAgIHJ1bm5pbmcgPSBmYWxzZTtcbiAgICAgICAgYWN0aXZlRWZmZWN0ID0gcGFyZW50O1xuICAgICAgICB0cmltKG9ic2VydmVyLCBvYnNlcnZlci5mbi5jdXJzb3IpO1xuICAgICAgfVxuICAgIH0sXG4gIH07XG4gIGlmIChkZXJpdmVkKSB7XG4gICAgb2JzZXJ2ZXIuZm4uZGVyaXZlZCA9IGRlcml2ZWQ7XG4gICAgZGVyaXZlZC5pbnB1dHMgPSBvYnNlcnZlci5kZXBzO1xuICB9XG4gIGNvbnN0IHN0b3AgPSAoKSA9PiB7XG4gICAgb2JzZXJ2ZXIuc3RvcHBlZCA9IHRydWU7XG4gICAgLy8gQSByZXRhaW5lZCBjb21wdXRlZCBvciBkaXNwb3NlciBtdXN0IHJlbGVhc2UgdGhlIG93bmVyJ3MgY2FsbGJhY2suXG4gICAgZm4gPSB1bmRlZmluZWQ7XG4gICAgdHJpbShvYnNlcnZlciwgMCk7XG4gICAgb3B0aW9ucz8uc2lnbmFsPy5yZW1vdmVFdmVudExpc3RlbmVyKFwiYWJvcnRcIiwgc3RvcCk7XG4gIH07XG4gIHN0b3AucnVuID0gb2JzZXJ2ZXIuZm47XG4gIGlmIChvYnNlcnZlci5zdG9wcGVkKSB7XG4gICAgZm4gPSB1bmRlZmluZWQ7XG4gICAgcmV0dXJuIHN0b3A7XG4gIH1cbiAgb3B0aW9ucz8uc2lnbmFsPy5hZGRFdmVudExpc3RlbmVyKFwiYWJvcnRcIiwgc3RvcCwgeyBvbmNlOiB0cnVlIH0pO1xuICB0cnkge1xuICAgIG9ic2VydmVyLmZuKCk7XG4gIH0gY2F0Y2ggKGVycm9yKSB7XG4gICAgLy8gQSBmYWlsZWQgZmlyc3QgcnVuIG5ldmVyIHJldHVybnMgaXRzIGRpc3Bvc2VyIHRvIHRoZSBjYWxsZXIuXG4gICAgc3RvcCgpO1xuICAgIHRocm93IGVycm9yO1xuICB9XG4gIHJldHVybiBzdG9wO1xufVxuXG5leHBvcnQgZnVuY3Rpb24gc2lnbmFsPFQ+KGluaXRpYWxWYWx1ZTogVCk6IFNpZ25hbDxUPiB7XG4gIHJldHVybiBuZXcgU2lnbmFsKGluaXRpYWxWYWx1ZSk7XG59XG5cbi8qKlxuICogRnVuY3Rpb25hbCBhbGlhcyBmb3IgU2lnbmFsLm9uQ2hhbmdlKClcbiAqL1xuZXhwb3J0IGZ1bmN0aW9uIHdhdGNoPFQ+KHNpZzogU2lnbmFsPFQ+LCBmbjogV2F0Y2hlcjxUPiwgb3B0aW9ucz86IFNpZ25hbE9wdGlvbnMpOiAoKSA9PiB2b2lkIHtcbiAgcmV0dXJuIHNpZy5vbkNoYW5nZShmbiwgb3B0aW9ucyk7XG59XG5cbmV4cG9ydCBmdW5jdGlvbiBiYXRjaChmbjogKCkgPT4gdm9pZCk6IHZvaWQge1xuICBpZiAoYmF0Y2hpbmcpIHtcbiAgICBmbigpO1xuICAgIHJldHVybjtcbiAgfVxuICBiYXRjaGluZyA9IHRydWU7XG4gIHRyeSB7XG4gICAgZm4oKTtcbiAgfSBmaW5hbGx5IHtcbiAgICBiYXRjaGluZyA9IGZhbHNlO1xuICAgIGZsdXNoKCk7XG4gIH1cbn1cblxuZXhwb3J0IGZ1bmN0aW9uIGNvbXB1dGVkPFQ+KGZuOiAoKSA9PiBULCBvcHRpb25zPzogU2lnbmFsT3B0aW9ucyk6IFNpZ25hbDxUPiB7XG4gIHJldHVybiBuZXcgQ29tcHV0ZWRTaWduYWwoZm4sIG9wdGlvbnMpO1xufVxuIiwiaW1wb3J0IHR5cGUgeyBDb21wb25lbnQgfSBmcm9tIFwiLi9jb21wb25lbnRcIjtcbmltcG9ydCB7IGhhbmRsZUVycm9yIH0gZnJvbSBcIi4vZXJyb3ItaGFuZGxlclwiO1xuaW1wb3J0IHsgZWZmZWN0LCBzaWduYWwsIFNpZ25hbE9wdGlvbnMsIHVudHJhY2tlZCB9IGZyb20gXCIuL3NpZ25hbFwiO1xuXG50eXBlIFJlc3VsdDxUPiA9IHsgdmFsdWU6IFQgfSB8IHsgZXJyb3I6IHVua25vd24gfTtcblxuLy8gQSBwcm9taXNlIGNhbiBvdXRsaXZlIGV2ZXJ5IGNvbXBvbmVudCB0aGF0IHVzZWQgaXQuIEdpdmUgaXQgb25seSBhXG4vLyBkZXRhY2hhYmxlIGNhbGxiYWNrLCBuZXZlciBhIGNsb3N1cmUgb3ZlciB0aGUgbG9hZGVyIG9yIHByZXZpb3VzIHZhbHVlLlxuY2xhc3MgUmVxdWVzdDxUPiB7XG4gIGNvbnRyb2xsZXIgPSBuZXcgQWJvcnRDb250cm9sbGVyKCk7XG4gIGNvbW1pdD86IChyZXN1bHQ6IFJlc3VsdDxUPikgPT4gdm9pZDtcblxuICBhYm9ydCgpIHtcbiAgICB0aGlzLmNvbW1pdCA9IHVuZGVmaW5lZDtcbiAgICB0aGlzLmNvbnRyb2xsZXI/LmFib3J0KCk7XG4gICAgdGhpcy5jb250cm9sbGVyID0gdW5kZWZpbmVkO1xuICB9XG5cbiAgYXN5bmMgbGlzdGVuKHByb21pc2U6IFByb21pc2VMaWtlPFQ+IHwgVCkge1xuICAgIGxldCByZXN1bHQ6IFJlc3VsdDxUPjtcbiAgICB0cnkgeyByZXN1bHQgPSB7IHZhbHVlOiBhd2FpdCBwcm9taXNlIH07IH1cbiAgICBjYXRjaCAoZXJyb3IpIHsgcmVzdWx0ID0geyBlcnJvcjogZXJyb3IgfTsgfVxuICAgIHRoaXMuY29tbWl0Py4ocmVzdWx0KTtcbiAgICB0aGlzLmNvbW1pdCA9IHVuZGVmaW5lZDtcbiAgfVxufVxuXG4vKiogRGVwZW5kZW5jaWVzIHJlYWQgc3luY2hyb25vdXNseSBieSBsb2FkIHJlc3RhcnQgdGhlIHJlcXVlc3QuICovXG5leHBvcnQgZnVuY3Rpb24gcmVzb3VyY2U8VD4obG9hZDogKGFib3J0OiBBYm9ydFNpZ25hbCkgPT4gUHJvbWlzZUxpa2U8VD4gfCBULCBvcHRpb25zPzogU2lnbmFsT3B0aW9ucykge1xuICByZXR1cm4gY3JlYXRlUmVzb3VyY2UobG9hZCwgb3B0aW9ucyk7XG59XG5cbmV4cG9ydCBmdW5jdGlvbiBjcmVhdGVSZXNvdXJjZTxUPihcbiAgbG9hZDogKGFib3J0OiBBYm9ydFNpZ25hbCkgPT4gUHJvbWlzZUxpa2U8VD4gfCBULCBvcHRpb25zPzogU2lnbmFsT3B0aW9ucywgb3duZXI/OiBDb21wb25lbnRcbikge1xuICBjb25zdCByZXZpc2lvbiA9IHNpZ25hbCgwKTtcbiAgbGV0IGRpc3Bvc2VkID0gZmFsc2U7XG4gIGNvbnN0IHN0YXRlID0gc2lnbmFsPHsgdmFsdWU/OiBUOyBsb2FkaW5nOiBib29sZWFuOyBlcnJvcj86IHVua25vd24gfT4oeyBsb2FkaW5nOiBmYWxzZSB9KTtcbiAgbGV0IGN1cnJlbnQ6IFJlcXVlc3Q8VD4gfCB1bmRlZmluZWQ7XG4gIGNvbnN0IHB1Ymxpc2ggPSAobmV4dDogdHlwZW9mIHN0YXRlLnZhbHVlKSA9PiB7XG4gICAgdHJ5IHsgc3RhdGUudmFsdWUgPSBuZXh0OyB9IGNhdGNoIChlcnJvcikge1xuICAgICAgLy8gQW4gb2JzZXJ2ZXIgZmFpbHVyZSBzaG91bGQgbm90IHR1cm4gYSBzdWNjZXNzZnVsIGxvYWQgaW50byBhIGZhaWx1cmUuXG4gICAgICBoYW5kbGVFcnJvcihlcnJvciwgXCJ3YXRjaGVyXCIsIG93bmVyKTtcbiAgICB9XG4gIH07XG4gIGNvbnN0IGNhbmNlbCA9ICgpID0+IHVudHJhY2tlZCgoKSA9PiB7XG4gICAgY29uc3QgcmVxdWVzdCA9IGN1cnJlbnQ7XG4gICAgcmVxdWVzdD8uYWJvcnQoKTtcbiAgICBpZiAocmVxdWVzdCA9PT0gY3VycmVudCAmJiBzdGF0ZS5wZWVrKCkubG9hZGluZykgcHVibGlzaCh7IHZhbHVlOiBzdGF0ZS5wZWVrKCkudmFsdWUsIGxvYWRpbmc6IGZhbHNlIH0pO1xuICB9KTtcbiAgY29uc3Qgc3RvcCA9IGVmZmVjdCgoKSA9PiB7XG4gICAgdm9pZCByZXZpc2lvbi52YWx1ZTtcbiAgICBjb25zdCBwcmlvciA9IGN1cnJlbnQ7XG4gICAgLy8gRHVyaW5nIGFib3J0IGNhbGxiYWNrcyBjYW5jZWwoKSBzdGlsbCByZWZlcnMgdG8gdGhlIG9sZCByZXF1ZXN0LiBJZlxuICAgIC8vIGl0IGFib3J0ZWQgdGhlIHJlcGxhY2VtZW50LCBsb2FkIHdvdWxkIG5ldmVyIHJlLXJlYWQgaXRzIGRlcGVuZGVuY2llcy5cbiAgICBpZiAocHJpb3IpIHVudHJhY2tlZCgoKSA9PiBwcmlvci5hYm9ydCgpKTtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybjtcbiAgICBjb25zdCByZXF1ZXN0ID0gY3VycmVudCA9IG5ldyBSZXF1ZXN0PFQ+KCk7XG4gICAgY29uc3QgcHJldmlvdXMgPSBzdGF0ZS5wZWVrKCkudmFsdWU7XG4gICAgcHVibGlzaCh7IHZhbHVlOiBwcmV2aW91cywgbG9hZGluZzogdHJ1ZSB9KTtcbiAgICBpZiAoIXJlcXVlc3QuY29udHJvbGxlcikgcmV0dXJuO1xuICAgIHJlcXVlc3QuY29tbWl0ID0gcmVzdWx0ID0+IHB1Ymxpc2goeyB2YWx1ZTogcHJldmlvdXMsIC4uLnJlc3VsdCwgbG9hZGluZzogZmFsc2UgfSk7XG4gICAgdHJ5IHtcbiAgICAgIHZvaWQgcmVxdWVzdC5saXN0ZW4obG9hZChyZXF1ZXN0LmNvbnRyb2xsZXIuc2lnbmFsKSk7XG4gICAgfSBjYXRjaCAoZXJyb3IpIHtcbiAgICAgIHJlcXVlc3QuY29tbWl0Py4oeyBlcnJvcjogZXJyb3IgfSk7XG4gICAgfVxuICB9LCBvcHRpb25zKTtcbiAgY29uc3QgZGlzcG9zZSA9ICgpID0+IHtcbiAgICBkaXNwb3NlZCA9IHRydWU7XG4gICAgb3B0aW9ucz8uc2lnbmFsPy5yZW1vdmVFdmVudExpc3RlbmVyKFwiYWJvcnRcIiwgZGlzcG9zZSk7XG4gICAgc3RvcCgpO1xuICAgIGNhbmNlbCgpO1xuICAgIC8vIEEgcmV0YWluZWQgcmVxdWVzdCBoYW5kbGUgc2hvdWxkIHJlbGVhc2UgaXRzIGxvYWRlciBhbmQgb3duZXIgdG9vLlxuICAgIGxvYWQgPSBvd25lciA9IHVuZGVmaW5lZDtcbiAgfTtcbiAgaWYgKG9wdGlvbnM/LnNpZ25hbD8uYWJvcnRlZCkgZGlzcG9zZSgpO1xuICBlbHNlIG9wdGlvbnM/LnNpZ25hbD8uYWRkRXZlbnRMaXN0ZW5lcihcImFib3J0XCIsIGRpc3Bvc2UsIHsgb25jZTogdHJ1ZSB9KTtcbiAgY29uc3QgcmVmZXRjaCA9ICgpID0+IHsgcmV2aXNpb24udmFsdWUgPSByZXZpc2lvbi5wZWVrKCkgKyAxOyB9O1xuICByZXR1cm4ge1xuICAgIGdldCB2YWx1ZSgpIHsgcmV0dXJuIHN0YXRlLnZhbHVlLnZhbHVlOyB9LFxuICAgIGdldCBsb2FkaW5nKCkgeyByZXR1cm4gc3RhdGUudmFsdWUubG9hZGluZzsgfSxcbiAgICBnZXQgZXJyb3IoKSB7IHJldHVybiBzdGF0ZS52YWx1ZS5lcnJvcjsgfSxcbiAgICBjYW5jZWw6IGNhbmNlbCwgcmVmZXRjaDogcmVmZXRjaCwgcmV0cnk6IHJlZmV0Y2gsIGRpc3Bvc2U6IGRpc3Bvc2UsXG4gIH07XG59XG4iLCJpbXBvcnQgeyBoYW5kbGVFcnJvciB9IGZyb20gXCIuL2Vycm9yLWhhbmRsZXJcIjtcbmltcG9ydCB7IGNyZWF0ZVJlc291cmNlIH0gZnJvbSBcIi4vcmVzb3VyY2VcIjtcbmltcG9ydCB7IGJhdGNoLCBzaWduYWwsIFNpZ25hbCwgZWZmZWN0IGFzIHJhd0VmZmVjdCwgY29tcHV0ZWQgYXMgcmF3Q29tcHV0ZWQsIHVudHJhY2tlZCB9IGZyb20gXCIuL3NpZ25hbFwiO1xuaW1wb3J0IHsgVHJhbnNwaWxlciB9IGZyb20gXCIuL3RyYW5zcGlsZXJcIjtcbmltcG9ydCB7IEtOb2RlIH0gZnJvbSBcIi4vdHlwZXMvbm9kZXNcIjtcblxudHlwZSBXYXRjaGVyPFQ+ID0gKG5ld1ZhbHVlOiBULCBvbGRWYWx1ZTogVCkgPT4gdm9pZDtcblxuLy8gU2hhcmVkIHNpZ25hbHMgY2FuIGJlIHdyaXR0ZW4gYnkgYW5vdGhlciBhcHBsaWNhdGlvbi4gUmVwb3J0IGZhaWx1cmVzIHRvXG4vLyB0aGUgb2JzZXJ2ZXIncyBvd25lciwgaW5jbHVkaW5nIHJlamVjdGlvbnMgYWZ0ZXIgdGhlIGluaXRpYXRpbmcgZXZlbnQgZW5kcy5cbmZ1bmN0aW9uIG93bmVkQ2FsbGJhY2s8QXJncyBleHRlbmRzIHVua25vd25bXT4ob3duZXI6IENvbXBvbmVudCwgZm46ICguLi5hcmdzOiBBcmdzKSA9PiB1bmtub3duKSB7XG4gIGNvbnN0IHJlcG9ydCA9IChlcnJvcjogdW5rbm93bikgPT4gdW50cmFja2VkKCgpID0+IGhhbmRsZUVycm9yKGVycm9yLCBcIndhdGNoZXJcIiwgb3duZXIpKTtcbiAgcmV0dXJuICguLi5hcmdzOiBBcmdzKSA9PiB7XG4gICAgdHJ5IHtcbiAgICAgIGNvbnN0IHJlc3VsdCA9IGZuKC4uLmFyZ3MpO1xuICAgICAgaWYgKHR5cGVvZiAocmVzdWx0IGFzIFByb21pc2VMaWtlPHVua25vd24+KT8udGhlbiA9PT0gXCJmdW5jdGlvblwiKSBQcm9taXNlLnJlc29sdmUocmVzdWx0KS5jYXRjaChyZXBvcnQpO1xuICAgIH0gY2F0Y2ggKGVycm9yKSB7XG4gICAgICBiaW5kaW5nRmFpbGVkKGVycm9yKTtcbiAgICAgIHJlcG9ydChlcnJvcik7XG4gICAgfVxuICB9O1xufVxuXG4vLyBNb3N0IHByb3BzIGFyZSBzbmFwc2hvdHMuIE9ubHkgcmV1c2VkIGhvc3RzIHdpdGggY29tcG9uZW50LW93bmVkXG4vLyBvYnNlcnZlcnMgbmVlZCB0byB0cmFjayByZXBsYWNlbWVudCBvZiBpbmRpdmlkdWFsIGFyZ3VtZW50IHZhbHVlcy5cbmV4cG9ydCBjb25zdCBrZXllZEFyZ3MgPSAvKiBAX19QVVJFX18gKi8gbmV3IFdlYWtTZXQ8b2JqZWN0PigpO1xuZnVuY3Rpb24gbGlmZXRpbWUob3duZXI6IENvbXBvbmVudCkge1xuICBjb25zdCBhcmdzID0gb3duZXIuYXJncztcbiAgaWYgKGtleWVkQXJncy5kZWxldGUoYXJncykpIHtcbiAgICBmb3IgKGNvbnN0IGtleSBvZiBPYmplY3Qua2V5cyhhcmdzKSkge1xuICAgICAgY29uc3Qgc2xvdCA9IHNpZ25hbChhcmdzW2tleV0pO1xuICAgICAgT2JqZWN0LmRlZmluZVByb3BlcnR5KGFyZ3MsIGtleSwge1xuICAgICAgICBnZXQ6ICgpID0+IHNsb3QudmFsdWUsXG4gICAgICAgIHNldDogdmFsdWUgPT4geyBzbG90LnZhbHVlID0gdmFsdWU7IH0sXG4gICAgICB9KTtcbiAgICB9XG4gIH1cbiAgcmV0dXJuIHsgc2lnbmFsOiBvd25lci4kYWJvcnRDb250cm9sbGVyLnNpZ25hbCB9O1xufVxuXG4vLyBBIGtleWVkIHN1YnRyZWUgc2hhcmVzIG9uZSBzaWduYWwgYmF0Y2ggc28gZm9yd2FyZGVkIHByb3BzIGFuZCBjb21wdXRlZFxuLy8gcGFyZW50cyBzZXR0bGUgdG9nZXRoZXIuIE9ubHkgdW5oYW5kbGVkIGVycm9ycyBuZWVkIGEgZmluYWwgb3duZXIgbG9va3VwLlxubGV0IGZhaWx1cmVzOiBNYXA8dW5rbm93biwgQ29tcG9uZW50IHwgbnVsbD4gfCB1bmRlZmluZWQ7XG5cbmV4cG9ydCBmdW5jdGlvbiBiaW5kaW5nRmFpbGVkKGVycm9yOiB1bmtub3duKSB7XG4gIGZhaWx1cmVzPy5zZXQoZXJyb3IsIG51bGwpO1xufVxuXG5leHBvcnQgZnVuY3Rpb24gcmVmcmVzaENvbXBvbmVudChvd25lcjogQ29tcG9uZW50LCByZWZyZXNoOiAoKSA9PiB2b2lkKSB7XG4gIGlmIChmYWlsdXJlcykgcmV0dXJuIHJlZnJlc2goKTtcbiAgZmFpbHVyZXMgPSBuZXcgTWFwKCk7XG4gIHRyeSB7IGJhdGNoKHJlZnJlc2gpOyB9XG4gIGNhdGNoIChlcnJvcikge1xuICAgIGNvbnN0IHNvdXJjZSA9IGZhaWx1cmVzLmdldChlcnJvcik7XG4gICAgaWYgKHNvdXJjZSAhPT0gbnVsbCkgaGFuZGxlRXJyb3IoZXJyb3IsIFwicmVuZGVyXCIsIHNvdXJjZSA/PyBvd25lcik7XG4gIH0gZmluYWxseSB7XG4gICAgZmFpbHVyZXMgPSB1bmRlZmluZWQ7XG4gIH1cbn1cblxuaW50ZXJmYWNlIENvbXBvbmVudEFyZ3M8VEFyZ3MgZXh0ZW5kcyBSZWNvcmQ8c3RyaW5nLCBhbnk+ID0gUmVjb3JkPHN0cmluZywgYW55Pj4ge1xuICBhcmdzOiBUQXJncztcbiAgJGFib3J0Q29udHJvbGxlcj86IEFib3J0Q29udHJvbGxlcjtcbiAgcmVmPzogTm9kZTtcbiAgdHJhbnNwaWxlcj86IFRyYW5zcGlsZXI7XG59XG5cbmV4cG9ydCBjbGFzcyBDb21wb25lbnQ8VEFyZ3MgZXh0ZW5kcyBSZWNvcmQ8c3RyaW5nLCBhbnk+ID0gUmVjb3JkPHN0cmluZywgYW55Pj4ge1xuICBzdGF0aWMgdGVtcGxhdGU/OiBzdHJpbmc7XG4gIGFyZ3M6IFRBcmdzID0ge30gYXMgVEFyZ3M7XG4gIHJlZj86IE5vZGU7XG4gIHRyYW5zcGlsZXI/OiBUcmFuc3BpbGVyO1xuICAkYWJvcnRDb250cm9sbGVyOiBBYm9ydENvbnRyb2xsZXI7XG4gICRyZW5kZXI/OiAoKSA9PiB2b2lkO1xuXG4gIGNvbnN0cnVjdG9yKHByb3BzPzogQ29tcG9uZW50QXJnczxUQXJncz4pIHtcbiAgICB0aGlzLiRhYm9ydENvbnRyb2xsZXIgPSBwcm9wcz8uJGFib3J0Q29udHJvbGxlciA/PyBuZXcgQWJvcnRDb250cm9sbGVyKCk7XG4gICAgaWYgKCFwcm9wcykge1xuICAgICAgdGhpcy5hcmdzID0ge30gYXMgVEFyZ3M7XG4gICAgICByZXR1cm47XG4gICAgfVxuICAgIGlmIChwcm9wcy5hcmdzKSB7XG4gICAgICB0aGlzLmFyZ3MgPSBwcm9wcy5hcmdzO1xuICAgIH1cbiAgICBpZiAocHJvcHMucmVmKSB7XG4gICAgICB0aGlzLnJlZiA9IHByb3BzLnJlZjtcbiAgICAgIGNvbnN0IHNjb3BlID0gKHRoaXMuY29uc3RydWN0b3IgYXMgYW55KS4kc2NvcGU7XG4gICAgICBpZiAoc2NvcGUgIT09IHVuZGVmaW5lZCAmJiB0aGlzLnJlZiBpbnN0YW5jZW9mIEVsZW1lbnQpIHRoaXMucmVmLnNldEF0dHJpYnV0ZShcImRhdGEtay1zY29wZVwiLCBzY29wZSk7XG4gICAgfVxuICAgIGlmIChwcm9wcy50cmFuc3BpbGVyKSB7XG4gICAgICB0aGlzLnRyYW5zcGlsZXIgPSBwcm9wcy50cmFuc3BpbGVyO1xuICAgIH1cbiAgfVxuXG4gIC8qKlxuICAgKiBDcmVhdGVzIGEgcmVhY3RpdmUgZWZmZWN0IHRpZWQgdG8gdGhlIGNvbXBvbmVudCdzIGxpZmVjeWNsZS5cbiAgICogUnVucyBpbW1lZGlhdGVseSBhbmQgcmUtcnVucyB3aGVuIGFueSBzaWduYWwgZGVwZW5kZW5jeSBjaGFuZ2VzLlxuICAgKi9cbiAgZWZmZWN0KGZuOiAoKSA9PiB2b2lkKTogdm9pZCB7XG4gICAgcmF3RWZmZWN0KG93bmVkQ2FsbGJhY2sodGhpcywgZm4pLCBsaWZldGltZSh0aGlzKSk7XG4gIH1cblxuICAvKipcbiAgICogV2F0Y2hlcyBhIHNwZWNpZmljIHNpZ25hbCBmb3IgY2hhbmdlcy5cbiAgICogRG9lcyBOT1QgcnVuIGltbWVkaWF0ZWx5LlxuICAgKi9cbiAgd2F0Y2g8VD4oc2lnOiBTaWduYWw8VD4sIGZuOiBXYXRjaGVyPFQ+KTogdm9pZCB7XG4gICAgc2lnLm9uQ2hhbmdlKG93bmVkQ2FsbGJhY2sodGhpcywgZm4pLCB7IHNpZ25hbDogdGhpcy4kYWJvcnRDb250cm9sbGVyLnNpZ25hbCB9KTtcbiAgfVxuXG4gIC8qKlxuICAgKiBDcmVhdGVzIGEgY29tcHV0ZWQgc2lnbmFsIHRpZWQgdG8gdGhlIGNvbXBvbmVudCdzIGxpZmVjeWNsZS5cbiAgICogVGhlIGludGVybmFsIGVmZmVjdCBpcyBhdXRvbWF0aWNhbGx5IGNsZWFuZWQgdXAgd2hlbiB0aGUgY29tcG9uZW50IGlzIGRlc3Ryb3llZC5cbiAgICovXG4gIGNvbXB1dGVkPFQ+KGZuOiAoKSA9PiBUKTogU2lnbmFsPFQ+IHtcbiAgICByZXR1cm4gcmF3Q29tcHV0ZWQoKCkgPT4ge1xuICAgICAgdHJ5IHsgcmV0dXJuIGZuKCk7IH1cbiAgICAgIGNhdGNoIChlcnJvcikge1xuICAgICAgICBpZiAoZmFpbHVyZXMgJiYgIWZhaWx1cmVzLmhhcyhlcnJvcikpIGZhaWx1cmVzLnNldChlcnJvciwgdGhpcyk7XG4gICAgICAgIHRocm93IGVycm9yO1xuICAgICAgfVxuICAgIH0sIGxpZmV0aW1lKHRoaXMpKTtcbiAgfVxuXG4gIHJlc291cmNlPFQ+KGxvYWQ6IChhYm9ydDogQWJvcnRTaWduYWwpID0+IFByb21pc2VMaWtlPFQ+IHwgVCkge1xuICAgIHJldHVybiBjcmVhdGVSZXNvdXJjZShsb2FkLCBsaWZldGltZSh0aGlzKSwgdGhpcyk7XG4gIH1cblxuICBvbk1vdW50KCkgeyB9XG4gIG9uUmVuZGVyKCkgeyB9XG4gIG9uQ2hhbmdlcygpIHsgfVxuICBvbkRlc3Ryb3koKSB7IH1cbiAgb25FcnJvcj8oZXJyb3I6IEVycm9yLCBwaGFzZTogc3RyaW5nKTogdm9pZDtcblxuICByZW5kZXIoKSB7XG4gICAgdGhpcy4kcmVuZGVyPy4oKTtcbiAgfVxufVxuXG5leHBvcnQgdHlwZSBLYXNwZXJFbnRpdHkgPSBDb21wb25lbnQgfCBSZWNvcmQ8c3RyaW5nLCBhbnk+IHwgbnVsbCB8IHVuZGVmaW5lZDtcblxuZXhwb3J0IHR5cGUgQ29tcG9uZW50Q2xhc3MgPSB7IG5ldyhhcmdzPzogQ29tcG9uZW50QXJnczxhbnk+KTogQ29tcG9uZW50IH07XG5leHBvcnQgaW50ZXJmYWNlIENvbXBvbmVudFJlZ2lzdHJ5IHtcbiAgW3RhZ05hbWU6IHN0cmluZ106IHtcbiAgICBjb21wb25lbnQ6IENvbXBvbmVudENsYXNzIHwgKCgpID0+IFByb21pc2U8Q29tcG9uZW50Q2xhc3M+KTtcbiAgICBub2Rlcz86IEtOb2RlW107XG4gICAgbGF6eT86IGJvb2xlYW47XG4gICAgZmFsbGJhY2s/OiBDb21wb25lbnRDbGFzcztcbiAgfTtcbn1cbiIsImltcG9ydCB7IFRva2VuLCBUb2tlblR5cGUgfSBmcm9tICcuL3Rva2VuJztcblxuZXhwb3J0IGFic3RyYWN0IGNsYXNzIEV4cHIge1xuICBwdWJsaWMgcmVzdWx0OiBhbnk7XG4gIHB1YmxpYyBsaW5lOiBudW1iZXI7XG4gIC8vIHRzbGludDpkaXNhYmxlLW5leHQtbGluZVxuICBjb25zdHJ1Y3RvcigpIHsgfVxuICBwdWJsaWMgYWJzdHJhY3QgYWNjZXB0PFI+KHZpc2l0b3I6IEV4cHJWaXNpdG9yPFI+KTogUjtcbn1cblxuLy8gdHNsaW50OmRpc2FibGUtbmV4dC1saW5lXG5leHBvcnQgaW50ZXJmYWNlIEV4cHJWaXNpdG9yPFI+IHtcbiAgICB2aXNpdEFycm93RnVuY3Rpb25FeHByKGV4cHI6IEFycm93RnVuY3Rpb24pOiBSO1xuICAgIHZpc2l0QXNzaWduRXhwcihleHByOiBBc3NpZ24pOiBSO1xuICAgIHZpc2l0QmluYXJ5RXhwcihleHByOiBCaW5hcnkpOiBSO1xuICAgIHZpc2l0Q2FsbEV4cHIoZXhwcjogQ2FsbCk6IFI7XG4gICAgdmlzaXREZWJ1Z0V4cHIoZXhwcjogRGVidWcpOiBSO1xuICAgIHZpc2l0RGljdGlvbmFyeUV4cHIoZXhwcjogRGljdGlvbmFyeSk6IFI7XG4gICAgdmlzaXRFYWNoRXhwcihleHByOiBFYWNoKTogUjtcbiAgICB2aXNpdEdldEV4cHIoZXhwcjogR2V0KTogUjtcbiAgICB2aXNpdEdyb3VwaW5nRXhwcihleHByOiBHcm91cGluZyk6IFI7XG4gICAgdmlzaXRLZXlFeHByKGV4cHI6IEtleSk6IFI7XG4gICAgdmlzaXRMb2dpY2FsRXhwcihleHByOiBMb2dpY2FsKTogUjtcbiAgICB2aXNpdExpc3RFeHByKGV4cHI6IExpc3QpOiBSO1xuICAgIHZpc2l0TGl0ZXJhbEV4cHIoZXhwcjogTGl0ZXJhbCk6IFI7XG4gICAgdmlzaXROZXdFeHByKGV4cHI6IE5ldyk6IFI7XG4gICAgdmlzaXROdWxsQ29hbGVzY2luZ0V4cHIoZXhwcjogTnVsbENvYWxlc2NpbmcpOiBSO1xuICAgIHZpc2l0UG9zdGZpeEV4cHIoZXhwcjogUG9zdGZpeCk6IFI7XG4gICAgdmlzaXRTZXRFeHByKGV4cHI6IFNldCk6IFI7XG4gICAgdmlzaXRQaXBlbGluZUV4cHIoZXhwcjogUGlwZWxpbmUpOiBSO1xuICAgIHZpc2l0U3ByZWFkRXhwcihleHByOiBTcHJlYWQpOiBSO1xuICAgIHZpc2l0VGVtcGxhdGVFeHByKGV4cHI6IFRlbXBsYXRlKTogUjtcbiAgICB2aXNpdFRlcm5hcnlFeHByKGV4cHI6IFRlcm5hcnkpOiBSO1xuICAgIHZpc2l0VHlwZW9mRXhwcihleHByOiBUeXBlb2YpOiBSO1xuICAgIHZpc2l0VW5hcnlFeHByKGV4cHI6IFVuYXJ5KTogUjtcbiAgICB2aXNpdFZhcmlhYmxlRXhwcihleHByOiBWYXJpYWJsZSk6IFI7XG4gICAgdmlzaXRWb2lkRXhwcihleHByOiBWb2lkKTogUjtcbn1cblxuZXhwb3J0IGNsYXNzIEFycm93RnVuY3Rpb24gZXh0ZW5kcyBFeHByIHtcbiAgICBwdWJsaWMgcGFyYW1zOiBUb2tlbltdO1xuICAgIHB1YmxpYyBib2R5OiBFeHByO1xuXG4gICAgY29uc3RydWN0b3IocGFyYW1zOiBUb2tlbltdLCBib2R5OiBFeHByLCBsaW5lOiBudW1iZXIpIHtcbiAgICAgICAgc3VwZXIoKTtcbiAgICAgICAgdGhpcy5wYXJhbXMgPSBwYXJhbXM7XG4gICAgICAgIHRoaXMuYm9keSA9IGJvZHk7XG4gICAgICAgIHRoaXMubGluZSA9IGxpbmU7XG4gICAgfVxuXG4gIHB1YmxpYyBhY2NlcHQ8Uj4odmlzaXRvcjogRXhwclZpc2l0b3I8Uj4pOiBSIHtcbiAgICAgIHJldHVybiB2aXNpdG9yLnZpc2l0QXJyb3dGdW5jdGlvbkV4cHIodGhpcyk7XG4gIH1cblxuICBwdWJsaWMgdG9TdHJpbmcoKTogc3RyaW5nIHtcbiAgICAgIHJldHVybiAnRXhwci5BcnJvd0Z1bmN0aW9uJztcbiAgfVxufVxuXG5leHBvcnQgY2xhc3MgQXNzaWduIGV4dGVuZHMgRXhwciB7XG4gICAgcHVibGljIG5hbWU6IFRva2VuO1xuICAgIHB1YmxpYyB2YWx1ZTogRXhwcjtcblxuICAgIGNvbnN0cnVjdG9yKG5hbWU6IFRva2VuLCB2YWx1ZTogRXhwciwgbGluZTogbnVtYmVyKSB7XG4gICAgICAgIHN1cGVyKCk7XG4gICAgICAgIHRoaXMubmFtZSA9IG5hbWU7XG4gICAgICAgIHRoaXMudmFsdWUgPSB2YWx1ZTtcbiAgICAgICAgdGhpcy5saW5lID0gbGluZTtcbiAgICB9XG5cbiAgcHVibGljIGFjY2VwdDxSPih2aXNpdG9yOiBFeHByVmlzaXRvcjxSPik6IFIge1xuICAgICAgcmV0dXJuIHZpc2l0b3IudmlzaXRBc3NpZ25FeHByKHRoaXMpO1xuICB9XG5cbiAgcHVibGljIHRvU3RyaW5nKCk6IHN0cmluZyB7XG4gICAgICByZXR1cm4gJ0V4cHIuQXNzaWduJztcbiAgfVxufVxuXG5leHBvcnQgY2xhc3MgQmluYXJ5IGV4dGVuZHMgRXhwciB7XG4gICAgcHVibGljIGxlZnQ6IEV4cHI7XG4gICAgcHVibGljIG9wZXJhdG9yOiBUb2tlbjtcbiAgICBwdWJsaWMgcmlnaHQ6IEV4cHI7XG5cbiAgICBjb25zdHJ1Y3RvcihsZWZ0OiBFeHByLCBvcGVyYXRvcjogVG9rZW4sIHJpZ2h0OiBFeHByLCBsaW5lOiBudW1iZXIpIHtcbiAgICAgICAgc3VwZXIoKTtcbiAgICAgICAgdGhpcy5sZWZ0ID0gbGVmdDtcbiAgICAgICAgdGhpcy5vcGVyYXRvciA9IG9wZXJhdG9yO1xuICAgICAgICB0aGlzLnJpZ2h0ID0gcmlnaHQ7XG4gICAgICAgIHRoaXMubGluZSA9IGxpbmU7XG4gICAgfVxuXG4gIHB1YmxpYyBhY2NlcHQ8Uj4odmlzaXRvcjogRXhwclZpc2l0b3I8Uj4pOiBSIHtcbiAgICAgIHJldHVybiB2aXNpdG9yLnZpc2l0QmluYXJ5RXhwcih0aGlzKTtcbiAgfVxuXG4gIHB1YmxpYyB0b1N0cmluZygpOiBzdHJpbmcge1xuICAgICAgcmV0dXJuICdFeHByLkJpbmFyeSc7XG4gIH1cbn1cblxuZXhwb3J0IGNsYXNzIENhbGwgZXh0ZW5kcyBFeHByIHtcbiAgICBwdWJsaWMgY2FsbGVlOiBFeHByO1xuICAgIHB1YmxpYyBwYXJlbjogVG9rZW47XG4gICAgcHVibGljIGFyZ3M6IEV4cHJbXTtcbiAgICBwdWJsaWMgb3B0aW9uYWw6IGJvb2xlYW47XG5cbiAgICBjb25zdHJ1Y3RvcihjYWxsZWU6IEV4cHIsIHBhcmVuOiBUb2tlbiwgYXJnczogRXhwcltdLCBsaW5lOiBudW1iZXIsIG9wdGlvbmFsID0gZmFsc2UpIHtcbiAgICAgICAgc3VwZXIoKTtcbiAgICAgICAgdGhpcy5jYWxsZWUgPSBjYWxsZWU7XG4gICAgICAgIHRoaXMucGFyZW4gPSBwYXJlbjtcbiAgICAgICAgdGhpcy5hcmdzID0gYXJncztcbiAgICAgICAgdGhpcy5saW5lID0gbGluZTtcbiAgICAgICAgdGhpcy5vcHRpb25hbCA9IG9wdGlvbmFsO1xuICAgIH1cblxuICBwdWJsaWMgYWNjZXB0PFI+KHZpc2l0b3I6IEV4cHJWaXNpdG9yPFI+KTogUiB7XG4gICAgICByZXR1cm4gdmlzaXRvci52aXNpdENhbGxFeHByKHRoaXMpO1xuICB9XG5cbiAgcHVibGljIHRvU3RyaW5nKCk6IHN0cmluZyB7XG4gICAgICByZXR1cm4gJ0V4cHIuQ2FsbCc7XG4gIH1cbn1cblxuZXhwb3J0IGNsYXNzIERlYnVnIGV4dGVuZHMgRXhwciB7XG4gICAgcHVibGljIHZhbHVlOiBFeHByO1xuXG4gICAgY29uc3RydWN0b3IodmFsdWU6IEV4cHIsIGxpbmU6IG51bWJlcikge1xuICAgICAgICBzdXBlcigpO1xuICAgICAgICB0aGlzLnZhbHVlID0gdmFsdWU7XG4gICAgICAgIHRoaXMubGluZSA9IGxpbmU7XG4gICAgfVxuXG4gIHB1YmxpYyBhY2NlcHQ8Uj4odmlzaXRvcjogRXhwclZpc2l0b3I8Uj4pOiBSIHtcbiAgICAgIHJldHVybiB2aXNpdG9yLnZpc2l0RGVidWdFeHByKHRoaXMpO1xuICB9XG5cbiAgcHVibGljIHRvU3RyaW5nKCk6IHN0cmluZyB7XG4gICAgICByZXR1cm4gJ0V4cHIuRGVidWcnO1xuICB9XG59XG5cbmV4cG9ydCBjbGFzcyBEaWN0aW9uYXJ5IGV4dGVuZHMgRXhwciB7XG4gICAgcHVibGljIHByb3BlcnRpZXM6IEV4cHJbXTtcblxuICAgIGNvbnN0cnVjdG9yKHByb3BlcnRpZXM6IEV4cHJbXSwgbGluZTogbnVtYmVyKSB7XG4gICAgICAgIHN1cGVyKCk7XG4gICAgICAgIHRoaXMucHJvcGVydGllcyA9IHByb3BlcnRpZXM7XG4gICAgICAgIHRoaXMubGluZSA9IGxpbmU7XG4gICAgfVxuXG4gIHB1YmxpYyBhY2NlcHQ8Uj4odmlzaXRvcjogRXhwclZpc2l0b3I8Uj4pOiBSIHtcbiAgICAgIHJldHVybiB2aXNpdG9yLnZpc2l0RGljdGlvbmFyeUV4cHIodGhpcyk7XG4gIH1cblxuICBwdWJsaWMgdG9TdHJpbmcoKTogc3RyaW5nIHtcbiAgICAgIHJldHVybiAnRXhwci5EaWN0aW9uYXJ5JztcbiAgfVxufVxuXG5leHBvcnQgY2xhc3MgRWFjaCBleHRlbmRzIEV4cHIge1xuICAgIHB1YmxpYyBuYW1lOiBUb2tlbjtcbiAgICBwdWJsaWMga2V5OiBUb2tlbjtcbiAgICBwdWJsaWMgaXRlcmFibGU6IEV4cHI7XG5cbiAgICBjb25zdHJ1Y3RvcihuYW1lOiBUb2tlbiwga2V5OiBUb2tlbiwgaXRlcmFibGU6IEV4cHIsIGxpbmU6IG51bWJlcikge1xuICAgICAgICBzdXBlcigpO1xuICAgICAgICB0aGlzLm5hbWUgPSBuYW1lO1xuICAgICAgICB0aGlzLmtleSA9IGtleTtcbiAgICAgICAgdGhpcy5pdGVyYWJsZSA9IGl0ZXJhYmxlO1xuICAgICAgICB0aGlzLmxpbmUgPSBsaW5lO1xuICAgIH1cblxuICBwdWJsaWMgYWNjZXB0PFI+KHZpc2l0b3I6IEV4cHJWaXNpdG9yPFI+KTogUiB7XG4gICAgICByZXR1cm4gdmlzaXRvci52aXNpdEVhY2hFeHByKHRoaXMpO1xuICB9XG5cbiAgcHVibGljIHRvU3RyaW5nKCk6IHN0cmluZyB7XG4gICAgICByZXR1cm4gJ0V4cHIuRWFjaCc7XG4gIH1cbn1cblxuZXhwb3J0IGNsYXNzIEdldCBleHRlbmRzIEV4cHIge1xuICAgIHB1YmxpYyBlbnRpdHk6IEV4cHI7XG4gICAgcHVibGljIGtleTogRXhwcjtcbiAgICBwdWJsaWMgdHlwZTogVG9rZW5UeXBlO1xuXG4gICAgY29uc3RydWN0b3IoZW50aXR5OiBFeHByLCBrZXk6IEV4cHIsIHR5cGU6IFRva2VuVHlwZSwgbGluZTogbnVtYmVyKSB7XG4gICAgICAgIHN1cGVyKCk7XG4gICAgICAgIHRoaXMuZW50aXR5ID0gZW50aXR5O1xuICAgICAgICB0aGlzLmtleSA9IGtleTtcbiAgICAgICAgdGhpcy50eXBlID0gdHlwZTtcbiAgICAgICAgdGhpcy5saW5lID0gbGluZTtcbiAgICB9XG5cbiAgcHVibGljIGFjY2VwdDxSPih2aXNpdG9yOiBFeHByVmlzaXRvcjxSPik6IFIge1xuICAgICAgcmV0dXJuIHZpc2l0b3IudmlzaXRHZXRFeHByKHRoaXMpO1xuICB9XG5cbiAgcHVibGljIHRvU3RyaW5nKCk6IHN0cmluZyB7XG4gICAgICByZXR1cm4gJ0V4cHIuR2V0JztcbiAgfVxufVxuXG5leHBvcnQgY2xhc3MgR3JvdXBpbmcgZXh0ZW5kcyBFeHByIHtcbiAgICBwdWJsaWMgZXhwcmVzc2lvbjogRXhwcjtcblxuICAgIGNvbnN0cnVjdG9yKGV4cHJlc3Npb246IEV4cHIsIGxpbmU6IG51bWJlcikge1xuICAgICAgICBzdXBlcigpO1xuICAgICAgICB0aGlzLmV4cHJlc3Npb24gPSBleHByZXNzaW9uO1xuICAgICAgICB0aGlzLmxpbmUgPSBsaW5lO1xuICAgIH1cblxuICBwdWJsaWMgYWNjZXB0PFI+KHZpc2l0b3I6IEV4cHJWaXNpdG9yPFI+KTogUiB7XG4gICAgICByZXR1cm4gdmlzaXRvci52aXNpdEdyb3VwaW5nRXhwcih0aGlzKTtcbiAgfVxuXG4gIHB1YmxpYyB0b1N0cmluZygpOiBzdHJpbmcge1xuICAgICAgcmV0dXJuICdFeHByLkdyb3VwaW5nJztcbiAgfVxufVxuXG5leHBvcnQgY2xhc3MgS2V5IGV4dGVuZHMgRXhwciB7XG4gICAgcHVibGljIG5hbWU6IFRva2VuO1xuXG4gICAgY29uc3RydWN0b3IobmFtZTogVG9rZW4sIGxpbmU6IG51bWJlcikge1xuICAgICAgICBzdXBlcigpO1xuICAgICAgICB0aGlzLm5hbWUgPSBuYW1lO1xuICAgICAgICB0aGlzLmxpbmUgPSBsaW5lO1xuICAgIH1cblxuICBwdWJsaWMgYWNjZXB0PFI+KHZpc2l0b3I6IEV4cHJWaXNpdG9yPFI+KTogUiB7XG4gICAgICByZXR1cm4gdmlzaXRvci52aXNpdEtleUV4cHIodGhpcyk7XG4gIH1cblxuICBwdWJsaWMgdG9TdHJpbmcoKTogc3RyaW5nIHtcbiAgICAgIHJldHVybiAnRXhwci5LZXknO1xuICB9XG59XG5cbmV4cG9ydCBjbGFzcyBMb2dpY2FsIGV4dGVuZHMgRXhwciB7XG4gICAgcHVibGljIGxlZnQ6IEV4cHI7XG4gICAgcHVibGljIG9wZXJhdG9yOiBUb2tlbjtcbiAgICBwdWJsaWMgcmlnaHQ6IEV4cHI7XG5cbiAgICBjb25zdHJ1Y3RvcihsZWZ0OiBFeHByLCBvcGVyYXRvcjogVG9rZW4sIHJpZ2h0OiBFeHByLCBsaW5lOiBudW1iZXIpIHtcbiAgICAgICAgc3VwZXIoKTtcbiAgICAgICAgdGhpcy5sZWZ0ID0gbGVmdDtcbiAgICAgICAgdGhpcy5vcGVyYXRvciA9IG9wZXJhdG9yO1xuICAgICAgICB0aGlzLnJpZ2h0ID0gcmlnaHQ7XG4gICAgICAgIHRoaXMubGluZSA9IGxpbmU7XG4gICAgfVxuXG4gIHB1YmxpYyBhY2NlcHQ8Uj4odmlzaXRvcjogRXhwclZpc2l0b3I8Uj4pOiBSIHtcbiAgICAgIHJldHVybiB2aXNpdG9yLnZpc2l0TG9naWNhbEV4cHIodGhpcyk7XG4gIH1cblxuICBwdWJsaWMgdG9TdHJpbmcoKTogc3RyaW5nIHtcbiAgICAgIHJldHVybiAnRXhwci5Mb2dpY2FsJztcbiAgfVxufVxuXG5leHBvcnQgY2xhc3MgTGlzdCBleHRlbmRzIEV4cHIge1xuICAgIHB1YmxpYyB2YWx1ZTogRXhwcltdO1xuXG4gICAgY29uc3RydWN0b3IodmFsdWU6IEV4cHJbXSwgbGluZTogbnVtYmVyKSB7XG4gICAgICAgIHN1cGVyKCk7XG4gICAgICAgIHRoaXMudmFsdWUgPSB2YWx1ZTtcbiAgICAgICAgdGhpcy5saW5lID0gbGluZTtcbiAgICB9XG5cbiAgcHVibGljIGFjY2VwdDxSPih2aXNpdG9yOiBFeHByVmlzaXRvcjxSPik6IFIge1xuICAgICAgcmV0dXJuIHZpc2l0b3IudmlzaXRMaXN0RXhwcih0aGlzKTtcbiAgfVxuXG4gIHB1YmxpYyB0b1N0cmluZygpOiBzdHJpbmcge1xuICAgICAgcmV0dXJuICdFeHByLkxpc3QnO1xuICB9XG59XG5cbmV4cG9ydCBjbGFzcyBMaXRlcmFsIGV4dGVuZHMgRXhwciB7XG4gICAgcHVibGljIHZhbHVlOiBhbnk7XG5cbiAgICBjb25zdHJ1Y3Rvcih2YWx1ZTogYW55LCBsaW5lOiBudW1iZXIpIHtcbiAgICAgICAgc3VwZXIoKTtcbiAgICAgICAgdGhpcy52YWx1ZSA9IHZhbHVlO1xuICAgICAgICB0aGlzLmxpbmUgPSBsaW5lO1xuICAgIH1cblxuICBwdWJsaWMgYWNjZXB0PFI+KHZpc2l0b3I6IEV4cHJWaXNpdG9yPFI+KTogUiB7XG4gICAgICByZXR1cm4gdmlzaXRvci52aXNpdExpdGVyYWxFeHByKHRoaXMpO1xuICB9XG5cbiAgcHVibGljIHRvU3RyaW5nKCk6IHN0cmluZyB7XG4gICAgICByZXR1cm4gJ0V4cHIuTGl0ZXJhbCc7XG4gIH1cbn1cblxuZXhwb3J0IGNsYXNzIE5ldyBleHRlbmRzIEV4cHIge1xuICAgIHB1YmxpYyBjbGF6ejogRXhwcjtcbiAgICBwdWJsaWMgYXJnczogRXhwcltdO1xuXG4gICAgY29uc3RydWN0b3IoY2xheno6IEV4cHIsIGFyZ3M6IEV4cHJbXSwgbGluZTogbnVtYmVyKSB7XG4gICAgICAgIHN1cGVyKCk7XG4gICAgICAgIHRoaXMuY2xhenogPSBjbGF6ejtcbiAgICAgICAgdGhpcy5hcmdzID0gYXJncztcbiAgICAgICAgdGhpcy5saW5lID0gbGluZTtcbiAgICB9XG5cbiAgcHVibGljIGFjY2VwdDxSPih2aXNpdG9yOiBFeHByVmlzaXRvcjxSPik6IFIge1xuICAgICAgcmV0dXJuIHZpc2l0b3IudmlzaXROZXdFeHByKHRoaXMpO1xuICB9XG5cbiAgcHVibGljIHRvU3RyaW5nKCk6IHN0cmluZyB7XG4gICAgICByZXR1cm4gJ0V4cHIuTmV3JztcbiAgfVxufVxuXG5leHBvcnQgY2xhc3MgTnVsbENvYWxlc2NpbmcgZXh0ZW5kcyBFeHByIHtcbiAgICBwdWJsaWMgbGVmdDogRXhwcjtcbiAgICBwdWJsaWMgcmlnaHQ6IEV4cHI7XG5cbiAgICBjb25zdHJ1Y3RvcihsZWZ0OiBFeHByLCByaWdodDogRXhwciwgbGluZTogbnVtYmVyKSB7XG4gICAgICAgIHN1cGVyKCk7XG4gICAgICAgIHRoaXMubGVmdCA9IGxlZnQ7XG4gICAgICAgIHRoaXMucmlnaHQgPSByaWdodDtcbiAgICAgICAgdGhpcy5saW5lID0gbGluZTtcbiAgICB9XG5cbiAgcHVibGljIGFjY2VwdDxSPih2aXNpdG9yOiBFeHByVmlzaXRvcjxSPik6IFIge1xuICAgICAgcmV0dXJuIHZpc2l0b3IudmlzaXROdWxsQ29hbGVzY2luZ0V4cHIodGhpcyk7XG4gIH1cblxuICBwdWJsaWMgdG9TdHJpbmcoKTogc3RyaW5nIHtcbiAgICAgIHJldHVybiAnRXhwci5OdWxsQ29hbGVzY2luZyc7XG4gIH1cbn1cblxuZXhwb3J0IGNsYXNzIFBvc3RmaXggZXh0ZW5kcyBFeHByIHtcbiAgICBwdWJsaWMgZW50aXR5OiBFeHByO1xuICAgIHB1YmxpYyBpbmNyZW1lbnQ6IG51bWJlcjtcblxuICAgIGNvbnN0cnVjdG9yKGVudGl0eTogRXhwciwgaW5jcmVtZW50OiBudW1iZXIsIGxpbmU6IG51bWJlcikge1xuICAgICAgICBzdXBlcigpO1xuICAgICAgICB0aGlzLmVudGl0eSA9IGVudGl0eTtcbiAgICAgICAgdGhpcy5pbmNyZW1lbnQgPSBpbmNyZW1lbnQ7XG4gICAgICAgIHRoaXMubGluZSA9IGxpbmU7XG4gICAgfVxuXG4gIHB1YmxpYyBhY2NlcHQ8Uj4odmlzaXRvcjogRXhwclZpc2l0b3I8Uj4pOiBSIHtcbiAgICAgIHJldHVybiB2aXNpdG9yLnZpc2l0UG9zdGZpeEV4cHIodGhpcyk7XG4gIH1cblxuICBwdWJsaWMgdG9TdHJpbmcoKTogc3RyaW5nIHtcbiAgICAgIHJldHVybiAnRXhwci5Qb3N0Zml4JztcbiAgfVxufVxuXG5leHBvcnQgY2xhc3MgU2V0IGV4dGVuZHMgRXhwciB7XG4gICAgcHVibGljIGVudGl0eTogRXhwcjtcbiAgICBwdWJsaWMga2V5OiBFeHByO1xuICAgIHB1YmxpYyB2YWx1ZTogRXhwcjtcblxuICAgIGNvbnN0cnVjdG9yKGVudGl0eTogRXhwciwga2V5OiBFeHByLCB2YWx1ZTogRXhwciwgbGluZTogbnVtYmVyKSB7XG4gICAgICAgIHN1cGVyKCk7XG4gICAgICAgIHRoaXMuZW50aXR5ID0gZW50aXR5O1xuICAgICAgICB0aGlzLmtleSA9IGtleTtcbiAgICAgICAgdGhpcy52YWx1ZSA9IHZhbHVlO1xuICAgICAgICB0aGlzLmxpbmUgPSBsaW5lO1xuICAgIH1cblxuICBwdWJsaWMgYWNjZXB0PFI+KHZpc2l0b3I6IEV4cHJWaXNpdG9yPFI+KTogUiB7XG4gICAgICByZXR1cm4gdmlzaXRvci52aXNpdFNldEV4cHIodGhpcyk7XG4gIH1cblxuICBwdWJsaWMgdG9TdHJpbmcoKTogc3RyaW5nIHtcbiAgICAgIHJldHVybiAnRXhwci5TZXQnO1xuICB9XG59XG5cbmV4cG9ydCBjbGFzcyBQaXBlbGluZSBleHRlbmRzIEV4cHIge1xuICAgIHB1YmxpYyBsZWZ0OiBFeHByO1xuICAgIHB1YmxpYyByaWdodDogRXhwcjtcblxuICAgIGNvbnN0cnVjdG9yKGxlZnQ6IEV4cHIsIHJpZ2h0OiBFeHByLCBsaW5lOiBudW1iZXIpIHtcbiAgICAgICAgc3VwZXIoKTtcbiAgICAgICAgdGhpcy5sZWZ0ID0gbGVmdDtcbiAgICAgICAgdGhpcy5yaWdodCA9IHJpZ2h0O1xuICAgICAgICB0aGlzLmxpbmUgPSBsaW5lO1xuICAgIH1cblxuICBwdWJsaWMgYWNjZXB0PFI+KHZpc2l0b3I6IEV4cHJWaXNpdG9yPFI+KTogUiB7XG4gICAgICByZXR1cm4gdmlzaXRvci52aXNpdFBpcGVsaW5lRXhwcih0aGlzKTtcbiAgfVxuXG4gIHB1YmxpYyB0b1N0cmluZygpOiBzdHJpbmcge1xuICAgICAgcmV0dXJuICdFeHByLlBpcGVsaW5lJztcbiAgfVxufVxuXG5leHBvcnQgY2xhc3MgU3ByZWFkIGV4dGVuZHMgRXhwciB7XG4gICAgcHVibGljIHZhbHVlOiBFeHByO1xuXG4gICAgY29uc3RydWN0b3IodmFsdWU6IEV4cHIsIGxpbmU6IG51bWJlcikge1xuICAgICAgICBzdXBlcigpO1xuICAgICAgICB0aGlzLnZhbHVlID0gdmFsdWU7XG4gICAgICAgIHRoaXMubGluZSA9IGxpbmU7XG4gICAgfVxuXG4gIHB1YmxpYyBhY2NlcHQ8Uj4odmlzaXRvcjogRXhwclZpc2l0b3I8Uj4pOiBSIHtcbiAgICAgIHJldHVybiB2aXNpdG9yLnZpc2l0U3ByZWFkRXhwcih0aGlzKTtcbiAgfVxuXG4gIHB1YmxpYyB0b1N0cmluZygpOiBzdHJpbmcge1xuICAgICAgcmV0dXJuICdFeHByLlNwcmVhZCc7XG4gIH1cbn1cblxuZXhwb3J0IGNsYXNzIFRlbXBsYXRlIGV4dGVuZHMgRXhwciB7XG4gICAgcHVibGljIHZhbHVlOiBzdHJpbmc7XG5cbiAgICBjb25zdHJ1Y3Rvcih2YWx1ZTogc3RyaW5nLCBsaW5lOiBudW1iZXIpIHtcbiAgICAgICAgc3VwZXIoKTtcbiAgICAgICAgdGhpcy52YWx1ZSA9IHZhbHVlO1xuICAgICAgICB0aGlzLmxpbmUgPSBsaW5lO1xuICAgIH1cblxuICBwdWJsaWMgYWNjZXB0PFI+KHZpc2l0b3I6IEV4cHJWaXNpdG9yPFI+KTogUiB7XG4gICAgICByZXR1cm4gdmlzaXRvci52aXNpdFRlbXBsYXRlRXhwcih0aGlzKTtcbiAgfVxuXG4gIHB1YmxpYyB0b1N0cmluZygpOiBzdHJpbmcge1xuICAgICAgcmV0dXJuICdFeHByLlRlbXBsYXRlJztcbiAgfVxufVxuXG5leHBvcnQgY2xhc3MgVGVybmFyeSBleHRlbmRzIEV4cHIge1xuICAgIHB1YmxpYyBjb25kaXRpb246IEV4cHI7XG4gICAgcHVibGljIHRoZW5FeHByOiBFeHByO1xuICAgIHB1YmxpYyBlbHNlRXhwcjogRXhwcjtcblxuICAgIGNvbnN0cnVjdG9yKGNvbmRpdGlvbjogRXhwciwgdGhlbkV4cHI6IEV4cHIsIGVsc2VFeHByOiBFeHByLCBsaW5lOiBudW1iZXIpIHtcbiAgICAgICAgc3VwZXIoKTtcbiAgICAgICAgdGhpcy5jb25kaXRpb24gPSBjb25kaXRpb247XG4gICAgICAgIHRoaXMudGhlbkV4cHIgPSB0aGVuRXhwcjtcbiAgICAgICAgdGhpcy5lbHNlRXhwciA9IGVsc2VFeHByO1xuICAgICAgICB0aGlzLmxpbmUgPSBsaW5lO1xuICAgIH1cblxuICBwdWJsaWMgYWNjZXB0PFI+KHZpc2l0b3I6IEV4cHJWaXNpdG9yPFI+KTogUiB7XG4gICAgICByZXR1cm4gdmlzaXRvci52aXNpdFRlcm5hcnlFeHByKHRoaXMpO1xuICB9XG5cbiAgcHVibGljIHRvU3RyaW5nKCk6IHN0cmluZyB7XG4gICAgICByZXR1cm4gJ0V4cHIuVGVybmFyeSc7XG4gIH1cbn1cblxuZXhwb3J0IGNsYXNzIFR5cGVvZiBleHRlbmRzIEV4cHIge1xuICAgIHB1YmxpYyB2YWx1ZTogRXhwcjtcblxuICAgIGNvbnN0cnVjdG9yKHZhbHVlOiBFeHByLCBsaW5lOiBudW1iZXIpIHtcbiAgICAgICAgc3VwZXIoKTtcbiAgICAgICAgdGhpcy52YWx1ZSA9IHZhbHVlO1xuICAgICAgICB0aGlzLmxpbmUgPSBsaW5lO1xuICAgIH1cblxuICBwdWJsaWMgYWNjZXB0PFI+KHZpc2l0b3I6IEV4cHJWaXNpdG9yPFI+KTogUiB7XG4gICAgICByZXR1cm4gdmlzaXRvci52aXNpdFR5cGVvZkV4cHIodGhpcyk7XG4gIH1cblxuICBwdWJsaWMgdG9TdHJpbmcoKTogc3RyaW5nIHtcbiAgICAgIHJldHVybiAnRXhwci5UeXBlb2YnO1xuICB9XG59XG5cbmV4cG9ydCBjbGFzcyBVbmFyeSBleHRlbmRzIEV4cHIge1xuICAgIHB1YmxpYyBvcGVyYXRvcjogVG9rZW47XG4gICAgcHVibGljIHJpZ2h0OiBFeHByO1xuXG4gICAgY29uc3RydWN0b3Iob3BlcmF0b3I6IFRva2VuLCByaWdodDogRXhwciwgbGluZTogbnVtYmVyKSB7XG4gICAgICAgIHN1cGVyKCk7XG4gICAgICAgIHRoaXMub3BlcmF0b3IgPSBvcGVyYXRvcjtcbiAgICAgICAgdGhpcy5yaWdodCA9IHJpZ2h0O1xuICAgICAgICB0aGlzLmxpbmUgPSBsaW5lO1xuICAgIH1cblxuICBwdWJsaWMgYWNjZXB0PFI+KHZpc2l0b3I6IEV4cHJWaXNpdG9yPFI+KTogUiB7XG4gICAgICByZXR1cm4gdmlzaXRvci52aXNpdFVuYXJ5RXhwcih0aGlzKTtcbiAgfVxuXG4gIHB1YmxpYyB0b1N0cmluZygpOiBzdHJpbmcge1xuICAgICAgcmV0dXJuICdFeHByLlVuYXJ5JztcbiAgfVxufVxuXG5leHBvcnQgY2xhc3MgVmFyaWFibGUgZXh0ZW5kcyBFeHByIHtcbiAgICBwdWJsaWMgbmFtZTogVG9rZW47XG5cbiAgICBjb25zdHJ1Y3RvcihuYW1lOiBUb2tlbiwgbGluZTogbnVtYmVyKSB7XG4gICAgICAgIHN1cGVyKCk7XG4gICAgICAgIHRoaXMubmFtZSA9IG5hbWU7XG4gICAgICAgIHRoaXMubGluZSA9IGxpbmU7XG4gICAgfVxuXG4gIHB1YmxpYyBhY2NlcHQ8Uj4odmlzaXRvcjogRXhwclZpc2l0b3I8Uj4pOiBSIHtcbiAgICAgIHJldHVybiB2aXNpdG9yLnZpc2l0VmFyaWFibGVFeHByKHRoaXMpO1xuICB9XG5cbiAgcHVibGljIHRvU3RyaW5nKCk6IHN0cmluZyB7XG4gICAgICByZXR1cm4gJ0V4cHIuVmFyaWFibGUnO1xuICB9XG59XG5cbmV4cG9ydCBjbGFzcyBWb2lkIGV4dGVuZHMgRXhwciB7XG4gICAgcHVibGljIHZhbHVlOiBFeHByO1xuXG4gICAgY29uc3RydWN0b3IodmFsdWU6IEV4cHIsIGxpbmU6IG51bWJlcikge1xuICAgICAgICBzdXBlcigpO1xuICAgICAgICB0aGlzLnZhbHVlID0gdmFsdWU7XG4gICAgICAgIHRoaXMubGluZSA9IGxpbmU7XG4gICAgfVxuXG4gIHB1YmxpYyBhY2NlcHQ8Uj4odmlzaXRvcjogRXhwclZpc2l0b3I8Uj4pOiBSIHtcbiAgICAgIHJldHVybiB2aXNpdG9yLnZpc2l0Vm9pZEV4cHIodGhpcyk7XG4gIH1cblxuICBwdWJsaWMgdG9TdHJpbmcoKTogc3RyaW5nIHtcbiAgICAgIHJldHVybiAnRXhwci5Wb2lkJztcbiAgfVxufVxuXG4iLCIvLyBPcmRlciBkZWZpbmVzIHRoZSBudW1lcmljIElEcyBleHBvc2VkIGJ5IFNjYW5uZXIuIEtlZXAga2V5d29yZHMgbGFzdC5cbmNvbnN0IG5hbWVzID0gW1xuICAvLyBQYXJzZXIgVG9rZW5zXG4gIFwiRW9mXCIsXG4gIFwiUGFuaWNcIixcblxuICAvLyBTaW5nbGUgQ2hhcmFjdGVyIFRva2Vuc1xuICBcIkFtcGVyc2FuZFwiLFxuICBcIkF0U2lnblwiLFxuICBcIkNhcmV0XCIsXG4gIFwiQ29tbWFcIixcbiAgXCJEb2xsYXJcIixcbiAgXCJEb3RcIixcbiAgXCJIYXNoXCIsXG4gIFwiTGVmdEJyYWNlXCIsXG4gIFwiTGVmdEJyYWNrZXRcIixcbiAgXCJMZWZ0UGFyZW5cIixcbiAgXCJQZXJjZW50XCIsXG4gIFwiUGlwZVwiLFxuICBcIlJpZ2h0QnJhY2VcIixcbiAgXCJSaWdodEJyYWNrZXRcIixcbiAgXCJSaWdodFBhcmVuXCIsXG4gIFwiU2VtaWNvbG9uXCIsXG4gIFwiU2xhc2hcIixcbiAgXCJTdGFyXCIsXG5cbiAgLy8gT25lIE9yIFR3byBDaGFyYWN0ZXIgVG9rZW5zXG4gIFwiQXJyb3dcIixcbiAgXCJCYW5nXCIsXG4gIFwiQmFuZ0VxdWFsXCIsXG4gIFwiQmFuZ0VxdWFsRXF1YWxcIixcbiAgXCJDb2xvblwiLFxuICBcIkVxdWFsXCIsXG4gIFwiRXF1YWxFcXVhbFwiLFxuICBcIkVxdWFsRXF1YWxFcXVhbFwiLFxuICBcIkdyZWF0ZXJcIixcbiAgXCJHcmVhdGVyRXF1YWxcIixcbiAgXCJMZXNzXCIsXG4gIFwiTGVzc0VxdWFsXCIsXG4gIFwiTWludXNcIixcbiAgXCJNaW51c0VxdWFsXCIsXG4gIFwiTWludXNNaW51c1wiLFxuICBcIlBlcmNlbnRFcXVhbFwiLFxuICBcIlBsdXNcIixcbiAgXCJQbHVzRXF1YWxcIixcbiAgXCJQbHVzUGx1c1wiLFxuICBcIlF1ZXN0aW9uXCIsXG4gIFwiUXVlc3Rpb25Eb3RcIixcbiAgXCJRdWVzdGlvblF1ZXN0aW9uXCIsXG4gIFwiU2xhc2hFcXVhbFwiLFxuICBcIlN0YXJFcXVhbFwiLFxuICBcIkRvdERvdFwiLFxuICBcIkRvdERvdERvdFwiLFxuICBcIkxlc3NFcXVhbEdyZWF0ZXJcIixcblxuICAvLyBMaXRlcmFsc1xuICBcIklkZW50aWZpZXJcIixcbiAgXCJUZW1wbGF0ZVwiLFxuICBcIlN0cmluZ1wiLFxuICBcIk51bWJlclwiLFxuXG4gIC8vIE9uZSBPciBUd28gQ2hhcmFjdGVyIFRva2VucyAoYml0d2lzZSBzaGlmdHMpXG4gIFwiTGVmdFNoaWZ0XCIsXG4gIFwiUmlnaHRTaGlmdFwiLFxuICBcIlBpcGVsaW5lXCIsXG4gIFwiVGlsZGVcIixcblxuICAvLyBLZXl3b3Jkc1xuICBcIkFuZFwiLFxuICBcIkNvbnN0XCIsXG4gIFwiRGVidWdcIixcbiAgXCJGYWxzZVwiLFxuICBcIkluXCIsXG4gIFwiSW5zdGFuY2VvZlwiLFxuICBcIk5ld1wiLFxuICBcIk51bGxcIixcbiAgXCJVbmRlZmluZWRcIixcbiAgXCJPZlwiLFxuICBcIk9yXCIsXG4gIFwiVHJ1ZVwiLFxuICBcIlR5cGVvZlwiLFxuICBcIlZvaWRcIixcbiAgXCJXaXRoXCIsXG5dIGFzIGNvbnN0O1xuXG50eXBlIEluZGV4ID0gRXh0cmFjdDxrZXlvZiB0eXBlb2YgbmFtZXMsIGAke251bWJlcn1gPjtcbnR5cGUgVG9rZW5JZHMgPSB7XG4gIFtJIGluIEluZGV4IGFzIHR5cGVvZiBuYW1lc1tJXV06IEkgZXh0ZW5kcyBgJHtpbmZlciBOIGV4dGVuZHMgbnVtYmVyfWAgPyBOIDogbmV2ZXI7XG59O1xuZXhwb3J0IHR5cGUgVG9rZW5OYW1lID0ga2V5b2YgVG9rZW5JZHM7XG5leHBvcnQgdHlwZSBUb2tlblR5cGUgPSBUb2tlbklkc1tUb2tlbk5hbWVdO1xuXG4vLyBLZWVwIGJvdGggZW51bSBsb29rdXBzIHdpdGhvdXQgZW1pdHRpbmcgYSBzZXBhcmF0ZSBhc3NpZ25tZW50IHBlciB0b2tlbi5cbmZ1bmN0aW9uIHRva2VuVGFibGUoKSB7XG4gIGNvbnN0IHRhYmxlOiBSZWNvcmQ8c3RyaW5nLCBzdHJpbmcgfCBudW1iZXI+ID0ge307XG4gIG5hbWVzLmZvckVhY2goKG5hbWUsIGkpID0+IHtcbiAgICB0YWJsZVtuYW1lXSA9IGk7XG4gICAgdGFibGVbaV0gPSBuYW1lO1xuICB9KTtcbiAgcmV0dXJuIHRhYmxlIGFzIFRva2VuSWRzICYgUmVjb3JkPG51bWJlciwgVG9rZW5OYW1lPjtcbn1cbmV4cG9ydCBjb25zdCBUb2tlblR5cGUgPSAvKiBAX19QVVJFX18gKi8gdG9rZW5UYWJsZSgpO1xuXG5leHBvcnQgY2xhc3MgVG9rZW4ge1xuICBwdWJsaWMgbmFtZTogc3RyaW5nO1xuICBwdWJsaWMgbGluZTogbnVtYmVyO1xuICBwdWJsaWMgY29sOiBudW1iZXI7XG4gIHB1YmxpYyB0eXBlOiBUb2tlblR5cGU7XG4gIHB1YmxpYyBsaXRlcmFsOiBhbnk7XG4gIHB1YmxpYyBsZXhlbWU6IHN0cmluZztcblxuICBjb25zdHJ1Y3RvcihcbiAgICB0eXBlOiBUb2tlblR5cGUsXG4gICAgbGV4ZW1lOiBzdHJpbmcsXG4gICAgbGl0ZXJhbDogYW55LFxuICAgIGxpbmU6IG51bWJlcixcbiAgICBjb2w6IG51bWJlclxuICApIHtcbiAgICB0aGlzLm5hbWUgPSBUb2tlblR5cGVbdHlwZV07XG4gICAgdGhpcy50eXBlID0gdHlwZTtcbiAgICB0aGlzLmxleGVtZSA9IGxleGVtZTtcbiAgICB0aGlzLmxpdGVyYWwgPSBsaXRlcmFsO1xuICAgIHRoaXMubGluZSA9IGxpbmU7XG4gICAgdGhpcy5jb2wgPSBjb2w7XG4gIH1cblxuICBwdWJsaWMgdG9TdHJpbmcoKSB7XG4gICAgcmV0dXJuIGBbKCR7dGhpcy5saW5lfSk6XCIke3RoaXMubGV4ZW1lfVwiXWA7XG4gIH1cbn1cblxuZXhwb3J0IGNvbnN0IFdoaXRlU3BhY2VzID0gW1wiIFwiLCBcIlxcblwiLCBcIlxcdFwiLCBcIlxcclwiXSBhcyBjb25zdDtcblxuZXhwb3J0IGNvbnN0IFNlbGZDbG9zaW5nVGFncyA9IFtcbiAgXCJhcmVhXCIsXG4gIFwiYmFzZVwiLFxuICBcImJyXCIsXG4gIFwiY29sXCIsXG4gIFwiZW1iZWRcIixcbiAgXCJoclwiLFxuICBcImltZ1wiLFxuICBcImlucHV0XCIsXG4gIFwibGlua1wiLFxuICBcIm1ldGFcIixcbiAgXCJwYXJhbVwiLFxuICBcInNvdXJjZVwiLFxuICBcInRyYWNrXCIsXG4gIFwid2JyXCIsXG5dO1xuIiwiaW1wb3J0IHsgS2FzcGVyRXJyb3IsIEtFcnJvckNvZGUsIEtFcnJvckNvZGVUeXBlIH0gZnJvbSBcIi4vdHlwZXMvZXJyb3JcIjtcbmltcG9ydCAqIGFzIEV4cHIgZnJvbSBcIi4vdHlwZXMvZXhwcmVzc2lvbnNcIjtcbmltcG9ydCB7IFRva2VuLCBUb2tlblR5cGUgfSBmcm9tIFwiLi90eXBlcy90b2tlblwiO1xuXG5mdW5jdGlvbiBvcGVyYXRvclJhbmtzKCkge1xuICAvLyBMZWZ0LWFzc29jaWF0aXZlIG9wZXJhdG9ycywgZnJvbSB3ZWFrZXN0IHRvIHN0cm9uZ2VzdCBiaW5kaW5nLlxuICBjb25zdCByYW5rczogbnVtYmVyW10gPSBbXTtcbiAgW1xuICAgIFtUb2tlblR5cGUuT3JdLFxuICAgIFtUb2tlblR5cGUuQW5kXSxcbiAgICBbVG9rZW5UeXBlLlBpcGVdLFxuICAgIFtUb2tlblR5cGUuQ2FyZXRdLFxuICAgIFtUb2tlblR5cGUuRXF1YWxFcXVhbCwgVG9rZW5UeXBlLkVxdWFsRXF1YWxFcXVhbCwgVG9rZW5UeXBlLkJhbmdFcXVhbCwgVG9rZW5UeXBlLkJhbmdFcXVhbEVxdWFsXSxcbiAgICBbVG9rZW5UeXBlLkxlc3MsIFRva2VuVHlwZS5MZXNzRXF1YWwsIFRva2VuVHlwZS5HcmVhdGVyLCBUb2tlblR5cGUuR3JlYXRlckVxdWFsLCBUb2tlblR5cGUuSW5zdGFuY2VvZiwgVG9rZW5UeXBlLkluXSxcbiAgICBbVG9rZW5UeXBlLkxlZnRTaGlmdCwgVG9rZW5UeXBlLlJpZ2h0U2hpZnRdLFxuICAgIFtUb2tlblR5cGUuUGx1cywgVG9rZW5UeXBlLk1pbnVzXSxcbiAgICBbVG9rZW5UeXBlLlN0YXIsIFRva2VuVHlwZS5TbGFzaCwgVG9rZW5UeXBlLlBlcmNlbnRdLFxuICBdLmZvckVhY2goKGdyb3VwLCBpbmRleCkgPT4ge1xuICAgIGZvciAoY29uc3QgdHlwZSBvZiBncm91cCkgcmFua3NbdHlwZV0gPSBpbmRleCArIDE7XG4gIH0pO1xuICByZXR1cm4gcmFua3M7XG59XG5jb25zdCBwcmVjZWRlbmNlID0gLyogQF9fUFVSRV9fICovIG9wZXJhdG9yUmFua3MoKTtcblxuZXhwb3J0IGNsYXNzIEV4cHJlc3Npb25QYXJzZXIge1xuICBwcml2YXRlIGN1cnJlbnQ6IG51bWJlcjtcbiAgcHJpdmF0ZSB0b2tlbnM6IFRva2VuW107XG4gIHByaXZhdGUgc291cmNlOiBzdHJpbmc7XG5cbiAgcHVibGljIHBhcnNlKHRva2VuczogVG9rZW5bXSwgc291cmNlID0gXCJcIik6IEV4cHIuRXhwcltdIHtcbiAgICB0aGlzLmN1cnJlbnQgPSAwO1xuICAgIHRoaXMudG9rZW5zID0gdG9rZW5zO1xuICAgIHRoaXMuc291cmNlID0gc291cmNlO1xuICAgIGNvbnN0IGV4cHJlc3Npb25zOiBFeHByLkV4cHJbXSA9IFtdO1xuICAgIHdoaWxlICghdGhpcy5lb2YoKSkge1xuICAgICAgZXhwcmVzc2lvbnMucHVzaCh0aGlzLmV4cHJlc3Npb24oKSk7XG4gICAgfVxuICAgIHJldHVybiBleHByZXNzaW9ucztcbiAgfVxuXG4gIHByaXZhdGUgbWF0Y2goLi4udHlwZXM6IFRva2VuVHlwZVtdKTogYm9vbGVhbiB7XG4gICAgZm9yIChjb25zdCB0eXBlIG9mIHR5cGVzKSB7XG4gICAgICBpZiAodGhpcy5jaGVjayh0eXBlKSkge1xuICAgICAgICB0aGlzLmFkdmFuY2UoKTtcbiAgICAgICAgcmV0dXJuIHRydWU7XG4gICAgICB9XG4gICAgfVxuICAgIHJldHVybiBmYWxzZTtcbiAgfVxuXG4gIHByaXZhdGUgYWR2YW5jZSgpOiBUb2tlbiB7XG4gICAgaWYgKCF0aGlzLmVvZigpKSB7XG4gICAgICB0aGlzLmN1cnJlbnQrKztcbiAgICB9XG4gICAgcmV0dXJuIHRoaXMucHJldmlvdXMoKTtcbiAgfVxuXG4gIHByaXZhdGUgcGVlaygpOiBUb2tlbiB7XG4gICAgcmV0dXJuIHRoaXMudG9rZW5zW3RoaXMuY3VycmVudF07XG4gIH1cblxuICBwcml2YXRlIHByZXZpb3VzKCk6IFRva2VuIHtcbiAgICByZXR1cm4gdGhpcy50b2tlbnNbdGhpcy5jdXJyZW50IC0gMV07XG4gIH1cblxuICBwcml2YXRlIGNoZWNrKHR5cGU6IFRva2VuVHlwZSk6IGJvb2xlYW4ge1xuICAgIHJldHVybiB0aGlzLnBlZWsoKS50eXBlID09PSB0eXBlO1xuICB9XG5cbiAgcHJpdmF0ZSBlb2YoKTogYm9vbGVhbiB7XG4gICAgcmV0dXJuIHRoaXMuY2hlY2soVG9rZW5UeXBlLkVvZik7XG4gIH1cblxuICBwcml2YXRlIGNvbnN1bWUodHlwZTogVG9rZW5UeXBlLCBtZXNzYWdlOiBzdHJpbmcpOiBUb2tlbiB7XG4gICAgaWYgKHRoaXMuY2hlY2sodHlwZSkpIHtcbiAgICAgIHJldHVybiB0aGlzLmFkdmFuY2UoKTtcbiAgICB9XG5cbiAgICByZXR1cm4gdGhpcy5lcnJvcihcbiAgICAgIEtFcnJvckNvZGUuVU5FWFBFQ1RFRF9UT0tFTixcbiAgICAgIHRoaXMucGVlaygpLFxuICAgICAgeyBtZXNzYWdlOiBtZXNzYWdlLCB0b2tlbjogdGhpcy5wZWVrKCkubGV4ZW1lIH1cbiAgICApO1xuICB9XG5cbiAgcHJpdmF0ZSBlcnJvcihjb2RlOiBLRXJyb3JDb2RlVHlwZSwgdG9rZW46IFRva2VuLCBhcmdzOiBhbnkgPSB7fSk6IGFueSB7XG4gICAgdGhyb3cgbmV3IEthc3BlckVycm9yKGNvZGUsIGFyZ3MsIHsgbGluZTogdG9rZW4ubGluZSwgY29sOiB0b2tlbi5jb2wsIHNvdXJjZTogdGhpcy5zb3VyY2UgfSk7XG4gIH1cblxuICBwdWJsaWMgZm9yZWFjaCh0b2tlbnM6IFRva2VuW10sIHNvdXJjZSA9IFwiXCIpOiBFeHByLkV4cHIge1xuICAgIHRoaXMuc291cmNlID0gc291cmNlO1xuICAgIHRoaXMuY3VycmVudCA9IDA7XG4gICAgdGhpcy50b2tlbnMgPSB0b2tlbnM7XG5cbiAgICBjb25zdCBuYW1lID0gdGhpcy5jb25zdW1lKFRva2VuVHlwZS5JZGVudGlmaWVyLCBcIkV4cGVjdGVkIGFuIEBlYWNoIHZhcmlhYmxlXCIpO1xuICAgIGNvbnN0IGtleSA9IHRoaXMubWF0Y2goVG9rZW5UeXBlLldpdGgpXG4gICAgICA/IHRoaXMuY29uc3VtZShUb2tlblR5cGUuSWRlbnRpZmllciwgJ0V4cGVjdGVkIGEgbmFtZSBhZnRlciBcIndpdGhcIicpIDogbnVsbDtcbiAgICB0aGlzLmNvbnN1bWUoVG9rZW5UeXBlLk9mLCAnRXhwZWN0ZWQgXCJvZlwiIGluIEBlYWNoJyk7XG4gICAgY29uc3QgaXRlcmFibGUgPSB0aGlzLmV4cHJlc3Npb24oKTtcbiAgICB0aGlzLmNvbnN1bWUoVG9rZW5UeXBlLkVvZiwgXCJFeHBlY3RlZCBlbmQgb2YgQGVhY2hcIik7XG5cbiAgICByZXR1cm4gbmV3IEV4cHIuRWFjaChuYW1lLCBrZXksIGl0ZXJhYmxlLCBuYW1lLmxpbmUpO1xuICB9XG5cbiAgcHJpdmF0ZSBleHByZXNzaW9uKCk6IEV4cHIuRXhwciB7XG4gICAgY29uc3QgZXhwcmVzc2lvbiA9IHRoaXMuYXNzaWdubWVudCgpO1xuICAgIHdoaWxlICh0aGlzLm1hdGNoKFRva2VuVHlwZS5TZW1pY29sb24pKSB7IC8qIHNraXAgc2VwYXJhdG9ycyAqLyB9XG4gICAgcmV0dXJuIGV4cHJlc3Npb247XG4gIH1cblxuICBwcml2YXRlIGFzc2lnbm1lbnQoKTogRXhwci5FeHByIHtcbiAgICBjb25zdCBleHByOiBFeHByLkV4cHIgPSB0aGlzLnBpcGVsaW5lKCk7XG4gICAgaWYgKFxuICAgICAgdGhpcy5tYXRjaChcbiAgICAgICAgVG9rZW5UeXBlLkVxdWFsLFxuICAgICAgICBUb2tlblR5cGUuUGx1c0VxdWFsLFxuICAgICAgICBUb2tlblR5cGUuTWludXNFcXVhbCxcbiAgICAgICAgVG9rZW5UeXBlLlN0YXJFcXVhbCxcbiAgICAgICAgVG9rZW5UeXBlLlNsYXNoRXF1YWwsXG4gICAgICAgIFRva2VuVHlwZS5QZXJjZW50RXF1YWxcbiAgICAgIClcbiAgICApIHtcbiAgICAgIGNvbnN0IG9wZXJhdG9yID0gdGhpcy5wcmV2aW91cygpO1xuICAgICAgY29uc3QgcmlnaHQgPSB0aGlzLmFzc2lnbm1lbnQoKTtcbiAgICAgIC8vIEtlZXAgdGhlIG9yaWdpbmFsIHRhcmdldCBpbiB0aGUgY29tcG91bmQgb3BlcmF0aW9uLiBUaGUgaW50ZXJwcmV0ZXJcbiAgICAgIC8vIGNhbiB0aGVuIHJldXNlIGl0cyByZXNvbHZlZCByZWNlaXZlciBhbmQgaW5kZXggZm9yIHRoZSB3cml0ZS5cbiAgICAgIGNvbnN0IHZhbHVlID0gb3BlcmF0b3IudHlwZSA9PT0gVG9rZW5UeXBlLkVxdWFsXG4gICAgICAgID8gcmlnaHQgOiBuZXcgRXhwci5CaW5hcnkoZXhwciwgb3BlcmF0b3IsIHJpZ2h0LCBvcGVyYXRvci5saW5lKTtcbiAgICAgIGlmIChleHByIGluc3RhbmNlb2YgRXhwci5WYXJpYWJsZSkgcmV0dXJuIG5ldyBFeHByLkFzc2lnbihleHByLm5hbWUsIHZhbHVlLCBleHByLmxpbmUpO1xuICAgICAgaWYgKGV4cHIgaW5zdGFuY2VvZiBFeHByLkdldCkgcmV0dXJuIG5ldyBFeHByLlNldChleHByLmVudGl0eSwgZXhwci5rZXksIHZhbHVlLCBleHByLmxpbmUpO1xuICAgICAgdGhpcy5lcnJvcihLRXJyb3JDb2RlLklOVkFMSURfTFZBTFVFLCBvcGVyYXRvcik7XG4gICAgfVxuICAgIHJldHVybiBleHByO1xuICB9XG5cbiAgcHJpdmF0ZSBwaXBlbGluZSgpOiBFeHByLkV4cHIge1xuICAgIGxldCBleHByID0gdGhpcy50ZXJuYXJ5KCk7XG4gICAgd2hpbGUgKHRoaXMubWF0Y2goVG9rZW5UeXBlLlBpcGVsaW5lKSkge1xuICAgICAgY29uc3QgcmlnaHQgPSB0aGlzLnRlcm5hcnkoKTtcbiAgICAgIGV4cHIgPSBuZXcgRXhwci5QaXBlbGluZShleHByLCByaWdodCwgZXhwci5saW5lKTtcbiAgICB9XG4gICAgcmV0dXJuIGV4cHI7XG4gIH1cblxuICBwcml2YXRlIHRlcm5hcnkoKTogRXhwci5FeHByIHtcbiAgICBjb25zdCBleHByID0gdGhpcy5udWxsQ29hbGVzY2luZygpO1xuICAgIGlmICh0aGlzLm1hdGNoKFRva2VuVHlwZS5RdWVzdGlvbikpIHtcbiAgICAgIGNvbnN0IHRoZW5FeHByOiBFeHByLkV4cHIgPSB0aGlzLnRlcm5hcnkoKTtcbiAgICAgIHRoaXMuY29uc3VtZShUb2tlblR5cGUuQ29sb24sIGBFeHBlY3RlZCBcIjpcIiBhZnRlciB0ZXJuYXJ5ID8gZXhwcmVzc2lvbmApO1xuICAgICAgY29uc3QgZWxzZUV4cHI6IEV4cHIuRXhwciA9IHRoaXMudGVybmFyeSgpO1xuICAgICAgcmV0dXJuIG5ldyBFeHByLlRlcm5hcnkoZXhwciwgdGhlbkV4cHIsIGVsc2VFeHByLCBleHByLmxpbmUpO1xuICAgIH1cbiAgICByZXR1cm4gZXhwcjtcbiAgfVxuXG4gIHByaXZhdGUgbnVsbENvYWxlc2NpbmcoKTogRXhwci5FeHByIHtcbiAgICBjb25zdCBleHByID0gdGhpcy5iaW5hcnkoKTtcbiAgICBpZiAodGhpcy5tYXRjaChUb2tlblR5cGUuUXVlc3Rpb25RdWVzdGlvbikpIHtcbiAgICAgIGNvbnN0IHJpZ2h0RXhwcjogRXhwci5FeHByID0gdGhpcy5udWxsQ29hbGVzY2luZygpO1xuICAgICAgcmV0dXJuIG5ldyBFeHByLk51bGxDb2FsZXNjaW5nKGV4cHIsIHJpZ2h0RXhwciwgZXhwci5saW5lKTtcbiAgICB9XG4gICAgcmV0dXJuIGV4cHI7XG4gIH1cblxuICBwcml2YXRlIGJpbmFyeShtaW4gPSAxKTogRXhwci5FeHByIHtcbiAgICBsZXQgbGVmdCA9IHRoaXMudW5hcnkoKTtcbiAgICB3aGlsZSAodHJ1ZSkge1xuICAgICAgY29uc3QgcmFuayA9IHByZWNlZGVuY2VbdGhpcy5wZWVrKCkudHlwZV07XG4gICAgICBpZiAoIXJhbmsgfHwgcmFuayA8IG1pbikgcmV0dXJuIGxlZnQ7XG4gICAgICBjb25zdCBvcGVyYXRvciA9IHRoaXMuYWR2YW5jZSgpO1xuICAgICAgY29uc3QgcmlnaHQgPSB0aGlzLmJpbmFyeShyYW5rICsgMSk7XG4gICAgICBjb25zdCBOb2RlID0gb3BlcmF0b3IudHlwZSA9PT0gVG9rZW5UeXBlLkFuZCB8fCBvcGVyYXRvci50eXBlID09PSBUb2tlblR5cGUuT3JcbiAgICAgICAgPyBFeHByLkxvZ2ljYWwgOiBFeHByLkJpbmFyeTtcbiAgICAgIGxlZnQgPSBuZXcgTm9kZShsZWZ0LCBvcGVyYXRvciwgcmlnaHQsIG9wZXJhdG9yLmxpbmUpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgdW5hcnkoKTogRXhwci5FeHByIHtcbiAgICBpZiAodGhpcy5tYXRjaChUb2tlblR5cGUuVHlwZW9mKSkge1xuICAgICAgY29uc3Qgb3BlcmF0b3I6IFRva2VuID0gdGhpcy5wcmV2aW91cygpO1xuICAgICAgcmV0dXJuIG5ldyBFeHByLlR5cGVvZih0aGlzLnVuYXJ5KCksIG9wZXJhdG9yLmxpbmUpO1xuICAgIH1cbiAgICBpZiAoXG4gICAgICB0aGlzLm1hdGNoKFxuICAgICAgICBUb2tlblR5cGUuTWludXMsXG4gICAgICAgIFRva2VuVHlwZS5CYW5nLFxuICAgICAgICBUb2tlblR5cGUuVGlsZGUsXG4gICAgICAgIFRva2VuVHlwZS5Eb2xsYXIsXG4gICAgICAgIFRva2VuVHlwZS5QbHVzUGx1cyxcbiAgICAgICAgVG9rZW5UeXBlLk1pbnVzTWludXNcbiAgICAgIClcbiAgICApIHtcbiAgICAgIGNvbnN0IG9wZXJhdG9yOiBUb2tlbiA9IHRoaXMucHJldmlvdXMoKTtcbiAgICAgIGNvbnN0IHJpZ2h0OiBFeHByLkV4cHIgPSB0aGlzLnVuYXJ5KCk7XG4gICAgICByZXR1cm4gbmV3IEV4cHIuVW5hcnkob3BlcmF0b3IsIHJpZ2h0LCBvcGVyYXRvci5saW5lKTtcbiAgICB9XG4gICAgY29uc3QgZXhwciA9IHRoaXMuY2FsbCgpO1xuICAgIGlmICh0aGlzLm1hdGNoKFRva2VuVHlwZS5QbHVzUGx1cykpIHtcbiAgICAgIHJldHVybiBuZXcgRXhwci5Qb3N0Zml4KGV4cHIsIDEsIGV4cHIubGluZSk7XG4gICAgfVxuICAgIGlmICh0aGlzLm1hdGNoKFRva2VuVHlwZS5NaW51c01pbnVzKSkge1xuICAgICAgcmV0dXJuIG5ldyBFeHByLlBvc3RmaXgoZXhwciwgLTEsIGV4cHIubGluZSk7XG4gICAgfVxuICAgIHJldHVybiBleHByO1xuICB9XG5cbiAgcHJpdmF0ZSBjYWxsKCk6IEV4cHIuRXhwciB7XG4gICAgbGV0IGNvbnN0cnVjdCA9IHRoaXMubWF0Y2goVG9rZW5UeXBlLk5ldykgPyB0aGlzLnByZXZpb3VzKCkgOiBudWxsO1xuICAgIGxldCBleHByID0gdGhpcy5wcmltYXJ5KCk7XG4gICAgd2hpbGUgKHRydWUpIHtcbiAgICAgIGNvbnN0IG9wdGlvbmFsID0gdGhpcy5tYXRjaChUb2tlblR5cGUuUXVlc3Rpb25Eb3QpID8gdGhpcy5wcmV2aW91cygpIDogbnVsbDtcbiAgICAgIGlmICh0aGlzLm1hdGNoKFRva2VuVHlwZS5MZWZ0UGFyZW4pKSB7XG4gICAgICAgIC8vIE9ubHkgdGhlIGZpcnN0IGFyZ3VtZW50IGxpc3QgYmVsb25ncyB0byB0aGUgY29uc3RydWN0b3IuXG4gICAgICAgIGV4cHIgPSB0aGlzLmZpbmlzaENhbGwoZXhwciwgISFvcHRpb25hbCwgY29uc3RydWN0KTtcbiAgICAgICAgY29uc3RydWN0ID0gbnVsbDtcbiAgICAgIH0gZWxzZSBpZiAodGhpcy5tYXRjaChUb2tlblR5cGUuTGVmdEJyYWNrZXQpKSB7XG4gICAgICAgIGV4cHIgPSB0aGlzLmJyYWNrZXRHZXQoZXhwciwgb3B0aW9uYWwgPz8gdGhpcy5wcmV2aW91cygpKTtcbiAgICAgIH0gZWxzZSBpZiAob3B0aW9uYWwgfHwgdGhpcy5tYXRjaChUb2tlblR5cGUuRG90KSkge1xuICAgICAgICBleHByID0gdGhpcy5kb3RHZXQoZXhwciwgdGhpcy5wcmV2aW91cygpKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIHJldHVybiBjb25zdHJ1Y3QgPyBuZXcgRXhwci5OZXcoZXhwciwgW10sIGNvbnN0cnVjdC5saW5lKSA6IGV4cHI7XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgLy8gUHJvYmUgYSBwYXJlbnRoZXNpemVkIHBhcmFtZXRlciBsaXN0IHdpdGhvdXQgY29uc3VtaW5nIGEgZ3JvdXBpbmcuXG4gIHByaXZhdGUgYXJyb3dQYXJhbXMoKTogVG9rZW5bXSB8IHVuZGVmaW5lZCB7XG4gICAgbGV0IGkgPSB0aGlzLmN1cnJlbnQ7XG4gICAgY29uc3QgcGFyYW1zOiBUb2tlbltdID0gW107XG4gICAgaWYgKHRoaXMudG9rZW5zW2ldLnR5cGUgIT09IFRva2VuVHlwZS5SaWdodFBhcmVuKSB7XG4gICAgICB3aGlsZSAodHJ1ZSkge1xuICAgICAgICBpZiAodGhpcy50b2tlbnNbaV0udHlwZSAhPT0gVG9rZW5UeXBlLklkZW50aWZpZXIpIHJldHVybjtcbiAgICAgICAgcGFyYW1zLnB1c2godGhpcy50b2tlbnNbaSsrXSk7XG4gICAgICAgIGlmICh0aGlzLnRva2Vuc1tpXS50eXBlICE9PSBUb2tlblR5cGUuQ29tbWEpIGJyZWFrO1xuICAgICAgICBpKys7XG4gICAgICB9XG4gICAgfVxuICAgIGlmICh0aGlzLnRva2Vuc1tpXS50eXBlICE9PSBUb2tlblR5cGUuUmlnaHRQYXJlbiB8fCB0aGlzLnRva2Vuc1tpICsgMV0udHlwZSAhPT0gVG9rZW5UeXBlLkFycm93KSByZXR1cm47XG4gICAgdGhpcy5jdXJyZW50ID0gaSArIDI7XG4gICAgcmV0dXJuIHBhcmFtcztcbiAgfVxuXG4gIC8vIENhbGxzLCBsaXN0cyBhbmQgZGljdGlvbmFyaWVzIHNoYXJlIHNlcGFyYXRvciBhbmQgc3ByZWFkIHN5bnRheC5cbiAgcHJpdmF0ZSBlbnRyaWVzKGNsb3NlOiBUb2tlblR5cGUsIG1lc3NhZ2U6IHN0cmluZyk6IEV4cHIuRXhwcltdIHtcbiAgICBjb25zdCB2YWx1ZXM6IEV4cHIuRXhwcltdID0gW107XG4gICAgaWYgKCF0aGlzLmNoZWNrKGNsb3NlKSkge1xuICAgICAgZG8ge1xuICAgICAgICBpZiAodGhpcy5tYXRjaChUb2tlblR5cGUuRG90RG90RG90KSkge1xuICAgICAgICAgIHZhbHVlcy5wdXNoKG5ldyBFeHByLlNwcmVhZCh0aGlzLmV4cHJlc3Npb24oKSwgdGhpcy5wcmV2aW91cygpLmxpbmUpKTtcbiAgICAgICAgfSBlbHNlIGlmIChjbG9zZSA9PT0gVG9rZW5UeXBlLlJpZ2h0QnJhY2UpIHtcbiAgICAgICAgICBjb25zdCBrZXkgPSB0aGlzLnByb3BlcnR5S2V5KCk7XG4gICAgICAgICAgY29uc3QgdmFsdWUgPSB0aGlzLm1hdGNoKFRva2VuVHlwZS5Db2xvbikgPyB0aGlzLmV4cHJlc3Npb24oKSA6IG5ldyBFeHByLlZhcmlhYmxlKGtleSwga2V5LmxpbmUpO1xuICAgICAgICAgIHZhbHVlcy5wdXNoKG5ldyBFeHByLlNldChudWxsLCBuZXcgRXhwci5LZXkoa2V5LCBrZXkubGluZSksIHZhbHVlLCBrZXkubGluZSkpO1xuICAgICAgICB9IGVsc2UgdmFsdWVzLnB1c2godGhpcy5leHByZXNzaW9uKCkpO1xuICAgICAgfSB3aGlsZSAodGhpcy5tYXRjaChUb2tlblR5cGUuQ29tbWEpKTtcbiAgICB9XG4gICAgdGhpcy5jb25zdW1lKGNsb3NlLCBtZXNzYWdlKTtcbiAgICByZXR1cm4gdmFsdWVzO1xuICB9XG5cbiAgcHJpdmF0ZSBmaW5pc2hDYWxsKGNhbGxlZTogRXhwci5FeHByLCBvcHRpb25hbDogYm9vbGVhbiwgY29uc3RydWN0OiBUb2tlbiB8IG51bGwpOiBFeHByLkV4cHIge1xuICAgIGNvbnN0IGFyZ3MgPSB0aGlzLmVudHJpZXMoVG9rZW5UeXBlLlJpZ2h0UGFyZW4sICdFeHBlY3RlZCBcIilcIiBhZnRlciBhcmd1bWVudHMnKTtcbiAgICBpZiAoY29uc3RydWN0KSByZXR1cm4gbmV3IEV4cHIuTmV3KGNhbGxlZSwgYXJncywgY29uc3RydWN0LmxpbmUpO1xuICAgIGNvbnN0IGNsb3NlID0gdGhpcy5wcmV2aW91cygpO1xuICAgIHJldHVybiBuZXcgRXhwci5DYWxsKGNhbGxlZSwgY2xvc2UsIGFyZ3MsIGNsb3NlLmxpbmUsIG9wdGlvbmFsKTtcbiAgfVxuXG4gIHByaXZhdGUgcHJvcGVydHlOYW1lKCkge1xuICAgIGNvbnN0IHRva2VuID0gdGhpcy5wZWVrKCk7XG4gICAgLy8gVGhlIHN5bWJvbGljICYmIGFuZCB8fCB0b2tlbnMgc2hhcmUgSURzIHdpdGgga2V5d29yZCBhbGlhc2VzLlxuICAgIHJldHVybiB0b2tlbi50eXBlID09PSBUb2tlblR5cGUuSWRlbnRpZmllciB8fCAodG9rZW4udHlwZSA+PSBUb2tlblR5cGUuQW5kICYmIHRva2VuLmxpdGVyYWwgIT0gbnVsbCk7XG4gIH1cblxuICBwcml2YXRlIGRvdEdldChleHByOiBFeHByLkV4cHIsIG9wZXJhdG9yOiBUb2tlbik6IEV4cHIuRXhwciB7XG4gICAgY29uc3QgbmFtZSA9IHRoaXMucHJvcGVydHlOYW1lKCkgPyB0aGlzLmFkdmFuY2UoKVxuICAgICAgOiB0aGlzLmNvbnN1bWUoVG9rZW5UeXBlLklkZW50aWZpZXIsIFwiRXhwZWN0IHByb3BlcnR5IG5hbWUgYWZ0ZXIgJy4nXCIpO1xuICAgIGNvbnN0IGtleTogRXhwci5LZXkgPSBuZXcgRXhwci5LZXkobmFtZSwgbmFtZS5saW5lKTtcbiAgICByZXR1cm4gbmV3IEV4cHIuR2V0KGV4cHIsIGtleSwgb3BlcmF0b3IudHlwZSwgbmFtZS5saW5lKTtcbiAgfVxuXG4gIHByaXZhdGUgYnJhY2tldEdldChleHByOiBFeHByLkV4cHIsIG9wZXJhdG9yOiBUb2tlbik6IEV4cHIuRXhwciB7XG4gICAgY29uc3Qga2V5ID0gdGhpcy5leHByZXNzaW9uKCk7XG4gICAgdGhpcy5jb25zdW1lKFRva2VuVHlwZS5SaWdodEJyYWNrZXQsICdFeHBlY3RlZCBcIl1cIiBhZnRlciBhbiBpbmRleCcpO1xuICAgIHJldHVybiBuZXcgRXhwci5HZXQoZXhwciwga2V5LCBvcGVyYXRvci50eXBlLCBvcGVyYXRvci5saW5lKTtcbiAgfVxuXG4gIHByaXZhdGUgcHJpbWFyeSgpOiBFeHByLkV4cHIge1xuICAgIGNvbnN0IHRva2VuID0gdGhpcy5wZWVrKCk7XG4gICAgY29uc3QgbGluZSA9IHRva2VuLmxpbmU7XG4gICAgdGhpcy5hZHZhbmNlKCk7XG4gICAgc3dpdGNoICh0b2tlbi50eXBlKSB7XG4gICAgICBjYXNlIFRva2VuVHlwZS5GYWxzZTogcmV0dXJuIG5ldyBFeHByLkxpdGVyYWwoZmFsc2UsIGxpbmUpO1xuICAgICAgY2FzZSBUb2tlblR5cGUuVHJ1ZTogcmV0dXJuIG5ldyBFeHByLkxpdGVyYWwodHJ1ZSwgbGluZSk7XG4gICAgICBjYXNlIFRva2VuVHlwZS5OdWxsOiByZXR1cm4gbmV3IEV4cHIuTGl0ZXJhbChudWxsLCBsaW5lKTtcbiAgICAgIGNhc2UgVG9rZW5UeXBlLlVuZGVmaW5lZDogcmV0dXJuIG5ldyBFeHByLkxpdGVyYWwodW5kZWZpbmVkLCBsaW5lKTtcbiAgICAgIGNhc2UgVG9rZW5UeXBlLk51bWJlcjpcbiAgICAgIGNhc2UgVG9rZW5UeXBlLlN0cmluZzogcmV0dXJuIG5ldyBFeHByLkxpdGVyYWwodG9rZW4ubGl0ZXJhbCwgbGluZSk7XG4gICAgICBjYXNlIFRva2VuVHlwZS5UZW1wbGF0ZTogcmV0dXJuIG5ldyBFeHByLlRlbXBsYXRlKHRva2VuLmxpdGVyYWwsIGxpbmUpO1xuICAgICAgY2FzZSBUb2tlblR5cGUuSWRlbnRpZmllcjpcbiAgICAgICAgaWYgKHRoaXMubWF0Y2goVG9rZW5UeXBlLkFycm93KSkgcmV0dXJuIG5ldyBFeHByLkFycm93RnVuY3Rpb24oW3Rva2VuXSwgdGhpcy5leHByZXNzaW9uKCksIGxpbmUpO1xuICAgICAgICByZXR1cm4gbmV3IEV4cHIuVmFyaWFibGUodG9rZW4sIGxpbmUpO1xuICAgICAgY2FzZSBUb2tlblR5cGUuTGVmdFBhcmVuOiB7XG4gICAgICAgIGNvbnN0IHBhcmFtcyA9IHRoaXMuYXJyb3dQYXJhbXMoKTtcbiAgICAgICAgaWYgKHBhcmFtcykgcmV0dXJuIG5ldyBFeHByLkFycm93RnVuY3Rpb24ocGFyYW1zLCB0aGlzLmV4cHJlc3Npb24oKSwgdGhpcy5wcmV2aW91cygpLmxpbmUpO1xuICAgICAgICBjb25zdCBleHByID0gdGhpcy5leHByZXNzaW9uKCk7XG4gICAgICAgIHRoaXMuY29uc3VtZShUb2tlblR5cGUuUmlnaHRQYXJlbiwgJ0V4cGVjdGVkIFwiKVwiIGFmdGVyIGV4cHJlc3Npb24nKTtcbiAgICAgICAgcmV0dXJuIG5ldyBFeHByLkdyb3VwaW5nKGV4cHIsIGV4cHIubGluZSk7XG4gICAgICB9XG4gICAgICBjYXNlIFRva2VuVHlwZS5MZWZ0QnJhY2U6IHJldHVybiB0aGlzLmRpY3Rpb25hcnkoKTtcbiAgICAgIGNhc2UgVG9rZW5UeXBlLkxlZnRCcmFja2V0OiB7XG4gICAgICAgIGNvbnN0IHZhbHVlcyA9IHRoaXMuZW50cmllcyhUb2tlblR5cGUuUmlnaHRCcmFja2V0LCAnRXhwZWN0ZWQgXCJdXCIgYWZ0ZXIgYXJyYXknKTtcbiAgICAgICAgcmV0dXJuIG5ldyBFeHByLkxpc3QodmFsdWVzLCB2YWx1ZXMubGVuZ3RoID8gbGluZSA6IHRoaXMucHJldmlvdXMoKS5saW5lKTtcbiAgICAgIH1cbiAgICAgIGNhc2UgVG9rZW5UeXBlLlZvaWQ6IHJldHVybiBuZXcgRXhwci5Wb2lkKHRoaXMuZXhwcmVzc2lvbigpLCB0aGlzLnByZXZpb3VzKCkubGluZSk7XG4gICAgICBjYXNlIFRva2VuVHlwZS5EZWJ1ZzogcmV0dXJuIG5ldyBFeHByLkRlYnVnKHRoaXMuZXhwcmVzc2lvbigpLCB0aGlzLnByZXZpb3VzKCkubGluZSk7XG4gICAgICBkZWZhdWx0OiByZXR1cm4gdGhpcy5lcnJvcihLRXJyb3JDb2RlLkVYUEVDVEVEX0VYUFJFU1NJT04sIHRva2VuLCB7IHRva2VuOiB0b2tlbi5sZXhlbWUgfSk7XG4gICAgfVxuICB9XG5cbiAgcHVibGljIGRpY3Rpb25hcnkoKTogRXhwci5FeHByIHtcbiAgICBjb25zdCBsaW5lID0gdGhpcy5wcmV2aW91cygpLmxpbmU7XG4gICAgY29uc3QgcHJvcGVydGllcyA9IHRoaXMuZW50cmllcyhUb2tlblR5cGUuUmlnaHRCcmFjZSwgJ0V4cGVjdGVkIFwifVwiIGFmdGVyIG9iamVjdCcpO1xuICAgIHJldHVybiBuZXcgRXhwci5EaWN0aW9uYXJ5KHByb3BlcnRpZXMsIHByb3BlcnRpZXMubGVuZ3RoID8gbGluZSA6IHRoaXMucHJldmlvdXMoKS5saW5lKTtcbiAgfVxuXG4gIHByaXZhdGUgcHJvcGVydHlLZXkoKTogVG9rZW4ge1xuICAgIGNvbnN0IGtleSA9IHRoaXMucGVlaygpO1xuICAgIGNvbnN0IG5hbWVkID0gdGhpcy5wcm9wZXJ0eU5hbWUoKSAmJiB0aGlzLnRva2Vuc1t0aGlzLmN1cnJlbnQgKyAxXS50eXBlID09PSBUb2tlblR5cGUuQ29sb247XG4gICAgaWYgKCFuYW1lZCAmJiBrZXkudHlwZSAhPT0gVG9rZW5UeXBlLklkZW50aWZpZXIgJiYga2V5LnR5cGUgIT09IFRva2VuVHlwZS5TdHJpbmcgJiYga2V5LnR5cGUgIT09IFRva2VuVHlwZS5OdW1iZXIpIHtcbiAgICAgIHRoaXMuZXJyb3IoS0Vycm9yQ29kZS5JTlZBTElEX0RJQ1RJT05BUllfS0VZLCBrZXksIHsgdG9rZW46IGtleS5sZXhlbWUgfSk7XG4gICAgfVxuICAgIHJldHVybiB0aGlzLmFkdmFuY2UoKTtcbiAgfVxufVxuIiwiZXhwb3J0IGZ1bmN0aW9uIGlzRGlnaXQoY2hhcjogc3RyaW5nKTogYm9vbGVhbiB7XG4gIHJldHVybiBjaGFyID49IFwiMFwiICYmIGNoYXIgPD0gXCI5XCI7XG59XG5cbmV4cG9ydCBmdW5jdGlvbiBpc0FscGhhKGNoYXI6IHN0cmluZyk6IGJvb2xlYW4ge1xuICByZXR1cm4gKFxuICAgIChjaGFyID49IFwiYVwiICYmIGNoYXIgPD0gXCJ6XCIpIHx8IChjaGFyID49IFwiQVwiICYmIGNoYXIgPD0gXCJaXCIpIHx8IGNoYXIgPT09IFwiJFwiIHx8IGNoYXIgPT09IFwiX1wiXG4gICk7XG59XG5cbmV4cG9ydCBmdW5jdGlvbiBpc0FscGhhTnVtZXJpYyhjaGFyOiBzdHJpbmcpOiBib29sZWFuIHtcbiAgcmV0dXJuIGlzQWxwaGEoY2hhcikgfHwgaXNEaWdpdChjaGFyKTtcbn1cbiIsImltcG9ydCAqIGFzIFV0aWxzIGZyb20gXCIuL3V0aWxzXCI7XG5pbXBvcnQgeyBUb2tlbiwgVG9rZW5UeXBlIH0gZnJvbSBcIi4vdHlwZXMvdG9rZW5cIjtcbmltcG9ydCB7IEthc3BlckVycm9yLCBLRXJyb3JDb2RlLCBLRXJyb3JDb2RlVHlwZSB9IGZyb20gXCIuL3R5cGVzL2Vycm9yXCI7XG5cbmZ1bmN0aW9uIGtleXdvcmRUYWJsZSgpIHtcbiAgY29uc3Qgd29yZHM6IFJlY29yZDxzdHJpbmcsIFRva2VuVHlwZT4gPSBPYmplY3QuY3JlYXRlKG51bGwpO1xuICBmb3IgKGxldCBpID0gVG9rZW5UeXBlLkFuZDsgVG9rZW5UeXBlW2ldOyBpKyspIHdvcmRzW1Rva2VuVHlwZVtpXS50b0xvd2VyQ2FzZSgpXSA9IGk7XG4gIHJldHVybiB3b3Jkcztcbn1cbmNvbnN0IGtleXdvcmRzID0gLyogQF9fUFVSRV9fICovIGtleXdvcmRUYWJsZSgpO1xuXG5leHBvcnQgY2xhc3MgU2Nhbm5lciB7XG4gIC8qKiBzY3JpcHRzIHNvdXJjZSBjb2RlICovXG4gIHB1YmxpYyBzb3VyY2U6IHN0cmluZztcbiAgLyoqIGNvbnRhaW5zIHRoZSBzb3VyY2UgY29kZSByZXByZXNlbnRlZCBhcyBsaXN0IG9mIHRva2VucyAqL1xuICBwdWJsaWMgdG9rZW5zOiBUb2tlbltdO1xuICAvKiogcG9pbnRzIHRvIHRoZSBjdXJyZW50IGNoYXJhY3RlciBiZWluZyB0b2tlbml6ZWQgKi9cbiAgcHJpdmF0ZSBjdXJyZW50OiBudW1iZXI7XG4gIC8qKiBwb2ludHMgdG8gdGhlIHN0YXJ0IG9mIHRoZSB0b2tlbiAgKi9cbiAgcHJpdmF0ZSBzdGFydDogbnVtYmVyO1xuICAvKiogY3VycmVudCBsaW5lIG9mIHNvdXJjZSBjb2RlIGJlaW5nIHRva2VuaXplZCAqL1xuICBwcml2YXRlIGxpbmU6IG51bWJlcjtcbiAgLyoqIGN1cnJlbnQgY29sdW1uIG9mIHRoZSBjaGFyYWN0ZXIgYmVpbmcgdG9rZW5pemVkICovXG4gIHByaXZhdGUgY29sOiBudW1iZXI7XG5cbiAgcHVibGljIHNjYW4oc291cmNlOiBzdHJpbmcpOiBUb2tlbltdIHtcbiAgICB0aGlzLnNvdXJjZSA9IHNvdXJjZTtcbiAgICB0aGlzLnRva2VucyA9IFtdO1xuICAgIHRoaXMuY3VycmVudCA9IDA7XG4gICAgdGhpcy5zdGFydCA9IDA7XG4gICAgdGhpcy5saW5lID0gMTtcbiAgICB0aGlzLmNvbCA9IDE7XG5cbiAgICB3aGlsZSAoIXRoaXMuZW9mKCkpIHtcbiAgICAgIHRoaXMuc3RhcnQgPSB0aGlzLmN1cnJlbnQ7XG4gICAgICB0aGlzLmdldFRva2VuKCk7XG4gICAgfVxuICAgIHRoaXMudG9rZW5zLnB1c2gobmV3IFRva2VuKFRva2VuVHlwZS5Fb2YsIFwiXCIsIG51bGwsIHRoaXMubGluZSwgMCkpO1xuICAgIHJldHVybiB0aGlzLnRva2VucztcbiAgfVxuXG4gIHByaXZhdGUgZW9mKCk6IGJvb2xlYW4ge1xuICAgIHJldHVybiB0aGlzLmN1cnJlbnQgPj0gdGhpcy5zb3VyY2UubGVuZ3RoO1xuICB9XG5cbiAgcHJpdmF0ZSBhZHZhbmNlKCk6IHN0cmluZyB7XG4gICAgY29uc3QgY2hhciA9IHRoaXMuc291cmNlW3RoaXMuY3VycmVudCsrXTtcbiAgICBpZiAoY2hhciA9PT0gXCJcXG5cIikge1xuICAgICAgdGhpcy5saW5lKys7XG4gICAgICB0aGlzLmNvbCA9IDE7XG4gICAgfSBlbHNlIHRoaXMuY29sKys7XG4gICAgcmV0dXJuIGNoYXI7XG4gIH1cblxuICBwcml2YXRlIGFkZFRva2VuKHRva2VuVHlwZTogVG9rZW5UeXBlLCBsaXRlcmFsOiBhbnkpOiB2b2lkIHtcbiAgICBjb25zdCB0ZXh0ID0gdGhpcy5zb3VyY2Uuc3Vic3RyaW5nKHRoaXMuc3RhcnQsIHRoaXMuY3VycmVudCk7XG4gICAgdGhpcy50b2tlbnMucHVzaChuZXcgVG9rZW4odG9rZW5UeXBlLCB0ZXh0LCBsaXRlcmFsLCB0aGlzLmxpbmUsIHRoaXMuY29sKSk7XG4gIH1cblxuICBwcml2YXRlIG1hdGNoKGV4cGVjdGVkOiBzdHJpbmcpOiBib29sZWFuIHtcbiAgICBpZiAodGhpcy5zb3VyY2VbdGhpcy5jdXJyZW50XSAhPT0gZXhwZWN0ZWQpIHJldHVybiBmYWxzZTtcbiAgICB0aGlzLmFkdmFuY2UoKTtcbiAgICByZXR1cm4gdHJ1ZTtcbiAgfVxuXG4gIHByaXZhdGUgcGVlayhvZmZzZXQgPSAwKTogc3RyaW5nIHtcbiAgICByZXR1cm4gdGhpcy5zb3VyY2UuY2hhckF0KHRoaXMuY3VycmVudCArIG9mZnNldCk7XG4gIH1cblxuICBwcml2YXRlIGNvbW1lbnQoKTogdm9pZCB7XG4gICAgd2hpbGUgKHRoaXMucGVlaygpICE9PSBcIlxcblwiICYmICF0aGlzLmVvZigpKSB7XG4gICAgICB0aGlzLmFkdmFuY2UoKTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIG11bHRpbGluZUNvbW1lbnQoKTogdm9pZCB7XG4gICAgd2hpbGUgKCF0aGlzLmVvZigpICYmICEodGhpcy5wZWVrKCkgPT09IFwiKlwiICYmIHRoaXMucGVlaygxKSA9PT0gXCIvXCIpKSB7XG4gICAgICB0aGlzLmFkdmFuY2UoKTtcbiAgICB9XG4gICAgaWYgKHRoaXMuZW9mKCkpIHRoaXMuZXJyb3IoS0Vycm9yQ29kZS5VTlRFUk1JTkFURURfQ09NTUVOVCk7XG4gICAgdGhpcy5hZHZhbmNlKCk7XG4gICAgdGhpcy5hZHZhbmNlKCk7XG4gIH1cblxuICBwcml2YXRlIHN0cmluZyhxdW90ZTogc3RyaW5nKTogdm9pZCB7XG4gICAgd2hpbGUgKHRoaXMucGVlaygpICE9PSBxdW90ZSAmJiAhdGhpcy5lb2YoKSkge1xuICAgICAgdGhpcy5hZHZhbmNlKCk7XG4gICAgfVxuXG4gICAgaWYgKHRoaXMuZW9mKCkpIHRoaXMuZXJyb3IoS0Vycm9yQ29kZS5VTlRFUk1JTkFURURfU1RSSU5HLCB7IHF1b3RlOiBxdW90ZSB9KTtcbiAgICB0aGlzLmFkdmFuY2UoKTtcbiAgICBjb25zdCB2YWx1ZSA9IHRoaXMuc291cmNlLnN1YnN0cmluZyh0aGlzLnN0YXJ0ICsgMSwgdGhpcy5jdXJyZW50IC0gMSk7XG4gICAgdGhpcy5hZGRUb2tlbihxdW90ZSAhPT0gXCJgXCIgPyBUb2tlblR5cGUuU3RyaW5nIDogVG9rZW5UeXBlLlRlbXBsYXRlLCB2YWx1ZSk7XG4gIH1cblxuICBwcml2YXRlIG51bWJlcigpOiB2b2lkIHtcbiAgICB3aGlsZSAoVXRpbHMuaXNEaWdpdCh0aGlzLnBlZWsoKSkpIHRoaXMuYWR2YW5jZSgpO1xuICAgIGlmICh0aGlzLnBlZWsoKSA9PT0gXCIuXCIgJiYgVXRpbHMuaXNEaWdpdCh0aGlzLnBlZWsoMSkpKSB7XG4gICAgICB0aGlzLmFkdmFuY2UoKTtcbiAgICAgIHdoaWxlIChVdGlscy5pc0RpZ2l0KHRoaXMucGVlaygpKSkgdGhpcy5hZHZhbmNlKCk7XG4gICAgfVxuICAgIGlmICh0aGlzLnBlZWsoKSA9PT0gXCJlXCIgfHwgdGhpcy5wZWVrKCkgPT09IFwiRVwiKSB7XG4gICAgICB0aGlzLmFkdmFuY2UoKTtcbiAgICAgIGlmICh0aGlzLnBlZWsoKSA9PT0gXCItXCIgfHwgdGhpcy5wZWVrKCkgPT09IFwiK1wiKSB0aGlzLmFkdmFuY2UoKTtcbiAgICAgIHdoaWxlIChVdGlscy5pc0RpZ2l0KHRoaXMucGVlaygpKSkgdGhpcy5hZHZhbmNlKCk7XG4gICAgfVxuXG4gICAgY29uc3QgdmFsdWUgPSB0aGlzLnNvdXJjZS5zdWJzdHJpbmcodGhpcy5zdGFydCwgdGhpcy5jdXJyZW50KTtcbiAgICB0aGlzLmFkZFRva2VuKFRva2VuVHlwZS5OdW1iZXIsIE51bWJlcih2YWx1ZSkpO1xuICB9XG5cbiAgcHJpdmF0ZSBpZGVudGlmaWVyKCk6IHZvaWQge1xuICAgIHdoaWxlIChVdGlscy5pc0FscGhhTnVtZXJpYyh0aGlzLnBlZWsoKSkpIHtcbiAgICAgIHRoaXMuYWR2YW5jZSgpO1xuICAgIH1cblxuICAgIGNvbnN0IHZhbHVlID0gdGhpcy5zb3VyY2Uuc3Vic3RyaW5nKHRoaXMuc3RhcnQsIHRoaXMuY3VycmVudCk7XG4gICAgdGhpcy5hZGRUb2tlbihrZXl3b3Jkc1t2YWx1ZS50b0xvd2VyQ2FzZSgpXSA/PyBUb2tlblR5cGUuSWRlbnRpZmllciwgdmFsdWUpO1xuICB9XG5cbiAgcHJpdmF0ZSBnZXRUb2tlbigpOiB2b2lkIHtcbiAgICBjb25zdCBjaGFyID0gdGhpcy5hZHZhbmNlKCk7XG4gICAgaWYgKGNoYXIgPT09IFwiIFwiIHx8IGNoYXIgPT09IFwiXFxuXCIgfHwgY2hhciA9PT0gXCJcXHRcIiB8fCBjaGFyID09PSBcIlxcclwiKSByZXR1cm47XG4gICAgaWYgKFV0aWxzLmlzQWxwaGEoY2hhcikpIHJldHVybiB0aGlzLmlkZW50aWZpZXIoKTtcbiAgICBpZiAoVXRpbHMuaXNEaWdpdChjaGFyKSkgcmV0dXJuIHRoaXMubnVtYmVyKCk7XG4gICAgaWYgKGNoYXIgPT09IFwiJ1wiIHx8IGNoYXIgPT09ICdcIicgfHwgY2hhciA9PT0gXCJgXCIpIHJldHVybiB0aGlzLnN0cmluZyhjaGFyKTtcbiAgICBpZiAoY2hhciA9PT0gXCIvXCIpIHtcbiAgICAgIGlmICh0aGlzLm1hdGNoKFwiL1wiKSkgcmV0dXJuIHRoaXMuY29tbWVudCgpO1xuICAgICAgaWYgKHRoaXMubWF0Y2goXCIqXCIpKSByZXR1cm4gdGhpcy5tdWx0aWxpbmVDb21tZW50KCk7XG4gICAgfVxuICAgIHRoaXMuYWRkVG9rZW4odGhpcy5vcGVyYXRvcihjaGFyKSwgbnVsbCk7XG4gIH1cblxuICBwcml2YXRlIG9wZXJhdG9yKGNoYXI6IHN0cmluZyk6IFRva2VuVHlwZSB7XG4gICAgc3dpdGNoIChjaGFyKSB7XG4gICAgICBjYXNlIFwiKFwiOiByZXR1cm4gVG9rZW5UeXBlLkxlZnRQYXJlbjtcbiAgICAgIGNhc2UgXCIpXCI6IHJldHVybiBUb2tlblR5cGUuUmlnaHRQYXJlbjtcbiAgICAgIGNhc2UgXCJbXCI6IHJldHVybiBUb2tlblR5cGUuTGVmdEJyYWNrZXQ7XG4gICAgICBjYXNlIFwiXVwiOiByZXR1cm4gVG9rZW5UeXBlLlJpZ2h0QnJhY2tldDtcbiAgICAgIGNhc2UgXCJ7XCI6IHJldHVybiBUb2tlblR5cGUuTGVmdEJyYWNlO1xuICAgICAgY2FzZSBcIn1cIjogcmV0dXJuIFRva2VuVHlwZS5SaWdodEJyYWNlO1xuICAgICAgY2FzZSBcIixcIjogcmV0dXJuIFRva2VuVHlwZS5Db21tYTtcbiAgICAgIGNhc2UgXCI7XCI6IHJldHVybiBUb2tlblR5cGUuU2VtaWNvbG9uO1xuICAgICAgY2FzZSBcIn5cIjogcmV0dXJuIFRva2VuVHlwZS5UaWxkZTtcbiAgICAgIGNhc2UgXCJeXCI6IHJldHVybiBUb2tlblR5cGUuQ2FyZXQ7XG4gICAgICBjYXNlIFwiI1wiOiByZXR1cm4gVG9rZW5UeXBlLkhhc2g7XG4gICAgICBjYXNlIFwiOlwiOiByZXR1cm4gdGhpcy5tYXRjaChcIj1cIikgPyBUb2tlblR5cGUuQXJyb3cgOiBUb2tlblR5cGUuQ29sb247XG4gICAgICBjYXNlIFwiKlwiOiByZXR1cm4gdGhpcy5tYXRjaChcIj1cIikgPyBUb2tlblR5cGUuU3RhckVxdWFsIDogVG9rZW5UeXBlLlN0YXI7XG4gICAgICBjYXNlIFwiJVwiOiByZXR1cm4gdGhpcy5tYXRjaChcIj1cIikgPyBUb2tlblR5cGUuUGVyY2VudEVxdWFsIDogVG9rZW5UeXBlLlBlcmNlbnQ7XG4gICAgICBjYXNlIFwiL1wiOiByZXR1cm4gdGhpcy5tYXRjaChcIj1cIikgPyBUb2tlblR5cGUuU2xhc2hFcXVhbCA6IFRva2VuVHlwZS5TbGFzaDtcbiAgICAgIGNhc2UgXCImXCI6IHJldHVybiB0aGlzLm1hdGNoKFwiJlwiKSA/IFRva2VuVHlwZS5BbmQgOiBUb2tlblR5cGUuQW1wZXJzYW5kO1xuICAgICAgY2FzZSBcInxcIjpcbiAgICAgICAgaWYgKHRoaXMubWF0Y2goXCJ8XCIpKSByZXR1cm4gVG9rZW5UeXBlLk9yO1xuICAgICAgICByZXR1cm4gdGhpcy5tYXRjaChcIj5cIikgPyBUb2tlblR5cGUuUGlwZWxpbmUgOiBUb2tlblR5cGUuUGlwZTtcbiAgICAgIGNhc2UgXCI+XCI6XG4gICAgICAgIGlmICh0aGlzLm1hdGNoKFwiPlwiKSkgcmV0dXJuIFRva2VuVHlwZS5SaWdodFNoaWZ0O1xuICAgICAgICByZXR1cm4gdGhpcy5tYXRjaChcIj1cIikgPyBUb2tlblR5cGUuR3JlYXRlckVxdWFsIDogVG9rZW5UeXBlLkdyZWF0ZXI7XG4gICAgICBjYXNlIFwiIVwiOlxuICAgICAgICBpZiAoIXRoaXMubWF0Y2goXCI9XCIpKSByZXR1cm4gVG9rZW5UeXBlLkJhbmc7XG4gICAgICAgIHJldHVybiB0aGlzLm1hdGNoKFwiPVwiKSA/IFRva2VuVHlwZS5CYW5nRXF1YWxFcXVhbCA6IFRva2VuVHlwZS5CYW5nRXF1YWw7XG4gICAgICBjYXNlIFwiP1wiOlxuICAgICAgICBpZiAodGhpcy5tYXRjaChcIj9cIikpIHJldHVybiBUb2tlblR5cGUuUXVlc3Rpb25RdWVzdGlvbjtcbiAgICAgICAgcmV0dXJuIHRoaXMubWF0Y2goXCIuXCIpID8gVG9rZW5UeXBlLlF1ZXN0aW9uRG90IDogVG9rZW5UeXBlLlF1ZXN0aW9uO1xuICAgICAgY2FzZSBcIj1cIjpcbiAgICAgICAgaWYgKHRoaXMubWF0Y2goXCI9XCIpKSByZXR1cm4gdGhpcy5tYXRjaChcIj1cIikgPyBUb2tlblR5cGUuRXF1YWxFcXVhbEVxdWFsIDogVG9rZW5UeXBlLkVxdWFsRXF1YWw7XG4gICAgICAgIHJldHVybiB0aGlzLm1hdGNoKFwiPlwiKSA/IFRva2VuVHlwZS5BcnJvdyA6IFRva2VuVHlwZS5FcXVhbDtcbiAgICAgIGNhc2UgXCIrXCI6XG4gICAgICAgIGlmICh0aGlzLm1hdGNoKFwiK1wiKSkgcmV0dXJuIFRva2VuVHlwZS5QbHVzUGx1cztcbiAgICAgICAgcmV0dXJuIHRoaXMubWF0Y2goXCI9XCIpID8gVG9rZW5UeXBlLlBsdXNFcXVhbCA6IFRva2VuVHlwZS5QbHVzO1xuICAgICAgY2FzZSBcIi1cIjpcbiAgICAgICAgaWYgKHRoaXMubWF0Y2goXCItXCIpKSByZXR1cm4gVG9rZW5UeXBlLk1pbnVzTWludXM7XG4gICAgICAgIHJldHVybiB0aGlzLm1hdGNoKFwiPVwiKSA/IFRva2VuVHlwZS5NaW51c0VxdWFsIDogVG9rZW5UeXBlLk1pbnVzO1xuICAgICAgY2FzZSBcIjxcIjpcbiAgICAgICAgaWYgKHRoaXMubWF0Y2goXCI8XCIpKSByZXR1cm4gVG9rZW5UeXBlLkxlZnRTaGlmdDtcbiAgICAgICAgaWYgKCF0aGlzLm1hdGNoKFwiPVwiKSkgcmV0dXJuIFRva2VuVHlwZS5MZXNzO1xuICAgICAgICByZXR1cm4gdGhpcy5tYXRjaChcIj5cIikgPyBUb2tlblR5cGUuTGVzc0VxdWFsR3JlYXRlciA6IFRva2VuVHlwZS5MZXNzRXF1YWw7XG4gICAgICBjYXNlIFwiLlwiOlxuICAgICAgICBpZiAoIXRoaXMubWF0Y2goXCIuXCIpKSByZXR1cm4gVG9rZW5UeXBlLkRvdDtcbiAgICAgICAgcmV0dXJuIHRoaXMubWF0Y2goXCIuXCIpID8gVG9rZW5UeXBlLkRvdERvdERvdCA6IFRva2VuVHlwZS5Eb3REb3Q7XG4gICAgICBkZWZhdWx0OiByZXR1cm4gdGhpcy5lcnJvcihLRXJyb3JDb2RlLlVORVhQRUNURURfQ0hBUkFDVEVSLCB7IGNoYXI6IGNoYXIgfSk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBlcnJvcihjb2RlOiBLRXJyb3JDb2RlVHlwZSwgYXJnczogYW55ID0ge30pOiBuZXZlciB7XG4gICAgdGhyb3cgbmV3IEthc3BlckVycm9yKGNvZGUsIGFyZ3MsIHsgbGluZTogdGhpcy5saW5lLCBjb2w6IHRoaXMuY29sLCBzb3VyY2U6IHRoaXMuc291cmNlIH0pO1xuICB9XG59XG4iLCJleHBvcnQgY2xhc3MgU2NvcGUge1xuICBwdWJsaWMgdmFsdWVzOiBSZWNvcmQ8c3RyaW5nLCBhbnk+O1xuICBwdWJsaWMgcGFyZW50OiBTY29wZTtcblxuICBjb25zdHJ1Y3RvcihwYXJlbnQ/OiBTY29wZSwgZW50aXR5PzogUmVjb3JkPHN0cmluZywgYW55PiwgcHVibGljIGtleWVkOiBib29sZWFuID0gcGFyZW50Py5rZXllZCA/PyBmYWxzZSkge1xuICAgIHRoaXMucGFyZW50ID0gcGFyZW50ID8gcGFyZW50IDogbnVsbDtcbiAgICB0aGlzLnZhbHVlcyA9IGVudGl0eSA/IGVudGl0eSA6IHt9O1xuICB9XG5cbiAgcHVibGljIGluaXQoZW50aXR5PzogUmVjb3JkPHN0cmluZywgYW55Pik6IHZvaWQge1xuICAgIHRoaXMudmFsdWVzID0gZW50aXR5ID8gZW50aXR5IDoge307XG4gIH1cblxuICBwdWJsaWMgc2V0KG5hbWU6IHN0cmluZywgdmFsdWU6IGFueSkge1xuICAgIHRoaXMudmFsdWVzW25hbWVdID0gdmFsdWU7XG4gIH1cblxuICBwdWJsaWMgZ2V0KGtleTogc3RyaW5nKTogYW55IHtcbiAgICBjb25zdCB2YWx1ZSA9IHRoaXMudmFsdWVzW2tleV07XG4gICAgaWYgKHZhbHVlICE9PSB1bmRlZmluZWQpIHJldHVybiB2YWx1ZTtcblxuICAgIGNvbnN0IGltcG9ydGVkID0gKHRoaXMudmFsdWVzLmNvbnN0cnVjdG9yIGFzIGFueSk/LiRpbXBvcnRzPy5ba2V5XTtcbiAgICBpZiAoaW1wb3J0ZWQgIT09IHVuZGVmaW5lZCkgcmV0dXJuIGltcG9ydGVkO1xuXG4gICAgaWYgKHRoaXMucGFyZW50ICE9PSBudWxsKSB7XG4gICAgICByZXR1cm4gdGhpcy5wYXJlbnQuZ2V0KGtleSk7XG4gICAgfVxuXG4gICAgcmV0dXJuIHdpbmRvd1trZXkgYXMga2V5b2YgdHlwZW9mIHdpbmRvd107XG4gIH1cbn1cblxuLy8gQW4gdW5kZWZpbmVkIGJpbmRpbmcgc3RpbGwgc2hhZG93cyB0aGUgb3V0ZXIgbmFtZS5cbmV4cG9ydCBjbGFzcyBMb2NhbFNjb3BlIGV4dGVuZHMgU2NvcGUge1xuICBwdWJsaWMgZ2V0KGtleTogc3RyaW5nKTogYW55IHtcbiAgICByZXR1cm4ga2V5IGluIHRoaXMudmFsdWVzID8gdGhpcy52YWx1ZXNba2V5XSA6IHRoaXMucGFyZW50LmdldChrZXkpO1xuICB9XG59XG5cbi8vIEV2ZW50cyBhbmQgYXJyb3dzIGludHJvZHVjZSB0ZW1wb3JhcnkgYmluZGluZ3MuIEV4aXN0aW5nIG5hbWVzIGJlbG9uZyB0b1xuLy8gdGhlaXIgbmVhcmVzdCBsZXhpY2FsIHNjb3BlLiBOZXZlciBhc3NpZ24gdGhyb3VnaCBhIGNvbXBvbmVudCBib3VuZGFyeS5cbmV4cG9ydCBjbGFzcyBDYWxsYmFja1Njb3BlIGV4dGVuZHMgTG9jYWxTY29wZSB7XG4gIHB1YmxpYyBzZXQobmFtZTogc3RyaW5nLCB2YWx1ZTogYW55KSB7XG4gICAgaWYgKG5hbWUgaW4gdGhpcy52YWx1ZXMpIHJldHVybiBzdXBlci5zZXQobmFtZSwgdmFsdWUpO1xuICAgIGZvciAobGV0IHNjb3BlID0gdGhpcy5wYXJlbnQ7IHNjb3BlOyBzY29wZSA9IHNjb3BlLnBhcmVudCkge1xuICAgICAgaWYgKG5hbWUgaW4gc2NvcGUudmFsdWVzKSB7XG4gICAgICAgIHNjb3BlLnZhbHVlc1tuYW1lXSA9IHZhbHVlO1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG4gICAgICBpZiAoXCIkaW5zdGFuY2VcIiBpbiBzY29wZS52YWx1ZXMpIGJyZWFrO1xuICAgIH1cbiAgICBzdXBlci5zZXQobmFtZSwgdmFsdWUpO1xuICB9XG59XG4iLCJpbXBvcnQgKiBhcyBFeHByIGZyb20gXCIuL3R5cGVzL2V4cHJlc3Npb25zXCI7XG5pbXBvcnQgeyBTY2FubmVyIH0gZnJvbSBcIi4vc2Nhbm5lclwiO1xuaW1wb3J0IHsgRXhwcmVzc2lvblBhcnNlciBhcyBQYXJzZXIgfSBmcm9tIFwiLi9leHByZXNzaW9uLXBhcnNlclwiO1xuaW1wb3J0IHsgU2NvcGUsIENhbGxiYWNrU2NvcGUgfSBmcm9tIFwiLi9zY29wZVwiO1xuaW1wb3J0IHsgVG9rZW5UeXBlIH0gZnJvbSBcIi4vdHlwZXMvdG9rZW5cIjtcbmltcG9ydCB7IEthc3BlckVycm9yLCBLRXJyb3JDb2RlLCBLRXJyb3JDb2RlVHlwZSB9IGZyb20gXCIuL3R5cGVzL2Vycm9yXCI7XG5cbi8vIE9ubHkgYW4gdW5icm9rZW4gbWVtYmVyL2NhbGwgY2hhaW4gcHJvcGFnYXRlcyBhIHNob3J0IGNpcmN1aXQuIEEgbm9ybWFsXG4vLyB1bmRlZmluZWQgcmVzdWx0IChpbmNsdWRpbmcgb25lIGZyb20gYSBtZXRob2QpIHN0aWxsIHJlcXVpcmVzIGEgbmV3ID8uXG5jb25zdCBza2lwcGVkID0gU3ltYm9sKCk7XG5jb25zdCB1bndyYXAgPSAodmFsdWU6IGFueSkgPT4gdmFsdWUgPT09IHNraXBwZWQgPyB1bmRlZmluZWQgOiB2YWx1ZTtcblxuZXhwb3J0IGNsYXNzIEludGVycHJldGVyIGltcGxlbWVudHMgRXhwci5FeHByVmlzaXRvcjxhbnk+IHtcbiAgcHVibGljIHNjb3BlID0gbmV3IFNjb3BlKCk7XG4gIHByaXZhdGUgc2Nhbm5lciA9IG5ldyBTY2FubmVyKCk7XG4gIHByaXZhdGUgcGFyc2VyID0gbmV3IFBhcnNlcigpO1xuXG4gIC8vIENhY2hlZCB0cmVlcyBtdXN0IG5ldmVyIHJldGFpbiBjb21wb25lbnQgaW5zdGFuY2VzIG9yIGV2ZW50IG9iamVjdHMuXG4gIGNvbnN0cnVjdG9yKHByaXZhdGUgcmVjb3JkUmVzdWx0cyA9IHRydWUpIHt9XG5cbiAgLyoqIEV2YWx1YXRlIG9uZSBleHByZXNzaW9uLiBBIGNvbnRpbnVvdXMgbWVtYmVyL2NhbGwgY2hhaW4gcmVzb2x2ZXMgYXMgYSB1bml0LiAqL1xuICBwdWJsaWMgZXZhbHVhdGUoZXhwcjogRXhwci5FeHByKTogYW55IHtcbiAgICBjb25zdCByZXN1bHQgPSBleHByLmFjY2VwdCh0aGlzKTtcbiAgICBpZiAodGhpcy5yZWNvcmRSZXN1bHRzKSBleHByLnJlc3VsdCA9IHJlc3VsdDtcbiAgICByZXR1cm4gcmVzdWx0O1xuICB9XG5cbiAgcHJpdmF0ZSBtZW1iZXIoZXhwcjogRXhwci5HZXQsIHJlZj86IHsgcmVjZWl2ZXI/OiBhbnkgfSkge1xuICAgIGNvbnN0IHJlY2VpdmVyID0gZXhwci5lbnRpdHkgaW5zdGFuY2VvZiBFeHByLlZhcmlhYmxlID8gdGhpcy5ldmFsdWF0ZShleHByLmVudGl0eSkgOiB0aGlzLmNoYWluKGV4cHIuZW50aXR5KTtcbiAgICBpZiAocmVmKSByZWYucmVjZWl2ZXIgPSByZWNlaXZlcjtcbiAgICBpZiAocmVjZWl2ZXIgPT09IHNraXBwZWQgfHwgKHJlY2VpdmVyID09IG51bGwgJiYgZXhwci50eXBlID09PSBUb2tlblR5cGUuUXVlc3Rpb25Eb3QpKSByZXR1cm4gc2tpcHBlZDtcbiAgICByZXR1cm4gcmVjZWl2ZXJbdGhpcy5ldmFsdWF0ZShleHByLmtleSldO1xuICB9XG5cbiAgcHJpdmF0ZSBjaGFpbihleHByOiBFeHByLkV4cHIsIHJlZj86IHsgcmVjZWl2ZXI/OiBhbnkgfSk6IGFueSB7XG4gICAgbGV0IHZhbHVlO1xuICAgIGlmIChleHByIGluc3RhbmNlb2YgRXhwci5HZXQpIHtcbiAgICAgIHZhbHVlID0gdGhpcy5tZW1iZXIoZXhwciwgcmVmKTtcbiAgICB9IGVsc2UgaWYgKGV4cHIgaW5zdGFuY2VvZiBFeHByLkNhbGwpIHtcbiAgICAgIHZhbHVlID0gdGhpcy5pbnZva2UoZXhwci5jYWxsZWUsIGV4cHIuYXJncywgZXhwci5vcHRpb25hbCk7XG4gICAgfSBlbHNlIGlmIChyZWYgJiYgZXhwciBpbnN0YW5jZW9mIEV4cHIuR3JvdXBpbmcpIHtcbiAgICAgIC8vIFBhcmVudGhlc2VzIGVuZCBvcHRpb25hbCBjaGFpbmluZyBidXQgcHJlc2VydmUgYSBtZXRob2QgcmVjZWl2ZXIuXG4gICAgICB2YWx1ZSA9IHVud3JhcCh0aGlzLmNoYWluKGV4cHIuZXhwcmVzc2lvbiwgcmVmKSk7XG4gICAgfSBlbHNlIHtcbiAgICAgIHJldHVybiB0aGlzLmV2YWx1YXRlKGV4cHIpO1xuICAgIH1cbiAgICBpZiAodGhpcy5yZWNvcmRSZXN1bHRzKSBleHByLnJlc3VsdCA9IHVud3JhcCh2YWx1ZSk7XG4gICAgcmV0dXJuIHZhbHVlO1xuICB9XG5cbiAgcHJpdmF0ZSBpbnZva2UodGFyZ2V0OiBFeHByLkV4cHIsIGFyZ3M6IEV4cHIuRXhwcltdLCBvcHRpb25hbDogYm9vbGVhbiwgaW5pdGlhbDogYW55W10gPSBbXSkge1xuICAgIGNvbnN0IHJlZjogeyByZWNlaXZlcj86IGFueSB9ID0ge307XG4gICAgY29uc3QgZm4gPSB0aGlzLmNoYWluKHRhcmdldCwgcmVmKTtcbiAgICBpZiAoZm4gPT09IHNraXBwZWQgfHwgKG9wdGlvbmFsICYmIGZuID09IG51bGwpKSByZXR1cm4gc2tpcHBlZDtcbiAgICBjb25zdCB2YWx1ZXMgPSB0aGlzLnZhbHVlcyhhcmdzLCBpbml0aWFsKTtcbiAgICBpZiAodHlwZW9mIGZuICE9PSBcImZ1bmN0aW9uXCIpIHtcbiAgICAgIGNvbnN0IG5hbWUgPSB0YXJnZXQgaW5zdGFuY2VvZiBFeHByLlZhcmlhYmxlID8gdGFyZ2V0Lm5hbWUubGV4ZW1lIDogdW5kZWZpbmVkO1xuICAgICAgdGhpcy5lcnJvcihLRXJyb3JDb2RlLk5PVF9BX0ZVTkNUSU9OLCB7IGNhbGxlZTogbmFtZSA/PyBmbiwgbmFtZTogbmFtZSB9LCB0YXJnZXQubGluZSk7XG4gICAgfVxuICAgIHJldHVybiBSZWZsZWN0LmFwcGx5KGZuLCByZWYucmVjZWl2ZXIsIHZhbHVlcyk7XG4gIH1cblxuICBwdWJsaWMgdmlzaXRQaXBlbGluZUV4cHIoZXhwcjogRXhwci5QaXBlbGluZSk6IGFueSB7XG4gICAgY29uc3QgYXJncyA9IFt0aGlzLmV2YWx1YXRlKGV4cHIubGVmdCldO1xuICAgIGNvbnN0IHJpZ2h0ID0gZXhwci5yaWdodDtcbiAgICByZXR1cm4gdW53cmFwKHJpZ2h0IGluc3RhbmNlb2YgRXhwci5DYWxsXG4gICAgICA/IHRoaXMuaW52b2tlKHJpZ2h0LmNhbGxlZSwgcmlnaHQuYXJncywgcmlnaHQub3B0aW9uYWwsIGFyZ3MpXG4gICAgICA6IHRoaXMuaW52b2tlKHJpZ2h0LCBbXSwgZmFsc2UsIGFyZ3MpKTtcbiAgfVxuXG4gIHB1YmxpYyB2aXNpdEFycm93RnVuY3Rpb25FeHByKGV4cHI6IEV4cHIuQXJyb3dGdW5jdGlvbik6IGFueSB7XG4gICAgY29uc3QgY2FwdHVyZWRTY29wZSA9IHRoaXMuc2NvcGU7XG4gICAgcmV0dXJuICguLi5hcmdzOiBhbnlbXSkgPT4ge1xuICAgICAgY29uc3QgcHJldiA9IHRoaXMuc2NvcGU7XG4gICAgICBjb25zdCBsb2NhbHMgPSBPYmplY3QuY3JlYXRlKG51bGwpO1xuICAgICAgZm9yIChsZXQgaSA9IDA7IGkgPCBleHByLnBhcmFtcy5sZW5ndGg7IGkrKykge1xuICAgICAgICBsb2NhbHNbZXhwci5wYXJhbXNbaV0ubGV4ZW1lXSA9IGFyZ3NbaV07XG4gICAgICB9XG4gICAgICB0aGlzLnNjb3BlID0gbmV3IENhbGxiYWNrU2NvcGUoY2FwdHVyZWRTY29wZSwgbG9jYWxzKTtcbiAgICAgIHRyeSB7XG4gICAgICAgIHJldHVybiB0aGlzLmV2YWx1YXRlKGV4cHIuYm9keSk7XG4gICAgICB9IGZpbmFsbHkge1xuICAgICAgICB0aGlzLnNjb3BlID0gcHJldjtcbiAgICAgIH1cbiAgICB9O1xuICB9XG5cbiAgcHVibGljIGVycm9yKGNvZGU6IEtFcnJvckNvZGVUeXBlLCBhcmdzOiBhbnkgPSB7fSwgbGluZT86IG51bWJlciwgY29sPzogbnVtYmVyKTogdm9pZCB7XG4gICAgdGhyb3cgbmV3IEthc3BlckVycm9yKGNvZGUsIGFyZ3MsIHsgbGluZTogbGluZSwgY29sOiBjb2wgfSk7XG4gIH1cblxuICBwdWJsaWMgdmlzaXRWYXJpYWJsZUV4cHIoZXhwcjogRXhwci5WYXJpYWJsZSk6IGFueSB7XG4gICAgcmV0dXJuIHRoaXMuc2NvcGUuZ2V0KGV4cHIubmFtZS5sZXhlbWUpO1xuICB9XG5cbiAgcHVibGljIHZpc2l0QXNzaWduRXhwcihleHByOiBFeHByLkFzc2lnbik6IGFueSB7XG4gICAgY29uc3QgdmFsdWUgPSB0aGlzLmV2YWx1YXRlKGV4cHIudmFsdWUpO1xuICAgIHRoaXMuc2NvcGUuc2V0KGV4cHIubmFtZS5sZXhlbWUsIHZhbHVlKTtcbiAgICByZXR1cm4gdmFsdWU7XG4gIH1cblxuICBwdWJsaWMgdmlzaXRLZXlFeHByKGV4cHI6IEV4cHIuS2V5KTogYW55IHtcbiAgICByZXR1cm4gZXhwci5uYW1lLmxpdGVyYWw7XG4gIH1cblxuICBwdWJsaWMgdmlzaXRHZXRFeHByKGV4cHI6IEV4cHIuR2V0KTogYW55IHtcbiAgICByZXR1cm4gdW53cmFwKHRoaXMubWVtYmVyKGV4cHIpKTtcbiAgfVxuXG4gIHB1YmxpYyB2aXNpdFNldEV4cHIoZXhwcjogRXhwci5TZXQpOiBhbnkge1xuICAgIGNvbnN0IGVudGl0eSA9IHRoaXMuZXZhbHVhdGUoZXhwci5lbnRpdHkpO1xuICAgIGNvbnN0IGtleSA9IHRoaXMuZXZhbHVhdGUoZXhwci5rZXkpO1xuICAgIGNvbnN0IHJocyA9IGV4cHIudmFsdWU7XG4gICAgLy8gQ29tcG91bmQgYXNzaWdubWVudHMgc2hhcmUgdGhlIHNhbWUgdGFyZ2V0IG5vZGVzIHdpdGggdGhlIGJpbmFyeVxuICAgIC8vIGV4cHJlc3Npb24uIEFuIGluZGVwZW5kZW50IFJIUyBtdXN0IHN0aWxsIGV2YWx1YXRlIGl0cyBvd24gb3BlcmFuZHMuXG4gICAgaWYgKHJocyBpbnN0YW5jZW9mIEV4cHIuQmluYXJ5ICYmIHJocy5sZWZ0IGluc3RhbmNlb2YgRXhwci5HZXQgJiZcbiAgICAgICAgcmhzLmxlZnQuZW50aXR5ID09PSBleHByLmVudGl0eSAmJiByaHMubGVmdC5rZXkgPT09IGV4cHIua2V5KSB7XG4gICAgICBjb25zdCBsZWZ0ID0gZW50aXR5W2tleV07XG4gICAgICBpZiAodGhpcy5yZWNvcmRSZXN1bHRzKSByaHMubGVmdC5yZXN1bHQgPSBsZWZ0O1xuICAgICAgY29uc3QgdmFsdWUgPSB0aGlzLmJpbmFyeShyaHMsIGxlZnQpO1xuICAgICAgaWYgKHRoaXMucmVjb3JkUmVzdWx0cykgcmhzLnJlc3VsdCA9IHZhbHVlO1xuICAgICAgcmV0dXJuIGVudGl0eVtrZXldID0gdmFsdWU7XG4gICAgfVxuICAgIHJldHVybiBlbnRpdHlba2V5XSA9IHRoaXMuZXZhbHVhdGUocmhzKTtcbiAgfVxuXG4gIHByaXZhdGUgdXBkYXRlKHRhcmdldDogRXhwci5FeHByLCBpbmNyZW1lbnQ6IG51bWJlciwgcHJlZml4OiBib29sZWFuKSB7XG4gICAgbGV0IHJlY2VpdmVyOiBhbnksIGtleTogUHJvcGVydHlLZXksIHZhbHVlOiBhbnk7XG4gICAgaWYgKHRhcmdldCBpbnN0YW5jZW9mIEV4cHIuVmFyaWFibGUpIHtcbiAgICAgIHZhbHVlID0gdGhpcy5ldmFsdWF0ZSh0YXJnZXQpO1xuICAgIH0gZWxzZSBpZiAodGFyZ2V0IGluc3RhbmNlb2YgRXhwci5HZXQpIHtcbiAgICAgIHJlY2VpdmVyID0gdGhpcy5ldmFsdWF0ZSh0YXJnZXQuZW50aXR5KTtcbiAgICAgIGtleSA9IHRoaXMuZXZhbHVhdGUodGFyZ2V0LmtleSk7XG4gICAgICB2YWx1ZSA9IHJlY2VpdmVyW2tleV07XG4gICAgICBpZiAodGhpcy5yZWNvcmRSZXN1bHRzKSB0YXJnZXQucmVzdWx0ID0gdmFsdWU7XG4gICAgfSBlbHNlIGlmIChwcmVmaXgpIHtcbiAgICAgIHJldHVybiB0aGlzLmVycm9yKEtFcnJvckNvZGUuSU5WQUxJRF9QUkVGSVhfUlZBTFVFLCB7IHJpZ2h0OiB0YXJnZXQgfSwgdGFyZ2V0LmxpbmUpO1xuICAgIH0gZWxzZSB7XG4gICAgICByZXR1cm4gdGhpcy5lcnJvcihLRXJyb3JDb2RlLklOVkFMSURfUE9TVEZJWF9MVkFMVUUsIHsgZW50aXR5OiB0YXJnZXQgfSwgdGFyZ2V0LmxpbmUpO1xuICAgIH1cblxuICAgIGNvbnN0IHByZXZpb3VzID0gaW5jcmVtZW50ID09PSAxID8gdmFsdWUrKyA6IHZhbHVlLS07XG4gICAgaWYgKHRhcmdldCBpbnN0YW5jZW9mIEV4cHIuVmFyaWFibGUpIHRoaXMuc2NvcGUuc2V0KHRhcmdldC5uYW1lLmxleGVtZSwgdmFsdWUpO1xuICAgIGVsc2UgcmVjZWl2ZXJba2V5XSA9IHZhbHVlO1xuICAgIHJldHVybiBwcmVmaXggPyB2YWx1ZSA6IHByZXZpb3VzO1xuICB9XG5cbiAgcHVibGljIHZpc2l0UG9zdGZpeEV4cHIoZXhwcjogRXhwci5Qb3N0Zml4KTogYW55IHtcbiAgICByZXR1cm4gdGhpcy51cGRhdGUoZXhwci5lbnRpdHksIGV4cHIuaW5jcmVtZW50LCBmYWxzZSk7XG4gIH1cblxuICBwcml2YXRlIHZhbHVlcyhleHByZXNzaW9uczogRXhwci5FeHByW10sIHZhbHVlczogYW55W10gPSBbXSkge1xuICAgIGZvciAoY29uc3QgZXhwciBvZiBleHByZXNzaW9ucykge1xuICAgICAgaWYgKGV4cHIgaW5zdGFuY2VvZiBFeHByLlNwcmVhZCkgdmFsdWVzLnB1c2goLi4udGhpcy5ldmFsdWF0ZShleHByLnZhbHVlKSk7XG4gICAgICBlbHNlIHZhbHVlcy5wdXNoKHRoaXMuZXZhbHVhdGUoZXhwcikpO1xuICAgIH1cbiAgICByZXR1cm4gdmFsdWVzO1xuICB9XG5cbiAgcHVibGljIHZpc2l0TGlzdEV4cHIoZXhwcjogRXhwci5MaXN0KTogYW55IHtcbiAgICByZXR1cm4gdGhpcy52YWx1ZXMoZXhwci52YWx1ZSk7XG4gIH1cblxuICBwdWJsaWMgdmlzaXRTcHJlYWRFeHByKGV4cHI6IEV4cHIuU3ByZWFkKTogYW55IHtcbiAgICByZXR1cm4gdGhpcy5ldmFsdWF0ZShleHByLnZhbHVlKTtcbiAgfVxuXG4gIHByb3RlY3RlZCB0ZW1wbGF0ZVBhcnNlKHNvdXJjZTogc3RyaW5nLCBlYWNoID0gZmFsc2UpIHtcbiAgICBjb25zdCB0b2tlbnMgPSB0aGlzLnNjYW5uZXIuc2Nhbihzb3VyY2UpO1xuICAgIHJldHVybiBlYWNoID8gW3RoaXMucGFyc2VyLmZvcmVhY2godG9rZW5zLCBzb3VyY2UpXSA6IHRoaXMucGFyc2VyLnBhcnNlKHRva2Vucywgc291cmNlKTtcbiAgfVxuXG4gIHByb3RlY3RlZCBpbnRlcnBvbGF0ZVRlbXBsYXRlKHRleHQ6IHN0cmluZyk6IHN0cmluZyB7XG4gICAgcmV0dXJuIHRleHQucmVwbGFjZSgvXFx7XFx7KFtcXHNcXFNdKz8pXFx9XFx9L2csIChfLCBzb3VyY2UpID0+IHtcbiAgICAgIGxldCByZXN1bHQgPSBcIlwiO1xuICAgICAgZm9yIChjb25zdCBleHByZXNzaW9uIG9mIHRoaXMudGVtcGxhdGVQYXJzZShzb3VyY2UpKSByZXN1bHQgKz0gU3RyaW5nKHRoaXMuZXZhbHVhdGUoZXhwcmVzc2lvbikpO1xuICAgICAgcmV0dXJuIHJlc3VsdDtcbiAgICB9KTtcbiAgfVxuXG4gIHB1YmxpYyB2aXNpdFRlbXBsYXRlRXhwcihleHByOiBFeHByLlRlbXBsYXRlKTogYW55IHtcbiAgICByZXR1cm4gdGhpcy5pbnRlcnBvbGF0ZVRlbXBsYXRlKGV4cHIudmFsdWUpO1xuICB9XG5cbiAgcHVibGljIHZpc2l0QmluYXJ5RXhwcihleHByOiBFeHByLkJpbmFyeSk6IGFueSB7XG4gICAgcmV0dXJuIHRoaXMuYmluYXJ5KGV4cHIsIHRoaXMuZXZhbHVhdGUoZXhwci5sZWZ0KSk7XG4gIH1cblxuICBwcml2YXRlIGJpbmFyeShleHByOiBFeHByLkJpbmFyeSwgbGVmdDogYW55KSB7XG4gICAgY29uc3QgcmlnaHQgPSB0aGlzLmV2YWx1YXRlKGV4cHIucmlnaHQpO1xuXG4gICAgc3dpdGNoIChleHByLm9wZXJhdG9yLnR5cGUpIHtcbiAgICAgIGNhc2UgVG9rZW5UeXBlLk1pbnVzOlxuICAgICAgY2FzZSBUb2tlblR5cGUuTWludXNFcXVhbDpcbiAgICAgICAgcmV0dXJuIGxlZnQgLSByaWdodDtcbiAgICAgIGNhc2UgVG9rZW5UeXBlLlNsYXNoOlxuICAgICAgY2FzZSBUb2tlblR5cGUuU2xhc2hFcXVhbDpcbiAgICAgICAgcmV0dXJuIGxlZnQgLyByaWdodDtcbiAgICAgIGNhc2UgVG9rZW5UeXBlLlN0YXI6XG4gICAgICBjYXNlIFRva2VuVHlwZS5TdGFyRXF1YWw6XG4gICAgICAgIHJldHVybiBsZWZ0ICogcmlnaHQ7XG4gICAgICBjYXNlIFRva2VuVHlwZS5QZXJjZW50OlxuICAgICAgY2FzZSBUb2tlblR5cGUuUGVyY2VudEVxdWFsOlxuICAgICAgICByZXR1cm4gbGVmdCAlIHJpZ2h0O1xuICAgICAgY2FzZSBUb2tlblR5cGUuUGx1czpcbiAgICAgIGNhc2UgVG9rZW5UeXBlLlBsdXNFcXVhbDpcbiAgICAgICAgcmV0dXJuIGxlZnQgKyByaWdodDtcbiAgICAgIGNhc2UgVG9rZW5UeXBlLlBpcGU6XG4gICAgICAgIHJldHVybiBsZWZ0IHwgcmlnaHQ7XG4gICAgICBjYXNlIFRva2VuVHlwZS5DYXJldDpcbiAgICAgICAgcmV0dXJuIGxlZnQgXiByaWdodDtcbiAgICAgIGNhc2UgVG9rZW5UeXBlLkdyZWF0ZXI6XG4gICAgICAgIHJldHVybiBsZWZ0ID4gcmlnaHQ7XG4gICAgICBjYXNlIFRva2VuVHlwZS5HcmVhdGVyRXF1YWw6XG4gICAgICAgIHJldHVybiBsZWZ0ID49IHJpZ2h0O1xuICAgICAgY2FzZSBUb2tlblR5cGUuTGVzczpcbiAgICAgICAgcmV0dXJuIGxlZnQgPCByaWdodDtcbiAgICAgIGNhc2UgVG9rZW5UeXBlLkxlc3NFcXVhbDpcbiAgICAgICAgcmV0dXJuIGxlZnQgPD0gcmlnaHQ7XG4gICAgICBjYXNlIFRva2VuVHlwZS5FcXVhbEVxdWFsOlxuICAgICAgY2FzZSBUb2tlblR5cGUuRXF1YWxFcXVhbEVxdWFsOlxuICAgICAgICByZXR1cm4gbGVmdCA9PT0gcmlnaHQ7XG4gICAgICBjYXNlIFRva2VuVHlwZS5CYW5nRXF1YWw6XG4gICAgICBjYXNlIFRva2VuVHlwZS5CYW5nRXF1YWxFcXVhbDpcbiAgICAgICAgcmV0dXJuIGxlZnQgIT09IHJpZ2h0O1xuICAgICAgY2FzZSBUb2tlblR5cGUuSW5zdGFuY2VvZjpcbiAgICAgICAgcmV0dXJuIGxlZnQgaW5zdGFuY2VvZiByaWdodDtcbiAgICAgIGNhc2UgVG9rZW5UeXBlLkluOlxuICAgICAgICByZXR1cm4gbGVmdCBpbiByaWdodDtcbiAgICAgIGNhc2UgVG9rZW5UeXBlLkxlZnRTaGlmdDpcbiAgICAgICAgcmV0dXJuIGxlZnQgPDwgcmlnaHQ7XG4gICAgICBjYXNlIFRva2VuVHlwZS5SaWdodFNoaWZ0OlxuICAgICAgICByZXR1cm4gbGVmdCA+PiByaWdodDtcbiAgICAgIGRlZmF1bHQ6XG4gICAgICAgIHRoaXMuZXJyb3IoS0Vycm9yQ29kZS5VTktOT1dOX0JJTkFSWV9PUEVSQVRPUiwgeyBvcGVyYXRvcjogZXhwci5vcGVyYXRvciB9LCBleHByLmxpbmUpO1xuICAgICAgICByZXR1cm4gbnVsbDsgLy8gdW5yZWFjaGFibGVcbiAgICB9XG4gIH1cblxuICBwdWJsaWMgdmlzaXRMb2dpY2FsRXhwcihleHByOiBFeHByLkxvZ2ljYWwpOiBhbnkge1xuICAgIGNvbnN0IGxlZnQgPSB0aGlzLmV2YWx1YXRlKGV4cHIubGVmdCk7XG5cbiAgICBpZiAoZXhwci5vcGVyYXRvci50eXBlID09PSBUb2tlblR5cGUuT3IpIHtcbiAgICAgIGlmIChsZWZ0KSB7XG4gICAgICAgIHJldHVybiBsZWZ0O1xuICAgICAgfVxuICAgIH0gZWxzZSB7XG4gICAgICBpZiAoIWxlZnQpIHtcbiAgICAgICAgcmV0dXJuIGxlZnQ7XG4gICAgICB9XG4gICAgfVxuXG4gICAgcmV0dXJuIHRoaXMuZXZhbHVhdGUoZXhwci5yaWdodCk7XG4gIH1cblxuICBwdWJsaWMgdmlzaXRUZXJuYXJ5RXhwcihleHByOiBFeHByLlRlcm5hcnkpOiBhbnkge1xuICAgIHJldHVybiB0aGlzLmV2YWx1YXRlKGV4cHIuY29uZGl0aW9uKVxuICAgICAgPyB0aGlzLmV2YWx1YXRlKGV4cHIudGhlbkV4cHIpXG4gICAgICA6IHRoaXMuZXZhbHVhdGUoZXhwci5lbHNlRXhwcik7XG4gIH1cblxuICBwdWJsaWMgdmlzaXROdWxsQ29hbGVzY2luZ0V4cHIoZXhwcjogRXhwci5OdWxsQ29hbGVzY2luZyk6IGFueSB7XG4gICAgY29uc3QgbGVmdCA9IHRoaXMuZXZhbHVhdGUoZXhwci5sZWZ0KTtcbiAgICBpZiAobGVmdCA9PSBudWxsKSB7XG4gICAgICByZXR1cm4gdGhpcy5ldmFsdWF0ZShleHByLnJpZ2h0KTtcbiAgICB9XG4gICAgcmV0dXJuIGxlZnQ7XG4gIH1cblxuICBwdWJsaWMgdmlzaXRHcm91cGluZ0V4cHIoZXhwcjogRXhwci5Hcm91cGluZyk6IGFueSB7XG4gICAgcmV0dXJuIHRoaXMuZXZhbHVhdGUoZXhwci5leHByZXNzaW9uKTtcbiAgfVxuXG4gIHB1YmxpYyB2aXNpdExpdGVyYWxFeHByKGV4cHI6IEV4cHIuTGl0ZXJhbCk6IGFueSB7XG4gICAgcmV0dXJuIGV4cHIudmFsdWU7XG4gIH1cblxuICBwdWJsaWMgdmlzaXRVbmFyeUV4cHIoZXhwcjogRXhwci5VbmFyeSk6IGFueSB7XG4gICAgc3dpdGNoIChleHByLm9wZXJhdG9yLnR5cGUpIHtcbiAgICAgIGNhc2UgVG9rZW5UeXBlLk1pbnVzOlxuICAgICAgICByZXR1cm4gLXRoaXMuZXZhbHVhdGUoZXhwci5yaWdodCk7XG4gICAgICBjYXNlIFRva2VuVHlwZS5CYW5nOlxuICAgICAgICByZXR1cm4gIXRoaXMuZXZhbHVhdGUoZXhwci5yaWdodCk7XG4gICAgICBjYXNlIFRva2VuVHlwZS5UaWxkZTpcbiAgICAgICAgcmV0dXJuIH50aGlzLmV2YWx1YXRlKGV4cHIucmlnaHQpO1xuICAgICAgY2FzZSBUb2tlblR5cGUuUGx1c1BsdXM6XG4gICAgICBjYXNlIFRva2VuVHlwZS5NaW51c01pbnVzOlxuICAgICAgICByZXR1cm4gdGhpcy51cGRhdGUoZXhwci5yaWdodCwgZXhwci5vcGVyYXRvci50eXBlID09PSBUb2tlblR5cGUuUGx1c1BsdXMgPyAxIDogLTEsIHRydWUpO1xuICAgICAgZGVmYXVsdDpcbiAgICAgICAgdGhpcy5lcnJvcihLRXJyb3JDb2RlLlVOS05PV05fVU5BUllfT1BFUkFUT1IsIHsgb3BlcmF0b3I6IGV4cHIub3BlcmF0b3IgfSwgZXhwci5saW5lKTtcbiAgICAgICAgcmV0dXJuIG51bGw7IC8vIHNob3VsZCBiZSB1bnJlYWNoYWJsZVxuICAgIH1cbiAgfVxuXG4gIHB1YmxpYyB2aXNpdENhbGxFeHByKGV4cHI6IEV4cHIuQ2FsbCk6IGFueSB7XG4gICAgcmV0dXJuIHVud3JhcCh0aGlzLmludm9rZShleHByLmNhbGxlZSwgZXhwci5hcmdzLCBleHByLm9wdGlvbmFsKSk7XG4gIH1cblxuICBwdWJsaWMgdmlzaXROZXdFeHByKGV4cHI6IEV4cHIuTmV3KTogYW55IHtcbiAgICBjb25zdCBjbGF6eiA9IHRoaXMuZXZhbHVhdGUoZXhwci5jbGF6eik7XG5cbiAgICBpZiAodHlwZW9mIGNsYXp6ICE9PSBcImZ1bmN0aW9uXCIpIHtcbiAgICAgIHRoaXMuZXJyb3IoXG4gICAgICAgIEtFcnJvckNvZGUuTk9UX0FfQ0xBU1MsXG4gICAgICAgIHsgY2xheno6IGNsYXp6IH0sXG4gICAgICAgIGV4cHIubGluZVxuICAgICAgKTtcbiAgICB9XG5cbiAgICByZXR1cm4gbmV3IGNsYXp6KC4uLnRoaXMudmFsdWVzKGV4cHIuYXJncykpO1xuICB9XG5cbiAgcHVibGljIHZpc2l0RGljdGlvbmFyeUV4cHIoZXhwcjogRXhwci5EaWN0aW9uYXJ5KTogYW55IHtcbiAgICBjb25zdCBkaWN0OiBhbnkgPSB7fTtcbiAgICBmb3IgKGNvbnN0IHByb3BlcnR5IG9mIGV4cHIucHJvcGVydGllcykge1xuICAgICAgaWYgKHByb3BlcnR5IGluc3RhbmNlb2YgRXhwci5TcHJlYWQpIHtcbiAgICAgICAgT2JqZWN0LmFzc2lnbihkaWN0LCB0aGlzLmV2YWx1YXRlKChwcm9wZXJ0eSBhcyBFeHByLlNwcmVhZCkudmFsdWUpKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIGNvbnN0IGtleSA9IHRoaXMuZXZhbHVhdGUoKHByb3BlcnR5IGFzIEV4cHIuU2V0KS5rZXkpO1xuICAgICAgICBjb25zdCB2YWx1ZSA9IHRoaXMuZXZhbHVhdGUoKHByb3BlcnR5IGFzIEV4cHIuU2V0KS52YWx1ZSk7XG4gICAgICAgIGRpY3Rba2V5XSA9IHZhbHVlO1xuICAgICAgfVxuICAgIH1cbiAgICByZXR1cm4gZGljdDtcbiAgfVxuXG4gIHB1YmxpYyB2aXNpdFR5cGVvZkV4cHIoZXhwcjogRXhwci5UeXBlb2YpOiBhbnkge1xuICAgIHJldHVybiB0eXBlb2YgdGhpcy5ldmFsdWF0ZShleHByLnZhbHVlKTtcbiAgfVxuXG4gIHB1YmxpYyB2aXNpdEVhY2hFeHByKGV4cHI6IEV4cHIuRWFjaCk6IGFueSB7XG4gICAgcmV0dXJuIFtcbiAgICAgIGV4cHIubmFtZS5sZXhlbWUsXG4gICAgICBleHByLmtleSA/IGV4cHIua2V5LmxleGVtZSA6IG51bGwsXG4gICAgICB0aGlzLmV2YWx1YXRlKGV4cHIuaXRlcmFibGUpLFxuICAgIF07XG4gIH1cblxuICB2aXNpdFZvaWRFeHByKGV4cHI6IEV4cHIuVm9pZCk6IGFueSB7XG4gICAgdGhpcy5ldmFsdWF0ZShleHByLnZhbHVlKTtcbiAgICByZXR1cm4gXCJcIjtcbiAgfVxuXG4gIHZpc2l0RGVidWdFeHByKGV4cHI6IEV4cHIuVm9pZCk6IGFueSB7XG4gICAgY29uc3QgcmVzdWx0ID0gdGhpcy5ldmFsdWF0ZShleHByLnZhbHVlKTtcbiAgICBjb25zb2xlLmxvZyhyZXN1bHQpO1xuICAgIHJldHVybiBcIlwiO1xuICB9XG59XG5cbi8vIFRoZSByZW5kZXJlciByZXVzZXMgc3ludGF4IHRyZWVzIGFjcm9zcyBzY29wZXMuIFN0YW5kYWxvbmUgaW50ZXJwcmV0ZXJzXG4vLyBjYW4gcmVjb3JkIHJlc3VsdHMgb24gdGhvc2UgdHJlZXMsIHNvIG9ubHkgY2FjaGUgaW4gdGhpcyBpbXBsZW1lbnRhdGlvbi5cbmV4cG9ydCBjbGFzcyBUZW1wbGF0ZUludGVycHJldGVyIGV4dGVuZHMgSW50ZXJwcmV0ZXIge1xuICBwcml2YXRlIGV4cHJlc3Npb25zID0gbmV3IE1hcDxzdHJpbmcsIEV4cHIuRXhwcltdPigpO1xuXG4gIGNvbnN0cnVjdG9yKCkgeyBzdXBlcihmYWxzZSk7IH1cblxuICBwcm90ZWN0ZWQgdGVtcGxhdGVQYXJzZShzb3VyY2U6IHN0cmluZywgZWFjaCA9IGZhbHNlKSB7XG4gICAgY29uc3Qga2V5ID0gKGVhY2ggPyBcImVhY2g6XCIgOiBcImV4cHI6XCIpICsgc291cmNlO1xuICAgIGNvbnN0IGNhY2hlZCA9IHRoaXMuZXhwcmVzc2lvbnMuZ2V0KGtleSk7XG4gICAgaWYgKGNhY2hlZCkgcmV0dXJuIGNhY2hlZDtcbiAgICBjb25zdCBleHByZXNzaW9ucyA9IHN1cGVyLnRlbXBsYXRlUGFyc2Uoc291cmNlLCBlYWNoKTtcbiAgICBpZiAodGhpcy5leHByZXNzaW9ucy5zaXplID49IDUxMikgdGhpcy5leHByZXNzaW9ucy5kZWxldGUodGhpcy5leHByZXNzaW9ucy5rZXlzKCkubmV4dCgpLnZhbHVlISk7XG4gICAgdGhpcy5leHByZXNzaW9ucy5zZXQoa2V5LCBleHByZXNzaW9ucyk7XG4gICAgcmV0dXJuIGV4cHJlc3Npb25zO1xuICB9XG5cbiAgcHVibGljIGV4ZWN1dGUoc291cmNlOiBzdHJpbmcsIHNjb3BlID0gdGhpcy5zY29wZSwgZWFjaCA9IGZhbHNlKSB7XG4gICAgY29uc3QgcHJldmlvdXMgPSB0aGlzLnNjb3BlO1xuICAgIHRoaXMuc2NvcGUgPSBzY29wZTtcbiAgICB0cnkge1xuICAgICAgbGV0IHJlc3VsdDtcbiAgICAgIGZvciAoY29uc3QgZXhwcmVzc2lvbiBvZiB0aGlzLnRlbXBsYXRlUGFyc2Uoc291cmNlLCBlYWNoKSkgcmVzdWx0ID0gdGhpcy5ldmFsdWF0ZShleHByZXNzaW9uKTtcbiAgICAgIHJldHVybiByZXN1bHQ7XG4gICAgfSBmaW5hbGx5IHtcbiAgICAgIHRoaXMuc2NvcGUgPSBwcmV2aW91cztcbiAgICB9XG4gIH1cblxuICBwdWJsaWMgcmVuZGVyKHRleHQ6IHN0cmluZykge1xuICAgIHJldHVybiB0aGlzLmludGVycG9sYXRlVGVtcGxhdGUodGV4dCk7XG4gIH1cbn1cbiIsImV4cG9ydCBhYnN0cmFjdCBjbGFzcyBLTm9kZSB7XG4gICAgcHVibGljIGxpbmU6IG51bWJlcjtcbiAgICBwdWJsaWMgdHlwZTogc3RyaW5nO1xuICAgIHB1YmxpYyBhYnN0cmFjdCBhY2NlcHQ8Uj4odmlzaXRvcjogS05vZGVWaXNpdG9yPFI+LCBwYXJlbnQ/OiBOb2RlKTogUjtcbn1cblxuZXhwb3J0IGludGVyZmFjZSBLTm9kZVZpc2l0b3I8Uj4ge1xuICAgIHZpc2l0RWxlbWVudEtOb2RlKGtub2RlOiBFbGVtZW50LCBwYXJlbnQ/OiBOb2RlKTogUjtcbiAgICB2aXNpdEF0dHJpYnV0ZUtOb2RlKGtub2RlOiBBdHRyaWJ1dGUsIHBhcmVudD86IE5vZGUpOiBSO1xuICAgIHZpc2l0VGV4dEtOb2RlKGtub2RlOiBUZXh0LCBwYXJlbnQ/OiBOb2RlKTogUjtcbiAgICB2aXNpdENvbW1lbnRLTm9kZShrbm9kZTogQ29tbWVudCwgcGFyZW50PzogTm9kZSk6IFI7XG4gICAgdmlzaXREb2N0eXBlS05vZGUoa25vZGU6IERvY3R5cGUsIHBhcmVudD86IE5vZGUpOiBSO1xufVxuXG5leHBvcnQgY2xhc3MgRWxlbWVudCBleHRlbmRzIEtOb2RlIHtcbiAgICBwdWJsaWMgbmFtZTogc3RyaW5nO1xuICAgIHB1YmxpYyBhdHRyaWJ1dGVzOiBLTm9kZVtdO1xuICAgIHB1YmxpYyBjaGlsZHJlbjogS05vZGVbXTtcbiAgICBwdWJsaWMgc2VsZjogYm9vbGVhbjtcblxuICAgIGNvbnN0cnVjdG9yKG5hbWU6IHN0cmluZywgYXR0cmlidXRlczogS05vZGVbXSwgY2hpbGRyZW46IEtOb2RlW10sIHNlbGY6IGJvb2xlYW4sIGxpbmU6IG51bWJlciA9IDApIHtcbiAgICAgICAgc3VwZXIoKTtcbiAgICAgICAgdGhpcy50eXBlID0gJ2VsZW1lbnQnO1xuICAgICAgICB0aGlzLm5hbWUgPSBuYW1lO1xuICAgICAgICB0aGlzLmF0dHJpYnV0ZXMgPSBhdHRyaWJ1dGVzO1xuICAgICAgICB0aGlzLmNoaWxkcmVuID0gY2hpbGRyZW47XG4gICAgICAgIHRoaXMuc2VsZiA9IHNlbGY7XG4gICAgICAgIHRoaXMubGluZSA9IGxpbmU7XG4gICAgfVxuXG4gICAgcHVibGljIGFjY2VwdDxSPih2aXNpdG9yOiBLTm9kZVZpc2l0b3I8Uj4sIHBhcmVudD86IE5vZGUpOiBSIHtcbiAgICAgICAgcmV0dXJuIHZpc2l0b3IudmlzaXRFbGVtZW50S05vZGUodGhpcywgcGFyZW50KTtcbiAgICB9XG5cbiAgICBwdWJsaWMgdG9TdHJpbmcoKTogc3RyaW5nIHtcbiAgICAgICAgcmV0dXJuICdLTm9kZS5FbGVtZW50JztcbiAgICB9XG59XG5cbmV4cG9ydCBjbGFzcyBBdHRyaWJ1dGUgZXh0ZW5kcyBLTm9kZSB7XG4gICAgcHVibGljIG5hbWU6IHN0cmluZztcbiAgICBwdWJsaWMgdmFsdWU6IHN0cmluZztcblxuICAgIGNvbnN0cnVjdG9yKG5hbWU6IHN0cmluZywgdmFsdWU6IHN0cmluZywgbGluZTogbnVtYmVyID0gMCkge1xuICAgICAgICBzdXBlcigpO1xuICAgICAgICB0aGlzLnR5cGUgPSAnYXR0cmlidXRlJztcbiAgICAgICAgdGhpcy5uYW1lID0gbmFtZTtcbiAgICAgICAgdGhpcy52YWx1ZSA9IHZhbHVlO1xuICAgICAgICB0aGlzLmxpbmUgPSBsaW5lO1xuICAgIH1cblxuICAgIHB1YmxpYyBhY2NlcHQ8Uj4odmlzaXRvcjogS05vZGVWaXNpdG9yPFI+LCBwYXJlbnQ/OiBOb2RlKTogUiB7XG4gICAgICAgIHJldHVybiB2aXNpdG9yLnZpc2l0QXR0cmlidXRlS05vZGUodGhpcywgcGFyZW50KTtcbiAgICB9XG5cbiAgICBwdWJsaWMgdG9TdHJpbmcoKTogc3RyaW5nIHtcbiAgICAgICAgcmV0dXJuICdLTm9kZS5BdHRyaWJ1dGUnO1xuICAgIH1cbn1cblxuZXhwb3J0IGNsYXNzIFRleHQgZXh0ZW5kcyBLTm9kZSB7XG4gICAgcHVibGljIHZhbHVlOiBzdHJpbmc7XG5cbiAgICBjb25zdHJ1Y3Rvcih2YWx1ZTogc3RyaW5nLCBsaW5lOiBudW1iZXIgPSAwKSB7XG4gICAgICAgIHN1cGVyKCk7XG4gICAgICAgIHRoaXMudHlwZSA9ICd0ZXh0JztcbiAgICAgICAgdGhpcy52YWx1ZSA9IHZhbHVlO1xuICAgICAgICB0aGlzLmxpbmUgPSBsaW5lO1xuICAgIH1cblxuICAgIHB1YmxpYyBhY2NlcHQ8Uj4odmlzaXRvcjogS05vZGVWaXNpdG9yPFI+LCBwYXJlbnQ/OiBOb2RlKTogUiB7XG4gICAgICAgIHJldHVybiB2aXNpdG9yLnZpc2l0VGV4dEtOb2RlKHRoaXMsIHBhcmVudCk7XG4gICAgfVxuXG4gICAgcHVibGljIHRvU3RyaW5nKCk6IHN0cmluZyB7XG4gICAgICAgIHJldHVybiAnS05vZGUuVGV4dCc7XG4gICAgfVxufVxuXG5leHBvcnQgY2xhc3MgQ29tbWVudCBleHRlbmRzIEtOb2RlIHtcbiAgICBwdWJsaWMgdmFsdWU6IHN0cmluZztcblxuICAgIGNvbnN0cnVjdG9yKHZhbHVlOiBzdHJpbmcsIGxpbmU6IG51bWJlciA9IDApIHtcbiAgICAgICAgc3VwZXIoKTtcbiAgICAgICAgdGhpcy50eXBlID0gJ2NvbW1lbnQnO1xuICAgICAgICB0aGlzLnZhbHVlID0gdmFsdWU7XG4gICAgICAgIHRoaXMubGluZSA9IGxpbmU7XG4gICAgfVxuXG4gICAgcHVibGljIGFjY2VwdDxSPih2aXNpdG9yOiBLTm9kZVZpc2l0b3I8Uj4sIHBhcmVudD86IE5vZGUpOiBSIHtcbiAgICAgICAgcmV0dXJuIHZpc2l0b3IudmlzaXRDb21tZW50S05vZGUodGhpcywgcGFyZW50KTtcbiAgICB9XG5cbiAgICBwdWJsaWMgdG9TdHJpbmcoKTogc3RyaW5nIHtcbiAgICAgICAgcmV0dXJuICdLTm9kZS5Db21tZW50JztcbiAgICB9XG59XG5cbmV4cG9ydCBjbGFzcyBEb2N0eXBlIGV4dGVuZHMgS05vZGUge1xuICAgIHB1YmxpYyB2YWx1ZTogc3RyaW5nO1xuXG4gICAgY29uc3RydWN0b3IodmFsdWU6IHN0cmluZywgbGluZTogbnVtYmVyID0gMCkge1xuICAgICAgICBzdXBlcigpO1xuICAgICAgICB0aGlzLnR5cGUgPSAnZG9jdHlwZSc7XG4gICAgICAgIHRoaXMudmFsdWUgPSB2YWx1ZTtcbiAgICAgICAgdGhpcy5saW5lID0gbGluZTtcbiAgICB9XG5cbiAgICBwdWJsaWMgYWNjZXB0PFI+KHZpc2l0b3I6IEtOb2RlVmlzaXRvcjxSPiwgcGFyZW50PzogTm9kZSk6IFIge1xuICAgICAgICByZXR1cm4gdmlzaXRvci52aXNpdERvY3R5cGVLTm9kZSh0aGlzLCBwYXJlbnQpO1xuICAgIH1cblxuICAgIHB1YmxpYyB0b1N0cmluZygpOiBzdHJpbmcge1xuICAgICAgICByZXR1cm4gJ0tOb2RlLkRvY3R5cGUnO1xuICAgIH1cbn1cblxuIiwiaW1wb3J0IHsgS2FzcGVyRXJyb3IsIEtFcnJvckNvZGUsIEtFcnJvckNvZGVUeXBlIH0gZnJvbSBcIi4vdHlwZXMvZXJyb3JcIjtcbmltcG9ydCAqIGFzIE5vZGUgZnJvbSBcIi4vdHlwZXMvbm9kZXNcIjtcbmltcG9ydCB7IFNlbGZDbG9zaW5nVGFncywgV2hpdGVTcGFjZXMgfSBmcm9tIFwiLi90eXBlcy90b2tlblwiO1xuXG5leHBvcnQgY2xhc3MgVGVtcGxhdGVQYXJzZXIge1xuICBwdWJsaWMgY3VycmVudDogbnVtYmVyO1xuICBwdWJsaWMgbGluZTogbnVtYmVyO1xuICBwdWJsaWMgY29sOiBudW1iZXI7XG4gIHB1YmxpYyBzb3VyY2U6IHN0cmluZztcbiAgcHVibGljIG5vZGVzOiBOb2RlLktOb2RlW107XG5cbiAgcHVibGljIHBhcnNlKHNvdXJjZTogc3RyaW5nKTogTm9kZS5LTm9kZVtdIHtcbiAgICB0aGlzLmN1cnJlbnQgPSAwO1xuICAgIHRoaXMubGluZSA9IDE7XG4gICAgdGhpcy5jb2wgPSAxO1xuICAgIHRoaXMuc291cmNlID0gc291cmNlO1xuICAgIHRoaXMubm9kZXMgPSBbXTtcblxuICAgIHdoaWxlICghdGhpcy5lb2YoKSkge1xuICAgICAgY29uc3Qgbm9kZSA9IHRoaXMubm9kZSgpO1xuICAgICAgaWYgKG5vZGUgPT09IG51bGwpIHtcbiAgICAgICAgY29udGludWU7XG4gICAgICB9XG4gICAgICB0aGlzLm5vZGVzLnB1c2gobm9kZSk7XG4gICAgfVxuICAgIHRoaXMuc291cmNlID0gXCJcIjtcbiAgICByZXR1cm4gdGhpcy5ub2RlcztcbiAgfVxuXG4gIHByaXZhdGUgbWF0Y2godGV4dDogc3RyaW5nKTogYm9vbGVhbiB7XG4gICAgaWYgKCF0aGlzLmNoZWNrKHRleHQpKSByZXR1cm4gZmFsc2U7XG4gICAgdGhpcy5jdXJyZW50ICs9IHRleHQubGVuZ3RoO1xuICAgIHRoaXMuY29sICs9IHRleHQubGVuZ3RoO1xuICAgIHJldHVybiB0cnVlO1xuICB9XG5cbiAgcHJpdmF0ZSBhZHZhbmNlKGVvZkVycm9yOiBzdHJpbmcgPSBcIlwiKTogdm9pZCB7XG4gICAgaWYgKHRoaXMuZW9mKCkpIHtcbiAgICAgIHRoaXMuZXJyb3IoS0Vycm9yQ29kZS5VTkVYUEVDVEVEX0VPRiwgeyBlb2ZFcnJvcjogZW9mRXJyb3IgfSk7XG4gICAgfVxuICAgIGlmICh0aGlzLnNvdXJjZVt0aGlzLmN1cnJlbnRdID09PSBcIlxcblwiKSB7XG4gICAgICB0aGlzLmxpbmUgKz0gMTtcbiAgICAgIHRoaXMuY29sID0gMDtcbiAgICB9XG4gICAgdGhpcy5jdXJyZW50Kys7XG4gICAgdGhpcy5jb2wrKztcbiAgfVxuXG4gIHByaXZhdGUgY2hlY2sodGV4dDogc3RyaW5nKTogYm9vbGVhbiB7XG4gICAgcmV0dXJuIHRoaXMuc291cmNlLnN0YXJ0c1dpdGgodGV4dCwgdGhpcy5jdXJyZW50KTtcbiAgfVxuXG4gIHByaXZhdGUgZW9mKCk6IGJvb2xlYW4ge1xuICAgIHJldHVybiB0aGlzLmN1cnJlbnQgPj0gdGhpcy5zb3VyY2UubGVuZ3RoO1xuICB9XG5cbiAgcHJpdmF0ZSBlcnJvcihjb2RlOiBLRXJyb3JDb2RlVHlwZSwgYXJnczogYW55ID0ge30pOiBhbnkge1xuICAgIHRocm93IG5ldyBLYXNwZXJFcnJvcihjb2RlLCBhcmdzLCB7IGxpbmU6IHRoaXMubGluZSwgY29sOiB0aGlzLmNvbCwgc291cmNlOiB0aGlzLnNvdXJjZSB9KTtcbiAgfVxuXG4gIHByaXZhdGUgbm9kZSgpOiBOb2RlLktOb2RlIHtcbiAgICB0aGlzLndoaXRlc3BhY2UoKTtcbiAgICBsZXQgbm9kZTogTm9kZS5LTm9kZTtcblxuICAgIGlmICh0aGlzLm1hdGNoKFwiPC9cIikpIHtcbiAgICAgIHRoaXMuZXJyb3IoS0Vycm9yQ29kZS5VTkVYUEVDVEVEX0NMT1NJTkdfVEFHKTtcbiAgICB9XG5cbiAgICBpZiAodGhpcy5tYXRjaChcIjwhLS1cIikpIHtcbiAgICAgIG5vZGUgPSB0aGlzLmNvbW1lbnQoKTtcbiAgICB9IGVsc2UgaWYgKHRoaXMubWF0Y2goXCI8IWRvY3R5cGVcIikgfHwgdGhpcy5tYXRjaChcIjwhRE9DVFlQRVwiKSkge1xuICAgICAgbm9kZSA9IHRoaXMuZG9jdHlwZSgpO1xuICAgIH0gZWxzZSBpZiAodGhpcy5tYXRjaChcIjxcIikpIHtcbiAgICAgIG5vZGUgPSB0aGlzLmVsZW1lbnQoKTtcbiAgICB9IGVsc2Uge1xuICAgICAgbm9kZSA9IHRoaXMudGV4dCgpO1xuICAgIH1cblxuICAgIHRoaXMud2hpdGVzcGFjZSgpO1xuICAgIHJldHVybiBub2RlO1xuICB9XG5cbiAgcHJpdmF0ZSBjb21tZW50KCk6IG51bGwge1xuICAgIHdoaWxlICghdGhpcy5tYXRjaChcIi0tPlwiKSkgdGhpcy5hZHZhbmNlKFwiRXhwZWN0ZWQgY29tbWVudCBjbG9zaW5nICctLT4nXCIpO1xuICAgIHJldHVybiBudWxsO1xuICB9XG5cbiAgcHJpdmF0ZSBkb2N0eXBlKCk6IE5vZGUuS05vZGUge1xuICAgIGNvbnN0IHN0YXJ0ID0gdGhpcy5jdXJyZW50O1xuICAgIGRvIHtcbiAgICAgIHRoaXMuYWR2YW5jZShcIkV4cGVjdGVkIGNsb3NpbmcgZG9jdHlwZVwiKTtcbiAgICB9IHdoaWxlICghdGhpcy5tYXRjaChgPmApKTtcbiAgICBjb25zdCBkb2N0eXBlID0gdGhpcy5zb3VyY2Uuc2xpY2Uoc3RhcnQsIHRoaXMuY3VycmVudCAtIDEpLnRyaW0oKTtcbiAgICByZXR1cm4gbmV3IE5vZGUuRG9jdHlwZShkb2N0eXBlLCB0aGlzLmxpbmUpO1xuICB9XG5cbiAgcHJpdmF0ZSBlbGVtZW50KCk6IE5vZGUuS05vZGUge1xuICAgIGNvbnN0IGxpbmUgPSB0aGlzLmxpbmU7XG4gICAgY29uc3QgbmFtZSA9IHRoaXMuaWRlbnRpZmllcihcIi9cIiwgXCI+XCIpO1xuICAgIGlmICghbmFtZSkge1xuICAgICAgdGhpcy5lcnJvcihLRXJyb3JDb2RlLkVYUEVDVEVEX1RBR19OQU1FKTtcbiAgICB9XG5cbiAgICBjb25zdCBhdHRyaWJ1dGVzID0gdGhpcy5hdHRyaWJ1dGVzKCk7XG5cbiAgICBpZiAoXG4gICAgICB0aGlzLm1hdGNoKFwiLz5cIikgfHxcbiAgICAgIChTZWxmQ2xvc2luZ1RhZ3MuaW5jbHVkZXMobmFtZSkgJiYgdGhpcy5tYXRjaChcIj5cIikpXG4gICAgKSB7XG4gICAgICByZXR1cm4gbmV3IE5vZGUuRWxlbWVudChuYW1lLCBhdHRyaWJ1dGVzLCBbXSwgdHJ1ZSwgbGluZSk7XG4gICAgfVxuXG4gICAgaWYgKCF0aGlzLm1hdGNoKFwiPlwiKSkge1xuICAgICAgdGhpcy5lcnJvcihLRXJyb3JDb2RlLkVYUEVDVEVEX0NMT1NJTkdfQlJBQ0tFVCk7XG4gICAgfVxuXG4gICAgbGV0IGNoaWxkcmVuOiBOb2RlLktOb2RlW10gPSBbXTtcbiAgICB0aGlzLndoaXRlc3BhY2UoKTtcbiAgICBpZiAoIXRoaXMuY2hlY2soXCI8L1wiKSkge1xuICAgICAgY2hpbGRyZW4gPSB0aGlzLmNoaWxkcmVuKG5hbWUpO1xuICAgIH1cblxuICAgIHRoaXMuY2xvc2UobmFtZSk7XG4gICAgcmV0dXJuIG5ldyBOb2RlLkVsZW1lbnQobmFtZSwgYXR0cmlidXRlcywgY2hpbGRyZW4sIGZhbHNlLCBsaW5lKTtcbiAgfVxuXG4gIHByaXZhdGUgY2xvc2UobmFtZTogc3RyaW5nKTogdm9pZCB7XG4gICAgaWYgKCF0aGlzLm1hdGNoKFwiPC9cIikpIHtcbiAgICAgIHRoaXMuZXJyb3IoS0Vycm9yQ29kZS5FWFBFQ1RFRF9DTE9TSU5HX1RBRywgeyBuYW1lOiBuYW1lIH0pO1xuICAgIH1cbiAgICBpZiAoIXRoaXMubWF0Y2gobmFtZSkpIHtcbiAgICAgIHRoaXMuZXJyb3IoS0Vycm9yQ29kZS5FWFBFQ1RFRF9DTE9TSU5HX1RBRywgeyBuYW1lOiBuYW1lIH0pO1xuICAgIH1cbiAgICB0aGlzLndoaXRlc3BhY2UoKTtcbiAgICBpZiAoIXRoaXMubWF0Y2goXCI+XCIpKSB7XG4gICAgICB0aGlzLmVycm9yKEtFcnJvckNvZGUuRVhQRUNURURfQ0xPU0lOR19UQUcsIHsgbmFtZTogbmFtZSB9KTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIGNoaWxkcmVuKHBhcmVudDogc3RyaW5nKTogTm9kZS5LTm9kZVtdIHtcbiAgICBjb25zdCBjaGlsZHJlbjogTm9kZS5LTm9kZVtdID0gW107XG4gICAgZG8ge1xuICAgICAgaWYgKHRoaXMuZW9mKCkpIHtcbiAgICAgICAgdGhpcy5lcnJvcihLRXJyb3JDb2RlLkVYUEVDVEVEX0NMT1NJTkdfVEFHLCB7IG5hbWU6IHBhcmVudCB9KTtcbiAgICAgIH1cbiAgICAgIGNvbnN0IG5vZGUgPSB0aGlzLm5vZGUoKTtcbiAgICAgIGlmIChub2RlID09PSBudWxsKSB7XG4gICAgICAgIGNvbnRpbnVlO1xuICAgICAgfVxuICAgICAgY2hpbGRyZW4ucHVzaChub2RlKTtcbiAgICB9IHdoaWxlICghdGhpcy5jaGVjayhgPC9gKSk7XG5cbiAgICByZXR1cm4gY2hpbGRyZW47XG4gIH1cblxuICBwcml2YXRlIGF0dHJpYnV0ZXMoKTogTm9kZS5BdHRyaWJ1dGVbXSB7XG4gICAgY29uc3QgYXR0cmlidXRlczogTm9kZS5BdHRyaWJ1dGVbXSA9IFtdO1xuICAgIHdoaWxlICghdGhpcy5jaGVjayhcIj5cIikgJiYgIXRoaXMuY2hlY2soXCIvPlwiKSAmJiAhdGhpcy5lb2YoKSkge1xuICAgICAgdGhpcy53aGl0ZXNwYWNlKCk7XG4gICAgICBjb25zdCBsaW5lID0gdGhpcy5saW5lO1xuICAgICAgY29uc3QgbmFtZSA9IHRoaXMuaWRlbnRpZmllcihcIj1cIiwgXCI+XCIsIFwiLz5cIik7XG4gICAgICBpZiAoIW5hbWUpIHtcbiAgICAgICAgdGhpcy5lcnJvcihLRXJyb3JDb2RlLkJMQU5LX0FUVFJJQlVURV9OQU1FKTtcbiAgICAgIH1cbiAgICAgIHRoaXMud2hpdGVzcGFjZSgpO1xuICAgICAgbGV0IHZhbHVlID0gXCJcIjtcbiAgICAgIGlmICh0aGlzLm1hdGNoKFwiPVwiKSkge1xuICAgICAgICB0aGlzLndoaXRlc3BhY2UoKTtcbiAgICAgICAgaWYgKHRoaXMubWF0Y2goXCInXCIpKSB7XG4gICAgICAgICAgdmFsdWUgPSB0aGlzLmRlY29kZUVudGl0aWVzKHRoaXMuc3RyaW5nKFwiJ1wiKSk7XG4gICAgICAgIH0gZWxzZSBpZiAodGhpcy5tYXRjaCgnXCInKSkge1xuICAgICAgICAgIHZhbHVlID0gdGhpcy5kZWNvZGVFbnRpdGllcyh0aGlzLnN0cmluZygnXCInKSk7XG4gICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgdmFsdWUgPSB0aGlzLmRlY29kZUVudGl0aWVzKHRoaXMuaWRlbnRpZmllcihcIj5cIiwgXCIvPlwiKSk7XG4gICAgICAgIH1cbiAgICAgIH1cbiAgICAgIHRoaXMud2hpdGVzcGFjZSgpO1xuICAgICAgYXR0cmlidXRlcy5wdXNoKG5ldyBOb2RlLkF0dHJpYnV0ZShuYW1lLCB2YWx1ZSwgbGluZSkpO1xuICAgIH1cbiAgICByZXR1cm4gYXR0cmlidXRlcztcbiAgfVxuXG4gIHByaXZhdGUgdGV4dCgpOiBOb2RlLktOb2RlIHtcbiAgICBjb25zdCBzdGFydCA9IHRoaXMuY3VycmVudDtcbiAgICBjb25zdCBsaW5lID0gdGhpcy5saW5lO1xuICAgIGxldCBkZXB0aCA9IDA7XG4gICAgd2hpbGUgKCF0aGlzLmVvZigpKSB7XG4gICAgICBpZiAodGhpcy5tYXRjaChcInt7XCIpKSB7IGRlcHRoKys7IGNvbnRpbnVlOyB9XG4gICAgICBpZiAoZGVwdGggPiAwICYmIHRoaXMubWF0Y2goXCJ9fVwiKSkgeyBkZXB0aC0tOyBjb250aW51ZTsgfVxuICAgICAgaWYgKGRlcHRoID09PSAwICYmIHRoaXMuY2hlY2soXCI8XCIpKSB7IGJyZWFrOyB9XG4gICAgICB0aGlzLmFkdmFuY2UoKTtcbiAgICB9XG4gICAgY29uc3QgcmF3ID0gdGhpcy5zb3VyY2Uuc2xpY2Uoc3RhcnQsIHRoaXMuY3VycmVudCkudHJpbSgpO1xuICAgIGlmICghcmF3KSB7XG4gICAgICByZXR1cm4gbnVsbDtcbiAgICB9XG4gICAgcmV0dXJuIG5ldyBOb2RlLlRleHQodGhpcy5kZWNvZGVFbnRpdGllcyhyYXcpLCBsaW5lKTtcbiAgfVxuXG4gIHByaXZhdGUgZGVjb2RlRW50aXRpZXModGV4dDogc3RyaW5nKTogc3RyaW5nIHtcbiAgICBpZiAoIXRleHQuaW5jbHVkZXMoXCImXCIpKSByZXR1cm4gdGV4dDtcbiAgICByZXR1cm4gdGV4dFxuICAgICAgLnJlcGxhY2UoLyZuYnNwOy9nLCBcIlxcdTAwYTBcIilcbiAgICAgIC5yZXBsYWNlKC8mbHQ7L2csIFwiPFwiKVxuICAgICAgLnJlcGxhY2UoLyZndDsvZywgXCI+XCIpXG4gICAgICAucmVwbGFjZSgvJnF1b3Q7L2csICdcIicpXG4gICAgICAucmVwbGFjZSgvJmFwb3M7L2csIFwiJ1wiKVxuICAgICAgLnJlcGxhY2UoLyZhbXA7L2csIFwiJlwiKTsgLy8gbXVzdCBiZSBsYXN0IHRvIGF2b2lkIGRvdWJsZS1kZWNvZGluZ1xuICB9XG5cbiAgcHJpdmF0ZSB3aGl0ZXNwYWNlKCk6IHZvaWQge1xuICAgIHdoaWxlICgoV2hpdGVTcGFjZXMgYXMgcmVhZG9ubHkgc3RyaW5nW10pLmluY2x1ZGVzKHRoaXMuc291cmNlW3RoaXMuY3VycmVudF0pKSB0aGlzLmFkdmFuY2UoKTtcbiAgfVxuXG4gIHByaXZhdGUgaWRlbnRpZmllciguLi5jbG9zaW5nOiBzdHJpbmdbXSk6IHN0cmluZyB7XG4gICAgdGhpcy53aGl0ZXNwYWNlKCk7XG4gICAgY29uc3Qgc3RhcnQgPSB0aGlzLmN1cnJlbnQ7XG4gICAgY29uc3QgbWVzc2FnZSA9IGBFeHBlY3RlZCBjbG9zaW5nICR7Y2xvc2luZ31gO1xuICAgIGNvbnN0IGF0RGVsaW1pdGVyID0gKGNoYXI6IHN0cmluZykgPT4gdGhpcy5jaGVjayhjaGFyKTtcbiAgICB3aGlsZSAoIShXaGl0ZVNwYWNlcyBhcyByZWFkb25seSBzdHJpbmdbXSkuaW5jbHVkZXModGhpcy5zb3VyY2VbdGhpcy5jdXJyZW50XSkgJiZcbiAgICAgICAgICAgIWNsb3Npbmcuc29tZShhdERlbGltaXRlcikpIHRoaXMuYWR2YW5jZShtZXNzYWdlKTtcbiAgICBjb25zdCBuYW1lID0gdGhpcy5zb3VyY2Uuc2xpY2Uoc3RhcnQsIHRoaXMuY3VycmVudCkudHJpbSgpO1xuICAgIHRoaXMud2hpdGVzcGFjZSgpO1xuICAgIHJldHVybiBuYW1lO1xuICB9XG5cbiAgcHJpdmF0ZSBzdHJpbmcoY2xvc2luZzogc3RyaW5nKTogc3RyaW5nIHtcbiAgICBjb25zdCBzdGFydCA9IHRoaXMuY3VycmVudDtcbiAgICBjb25zdCBtZXNzYWdlID0gYEV4cGVjdGVkIGNsb3NpbmcgJHtjbG9zaW5nfWA7XG4gICAgd2hpbGUgKCF0aGlzLm1hdGNoKGNsb3NpbmcpKSB0aGlzLmFkdmFuY2UobWVzc2FnZSk7XG4gICAgcmV0dXJuIHRoaXMuc291cmNlLnNsaWNlKHN0YXJ0LCB0aGlzLmN1cnJlbnQgLSAxKTtcbiAgfVxufVxuIiwiaW1wb3J0IHsgcmVmcmVzaENvbXBvbmVudCwgdHlwZSBDb21wb25lbnQgfSBmcm9tIFwiLi9jb21wb25lbnRcIjtcbmltcG9ydCB0eXBlIHsgQm91bmRhcnkgfSBmcm9tIFwiLi9ib3VuZGFyeVwiO1xuaW1wb3J0IHsgaGFuZGxlRXJyb3IgfSBmcm9tIFwiLi9lcnJvci1oYW5kbGVyXCI7XG5cbnR5cGUgQmluZGluZyA9ICgoKSA9PiB2b2lkKSAmIHsgcnVuPzogKCkgPT4gdm9pZCB9O1xuZXhwb3J0IGludGVyZmFjZSBCb3VuZE5vZGUgZXh0ZW5kcyBOb2RlIHtcbiAgJGthc3BlckVmZmVjdHM/OiBCaW5kaW5nW10gfCBudWxsO1xuICAka2FzcGVyUmVmcmVzaD86ICgpID0+IHZvaWQ7XG4gICRrYXNwZXJFbmQ/OiBDb21tZW50O1xuICAka2FzcGVySW5zdGFuY2U/OiBDb21wb25lbnQ7XG59XG5cbmV4cG9ydCBmdW5jdGlvbiB0cmFja0VmZmVjdChub2RlOiBCb3VuZE5vZGUsIHN0b3A6IEJpbmRpbmcpIHtcbiAgLy8gSW5pdGlhbCBldmFsdWF0aW9uIGNhbiBzeW5jaHJvbm91c2x5IHJlcGxhY2UgdGhlIGNvbnRhaW5pbmcgYXBwLlxuICBpZiAobm9kZS4ka2FzcGVyRWZmZWN0cyA9PT0gbnVsbCkgcmV0dXJuIHN0b3AoKTtcbiAgKG5vZGUuJGthc3BlckVmZmVjdHMgPz89IFtdKS5wdXNoKHN0b3ApO1xufVxuXG5leHBvcnQgZnVuY3Rpb24gdHJhY2tCb3VuZGFyeShib3VuZGFyeTogQm91bmRhcnksIHNldHVwOiAoKSA9PiBCaW5kaW5nKSB7XG4gIC8vIEEgY2hpbGQgbW91bnQgY2FuIHN5bmNocm9ub3VzbHkgdGVhciBkb3duIHRoZSBsaXN0IGJlZm9yZSBzZXR1cCByZXR1cm5zLlxuICBjb25zdCBzdGFydDogQm91bmROb2RlID0gYm91bmRhcnkuc3RhcnQ7XG4gIGxldCBzdG9wOiBCaW5kaW5nIHwgdW5kZWZpbmVkID0gdW5kZWZpbmVkO1xuICB0cmFja0VmZmVjdChzdGFydCwgKCkgPT4ge1xuICAgIGJvdW5kYXJ5LmRpc3Bvc2VkID0gdHJ1ZTtcbiAgICBzdG9wPy4oKTtcbiAgfSk7XG4gIHN0b3AgPSBzZXR1cCgpO1xuICBpZiAoYm91bmRhcnkuZGlzcG9zZWQpIHJldHVybiBzdG9wKCk7XG4gIHN0YXJ0LiRrYXNwZXJSZWZyZXNoID0gc3RvcC5ydW47XG4gIHN0YXJ0LiRrYXNwZXJFbmQgPSBib3VuZGFyeS5lbmQ7XG59XG5cbmV4cG9ydCBmdW5jdGlvbiByZWZyZXNoTm9kZShub2RlOiBCb3VuZE5vZGUpIHtcbiAgaWYgKG5vZGUuJGthc3Blckluc3RhbmNlICYmIG5vZGUuJGthc3BlclJlZnJlc2gpIHtcbiAgICByZWZyZXNoQ29tcG9uZW50KG5vZGUuJGthc3Blckluc3RhbmNlLCAoKSA9PiByZWZyZXNoQmluZGluZ3Mobm9kZSkpO1xuICB9IGVsc2UgcmVmcmVzaEJpbmRpbmdzKG5vZGUpO1xufVxuXG5mdW5jdGlvbiByZWZyZXNoQmluZGluZ3Mobm9kZTogQm91bmROb2RlKSB7XG4gIG5vZGUuJGthc3BlclJlZnJlc2g/LigpO1xuICBub2RlLiRrYXNwZXJFZmZlY3RzPy5mb3JFYWNoKHN0b3AgPT4gc3RvcC5ydW4/LigpKTtcbiAgaWYgKG5vZGUuZmlyc3RDaGlsZCkgcmVmcmVzaENoaWxkcmVuKG5vZGUuZmlyc3RDaGlsZCk7XG59XG5cbmV4cG9ydCBmdW5jdGlvbiByZWZyZXNoQ2hpbGRyZW4oY2hpbGQ6IEJvdW5kTm9kZSB8IG51bGwsIGVuZD86IE5vZGUpIHtcbiAgd2hpbGUgKGNoaWxkICYmIGNoaWxkICE9PSBlbmQpIHtcbiAgICAvLyBUaGUgc3RydWN0dXJhbCBlZmZlY3QgcmVmcmVzaGVzIGl0cyBvd24gcmFuZ2UuIFZpc2l0aW5nIGl0IGhlcmUgdG9vXG4gICAgLy8gd291bGQgcnVuIGJpbmRpbmdzIHdpdGggc3RhbGUgbG9vcCB2YXJpYWJsZXMgYmVmb3JlIHJlY29uY2lsaWF0aW9uLlxuICAgIGNvbnN0IG5leHQgPSAoY2hpbGQuJGthc3BlckVuZCA/PyBjaGlsZCkubmV4dFNpYmxpbmc7XG4gICAgcmVmcmVzaE5vZGUoY2hpbGQpO1xuICAgIGNoaWxkID0gbmV4dDtcbiAgfVxufVxuXG5leHBvcnQgZnVuY3Rpb24gZGVzdHJveUluc3RhbmNlKG5vZGU6IEJvdW5kTm9kZSkge1xuICBjb25zdCBpbnN0YW5jZSA9IG5vZGUuJGthc3Blckluc3RhbmNlO1xuICBpZiAoIWluc3RhbmNlKSByZXR1cm47XG4gIGRlbGV0ZSBub2RlLiRrYXNwZXJJbnN0YW5jZTtcbiAgaW5zdGFuY2UuJHJlbmRlciA9IHVuZGVmaW5lZDtcbiAgdHJ5IHtcbiAgICBpbnN0YW5jZS5vbkRlc3Ryb3k/LigpO1xuICB9IGNhdGNoIChlcnJvcikge1xuICAgIGhhbmRsZUVycm9yKGVycm9yLCBcInJlbmRlclwiLCBpbnN0YW5jZSk7XG4gIH0gZmluYWxseSB7XG4gICAgaW5zdGFuY2UuJGFib3J0Q29udHJvbGxlcj8uYWJvcnQoKTtcbiAgfVxufVxuXG5leHBvcnQgZnVuY3Rpb24gY2xlYXJCb3VuZGFyeShib3VuZGFyeTogQm91bmRhcnkpIHtcbiAgZm9yIChjb25zdCBjaGlsZCBvZiBib3VuZGFyeS5ub2RlcygpKSBkZXN0cm95Tm9kZShjaGlsZCk7XG4gIGJvdW5kYXJ5LmNsZWFyKCk7XG59XG5cbmV4cG9ydCBmdW5jdGlvbiBkZXN0cm95Tm9kZShub2RlOiBCb3VuZE5vZGUpIHtcbiAgY29uc3QgZWZmZWN0cyA9IG5vZGUuJGthc3BlckVmZmVjdHM7XG4gIGlmIChlZmZlY3RzID09PSBudWxsKSByZXR1cm47XG4gIG5vZGUuJGthc3BlckVmZmVjdHMgPSBudWxsO1xuICAvLyBIb29rcyBtYXkgcmVtb3ZlIHRoZWlyIG93biBob3N0IG9yIHNpYmxpbmdzIGZyb20gYSBsaXZlIE5vZGVMaXN0LlxuICBjb25zdCBjaGlsZHJlbiA9IG5vZGUuZmlyc3RDaGlsZCAmJiBBcnJheS5mcm9tKG5vZGUuY2hpbGROb2Rlcyk7XG4gIGRlc3Ryb3lJbnN0YW5jZShub2RlKTtcbiAgaWYgKGVmZmVjdHMpIGZvciAoY29uc3Qgc3RvcCBvZiBlZmZlY3RzKSBzdG9wKCk7XG4gIGlmIChub2RlLiRrYXNwZXJSZWZyZXNoKSBkZWxldGUgbm9kZS4ka2FzcGVyUmVmcmVzaDtcbiAgaWYgKG5vZGUuJGthc3BlckVuZCkgZGVsZXRlIG5vZGUuJGthc3BlckVuZDtcbiAgLy8gVjggY2FuIHJldGFpbiBhIGZvckVhY2ggcmVjZWl2ZXIgaW4gdGhlIHN0YWNrIG9mIGFuIGFib3J0IHJlYXNvbi5cbiAgaWYgKGNoaWxkcmVuKSBmb3IgKGNvbnN0IGNoaWxkIG9mIGNoaWxkcmVuKSBkZXN0cm95Tm9kZShjaGlsZCk7XG59XG4iLCJpbXBvcnQgeyBDb21wb25lbnQsIENvbXBvbmVudENsYXNzIH0gZnJvbSBcIi4vY29tcG9uZW50XCI7XG5pbXBvcnQgeyBoYW5kbGVFcnJvciB9IGZyb20gXCIuL2Vycm9yLWhhbmRsZXJcIjtcbmltcG9ydCB7IEthc3BlckVycm9yLCBLRXJyb3JDb2RlIH0gZnJvbSBcIi4vdHlwZXMvZXJyb3JcIjtcbmltcG9ydCB0eXBlIHsgS05vZGUsIEVsZW1lbnQsIEF0dHJpYnV0ZSB9IGZyb20gXCIuL3R5cGVzL25vZGVzXCI7XG5cbnR5cGUgR3VhcmQgPSAoKSA9PiBQcm9taXNlPGJvb2xlYW4+O1xuXG5leHBvcnQgaW50ZXJmYWNlIFJvdXRlQ29uZmlnIHtcbiAgcGF0aDogc3RyaW5nO1xuICBjb21wb25lbnQ6IENvbXBvbmVudENsYXNzO1xuICBndWFyZD86IEd1YXJkO1xuICBwYXJlbnRHdWFyZHM/OiByZWFkb25seSBHdWFyZFtdO1xufVxuXG5leHBvcnQgZnVuY3Rpb24gdGVtcGxhdGVSb3V0ZXMoY2hpbGRyZW46IEtOb2RlW10sIHJlc29sdmU6IChzb3VyY2U6IHN0cmluZykgPT4gYW55LCBwYXJlbnRzOiBHdWFyZFtdID0gW10pOiBSb3V0ZUNvbmZpZ1tdIHtcbiAgY29uc3Qgcm91dGVzOiBSb3V0ZUNvbmZpZ1tdID0gW107XG4gIGNvbnN0IGd1YXJkRm9yID0gKGF0dHI6IEF0dHJpYnV0ZSk6IEd1YXJkID0+IHtcbiAgICBjb25zdCBndWFyZCA9IHJlc29sdmUoYXR0ci52YWx1ZSk7XG4gICAgaWYgKHR5cGVvZiBndWFyZCAhPT0gXCJmdW5jdGlvblwiKSB7XG4gICAgICB0aHJvdyBuZXcgS2FzcGVyRXJyb3IoS0Vycm9yQ29kZS5SVU5USU1FX0VSUk9SLCB7IG1lc3NhZ2U6IGBFeHBlY3RlZCBhIGZ1bmN0aW9uIGZvciAke2F0dHIubmFtZX09XCIke2F0dHIudmFsdWV9XCJgIH0pO1xuICAgIH1cbiAgICByZXR1cm4gZ3VhcmQ7XG4gIH07XG4gIGZvciAoY29uc3QgY2hpbGQgb2YgY2hpbGRyZW4pIHtcbiAgICBpZiAoY2hpbGQudHlwZSAhPT0gXCJlbGVtZW50XCIpIGNvbnRpbnVlO1xuICAgIGNvbnN0IG5vZGUgPSBjaGlsZCBhcyBFbGVtZW50O1xuICAgIGNvbnN0IGF0dHIgPSAobmFtZTogc3RyaW5nKSA9PiAobm9kZS5hdHRyaWJ1dGVzIGFzIEF0dHJpYnV0ZVtdKS5maW5kKGEgPT4gYS5uYW1lID09PSBuYW1lKTtcbiAgICBpZiAobm9kZS5uYW1lID09PSBcImd1YXJkXCIpIHtcbiAgICAgIGNvbnN0IGNoZWNrID0gYXR0cihcIkBjaGVja1wiKTtcbiAgICAgIGlmICghY2hlY2spIHRocm93IG5ldyBLYXNwZXJFcnJvcihLRXJyb3JDb2RlLk1JU1NJTkdfUkVRVUlSRURfQVRUUiwgeyBtZXNzYWdlOiBcIjxndWFyZD4gcmVxdWlyZXMgQGNoZWNrIGF0dHJpYnV0ZS5cIiB9KTtcbiAgICAgIHJvdXRlcy5wdXNoKC4uLnRlbXBsYXRlUm91dGVzKG5vZGUuY2hpbGRyZW4sIHJlc29sdmUsIFsuLi5wYXJlbnRzLCBndWFyZEZvcihjaGVjayldKSk7XG4gICAgfSBlbHNlIGlmIChub2RlLm5hbWUgPT09IFwicm91dGVcIikge1xuICAgICAgY29uc3QgcGF0aCA9IGF0dHIoXCJAcGF0aFwiKSwgY29tcG9uZW50ID0gYXR0cihcIkBjb21wb25lbnRcIiksIGd1YXJkID0gYXR0cihcIkBndWFyZFwiKTtcbiAgICAgIGlmICghcGF0aCB8fCAhY29tcG9uZW50KSB0aHJvdyBuZXcgS2FzcGVyRXJyb3IoS0Vycm9yQ29kZS5NSVNTSU5HX1JFUVVJUkVEX0FUVFIsIHsgbWVzc2FnZTogXCI8cm91dGU+IHJlcXVpcmVzIEBwYXRoIGFuZCBAY29tcG9uZW50IGF0dHJpYnV0ZXMuXCIgfSk7XG4gICAgICByb3V0ZXMucHVzaCh7XG4gICAgICAgIHBhdGg6IHBhdGgudmFsdWUsIGNvbXBvbmVudDogcmVzb2x2ZShjb21wb25lbnQudmFsdWUpLFxuICAgICAgICBwYXJlbnRHdWFyZHM6IGd1YXJkID8gcGFyZW50cyA6IHBhcmVudHMuc2xpY2UoMCwgLTEpLFxuICAgICAgICBndWFyZDogZ3VhcmQgPyBndWFyZEZvcihndWFyZCkgOiBwYXJlbnRzW3BhcmVudHMubGVuZ3RoIC0gMV0sXG4gICAgICB9KTtcbiAgICB9XG4gIH1cbiAgcmV0dXJuIHJvdXRlcztcbn1cblxuZXhwb3J0IGZ1bmN0aW9uIG5hdmlnYXRlKHBhdGg6IHN0cmluZyk6IHZvaWQge1xuICBoaXN0b3J5LnB1c2hTdGF0ZShudWxsLCBcIlwiLCBwYXRoKTtcbiAgd2luZG93LmRpc3BhdGNoRXZlbnQobmV3IFBvcFN0YXRlRXZlbnQoXCJwb3BzdGF0ZVwiKSk7XG59XG5cbmV4cG9ydCBmdW5jdGlvbiBtYXRjaFBhdGgocGF0dGVybjogc3RyaW5nLCBwYXRobmFtZTogc3RyaW5nKTogUmVjb3JkPHN0cmluZywgc3RyaW5nPiB8IG51bGwge1xuICBpZiAocGF0dGVybiA9PT0gXCIqXCIpIHJldHVybiB7fTtcbiAgY29uc3QgcGF0dGVyblBhcnRzID0gcGF0dGVybi5zcGxpdChcIi9cIikuZmlsdGVyKEJvb2xlYW4pO1xuICBjb25zdCBwYXRoUGFydHMgPSBwYXRobmFtZS5zcGxpdChcIi9cIikuZmlsdGVyKEJvb2xlYW4pO1xuICBpZiAocGF0dGVyblBhcnRzLmxlbmd0aCAhPT0gcGF0aFBhcnRzLmxlbmd0aCkgcmV0dXJuIG51bGw7XG4gIGNvbnN0IHBhcmFtczogUmVjb3JkPHN0cmluZywgc3RyaW5nPiA9IHt9O1xuICBmb3IgKGxldCBpID0gMDsgaSA8IHBhdHRlcm5QYXJ0cy5sZW5ndGg7IGkrKykge1xuICAgIGlmIChwYXR0ZXJuUGFydHNbaV0uc3RhcnRzV2l0aChcIjpcIikpIHtcbiAgICAgIHBhcmFtc1twYXR0ZXJuUGFydHNbaV0uc2xpY2UoMSldID0gcGF0aFBhcnRzW2ldO1xuICAgIH0gZWxzZSBpZiAocGF0dGVyblBhcnRzW2ldICE9PSBwYXRoUGFydHNbaV0pIHtcbiAgICAgIHJldHVybiBudWxsO1xuICAgIH1cbiAgfVxuICByZXR1cm4gcGFyYW1zO1xufVxuXG5leHBvcnQgY2xhc3MgUm91dGVyIGV4dGVuZHMgQ29tcG9uZW50IHtcbiAgcHJpdmF0ZSBuYXZpZ2F0aW9uID0gMDtcbiAgcHJpdmF0ZSByb3V0ZXM6IFJvdXRlQ29uZmlnW10gPSBbXTtcblxuICBzZXRSb3V0ZXMocm91dGVzOiBSb3V0ZUNvbmZpZ1tdKTogdm9pZCB7XG4gICAgdGhpcy5yb3V0ZXMgPSByb3V0ZXM7XG4gIH1cblxuICBvbk1vdW50KCk6IHZvaWQge1xuICAgIHdpbmRvdy5hZGRFdmVudExpc3RlbmVyKFwicG9wc3RhdGVcIiwgKCkgPT4gdGhpcy5fbmF2aWdhdGUoKSwge1xuICAgICAgc2lnbmFsOiB0aGlzLiRhYm9ydENvbnRyb2xsZXIuc2lnbmFsLFxuICAgIH0pO1xuICAgIHRoaXMuX25hdmlnYXRlKCk7XG4gIH1cblxuICBwcml2YXRlIGFzeW5jIF9uYXZpZ2F0ZSgpOiBQcm9taXNlPHZvaWQ+IHtcbiAgICBjb25zdCBpZCA9ICsrdGhpcy5uYXZpZ2F0aW9uO1xuICAgIGNvbnN0IGN1cnJlbnQgPSAoKSA9PiBpZCA9PT0gdGhpcy5uYXZpZ2F0aW9uICYmICF0aGlzLiRhYm9ydENvbnRyb2xsZXIuc2lnbmFsLmFib3J0ZWQ7XG4gICAgY29uc3QgcGF0aG5hbWUgPSB3aW5kb3cubG9jYXRpb24ucGF0aG5hbWU7XG4gICAgZm9yIChjb25zdCByb3V0ZSBvZiB0aGlzLnJvdXRlcykge1xuICAgICAgY29uc3QgcGFyYW1zID0gbWF0Y2hQYXRoKHJvdXRlLnBhdGgsIHBhdGhuYW1lKTtcbiAgICAgIGlmIChwYXJhbXMgPT09IG51bGwpIGNvbnRpbnVlO1xuICAgICAgdHJ5IHtcbiAgICAgICAgZm9yIChjb25zdCBjaGVjayBvZiByb3V0ZS5wYXJlbnRHdWFyZHMgPz8gW10pIHtcbiAgICAgICAgICBpZiAoIWF3YWl0IGNoZWNrKCkgfHwgIWN1cnJlbnQoKSkgcmV0dXJuO1xuICAgICAgICB9XG4gICAgICAgIGlmIChyb3V0ZS5ndWFyZCAmJiAhYXdhaXQgcm91dGUuZ3VhcmQoKSkgcmV0dXJuO1xuICAgICAgICBpZiAoY3VycmVudCgpICYmIHRoaXMucmVmKSB7XG4gICAgICAgICAgdGhpcy50cmFuc3BpbGVyPy5tb3VudENvbXBvbmVudChyb3V0ZS5jb21wb25lbnQsIHRoaXMucmVmIGFzIEhUTUxFbGVtZW50LCBwYXJhbXMsIGN1cnJlbnQpO1xuICAgICAgICB9XG4gICAgICB9IGNhdGNoIChlcnJvcikge1xuICAgICAgICBpZiAoY3VycmVudCgpKSBoYW5kbGVFcnJvcihlcnJvciwgXCJyZW5kZXJcIiwgdGhpcyk7XG4gICAgICB9XG4gICAgICByZXR1cm47XG4gICAgfVxuICB9XG59XG4iLCJpbXBvcnQgeyB0cmFja0VmZmVjdCB9IGZyb20gXCIuL2RvbS1saWZlY3ljbGVcIjtcblxuY29uc3QgS0VZX01BUDogUmVjb3JkPHN0cmluZywgc3RyaW5nW10+ID0ge1xuICBlc2M6IFtcIkVzY2FwZVwiLCBcIkVzY1wiXSxcbiAgZXNjYXBlOiBbXCJFc2NhcGVcIiwgXCJFc2NcIl0sXG4gIHNwYWNlOiBbXCIgXCIsIFwiU3BhY2ViYXJcIl0sXG4gIHVwOiBbXCJBcnJvd1VwXCIsIFwiVXBcIl0sXG4gIGRvd246IFtcIkFycm93RG93blwiLCBcIkRvd25cIl0sXG4gIGxlZnQ6IFtcIkFycm93TGVmdFwiLCBcIkxlZnRcIl0sXG4gIHJpZ2h0OiBbXCJBcnJvd1JpZ2h0XCIsIFwiUmlnaHRcIl0sXG4gIGRlbDogW1wiRGVsZXRlXCIsIFwiRGVsXCJdLFxuICBkZWxldGU6IFtcIkRlbGV0ZVwiLCBcIkRlbFwiXSxcbiAgaW5zOiBbXCJJbnNlcnRcIl0sXG4gIGRvdDogW1wiLlwiXSxcbiAgY29tbWE6IFtcIixcIl0sXG4gIHNsYXNoOiBbXCIvXCJdLFxuICBiYWNrc2xhc2g6IFtcIlxcXFxcIl0sXG4gIHBsdXM6IFtcIitcIl0sXG4gIG1pbnVzOiBbXCItXCJdLFxuICBlcXVhbDogW1wiPVwiXSxcbn07XG5cbmNvbnN0IGNvbnRyb2xzID0gW1wicHJldmVudFwiLCBcInN0b3BcIiwgXCJvbmNlXCIsIFwicGFzc2l2ZVwiLCBcImNhcHR1cmVcIiwgXCJjdHJsXCIsIFwic2hpZnRcIiwgXCJhbHRcIiwgXCJtZXRhXCJdO1xuXG5leHBvcnQgZnVuY3Rpb24gYmluZEV2ZW50KFxuICBlbGVtZW50OiBOb2RlLFxuICBkaXJlY3RpdmU6IHN0cmluZyxcbiAgc2lnbmFsOiBBYm9ydFNpZ25hbCB8IHVuZGVmaW5lZCxcbiAgZGlzcGF0Y2g6IChldmVudDogRXZlbnQpID0+IHZvaWRcbikge1xuICBjb25zdCBbbmFtZSwgLi4uZmxhZ3NdID0gZGlyZWN0aXZlLnNsaWNlKDQpLnNwbGl0KFwiLlwiKTtcbiAgY29uc3QgbW9kaWZpZXJzID0gZmxhZ3MubWFwKG0gPT4gbS50b0xvd2VyQ2FzZSgpKTtcbiAgY29uc3QgY2FwdHVyZSA9IG1vZGlmaWVycy5pbmNsdWRlcyhcImNhcHR1cmVcIik7XG4gIGNvbnN0IGtleXMgPSBtb2RpZmllcnMuZmlsdGVyKG0gPT4gIWNvbnRyb2xzLmluY2x1ZGVzKG0pKTtcbiAgY29uc3QgcmVtb3ZlID0gKCkgPT4gTm9kZS5wcm90b3R5cGUucmVtb3ZlRXZlbnRMaXN0ZW5lci5jYWxsKGVsZW1lbnQsIG5hbWUsIGxpc3RlbmVyLCBjYXB0dXJlKTtcblxuICBmdW5jdGlvbiBsaXN0ZW5lcihldmVudDogRXZlbnQgJiBQYXJ0aWFsPEtleWJvYXJkRXZlbnQ+KSB7XG4gICAgaWYgKGtleXMubGVuZ3RoICYmICFrZXlzLnNvbWUoa2V5ID0+XG4gICAgICBrZXkgPT09IGV2ZW50LmtleT8udG9Mb3dlckNhc2UoKSB8fCBLRVlfTUFQW2tleV0/LmluY2x1ZGVzPy4oZXZlbnQua2V5KVxuICAgICkpIHJldHVybjtcbiAgICBpZiAobW9kaWZpZXJzLmluY2x1ZGVzKFwiY3RybFwiKSAmJiAhZXZlbnQuY3RybEtleSkgcmV0dXJuO1xuICAgIGlmIChtb2RpZmllcnMuaW5jbHVkZXMoXCJzaGlmdFwiKSAmJiAhZXZlbnQuc2hpZnRLZXkpIHJldHVybjtcbiAgICBpZiAobW9kaWZpZXJzLmluY2x1ZGVzKFwiYWx0XCIpICYmICFldmVudC5hbHRLZXkpIHJldHVybjtcbiAgICBpZiAobW9kaWZpZXJzLmluY2x1ZGVzKFwibWV0YVwiKSAmJiAhZXZlbnQubWV0YUtleSkgcmV0dXJuO1xuXG4gICAgLy8gTmF0aXZlIG9uY2Ugd291bGQgY29uc3VtZSB0aGUgbGlzdGVuZXIgb24gdGhlIGZpcnN0IHVubWF0Y2hlZCBrZXkuXG4gICAgLy8gUmVtb3ZlIGJlZm9yZSBkaXNwYXRjaCBzbyBhIHN5bmNocm9ub3VzIG5lc3RlZCBldmVudCBjYW5ub3QgcmUtZW50ZXIuXG4gICAgaWYgKG1vZGlmaWVycy5pbmNsdWRlcyhcIm9uY2VcIikpIHJlbW92ZSgpO1xuICAgIGlmIChtb2RpZmllcnMuaW5jbHVkZXMoXCJwcmV2ZW50XCIpKSBldmVudC5wcmV2ZW50RGVmYXVsdCgpO1xuICAgIGlmIChtb2RpZmllcnMuaW5jbHVkZXMoXCJzdG9wXCIpKSBldmVudC5zdG9wUHJvcGFnYXRpb24oKTtcbiAgICBkaXNwYXRjaChldmVudCk7XG4gIH1cblxuICBlbGVtZW50LmFkZEV2ZW50TGlzdGVuZXIobmFtZSwgbGlzdGVuZXIsIHtcbiAgICBjYXB0dXJlOiBjYXB0dXJlLFxuICAgIHBhc3NpdmU6IG1vZGlmaWVycy5pbmNsdWRlcyhcInBhc3NpdmVcIiksXG4gICAgc2lnbmFsOiBzaWduYWwsXG4gIH0pO1xuICB0cmFja0VmZmVjdChlbGVtZW50LCByZW1vdmUpO1xufVxuIiwiaW1wb3J0IHsgQ29tcG9uZW50IH0gZnJvbSBcIi4vY29tcG9uZW50XCI7XG5pbXBvcnQgeyBoYW5kbGVFcnJvciB9IGZyb20gXCIuL2Vycm9yLWhhbmRsZXJcIjtcblxudHlwZSBUYXNrID0gKCkgPT4gdm9pZDtcblxuY29uc3QgcXVldWUgPSBuZXcgTWFwPENvbXBvbmVudCwgTWFwPG9iamVjdCwgVGFzaz4+KCk7XG5jb25zdCBuZXh0VGlja0NhbGxiYWNrczogVGFza1tdID0gW107XG5sZXQgdXBkYXRpbmc6IENvbXBvbmVudCB8IHVuZGVmaW5lZDtcbmxldCBjdXJyZW50VGFza3M6IE1hcDxvYmplY3QsIFRhc2s+IHwgdW5kZWZpbmVkO1xubGV0IHByb2Nlc3NlZDogU2V0PG9iamVjdD4gfCB1bmRlZmluZWQ7XG5sZXQgY29tbWl0czogTWFwPG9iamVjdCwgVGFzaz4gfCB1bmRlZmluZWQ7XG5sZXQgaXNTY2hlZHVsZWQgPSBmYWxzZTtcbmxldCBiYXRjaGluZ0VuYWJsZWQgPSB0cnVlO1xuXG5mdW5jdGlvbiBydW4oaW5zdGFuY2U6IENvbXBvbmVudCwgdGFzazogVGFzayB8IFwib25DaGFuZ2VzXCIgfCBcIm9uUmVuZGVyXCIpIHtcbiAgdHJ5IHtcbiAgICBpZiAodHlwZW9mIHRhc2sgPT09IFwiZnVuY3Rpb25cIikgdGFzaygpO1xuICAgIGVsc2UgaW5zdGFuY2VbdGFza10/LigpO1xuICB9IGNhdGNoIChlcnJvcikge1xuICAgIGhhbmRsZUVycm9yKGVycm9yLCBcInJlbmRlclwiLCBpbnN0YW5jZSk7XG4gIH1cbn1cblxuZnVuY3Rpb24gZmx1c2goKSB7XG4gIC8vIERlbGV0ZSBlYWNoIGJ1Y2tldCBiZWZvcmUgcnVubmluZyBpdC4gQSBob29rIG1heSBlbnF1ZXVlIGFub3RoZXIgdXBkYXRlXG4gIC8vIGZvciB0aGlzIGNvbXBvbmVudCwgd2hpY2ggbXVzdCBmaW5pc2ggYmVmb3JlIG5leHRUaWNrIHJlc29sdmVzLlxuICBjb25zdCBwYXNzZXMgPSBuZXcgTWFwPENvbXBvbmVudCwgbnVtYmVyPigpO1xuICBmb3IgKGNvbnN0IFtpbnN0YW5jZSwgdGFza3NdIG9mIHF1ZXVlKSB7XG4gICAgcXVldWUuZGVsZXRlKGluc3RhbmNlKTtcbiAgICBpZiAoaW5zdGFuY2UuJGFib3J0Q29udHJvbGxlcj8uc2lnbmFsLmFib3J0ZWQpIGNvbnRpbnVlO1xuICAgIGNvbnN0IGNvdW50ID0gKHBhc3Nlcy5nZXQoaW5zdGFuY2UpID8/IDApICsgMTtcbiAgICBwYXNzZXMuc2V0KGluc3RhbmNlLCBjb3VudCk7XG4gICAgaWYgKGNvdW50ID4gMTAwKSB7XG4gICAgICBpZiAoY291bnQgPT09IDEwMSkgaGFuZGxlRXJyb3IobmV3IEVycm9yKFwiUmVjdXJzaXZlIGNvbXBvbmVudCB1cGRhdGUgbGltaXQgZXhjZWVkZWRcIiksIFwicmVuZGVyXCIsIGluc3RhbmNlKTtcbiAgICAgIGNvbnRpbnVlO1xuICAgIH1cbiAgICB1cGRhdGluZyA9IGluc3RhbmNlO1xuICAgIGN1cnJlbnRUYXNrcyA9IHRhc2tzO1xuICAgIHByb2Nlc3NlZCA9IG5ldyBTZXQoKTtcbiAgICB0cnkge1xuICAgICAgcnVuKGluc3RhbmNlLCBcIm9uQ2hhbmdlc1wiKTtcbiAgICAgIGZvciAoY29uc3QgW2JpbmRpbmcsIHRhc2tdIG9mIHRhc2tzKSB7XG4gICAgICAgIGlmIChpbnN0YW5jZS4kYWJvcnRDb250cm9sbGVyPy5zaWduYWwuYWJvcnRlZCkgYnJlYWs7XG4gICAgICAgIHByb2Nlc3NlZC5hZGQoYmluZGluZyk7XG4gICAgICAgIHJ1bihpbnN0YW5jZSwgdGFzayk7XG4gICAgICB9XG4gICAgICAvLyBBIHByb3BlcnR5IHNldHRlciBjYW4gc2NoZWR1bGUgYW5vdGhlciByZW5kZXIuIFRoZSBjdXJyZW50IHRhc2tcbiAgICAgIC8vIGl0ZXJhdG9yIGlzIGV4aGF1c3RlZCwgc28gc2VuZCBhbnkgbmV3IHdvcmsgdG8gdGhlIG5leHQgcGFzcy5cbiAgICAgIHVwZGF0aW5nID0gdW5kZWZpbmVkO1xuICAgICAgaWYgKGNvbW1pdHMpIHtcbiAgICAgICAgZm9yIChjb25zdCB0YXNrIG9mIGNvbW1pdHMudmFsdWVzKCkpIHtcbiAgICAgICAgICBpZiAoaW5zdGFuY2UuJGFib3J0Q29udHJvbGxlcj8uc2lnbmFsLmFib3J0ZWQpIGJyZWFrO1xuICAgICAgICAgIHJ1bihpbnN0YW5jZSwgdGFzayk7XG4gICAgICAgIH1cbiAgICAgIH1cbiAgICB9IGZpbmFsbHkge1xuICAgICAgY29tbWl0cyA9IHVuZGVmaW5lZDtcbiAgICAgIHVwZGF0aW5nID0gdW5kZWZpbmVkO1xuICAgICAgY3VycmVudFRhc2tzID0gdW5kZWZpbmVkO1xuICAgICAgcHJvY2Vzc2VkID0gdW5kZWZpbmVkO1xuICAgIH1cbiAgICBpZiAoIWluc3RhbmNlLiRhYm9ydENvbnRyb2xsZXI/LnNpZ25hbC5hYm9ydGVkKSBydW4oaW5zdGFuY2UsIFwib25SZW5kZXJcIik7XG4gIH1cbiAgaXNTY2hlZHVsZWQgPSBmYWxzZTtcblxuICAvLyAyLiBQcm9jZXNzIG5leHRUaWNrIGNhbGxiYWNrc1xuICBjb25zdCBjYWxsYmFja3MgPSBuZXh0VGlja0NhbGxiYWNrcy5zcGxpY2UoMCk7XG4gIGZvciAoY29uc3QgY2Igb2YgY2FsbGJhY2tzKSB7XG4gICAgdHJ5IHtcbiAgICAgIGNiKCk7XG4gICAgfSBjYXRjaCAoZSkge1xuICAgICAgaGFuZGxlRXJyb3IoZSwgJ3JlbmRlcicpO1xuICAgIH1cbiAgfVxufVxuXG5leHBvcnQgZnVuY3Rpb24gcXVldWVVcGRhdGUoaW5zdGFuY2U6IENvbXBvbmVudCwgdGFzazogVGFzaywgYmluZGluZz86IG9iamVjdCkge1xuICBpZiAoIWJhdGNoaW5nRW5hYmxlZCkge1xuICAgIHRhc2soKTtcbiAgICAvLyBEdXJpbmcgc3luYyBtb3VudCwgd2UgZG9uJ3QgY2FsbCBvbkNoYW5nZXMgb3Igb25SZW5kZXIgaGVyZS5cbiAgICAvLyBvblJlbmRlciBpcyBjYWxsZWQgbWFudWFsbHkgYXQgdGhlIGVuZCBvZiB0cmFuc3BpbGUvYm9vdHN0cmFwLlxuICAgIHJldHVybjtcbiAgfVxuXG4gIC8vIE5ldyBiaW5kaW5ncyBjcmVhdGVkIGJ5IGEgc3RydWN0dXJhbCBkaXJlY3RpdmUgYmVsb25nIHRvIGl0cyByZW5kZXIuXG4gIGlmIChiaW5kaW5nICYmIHVwZGF0aW5nID09PSBpbnN0YW5jZSAmJiBjdXJyZW50VGFza3MgJiYgIXByb2Nlc3NlZD8uaGFzKGJpbmRpbmcpKSB7XG4gICAgY3VycmVudFRhc2tzLnNldChiaW5kaW5nLCB0YXNrKTtcbiAgICByZXR1cm47XG4gIH1cbiAgaWYgKCFxdWV1ZS5oYXMoaW5zdGFuY2UpKSB7XG4gICAgcXVldWUuc2V0KGluc3RhbmNlLCBuZXcgTWFwKCkpO1xuICB9XG4gIHF1ZXVlLmdldChpbnN0YW5jZSkhLnNldChiaW5kaW5nID8/IHt9LCB0YXNrKTtcblxuICBpZiAoIWlzU2NoZWR1bGVkKSB7XG4gICAgaXNTY2hlZHVsZWQgPSB0cnVlO1xuICAgIHF1ZXVlTWljcm90YXNrKGZsdXNoKTtcbiAgfVxufVxuXG4vLyBET00gd3JpdGVzIHRoYXQgZGVwZW5kIG9uIHRoZSBmaW5hbCBjaGlsZCBsaXN0IChzdWNoIGFzIHNlbGVjdGlvbilcbi8vIG11c3QgZmluaXNoIGJlZm9yZSBvblJlbmRlciwgZXZlbiB3aGVuIG9wdGlvbiB1cGRhdGVzIGVucXVldWUgbW9yZSB3b3JrLlxuZXhwb3J0IGZ1bmN0aW9uIHF1ZXVlQ29tbWl0KGluc3RhbmNlOiBDb21wb25lbnQsIGtleTogb2JqZWN0LCB0YXNrOiBUYXNrKSB7XG4gIGlmICghYmF0Y2hpbmdFbmFibGVkKSB0YXNrKCk7XG4gIGVsc2UgaWYgKHVwZGF0aW5nID09PSBpbnN0YW5jZSkgKGNvbW1pdHMgPz89IG5ldyBNYXAoKSkuc2V0KGtleSwgdGFzayk7XG4gIGVsc2UgcXVldWVVcGRhdGUoaW5zdGFuY2UsICgpID0+IHF1ZXVlQ29tbWl0KGluc3RhbmNlLCBrZXksIHRhc2spLCBrZXkpO1xufVxuXG5leHBvcnQgZnVuY3Rpb24gaXNVcGRhdGluZyhpbnN0YW5jZTogQ29tcG9uZW50KSB7XG4gIHJldHVybiB1cGRhdGluZyA9PT0gaW5zdGFuY2U7XG59XG5cbmV4cG9ydCBmdW5jdGlvbiBpc0JhdGNoaW5nKCk6IGJvb2xlYW4ge1xuICByZXR1cm4gYmF0Y2hpbmdFbmFibGVkO1xufVxuXG5leHBvcnQgZnVuY3Rpb24gZmx1c2hTeW5jKGZuOiAoKSA9PiB2b2lkKSB7XG4gIGNvbnN0IHByZXYgPSBiYXRjaGluZ0VuYWJsZWQ7XG4gIGJhdGNoaW5nRW5hYmxlZCA9IGZhbHNlO1xuICB0cnkge1xuICAgIGZuKCk7XG4gIH0gZmluYWxseSB7XG4gICAgYmF0Y2hpbmdFbmFibGVkID0gcHJldjtcbiAgfVxufVxuXG4vKipcbiAqIFJldHVybnMgYSBwcm9taXNlIHRoYXQgcmVzb2x2ZXMgYWZ0ZXIgdGhlIG5leHQgZnJhbWV3b3JrIHVwZGF0ZSBjeWNsZS5cbiAqL1xuZXhwb3J0IGZ1bmN0aW9uIG5leHRUaWNrKCk6IFByb21pc2U8dm9pZD47XG5leHBvcnQgZnVuY3Rpb24gbmV4dFRpY2soY2I6IFRhc2spOiB2b2lkO1xuZXhwb3J0IGZ1bmN0aW9uIG5leHRUaWNrKGNiPzogVGFzayk6IFByb21pc2U8dm9pZD4gfCB2b2lkIHtcbiAgaWYgKGNiKSB7XG4gICAgbmV4dFRpY2tDYWxsYmFja3MucHVzaChjYik7XG4gICAgaWYgKCFpc1NjaGVkdWxlZCkge1xuICAgICAgaXNTY2hlZHVsZWQgPSB0cnVlO1xuICAgICAgcXVldWVNaWNyb3Rhc2soZmx1c2gpO1xuICAgIH1cbiAgICByZXR1cm47XG4gIH1cblxuICByZXR1cm4gbmV3IFByb21pc2UoKHJlc29sdmUpID0+IHtcbiAgICBuZXh0VGlja0NhbGxiYWNrcy5wdXNoKHJlc29sdmUpO1xuICAgIGlmICghaXNTY2hlZHVsZWQpIHtcbiAgICAgIGlzU2NoZWR1bGVkID0gdHJ1ZTtcbiAgICAgIHF1ZXVlTWljcm90YXNrKGZsdXNoKTtcbiAgICB9XG4gIH0pO1xufVxuIiwiaW1wb3J0IHR5cGUgeyBDb21wb25lbnQgfSBmcm9tIFwiLi9jb21wb25lbnRcIjtcbmltcG9ydCB7IHRyYWNrRWZmZWN0IH0gZnJvbSBcIi4vZG9tLWxpZmVjeWNsZVwiO1xuaW1wb3J0IHsgaXNCYXRjaGluZywgcXVldWVDb21taXQgfSBmcm9tIFwiLi9zY2hlZHVsZXJcIjtcbmltcG9ydCB7IFNpZ25hbCB9IGZyb20gXCIuL3NpZ25hbFwiO1xuXG5jb25zdCB1cGRhdGVzID0gbmV3IFdlYWtNYXA8Tm9kZSwgKCkgPT4gdm9pZD4oKTtcblxuZXhwb3J0IGZ1bmN0aW9uIHN5bmNDb250cm9sKGVsZW1lbnQ6IE5vZGUpIHtcbiAgdXBkYXRlcy5nZXQoZWxlbWVudCk/LigpO1xufVxuXG5leHBvcnQgZnVuY3Rpb24gd2F0Y2hDb250cm9sKGVsZW1lbnQ6IE5vZGUsIHN5bmM6ICgpID0+IHZvaWQsIGZhbGxiYWNrID0gZmFsc2UpIHtcbiAgaWYgKGZhbGxiYWNrICYmIHVwZGF0ZXMuaGFzKGVsZW1lbnQpKSByZXR1cm47XG4gIHVwZGF0ZXMuc2V0KGVsZW1lbnQsIHN5bmMpO1xuICB0cmFja0VmZmVjdChlbGVtZW50LCAoKSA9PiB1cGRhdGVzLmRlbGV0ZShlbGVtZW50KSk7XG59XG5cbi8vIFJlYXBwbHkgdGhlIG1vZGVsIG9uY2UgdGhlIG9wdGlvbiBsaXN0LCBsYWJlbHMgYW5kIHZhbHVlcyBoYXZlIHNldHRsZWQuXG4vLyBJbml0aWFsIG1vdW50aW5nIGFscmVhZHkgc2V0cyB0aGUgdmFsdWUgYWZ0ZXIgcmVuZGVyaW5nIGNoaWxkcmVuLlxuZXhwb3J0IGZ1bmN0aW9uIG9wdGlvbnNDaGFuZ2VkKHBhcmVudDogTm9kZSwgaW5zdGFuY2U6IENvbXBvbmVudCkge1xuICBpZiAoIWluc3RhbmNlIHx8ICFpc0JhdGNoaW5nKCkpIHJldHVybjtcbiAgY29uc3Qgc2VsZWN0ID0gcGFyZW50IGluc3RhbmNlb2YgSFRNTFNlbGVjdEVsZW1lbnQgPyBwYXJlbnRcbiAgICA6IHBhcmVudCBpbnN0YW5jZW9mIEhUTUxPcHRHcm91cEVsZW1lbnQgPyBwYXJlbnQucGFyZW50RWxlbWVudCA6IG51bGw7XG4gIGlmICghKHNlbGVjdCBpbnN0YW5jZW9mIEhUTUxTZWxlY3RFbGVtZW50KSkgcmV0dXJuO1xuICBpZiAodXBkYXRlcy5oYXMoc2VsZWN0KSkgcXVldWVDb21taXQoaW5zdGFuY2UsIHNlbGVjdCwgKCkgPT4gc3luY0NvbnRyb2woc2VsZWN0KSk7XG59XG5cbmV4cG9ydCBmdW5jdGlvbiBjb250cm9sVmFsdWUoZWxlbWVudDogSFRNTElucHV0RWxlbWVudCB8IEhUTUxUZXh0QXJlYUVsZW1lbnQgfCBIVE1MU2VsZWN0RWxlbWVudCwgdmFsdWU6IHVua25vd24pIHtcbiAgaWYgKGVsZW1lbnQgaW5zdGFuY2VvZiBIVE1MU2VsZWN0RWxlbWVudCAmJiBlbGVtZW50Lm11bHRpcGxlICYmIEFycmF5LmlzQXJyYXkodmFsdWUpKSB7XG4gICAgY29uc3Qgc2VsZWN0ZWQgPSBuZXcgU2V0KHZhbHVlKTtcbiAgICBmb3IgKGNvbnN0IG9wdGlvbiBvZiBBcnJheS5mcm9tKGVsZW1lbnQub3B0aW9ucykpIG9wdGlvbi5zZWxlY3RlZCA9IHNlbGVjdGVkLmhhcyhvcHRpb24udmFsdWUpO1xuICB9IGVsc2Uge1xuICAgIGNvbnN0IG5leHQgPSBTdHJpbmcodmFsdWUgPz8gXCJcIik7XG4gICAgaWYgKChlbGVtZW50IGluc3RhbmNlb2YgSFRNTFNlbGVjdEVsZW1lbnQgfHwgZWxlbWVudC52YWx1ZSAhPT0gbmV4dCkgJiZcbiAgICAgICAgIShlbGVtZW50IGluc3RhbmNlb2YgSFRNTElucHV0RWxlbWVudCAmJiBlbGVtZW50LnR5cGUgPT09IFwiZmlsZVwiICYmIG5leHQpKSB7XG4gICAgICBlbGVtZW50LnZhbHVlID0gbmV4dDtcbiAgICB9XG4gIH1cbn1cblxuZXhwb3J0IGZ1bmN0aW9uIGJpbmRDb250cm9sKGVsZW1lbnQ6IE5vZGUsIHJlYWQ6ICgpID0+IHVua25vd24sIG9ic2VydmU6IChmbjogKCkgPT4gdm9pZCkgPT4gKCkgPT4gdm9pZCkge1xuICBjb25zdCBpbnB1dCA9IGVsZW1lbnQgaW5zdGFuY2VvZiBIVE1MSW5wdXRFbGVtZW50O1xuICBjb25zdCBzZWxlY3QgPSBlbGVtZW50IGluc3RhbmNlb2YgSFRNTFNlbGVjdEVsZW1lbnQ7XG4gIGlmICgoIWlucHV0ICYmICFzZWxlY3QgJiYgIShlbGVtZW50IGluc3RhbmNlb2YgSFRNTFRleHRBcmVhRWxlbWVudCkpIHx8IChpbnB1dCAmJiBlbGVtZW50LnR5cGUgPT09IFwiZmlsZVwiKSkge1xuICAgIHRocm93IG5ldyBFcnJvcihcIkBiaW5kIHJlcXVpcmVzIGEgbm9uLWZpbGUgaW5wdXQsIHRleHRhcmVhIG9yIHNlbGVjdFwiKTtcbiAgfVxuICBsZXQgdGFyZ2V0OiBTaWduYWw8YW55PjtcbiAgbGV0IGNvbXBvc2luZyA9IGZhbHNlO1xuICBsZXQgaW5pdGlhbDogU2lnbmFsPHVua25vd24+IHwgdW5kZWZpbmVkO1xuICBjb25zdCBzeW5jID0gKHZhbHVlOiB1bmtub3duKSA9PiB7XG4gICAgaWYgKGlucHV0ICYmIGVsZW1lbnQudHlwZSA9PT0gXCJjaGVja2JveFwiKSBlbGVtZW50LmNoZWNrZWQgPSAhIXZhbHVlO1xuICAgIGVsc2UgaWYgKGlucHV0ICYmIGVsZW1lbnQudHlwZSA9PT0gXCJyYWRpb1wiKSBlbGVtZW50LmNoZWNrZWQgPSBlbGVtZW50LnZhbHVlID09PSBTdHJpbmcodmFsdWUpO1xuICAgIGVsc2UgaWYgKCFjb21wb3NpbmcpIGNvbnRyb2xWYWx1ZShlbGVtZW50LCBzZWxlY3QgJiYgZWxlbWVudC5tdWx0aXBsZSAmJiAhQXJyYXkuaXNBcnJheSh2YWx1ZSkgPyBbXSA6IHZhbHVlKTtcbiAgfTtcbiAgY29uc3Qgc3RvcCA9IG9ic2VydmUoKCkgPT4ge1xuICAgIC8vIEEgZmFpbGVkIGV4cHJlc3Npb24gbXVzdCBub3QgbGVhdmUgYSBzdGFsZSBvciBub24tc2lnbmFsIHdyaXRlIHRhcmdldC5cbiAgICB0YXJnZXQgPSB1bmRlZmluZWQ7XG4gICAgY29uc3QgbmV4dCA9IHJlYWQoKTtcbiAgICBpZiAoIShuZXh0IGluc3RhbmNlb2YgU2lnbmFsKSB8fCAhbmV4dC53cml0YWJsZSkge1xuICAgICAgdGhyb3cgbmV3IEVycm9yKFwiQGJpbmQgZXhwZWN0cyBhIHdyaXRhYmxlIHNpZ25hbC4gVXNlIEBiaW5kPVxcXCJuYW1lXFxcIiBpbnN0ZWFkIG9mIG5hbWUudmFsdWVcIik7XG4gICAgfVxuICAgIHRhcmdldCA9IG5leHQ7XG4gICAgc3luYyh0YXJnZXQudmFsdWUpO1xuICB9KTtcbiAgdHJhY2tFZmZlY3QoZWxlbWVudCwgc3RvcCk7XG4gIGlmIChzZWxlY3QgfHwgKGlucHV0ICYmIGVsZW1lbnQudHlwZSA9PT0gXCJyYWRpb1wiKSkge1xuICAgIHdhdGNoQ29udHJvbChlbGVtZW50LCAoKSA9PiB7IGlmICh0YXJnZXQpIHN5bmModGFyZ2V0LnBlZWsoKSk7IH0pO1xuICB9XG4gIGNvbnN0IHVwZGF0ZSA9IChldmVudDogRXZlbnQpID0+IHtcbiAgICBpZiAoZXZlbnQudHlwZSA9PT0gXCJjb21wb3NpdGlvbnN0YXJ0XCIpIHtcbiAgICAgIGNvbXBvc2luZyA9IHRydWU7XG4gICAgICBpbml0aWFsID0gdGFyZ2V0O1xuICAgIH1cbiAgICBpZiAoZXZlbnQudHlwZSA9PT0gXCJjb21wb3NpdGlvbmVuZFwiKSB7XG4gICAgICBjb21wb3NpbmcgPSBmYWxzZTtcbiAgICAgIGNvbnN0IGNoYW5nZWQgPSBpbml0aWFsICE9PSB0YXJnZXQ7XG4gICAgICBpbml0aWFsID0gdW5kZWZpbmVkO1xuICAgICAgaWYgKGNoYW5nZWQgJiYgdGFyZ2V0KSByZXR1cm4gc3luYyh0YXJnZXQucGVlaygpKTtcbiAgICB9XG4gICAgaWYgKCF0YXJnZXQgfHwgY29tcG9zaW5nIHx8IChldmVudCBhcyBJbnB1dEV2ZW50KS5pc0NvbXBvc2luZykgcmV0dXJuO1xuICAgIGlmIChpbnB1dCAmJiBlbGVtZW50LnR5cGUgPT09IFwicmFkaW9cIiAmJiAhZWxlbWVudC5jaGVja2VkKSByZXR1cm47XG4gICAgaWYgKGlucHV0ICYmIGVsZW1lbnQudHlwZSA9PT0gXCJjaGVja2JveFwiKSB0YXJnZXQudmFsdWUgPSBlbGVtZW50LmNoZWNrZWQ7XG4gICAgZWxzZSBpZiAoaW5wdXQgJiYgW1wibnVtYmVyXCIsIFwicmFuZ2VcIl0uaW5jbHVkZXMoZWxlbWVudC50eXBlKSkgdGFyZ2V0LnZhbHVlID0gZWxlbWVudC52YWx1ZSA9PT0gXCJcIiA/IG51bGwgOiBOdW1iZXIoZWxlbWVudC52YWx1ZSk7XG4gICAgZWxzZSBpZiAoc2VsZWN0ICYmIGVsZW1lbnQubXVsdGlwbGUpIHRhcmdldC52YWx1ZSA9IEFycmF5LmZyb20oZWxlbWVudC5zZWxlY3RlZE9wdGlvbnMsIG9wdGlvbiA9PiBvcHRpb24udmFsdWUpO1xuICAgIGVsc2UgdGFyZ2V0LnZhbHVlID0gZWxlbWVudC52YWx1ZTtcbiAgfTtcbiAgY29uc3QgZXZlbnRzID0gc2VsZWN0IHx8IChpbnB1dCAmJiBbXCJjaGVja2JveFwiLCBcInJhZGlvXCJdLmluY2x1ZGVzKGVsZW1lbnQudHlwZSkpXG4gICAgPyBbXCJjaGFuZ2VcIl0gOiBbXCJpbnB1dFwiLCBcImNvbXBvc2l0aW9uc3RhcnRcIiwgXCJjb21wb3NpdGlvbmVuZFwiXTtcbiAgZm9yIChjb25zdCBuYW1lIG9mIGV2ZW50cykge1xuICAgIGVsZW1lbnQuYWRkRXZlbnRMaXN0ZW5lcihuYW1lLCB1cGRhdGUpO1xuICAgIHRyYWNrRWZmZWN0KGVsZW1lbnQsICgpID0+IGVsZW1lbnQucmVtb3ZlRXZlbnRMaXN0ZW5lcihuYW1lLCB1cGRhdGUpKTtcbiAgfVxufVxuIiwiaW1wb3J0IHR5cGUgeyBDb21wb25lbnQgfSBmcm9tIFwiLi9jb21wb25lbnRcIjtcbmltcG9ydCB7IG9wdGlvbnNDaGFuZ2VkLCBjb250cm9sVmFsdWUsIHdhdGNoQ29udHJvbCwgc3luY0NvbnRyb2wgfSBmcm9tIFwiLi9jb250cm9sc1wiO1xuXG4vLyBBIHdyaXRlciBiZWxvbmdzIHRvIG9uZSBtb3VudGVkIGF0dHJpYnV0ZS4gS2VlcCB0aGUgb3JpZ2luYWwgbWFya3VwXG4vLyBzZXBhcmF0ZSBmcm9tIHRoZSBwcmV2aW91cyBkeW5hbWljIG91dHB1dCBzbyB1cGRhdGVzIGNhbm5vdCBhY2N1bXVsYXRlLlxuZXhwb3J0IGZ1bmN0aW9uIGF0dHJpYnV0ZVdyaXRlcihlbGVtZW50OiBIVE1MRWxlbWVudCwgbmFtZTogc3RyaW5nLCBvd25lcjogQ29tcG9uZW50KSB7XG4gIGNvbnN0IHsgZ2V0QXR0cmlidXRlLCBzZXRBdHRyaWJ1dGUsIHJlbW92ZUF0dHJpYnV0ZSB9ID0gRWxlbWVudC5wcm90b3R5cGU7XG4gIGNvbnN0IGJhc2VzID0gbmFtZSA9PT0gXCJhdHRyXCIgPyBuZXcgTWFwPHN0cmluZywgc3RyaW5nIHwgbnVsbD4oKSA6IHVuZGVmaW5lZDtcbiAgY29uc3Qgc3R5bGUgPSBuYW1lID09PSBcInN0eWxlXCIgPyBnZXRBdHRyaWJ1dGUuY2FsbChlbGVtZW50LCBuYW1lKSA6IG51bGw7XG4gIGxldCBzZWxlY3RlZDogdW5rbm93bjtcbiAgaWYgKChuYW1lID09PSBcInZhbHVlXCIgfHwgYmFzZXMpICYmIGVsZW1lbnQgaW5zdGFuY2VvZiBIVE1MU2VsZWN0RWxlbWVudCkge1xuICAgIHdhdGNoQ29udHJvbChlbGVtZW50LCAoKSA9PiB7XG4gICAgICBpZiAoIWJhc2VzIHx8IGJhc2VzLmhhcyhcInZhbHVlXCIpKSBjb250cm9sVmFsdWUoZWxlbWVudCwgc2VsZWN0ZWQpO1xuICAgIH0sICEhYmFzZXMpO1xuICB9XG5cbiAgZnVuY3Rpb24gd3JpdGUoa2V5OiBzdHJpbmcsIHZhbHVlOiB1bmtub3duLCBiYXNlPzogc3RyaW5nIHwgbnVsbCkge1xuICAgIGlmIChrZXkuc3RhcnRzV2l0aChcImFyaWEtXCIpICYmIHZhbHVlID09PSBmYWxzZSkgdmFsdWUgPSBcImZhbHNlXCI7XG4gICAgY29uc3QgYWJzZW50ID0gdmFsdWUgPT0gbnVsbCB8fCB2YWx1ZSA9PT0gZmFsc2U7XG4gICAgaWYgKGtleSA9PT0gXCJzdHlsZVwiKSB7XG4gICAgICBpZiAoYWJzZW50KSB2YWx1ZSA9IGJhc2U7XG4gICAgICBlbHNlIGlmICh0eXBlb2YgdmFsdWUgPT09IFwib2JqZWN0XCIpIHtcbiAgICAgICAgaWYgKGJhc2UgPT0gbnVsbCkgcmVtb3ZlQXR0cmlidXRlLmNhbGwoZWxlbWVudCwga2V5KTtcbiAgICAgICAgZWxzZSBzZXRBdHRyaWJ1dGUuY2FsbChlbGVtZW50LCBrZXksIGJhc2UpO1xuICAgICAgICBmb3IgKGNvbnN0IFtwcm9wZXJ0eSwgY3NzXSBvZiBPYmplY3QuZW50cmllcyh2YWx1ZSkpIHtcbiAgICAgICAgICBpZiAoY3NzID09IG51bGwgfHwgY3NzID09PSBmYWxzZSkgY29udGludWU7XG4gICAgICAgICAgY29uc3QgcHJvcCA9IHByb3BlcnR5LnN0YXJ0c1dpdGgoXCItLVwiKSA/IHByb3BlcnR5IDogcHJvcGVydHkucmVwbGFjZSgvW0EtWl0vZywgYyA9PiBcIi1cIiArIGMudG9Mb3dlckNhc2UoKSk7XG4gICAgICAgICAgZWxlbWVudC5zdHlsZS5zZXRQcm9wZXJ0eShwcm9wLCBTdHJpbmcoY3NzKSk7XG4gICAgICAgIH1cbiAgICAgICAgcmV0dXJuO1xuICAgICAgfSBlbHNlIGlmIChiYXNlKSB2YWx1ZSA9IGJhc2UgKyBcIjsgXCIgKyB2YWx1ZTtcbiAgICB9IGVsc2UgaWYgKGtleSA9PT0gXCJjbGFzc1wiICYmIGJhc2UpIHtcbiAgICAgIHZhbHVlID0gYWJzZW50IHx8ICF2YWx1ZSA/IGJhc2UgOiBiYXNlICsgXCIgXCIgKyB2YWx1ZTtcbiAgICB9XG5cbiAgICBpZiAoa2V5ID09PSBcImNoZWNrZWRcIiAmJiBlbGVtZW50IGluc3RhbmNlb2YgSFRNTElucHV0RWxlbWVudCkgZWxlbWVudC5jaGVja2VkID0gIWFic2VudDtcbiAgICBpZiAoa2V5ID09PSBcInZhbHVlXCIgJiYgKGVsZW1lbnQgaW5zdGFuY2VvZiBIVE1MSW5wdXRFbGVtZW50IHx8XG4gICAgICAgIGVsZW1lbnQgaW5zdGFuY2VvZiBIVE1MVGV4dEFyZWFFbGVtZW50IHx8IGVsZW1lbnQgaW5zdGFuY2VvZiBIVE1MU2VsZWN0RWxlbWVudCkpIHtcbiAgICAgIHNlbGVjdGVkID0gYWJzZW50ID8gXCJcIiA6IHZhbHVlO1xuICAgICAgY29udHJvbFZhbHVlKGVsZW1lbnQsIHNlbGVjdGVkKTtcbiAgICB9XG4gICAgY29uc3QgdGV4dCA9IHZhbHVlID09IG51bGwgfHwgdmFsdWUgPT09IGZhbHNlID8gbnVsbCA6IFN0cmluZyh2YWx1ZSk7XG4gICAgaWYgKGdldEF0dHJpYnV0ZS5jYWxsKGVsZW1lbnQsIGtleSkgIT09IHRleHQpIHtcbiAgICAgIGlmICh0ZXh0ID09IG51bGwpIHJlbW92ZUF0dHJpYnV0ZS5jYWxsKGVsZW1lbnQsIGtleSk7XG4gICAgICBlbHNlIHNldEF0dHJpYnV0ZS5jYWxsKGVsZW1lbnQsIGtleSwgdGV4dCk7XG4gICAgfVxuICAgIGlmIChrZXkgPT09IFwidmFsdWVcIikge1xuICAgICAgaWYgKGVsZW1lbnQgaW5zdGFuY2VvZiBIVE1MT3B0aW9uRWxlbWVudCkgb3B0aW9uc0NoYW5nZWQoZWxlbWVudC5wYXJlbnROb2RlLCBvd25lcik7XG4gICAgICBlbHNlIGlmIChlbGVtZW50IGluc3RhbmNlb2YgSFRNTElucHV0RWxlbWVudCkgc3luY0NvbnRyb2woZWxlbWVudCk7XG4gICAgfVxuICB9XG5cbiAgcmV0dXJuICh2YWx1ZTogdW5rbm93bikgPT4ge1xuICAgIGlmICghYmFzZXMpIHJldHVybiB3cml0ZShuYW1lLCB2YWx1ZSwgc3R5bGUpO1xuICAgIGNvbnN0IGF0dHJzID0gdmFsdWUgJiYgdHlwZW9mIHZhbHVlID09PSBcIm9iamVjdFwiID8gdmFsdWUgOiB7fTtcbiAgICBmb3IgKGNvbnN0IFtrZXksIGJhc2VdIG9mIGJhc2VzKSB7XG4gICAgICBpZiAoIU9iamVjdC5wcm90b3R5cGUuaGFzT3duUHJvcGVydHkuY2FsbChhdHRycywga2V5KSkge1xuICAgICAgICB3cml0ZShrZXksIGJhc2UpO1xuICAgICAgICBiYXNlcy5kZWxldGUoa2V5KTtcbiAgICAgICAgaWYgKGtleSA9PT0gXCJ2YWx1ZVwiICYmIGJhc2UgPT0gbnVsbCkge1xuICAgICAgICAgIGlmIChlbGVtZW50IGluc3RhbmNlb2YgSFRNTFRleHRBcmVhRWxlbWVudCkgZWxlbWVudC52YWx1ZSA9IGVsZW1lbnQuZGVmYXVsdFZhbHVlO1xuICAgICAgICAgIGlmIChlbGVtZW50IGluc3RhbmNlb2YgSFRNTFNlbGVjdEVsZW1lbnQpIHtcbiAgICAgICAgICAgIGVsZW1lbnQuc2VsZWN0ZWRJbmRleCA9IC0xO1xuICAgICAgICAgICAgZm9yIChjb25zdCBvcHRpb24gb2YgQXJyYXkuZnJvbShlbGVtZW50Lm9wdGlvbnMpKSB7XG4gICAgICAgICAgICAgIGlmIChvcHRpb24uZGVmYXVsdFNlbGVjdGVkIHx8ICghZWxlbWVudC5tdWx0aXBsZSAmJiBlbGVtZW50LnNpemUgPD0gMSAmJlxuICAgICAgICAgICAgICAgICAgZWxlbWVudC5zZWxlY3RlZEluZGV4IDwgMCAmJiAhb3B0aW9uLmRpc2FibGVkICYmICFvcHRpb24uY2xvc2VzdChcIm9wdGdyb3VwW2Rpc2FibGVkXVwiKSkpIHtcbiAgICAgICAgICAgICAgICBvcHRpb24uc2VsZWN0ZWQgPSB0cnVlO1xuICAgICAgICAgICAgICB9XG4gICAgICAgICAgICB9XG4gICAgICAgICAgfVxuICAgICAgICB9XG4gICAgICB9XG4gICAgfVxuICAgIGZvciAoY29uc3QgW2tleSwgbmV4dF0gb2YgT2JqZWN0LmVudHJpZXMoYXR0cnMpKSB7XG4gICAgICBpZiAoL15vbi9pLnRlc3Qoa2V5KSkgY29udGludWU7XG4gICAgICBpZiAoIWJhc2VzLmhhcyhrZXkpKSBiYXNlcy5zZXQoa2V5LCBnZXRBdHRyaWJ1dGUuY2FsbChlbGVtZW50LCBrZXkpKTtcbiAgICAgIHdyaXRlKGtleSwgbmV4dCwgYmFzZXMuZ2V0KGtleSkpO1xuICAgIH1cbiAgfTtcbn1cbiIsImltcG9ydCB0eXBlIHsgQ29tcG9uZW50LCBDb21wb25lbnRDbGFzcywgQ29tcG9uZW50UmVnaXN0cnkgfSBmcm9tIFwiLi9jb21wb25lbnRcIjtcbmltcG9ydCB7IFRlbXBsYXRlUGFyc2VyIH0gZnJvbSBcIi4vdGVtcGxhdGUtcGFyc2VyXCI7XG5cbnR5cGUgRW50cnkgPSBDb21wb25lbnRSZWdpc3RyeVtzdHJpbmddO1xudHlwZSBIb3N0ID0geyBtb3VudDogKGNsczogQ29tcG9uZW50Q2xhc3MpID0+IHZvaWQ7IHJlcG9ydDogKGVycm9yOiB1bmtub3duKSA9PiB2b2lkIH07XG5jb25zdCBwZW5kaW5nID0gbmV3IFdlYWtNYXA8RW50cnksIFNldDxIb3N0Pj4oKTtcblxuLy8gQSBwZW5kaW5nIGltcG9ydCBiZWxvbmdzIHRvIHRoZSByZWdpc3RyeSBlbnRyeS4gRGV0YWNoZWQgaG9zdHMgdW5zdWJzY3JpYmVcbi8vIGltbWVkaWF0ZWx5LCBldmVuIHdoZW4gdGhlIGxvYWRlciBuZXZlciBzZXR0bGVzLlxuYXN5bmMgZnVuY3Rpb24gbG9hZChlbnRyeTogRW50cnksIGhvc3RzOiBTZXQ8SG9zdD4pIHtcbiAgbGV0IGNsczogQ29tcG9uZW50Q2xhc3M7XG4gIHRyeSB7XG4gICAgY2xzID0gYXdhaXQgKGVudHJ5LmNvbXBvbmVudCBhcyAoKSA9PiBQcm9taXNlPENvbXBvbmVudENsYXNzPikoKTtcbiAgICBlbnRyeS5ub2RlcyA9IG5ldyBUZW1wbGF0ZVBhcnNlcigpLnBhcnNlKChjbHMgYXMgdHlwZW9mIENvbXBvbmVudCkudGVtcGxhdGUgPz8gXCJcIik7XG4gICAgZW50cnkuY29tcG9uZW50ID0gY2xzO1xuICAgIGRlbGV0ZSBlbnRyeS5sYXp5O1xuICB9IGNhdGNoIChlcnJvcikge1xuICAgIC8vIEV2ZW4gYSBzeW5jaHJvbm91cyBpbXBvcnRlciBmYWlsdXJlIG11c3QgbGV0IHRoZSBwYXJlbnQgZmluaXNoIG1vdW50aW5nXG4gICAgLy8gYmVmb3JlIGFuIGVycm9yIGhhbmRsZXIgY2FuIHJlcXVlc3QgYSBmcmVzaCByZW5kZXIuXG4gICAgYXdhaXQgUHJvbWlzZS5yZXNvbHZlKCk7XG4gICAgLy8gQ2xlYXIgb25jZSBiZWZvcmUgYSBoYW5kbGVyIGNhbiBzdGFydCBhIHJldHJ5LlxuICAgIHBlbmRpbmcuZGVsZXRlKGVudHJ5KTtcbiAgICBmb3IgKGNvbnN0IGhvc3Qgb2YgaG9zdHMpIGhvc3QucmVwb3J0KGVycm9yKTtcbiAgICBob3N0cy5jbGVhcigpO1xuICAgIHJldHVybjtcbiAgfVxuICBwZW5kaW5nLmRlbGV0ZShlbnRyeSk7XG4gIGZvciAoY29uc3QgaG9zdCBvZiBob3N0cykge1xuICAgIHRyeSB7IGhvc3QubW91bnQoY2xzKTsgfSBjYXRjaCAoZXJyb3IpIHsgaG9zdC5yZXBvcnQoZXJyb3IpOyB9XG4gIH1cbiAgaG9zdHMuY2xlYXIoKTtcbn1cblxuZXhwb3J0IGZ1bmN0aW9uIHN1YnNjcmliZShlbnRyeTogRW50cnksIGhvc3Q6IEhvc3QpIHtcbiAgbGV0IGhvc3RzID0gcGVuZGluZy5nZXQoZW50cnkpO1xuICBpZiAoaG9zdHMpIGhvc3RzLmFkZChob3N0KTtcbiAgZWxzZSB7XG4gICAgaG9zdHMgPSBuZXcgU2V0KFtob3N0XSk7XG4gICAgcGVuZGluZy5zZXQoZW50cnksIGhvc3RzKTtcbiAgICB2b2lkIGxvYWQoZW50cnksIGhvc3RzKTtcbiAgfVxuICByZXR1cm4gKCkgPT4gaG9zdHMuZGVsZXRlKGhvc3QpO1xufVxuIiwiZXhwb3J0IGNsYXNzIEJvdW5kYXJ5IHtcbiAgcmVhZG9ubHkgc3RhcnQ6IENvbW1lbnQ7XG4gIGRpc3Bvc2VkID0gZmFsc2U7XG4gIHJlYWRvbmx5IGVuZDogQ29tbWVudDtcblxuICBjb25zdHJ1Y3RvcihwYXJlbnQ6IE5vZGUgfCBCb3VuZGFyeSwgbGFiZWw6IHN0cmluZyA9IFwiYm91bmRhcnlcIikge1xuICAgIHRoaXMuc3RhcnQgPSBkb2N1bWVudC5jcmVhdGVDb21tZW50KGAke2xhYmVsfS1zdGFydGApO1xuICAgIHRoaXMuZW5kID0gZG9jdW1lbnQuY3JlYXRlQ29tbWVudChgJHtsYWJlbH0tZW5kYCk7XG4gICAgaWYgKHBhcmVudCBpbnN0YW5jZW9mIEJvdW5kYXJ5KSB7XG4gICAgICBwYXJlbnQuaW5zZXJ0KHRoaXMuc3RhcnQpO1xuICAgICAgcGFyZW50Lmluc2VydCh0aGlzLmVuZCk7XG4gICAgfSBlbHNlIHtcbiAgICAgIHBhcmVudC5hcHBlbmRDaGlsZCh0aGlzLnN0YXJ0KTtcbiAgICAgIHBhcmVudC5hcHBlbmRDaGlsZCh0aGlzLmVuZCk7XG4gICAgfVxuICB9XG5cbiAgcHVibGljIGNsZWFyKCk6IHZvaWQge1xuICAgIGxldCBjdXJyZW50ID0gdGhpcy5zdGFydC5uZXh0U2libGluZztcbiAgICB3aGlsZSAoY3VycmVudCAmJiBjdXJyZW50ICE9PSB0aGlzLmVuZCkge1xuICAgICAgY29uc3QgdG9SZW1vdmUgPSBjdXJyZW50O1xuICAgICAgY3VycmVudCA9IGN1cnJlbnQubmV4dFNpYmxpbmc7XG4gICAgICB0b1JlbW92ZS5wYXJlbnROb2RlPy5yZW1vdmVDaGlsZCh0b1JlbW92ZSk7XG4gICAgfVxuICB9XG5cbiAgcHVibGljIGluc2VydChub2RlOiBOb2RlKTogdm9pZCB7XG4gICAgdGhpcy5lbmQucGFyZW50Tm9kZT8uaW5zZXJ0QmVmb3JlKG5vZGUsIHRoaXMuZW5kKTtcbiAgfVxuXG4gIHB1YmxpYyBub2RlcygpOiBOb2RlW10ge1xuICAgIGNvbnN0IHJlc3VsdDogTm9kZVtdID0gW107XG4gICAgbGV0IGN1cnJlbnQgPSB0aGlzLnN0YXJ0Lm5leHRTaWJsaW5nO1xuICAgIHdoaWxlIChjdXJyZW50ICYmIGN1cnJlbnQgIT09IHRoaXMuZW5kKSB7XG4gICAgICByZXN1bHQucHVzaChjdXJyZW50KTtcbiAgICAgIGN1cnJlbnQgPSBjdXJyZW50Lm5leHRTaWJsaW5nO1xuICAgIH1cbiAgICByZXR1cm4gcmVzdWx0O1xuICB9XG5cbiAgcHVibGljIGdldCBwYXJlbnQoKTogTm9kZSB8IG51bGwge1xuICAgIHJldHVybiB0aGlzLnN0YXJ0LnBhcmVudE5vZGU7XG4gIH1cbn1cbiIsImltcG9ydCB7IEJvdW5kYXJ5IH0gZnJvbSBcIi4vYm91bmRhcnlcIjtcbmltcG9ydCB7IGNsZWFyQm91bmRhcnksIGRlc3Ryb3lOb2RlLCByZWZyZXNoTm9kZSwgcmVmcmVzaENoaWxkcmVuIH0gZnJvbSBcIi4vZG9tLWxpZmVjeWNsZVwiO1xuaW1wb3J0IHR5cGUgeyBTY29wZSB9IGZyb20gXCIuL3Njb3BlXCI7XG5cbmV4cG9ydCB0eXBlIFJvdyA9IHsgc2NvcGU6IFNjb3BlOyBjb250ZW50OiBOb2RlIHwgQm91bmRhcnkgfTtcblxuLy8gTmF0aXZlIG1vdmVzIHByZXNlcnZlIGxpdmUgaW5wdXQgZm9jdXMgYW5kIGlmcmFtZSBzdGF0ZSBvbiByZW9yZGVyLlxuZnVuY3Rpb24gbW92ZShwYXJlbnQ6IE5vZGUsIG5vZGU6IE5vZGUsIGJlZm9yZTogTm9kZSkge1xuICBpZiAobm9kZS5wYXJlbnROb2RlID09PSBwYXJlbnQgJiYgXCJtb3ZlQmVmb3JlXCIgaW4gcGFyZW50ICYmIHR5cGVvZiBwYXJlbnQubW92ZUJlZm9yZSA9PT0gXCJmdW5jdGlvblwiKSB7XG4gICAgcGFyZW50Lm1vdmVCZWZvcmUobm9kZSwgYmVmb3JlKTtcbiAgfSBlbHNlIHBhcmVudC5pbnNlcnRCZWZvcmUobm9kZSwgYmVmb3JlKTtcbn1cblxuZnVuY3Rpb24gcmVtb3ZlKGNvbnRlbnQ6IFJvd1tcImNvbnRlbnRcIl0pIHtcbiAgaWYgKGNvbnRlbnQgaW5zdGFuY2VvZiBCb3VuZGFyeSkge1xuICAgIGNsZWFyQm91bmRhcnkoY29udGVudCk7XG4gICAgY29udGVudC5zdGFydC5yZW1vdmUoKTtcbiAgICBjb250ZW50LmVuZC5yZW1vdmUoKTtcbiAgfSBlbHNlIHtcbiAgICBkZXN0cm95Tm9kZShjb250ZW50KTtcbiAgICBjb250ZW50LnBhcmVudE5vZGU/LnJlbW92ZUNoaWxkKGNvbnRlbnQpO1xuICB9XG59XG5cbi8vIEEgbm9ybWFsIHJvdyBvd25zIG9uZSBub2RlLiBXcmFwcGVybGVzcyByb3dzIG93biBhIHJhbmdlLCBpbmNsdWRpbmcgYW55XG4vLyBtYXJrZXJzIGFkZGVkIGJ5IG5lc3RlZCBzdHJ1Y3R1cmFsIGRpcmVjdGl2ZXMgYWZ0ZXIgdGhlIGluaXRpYWwgcmVuZGVyLlxuZXhwb3J0IGZ1bmN0aW9uIHJlY29uY2lsZShcbiAgYm91bmRhcnk6IEJvdW5kYXJ5LFxuICBtb3VudGVkOiBNYXA8dW5rbm93biwgUm93PixcbiAgcGVuZGluZzogTWFwPHVua25vd24sIFNjb3BlPixcbiAgZ3JvdXBlZDogYm9vbGVhbixcbiAgcmVuZGVyOiAoc2NvcGU6IFNjb3BlLCBwYXJlbnQ6IEJvdW5kYXJ5KSA9PiBOb2RlXG4pIHtcbiAgZm9yIChjb25zdCBba2V5LCByb3ddIG9mIG1vdW50ZWQpIHtcbiAgICBpZiAoYm91bmRhcnkuZGlzcG9zZWQpIHJldHVybjtcbiAgICAvLyBBIHJlamVjdGVkIGxhenkgbW91bnQgY2FuIHJlbW92ZSBhIGhvc3QgYmV0d2VlbiBsaXN0IHVwZGF0ZXMuXG4gICAgaWYgKCFwZW5kaW5nLmhhcyhrZXkpIHx8ICghKHJvdy5jb250ZW50IGluc3RhbmNlb2YgQm91bmRhcnkpICYmICFyb3cuY29udGVudC5wYXJlbnROb2RlKSkge1xuICAgICAgbW91bnRlZC5kZWxldGUoa2V5KTtcbiAgICAgIHJlbW92ZShyb3cuY29udGVudCk7XG4gICAgfVxuICB9XG5cbiAgbGV0IGN1cnNvcjogTm9kZSA9IGJvdW5kYXJ5LnN0YXJ0O1xuICBmb3IgKGNvbnN0IFtrZXksIHNjb3BlXSBvZiBwZW5kaW5nKSB7XG4gICAgaWYgKGJvdW5kYXJ5LmRpc3Bvc2VkKSByZXR1cm47XG4gICAgbGV0IHJvdyA9IG1vdW50ZWQuZ2V0KGtleSk7XG4gICAgaWYgKHJvdykge1xuICAgICAgT2JqZWN0LmFzc2lnbihyb3cuc2NvcGUudmFsdWVzLCBzY29wZS52YWx1ZXMpO1xuICAgICAgY29uc3QgY29udGVudCA9IHJvdy5jb250ZW50O1xuICAgICAgaWYgKGNvbnRlbnQgaW5zdGFuY2VvZiBCb3VuZGFyeSkgcmVmcmVzaENoaWxkcmVuKGNvbnRlbnQuc3RhcnQubmV4dFNpYmxpbmcsIGNvbnRlbnQuZW5kKTtcbiAgICAgIGVsc2UgcmVmcmVzaE5vZGUoY29udGVudCk7XG4gICAgfSBlbHNlIHtcbiAgICAgIGNvbnN0IGdyb3VwID0gZ3JvdXBlZCAmJiBuZXcgQm91bmRhcnkoYm91bmRhcnksIFwicm93XCIpO1xuICAgICAgdHJ5IHtcbiAgICAgICAgY29uc3Qgbm9kZSA9IHJlbmRlcihzY29wZSwgZ3JvdXAgfHwgYm91bmRhcnkpO1xuICAgICAgICByb3cgPSB7IHNjb3BlOiBzY29wZSwgY29udGVudDogZ3JvdXAgfHwgbm9kZSB9O1xuICAgICAgICBtb3VudGVkLnNldChrZXksIHJvdyk7XG4gICAgICB9IGNhdGNoIChlcnJvcikge1xuICAgICAgICBpZiAoZ3JvdXApIHJlbW92ZShncm91cCk7XG4gICAgICAgIHRocm93IGVycm9yO1xuICAgICAgfVxuICAgIH1cbiAgICBpZiAoYm91bmRhcnkuZGlzcG9zZWQpIHJldHVybjtcblxuICAgIGNvbnN0IGNvbnRlbnQgPSByb3cuY29udGVudDtcbiAgICBjb25zdCBiZWZvcmUgPSBjdXJzb3IubmV4dFNpYmxpbmc7XG4gICAgaWYgKGNvbnRlbnQgaW5zdGFuY2VvZiBCb3VuZGFyeSkge1xuICAgICAgaWYgKGJlZm9yZSAhPT0gY29udGVudC5zdGFydCkge1xuICAgICAgICBmb3IgKGNvbnN0IG5vZGUgb2YgW2NvbnRlbnQuc3RhcnQsIC4uLmNvbnRlbnQubm9kZXMoKSwgY29udGVudC5lbmRdKSB7XG4gICAgICAgICAgaWYgKGJvdW5kYXJ5LmRpc3Bvc2VkKSByZXR1cm47XG4gICAgICAgICAgbW92ZShib3VuZGFyeS5wYXJlbnQsIG5vZGUsIGJlZm9yZSk7XG4gICAgICAgIH1cbiAgICAgIH1cbiAgICAgIGN1cnNvciA9IGNvbnRlbnQuZW5kO1xuICAgIH0gZWxzZSB7XG4gICAgICBpZiAoYmVmb3JlICE9PSBjb250ZW50KSBtb3ZlKGJvdW5kYXJ5LnBhcmVudCwgY29udGVudCwgYmVmb3JlKTtcbiAgICAgIGN1cnNvciA9IGNvbnRlbnQ7XG4gICAgfVxuICB9XG59XG4iLCJpbXBvcnQgdHlwZSB7IEF0dHJpYnV0ZSwgRWxlbWVudCwgS05vZGUgfSBmcm9tIFwiLi90eXBlcy9ub2Rlc1wiO1xuaW1wb3J0IHR5cGUgeyBTY29wZSB9IGZyb20gXCIuL3Njb3BlXCI7XG5cbmNsYXNzIEJpbmRpbmdzIHtcbiAgcHJpdmF0ZSBzb3VyY2U6IEF0dHJpYnV0ZVtdO1xuICBwcml2YXRlIG5hbWVzOiBzdHJpbmdbXTtcblxuICBjb25zdHJ1Y3Rvcihwcml2YXRlIHRhZzogc3RyaW5nLCBhdHRyaWJ1dGVzOiBBdHRyaWJ1dGVbXSkge1xuICAgIHRoaXMuc291cmNlID0gYXR0cmlidXRlcy5zbGljZSgpO1xuICAgIHRoaXMubmFtZXMgPSBhdHRyaWJ1dGVzLm1hcChhdHRyID0+IGF0dHIubmFtZSk7XG4gIH1cblxuICAvLyBUZW1wbGF0ZVBhcnNlciBleHBvc2VzIG11dGFibGUgbm9kZXMuIFZhbHVlcyBjYW4gY2hhbmdlIGluIHBsYWNlLCBidXRcbiAgLy8gY2hhbmdpbmcgYSBkaXJlY3RpdmUgbmFtZSBvciByZXBsYWNpbmcgYW4gYXR0cmlidXRlIG5lZWRzIGEgbmV3IHBsYW4uXG4gIG1hdGNoZXMobm9kZTogRWxlbWVudCkge1xuICAgIGlmIChub2RlLm5hbWUgIT09IHRoaXMudGFnIHx8IHRoaXMuc291cmNlLmxlbmd0aCAhPT0gbm9kZS5hdHRyaWJ1dGVzLmxlbmd0aCkgcmV0dXJuIGZhbHNlO1xuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgdGhpcy5zb3VyY2UubGVuZ3RoOyBpKyspIHtcbiAgICAgIGlmICh0aGlzLnNvdXJjZVtpXSAhPT0gbm9kZS5hdHRyaWJ1dGVzW2ldIHx8IHRoaXMubmFtZXNbaV0gIT09IHRoaXMuc291cmNlW2ldLm5hbWUpIHJldHVybiBmYWxzZTtcbiAgICB9XG4gICAgcmV0dXJuIHRydWU7XG4gIH1cblxuICBwbGFpbjogQXR0cmlidXRlW10gPSBbXTtcbiAgc2hvcnRoYW5kOiBBdHRyaWJ1dGVbXSA9IFtdO1xuICBldmVudHM6IEF0dHJpYnV0ZVtdID0gW107XG4gIGFyZ3M6IEF0dHJpYnV0ZVtdID0gW107XG4gIGRpcmVjdGl2ZXM6IFJlY29yZDxzdHJpbmcsIEF0dHJpYnV0ZT4gPSBPYmplY3QuY3JlYXRlKG51bGwpO1xufVxuXG5jb25zdCBlbXB0eSA9IG5ldyBCaW5kaW5ncyhcIlwiLCBbXSk7XG5jb25zdCBjYWNoZSA9IG5ldyBXZWFrTWFwPEVsZW1lbnQsIEJpbmRpbmdzPigpO1xuY29uc3QgcmVzZXJ2ZWQgPSBuZXcgU2V0KFtcIkBpZlwiLCBcIkBlbHNlaWZcIiwgXCJAZWxzZVwiLCBcIkBlYWNoXCIsIFwiQGxldFwiLCBcIkBrZXlcIiwgXCJAcmVmXCIsIFwiQGJpbmRcIiwgXCJAc2xvdFwiXSk7XG5cbi8vIFRlbXBsYXRlIG5vZGVzIGFyZSBzaGFyZWQgYWNyb3NzIHJvd3MgYW5kIGluc3RhbmNlcy4gT25seSBjbGFzc2lmeSBzeW50YXhcbi8vIGhlcmUuIFNjb3BlcywgZXhwcmVzc2lvbiByZXN1bHRzIGFuZCBkaXNwb3NlcnMgYmVsb25nIHRvIGluZGl2aWR1YWwgbW91bnRzLlxuZXhwb3J0IGZ1bmN0aW9uIGJpbmRpbmdzKG5vZGU6IEVsZW1lbnQpIHtcbiAgaWYgKCFub2RlLmF0dHJpYnV0ZXMubGVuZ3RoKSByZXR1cm4gZW1wdHk7XG4gIGxldCByZXN1bHQgPSBjYWNoZS5nZXQobm9kZSk7XG4gIGlmIChyZXN1bHQ/Lm1hdGNoZXMobm9kZSkpIHJldHVybiByZXN1bHQ7XG4gIHJlc3VsdCA9IG5ldyBCaW5kaW5ncyhub2RlLm5hbWUsIG5vZGUuYXR0cmlidXRlcyBhcyBBdHRyaWJ1dGVbXSk7XG4gIGZvciAoY29uc3QgYXR0ciBvZiBub2RlLmF0dHJpYnV0ZXMgYXMgQXR0cmlidXRlW10pIHtcbiAgICBjb25zdCBuYW1lID0gYXR0ci5uYW1lO1xuICAgIGlmICghbmFtZS5zdGFydHNXaXRoKFwiQFwiKSkgcmVzdWx0LnBsYWluLnB1c2goYXR0cik7XG4gICAgZWxzZSBpZiAobmFtZS5zdGFydHNXaXRoKFwiQG9uOlwiKSkgcmVzdWx0LmV2ZW50cy5wdXNoKGF0dHIpO1xuICAgIGVsc2UgaWYgKG5hbWUuc3RhcnRzV2l0aChcIkA6XCIpKSByZXN1bHQuYXJncy5wdXNoKGF0dHIpO1xuICAgIGVsc2UgaWYgKHJlc2VydmVkLmhhcyhuYW1lKSB8fCAobm9kZS5uYW1lID09PSBcInNsb3RcIiAmJiBuYW1lID09PSBcIkBuYW1lXCIpKSB7XG4gICAgICByZXN1bHQuZGlyZWN0aXZlc1tuYW1lXSA/Pz0gYXR0cjtcbiAgICB9IGVsc2UgcmVzdWx0LnNob3J0aGFuZC5wdXNoKGF0dHIpO1xuICB9XG4gIGNhY2hlLnNldChub2RlLCByZXN1bHQpO1xuICByZXR1cm4gcmVzdWx0O1xufVxuXG50eXBlIFNsb3QgPSBLTm9kZVtdICYgeyBzY29wZTogU2NvcGUgfTtcblxuZXhwb3J0IGZ1bmN0aW9uIGNhcHR1cmVTbG90cyhjaGlsZHJlbjogS05vZGVbXSwgc2NvcGU6IFNjb3BlKSB7XG4gIGNvbnN0IHNsb3RzOiBSZWNvcmQ8c3RyaW5nLCBTbG90PiA9IE9iamVjdC5jcmVhdGUobnVsbCk7XG4gIGNvbnN0IHNsb3QgPSAoKSA9PiBPYmplY3QuYXNzaWduKFtdIGFzIEtOb2RlW10sIHsgc2NvcGU6IHNjb3BlIH0pO1xuICBzbG90cy5kZWZhdWx0ID0gc2xvdCgpO1xuICBmb3IgKGNvbnN0IGNoaWxkIG9mIGNoaWxkcmVuKSB7XG4gICAgY29uc3QgYXR0ciA9IGNoaWxkLnR5cGUgPT09IFwiZWxlbWVudFwiICYmIGJpbmRpbmdzKGNoaWxkIGFzIEVsZW1lbnQpLmRpcmVjdGl2ZXNbXCJAc2xvdFwiXTtcbiAgICBjb25zdCBuYW1lID0gYXR0ciA/IGF0dHIudmFsdWUgOiBcImRlZmF1bHRcIjtcbiAgICAoc2xvdHNbbmFtZV0gPz89IHNsb3QoKSkucHVzaChjaGlsZCk7XG4gIH1cbiAgcmV0dXJuIHNsb3RzO1xufVxuIiwiaW1wb3J0IHsgdHlwZSBCb3VuZE5vZGUsIHRyYWNrRWZmZWN0LCB0cmFja0JvdW5kYXJ5LCBjbGVhckJvdW5kYXJ5LCByZWZyZXNoQ2hpbGRyZW4sIGRlc3Ryb3lJbnN0YW5jZSwgZGVzdHJveU5vZGUgfSBmcm9tIFwiLi9kb20tbGlmZWN5Y2xlXCI7XG5pbXBvcnQgeyBiaW5kaW5nRmFpbGVkLCBrZXllZEFyZ3MsIHR5cGUgQ29tcG9uZW50LCB0eXBlIENvbXBvbmVudENsYXNzLCB0eXBlIENvbXBvbmVudFJlZ2lzdHJ5IH0gZnJvbSBcIi4vY29tcG9uZW50XCI7XG5pbXBvcnQgeyBUZW1wbGF0ZUludGVycHJldGVyIH0gZnJvbSBcIi4vaW50ZXJwcmV0ZXJcIjtcbmltcG9ydCB7IFJvdXRlciwgUm91dGVDb25maWcsIHRlbXBsYXRlUm91dGVzIH0gZnJvbSBcIi4vcm91dGVyXCI7XG5pbXBvcnQgeyBTY29wZSwgQ2FsbGJhY2tTY29wZSwgTG9jYWxTY29wZSB9IGZyb20gXCIuL3Njb3BlXCI7XG5pbXBvcnQgeyBiaW5kRXZlbnQgfSBmcm9tIFwiLi9ldmVudHNcIjtcbmltcG9ydCB7IGF0dHJpYnV0ZVdyaXRlciB9IGZyb20gXCIuL2F0dHJpYnV0ZXNcIjtcbmltcG9ydCB7IGJpbmRDb250cm9sLCBvcHRpb25zQ2hhbmdlZCwgc3luY0NvbnRyb2wgfSBmcm9tIFwiLi9jb250cm9sc1wiO1xuaW1wb3J0IHsgZWZmZWN0LCB1bnRyYWNrZWQgfSBmcm9tIFwiLi9zaWduYWxcIjtcbmltcG9ydCB7IHN1YnNjcmliZSB9IGZyb20gXCIuL2xhenlcIjtcbmltcG9ydCB7IHJlY29uY2lsZSwgdHlwZSBSb3cgfSBmcm9tIFwiLi9rZXllZFwiO1xuaW1wb3J0IHsgQm91bmRhcnkgfSBmcm9tIFwiLi9ib3VuZGFyeVwiO1xuaW1wb3J0IHsgYmluZGluZ3MsIGNhcHR1cmVTbG90cyB9IGZyb20gXCIuL3RlbXBsYXRlLWJpbmRpbmdzXCI7XG5pbXBvcnQgeyBUZW1wbGF0ZVBhcnNlciB9IGZyb20gXCIuL3RlbXBsYXRlLXBhcnNlclwiO1xuaW1wb3J0IHsgcXVldWVVcGRhdGUsIGZsdXNoU3luYywgaXNCYXRjaGluZywgaXNVcGRhdGluZyB9IGZyb20gXCIuL3NjaGVkdWxlclwiO1xuaW1wb3J0IHsgS2FzcGVyRXJyb3IsIEtFcnJvckNvZGUsIEtFcnJvckNvZGVUeXBlIH0gZnJvbSBcIi4vdHlwZXMvZXJyb3JcIjtcbmltcG9ydCB7IGhhbmRsZUVycm9yLCB0eXBlIEVycm9ySGFuZGxlckZuIH0gZnJvbSBcIi4vZXJyb3ItaGFuZGxlclwiO1xuaW1wb3J0ICogYXMgS05vZGUgZnJvbSBcIi4vdHlwZXMvbm9kZXNcIjtcblxuLy8gRGlmZmVyZW50IGFwcHMgY2FuIHN5bmNocm9ub3VzbHkgY2xhaW0gdGhlIHNhbWUgcm9vdCBkdXJpbmcgY29uc3RydWN0aW9uXG4vLyBvciB0ZWFyZG93bi4gT25seSB0aGUgbGF0ZXN0IG1vdW50IG1heSByZXBsYWNlIGl0cyBjaGlsZHJlbi5cbmNvbnN0IG1vdW50cyA9IG5ldyBXZWFrTWFwPE5vZGUsIG9iamVjdD4oKTtcblxuZnVuY3Rpb24gY2xhaW0oY29udGFpbmVyOiBCb3VuZE5vZGUpIHtcbiAgaWYgKGNvbnRhaW5lci4ka2FzcGVyRWZmZWN0cyA9PT0gbnVsbCkgZGVsZXRlIGNvbnRhaW5lci4ka2FzcGVyRWZmZWN0cztcbiAgY29uc3QgdG9rZW4gPSB7fTtcbiAgbW91bnRzLnNldChjb250YWluZXIsIHRva2VuKTtcbiAgcmV0dXJuIHRva2VuO1xufVxuXG5mdW5jdGlvbiBkaXNwb3NlZChwYXJlbnQ/OiBCb3VuZE5vZGUgfCBCb3VuZGFyeSkge1xuICByZXR1cm4gcGFyZW50IGluc3RhbmNlb2YgQm91bmRhcnkgPyBwYXJlbnQuZGlzcG9zZWQgOiBwYXJlbnQ/LiRrYXNwZXJFZmZlY3RzID09PSBudWxsO1xufVxuXG5mdW5jdGlvbiBpbnNlcnQocGFyZW50OiBOb2RlIHwgQm91bmRhcnksIGNoaWxkOiBCb3VuZE5vZGUsIHRva2VuPzogb2JqZWN0KSB7XG4gIC8vIEEgYmluZGluZyBvciBjb21wb25lbnQgYXJndW1lbnQgY2FuIHJlcGxhY2UgaXRzIG93biBtb3VudCBiZWZvcmUgdGhlXG4gIC8vIG5ldyBjaGlsZCBoYXMgYmVlbiBpbnNlcnRlZCBhbmQgYmVjb21lIHZpc2libGUgdG8gbm9ybWFsIHRlYXJkb3duLlxuICBpZiAoZGlzcG9zZWQocGFyZW50KSB8fCAodG9rZW4gJiYgbW91bnRzLmdldChwYXJlbnQgYXMgTm9kZSkgIT09IHRva2VuKSkge1xuICAgIGRlc3Ryb3lOb2RlKGNoaWxkKTtcbiAgICByZXR1cm4gZmFsc2U7XG4gIH1cbiAgaWYgKHBhcmVudCBpbnN0YW5jZW9mIEJvdW5kYXJ5KSBwYXJlbnQuaW5zZXJ0KGNoaWxkKTtcbiAgZWxzZSBwYXJlbnQ/LmFwcGVuZENoaWxkKGNoaWxkKTtcbiAgcmV0dXJuIGNoaWxkLiRrYXNwZXJFZmZlY3RzICE9PSBudWxsO1xufVxuXG50eXBlIElmRWxzZU5vZGUgPSBbS05vZGUuRWxlbWVudCwgS05vZGUuQXR0cmlidXRlLCBLTm9kZS5BdHRyaWJ1dGU/XTtcbnR5cGUgQnJhbmNoID0geyBtYXRjaDogSWZFbHNlTm9kZTsgc2NvcGU6IFNjb3BlOyBmYWlsZWQ/OiBib29sZWFuIH07XG5cbmV4cG9ydCBjbGFzcyBUcmFuc3BpbGVyIGltcGxlbWVudHMgS05vZGUuS05vZGVWaXNpdG9yPHZvaWQ+IHtcbiAgcHJpdmF0ZSBicmFuY2g/OiBCcmFuY2g7XG4gIHByaXZhdGUgdGVtcGxhdGVQYXJzZXIgPSBuZXcgVGVtcGxhdGVQYXJzZXIoKTtcbiAgcHJpdmF0ZSBpbnRlcnByZXRlciA9IG5ldyBUZW1wbGF0ZUludGVycHJldGVyKCk7XG4gIHB1YmxpYyByZWdpc3RyeTogQ29tcG9uZW50UmVnaXN0cnkgPSB7fTtcbiAgcHVibGljIG1vZGU6IFwiZGV2ZWxvcG1lbnRcIiB8IFwicHJvZHVjdGlvblwiID0gXCJkZXZlbG9wbWVudFwiO1xuXG4gIHJlYWRvbmx5IG9uRXJyb3I/OiBFcnJvckhhbmRsZXJGbjtcblxuICBjb25zdHJ1Y3RvcihvcHRpb25zPzogeyByZWdpc3RyeTogQ29tcG9uZW50UmVnaXN0cnk7IG9uRXJyb3I/OiBFcnJvckhhbmRsZXJGbiB9KSB7XG4gICAgdGhpcy5vbkVycm9yID0gb3B0aW9ucz8ub25FcnJvcjtcbiAgICB0aGlzLnJlZ2lzdHJ5W1wicm91dGVyXCJdID0geyBjb21wb25lbnQ6IFJvdXRlciB9O1xuICAgIGlmICghb3B0aW9ucykgcmV0dXJuO1xuICAgIGlmIChvcHRpb25zLnJlZ2lzdHJ5KSB7XG4gICAgICB0aGlzLnJlZ2lzdHJ5ID0geyAuLi50aGlzLnJlZ2lzdHJ5LCAuLi5vcHRpb25zLnJlZ2lzdHJ5IH07XG4gICAgfVxuICB9XG5cbiAgLy8gQWxsIG1vdW50IHBhdGhzLCBpbmNsdWRpbmcgZGV2IGhvdCByZXBsYWNlbWVudCwgZW50ZXIgaGVyZS4gVGhlIGxleGljYWxcbiAgLy8gcGFyZW50IGNhbiBkaWZmZXIgZnJvbSB0aGUgYWN0aXZlIHNjb3BlIHdoZW4gYSBsYXp5IGltcG9ydCByZXNvbHZlcy5cbiAgcHJpdmF0ZSByZW5kZXJDb21wb25lbnRJbnN0YW5jZShcbiAgICBpbnN0YW5jZTogQ29tcG9uZW50ICYgeyAkc2xvdHM/OiBSZWNvcmQ8c3RyaW5nLCB1bmtub3duPiB9LFxuICAgIG5vZGVzOiBLTm9kZS5LTm9kZVtdLFxuICAgIGVsZW1lbnQ6IEhUTUxFbGVtZW50LFxuICAgIHBhcmVudD86IFNjb3BlLFxuICAgIHNsb3RzPzogUmVjb3JkPHN0cmluZywgdW5rbm93bj4sXG4gICAgYnJhbmNoID0gdGhpcy5icmFuY2hcbiAgKTogdm9pZCB7XG4gICAgbGV0IHJlbmRlcmluZyA9IGZhbHNlLCBwZW5kaW5nID0gZmFsc2U7XG4gICAgY29uc3QgcmVuZGVyID0gKGluaXRpYWw6IGJvb2xlYW4pID0+IHVudHJhY2tlZCgoKSA9PiB7XG4gICAgICBjb25zdCBzaWduYWwgPSBpbnN0YW5jZS4kYWJvcnRDb250cm9sbGVyPy5zaWduYWw7XG4gICAgICBpZiAoc2lnbmFsPy5hYm9ydGVkKSByZXR1cm47XG4gICAgICBpZiAocmVuZGVyaW5nKSB7XG4gICAgICAgIHBlbmRpbmcgPSB0cnVlO1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG4gICAgICByZW5kZXJpbmcgPSB0cnVlO1xuICAgICAgY29uc3QgcHJldmlvdXMgPSB0aGlzLmludGVycHJldGVyLnNjb3BlO1xuICAgICAgY29uc3QgZW5jbG9zaW5nID0gdGhpcy5icmFuY2g7XG4gICAgICB0aGlzLmJyYW5jaCA9IGJyYW5jaDtcbiAgICAgIHRyeSB7XG4gICAgICAgIGxldCBwYXNzID0gMDtcbiAgICAgICAgZG8ge1xuICAgICAgICAgIGlmIChwYXNzID09PSAxMDApIHRocm93IEVycm9yKFwiUmVjdXJzaXZlIGNvbXBvbmVudCB1cGRhdGUgbGltaXQgZXhjZWVkZWRcIik7XG4gICAgICAgICAgaWYgKCFpbml0aWFsIHx8IHBhc3MpIHtcbiAgICAgICAgICAgIHRoaXMuZGVzdHJveShlbGVtZW50KTtcbiAgICAgICAgICAgIGlmIChzaWduYWw/LmFib3J0ZWQpIHJldHVybjtcbiAgICAgICAgICAgIGVsZW1lbnQucmVwbGFjZUNoaWxkcmVuKCk7XG4gICAgICAgICAgfVxuICAgICAgICAgIC8vIFJlcXVlc3RzIGZyb20gb25EZXN0cm95IGFyZSBzYXRpc2ZpZWQgYnkgdGhlIHJlbmRlciBhYm91dCB0byBydW4uXG4gICAgICAgICAgcGVuZGluZyA9IGZhbHNlO1xuICAgICAgICAgIGlmIChzbG90cykgaW5zdGFuY2UuJHNsb3RzID0gc2xvdHM7XG4gICAgICAgICAgY29uc3Qgc2NvcGUgPSB0aGlzLmludGVycHJldGVyLnNjb3BlID0gbmV3IFNjb3BlKHBhcmVudCwgaW5zdGFuY2UpO1xuICAgICAgICAgIHNjb3BlLnNldChcIiRpbnN0YW5jZVwiLCBpbnN0YW5jZSk7XG4gICAgICAgICAgZmx1c2hTeW5jKCgpID0+IHRoaXMuY3JlYXRlU2libGluZ3Mobm9kZXMsIGVsZW1lbnQpKTtcbiAgICAgICAgICBpZiAoaW5pdGlhbCAmJiAhcGFzcyAmJiAhc2lnbmFsPy5hYm9ydGVkKSBpbnN0YW5jZS5vbk1vdW50Py4oKTtcbiAgICAgICAgICBpZiAoIXBlbmRpbmcgJiYgIXNpZ25hbD8uYWJvcnRlZCAmJiAhaXNVcGRhdGluZyhpbnN0YW5jZSkpIGluc3RhbmNlLm9uUmVuZGVyPy4oKTtcbiAgICAgICAgICBwYXNzKys7XG4gICAgICAgIH0gd2hpbGUgKHBlbmRpbmcgJiYgIXNpZ25hbD8uYWJvcnRlZCk7XG4gICAgICB9IGNhdGNoIChlcnJvcikge1xuICAgICAgICBpZiAoKGVsZW1lbnQgYXMgQm91bmROb2RlKS4ka2FzcGVySW5zdGFuY2UgPT09IGluc3RhbmNlKSB7XG4gICAgICAgICAgLy8gVGhlIGNhbGxlciBvd25zIHRoZSBob3N0LiBIb3QgcmVwbGFjZW1lbnQgY2FuIHJldXNlIGl0IGFmdGVyXG4gICAgICAgICAgLy8gYSBmYWlsZWQgZWRpdDsgbWFudWFsIHJlbmRlcigpIGNhbiByZXRyeSB3aXRoIHRoZSBzYW1lIGluc3RhbmNlLlxuICAgICAgICAgIGlmIChpbml0aWFsKSB0aGlzLmRlc3Ryb3lJbnN0YW5jZShlbGVtZW50KTtcbiAgICAgICAgICB0aGlzLmRlc3Ryb3koZWxlbWVudCk7XG4gICAgICAgICAgZWxlbWVudC5yZXBsYWNlQ2hpbGRyZW4oKTtcbiAgICAgICAgfVxuICAgICAgICB0aHJvdyBlcnJvcjtcbiAgICAgIH0gZmluYWxseSB7XG4gICAgICAgIHJlbmRlcmluZyA9IGZhbHNlO1xuICAgICAgICB0aGlzLmJyYW5jaCA9IGVuY2xvc2luZztcbiAgICAgICAgdGhpcy5pbnRlcnByZXRlci5zY29wZSA9IHByZXZpb3VzO1xuICAgICAgfVxuICAgIH0pO1xuICAgIGluc3RhbmNlLiRyZW5kZXIgPSAoKSA9PiByZW5kZXIoZmFsc2UpO1xuICAgIHJlbmRlcih0cnVlKTtcbiAgfVxuXG4gIHB1YmxpYyByZXNvbHZlTm9kZXModGFnOiBzdHJpbmcpOiBLTm9kZS5LTm9kZVtdIHtcbiAgICBjb25zdCBlbnRyeSA9IHRoaXMucmVnaXN0cnlbdGFnXTtcbiAgICBpZiAoZW50cnkubm9kZXMgIT09IHVuZGVmaW5lZCkgcmV0dXJuIGVudHJ5Lm5vZGVzO1xuICAgIGNvbnN0IHNvdXJjZSA9IChlbnRyeS5jb21wb25lbnQgYXMgYW55KS50ZW1wbGF0ZTtcbiAgICBpZiAoIXNvdXJjZSkge1xuICAgICAgZW50cnkubm9kZXMgPSBbXTtcbiAgICAgIHJldHVybiBlbnRyeS5ub2RlcztcbiAgICB9XG4gICAgZW50cnkubm9kZXMgPSB0aGlzLnRlbXBsYXRlUGFyc2VyLnBhcnNlKHNvdXJjZSk7XG4gICAgcmV0dXJuIGVudHJ5Lm5vZGVzO1xuICB9XG5cbiAgcHJpdmF0ZSBiaW5kTWV0aG9kcyhlbnRpdHk6IGFueSk6IHZvaWQge1xuICAgIGlmICghZW50aXR5IHx8IHR5cGVvZiBlbnRpdHkgIT09IFwib2JqZWN0XCIpIHJldHVybjtcblxuICAgIGxldCBwcm90byA9IE9iamVjdC5nZXRQcm90b3R5cGVPZihlbnRpdHkpO1xuICAgIHdoaWxlIChwcm90byAmJiBwcm90byAhPT0gT2JqZWN0LnByb3RvdHlwZSkge1xuICAgICAgZm9yIChjb25zdCBrZXkgb2YgT2JqZWN0LmdldE93blByb3BlcnR5TmFtZXMocHJvdG8pKSB7XG4gICAgICAgIGlmIChPYmplY3QuZ2V0T3duUHJvcGVydHlEZXNjcmlwdG9yKHByb3RvLCBrZXkpPy5nZXQpIGNvbnRpbnVlO1xuICAgICAgICBpZiAoXG4gICAgICAgICAgdHlwZW9mIGVudGl0eVtrZXldID09PSBcImZ1bmN0aW9uXCIgJiZcbiAgICAgICAgICBrZXkgIT09IFwiY29uc3RydWN0b3JcIiAmJlxuICAgICAgICAgICFPYmplY3QucHJvdG90eXBlLmhhc093blByb3BlcnR5LmNhbGwoZW50aXR5LCBrZXkpXG4gICAgICAgICkge1xuICAgICAgICAgIGVudGl0eVtrZXldID0gZW50aXR5W2tleV0uYmluZChlbnRpdHkpO1xuICAgICAgICB9XG4gICAgICB9XG4gICAgICBwcm90byA9IE9iamVjdC5nZXRQcm90b3R5cGVPZihwcm90byk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBiaW5kaW5nRXJyb3IoZXJyb3I6IHVua25vd24sIGluc3RhbmNlOiBhbnksIG5vZGU6IEtOb2RlLktOb2RlKSB7XG4gICAgY29uc3QgZXJyID0gZXJyb3IgaW5zdGFuY2VvZiBLYXNwZXJFcnJvciA/IGVycm9yIDogbmV3IEthc3BlckVycm9yKFxuICAgICAgS0Vycm9yQ29kZS5SVU5USU1FX0VSUk9SLCB7IG1lc3NhZ2U6IGVycm9yIGluc3RhbmNlb2YgRXJyb3IgPyBlcnJvci5tZXNzYWdlIDogU3RyaW5nKGVycm9yKSB9XG4gICAgKTtcbiAgICBpZiAoZXJyICE9PSBlcnJvcikgZXJyLmNhdXNlID0gZXJyb3I7XG4gICAgaWYgKGVyci5kaXJlY3RpdmUpIHJldHVybiBlcnI7XG5cbiAgICBjb25zdCBzb3VyY2UgPSBpbnN0YW5jZT8uY29uc3RydWN0b3I/LiRzb3VyY2U7XG4gICAgZXJyLmNvbXBvbmVudCA9IGluc3RhbmNlPy5jb25zdHJ1Y3Rvcj8ubmFtZTtcbiAgICBlcnIuZmlsZSA9IHNvdXJjZT8uZmlsZTtcbiAgICBlcnIubGluZSA9IChzb3VyY2U/Lm9mZnNldCA/PyAwKSArIG5vZGUubGluZTtcbiAgICBlcnIuZGlyZWN0aXZlID0gbm9kZS50eXBlID09PSBcImF0dHJpYnV0ZVwiID8gKG5vZGUgYXMgS05vZGUuQXR0cmlidXRlKS5uYW1lIDogXCJ7eyB9fVwiO1xuICAgIGVyci5tZXNzYWdlICs9IGBcXG4gIGF0ICR7ZXJyLmZpbGUgPz8gZXJyLmNvbXBvbmVudCA/PyBcInRlbXBsYXRlXCJ9OiR7ZXJyLmxpbmV9ICgke2Vyci5kaXJlY3RpdmV9KWA7XG5cbiAgICBjb25zdCBuYW1lID0gZXJyLmNvZGUgPT09IEtFcnJvckNvZGUuTk9UX0FfRlVOQ1RJT04gJiYgZXJyLmFyZ3MubmFtZTtcbiAgICBpZiAobmFtZSAmJiBpbnN0YW5jZSAmJiB0aGlzLm1vZGUgPT09IFwiZGV2ZWxvcG1lbnRcIikge1xuICAgICAgLy8gU3VnZ2VzdCBhIG1ldGhvZCBvbmUgaW5zZXJ0aW9uLCBkZWxldGlvbiBvciBzdWJzdGl0dXRpb24gYXdheS5cbiAgICAgIGNvbnN0IHNpbWlsYXIgPSBPYmplY3Qua2V5cyhpbnN0YW5jZSkuZmluZChrZXkgPT4ge1xuICAgICAgICBpZiAoa2V5ID09PSBuYW1lIHx8IE1hdGguYWJzKGtleS5sZW5ndGggLSBuYW1lLmxlbmd0aCkgPiAxIHx8XG4gICAgICAgICAgICB0eXBlb2YgT2JqZWN0LmdldE93blByb3BlcnR5RGVzY3JpcHRvcihpbnN0YW5jZSwga2V5KT8udmFsdWUgIT09IFwiZnVuY3Rpb25cIikgcmV0dXJuIGZhbHNlO1xuICAgICAgICBsZXQgaSA9IDA7XG4gICAgICAgIHdoaWxlIChrZXlbaV0gPT09IG5hbWVbaV0pIGkrKztcbiAgICAgICAgcmV0dXJuIGtleS5zbGljZShpICsgTnVtYmVyKGtleS5sZW5ndGggPj0gbmFtZS5sZW5ndGgpKSA9PT0gbmFtZS5zbGljZShpICsgTnVtYmVyKG5hbWUubGVuZ3RoID49IGtleS5sZW5ndGgpKTtcbiAgICAgIH0pO1xuICAgICAgZXJyLmhpbnQgPSBzaW1pbGFyID8gYERpZCB5b3UgbWVhbiBcIiR7c2ltaWxhcn1cIj9gIDogXCJDaGVjayB0aGUgbWV0aG9kIG5hbWUgYW5kIHRlbXBsYXRlIGltcG9ydHMuXCI7XG4gICAgICBlcnIubWVzc2FnZSArPSBcIlxcbiAgXCIgKyBlcnIuaGludDtcbiAgICB9XG4gICAgcmV0dXJuIGVycjtcbiAgfVxuXG4gIC8vIENyZWF0ZXMgYW4gZWZmZWN0IHRoYXQgcmVzdG9yZXMgdGhlIGN1cnJlbnQgc2NvcGUgb24gZXZlcnkgcmUtcnVuLFxuICAvLyBzbyBlZmZlY3RzIHNldCB1cCBpbnNpZGUgQGVhY2ggYWx3YXlzIGV2YWx1YXRlIGluIHRoZWlyIGl0ZW0gc2NvcGUuXG4gIHByaXZhdGUgc2NvcGVkRWZmZWN0KG5vZGU6IEtOb2RlLktOb2RlLCBmbjogKCkgPT4gdm9pZCk6ICgpID0+IHZvaWQge1xuICAgIGNvbnN0IHNjb3BlID0gdGhpcy5pbnRlcnByZXRlci5zY29wZTtcbiAgICByZXR1cm4gZWZmZWN0KCgpID0+IHtcbiAgICAgIGNvbnN0IHByZXYgPSB0aGlzLmludGVycHJldGVyLnNjb3BlO1xuICAgICAgdGhpcy5pbnRlcnByZXRlci5zY29wZSA9IHNjb3BlO1xuICAgICAgdHJ5IHtcbiAgICAgICAgZm4oKTtcbiAgICAgIH0gY2F0Y2ggKGUpIHtcbiAgICAgICAgY29uc3QgaW5zdGFuY2UgPSBzY29wZS5nZXQoXCIkaW5zdGFuY2VcIik7XG4gICAgICAgIGNvbnN0IGVycm9yID0gdGhpcy5iaW5kaW5nRXJyb3IoZSwgaW5zdGFuY2UsIG5vZGUpO1xuICAgICAgICBpZiAoIWlzQmF0Y2hpbmcoKSkgdGhyb3cgZXJyb3I7XG4gICAgICAgIGJpbmRpbmdGYWlsZWQoZSk7XG4gICAgICAgIHVudHJhY2tlZCgoKSA9PiBoYW5kbGVFcnJvcihlcnJvciwgXCJyZW5kZXJcIiwgaW5zdGFuY2UpKTtcbiAgICAgIH0gZmluYWxseSB7XG4gICAgICAgIHRoaXMuaW50ZXJwcmV0ZXIuc2NvcGUgPSBwcmV2O1xuICAgICAgfVxuICAgIH0pO1xuICB9XG5cbiAgLy8gV3JhcHMgYSByZWZyZXNoIGZ1bmN0aW9uIHNvIGl0IHJlc3RvcmVzIHRoZSBjb3JyZWN0IHNjb3BlIHdoZW4gY2FsbGVkXG4gIC8vIGRpcmVjdGx5IGJ5IHJlZnJlc2hOb2RlIChvdXRzaWRlIG9mIHRoZSBzaWduYWwgZWZmZWN0IG1hY2hpbmVyeSkuXG4gIHByaXZhdGUgc2NvcGVkUmVmcmVzaChmbjogKCkgPT4gdm9pZCk6ICgpID0+IHZvaWQge1xuICAgIGNvbnN0IHNjb3BlID0gdGhpcy5pbnRlcnByZXRlci5zY29wZTtcbiAgICByZXR1cm4gKCkgPT4ge1xuICAgICAgY29uc3QgcHJldiA9IHRoaXMuaW50ZXJwcmV0ZXIuc2NvcGU7XG4gICAgICB0aGlzLmludGVycHJldGVyLnNjb3BlID0gc2NvcGU7XG4gICAgICB0cnkge1xuICAgICAgICBmbigpO1xuICAgICAgfSBjYXRjaCAoZXJyb3IpIHtcbiAgICAgICAgYmluZGluZ0ZhaWxlZChlcnJvcik7XG4gICAgICAgIGhhbmRsZUVycm9yKGVycm9yLCBcInJlbmRlclwiLCBzY29wZS5nZXQoXCIkaW5zdGFuY2VcIikpO1xuICAgICAgfSBmaW5hbGx5IHtcbiAgICAgICAgdGhpcy5pbnRlcnByZXRlci5zY29wZSA9IHByZXY7XG4gICAgICB9XG4gICAgfTtcbiAgfVxuXG4gIHB1YmxpYyB0cmFuc3BpbGUoXG4gICAgbm9kZXM6IEtOb2RlLktOb2RlW10sXG4gICAgZW50aXR5OiBhbnksXG4gICAgY29udGFpbmVyOiBFbGVtZW50XG4gICk6IE5vZGUge1xuICAgIGNvbnN0IG1vdW50ID0gY2xhaW0oY29udGFpbmVyKTtcbiAgICB0aGlzLmRlc3Ryb3koY29udGFpbmVyKTtcbiAgICBpZiAobW91bnRzLmdldChjb250YWluZXIpICE9PSBtb3VudCkgcmV0dXJuIGNvbnRhaW5lcjtcbiAgICBjb250YWluZXIucmVwbGFjZUNoaWxkcmVuKCk7XG4gICAgdGhpcy5iaW5kTWV0aG9kcyhlbnRpdHkpO1xuICAgIHRoaXMuaW50ZXJwcmV0ZXIuc2NvcGUgPSBuZXcgU2NvcGUobnVsbCwgZW50aXR5KTtcbiAgICB0aGlzLmludGVycHJldGVyLnNjb3BlLnNldChcIiRpbnN0YW5jZVwiLCBlbnRpdHkpO1xuICAgIHRyeSB7XG4gICAgICBmbHVzaFN5bmMoKCkgPT4gdGhpcy5jcmVhdGVTaWJsaW5ncyhub2RlcywgY29udGFpbmVyLCBtb3VudCkpO1xuICAgICAgcmV0dXJuIGNvbnRhaW5lcjtcbiAgICB9IGNhdGNoIChlcnJvcikge1xuICAgICAgaWYgKG1vdW50cy5nZXQoY29udGFpbmVyKSA9PT0gbW91bnQpIHRoaXMuZGVzdHJveShjb250YWluZXIpO1xuICAgICAgaWYgKG1vdW50cy5nZXQoY29udGFpbmVyKSA9PT0gbW91bnQpIGNvbnRhaW5lci5yZXBsYWNlQ2hpbGRyZW4oKTtcbiAgICAgIHRocm93IGVycm9yO1xuICAgIH1cbiAgfVxuXG4gIHB1YmxpYyB2aXNpdEVsZW1lbnRLTm9kZShub2RlOiBLTm9kZS5FbGVtZW50LCBwYXJlbnQ/OiBOb2RlKTogdm9pZCB7XG4gICAgdGhpcy5jcmVhdGVFbGVtZW50KG5vZGUsIHBhcmVudCk7XG4gIH1cblxuICBwdWJsaWMgdmlzaXRUZXh0S05vZGUobm9kZTogS05vZGUuVGV4dCwgcGFyZW50PzogTm9kZSk6IHZvaWQge1xuICAgIGNvbnN0IGR5bmFtaWMgPSBub2RlLnZhbHVlLmluY2x1ZGVzKFwie3tcIik7XG4gICAgY29uc3QgdGV4dCA9IGRvY3VtZW50LmNyZWF0ZVRleHROb2RlKGR5bmFtaWMgPyBcIlwiIDogbm9kZS52YWx1ZSk7XG4gICAgaWYgKCFpbnNlcnQocGFyZW50LCB0ZXh0KSB8fCAhZHluYW1pYykgcmV0dXJuO1xuICAgIGNvbnN0IG9wdGlvbiA9IHBhcmVudCBpbnN0YW5jZW9mIEhUTUxPcHRpb25FbGVtZW50ID8gcGFyZW50IDogbnVsbDtcbiAgICBjb25zdCBzdG9wID0gdGhpcy5zY29wZWRFZmZlY3Qobm9kZSwgKCkgPT4ge1xuICAgICAgY29uc3QgbmV3VmFsdWUgPSB0aGlzLmludGVycHJldGVyLnJlbmRlcihub2RlLnZhbHVlKTtcbiAgICAgIGNvbnN0IGluc3RhbmNlID0gdGhpcy5pbnRlcnByZXRlci5zY29wZS5nZXQoXCIkaW5zdGFuY2VcIik7XG4gICAgICBpZiAoaW5zdGFuY2UpIHtcbiAgICAgICAgcXVldWVVcGRhdGUoaW5zdGFuY2UsICgpID0+IHtcbiAgICAgICAgICBpZiAodGV4dC5kYXRhICE9PSBuZXdWYWx1ZSkge1xuICAgICAgICAgICAgdGV4dC5kYXRhID0gbmV3VmFsdWU7XG4gICAgICAgICAgICBpZiAob3B0aW9uKSBvcHRpb25zQ2hhbmdlZChvcHRpb24ucGFyZW50Tm9kZSwgaW5zdGFuY2UpO1xuICAgICAgICAgIH1cbiAgICAgICAgfSwgdGV4dCk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICB0ZXh0LnRleHRDb250ZW50ID0gbmV3VmFsdWU7XG4gICAgICB9XG4gICAgfSk7XG4gICAgdHJhY2tFZmZlY3QodGV4dCwgc3RvcCk7XG4gIH1cblxuICBwdWJsaWMgdmlzaXRBdHRyaWJ1dGVLTm9kZShub2RlOiBLTm9kZS5BdHRyaWJ1dGUsIHBhcmVudD86IE5vZGUpOiB2b2lkIHtcbiAgICBpZiAoIXBhcmVudCkgcmV0dXJuO1xuICAgIGNvbnN0IGVsZW1lbnQgPSBwYXJlbnQgYXMgRWxlbWVudDtcbiAgICBpZiAoIW5vZGUudmFsdWUuaW5jbHVkZXMoXCJ7e1wiKSkge1xuICAgICAgZWxlbWVudC5zZXRBdHRyaWJ1dGUobm9kZS5uYW1lLCBub2RlLnZhbHVlKTtcbiAgICAgIHJldHVybjtcbiAgICB9XG4gICAgLy8gQXR0cmlidXRlcyBjYW4gYmUgcmVwbGFjZWQgaW5kZXBlbmRlbnRseSBvZiB0aGVpciBlbGVtZW50LlxuICAgIHRyYWNrRWZmZWN0KGVsZW1lbnQsIHRoaXMuc2NvcGVkRWZmZWN0KG5vZGUsICgpID0+IHtcbiAgICAgIEVsZW1lbnQucHJvdG90eXBlLnNldEF0dHJpYnV0ZS5jYWxsKGVsZW1lbnQsIG5vZGUubmFtZSwgdGhpcy5pbnRlcnByZXRlci5yZW5kZXIobm9kZS52YWx1ZSkpO1xuICAgICAgaWYgKG5vZGUubmFtZSA9PT0gXCJ2YWx1ZVwiKSB7XG4gICAgICAgIGlmIChlbGVtZW50IGluc3RhbmNlb2YgSFRNTE9wdGlvbkVsZW1lbnQpIG9wdGlvbnNDaGFuZ2VkKGVsZW1lbnQucGFyZW50Tm9kZSwgdGhpcy5pbnRlcnByZXRlci5zY29wZS5nZXQoXCIkaW5zdGFuY2VcIikpO1xuICAgICAgICBlbHNlIGlmIChlbGVtZW50IGluc3RhbmNlb2YgSFRNTElucHV0RWxlbWVudCkgc3luY0NvbnRyb2woZWxlbWVudCk7XG4gICAgICB9XG4gICAgfSkpO1xuICB9XG5cbiAgcHVibGljIHZpc2l0Q29tbWVudEtOb2RlKF9ub2RlOiBLTm9kZS5Db21tZW50LCBfcGFyZW50PzogTm9kZSk6IHZvaWQge1xuICAgIC8vIHRlbXBsYXRlIGNvbW1lbnRzIGFyZSBzdHJpcHBlZCBmcm9tIERPTSBvdXRwdXRcbiAgfVxuXG4gIHByaXZhdGUgcXVldWVTdHJ1Y3R1cmUoaW5zdGFuY2U6IENvbXBvbmVudCwgYm91bmRhcnk6IEJvdW5kYXJ5LCB0YXNrOiAoKSA9PiB2b2lkKSB7XG4gICAgaWYgKCFpbnN0YW5jZSkgcmV0dXJuIHRhc2soKTtcbiAgICBxdWV1ZVVwZGF0ZShpbnN0YW5jZSwgKCkgPT4ge1xuICAgICAgdGFzaygpO1xuICAgICAgaWYgKCFib3VuZGFyeS5kaXNwb3NlZCkgb3B0aW9uc0NoYW5nZWQoYm91bmRhcnkucGFyZW50LCBpbnN0YW5jZSk7XG4gICAgfSwgYm91bmRhcnkpO1xuICB9XG5cbiAgLy8gU2xvdCBjb250ZW50cyBoYXZlIHRoZSBjYWxsZXIncyBsZXhpY2FsIHNjb3BlIGJ1dCBiZWxvbmcgdG8gdGhlIGJyYW5jaFxuICAvLyB0aGF0IHJlbmRlcmVkIHRoZW0uIENhcnJ5IGJvdGggdGhyb3VnaCBuZXN0ZWQgc3RydWN0dXJhbCB1cGRhdGVzLlxuICBwcml2YXRlIHJlbmRlckluPFQ+KHNjb3BlOiBTY29wZSwgYnJhbmNoOiBCcmFuY2ggfCB1bmRlZmluZWQsIHJlbmRlcjogKCkgPT4gVCk6IFQge1xuICAgIGNvbnN0IHByZXZpb3VzID0gdGhpcy5pbnRlcnByZXRlci5zY29wZTtcbiAgICBjb25zdCBlbmNsb3NpbmcgPSB0aGlzLmJyYW5jaDtcbiAgICB0aGlzLmludGVycHJldGVyLnNjb3BlID0gc2NvcGU7XG4gICAgdGhpcy5icmFuY2ggPSBicmFuY2g7XG4gICAgdHJ5IHtcbiAgICAgIHJldHVybiByZW5kZXIoKTtcbiAgICB9IGZpbmFsbHkge1xuICAgICAgdGhpcy5icmFuY2ggPSBlbmNsb3Npbmc7XG4gICAgICB0aGlzLmludGVycHJldGVyLnNjb3BlID0gcHJldmlvdXM7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBkb0lmKGV4cHJlc3Npb25zOiBJZkVsc2VOb2RlW10sIHBhcmVudDogTm9kZSk6IHZvaWQge1xuICAgIGNvbnN0IGJvdW5kYXJ5ID0gbmV3IEJvdW5kYXJ5KHBhcmVudCwgXCJpZlwiKTtcbiAgICBsZXQgYWN0aXZlOiBCcmFuY2ggfCB1bmRlZmluZWQ7XG5cbiAgICB0cmFja0JvdW5kYXJ5KGJvdW5kYXJ5LCAoKSA9PiB0aGlzLnNjb3BlZEVmZmVjdChleHByZXNzaW9uc1swXVsxXSwgKCkgPT4ge1xuICAgICAgY29uc3QgaW5zdGFuY2UgPSB0aGlzLmludGVycHJldGVyLnNjb3BlLmdldChcIiRpbnN0YW5jZVwiKTtcbiAgICAgIGNvbnN0IHBhcmVudCA9IG5ldyBTY29wZSh0aGlzLmludGVycHJldGVyLnNjb3BlKTtcbiAgICAgIGxldCBzY29wZSA9IHBhcmVudDtcbiAgICAgIGxldCBtYXRjaDogSWZFbHNlTm9kZSB8IHVuZGVmaW5lZDtcbiAgICAgIGxldCBzb3VyY2U6IEtOb2RlLkF0dHJpYnV0ZTtcbiAgICAgIHRyeSB7XG4gICAgICAgIC8vIEFsdGVybmF0ZSBkZWNsYXJhdGlvbnMgYXJlIGxvY2FsIHRvIHRoZWlyIG93biBjb25kaXRpb24gYW5kIGJvZHkuXG4gICAgICAgIG1hdGNoID0gZXhwcmVzc2lvbnMuZmluZCgoWywgYXR0ciwgbG9jYWxdKSA9PiB7XG4gICAgICAgICAgc2NvcGUgPSBsb2NhbCA/IG5ldyBMb2NhbFNjb3BlKHBhcmVudCkgOiBwYXJlbnQ7XG4gICAgICAgICAgaWYgKGxvY2FsKSB7XG4gICAgICAgICAgICBzb3VyY2UgPSBsb2NhbDtcbiAgICAgICAgICAgIHRoaXMuaW50ZXJwcmV0ZXIuZXhlY3V0ZShsb2NhbC52YWx1ZSwgc2NvcGUpO1xuICAgICAgICAgIH1cbiAgICAgICAgICBzb3VyY2UgPSBhdHRyO1xuICAgICAgICAgIHJldHVybiBhdHRyLm5hbWUgPT09IFwiQGVsc2VcIiB8fCB0aGlzLmludGVycHJldGVyLmV4ZWN1dGUoYXR0ci52YWx1ZSwgc2NvcGUpO1xuICAgICAgICB9KTtcbiAgICAgIH0gY2F0Y2ggKGVycm9yKSB7XG4gICAgICAgIC8vIEEgZmFpbGVkIGJyYW5jaCBtdXN0IG5vdCBsZWF2ZSBjb250cm9scyBib3VuZCB0byBhIHByZXZpb3VzIGl0ZW0uXG4gICAgICAgIHRoaXMucXVldWVTdHJ1Y3R1cmUoaW5zdGFuY2UsIGJvdW5kYXJ5LCAoKSA9PiB7XG4gICAgICAgICAgYWN0aXZlID0gdW5kZWZpbmVkO1xuICAgICAgICAgIGlmICghYm91bmRhcnkuZGlzcG9zZWQpIGNsZWFyQm91bmRhcnkoYm91bmRhcnkpO1xuICAgICAgICB9KTtcbiAgICAgICAgYmluZGluZ0ZhaWxlZChlcnJvcik7XG4gICAgICAgIHRocm93IHRoaXMuYmluZGluZ0Vycm9yKGVycm9yLCBpbnN0YW5jZSwgc291cmNlKTtcbiAgICAgIH1cbiAgICAgIHRoaXMucXVldWVTdHJ1Y3R1cmUoaW5zdGFuY2UsIGJvdW5kYXJ5LCAoKSA9PiB7XG4gICAgICAgIGlmIChib3VuZGFyeS5kaXNwb3NlZCkgcmV0dXJuO1xuICAgICAgICBjb25zdCBmaXJzdCA9IGJvdW5kYXJ5LnN0YXJ0Lm5leHRTaWJsaW5nO1xuICAgICAgICBpZiAoYWN0aXZlICYmIGFjdGl2ZS5tYXRjaCA9PT0gbWF0Y2ggJiYgIWFjdGl2ZS5mYWlsZWQpIHtcbiAgICAgICAgICAvLyBSZWZyZXNoIGNvbmRpdGlvbiBhc3NpZ25tZW50cyB3aXRob3V0IGxvc2luZyB0aGUgbW91bnRlZCByZWZlcmVuY2UuXG4gICAgICAgICAgc2NvcGUuc2V0KFwiJHJlZlwiLCBhY3RpdmUuc2NvcGUudmFsdWVzLiRyZWYpO1xuICAgICAgICAgIGFjdGl2ZS5zY29wZS5wYXJlbnQgPSBzY29wZS5wYXJlbnQ7XG4gICAgICAgICAgYWN0aXZlLnNjb3BlLmluaXQoc2NvcGUudmFsdWVzKTtcbiAgICAgICAgICByZWZyZXNoQ2hpbGRyZW4oZmlyc3QsIGJvdW5kYXJ5LmVuZCk7XG4gICAgICAgICAgcmV0dXJuO1xuICAgICAgICB9XG4gICAgICAgIGFjdGl2ZSA9IHVuZGVmaW5lZDtcbiAgICAgICAgY2xlYXJCb3VuZGFyeShib3VuZGFyeSk7XG4gICAgICAgIGlmICghbWF0Y2ggfHwgYm91bmRhcnkuZGlzcG9zZWQpIHJldHVybjtcbiAgICAgICAgY29uc3QgYnJhbmNoID0gc2NvcGUua2V5ZWQgPyB7IG1hdGNoOiBtYXRjaCwgc2NvcGU6IHNjb3BlIH0gOiB1bmRlZmluZWQ7XG4gICAgICAgIHRyeSB7XG4gICAgICAgICAgdGhpcy5yZW5kZXJJbihzY29wZSwgYnJhbmNoLCAoKSA9PiBtYXRjaFswXS5hY2NlcHQodGhpcywgYm91bmRhcnkgYXMgdW5rbm93biBhcyBOb2RlKSk7XG4gICAgICAgICAgYWN0aXZlID0gYnJhbmNoO1xuICAgICAgICB9IGNhdGNoIChlcnJvcikge1xuICAgICAgICAgIC8vIEEgZnJhZ21lbnQgbWF5IGFscmVhZHkgaGF2ZSBtb3VudGVkIHNpYmxpbmdzIGJlZm9yZSBhIGNoaWxkIGZhaWxlZC5cbiAgICAgICAgICBjbGVhckJvdW5kYXJ5KGJvdW5kYXJ5KTtcbiAgICAgICAgICB0aHJvdyBlcnJvcjtcbiAgICAgICAgfVxuICAgICAgfSk7XG4gICAgfSkpO1xuICB9XG5cbiAgcHJpdmF0ZSBkb0VhY2goZWFjaDogS05vZGUuQXR0cmlidXRlLCBub2RlOiBLTm9kZS5FbGVtZW50LCBwYXJlbnQ6IE5vZGUpIHtcbiAgICBjb25zdCBrZXlBdHRyID0gYmluZGluZ3Mobm9kZSkuZGlyZWN0aXZlc1tcIkBrZXlcIl07XG4gICAgY29uc3QgYm91bmRhcnkgPSBuZXcgQm91bmRhcnkocGFyZW50LCBcImVhY2hcIik7XG4gICAgY29uc3Qgb3JpZ2luYWxTY29wZSA9IHRoaXMuaW50ZXJwcmV0ZXIuc2NvcGU7XG4gICAgY29uc3QgaW5zdGFuY2UgPSBvcmlnaW5hbFNjb3BlLmdldChcIiRpbnN0YW5jZVwiKTtcbiAgICBjb25zdCBtb3VudGVkID0ga2V5QXR0ciAmJiBuZXcgTWFwPHVua25vd24sIFJvdz4oKTtcblxuICAgIGNvbnN0IGJyYW5jaCA9IHRoaXMuYnJhbmNoO1xuICAgIGNvbnN0IHJlbmRlciA9IChzY29wZTogU2NvcGUsIHRhcmdldDogQm91bmRhcnkpID0+XG4gICAgICB0aGlzLnJlbmRlckluKHNjb3BlLCBicmFuY2gsICgpID0+IHRoaXMuY3JlYXRlRWxlbWVudChub2RlLCB0YXJnZXQgYXMgdW5rbm93biBhcyBOb2RlKSk7XG5cbiAgICB0cmFja0JvdW5kYXJ5KGJvdW5kYXJ5LCAoKSA9PiB0aGlzLnNjb3BlZEVmZmVjdChlYWNoLCAoKSA9PiB7XG4gICAgICBjb25zdCBbbmFtZSwgaW5kZXhLZXksIGl0ZXJhYmxlXSA9IHRoaXMuaW50ZXJwcmV0ZXIuZXhlY3V0ZShlYWNoLnZhbHVlLCBvcmlnaW5hbFNjb3BlLCB0cnVlKTtcbiAgICAgIGxldCBpbmRleCA9IDA7XG4gICAgICBjb25zdCByb3dTY29wZSA9IChpdGVtOiB1bmtub3duKSA9PiB7XG4gICAgICAgIGNvbnN0IHNjb3BlID0gbmV3IFNjb3BlKG9yaWdpbmFsU2NvcGUsIHsgW25hbWVdOiBpdGVtIH0sICEha2V5QXR0cik7XG4gICAgICAgIGlmIChpbmRleEtleSkgc2NvcGUuc2V0KGluZGV4S2V5LCBpbmRleCsrKTtcbiAgICAgICAgcmV0dXJuIHNjb3BlO1xuICAgICAgfTtcblxuICAgICAgLy8gRXZhbHVhdGUga2V5cyB3aGlsZSB0aGUgbG9vcCBlZmZlY3QgaXMgYWN0aXZlIHNvIHNpZ25hbCByZWFkcyBhcmUgdHJhY2tlZC5cbiAgICAgIGxldCB0YXNrOiAoKSA9PiB2b2lkO1xuICAgICAgaWYgKGtleUF0dHIpIHtcbiAgICAgICAgY29uc3QgcGVuZGluZyA9IG5ldyBNYXA8dW5rbm93biwgU2NvcGU+KCk7XG4gICAgICAgIGZvciAoY29uc3QgaXRlbSBvZiBpdGVyYWJsZSkge1xuICAgICAgICAgIGNvbnN0IHNjb3BlID0gcm93U2NvcGUoaXRlbSk7XG4gICAgICAgICAgY29uc3Qga2V5ID0gdGhpcy5pbnRlcnByZXRlci5leGVjdXRlKGtleUF0dHIudmFsdWUsIHNjb3BlKTtcbiAgICAgICAgICBpZiAodGhpcy5tb2RlID09PSBcImRldmVsb3BtZW50XCIgJiYgcGVuZGluZy5oYXMoa2V5KSkge1xuICAgICAgICAgICAgY29uc29sZS53YXJuKGBbS2FzcGVyXSBEdXBsaWNhdGUga2V5IGRldGVjdGVkIGluIEBlYWNoOiBcIiR7a2V5fVwiLiBLZXlzIG11c3QgYmUgdW5pcXVlIHRvIGVuc3VyZSBjb3JyZWN0IHJlY29uY2lsaWF0aW9uLmApO1xuICAgICAgICAgIH1cbiAgICAgICAgICBwZW5kaW5nLnNldChrZXksIHNjb3BlKTtcbiAgICAgICAgfVxuICAgICAgICB0YXNrID0gKCkgPT4gcmVjb25jaWxlKGJvdW5kYXJ5LCBtb3VudGVkLCBwZW5kaW5nLCBub2RlLm5hbWUgPT09IFwidm9pZFwiIHx8IG5vZGUubmFtZSA9PT0gXCJzbG90XCIsIHJlbmRlcik7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICB0YXNrID0gKCkgPT4ge1xuICAgICAgICAgIGlmIChib3VuZGFyeS5kaXNwb3NlZCkgcmV0dXJuO1xuICAgICAgICAgIGNsZWFyQm91bmRhcnkoYm91bmRhcnkpO1xuICAgICAgICAgIGZvciAoY29uc3QgaXRlbSBvZiBpdGVyYWJsZSkge1xuICAgICAgICAgICAgaWYgKGJvdW5kYXJ5LmRpc3Bvc2VkKSBicmVhaztcbiAgICAgICAgICAgIHJlbmRlcihyb3dTY29wZShpdGVtKSwgYm91bmRhcnkpO1xuICAgICAgICAgIH1cbiAgICAgICAgfTtcbiAgICAgIH1cbiAgICAgIHRoaXMucXVldWVTdHJ1Y3R1cmUoaW5zdGFuY2UsIGJvdW5kYXJ5LCB0YXNrKTtcbiAgICB9KSk7XG4gIH1cblxuICBwcml2YXRlIGNyZWF0ZVNpYmxpbmdzKG5vZGVzOiBLTm9kZS5LTm9kZVtdLCBwYXJlbnQ/OiBOb2RlLCBtb3VudCA9IG1vdW50cy5nZXQocGFyZW50KSk6IHZvaWQge1xuICAgIGxldCBjdXJyZW50ID0gMDtcbiAgICBjb25zdCBpbml0aWFsU2NvcGUgPSB0aGlzLmludGVycHJldGVyLnNjb3BlO1xuXG4gICAgY29uc3Qgb3duZXIgPSBpbml0aWFsU2NvcGUuZ2V0KFwiJGluc3RhbmNlXCIpPy4kYWJvcnRDb250cm9sbGVyPy5zaWduYWw7XG4gICAgd2hpbGUgKGN1cnJlbnQgPCBub2Rlcy5sZW5ndGggJiYgIW93bmVyPy5hYm9ydGVkKSB7XG4gICAgICBpZiAoZGlzcG9zZWQocGFyZW50KSB8fCAobW91bnQgJiYgbW91bnRzLmdldChwYXJlbnQpICE9PSBtb3VudCkpIGJyZWFrO1xuICAgICAgY29uc3Qgbm9kZSA9IG5vZGVzW2N1cnJlbnQrK107XG4gICAgICBpZiAobm9kZS50eXBlID09PSBcImVsZW1lbnRcIikge1xuICAgICAgICBjb25zdCBlbCA9IG5vZGUgYXMgS05vZGUuRWxlbWVudDtcblxuICAgICAgICAvLyAxLiBQcm9jZXNzIEBsZXQgKGxlYWtzIHRvIHNpYmxpbmdzIGFuZCBhdmFpbGFibGUgdG8gb3RoZXIgZGlyZWN0aXZlcyBvbiB0aGlzIG5vZGUpXG4gICAgICAgIGNvbnN0IGRpcmVjdGl2ZXMgPSBiaW5kaW5ncyhlbCkuZGlyZWN0aXZlcztcbiAgICAgICAgY29uc3QgJGxldCA9IGRpcmVjdGl2ZXNbXCJAbGV0XCJdO1xuICAgICAgICBpZiAoJGxldCkge1xuICAgICAgICAgIGNvbnN0IHNjb3BlID0gdGhpcy5pbnRlcnByZXRlci5zY29wZSA9IG5ldyBMb2NhbFNjb3BlKHRoaXMuaW50ZXJwcmV0ZXIuc2NvcGUpO1xuICAgICAgICAgIGlmIChpbml0aWFsU2NvcGUua2V5ZWQpIHtcbiAgICAgICAgICAgIC8vIEEgZGVjbGFyYXRpb24gY2FuIHByZWNlZGUgYSBmcmFnbWVudCBvciBhbiBlbXB0eSBjb25kaXRpb25hbC5cbiAgICAgICAgICAgIC8vIEtlZXAgaXRzIHJlZnJlc2ggaW4gZG9jdW1lbnQgb3JkZXIgYmVmb3JlIGFueSBkZXBlbmRlbnQgYmluZGluZy5cbiAgICAgICAgICAgIGNvbnN0IG1hcmtlcjogQm91bmROb2RlID0gZG9jdW1lbnQuY3JlYXRlQ29tbWVudChcImxldFwiKTtcbiAgICAgICAgICAgIG1hcmtlci4ka2FzcGVyUmVmcmVzaCA9IHRoaXMuc2NvcGVkUmVmcmVzaCgoKSA9PiB7XG4gICAgICAgICAgICAgIGNvbnN0IG9sZCA9IHNjb3BlLnZhbHVlcztcbiAgICAgICAgICAgICAgc2NvcGUuaW5pdCgpO1xuICAgICAgICAgICAgICB0cnkgeyB0aGlzLmludGVycHJldGVyLmV4ZWN1dGUoJGxldC52YWx1ZSk7IH1cbiAgICAgICAgICAgICAgZmluYWxseSB7XG4gICAgICAgICAgICAgICAgLy8gQSBmYWlsZWQgaW5pdGlhbGl6ZXIgbXVzdCBub3QgZXhwb3NlIGEgc2FtZS1uYW1lZCBwYXJlbnRcbiAgICAgICAgICAgICAgICAvLyBiaW5kaW5nIHRvIGFuIGlucHV0LiBQcmVzZXJ2ZSB0aGUgZWxlbWVudCdzIG93biByZWZlcmVuY2UuXG4gICAgICAgICAgICAgICAgZm9yIChjb25zdCBrZXkgb2YgT2JqZWN0LmtleXMob2xkKSkge1xuICAgICAgICAgICAgICAgICAgaWYgKCEoa2V5IGluIHNjb3BlLnZhbHVlcykpIHNjb3BlLnNldChrZXksIGtleSA9PT0gXCIkcmVmXCIgPyBvbGRba2V5XSA6IHVuZGVmaW5lZCk7XG4gICAgICAgICAgICAgICAgfVxuICAgICAgICAgICAgICB9XG4gICAgICAgICAgICB9KTtcbiAgICAgICAgICAgIGlmICghaW5zZXJ0KHBhcmVudCwgbWFya2VyLCBtb3VudCkpIGJyZWFrO1xuICAgICAgICAgICAgdW50cmFja2VkKCgpID0+IHRoaXMuaW50ZXJwcmV0ZXIuZXhlY3V0ZSgkbGV0LnZhbHVlKSk7XG4gICAgICAgICAgfSBlbHNlIHRoaXMuaW50ZXJwcmV0ZXIuZXhlY3V0ZSgkbGV0LnZhbHVlKTtcbiAgICAgICAgfVxuXG4gICAgICAgIC8vIDIuIFZhbGlkYXRpb246IFN0cnVjdHVyYWwgZGlyZWN0aXZlcyBhcmUgbXV0dWFsbHkgZXhjbHVzaXZlXG4gICAgICAgIGNvbnN0IGlmQXR0ciA9IGRpcmVjdGl2ZXNbXCJAaWZcIl07XG4gICAgICAgIGNvbnN0IGVsc2VpZkF0dHIgPSBkaXJlY3RpdmVzW1wiQGVsc2VpZlwiXTtcbiAgICAgICAgY29uc3QgZWxzZUF0dHIgPSBkaXJlY3RpdmVzW1wiQGVsc2VcIl07XG4gICAgICAgIGNvbnN0ICRlYWNoID0gZGlyZWN0aXZlc1tcIkBlYWNoXCJdO1xuXG4gICAgICAgIGlmICh0aGlzLm1vZGUgPT09IFwiZGV2ZWxvcG1lbnRcIikge1xuICAgICAgICAgIGNvbnN0IHN0cnVjdHVyYWxDb3VudCA9IFtpZkF0dHIsIGVsc2VpZkF0dHIsIGVsc2VBdHRyLCAkZWFjaF0uZmlsdGVyKGEgPT4gYSkubGVuZ3RoO1xuICAgICAgICAgIGlmIChzdHJ1Y3R1cmFsQ291bnQgPiAxKSB7XG4gICAgICAgICAgICB0aGlzLmVycm9yKEtFcnJvckNvZGUuTVVMVElQTEVfU1RSVUNUVVJBTF9ESVJFQ1RJVkVTLCB7fSwgZWwubmFtZSk7XG4gICAgICAgICAgfVxuICAgICAgICB9XG5cbiAgICAgICAgLy8gMy4gUHJvY2VzcyBzdHJ1Y3R1cmFsIGRpcmVjdGl2ZXMgKG9uZSB3aWxsIG1hdGNoIGFuZCBjb250aW51ZSlcbiAgICAgICAgaWYgKCRlYWNoKSB7XG4gICAgICAgICAgdGhpcy5kb0VhY2goJGVhY2gsIGVsLCBwYXJlbnQhKTtcbiAgICAgICAgICBjb250aW51ZTtcbiAgICAgICAgfVxuXG4gICAgICAgIGlmIChpZkF0dHIpIHtcbiAgICAgICAgICBjb25zdCBleHByZXNzaW9uczogSWZFbHNlTm9kZVtdID0gW1tlbCwgaWZBdHRyXV07XG5cbiAgICAgICAgICB3aGlsZSAoY3VycmVudCA8IG5vZGVzLmxlbmd0aCkge1xuICAgICAgICAgICAgY29uc3QgbmV4dCA9IG5vZGVzW2N1cnJlbnRdO1xuICAgICAgICAgICAgaWYgKG5leHQudHlwZSAhPT0gXCJlbGVtZW50XCIpIGJyZWFrO1xuICAgICAgICAgICAgY29uc3QgYXR0cnMgPSBiaW5kaW5ncyhuZXh0IGFzIEtOb2RlLkVsZW1lbnQpLmRpcmVjdGl2ZXM7XG4gICAgICAgICAgICBjb25zdCBhdHRyID0gYXR0cnNbXCJAZWxzZWlmXCJdID8/IGF0dHJzW1wiQGVsc2VcIl07XG4gICAgICAgICAgICBpZiAoYXR0cikge1xuICAgICAgICAgICAgICBleHByZXNzaW9ucy5wdXNoKFtuZXh0IGFzIEtOb2RlLkVsZW1lbnQsIGF0dHIsIGF0dHJzW1wiQGxldFwiXV0pO1xuICAgICAgICAgICAgICBjdXJyZW50ICs9IDE7XG4gICAgICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgICAgICBicmVhaztcbiAgICAgICAgICAgIH1cbiAgICAgICAgICB9XG5cbiAgICAgICAgICB0aGlzLmRvSWYoZXhwcmVzc2lvbnMsIHBhcmVudCEpO1xuICAgICAgICAgIGNvbnRpbnVlO1xuICAgICAgICB9XG4gICAgICAgIGNvbnN0IG1pc3BsYWNlZCA9IGVsc2VpZkF0dHIgPz8gZWxzZUF0dHI7XG4gICAgICAgIGlmIChtaXNwbGFjZWQpIHtcbiAgICAgICAgICB0aGlzLmVycm9yKEtFcnJvckNvZGUuTUlTUExBQ0VEX0NPTkRJVElPTkFMLCB7IG5hbWU6IG1pc3BsYWNlZC5uYW1lLnNsaWNlKDEpIH0sIGVsLm5hbWUpO1xuICAgICAgICB9XG4gICAgICB9XG4gICAgICBub2RlLmFjY2VwdCh0aGlzLCBwYXJlbnQpO1xuICAgIH1cblxuICAgIHRoaXMuaW50ZXJwcmV0ZXIuc2NvcGUgPSBpbml0aWFsU2NvcGU7XG4gIH1cblxuICBwcml2YXRlIGNyZWF0ZUluc3RhbmNlKENsYXNzOiBDb21wb25lbnRDbGFzcywgaG9zdDogTm9kZSwgYXJnczogUmVjb3JkPHN0cmluZywgdW5rbm93bj4pIHtcbiAgICAvLyBGaWVsZCBpbml0aWFsaXplcnMgY2FuIHN1YnNjcmliZSBiZWZvcmUgdGhlIGNvbnN0cnVjdG9yIHJldHVybnMuXG4gICAgY29uc3Qgb3duZXIgPSBuZXcgQWJvcnRDb250cm9sbGVyKCk7XG4gICAgdHJ5IHtcbiAgICAgIGNvbnN0IGluc3RhbmNlID0gdW50cmFja2VkKCgpID0+IG5ldyBDbGFzcyh7XG4gICAgICAgIGFyZ3M6IGFyZ3MsIHJlZjogaG9zdCwgdHJhbnNwaWxlcjogdGhpcywgJGFib3J0Q29udHJvbGxlcjogb3duZXIsXG4gICAgICB9KSk7XG4gICAgICB0aGlzLmJpbmRNZXRob2RzKGluc3RhbmNlKTtcbiAgICAgIChob3N0IGFzIEJvdW5kTm9kZSkuJGthc3Blckluc3RhbmNlID0gaW5zdGFuY2U7XG4gICAgICBpZiAoKGhvc3QgYXMgQm91bmROb2RlKS4ka2FzcGVyRWZmZWN0cyA9PT0gbnVsbCkgZGVzdHJveUluc3RhbmNlKGhvc3QpO1xuICAgICAgcmV0dXJuIGluc3RhbmNlO1xuICAgIH0gY2F0Y2ggKGVycm9yKSB7XG4gICAgICBvd25lci5hYm9ydCgpO1xuICAgICAgdGhyb3cgZXJyb3I7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBjcmVhdGVFbGVtZW50KG5vZGU6IEtOb2RlLkVsZW1lbnQsIHBhcmVudD86IE5vZGUpOiBOb2RlIHwgdW5kZWZpbmVkIHtcbiAgICBsZXQgZWxlbWVudDogTm9kZTtcbiAgICBjb25zdCBtb3VudCA9IG1vdW50cy5nZXQocGFyZW50KTtcbiAgICBjb25zdCByZXN0b3JlU2NvcGUgPSB0aGlzLmludGVycHJldGVyLnNjb3BlO1xuICAgIHRyeSB7XG4gICAgICBjb25zdCBhdHRycyA9IGJpbmRpbmdzKG5vZGUpO1xuICAgICAgaWYgKG5vZGUubmFtZSA9PT0gXCJzbG90XCIpIHtcbiAgICAgICAgY29uc3QgbmFtZUF0dHIgPSBhdHRycy5kaXJlY3RpdmVzW1wiQG5hbWVcIl07XG4gICAgICAgIGNvbnN0IG5hbWUgPSBuYW1lQXR0ciA/IG5hbWVBdHRyLnZhbHVlIDogXCJkZWZhdWx0XCI7XG4gICAgICAgIGNvbnN0IHNsb3RzID0gdGhpcy5pbnRlcnByZXRlci5zY29wZS5nZXQoXCIkc2xvdHNcIik7XG4gICAgICAgIGlmIChzbG90cyAmJiBzbG90c1tuYW1lXSkge1xuICAgICAgICAgIGNvbnN0IHByZXYgPSB0aGlzLmludGVycHJldGVyLnNjb3BlO1xuICAgICAgICAgIC8vIFJlc3RvcmUgdGhlIHNjb3BlIHdoZXJlIHRoZSBzbG90IGNvbnRlbnQgd2FzIGRlZmluZWQgKExleGljYWwgU2NvcGluZykuXG4gICAgICAgICAgLy8gV2Ugc3RvcmUgdGhlIHNjb3BlIHJlZmVyZW5jZSBkaXJlY3RseSBvbiB0aGUgQXJyYXkgaW5zdGFuY2UgdG8gYXZvaWQgY2hhbmdpbmcgc2lnbmF0dXJlcy5cbiAgICAgICAgICBpZiAoc2xvdHNbbmFtZV0uc2NvcGUpIHRoaXMuaW50ZXJwcmV0ZXIuc2NvcGUgPSBzbG90c1tuYW1lXS5zY29wZTtcbiAgICAgICAgICB0aGlzLmNyZWF0ZVNpYmxpbmdzKHNsb3RzW25hbWVdLCBwYXJlbnQpO1xuICAgICAgICAgIHRoaXMuaW50ZXJwcmV0ZXIuc2NvcGUgPSBwcmV2O1xuICAgICAgICB9XG4gICAgICAgIHJldHVybiB1bmRlZmluZWQ7XG4gICAgICB9XG5cbiAgICAgIGNvbnN0IGlzVm9pZCA9IG5vZGUubmFtZSA9PT0gXCJ2b2lkXCI7XG4gICAgICBjb25zdCBpc0NvbXBvbmVudCA9ICEhdGhpcy5yZWdpc3RyeVtub2RlLm5hbWVdO1xuXG4gICAgICBlbGVtZW50ID0gaXNWb2lkID8gcGFyZW50IDogZG9jdW1lbnQuY3JlYXRlRWxlbWVudChub2RlLm5hbWUpO1xuXG4gICAgICBpZiAoZWxlbWVudCAmJiBlbGVtZW50ICE9PSBwYXJlbnQpIHtcbiAgICAgICAgdGhpcy5pbnRlcnByZXRlci5zY29wZS5zZXQoXCIkcmVmXCIsIGVsZW1lbnQpO1xuICAgICAgfVxuXG4gICAgICBpZiAoaXNDb21wb25lbnQpIHtcbiAgICAgICAgY29uc3QgYXJnc0F0dHIgPSBhdHRycy5hcmdzO1xuICAgICAgICBjb25zdCBhcmdzID0gdW50cmFja2VkKCgpID0+IHRoaXMuY3JlYXRlQ29tcG9uZW50QXJncyhhcmdzQXR0cikpO1xuICAgICAgICBjb25zdCBzbG90cyA9IGNhcHR1cmVTbG90cyhub2RlLmNoaWxkcmVuLCByZXN0b3JlU2NvcGUpO1xuXG4gICAgICAgIGlmICghaW5zZXJ0KHBhcmVudCwgZWxlbWVudCwgbW91bnQpKSByZXR1cm47XG5cbiAgICAgICAgaWYgKGFyZ3NBdHRyLmxlbmd0aCAmJiByZXN0b3JlU2NvcGUua2V5ZWQpIHtcbiAgICAgICAgICBrZXllZEFyZ3MuYWRkKGFyZ3MpO1xuICAgICAgICAgIChlbGVtZW50IGFzIEJvdW5kTm9kZSkuJGthc3BlclJlZnJlc2ggPSB0aGlzLnNjb3BlZFJlZnJlc2goKCkgPT4ge1xuICAgICAgICAgICAgT2JqZWN0LmFzc2lnbihhcmdzLCB0aGlzLmNyZWF0ZUNvbXBvbmVudEFyZ3MoYXJnc0F0dHIpKTtcbiAgICAgICAgICB9KTtcbiAgICAgICAgfVxuXG4gICAgICAgIGlmICh0aGlzLnJlZ2lzdHJ5W25vZGUubmFtZV0/LmxhenkpIHtcbiAgICAgICAgICBjb25zdCBlbnRyeSA9IHRoaXMucmVnaXN0cnlbbm9kZS5uYW1lXTtcbiAgICAgICAgICBjb25zdCBicmFuY2ggPSB0aGlzLmJyYW5jaDtcblxuICAgICAgICAgIGxldCBhY3RpdmUgPSB0cnVlO1xuICAgICAgICAgIGxldCB1bnN1YnNjcmliZTogKCgpID0+IHZvaWQpIHwgdW5kZWZpbmVkO1xuICAgICAgICAgIHRyYWNrRWZmZWN0KGVsZW1lbnQsICgpID0+IHtcbiAgICAgICAgICAgIGFjdGl2ZSA9IGZhbHNlO1xuICAgICAgICAgICAgdW5zdWJzY3JpYmU/LigpO1xuICAgICAgICAgIH0pO1xuXG4gICAgICAgICAgY29uc3QgYXR0YWNoZWQgPSAoKSA9PiB7XG4gICAgICAgICAgICBpZiAoYWN0aXZlICYmIGVsZW1lbnQucGFyZW50Tm9kZSkgcmV0dXJuIHRydWU7XG4gICAgICAgICAgICBkZXN0cm95Tm9kZShlbGVtZW50KTtcbiAgICAgICAgICAgIHJldHVybiBmYWxzZTtcbiAgICAgICAgICB9O1xuICAgICAgICAgIGNvbnN0IG1vdW50ID0gKGNsczogQ29tcG9uZW50Q2xhc3MsIG5vZGVzOiBLTm9kZS5LTm9kZVtdLCBwcm9wczogUmVjb3JkPHN0cmluZywgdW5rbm93bj4pID0+IHtcbiAgICAgICAgICAgIGNvbnN0IGluc3RhbmNlID0gdGhpcy5jcmVhdGVJbnN0YW5jZShjbHMsIGVsZW1lbnQsIHByb3BzKTtcbiAgICAgICAgICAgIGlmICghYXR0YWNoZWQoKSkgcmV0dXJuO1xuICAgICAgICAgICAgdGhpcy5yZW5kZXJDb21wb25lbnRJbnN0YW5jZShpbnN0YW5jZSwgbm9kZXMsIGVsZW1lbnQgYXMgSFRNTEVsZW1lbnQsIHJlc3RvcmVTY29wZSwgc2xvdHMsIGJyYW5jaCk7XG4gICAgICAgICAgICBhdHRhY2hlZCgpO1xuICAgICAgICAgIH07XG4gICAgICAgICAgaWYgKGVudHJ5LmZhbGxiYWNrKSB7XG4gICAgICAgICAgICBjb25zdCB0ZW1wbGF0ZSA9IChlbnRyeS5mYWxsYmFjayBhcyB0eXBlb2YgQ29tcG9uZW50KS50ZW1wbGF0ZTtcbiAgICAgICAgICAgIG1vdW50KGVudHJ5LmZhbGxiYWNrLCB0aGlzLnRlbXBsYXRlUGFyc2VyLnBhcnNlKHRlbXBsYXRlID8/IFwiXCIpLCB7fSk7XG4gICAgICAgICAgfVxuXG4gICAgICAgICAgaWYgKGFjdGl2ZSkge1xuICAgICAgICAgICAgdW5zdWJzY3JpYmUgPSBzdWJzY3JpYmUoZW50cnksIHtcbiAgICAgICAgICAgICAgcmVwb3J0OiBlcnJvciA9PiB7XG4gICAgICAgICAgICAgICAgLy8gTW91bnQgZmFpbHVyZXMgYWxyZWFkeSBkaXNwb3NlZCB0aGVpciBob3N0LiBGb3IgaW1wb3J0XG4gICAgICAgICAgICAgICAgLy8gZmFpbHVyZXMgYWxzbyBjaGVjayBmb3IgcmVtb3ZhbCBvdXRzaWRlIGZyYW1ld29yayB0ZWFyZG93bi5cbiAgICAgICAgICAgICAgICBpZiAoYWN0aXZlICYmICFhdHRhY2hlZCgpKSByZXR1cm47XG4gICAgICAgICAgICAgICAgLy8gUmV0cnkgcGFydGlhbCBicmFuY2hlcywgaW5jbHVkaW5nIGltcG9ydHMgdGhhdCBsZWZ0IGEgZmFsbGJhY2suXG4gICAgICAgICAgICAgICAgaWYgKGJyYW5jaCkgYnJhbmNoLmZhaWxlZCA9IHRydWU7XG4gICAgICAgICAgICAgICAgaGFuZGxlRXJyb3IoZXJyb3IsIFwicmVuZGVyXCIsIHJlc3RvcmVTY29wZS5nZXQoXCIkaW5zdGFuY2VcIikpO1xuICAgICAgICAgICAgICB9LFxuICAgICAgICAgICAgICBtb3VudDogY2xzID0+IHtcbiAgICAgICAgICAgICAgICBpZiAoIWF0dGFjaGVkKCkpIHJldHVybjtcbiAgICAgICAgICAgICAgICB0aGlzLmRlc3Ryb3lJbnN0YW5jZShlbGVtZW50KTtcbiAgICAgICAgICAgICAgICB0aGlzLmRlc3Ryb3koZWxlbWVudCBhcyBIVE1MRWxlbWVudCk7XG4gICAgICAgICAgICAgICAgKGVsZW1lbnQgYXMgSFRNTEVsZW1lbnQpLnJlcGxhY2VDaGlsZHJlbigpO1xuICAgICAgICAgICAgICAgIGlmICghYXR0YWNoZWQoKSkgcmV0dXJuO1xuICAgICAgICAgICAgICAgIHRyeSB7XG4gICAgICAgICAgICAgICAgICBtb3VudChjbHMsIGVudHJ5Lm5vZGVzISwgYXJncyk7XG4gICAgICAgICAgICAgICAgfSBjYXRjaCAoZXJyb3IpIHtcbiAgICAgICAgICAgICAgICAgIGRlc3Ryb3lOb2RlKGVsZW1lbnQpO1xuICAgICAgICAgICAgICAgICAgZWxlbWVudC5wYXJlbnROb2RlPy5yZW1vdmVDaGlsZChlbGVtZW50KTtcbiAgICAgICAgICAgICAgICAgIHRocm93IGVycm9yO1xuICAgICAgICAgICAgICAgIH1cbiAgICAgICAgICAgICAgfSxcbiAgICAgICAgICAgIH0pO1xuICAgICAgICAgICAgaWYgKCFhY3RpdmUpIHVuc3Vic2NyaWJlKCk7XG4gICAgICAgICAgfVxuICAgICAgICAgIHJldHVybiBlbGVtZW50O1xuICAgICAgICB9XG5cbiAgICAgICAgaWYgKHRoaXMucmVnaXN0cnlbbm9kZS5uYW1lXT8uY29tcG9uZW50KSB7XG4gICAgICAgICAgY29uc3QgY29tcG9uZW50ID0gdGhpcy5jcmVhdGVJbnN0YW5jZSh0aGlzLnJlZ2lzdHJ5W25vZGUubmFtZV0uY29tcG9uZW50IGFzIENvbXBvbmVudENsYXNzLCBlbGVtZW50LCBhcmdzKTtcbiAgICAgICAgICBpZiAobm9kZS5uYW1lID09PSBcInJvdXRlclwiICYmIGNvbXBvbmVudCBpbnN0YW5jZW9mIFJvdXRlcikge1xuICAgICAgICAgICAgY29uc3Qgcm91dGVTY29wZSA9IG5ldyBTY29wZShyZXN0b3JlU2NvcGUsIGNvbXBvbmVudCk7XG4gICAgICAgICAgICBjb21wb25lbnQuc2V0Um91dGVzKHRoaXMuZXh0cmFjdFJvdXRlcyhub2RlLmNoaWxkcmVuLCB1bmRlZmluZWQsIHJvdXRlU2NvcGUpKTtcbiAgICAgICAgICB9XG5cbiAgICAgICAgICB0aGlzLnJlbmRlckNvbXBvbmVudEluc3RhbmNlKGNvbXBvbmVudCwgdGhpcy5yZXNvbHZlTm9kZXMobm9kZS5uYW1lKSwgZWxlbWVudCBhcyBIVE1MRWxlbWVudCwgcmVzdG9yZVNjb3BlLCBzbG90cyk7XG4gICAgICAgIH1cbiAgICAgICAgcmV0dXJuIGVsZW1lbnQ7XG4gICAgICB9XG5cbiAgICAgIGlmICghaXNWb2lkKSB7XG4gICAgICAgIGZvciAoY29uc3QgZXZlbnQgb2YgYXR0cnMuZXZlbnRzKSB0aGlzLmNyZWF0ZUV2ZW50TGlzdGVuZXIoZWxlbWVudCwgZXZlbnQpO1xuICAgICAgICBmb3IgKGNvbnN0IGF0dHIgb2YgYXR0cnMucGxhaW4pIGF0dHIuYWNjZXB0KHRoaXMsIGVsZW1lbnQpO1xuICAgICAgICBmb3IgKGNvbnN0IGF0dHIgb2YgYXR0cnMuc2hvcnRoYW5kKSB7XG4gICAgICAgICAgY29uc3QgaW5zdGFuY2UgPSByZXN0b3JlU2NvcGUuZ2V0KFwiJGluc3RhbmNlXCIpO1xuICAgICAgICAgIGNvbnN0IHdyaXRlID0gYXR0cmlidXRlV3JpdGVyKGVsZW1lbnQgYXMgSFRNTEVsZW1lbnQsIGF0dHIubmFtZS5zbGljZSgxKSwgaW5zdGFuY2UpO1xuICAgICAgICAgIHRyYWNrRWZmZWN0KGVsZW1lbnQsIHRoaXMuc2NvcGVkRWZmZWN0KGF0dHIsICgpID0+IHtcbiAgICAgICAgICAgIGNvbnN0IHZhbHVlID0gdGhpcy5pbnRlcnByZXRlci5leGVjdXRlKGF0dHIudmFsdWUpO1xuICAgICAgICAgICAgaWYgKGluc3RhbmNlKSBxdWV1ZVVwZGF0ZShpbnN0YW5jZSwgKCkgPT4gd3JpdGUodmFsdWUpLCB3cml0ZSk7XG4gICAgICAgICAgICBlbHNlIHdyaXRlKHZhbHVlKTtcbiAgICAgICAgICB9KSk7XG4gICAgICAgIH1cbiAgICAgIH1cblxuICAgICAgaWYgKCFpc1ZvaWQgJiYgIWluc2VydChwYXJlbnQsIGVsZW1lbnQsIG1vdW50KSkgcmV0dXJuO1xuXG4gICAgICBjb25zdCByZWZBdHRyID0gYXR0cnMuZGlyZWN0aXZlc1tcIkByZWZcIl07XG4gICAgICBpZiAocmVmQXR0ciAmJiAhaXNWb2lkKSB7XG4gICAgICAgIGNvbnN0IHByb3BOYW1lID0gcmVmQXR0ci52YWx1ZS50cmltKCk7XG4gICAgICAgIGNvbnN0IGluc3RhbmNlID0gdGhpcy5pbnRlcnByZXRlci5zY29wZS5nZXQoXCIkaW5zdGFuY2VcIik7XG4gICAgICAgIGlmIChpbnN0YW5jZSkge1xuICAgICAgICAgIGluc3RhbmNlW3Byb3BOYW1lXSA9IGVsZW1lbnQ7XG4gICAgICAgICAgdHJhY2tFZmZlY3QoZWxlbWVudCwgKCkgPT4ge1xuICAgICAgICAgICAgdHJ5IHtcbiAgICAgICAgICAgICAgaWYgKGluc3RhbmNlW3Byb3BOYW1lXSA9PT0gZWxlbWVudCkgaW5zdGFuY2VbcHJvcE5hbWVdID0gdW5kZWZpbmVkO1xuICAgICAgICAgICAgfSBjYXRjaCAoZXJyb3IpIHtcbiAgICAgICAgICAgICAgaGFuZGxlRXJyb3IoZXJyb3IsIFwicmVuZGVyXCIsIGluc3RhbmNlKTtcbiAgICAgICAgICAgIH1cbiAgICAgICAgICB9KTtcbiAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICB0aGlzLmludGVycHJldGVyLnNjb3BlLnNldChwcm9wTmFtZSwgZWxlbWVudCk7XG4gICAgICAgIH1cbiAgICAgIH1cblxuICAgICAgaWYgKCFub2RlLnNlbGYpIHRoaXMuY3JlYXRlU2libGluZ3Mobm9kZS5jaGlsZHJlbiwgZWxlbWVudCk7XG4gICAgICBjb25zdCBiaW5kaW5nID0gYXR0cnMuZGlyZWN0aXZlc1tcIkBiaW5kXCJdO1xuICAgICAgaWYgKGJpbmRpbmcgJiYgIWlzVm9pZCkge1xuICAgICAgICBiaW5kQ29udHJvbChlbGVtZW50LCAoKSA9PiB0aGlzLmludGVycHJldGVyLmV4ZWN1dGUoYmluZGluZy52YWx1ZSksIGZuID0+IHRoaXMuc2NvcGVkRWZmZWN0KGJpbmRpbmcsIGZuKSk7XG4gICAgICB9XG4gICAgICAvLyBTZWxlY3RzIGNhbm5vdCBhcHBseSB0aGUgaW5pdGlhbCB2YWx1ZSB1bnRpbCB0aGVpciBvcHRpb25zIGV4aXN0LlxuICAgICAgaWYgKCFiaW5kaW5nICYmIGVsZW1lbnQgaW5zdGFuY2VvZiBIVE1MU2VsZWN0RWxlbWVudCkgc3luY0NvbnRyb2woZWxlbWVudCk7XG4gICAgICByZXR1cm4gZWxlbWVudDtcbiAgICB9IGNhdGNoIChlOiBhbnkpIHtcbiAgICAgIC8vIEF0dHJpYnV0ZSBiaW5kaW5ncyBtYXkgYWxyZWFkeSBleGlzdCBiZWZvcmUgdGhlIGVsZW1lbnQgaXMgaW5zZXJ0ZWQuXG4gICAgICBpZiAoZWxlbWVudCAmJiBlbGVtZW50ICE9PSBwYXJlbnQpIHtcbiAgICAgICAgZGVzdHJveU5vZGUoZWxlbWVudCk7XG4gICAgICAgIGVsZW1lbnQucGFyZW50Tm9kZT8ucmVtb3ZlQ2hpbGQoZWxlbWVudCk7XG4gICAgICB9XG4gICAgICBpZiAoZSBpbnN0YW5jZW9mIEthc3BlckVycm9yKSB0aHJvdyBlLndpdGhUYWcobm9kZS5uYW1lKTtcbiAgICAgIHRoaXMuZXJyb3IoS0Vycm9yQ29kZS5SVU5USU1FX0VSUk9SLCB7IG1lc3NhZ2U6IGU/Lm1lc3NhZ2UgfHwgU3RyaW5nKGUpIH0sIG5vZGUubmFtZSk7XG4gICAgfSBmaW5hbGx5IHtcbiAgICAgIHRoaXMuaW50ZXJwcmV0ZXIuc2NvcGUgPSByZXN0b3JlU2NvcGU7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBjcmVhdGVDb21wb25lbnRBcmdzKGFyZ3M6IEtOb2RlLkF0dHJpYnV0ZVtdKTogUmVjb3JkPHN0cmluZywgYW55PiB7XG4gICAgaWYgKCFhcmdzLmxlbmd0aCkge1xuICAgICAgcmV0dXJuIHt9O1xuICAgIH1cbiAgICBjb25zdCByZXN1bHQ6IFJlY29yZDxzdHJpbmcsIGFueT4gPSB7fTtcbiAgICBmb3IgKGNvbnN0IGFyZyBvZiBhcmdzKSB7XG4gICAgICBjb25zdCBrZXkgPSBhcmcubmFtZS5zcGxpdChcIjpcIilbMV07XG4gICAgICBpZiAodGhpcy5tb2RlID09PSBcImRldmVsb3BtZW50XCIgJiYga2V5LnRvTG93ZXJDYXNlKCkuc3RhcnRzV2l0aChcIm9uXCIpKSB7XG4gICAgICAgIGNvbnN0IHRyaW1tZWQgPSBhcmcudmFsdWUudHJpbSgpO1xuICAgICAgICBjb25zdCBpc0NhbGxFeHByID0gL15bXFx3JC5dW1xcdyQuXSpcXHMqXFwoLipcXClcXHMqJC8udGVzdCh0cmltbWVkKSAmJiAhdHJpbW1lZC5pbmNsdWRlcyhcIj0+XCIpO1xuICAgICAgICBpZiAoaXNDYWxsRXhwcikge1xuICAgICAgICAgIGNvbnNvbGUud2FybihcbiAgICAgICAgICAgIGBbS2FzcGVyXSBAOiR7a2V5fT1cIiR7YXJnLnZhbHVlfVwiIHJ1bnMgZHVyaW5nIHJlbmRlci4gUmV0dXJuIGEgaGFuZGxlciBvciBwYXNzIGEgZnVuY3Rpb24gcmVmZXJlbmNlLiBgICtcbiAgICAgICAgICAgIGBBdm9pZCByZWFkaW5nIGFuZCB3cml0aW5nIHRoZSBzYW1lIHNpZ25hbC5gXG4gICAgICAgICAgKTtcbiAgICAgICAgfVxuICAgICAgfVxuICAgICAgcmVzdWx0W2tleV0gPSB0aGlzLmludGVycHJldGVyLmV4ZWN1dGUoYXJnLnZhbHVlKTtcbiAgICB9XG4gICAgcmV0dXJuIHJlc3VsdDtcbiAgfVxuXG4gIHByaXZhdGUgY3JlYXRlRXZlbnRMaXN0ZW5lcihlbGVtZW50OiBOb2RlLCBhdHRyOiBLTm9kZS5BdHRyaWJ1dGUpOiB2b2lkIHtcbiAgICBjb25zdCBvd25lciA9IHRoaXMuaW50ZXJwcmV0ZXIuc2NvcGU7XG4gICAgY29uc3QgaW5zdGFuY2UgPSBvd25lci5nZXQoXCIkaW5zdGFuY2VcIik7XG4gICAgYmluZEV2ZW50KGVsZW1lbnQsIGF0dHIubmFtZSwgaW5zdGFuY2U/LiRhYm9ydENvbnRyb2xsZXI/LnNpZ25hbCwgZXZlbnQgPT4ge1xuICAgICAgY29uc3QgbGlzdGVuZXJTY29wZSA9IG5ldyBDYWxsYmFja1Njb3BlKG93bmVyLCB7ICRldmVudDogZXZlbnQgfSk7XG4gICAgICBjb25zdCByZXBvcnQgPSAoZXJyb3I6IHVua25vd24pID0+IHtcbiAgICAgICAgaGFuZGxlRXJyb3IodGhpcy5iaW5kaW5nRXJyb3IoZXJyb3IsIGluc3RhbmNlLCBhdHRyKSwgXCJldmVudFwiLCBpbnN0YW5jZSk7XG4gICAgICB9O1xuICAgICAgdHJ5IHtcbiAgICAgICAgY29uc3QgcmVzdWx0ID0gdGhpcy5pbnRlcnByZXRlci5leGVjdXRlKGF0dHIudmFsdWUsIGxpc3RlbmVyU2NvcGUpO1xuICAgICAgICBpZiAodHlwZW9mIHJlc3VsdD8udGhlbiA9PT0gXCJmdW5jdGlvblwiKSBQcm9taXNlLnJlc29sdmUocmVzdWx0KS5jYXRjaChyZXBvcnQpO1xuICAgICAgfSBjYXRjaCAoZXJyb3IpIHtcbiAgICAgICAgcmVwb3J0KGVycm9yKTtcbiAgICAgIH1cbiAgICB9KTtcbiAgfVxuXG4gIC8vIFRoZSBkZXZlbG9wbWVudCBob3QtcmVwbGFjZW1lbnQgZW5naW5lIGRpc3Bvc2VzIGEgaG9zdCBpbmRlcGVuZGVudGx5LlxuICBwcml2YXRlIGRlc3Ryb3lJbnN0YW5jZShub2RlOiBOb2RlKSB7IGRlc3Ryb3lJbnN0YW5jZShub2RlKTsgfVxuXG4gIHB1YmxpYyBkZXN0cm95KGNvbnRhaW5lcjogRWxlbWVudCk6IHZvaWQge1xuICAgIGZvciAoY29uc3QgY2hpbGQgb2YgQXJyYXkuZnJvbShjb250YWluZXIuY2hpbGROb2RlcykpIGRlc3Ryb3lOb2RlKGNoaWxkKTtcbiAgfVxuXG4gIHB1YmxpYyBtb3VudFJvb3QoY29udGFpbmVyOiBFbGVtZW50LCB0YWc6IHN0cmluZywgYXJnczogUmVjb3JkPHN0cmluZywgdW5rbm93bj4gPSB7fSkge1xuICAgIGNvbnN0IG5vZGVzID0gdGhpcy5yZXNvbHZlTm9kZXModGFnKTtcbiAgICBjb25zdCBDbGFzcyA9IHRoaXMucmVnaXN0cnlbdGFnXS5jb21wb25lbnQgYXMgQ29tcG9uZW50Q2xhc3M7XG4gICAgcmV0dXJuIHRoaXMubW91bnRIb3N0KGNvbnRhaW5lciwgdGFnLCBDbGFzcywgYXJncywgbm9kZXMpO1xuICB9XG5cbiAgcHVibGljIG1vdW50Q29tcG9uZW50KENsYXNzOiBDb21wb25lbnRDbGFzcywgY29udGFpbmVyOiBIVE1MRWxlbWVudCwgcGFyYW1zOiBSZWNvcmQ8c3RyaW5nLCBzdHJpbmc+ID0ge30sIGN1cnJlbnQ/OiAoKSA9PiBib29sZWFuKTogdm9pZCB7XG4gICAgY29uc3QgdGVtcGxhdGUgPSAoQ2xhc3MgYXMgdHlwZW9mIENvbXBvbmVudCkudGVtcGxhdGU7XG4gICAgY29uc3Qgbm9kZXMgPSB0aGlzLnRlbXBsYXRlUGFyc2VyLnBhcnNlKHRlbXBsYXRlID8/IFwiXCIpO1xuICAgIHRoaXMubW91bnRIb3N0KGNvbnRhaW5lciwgXCJkaXZcIiwgQ2xhc3MsIHsgcGFyYW1zOiBwYXJhbXMgfSwgbm9kZXMsIGN1cnJlbnQpO1xuICB9XG5cbiAgcHJpdmF0ZSBtb3VudEhvc3QoY29udGFpbmVyOiBFbGVtZW50LCB0YWc6IHN0cmluZywgQ2xhc3M6IENvbXBvbmVudENsYXNzLCBhcmdzOiBSZWNvcmQ8c3RyaW5nLCB1bmtub3duPiwgbm9kZXM6IEtOb2RlLktOb2RlW10sIGN1cnJlbnQ/OiAoKSA9PiBib29sZWFuKSB7XG4gICAgY29uc3QgaG9zdCA9IGRvY3VtZW50LmNyZWF0ZUVsZW1lbnQodGFnKTtcbiAgICBjb25zdCBtb3VudCA9IGNsYWltKGNvbnRhaW5lcik7XG4gICAgY29uc3Qgc3RhbGUgPSAoKSA9PiBtb3VudHMuZ2V0KGNvbnRhaW5lcikgIT09IG1vdW50IHx8IChjdXJyZW50ICYmICFjdXJyZW50KCkpO1xuICAgIGNvbnN0IGluc3RhbmNlID0gdGhpcy5jcmVhdGVJbnN0YW5jZShDbGFzcywgaG9zdCwgYXJncyk7XG4gICAgLy8gQSBjb25zdHJ1Y3RvciBvciBvbkRlc3Ryb3kgaG9vayBjYW4gc3luY2hyb25vdXNseSBuYXZpZ2F0ZSBhZ2Fpbi5cbiAgICBpZiAoc3RhbGUoKSkge1xuICAgICAgdGhpcy5kZXN0cm95SW5zdGFuY2UoaG9zdCk7XG4gICAgICByZXR1cm47XG4gICAgfVxuICAgIGNvbnN0IHByZXZpb3VzID0gY29udGFpbmVyLmZpcnN0Q2hpbGQ7XG4gICAgdGhpcy5kZXN0cm95KGNvbnRhaW5lcik7XG4gICAgaWYgKHN0YWxlKCkpIHtcbiAgICAgIGlmIChwcmV2aW91cz8ucGFyZW50Tm9kZSA9PT0gY29udGFpbmVyKSBwcmV2aW91cy5yZW1vdmUoKTtcbiAgICAgIHRoaXMuZGVzdHJveUluc3RhbmNlKGhvc3QpO1xuICAgICAgcmV0dXJuO1xuICAgIH1cbiAgICBjb250YWluZXIucmVwbGFjZUNoaWxkcmVuKGhvc3QpO1xuICAgIHRyeSB7XG4gICAgICB0aGlzLnJlbmRlckNvbXBvbmVudEluc3RhbmNlKGluc3RhbmNlLCBub2RlcywgaG9zdCk7XG4gICAgICByZXR1cm4gaW5zdGFuY2U7XG4gICAgfSBjYXRjaCAoZXJyb3IpIHtcbiAgICAgIGhvc3QucmVtb3ZlKCk7XG4gICAgICB0aHJvdyBlcnJvcjtcbiAgICB9XG4gIH1cblxuICBwdWJsaWMgZXh0cmFjdFJvdXRlcyhjaGlsZHJlbjogS05vZGUuS05vZGVbXSwgcGFyZW50R3VhcmQ/OiAoKSA9PiBQcm9taXNlPGJvb2xlYW4+LCBzY29wZT86IFNjb3BlKTogUm91dGVDb25maWdbXSB7XG4gICAgcmV0dXJuIHRlbXBsYXRlUm91dGVzKGNoaWxkcmVuLCBzb3VyY2UgPT4gdGhpcy5pbnRlcnByZXRlci5leGVjdXRlKHNvdXJjZSwgc2NvcGUpLCBwYXJlbnRHdWFyZCA/IFtwYXJlbnRHdWFyZF0gOiBbXSk7XG4gIH1cblxuICBwdWJsaWMgdmlzaXREb2N0eXBlS05vZGUoX25vZGU6IEtOb2RlLkRvY3R5cGUpOiB2b2lkIHtcbiAgICByZXR1cm47XG4gICAgLy8gcmV0dXJuIGRvY3VtZW50LmltcGxlbWVudGF0aW9uLmNyZWF0ZURvY3VtZW50VHlwZShcImh0bWxcIiwgXCJcIiwgXCJcIik7XG4gIH1cblxuICBwdWJsaWMgZXJyb3IoY29kZTogS0Vycm9yQ29kZVR5cGUsIGFyZ3M6IGFueSwgdGFnTmFtZT86IHN0cmluZyk6IHZvaWQge1xuICAgIGxldCBmaW5hbEFyZ3MgPSBhcmdzO1xuICAgIGlmICh0eXBlb2YgYXJncyA9PT0gXCJzdHJpbmdcIikge1xuICAgICAgY29uc3QgY2xlYW5NZXNzYWdlID0gYXJncy5pbmNsdWRlcyhcIlJ1bnRpbWUgRXJyb3JcIilcbiAgICAgICAgPyBhcmdzLnJlcGxhY2UoXCJSdW50aW1lIEVycm9yOiBcIiwgXCJcIilcbiAgICAgICAgOiBhcmdzO1xuICAgICAgZmluYWxBcmdzID0geyBtZXNzYWdlOiBjbGVhbk1lc3NhZ2UgfTtcbiAgICB9XG5cbiAgICB0aHJvdyBuZXcgS2FzcGVyRXJyb3IoY29kZSwgZmluYWxBcmdzLCB7IHRhZzogdGFnTmFtZSB9KTtcbiAgfVxuXG59XG4iLCJpbXBvcnQgeyBDb21wb25lbnRDbGFzcywgQ29tcG9uZW50UmVnaXN0cnkgfSBmcm9tIFwiLi9jb21wb25lbnRcIjtcbmltcG9ydCB7IFRlbXBsYXRlUGFyc2VyIH0gZnJvbSBcIi4vdGVtcGxhdGUtcGFyc2VyXCI7XG5pbXBvcnQgeyBUcmFuc3BpbGVyIH0gZnJvbSBcIi4vdHJhbnNwaWxlclwiO1xuaW1wb3J0IHsgS2FzcGVyRXJyb3IsIEtFcnJvckNvZGUgfSBmcm9tIFwiLi90eXBlcy9lcnJvclwiO1xuaW1wb3J0IHR5cGUgeyBFcnJvckhhbmRsZXJGbiB9IGZyb20gXCIuL2Vycm9yLWhhbmRsZXJcIjtcblxuZXhwb3J0IGZ1bmN0aW9uIGxhenkoXG4gIGltcG9ydGVyOiAoKSA9PiBQcm9taXNlPFJlY29yZDxzdHJpbmcsIENvbXBvbmVudENsYXNzPj5cbik6IHsgY29tcG9uZW50OiAoKSA9PiBQcm9taXNlPENvbXBvbmVudENsYXNzPjsgbGF6eTogdHJ1ZSB9IHtcbiAgcmV0dXJuIHtcbiAgICBsYXp5OiB0cnVlLFxuICAgIGNvbXBvbmVudDogKCkgPT4gaW1wb3J0ZXIoKS50aGVuKChtKSA9PiBPYmplY3QudmFsdWVzKG0pWzBdKSxcbiAgfTtcbn1cblxuZXhwb3J0IGZ1bmN0aW9uIGV4ZWN1dGUoc291cmNlOiBzdHJpbmcpOiBzdHJpbmcge1xuICBjb25zdCBwYXJzZXIgPSBuZXcgVGVtcGxhdGVQYXJzZXIoKTtcbiAgdHJ5IHtcbiAgICBjb25zdCBub2RlcyA9IHBhcnNlci5wYXJzZShzb3VyY2UpO1xuICAgIHJldHVybiBKU09OLnN0cmluZ2lmeShub2Rlcyk7XG4gIH0gY2F0Y2ggKGUpIHtcbiAgICByZXR1cm4gSlNPTi5zdHJpbmdpZnkoW2UgaW5zdGFuY2VvZiBFcnJvciA/IGUubWVzc2FnZSA6IFN0cmluZyhlKV0pO1xuICB9XG59XG5cbmV4cG9ydCBmdW5jdGlvbiB0cmFuc3BpbGUoXG4gIHNvdXJjZTogc3RyaW5nLFxuICBlbnRpdHk/OiB7IFtrZXk6IHN0cmluZ106IGFueSB9LFxuICBjb250YWluZXI/OiBIVE1MRWxlbWVudCxcbiAgcmVnaXN0cnk/OiBDb21wb25lbnRSZWdpc3RyeVxuKTogTm9kZSB7XG4gIGNvbnN0IHBhcnNlciA9IG5ldyBUZW1wbGF0ZVBhcnNlcigpO1xuICBjb25zdCBub2RlcyA9IHBhcnNlci5wYXJzZShzb3VyY2UpO1xuICBjb25zdCB0cmFuc3BpbGVyID0gbmV3IFRyYW5zcGlsZXIoeyByZWdpc3RyeTogcmVnaXN0cnkgfHwge30gfSk7XG4gIGNvbnN0IHJlc3VsdCA9IHRyYW5zcGlsZXIudHJhbnNwaWxlKG5vZGVzLCBlbnRpdHkgfHwge30sIGNvbnRhaW5lcik7XG4gIHJldHVybiByZXN1bHQ7XG59XG5cbmV4cG9ydCBpbnRlcmZhY2UgS2FzcGVyQ29uZmlnIHtcbiAgcm9vdD86IHN0cmluZyB8IEhUTUxFbGVtZW50O1xuICBlbnRyeT86IHN0cmluZztcbiAgYXJncz86IFJlY29yZDxzdHJpbmcsIHVua25vd24+O1xuICByZWdpc3RyeTogQ29tcG9uZW50UmVnaXN0cnk7XG4gIG1vZGU/OiBcImRldmVsb3BtZW50XCIgfCBcInByb2R1Y3Rpb25cIjtcbiAgb25FcnJvcj86IEVycm9ySGFuZGxlckZuO1xufVxuXG5leHBvcnQgZnVuY3Rpb24gYm9vdHN0cmFwKGNvbmZpZzogS2FzcGVyQ29uZmlnKSB7XG4gIGNvbnN0IHJvb3QgPVxuICAgIHR5cGVvZiBjb25maWcucm9vdCA9PT0gXCJzdHJpbmdcIlxuICAgICAgPyBkb2N1bWVudC5xdWVyeVNlbGVjdG9yKGNvbmZpZy5yb290KVxuICAgICAgOiBjb25maWcucm9vdDtcblxuICBpZiAoIXJvb3QpIHtcbiAgICB0aHJvdyBuZXcgS2FzcGVyRXJyb3IoXG4gICAgICBLRXJyb3JDb2RlLlJPT1RfRUxFTUVOVF9OT1RfRk9VTkQsXG4gICAgICB7IHJvb3Q6IGNvbmZpZy5yb290IH1cbiAgICApO1xuICB9XG5cbiAgY29uc3QgZW50cnlUYWcgPSBjb25maWcuZW50cnkgfHwgXCJrYXNwZXItYXBwXCI7XG4gIGlmICghY29uZmlnLnJlZ2lzdHJ5W2VudHJ5VGFnXSkge1xuICAgIHRocm93IG5ldyBLYXNwZXJFcnJvcihcbiAgICAgIEtFcnJvckNvZGUuRU5UUllfQ09NUE9ORU5UX05PVF9GT1VORCxcbiAgICAgIHsgdGFnOiBlbnRyeVRhZyB9XG4gICAgKTtcbiAgfVxuXG4gIGNvbnN0IHRyYW5zcGlsZXIgPSBuZXcgVHJhbnNwaWxlcih7IHJlZ2lzdHJ5OiBjb25maWcucmVnaXN0cnksIG9uRXJyb3I6IGNvbmZpZy5vbkVycm9yIH0pO1xuXG4gIGlmIChjb25maWcubW9kZSkge1xuICAgIHRyYW5zcGlsZXIubW9kZSA9IGNvbmZpZy5tb2RlO1xuICB9XG5cbiAgcmV0dXJuIHRyYW5zcGlsZXIubW91bnRSb290KHJvb3QsIGVudHJ5VGFnLCBjb25maWcuYXJncyk7XG59XG4iLCJpbXBvcnQgdHlwZSB7IENvbXBvbmVudCwgQ29tcG9uZW50Q2xhc3MsIENvbXBvbmVudFJlZ2lzdHJ5IH0gZnJvbSBcIi4vY29tcG9uZW50XCI7XG5pbXBvcnQgeyBib290c3RyYXAgfSBmcm9tIFwiLi9rYXNwZXJcIjtcbmltcG9ydCB7IHNpZ25hbCwgdHlwZSBTaWduYWwgfSBmcm9tIFwiLi9zaWduYWxcIjtcblxuZXhwb3J0IGludGVyZmFjZSBFbGVtZW50T3B0aW9ucyB7XG4gIGF0dHJpYnV0ZXM/OiByZWFkb25seSBzdHJpbmdbXTtcbiAgcmVnaXN0cnk/OiBDb21wb25lbnRSZWdpc3RyeTtcbiAgbW9kZT86IFwiZGV2ZWxvcG1lbnRcIiB8IFwicHJvZHVjdGlvblwiO1xufVxuXG4vKiogQWRhcHQgYSBjb21wb25lbnQgdG8gdGhlIG5hdGl2ZSBDdXN0b20gRWxlbWVudHMgcmVnaXN0cnkgaW4gYSBicm93c2VyLiAqL1xuZXhwb3J0IGZ1bmN0aW9uIGthc3BlckVsZW1lbnQoY29tcG9uZW50OiBDb21wb25lbnRDbGFzcywgb3B0aW9uczogRWxlbWVudE9wdGlvbnMgPSB7fSk6IHR5cGVvZiBIVE1MRWxlbWVudCB7XG4gIGNvbnN0IG5hbWVzID0gWy4uLm5ldyBTZXQob3B0aW9ucy5hdHRyaWJ1dGVzID8/IFtdKV07XG4gIHJldHVybiBjbGFzcyBleHRlbmRzIEhUTUxFbGVtZW50IHtcbiAgICBzdGF0aWMgb2JzZXJ2ZWRBdHRyaWJ1dGVzID0gbmFtZXM7XG4gICAgcHJpdmF0ZSBhcHA/OiBDb21wb25lbnQ7XG4gICAgcHJpdmF0ZSBtb3VudGluZyA9IGZhbHNlO1xuICAgIHByaXZhdGUgaW5wdXRzOiBSZWNvcmQ8c3RyaW5nLCBTaWduYWw8c3RyaW5nIHwgbnVsbD4+ID0gT2JqZWN0LmNyZWF0ZShudWxsKTtcblxuICAgIGNvbm5lY3RlZENhbGxiYWNrKCkge1xuICAgICAgaWYgKHRoaXMubW91bnRpbmcgfHwgIXRoaXMuaXNDb25uZWN0ZWQpIHJldHVybjtcbiAgICAgIC8vIEFuIGVuY2xvc2luZyBhcHAgY2FuIHRlYXIgZG93biBvdXIgaG9zdCBiZWZvcmUgZGlzY29ubmVjdCBzZXR0bGVzLlxuICAgICAgaWYgKHRoaXMuYXBwICYmICF0aGlzLmFwcC4kYWJvcnRDb250cm9sbGVyLnNpZ25hbC5hYm9ydGVkKSByZXR1cm47XG4gICAgICB0aGlzLm1vdW50aW5nID0gdHJ1ZTtcbiAgICAgIHRoaXMuYXBwID0gdW5kZWZpbmVkO1xuICAgICAgdGhpcy5pbnB1dHMgPSBPYmplY3QuY3JlYXRlKG51bGwpO1xuICAgICAgdHJ5IHtcbiAgICAgICAgZm9yIChjb25zdCBuYW1lIG9mIG5hbWVzKSB0aGlzLmlucHV0c1tuYW1lXSA9IHNpZ25hbCh0aGlzLmdldEF0dHJpYnV0ZShuYW1lKSk7XG4gICAgICAgIHRoaXMuYXBwID0gYm9vdHN0cmFwKHtcbiAgICAgICAgICByb290OiB0aGlzLFxuICAgICAgICAgIGVudHJ5OiBcImthc3BlclwiLFxuICAgICAgICAgIHJlZ2lzdHJ5OiB7IC4uLm9wdGlvbnMucmVnaXN0cnksIGthc3BlcjogeyBjb21wb25lbnQ6IGNvbXBvbmVudCB9IH0sXG4gICAgICAgICAgYXJnczogdGhpcy5pbnB1dHMsXG4gICAgICAgICAgbW9kZTogb3B0aW9ucy5tb2RlLFxuICAgICAgICB9KTtcbiAgICAgIH0gZmluYWxseSB7XG4gICAgICAgIHRoaXMubW91bnRpbmcgPSBmYWxzZTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICBhdHRyaWJ1dGVDaGFuZ2VkQ2FsbGJhY2sobmFtZTogc3RyaW5nLCBfb2xkVmFsdWU6IHN0cmluZyB8IG51bGwsIHZhbHVlOiBzdHJpbmcgfCBudWxsKSB7XG4gICAgICBpZiAodGhpcy5pbnB1dHNbbmFtZV0pIHRoaXMuaW5wdXRzW25hbWVdLnZhbHVlID0gdmFsdWU7XG4gICAgfVxuXG4gICAgZGlzY29ubmVjdGVkQ2FsbGJhY2soKSB7XG4gICAgICAvLyBBIHN5bmNocm9ub3VzIERPTSBtb3ZlIGFsc28gdHJpZ2dlcnMgZGlzY29ubmVjdCBhbmQgcmVjb25uZWN0LlxuICAgICAgY29uc3QgcHJldmlvdXMgPSB0aGlzLmFwcDtcbiAgICAgIHF1ZXVlTWljcm90YXNrKCgpID0+IHtcbiAgICAgICAgY29uc3QgYXBwID0gdGhpcy5hcHA7XG4gICAgICAgIGlmICghYXBwKSByZXR1cm47XG4gICAgICAgIGlmICh0aGlzLmlzQ29ubmVjdGVkKSB7XG4gICAgICAgICAgaWYgKGFwcCA9PT0gcHJldmlvdXMgJiYgYXBwLiRhYm9ydENvbnRyb2xsZXIuc2lnbmFsLmFib3J0ZWQpIHRoaXMuY29ubmVjdGVkQ2FsbGJhY2soKTtcbiAgICAgICAgICByZXR1cm47XG4gICAgICAgIH1cbiAgICAgICAgdGhpcy5hcHAgPSB1bmRlZmluZWQ7XG4gICAgICAgIHRoaXMuaW5wdXRzID0gT2JqZWN0LmNyZWF0ZShudWxsKTtcbiAgICAgICAgYXBwLnRyYW5zcGlsZXI/LmRlc3Ryb3kodGhpcyk7XG4gICAgICAgIC8vIEEgZGVzdHJveSBob29rIG1heSBoYXZlIHJlY29ubmVjdGVkIGFuZCBtb3VudGVkIGEgc3VjY2Vzc29yLlxuICAgICAgICBpZiAoIXRoaXMuYXBwKSB0aGlzLnJlcGxhY2VDaGlsZHJlbigpO1xuICAgICAgfSk7XG4gICAgfVxuICB9O1xufVxuIl0sIm5hbWVzIjpbImZsdXNoIiwicnVuIiwid2F0Y2giLCJsb2FkIiwiZGlzcG9zZWQiLCJyYXdFZmZlY3QiLCJyYXdDb21wdXRlZCIsIlNldCIsIkV4cHIuRWFjaCIsIkV4cHIuQmluYXJ5IiwiRXhwci5WYXJpYWJsZSIsIkV4cHIuQXNzaWduIiwiRXhwci5HZXQiLCJFeHByLlNldCIsIkV4cHIuUGlwZWxpbmUiLCJFeHByLlRlcm5hcnkiLCJFeHByLk51bGxDb2FsZXNjaW5nIiwiTm9kZSIsIkV4cHIuTG9naWNhbCIsIkV4cHIuVHlwZW9mIiwiRXhwci5VbmFyeSIsIkV4cHIuUG9zdGZpeCIsIkV4cHIuTmV3IiwiRXhwci5TcHJlYWQiLCJFeHByLktleSIsIkV4cHIuQ2FsbCIsIkV4cHIuTGl0ZXJhbCIsIkV4cHIuVGVtcGxhdGUiLCJFeHByLkFycm93RnVuY3Rpb24iLCJFeHByLkdyb3VwaW5nIiwiRXhwci5MaXN0IiwiRXhwci5Wb2lkIiwiRXhwci5EZWJ1ZyIsIkV4cHIuRGljdGlvbmFyeSIsIlV0aWxzLmlzRGlnaXQiLCJVdGlscy5pc0FscGhhTnVtZXJpYyIsIlV0aWxzLmlzQWxwaGEiLCJQYXJzZXIiLCJFbGVtZW50IiwiTm9kZS5Eb2N0eXBlIiwiTm9kZS5FbGVtZW50IiwiTm9kZS5BdHRyaWJ1dGUiLCJOb2RlLlRleHQiLCJlZmZlY3RzIiwic2lnbmFsIiwicmVtb3ZlIiwib2JzZXJ2ZSIsInBlbmRpbmciLCJjb250ZW50IiwicGFyZW50IiwibW91bnQiLCJuYW1lcyJdLCJtYXBwaW5ncyI6IkFBT0EsSUFBSSxnQkFBdUM7QUFNcEMsU0FBUyxZQUFZLE9BQWdCLE9BQW1CLFdBQXVCO0FBQ3BGLFFBQU0sTUFBTSxpQkFBaUIsUUFBUSxRQUFRLElBQUksTUFBTSxPQUFPLEtBQUssQ0FBQztBQUVwRSxNQUFJO0FBQ0YsUUFBSSxPQUFPLFdBQVcsWUFBWSxZQUFZO0FBQzVDLGdCQUFVLFFBQVEsS0FBSyxLQUFLO0FBQzVCO0FBQUEsSUFDRjtBQUFBLEVBQ0YsUUFBUTtBQUFBLEVBRVI7QUFFQSxRQUFNLFVBQVUsV0FBVyxZQUFZLFdBQVc7QUFDbEQsTUFBSSxTQUFTO0FBQ1gsUUFBSTtBQUNGLGNBQVEsS0FBSyxFQUFFLFdBQXNCLE1BQUEsQ0FBYztBQUNuRDtBQUFBLElBQ0YsUUFBUTtBQUFBLElBRVI7QUFBQSxFQUNGO0FBRUEsVUFBUSxNQUFNLHlCQUF5QixLQUFLLEtBQUssR0FBRztBQUN0RDtBQ3BDTyxNQUFNLGFBQWE7QUFBQTtBQUFBLEVBRXhCLHdCQUF3QjtBQUFBLEVBQ3hCLDJCQUEyQjtBQUFBO0FBQUEsRUFHM0Isc0JBQXNCO0FBQUEsRUFDdEIscUJBQXFCO0FBQUEsRUFDckIsc0JBQXNCO0FBQUE7QUFBQSxFQUd0QixnQkFBZ0I7QUFBQSxFQUNoQix3QkFBd0I7QUFBQSxFQUN4QixtQkFBbUI7QUFBQSxFQUNuQiwwQkFBMEI7QUFBQSxFQUMxQixzQkFBc0I7QUFBQSxFQUN0QixzQkFBc0I7QUFBQSxFQUN0Qix1QkFBdUI7QUFBQSxFQUN2QixjQUFjO0FBQUEsRUFDZCxnQ0FBZ0M7QUFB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
