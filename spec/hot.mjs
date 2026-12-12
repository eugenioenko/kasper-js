import { mkdtempSync, rmSync, writeFileSync, readFileSync, readdirSync } from "node:fs";
import { resolve } from "node:path";
import { build, createServer } from "vite";
import { chromium } from "playwright";
import assert from "node:assert/strict";
import kasper from "../packages/vite-plugin-kasper/dist/index.js";

const root = mkdtempSync(resolve("spec", "hot-"));
const config = {
  root, configFile: false, logLevel: "silent", plugins: [kasper()],
  resolve: { alias: { "kasper-js": resolve("dist/kasper.js") } },
};
const write = (file, data) => writeFileSync(resolve(root, file), data);
const child = (text = "Add", step = 1, color = "red", initial = 0) =>
  `<template><button @on:click="add()">${text} {{format(count.value)}}</button><form><input name="scrollTop" @attr="{title: count.value}" />
<textarea>{{count.value}}</textarea>
<select name="scrollTo" multiple @bind="selected"><option>a</option><option>b</option><option>c</option></select></form></template>
<script>
import { Component, signal } from 'kasper-js';
import { format, choices } from './format.js';
export class Child extends Component {
  count = signal(${initial});
  selected = choices;
  add() { this.count.value += ${step}; }
  onDestroy() { window.disposals++; }
}
export const revision = 1
</script>
<style scoped>h1, button {color: ${color}}</style>`;
const parent = title => `<template><h1>${title}</h1><child-foo /></template><style scoped>button {background:rgb(1, 2, 3)}</style>
<script>import { Component } from 'kasper-js'; export class Parent extends Component {}</script>`;
write("index.html", '<main></main><script type="module" src="/main.js"></script>');
const helper = (prefix, values) => `import { signal } from "kasper-js";
export const format = n => "${prefix}" + n, choices = signal(${JSON.stringify(values)});`;
write("format.js", helper("", ["a", "c"]));
write("Child.kasper", child());
write("Parent.kasper", parent("Original"));
write("main.js", `
import { App } from 'kasper-js';
import { Child } from './Child.kasper';
import { Parent } from './Parent.kasper';
window.disposals = 0;
window.mount = root => App({root, registry:{'kasper-app':{component:Parent}, 'child-foo':{component:Child}}});
window.mount('main');`);
const server = await createServer({ ...config, server: { host: "127.0.0.1", port: 0 } });
const browser = await chromium.launch();
try {
  await server.listen();
  const page = await browser.newPage();
  page.setDefaultTimeout(8000);
  page.on("pageerror", e => console.error(e.message));
  await page.goto(server.resolvedUrls.local[0]);
  // Separate filesystem saves past the file watcher coalescing interval.
  const save = async (...args) => { await new Promise(r => setTimeout(r, 150)); write(...args); };
  const expectText = text => page.getByText(text, { exact: true }).waitFor().catch(async e=>{console.log(await page.locator("body").innerText());throw e});
  await page.locator("button").click();
  await page.locator("input").fill("preserved");
  await page.evaluate(() => { window.original = document.querySelector("h1"); });
  await save("Child.kasper", child("Increase"));
  await expectText("Increase 1");
  const selections = () => page.locator("select").evaluate(el => [...el.selectedOptions].map(o => o.value));
  assert.deepEqual(await selections(), ["a", "c"]);
  assert.equal(await page.locator("input").inputValue(), "preserved");
  await save("Child.kasper", child("More", 3, "green", 42));
  await expectText("More 1");
  await page.locator("button").click();
  await expectText("More 4");
  assert.equal(await page.locator("textarea").inputValue(), "4");
  assert.ok(await page.evaluate(() => window.original === document.querySelector("h1")));
  await save("Child.kasper", child().replace("add()", "count +"));
  await page.locator("vite-error-overlay").waitFor();
  assert.equal(await page.locator("button").textContent(), "More 4");
  await save("Child.kasper", child("Fixed"));
  await expectText("Fixed 4");
  await page.locator("vite-error-overlay").waitFor({state:"detached"});
  await save("Parent.kasper", parent("Edited"));
  await expectText("Edited");
  await expectText("Fixed 4");
  await save("Child.kasper", "\n\n" + child("Fixed", 1, "blue"));
  await page.waitForFunction(() => getComputedStyle(document.querySelector("button")).color === "rgb(0, 0, 255)");
  assert.notEqual(await page.locator("h1").evaluate(el => getComputedStyle(el).color), "rgb(0, 0, 255)");
  assert.notEqual(await page.locator("button").evaluate(el => getComputedStyle(el).backgroundColor), "rgb(1, 2, 3)");
  assert.equal(await page.evaluate(() => window.disposals), 4);
  assert.equal(await page.locator("child-foo").evaluate(el => el.$kasperInstance.constructor.$source.offset), 2);
  await page.evaluate(() => {
    window.second = window.mount(document.createElement("div")).ref;
    window.second.dataset.fail = "yes";
  });
  await save("Parent.kasper", parent("Broken").replace("<child-foo />", "").replace("extends Component {}",
    'extends Component { onMount(){ if (this.ref.dataset.fail) throw Error("bad edit") } }'));
  await page.waitForFunction(() => window.disposals > 4);
  // An earlier successful replacement and subsequent fresh mounts must agree.
  await expectText("Edited");
  await expectText("Fixed 4");
  assert.equal(await page.locator("input").inputValue(), "preserved");
  assert.equal(await page.evaluate(() => window.second.querySelector("h1").textContent), "Edited");
  assert.equal(await page.evaluate(() => window.mount(document.createElement("div")).ref.querySelector("h1").textContent), "Edited");
  await save("Parent.kasper", parent("Recovered"));
  await expectText("Recovered");
  await expectText("Fixed 4");
  await save("format.js", helper("#", ["b"]));
  await expectText("Fixed #4");
  assert.deepEqual(await selections(), ["b"]);
  process.env.NODE_ENV = "production";
  await build({ ...config, plugins: [kasper()] });
  await page.goto("about:blank");
  await page.setContent("<main></main>");
  for (const file of readdirSync(resolve(root, "dist/assets"))) {
    const bundle = readFileSync(resolve(root, "dist/assets", file), "utf8");
    assert.equal(bundle.match(/virtual:kasper-hot|dataset\.kasper|__register|\.hot\.accept|Child\.kasper/ )?.[0], undefined);
    if (file.endsWith(".js")) await page.addScriptTag({ type: "module", content: bundle });
  }
  await expectText("Fixed #0");
  console.log("Vite HMR, recovery, teardown and production isolation passed");
} finally {
  await browser.close();
  await server.close();
  rmSync(root, { recursive:true, force:true });
}
