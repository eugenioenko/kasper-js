import { describe, it, expect } from "vitest";
import { append, Boundary } from "../src/boundary";

describe("Boundary", () => {
  it("creates start and end markers in parent", () => {
    const parent = document.createElement("div");
    new Boundary(parent, "test");
    expect(parent.childNodes).toHaveLength(2);
    expect(parent.childNodes[0].nodeType).toBe(Node.COMMENT_NODE);
    expect(parent.childNodes[0].textContent).toBe("test-start");
    expect(parent.childNodes[1].nodeType).toBe(Node.COMMENT_NODE);
    expect(parent.childNodes[1].textContent).toBe("test-end");
  });

  it("inserts nodes between markers", () => {
    const parent = document.createElement("div");
    const b = new Boundary(parent, "test");
    const span = document.createElement("span");
    append(b, span);
    
    expect(parent.childNodes).toHaveLength(3);
    expect(parent.childNodes[1]).toBe(span);
  });

  it("parent getter returns the parent node", () => {
    const parent = document.createElement("div");
    const b = new Boundary(parent, "test");
    expect(b.parent).toBe(parent);
  });

  it("accepts another Boundary as parent (nested boundaries)", () => {
    const dom = document.createElement("div");
    const outer = new Boundary(dom, "if");
    const inner = new Boundary(outer, "each");
    const span = document.createElement("span");
    append(inner, span);

    // span should be inside the outer boundary (before outer's end marker)
    const outerNodes = outer.nodes();
    expect(outerNodes).toContain(span);
  });

  it("clears only nodes between markers", () => {
    const parent = document.createElement("div");
    const before = document.createTextNode("before");
    parent.appendChild(before);
    
    const b = new Boundary(parent, "test");
    append(b, document.createElement("span"));
    append(b, document.createElement("div"));
    
    const after = document.createTextNode("after");
    parent.appendChild(after);
    
    expect(parent.childNodes).toHaveLength(6); // before, start, span, div, end, after
    
    b.clear();
    
    expect(parent.childNodes).toHaveLength(4); // before, start, end, after
    expect(parent.firstChild).toBe(before);
    expect(parent.lastChild).toBe(after);
  });
});
