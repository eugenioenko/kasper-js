#!/usr/bin/env node
import { readFileSync, readdirSync, statSync } from "node:fs";
import { join } from "node:path";
import { inspect, formatDiagnostic } from "./dist/inspect.js";

const args = process.argv.slice(2);
const paths = args.filter(arg => arg !== "--json");
const diagnostics = [];

function check(path) {
  try {
    if (statSync(path).isDirectory()) {
      for (const entry of readdirSync(path, { withFileTypes: true })) {
        if (entry.isSymbolicLink() || entry.name.startsWith(".") || ["node_modules", "dist"].includes(entry.name)) continue;
        if (entry.isDirectory() || entry.name.endsWith(".kasper")) check(join(path, entry.name));
      }
    } else {
      diagnostics.push(...inspect(readFileSync(path, "utf8"), path, true).diagnostics);
    }
  } catch (error) {
    diagnostics.push({ file: path, code: "SFC005", message: error.message, line: 1, column: 1, excerpt: "", hint: "Check this file path and read permissions." });
  }
}

for (const path of paths.length ? paths : ["src"]) check(path);
if (args.includes("--json")) console.log(JSON.stringify(diagnostics));
else for (const d of diagnostics) console.error(formatDiagnostic(d));
if (diagnostics.length) process.exitCode = 1;
