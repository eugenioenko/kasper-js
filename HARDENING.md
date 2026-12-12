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
- Signal propagation. Settle computeds before delivering effects, preserve watcher
  order and drain healthy subscribers before surfacing failures. Recover from
  cycles and cap recursive writes independently of batch size. Local checks
  passed for a chain of 20,000 computed values, 5,000 effects with 5,000 batched
  writes and independent randomized graph probes. The normal suite took 1.46 s
  for 724 tests. In a local Node 24 probe against the baseline, 25,000 batched
  diamond updates fell from 44 to 32 ms, but 1,000 updates through a 100-node
  chain rose from 27 to 33 ms. Profile dependency tracking next.
- Error ownership. A shared signal changed by a second app now reports component
  effects and watches to their own app, including asynchronous failures. A bad
  render task or hook no longer drops its siblings. Strengthened existing
  scheduler and error tests without increasing the number of cases.
- #81 split cross-browser setup from Chromium integration checks. The first
  two PR workflows with this layout took 84 and 89 s. Both jobs gate Pages.
- Signal dependencies now reuse the common ordered prefix of each run. Only
  active edges can invalidate an observer. A separate queue marks potentially
  affected branches before evaluation, including paths that disagree in length.
  Mid-batch reads settle only their upstream graph. A stable branch must retain
  identity when a sibling changes. Stress probes stay outside the test suite.

### Signal probe

Run `node packages/benchmarks/signals.mjs` or supply paths to multiple built
ES modules. Local Node 24 medians in milliseconds, nine measured trials after
one warmup. The standalone production runtime is about 17.25 KiB gzipped after
the correctness changes, slightly over the 17 KiB aim. Keep profiling.

| Workload | Baseline 5951bd0 | After #82 | Reuse dependencies |
| --- | ---: | ---: | ---: |
| 25,000 writes, single effect | 4.62 | 5.73 | 3.38 |
| 1,000 writes, 100 computed values in series | 27.60 | 31.26 | 15.38 |
| 1,000 writes, 100 effects | 15.42 | 12.12 | 3.43 |
| 25,000 diamond updates | 36.44 | 30.42 | 17.75 |
| 25,000 pairs of batched diamond writes | 43.09 | 30.73 | 18.90 |
- Mounting. Root, routed, child and lazy components share rendering and scope
  restoration. Failed constructors and mounts release subscriptions. Teardown
  tolerates sibling removal. The Vite check now exercises a throwing runtime
  edit followed by a successful edit, including child state recovery.
- Routing. Run enclosing guards in order before the innermost guard. Recheck
  navigation ownership between awaits and around teardown. Adversarial probes
  covered missing checks, a denied redirect during destruction and redirects
  from a child before later siblings mount. Replaced timer waits with microtasks.

### Interactive rows

`node packages/benchmarks/rows.mjs` measures 1,000 keyed rows with labels,
buttons, static attributes and event handlers. Pass built module paths for an
alternating comparison. Medians of seven local Chromium samples exclude paint.
The heap measurement follows forced collection with the list mounted. Update
and reverse timings average ten changes per sample.

| Workload | After #85 | Node-owned cleanup and static binding fast paths |
| --- | ---: | ---: |
| Mount | 24.8 ms | 21.6 ms |
| Retained JS heap | 2,830,052 bytes | 1,324,528 bytes |
| Replace one row | 10.49 ms | 3.64 ms |
| Reverse | 10.79 ms | 4.38 ms |
| Clear | 6.2 ms | 5.7 ms |

Removed branches release refs, event handlers and attribute bindings even after
an attribute was removed. Keyed refresh re-collects structural dependencies.

### Keyed reconciliation

- #87 moved browser checks into the matching Playwright image to avoid apt
  failures. All three engines passed in a 60 s job. The other job took 91 s.
- A single ordered map now captures pending row scopes and keys. Nested
  structural effects refresh their own children. Wrapperless keyed rows move
  as a range and retain identity. A failing group case replaced a redundant
  shallow mutation case, keeping the local suite at 731.
- Alternating Chromium medians against #86 on the same interactive fixture
  were 3.69 → 2.44 ms for a single replacement and 4.55 → 2.83 ms for
  reversal. Mount was 21.5 → 21.0 ms, retained JS heap stayed near 1.33 MB
  and clear was 5.6 → 5.8 ms. No consistent teardown speedup.
- Follow up on detached lazy hosts, failed import retries, keyed argument and
  local variable refresh, slot ownership, form retargeting, option lists and
  cancellation during resource replacement.

### Lazy host ownership

- #88 passed both jobs in 79 s from job start. Review also caught teardown
  during initial list creation. Registering disposal before the first row
  mounts prevents detached sibling effects in keyed and unkeyed lists.
- Pending lazy imports share a set of live hosts. A host can unsubscribe
  before the import resolves. An import failure clears its entry once before
  reporting, so a handler can retry safely. Recheck ownership around fallback
  and real component hooks and never reuse a removed lazy row. The four
  replacement tests failed on #88, then passed locally. The full suite now
  takes about 1.55 s for 730 tests.

### Resource disposal

- Cancellation during replacement must not lose automatic dependencies.
  Report observer errors to the owner without changing the settled result,
  including updates during teardown.
- Run `node --expose-gc packages/benchmarks/retention.mjs` with optional
  module paths. The Node 24 probe holds a pending promise across disposal,
  with an abort listener and a previous value that reference the owner.
  #89 retained 1,000 of 1,000 owners until settlement. The detachable request
  callback retained zero in both development and minified builds. After
  settlement both versions retained zero. Keep GC probes out of CI.
- Synchronous exceptions from a computed during a caller's signal write
  (including retry) still propagate after the signal queue drains. Async
  completion and teardown have no initiating caller to receive them.

### CI timing follow-up

The five successful PR runs #86–90 took 91, 95, 97, 96 and 72 s from
workflow start, median 95 s including queue time. #89 spent 9 s installing
pnpm before Node setup. Use Node 24's Corepack and separate caches for the
full and filtered installs. Verify the committed production module against
a fresh build so the browser job can run the same bytes without rebuilding.
Move lint and the benchmark smoke check there. Four non-DOM suites now use
Node directly. Local suite duration was 1.44 s with isolation preserved.

### Form binding ownership

- #91 passed in 84 s from workflow start, including a cold cache.
- Move control synchronization into `src/controls.ts`. Clear invalid write
  targets and discard unfinished input when the target changes during IME
  composition. Apply selections after option updates and before render hooks.
  Existing tests now combine dynamic controls and replacement scenarios.
- Chromium and Firefox probes verified keyed, unkeyed, grouped and multiple
  selections. One hundred writes in a tick now perform one mutation per
  shorthand attribute. The suite took 1.42 s for 731 tests. At 18.1 KiB
  gzipped the runtime remains below the 19 KiB gate but exceeds the 17 KiB
  aim. Profile duplication before taking further size tradeoffs.

### Template classification

Classify template attributes once for repeated rows and keep scope and slot
ownership per instance. Slot names are literal keys, including dotted names
and `constructor`. Keep visitor dispatch and invalidate stale classifications
when consumers edit the public template tree. Chromium review covered
attribute replacement, edits, reordering, removal and tag changes.

Alternating local medians on the interactive fixture, including the original
build in the same run. These are workload-specific results. Caching costs a
small amount of retained memory per distinct template.

| Workload | 5951bd0 | #92 | Cached classification |
| --- | ---: | ---: | ---: |
| Mount | 28.3 ms | 22.1 ms | 19.2 ms |
| Retained JS heap | 2,960,704 B | 1,345,632 B | 1,364,964 B |
| Replace one | 12.56 ms | 2.76 ms | 2.33 ms |
| Reverse | 13.67 ms | 3.43 ms | 2.73 ms |
| Clear | 5.7 ms | 6.6 ms | 5.2 ms |

### Dynamic attributes

- A mounted writer now owns the static base for `@style` and documented
  object-form `@attr` bindings. Replacing styles and removing object keys
  restores the original markup. Keep `@class` replacement semantics and
  use object bindings for merging. Keep one owner for each dynamic name.
- The two regression cases failed on #93. Chromium and Firefox probes covered
  1,000 separate style updates, option replacement and restoration of static
  attributes. The suite took 1.45 s for 731 cases. The last five successful
  PR runs through #93 took a median 84 s including queue time.

### Parsing and render probes

Run `node packages/benchmarks/render.mjs` with optional production module
paths. Chromium medians, seven fresh pages per build after one warmup. Each
page warms up with 2,000 child mount/teardown pairs before a second measured
batch. No growth in DOM node or listener counts after GC. Heap deltas include
JIT and caches. Follow up on retained abort signals from disposed children.

