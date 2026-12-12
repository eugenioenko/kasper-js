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
