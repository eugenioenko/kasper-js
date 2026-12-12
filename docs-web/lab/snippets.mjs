import { readFileSync } from "node:fs";
import { main } from "./projects.js";

// Keep links tied to the actual printed sources. Fail the docs build if a linked block goes missing.
export const snippets = {};
for (const page of ["components", "signals", "styling", "pipes"]) {
  const guide = readFileSync(
    new URL("../src/content/docs/guides/" + page + ".md", import.meta.url),
    "utf8",
  );
  const source = guide.split("```html\n")[1].split("```")[0];
  const name = source.match(/export class (\w+)/)?.[1];
  if (!name || !source.includes("<template>"))
    throw Error("Missing runnable snippet in " + page);
  snippets[page] = {
    title: name,
    files: { "App.kasper": source, "main.ts": main.replaceAll("Demo", name) },
  };
}

const read = path => readFileSync(new URL("../../demos/src/" + path, import.meta.url), "utf8");
const theme = read("theme.css") + readFileSync(new URL("showcase.css", import.meta.url), "utf8");

export const showcase = {};

// The playground uses sibling files. Each demo keeps its original local
// imports, with the root component presented as App.kasper in the editor.
function project(path, components = {}, modules = []) {
  const name = path.split("/").pop();
  const folder = "components/" + path.slice(0, -name.length);
  const files = { "App.kasper": read("components/" + path + ".kasper") };
  const imports = ["import './theme.css';"];
  const registry = [];
  for (const [tag, child] of Object.entries(components)) {
    const file = child + ".kasper";
    files[file] = read((child === "UIButton" ? "components/UI/" : folder) + file);
    imports.push(`import { ${child} } from './${file}';`);
    registry.push(`'${tag}': { component: ${child} },`);
  }
  for (const file of modules) files[file] = read(folder + file);
  files["theme.css"] = theme;
  files["main.ts"] = imports.join("\n") + "\n" + main
    .replaceAll("Demo", name)
    .replace("registry: {", ["registry: {", ...registry].join("\n    "));
  showcase[name] = { title: name, files };
}

const button = { "ui-button": "UIButton" };
project("HexExplorer");
project("PipelineDemo");
project("DataTable", button);
project("GameOfLife", button);
project("Dashboard/Dashboard", {}, ["metrics-api.ts", "metrics-store.ts"]);
project("TreeView/TreeView", { "tree-node": "TreeNode" }, ["tree-store.ts"]);
project("Cart/CartPage", {
  "cart-product-grid": "ProductGrid",
  "cart-panel": "CartPanel",
  ...button,
}, ["cart-store.ts"]);
