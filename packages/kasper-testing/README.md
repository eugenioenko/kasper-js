# @kasper/testing

Component test helpers for Kasper and DOM Testing Library. Use a browser or a DOM environment such as happy-dom. Build the workspace first, then use this directory as a workspace dependency or create a tarball with npm pack.

- `render(Component, { args, registry, container })` mounts into a dedicated child of the container (default document.body). It returns the root, component instance, scoped DOM queries and an idempotent unmount method.
- Await `click(element)`, `input(control, value)` or `act(callback)` to flush reactive changes. Input sets the full value. Use click for checkboxes. Use fireEvent for individual keyboard events, followed by nextTick.
- Register `afterEach(cleanup)` in your test runner. For asynchronous results use a findBy query. A tick only waits for scheduled work.

See [working interaction tests](https://github.com/eugenioenko/kasper-js/blob/main/spec/ui-testing.spec.ts).
