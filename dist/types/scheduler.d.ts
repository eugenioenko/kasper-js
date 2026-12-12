import type { Component } from "./component";
type Task = () => void;
export declare let updating: Component | undefined;
export declare let syncMount: object | null;
export declare function queueUpdate(instance: Component, task: Task, binding?: object): void;
export declare function queueCommit(instance: Component, key: object, task: Task): void;
export declare function isPending(instance: Component, binding: object): boolean;
export declare function inMount(fn: () => void, mount?: object | null): void;
/**
 * Returns a promise that resolves after the next framework update cycle.
 */
export declare function nextTick(): Promise<void>;
export declare function nextTick(cb: Task): void;
export {};