| Workload | 5951bd0 | #94 | Avoid repeated delimiter slices and argument arrays |
| --- | ---: | ---: | ---: |
| Parse 100 copies of a 100-element template | 62.9 ms | 63.6 ms | 25.9 ms |
| 100,000 evaluations of a parsed expression | 9.0 ms | 9.2 ms | 9.3 ms |
| Render 150 nested sections 50 times | 12.9 ms | 12.8 ms | 12.7 ms |
| Dispatch 5,000 clicks | 11.4 ms | 12.0 ms | 11.4 ms |
| 2,000 child mounts and teardowns | 42.1 ms | 43.8 ms | 42.6 ms |
| Heap change during measured churn | 840 B | 10,828 B | 10,900 B |

The empty comment case lost the next element before the fix. Independent
differential review compared 12,935 inputs, including 8,741 malformed cases.
Only the intended empty-comment cases changed. No new default tests.

### Reentrant mounts and retained abort signals

- #95 passed in 73 s. Its churn probe showed no net DOM growth for ordinary
  teardown. Saving the first child's abort signal from each cycle exposed
  a different result. In Chromium the abort reason's stack could retain the
  entire array passed to `forEach`. Explicit loops avoid that reference.
- The updated opt-in churn probe saves those signals. Comparing against #95
  after GC, the measured 20 cycles went from 6,000 retained nodes and 705,380
  bytes to zero nodes and 21,156 bytes. Listeners stayed at zero. Heap bytes
  include the deliberately retained signals.
- Coalesce renders requested by child hooks. A newer root mount supersedes
  work from older constructors, teardown and bindings. Stop late effects,
  avoid duplicate render hooks and keep error-handler reads untracked.
  Two new lifecycle cases failed before the change. Independent checks also
  covered replacing a root during argument, attribute and text evaluation.

### Dynamic dependency stress

- #96 passed in 73 s. The median of the five successful PR runs through
  #96 was 74 s including queue time.
- A valid reversal of a dependency could trigger a false cycle. Walking old
  clean dependencies recursively also lost updates on a 10,000-node branch.
  Validate iteratively, stop checking old inputs once reevaluation is needed
  and notify readers of distinct failures across batch reads. Run
  `node packages/benchmarks/signals.mjs --stress` for the long branch.
- Review covered 51,700 randomized batches, 1,500 cycles and graphs up to
  50,000 deep. A wholesale graph reversal can still require nested JavaScript
  calls to discover completely new inputs. Limit simultaneous nested pulls
  to 512 and report an error while draining the queue. Probes with 513 to
  10,000 switched dependencies recovered, including unchanged leaves and
  callbacks catching errors. The existing 100-step bound for effect writes
  also limits long acyclic effect pipelines. Review that separately.

### Browser build size

- #97 passed both CI jobs. The resulting 19,366-byte gzip build left 90
  bytes under the size gate. Native ES2020 optional chaining, a shared
  scanner token name/ID table and removal of an unused parser method
  reduced that to 18,482 bytes. No property mangling or budget changes.
- Compared 9,030 scanner inputs against #97 including every printable
  ASCII pair. Tokens and errors matched. Alternating Chromium render
  runs measured 43.3 → 42.8 ms for churn, 25.3 → 26.6 ms for parsing
  and zero retained nodes or listeners in either build.
- Review found that the lookup initializer survived tree shaking in
  signal-only consumers. Marking the local table factory pure reduced
  the esbuild signal-only example from 3,592 to 3,522 bytes versus #97.
  The internal token type now describes the exact numeric ID union.

### Feedback and long pipelines

- #98 passed in 89 s including queue time. A valid 500-stage effect
  pipeline failed at the old depth limit. Trace writes across queued
  callbacks, following pure computed edges without adding new links.
  Check repeated writes against the same chain, so independent callbacks
  in a batch and long pipelines sharing a progress signal can finish.
- Local probes covered 50,000 stages, 5,000 batched notifications,
  alternating writes, 500 independent value corrections and a watcher
  replacing itself. Two watchers feeding each other now stop with one
  report per watcher. Keep the branching probe in the opt-in stress run.

### Expression writes

- #99 passed in 80 s. Review found two follow-ups for pathological
  graphs. A 10,000-stage chain writing the same observed sink at each
  stage took 249 ms due to repeated ancestry walks. Two interleaved
  recursive roots can report the same loop more than once.
- Updating `rows[i++]++` or `rows[i++] += 5` evaluated the index twice.
  Reuse the resolved receiver and key, read scope getters once and
  support the documented remainder assignment. The interpreter still
  records AST results. Updates no longer dispatch synthetic setter
  nodes or repeat nested visitor calls for the resolved target.
- Compared 120 mutations with JavaScript, including numeric strings,
  BigInt and chained assignments. Chromium measured 10.5 → 7.2 ms for
  100,000 evaluations. Review also found that an event handler assigning
  a plain variable writes to its temporary scope. Address separately.

### Event bindings and callback scopes

- #100 passed both jobs. Moved event modifiers and listener lifetime out
  of the transpiler. Filter before consuming `.once`, remove before user
  code can dispatch again, and preserve colons in custom event names.
- Events and arrows now assign to existing local or component bindings,
  respecting callback parameters, local declarations and component
  ownership. Chromium and Firefox previously produced [4, 5] after two
  indexed clicks and lost the filtered listener. Both now produced [3, 7],
  fired once and ignored stale nodes. No new test cases. The Chromium
  churn probe still found zero retained listeners or nodes.

### Optional chains and invocations

- #101 passed in 76 s. Short-circuit only continuous optional chains.
  Preserve method receivers in grouped and piped calls. Lists, function
  arguments and constructors now share spread handling. As with updates,
  an interpreter subclass may see fewer nested visitor callbacks.
- Verified 165 call and member-access cases against JavaScript, including
  side effects before invalid calls. The first pass regressed 100,000
  evaluations from 7.9 to 10.4 ms. Keeping a direct variable lookup for
  ordinary properties restored the 7.9 ms median in interleaved Chromium
  probes. Replaced duplicate tests to keep suite size unchanged.

### Expression grammar

- #102 passed in 71 s. Replaced eight overlapping operator parsers with
  a precedence table. Fixed remainder, comparison and bitwise precedence,
  keyword properties, constructor chaining and incomplete loop validation.
  Loop diagnostics now use the current expression's source.
- Review compared 2,890 mixed operators with JavaScript. Preserved
  existing optional constructor syntax and malformed key diagnostics.
  In Node 24 a 50,000-iteration parse of a pre-scanned conditional took
  171 → 133 ms. Verified the table drops out of signal-only builds.

### Scanner

- #103 passed in 73 s. Centralized token emission and column tracking,
  including multi-character operators and comment delimiters. Replaced
  repeated keyword capitalization with one lookup in a case-folded table.
- 90,000 scans of mixed expressions in Node 24 took 111 → 75 ms. Matched
  29,169 differential inputs apart from corrected columns. Independent
  review verified offsets and token data across 832,950 combinations.
  Verified signal-only package consumers drop the scanner tables.

### Keyed component arguments

- #104 passed in 83 s. Same-key replacement used to leave computed
  values, effects and requests subscribed to old inputs. Track individual
  argument replacements only in keyed components using those observers.
  Keep snapshot reads out of the structural effect. Batch a reused subtree
  so forwarded values settle before callbacks. Direct watches stay bound
  to the specific signal supplied by the caller.
- Chromium and Firefox, including independent nested probes, showed only
  consistent pairs (1, 2), (2, 4), (3, 6). Verified failure ownership,
  projected slots, recovery, request cancellation and teardown. A retained
  computed closing over a disposed component kept its callback alive.
  The optional retention probe now measures 1,000 → 0 such owners.
- In interleaved Chromium row runs, mount medians were 19.2 ms for both
  builds, update 2.29 → 2.31 ms and reverse 2.57 → 2.64 ms. Reused the
  existing keyed lifecycle test. HMR and signal stress checks passed.

### Keyed local declarations

- #105 passed in 105 s including a 19 s queue. The five-run PR median
  through #105 was 76 s. The `@let` follow-up refreshes declarations in
  document order, including when there is no host element. A row changing
  A → B → C kept reporting A on clicks and showing stale projected content.
  Chromium and Firefox now show the current values, preserve the original
  button and ignore it after removal. Extended an existing nested loop test.
- Review caught stale sibling references and a failed initializer falling
  through to the parent signal of the same name. Use lexical declaration
  scopes and keep undefined locals shadowing the parent. Verified in both
  local engines that invalid rows cannot write to the previous or parent
  signal and that a valid replacement restores editing.

### Custom element reconnects

