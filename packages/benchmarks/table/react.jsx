import { memo, useState } from "react";
import { createRoot } from "react-dom/client";
import { flushSync } from "react-dom";

const Row = memo(function Row({ row, select }) {
  return <tr>
    <td>{row.id}</td><td>{row.name}</td><td>{row.team}</td>
    <td><button onClick={() => select(row.id)}>Select</button></td>
  </tr>;
});

export function mount(root, data, select) {
  let update;
  function Table() {
    const [rows, setRows] = useState(data);
    update = setRows;
    return <table><tbody>
      {rows.map(row => <Row key={row.id} row={row} select={select} />)}
    </tbody></table>;
  }
  const app = createRoot(root);
  flushSync(() => app.render(<Table />));
  const reorder = fn => flushSync(() => update(fn));
  return {
    change(indices, suffix) {
      reorder(rows => {
        const next = rows.slice();
        for (const i of indices) next[i] = { ...rows[i], name: rows[i].name + suffix };
        return next;
      });
    },
    append: more => reorder(rows => rows.concat(more)),
    reorder,
    destroy: () => app.unmount(),
  };
}
