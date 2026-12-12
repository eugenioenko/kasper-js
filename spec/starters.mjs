import { preview } from "vite";
import { chromium } from "playwright";
import { starters } from "../packages/create-kasper-app/starters.js";
const server = await preview({
  configFile: false,
  build: { outDir: "docs-web/public" },
  preview: { host: "127.0.0.1", port: 0 },
});
const browser = await chromium.launch();
try {
  const page = await browser.newPage();
  page.setDefaultTimeout(15000);
  const frame = page.frameLocator("iframe");
  for (const [key, [target, expect]] of Object.entries({
    dashboard: ["Previous week", "58%"],
    saas: ["Annual billing", "USD 288 per year"],
    shop: ["Add Mug", "Total USD 14"],
    spa: ["Journal", "Day 1"],
    widget: ["Yes", "Thanks for your feedback."],
    landing: ["Join waitlist", "Demo complete"],
  })) {
    await page.goto(
      server.resolvedUrls.local[0] + "playground/?starter=" + key,
    );
    try {
      if (key === "landing")
        await frame.getByLabel("Email").fill("test@example.org");
      await frame.getByText(target).first().click();
      await frame.getByText(expect).first().waitFor();
      console.log(starters[key].title, "passed");
    } catch (e) {
      console.error(key, await page.locator("#errors").innerText());
      throw e;
    }
  }
} finally {
  await browser.close();
  server.httpServer.close();
}
