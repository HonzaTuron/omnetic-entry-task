import i18n from '../i18n/i18n';
import {ApiError} from '../api/client';
import {getErrorMessage} from './errors';

const t = i18n.t.bind(i18n);

describe('getErrorMessage', () => {
  it('explains a network failure', () => {
    expect(getErrorMessage(new ApiError(0), t)).toBe(
      'Cannot reach the server. Check your connection and try again.'
    );
  });

  it('hides server error details', () => {
    expect(getErrorMessage(new ApiError(500, ['TypeError: x is undefined']), t)).toBe(
      'Something went wrong on our side. Please try again.'
    );
  });

  it("shows the server's message for client errors", () => {
    expect(getErrorMessage(new ApiError(409, ['Username is already taken']), t)).toBe(
      'Username is already taken'
    );
    expect(getErrorMessage(new ApiError(400, ['title is too long', 'extra field']), t)).toBe(
      'title is too long. extra field'
    );
  });

  it('falls back to a message per status', () => {
    expect(getErrorMessage(new ApiError(401), t)).toBe(
      'Your session has expired. Please log in again.'
    );
    expect(getErrorMessage(new ApiError(404), t)).toBe('This task does not exist anymore.');
  });

  it('handles errors that did not come from the API', () => {
    expect(getErrorMessage(new Error('boom'), t)).toBe('Something went wrong. Please try again.');
    expect(getErrorMessage('nope', t)).toBe('Something went wrong. Please try again.');
  });
});
