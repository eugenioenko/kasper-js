// @vitest-environment node
import { describe, it, expect, vi } from "vitest";
import { signal, effect, computed, batch } from "../src/signal";

describe("Signals", () => {
  it("holds a value", () => {
    const s = signal(10);
    expect(s.value).toBe(10);
  });

  it("updates value", () => {
    const s = signal(10);
    s.value = 20;
    expect(s.value).toBe(20);
  });

  it("triggers effect on change", () => {
    const s = signal(10);
    let result = 0;
    effect(() => {
      result = s.value;
    });
    expect(result).toBe(10);
    s.value = 42;
    expect(result).toBe(42);
  });

  it("tracks multiple dependencies", () => {
    const a = signal(1);
    const b = signal(2);
    let sum = 0;
    effect(() => {
      sum = a.value + b.value;
    });
    expect(sum).toBe(3);
    a.value = 10;
    expect(sum).toBe(12);
    b.value = 20;
    expect(sum).toBe(30);
  });

  it("works with nested effects", () => {
    const parent = signal("p");
    const child = signal("c");
    const spy = vi.fn();

    effect(() => {
      parent.value; // subscribe parent
      effect(() => {
        child.value; // subscribe child
        spy();
      });
    });

    expect(spy).toHaveBeenCalledTimes(1);
    child.value = "c2";
    expect(spy).toHaveBeenCalledTimes(2);
    parent.value = "p2";
    // Parent re-run triggers a new child effect
    expect(spy).toHaveBeenCalledTimes(3);
  });

  it("computed updates when dependencies change", () => {
    const firstName = signal("John");
    const lastName = signal("Doe");
    const fullName = computed(() => `${firstName.value} ${lastName.value}`);

    expect(fullName.value).toBe("John Doe");

    firstName.value = "Jane";
    expect(fullName.value).toBe("Jane Doe");

    lastName.value = "Smith";
    expect(fullName.value).toBe("Jane Smith");
  });

  it("toString returns string representation of value", () => {
    expect(signal(42).toString()).toBe("42");
    expect(signal("hello").toString()).toBe("hello");
    expect(signal(true).toString()).toBe("true");
  });

  it("peek returns value without tracking dependencies", () => {
    const s = signal(99);
    let effectRuns = 0;
    effect(() => {
      effectRuns++;
      // read via peek — should NOT subscribe
      s.peek();
    });
    expect(effectRuns).toBe(1);
    s.value = 100;
    // effect should not re-run because peek was used, not .value
    expect(effectRuns).toBe(1);
    expect(s.peek()).toBe(100);
  });

  it("effect disposer stops re-runs after cleanup", () => {
    const s = signal(0);
    let runs = 0;
    const dispose = effect(() => {
      s.value;
      runs++;
    });
    expect(runs).toBe(1);
    s.value = 1;
    expect(runs).toBe(2);
    dispose();
    s.value = 2;
    // should not re-run after disposal
    expect(runs).toBe(2);
  });

  it("does not notify subscribers when value is set to the same value", () => {
    const s = signal("same");
    let runs = 0;
    effect(() => { s.value; runs++; });
    expect(runs).toBe(1);
    s.value = "same";
    expect(runs).toBe(1);
  });

  describe("batch", () => {
    it("flushes all effects once after all writes", () => {
      const a = signal(0);
      const b = signal(0);
      let runs = 0;
      effect(() => { a.value; b.value; runs++; });
      expect(runs).toBe(1);

      batch(() => {
        a.value = 1;
        b.value = 2;
      });

      expect(runs).toBe(2);
      expect(a.value).toBe(1);
      expect(b.value).toBe(2);
    });

    it("delivers each change to watchers in order", () => {
      const s = signal(0);
      const calls: [number, number][] = [];
      s.onChange((n, o) => calls.push([n, o]));

      batch(() => {
        s.value = 1;
        s.value = 2;
      });

      expect(calls).toEqual([[1, 0], [2, 1]]);
    });

    it("deduplicates effects triggered by multiple signals", () => {
      const a = signal(0);
      const b = signal(0);
      let runs = 0;
      effect(() => { a.value + b.value; runs++; });
      expect(runs).toBe(1);

      batch(() => {
        a.value = 10;
        b.value = 20;
      });

      expect(runs).toBe(2);
    });
  });

  describe("onChange", () => {
    it("calls the watcher with new and old values on change", () => {
      const s = signal(1);
      const calls: [number, number][] = [];
      s.onChange((n, o) => calls.push([n, o]));
      s.value = 2;
      s.value = 3;
      expect(calls).toEqual([[2, 1], [3, 2]]);
    });

    it("does not fire when value is set to the same value", () => {
      const s = signal("a");
      const spy = vi.fn();
      s.onChange(spy);
      s.value = "a";
      expect(spy).not.toHaveBeenCalled();
    });

    it("does not fire immediately — only on subsequent changes", () => {
      const s = signal(42);
      const spy = vi.fn();
      s.onChange(spy);
      expect(spy).not.toHaveBeenCalled();
    });

    it("stop function removes the watcher", () => {
      const s = signal(0);
      const spy = vi.fn();
      const stop = s.onChange(spy);
      s.value = 1;
      expect(spy).toHaveBeenCalledTimes(1);
      stop();
      s.value = 2;
      expect(spy).toHaveBeenCalledTimes(1);
    });
  });

  it("multiple effects on same signal", () => {
    const s = signal(0);
    let r1 = 0, r2 = 0;
    effect(() => {
      s.value;
      r1++;
    });
    effect(() => {
      s.value;
      r2++;
    });

    expect(r1).toBe(1);
    expect(r2).toBe(1);
    s.value = 1;
    expect(r1).toBe(2);
    expect(r2).toBe(2);
  });

  it("signal of signal", () => {
    const inner = signal(1);
    const outer = signal(inner);

    let result = 0;
    effect(() => {
      result = outer.value.value;
    });

    expect(result).toBe(1);
    inner.value = 2;
    expect(result).toBe(2);

    const nextInner = signal(10);
    outer.value = nextInner;
    expect(result).toBe(10);
  });

  describe("computed edge cases", () => {
    it.each([false, true])("recovers from a cycle with a caught read = %s", caught => {
      const trigger = signal(false);
      let calls = 0;
      const a = computed((): number => {
        if (++calls > 20) throw Error("runaway");
        return trigger.value ? b.value + 1 : 0;
      });
      const b = computed((): number => {
        try { return a.value + 1; }
        catch (error) { if (caught) return 0; throw error; }
      });

      expect(() => trigger.value = true).toThrow("Circular dependency detected");
      expect(calls).toBeLessThan(20);
      trigger.value = false;
      expect([a.value, b.value]).toEqual([0, 1]);
    });
  });
});

