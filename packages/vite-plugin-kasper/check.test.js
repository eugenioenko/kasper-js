import test from "node:test";
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { inspect } from "./dist/inspect.js";

test("runtime imports omit comments and type-only bindings", () => {
  const result = inspect(`<script>
    // export class Ignore {} uses Default, renamed and Lib
    import type { Foo } from './types';
    import Default, { type Bar, value as renamed } from './helpers';
    import * as Lib from './lib';
    export class Real {}
  </script>`, "Test.kasper");
  assert.equal(result.className, "Real");
  assert.deepEqual(result.imports, ["Default", "renamed", "Lib"]);
  assert.deepEqual(result.warnings.map(w => w.line), [4, 4, 5]);
  assert.deepEqual(result.diagnostics, []);
});

test("reports the original expression and line, including CRLF", () => {
  const { diagnostics } = inspect('<template>\r\n  <li @each="row in rows">x</li>\r\n</template><script>export class List {}</script>', "List.kasper");
  assert.equal(diagnostics.length, 1);
  assert.equal(diagnostics[0].line, 2);
  assert.equal(diagnostics[0].column, 14);
  assert.match(diagnostics[0].hint, /item of/);
});

test("returns independent script, structural and expression errors as JSON", t => {
  const dir = mkdtempSync(join(tmpdir(), "kasper-check-"));
  t.after(() => rmSync(dir, { recursive: true, force: true }));
  const file = join(dir, "Broken.kasper");
  writeFileSync(file, '<template>\n<p @else>{{x + }}</p>\n</template>\n<script>export class Foo { value = ; }</script>');
  const result = spawnSync(process.execPath, [fileURLToPath(new URL("./check.js", import.meta.url)), "--json", dir], { encoding: "utf8" });
  assert.equal(result.status, 1);
  const issues = JSON.parse(result.stdout);
  assert.ok(issues.some(i => i.code.startsWith("TS") && i.line === 4));
  assert.ok(issues.some(i => i.code === "K003-7"));
  assert.ok(issues.some(i => i.code.startsWith("K004")));
  assert.ok(issues.every(i => i.file === file && i.hint && i.excerpt));
});

test("rejects incomplete blocks and preserves source lines", () => {
  const { diagnostics, script } = inspect("<template>\n<div>\n</template>\n<script>\nexport class A {}", "A.kasper");
  assert.ok(diagnostics.some(d => d.code === "SFC001" && d.line === 4));
  assert.ok(diagnostics.some(d => d.code.startsWith("K003")));
  assert.equal(script.split("\n")[4], "export class A {}");
});

test("records template offset and filename for development runtime diagnostics", () => {
  const { origin } = inspect("\n<template>\n  <div>Hello</div>\n</template>\n<script>export class MyApp {}</script>", "/app/src/MyApp.kasper");
  assert.deepEqual(origin, { file: "MyApp.kasper", offset: 2 });
});

test("keeps local names and template imports in scope, flags mistakes without errors", () => {
  const info = inspect(`<template>
    <p @each="item with i of items">{{i}} {{format(item)}} {{typo}}</p>
    <input @bind="name.value" />
  </template>
  <script>
    import { format, unused } from "./lib";
    export class Form { items = []; name = null; }
  </script>`, "Form.kasper");
  assert.deepEqual(info.diagnostics, []);
  assert.deepEqual(info.warnings.map(w => [w.code, w.line]), [["W001", 2],["W003",3],["W002",6]]);
});

test("scoping uses stable file identities and leaves regular styles alone", () => {
  const source = '<script>export class Box {}</script><style scoped>.card {color:red}</style>';
  const a = inspect(source,"a.kasper");
  assert.ok(a.scope);
  assert.match(a.style, /@scope .*card/s);
  assert.equal(a.scope,inspect(source.replace("red","blue"),"a.kasper").scope);
  assert.notEqual(a.scope,inspect(source,"b.kasper").scope);
  assert.equal(inspect(source.replace(" scoped",""),"a.kasper").style, ".card {color:red}");
});

test("checks nested interpolations without running their expressions", () => {
  const source = '<template><i>{{{a:{b:1}}.a.b}} {{`}}\n${missing?.name}`}}</i></template><script>export class Demo{}</script>';
  const { diagnostics, warnings } = inspect(source, "Demo.kasper");
  assert.deepEqual(diagnostics, []);
  assert.deepEqual(warnings.map(w => [w.message, w.line, w.column]), [["Unknown template name missing", 2, 3]]);
});

test("reads only top-level component sections", () => {
  const body = '<template title="</template>">{{"</template>"}}</template><!-- <style scoped> -->';
  const file = '<!-- <script>example</script> --><template>' + body + '</template>' +
    '<script>export class Demo { sample = "<template>old</template>" }</script><style>p {color:red}</style>';
  const info = inspect(file, "Demo.kasper", true);
  assert.deepEqual(info.diagnostics, []);
  assert.equal(info.template, body);
  assert.equal(info.style, "p {color:red}");
  assert.equal(info.exportOffset, file.indexOf("export"));
});

test("maps repeated values and decoded entities to the original template", () => {
  const line = '<p>&amp;</p>{{typo}}<i title="{{typo}}">{{typo}}</i><p @if="true &amp;&amp; typo"></p>';
  const source = '<template>\r\n' + line + '\r\n<button @on:click="\r\n  true &amp;&amp; +"></button>\r\n</template><script>export class Demo {}</script>';
  const { warnings, diagnostics } = inspect(source, "Demo.kasper");
  assert.deepEqual(warnings.map(w => [w.line, w.column]), Array.from(line.matchAll(/typo/g), m => [2, m.index + 1]));
  assert.deepEqual(diagnostics.map(d => [d.code, d.line, d.column]), [["K004-3", 4, 19]]);
});

test("distinguishes lexical bindings from property names and imported values", () => {
  const info = inspect(`<template>
    <i @let="a = 1; b = a">{{items.map(x => x.name)}} {{a ? typo : b}}</i>
    <i @if="a"/><b @else @let="v = b">{{v}}</b>{{v}}
    <i @each="row of row">{{row}}</i>
    <i @let="f = n => n ? f(n - 1) : 1; ok = false && (dep = 1)">{{dep}}</i>
  </template><script>import {x, dep} from "./lib"; export class Demo { items = [] }</script>`, "Demo.kasper");
  assert.deepEqual(info.diagnostics, []);
  assert.deepEqual(info.warnings.map(w => w.message), [
    "Unknown template name typo", "Unknown template name v", "Unknown template name row", "Unused import x",
  ]);
});

test("checks empty loops and ordinary name attributes while keeping slot names literal", () => {
  const { diagnostics } = inspect('<template><i @each=""/><slot @name="a +"/><input @name="x +"/></template>' +
    '<script>export class C{}</script>', "C.kasper");
  assert.deepEqual(diagnostics.map(d => d.code), ["K004-1", "K004-3"]);
});
