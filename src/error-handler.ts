export type ErrorPhase = 'render' | 'watcher' | 'event';

export type ErrorHandlerFn = (
  error: Error,
  context: { component?: any; phase: ErrorPhase }
) => void;

let globalHandler: ErrorHandlerFn | null = null;

export function setErrorHandler(handler: ErrorHandlerFn | undefined): void {
  globalHandler = handler ?? null;
}

export function handleError(error: unknown, phase: ErrorPhase, component?: any): void {
  const err = error instanceof Error ? error : new Error(String(error));

  try {
    if (typeof component?.onError === 'function') {
      component.onError(err, phase);
      return;
    }
  } catch {
    // A failing handler or getter must not interrupt sibling updates.
  }

  const handler = component?.transpiler?.onError ?? globalHandler;
  if (handler) {
    try {
      handler(err, { component: component, phase: phase });
      return;
    } catch {
      // handler threw, fall through
    }
  }

  console.error(`[Kasper] Error during ${phase}:`, err);
}
