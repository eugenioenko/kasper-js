# Employee table benchmark

[Median times](#results) · [Relative speed](#speed-relative-to-react--higher-is-better) · [Raw trials](./results.json) · [Implementations](./table/) · [Latest Kasper changes and RAM](./round-two/) · [First rendering pass](./round-one/)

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
| First mount, 1,000 | 15.48 | 18.93 | 15.13 | 10.82 | 16.96 |
| First contentful paint, 1,000 | 75.48 | 90.87 | 73.42 | 68.81 | 77.52 |
| Remount, 1,000 | 10.62 | 11.67 | 7.94 | 4.98 | 13.98 |
| Mount, 10,000 | 82.26 | 105.75 | 74.43 | 47.79 | 111.19 |
| Change one name | 0.484 | 0.035 | 0.035 | 0.011 | 0.020 |
| Change every tenth name | 0.882 | 0.812 | 1.49 | 0.200 | 0.265 |
| Change all names | 3.70 | 5.22 | 1.58 | 1.42 | 3.08 |
| Append 1,000 | 11.10 | 11.24 | 8.00 | 6.62 | 16.74 |
| Swap two | 3.87 | 1.06 | 0.512 | 0.235 | 2.11 |
| Reverse | 2.32 | 1.61 | 40.13 | 1.06 | 3.13 |
| Remove one | 1.55 | 0.335 | 0.285 | 0.090 | 2.36 |
| Clear remaining 999 | 3.17 | 1.90 | 0.593 | 0.560 | 3.09 |
| Mount and unmount, 1,000 | 10.59 | 12.35 | 8.06 | 5.09 | 15.02 |

### Speed relative to React · higher is better

| Operation | React | Vue | Svelte | Solid | Kasper |
| --- | ---: | ---: | ---: | ---: | ---: |
| First mount, 1,000 | 1.00× | 0.82× | 1.02× | 1.43× | 0.91× |
| First contentful paint, 1,000 | 1.00× | 0.83× | 1.03× | 1.10× | 0.97× |
| Remount, 1,000 | 1.00× | 0.91× | 1.34× | 2.13× | 0.76× |
| Mount, 10,000 | 1.00× | 0.78× | 1.11× | 1.72× | 0.74× |
| Change one name | 1.00× | 13.94× | 13.74× | 43.04× | 24.21× |
| Change every tenth name | 1.00× | 1.09× | 0.59× | 4.41× | 3.33× |
| Change all names | 1.00× | 0.71× | 2.35× | 2.60× | 1.20× |
| Append 1,000 | 1.00× | 0.99× | 1.39× | 1.68× | 0.66× |
| Swap two | 1.00× | 3.64× | 7.54× | 16.45× | 1.83× |
| Reverse | 1.00× | 1.44× | 0.06× | 2.19× | 0.74× |
| Remove one | 1.00× | 4.63× | 5.45× | 17.25× | 0.66× |
| Clear remaining 999 | 1.00× | 1.67× | 5.35× | 5.66× | 1.03× |
| Mount and unmount, 1,000 | 1.00× | 0.86× | 1.31× | 2.08× | 0.70× |

### p95 time in ms · lower is better

| Operation | React | Vue | Svelte | Solid | Kasper |
| --- | ---: | ---: | ---: | ---: | ---: |
| First mount, 1,000 | 19.29 | 21.13 | 17.13 | 11.50 | 21.74 |
| First contentful paint, 1,000 | 81.63 | 97.59 | 81.20 | 72.97 | 85.29 |
| Remount, 1,000 | 11.77 | 13.52 | 8.71 | 5.55 | 16.25 |
| Mount, 10,000 | 86.24 | 109.05 | 85.25 | 49.79 | 116.02 |
| Change one name | 0.575 | 0.052 | 0.045 | 0.017 | 0.026 |
| Change every tenth name | 1.24 | 1.03 | 1.92 | 0.220 | 0.400 |
| Change all names | 4.78 | 6.07 | 2.03 | 1.63 | 3.51 |
| Append 1,000 | 12.90 | 12.39 | 9.55 | 7.48 | 18.28 |
| Swap two | 4.55 | 1.19 | 0.590 | 0.270 | 3.21 |
| Reverse | 3.99 | 2.10 | 42.15 | 1.15 | 5.00 |
| Remove one | 1.86 | 0.410 | 0.315 | 0.110 | 3.84 |
| Clear remaining 999 | 3.79 | 2.10 | 0.720 | 0.825 | 4.00 |
| Mount and unmount, 1,000 | 11.23 | 13.82 | 8.79 | 5.34 | 16.14 |

### Bundle and JavaScript heap

| Operation | React | Vue | Svelte | Solid | Kasper |
| --- | ---: | ---: | ---: | ---: | ---: |
| Package version | 19.3.1 | 3.5.47 | 5.60.2 | 1.9.21 | 0.3.25 |
| Fixture JS, gzip KiB | 67.74 | 25.50 | 23.82 | 6.05 | 20.57 |
| Mounted heap delta, KiB | 1790.89 | 2625.54 | 1566.49 | 1238.20 | 1584.40 |
| Heap change after five cycles, KiB | 60.68 | 21.81 | 43.51 | 38.34 | 52.49 |
