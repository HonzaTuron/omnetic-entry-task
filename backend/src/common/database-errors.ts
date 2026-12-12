/** PostgreSQL `unique_violation`. Drizzle wraps driver errors, so walk the `cause` chain. */
export function isUniqueViolation(error: unknown): boolean {
  for (
    let current = error as {code?: unknown; cause?: unknown} | undefined;
    current;
    current = current.cause as typeof current
  ) {
    if (current.code === '23505') return true;
  }
  return false;
}
