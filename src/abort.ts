// V8 may keep every receiver on the call stack reachable via signal.reason.
// Resolve the lazy stack before sharing a fresh cancellation with listeners.
export function abortOwner(owner?: AbortController) {
  if (!owner) return;
  const reason = new DOMException("Operation aborted", "AbortError");
  try { void reason.stack; } catch { /* custom stack formatter */ }
  owner.abort(reason);
}

export function onAbort(signal: AbortSignal | undefined, stop: () => void) {
  if (signal?.aborted) stop();
  else signal?.addEventListener("abort", stop, { once: true });
}
