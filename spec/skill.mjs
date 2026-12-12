import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { inspect } from "../packages/vite-plugin-kasper/dist/inspect.js";
const skill = readFileSync(".agents/skills/kasper-js/SKILL.md", "utf8");
const component = skill.split("```html\n")[1].split("```")[0];
const result = inspect(component, "Basket.kasper", true);
assert.equal(result.className, "Basket");
assert.deepEqual([...result.diagnostics, ...result.warnings], []);
console.log("Skill component passed Kasper and TypeScript syntax checks");
