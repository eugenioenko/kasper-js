// V8 may keep every receiver on the call stack reachable via signal.reason.
// Resolve the lazy stack before sharing a fresh cancellation with listeners.
export function abortOwner(owner?: AbortController) {
  if (!owner) return;
  const reason = new DOMException("Operation aborted", "AbortError");
  try { void reason.stack; } catch { /* custom stack formatter */ }
  owner.abort(reason);
}
