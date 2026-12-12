export class Scope {
  public values: Record<string, any>;
  public parent: Scope;
  // Projection belongs to the live render, never to retained slot arrays.
  public caller?: Scope;

  constructor(parent?: Scope, entity?: Record<string, any>, public keyed: boolean = parent?.keyed ?? false) {
    this.parent = parent ?? null;
    this.caller = parent?.caller;
    this.values = entity ?? {};
  }

  public init(entity?: Record<string, any>): void {
    this.values = entity ?? {};
  }

  public set(name: string, value: any) {
    this.values[name] = value;
  }

  public get(key: string): any {
    const value = this.values[key];
    if (value !== undefined) return value;

    const imported = (this.values.constructor as any)?.$imports?.[key];
    if (imported !== undefined) return imported;

    if (this.parent !== null) {
      return this.parent.get(key);
    }

    return window[key as keyof typeof window];
  }
}

// An undefined binding still shadows the outer name.
export class LocalScope extends Scope {
  public get(key: string): any {
    return key in this.values ? this.values[key] : this.parent.get(key);
  }
}

// Events and arrows introduce temporary bindings. Existing names belong to
// their nearest lexical scope. Never assign through a component boundary.
export class CallbackScope extends LocalScope {
  public set(name: string, value: any) {
    if (name in this.values) return super.set(name, value);
    for (let scope = this.parent; scope; scope = scope.parent) {
      if (name in scope.values) {
        scope.values[name] = value;
        return;
      }
      if ("$instance" in scope.values) break;
    }
    super.set(name, value);
  }
}
