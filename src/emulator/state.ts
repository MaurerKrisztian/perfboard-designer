// An object's own fields that are plain numbers, flags and lists of them; and putting them back. A number
// without end is written as text, as JSON has none.
const isPlain = (value: unknown): boolean => value === undefined || typeof value === "number" || typeof value === "boolean" || (Array.isArray(value) && value.every(isPlain));

// Neither the original chip nor a restored one may consume queues held by the snapshot.
function saved(value: unknown): unknown {
  if (Array.isArray(value)) return value.map(saved);
  return value === Infinity ? "never" : value === -Infinity ? "past" : value;
}

function restored(value: unknown): unknown {
  if (Array.isArray(value)) return value.map(restored);
  return value === "never" ? Infinity : value === "past" ? -Infinity : value;
}

export function plainFields(item: object): Record<string, unknown> {
  return Object.fromEntries(Object.entries(item).filter(([, value]) => isPlain(value)).map(([key, value]) => [key, saved(value)]));
}

export function takeFields(item: object, fields: Record<string, unknown>) {
  const own = item as Record<string, unknown>;
  for (const [key, value] of Object.entries(fields)) if (key in own && isPlain(own[key])) own[key] = restored(value);
}
