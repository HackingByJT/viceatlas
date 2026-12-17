// Combinación de progreso entre la copia remota y los cambios locales.
export const equal = (a, b) =>
  a === b ||
  !!(
    a &&
    b &&
    typeof a === "object" &&
    typeof b === "object" &&
    Array.isArray(a) === Array.isArray(b) &&
    Object.keys(a).length === Object.keys(b).length &&
    Object.keys(a).every((k) => Object.hasOwn(b, k) && equal(a[k], b[k]))
  );

// before: última instantánea sincronizada; now: estado local; data: remoto.
export function merge(before, now, data) {
  const merged = { ...data };
  for (const k of new Set([...Object.keys(before), ...Object.keys(now)])) {
    if (equal(before[k], now[k])) continue;
    if (now[k] === undefined) delete merged[k];
    else if (!(k in before) && k === "route")
      merged[k] = [...new Set([...(data[k] || []), ...now[k]])];
    else if (!(k in before) && typeof now[k] === "boolean")
      merged[k] = !!(data[k] || now[k]);
    else if (!(k in before) && k.startsWith("g:") && typeof now[k] === "number")
      merged[k] = Math.max(data[k] || 0, now[k]);
    else merged[k] = now[k];
  }
  return merged;
}