it("defers nested batches until the outermost batch finishes", () => {
  const n = signal(0);
  const seen: number[] = [];
  effect(() => seen.push(n.value));
  batch(() => {
    n.value = 1;
    batch(() => { n.value = 2; });
    n.value = 3;
  });
  expect(seen).toEqual([0, 3]);
});

it("does not resurrect subscriptions stopped inside a batch", () => {
  const n = signal(0);
  const seen = vi.fn();
  const stop = effect(() => seen(n.value));
  const unwatch = n.onChange(seen);
  batch(() => {
    n.value++;
    stop();
    unwatch();
    n.onChange(seen);
  });
  expect(seen).toHaveBeenCalledOnce();
  n.value++;
  expect(seen).toHaveBeenCalledTimes(2);
});

it("settles unequal computed paths before effects and watchers run", () => {
  const n = signal(1);
  const twice = computed(() => n.value * 2);
  const plus = computed(() => n.value + 1);
  const deep = computed(() => plus.value * 3);
  const sum = computed(() => ({ total: twice.value + deep.value }));
  const seen: number[][] = [];
  const changes: number[] = [];
  effect(() => seen.push([n.value, twice.value, sum.value.total]));
  sum.onChange(value => changes.push(value.total));
  n.value = 2;
  batch(() => { n.value = 3; n.value = 4; });
  expect(seen).toEqual([[1, 2, 8], [2, 4, 13], [4, 8, 23]]);
  expect(changes).toEqual([13, 23]);
});

