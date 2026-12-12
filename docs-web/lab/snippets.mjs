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

export const showcase = {};
for (const name of ["HexExplorer", "PipelineDemo", "DataTable"]) {
  const read = (path) =>
    readFileSync(
      new URL(
        "../../demos/src/components/" + path + ".kasper",
        import.meta.url,
      ),
      "utf8",
    );
  const files = {
    "App.kasper": read(name),
    "main.ts": main.replaceAll("Demo", name),
  };
  if (files["App.kasper"].includes("<ui-button")) {
    files["UIButton.kasper"] = read("UI/UIButton");
    files["main.ts"] =
      "import { UIButton } from './UIButton.kasper';\n" +
      files["main.ts"].replace(
        "registry: {",
        "registry: { 'ui-button': { component: UIButton },",
      );
  }
  showcase[name] = { title: name, files };
}
