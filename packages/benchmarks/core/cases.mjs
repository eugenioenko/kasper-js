import { Scanner } from "../../../src/scanner";
import { ExpressionParser } from "../../../src/expression-parser";
import { TemplateInterpreter } from "../../../src/interpreter";
import { Scope, LocalScope } from "../../../src/scope";
import { TemplateParser } from "../../../src/template-parser";
import { Transpiler } from "../../../src/transpiler";
import { effect, signal } from "../../../src/signal";

const cases = new Map();
function add(name, run, check) {
  cases.set(name, { run, check });
}

const row = { id: 7, name: signal("Ada"), active: true, price: 20 };
const parent = new Scope(null, {
  taxRate: 0.2, format: x => x.toFixed(2), count: signal(7),
  form: { errors: { name: "Required" } }, toast: { type: "ok" },
  planLabel: () => "Basic", icon: type => type === "ok" ? "check" : "error",
});
const local = new LocalScope(parent, { row });
const visitor = new TemplateInterpreter();
visitor.scope = local;
const scanner = new Scanner(), parser = new ExpressionParser();
for (const [name, source, expected] of [
  ["member", "row.name", "Ada"],
  ["conditional", "row.active ? row.name : 'unknown'", "Ada"],
  ["mixed", "/* tax */\nrow.active && row.price >= 10 ? format(row.price * (1 + taxRate)) : 'n/a'", "24.00"],
]) {
  const tokens = scanner.scan(source);
  const [tree] = parser.parse(tokens, source);
  const valid = trees => trees.length === 1 && visitor.evaluate(trees[0]) === expected;
  add("scanner/" + name, () => scanner.scan(source),
    result => result.at(-1).name === "Eof" && valid(parser.parse(result, source)));
  add("parser/" + name, () => parser.parse(tokens, source), valid);
  add("visitor/" + name, () => visitor.evaluate(tree), result => result === expected);
  if (name === "conditional") {
    add("expression/fresh", () => new TemplateInterpreter().execute(source, local), result => result === expected);
    add("expression/cached", () => visitor.execute(source, local), result => result === expected);
  }
}

// Additional pre-parsed reads and calls from the demo templates.
for (const [name, source, expected] of [
  ["variable", "count", 7],
  ["nested", "form.errors.name", "Required"],
  ["call", "planLabel()", "Basic"],
  ["argument", "icon(toast.type)", "check"],
  ["method", "row.name.peek()", "Ada"],
]) {
  const [tree] = parser.parse(scanner.scan(source), source);
  add("visitor/" + name, () => visitor.evaluate(tree), result => result === expected);
}

// Reuse template nodes as a list renderer would. The fresh case includes
// the first visit to a new node with already-known expression syntax.
for (const [name, value, expected] of [
  ["single", "{{row.name}}", "Ada"],
  ["label", "Hello {{row.name}}!", "Hello Ada!"],
  ["multiple", "Page {{row.id}} of {{count}}", "Page 7 of 7"],
  ["adjacent", "{{row.name}}{{row.id}}", "Ada7"],
  ["literal", "{{`Hello ${row.name}!`}}", "Hello Ada!"],
]) {
  const node = { value };
  add("text/" + name, () => visitor.render(node), result => result === expected);
  if (name === "multiple") add("text/fresh", () => visitor.render({ value }), result => result === expected);
}

// Cycle through more strings than the syntax cache can hold. Expressions
// stay the same while the surrounding text changes on every visit.
const labels = Array.from({ length: 1024 }, (_, i) => ({ value: i + ": {{row.name}} ({{row.id}})" }));
let label = 0;
add("text/rotating", () => visitor.render(labels[label++ % labels.length]),
  value => value === (label - 1) % labels.length + ": Ada (7)");

add("expression/key", () => visitor.execute("row.id", local), value => value === 7);
add("expression/reference", () => visitor.execute("row.name", local, "reference"), value => value === row.name);
add("expression/statements", () => visitor.execute("row.id; row.name", local), value => value === "Ada");

const deep = new LocalScope(new LocalScope(local));
add("scope/local", () => local.get("row"), value => value === row);
add("scope/parent", () => local.get("taxRate"), value => value === 0.2);
add("scope/deep", () => deep.get("taxRate"), value => value === 0.2);

const html = new TemplateParser();
const cell = '<li class="employee">{{row.name}}</li>';
const list = '<ul>\n  <li @each="row of rows" @key="row.id">\n' +
  '    <b>{{row.name}}</b><button @on:click="select(row.id)">Select</button>\n  </li>\n</ul>';
add("template/cell", () => html.parse(cell), nodes => nodes[0].children[0].value === "{{row.name}}");
add("template/list", () => html.parse(list),
  nodes => nodes[0].children[0].children[1].attributes[0].value === "select(row.id)");
const renderer = new Transpiler({ mode: "production" });
const nodes = html.parse(cell);
function validCell(root) {
  return root.firstChild?.className === "employee" && root.textContent === "Ada";
}
add("transpiler/cell", () => renderer.transpile(nodes, { row: { name: signal("Ada") } }, document.createElement("ul")), validCell);
add("dom/cell", () => {
  const root = document.createElement("ul"), li = document.createElement("li");
  li.setAttribute("class", "employee");
  root.appendChild(li);
  li.appendChild(document.createTextNode("Ada"));
  return root;
}, validCell);

add("reactivity/subscribe", () => {
  const n = signal(1);
  let seen;
  const stop = effect(() => { seen = n.value; });
  stop();
  return seen;
}, value => value === 1);
const counter = signal(0);
let seen;
effect(() => { seen = counter.value; });
add("reactivity/update", () => { counter.value++; return seen; }, value => value === counter.value);

export const names = [...cases.keys()];

// Keep each result observable. Tear down live subscriptions outside the timer.
let sink;
export function measure(name, count) {
  const { run, check } = cases.get(name);
  const roots = name === "transpiler/cell" ? new Array(count) : null;
  const start = performance.now();
  if (roots) {
    for (let i = 0; i < count; i++) roots[i] = run();
    sink = roots[count - 1];
  } else {
    for (let i = 0; i < count; i++) sink = run();
  }
  const elapsed = performance.now() - start;
  if (!check(sink)) throw Error("Incorrect result for " + name);
  if (roots) for (const root of roots) renderer.destroy(root);
  return elapsed;
}

// Instrument one fresh list after all timing runs. This page closes immediately afterwards.
export function callCounts() {
  const counts = {}, report = {};
  for (const [Type, method, key] of [
    [Scanner, "scan", "scan"], [ExpressionParser, "parse", "parse"],
    [ExpressionParser, "foreach", "each"], [TemplateInterpreter, "evaluate", "evaluate"],
    [Transpiler, "visitTextKNode", "visitTextKNode"],
  ]) {
    const original = Type.prototype[method];
    Type.prototype[method] = function (...args) {
      counts[key] = (counts[key] ?? 0) + 1;
      return original.apply(this, args);
    };
  }
  for (const size of [1, 1000]) {
    const rows = Array.from({ length: size }, (_, id) => ({ id, name: signal("Ada") }));
    const app = new Transpiler({ mode: "production" });
    const root = document.createElement("div");
    app.transpile(html.parse(list), { rows }, root);
    if (root.querySelectorAll("li").length !== size) throw Error("Missing list rows");
    report[size + (size === 1 ? " row" : " rows")] = { ...counts };
    app.destroy(root);
    for (const key in counts) counts[key] = 0;
  }
  return report;
}
