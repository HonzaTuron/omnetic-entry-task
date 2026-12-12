/**
 * Reads one cookie from a raw `Cookie` request header.
 * Guards run before parameter decorators, so they cannot use `@Cookies()`.
 */
export function readCookie(header: string | undefined, name: string): string | undefined {
  if (!header) return undefined;
  for (const part of header.split(';')) {
    const separator = part.indexOf('=');
    if (separator === -1) continue;
    if (part.slice(0, separator).trim() !== name) continue;
    const value = part.slice(separator + 1).trim();
    try {
      return decodeURIComponent(value);
    } catch {
      return undefined; // malformed percent-encoding: treat as absent
    }
  }
  return undefined;
}