- #106 passed in 69 s. Mount once across synchronous moves and restore a
  widget torn down by an enclosing app. A disconnect cleanup must leave
  a new mount intact when a destroy hook reconnects the widget.
- Chromium and Firefox covered repeated moves, external teardown, updated
  attributes, reconnect during teardown and abort during mount. Review
  found and bounded a microtask retry loop for self-aborting moves.
  The adapter continues to own the element's light DOM. A separate app
  mounted into the very same widget root can be displaced on reconnect.

### Observer memory

- #107 passed in 73 s. Allocate independent subscriber and watcher
  collections on first subscription, release them after the last removal,
  and detach callbacks from retained watcher disposers. Maintained the
  original function receiver and queued cancellation behavior.
- Node 24 forced-GC medians across five samples, bytes per object. 40,000
  unused signals 391 → 48, the same signals under one shared effect
  402 → 242, and 20,000 computed/input pairs 1,529 → 1,025. Reversing
  benchmark order put 25,000 diamond updates at 18.8–24.2 ms before
  and 19.0–23.2 ms after. The optional retention probe holding 500
  stopped or aborted watcher handles kept 1,000 sources and captures
  alive before the change and none afterward.

### Renderer expression ownership

- #108 passed in 70 s after correcting the playground inspector to count
  absent collections as zero. It reads private signal fields.
- Move the bounded syntax cache into the rendering interpreter. Standalone
  evaluation still records results. Both interpreters share placeholder
  evaluation, including string conversion of nullish results.
- Chromium and Firefox counted 100 → 0 scans after mount for 100 signal
  writes to a backtick binding. Extended the existing browser burst check.
  Keyed fixture mount 19.7 → 18.6 ms, reverse 2.71 → 2.89 ms and retained
  heap near 1.32 MB in both runs. Component churn left zero nodes/listeners.
- Review caught a subclass collision with parse(). Kept the previous
  templateParse name and visitor return type. Computed symbol methods
  pulled the parser into signal-only bundles, so avoided those too.
  The esbuild signal-only probe remains about 3.9 kB gzip.

### Keyed conditional state

- #109 passed in 63 s. Preserve the active branch on keyed refresh,
  refresh its lexical bindings and move rows with moveBefore where
  available. Older engines keep insertBefore and can still lose focus.
  Non-keyed branches retain remount semantics for snapshot props.
- Chromium and Firefox retained input identity, focus and selection
  across a swap of ordinary and wrapperless rows. Mounts fell from four
  to two, with no premature teardown. Extend existing browser and lazy
  checks. Independent review prompted rollback of partial fragments,
  retry after failed lazy imports/mounts through slots, and stopping
  grouped moves when a custom element replaces its own root.
- Local Chromium, adding @if to the label in the 1,000-row fixture,
  before → after in ms. Update 9.77 → 5.80, reverse 10.22 → 5.25,
  mount 25.5 → 26.6, clear 7.8 → 8.7. Retained heap 2.00 → 2.03 MB.
  Preserve state despite the modest mount and teardown cost.
- Follow up on @let in alternate branches and a pending old condition
  running before its parent loop when both change in the same batch.

### Alternate branch declarations

- #110 passed in 90 s. Evaluate @elseif and @else locals in their own
  scope before testing the condition and reuse it for the body. The first
  @if retains the usual sibling declaration rules. A failed selection
  clears its controls to prevent writing through stale bindings.
- Reproduced a same-key edit overwriting a parent signal in both Chromium
  and Firefox. Added one form regression. Review extended failure checks
  to plain and unkeyed inputs. After an invalid selection both engines
  detached the stale input, retained the original signal and recovered.
  Throwing computed conditions report the actual directive once.

### Expression parsing

- #111 passed in 69 s. Share comma and spread handling across arguments,
  arrays and objects. Consume primary tokens once and reuse the arrow
  parameter probe. Tighten diagnostic wording while preserving codes.
- Across 46,707 independently generated expressions, differences were
  confined to invalid empty indices. Previously items[] made an AST with
  a null key and failed reading accept at evaluation. Now it reports
  K004-3 at the bracket. Extended one invalid-expression check.
- Node 24 local 50k parser-only medians 123–134 → 111–112 ms. Chromium
  render fixture parsing 28.4 → 25.9 ms. Moved recursive object values
  out of a helper after review found stack pressure at extreme nesting.
  Warmed V8 handled at least 1,600 levels in both builds. Browser stack
  limits still apply. Production gzip 19,375 → 19,104 bytes.

### Scheduler failure containment

- #112 passed in 84 s. Simplify tick scheduling and isolate each component
  update, including lifecycle property reads. Handle rejected queued
  hooks, callbacks and error handlers without delaying other renders.
- In Chromium and Firefox a null-prototype throw, hostile proxy, throwing
  handler lookup, logger or abort accessor could permanently strand a
  second app at 0. All eight probes (also covering tick failures and
  rejections) now let it render 1 then 2 and complete both ticks.
  No uncaught page errors. Added one microtask-only regression.
  Keyed update 2.19 → 2.11 ms, reverse 2.53 → 2.57 ms locally.
- Follow up on decoration of thrown values in shared reactive bindings
  and rejected promises outside the queued lifecycle.

### Binding diagnostics

- #113 passed in 81 s. Extract error decoration from the transpiler
  and share scope restoration for keyed refreshes and effects. Formatting
  and recovery callbacks do not subscribe the binding to more signals.
- A writing app received an event error instead of the reading app's
  render failure for all four Chromium and Firefox repros. Null-prototype
  objects, throwing message getters, proxies and frozen Kasper errors now
  reach the reader with the original cause, directive and line number.
  A failing source metadata getter can still prevent location reporting.
  Added one synchronous regression and rechecked computed error counts.

### Pending callbacks

- #114 passed in 79 s. Share rejection handling across events, lifecycle,
  ticks, watchers and effects. Watcher/effect tracking excludes thenable
  inspection. A custom thenable is read once. Ordinary synchronous object
  results skip promise creation (25k component effects about 4 ms versus
  26 ms when awaiting every object).
- Two layers of weak keys attach a rejection reporter to a live owner
  and promise reaction. Avoid closures capturing a row or owner when
  minification inlines helpers. A late failure still reaches a reachable
  owner, including after teardown. If the owner has been collected the
  reaction is inert. Engines without WeakRef keep a strong reference
  until settlement. User code can independently retain its captures.
- Extended the optional retention probe and existing async event test.
  Disposed pending-effect owners 500 → 0 in the Node production build.
  Chromium released 80 removed rows and their buttons while routing all
  80 late errors to the live app. Chromium and Firefox had five unhandled
  rejections before and none after for the lifecycle and watcher fixture.

### Tree-shakable diagnostic codes

- #115 passed in 82 s. Use named internal error code constants and a
  type-checked public table. Keep explicit keys to preserve order and
  plain-object behavior. Mutating the readonly table from JavaScript no
  longer rewrites diagnostics inside the framework.
- Production gzip 19,389 → 19,291 bytes. Local esbuild gzip, signal only
  4,103 → 3,643, TemplateParser only 2,956 → 2,515, standalone code
  table 664 → 754. Namespace and spread alternatives changed order or
  pulled the full table back in. Preserved all 27 entries and compared
  formatted messages at 108 line/column combinations per code.

### Expression parser cursor

- #116 passed in 62 s. Return the consumed token from match and advance.
  Share unary dispatch and avoid re-reading the previous token for
  assignments, constructors and optional calls. Keep the EOF cursor fixed.
- Independent comparison of 40,000 generated parse and foreach cases
  found no changes in trees or diagnostics. Local 50k parses of the same
  tokens took 116 ms both ways. Gzip 19,291 → 19,266 bytes.

### Matching interpolation delimiters

- #117 passed in 76 s. The HTML parser, renderer and Vite checker now
  agree on nested object braces, quotes, backticks and scanner comments.
  Check template expressions without executing them. The plugin retains
  the regex fallback with older peers.
- Backtick strings now evaluate documented `${expr}` syntax. Keep
  `${{price}}` as currency and ordinary HTML dollar text literal. Insert a
  space before an object in a dollar expression. Unclosed expressions now
  report K003-1, including same-line closers hidden by a line comment.
- Chromium and Firefox agreed on 14 probes including reactive edits.
  Independent comparisons covered 10k generated expressions, 10k HTML
  samples and scanner comments. Local render benchmark parsing 25.1 →
  20.9 ms against #116, including deferred formatting of EOF diagnostics.
  Gzip 19,266 → 19,441 bytes. CI caught generic EOF errors masking
  K002-1 and K002-2. Preserve both scanner codes in interpolation.

### Synchronous mount isolation

