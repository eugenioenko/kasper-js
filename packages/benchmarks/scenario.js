// Runs inside a fresh page. Data generation and assertions stay outside the timers.
const root = document.getElementById("root");
const times = {};
let app, selected, started;
const select = id => { selected = id; };
const employees = (count, offset = 0) => Array.from({ length: count }, (_, i) => ({
  id: offset + i + 1,
  name: "Employee " + (offset + i + 1),
  team: ["Design", "Sales", "Support", "Engineering"][i % 4],
}));

function check(expected, previous) {
  const body = root.querySelector("table > tbody");
  if (!body || body.children.length !== expected.length) throw Error("Incorrect table length");
  for (let i = 0; i < expected.length; i++) {
    const tr = body.children[i];
    const { id, name, team } = expected[i];
    if (tr.cells.length !== 4 || tr.cells[0].textContent !== String(id) ||
        tr.cells[1].textContent !== name || tr.cells[2].textContent !== team ||
        tr.cells[3].firstElementChild?.tagName !== "BUTTON" || tr.cells[3].textContent !== "Select")
      throw Error("Incorrect employee at index " + i);
    if (previous && previous[id - 1] !== tr) throw Error("Lost keyed node for " + id);
  }
  if (expected.length) {
    selected = null;
    body.children[1].querySelector("button").click();
    if (selected !== expected[1].id) throw Error("Stale selection handler");
  }
}

async function destroy() {
  await app.destroy();
  app = null;
  if (root.childElementCount) throw Error("Incomplete unmount");
}

function mount(size) {
  const data = employees(size);
  started = performance.now();
  app = fixture.mount(root, data, select);
  return performance.now() - started;
}

async function updates(smoke) {
  const expected = employees(1000);
  check(expected);
  const nodes = [...root.querySelectorAll("tr")];
  const all = expected.map((_, i) => i);
  async function change(key, indices) {
    const start = performance.now();
    await app.change(indices, "!");
    times[key] = performance.now() - start;
    for (const i of indices) expected[i].name += "!";
    check(expected, nodes);
  }
  if (smoke) {
    // Exercise the original 500 independent flushes without running comparisons in CI.
    for (let i = 0; i < 500; i++) {
      const index = i * 97 % 1000;
      await app.change([index], "!");
      expected[index].name += "!";
    }
    check(expected, nodes);
  }
  // Give the update path one untimed flush, then sample independent commits.
  await change("one", [451]);
  let total = 0;
  for (let i = 0; i < 10; i++) {
    await change("one", [i * 97]);
    total += times.one;
  }
  times.one = total / 10;
  await change("tenth", all.filter(i => i % 10 === 0));
  await change("all", all);

  const more = employees(1000, 1000);
  const start = performance.now();
  await app.append(more);
  times.append = performance.now() - start;
  check(expected.concat(employees(1000, 1000)));
  await app.reorder(rows => rows.slice(0, 1000));
  check(expected, nodes);

  let order = expected;
  async function reorder(key, fn) {
    const start = performance.now();
    await app.reorder(fn);
    times[key] = performance.now() - start;
    order = fn(order);
    check(order, nodes);
  }
  await reorder("swap", rows => {
    const copy = rows.slice();
    [copy[1], copy[998]] = [copy[998], copy[1]];
    return copy;
  });
  await reorder("reverse", rows => rows.toReversed());
  await reorder("remove", rows => rows.toSpliced(500, 1));
  await reorder("clear", () => []);
  await destroy();
}

window.suite = {
  cold() { times.cold = mount(1000); },
  paint() {
    const entry = performance.getEntriesByName("first-contentful-paint")[0];
    if (!entry || entry.startTime < started) throw Error("Missing first contentful paint");
    times.paint = entry.startTime - started;
  },
  async run(smoke) {
    if (!smoke) {
      check(employees(1000));
      await destroy();
      times.warm = mount(1000);
    }
    await updates(smoke);
    if (!smoke) {
      // Start and finish the heap comparison after the same size teardown.
      mount(1000);
      check(employees(1000));
      await destroy();
    }
  },
  async churn() {
    let elapsed = 0;
    for (let i = 0; i < 5; i++) {
      elapsed += mount(1000);
      check(employees(1000));
      const start = performance.now();
      await destroy();
      elapsed += performance.now() - start;
    }
    times.cycle = elapsed / 5;
    return times;
  },
  async large() {
    const ms = mount(10000);
    check(employees(10000));
    await destroy();
    return ms;
  },
};
