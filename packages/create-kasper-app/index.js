#!/usr/bin/env node
import { existsSync, mkdirSync, readdirSync, copyFileSync, readFileSync, writeFileSync } from "fs";
import { basename, join, dirname, resolve } from "path";
import { fileURLToPath } from "url";

const __dirname = dirname(fileURLToPath(import.meta.url));

const projectName = process.argv[2] || "kasper-app";

if (existsSync(projectName)) {
  console.error(`Error: directory "${projectName}" already exists.`);
  process.exit(1);
}

const templateDir = join(__dirname, "template");
const targetDir = resolve(projectName);

function copyDir(src, dest) {
  mkdirSync(dest, { recursive: true });
  for (const entry of readdirSync(src, { withFileTypes: true })) {
    if (entry.name === "node_modules" || entry.name === "dist" || entry.isSymbolicLink()) continue;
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

// Replace project name placeholder and workspace deps in package.json
const pkgPath = join(targetDir, "package.json");
const pkg = JSON.parse(readFileSync(pkgPath, "utf-8"));
pkg.name = basename(targetDir).toLowerCase().replace(/[^a-z0-9-]+/g, "-");
pkg.dependencies["kasper-js"] = "latest";
pkg.devDependencies["vite-plugin-kasper"] = "latest";
writeFileSync(pkgPath, JSON.stringify(pkg, null, 2) + "\n");

console.log(`\nScaffolded project in ${projectName}/\n`);
console.log("  cd " + projectName);
console.log("  npm install");
console.log("  npm run dev\n");
