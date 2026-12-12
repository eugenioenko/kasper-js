import { starters } from "../../packages/create-kasper-app/starters.js";
import { failures, reproduction } from "./errors.js";
import { EditorView, basicSetup } from "codemirror";
import { EditorState } from "@codemirror/state";
import { html } from "@codemirror/lang-html";
import { javascript } from "@codemirror/lang-javascript";
import { oneDark } from "@codemirror/theme-one-dark";
import { setDiagnostics } from "@codemirror/lint";
import {
  createIcons,
  Activity,
  ArrowUpRight,
  Blocks,
  ChevronDown,
  Download,
  Folder,
  Link,
  Maximize,
  Monitor,
  Play,
  Plus,
  RotateCcw,
  Smartphone,
  Tablet,
  Terminal,
  Trash2,
  X,
} from "lucide";
import {
  gallery,
  demo,
  cookbook,
  lessons,
  encode,
  decode,
  download,
  validate,
  validName,
} from "./projects.js";

createIcons({
  icons: {
    Activity,
    ArrowUpRight,
    Blocks,
    ChevronDown,
    Download,
    Folder,
    Link,
    Maximize,
    Monitor,
    Play,
    Plus,
    RotateCcw,
    Smartphone,
    Tablet,
    Terminal,
    Trash2,
    X,
  },
});
const $ = (id) => document.getElementById(id);
function element(tag, text, parent) {
  const el = document.createElement(tag);
  el.textContent = text;
  parent.append(el);
  return el;
}
function modal(title) {
  $("heading").textContent = title;
  $("choices").replaceChildren();
  $("modal").showModal();
}
function choice(title, subtitle, action) {
  const el = element("button", title, $("choices"));
  if (subtitle) element("small", subtitle, el);
  el.onclick = action;
}
const status = (text) => {
  $("status").textContent = text;
};
const storageKey = "kasper:lab:1";
let saved = {};
try {
  saved = JSON.parse(localStorage.getItem(storageKey)) ?? {};
} catch {}
let recent = saved.recent ?? [],
  files,
  title,
  active,
  editor,
  timer,
  version = 0,
  frame,
  previous,
  pending,
  issues = [];
let trusted = true,
  width = saved.width ?? "100%";
$("hot").checked = saved.hot ?? true;
$("flash").checked =
  saved.flash ?? !matchMedia("(prefers-reduced-motion: reduce)").matches;
