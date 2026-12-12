import { strToU8, strFromU8, zipSync, zlibSync, unzlibSync } from "fflate";

export const main = `import { App } from 'kasper-js';
import { Demo } from './App.kasper';

App({
  root: '#app',
  registry: { 'kasper-app': { component: Demo } }
});`;

export function demo(
  title,
  level,
  description,
  template,
  script,
  style = "",
  extra = {},
) {
  return {
    title,
    level,
    description,
    files: {
      "App.kasper": `<template>
  ${template}
</template>

<script>
import { Component${script.includes("signal") ? ", signal" : ""} } from 'kasper-js';

export class Demo extends Component {
  ${script}
}
</script>${style ? "\n\n<style>\n" + style + "\n</style>" : ""}`,
      "main.ts": main,
      ...extra,
    },
  };
}

export const gallery = {
  binding: demo(
    "Profile form",
    "Basics",
    "Bind form fields to writable signals.",
    `<section><label>Name <input @bind="name" /></label>
    <label><input type="checkbox" @bind="subscribed" /> Subscribe</label>
    <p>Hello {{name.value}}</p>
    <p @if="subscribed.value">Newsletter enabled</p></section>`,
    `name = signal("Sam");
  subscribed = signal(false);`,
  ),
  request: demo(
    "Async resources",
    "Patterns",
    "The first attempt fails. Retry or cancel it.",
    `<section><h2>Today's menu</h2>
    <button @if="menu.loading" @on:click="menu.cancel()">Cancel</button>
    <p @if="menu.error">Offline. Try again.</p>
    <p>{{menu.value}}</p>
    <button @on:click="menu.retry()">Retry</button></section>`,
    `attempt = 0;
  menu = this.resource(async () => {
    const current = ++this.attempt;
    await new Promise(resolve => setTimeout(resolve, 900));
    if (current === 1) throw Error('offline');
    return 'Carrot soup';
  });`,
  ),
  counter: demo(
    "Signal counter",
    "Basics",
    "Trace a signal and its computed value.",
    `<article>
    <small>COFFEE CLUB</small>
    <h1>{{cups.value}} cups</h1>
    <p>Total · ${"$"}{{total.value}}</p>
    <button @on:click="add()">Add a cup</button>
    <button class="clear" @on:click="cups.value = 0">Reset</button>
  </article>`,
    `cups = signal(2);
  total = this.computed(() => this.cups.value * 4);

  add() {
    this.cups.value++;
  }`,
    `article { padding: 32px; background: #fff; border-radius: 20px;
  box-shadow: 0 8px 38px #3d2b5312; border: 1px solid #e4dfe8 }
small { color: #a23c64; letter-spacing: 2px; font-weight: bold }
h1 { font-size: 48px; letter-spacing: -2px; margin: 16px 0 0 }
p { color: #665d70; margin: 4px 0 24px }
.clear { background: #f3eef5; color: #55445e }`,
  ),
  list: demo(
    "Reading list",
    "Basics",
    "Use a keyed loop, forms and conditions.",
    `<section>
    <h1>Reading list</h1>
    <form @on:submit.prevent="add()">
      <input aria-label="Book" @value="book.value"
        @on:input="book.value = $event.target.value" />
      <button>Add</button>
    </form>
    <p @if="!books.value.length">All caught up</p>
    <p @each="title of books.value" @key="title">
      {{title}} <button @on:click="remove(title)">Done</button>
    </p>
  </section>`,
    `book = signal('');
  books = signal(['The Odyssey', 'Jane Eyre']);

  add() {
    const text = this.book.value.trim();
    if (text) this.books.value = [...new Set([...this.books.value, text])];
    this.book.value = '';
  }
  remove(title: string) {
    this.books.value = this.books.value.filter(book => book !== title);
  }`,
  ),
  theme: demo(
    "Theme switch",
    "Basics",
    "Bind styles and respond to a click.",
    `<div @class="dark.value ? 'night' : 'day'">
    <h1>{{dark.value ? 'Good night' : 'Good day'}}</h1>
    <button @on:click="dark.value = !dark.value">Switch theme</button>
  </div>`,
    "dark = signal(false);",
    "div { padding: 2rem; border-radius: 18px }\n.night { background:#202334; color:white }\n.day { background:#fff1be }",
  ),
  child: demo(
    "Reusable components",
    "Intermediate",
    "Edit a child without resetting its siblings.",
    "<div>\n    <h1>Scoreboard</h1>\n    <team-score @:team=\"'Red'\" />\n    <team-score @:team=\"'Blue'\" />\n  </div>",
    "",
    "",
    {
      "Team.kasper": `<template>
  <p>{{args.team}} · {{score.value}}
    <button @on:click="score.value++">Score</button>
  </p>
</template>
<script>
import { Component, signal } from 'kasper-js';
export class Team extends Component { score = signal(0); }
</script>`,
      "main.ts":
        "import { Team } from './Team.kasper';\n" +
        main.replace(
          "registry: {",
          "registry: { 'team-score': { component: Team },",
        ),
    },
  ),
  store: demo(
    "Shared store",
    "Intermediate",
    "Import signals from a TypeScript module.",
    '<button @on:click="vote()">Votes · {{votes.value}}</button>',
    "",
    "",
    {
      "App.kasper": `<template>
  <button @on:click="vote()">Votes · {{votes.value}}</button>
</template>
<script>
import { Component } from 'kasper-js';
import { votes, vote } from './store';
export class Demo extends Component {}
</script>`,
      "store.ts":
        "import { signal } from 'kasper-js';\nexport const votes = signal(0);\nexport function vote() { votes.value++; }",
    },
  ),
  clock: demo(
    "Lifecycle clock",
    "Advanced",
    "Manage a timer and clean up on removal.",
    "<h1>{{time.value}}</h1>",
    `time = signal(new Date().toLocaleTimeString());
  timer?: number;
  onMount() {
    this.timer = window.setInterval(() => {
      this.time.value = new Date().toLocaleTimeString();
    }, 1000);
  }
  onDestroy() { clearInterval(this.timer); }`,
  ),
};

