import {readCookie} from './cookies.js';

describe('readCookie', () => {
  it('returns undefined when there is no header', () => {
    expect(readCookie(undefined, 'sid')).toBeUndefined();
    expect(readCookie('', 'sid')).toBeUndefined();
  });

  it('finds a cookie among others', () => {
    expect(readCookie('theme=dark; sid=abc123; lang=en', 'sid')).toBe('abc123');
  });

  it('does not match on a name prefix', () => {
    expect(readCookie('sid_old=nope; sid=yes', 'sid')).toBe('yes');
    expect(readCookie('xsid=nope', 'sid')).toBeUndefined();
  });

  it('decodes percent-encoded values and keeps "=" inside values', () => {
    expect(readCookie('sid=a%2Bb==', 'sid')).toBe('a+b==');
  });

  it('ignores malformed encoding', () => {
    expect(readCookie('sid=%E0%A4%A', 'sid')).toBeUndefined();
  });
});
