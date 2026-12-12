import { App, nextTick, Transpiler } from "kasper-js";
import { within, fireEvent } from "@testing-library/dom";

const mounts = new Set();
export { fireEvent, within, nextTick };

export function render(
  component,
  { args = {}, registry = {}, container = document.body } = {},
) {
  const root = container.appendChild(document.createElement("div"));
  let instance;
  try {
    instance = App({
      root,
      args,
      entry: "test-root",
      registry: { ...registry, "test-root": { component } },
    });
  } catch (error) {
    new Transpiler().destroy(root);
    root.remove();
    throw error;
  }
  function unmount() {
    if (!mounts.delete(unmount)) return;
    instance.transpiler.destroy(root);
    root.remove();
  }
  mounts.add(unmount);
  return { root, instance, unmount, ...within(root) };
}

export function cleanup() {
  for (const unmount of [...mounts]) unmount();
}

export async function click(target) {
  target.click();
  await nextTick();
}

export async function input(target, value) {
  if (target.tagName === "SELECT")
    fireEvent.change(target, { target: { value } });
  else fireEvent.input(target, { target: { value } });
  await nextTick();
}

export async function act(change) {
  await change();
  await nextTick();
}