- #118 retry passed in 69 s. A nested mount could roll another app's DOM
  back to a queued value or throw its binding error into the new app.
  Give each mount an identity. Only its own bindings inherit synchronous
  writes. A child asked to render again during that same mount shares it.
- A blanket signal batch broke constructor effects, synchronous fallbacks
  and recursive prop detection. Discarded it. Reuse task map entries to
  mark completed writes and the existing scope restoration for slots.
- Local Chromium and Firefox covered both write orders, conditionals,
  keyed rows, errors and cross-app mounts. Independent review checked
  manual sibling and foreign renders. Row timings varied between runs,
  with about 8 KiB added per 1k interactive rows. Gzip 19,451 bytes.

### Operator scanning

- #119 passed in 80 s. Define operator spellings alongside their existing
  token IDs. Use a character-code prefix tree for longest matches, including
  both arrows. Separate numeric constants grew the bundle, and a string-keyed
  tree was slower in the operator-heavy Chromium probe.
- Independent differential testing matched 68,156 inputs including 41,383
  errors and their locations. On the final build, 90k mixed scans in Node
  took 80 → 70 ms. Chromium 45k scans took 21.4 → 20.2 ms and Firefox
  40 → 34 ms. Signal-only imports still omit the scanner. Production gzip
  19,451 → 19,368 bytes. Existing scanner tests cover the spellings.

### Lazy failures inside keyed rows

- #120 passed in 73 s. Failed imports could leave fallbacks indefinitely.
  Failed component mounts could leave blank nested rows. Retry the nearest
  affected row or conditional on its next update, preserve healthy siblings
  and ignore failures in temporary fallback descendants for retry purposes.
  Keep ownership through hot replacement and invalidate edited lazy templates.
- Reuse node disposal for lazy teardown. Treat void fragments separately
  from concrete hosts. Collect the first row creation failure until the
  remaining live rows have refreshed. Initial mounts still roll back.
- Chromium and Firefox recovered after load and mount failures in four
  shapes. Independent review verified projection and actual hot edits.
  Bound repeated loader rejection notifications per renderer and registry
  entry to 100 attempts until the next timer. A second app still saw its
  first error, and the original app could retry successfully later. This
  does not cover an async error handler repeatedly recreating a broken
  eager component. HMR rollback still needs a check on later remount.
- Local 1k rows retained 1.34 MB both ways. Update 2.09 → 2.11 ms, reverse
  2.49 → 2.71 ms in a sample. Production gzip 19,448 bytes.
- A pending loader retained its first detached host through the inlined
  unsubscribe closure in the production bundle. Binding Set.delete directly
  released all 400 tracked references before settlement, previously 3 held.

### Syntax tree generation

- #121 passed in 62 s. Running the old generator would drop arrow,
  pipeline and spread nodes plus constructor arguments and the optional
  call flag, and revert postfix targets to names. Generate both visitor
  families together and fail CI on drift. The check took 23 ms locally.
  Regeneration leaves both sources and all compiled files byte-identical.
- Review rejected a first attempt to generalize the parent parameter of
  accept. Existing custom nodes must still type-check.

### Structural render types

- #122 passed in 74 s. Type structural parents as DOM nodes or comment
  ranges. Parameterize the generated node and visitor classes with a DOM
  default, keeping the original method signatures for custom nodes. This
  removes the double casts on conditional and loop rendering.
- Independent strict TypeScript fixtures checked old structural nodes,
  custom subclasses, contextual visitors and extracted parameter types.
  Generator, type-check and 746 tests passed. Production JS unchanged.

### Implicit option values

- #123 passed in 84 s. A label change inside a conditional or list could
  leave selection inconsistent with the model. Locate the option by its
  DOM ancestry and reapply selection on the owning select after updates.
  Extended the existing browser form check without adding page loads.
- Chromium and Firefox passed six grouped and ungrouped cases with direct
  text and six with nested spans. Independent review also exercised multiple
  selection, slots and changing bound signals. No retained listeners or
  nodes in the churn probe. Production gzip 19,455 bytes.
- Running closest() for every dynamic text node added 3.6 ms in a
  Chromium 2k-row mount at depth 150. Mark select descendants weakly
  so ordinary text and conditionals skip the ancestor walk.
- #124 passed on retry in 88 s. At depth 150 the final comparison was
  6.5 → 6.5 ms in Chromium and 11 → 10 ms in Firefox. Correctly syncing
  2,500 implicit labels costs 5.45 → 6.65 and 4 → 5 ms respectively.
  Both engines passed 504 selection combinations each.

### Ownership after teardown

- Keeping 25 removed children, abort signals or component computeds alive
  pinned 25/25 parents. Keeping children also pinned the rows. Move slot
  projection to the live render scope, restore the interpreter after direct
  transpilation, release disposed observer options and materialize the
  AbortError stack before cancellation to avoid retaining V8 receivers.
  Share component parsing across mount paths without a long-lived parser.
- Chromium and Node probes now retain 0/25 in each group. Chromium also
  released parents with retained resource handles or request signals.
  The opt-in render benchmark now checks the owner after teardown. Churn
  of 2,000 children took 44.1 → 37.8 ms with zero node or listener growth.
- Review caught premature slot removal during descendant teardown. Keep
  slot arrays readable without the internal scope property. Manual visitor
  calls after transpile no longer implicitly reuse its entity. Cancellation
  remains synchronous with a fresh AbortError named by the framework.
  Forwarded/aliased slots, lazy replacements, HMR and 746 tests passed.
  Production gzip 19,454 bytes.

### Development hot replacement

- #125 passed in 80 s. If the second host failed during a hot edit, the
  first and newly mounted hosts used the failed module. Restore the live
  class, script and styles before rebuilding affected hosts from their
  original snapshots. Preserve child identity across CSS-only edits.
- Keep contexts only for tracked live instances. Cancel subscriptions on
  failed construction and when hooks supersede a host. Independent
  Chromium probes recovered all four roots after eight failed edits,
  aborted 28/28 owners and reduced retained parents and rows from 25 to
  zero. A rollback constructor can itself fail, which is reported separately.
- Extended the existing Vite check without more saves. Hot replacement,
  playground integration and production isolation passed. No runtime change.

### Operator metadata and expression parsing

- #126 passed in 86 s. Store precedence alongside operator spellings and
  public token IDs. Keep assignment and right-associative syntax separate
  to avoid lowering the recursion limit for long coalescing chains. Parse
  each call, index or property step in one loop.
- Two differential checks covered 50k generated inputs plus 38,333 syntax
  and scanner cases and 4,805 evaluations including side effects. No
  differences. A 45k mixed parse run measured 21.8 → 21.7 ms in Chromium
  and 61 → 62 ms in Firefox. The Node 90k scan probe measured 68 → 68 ms.
  Type check, lint, HMR, stress and 746 tests passed. Gzip 19,343 bytes.

### Signal queue simplification

- #127 passed in 77 s. Drain derived updates, one effect or one notification
  in priority order. Drop the extra watcher callback copy on registration.
  Independent differential trials matched full traces across 1,000 scenarios
  of 20 rounds each, including failures, aborts and nested writes.
- Stress, retention and 746 tests passed. Gzip 19,322 bytes. The Node chain
  probe improved about 1.5 ms, while batches cost 1–2 ms more. Browser
  batch medians overlapped in Chromium (16.8–17.4 → 16.7–18 ms) and
  improved slightly in Firefox (46–47 → 45 ms). Firefox fanout took 9 ms
  instead of 8. No consistent speedup across workloads.

### Structural update ordering

- #128 passed in 79 s. An invalidated condition or row could read discarded
  data before reconciliation, reporting spurious errors and moving the
  caret. Consult both reactive and DOM queues before refreshing descendants
  or committing writes. Preserve subscriptions if the scheduler cancels work.
  Keep first renders synchronous. Clear stale rows on failed key evaluation.
- During removal, suppress reads triggered by teardown hooks and visit each
  node in a snapshot once, even if custom elements reinsert themselves.
  Event handlers still target the committed DOM until the tick finishes.
  Blanket suppression lost real keystrokes when handlers updated the list.
  A separately scheduled child lifecycle hook may still run before parent
  teardown. Shortened the keyboard alias table using existing literal matching.
- Independent review covered 1,999 nested batches, canceled renders, slots,
  HMR, lazy imports, teardown and 192 structural permutations plus 425
  keyboard cases per local engine. Both regression checks failed before the
  fix. Chromium, Firefox, HMR, type checks, lint and 747 tests now pass.
- Chromium 1k conditional rows took 24.7 → 24.8 ms mount, 4.38 → 4.57 ms
  update, 4.31 → 4.51 ms reverse and 2.07 → 2.11 MB retained heap. Simple
  row mount varied more (19.8 → 22 ms on the last comparison). Kept the
  queue lookup over a faster counter to avoid a second pending-state cache.
  Production gzip 19,448 bytes, no retained owners in the removal probe.

