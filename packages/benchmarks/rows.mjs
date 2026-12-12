import assert from "node:assert/strict";
import { compare } from "./browser.mjs";

await compare(async (page, heap) => {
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
    const first = document.querySelector("button");
    const reverseMs = await change(r => r.toReversed());
    rows.value = rows.value.toReversed();
    await K.nextTick();
    const buttons = document.querySelectorAll("button");
    buttons[0].click();
    if (buttons[999] !== first || window.selected !== 999) throw Error("Bad reorder");
    const start = performance.now();
    rows.value = [];
    await K.nextTick();
    return { updateMs, reverseMs, clearMs: performance.now() - start };
  });
  assert.equal(await page.locator("button").count(), 0);
  return { mountMs, heapBytes, ...times };
});
