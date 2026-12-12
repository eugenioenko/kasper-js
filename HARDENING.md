# Runtime hardening

## Baseline

At `5951bd0`, the standalone production module is 16,684 bytes gzipped. The
[Chromium fixture](packages/benchmarks/results.json) records 14.5 ms to mount
1,000 rows, 2.9 ms for 500 individual updates and 852,448 bytes of retained JS
heap. Compare changes on the same host against the same workload. Keep timing
thresholds and long stress tests out of the default suite.

The five most recent successful PR workflows through #77 took a median 189 s
from run start to completion. The local unit suite took 1.5 s. Track total
workflow time separately from test time.

## Investigation queue

- Signals and scheduler. Check inconsistent diamond reads, throwing subscribers,
  cycle recovery, abort during setup and ordered watcher notification.
- Runtime ownership. Check app error isolation, failed mounts, detached events,
  nested guard order and reentrant navigation.
- Rendering. Check keyed scope refresh, structural cleanup, slots, form bindings
  and custom elements. Separate responsibilities as behavior is pinned down.
- Profile graph propagation, churn, list updates, parsing and retained memory.
  Recheck fixes independently and record remaining tradeoffs.

## Changes

- CI. Use Node 24, overlap independent checks and test the exact docs output
  used for deployment. Preserve three browser engines and serial execution of
  the packed starters that share generated types.
- #78 passed in 141 s on a cold run. Measure cache hits and later PRs before
  deciding whether the overlap is sufficient.
- Effect setup now rolls back subscriptions on failure, ignores reads after
  abort and releases abort listeners on manual disposal. Reentrant resource
  disposal and retries leave at most one live request. Both setup regressions
  failed before the fix. With these checks, 719 tests ran locally in 1.48 s.
