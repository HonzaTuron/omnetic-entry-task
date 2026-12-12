/** Up to two initials for the avatar: `anette.black` → `AB`, `anette` → `AN`. */
export function getInitials(name: string): string {
  const words = name
    .trim()
    .split(/[\s._-]+/)
    .filter(Boolean);
  if (words.length === 0) return '?';
  if (words.length === 1) return words[0].slice(0, 2).toUpperCase();
  return (words[0][0] + words[1][0]).toUpperCase();
}

/** The date under the greeting, e.g. `11 December 2026`. */
export function formatLongDate(date: Date, locale = 'en-GB'): string {
  return date.toLocaleDateString(locale, {day: 'numeric', month: 'long', year: 'numeric'});
}
