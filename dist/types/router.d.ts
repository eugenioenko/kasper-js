import { Component, ComponentClass } from "./component";
import type { KNode } from "./types/nodes";
type Guard = () => Promise<boolean>;
export interface RouteConfig {
    path: string;
    component: ComponentClass;
    guard?: Guard;
    parentGuards?: readonly Guard[];
}
export declare function templateRoutes(children: KNode[], resolve: (source: string) => any, parents?: Guard[]): RouteConfig[];
export declare function navigate(path: string): void;
export declare function matchPath(pattern: string, pathname: string): Record<string, string> | null;
export declare class Router extends Component {
    private navigation?;
    private routes;
    setRoutes(routes: RouteConfig[]): void;
    onMount(): void;
    onDestroy(): void;
}
export {};
