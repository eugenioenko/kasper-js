// Structural directives render into a range between comments, while
// ordinary children render into a DOM node.
export type RenderParent = Node | Boundary;

export class Boundary {
  readonly start: Comment;
  disposed = false;
  readonly end: Comment;

  constructor(parent: RenderParent, label: string = "boundary") {
    this.start = document.createComment(`${label}-start`);
    this.end = document.createComment(`${label}-end`);
    if (parent instanceof Boundary) {
      parent.insert(this.start);
      parent.insert(this.end);
    } else {
      parent.appendChild(this.start);
      parent.appendChild(this.end);
    }
  }

  public clear(): void {
    let current = this.start.nextSibling;
    while (current && current !== this.end) {
      const toRemove = current;
      current = current.nextSibling;
      toRemove.parentNode?.removeChild(toRemove);
    }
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
