import { batch, createSignal, For } from "solid-js";
import { render } from "solid-js/web";

function employee(row) {
  const [name, setName] = createSignal(row.name);
  return { ...row, name, setName };
}

export function mount(root, data, select) {
  const [rows, setRows] = createSignal(data.map(employee));
  const destroy = render(() => <table><tbody>
    <For each={rows()}>{row =>
      <tr>
        <td>{row.id}</td><td>{row.name()}</td><td>{row.team}</td>
        <td><button onClick={() => select(row.id)}>Select</button></td>
      </tr>
    }</For>
  </tbody></table>, root);
  return {
    change(indices, suffix) {
      batch(() => {
        for (const i of indices) rows()[i].setName(name => name + suffix);
      });
    },
    append(more) { setRows(rows().concat(more.map(employee))); },
    reorder(fn) { setRows(fn); },
    destroy,
  };
}
