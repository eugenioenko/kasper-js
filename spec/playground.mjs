import { preview } from "vite";
import { chromium } from "playwright";
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { mkdtempSync, rmSync } from "node:fs";
import { join } from "node:path";
import { tmpdir } from "node:os";
const dir = mkdtempSync(join(tmpdir(), "kasper-zip-"));
const server = await preview({
  configFile: false,
  build: { outDir: "docs-web/public" },
  preview: { host: "127.0.0.1", port: 0 },
});
const browser = await chromium.launch();
try {
  const page = await browser.newPage({
    viewport: { width: 1320, height: 810 },
  });
  page.setDefaultTimeout(8000);
  page.on("pageerror", (err) => console.error(err.message));
  page.on("console", (msg) => {
    if (msg.type() === "error") console.error(msg.text().slice(0, 400));
  });
  const url = server.resolvedUrls.local[0] + "playground/";
  await page.goto(url);
  const frame = page.frameLocator("iframe");
  await page.waitForTimeout(800);
  if (process.env.SHOT) await page.screenshot({ path: process.env.SHOT });
  await frame.getByText("2 cups").waitFor();
  await frame.getByText("Add a cup").click();
  await frame.getByText("3 cups").waitFor();
  await page.locator("#signals").getByText("Demo.cups").waitFor();
  await page.locator(".cm-content").click();
  await page.keyboard.press("Control+a");
  await page.keyboard.insertText(
    '<template><h2>{{cups.value}} teas</h2></template><script>import {Component,signal} from "kasper-js"; export class Demo extends Component { cups = signal(0); }</script>',
  );
  await frame.getByText("3 teas").waitFor();
  await page.keyboard.press("Control+a");
  await page.keyboard.insertText("<template><!-- typing</template>");
  await page.locator("#errors").getByText(/K003-1/).waitFor();
  await page.keyboard.press("Control+a");
  await page.keyboard.insertText("<template><div></template>");
  await page.locator("#errors").getByText(/K003-5/).waitFor();
  await frame.getByText("3 teas").waitFor();
  await page.click("#examples");
  await page.getByText("Reusable components").click();
  await frame.getByText("Scoreboard").waitFor();
  await frame.locator("button").first().click();
  await frame.getByText(/Red · 1/).waitFor();
  await page.click("#add");
  await page.fill("#choices input", "sample.ts");
  await page.click("#choices button");
  await page.click("#share");
  const link = await page.inputValue("#choices input");
  await page.goto("about:blank");
  await page.goto(link);
  await page.locator("#tabs").getByText("sample.ts").waitFor();
  assert.equal(await page.locator("iframe").count(), 0);
  await page.click("#run");
  await frame.getByText("Scoreboard").waitFor();
  await page.click("[data-width='390px']");
  assert.equal(
    await page.locator("iframe").evaluate((el) => el.clientWidth),
    390,
  );
  const downloaded = page.waitForEvent("download");
  await page.click("#zip");
  await (await downloaded).saveAs(join(dir, "project.zip"));
  execFileSync("unzip", ["-q", "project.zip"], { cwd: dir });
  execFileSync("npm", ["install", "--include=dev", "--no-audit", "--no-fund"], {
    cwd: dir,
  });
  execFileSync("npm", ["run", "build"], { cwd: dir });
  await page.reload();
  await page.goto(url);
  await page.locator("#tabs").getByText("sample.ts").waitFor();
  for (const [example, text] of Object.entries({
    counter: "2 cups",
    list: "Reading list",
    theme: "Good day",
    store: "Votes · 0",
  })) {
    await page.goto(url + "?example=" + example);
    await frame.getByText(text, { exact: true }).waitFor();
  }
  await page.goto(url + "?example=binding");
  await frame.getByLabel("Name").fill("Ada");
  await frame.getByText("Hello Ada").waitFor();
  await frame.getByLabel("Subscribe").check();
  await frame.getByText("Newsletter enabled").waitFor();
  await page.goto(url + "?example=request");
  await frame.getByText("Offline. Try again.").waitFor();
  await frame.getByText("Retry").click();
  await frame.getByText("Carrot soup").waitFor();
  await page.setViewportSize({ width: 390, height: 800 });
  await page.goto(url + "?example=clock");
  await frame.locator("h1").waitFor();
  assert.ok(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth,
    ),
  );
  console.log(
    "Playground HMR, inspector, diagnostics, sharing, ZIP build and persistence passed",
  );
} finally {
  await browser.close();
  server.httpServer.close();
  rmSync(dir, { recursive: true, force: true });
}
