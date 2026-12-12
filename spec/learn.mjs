import { preview } from "vite";
import { chromium } from "playwright";
import assert from "node:assert/strict";
import { cookbook, lessons } from "../docs-web/lab/projects.js";
import { snippets, showcase } from "../docs-web/lab/snippets.mjs";
const server = await preview({
  configFile: false,
  build: { outDir: "docs-web/public" },
  preview: { host: "127.0.0.1", port: 0 },
});
const browser = await chromium.launch();
try {
  const page = await browser.newPage();
  page.setDefaultTimeout(15000);
  const url = server.resolvedUrls.local[0] + "playground/?";
  const frame = page.frameLocator("iframe");
  assert.ok(Object.keys(cookbook).length >= 50);
  for (const [kind, projects] of Object.entries({
    recipe: cookbook,
    guide: { ...snippets, ...showcase },
  })) {
    for (const key of Object.keys(projects)) {
      await page.goto(url + kind + "=" + key);
      await page.waitForFunction(
        () =>
          document.querySelector("#status").textContent.includes("Live") ||
          !document.querySelector("#errors").hidden,
      );
      if (await page.locator("#errors").isVisible())
        throw Error(key + " " + (await page.locator("#errors").innerText()));
      await frame
        .locator("kasper-app > *")
        .first()
        .waitFor({ state: "attached" });
    }
  }
  console.log("Cookbook and documentation examples mounted");
  const solutions = [
    ["–", "{{score.value}}"],
    ["<button>", '<button @on:click="score.value++">'],
    ["this.qty.value", "this.qty.value * 4"],
    ["<input />", '<input @bind="name" />'],
    ["<li>–", '<li @each="fruit of fruits.value">{{fruit}}'],
  ];
  for (const [index, lesson] of lessons.entries()) {
    await page.goto(url + "lesson=" + (index + 1));
    await frame.locator("kasper-app").waitFor({ state: "attached" });
    assert.equal(await page.locator("#lesson a").isVisible(), false);
    await page.locator(".cm-content").click();
    await page.keyboard.press("Control+a");
    await page.keyboard.insertText(
      lesson.files["App.kasper"].replace(...solutions[index]),
    );
    await page.locator("#run").click();
    if (index === 1) await frame.locator("button").dblclick();
    if (index === 2) await frame.locator("button").click();
    if (index === 3) await frame.locator("input").fill("Ada");
    await page.locator("#lesson a").waitFor();
    console.log(lesson.title, "passed");
  }
} finally {
  await browser.close();
  server.httpServer.close();
}
