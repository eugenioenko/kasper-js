#!/usr/bin/env node
import { starters } from "./starters.js";
import {
  existsSync,
  mkdirSync,
  readdirSync,
  copyFileSync,
  readFileSync,
  writeFileSync,
} from "fs";
import { basename, join, dirname, resolve } from "path";
import { fileURLToPath } from "url";

const __dirname = dirname(fileURLToPath(import.meta.url));

const args = process.argv.slice(2);
const option = args.indexOf("--template");
const key = args[option + 1];
if (option >= 0 && !Object.hasOwn(starters, key)) {
  console.error("Choose --template " + Object.keys(starters).join(" | "));
  process.exit(1);
}
const starter = option >= 0 ? starters[key] : null;
if (starter) args.splice(option, 2);
const projectName = args[0] || "kasper-app";

if (existsSync(projectName)) {
  console.error(`Error: directory "${projectName}" already exists.`);
  process.exit(1);
}

const templateDir = join(__dirname, "template");
const targetDir = resolve(projectName);

function copyDir(src, dest) {
  mkdirSync(dest, { recursive: true });
  for (const entry of readdirSync(src, { withFileTypes: true })) {
    if (starter && src === templateDir && entry.name === "src") continue;
    if (
      entry.name === "node_modules" ||
      entry.name === "dist" ||
      entry.isSymbolicLink()
    )
      continue;
    const srcPath = join(src, entry.name);
    const destPath = join(dest, entry.name);
    if (entry.isDirectory()) {
      copyDir(srcPath, destPath);
    } else {
      copyFileSync(srcPath, destPath);
    }
  }
}

copyDir(templateDir, targetDir);
if (starter) {
  mkdirSync(join(targetDir, "src"), { recursive: true });
  for (const [name, source] of Object.entries(starter.files)) {
    writeFileSync(join(targetDir, "src", name), source);
  }
  const html = join(targetDir, "index.html");
  writeFileSync(
    html,
    readFileSync(html, "utf8")
      .replace("Kasper App", starter.title)
      .replace("<body>", '<body>\n  <div id="app"></div>'),
  );
}

// Replace project name placeholder and workspace deps in package.json
const pkgPath = join(targetDir, "package.json");
const pkg = JSON.parse(readFileSync(pkgPath, "utf-8"));
pkg.name = basename(targetDir)
  .toLowerCase()
  .replace(/[^a-z0-9-]+/g, "-");
pkg.dependencies["kasper-js"] = "latest";
pkg.devDependencies["vite-plugin-kasper"] = "latest";
writeFileSync(pkgPath, JSON.stringify(pkg, null, 2) + "\n");

console.log(`\nScaffolded project in ${projectName}/\n`);
console.log("  cd " + projectName);
console.log("  npm install");
console.log("  npm run dev\n");
