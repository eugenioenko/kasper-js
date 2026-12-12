import { type KasperErrorOptions } from "./types/error";
export declare function commentEnd(text: string, slash: number): number;
export declare function interpolationEnd(text: string, start: number, raw?: KasperErrorOptions): number;
export declare function scanInterpolations(text: string, literal: boolean, visit: (before: string, source: string, start: number) => void): string;
