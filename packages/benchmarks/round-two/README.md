# Rendering pass 2

[Before](./before.json) is Kasper at `63f45eb` after the core pass. [After](../results.json) is `8e70eb7` in the five-framework run. Both runs used 30 fresh pages per build, Chromium 151 on the same Linux machine, and the [same table and checks](../README.md#method). They ran separately. Small shifts can reflect timing variation or a collection during an operation.

## Changes

- Prepare plain native elements once when building repeated rows. Clone an element with its text or first leaf, then bind in document order so a getter sees the expected siblings. Components, form controls, nested directives and mixed children keep the regular visitor.
- Share one text update callback per renderer. Each binding still owns its scope, dependencies and disposal.
- Store a lone signal subscriber directly when the signal is its first dependency. Shared signals and other dependency positions use the indexed map.

## Medians

Times are milliseconds. Negative changes mean less time or memory.

| Operation | Before | After | Change |
| --- | ---: | ---: | ---: |
| First mount, 1,000 | 23.83 | 16.96 | -28.8% |
| First contentful paint | 83.07 | 77.52 | -6.7% |
| Remount, 1,000 | 18.59 | 13.98 | -24.8% |
| Mount, 10,000 | 163.09 | 111.19 | -31.8% |
| Change one name | 0.021 | 0.020 | -3.6% |
| Change every tenth name | 0.265 | 0.265 | +0.0% |
| Change all names | 2.96 | 3.08 | +4.0% |
| Append 1,000 | 21.36 | 16.74 | -21.7% |
| Swap two | 2.25 | 2.11 | -6.2% |
| Reverse | 3.14 | 3.13 | -0.2% |
| Remove one | 1.50 | 2.36 | +57.4% |
| Clear 999 | 3.16 | 3.09 | -2.4% |
| Mount and unmount, 1,000 | 19.95 | 15.02 | -24.7% |
| Mounted JS heap, KiB | 1838.87 | 1584.40 | -13.8% |
| JS heap change across five cycles, KiB | 32.73 | 52.49 | +60.4% |

First mount took 1.48 ms longer than React and 1.97 ms less than Vue in the five-framework run. This comparison covers the table fixture with JavaScript already loaded.

Removing one row was slower. In six separate Chromium traces of the new build, the two slow removals took 2.29 and 2.41 ms and overlapped minor garbage collections lasting 0.78 and 0.69 ms. The other four took 1.50–1.58 ms. The table includes all pauses. A follow-up experiment that deferred scope allocation on keyed updates shifted much of the pause to clearing the table and was dropped.

## Process memory

[Ten alternating trials per build](./memory.json) in fresh browsers. Median Linux proportional set size in MiB after forced GC. The browser total includes the renderer. These are snapshots and omit peak usage.

| Checkpoint | Renderer before | Renderer after | Browser before | Browser after |
| --- | ---: | ---: | ---: | ---: |
| Scripts loaded | 52.79 | 52.78 | 167.17 | 167.56 |
| 1,000 rows | 83.46 | 82.09 | 199.69 | 198.75 |
| After five more cycles | 70.77 | 70.53 | 187.02 | 187.14 |
| 10,000 rows | 226.04 | 223.44 | 342.53 | 340.01 |
| Final teardown | 77.48 | 77.71 | 193.95 | 194.10 |

The higher five-cycle heap delta warranted a longer check. In a separate 75-cycle probe of the same builds, the post-GC gap between builds was 18 KiB after five cycles and 19 KiB after 75. Both returned to 14 DOM nodes and 15 listeners at each checkpoint. This covers repeated table disposal only.
