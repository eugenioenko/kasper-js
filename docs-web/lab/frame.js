import * as K from "kasper-js";
import { register, prune } from "../../packages/vite-plugin-kasper/hot.js";

let modules = {},
  cache = new Map(),
  flashes = true,
  mutations = 0,
  previous = "";
const send = (type, data) => parent.postMessage({ type, data }, "*");
const fail = (error) =>
  send("issue", {
    ...error?.toJSON?.(),
    message: error?.message ?? String(error),
  });
window.onerror = (_message, _file, _line, _col, error) =>
  fail(error ?? _message);
window.onunhandledrejection = (e) => fail(e.reason);
const show = (value) => {
  try {
    return (JSON.stringify(value) ?? String(value)).slice(0, 200);
  } catch {
    return "[circular]";
  }
};
for (const level of ["log", "warn", "error"]) {
  const original = console[level];
  console[level] = (...args) => {
    send("log", {
      level,
      text: args
        .map((a) => (typeof a === "string" ? a : show(a)))
        .join(" ")
        .slice(0, 1000),
    });
    original(...args);
  };
}
let exercise;
function validateLesson() {
  if (!exercise?.lesson) return;
  const app = document.querySelector("kasper-app")?.$kasperInstance;
  if (!app) return;
  const text = (selector) =>
    document.querySelector(selector)?.textContent.trim();
  const checks = [
    () => text("output") === "7" && app.score?.value === 7,
    () => text("button") === "2" && app.score?.value === 2,
    () =>
      app.qty?.value === 3 &&
      app.total?.value === 12 &&
      text("output") === "12",
    () => app.name?.value === "Ada" && text("output") === "Ada",
    () =>
      [...document.querySelectorAll("li")]
        .map((el) => el.textContent.trim())
        .join(",") === "Pear,Fig,Plum",
  ];
  if (checks[exercise.lesson - 1]?.()) {
    send("solved", exercise.version);
    exercise = undefined;
  }
}
function observe() {
  validateLesson();
  const rows = [];
  for (const el of document.querySelectorAll("*")) {
    const instance = el.$kasperInstance;
    if (!instance) continue;
    for (const [key, value] of Object.entries(instance)) {
      if (!(value instanceof K.Signal)) continue;
      rows.push({
        name: instance.constructor.name + "." + key,
        value: show(value.peek()),
        computed: value.constructor !== K.Signal,
        listeners: (value.subscribers?.size ?? 0) + (value.watchers?.size ?? 0),
      });
    }
  }
  const state = JSON.stringify({ rows, mutations });
  if (previous !== state) {
    previous = state;
    send("state", { rows, mutations });
  }
}
new MutationObserver((records) => {
  mutations += records.length;
  if (flashes)
    for (const el of new Set(
      records.map((r) =>
        r.target.parentElement && r.target.nodeType === 3
          ? r.target.parentElement
          : r.target,
      ),
    )) {
      el.animate?.(
        [
          { outline: "2px solid #e73582" },
          { outline: "2px solid transparent" },
        ],
        500,
      );
    }
  observe();
}).observe(document.body, {
  subtree: true,
  childList: true,
  characterData: true,
  attributes: true,
});
setInterval(observe, 500);
const api = { ...K, App: (config) => K.App({ onError: fail, ...config }) };
function load(path) {
  if (path === "kasper-js") return api;
  const id = path.replace(/^\.\//, "");
  const file = [id, id + ".ts", id + ".js"].find((key) =>
    Object.hasOwn(modules, key),
  );
  if (!file)
    throw Error('Cannot find "' + path + '". Use a local file or kasper-js.');
  if (cache.has(file)) return cache.get(file);
  const mod = modules[file],
    exports = {};
  cache.set(file, exports);
  try {
    if (file.endsWith(".css")) {
      let style = document.getElementById("css-" + file);
      if (!style) {
        style = document.createElement("style");
        style.id = "css-" + file;
        document.head.append(style);
      }
      style.textContent = mod.style;
    } else {
      // Only this opaque-origin sandbox executes user code.
      new Function("exports", "require", mod.code + "\n//# sourceURL=" + file)(
        exports,
        load,
      );
      if (mod.name) {
        const C = exports[mod.name];
        C.template = mod.template;
        C.$scope = mod.scope;
        C.$source = mod.origin;
        exports[mod.name] = register(K, file, C, mod.code, mod.style);
      }
    }
    return exports;
  } catch (error) {
    cache.delete(file);
    throw error;
  }
}
window.addEventListener("message", (e) => {
  if (e.source !== parent) return;
  flashes = e.data.flashes;
  if (!e.data.modules) return;
  const next = e.data.modules;
  try {
    for (const id of Object.keys(modules))
      if (!(id in next)) {
        prune(id);
        cache.delete(id);
      }
    const changes = Object.keys(next).filter(
      (id) => JSON.stringify(modules[id]) !== JSON.stringify(next[id]),
    );
    modules = next;
    for (const id of changes) cache.delete(id);
    if (!cache.has("main.ts")) load("main.ts");
    else for (const id of changes) load(id);
    exercise = { lesson: e.data.lesson, version: e.data.version };
    observe();
    send("ok", e.data.version);
  } catch (error) {
    fail(error);
  }
});
send("ready");
