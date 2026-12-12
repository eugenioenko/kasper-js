import { mount as start, unmount, flushSync } from "svelte";
import Table from "./Table.svelte";

export function mount(root, data, select) {
  const app = start(Table, { target: root, props: { data, select } });
  flushSync();
  return {
    change: (indices, suffix) => flushSync(() => app.change(indices, suffix)),
    append: more => flushSync(() => app.append(more)),
    reorder: fn => flushSync(() => app.reorder(fn)),
    destroy: () => unmount(app),
  };
}
