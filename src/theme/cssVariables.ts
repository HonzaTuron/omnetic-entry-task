import * as tokens from './tokens';

type TokenTree = {readonly [key: string]: string | number | TokenTree};

const kebab = (value: string) => value.replace(/[A-Z]/g, (char) => `-${char.toLowerCase()}`);

/**
 * Flattens a token tree into CSS custom properties:
 * `{colors: {fill: {brandHover: '#0043CE'}}}` → `--colors-fill-brand-hover: #0043CE;`.
 * The CSS modules then use `var(--colors-fill-brand-hover)`, so `tokens.ts`
 * stays the single source of truth for colors and typography.
 */
export function toCssVariables(tree: TokenTree, prefix = '-'): string[] {
  return Object.entries(tree).flatMap(([key, value]) => {
    const name = `${prefix}-${kebab(key)}`;
    return typeof value === 'object' ? toCssVariables(value, name) : [`${name}: ${value};`];
  });
}

export const themeCssVariables = toCssVariables(tokens as unknown as TokenTree);
