import { preview } from "vite";
import { chromium } from "playwright";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
const server = await preview({
  configFile: false,
  build: { outDir: "docs-web/dist" },
  preview: { host: "127.0.0.1", port: 0 },
});
const browser = await chromium.launch();
try {
  const page = await browser.newPage({
    viewport: { width: 1200, height: 900 },
    colorScheme: "light",
  });
  page.setDefaultTimeout(5500);
  page.on("pageerror", (e) => console.error(e.message.slice(0, 300)));
  await page.route("https://**/*", (r) => r.abort());
  const url = server.resolvedUrls.local[0];
  await page.goto(url);
  assert.equal(
    await page.locator("link[rel=canonical]").getAttribute("href"),
    "https://kasperjs.top/",
  );
  assert.ok(
    readFileSync("docs-web/dist/sitemap-0.xml", "utf8").includes(
      "https://kasperjs.top/guides/showcase/",
    ),
  );
  const frame = page.frameLocator("#sample iframe");
  const source = page.locator("#workbench textarea");
  const box = page.locator("#workbench");
  if (process.env.SHOT) await page.screenshot({ path: "/tmp/kdesktop.png" });
  await frame.getByText("2 cups").waitFor();
  if (process.env.SHOT) await box.screenshot({ path: "/tmp/sample0.png" });
  if (process.env.SHOT) {
    await page.addStyleTag({
      content: `
  body{background:#fff6fa} header,footer,.intro p:not(.eyebrow),.intro .links {display:none!important}
  .intro {margin:0 auto 24px!important;padding-top:50px} .sl-markdown-content > h2,.sl-markdown-content > .sl-heading-wrapper{display:none}
  .intro .eyebrow {margin:0 auto!important}
  main, .content-panel,.main-frame {padding:0!important;margin:0!important}
  #workbench{margin:0 auto!important}
  `,
    });
    await page.evaluate(() => scrollTo(0, 0));
    await page.screenshot({
      path: "docs-web/public/social.png",
      clip: { x: 0, y: 0, width: 1200, height: 630 },
    });
    await page.reload();
  }
  await frame.locator("button").click();
  await frame.getByText("3 cups").waitFor();
  if (process.env.SHOT) await box.screenshot({ path: "/tmp/sample1.png" });
  await source.fill((await source.inputValue()).replace("* 4", "* 6"));
  await frame.getByText("Total · $12").waitFor();
  await frame.getByText("2 cups").waitFor();
  if (process.env.SHOT) await box.screenshot({ path: "/tmp/sample2.png" });
  await frame.locator("button").click();
  await frame.getByText("Total · $18").waitFor();
  if (process.env.SHOT) await box.screenshot({ path: "/tmp/sample3.png" });
  await page.locator("#restore").click();
  await frame.getByText("Total · $8").waitFor();
  await page.setViewportSize({ width: 375, height: 800 });
  if (process.env.SHOT) await page.screenshot({ path: "/tmp/kphone.png" });
  assert.ok(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth,
    ),
  );
  await page.goto(url + "guides/cookbook/");
  await page.locator("#filter-recipes").fill("debounce");
  await page.getByText("1 recipe", { exact: true }).waitFor();
  await page.goto(url + "reference/error-lab/");
  await page.locator("#error-search").fill("K001-1");
  await page
    .locator("details:visible > summary")
    .filter({ hasText: "Root element missing" })
    .waitFor();
  console.log("Homepage, metadata, responsive layout and search passed");
} finally {
  await browser.close();
  server.httpServer.close();
}
