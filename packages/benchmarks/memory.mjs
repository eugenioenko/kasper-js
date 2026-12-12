// Linux-only process measurements, kept separate from the timed trials.
import { chromium } from "playwright";
import { readFileSync, writeFileSync } from "node:fs";
import { createHash } from "node:crypto";
import { resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { parseArgs } from "node:util";
import { bundle } from "./build.mjs";
import { openTable } from "./page.mjs";

const { values } = parseArgs({ options: {
  before: { type: "string" }, samples: { type: "string", default: "10" }, output: { type: "string" },
} });
const samples = Number(values.samples);
if (process.platform !== "linux") throw Error("Process memory measurements require Linux /proc.");
if (!Number.isSafeInteger(samples) || samples < 1) throw Error("Use a positive integer for --samples.");

async function trial(script) {
  // Start a new browser per trial so another build cannot reuse its allocator.
  const browser = await chromium.launch();
  try {
    const { page, errors } = await openTable(browser, script);
    const browserSession = await browser.newBrowserCDPSession();
    const session = await page.context().newCDPSession(page);
    async function snapshot() {
      await page.evaluate(() => new Promise(done =>
        requestAnimationFrame(() => requestAnimationFrame(() => done()))));
      await session.send("HeapProfiler.collectGarbage");
      const { processInfo } = await browserSession.send("SystemInfo.getProcessInfo");
      let renderer = 0, total = 0;
      for (const { type, id } of processInfo) {
        const rollup = readFileSync(`/proc/${id}/smaps_rollup`, "utf8");
        const kib = Number(rollup.match(/^Pss:\s+(\d+) kB/m)[1]);
        if (type === "renderer") renderer += kib;
        total += kib;
      }
      if (!renderer) throw Error("No renderer process found");
      return { renderer, total };
    }
    const empty = await snapshot();
    await page.evaluate(() => { mount(1000); check(employees(1000)); });
    const small = await snapshot();
    await page.evaluate(async () => { await destroy(); await suite.churn(); });
    const churn = await snapshot();
    await page.evaluate(() => { mount(10000); check(employees(10000)); });
    const large = await snapshot();
    await page.evaluate(() => destroy());
    const disposed = await snapshot();
    if (errors.length) throw Error(errors[0]);
    return { empty, small, churn, large, disposed };
  } finally {
    await browser.close();
  }
}

const files = [fileURLToPath(new URL("../../dist/kasper.min.js", import.meta.url))];
if (values.before) files.unshift(resolve(values.before));
const scripts = [];
const runs = [];
for (const path of files) {
  scripts.push((await bundle("kasper", path)).script);
  runs.push({ sha256: createHash("sha256").update(readFileSync(path)).digest("hex"), measurements: [] });
}
for (let round = 0; round < samples; round++) {
  for (let i = 0; i < runs.length; i++) {
    const index = (round + i) % runs.length;
    runs[index].measurements.push(await trial(scripts[index]));
  }
  console.error(`Memory round ${round + 1}/${samples} passed`);
}
if (values.output) writeFileSync(values.output, JSON.stringify({ samples, unit: "KiB", runs }) + "\n");
for (const { sha256, measurements } of runs) {
  console.log("Median proportional set size (MiB)", sha256.slice(0, 12));
  console.table(Object.fromEntries(Object.keys(measurements[0]).map(stage => {
    function median(key) {
      const sorted = measurements.map(m => m[stage][key]).sort((a, b) => a - b);
      return +((sorted[Math.floor((samples - 1) / 2)] + sorted[Math.floor(samples / 2)]) / 2048).toFixed(2);
    }
    return [stage, { renderer: median("renderer"), browserTotal: median("total") }];
  })));
}
