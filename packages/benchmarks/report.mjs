const labels = { react: "React", vue: "Vue", svelte: "Svelte", solid: "Solid", kasper: "Kasper" };
const operations = {
  cold: "First mount, 1,000",
  paint: "First contentful paint, 1,000",
  warm: "Remount, 1,000",
  large: "Mount, 10,000",
  one: "Change one name",
  tenth: "Change every tenth name",
  all: "Change all names",
  append: "Append 1,000",
  swap: "Swap two",
  reverse: "Reverse",
  remove: "Remove one",
  clear: "Clear remaining 999",
  cycle: "Mount and unmount, 1,000",
};

function stats(run, key) {
  const x = run.measurements.map(m => m[key]).sort((a, b) => a - b);
  const mid = Math.floor(x.length / 2);
  return {
    median: x.length % 2 ? x[mid] : (x[mid - 1] + x[mid]) / 2,
    p95: x[Math.ceil(x.length * 0.95) - 1],
  };
}

export function report({ samples, browser, os, cpu, node, runs }) {
  const names = Object.keys(runs);
  const lines = [
    "## Results", "",
    `Chromium ${browser} · ${os} · ${cpu} · Node ${node} · ${samples} samples per framework`,
  ];
  const row = cells => lines.push("| " + cells.join(" | ") + " |");
  function table(title, metrics, format) {
    lines.push("", "### " + title, "");
    row(["Operation", ...names.map(name => labels[name])]);
    row(["---", ...names.map(() => "---:")]);
    for (const [key, label] of Object.entries(metrics))
      row([label, ...names.map(name => format(runs[name], key))]);
  }
  const ms = n => n.toFixed(n < 1 ? 3 : 2);
  table("Median time in ms · lower is better", operations, (run, key) => ms(stats(run, key).median));
  if (runs.react && names.length > 1) {
    table("Speed relative to React · higher is better", operations, (run, key) => {
      const baseline = stats(runs.react, key).median;
      const time = stats(run, key).median;
      return time && baseline ? (baseline / time).toFixed(2) + "×" : "—";
    });
  }
  table("p95 time in ms · lower is better", operations, (run, key) => ms(stats(run, key).p95));
  table("Bundle and JavaScript heap", {
    version: "Package version",
    gzipBytes: "Fixture JS, gzip KiB",
    heapBytes: "Mounted heap delta, KiB",
    retainedBytes: "Heap change after five cycles, KiB",
  }, (run, key) => {
    if (key === "version") return run.version;
    const bytes = key === "gzipBytes" ? run.gzipBytes : stats(run, key).median;
    return (bytes / 1024).toFixed(2);
  });
  return lines.join("\n");
}

// Keep full precision and one observation per line in the committed file.
export function archive({ runs, ...meta }) {
  const entries = Object.entries(runs).map(([name, { measurements, version, gzipBytes }]) => {
    const trials = measurements.map(m => JSON.stringify(m)).join(",\n      ");
    return `    "${name}": { "version": "${version}", "gzipBytes": ${gzipBytes}, "measurements": [
      ${trials}
    ]}`;
  });
  return JSON.stringify(meta, null, 2).slice(0, -2) + ',\n  "runs": {\n' + entries.join(",\n") + "\n  }\n}\n";
}
