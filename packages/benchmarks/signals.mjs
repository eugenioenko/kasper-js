// Optional local probe. Pass paths to compare builds in one Node process.
import { strict as assert } from "node:assert";
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";

const builds = process.argv.slice(2).filter(arg => arg !== "--stress");
for (const file of builds.length ? builds : ["dist/kasper.min.js"]) {
  const { signal, computed, effect, batch, Component } = await import(pathToFileURL(resolve(file)));
  const medians = {};
  for (const kind of ["single", "chain", "fan", "diamond", "batch"]) {
    const source = signal(0);
    let output = source, observed = 0;
    if (kind === "chain") {
      for (let i = 0; i < 100; i++) {
        const previous = output;
        output = computed(() => previous.value + 1);
      }
    }
    if (kind === "diamond" || kind === "batch") {
      const left = computed(() => source.value * 2);
      const right = computed(() => source.value * 3);
      output = computed(() => left.value + right.value);
    }
    const width = kind === "fan" ? 100 : 1;
    for (let i = 0; i < width; i++) effect(() => { observed = output.value; });

    const count = kind === "chain" || kind === "fan" ? 1000 : 25000;
    const times = [];
    for (let trial = 0; trial < 10; trial++) {
      const start = performance.now();
      for (let i = 0; i < count; i++) {
        if (kind === "batch") batch(() => { source.value++; source.value++; });
        else source.value++;
      }
      if (trial) times.push(performance.now() - start);
      assert.equal(observed, output.peek());
    }
    medians[kind] = +times.sort((a, b) => a - b)[4].toFixed(2);
  }
  console.log(file, "median ms", medians);
  if (process.argv.includes("--stress")) {
    const feedback = signal(0), owner = new Component();
    const errors = [];
    owner.onError = err => errors.push(err.message);
    for (let i = 0; i < 2; i++) owner.watch(feedback, n => {
      if (n < 10000) feedback.value++;
    });
    feedback.value++;
    assert.ok(feedback.value < 10000);
    assert.equal(errors.length, 2);
    owner.$abortController.abort();

    const start = signal(0), value = signal(0);
    value.onChange(n => { if (n < 0) value.value = -n; });
    start.onChange(() => batch(() => {
      for (let i = 1; i <= 500; i++) value.value = -i;
    }));
    start.value++;
    assert.equal(value.value, 500);

    // Each step publishes progress, with a second observer forwarding it.
    // These writes share most of their ancestry but never feed back.
    const head = signal(0), progress = signal(0), forwarded = signal(0);
    let tail = head, reports = 0;
    progress.onChange(n => { forwarded.value = n; });
    forwarded.onChange(() => { reports++; });
    for (let i = 1; i <= 10000; i++) {
      const from = tail, to = tail = signal(0);
      from.onChange(n => { progress.value = i; to.value = n; });
    }
    const time = performance.now();
    head.value++;
    console.log(file, "10k progress relay ms", (performance.now() - time).toFixed(2));
    assert.deepEqual([tail.value, forwarded.value, reports], [1, 10000, 10000]);

    const x = signal(0);
    let leaf = computed(() => x.value >> 1);
    for (let i = 0; i < 10000; i++) {
      const previous = leaf;
      leaf = computed(() => previous.value + 1);
    }
    const joined = computed(() => [x.value, leaf.value]);
    for (let i = 1; i <= 10; i++) {
      x.value = i;
      assert.deepEqual(joined.value, [i, 10000 + (i >> 1)]);
    }
    const flip = signal(false), nodes = [], changes = [];
    for (let i = 0; i <= 1024; i++) {
      nodes.push(computed(() => {
        try { return flip.value && i < 1024 ? nodes[i + 1].value + 1 : 0; }
        catch { return -1; }
      }));
    }
    nodes[0].onChange(value => changes.push(value));
    assert.throws(() => { flip.value = true; }, /nested computed/i);
    flip.value = false;
    assert.deepEqual(changes, [1024, 0]);
  }
}
