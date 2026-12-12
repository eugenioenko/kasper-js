// Compile-only contract for named SFC exports and inferred signal types.
import { Example } from "./components/Example.kasper";
// @ts-expect-error A misspelled export must be rejected.
import type { Exampel } from "./components/Example.kasper";
import type { ComponentRegistry, KasperConfig } from "kasper-js";

const registry = { example: { component: Example } } satisfies ComponentRegistry;
export const config = { registry, entry: "example" } satisfies KasperConfig;

export function verify(instance: Example) {
  instance.count.value = 1;
  // @ts-expect-error The count signal only accepts numbers.
  instance.count.value = "one";
}
