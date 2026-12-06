/** Small coercion helpers for the loosely-typed JSON returned by the API. */
export function asDouble(value: unknown): number {
  if (value == null) return 0;
  if (typeof value === 'number') return Number.isFinite(value) ? value : 0;
  const parsed = Number(String(value));
  return Number.isFinite(parsed) ? parsed : 0;
}

export function asDoubleOrNull(value: unknown): number | null {
  if (value == null) return null;
  if (typeof value === 'number') return Number.isFinite(value) ? value : null;
  const trimmed = String(value).trim();
  if (trimmed.length === 0) return null;
  const parsed = Number(trimmed);
  return Number.isFinite(parsed) ? parsed : null;
}

/** Gold prices of 0 mean "not offered by this toko", not "free". */
export function asPositiveOrNull(value: unknown): number | null {
  const parsed = asDoubleOrNull(value);
  if (parsed == null || parsed <= 0) return null;
  return parsed;
}

export function asString(value: unknown, fallback = ''): string {
  if (value == null) return fallback;
  return String(value);
}

export function asOptionalString(value: unknown): string | null {
  if (value == null) return null;
  return String(value);
}

export function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}
