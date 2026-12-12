// Run with node --expose-gc. Diagnostic only, GC timing varies by engine.
import { resolve } from "node:path";

async function retained(refs) {
  for (let i = 0; i < 4; i++) {
    await new Promise(setImmediate);
    global.gc();
  }
  return refs.filter(ref => ref.deref()).length;
}

const files = process.argv.slice(2);
if (!files.length) files.push("dist/kasper.min.js");
for (const file of files) {
  const { Component, signal } = await import(resolve(file));
  const handles = [];
  const watched = Array.from({ length: 500 }, (_, i) => {
    const source = signal(0), data = { value: 0 };
    const controller = new AbortController();
    if (i % 3 === 0) controller.abort();
    const stop = source.onChange(value => { data.value = value; }, controller);
    handles.push(stop);
    if (i % 3 === 1) controller.abort();
    else stop();
    return [new WeakRef(source), new WeakRef(data)];
  });
  console.log(file, { stopped: handles.length, retained: await retained(watched.flat()) });
  const kept = [];
  const owners = Array.from({ length: 1000 }, () => {
    const instance = new Component();
    kept.push(instance.computed(() => !!instance.args));
    instance.$abortController.abort();
    return new WeakRef(instance);
  });
  console.log(file, { computeds: kept.length, owners: await retained(owners) });

  let finish;
  const pending = new Promise(resolve => { finish = resolve; });
  const waiting = Array.from({ length: 500 }, () => {
    const owner = new Component();
    owner.effect(() => pending);
    owner.$abortController.abort();
    return new WeakRef(owner);
  });
  console.log(file, { pendingEffects: waiting.length, owners: await retained(waiting) });

  class Owner extends Component {
    request = this.resource(abort => {
      abort.addEventListener("abort", () => { this.cancelled = true; });
      if (this.loaded) return pending;
      this.loaded = true;
      return this;
    });
  }
  const refs = Array.from({ length: 1000 }, () => {
    const instance = new Owner();
    return new WeakRef(instance);
  });
  await Promise.resolve();
  refs.forEach(ref => {
    const instance = ref.deref();
    instance.request.refetch();
    instance.$abortController.abort();
  });
  const before = await retained(refs);
  finish();
  console.log(file, { before, after: await retained(refs) });
}
