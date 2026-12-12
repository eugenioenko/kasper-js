import { App, Component, signal, nextTick } from "../../dist/kasper.min.js";
window.mount = (root, size) => {
  const rows = Array.from({ length: size }, (_, id) => ({
    id,
    label: signal(String(id)),
  }));
  class List extends Component {
    static template =
      '<ul><li @each="row of rows" @key="row.id">{{row.label.value}}</li></ul>';
    rows = rows;
  }
  App({
    root,
    mode: "production",
    registry: { "kasper-app": { component: List } },
  });
  return (index, text) => {
    rows[index].label.value = text;
    return nextTick();
  };
};
