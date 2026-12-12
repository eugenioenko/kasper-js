import { chromium, firefox, webkit } from "playwright";
import { readFileSync } from "node:fs";
import assert from "node:assert/strict";
for (const engine of [chromium, firefox, webkit]) {
  const browser = await engine.launch();
  try {
    const page = await browser.newPage();
    page.setDefaultTimeout(6000);
    const source = readFileSync("packages/kasper-ui/index.js", "utf8").replace(
      '"kasper-js"',
      '"./core.js"',
    );
    await page.route("https://ui.test/**", (route) => {
      const path = new URL(route.request().url()).pathname;
      if (path === "/core.js")
        return route.fulfill({
          contentType: "text/javascript",
          path: "dist/kasper.min.js",
        });
      if (path === "/ui.js")
        return route.fulfill({ contentType: "text/javascript", body: source });
      return route.fulfill({
        contentType: "text/html",
        body: `<main></main><script type="module">
   import {ui} from './ui.js';
   import {App,Component} from './core.js';
   class Demo extends Component {
     static template = \`<k-dialog @:open="'Info'" @:title="'Details'"><p>Panel</p></k-dialog>
     <k-tabs @:label="'Projects'" @:tabs="tabs" />\`;
     tabs = [{label:"One",content:"A"},{label:"Two",content:"B"}];
   }
   App({root:'main',registry:{...ui,'kasper-app':{component:Demo}}})
   </script>`,
      });
    });
    await page.goto("https://ui.test/");
    const open = page.getByRole("button", { name: "Info" });
    await open.click();
    const panel = page.getByRole("dialog", { name: "Details" });
    await panel.waitFor();
    await page.keyboard.press("Escape");
    await panel.waitFor({ state: "hidden" });
    await page.waitForFunction(
      () => document.activeElement?.textContent === "Info",
    );
    const first = page.getByRole("tab", { name: "One" });
    await first.focus();
    for (const [key, text] of [
      ["ArrowRight", "B"],
      ["Home", "A"],
      ["End", "B"],
      ["ArrowRight", "A"],
    ]) {
      await page.keyboard.press(key);
      await page.getByRole("tabpanel").filter({ hasText: text }).waitFor();
      assert.equal(
        await page.evaluate(() =>
          document.activeElement.getAttribute("aria-selected"),
        ),
        "true",
      );
    }
    console.log(
      engine.name(),
      "dialog dismissal, focus restoration and keyboard tab navigation passed",
    );
  } finally {
    await browser.close();
  }
}
