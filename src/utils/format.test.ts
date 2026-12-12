import {formatLongDate, getInitials} from './format';

describe('getInitials', () => {
  it.each([
    ['anette', 'AN'],
    ['Anette Black', 'AB'],
    ['anette.black', 'AB'],
    ['john_doe-smith', 'JD'],
    ['x', 'X'],
    ['   ', '?'],
  ])('%s → %s', (name, initials) => {
    expect(getInitials(name)).toBe(initials);
  });
});

describe('formatLongDate', () => {
  it('formats like the prototype', () => {
    expect(formatLongDate(new Date(2026, 11, 11))).toBe('11 December 2026');
  });
});
