import type { Component } from "./component";
import { syncMount, isPending } from "./scheduler";
import { isQueued } from "./signal";
import { detach, destroyNode, type BoundNode } from "./dom-lifecycle";

// Structural directives render into a range between comments, while
// ordinary children render into a DOM node.
export type RenderParent = Node | Boundary;

export class Boundary {
  readonly start: Comment & BoundNode;
  disposed = false;
  private clearing = false;
  readonly end: Comment;

  // A structural update may still be in the signal queue (including an
  // earlier write in the same batch) or waiting for its DOM commit.
  get blocker(): Boundary | undefined {
    // Child mount hooks need a complete first render, even if an outer
    // update is already waiting to replace it.
    if (this.disposed || this.clearing) return this;
    if (syncMount) return;
    if (isPending(this.owner, this) || isQueued(this.start.$kasperRefresh)) return this;
    return this.outer?.blocker;
  }

  constructor(parent: RenderParent, label: string = "boundary", readonly outer?: Boundary, readonly owner?: Component) {
    this.start = document.createComment(`${label}-start`);
    this.end = document.createComment(`${label}-end`);
    for (const marker of [this.start, this.end]) {
      if (parent instanceof Boundary) parent.insert(marker);
      else parent.appendChild(marker);
    }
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
      for (const child of nodes) if (child.parentNode === parent) detach(child);
    });
  }

  public insert(node: Node): void {
    this.end.parentNode?.insertBefore(node, this.end);
  }

  public nodes(): Node[] {
    const result: Node[] = [];
    let current = this.start.nextSibling;
    while (current && current !== this.end) {
      result.push(current);
      current = current.nextSibling;
    }
    return result;
  }

  public get parent(): Node | null {
    return this.start.parentNode;
  }
}
