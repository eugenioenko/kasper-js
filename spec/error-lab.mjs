import { preview } from "vite";
import { chromium } from "playwright";
import assert from "node:assert/strict";
import { failures } from "../docs-web/lab/errors.js";
import { KErrorCode } from "../dist/kasper.min.js";

for (const code of Object.values(KErrorCode)) assert.ok(failures[code], code);
const server = await preview({
  configFile: false,
  build: { outDir: "docs-web/public" },
  preview: { host: "127.0.0.1", port: 0 },
});
const browser = await chromium.launch();
try {
  const page = await browser.newPage();
  const url = server.resolvedUrls.local[0] + "playground/?error=";
  const mismatches = [];
  for (const code of Object.keys(failures)) {
    for (const fixed of [false, true]) {
      await page.goto(url + code + (fixed ? "&fixed=1" : ""));
      await page.waitForFunction(
        () =>
          document.querySelector("#status").textContent.startsWith("Live") ||
          !document.querySelector("#errors").hidden,
      );
      const expected =
        { "K003-8": "K003-9", SFC004: "K004-3", SFC005: "Missing.kasper" }[
          code
        ] ?? code;
      if (!fixed)
        await page
          .waitForFunction(
            (key) => document.querySelector("#errors").innerText.includes(key),
            expected,
            { timeout: 1200 },
          )
          .catch(() => {});
      const message = await page.locator("#errors").innerText();
      if (fixed ? !!message : !message.includes(expected))
        mismatches.push([code, fixed, message.slice(0, 180)]);
    }
  }
  assert.deepEqual(mismatches, []);
  console.log(Object.keys(failures).length, "reproductions and fixes checked");
} finally {
  await browser.close();
  server.httpServer.close();
}
