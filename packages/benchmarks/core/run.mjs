import { execFileSync } from "node:child_process";
import { writeFileSync } from "node:fs";
import { relative, resolve } from "node:path";
import { parseArgs } from "node:util";
import { build } from "esbuild";
import { chromium } from "playwright";

const dir = import.meta.dirname;
const root = resolve(dir, "../../..");
const { positionals: stages, values } = parseArgs({ allowPositionals: true, options: {
  before: { type: "string" }, output: { type: "string" },
  full: { type: "boolean" }, allocations: { type: "boolean" },
} });
const rounds = values.full ? 15 : 5;
const target = values.full ? 15 : 5;
const git = (...args) => execFileSync("git", args, { cwd: root, encoding: "utf8" }).trimEnd();

// Both versions run today's fixtures. Only the TypeScript runtime varies.
async function bundle(ref) {
  const result = await build({
    entryPoints: [resolve(dir, "cases.mjs")], bundle: true, write: false, minify: true,
    format: "iife", globalName: "core", platform: "browser",
    define: { "import.meta.env": '{"MODE":"production"}' },
    plugins: ref ? [{
      name: "revision",
      setup(builder) {
        builder.onLoad({ filter: /\.ts$/ }, ({ path }) => ({
          contents: git("show", ref + ":" + relative(root, path).replaceAll("\\", "/")), loader: "ts",
        }));
      },
    }] : [],
  });
  return result.outputFiles[0].text;
}

async function allocated(page, name, count) {
  const session = await page.context().newCDPSession(page);
  try {
    await session.send("HeapProfiler.startSampling", {
      samplingInterval: 4096, includeObjectsCollectedByMinorGC: true, includeObjectsCollectedByMajorGC: true,
    });
    await page.evaluate(([name, n]) => core.measure(name, n), [name, count]);
    const { profile } = await session.send("HeapProfiler.stopSampling");
    return Math.round(profile.samples.reduce((sum, s) => sum + s.size, 0) / count);
  } finally {
    await session.detach();
  }
}

function median(samples) {
  return samples.toSorted((a, b) => a - b)[Math.floor(samples.length / 2)];
}

const before = values.before && git("rev-parse", "--verify", "--end-of-options", values.before + "^{commit}");
const browser = await chromium.launch();
try {
  const pages = [];
  for (const ref of before ? [before, null] : [null]) {
    const page = await browser.newPage();
    await page.route("https://core.test/", route => route.fulfill({
      contentType: "text/html", body: "<!doctype html>",
      headers: { "Cross-Origin-Opener-Policy": "same-origin", "Cross-Origin-Embedder-Policy": "require-corp" },
    }));
    await page.goto("https://core.test/");
    await page.addScriptTag({ content: await bundle(ref) });
    pages.push(page);
  }
  const names = await pages[0].evaluate(() => core.names);
  const matches = (name, stage) => name === stage || name.startsWith(stage + "/");
  for (const stage of stages) if (!names.some(name => matches(name, stage))) throw Error("Unknown case " + stage);
  const results = {}, table = {};
  for (const name of names.filter(n => !stages.length || stages.some(s => matches(n, s))).sort()) {
    const time = (page, n) => page.evaluate(([name, n]) => core.measure(name, n), [name, n]);
    // Warm up each realm independently, then use identical batch sizes.
    let count = 1;
    for (const page of pages) {
      let n = 32;
      while (n < 1048576 && await time(page, n) < target / 2) n *= 2;
      count = Math.max(count, n);
    }
    const samples = pages.map(() => []);
    for (let round = -2; round < rounds; round++) {
      for (let i = 0; i < pages.length; i++) {
        const index = (round + 2 + i) % pages.length;
        const elapsed = await time(pages[index], count);
        if (round >= 0) samples[index].push(elapsed * 1e6 / count);
      }
    }
    const [first, current = first] = samples.map(median);
    const row = table[name] = {};
    if (before) row["before ns"] = +first.toFixed(1);
    row["ns/op"] = +current.toFixed(1);
    row["ops/s"] = Math.round(1e9 / current);
    if (before) row["time Δ"] = ((current / first - 1) * 100).toFixed(1) + "%";
    const result = results[name] = { count, nsPerOp: samples };
    if (values.allocations) {
      result.bytesPerOp = [];
      for (const page of pages) result.bytesPerOp.push(await allocated(page, name, count));
      if (before) row["before B"] = result.bytesPerOp[0];
      row["~B/op"] = result.bytesPerOp.at(-1);
    }
  }
  console.log("Chromium", browser.version(), "·", rounds, "samples · median per operation");
  console.table(table);
  if (!stages.length) console.table(await pages.at(-1).evaluate(() => core.callCounts()));
  if (values.output) writeFileSync(values.output, JSON.stringify({ browser: browser.version(), before, results }, null, 2) + "\n");
} finally {
  await browser.close();
}