### Diagnostic table generation

- #129 passed in 76 s. Define the public codes once and generate the
  internal named constants with the existing checked source generator.
  Keep those constants independently removable by bundlers and let the
  production minifier inline single-use codes. Simplify excerpt formatting.
- Public code order, descriptors, readonly types and diagnostics matched
  in 19,712 independent development and production comparisons. The 35
  error-lab cases, 747 tests and Node 24 generation check passed. Gzip
  19,448 → 19,351 bytes. A signal-only Rollup import dropped 30 bytes.

### Stalled guards and resource cancellation

- #130 passed in 75 s. A pending guard retained 25/25 discarded applications,
  including sibling controls. Await inside a cancellable visit and release
  route, guard and router references on navigation, destruction or abort.
  Keep the initial parent guard list, guard receiver and microtask timing.
  As declared, parentGuards uses indexed array order. An overridden custom
  iterator on an array is no longer used.
- Keeping manually canceled resource signals also retained 25/25 owners
  via lazy exception stacks. Share cancellation handling with components.
  The AbortError message is now "Operation aborted". Simplified the
  render-time handler warning without removing the check.
- Review caught redirects from route property getters, replaced parent
  lists and suppressed abort events. Chromium now retains zero owners in
  five routing and eight resource probes, including never-settling guards.
  Added a combined check to the optional render benchmark and extended
  two existing tests. Chromium and Firefox races, stress retention, type
  checks, lint and 747 tests passed. Production gzip 19,435 bytes.

### Scanner token constants

- #131 passed in 88 s. Generate internal numeric constants from the
  grammar alongside the error codes. Scanner names still come from the
  same tuples. Preserve the source module's bidirectional table while
  dropping its construction from the browser bundle.
- Compared 29,169 scanner inputs with #131. The 45k scan workload took
  20.3 → 20.2 ms in Chromium and 34 → 35 ms in Firefox. A bundled
  signal-only import still excludes the grammar. Gzip 19,435 → 19,354
  bytes. Checked generation, type checking, lint and 747 tests passed.

### Pending lazy hosts and discarded registries

- #132 took 91 s. Independent review matched 43,138 token, expression
  and evaluation cases per bundle. A sample app rebundled from the
  development module shrank by 101 gzip bytes with Terser and grew by
  196 with esbuild.
- Move lazy host teardown and replacement out of the element visitor.
  Keep the import continuation separate from the first host. Lookup by
  weak entry preserves shared imports and lets a discarded registry go.
  Chromium retained 25/25 applications via pending imports before and
  zero after, including loaders that capture state. Without WeakRef the
  registry entry still lives until settlement. Extended the optional
  render benchmark to cover the combined route, resource and import.
- Review exposed stale mounts just before removal, stale keyed arguments
  and failed teardown under a form control named removeChild. Wait for a
  pending structural update before committing the host. Use native child
  removal to keep failures local. Extended the existing browser check
  which failed against #132. Both local engines passed, including 420
  mounts and disposals per engine with and without WeakRef. HMR, lint,
  type checks and 748 tests passed. Production gzip 19,452 bytes.
- A second pass caught shared imports racing a sibling's retry or
  removal. Recheck the blocking range on each deferred completion.
  Failed siblings join the pending retry until the existing per-turn
  limit trips. A runaway loader stopped after 101 attempts in both
  engines. Added one shared retry case and shortened the duplicate-key
  warning while keeping the key and guidance.

### Event sequences and shared errors

- #133 passed in 80 s. Observe each top-level event expression before
  evaluating the next. Rejections previously escaped if a later statement
  ran or threw. Reuse the listener's reporter and share error handling for
  scheduled work and teardown. Preserve the synchronous event order.
- Add binding locations to fresh diagnostics. A shared KasperError no longer
  acquires the first application's file and directive. The original remains
  available via cause. Preserve existing inner locations, avoid reading
  argument getters for suggestions and keep messages unchanged.
- Extended one test. Both local browsers passed event sequences, eight
  shared-error variations and 112 thenable checks apiece. A pending promise
  retained zero of 30 removed owners and delivered all 60 late reports to
  live owners. Keeping raw thrown errors externally can still retain V8
  stacks. Chromium 5k events took 12.8 → 12.9 ms. Type checking, lint,
  748 tests and 35 error-lab cases passed. Gzip 19,447 bytes.

### Structural binding storage and insertion

- #134 passed in 66 s. Profiling showed a preallocated event reporter
  cost ~64 KB per thousand listeners. Create it on dispatch again.
  Start each node's disposal list with its first callback. Use that list
  for structural effects too, deriving disposal from the marker instead
  of installing a wrapper before setup. The range still checks for
  teardown during setup.
- Consolidate insertion for nodes and ranges using native methods.
  Controls named appendChild or insertBefore broke the previous build.
  Extended the browser check and simplified the nested range test.
- Independent Chromium and Firefox review covered 260 keyed updates, 508
  mounts and disposals, and 24 reentrant replacements per engine. All 748
  tests passed. Heap for 1k rows fell 1.42 → 1.22 MB, conditional rows
  2.16 → 1.85 MB. Timings varied across runs. The last conditional run
  measured 26.4 ms mount on both builds, 4.63 → 4.47 ms update and
  8.5 → 9.5 ms removal. Gzip 19,454 bytes. Follow up separately on named
  controls shadowing DOM traversal properties during teardown.

### Vite import updates and style injection

- #135 passed in 61 s. A script ending in a semicolonless numeric export
  could consume the generated style initializer as a call and crash on
  import. Separate the statements and execute the built fixture in the
  existing Chromium test.
- Compare imported values on hot reload. A changed helper or signal can
  invalidate a component even when its own text is unchanged. Refresh
  source offsets on the style-only path without remounting. Keep drafts
  for plain controls, including multiple selections, and let bindings
  supply their new values. For @attr, inspect the rendered value or
  checked attribute so unrelated attributes do not discard drafts.
  A missing attribute cannot distinguish explicit removal from omission.
- The extended test initially lost the second selected option. It now
  passes production startup, changed imports, new selection, moved
  template, recovery and rollback with one additional save. Plugin build,
  eight checker tests and the playground integration passed locally.
  No browser runtime bytes added.

### Compact signal observers

- #136 took 106 s including ~20 s before the jobs started. The last
  eleven distinct green PRs took a median 79 s.
- The queued callback now owns its dependency list, cursor and disposal
  state. Computed validation reads that same list directly. Initialize
  the derived link consistently and allocate a single slot for the first
  dependency. When that dependency changes reuse the existing list.
- Measured separately in Node 24 with 15k retained handles, an effect
  used ~636 → 482 bytes and a computed ~935 → 775. Chromium 1k conditional
  rows took 25.4 ms to mount either way, 4.26 → 4.51 ms to update and
  1.85 → 1.83 MB. The 100-way signal fan-out probe took 3.1 → 2.8 ms in
  Chromium and 8 → 7 ms in Firefox. Alternating the first dependency 30k
  times took 9.46 → 9.08 ms locally.
- Compared dynamic reads, throws, queued refreshes and aborts against
  the previous build in 1,200 randomized scenarios. Type checking, lint,
  748 tests, signal stress and retention checks passed. Gzip 19,426 bytes.

### Progress signals and cancelled observers

- #137 took 79 s. In long chains where every step writes a shared progress
  signal, checking for feedback repeatedly walked the entire chain. After
  100 writes to a destination in a flush, remember the midpoint of paths
  known to exclude that destination. The links have immutable parents.
  Misses can use this shortcut even when sibling watchers relay progress.
- Alternating Node 24 builds, 10k steps with progress took 222 → 4.8 ms.
  A 7,500-step relay took 220 → 10 ms. A 150-sink check used ~9 MiB
  (caching every visited link used ~66 MiB). Plain 10k chains varied
  2.1 → 2.4 ms locally. Chromium and Firefox showed no consistent
  regression on ordinary propagation. Retain this tradeoff for now.
- An already-aborted watcher returned a closure retaining its callback.
  Use the normal disposer for all three abortable APIs, snapshot the
  signal once and clear it on disposal. The optional 500-handle probe
  retained 167 objects before and zero after. Extended only the opt-in
  stress and GC probes. Lint, types, 748 tests and 130 randomized graph
  and feedback comparisons passed. Gzip 19,454 bytes.

### Form traversal and named controls

- #138 took 79 s. A field named childNodes left three live subscriptions
  after removing its form in Chromium and Firefox. A parentNode field
  stranded the form itself. An external nextSibling field before its
  associated form could send traversal back to the same form forever.
