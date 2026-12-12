import type { Component } from "./component";
export declare function bindingFailed(error: unknown): void;
export declare function publish(owner: Component | undefined, phase: "render" | "watcher", refresh: () => void): void;
export declare function ownedComputation<T>(owner: Component, fn: () => T): () => T;
