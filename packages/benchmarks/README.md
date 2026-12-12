# Employee table benchmark

[Median times](#results) · [Relative speed](#speed-relative-to-react--higher-is-better) · [Raw trials](./results.json) · [Implementations](./table/)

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
git show 552e972:dist/kasper.min.js > /tmp/kasper-before.js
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
| First mount, 1,000 | 15.69 | 19.26 | 14.85 | 10.68 | 23.61 |
| First contentful paint, 1,000 | 75.56 | 89.93 | 73.69 | 69.01 | 83.78 |
| Remount, 1,000 | 10.38 | 11.66 | 7.89 | 4.89 | 20.28 |
| Mount, 10,000 | 81.31 | 105.08 | 74.69 | 48.03 | 167.32 |
| Change one name | 0.487 | 0.036 | 0.034 | 0.011 | 0.021 |
| Change every tenth name | 0.880 | 0.840 | 1.44 | 0.205 | 0.295 |
| Change all names | 3.72 | 5.37 | 1.57 | 1.41 | 2.13 |
| Append 1,000 | 10.74 | 11.19 | 8.06 | 6.68 | 28.46 |
| Swap two | 3.92 | 1.06 | 0.498 | 0.238 | 7.65 |
| Reverse | 2.32 | 1.56 | 40.16 | 1.07 | 6.36 |
| Remove one | 1.58 | 0.335 | 0.280 | 0.090 | 5.30 |
| Clear remaining 999 | 2.97 | 1.86 | 0.595 | 0.565 | 5.62 |
| Mount and unmount, 1,000 | 10.42 | 12.46 | 8.12 | 5.02 | 24.27 |

### Speed relative to React · higher is better

| Operation | React | Vue | Svelte | Solid | Kasper |
| --- | ---: | ---: | ---: | ---: | ---: |
| First mount, 1,000 | 1.00× | 0.81× | 1.06× | 1.47× | 0.66× |
| First contentful paint, 1,000 | 1.00× | 0.84× | 1.03× | 1.09× | 0.90× |
| Remount, 1,000 | 1.00× | 0.89× | 1.32× | 2.12× | 0.51× |
| Mount, 10,000 | 1.00× | 0.77× | 1.09× | 1.69× | 0.49× |
| Change one name | 1.00× | 13.64× | 14.34× | 43.33× | 22.94× |
| Change every tenth name | 1.00× | 1.05× | 0.61× | 4.29× | 2.98× |
| Change all names | 1.00× | 0.69× | 2.37× | 2.63× | 1.75× |
| Append 1,000 | 1.00× | 0.96× | 1.33× | 1.61× | 0.38× |
| Swap two | 1.00× | 3.70× | 7.88× | 16.51× | 0.51× |
| Reverse | 1.00× | 1.49× | 0.06× | 2.18× | 0.37× |
| Remove one | 1.00× | 4.70× | 5.63× | 17.50× | 0.30× |
| Clear remaining 999 | 1.00× | 1.60× | 5.00× | 5.27× | 0.53× |
| Mount and unmount, 1,000 | 1.00× | 0.84× | 1.28× | 2.08× | 0.43× |

### p95 time in ms · lower is better

| Operation | React | Vue | Svelte | Solid | Kasper |
| --- | ---: | ---: | ---: | ---: | ---: |
| First mount, 1,000 | 19.51 | 21.95 | 16.80 | 11.43 | 27.31 |
| First contentful paint, 1,000 | 83.27 | 99.89 | 80.68 | 83.77 | 88.64 |
| Remount, 1,000 | 11.30 | 13.25 | 9.42 | 5.49 | 23.73 |
| Mount, 10,000 | 87.89 | 111.13 | 79.32 | 50.80 | 179.45 |
| Change one name | 0.542 | 0.043 | 0.043 | 0.019 | 0.129 |
| Change every tenth name | 1.52 | 1.00 | 1.79 | 0.250 | 1.25 |
| Change all names | 4.23 | 6.74 | 1.84 | 1.87 | 2.80 |
| Append 1,000 | 12.74 | 12.65 | 9.86 | 7.59 | 30.42 |
| Swap two | 4.53 | 1.39 | 0.600 | 0.265 | 9.37 |
| Reverse | 3.39 | 2.33 | 43.95 | 1.28 | 8.37 |
| Remove one | 1.84 | 0.535 | 0.415 | 0.135 | 6.62 |
| Clear remaining 999 | 5.04 | 2.18 | 0.920 | 1.07 | 6.59 |
| Mount and unmount, 1,000 | 11.06 | 13.16 | 8.72 | 5.28 | 26.65 |

### Bundle and JavaScript heap

| Operation | React | Vue | Svelte | Solid | Kasper |
| --- | ---: | ---: | ---: | ---: | ---: |
| Package version | 19.3.1 | 3.5.47 | 5.60.2 | 1.9.21 | 0.3.25 |
| Fixture JS, gzip KiB | 67.74 | 25.50 | 23.82 | 6.05 | 19.28 |
| Mounted heap delta, KiB | 1790.89 | 2626.29 | 1566.46 | 1238.20 | 1884.24 |
| Heap change after five cycles, KiB | 60.67 | 21.33 | 43.48 | 38.34 | 36.66 |