- Use cached native getters for traversal, including lazy and grouped
  rows. Use native element methods for replacement and state-preserving
  moves, and read the native inline style declaration. Share value
  updates between plain and dynamic attributes. Production errors
  now omit dev links even with a process shim. Gzip 19,450 bytes.
- Reused the keyed browser check for refresh, focus and complete removal.
  In separate Chromium and Firefox probes, the three children were
  destroyed, subscriptions cleared, style updated and the native move
  kept focus. Also checked fragment, shadow and iframe roots. Private
  metadata names can still collide with controls and need separate work.
- Cached getters cost less than generic reflection in repeated row tests.
  One alternating 1k-row run measured 18.9 → 20.5 ms mount, 2.83 → 2.61 ms
  update, 2.69 → 2.63 ms reverse. Results varied by run. Types, lint, 748
  unit tests, local Chromium, Firefox and HMR checks passed.

### Loop variables with undefined values

- #139 passed in 76 s. An undefined row inherited a same-named component
  field, colliding with an actual row of that value. Both browsers rendered
  one row and passed the outer value to its click handler.
- Use the existing lexical scope for loop variables. Ordinary component
  lookup, including import and global fallback, stays unchanged. A single
  regression covers text, key identity, reorder and the click argument.
  It failed before the change. Chromium, Firefox, types, lint and 749
  unit tests passed after it. Gzip 19,453 bytes.

### Local scanner cursor

- #140 took 89 s. Independently compared loop aliases under conditionals,
  declarations, callbacks, slots and keys. 210 failures in 315 cases fell
  to zero in Chromium and Firefox. Prototype names need separate coverage.
- Keep the cursor and line start local to scan. Reuse lexemes for numbers
  and identifiers, separate number scanning and keep prefix transitions
  directly on the operator arrays. The public source and partial tokens
  survive a throw. Private methods and cursor fields leave the declaration.
- Matched tokens, partial results, diagnostics, line and column for 54,748
  inputs, plus a separate 32,952-input review. Mixed 45k-scan trials in
  opposite orders took 22.7 → 20 and 20 → 17.8 ms in Chromium, 42 → 33
  and 36 → 34 ms in Firefox. Node 90k took 66 → 54 ms. Lint, types,
  build and 749 tests passed. Gzip 19,453 → 19,366 bytes.

### Template parser cursor

- #141 passed in 78 s. An additional scanner stress mix with many
  consecutive operators was slower in Firefox (35 → 40 ms for 30k
  scans). Reverting the trie change did not help. Typical bindings
  and strings improved, so keep the new cursor and track this case.
- Move private parser helpers off the public prototype and pass the
  parser cursor explicitly. Match name and unquoted-value terminators
  directly without allocating a callback per identifier. Retain the
  public fields including partial results and the location on failure.
- Matched nodes, diagnostics and cursor state on 100k generated templates.
  The Chromium render probe took 23.9 → 22 ms for 10k spans. Warm loops
  in Chromium were mixed, with Firefox improving 48 → 42 ms on 16k
  spans and 35 → 31 ms on nested markup. Rejected a slower variant with
  closures per parse. Types, lint, build and 749 tests passed. Gzip
  19,366 → 19,334 bytes. The differential corpus stays outside CI.

### Shared renderer checks

- #143 passed in 79 s. Another 68,824 parser comparisons matched.
  Recursive parsing is still stack limited. A warmed Node probe reached
  ~6,275 nested elements vs ~6,605 before. Real rendering runs into its
  own limit much earlier. No fixed depth is guaranteed.
- Share mount validation and weak owner detection. Use the same native
  insertion path for ordinary parents and comment ranges. Choose the
  keyed target once, normalize false attributes before writing and
  limit diagnostic line splitting to the end of the snippet.
- 570 snippet comparisons matched. In Chromium and Firefox, 60 shared
  lazy retry rounds each had 420 mounts and 420 destroys. GC checks
  released detached rows, event owners and lazy hosts. Types, lint,
  749 tests and both local browser suites passed. Gzip 19,282 bytes.
- The first verify job caught an inferred WeakRef type in generated
  declarations. Reproduced with the plugin's ES2020 build. Declare only
  the deref method used by the renderer and the feature-test fallback.
  The plugin and both starter type checks then passed locally.

### Form binding ownership and hot reload

- #144 passed in 74 s after fixing the ES2020 declaration issue.
- Named controls can even hide framework-owned properties. Keep a
  separate binding record only on forms. Use the existing fields on
  all other nodes and share a single teardown callback with older
  runtimes when their field is available. Older builds still cannot
  handle controls that shadow that field themselves.
- Rejected a symbol-only change that stranded old listeners, and an
  array mirror that retained owners via a detached form. Verified all
  four old/new combinations on ordinary forms in Chromium and Firefox,
  including form hosts, text, title and events. The four retained-form
  probes in Chromium held zero owners. Tested new and previous runtimes
  with hot edits, rollback, scoped styles and scroll restoration.
- Reused two browser fixtures. Types, lint, 749 tests, the plugin build,
  HMR, Chromium and Firefox passed. Native checks cover inserted DOM
  too. On a 1k-row Chromium run mount cost ~1–2 ms extra, keyed updates
  ~0.3–0.5 ms and removal ~1 ms. Prefer complete teardown. Gzip 19,426
  bytes. Keep looking for ways to reduce repeated traversal work.
- One more mixed-runtime case involved physically reattaching a form
  and mounting again. Share the disposal marker when writable so either
  version can reclaim it. Both orders passed in Chromium and Firefox,
  including the second removal. Review caught Chromium reporting a
  successful write through a named control but silently ignoring it.
  Keep the symbol marker through disposal and visit descendants when
  an older owner has cleared its own marker. Tested queued writes and
  replacement from a constructor before mount. Combined the two scope
  capture paths in the renderer. Gzip 19,453 bytes.

### Single-file component boundaries

- The plugin, type overlays and editor used separate substring searches.
  Comments and tag-shaped text could select a different script or style,
  or truncate a quoted interpolation. Share one section reader and consult
  the runtime parser for ambiguous template endings. Script and style
  retain HTML raw-text closing rules.
- Verified nesting, comments, source offsets and navigation in existing
  plugin and editor suites. Starter and demo checks and HMR passed.
- Review against the published 0.3.25 peer found an older EOF loop.
  Keep first-close extraction for peers without nested interpolation,
  avoiding any new template parsing in their type generator. Their
  existing runtime parser limitations still apply to inspection.

### Event setup and dispatch

- Parse event names, modifier keys and flags once in the shared template
  plan. Keep instance, scope, listener, removal and once behavior local to
  each mount. Move event execution out of the transpiler.
- Review caught a minifier-inlined callback retaining 30 removed rows and
  buttons under live owners until promise settlement. Bind just the report
  arguments. All 60 objects collected before settlement and 60 rejections
  still reached their owners. Holding the thrown Errors themselves can
  retain native stacks, as before.
- Alternated Chromium builds on 1,000 interactive rows. Live heap fell
  1,204,172 → 1,087,424 bytes. Mount 22.5 → 19.9 ms and 5k clicks 13.6 →
  13.3 ms in one run. Timings varied. No extra DOM nodes or listeners
  after churn. Gzip 19,444 bytes. Extended the existing once test.

### Single-token expression matching

- Avoid a rest array on every token match. Use a fixed prefix operator
  set and check the two postfix operators in order. Local 45k mixed
  parses of pre-scanned tokens took 13.8 → 9.9 ms in Chromium and 57 →
  26 ms in Firefox. Node 24 took 39 → 27 ms for 50k longer expressions.
  Keep these probes out of CI. Gzip 19,444 → 19,426 bytes.

### Lexical names and inherited properties

- An event could receive Object.prototype.toString instead of an undefined
  row, or lose an index named __proto__. Local bindings now inherit from
  a frozen empty object. Preserve standalone scope defaults and component
  accessors. Callbacks cannot invoke an inherited prototype setter by
  assigning a bare name. Test existing row and event cases more thoroughly.
- A null prototype per row cost ~72 KB per thousand in Chromium. Sharing
  the empty prototype avoided that growth. Reuse the name snapshot pass
  to classify attributes and keep the same cache invalidation checks.
  Chromium and Firefox passed reorders, nested assignment and mutable
  template probes. Row timings varied. Gzip 19,446 bytes.

### Failed keyed arguments

- When one argument failed, a reused component could still edit the
  previous record while its slot displayed new data. Dispose its bindings,
  leave an empty host to keep list order, and retry the branch on the next
  structural update. Pass bootstrap options directly to the renderer.
