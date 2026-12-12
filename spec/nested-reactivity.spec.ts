import { describe, it, expect, vi } from "vitest";
import { Component } from "../src/component";
import { TemplateParser } from "../src/template-parser";
import { Transpiler } from "../src/transpiler";
import { signal } from "../src/signal";
import { nextTick } from "../src/scheduler";

function makeTranspiler(registry: any) {
  return new Transpiler({ registry });
}

function render(html: string, transpiler: Transpiler, entity: Record<string, any> = {}) {
  const container = document.createElement("div");
  transpiler.transpile(
    new TemplateParser().parse(html),
    entity,
    container
  );
  return container;
}

function makeContainer(): HTMLElement {
  return document.createElement("div");
}

function transpile(
  source: string,
  entity: Record<string, any> = {},
  container?: HTMLElement
): HTMLElement {
  const parser = new TemplateParser();
  const nodes = parser.parse(source);
  const transpiler = new Transpiler();
  const el = container ?? makeContainer();
  transpiler.transpile(nodes, entity, el);
  return el;
}

describe("Nested Reactivity (Kanban Case)", () => {
  it("shadows outer and inherited names even when a row is undefined", async () => {
    const rows = signal([undefined, "outer"]), save = vi.fn();
    const root = transpile(
      '<button @each="toString with __proto__ of rows.value" @key="toString" @on:click="save(toString, __proto__)">{{toString ?? 0}}</button>',
      { toString: "outer", rows, save }
    );
    expect(root.textContent).toBe("0outer");
    rows.value = ["outer", undefined];
    await nextTick();
    root.querySelectorAll("button")[1].click();
    expect(save).toHaveBeenCalledWith(undefined, 1);
  });

  it("moves keyed groups together and refreshes their nested loops", async () => {
    const first = { id: "a", tasks: [1, 2] }, second = { id: "b", tasks: [3] };
    const rows = signal([first, second]);
    const root = transpile(
      '<void @each="row of rows.value" @key="row.id"><b>{{row.id}}</b><i @each="t of row.tasks" @key="t">{{t}}</i></void>',
      { rows }
    );
    const before = root.querySelector("b");
    expect(root.textContent).toBe("a12b3");
    first.tasks = [2];
    rows.value = [second, first];
    await nextTick();
    expect(root.textContent).toBe("b3a2");
    expect(root.querySelectorAll("b")[1]).toBe(before);
    rows.value = [first];
    await nextTick();
    expect(root.textContent).toBe("a2");
  });

  it("@if inside a keyed @each child component evaluates in the correct scope after list update", async () => {
    // Regression: triggerRefresh called $kasperRefresh on child @if nodes without
    // restoring the scope they were created in. The @if would run in the parent
    // @each's scope (the column), making args.task undefined and throwing.
    class TaskCard extends Component {
      static template = `<p @if="args.task.description">{{args.task.description}}</p>`;
    }

    const tasks = signal([
      { id: "1", description: "first" },
      { id: "2", description: "second" },
    ]);

    const transpiler = makeTranspiler({
      "task-card": { component: TaskCard },
    });

    const container = render(
      `<task-card @each="task of tasks.value" @:task="task" @key="task.id"></task-card>`,
      transpiler,
      { tasks }
    );

    expect(container.textContent).toContain("first");
    expect(container.textContent).toContain("second");

    // Add a new task — this triggers triggerRefresh on existing keyed nodes,
    // which previously ran @if in the wrong scope and threw.
    tasks.value = [...tasks.value, { id: "3", description: "third" }];

    await nextTick();

    expect(container.textContent).toContain("first");
    expect(container.textContent).toContain("second");
    expect(container.textContent).toContain("third");
  });
});

it("stops creating rows when the first mount tears down the list", () => {
  const root = document.createElement("div");
  const mounted: number[] = [];
  class Row extends Component {
    onMount() {
      mounted.push(this.args.id);
      renderer.destroy(root);
    }
  }
  const renderer = makeTranspiler({ "x-row": { component: Row } });
  const nodes = new TemplateParser().parse('<x-row @each="n of [1,2]" @key="n" @:id="n"/>');
  renderer.transpile(nodes, {}, root);
  expect(mounted).toEqual([1]);
});
