#!/usr/bin/env node
import { mkdirSync, readdirSync, readFileSync, unlinkSync, writeFileSync } from "node:fs";
import { blocks, paddedScript } from "./dist/blocks.js";
import { dirname, join, relative, resolve } from "node:path";

// TypeScript rootDirs overlays these scripts onto src. Keep the original line
// numbers so editor diagnostics point to the same lines in the component.
function* files(directory, suffix) {
  for (const item of readdirSync(directory, { withFileTypes: true })) {
    const path = join(directory, item.name);
    if (item.isDirectory() && item.name !== "node_modules") yield* files(path, suffix);
    if (item.isFile() && item.name.endsWith(suffix)) yield path;
  }
}

const src = resolve("src");
const cache = resolve("node_modules/.kasper");
mkdirSync(cache, { recursive: true });
const stale = new Set(files(cache, ".kasper.ts"));
for (const path of files(src, ".kasper")) {
  const source = readFileSync(path, "utf8");
  const { script } = blocks(source);
  if (!script.offset || script.unclosed) throw new Error(`${path} must contain a <script> block`);
  const code = paddedScript(source, script);
  const output = join(cache, relative(src, path) + ".ts");
  mkdirSync(dirname(output), { recursive: true });
  if (!stale.delete(output) || readFileSync(output, "utf8") !== code) writeFileSync(output, code);
}
for (const path of stale) unlinkSync(path);