- Chromium and Firefox verified direct, nested and slotted controls,
  partial setter failures, reorders, sibling refresh and lazy fallback.
  Added one regression targeting a retained input. 750 tests in 1.65 s.
  Gzip 19,454 bytes.

### Numeric scanning and expression results

- Replace repeated digit loops with a sticky match anchored at the first
  known digit. Share call argument handling and optional recording for
  nested expressions. Keep the hottest evaluate method inline. Moving
  its result write to a helper slowed simple 100k evaluations by ~1.5 ms.
- Review compared 64,503 scans and 27,744 evaluations with both recording
  modes, including errors and receivers. Kept helpers off the prototype
  to avoid collisions with subclasses. Mixed scanning was flat in Chromium
  and faster in Firefox. Decimal-heavy cases improved. A short arithmetic
  probe in Chromium slowed 10.9 → 13.2 ms, Firefox improved 36 → 19 ms.
  Gzip 19,421 bytes.

### Derived feedback and queued failures

- A caught circular read could publish a fallback and keep a cycle
  running indefinitely. A computed about to publish twice in a single
  pass now checks its current input graph for a path back to itself.
  Avoid arbitrary rerun limits. A legal 800-stage progress chain and
  mixed writes rejected simpler counters. Capture queued errors at the
  point of refresh even when a consumer pulls and catches them first.
- Two small regressions failed before the change. Verified recovery on
  12,000 generated cyclic graphs, 20,000 dynamic failure batches and
  18,000 acyclic graphs with nested writes. Keep stress outside CI.
  Median Chromium diamond 14.9 → 15 ms, 100-node chain 11.5 → 12.5 ms.
  Node heap per input/computed pair ~841 → 857 bytes. Gzip 19,453 bytes.
- GC probes released stopped watchers, aborted computed owners and
  pending effects. Keeping a failed computed also keeps its thrown
  value for subsequent reads. A native Error with an unread V8 stack
  can retain its owner. Avoid touching user-defined stack accessors or
  silently discarding cached failures.

### Module exports and keyboard events

- Group direct exports by subsystem. All 23 runtime exports match. The
  change in module order helps compression without a minifier change.
  Keep key aliases indexed by the browser key and reuse the modifier
  set. Check the literal key first, including legacy Esc and Del names.
- Compared 141,032 combinations of names, keys and modifiers. No new CI
  cases. 752 tests in 1.65 s. Standalone gzip 19,453 → 19,350 bytes
  (raw +58). Local esbuild signal-only gzip 5,468 → 5,418 bytes. Neither
  that probe nor a Component import included the scanner table.

### Retiring containers and replacement ownership

- #152 passed both jobs in 86 s overall. Preserve the latest mount before
  and after teardown, including a native disconnection during replacement.
  Share that check across template, manual and lazy rendering. A failed
  root disposes the host too. Reserve visited nodes until sibling hooks
  finish, then allow explicit reuse. A custom element moved during that
  window retries its connection in a microtask.
- One regression exercises an exiting child, its previous sibling and
  their live parent. Chromium and Firefox probes reduced escaped watchers
  from three to zero. Checked first connection, reconnect, failure rollback,
  lazy fallback, detached reuse and mixed runtime forms. A widget moved
  during its own initial onMount remains a separate case.
- 753 tests in 1.76 s. Sampled 1k keyed clear 7.9 → 8.3 ms, churn
  39.8 → 41 ms. No retained owners, nodes or listeners. The temporary
  array costs one reference per visited node during teardown. Gzip
  19,452 bytes. Keep the existing 19 KiB gate.

### Template diagnostic locations

- #153 passed in 75 s. The checker now follows parsed nodes in source
  order and maps decoded text and attributes to raw file positions.
  Follow scanner tokens through comments, operators and multiline
  expressions. Use the TypeScript import binding for unused import
  warnings. Leave the browser runtime and dependencies unchanged.
- Current runtime and 0.3.25 peer each passed 2,640 warning cases and
  650 malformed expressions. Previously 1,108 warning positions were
  wrong on the current runtime. Independent review covered 900 more
  templates and 144 syntax errors. Checked Vite, CLI, VS Code, hot
  reload and all 41 tracked components. Added one checker test and
  extended the import test. Lexical name resolution is separate.

### Shared observer dispatch

- Reuse the observer's pending write for computed queue membership.
  Share dispatch and failure capture with effects, and use the nested
  refresh depth to detect a pull during evaluation. Move the computation
  wrapper to the prototype to remove one closure per derived signal.
- Node 24 retained heap per live input/computed pair dropped from
  ~860 to ~740 bytes with 20k pairs. The 100-node Chromium chain
  sampled ~13 ms before and after. Firefox varied, and local Node
  diamonds sampled ~19 → 20 ms, batches ~21 → 23 ms. Keep this for
  memory and simpler ownership. Gzip 19,452 → 19,436 bytes.
- 753 unit tests in 1.66 s. Independent comparison matched 800 reentrant
  and abort scenarios, 100 randomized graphs and 30 feedback cases.
  Both builds recovered across 12,000 cyclic graphs and the 512-level
  dynamic pull guard. Zero retained owners in the abort and GC probes.

### Custom elements moving during setup

- A host moved by its own mount hook can reconnect before bootstrap
  returns its app. Tie disconnect callbacks to the input map already
  available then. A stale callback must leave the new app alone.
  Stop writing attributes to the old instance during teardown.
- A synchronous move can retry once. Repeated synchronous remove on
  mount and reattach on destroy previously kept queuing microtasks.
  The new guard bounds this to two mounts. Explicit moves scheduled
  by user code in fresh microtasks remain separate operations.
- A single regression failed before this change. Chromium and Firefox
  verified stale disconnects, fresh attributes, repeated moves and
  bounded self-removal. Disconnect also disposes children when a
  component constructor omits props and has no renderer. Keep public
  destroy overrides when present. 754 tests in 1.92 s. Gzip 19,455 bytes.

### Deep teardown

- Chromium overflowed before releasing a leaf binding
  under 12,000 detached wrappers created outside the parser. Snapshot
  each sibling list in reverse on an explicit stack before any hooks,
  retaining parent-first document order without recursive calls. The
  browser regression now passes locally in Chromium and Firefox. In 30
  interleaved Chromium samples, destroying 2,000 eight-node subtrees
  took a median 10.3 → 5.3 ms. 754 unit tests passed in 1.90 s and
  production gzip measured 19,453 bytes. Template nesting
  limits remain unchanged.

### Component lookup and method binding

- The method walker could invoke a getter hiding an inherited method.
  Track shadowed names, skip own fields and preserve receiver-aware
  reads through proxies. Check for a registration before treating a tag
  such as `constructor` as a component. Resolve the entry again after
  argument evaluation, which may have replaced it.
- #157 passed in 87 s. Chromium and Firefox verified ordinary tags,
  explicit registrations and missing entries for five inherited names,
  accessor overrides, proxy receivers and registry swaps. Chromium
  component churn took 34.0 → 35.5 ms. No retained owners in the GC
  probes for stopped watchers, aborted computeds and pending effects.
- Use two standard ES2020 compression passes and single quotes in the
  standalone build. No property mangling. Gzip 19,453 → 19,451 bytes
  including the lookup fixes. Types, lint, HMR, 755 tests in 1.63 s,
  signal stress and both local browser suites passed.
  Comparing with an empty registry preserves get-only proxy entries
  without probing lazy loaders. A missing inherited name on a registry
  from another window still has a different prototype identity and
  can miss the friendly bootstrap diagnostic.

### Lexical template checks

- #158 passed in 88 s. The median of 13 recent successful PR runs
  through #158 is 81 s. The browser build remains at 19,451 bytes.
- Use a typed expression visitor in the checker. Follow declarations,
  row aliases, alternate branches, arrow parameters and shorthand keys
  without evaluating expressions. Report empty loops and distinguish
  ordinary dynamic name/path attributes from literal slot and route names.
- Two small tests cover the missed warnings and invalid directives. The
  12 plugin tests ran in 555 ms. Editor, hot reload, starter and demo
  checks passed. Both local runtime and npm 0.3.25 passed 2,640 warning
  positions, 650 syntax positions and 7,056 mixed expression checks per
  peer. Checked all 41 tracked component files with no diagnostic changes.
  A 30,000-term expression completed in 47 ms on the local runtime.
- Review caught skipped duplicate syntax, old-peer trailing tokens,
  conditional writes and recursive arrow names. Static analysis remains
  conservative about declaration order. A closure referencing a later
  local can still warn because it could run before initialization. The
  older peer retains its own interpolation grammar.

### CI workload balance

- #159 took 110 s in verification and 50 s in the browser job. The
  example and error suites took 33 s and 32 s after waiting for Astro.
  Both use the generated playground directly. Start them once that
  build and Chromium are ready. Discovery still waits for the built site.
