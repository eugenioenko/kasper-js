import { createApp, h, shallowRef, nextTick } from "vue";
window.mount = (root, size) => {
  const rows = Array.from({ length: size }, (_, id) => ({
    id,
    label: shallowRef(String(id)),
  }));
  const Row = ({ row }) => h("li", row.label.value);
  createApp({
    render: () =>
      h(
        "ul",
        rows.map((row) => h(Row, { key: row.id, row })),
      ),
  }).mount(root);
  return (index, text) => {
    rows[index].label.value = text;
    return nextTick();
  };
};