export const validName = (name) =>
  /^[A-Za-z][\w-]{0,63}\.(kasper|ts|js|css)$/.test(name);
export function validate(files) {
  if (
    !files ||
    !Object.hasOwn(files, "main.ts") ||
    Object.keys(files).length > 40 ||
    Object.entries(files).some(
      ([key, value]) => !validName(key) || typeof value !== "string",
    ) ||
    strToU8(JSON.stringify(files)).length > 250000
  )
    throw Error("Use up to 40 files and 250 KB of source, including main.ts.");
  return files;
}
export function encode(files) {
  const bytes = zlibSync(strToU8(JSON.stringify(validate(files))));
  let s = "";
  for (const byte of bytes) s += String.fromCharCode(byte);
  return btoa(s).replaceAll("+", "-").replaceAll("/", "_");
}
export function decode(s) {
  if (s.length > 350000) throw Error("Link too large");
  const bytes = Uint8Array.from(
    atob(s.replaceAll("-", "+").replaceAll("_", "/")),
    (c) => c.charCodeAt(0),
  );
  return validate(
    JSON.parse(strFromU8(unzlibSync(bytes, { out: new Uint8Array(250001) }))),
  );
}

export async function download(files) {
  const zip = {};
  for (const [path, source] of Object.entries(validate(files)))
    zip["src/" + path] = strToU8(source);
  for (const name of ["core", "plugin"]) {
    const res = await fetch("/generated/" + name + ".tgz");
    if (!res.ok) throw Error("Unable to load " + name);
    zip[name + ".tgz"] = new Uint8Array(await res.arrayBuffer());
  }
  zip["package.json"] = strToU8(
    JSON.stringify(
      {
        name: "kasper-playground",
        private: true,
        type: "module",
        scripts: { dev: "vite", build: "vite build", check: "kasper-check" },
        dependencies: { "kasper-js": "file:core.tgz" },
        devDependencies: {
          "vite-plugin-kasper": "file:plugin.tgz",
          vite: "^6.0.0",
          typescript: "^5.9.3",
        },
      },
      null,
      2,
    ),
  );
  zip["index.html"] = strToU8(
    '<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Kasper app</title><div id="app"></div><script type="module" src="/src/main.ts"></script>',
  );
  zip["vite.config.ts"] = strToU8(
    "import kasper from 'vite-plugin-kasper';\nexport default {plugins: [kasper()]};",
  );
  zip["README.md"] = strToU8(
    "Run npm install and npm run dev to start. The included local packages match the playground.",
  );
  const href = URL.createObjectURL(
    new Blob([zipSync(zip)], { type: "application/zip" }),
  );
  const a = document.createElement("a");
  a.href = href;
  a.download = "kasper-project.zip";
  a.click();
  setTimeout(() => URL.revokeObjectURL(href), 5000);
}

import { recipes } from "./recipes.js";
export const cookbook = Object.fromEntries(
  Object.entries(recipes).flatMap(([level, entries]) =>
    entries.map(([id, title, description, template, script, style]) => [
      id,
      demo(title, level, description, template, script, style),
    ]),
  ),
);

export const lessons = [
  demo(
    "Read a signal",
    "1",
    "Replace the dash with {{score.value}} so the output displays 7.",
    "<output>–</output>",
    "score = signal(7);",
  ),
  demo(
    "Handle an event",
    "2",
    'Add @on:click="score.value++" to the button. Click it twice in the preview.',
    "<button>{{score.value}}</button>",
    "score = signal(0);",
  ),
  demo(
    "Derive a total",
    "3",
    "Change the computed expression to multiply quantity by 4. Then click Add once.",
    '<button @on:click="qty.value++">Add</button><output>{{total.value}}</output>',
    "qty = signal(2);\n  total = this.computed(() => this.qty.value);",
  ),
  demo(
    "Bind an input",
    "4",
    'Add @bind="name" to the input, then type Ada.',
    "<label>Name <input /></label><output>{{name.value}}</output>",
    "name = signal('');",
  ),
  demo(
    "Render a list",
    "5",
    'Put @each="fruit of fruits.value" on the li and replace the dash with {{fruit}}.',
    "<ul><li>–</li></ul>",
    "fruits = signal(['Pear', 'Fig', 'Plum']);",
  ),
];
