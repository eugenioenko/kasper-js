import type { Element, Attribute } from "../src/types/nodes";
import { Component } from "../src/component";
import { TemplateParser } from "../src/template-parser";
import { Transpiler } from "../src/transpiler";
import { computed, signal } from "../src/signal";
import { nextTick } from "../src/scheduler";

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

describe("Transpiler", () => {
  describe("transpile()", () => {
    it("respects shadowed methods and renders ordinary tags named like inherited properties", () => {
      class Base { read() { return "unused"; } }
      class Child extends Base {}
      const get = vi.fn(() => { throw Error("unexpected read"); });
      Object.defineProperty(Child.prototype, "read", { get });
      const el = transpile("<constructor>one</constructor><toString>two</toString>", new Child());
      expect(el.textContent).toBe("onetwo");
      expect(get).not.toHaveBeenCalled();
    });

    it("revisits edited template nodes and replaces the old children", () => {
      const container = makeContainer(), parser = new TemplateParser();
      const renderer = new Transpiler();
      const visit = vi.spyOn(renderer, "visitElementKNode");
      const nodes = parser.parse('<div title="{{first}}"/>') as Element[];
      expect(renderer.transpile(nodes, { first: "old" }, container)).toBe(container);
      const attr = nodes[0].attributes[0] as Attribute;
      attr.value = "{{second}}";
      renderer.transpile(nodes, { second: "edited" }, container);
      expect(container.firstElementChild?.getAttribute("title")).toBe("edited");
      attr.name = "@if";
      attr.value = "false";
      renderer.transpile(nodes, {}, container);
      expect(container.querySelector("div")).toBeNull();
      attr.value = "true";
      renderer.transpile(nodes, {}, container);
      expect(visit).toHaveBeenCalledTimes(3);
      expect(container.firstElementChild?.hasAttribute("title")).toBe(false);
    });
  });

  describe("text nodes", () => {
    it("renders plain text", () => {
      const container = transpile("hello");
      expect(container.textContent).toBe("hello");
    });

    it("renders interpolated variable", () => {
      const container = transpile("{{name}}", { name: "Alice" });
      expect(container.textContent).toBe("Alice");
    });

    it("renders expression result", () => {
      const container = transpile("{{1 + 2}}");
      expect(container.textContent).toBe("3");
    });

    it("renders mixed text and interpolation", () => {
      const container = transpile("Hello {{name}}!", { name: "World" });
      expect(container.textContent).toBe("Hello World!");
    });

    it("matches braces across objects, strings, comments and template literals", async () => {
      const n = signal(1);
      const html = '<p>{{{a:{b:2}}.a.b}} {{&quot;}} <&quot;}} {{n.value // }}\n + 1}} {{`hi {{n.value}}`}}</p><i>${n}</i>';
      const el = transpile(html, { n });
      n.value = 3;
      await nextTick();
      expect(el.textContent).toBe("2 }} < 4 hi 3${n}");
    });

    it("reuses mixed syntax across rows without sharing values or literal delimiter rules", async () => {
      const first = signal("A"), second = signal("B");
      const el = transpile(
        '<i @each="n of rows"><b>${n} {{n}}</b>|{{`${n} {{n}}`}}</i>', { rows: [first, second] }
      );
      expect(el.textContent).toBe("${n} A|A A${n} B|B B");
      first.value = "C";
      await nextTick();
      expect(el.textContent).toBe("${n} C|C C${n} B|B B");
    });

    it("handles multiline interpolation", () => {
      const source = "{{ \n  1 + \n  1 \n }}";
      const container = transpile(source);
      expect(container.textContent!.trim()).toBe("2");
    });
  });

  describe("element nodes", () => {
    it("creates a basic element", () => {
      const container = transpile("<div></div>");
      expect(container.querySelector("div")).not.toBeNull();
    });

    it("creates nested elements", () => {
      const container = transpile("<div><span></span></div>");
      expect(container.querySelector("div > span")).not.toBeNull();
    });

    it("creates element with text child", () => {
      const container = transpile("<p>hello</p>");
      expect(container.querySelector("p")!.textContent).toBe("hello");
    });

    it("creates multiple sibling elements", () => {
      const container = transpile("<div></div><span></span>");
      expect(container.children).toHaveLength(2);
    });

    it("creates deeply nested elements", () => {
      const container = transpile("<a><b><c></c></b></a>");
      expect(container.querySelector("a > b > c")).not.toBeNull();
    });

    it("self-closing element (explicit />) is appended to parent container", () => {
      const container = transpile("<br/>");
      expect(container.childNodes).toHaveLength(1);
      expect((container.firstChild as HTMLElement).tagName.toLowerCase()).toBe("br");
    });
  });

  describe("attributes", () => {
    it("sets a regular attribute", () => {
      const container = transpile('<div class="foo"></div>');
      expect(container.querySelector("div")!.getAttribute("class")).toBe("foo");
    });

    it("sets multiple attributes", () => {
      const container = transpile('<div id="a" class="b"></div>');
      const div = container.querySelector("div")!;
      expect(div.getAttribute("id")).toBe("a");
      expect(div.getAttribute("class")).toBe("b");
    });

    it("interpolates attribute values", () => {
      const container = transpile('<div class="{{cls}}"></div>', { cls: "active" });
      expect(container.querySelector("div")!.getAttribute("class")).toBe("active");
    });

    it("excludes kasper directives from DOM attributes", () => {
      const container = transpile('<div @if="true"></div>');
      const div = container.querySelector("div")!;
      expect(div.hasAttribute("@if")).toBe(false);
    });

    it("supports shorthand attribute binding with @ prefix", () => {
      const container = transpile('<div @class="myClass" @id="\'id-\' + num" @disabled="true"></div>', {
        myClass: "active",
        num: 123
      });
      const div = container.querySelector("div")!;
      expect(div.getAttribute("class")).toBe("active");
      expect(div.getAttribute("id")).toBe("id-123");
      expect(div.hasAttribute("disabled")).toBe(true);
      expect(div.hasAttribute("@class")).toBe(false);
    });

    it("supports shorthand binding for hyphenated attributes like @aria-label", () => {
      const container = transpile('<button @aria-label="labelText" @data-id="itemId"></button>', {
        labelText: "Close dialog",
        itemId: "42"
      });
      const btn = container.querySelector("button")!;
      expect(btn.getAttribute("aria-label")).toBe("Close dialog");
      expect(btn.getAttribute("data-id")).toBe("42");
    });

    it("removes shorthand attribute if value is false/null/undefined", () => {
      const container = transpile('<div @disabled="isDisabled" @title="myTitle"></div>', {
        isDisabled: false,
        myTitle: null
      });
      const div = container.querySelector("div")!;
      expect(div.hasAttribute("disabled")).toBe(false);
      expect(div.hasAttribute("title")).toBe(false);
    });

    it("@class sets the class attribute to the expression value", () => {
      const container = transpile('<div @class="\'foo bar\'"></div>');
      const div = container.querySelector("div")!;
      expect(div.getAttribute("class")).toBe("foo bar");
    });

    it("@class overrides any static class attribute", () => {
      // @class replaces — static class should be put inside the @class expression
      const container = transpile('<div class="static" @class="\'dynamic\'"></div>');
      const div = container.querySelector("div")!;
      expect(div.getAttribute("class")).toBe("dynamic");
    });

    it("@class updates reactively when signal changes", async () => {
      const state = signal("selected");
      const entity = { state };
      const container = transpile('<div @class="\'base \' + state.value"></div>', entity);
      const div = container.querySelector("div")!;

      expect(div.getAttribute("class")).toBe("base selected");

      state.value = "disabled";
      await nextTick();
      expect(div.getAttribute("class")).toBe("base disabled");
      expect(div.getAttribute("class")).not.toContain("selected");

      state.value = "focused";
      await nextTick();
      expect(div.getAttribute("class")).toBe("base focused");
      expect(div.getAttribute("class")).not.toContain("disabled");
    });

    it("replaces dynamic styles while preserving the static base", async () => {
      const styles = signal<unknown>("display: block");
      const div = transpile('<div style="color: red" @style="styles.value"/>', { styles }).querySelector("div")!;
      expect(div.style.display).toBe("block");
      styles.value = { fontSize: "12px", color: "blue" };
      await nextTick();
      expect([div.style.display, div.style.fontSize, div.style.color]).toEqual(["", "12px", "blue"]);
      styles.value = null;
      await nextTick();
      expect([div.style.fontSize, div.style.color]).toEqual(["", "red"]);
    });

    it("restores attributes when keys leave an @attr object", async () => {
      const attrs = signal<Record<string, unknown>>({ class: "active", disabled: true, title: "hello" });
      const button = transpile('<button class="base" @attr="attrs.value"/>', { attrs }).querySelector("button")!;
      expect([button.className, button.disabled, button.title]).toEqual(["base active", true, "hello"]);
      attrs.value = { disabled: false };
      await nextTick();
      expect([button.className, button.disabled, button.title]).toEqual(["base", false, ""]);
    });
  });

  describe("comment nodes", () => {
    it("strips comments from DOM output", () => {
      const container = transpile("<!-- hello -->");
      const comment = Array.from(container.childNodes).find(
        (n) => n.nodeType === Node.COMMENT_NODE
      );
      expect(comment).toBeUndefined();
    });
  });

  describe("doctype nodes", () => {
    it("doctype is a no-op and does not throw", () => {
      expect(() => transpile("<!DOCTYPE html>")).not.toThrow();
    });

    it("doctype does not add child nodes", () => {
      const container = transpile("<!DOCTYPE html>");
      expect(container.childNodes).toHaveLength(0);
    });
  });

  describe("@if directive", () => {
    it("renders element when condition is truthy", () => {
      const container = transpile('<div @if="show"></div>', { show: true });
      expect(container.querySelector("div")).not.toBeNull();
    });

    it("does not render element when condition is falsy", () => {
      const container = transpile('<div @if="show"></div>', { show: false });
      expect(container.querySelector("div")).toBeNull();
    });

    it("renders @else branch when @if is false", () => {
      const source = '<div @if="show">yes</div><div @else>no</div>';
      const container = transpile(source, { show: false });
      expect(container.textContent).toBe("no");
    });

    it("does not render @else when @if is true", () => {
      const source = '<div @if="show">yes</div><div @else>no</div>';
      const container = transpile(source, { show: true });
      expect(container.textContent).toBe("yes");
    });

    it("renders @elseif branch when @if is false and @elseif is true", () => {
      const source = '<div @if="a">A</div><div @elseif="b">B</div><div @else>C</div>';
      const container = transpile(source, { a: false, b: true });
      expect(container.textContent).toBe("B");
    });

    it("renders @else when all conditions are false", () => {
      const source = '<div @if="a">A</div><div @elseif="b">B</div><div @else>C</div>';
      const container = transpile(source, { a: false, b: false });
      expect(container.textContent).toBe("C");
    });

    it("renders nothing when @if is false and no else branch", () => {
      const container = transpile('<div @if="false">hidden</div>');
      expect(container.children).toHaveLength(0);
    });

    it("associates @else with @if even when tags are different", () => {
      const source = '<div @if="false">if</div><span @else>else</span>';
      const container = transpile(source);
      expect(container.textContent).toBe("else");
      expect(container.querySelector("span")).not.toBeNull();
    });

    it("associates @elseif and @else with @if across different tag names", () => {
      const source = '<div @if="a">A</div><section @elseif="b">B</section><span @else>C</span>';
      expect(transpile(source, { a: true, b: false }).textContent).toBe("A");
      expect(transpile(source, { a: false, b: true }).textContent).toBe("B");
      expect(transpile(source, { a: false, b: false }).textContent).toBe("C");
    });

    it("updates @if content reactively when signal changes", async () => {
      const show = signal(true);
      const container = transpile('<div @if="show.value">visible</div>', { show });
      
      expect(container.textContent).toBe("visible");
      
      show.value = false;
      await nextTick();
      expect(container.textContent).toBe("");
      
      show.value = true;
      await nextTick();
      expect(container.textContent).toBe("visible");
    });

    it("updates @each content reactively when array signal changes", async () => {
      const list = signal(["a", "b"]);
      const container = transpile('<li @each="item of list.value">{{item}}</li>', { list });
      
      expect(container.querySelectorAll("li")).toHaveLength(2);
      expect(container.textContent).toBe("ab");
      
      list.value = ["a", "b", "c"];
      await nextTick();
      expect(container.querySelectorAll("li")).toHaveLength(3);
      expect(container.textContent).toBe("abc");
      
      list.value = ["x"];
      await nextTick();
      expect(container.querySelectorAll("li")).toHaveLength(1);
      expect(container.textContent).toBe("x");
    });
  });

  describe("nested directives", () => {
    it("renders @each inside @if", () => {
      const source = `
        <div @if="show">
          <span @each="item of list">{{item}}</span>
        </div>
      `;
      const container = transpile(source, { show: true, list: ["A", "B"] });
      expect(container.querySelectorAll("span")).toHaveLength(2);
      expect(container.textContent!.trim()).toBe("AB");
    });

    it("renders @if inside @each", () => {
      const source = `
        <div @each="item of list">
          <span @if="item % 2 === 0">{{item}}</span>
        </div>
      `;
      const container = transpile(source, { list: [1, 2, 3, 4] });
      const spans = container.querySelectorAll("span");
      expect(spans).toHaveLength(2);
      expect(spans[0].textContent).toBe("2");
      expect(spans[1].textContent).toBe("4");
    });
  });

  describe("@each directive", () => {
    it("validates cached source again when switching grammars", () => {
      const renderer = new Transpiler(), root = makeContainer();
      const render = (text: string) => renderer.transpile(new TemplateParser().parse(text), { rows: [1] }, root);
      render('<i @each="item of rows">{{rows}}</i>');
      expect(() => render("{{item of rows}}")).toThrow("K004-3");
      expect(() => render('<i @each="rows"/>')).toThrow("K004-1");
    });

    it("renders one element per item", () => {
      const container = transpile('<li @each="item of list">x</li>', { list: [1, 2, 3] });
      expect(container.querySelectorAll("li")).toHaveLength(3);
    });

    it("exposes item value in child scope", () => {
      const container = transpile('<li @each="item of list">{{item}}</li>', { list: ["a", "b"] });
      const items = container.querySelectorAll("li");
      expect(items[0].textContent).toBe("a");
      expect(items[1].textContent).toBe("b");
    });

    it("exposes index when key is specified using 'with' syntax", () => {
      const container = transpile('<li @each="item with i of list">{{i}}</li>', { list: ["x", "y", "z"] });
      const items = container.querySelectorAll("li");
      expect(items[0].textContent).toBe("0");
      expect(items[1].textContent).toBe("1");
      expect(items[2].textContent).toBe("2");
    });

    it("renders nothing for an empty array", () => {
      const container = transpile('<li @each="item of list">{{item}}</li>', { list: [] });
      expect(container.querySelectorAll("li")).toHaveLength(0);
    });

    it("evaluates < comparison between index and item inside @each", () => {
      const source = '<div @each="step with index of list"><span>{{index < step}}</span></div>';
      const container = transpile(source, { list: [0, 1, 2, 3] });
      const spans = container.querySelectorAll("span");
      // index < step: 0<0=false, 1<1=false, 2<2=false, 3<3=false
      // Wait: list is [0,1,2,3], index is position (0,1,2,3), step is value (0,1,2,3) — all equal
      // Use a list where values differ from indices to get meaningful results
      const source2 = '<div @each="step with index of list"><span>{{index < step}}</span></div>';
      const container2 = transpile(source2, { list: [5, 5, 5, 5] });
      const spans2 = container2.querySelectorAll("span");
      expect(spans2[0].textContent).toBe("true");   // 0 < 5
      expect(spans2[1].textContent).toBe("true");   // 1 < 5
      expect(spans2[2].textContent).toBe("true");   // 2 < 5
      expect(spans2[3].textContent).toBe("true");   // 3 < 5
    });

    it("evaluates <= comparison inside @each with index", () => {
      const source = '<div @each="step with index of list"><span>{{index <= step}}</span></div>';
      const container = transpile(source, { list: [0, 1, 2, 3] });
      const spans = container.querySelectorAll("span");
      expect(spans[0].textContent).toBe("true");   // 0 <= 0
      expect(spans[1].textContent).toBe("true");   // 1 <= 1
      expect(spans[2].textContent).toBe("true");   // 2 <= 2
      expect(spans[3].textContent).toBe("true");   // 3 <= 3
    });

    it("does not leak item into outer scope", () => {
      const container = transpile(
        '<li @each="item of list">{{item}}</li><span>{{item}}</span>',
        { list: ["a"] }
      );
      // The span is outside the each — item is not in the outer scope
      const span = container.querySelector("span")!;
      expect(span.textContent).not.toBe("a");
    });

    it("tracks generator reads across updates and destroys replaced rows", async () => {
      let destroyed = 0;
      class Item extends Component {
        static template = "item";
        onDestroy() { destroyed++; }
      }
      const list = signal([1, 2, 3]);
      const renderer = new Transpiler({ registry: { "x-item": { component: Item } } });
      const root = makeContainer();
      renderer.transpile(new TemplateParser().parse('<x-item @each="id of items()"/>'),
        { *items() { yield* list.value; } }, root);
      expect(root.children).toHaveLength(3);
      expect(destroyed).toBe(0);
      list.value = [4, 5];
      await nextTick();
      expect(root.children).toHaveLength(2);
      expect(destroyed).toBe(3);
      list.value = [];
      await nextTick();
      expect(root.children).toHaveLength(0);
      expect(destroyed).toBe(5);
    });
  });

  describe("@key keyed reconciliation", () => {
    it("keeps a routed draft and concurrent page updates on row refresh", async () => {
      const rows = signal(["first"]), label = signal("before");
      class Page extends Component {
        static template = '<input @if="true"/>{{label.value}}';
        label = label;
      }
      const root = transpile('<div @each="name of rows.value" @key="1" @title="name">' +
        '<router><route @path="*" @component="Page"/></router></div>', { rows, Page });
      const input = root.querySelector("input")!;
      input.value = "draft";
      rows.value = ["second"];
      label.value = "after";
      await nextTick();
      expect(root.querySelector("div")!.title).toBe("second");
      expect(root.querySelector("input")!.value).toBe("draft");
      expect(root.textContent).toBe("after");
      new Transpiler().destroy(root);
    });

    it("renders the same as unkeyed initially", () => {
      const list = signal([{ id: 1, name: "a" }, { id: 2, name: "b" }]);
      const container = transpile('<li @each="item of list.value" @key="item.id">{{item.name}}</li>', { list });
      const items = container.querySelectorAll("li");
      expect(items).toHaveLength(2);
      expect(items[0].textContent).toBe("a");
      expect(items[1].textContent).toBe("b");
    });

    it("reuses existing DOM nodes for matching keys", async () => {
      const list = signal([{ id: 1 }, { id: 2 }, { id: 3 }]);
      const container = transpile('<li @each="item of list.value" @key="item.id">x</li>', { list });
      const [li1, li2, li3] = Array.from(container.querySelectorAll("li"));

      list.value = [{ id: 1 }, { id: 3 }]; // remove id:2
      await Promise.resolve();

      const remaining = container.querySelectorAll("li");
      expect(remaining).toHaveLength(2);
      expect(remaining[0]).toBe(li1); // reused
      expect(remaining[1]).toBe(li3); // reused
    });

    it("reorders DOM nodes without recreating them", async () => {
      const list = signal([{ id: 1 }, { id: 2 }, { id: 3 }]);
      const container = transpile('<li @each="item of list.value" @key="item.id">x</li>', { list });
      const [li1, li2, li3] = Array.from(container.querySelectorAll("li"));

      list.value = [{ id: 3 }, { id: 1 }, { id: 2 }];
      await Promise.resolve();

      const reordered = container.querySelectorAll("li");
      expect(reordered[0]).toBe(li3);
      expect(reordered[1]).toBe(li1);
      expect(reordered[2]).toBe(li2);
    });

    it("supersedes a pending text write when onChanges restores the displayed value", async () => {
      const name = signal("A"), rows = [name];
      const el = transpile('<b @each="n of rows" @key="1">{{n}}</b>', {
        rows, onChanges() { name.value = "A"; },
      });
      name.value = "B";
      await nextTick();
      expect(el.textContent).toBe("A");
    });

    it("installs repeated native children in order and retires their listeners", async () => {
      const rows = signal([1, 2]), pick = vi.fn();
      const el = transpile(
        '<li @each="r of rows" @key="r"><b>{{count($ref)}}</b><button @on:click="pick(r)">go</button></li>',
        { rows, pick, count: (b: HTMLElement) => b.parentElement.childElementCount },
      );
      expect(el.textContent).toBe("1go1go");
      const [first, second] = el.querySelectorAll("button");
      rows.value = [2, 3];
      await nextTick();
      first.click();
      second.click();
      expect(pick.mock.calls).toEqual([[2]]);
    });

    it("refreshes mutable keyed rows in order and switches signal dependencies", async () => {
      const old = signal("A"), item = { label: "one", name: old }, list = signal([item]);
      const el = transpile('<li @each="r of list" @key="1" @title="r.label">{{r.label}}<b>{{r.name}}</b></li>', { list });
      item.label = "two";
      item.name = signal("B");
      list.value = [item];
      await nextTick();
      expect([el.querySelector("li")!.title, el.textContent]).toEqual(["two", "twoB"]);
      item.name.value = "C";
      old.value = "stale";
      await nextTick();
      expect(el.textContent).toBe("twoC");
    });

    it("calls onDestroy only for removed keys", async () => {
      const destroyed: number[] = [];
      class Item extends Component {
        id = 0;
        onMount() { this.id = this.args.id; }
        onDestroy() { destroyed.push(this.id); }
      }
      const list = signal([{ id: 1 }, { id: 2 }, { id: 3 }]);
      const parser = new TemplateParser();
      const registry = {
        "x-item": { selector: "", component: Item as any, nodes: parser.parse("<span></span>") },
      };
      const transpiler = new Transpiler({ registry });
      const container = makeContainer();
      transpiler.transpile(
        parser.parse('<x-item @each="item of list.value" @key="item.id" @:id="item.id"></x-item>'),
        { list },
        container
      );

      list.value = [{ id: 1 }, { id: 3 }];
      await Promise.resolve();

      expect(destroyed).toEqual([2]);
    });

    it("does not set @key as a DOM attribute", () => {
      const list = [{ id: 1 }];
      const container = transpile('<li @each="item of list" @key="item.id">x</li>', { list });
      expect(container.querySelector("li")!.hasAttribute("@key")).toBe(false);
    });
  });

  describe("template signal values", () => {
    it("tracks values in operators, calls, attributes and structural directives", async () => {
      const n = signal(0), rows = signal(["a"]), index = vi.fn(() => 0);
      const user = signal<string[] | null>(null), double = computed(() => 2 * n.value);
      const el = transpile(
        '<p @title="n + 1">{{n === 0}}/{{double + 1}}/{{user?.[index()] ?? user?.toString() ?? "-"}}</p>' +
        '<b @if="n">{{rows.join(",")}}</b><i @each="row of rows" @key="row">{{row}}</i>',
        { n, double, rows, user, index });
      expect([el.querySelector("p")!.title, el.textContent, index.mock.calls.length]).toEqual(["1", "true/1/-a", 0]);
      n.value = 2;
      rows.value = ["x", "y"];
      user.value = ["A"];
      await nextTick();
      expect([el.querySelector("p")!.title, el.textContent]).toEqual(["3", "false/5/Ax,yxy"]);
    });

    it("writes through signal references once and preserves explicit access", () => {
      const n = signal(2), cell = signal(4), seen = vi.fn();
      const enabled = signal(false);
      class Model {
        static $imports = { enabled };
        n = n;
        seen = seen;
        cells = [cell];
        i = 0;
      }
      const data = new Model();
      const button = transpile(
        '<button @on:click="seen(n++, ++n, n.value, n.peek()); cells[i++] += n; enabled = !enabled"/>', data
      ).querySelector("button")!;
      button.click();
      expect(seen).toHaveBeenCalledWith(2, 4, 4, 4);
      expect([data.n === n, data.i, cell.value, enabled.value]).toEqual([true, 1, 8, true]);
    });

    it("keeps bind and forwarded props live when keyed rows are reused", async () => {
      class Editor extends Component {
        static template = '<button @on:click="args.n++">{{args.n + 1}}</button><input @bind="args.n"/>';
        doubled = this.computed(() => this.args.n.value * 2);
      }
      const first = signal(1), second = signal(8), rows = signal([first]);
      const root = makeContainer();
      new Transpiler({ registry: { "x-editor": { component: Editor } } }).transpile(
        new TemplateParser().parse('<x-editor @each="n of rows" @key="1" @:n="n"/>'), { rows }, root);
      const button = root.querySelector("button")!;
      rows.value = [second];
      await nextTick();
      button.click();
      await nextTick();
      expect([first.value, second.value, button.textContent, root.querySelector("input")!.value]).toEqual([1, 9, "10", "9"]);
    });
  });

  describe("@let directive", () => {
    it("makes initialized variable available in children", () => {
      const container = transpile('<div @let="x = 42">{{x}}</div>');
      expect(container.querySelector("div")!.textContent).toBe("42");
    });

    it("creates the element in the DOM", () => {
      const container = transpile('<div @let="x = 1"></div>');
      expect(container.querySelector("div")).not.toBeNull();
    });

    it("can reference scope variable in expression", () => {
      const container = transpile('<div @let="label = prefix + \' world\'">{{label}}</div>', {
        prefix: "hello",
      });
      expect(container.querySelector("div")!.textContent).toBe("hello world");
    });

    it("makes $ref available to refer to the current element", () => {
      const container = transpile('<div @let="x = 1" id="test"></div>');
      const div = container.querySelector("div")!;
      // In Kasper, @let sets $ref in the scope to the current element.
      // We can verify this by using it in an interpolation or similar.
      const container2 = transpile('<div @let="x = 1" id="myid">{{$ref.id}}</div>');
      expect(container2.querySelector("div")!.textContent).toBe("myid");
    });
  });

  describe("void elements", () => {
    it("renders children into parent when using <void>", () => {
      const container = transpile("<void><span>1</span><span>2</span></void>");
      expect(container.querySelectorAll("span")).toHaveLength(2);
      expect(container.querySelector("void")).toBeNull();
    });

    it("does not create a wrapper element for <void>", () => {
      const container = transpile("<void>hello</void>");
      expect(container.childNodes).toHaveLength(1);
      expect(container.firstChild!.nodeType).toBe(Node.TEXT_NODE);
    });

    it("renders multiple children without a wrapper when used with @if", () => {
      const source = '<void @if="show"><p>A</p><p>B</p></void>';
      const container = transpile(source, { show: true });
      expect(container.querySelectorAll("p")).toHaveLength(2);
      expect(container.querySelector("void")).toBeNull();
    });

    it("renders nothing with @if false and no wrapper element", () => {
      const source = '<void @if="show"><p>A</p><p>B</p></void>';
      const container = transpile(source, { show: false });
      expect(container.querySelectorAll("p")).toHaveLength(0);
      expect(container.querySelector("void")).toBeNull();
    });

    it("renders multiple children per iteration with @each", () => {
      const source = '<void @each="item of list"><dt>{{item.k}}</dt><dd>{{item.v}}</dd></void>';
      const container = transpile(source, { list: [{ k: "a", v: 1 }, { k: "b", v: 2 }] });
      expect(container.querySelectorAll("dt")).toHaveLength(2);
      expect(container.querySelectorAll("dd")).toHaveLength(2);
      expect(container.querySelector("void")).toBeNull();
    });
  });

  describe("components", () => {
    class MyComponent {
      args: any;
      constructor(props: any) {
        this.args = props.args;
      }
      greet() {
        return "Hello " + (this.args.name || "World");
      }
    }

    it("renders a component from registry", () => {
      const parser = new TemplateParser();
      // Component template: <p>{{greet()}}</p>
      const nodes = parser.parse("<p>{{greet()}}</p>");
      const registry = {
        "my-comp": {
          selector: "my-comp",
          component: MyComponent as any,
          template: document.createElement("div"),
          nodes: nodes,
        },
      };
      const transpiler = new Transpiler({ registry });
      const container = makeContainer();
      transpiler.transpile(parser.parse(`<my-comp @:name="'Alice'"></my-comp>`), {}, container);

      expect(container.querySelector("p")!.textContent).toBe("Hello Alice");
    });

    it("passes multiple arguments to components", () => {
      const parser = new TemplateParser();
      const nodes = parser.parse("<span>{{args.a}} {{args.b}}</span>");
      const registry = {
        "test-args": {
          selector: "test-args",
          component: MyComponent as any,
          template: document.createElement("div"),
          nodes: nodes,
        },
      };
      const transpiler = new Transpiler({ registry });
      const container = makeContainer();
      transpiler.transpile(
        parser.parse('<test-args @:a="1" @:b="2"></test-args>'),
        {},
        container
      );

      expect(container.querySelector("span")!.textContent).toBe("1 2");
    });

    it("passes non-string args as their actual type", () => {
      const received: any[] = [];
      class TypeChecker extends Component {
        onMount() { received.push(this.args.num, this.args.flag, this.args.obj); }
      }
      const parser = new TemplateParser();
      const registry = {
        "type-check": {
          selector: "",
          component: TypeChecker as any,
          nodes: parser.parse("<span></span>"),
        },
      };
      const transpiler = new Transpiler({ registry });
      transpiler.transpile(
        parser.parse('<type-check @:num="42" @:flag="true" @:obj="myObj"></type-check>'),
        { myObj: { x: 1 } },
        makeContainer()
      );

      expect(received[0]).toBe(42);
      expect(typeof received[0]).toBe("number");
      expect(received[1]).toBe(true);
      expect(typeof received[1]).toBe("boolean");
      expect(received[2]).toEqual({ x: 1 });
    });

    it("getter returning a function arg is accessible and callable via the getter", () => {
      const onDelete = () => "deleted";
      let instance: any;
      class WithGetter extends Component {
        get onDelete() { return this.args.onDelete; }
        onMount() { instance = this; }
      }
      const parser = new TemplateParser();
      const registry = {
        "x-getter": {
          selector: "",
          component: WithGetter as any,
          nodes: parser.parse("<span></span>"),
        },
      };
      const transpiler = new Transpiler({ registry });
      transpiler.transpile(
        parser.parse('<x-getter @:onDelete="onDelete"></x-getter>'),
        { onDelete },
        makeContainer()
      );
      expect(instance.onDelete).toBe(onDelete);
      expect(instance.onDelete()).toBe("deleted");
    });

    it("passes a signal reference as an arg", () => {
      const count = signal(0);
      let receivedSignal: any;
      class Watcher extends Component {
        onMount() { receivedSignal = this.args.count; }
      }
      const parser = new TemplateParser();
      const registry = {
        "x-watch": {
          selector: "",
          component: Watcher as any,
          nodes: parser.parse("<span></span>"),
        },
      };
      const transpiler = new Transpiler({ registry });
      transpiler.transpile(
        parser.parse('<x-watch @:count="count"></x-watch>'),
        { count },
        makeContainer()
      );

      expect(receivedSignal).toBe(count);
      count.value = 5;
      expect(receivedSignal.value).toBe(5);
    });
  });

  describe("error handling", () => {
    it("throws error on invalid expression in interpolation", () => {
      expect(() => transpile("{{ 1 + }}")).toThrow(/\[K004-3\]/);
    });

    it("includes the tag name and original error code in context", () => {
      const source = '<div id="{{ 1 + }}"></div>';
      const err = (() => { try { transpile(source); } catch(e) { return e as any; } })();
      expect(err.message).toMatch(/\[K004-3\]/);
      expect(err.message).toMatch(/at <div>/);
    });
  });

  describe("@on: event binding", () => {
    it("updates captured variables while keeping local declarations scoped", () => {
      const data = { cursor: 0, rows: [2, 5], n: 40 };
      const button = transpile(
        '<button @let="n = 1" @on:click="rows[cursor++] += n++"/>', data
      ).querySelector("button")!;
      button.click();
      button.click();
      expect(data).toMatchObject({ cursor: 2, rows: [3, 7], n: 40 });
    });

    it("keeps event locals separate from the model and its prototype", () => {
      const data = { $event: "outer", capture: vi.fn() };
      const button = transpile(
        '<button @on:click="__proto__ = $event; capture($event)"/>', data
      ).querySelector("button")!;
      button.click();
      expect(data.capture).toHaveBeenCalledWith(expect.any(Event));
      expect(data.$event).toBe("outer");
      expect(Object.getPrototypeOf(data)).toBe(Object.prototype);
    });

    it("does not set @on: as a DOM attribute", () => {
      const handler = vi.fn();
      const container = transpile('<button @on:click="handler()"></button>', { handler });
      expect(container.querySelector("button")!.hasAttribute("@on:click")).toBe(false);
    });

    describe("form input binding", () => {
      it("text input: @on:input updates signal, @value reflects it", () => {
        const name = signal("initial");
        const container = transpile(
          '<input type="text" @value="name.value" @on:input="name.value = $event.target.value" />',
          { name }
        );
        const input = container.querySelector("input")! as HTMLInputElement;
        expect(input.getAttribute("value")).toBe("initial");

        input.value = "updated";
        input.dispatchEvent(new Event("input"));
        expect(name.value).toBe("updated");
      });

      it("checkbox: @on:change updates signal, @checked reflects it", () => {
        const agreed = signal(false);
        const container = transpile(
          '<input type="checkbox" @checked="agreed.value" @on:change="agreed.value = $event.target.checked" />',
          { agreed }
        );
        const input = container.querySelector("input")! as HTMLInputElement;
        expect(input.getAttribute("checked")).toBeNull();

        input.checked = true;
        input.dispatchEvent(new Event("change"));
        expect(agreed.value).toBe(true);
      });

      it("select: @on:change updates signal, @value reflects it", () => {
        const color = signal("red");
        const container = transpile(
          '<select @value="color.value" @on:change="color.value = $event.target.value"><option value="red">Red</option><option value="blue">Blue</option></select>',
          { color }
        );
        const select = container.querySelector("select")! as HTMLSelectElement;
        expect(select.getAttribute("value")).toBe("red");

        select.value = "blue";
        select.dispatchEvent(new Event("change"));
        expect(color.value).toBe("blue");
      });

      it("textarea: @on:input updates signal, @value reflects it", () => {
        const bio = signal("hello");
        const container = transpile(
          '<textarea @value="bio.value" @on:input="bio.value = $event.target.value"></textarea>',
          { bio }
        );
        const textarea = container.querySelector("textarea")! as HTMLTextAreaElement;
        expect(textarea.getAttribute("value")).toBe("hello");

        textarea.value = "world";
        textarea.dispatchEvent(new Event("input"));
        expect(bio.value).toBe("world");
      });

      it("text input: signal update reflects back into the DOM attribute", async () => {
        const name = signal("first");
        const container = transpile(
          '<input type="text" @value="name.value" @on:input="name.value = $event.target.value" />',
          { name }
        );
        const input = container.querySelector("input")! as HTMLInputElement;
        expect(input.getAttribute("value")).toBe("first");

        name.value = "second";
        await nextTick();
        expect(input.getAttribute("value")).toBe("second");
      });
    });

    describe("modifiers", () => {
      it(".prevent calls preventDefault", () => {
        let prevented = false;
        const container = transpile('<button @on:click.prevent="handler()"></button>', { handler: () => {} });
        container.querySelector("button")!.addEventListener("click", (e) => {
          prevented = e.defaultPrevented;
        });
        container.querySelector("button")!.click();
        expect(prevented).toBe(true);
      });

      it(".stop calls stopPropagation", () => {
        let bubbled = false;
        const container = transpile('<div><button @on:click.stop="handler()"></button></div>', { handler: () => {} });
        container.querySelector("div")!.addEventListener("click", () => { bubbled = true; });
        container.querySelector("button")!.click();
        expect(bubbled).toBe(false);
      });

      it(".once fires the handler only once", () => {
        const handler = vi.fn();
        const container = transpile('<button @on:click.once="handler()"></button>', { handler });
        const btn = container.querySelector("button")!;
        btn.click();
        btn.click();
        btn.click();
        expect(handler).toHaveBeenCalledOnce();
      });

      it("multiple modifiers can be combined", () => {
        let prevented = false;
        let bubbled = false;
        const container = transpile('<div><button @on:click.prevent.stop="handler()"></button></div>', { handler: () => {} });
        container.querySelector("div")!.addEventListener("click", () => { bubbled = true; });
        container.querySelector("button")!.addEventListener("click", (e) => { prevented = e.defaultPrevented; });
        container.querySelector("button")!.click();
        expect(prevented).toBe(true);
        expect(bubbled).toBe(false);
      });
    });
  });

  describe("@ref", () => {
    it("sets a property on the component instance after render", () => {
      const parser = new TemplateParser();

      class FormComp extends Component {
        emailInput: HTMLElement | null = null;
      }

      const registry = {
        "form-comp": {
          selector: "form-comp",
          component: FormComp as any,
          template: document.createElement("div"),
          nodes: parser.parse('<input @ref="emailInput" type="email" />'),
        },
      };

      const transpiler = new Transpiler({ registry });
      const container = document.createElement("div");
      let instance: FormComp | null = null;

      class Wrapper extends Component {
        onRender() {
          instance = (container.querySelector("form-comp") as any)?.$kasperInstance ?? null;
        }
      }
      const outerRegistry = {
        ...registry,
        "wrap-comp": {
          selector: "wrap-comp",
          component: Wrapper as any,
          template: document.createElement("div"),
          nodes: parser.parse("<form-comp></form-comp>"),
        },
      };
      const outerTranspiler = new Transpiler({ registry: outerRegistry });
      outerTranspiler.transpile(parser.parse("<wrap-comp></wrap-comp>"), {}, container);

      const formInstance = (container.querySelector("form-comp") as any)?.$kasperInstance as FormComp;
      expect(formInstance.emailInput).not.toBeNull();
      expect((formInstance.emailInput as HTMLElement).tagName.toLowerCase()).toBe("input");
    });

    it("sets a scope variable when used outside a component", () => {
      const entity: any = { myDiv: null };
      const container = transpile('<div @ref="myDiv"></div>', entity);
      expect(entity.myDiv).not.toBeNull();
      expect((entity.myDiv as HTMLElement).tagName.toLowerCase()).toBe("div");
    });

    it("does not set @ref as a DOM attribute", () => {
      const entity: any = { myEl: null };
      const container = transpile('<span @ref="myEl">text</span>', entity);
      expect(container.querySelector("span")!.hasAttribute("ref")).toBe(false);
      expect(container.querySelector("span")!.hasAttribute("@ref")).toBe(false);
    });
  });
});