- Run root types and unit tests in the Playwright job with the two UI
  workspaces they import. Verify both committed modules and compare a
  fresh declaration tree so added and stale files fail the build.
- Clean local installs passed both command sequences with Chromium
  already available. Verification took 36.7 s. The four-project install
  passed lint, types, smoke benchmarks and 755 tests in 1.56 s for
  Vitest. Actionlint passed. Monitor overlapping browser memory and
  timing on hosted runners.

### Cached expression lookups and campaign checkpoint

- Use the source itself as the cache key. Only loop declarations produce
  an Each node. Revalidate on a grammar mismatch. Independent comparisons
  matched 28,320 parses, including 14,256 errors. The 512-entry cap limits
  count. A short slice can still retain its original large backing string.
- Against #160, 150k warm expression evaluations took 23.9 → 8.6 ms on
  Node 24, 19.1 → 11 ms in Chromium and 18 → 15 ms in Firefox. Detached
  click dispatch (25k) improved from 28.45 to 26.6 ms in Chromium and
  stayed at 48 ms in Firefox. Firefox interpolation varied upward by 2 ms
  for 90k strings. No consistent change to row timings. Gzip 19,445 B.
- The first #160 run took 67 s. The recent 13 green PRs had a median of
  82 s. Recheck the new workflow over more runs.
- Repeated the opt-in benchmarks on 5951bd0 and #160 on the same machine.
  Node 24 single, chain, fan, diamond and batch medians in ms went from
  4.85 / 27.84 / 14.82 / 37.67 / 42.5 to 3.09 / 17 / 3.95 / 19.63 / 22.9.
  Stopped watcher, aborted computed and pending request retention probes
  each fell from 1,000 surviving references to zero with forced GC.
- Chromium 151, 1,000 interactive keyed rows, median of seven samples.
  Mount 25.3 → 19.4 ms (23%, shy of 25%), update one 11.58 → 2.87 ms,
  reverse 12.16 → 3.03 ms, clear 6.2 → 5.4 ms. Retained JS heap fell from
  2,961,628 to 1,083,208 B. Component churn 38.9 → 34.9 ms and 6,000
  detached nodes → 0. Parsing 62.5 → 18.2 ms, evaluation 8.7 → 5.0 ms,
  deep tree 12 → 12.4 ms, 5k connected clicks 11.2 → 12.7 ms. These last
  two need further attention. Gzip grew from 16,684 B to 19,451 B across
  the correctness work, above the 17 KiB aspiration. Keep the 19 KiB gate.

### Conditional grouping

- #161 completed both required jobs in 77 s. The next review reproduced
  silent conflicts on grouped alternates and unreachable siblings after
  @else. Classify structural directives once with the binding plan. Check
  conflicts for every sibling in development, including repeats of the
  same directive. Stop grouping at @else. Reject a misplaced alternate
  before its @let initializer can run. Malformed production templates with
  several structural directives now use the first in source order.
- Reused one error test for four cases. Independent Chromium and Firefox
  probes checked mutable ASTs, 72 keyed variants, teardown and the simpler
  render loop at the 100-pass boundary. Unit suite 756 tests in 1.81 s.
  Chromium row medians against #161 were mixed (21.4 → 20.3 ms mount,
  3.27 → 3.53 ms update, 3.77 → 3.63 ms reverse). Gzip 19,452 bytes.

### Resource reader ownership

- #162 passed in 73 s. The next independent review found resource
  settlement reported a throwing computed to the data provider, even
  after a reader in another app reported it. Use the same ownership map
  for resource writes and keyed refreshes. Clear it before a handler can
  cancel a second request. Keep ordinary signal writes throwing to their
  synchronous caller. Investigate event-handler writes separately.
- Simplify nested batch entry with a depth counter and reuse the component
  AbortController as watcher options. An expanded regression exercises both
  an unread computed and an effect observing it. Two real apps in Chromium
  and Firefox, nested cancellation, stress and forced GC checks passed.
  No retained owners. Timings varied across two runs under concurrent
  browser load (batch ~21–26 ms, previous ~21–25). No speed claim.
  756 tests in 1.84 s. Gzip 19,452 bytes.

### Nested mounts in a keyed row

- #163 passed in 72 s. Independent review found an unchanged keyed
  list could remount a conditional input inside an independently mounted
  app and drop its draft. Refresh the outer attributes and handlers on
  the host, leaving its independently claimed children to their renderer.
  Teardown still walks the full subtree.
- An initial route can mount during the row's synchronous render. The
  page has no lexical parent. It must not inherit a row blocker or its
  own queued updates can be dropped. One routed regression covers both
  the draft and the concurrent signal update. Verified 50 ownership
  scenarios per engine in Chromium and Firefox, including native widgets,
  nested apps, direct mounts, routes, ordinary components and teardown.
- 757 tests in 1.75 s. Chromium 1,000-row mount 21.1 ms both builds,
  update 3.31 → 3.36 ms, reverse 3.49 → 3.68 ms. The extra mount lookup
  is on the refresh path. Gzip 19,453 bytes.

### Unkeyed iterables

- #164 passed in 78 s. A generator reading a signal in its body
  rendered 1, 2, 2, 2 after consecutive writes because deferred
  iteration fell outside the loop effect. Collect finite iterables
  during tracking and stop if the iterable disposes the boundary.
  As with keyed rows, iteration now finishes before mounting children.
  Generators should not rely on a child hook to truncate iteration.
- Store unkeyed items until commit. Building a scope for every item before
  coalescing 100 writes of 1,000 items took 3.9 ms Chromium and 12 ms
  Firefox just for queuing. Storing items took 0.7–0.8 ms and 1–2 ms.
  Deferring all reads took ~0.2 ms and 0–1 ms but missed dependencies.
  Keyed medians were mixed (mount 18.4 → 20.5 ms, update 3.88 → 3.67 ms).
  Both browsers passed generators, iterators, array proxies, index resets,
  cancellation, error recovery and teardown. Extended an existing test
  with fewer lines. 757 tests in 1.63 s and 19,444 bytes gzip.

### Hot edits and borrowed state

- #165 passed in 74 s. The first six runs after the CI rebalance
  finished in 67–78 s, median 73.5 s.
- A hot edit could assign a previous field into an imported signal or
  parent argument, even if the edit failed. Skip direct external signal
  aliases including keyed props. Read data descriptors when inspecting
  fields to avoid invoking unrelated application getters. This is shallow
  ownership detection. Signals hidden inside arbitrary nested objects or
  user-defined getters can still be indistinguishable from local state.
- Writing a pristine textarea after a hot edit froze its live value.
  Restore visible drafts only. Clones preserve the native dirty flag for
  normalized input values, including ranges, email and dates. Select
  restoration still matches by position. Tested pristine and edited
  controls, rollback, direct imports, arguments and throwing getters in
  Chromium and Firefox. Reused existing Vite saves and verified the
  playground and all 12 checker tests. No production runtime changes.

### Selection during component replacement

- #166 passed in 67 s. An implicit option value tracks rendered text.
  Reapply selection after manual or lazy child renders, clearing a
  failed render and direct retranspilation. Skip redundant work during
  the original shared mount. Changing @multiple now also resynchronizes
  the model. The select writer applies its value once after option updates.
- Independent review caught a duplicate setter call and stale restoration
  when @attr releases a static value. Explicit @value wins when combined
  with an overlapping @attr on a select. Normal text inputs still update
  immediately. Tested both modes in Chromium and Firefox with nested labels,
  lazy failure, manual recovery, same-label replacement, setter counts and
  static fallback. One unit regression covers label and mode changes.
- 758 tests in 1.99 s. Gzip 19,455 B. Churn timings varied upward on
  the last run (43.5 → 46.1 ms). Retained heap stayed near 3 KiB with
  no retained owners, nodes or listeners. Recheck under lighter load.

### Abort dispatch and shared dependencies

- #167 passed. A request can publish its final loading state during
  abort dispatch while a later subscriber is still registered. Check
  the owner's aborted flag at invocation. A queued watcher checks the
  same cleared source as its disposer, avoiding a second Set lookup.
  Manual cancellation while the component is alive remains observable.
- Reproduced a derived callback, an effect and another loader running
  during owner teardown in Chromium and Firefox. Extended one existing
  test to include a write from the request's own abort listener.
  758 tests in 1.95 s, 19,455 B gzip. Independent probes included
  71,298 DAG checks, a 10k relay and collection after disposal.
- Kept the stopped flag ahead of unsubscribe after review reproduced
  a reentrant write in a Signal subclass. Unified the failure record
  written when a computed or its recursion check throws.
