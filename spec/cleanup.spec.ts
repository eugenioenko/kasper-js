// @vitest-environment node
import { describe, it, expect, vi } from "vitest";
import { signal, effect, computed, watch } from "../src/signal";
import { Component } from "../src/component";

describe("AbortSignal Cleanup & Architecture", () => {
  describe("Signal Primitives with AbortSignal", () => {
    it("stops effect when AbortSignal is aborted", () => {
      const s = signal(0);
      const controller = new AbortController();
      let runs = 0;
      
      effect(() => {
        s.value;
        runs++;
      }, { signal: controller.signal });

      expect(runs).toBe(1);
      s.value = 1;
      expect(runs).toBe(2);

      controller.abort();
      s.value = 2;
      expect(runs).toBe(2); // Should not run again
    });

    it("stops onChange when AbortSignal is aborted", () => {
      const s = signal(0);
      const controller = new AbortController();
      const spy = vi.fn();

      s.onChange(spy, { signal: controller.signal });
      s.value = 1;
      expect(spy).toHaveBeenCalledTimes(1);

      controller.abort();
      s.value = 2;
      expect(spy).toHaveBeenCalledTimes(1); // Should not run again
    });

    it("stops computed internal effect when AbortSignal is aborted", () => {
      const s = signal(10);
      const controller = new AbortController();
      const double = computed(() => s.value * 2, { signal: controller.signal });

      expect(double.value).toBe(20);
      s.value = 20;
      expect(double.value).toBe(40);

      controller.abort();
      s.value = 30;
      // Computed value should be stale/stopped
      expect(double.value).toBe(40); 
    });

    it("stops standalone watch when AbortSignal is aborted", () => {
      const s = signal(0);
      const controller = new AbortController();
      const spy = vi.fn();

      watch(s, spy, { signal: controller.signal });
      s.value = 1;
      expect(spy).toHaveBeenCalledTimes(1);

      controller.abort();
      s.value = 2;
      expect(spy).toHaveBeenCalledTimes(1); // Should not run again
    });

    it("immediately stops if AbortSignal is already aborted", () => {
      const s = signal(0);
      const controller = new AbortController();
      controller.abort();
      let runs = 0;

      effect(() => {
        s.value;
        runs++;
      }, { signal: controller.signal });

      expect(runs).toBe(0); // Should not even run the first time
    });
  });

  describe("Component-level Reactive Methods", () => {
    it("auto-cleans this.effect() on destroy", () => {
      const s = signal(0);
      let runs = 0;
      const comp = new Component();
      
      comp.effect(() => {
        s.value;
        runs++;
      });

      expect(runs).toBe(1);
      s.value = 1;
      expect(runs).toBe(2);

      comp.$abortController.abort();
      s.value = 2;
      expect(runs).toBe(2);
    });

    it("auto-cleans this.watch() on destroy", () => {
      const s = signal(0);
      const spy = vi.fn();
      const comp = new Component();

      comp.watch(s, spy);
      s.value = 1;
      expect(spy).toHaveBeenCalledTimes(1);

      comp.$abortController.abort();
      s.value = 2;
      expect(spy).toHaveBeenCalledTimes(1);
    });

    it("auto-cleans this.computed() on destroy", () => {
      const s = signal(10);
      const comp = new Component();
      const double = comp.computed(() => s.value * 2);

      expect(double.value).toBe(20);
      comp.$abortController.abort();
      s.value = 20;
      expect(double.value).toBe(20);
    });
  });

  describe("Memory Integrity", () => {
    it("drops subscriptions when setup fails or the owner aborts during setup", () => {
      const s = signal(0);
      expect(() => effect(() => { throw Error(String(s.value)); })).toThrow("0");
      const owner = new AbortController();
      const run = vi.fn(() => { owner.abort(); return s.value; });
      effect(run, owner);
      s.value++;
      expect(run).toHaveBeenCalledOnce();
      expect((s as any).subscribers).toBeUndefined();
    });

    it("removes internal subscribers from signal when aborted", () => {
      const s = signal(0) as any;
      const controller = new AbortController();
      
      expect(s.subscribers).toBeUndefined();
      
      effect(() => { s.value; }, controller);
      expect(s.subscribers).toBeDefined();
      controller.abort();
      expect(s.subscribers).toBeUndefined();
    });

    it("keeps the original subscriber when a second joins, then releases both", () => {
      const s = signal(0), a = vi.fn(() => s.value), b = vi.fn(() => s.value);
      const stopA = effect(a), stopB = effect(b);
      s.value++;
      stopA();
      s.value++;
      expect([a.mock.calls.length, b.mock.calls.length]).toEqual([2, 3]);
      stopB();
      expect((s as any).subscribers).toBeUndefined();
    });

    it("removes internal watchers from signal when aborted", () => {
      const s = signal(0) as any;
      const controller = new AbortController();
      
      expect(s.watchers).toBeUndefined();
      
      s.onChange(() => {}, { signal: controller.signal });
      expect(s.watchers.size).toBe(1);

      controller.abort();
      expect(s.watchers).toBeUndefined();
    });
  });
});
