import { Component, ComponentClass } from "./component";
import { handleError } from "./error-handler";
import * as KErrorCode from "./types/codes";
import { KasperError } from "./types/error";
import type { KNode, Element, Attribute } from "./types/nodes";

type Guard = () => Promise<boolean>;

export interface RouteConfig {
  path: string;
  component: ComponentClass;
  guard?: Guard;
  parentGuards?: readonly Guard[];
}

export function templateRoutes(children: KNode[], resolve: (source: string) => any, parents: Guard[] = []): RouteConfig[] {
  const routes: RouteConfig[] = [];
  const guardFor = (attr: Attribute): Guard => {
    const guard = resolve(attr.value);
    if (typeof guard !== "function") {
      throw new KasperError(KErrorCode.RUNTIME_ERROR, { message: `Expected a function for ${attr.name}="${attr.value}"` });
    }
    return guard;
  };
  for (const child of children) {
    if (child.type !== "element") continue;
    const node = child as Element;
    const attr = (name: string) => (node.attributes as Attribute[]).find(a => a.name === name);
    if (node.name === "guard") {
      const check = attr("@check");
      if (!check) throw new KasperError(KErrorCode.MISSING_REQUIRED_ATTR, { message: "<guard> requires @check attribute." });
      routes.push(...templateRoutes(node.children, resolve, [...parents, guardFor(check)]));
    } else if (node.name === "route") {
      const path = attr("@path"), component = attr("@component"), guard = attr("@guard");
      if (!path || !component) throw new KasperError(KErrorCode.MISSING_REQUIRED_ATTR, { message: "<route> requires @path and @component attributes." });
      routes.push({
        path: path.value, component: resolve(component.value),
        parentGuards: guard ? parents : parents.slice(0, -1),
        guard: guard ? guardFor(guard) : parents[parents.length - 1],
      });
    }
  }
  return routes;
}

export function navigate(path: string): void {
  history.pushState(null, "", path);
  window.dispatchEvent(new PopStateEvent("popstate"));
}

export function matchPath(pattern: string, pathname: string): Record<string, string> | null {
  if (pattern === "*") return {};
  const patternParts = pattern.split("/").filter(Boolean);
  const pathParts = pathname.split("/").filter(Boolean);
  if (patternParts.length !== pathParts.length) return null;
  const params: Record<string, string> = {};
  for (let i = 0; i < patternParts.length; i++) {
    if (patternParts[i].startsWith(":")) {
      params[patternParts[i].slice(1)] = pathParts[i];
    } else if (patternParts[i] !== pathParts[i]) {
      return null;
    }
  }
  return params;
}

export class Router extends Component {
  private navigation = 0;
  private routes: RouteConfig[] = [];

  setRoutes(routes: RouteConfig[]): void {
    this.routes = routes;
  }

  onMount(): void {
    window.addEventListener("popstate", () => this._navigate(), {
      signal: this.$abortController.signal,
    });
    this._navigate();
  }

  private async _navigate(): Promise<void> {
    const id = ++this.navigation;
    const current = () => id === this.navigation && !this.$abortController.signal.aborted;
    const pathname = window.location.pathname;
    for (const route of this.routes) {
      const params = matchPath(route.path, pathname);
      if (params === null) continue;
      try {
        for (const check of route.parentGuards ?? []) {
          if (!await check() || !current()) return;
        }
        if (route.guard && !await route.guard()) return;
        if (current() && this.ref) {
          this.transpiler?.mountComponent(route.component, this.ref as HTMLElement, params, current);
        }
      } catch (error) {
        if (current()) handleError(error, "render", this);
      }
      return;
    }
  }
}