it("finishes healthy subscriptions before reporting an effect failure", () => {
  const n = signal(0);
  effect(() => { if (n.value === 1) throw Error("broken"); });
  const twice = computed(() => n.value * 2);
  const seen: number[] = [];
  effect(() => seen.push(twice.value));
  expect(() => batch(() => n.value++)).toThrow("broken");
  n.value++;
  expect(seen).toEqual([0, 2, 4]);
});

it("delivers reentrant writes in order without tracking watcher reads", () => {
  const n = signal(0), other = signal(0);
  const seen: number[] = [];
  let runs = 0;
  n.onChange(value => seen.push(value + other.value));
  effect(() => { if (n.value === 1) n.value = 2; });
  effect(() => { runs++; n.value = 1; });
  other.value++;
  expect(seen).toEqual([1, 2]);
  expect(runs).toBe(1);
});

it("recovers a failed dependency even when its value is unchanged", () => {
  const n = signal(1);
  const odd = computed(() => {
    if (n.value === 2 || n.value === 3) throw Error("offline " + n.value);
    return n.value % 2;
  });
  const result = computed(() => 1 + odd.value);
  const status = computed(() => {
    try { return result.value; } catch (error) { return (error as Error).message; }
  });
  expect(() => batch(() => {
    n.value = 2;
    expect(status.value).toBe("offline 2");
    n.value = 3;
    expect(status.value).toBe("offline 3");
  })).toThrow("offline 2");
  expect(() => result.value).toThrow("offline 3");
  n.value = 5;
  expect(status.value).toBe(2);
});

it("reports a queued failure even when another computed pulls and catches it first", () => {
  const n = signal(0), enabled = signal(true);
  const value = computed(() => { if (n.value) throw Error("offline"); return 1; });
  const display = computed(() => {
    const show = enabled.value;
    try { return value.value + Number(show); } catch { return 0; }
  });
  expect(() => batch(() => { enabled.value = false; n.value++; })).toThrow("offline");
  expect(display.value).toBe(0);
});

it("bounds recursive writes but lets a single effect batch many writes", () => {
  const n = signal(0), out = signal(0);
  const doubled = computed(() => out.value * 2);
  effect(() => {
    if (n.value === 1) batch(() => {
      for (let i = 1; i <= 150; i++) out.value = i;
      expect(doubled.value).toBe(300);
    });
    if (n.value > 1) n.value++;
  });
  n.value = 1;
  expect(() => n.value++).toThrow(/recursive/i);
  n.value = 0;
});

it("propagates long acyclic chains of effects and watchers", () => {
  const source = signal(0);
  const progress = signal(0), seen = signal(0);
  let tail = source;
  progress.onChange(value => { seen.value = value; });
  seen.onChange(() => {});
  for (let i = 0; i < 250; i++) {
    const from = tail, to = tail = signal(0);
    const forward = (value: number) => { progress.value = to.value = value + 1; };
    if (i % 2) from.onChange(forward);
    else effect(() => forward(from.value));
  }
  source.value++;
  expect([tail.value, seen.value]).toEqual([251, 251]);
});

it("bounds feedback through computed side effects", () => {
  const x = signal(0), y = signal(0);
  computed(() => { const n = x.value; if (n && n < 500) y.value = n + 1; });
  computed(() => { const n = y.value; if (n) x.value = n + 1; });
  expect(() => x.value++).toThrow(/recursive/i);
});

it("pulls a marked branch even when its shortest path did not change", () => {
  const n = signal(0);
  const stable = computed(() => n.value >> 1);
  const fast = computed(() => n.value + 1);
  const mid = computed(() => n.value + 1);
  const slow = computed(() => mid.value + 1);
  const mixed = computed(() => stable.value + slow.value);
  const row = computed(() => [mixed.value, fast.value]);
  const changes: number[][] = [];
  row.onChange(value => changes.push(value));
  n.value++;
  expect(changes).toEqual([[3, 2]]);
});

it("allows a dependency to reverse direction when a branch changes", () => {
  const flip = signal(false);
  const a = computed((): number => flip.value ? b.value + 1 : 0);
  const switched = computed(() => flip.value);
  const b = computed((): number => switched.value ? 1 : a.value + 1);
  flip.value = true;
  expect([a.value, b.value]).toEqual([2, 1]);
  flip.value = false;
  expect([a.value, b.value]).toEqual([0, 1]);
});
