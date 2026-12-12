import { syncMount } from "./scheduler";
import { Boundary } from "./boundary";
import { nextSibling, parentNode, parentMethods, removeNode, refreshNode, refreshChildren } from "./dom-lifecycle";
import type { Scope } from "./scope";

type RowBinding = { run: () => void; nextInRow?: RowBinding };

// The nearest reusable row or conditional owns retries of lazy descendants.
export type ReuseOwner = {
  boundary: Boundary;
  failed?: boolean;
  // null starts an empty list. An absent list uses the live DOM.
  first?: RowBinding | null;
  last?: RowBinding;
};
export type Row = ReuseOwner & { scope: Scope; content: Node | Boundary };

// Plain rows have a fixed binding order. Link the existing disposers in
// that order so a refresh needs neither a DOM walk nor another array.
export function trackRowBinding(owner: ReuseOwner | undefined, stop: RowBinding) {
  if (owner?.first === undefined) return;
  if (owner.last) owner.last.nextInRow = stop;
  else owner.first = stop;
  owner.last = stop;
}

// Nested structures and components own their own refresh order and lifetime.
export function useDOMRefresh(owner?: ReuseOwner) {
  if (owner) owner.first = owner.last = undefined;
}

// Native moves preserve live input focus and iframe state on reorder.
function move(parent: Node, node: Node, before: Node) {
  const moveBefore = parentMethods(parent).moveBefore;
  if (parentNode(node) === parent && typeof moveBefore === "function") {
    moveBefore.call(parent, node, before);
  } else Node.prototype.insertBefore.call(parent, node, before);
}

function remove(content: Row["content"]) {
  if (content instanceof Boundary) {
    content.clear();
    content.start.remove();
    content.end.remove();
  } else removeNode(content);
}

// A normal row owns one node. Wrapperless rows own a range, including any
// markers added by nested structural directives after the initial render.
export function reconcile(
  boundary: Boundary,
  mounted: Map<unknown, Row>,
  pending: Map<unknown, Scope>,
  grouped: boolean,
  render: (scope: Scope, parent: Boundary, row: Row) => Node
) {
  boundary.removing(() => {
    for (const [key, row] of mounted) {
      if (boundary.disposed) return;
      // A rejected lazy mount can remove a host between list updates.
      if (row.failed || !pending.has(key) || (!(row.content instanceof Boundary) && !parentNode(row.content))) {
        mounted.delete(key);
        remove(row.content);
      }
    }
  });

  let failure: { error: unknown } | undefined;
  let cursor: Node = boundary.start;
  for (const [key, scope] of pending) {
    if (boundary.disposed) return;
    let row = mounted.get(key);
    const reused = !!row;
    if (row) {
      Object.assign(row.scope.values, scope.values);
      const content = row.content;
      if (row.first !== undefined) {
        for (let stop = row.first; stop; stop = stop.nextInRow) stop.run();
      } else if (content instanceof Boundary) refreshChildren(content.start.nextSibling, content.end);
      else refreshNode(content);
    } else {
      const target = grouped ? new Boundary(boundary, "row") : boundary;
      try {
        row = { scope: scope, content: target, boundary: boundary, first: grouped ? undefined : null, last: undefined };
        const node = render(scope, target, row);
        if (!grouped) row.content = node;
        mounted.set(key, row);
      } catch (error) {
        if (grouped) remove(target);
        if (syncMount) throw error;
        // A failed retry must not strand later rows with stale scopes.
        failure ??= { error: error };
        continue;
      }
    }
    if (boundary.disposed) return;

    const content = row.content;
    const before = nextSibling(cursor);
    if (content instanceof Boundary) {
      if (before !== content.start) {
        for (const node of [content.start, ...content.nodes(), content.end]) {
          if (boundary.disposed) return;
          move(boundary.parent, node, before);
        }
      }
      cursor = content.end;
    } else {
      // One displaced row may precede an otherwise correctly ordered run.
      // Leave the run in place and move that row when its key is visited.
      // New rows must still be inserted before stable siblings.
      if (before !== content && !(reused && before && before !== boundary.end && nextSibling(before) === content)) {
        move(boundary.parent, content, before);
      }
      cursor = content;
    }
  }
  if (failure) throw failure.error;
}
