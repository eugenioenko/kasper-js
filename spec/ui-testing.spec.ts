import { afterEach, expect, it, vi } from "vitest";
import { Component, signal } from "kasper-js";
import {
  render,
  click,
  input,
  fireEvent,
  cleanup,
  act,
  nextTick,
} from "../packages/kasper-testing";
import { Button, Table, Tabs, Dropdown, ui } from "../packages/kasper-ui";
afterEach(cleanup);

it("uses scoped queries and tears down only its own root", async () => {
  const onPress = vi.fn();
  const host = document.createElement("div");
  host.textContent = "outside";
  const view = render(Button, {
    args: { label: "Save", onPress },
    container: host,
  });
  await click(view.getByRole("button", { name: "Save" }));
  expect(onPress).toHaveBeenCalledOnce();
  view.unmount();
  view.unmount();
  expect(host.textContent).toBe("outside");
  expect(view.instance.$abortController.signal.aborted).toBe(true);
});
it("binds a labeled select", async () => {
  const value = signal("b");
  const view = render(Dropdown, {
    args: {
      label: "City",
      value,
      options: [
        { label: "Rome", value: "a" },
        { label: "Pisa", value: "b" },
      ],
    },
  });
  const select = view.getByRole("combobox", {
    name: "City",
  }) as HTMLSelectElement;
  expect(select.value).toBe("b");
  await input(select, "a");
  expect(value.value).toBe("a");
});
it("associates errors and submits form data from a slot", async () => {
  const onSubmit = vi.fn();
  class Profile extends Component {
    static template = `<k-form @:label="'Profile'" @:submitLabel="'Save'" @:onSubmit="save">
   <k-field @:name="'name'" @:label="'Name'" @:value="name" @:error="error" />
 </k-form>`;
    name = signal("");
    error = signal("Enter a name");
    save = onSubmit;
  }
  const view = render(Profile, { registry: ui });
  const field = view.getByRole("textbox", { name: "Name" }) as HTMLInputElement;
  expect(field.getAttribute("aria-invalid")).toBe("true");
  expect(
    document.getElementById(field.getAttribute("aria-describedby")!)
      ?.textContent,
  ).toBe("Enter a name");
  await input(field, "Eli");
  await act(() => (view.instance.error.value = ""));
  expect(field.getAttribute("aria-invalid")).toBe("false");
  fireEvent.submit(view.getByRole("form"));
  expect(onSubmit.mock.calls[0][0].get("name")).toBe("Eli");
});
it("supports keyboard tabs with independent panel IDs", async () => {
  const args = {
    label: "Pages",
    tabs: [
      { label: "Home", content: "Intro" },
      { label: "Docs", content: "Info" },
    ],
  };
  const view = render(Tabs, { args });
  const other = render(Tabs, { args });
  const [a, b] = view.getAllByRole("tab");
  expect(other.getAllByRole("tab")[0].id).not.toBe(a.id);
  fireEvent.keyDown(a, { key: "ArrowLeft" });
  await nextTick();
  expect(document.activeElement).toBe(b);
  expect(view.getByRole("tabpanel").id).toBe(b.getAttribute("aria-controls"));
  expect(b.getAttribute("aria-selected")).toBe("true");
});
it("renders a captioned table and handles reactive replacements", async () => {
  const rows = signal([{ id: "x", name: "One" }]);
  const view = render(Table, {
    args: {
      caption: "People",
      columns: [{ key: "name", label: "Name" }],
      rows,
    },
  });
  expect(view.getByRole("table", { name: "People" })).toBeTruthy();
  expect(view.getByText("Name").getAttribute("scope")).toBe("col");
  await act(() => (rows.value = [{ id: "x", name: "Two" }]));
  expect(view.getByText("Two")).toBeTruthy();
});
it("cleans partial mounts when rendering fails", () => {
  class Broken extends Component {
    static template = "<p>bad</div>";
  }
  const host = document.createElement("div");
  expect(() => render(Broken, { container: host })).toThrow();
  expect(host.children.length).toBe(0);
});
