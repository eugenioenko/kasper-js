// Optional Chromium benchmark. Pass multiple builds to alternate their order.
import { chromium } from "playwright";
import { resolve } from "node:path";

async function measure(browser, file, sample) {
  const page = await browser.newPage();
  await page.route("https://kasper.test/**", route => route.request().url().endsWith(".js")
    ? route.fulfill({ path: resolve(file), contentType: "application/javascript" })
    : route.fulfill({ body: "<!doctype html><body></body>", contentType: "text/html" }));
  await page.goto("https://kasper.test/");
  const cdp = await page.context().newCDPSession(page);
  const heap = async () => {
    await cdp.send("HeapProfiler.collectGarbage");
    return (await cdp.send("Runtime.getHeapUsage")).usedSize;
  };
  await page.evaluate(async () => { window.K = await import("/core.js"); });
  const result = await sample(page, heap, cdp);
  await page.close();
  return result;
}

export async function compare(run) {
  const files = process.argv.slice(2);
  if (!files.length) files.push("dist/kasper.min.js");
  const trials = new Map(files.map(file => [file, []]));
  const browser = await chromium.launch();

  try {
    for (let i = 0; i < 8; i++) {
      for (const file of i % 2 ? files.toReversed() : files) {
        const sample = await measure(browser, file, run);
        if (i) trials.get(file).push(sample);
      }
    }
    for (const [file, samples] of trials) {
      const medians = Object.fromEntries(Object.keys(samples[0]).map(key => [
        key, +samples.map(sample => sample[key]).sort((a, b) => a - b)[3].toFixed(2),
      ]));
      console.log(file, medians);
    }
  } finally {
    await browser.close();
  }
}
