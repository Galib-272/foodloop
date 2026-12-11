/** Moves keyboard focus to the first field with an error (ids map field names to input ids when they differ). */
export function focusFirstError(fields: Record<string, string>, ids: Record<string, string> = {}) {
  const first = Object.keys(fields)[0];
  if (!first) return;
  requestAnimationFrame(() => document.getElementById(ids[first] ?? first)?.focus());
}
