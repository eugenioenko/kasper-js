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
    const result: unknown = typeof task === "function" ? task() : instance[task]?.();
    if (typeof (result as PromiseLike<unknown>)?.then === "function") {
      Promise.resolve(result).catch(error => handleError(error, "render", instance));
    }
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
      processed = new Set();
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
      if (!instance.$abortController?.signal.aborted) run(instance, "onRender");
    } catch (error) {
      // Even a throwing lifecycle property must not strand the rest of the queue.
      handleError(error, "render", instance);
    } finally {
      commits = undefined;
      updating = undefined;
      currentTasks = undefined;
      processed = undefined;
    }
  }
  isScheduled = false;

  for (const cb of nextTickCallbacks.splice(0)) run(undefined, cb);
}

function schedule() {
  if (isScheduled) return;
  isScheduled = true;
  queueMicrotask(flush);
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

  schedule();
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
  if (!cb) return new Promise<void>(resolve => nextTick(resolve));
  nextTickCallbacks.push(cb);
  schedule();
}
