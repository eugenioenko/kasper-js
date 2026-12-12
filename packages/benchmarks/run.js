import { chromium } from "playwright";
import { build } from "esbuild";
import { gzipSync } from "node:zlib";
import { cpus, platform } from "node:os";
import { fileURLToPath } from "node:url";
import { version } from "vue";
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import assert from "node:assert/strict";

const dir = fileURLToPath(new URL(".", import.meta.url));
const samples = process.argv.includes("--smoke") ? 1 : 9;
const size = 1000,
  updates = 500;
const browser = await chromium.launch();
try {
  const result = {
    browser: browser.version(),
    os: platform(),
    cpu: cpus()[0].model,
    vue: version,
    size,
    updates,
    samples,
    kasperSha256: createHash("sha256")
      .update(readFileSync(dir + "../../dist/kasper.min.js"))
      .digest("hex"),
    runs: {},
  };
  const entries = ["dom", "kasper", "vue"];
  const scripts = {};
  for (const id of entries) {
    const output = await build({
      entryPoints: [dir + id + ".js"],
      write: false,
      bundle: true,
      minify: true,
      define: {
        "process.env.NODE_ENV": '"production"',
        __VUE_OPTIONS_API__: "true",
        __VUE_PROD_DEVTOOLS__: "false",
        __VUE_PROD_HYDRATION_MISMATCH_DETAILS__: "false",
      },
    });
    scripts[id] = output.outputFiles[0].text;
    result.runs[id] = {
      gzipBytes: gzipSync(scripts[id]).length,
      measurements: [],
    };
  }
  for (let round = 0; round <= samples; round++) {
    for (let offset = 0; offset < entries.length; offset++) {
      const id = entries[(round + offset) % entries.length];
      const page = await browser.newPage();
      await page.addScriptTag({ content: scripts[id] });
      const cdp = await page.context().newCDPSession(page);
      async function heap() {
        await cdp.send("HeapProfiler.collectGarbage");
        return (await cdp.send("Runtime.getHeapUsage")).usedSize;
      }
      const baseline = await heap();
      const values = await page.evaluate(
        async ({ size, updates }) => {
          const start = performance.now();
          const update = window.mount(document.body, size);
          const mountMs = performance.now() - start;
          const list = document.querySelectorAll("li");
          if (
            list.length !== size ||
            list[size - 1].textContent !== String(size - 1)
          )
            throw Error("Incorrect mount");
          const begin = performance.now();
          for (let i = 0; i < updates; i++)
            await update((i * 97) % size, "row " + i);
          const updateMs = performance.now() - begin;
          window.keepAlive = update;
          return {
            mountMs,
            updateMs,
            last: document.querySelectorAll("li")[((updates - 1) * 97) % size]
              .textContent,
          };
        },
        { size, updates },
      );
      assert.equal(values.last, "row " + (updates - 1));
      const heapBytes = (await heap()) - baseline;
      if (round)
        result.runs[id].measurements.push({
          mountMs: values.mountMs,
          updateMs: values.updateMs,
          heapBytes,
        });
      await page.close();
    }
  }
  console.log(JSON.stringify(result, null, 2));
} finally {
  await browser.close();
}
