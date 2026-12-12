import { Signal } from "./signal";
import { descriptor } from "./utils";

// Inherit no names or setters. Sharing an empty prototype keeps row
// objects compact in engines that store null-prototype objects as maps.
const locals = /* @__PURE__ */ Object.freeze(Object.create(null));

// A keyed argument record starts with ordinary fields. Its first owned
// observer upgrades them to accessors that track replacement of each prop.
export const keyedArgs = /* @__PURE__ */ new WeakMap<object, boolean>();

export class Scope {
  public values: Record<string, any>;
  public parent: Scope;
  // Projection belongs to the live render, never to retained slot arrays.
  public caller?: Scope;

  constructor(parent?: Scope, entity?: Record<string, any>, public keyed: boolean = parent?.keyed ?? false) {
    this.parent = parent ?? null;
    this.caller = parent?.caller;
    this.init(entity);
  }

  public init(entity?: Record<string, any>): void {
    this.values = entity ?? (this.parent ? Object.create(locals) : {});
  }

  public target(_name: string) { return this.values; }

  public set(name: string, value: any) {
    this.target(name)[name] = value;
  }

  public get(key: string): any {
    const value = this.values[key];
    if (value !== undefined) return value;

    const imported = (this.values.constructor as any)?.$imports?.[key];
    if (imported !== undefined) return imported;

    return this.parent ? this.parent.get(key) : window[key as keyof typeof window];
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
  public target(name: string) {
    return assignmentTarget(this, name) ?? this.values;
  }
}

function assignmentTarget(scope: Scope, name: string) {
  for (; scope; scope = scope.parent) {
    const values = scope.values;
    // Avoid invoking the inherited prototype setter on a component.
    if (name === "__proto__" ? descriptor(values, name) : name in values) return values;
    if (!(scope instanceof LocalScope) && "$instance" in values) {
      const imports = (values.constructor as any)?.$imports;
      if (imports && descriptor(imports, name)?.value instanceof Signal) return imports;
      break;
    }
  }
}
