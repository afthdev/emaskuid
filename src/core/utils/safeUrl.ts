/**
 * Validates that an external URL uses an explicit safe web scheme (`http:` or `https:`).
 * Prevents `javascript:`, `data:`, or malformed protocol navigation/loading.
 */
export function toSafeExternalUrl(raw: string | null | undefined): string | null {
  if (!raw || raw.trim().length === 0) return null;
  try {
    const parsed = new URL(raw.trim());
    if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
      return parsed.toString();
    }
    return null;
  } catch {
    return null;
  }
}
