// Exercise the distribution and documentation against an intercepted origin.
const playwright = require("playwright");
const assert = require("node:assert/strict");
const { gzipSync } = require("node:zlib");
const fs = require("node:fs");
const path = require("node:path");
const bundle = path.resolve("dist/kasper.min.js");
const docs = fs.readFileSync(
  "docs-web/src/content/docs/guides/without-a-build.md",
  "utf8",
);
const todo = docs
  .split("```html")[1]
  .split("```")[0]
  .replace(
    /https:\/\/cdn\.jsdelivr\.net[^']+kasper\.min\.js/,
    "/kasper.min.js",
  );
const widget = fs.readFileSync(
  "docs-web/src/content/docs/guides/custom-elements.md", "utf8"
).split("```html")[1].split("```")[0];
const gzipBytes = gzipSync(fs.readFileSync(bundle)).length;
console.log({ gzipBytes });

async function check(engine) {
  const browser = await playwright[engine].launch({ headless: true });
  try {
    const p = await browser.newPage();
    const errors = [];
    p.on("pageerror", (e) => errors.push(e.message));
    p.on("console", (msg) => console.log(msg.text()));
    await p.route("https://kasper.test/**", (route) =>
      route.request().url().endsWith(".js")
        ? route.fulfill({ path: bundle, contentType: "text/javascript" })
        : route.fulfill({
            body: route.request().url().endsWith("/todo")
              ? todo
              : "<!doctype html><html><body></body></html>",
            contentType: "text/html",
          }),
    );
    await p.route("https://kasper.test/widget", route =>
      route.fulfill({ body: widget, contentType: "text/html; charset=utf-8" })
    );
    await p.goto("https://kasper.test/");
    console.log(engine, browser.version());
    const report = await p.evaluate(async () => {
      const {
        Component,
        signal,
        batch,
        effect,
        App,
        nextTick,
        transpile,
        Transpiler,
        Scanner,
        Router,
        navigate,
        lazy,
      } = await import("/kasper.min.js");
      const results = {};
      // Do refs and the mounted element exist when hooks run?
      const root = () =>
        document.body.appendChild(document.createElement("div"));
      const mount = (C, registry = {}) =>
        App({
          root: root(),
          entry: "test-root",
          registry: { "test-root": { component: C }, ...registry },
          mode: "production",
        });
      class Child extends Component {
        static template = '<input @ref="inputBox" />';
        onMount() {
          results.childReady = !!this.inputBox;
          results.childConnected = this.ref.isConnected;
        }
      }
      class Parent extends Component {
        static template = '<input @ref="inputBox" /><child-box></child-box>';
        onMount() {
          results.parentReady = !!this.inputBox;
        }
      }
      mount(Parent, { "child-box": { component: Child } });
      // Count subscriptions still evaluating after their branch has gone away.
      const show = signal(true),
        other = signal(true);
      let calls = 0;
      const box = root();
      transpile(
        '<section @if="show.value"><em @if="check(other.value)">nested</em></section>',
        {
          show,
          other,
          check(x) {
            calls++;
            return x;
          },
        },
        box,
      );
      for (let i = 0; i < 10; i++) {
        show.value = false;
        await nextTick();
        show.value = true;
        await nextTick();
      }
      show.value = false;
      await nextTick();
      calls = 0;
      other.value = false;
      await nextTick();
      results.callsAfterRemoval = calls;
      // Resolve just before a structural removal. A sibling mount
      // failure under a named form control must not strand the next host.
      let release;
      const mounted = [];
      class Delayed extends Component {
        onMount() {
          if (this.args.fail) throw Error("failed");
          mounted.push(this.args.id);
        }
      }
      class AsyncHost extends Component {
        static template = '<my-async @if="visible.value"/>' +
          '<form><input name="appendChild"/><input name="insertBefore"/><input name="removeChild"/>' +
          '<x-lazy @if="true" @:fail="true"/></form><x-lazy @:id="1"/>';
        visible = signal(true);
        onError(error) { mounted.push(error.message); }
      }
      const host = mount(AsyncHost, {
        "my-async": { lazy: true, component: () => new Promise(r => release = r) },
        "x-lazy": lazy(async () => ({ Delayed })),
      });
      release(Delayed);
      host.visible.value = false;
      await nextTick();
      results.lazy = mounted;
      const form = root(),
        visible = signal(true), s = signal("initial");
      transpile(
        '<input @value="s.value" @on:input="s.value = $event.target.value" />' +
        '<select @bind="choice"><optgroup><option><void @if="visible.value">{{s.value}}</void></option></optgroup></select>',
        { s, visible, choice: signal("typed") },
        form,
      );
      const selected = () => form.lastElementChild.selectedIndex;
      results.selection = [selected()];
      let input = form.firstElementChild;
      input.value = "typed";
      input.dispatchEvent(new Event("input"));
      await nextTick();
      results.selection.push(selected());
      visible.value = false;
      s.value = "";
      await nextTick();
      results.selection.push(selected());
      results.input = [s.value, input.getAttribute("value"), input.value];
      let logs = [];
      let sig = signal(0);
      effect(() => logs.push(sig.value));
      batch(() => {
        sig.value = 1;
        batch(() => {
          sig.value = 2;
        });
        sig.value = 3;
      });
      results.nestedBatch = logs;
      class Updating extends Component {
        static template = '<i @on:click="count++">{{count + 0}}</i>';
        count = signal(0);
        onRender() {
          if (this.count.value === 1) this.count.value = 2;
        }
      }
      let v = mount(Updating);
      v.ref.querySelector("i").click();
      await nextTick();
      await nextTick();
      results.onRender = [v.count.value, v.ref.textContent];
      let retired = 0;
      class Row extends Component {
        static template = '<input @bind="args.item.draft"/><p>{{args.item.label}}</p>';
        onDestroy() { retired++; }
      }
      const previous = signal("draft");
      let list = signal([{ id: 0 }, { id: 1, label: "old", draft: previous }]),
        el = root();
      transpile(
        '<void @each="item of list" @key="item.id"><form><my-row @if="item.label" @:item="item"/>' +
        '<button name="lastChild"/><button name="previousSibling"/><button name="firstChild"/><button name="parentNode"/><button name="childNodes"/>' +
        '<button name="nextSibling"/><button name="$kasperEffects"/><button name="$kasperInstance"/>' +
        '<button name="$kasperRefresh"/><button name="$kasperEnd"/></form><i/></void>',
        { list },
        el,
        { "my-row": { component: Row } },
      );
      const draft = el.querySelector("input");
      draft.focus();
      draft.setSelectionRange(1, 3);
      batch(() => {
        previous.value = "stale";
        list.value = [{ id: 1, label: "new", draft: signal("draft") }, { id: 0 }];
      });
      await nextTick();
      results.sameKeyChild = el.textContent;
      results.keptDraft = el.querySelector("input") === draft &&
        draft.value === "draft" && draft.selectionStart === 1 && draft.selectionEnd === 3 &&
        (!el.moveBefore || document.activeElement === draft);
      list.value = [];
      await nextTick();
      results.removedForms = retired === 1 && !el.childElementCount;
      transpile('<form @title="previous.value"><input name="$kasperEffects"/></form>', { previous }, el);
      const detached = el.firstChild;
      previous.value = "queued";
      transpile("next", {}, el);
      await nextTick();
      results.removedForms &&= detached.title === "stale";
      // User code can add deeper subtrees than the template parser produces.
      const tree = document.createElement("div"), label = signal("before");
      let leaf = tree;
      for (let i = 0; i < 120; i++) {
        const branch = document.createElement("div");
        branch.innerHTML = "<div>".repeat(98) + "<i>";
        leaf.append(branch);
        leaf = branch.querySelector("i");
      }
      transpile("{{label.value}}", { label }, leaf);
      new Transpiler().destroy(tree);
      label.value = "after";
      await nextTick();
      results.deepCleanup = leaf.textContent === "before";
      // Measure operations, not timings. Exclude initial rendering.
      const data = signal(
        Array.from({ length: 1000 }, (_, id) => ({ id, label: "row" + id })),
      );
      const parent = root();
      let scans = 0;
      const scan = Scanner.prototype.scan;
      Scanner.prototype.scan = function (...args) {
        scans++;
        return scan.apply(this, args);
      };
      transpile(
        '<div @each="item of data.value" @key="item.id">{{item.label}}</div>',
        { data },
        parent,
      );
      const obs = new MutationObserver(
        (records) => (changes += records.length),
      );
      let changes = 0;
      obs.observe(parent, {
        subtree: true,
        characterData: true,
        childList: true,
      });
      scans = 0;
      data.value = data.value.map((x, i) =>
        i === 500 ? { ...x, label: "changed" } : x,
      );
      await nextTick();
      await nextTick();
      results.keyedUpdate = {
        scans,
        changes,
        label: parent.children[500].textContent,
      };
      const target = root();
      let clicks = signal(0);
      transpile('<b @title="`count {{clicks.value}}`">{{clicks.value}}</b>', { clicks }, target);
      obs.disconnect();
      obs.observe(target, {
        subtree: true,
        characterData: true,
        childList: true,
      });
      changes = 0;
      scans = 0;
      for (let i = 1; i <= 100; i++) clicks.value = i;
      await nextTick();
      await nextTick();
      results.burst = { scans, changes, display: target.textContent };
      // Let a previous guard resolve after a later navigation has completed.
      let finish;
      class Slow extends Component {
        static template = "SLOW";
      }
      class Fast extends Component {
        static template = "FAST";
      }
      let router = new Router({
        ref: root(),
        transpiler: v.transpiler,
        args: {},
      });
      router.setRoutes([
        {
          path: "/slow",
          component: Slow,
          guard: () => new Promise((r) => (finish = r)),
        },
        { path: "/fast", component: Fast },
      ]);
      router.onMount();
      navigate("/slow");
      navigate("/fast");
      finish(true);
      await nextTick();
      results.router = [location.pathname, router.ref.textContent];
      return results;
    });
    await p.goto("https://kasper.test/todo");
    const input = p.locator("todo-app input").first();
    await input.fill("Buy coffee", { timeout: 4000 });
    await p.getByRole("button", { name: "Add" }).click({ timeout: 4000 });
    report.todo = {
      item: (
        await p.locator("todo-app li").first().textContent({ timeout: 4000 })
      ).trim(),
      input: await input.inputValue(),
    };
    await p.goto("https://kasper.test/widget");
    await p.getByRole("button", { name: "Add Tea" }).click({ timeout: 4000 });
    const element = p.locator("order-quantity");
    await element.evaluate(el => {
      document.body.append(el);
      el.setAttribute("product", "Coffee");
    });
    await p.getByRole("button", { name: "Add Coffee" }).click({ timeout: 4000 });
    assert.equal(await p.locator("output").textContent(), "Coffee × 2");
    await element.evaluate(async el => {
      el.remove();
      await Promise.resolve();
      if (el.childNodes.length) throw new Error("Widget did not release its children");
      document.body.append(el);
    });
    await p.getByRole("button", { name: "Add Coffee" }).click({ timeout: 4000 });
    assert.equal(await p.locator("output").textContent(), "Coffee × 1");
    console.log(report);
    const targets = {
      "Root ref ready": report.parentReady,
      "Child ref ready and connected":
        report.childReady && report.childConnected,
      "No calls after teardown": report.callsAfterRemoval === 0,
      "Isolated lazy mounts": JSON.stringify(report.lazy) === '["failed",1]',
      "Form follows reset": report.input[2] === "",
      "Selection follows implicit values": report.selection.join(",") === "-1,0,-1",
      "Nested batch flushes once": report.nestedBatch.join(",") === "0,3",
      "Render writes reach DOM": report.onRender.join(",") === "2,2",
      "Keyed child gets new argument": report.sameKeyChild === "new",
      "Keyed branch keeps its input on reorder": report.keptDraft,
      "Named controls allow full teardown": report.removedForms,
      "Deep teardown releases leaf bindings": report.deepCleanup,
      "No rescans after mount": report.keyedUpdate.scans === 0 && report.burst.scans === 0,
      "One DOM change for one row":
        report.keyedUpdate.label === "changed" &&
        report.keyedUpdate.changes === 1,
      "One DOM change for a burst":
        report.burst.display === "100" && report.burst.changes === 1,
      "Latest navigation wins": report.router.join(",") === "/fast,FAST",
      "Todo added and field cleared":
        report.todo.item === "Buy coffee" && report.todo.input === "",
    };
    assert.deepEqual(errors, [], "Uncaught errors in " + engine);
    for (const [name, passed] of Object.entries(targets)) assert.ok(passed, engine + ": " + name);
  } finally {
    await browser.close();
  }
}

(async () => {
  for (const engine of ["chromium", "firefox", "webkit"]) await check(engine);
  // Report browser regressions even when a proposed build is over budget.
  assert.ok(gzipBytes < 25 * 1024, "Production module exceeds 25 KiB gzipped");
})();
