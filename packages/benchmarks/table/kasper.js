import { App, Component, batch, nextTick, signal } from "../../../dist/kasper.min.js";

const employee = row => ({ ...row, name: signal(row.name) });

class Table extends Component {
  static template = `<table><tbody>
    <tr @each="row of rows" @key="row.id">
      <td>{{row.id}}</td><td>{{row.name}}</td><td>{{row.team}}</td>
      <td><button @on:click="args.select(row.id)">Select</button></td>
    </tr>
  </tbody></table>`;
  rows = signal(this.args.data.map(employee));
}

export function mount(root, data, select) {
  const app = App({
    root, args: { data, select }, mode: "production",
    registry: { "kasper-app": { component: Table } },
  });
  const rows = app.rows;
  return {
    change(indices, suffix) {
      batch(() => {
        for (const i of indices) rows.value[i].name.value += suffix;
      });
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
    destroy() {
      app.transpiler.destroy(root);
      root.replaceChildren();
    },
  };
}
