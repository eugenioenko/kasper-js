# Employee table benchmark

[Median times](#results) · [Relative speed](#speed-relative-to-react--higher-is-better) · [Raw trials](./results.json) · [Implementations](./table/) · [Old and new Kasper with process RAM](./round-one/)

See the [Kasper core benchmarks](./core/) for isolated scanner, parser, visitor, scope, template, signal and DOM measurements.

Each framework renders the same keyed employee table with an ID, name, team and working Select button in every row. **React is the baseline.** Relative speed is React's median time divided by the other implementation's median time for that operation. A result of 2× means half the elapsed time. Ratios use unrounded times.

## Run locally

From the repository root with Node 24 or later and pnpm installed, run

```sh
pnpm install --frozen-lockfile
pnpm exec playwright install --only-shell chromium
pnpm build
pnpm bench                              # 10 samples per framework
pnpm bench --quick                      # 3 samples
pnpm bench --full                       # 30 samples
pnpm bench --framework kasper --quick
pnpm bench --compare react,solid,kasper --output trials.json
pnpm bench --full --save                # refresh these tables and results.json
```

Rebuild Kasper after editing the runtime. Normal runs print Markdown and leave the committed results alone. A filtered run without React omits the relative table. PR CI runs only a Kasper correctness check, including 500 sequential updates. It has no timing gate.

## Kasper process memory on Linux

Run `pnpm bench:memory` after building. To compare two production bundles in alternating order, use

```sh
git show 4f016ba:dist/kasper.min.js > /tmp/kasper-before.js
pnpm bench:memory --before /tmp/kasper-before.js --samples 10 --output memory.json
```

Each trial starts a fresh Chromium instance. After two animation frames and forced garbage collection at each checkpoint, the runner reads proportional set size (PSS) from Linux `/proc`. PSS apportions shared resident pages across processes. The total covers all processes Chromium reports, including the renderer. These are absolute snapshots in MiB. They include Chromium itself and can vary with the machine and other processes.

The checkpoints cover an empty page with scripts loaded, 1,000 rows, an empty table host after five additional mount/unmount cycles, 10,000 rows and the final empty host. Allocators can hold freed pages for reuse. Use the separate heap readings alongside these snapshots when investigating retention.

## Reading the numbers

- **First mount** starts in a fresh page with the production bundle already loaded and the data prepared. It includes framework setup, state initialization and DOM creation. **First contentful paint** starts at the same instant and ends at Chromium's first contentful paint. It includes layout, painting and frame scheduling. Network and bundle loading are excluded.
- **Remount** repeats the 1,000-row mount in the same page after disposal. The 10,000-row mount uses an empty root later in the same page. All timings except first contentful paint end at the DOM commit, before checking the result.
- **Updates** start with 1,000 rows. After one untimed update, the single-name trial averages ten separately flushed edits. The next two trials change 100 and 1,000 names in one commit each. Append grows the list to 2,000, then an untimed reset restores the original 1,000. Swap exchanges the second and penultimate rows, reverse flips the order, remove deletes the middle row and clear removes the remaining 999.
- **Memory** is the median change in V8's used JS heap after forced GC. The mounted measurement compares the empty page with its first 1,000-row table. The five-cycle measurement compares two empty states after equivalent teardowns. Each empty state settles for two animation frames before GC. Caches, JIT activity and GC can move this figure in either direction. It cannot establish a leak. DOM and graphics memory are outside this measurement.
- **Bundle size** includes the minified production JavaScript for the fixture and the framework code it imports. The harness and shared CSS are excluded. Kasper's standalone runtime has a separate 25 KiB gzip budget.

## Method

Playwright runs one headless Chromium page at a time at 1280 × 800. The runner discards a warm-up round and rotates the starting framework each round. It validates row contents, keyed node reuse and button behavior outside the timers. Each lifecycle trial averages five mount and unmount pairs. The p95 uses the nearest rank across trials, so small runs give only a rough indication of variation.

React uses memoized rows, immutable list edits and synchronous commits. Vue uses keyed functional rows and shallow refs. Svelte compiles a keyed each block with reactive employee names. Solid uses a compiled For loop with stable employee objects and per-name signals. Kasper uses keyed `@each`, signal unwrapping and per-name signals. Both Vue and Kasper await their scheduler's next tick. These measurements apply to these implementations and this machine. They do not rank whole applications.

<!-- results -->

## Results

Chromium 151.0.7922.34 · linux · AMD Ryzen 7 6800H with Radeon Graphics · Node v24.15.0 · 30 samples per framework

### Median time in ms · lower is better

| Operation | React | Vue | Svelte | Solid | Kasper |
| --- | ---: | ---: | ---: | ---: | ---: |
| First mount, 1,000 | 16.16 | 18.14 | 15.36 | 10.69 | 22.31 |
| First contentful paint, 1,000 | 76.81 | 87.82 | 73.55 | 69.37 | 81.95 |
| Remount, 1,000 | 10.83 | 11.69 | 7.97 | 4.95 | 18.55 |
| Mount, 10,000 | 82.67 | 106.63 | 74.52 | 47.47 | 161.09 |
| Change one name | 0.482 | 0.034 | 0.036 | 0.012 | 0.020 |
| Change every tenth name | 0.882 | 0.833 | 1.51 | 0.210 | 0.255 |
| Change all names | 3.70 | 5.60 | 1.61 | 1.44 | 2.84 |
| Append 1,000 | 10.73 | 11.32 | 8.14 | 6.67 | 21.81 |
| Swap two | 3.89 | 1.01 | 0.522 | 0.238 | 2.69 |
| Reverse | 2.34 | 1.55 | 39.98 | 1.06 | 3.48 |
| Remove one | 1.54 | 0.305 | 0.288 | 0.090 | 1.74 |
| Clear remaining 999 | 3.05 | 1.85 | 0.592 | 0.558 | 3.42 |
| Mount and unmount, 1,000 | 10.54 | 12.49 | 8.25 | 5.08 | 19.55 |

### Speed relative to React · higher is better

| Operation | React | Vue | Svelte | Solid | Kasper |
| --- | ---: | ---: | ---: | ---: | ---: |
| First mount, 1,000 | 1.00× | 0.89× | 1.05× | 1.51× | 0.72× |
| First contentful paint, 1,000 | 1.00× | 0.87× | 1.04× | 1.11× | 0.94× |
| Remount, 1,000 | 1.00× | 0.93× | 1.36× | 2.19× | 0.58× |
| Mount, 10,000 | 1.00× | 0.78× | 1.11× | 1.74× | 0.51× |
| Change one name | 1.00× | 13.98× | 13.49× | 40.19× | 24.11× |
| Change every tenth name | 1.00× | 1.06× | 0.58× | 4.20× | 3.46× |
| Change all names | 1.00× | 0.66× | 2.31× | 2.57× | 1.30× |
| Append 1,000 | 1.00× | 0.95× | 1.32× | 1.61× | 0.49× |
| Swap two | 1.00× | 3.84× | 7.44× | 16.37× | 1.45× |
| Reverse | 1.00× | 1.51× | 0.06× | 2.21× | 0.67× |
| Remove one | 1.00× | 5.05× | 5.36× | 17.11× | 0.89× |
| Clear remaining 999 | 1.00× | 1.65× | 5.14× | 5.46× | 0.89× |
| Mount and unmount, 1,000 | 1.00× | 0.84× | 1.28× | 2.07× | 0.54× |

### p95 time in ms · lower is better

| Operation | React | Vue | Svelte | Solid | Kasper |
| --- | ---: | ---: | ---: | ---: | ---: |
| First mount, 1,000 | 19.63 | 22.00 | 16.32 | 11.32 | 26.53 |
| First contentful paint, 1,000 | 85.89 | 98.46 | 83.25 | 73.07 | 88.08 |
| Remount, 1,000 | 12.63 | 12.13 | 8.90 | 5.95 | 20.36 |
| Mount, 10,000 | 89.75 | 112.76 | 79.53 | 53.37 | 170.10 |
| Change one name | 0.560 | 0.049 | 0.050 | 0.019 | 0.024 |
| Change every tenth name | 1.21 | 0.955 | 1.88 | 0.270 | 0.310 |
| Change all names | 4.66 | 6.94 | 1.97 | 1.65 | 3.74 |
| Append 1,000 | 11.88 | 12.21 | 9.48 | 7.56 | 24.58 |
| Swap two | 4.43 | 1.32 | 0.680 | 0.285 | 4.31 |
| Reverse | 3.42 | 1.92 | 41.32 | 1.21 | 4.75 |
| Remove one | 1.76 | 0.380 | 0.340 | 0.150 | 3.47 |
| Clear remaining 999 | 4.35 | 2.32 | 0.805 | 0.805 | 4.39 |
| Mount and unmount, 1,000 | 11.24 | 13.23 | 8.68 | 5.64 | 21.21 |

### Bundle and JavaScript heap

| Operation | React | Vue | Svelte | Solid | Kasper |
| --- | ---: | ---: | ---: | ---: | ---: |
| Package version | 19.3.1 | 3.5.47 | 5.60.2 | 1.9.21 | 0.3.25 |
| Fixture JS, gzip KiB | 67.74 | 25.50 | 23.82 | 6.05 | 19.62 |
| Mounted heap delta, KiB | 1790.89 | 2625.17 | 1566.44 | 1238.20 | 1838.14 |
| Heap change after five cycles, KiB | 60.68 | 24.30 | 43.45 | 38.34 | 32.94 |