const states = new Map();
function save() {
  if (!trusted) return;
  recent = [{ title, files }, ...recent.filter((p) => p.title !== title)].slice(
    0,
    8,
  );
  try {
    localStorage.setItem(
      storageKey,
      JSON.stringify({
        recent,
        width,
        hot: $("hot").checked,
        flash: $("flash").checked,
      }),
    );
    $("save").textContent = "Saved locally";
  } catch {
    $("save").textContent = "Storage unavailable";
  }
}
function highlight() {
  const marks = issues
    .filter((d) => d.file === active && d.line)
    .map((d) => {
      const row = editor.state.doc.line(
        Math.min(editor.state.doc.lines, Math.max(1, d.line)),
      );
      return {
        from: Math.min(row.to, row.from + (d.column ?? 1) - 1),
        to: row.to,
        severity: "error",
        message: d.message,
      };
    });
  editor.dispatch(setDiagnostics(editor.state, marks));
}
function open(file) {
  if (active) states.set(active, editor.state);
  active = file;
  const state =
    states.get(file) ??
    EditorState.create({
      doc: files[file],
      extensions: [
        basicSetup,
        oneDark,
        EditorView.lineWrapping,
        file.endsWith(".kasper") ? html() : javascript({ typescript: true }),
        EditorView.updateListener.of((update) => {
          if (update.docChanged) {
            files[file] = update.state.doc.toString();
            save();
            clearTimeout(timer);
            if (trusted) timer = setTimeout(() => run(false), 420);
          }
        }),
      ],
    });
  if (editor) editor.setState(state);
  else editor = new EditorView({ parent: $("editor"), state });
  $("tabs").replaceChildren();
  for (const path of Object.keys(files)) {
    const tab = element("button", path, $("tabs"));
    tab.onclick = () => open(path);
    if (path === file) {
      tab.className = "active";
      tab.scrollIntoView({ block: "nearest", inline: "nearest" });
    }
  }
  $("remove").disabled = file === "main.ts";
  highlight();
}
function display(list) {
  issues = list;
  $("errors").replaceChildren();
  $("errors").hidden = !list.length;
  for (const d of list) {
    const label = [d.file, d.line, d.column].filter(Boolean).join(":");
    const el = element(
      "button",
      [label, d.code, d.message, d.hint].filter(Boolean).join(" "),
      $("errors"),
    );
    el.onclick = () => {
      if (Object.hasOwn(files, d.file)) open(d.file);
      if (d.line && d.line <= editor.state.doc.lines) {
        editor.dispatch({
          selection: { anchor: editor.state.doc.line(d.line).from },
          scrollIntoView: true,
        });
        editor.focus();
      }
    };
  }
  highlight();
  if (list.length) status("Check your code");
}
const runtime = fetch("/generated/frame.js").then((r) => r.text());
const compiler = import("./compiler.js");
function resetFrame(script) {
  frame = document.createElement("iframe");
  frame.title = "Live preview";
  frame.setAttribute("sandbox", "allow-scripts allow-forms");
  frame.style.width = width;
  frame.srcdoc = `<!doctype html><meta charset="utf-8"><meta http-equiv="Content-Security-Policy" content="default-src 'none'; script-src 'unsafe-inline' 'unsafe-eval'; style-src 'unsafe-inline'; img-src data: blob:; form-action 'none'; base-uri 'none'">
<style>body{margin:0;display:grid;place-items:center;min-height:100vh;font:16px system-ui;background:#f6f4f8;color:#241e30}#app{padding:24px;max-width:100%;box-sizing:border-box}button,input{font:inherit;padding:10px 15px;border-radius:10px;border:1px solid #ded8e3}button{background:#ac245c;color:white;border:0;cursor:pointer;margin:3px;font-weight:550}button:hover{filter:brightness(1.1)}</style>
<body><div id="app"></div><script>${script.replace(/<\/script/gi, "<\\/script")}<\/script>`;
  $("stage").replaceChildren(frame);
  $("logs").replaceChildren();
  $("signals").replaceChildren();
}
let started, lesson;
function send() {
  frame.contentWindow.postMessage(
    { ...pending, flashes: $("flash").checked },
    "*",
  );
}
async function run(reset) {
  clearTimeout(timer);
  if (!trusted && !reset) return;
  trusted = true;
  save();
  const id = ++version;
  status("Compiling…");
  try {
    const [{ compile }, script] = await Promise.all([compiler, runtime]);
    if (id !== version) return;
    started = performance.now();
    const { diagnostics, modules, warnings } = compile(validate(files));
    display([...diagnostics, ...warnings]);
    if (!diagnostics.length && warnings.length)
      status("Live · " + warnings.length + " warnings");
    if (diagnostics.length) return;
    const full =
      reset ||
      !$("hot").checked ||
      !previous ||
      Object.keys(previous).join() !== Object.keys(files).join() ||
      Object.keys(files).some(
        (key) => files[key] !== previous[key] && !/\.(kasper|css)$/.test(key),
      );
    pending = { modules, version: id, lesson };
    previous = { ...files };
    if (full) resetFrame(script);
    else send();
  } catch (e) {
    display([{ message: e.message }]);
  }
}
window.addEventListener("message", (e) => {
  if (!frame || e.source !== frame.contentWindow || !e.data) return;
  const { type, data } = e.data;
  if (type === "solved" && lesson && data === version) {
    const next = $("lesson").querySelector("a");
    $("lesson").querySelector("b").textContent = "Passed!";
    next.hidden = false;
    next.textContent = lesson === lessons.length ? "Cookbook →" : "Next →";
    next.href =
      lesson === lessons.length
        ? "/guides/cookbook/"
        : "?lesson=" + (lesson + 1);
    try {
      localStorage.setItem("kasper.lesson." + lesson, "done");
    } catch {}
  }
  if (type === "ready") send();
  if (type === "ok" && data === version && !issues.length)
    status("Live · " + Math.round(performance.now() - started) + " ms");
  if (type === "issue" && typeof data?.message === "string") {
    previous = null;
    display([data]);
  }
  if (type === "log") {
    const box = $("logs");
    element("p", data.level + " › " + data.text, box);
    if (box.children.length > 100) box.firstChild.remove();
    box.scrollTop = box.scrollHeight;
  }
  if (type === "state" && Array.isArray(data?.rows)) {
    $("count").textContent = data.mutations + " DOM changes";
    const box = $("signals");
    box.replaceChildren();
    if (!data.rows.length)
      element("p", "No signals on mounted components.", box);
    for (const row of data.rows.slice(0, 100)) {
      const line = element("div", "", box);
      element("span", row.name, line);
      element("strong", row.value, line);
      element(
        "small",
        (row.computed ? "computed" : "signal") +
          " · " +
          row.listeners +
          " listeners",
        line,
      );
    }
  }
});
function project(data, shared = false) {
  clearTimeout(timer);
  lesson = lessons.indexOf(data) + 1;
  $("lesson").hidden = !lesson;
  $("lesson").querySelector("span").textContent = lesson
    ? lesson + "/5 · " + data.description
    : "";
  $("lesson").querySelector("b").textContent = "";
  $("lesson").querySelector("a").hidden = true;
  title = data.title;
  files = structuredClone(validate(data.files));
  document.title = title + " · Kasper Playground";
  active = null;
  states.clear();
  issues = [];
  open(Object.keys(files)[0]);
  trusted = !shared;
  $("modal").close();
  if (shared) {
    status("Shared code · Review before Run");
    $("save").textContent = "Read first";
    return;
  }
  save();
  run(true);
}
$("examples").onclick = () => {
  modal("Choose an example");
  choice("Starter gallery", "Six complete apps with editable source", () =>
    location.assign("/guides/starters/"),
  );
  choice("Showcase", "Run the cart, file explorer, dashboard and more", () =>
    location.assign("/guides/showcase/"),
  );
  for (const [key, data] of Object.entries(gallery))
    choice(data.title, data.level + " · " + data.description, () => {
      history.replaceState(null, "", "?example=" + key);
      project(data);
    });
};
$("projects").onclick = () => {
  modal("Recent projects");
  const input = element("input", "", $("choices"));
  input.placeholder = "Name your copy";
  choice("Save a copy", null, () => {
    if (input.value.trim()) project({ title: input.value.trim(), files });
  });
  for (const item of recent)
    choice(item.title, Object.keys(item.files).join(" · "), () => {
      history.replaceState(null, "", location.pathname);
      project(item);
    });
};
$("add").onclick = () => {
  modal("New file");
  const input = element("input", "", $("choices"));
  input.placeholder = "Card.kasper";
  input.focus();
  const hint = element(
    "small",
    "Use .kasper, .ts, .js or .css. Import it from another file.",
    $("choices"),
  );
  function add() {
    const name = input.value.trim();
    if (
      !validName(name) ||
      Object.hasOwn(files, name) ||
      Object.keys(files).length >= 40
    ) {
      hint.textContent =
        "Choose a unique file name starting with a letter (40 files maximum).";
      return;
    }
    files[name] = name.endsWith(".kasper")
      ? '<template>\n  <div>Hello</div>\n</template>\n<script>\nimport {Component} from "kasper-js";\nexport class ' +
        name.split(".")[0].replaceAll("-", "_") +
        " extends Component {}\n</script>"
      : "";
    $("modal").close();
    open(name);
    save();
  }
  choice("Create", null, add);
  input.onkeydown = (e) => {
    if (e.key === "Enter") add();
  };
};
$("remove").onclick = () => {
  if (active === "main.ts" || !confirm("Delete " + active + "?")) return;
  delete files[active];
  states.delete(active);
  active = null;
  open(Object.keys(files)[0]);
  save();
  run(false);
};
$("share").onclick = async () => {
  try {
    const url = location.origin + location.pathname + "#p=" + encode(files);
    modal("Share a snapshot");
    const input = element("input", "", $("choices"));
    input.value = url;
    input.readOnly = true;
    input.select();
    const hint = element(
      "small",
      "The link contains your source. Remove secrets before sharing.",
      $("choices"),
    );
    choice("Copy link", null, async () => {
      try {
        await navigator.clipboard.writeText(url);
        hint.textContent = "Copied";
      } catch {
        input.select();
        hint.textContent = "Select and copy the link above.";
      }
    });
  } catch (e) {
    status(e.message);
  }
};
$("zip").onclick = () => download(files).catch((e) => status(e.message));
$("reset").onclick = $("run").onclick = () => run(true);
$("hot").onchange = save;
$("flash").onchange = () => {
  save();
  frame?.contentWindow.postMessage({ flashes: $("flash").checked }, "*");
};
$("expand").onclick = () => document.body.classList.toggle("wide");
const devices = [...document.querySelectorAll("[data-width]")];
function size(value) {
  width = value;
  if (frame) frame.style.width = value;
  for (const btn of devices)
    btn.classList.toggle("active", btn.dataset.width === value);
}
devices.forEach(
  (b) =>
    (b.onclick = () => {
      size(b.dataset.width);
      save();
    }),
);
size(width);
$("fold").onclick = () => {
  $("panel").hidden = !$("panel").hidden;
};
for (const id of ["console", "inspect"])
  $(id).onclick = () => {
    $("panel").hidden = false;
    $("signals").hidden = id === "console";
    $("logs").hidden = id === "inspect";
    $("console").classList.toggle("active", id === "console");
    $("inspect").classList.toggle("active", id === "inspect");
  };
const params = new URLSearchParams(location.search);
const example = params.get("example");
const starter = params.get("starter");
const recipe = params.get("recipe");
const guide = params.get("guide");
const failure = params.get("error");
const step = lessons[Number(params.get("lesson")) - 1];
try {
  if (location.hash.startsWith("#p="))
    project(
      { title: "Shared project", files: decode(location.hash.slice(3)) },
      true,
    );
  else if (Object.hasOwn(failures, failure))
    project(reproduction(failure, params.get("fixed") === "1", demo));
  else if (Object.hasOwn(starters, starter)) project(starters[starter]);
  else if (step) project(step);
  else if (Object.hasOwn(__snippets__, guide)) project(__snippets__[guide]);
  else if (__showcase__.includes(guide)) {
    const response = await fetch(`/generated/${guide}.json`);
    if (!response.ok) throw Error("Could not load demo");
    project(await response.json());
  } else if (Object.hasOwn(cookbook, recipe)) project(cookbook[recipe]);
  else
    project(
      Object.hasOwn(gallery, example)
        ? gallery[example]
        : (recent[0] ?? gallery.counter),
    );
} catch (e) {
  project(gallery.counter);
  status("Could not load project");
}
