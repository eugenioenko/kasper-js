import * as KErrorCode from "./types/codes";
import { KasperError } from "./types/error";
import { untracked } from "./signal";
import type { Attribute, KNode } from "./types/nodes";

function runtimeError(cause: unknown, message = "Unknown error") {
  const error = new KasperError(KErrorCode.RUNTIME_ERROR, { message: message });
  error.cause = cause;
  return error;
}

function diagnostic(cause: unknown, tag?: string) {
  try {
    if (cause instanceof KasperError) {
      // Preserve inner locations while annotating a fresh copy of a
      // shared error. Formatting its arguments twice could invoke getters.
      if (cause.directive || (tag && cause.tagName)) return cause;
      const copy = new KasperError(cause.code);
      copy.line = cause.line;
      copy.col = cause.col;
      copy.args = cause.args;
      copy.tagName = cause.tagName;
      copy.message = cause.message;
      copy.cause = cause;
      return copy;
    }
    return runtimeError(cause, String((cause as Error)?.message ?? cause));
  } catch {
    return runtimeError(cause);
  }
}

// Formatting, metadata getters and even instanceof can fail for user values.
// Keep the original cause and never throw a diagnostic into the writing app.
export function bindingError(cause: unknown, instance: any, node: KNode, mode: string) {
  return untracked(() => {
    const err = diagnostic(cause);
    try {
      if (err.directive) return err;

      const source = instance?.constructor?.$source;
      err.component = instance?.constructor?.name;
      err.file = source?.file;
      err.line = (source?.offset ?? 0) + node.line;
      err.directive = node.type === "attribute" ? (node as Attribute).name : "{{ }}";
      err.message += `\n  at ${err.file ?? err.component ?? "template"}:${err.line} (${err.directive})`;

      const name = mode === "development" && err.code === KErrorCode.NOT_A_FUNCTION &&
        Object.getOwnPropertyDescriptor(err.args, "name")?.value;
      if (typeof name === "string" && name && instance) {
        // Suggest a method one insertion, deletion or substitution away.
        const similar = Object.keys(instance).find(key => {
          if (key === name) return false;
          let i = 0;
          while (key[i] === name[i]) i++;
          return key.slice(i + Number(key.length >= name.length)) === name.slice(i + Number(name.length >= key.length)) &&
            typeof Object.getOwnPropertyDescriptor(instance, key)?.value === "function";
        });
        err.hint = similar ? `Did you mean "${similar}"?` : "Check the method name and template imports.";
        err.message += "\n  " + err.hint;
      }
      return err;
    } catch {
      return runtimeError(cause);
    }
  });
}

export function elementError(cause: unknown, tag: string) {
  try { return diagnostic(cause, tag).withTag(tag); }
  catch { return runtimeError(cause).withTag(tag); }
}
