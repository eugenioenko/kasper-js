# Kasper core benchmarks

Run from the repository root after installing the [benchmark dependencies and Chromium](../README.md#run-locally). These local probes bundle the working TypeScript sources in memory. They skip the distribution build and leave CI unchanged.

```sh
pnpm bench:core
pnpm bench:core scanner
pnpm bench:core --before HEAD --full scanner expression
pnpm bench:core --before HEAD --full --allocations visitor/member
pnpm bench:core --output /tmp/core.json
```

Pass stage names or individual cases to filter. The default reports five timed batches per case. Use `--full` for 15. Each case warms up and calibrates its batch size, checks its result outside the timer, then reports median nanoseconds per operation and throughput. With `--before <git-ref>`, both runtimes use the current fixtures, separate pages, identical batch sizes and alternating order. Negative time changes are faster. JSON stores all samples, baseline first when present. Recheck small changes across fresh processes.

`--allocations` samples V8 allocations in an extra batch after timing. Estimated bytes per operation include validation and cleanup. Sampling can miss small allocations. These estimates exclude native DOM memory. Use [process memory](../README.md#kasper-process-memory-on-linux) to investigate resident RAM.

## What each case measures

- Scanner cases consume source, parser cases consume pre-scanned tokens, and visitor cases evaluate previously parsed trees with template signal unwrapping. Each uses a member read, a conditional and a mixed expression with operators, a comment, arithmetic and a function call.
- Expression cases compare a fresh interpreter including setup with a cached conditional. Scope cases read a local, a parent and a binding three levels up.
- Template parsing uses a cell and a keyed list template. The transpiler mounts a pre-parsed cell with a new signal into a detached list using a warm renderer. Disposal runs outside the timer. The DOM control builds equivalent static markup. Neither includes layout or paint.
- Reactivity measures signal creation with effect registration and disposal, then a separate synchronous update to one subscriber.

An unfiltered run also counts calls on fresh keyed lists after timing. At baseline, both 1 and 1,000 rows needed three scans and three parses including the loop grammar. Expression evaluations grew from 6 to 4,002. Per-call costs alone cannot explain whole-page performance.

## First core pass

Chromium 151.0.7922.34 on Linux, AMD Ryzen 7 6800H. Before is `d434594`, after is `605c819`. The table uses the median of three paired runs of `pnpm bench:core --before d434594 --full --allocations`. Each run took the median of 15 batches. Bytes are sampled JS allocations per operation. Percentages use unrounded timings.

| Case | Before ns | After ns | Time change | Before B | After B |
| --- | ---: | ---: | ---: | ---: | ---: |
| dom/cell | 628.7 | 642.1 | +2.1% | 51 | 49 |
| expression/cached | 53.5 | 49.9 | -6.8% | 0 | 0 |
| expression/fresh | 681.5 | 665.0 | -2.4% | 1200 | 1221 |
| parser/conditional | 127.8 | 126.6 | -1.0% | 282 | 275 |
| parser/member | 59.7 | 64.1 | +7.3% | 155 | 161 |
| parser/mixed | 395.4 | 402.7 | +1.9% | 681 | 681 |
| reactivity/subscribe | 88.3 | 89.2 | +1.0% | 426 | 433 |
| reactivity/update | 91.6 | 37.7 | -58.8% | 107 | 32 |
| scanner/conditional | 356.6 | 347.3 | -2.6% | 623 | 634 |
| scanner/member | 174.7 | 145.8 | -16.6% | 303 | 300 |
| scanner/mixed | 1102.3 | 946.0 | -14.2% | 1529 | 1532 |
| scope/deep | 40.7 | 40.4 | -0.9% | 12 | 12 |
| scope/local | 3.8 | 4.0 | +5.4% | 0 | 0 |
| scope/parent | 3.7 | 3.9 | +5.4% | 0 | 0 |
| template/cell | 601.2 | 568.2 | -5.5% | 516 | 428 |
| template/list | 1953.1 | 1633.3 | -16.4% | 1389 | 1192 |
| transpiler/cell | 2520.8 | 2575.7 | +2.2% | 1326 | 1341 |
| visitor/conditional | 72.3 | 59.8 | -17.3% | 0 | 0 |
| visitor/member | 37.9 | 31.4 | -17.2% | 0 | 0 |
| visitor/mixed | 365.4 | 348.7 | -4.6% | 230 | 253 |

The scanner compares ASCII character codes. The template visitor reads fixed property names directly, reducing calls to `evaluate` from 4,002 to 2,002 on the 1,000-row list. The template parser advances the column once per name. Single-callback signal flushes pop the queued function so the array can reuse its storage.

Parser, scope and DOM insertion trials did not give consistent improvements and were discarded. Identical-build comparisons varied by up to about 8% in some cases. In particular, the member parser timing rose 7.3% with no changes to its implementation. The detached cell mount showed no clear speedup. This pass did not rerun comparisons against other frameworks.

## Expression parser follow-up

After the first pass, the parser started allocating a single-entry result for the common one-expression case. It now dispatches unary operators by token type and reuses the next token when parsing calls, property reads and indexes. The existing precedence rules are unchanged.

Compared `40dbd72` with `db90eda` using three runs of `pnpm bench:core --before 40dbd72 --full --allocations parser expression/fresh`. Medians and units follow the first pass. The fresh-expression case also includes interpreter setup, scanning and evaluation.

| Case | Before ns | After ns | Time change | Before B | After B |
| --- | ---: | ---: | ---: | ---: | ---: |
| expression/fresh | 655.5 | 609.4 | -7.0% | 1192 | 1125 |
| parser/conditional | 124.7 | 88.7 | -28.9% | 277 | 212 |
| parser/member | 59.1 | 40.9 | -30.7% | 159 | 96 |
| parser/mixed | 408.3 | 295.0 | -27.8% | 669 | 628 |
