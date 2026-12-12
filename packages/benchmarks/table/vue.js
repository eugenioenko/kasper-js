import { createApp, h, nextTick, shallowRef } from "vue";

const employee = row => ({ ...row, name: shallowRef(row.name) });

function Row({ row, select }) {
  return h("tr", [
    h("td", row.id), h("td", row.name.value), h("td", row.team),
    h("td", h("button", { onClick: () => select(row.id) }, "Select")),
  ]);
}

export function mount(root, data, select) {
  const rows = shallowRef(data.map(employee));
  const app = createApp({
    render: () => h("table", h("tbody",
      rows.value.map(row => h(Row, { key: row.id, row, select })),
    )),
  });
  app.mount(root);
  return {
    change(indices, suffix) {
      for (const i of indices) rows.value[i].name.value += suffix;
      return nextTick();
    },
    append(more) {
      rows.value = rows.value.concat(more.map(employee));
      return nextTick();
    },
    reorder(fn) {
      rows.value = fn(rows.value);
      return nextTick();
    },
    destroy: () => app.unmount(),
  };
}
