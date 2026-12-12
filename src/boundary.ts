import type { Component } from "./component";
import { syncMount, isPending } from "./scheduler";
import { isQueued } from "./signal";
import { bindingsKey, endKey, detach, destroyNode, nextSibling, trackEffect, type Binding, type BoundNode } from "./dom-lifecycle";

// Structural directives render into a range between comments, while
// ordinary children render into a DOM node.
export type RenderParent = Node | Boundary;

// Named controls can shadow appendChild and insertBefore on a form.
export function append(parent: RenderParent, node: Node) {
  if (parent instanceof Boundary) {
    const target = parent.parent;
    if (target) Node.prototype.insertBefore.call(target, node, parent.end);
  } else if (parent) Node.prototype.appendChild.call(parent, node);
}

export class Boundary {
  readonly start: Comment & BoundNode;
  private refresh?: () => void;
  private clearing = false;
  readonly end: Comment;

  get disposed() { return this.start[bindingsKey] === null; }

  // A child mount can tear down the entire range before setup returns.
  // Use the marker's normal binding list for both refresh and disposal.
  track(stop: Binding) {
    if (this.disposed) return stop();
    this.start[endKey] = this.end;
    this.refresh = stop.run;
    trackEffect(this.start, stop);
  }

  // A structural update may still be in the signal queue (including an
  // earlier write in the same batch) or waiting for its DOM commit.
  get blocker(): Boundary | undefined {
    // Child mount hooks need a complete first render, even if an outer
    // update is already waiting to replace it.
    if (this.disposed || this.clearing) return this;
    if (syncMount) return;
    if (isPending(this.owner, this) || isQueued(this.refresh)) return this;
    return this.outer?.blocker;
  }

  constructor(parent: RenderParent, label: string = "boundary", readonly outer?: Boundary, readonly owner?: Component) {
    this.start = document.createComment(`${label}-start`);
    this.end = document.createComment(`${label}-end`);
    append(parent, this.start);
    append(parent, this.end);
  }

  // Hooks may write signals read by the subtree being removed. Keyed
  // rows that survive will be refreshed after the removal pass.
  removing(remove: () => void) {
    this.clearing = true;
    try { remove(); } finally { this.clearing = false; }
  }

  public clear(): void {
    this.removing(() => {
      // A disconnectedCallback can reinsert itself before the same marker.
      const nodes = this.nodes();
      const parent = this.parent;
      for (const child of nodes) destroyNode(child);
      for (const child of nodes) detach(child, parent);
    });
  }

  public nodes(): Node[] {
    const result: Node[] = [];
    let current = this.start.nextSibling;
    while (current && current !== this.end) {
      result.push(current);
      current = nextSibling(current);
    }
    return result;
  }

  public get parent(): Node | null {
    return this.start.parentNode;
  }
}
