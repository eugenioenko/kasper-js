import { readFileSync } from "node:fs";

const scenario = readFileSync(new URL("scenario.js", import.meta.url), "utf8");

export async function openTable(browser, script) {
  const page = await browser.newPage({ viewport: { width: 1280, height: 800 } });
  const errors = [];
  page.on("pageerror", e => errors.push(e.message));
  page.on("console", m => { if (m.type() === "error") errors.push(m.text()); });
  // An isolated synthetic origin gives high resolution timers without a network request.
  await page.route("https://bench.test/", route => route.fulfill({
    contentType: "text/html", headers: {
      "Cross-Origin-Opener-Policy": "same-origin",
      "Cross-Origin-Embedder-Policy": "require-corp",
    },
    body: `<!doctype html><style>
      body { margin: 0; font: 14px sans-serif } kasper-app { display: block }
      table { width: 100%; table-layout: fixed; border-spacing: 0 } td { padding: 4px }
    </style><div id="root"></div>`,
  }));
  await page.goto("https://bench.test/");
  await page.addScriptTag({ content: script });
  await page.addScriptTag({ content: scenario });
  return { page, errors };
}
