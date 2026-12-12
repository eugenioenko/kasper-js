// Optional local probe. Pass paths to compare builds in one Node process.
import { strict as assert } from "node:assert";
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";

const builds = process.argv.slice(2);
for (const file of builds.length ? builds : ["dist/kasper.min.js"]) {
  const { signal, computed, effect, batch } = await import(pathToFileURL(resolve(file)));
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
}
