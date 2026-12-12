import { compare } from "./browser.mjs";

await compare(async (page, heap, cdp) => {
  const timings = await page.evaluate(() => {
    function time(loops, run) {
      const start = performance.now();
      for (let i = 0; i < loops; i++) run();
      return performance.now() - start;
    }

    const parser = new K.TemplateParser();
    const source = '<span class="item" @title="item.name">{{item.name}}</span>'.repeat(100);
    const parseMs = time(100, () => parser.parse(source));
    const tokens = new K.Scanner().scan("item.price * quantity + 1");
    const expression = new K.ExpressionParser().parse(tokens)[0];
    const interpreter = new K.Interpreter(false);
    interpreter.scope.set("item", { price: 2 });
    interpreter.scope.set("quantity", 10);
    const evaluateMs = time(100000, () => interpreter.evaluate(expression));
    if (interpreter.evaluate(expression) !== 21) throw Error("Invalid result");

    const deep = parser.parse("<section>".repeat(150) + "{{text}}" + "</section>".repeat(150));
    const renderer = new K.Transpiler();
    const deepMs = time(50, () => renderer.transpile(deep, { text: "deep" }, document.body));
    if (document.body.textContent !== "deep") throw Error("Incomplete tree");

    let clicks = 0;
    K.transpile('<button @on:click="count($event)"/>', { count: () => clicks++ }, document.body);
    const button = document.querySelector("button");
    const eventMs = time(5000, () => button.click());
    if (clicks !== 5000) throw Error("Missing events");
    return { parseMs, evaluateMs, deepMs, eventMs };
  });

  await page.evaluate(() => {
    window.destroyed = 0;
    window.signals = [];
    class Child extends K.Component {
      static template = '<button @on:click="hit()">{{args.id}}</button>';
      hit() {}
      onDestroy() {
        if (this.args.id === 0) window.signals.push(this.$abortController.signal);
        window.destroyed++;
      }
    }
    class Root extends K.Component {
      static template = '<x-child @each="n of rows.value" @:id="n"/>';
      rows = K.signal([]);
    }
    window.app = K.App({ root: document.body, mode: "production",
      registry: { "kasper-app": { component: Root }, "x-child": { component: Child } } });
  });
  const churn = () => page.evaluate(async () => {
    const rows = Array.from({ length: 100 }, (_, i) => i);
    const before = window.destroyed;
    const start = performance.now();
    for (let i = 0; i < 20; i++) {
      app.rows.value = rows;
      await K.nextTick();
      app.rows.value = [];
      await K.nextTick();
    }
    const elapsed = performance.now() - start;
    if (window.destroyed - before !== 2000 || document.querySelector("button")) throw Error("Incomplete teardown");
    return elapsed;
  });

  // Warm the same page before checking growth. These are diagnostic deltas,
  // including JIT and browser caches, never pass/fail thresholds.
  await churn();
  const before = await heap();
  const initial = await cdp.send("Memory.getDOMCounters");
  const churnMs = await churn();
  const churnHeapBytes = await heap() - before;
  const final = await cdp.send("Memory.getDOMCounters");
  // Holding an aborted child signal must not pin the unmounted app.
  await page.evaluate(() => {
    window.owner = new WeakRef(window.app);
    K.transpile("", {}, document.body);
    delete window.app;
  });
  await heap();
  const retainedOwner = await page.evaluate(() => Number(!!window.owner.deref()));
  return { ...timings, churnMs, churnHeapBytes, retainedOwner, nodes: final.nodes - initial.nodes,
    listeners: final.jsEventListeners - initial.jsEventListeners };
});
