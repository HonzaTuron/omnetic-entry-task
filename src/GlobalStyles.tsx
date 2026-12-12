/**
 * GlobalStyles
 *
 * CSS reset, base styles and the design tokens (src/theme/tokens.ts) exposed
 * as CSS custom properties, rendered once as a <style> element.
 */
import {themeCssVariables} from './theme/cssVariables';

const css = `
  :root {
    ${themeCssVariables.join('\n    ')}
    --font-mono: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
    --shadow-card: 0 1px 2px rgba(0, 17, 65, 0.05);
    --shadow-popover: 0 4px 16px rgba(0, 17, 65, 0.18);
    --focus-ring: 0 0 0 3px rgba(15, 98, 254, 0.35);
  }

  *, *::before, *::after {
    box-sizing: border-box;
  }

  html, body, div, span, h1, h2, h3, h4, h5, h6, p, pre, a, img, ol, ul, li,
  form, label, fieldset, legend, article, aside, footer, header, main, nav, section {
    margin: 0;
    padding: 0;
    border: 0;
    font: inherit;
    vertical-align: baseline;
  }

  ol, ul {
    list-style: none;
  }

  a {
    color: inherit;
    text-decoration: none;
  }

  button, input, textarea {
    font: inherit;
    color: inherit;
  }

  button {
    cursor: pointer;
  }

  html, body, #root {
    min-height: 100%;
  }

  body {
    background-color: var(--colors-fill-gray);
    color: var(--colors-text-primary);
    font-family: var(--font-family);
    font-size: var(--font-sizes-text-base);
    font-weight: var(--font-weights-text-base);
    line-height: 1.5;
    -webkit-font-smoothing: antialiased;
  }

  :focus-visible {
    outline: none;
    box-shadow: var(--focus-ring);
  }

  .visually-hidden {
    position: absolute;
    width: 1px;
    height: 1px;
    margin: -1px;
    padding: 0;
    overflow: hidden;
    clip: rect(0 0 0 0);
    white-space: nowrap;
    border: 0;
  }
`;

export default function GlobalStyles() {
  return <style>{css}</style>;
}
