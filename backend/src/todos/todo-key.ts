/**
 * Builds a Jira-like todo key: the prefix followed by the number left-padded
 * to `digits` (e.g. `ZEN` + 1 + 5 digits = `ZEN00001`).
 *
 * `digits` is a minimum width, not a cap: number 123456 with 5 digits becomes
 * `ZEN123456`. Keys stay unique and in order instead of failing once a user
 * has created more todos than the configured width can hold.
 */
export function formatTodoKey(prefix: string, digits: number, number: number): string {
  if (!Number.isSafeInteger(number) || number < 1) {
    throw new RangeError(`Todo number must be a positive integer, got ${number}`);
  }
  return prefix + String(number).padStart(digits, '0');
}
