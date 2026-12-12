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

function segments(path: string) {
  return path.split("/").filter(Boolean);
}

export function matchPath(pattern: string, pathname: string): Record<string, string> | null {
  if (pattern === "*") return {};
  const patternParts = segments(pattern);
  const pathParts = segments(pathname);
  if (patternParts.length !== pathParts.length) return null;
  const params: Record<string, string> = {};
  for (let i = 0; i < patternParts.length; i++) {
    const part = patternParts[i];
    if (part[0] === ":") params[part.slice(1)] = pathParts[i];
    else if (part !== pathParts[i]) return null;
  }
  return params;
}

// Stalled guards may outlive the router. Only this detached visit should
// remain reachable from a guard's promise after cancellation.
class Visit {
  private route?: RouteConfig;
  private parents?: readonly Guard[];

  constructor(private router: Router, private routes: RouteConfig[]) {}

  cancel() {
    this.router = this.routes = this.route = this.parents = undefined;
  }

  async follow() {
    const current = () => !!this.router && !this.router.$abortController.signal.aborted;
    try {
      const pathname = window.location.pathname;
      let params: Record<string, string>;
      this.route = this.routes.find(route => (params = matchPath(route.path, pathname)));
      if (!this.route || !current()) return;
      this.parents = this.route.parentGuards;
      if (!current()) return;
      for (let i = 0; i < (this.parents?.length ?? 0); i++) {
        // Keep the guard itself out of the suspended frame, too.
        if (!await Reflect.apply(this.parents[i], undefined, []) || !current()) return;
      }
      if (this.route?.guard && !await this.route.guard()) return;
      if (current() && this.router.ref) {
        this.router.transpiler?.mountComponent(this.route.component, this.router.ref as HTMLElement, params, current);
      }
    } catch (error) {
      if (current()) handleError(error, "render", this.router);
    } finally { this.cancel(); }
  }
}

export class Router extends Component {
  private navigation?: Visit;
  private routes: RouteConfig[] = [];

  setRoutes(routes: RouteConfig[]): void {
    this.routes = routes;
  }

  onMount(): void {
    const { signal } = this.$abortController;
    if (signal.aborted) return;
    const cancel = () => this.navigation?.cancel();
    const go = () => {
      cancel();
      // Claim the visit before any route getter can redirect.
      this.navigation = new Visit(this, this.routes);
      void this.navigation.follow();
    };
    window.addEventListener("popstate", go, { signal: signal });
    signal.addEventListener("abort", cancel, { once: true });
    go();
  }

  onDestroy() {
    this.navigation?.cancel();
  }
}
