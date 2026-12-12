import { describe, it, expect, beforeEach, vi } from "vitest";
import { Component, type ComponentClass } from "../src/component";
import { matchPath, navigate, Router } from "../src/router";
import { TemplateParser } from "../src/template-parser";
import { Transpiler } from "../src/transpiler";

describe("matchPath", () => {
  it("matches exact path", () => {
    expect(matchPath("/", "/")).toEqual({});
    expect(matchPath("/about", "/about")).toEqual({});
  });

  it("returns null for non-matching paths", () => {
    expect(matchPath("/about", "/contact")).toBeNull();
    expect(matchPath("/a/b", "/a")).toBeNull();
  });

  it("extracts params from :segment", () => {
    expect(matchPath("/users/:id", "/users/42")).toEqual({ id: "42" });
    expect(matchPath("/posts/:slug/edit", "/posts/hello-world/edit")).toEqual({ slug: "hello-world" });
  });

  it("matches wildcard *", () => {
    expect(matchPath("*", "/anything/at/all")).toEqual({});
    expect(matchPath("*", "/")).toEqual({});
  });

  it("returns null when segment count differs", () => {
    expect(matchPath("/users/:id", "/users")).toBeNull();
    expect(matchPath("/a", "/a/b")).toBeNull();
  });
});

describe("navigate", () => {
  it("pushes to history and dispatches popstate", () => {
    const pushState = vi.spyOn(history, "pushState");
    const dispatch = vi.spyOn(window, "dispatchEvent");

    navigate("/about");

    expect(pushState).toHaveBeenCalledWith(null, "", "/about");
    expect(dispatch).toHaveBeenCalledWith(expect.any(PopStateEvent));

    pushState.mockRestore();
    dispatch.mockRestore();
  });
});

describe("Router", () => {
  class HomePage extends Component {
    static template = "<p>Home</p>";
  }
  class AboutPage extends Component {
    static template = "<p>About</p>";
  }
  class UserPage extends Component {
    static template = "<p>User {{args.params.id}}</p>";
  }
  class NotFound extends Component {
    static template = "<p>404</p>";
  }

  let container: HTMLElement;
  let transpiler: Transpiler;
  let parser: TemplateParser;

  beforeEach(() => {
    container = document.createElement("div");
    document.body.appendChild(container);
    transpiler = new Transpiler();
    parser = new TemplateParser();
  });

  function mountRouter(routes: any[]) {
    const router = new Router({ args: {}, ref: container, transpiler });
    router.setRoutes(routes);
    router.onMount();
    return router;
  }

  it("renders the matched route on init", () => {
    Object.defineProperty(window, "location", { value: { pathname: "/" }, writable: true });
    mountRouter([
      { path: "/", component: HomePage },
      { path: "*", component: NotFound },
    ]);
    expect(container.textContent).toContain("Home");
  });

  it("renders 404 when no route matches", () => {
    Object.defineProperty(window, "location", { value: { pathname: "/missing" }, writable: true });
    mountRouter([
      { path: "/", component: HomePage },
      { path: "*", component: NotFound },
    ]);
    expect(container.textContent).toContain("404");
  });

  it("passes params to the component", () => {
    Object.defineProperty(window, "location", { value: { pathname: "/users/99" }, writable: true });
    mountRouter([
      { path: "/users/:id", component: UserPage },
    ]);
    expect(container.textContent).toContain("99");
  });

  it("navigates to a new route on popstate", () => {
    Object.defineProperty(window, "location", { value: { pathname: "/" }, writable: true });
    mountRouter([
      { path: "/", component: HomePage },
      { path: "/about", component: AboutPage },
    ]);
    expect(container.textContent).toContain("Home");

    Object.defineProperty(window, "location", { value: { pathname: "/about" }, writable: true });
    window.dispatchEvent(new PopStateEvent("popstate"));
    expect(container.textContent).toContain("About");
  });

  it("blocks navigation when guard returns false", async () => {
    Object.defineProperty(window, "location", { value: { pathname: "/dashboard" }, writable: true });
    const guard = async () => false;
    mountRouter([
      { path: "/", component: HomePage },
      { path: "/dashboard", component: AboutPage, guard },
    ]);
    await Promise.resolve();
    expect(container.textContent).not.toContain("About");
  });

  it("allows navigation when guard returns true", async () => {
    Object.defineProperty(window, "location", { value: { pathname: "/dashboard" }, writable: true });
    const guard = async () => true;
    mountRouter([
      { path: "/dashboard", component: AboutPage, guard },
    ]);
    await Promise.resolve();
    expect(container.textContent).toContain("About");
  });
});

