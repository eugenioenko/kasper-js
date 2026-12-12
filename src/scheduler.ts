import { Component } from "./component";
import { handleError } from "./error-handler";

type Task = () => void;

const queue = new Map<Component, Map<object, Task>>();
const nextTickCallbacks: Task[] = [];
let updating: Component | undefined;
let currentTasks: Map<object, Task> | undefined;
let processed: Set<object> | undefined;
let commits: Map<object, Task> | undefined;
let isScheduled = false;
let batchingEnabled = true;

function run(instance: Component, task: Task | "onChanges" | "onRender") {
  try {
    if (typeof task === "function") task();
    else instance[task]?.();
  } catch (error) {
    handleError(error, "render", instance);
  }
}

function flush() {
  // Delete each bucket before running it. A hook may enqueue another update
  // for this component, which must finish before nextTick resolves.
  const passes = new Map<Component, number>();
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
    processed = new Set();
    try {
      run(instance, "onChanges");
      for (const [binding, task] of tasks) {
        if (instance.$abortController?.signal.aborted) break;
        processed.add(binding);
        run(instance, task);
      }
      // A property setter can schedule another render. The current task
      // iterator is exhausted, so send any new work to the next pass.
      updating = undefined;
      if (commits) {
        for (const task of commits.values()) {
          if (instance.$abortController?.signal.aborted) break;
          run(instance, task);
        }
      }
    } finally {
      commits = undefined;
      updating = undefined;
      currentTasks = undefined;
      processed = undefined;
    }
    if (!instance.$abortController?.signal.aborted) run(instance, "onRender");
  }
  isScheduled = false;

  // 2. Process nextTick callbacks
  const callbacks = nextTickCallbacks.splice(0);
  for (const cb of callbacks) {
    try {
      cb();
    } catch (e) {
      handleError(e, 'render');
    }
  }
}

export function queueUpdate(instance: Component, task: Task, binding?: object) {
  if (!batchingEnabled) {
    task();
    // During sync mount, we don't call onChanges or onRender here.
    // onRender is called manually at the end of transpile/bootstrap.
    return;
  }

  // New bindings created by a structural directive belong to its render.
  if (binding && updating === instance && currentTasks && !processed?.has(binding)) {
    currentTasks.set(binding, task);
    return;
  }
  if (!queue.has(instance)) {
    queue.set(instance, new Map());
  }
  queue.get(instance)!.set(binding ?? {}, task);

  if (!isScheduled) {
    isScheduled = true;
    queueMicrotask(flush);
  }
}

// DOM writes that depend on the final child list (such as selection)
// must finish before onRender, even when option updates enqueue more work.
export function queueCommit(instance: Component, key: object, task: Task) {
  if (!batchingEnabled) task();
  else if (updating === instance) (commits ??= new Map()).set(key, task);
  else queueUpdate(instance, () => queueCommit(instance, key, task), key);
}

export function isUpdating(instance: Component) {
  return updating === instance;
}

export function isBatching(): boolean {
  return batchingEnabled;
}

export function flushSync(fn: () => void) {
  const prev = batchingEnabled;
  batchingEnabled = false;
  try {
    fn();
  } finally {
    batchingEnabled = prev;
  }
}

/**
 * Returns a promise that resolves after the next framework update cycle.
 */
export function nextTick(): Promise<void>;
export function nextTick(cb: Task): void;
export function nextTick(cb?: Task): Promise<void> | void {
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
