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

## Baseline

Chromium 151.0.7922.34 on Linux, AMD Ryzen 7 6800H, runtime `d434594`. Medians from 15 batches. The allocation column is a separate sample.

| Case | ns/op | Approx. JS bytes/op |
| --- | ---: | ---: |
| dom/cell | 651.9 | 48 |
| expression/cached | 52.9 | 0 |
| expression/fresh | 678.1 | 1228 |
| parser/conditional | 124.5 | 280 |
| parser/member | 58.9 | 160 |
| parser/mixed | 410.8 | 692 |
| reactivity/subscribe | 87.9 | 430 |
| reactivity/update | 89.1 | 109 |
| scanner/conditional | 368.0 | 620 |
| scanner/member | 182.3 | 294 |
| scanner/mixed | 1090.7 | 1524 |
| scope/deep | 40.4 | 12 |
| scope/local | 4.3 | 0 |
| scope/parent | 3.7 | 0 |
| template/cell | 596.0 | 528 |
| template/list | 1982.4 | 1391 |
| transpiler/cell | 2684.3 | 1382 |
| visitor/conditional | 71.4 | 0 |
| visitor/member | 38.0 | 0 |
| visitor/mixed | 360.7 | 260 |
