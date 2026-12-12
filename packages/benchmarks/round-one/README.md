# Rendering pass 1

Kasper old is the [original build](./before.json) from `4f016ba`. Kasper new is the build from `e575f66`. The baseline ran separately on the same machine with the same fixture. The [five-framework run](https://github.com/eugenioenko/kasper-js/blob/63f45ebc4fb47029ae1241d0b869d1fdf6ed34b6/packages/benchmarks/results.json) rotated framework order. Both runs discarded a warm-up round. See the [benchmark method](../README.md#method) for the workload and validation.

Kasper now reuses parsed expressions and defers storage for signal dependencies. Simple keyed rows refresh their bindings in order without scanning descendants. Nested structures and components still use the live DOM. A two-row swap moves only the displaced rows. Teardown snapshots children without allocating a live node list for each parent.

Time change compares new Kasper with old Kasper. Negative means less time. Both relative speed columns use the same React median, with ratios computed before rounding. Tiny single-name edits are especially sensitive to timer variation.

## Results

Chromium 151.0.7922.34 · linux · AMD Ryzen 7 6800H with Radeon Graphics · Node v24.15.0 · 30 samples per framework

### Median time in ms · lower is better

| Operation | React | Vue | Svelte | Solid | Kasper old | Kasper new | Time change |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| First mount, 1,000 | 16.16 | 18.14 | 15.36 | 10.69 | 23.63 | 22.31 | -5.6% |
| First contentful paint, 1,000 | 76.81 | 87.82 | 73.55 | 69.37 | 84.55 | 81.95 | -3.1% |
| Remount, 1,000 | 10.83 | 11.69 | 7.97 | 4.95 | 20.03 | 18.55 | -7.4% |
| Mount, 10,000 | 82.67 | 106.63 | 74.52 | 47.47 | 166.71 | 161.09 | -3.4% |
| Change one name | 0.482 | 0.034 | 0.036 | 0.012 | 0.020 | 0.020 | 0.0% |
| Change every tenth name | 0.882 | 0.833 | 1.51 | 0.210 | 0.290 | 0.255 | -12.1% |
| Change all names | 3.70 | 5.60 | 1.61 | 1.44 | 2.11 | 2.84 | +34.7% |
| Append 1,000 | 10.73 | 11.32 | 8.14 | 6.67 | 28.89 | 21.81 | -24.5% |
| Swap two | 3.89 | 1.01 | 0.522 | 0.238 | 7.51 | 2.69 | -64.2% |
| Reverse | 2.34 | 1.55 | 39.98 | 1.06 | 6.55 | 3.48 | -46.9% |
| Remove one | 1.54 | 0.305 | 0.288 | 0.090 | 5.36 | 1.74 | -67.6% |
| Clear remaining 999 | 3.05 | 1.85 | 0.592 | 0.558 | 5.57 | 3.42 | -38.6% |
| Mount and unmount, 1,000 | 10.54 | 12.49 | 8.25 | 5.08 | 24.44 | 19.55 | -20.0% |

The largest time reductions were removing one row (68%) and swapping two (64%). Initial mount remains the slowest in this group. Changing all 1,000 names took 35% longer. A separate 14-pair comparison also showed a slowdown (2.20 to 2.84 ms). In Chromium traces, a minor garbage collection lasting about 1 ms overlapped this operation on the new build. The tables include that time.

### Speed relative to React · higher is better

| Operation | React | Vue | Svelte | Solid | Kasper old | Kasper new |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| First mount, 1,000 | 1.00× | 0.89× | 1.05× | 1.51× | 0.68× | 0.72× |
| First contentful paint, 1,000 | 1.00× | 0.87× | 1.04× | 1.11× | 0.91× | 0.94× |
| Remount, 1,000 | 1.00× | 0.93× | 1.36× | 2.19× | 0.54× | 0.58× |
| Mount, 10,000 | 1.00× | 0.78× | 1.11× | 1.74× | 0.50× | 0.51× |
| Change one name | 1.00× | 13.98× | 13.49× | 40.19× | 24.11× | 24.11× |
| Change every tenth name | 1.00× | 1.06× | 0.58× | 4.20× | 3.04× | 3.46× |
| Change all names | 1.00× | 0.66× | 2.31× | 2.57× | 1.76× | 1.30× |
| Append 1,000 | 1.00× | 0.95× | 1.32× | 1.61× | 0.37× | 0.49× |
| Swap two | 1.00× | 3.84× | 7.44× | 16.37× | 0.52× | 1.45× |
| Reverse | 1.00× | 1.51× | 0.06× | 2.21× | 0.36× | 0.67× |
| Remove one | 1.00× | 5.05× | 5.36× | 17.11× | 0.29× | 0.89× |
| Clear remaining 999 | 1.00× | 1.65× | 5.14× | 5.46× | 0.55× | 0.89× |
| Mount and unmount, 1,000 | 1.00× | 0.84× | 1.28× | 2.07× | 0.43× | 0.54× |

### p95 time in ms · lower is better

| Operation | React | Vue | Svelte | Solid | Kasper old | Kasper new |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| First mount, 1,000 | 19.63 | 22.00 | 16.32 | 11.32 | 28.08 | 26.53 |
| First contentful paint, 1,000 | 85.89 | 98.46 | 83.25 | 73.07 | 91.31 | 88.08 |
| Remount, 1,000 | 12.63 | 12.13 | 8.90 | 5.95 | 23.93 | 20.36 |
| Mount, 10,000 | 89.75 | 112.76 | 79.53 | 53.37 | 177.06 | 170.10 |
| Change one name | 0.560 | 0.049 | 0.050 | 0.019 | 0.028 | 0.024 |
| Change every tenth name | 1.21 | 0.955 | 1.88 | 0.270 | 1.52 | 0.310 |
| Change all names | 4.66 | 6.94 | 1.97 | 1.65 | 2.88 | 3.74 |
| Append 1,000 | 11.88 | 12.21 | 9.48 | 7.56 | 34.34 | 24.58 |
| Swap two | 4.43 | 1.32 | 0.680 | 0.285 | 8.71 | 4.31 |
| Reverse | 3.42 | 1.92 | 41.32 | 1.21 | 8.16 | 4.75 |
| Remove one | 1.76 | 0.380 | 0.340 | 0.150 | 6.94 | 3.47 |
| Clear remaining 999 | 4.35 | 2.32 | 0.805 | 0.805 | 6.77 | 4.39 |
| Mount and unmount, 1,000 | 11.24 | 13.23 | 8.68 | 5.64 | 27.38 | 21.21 |

### Bundle and JavaScript heap

| Operation | React | Vue | Svelte | Solid | Kasper old | Kasper new |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Package version | 19.3.1 | 3.5.47 | 5.60.2 | 1.9.21 | 0.3.25 | 0.3.25 |
| Fixture JS, gzip KiB | 67.74 | 25.50 | 23.82 | 6.05 | 19.28 | 19.62 |
| Mounted heap delta, KiB | 1790.89 | 2625.17 | 1566.44 | 1238.20 | 1884.15 | 1838.14 |
| Heap change after five cycles, KiB | 60.68 | 24.30 | 43.45 | 38.34 | 36.62 | 32.94 |

## Kasper resident memory in MiB

[Ten alternating trials per build](./memory.json) each started a fresh browser. Values are median Linux proportional set size (PSS) after settling and forced garbage collection. The browser total includes the renderer. These snapshots do not measure peak allocations.

| Checkpoint | Renderer old | Renderer new | Browser old | Browser new |
| --- | ---: | ---: | ---: | ---: |
| Scripts loaded | 52.40 | 52.91 | 166.91 | 167.37 |
| 1,000 rows | 82.14 | 83.76 | 198.85 | 200.22 |
| After five additional cycles | 69.86 | 70.88 | 186.90 | 187.25 |
| 10,000 rows | 225.78 | 226.34 | 342.55 | 342.74 |
| After final teardown | 77.47 | 77.88 | 194.27 | 194.17 |

The 1,000-row renderer reading rose by 1.62 MiB. After subtracting the empty reading within each trial, the median increase for that mount was 29.90 MiB before and 30.85 MiB after. At 10,000 rows those figures were 173.55 and 173.53 MiB. The small-table increase did not scale with row count in this run. The separate JavaScript heap measurements above exclude native DOM and graphics memory.