describe("Router template integration", () => {
  class HomePage extends Component {
    static template = "<p>Home</p>";
  }
  class AboutPage extends Component {
    static template = "<p>About</p>";
  }

  it("extracts routes from template KNodes", () => {
    Object.defineProperty(window, "location", { value: { pathname: "/" }, writable: true });
    const parser = new TemplateParser();
    const transpiler = new Transpiler();
    const container = document.createElement("div");

    class App extends Component {
      static $imports = { HomePage, AboutPage };
    }

    transpiler.transpile(
      parser.parse(`<router>
        <route @path="/" @component="HomePage" />
        <route @path="/about" @component="AboutPage" />
      </router>`),
      new App(),
      container
    );
    expect(container.textContent).toContain("Home");
  });

  it("resolves @component from $imports when router is inside a registered child component", () => {
    // Regression: extractRoutes was called before the scope was switched to the
    // component instance, so $imports on the component class was never consulted.
    // @component="HomePage" would resolve to undefined when the component was
    // rendered via the registry (as a child of another component).
    Object.defineProperty(window, "location", { value: { pathname: "/" }, writable: true });
    const parser = new TemplateParser();
    const transpiler = new Transpiler();
    const container = document.createElement("div");

    class AppShell extends Component {
      static $imports = { HomePage };
      static template = `<router><route @path="/" @component="HomePage" /></router>`;
    }

    // Render a parent that contains AppShell as a registered child — this is
    // the path where restoreScope is the parent scope, not AppShell's scope.
    class Root extends Component {}
    transpiler.registry["app-shell"] = { component: AppShell, nodes: parser.parse(AppShell.template) };

    transpiler.transpile(
      parser.parse(`<app-shell></app-shell>`),
      new Root(),
      container
    );
    expect(container.textContent).toContain("Home");
  });
});

describe("Pending route guards", () => {
  it.each(["new navigation", "abort"])("discards a stale match after %s", async (reason) => {
    const container = document.createElement("div");
    const router = new Router({ args: {}, ref: container, transpiler: new Transpiler() });
    let finish!: (allowed: boolean) => void;
    class Old extends Component { static template = "old"; }
    class Current extends Component { static template = "current"; }
    // An earlier listener can suppress the router's cancellation callback.
    router.$abortController.signal.addEventListener("abort", e => e.stopImmediatePropagation());
    router.setRoutes([{ path: "*", component: Old, guard: () => new Promise(r => { finish = r; }) }]);
    router.onMount();
    if (reason === "abort") router.$abortController.abort();
    else {
      router.setRoutes([{ path: "*", component: Current }]);
      window.dispatchEvent(new PopStateEvent("popstate"));
    }
    finish(true);
    await Promise.resolve();
    expect(container.textContent).toBe(reason === "abort" ? "" : "current");
    router.$abortController.abort();
  });
});

it("runs enclosing guards before a route guard and stops at a denial", async () => {
  const calls: string[] = [];
  class Page extends Component { static template = "private"; }
  class Shell extends Component {
    static $imports = { Page };
    async outer() { calls.push("outer"); return true; }
    async deny() { calls.push("deny"); return false; }
    async leaf() { calls.push("leaf"); return true; }
  }
  const root = document.createElement("div");
  const nodes = new TemplateParser().parse(`<router><guard @check="outer"><guard @check="deny">
    <route @path="*" @component="Page" @guard="leaf" />
  </guard></guard></router>`);
  const renderer = new Transpiler();
  renderer.transpile(nodes, new Shell(), root);
  await Promise.resolve();
  await Promise.resolve();
  expect(calls).toEqual(["outer", "deny"]);
  expect(root.textContent).toBe("");
  renderer.destroy(root);
  const invalid = new TemplateParser().parse('<route @path="*" @component="Page" @guard="missing" />');
  expect(() => renderer.extractRoutes(invalid)).toThrow(/@guard/);
});

it("keeps only the latest route when teardown redirects", () => {
  const root = document.createElement("div");
  const router = new Router({ args: {}, ref: root, transpiler: new Transpiler() });
  const show = (component: ComponentClass) => {
    router.setRoutes([{ path: "*", component }]);
    window.dispatchEvent(new PopStateEvent("popstate"));
  };
  class Final extends Component { static template = "final"; }
  class Stale extends Component { static template = "stale"; }
  class First extends Component {
    static template = "first";
    onDestroy() { show(Final); }
  }
  router.setRoutes([{ path: "*", component: First }]);
  router.onMount();
  show(Stale);
  expect(root.textContent).toBe("final");
  router.setRoutes([{ get path() { show(Final); return "*"; }, component: Stale }]);
  window.dispatchEvent(new PopStateEvent("popstate"));
  expect(root.textContent).toBe("final");
  router.$abortController.abort();
});
