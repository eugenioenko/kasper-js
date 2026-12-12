import type { Component } from "./component";
import { observeResult, handleError } from "./error-handler";

type Task = () => void;

type Tasks = Map<object, Task | null>;
const queue = new Map<Component, Tasks>();
const nextTickCallbacks: Task[] = [];
export let updating: Component | undefined;
let currentTasks: Tasks | undefined;
let commits: Map<object, Task> | undefined;
let isScheduled = false;
export let syncMount: object | null = null;

function run(instance: Component, task: Task | "onChanges" | "onRender") {
  try {
    observeResult(typeof task === "function" ? task() : instance[task]?.(), instance);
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
      run(instance, "onChanges");
      for (const [binding, task] of tasks) {
        if (instance.$abortController?.signal.aborted) break;
        // A null entry marks a consumed binding. Replacing an existing
        // Map value does not change iteration order.
        tasks.set(binding, null);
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
  // Direct visitor calls may have no component to schedule.
  if (syncMount || !instance) {
    task();
    // During sync mount, we don't call onChanges or onRender here.
    // onRender is called manually at the end of transpile/bootstrap.
    return;
  }

  // New bindings created by a structural directive belong to its render.
  if (binding && currentTasks && updating === instance && currentTasks.get(binding) !== null) {
    currentTasks.set(binding, task);
    return;
  }
  let pending = queue.get(instance);
  if (!pending) queue.set(instance, pending = new Map());
  pending.set(binding ?? {}, task);

  schedule();
}

// DOM writes that depend on the final child list (such as selection)
// must finish before onRender, even when option updates enqueue more work.
export function queueCommit(instance: Component, key: object, task: Task) {
  if (syncMount) task();
  else if (updating === instance) (commits ??= new Map()).set(key, task);
  else queueUpdate(instance, () => queueCommit(instance, key, task), key);
}

export function isPending(instance: Component, binding: object) {
  // Consult the actual queues so dropped work cannot block future renders.
  return !!(currentTasks?.get(binding) || queue.get(instance)?.has(binding));
}

// Nested components share the initial synchronous render. A null mount
// restores normal scheduling for effects created outside that render.
export function inMount(fn: () => void, mount: object | null = {}) {
  const prev = syncMount;
  syncMount = mount;
  try { fn(); } finally { syncMount = prev; }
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
