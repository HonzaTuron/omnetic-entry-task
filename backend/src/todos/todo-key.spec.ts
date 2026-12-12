import {formatTodoKey} from './todo-key.js';

describe('formatTodoKey', () => {
  it('pads the number to the configured width', () => {
    expect(formatTodoKey('ZEN', 5, 1)).toBe('ZEN00001');
    expect(formatTodoKey('ZEN', 5, 42)).toBe('ZEN00042');
    expect(formatTodoKey('ABC', 3, 7)).toBe('ABC007');
  });

  it('uses the full number once it outgrows the width', () => {
    expect(formatTodoKey('ZEN', 5, 99999)).toBe('ZEN99999');
    expect(formatTodoKey('ZEN', 5, 100000)).toBe('ZEN100000');
  });

  it('keeps keys in the same order as their numbers within the width', () => {
    const keys = [1, 2, 10, 99, 100, 9999].map((n) => formatTodoKey('ZEN', 5, n));
    expect([...keys].sort()).toEqual(keys);
  });

  it.each([0, -1, 1.5, Number.NaN])('rejects %s', (number) => {
    expect(() => formatTodoKey('ZEN', 5, number)).toThrow(RangeError);
  });
});
