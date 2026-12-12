import * as KErrorCode from "./types/codes";
import { KasperError } from "./types/error";
import { untracked } from "./signal";
import type { Attribute, KNode } from "./types/nodes";

function runtimeError(cause: unknown, message = "Unknown error") {
  const error = new KasperError(KErrorCode.RUNTIME_ERROR, { message: message });
  error.cause = cause;
  return error;
}

function diagnostic(cause: unknown) {
  try {
    if (cause instanceof KasperError) {
      if (Object.isExtensible(cause)) return cause;
      const copy = new KasperError(cause.code, cause.args);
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

      const name = err.code === KErrorCode.NOT_A_FUNCTION && err.args.name;
      if (typeof name === "string" && name && instance && mode === "development") {
        // Suggest a method one insertion, deletion or substitution away.
        const similar = Object.keys(instance).find(key => {
          if (key === name || Math.abs(key.length - name.length) > 1 ||
              typeof Object.getOwnPropertyDescriptor(instance, key)?.value !== "function") return false;
          let i = 0;
          while (key[i] === name[i]) i++;
          return key.slice(i + Number(key.length >= name.length)) === name.slice(i + Number(name.length >= key.length));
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
  try { return diagnostic(cause).withTag(tag); }
  catch { return runtimeError(cause).withTag(tag); }
}
