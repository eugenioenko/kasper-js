// Optional Chromium benchmark. Pass multiple builds to alternate their order.
import { chromium } from "playwright";
import { resolve } from "node:path";
import assert from "node:assert/strict";

const files = process.argv.slice(2);
if (!files.length) files.push("dist/kasper.min.js");
const trials = new Map(files.map(file => [file, []]));
const browser = await chromium.launch();

async function measure(file) {
  const page = await browser.newPage();
  await page.route("https://kasper.test/**", route => route.request().url().endsWith(".js")
    ? route.fulfill({ path: resolve(file), contentType: "application/javascript" })
    : route.fulfill({ body: "<!doctype html><body></body>", contentType: "text/html" }));
  await page.goto("https://kasper.test/");
  const cdp = await page.context().newCDPSession(page);
  const heap = async () => {
    await cdp.send("HeapProfiler.collectGarbage");
    return (await cdp.send("Runtime.getHeapUsage")).usedSize;
  };
  await page.evaluate(async () => { window.K = await import("/core.js"); });
  const before = await heap();
  const mountMs = await page.evaluate(() => {
    const rows = K.signal(Array.from({ length: 1000 }, (_, id) => ({ id, name: "item " + id })));
    class List extends K.Component {
      static template = '<section><div class="row" @each="r of rows.value" @key="r.id"><span class="label">{{r.name}}</span><button type="button" @on:click="select(r.id)">Select</button></div></section>';
      rows = rows;
      select(id) { window.selected = id; }
    }
    const start = performance.now();
    window.app = K.App({ root: document.body, registry: { "kasper-app": { component: List } }, mode: "production" });
    const elapsed = performance.now() - start;
    document.querySelector("button").click();
    if (window.selected !== 0 || document.querySelectorAll("button").length !== 1000) throw Error("Bad mount");
    return elapsed;
  });
  const heapBytes = await heap() - before;
  const times = await page.evaluate(async () => {
    const rows = app.rows;
    async function change(fn) {
      const start = performance.now();
      for (let i = 0; i < 10; i++) {
        rows.value = fn(rows.value, i);
        await K.nextTick();
      }
      return (performance.now() - start) / 10;
    }
    const updateMs = await change((r, i) => r.with(2, { id: 2, name: "upd" + i }));
    if (document.querySelectorAll("span")[2].textContent !== "upd9") throw Error("Bad update");
    const reverseMs = await change(r => r.toReversed());
    const start = performance.now();
    rows.value = [];
    await K.nextTick();
    return { updateMs, reverseMs, clearMs: performance.now() - start };
  });
  assert.equal(await page.locator("button").count(), 0);
  await page.close();
  return { mountMs, heapBytes, ...times };
}

try {
  for (let i = 0; i < 8; i++) {
    for (const file of i % 2 ? files.toReversed() : files) {
      const sample = await measure(file);
      if (i) trials.get(file).push(sample);
    }
  }
  for (const [file, samples] of trials) {
    const medians = Object.fromEntries(Object.keys(samples[0]).map(key => [
      key, +samples.map(sample => sample[key]).sort((a, b) => a - b)[3].toFixed(2),
    ]));
    console.log(file, medians);
  }
} finally {
  await browser.close();
}
