import { ComponentClass, ComponentRegistry } from "./component";
import { TemplateParser } from "./template-parser";
import { Transpiler } from "./transpiler";
import * as KErrorCode from "./types/codes";
import { KasperError } from "./types/error";
import type { ErrorHandlerFn } from "./error-handler";

function imported(m: Record<string, ComponentClass>) {
  return Object.values(m)[0];
}

export function lazy(
  importer: () => Promise<Record<string, ComponentClass>>
): { component: () => Promise<ComponentClass>; lazy: true } {
  return {
    lazy: true,
    component: () => importer().then(imported),
  };
}

export function execute(source: string): string {
  const parser = new TemplateParser();
  try {
    const nodes = parser.parse(source);
    return JSON.stringify(nodes);
  } catch (e) {
    return JSON.stringify([e instanceof Error ? e.message : String(e)]);
  }
}

export function transpile(
  source: string,
  entity?: { [key: string]: any },
  container?: HTMLElement,
  registry?: ComponentRegistry
): Node {
  const parser = new TemplateParser();
  const nodes = parser.parse(source);
  const transpiler = new Transpiler({ registry: registry });
  const result = transpiler.transpile(nodes, entity || {}, container);
  return result;
}

export interface KasperConfig {
  root?: string | HTMLElement;
  entry?: string;
  args?: Record<string, unknown>;
  registry: ComponentRegistry;
  mode?: "development" | "production";
  onError?: ErrorHandlerFn;
}

export function bootstrap(config: KasperConfig) {
  const root =
    typeof config.root === "string"
      ? document.querySelector(config.root)
      : config.root;

  if (!root) {
    throw new KasperError(
      KErrorCode.ROOT_ELEMENT_NOT_FOUND,
      { root: config.root }
    );
  }

  const entryTag = config.entry || "kasper-app";
  const selected = config.registry[entryTag];
  if (!selected || selected === ({} as ComponentRegistry)[entryTag]) {
    throw new KasperError(
      KErrorCode.ENTRY_COMPONENT_NOT_FOUND,
      { tag: entryTag }
    );
  }

  const transpiler = new Transpiler(config);

  if (config.mode) {
    transpiler.mode = config.mode;
  }

  return transpiler.mountRoot(root, entryTag, config.args);
}
