import {themeCssVariables, toCssVariables} from './cssVariables';

describe('toCssVariables', () => {
  it('flattens nested tokens into kebab-case custom properties', () => {
    expect(
      toCssVariables({
        colors: {fill: {brand: '#0F62FE', brandHover: '#0043CE'}},
        fontWeights: {heading: {1: 700}},
      })
    ).toEqual([
      '--colors-fill-brand: #0F62FE;',
      '--colors-fill-brand-hover: #0043CE;',
      '--font-weights-heading-1: 700;',
    ]);
  });

  it('handles top-level values', () => {
    expect(toCssVariables({fontFamily: 'Arial, sans-serif'})).toEqual([
      '--font-family: Arial, sans-serif;',
    ]);
  });

  it('exposes every design token used by the stylesheets', () => {
    expect(themeCssVariables).toEqual(
      expect.arrayContaining([
        '--colors-text-primary: #001141;',
        '--colors-fill-brand-hover: #0043CE;',
        '--font-sizes-heading-1: 28px;',
        '--radii-button: 100px;',
      ])
    );
  });
});
