import type { ComponentClass, ComponentRegistry } from "kasper-js";
import type { BoundFunctions, queries } from "@testing-library/dom";
export { fireEvent, within } from "@testing-library/dom";
export { nextTick } from "kasper-js";
export function render<T extends ComponentClass>(
  component: T,
  options?: {
    args?: InstanceType<T>["args"];
    registry?: ComponentRegistry;
    container?: HTMLElement;
  },
): BoundFunctions<typeof queries> & {
  root: HTMLElement;
  instance: InstanceType<T>;
  unmount(): void;
};
export function cleanup(): void;
export function click(element: HTMLElement): Promise<void>;
export function input(
  target: HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement,
  value: string,
): Promise<void>;
export function act(change: () => unknown): Promise<void>;
