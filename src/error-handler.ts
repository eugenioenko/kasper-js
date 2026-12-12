export type ErrorPhase = 'render' | 'watcher' | 'event';

export type ErrorHandlerFn = (
  error: Error,
  context: { component?: any; phase: ErrorPhase }
) => void;

let globalHandler: ErrorHandlerFn | null = null;

export function setErrorHandler(handler: ErrorHandlerFn | undefined): void {
  globalHandler = handler ?? null;
}

// Thrown values may lack a prototype or throw during conversion.
function normalize(error: unknown) {
  try { return error instanceof Error ? error : new Error(String(error)); }
  catch { return new Error("Unknown error"); }
}

export async function handleError(error: unknown, phase: ErrorPhase, component?: any): Promise<void> {
  const err = normalize(error);
  // Start each handler synchronously. Only a rejection needs a later fallback.
  try {
    const local = component?.onError;
    if (typeof local === "function") {
      await Reflect.apply(local, component, [err, phase]);
      return;
    }
  } catch { /* try the application handler */ }

  try {
    const handler = component?.transpiler?.onError ?? globalHandler;
    if (handler) {
      await handler(err, { component: component, phase: phase });
      return;
    }
  } catch { /* log the original failure */ }

  try { console.error(`[Kasper] Error during ${phase}:`, err); }
  catch { /* a broken logger must not interrupt other applications */ }
}
