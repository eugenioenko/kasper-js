import { Boundary } from "./boundary";
import { destroyNode, refreshNode, refreshChildren } from "./dom-lifecycle";
import type { Scope } from "./scope";

export type Row = { scope: Scope; content: Node | Boundary };

function remove(content: Row["content"]) {
  if (content instanceof Boundary) {
    for (const child of content.nodes()) destroyNode(child);
    content.clear();
    content.start.remove();
    content.end.remove();
  } else {
    destroyNode(content);
    content.parentNode?.removeChild(content);
  }
}

// A normal row owns one node. Wrapperless rows own a range, including any
// markers added by nested structural directives after the initial render.
export function reconcile(
  boundary: Boundary,
  mounted: Map<unknown, Row>,
  pending: Map<unknown, Scope>,
  grouped: boolean,
  render: (scope: Scope, parent: Boundary) => Node
) {
  for (const [key, row] of mounted) {
    if (boundary.disposed) return;
    // A rejected lazy mount can remove a host between list updates.
    if (!pending.has(key) || (!(row.content instanceof Boundary) && !row.content.parentNode)) {
      mounted.delete(key);
      remove(row.content);
    }
  }

  let cursor: Node = boundary.start;
  for (const [key, scope] of pending) {
    if (boundary.disposed) return;
    let row = mounted.get(key);
    if (row) {
      Object.assign(row.scope.values, scope.values);
      const content = row.content;
      if (content instanceof Boundary) refreshChildren(content.start.nextSibling, content.end);
      else refreshNode(content);
    } else {
      const group = grouped && new Boundary(boundary, "row");
      try {
        const node = render(scope, group || boundary);
        row = { scope: scope, content: group || node };
        mounted.set(key, row);
      } catch (error) {
        if (group) remove(group);
        throw error;
      }
    }
    if (boundary.disposed) return;

    const content = row.content;
    const before = cursor.nextSibling;
    if (content instanceof Boundary) {
      if (before !== content.start) {
        for (const node of [content.start, ...content.nodes(), content.end]) {
          boundary.parent.insertBefore(node, before);
        }
      }
      cursor = content.end;
    } else {
      if (before !== content) boundary.parent.insertBefore(content, before);
      cursor = content;
    }
  }
}
