export class Scope {
  public values: Record<string, any>;
  public parent: Scope;

  constructor(parent?: Scope, entity?: Record<string, any>) {
    this.parent = parent ? parent : null;
    this.values = entity ? entity : {};
  }

  public init(entity?: Record<string, any>): void {
    this.values = entity ? entity : {};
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
