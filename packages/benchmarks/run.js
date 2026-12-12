import { chromium } from "playwright";
import { cpus, platform } from "node:os";
import { createHash } from "node:crypto";
import { readFileSync, writeFileSync } from "node:fs";
import { parseArgs } from "node:util";
import { bundle, names } from "./build.mjs";
import { archive, report } from "./report.mjs";

const { values: args } = parseArgs({ options: {
  quick: { type: "boolean" }, full: { type: "boolean" }, smoke: { type: "boolean" },
  help: { type: "boolean", short: "h" },
  framework: { type: "string" }, compare: { type: "string" },
  save: { type: "boolean" }, output: { type: "string" },
} });
const usage = `pnpm bench [--quick | --full] [--framework NAME | --compare NAME,NAME] [--output FILE]
Frameworks: ${names.join(", ")}
Samples: 10 by default, 3 with --quick, 30 with --full
Use pnpm bench --full --save to refresh README.md and results.json.`;
if (args.help) {
  console.log(usage);
  process.exit(0);
}
const filter = args.framework !== undefined ? [args.framework] : args.compare?.split(",");
const chosen = args.smoke ? ["kasper"] : filter ?? names;
if ([args.quick, args.full, args.smoke].filter(Boolean).length > 1 ||
    (args.smoke && (filter || args.output)) ||
    (args.framework !== undefined && args.compare !== undefined) ||
    chosen.some(name => !names.includes(name)) || new Set(chosen).size !== chosen.length ||
    (args.save && (!args.full || filter))) {
  console.error(usage);
  process.exit(1);
}
const samples = args.smoke ? 1 : args.quick ? 3 : args.full ? 30 : 10;
const file = path => new URL(path, import.meta.url);
const scenario = readFileSync(file("scenario.js"), "utf8");
const scripts = {};
const runs = {};
for (const name of chosen) {
  const { version, script, gzipBytes } = await bundle(name);
  scripts[name] = script;
  runs[name] = { version, gzipBytes, measurements: [] };
}

async function measure(browser, script) {
  const page = await browser.newPage({ viewport: { width: 1280, height: 800 } });
  const errors = [];
  page.on("pageerror", e => errors.push(e.message));
  page.on("console", m => { if (m.type() === "error") errors.push(m.text()); });
  try {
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
    const cdp = await page.context().newCDPSession(page);
    async function heap() {
      await cdp.send("HeapProfiler.collectGarbage");
      return (await cdp.send("Runtime.getHeapUsage")).usedSize;
    }
    async function emptyHeap() {
      // Let the browser discard the prior layout tree and run deferred cleanup.
      await page.evaluate(() => new Promise(resolve =>
        requestAnimationFrame(() => requestAnimationFrame(() => resolve()))));
      return heap();
    }
    const before = args.smoke ? 0 : await heap();
    await page.evaluate(() => suite.cold());
    let heapBytes;
    if (!args.smoke) {
      await page.waitForFunction(() => performance.getEntriesByName("first-contentful-paint").length, null, { timeout: 5000 });
      await page.evaluate(() => suite.paint());
      heapBytes = await heap() - before;
    }
    await page.evaluate(smoke => suite.run(smoke), !!args.smoke);
    let values;
    if (!args.smoke) {
      const empty = await emptyHeap();
      values = await page.evaluate(() => suite.churn());
      values.retainedBytes = await emptyHeap() - empty;
      values.large = await page.evaluate(() => suite.large());
    }
    if (errors.length) throw Error(errors[0]);
    return { ...values, heapBytes };
  } finally {
    await page.close();
  }
}

const browser = await chromium.launch();
try {
  const result = {
    browser: browser.version(), node: process.version, os: platform(), cpu: cpus()[0].model,
    samples, kasperSha256: createHash("sha256").update(readFileSync(file("../../dist/kasper.min.js"))).digest("hex"),
    runs,
  };
  for (let round = args.smoke ? 1 : 0; round <= samples; round++) {
    for (let i = 0; i < chosen.length; i++) {
      const name = chosen[(round + i) % chosen.length];
      try {
        const data = await measure(browser, scripts[name]);
        if (round) runs[name].measurements.push(data);
      } catch (cause) {
        throw Error(`${name} failed in round ${round}`, { cause });
      }
    }
    console.error(round ? `Round ${round}/${samples} passed` : "Warm-up passed");
  }
  if (!args.smoke) {
    const tables = report(result);
    console.log(tables);
    if (args.output || args.save) {
      const raw = archive(result);
      if (args.output) writeFileSync(args.output, raw);
      if (args.save) {
        const readme = file("README.md");
        const intro = readFileSync(readme, "utf8").split("<!-- results -->")[0];
        writeFileSync(file("results.json"), raw);
        writeFileSync(readme, intro + "<!-- results -->\n\n" + tables + "\n");
      }
    }
  }
} finally {
  await browser.close();
}
