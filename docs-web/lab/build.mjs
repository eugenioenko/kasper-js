import { snippets, showcase } from "./snippets.mjs";
import { build } from "esbuild";
import { mkdirSync, copyFileSync, writeFileSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { resolve } from "node:path";

const outdir = "public/generated";
mkdirSync(outdir, { recursive: true });
// Keep demo projects out of the editor bundle. Only fetch the selected app.
for (const [name, project] of Object.entries(showcase)) {
  writeFileSync(`${outdir}/${name}.json`, JSON.stringify(project));
}
const options = {
  bundle: true,
  minify: true,
  platform: "browser",
  target: "es2022",
  define: {
    __snippets__: JSON.stringify(snippets),
    __showcase__: JSON.stringify(Object.keys(showcase)),
    "process.env.NODE_ENV": '"production"',
  },
  alias: { "kasper-js": resolve("../dist/kasper.min.js") },
};
await build({
  ...options,
  entryPoints: ["lab/editor.js", "lab/compiler.js"],
  format: "esm",
  splitting: true,
  outdir,
});
await build({
  ...options,
  entryPoints: ["lab/frame.js"],
  format: "iife",
  outfile: outdir + "/frame.js",
});
copyFileSync("../llms.txt", "public/llms.txt");
copyFileSync("../dist/kasper.min.js", outdir + "/kasper.min.js");
// Export projects against the same local builds used by the preview.
for (const [cwd, name] of [
  ["..", "core"],
  ["../packages/vite-plugin-kasper", "plugin"],
]) {
  const file = execFileSync(
    "npm",
    ["pack", "--silent", "--pack-destination", resolve(outdir)],
    { cwd, encoding: "utf8" },
  ).trim();
  const { renameSync } = await import("node:fs");
  renameSync(outdir + "/" + file, outdir + "/" + name + ".tgz");
}
