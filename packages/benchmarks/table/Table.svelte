<script>
  let { data, select } = $props();
  class Employee {
    name = $state();
    constructor(row) {
      this.id = row.id;
      this.name = row.name;
      this.team = row.team;
    }
  }
  const employee = row => new Employee(row);
  let rows = $state.raw(data.map(employee));

  export function change(indices, suffix) {
    for (const i of indices) rows[i].name += suffix;
  }
  export function append(more) {
    rows = rows.concat(more.map(employee));
  }
  export function reorder(fn) {
    rows = fn(rows);
  }
</script>

<table><tbody>
  {#each rows as row (row.id)}
    <tr>
      <td>{row.id}</td><td>{row.name}</td><td>{row.team}</td>
      <td><button onclick={() => select(row.id)}>Select</button></td>
    </tr>
  {/each}
</tbody></table>
