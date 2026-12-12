import {hasErrors, validateCredentials, validateTodo} from './validation';

describe('validateCredentials', () => {
  it('requires both fields', () => {
    expect(validateCredentials({username: '  ', password: ''}, 'login')).toEqual({
      username: 'validation.required',
      password: 'validation.required',
    });
  });

  it('accepts any non-empty credentials when logging in', () => {
    expect(validateCredentials({username: 'a', password: 'b'}, 'login')).toEqual({});
  });

  it('applies the backend rules when registering', () => {
    expect(validateCredentials({username: 'ab', password: 'short'}, 'register')).toEqual({
      username: 'validation.usernameLength',
      password: 'validation.passwordTooShort',
    });
    expect(
      validateCredentials({username: 'anette black', password: 'x'.repeat(129)}, 'register')
    ).toEqual({
      username: 'validation.usernameCharacters',
      password: 'validation.passwordTooLong',
    });
    expect(
      validateCredentials({username: ' anette.black_1 ', password: 'correct horse'}, 'register')
    ).toEqual({});
  });
});

describe('validateTodo', () => {
  it('requires a title', () => {
    expect(validateTodo({title: '   ', description: ''})).toEqual({title: 'validation.required'});
  });

  it('limits lengths', () => {
    expect(validateTodo({title: 'x'.repeat(201), description: 'y'.repeat(5001)})).toEqual({
      title: 'validation.titleTooLong',
      description: 'validation.descriptionTooLong',
    });
  });

  it('accepts a title without a description', () => {
    expect(hasErrors(validateTodo({title: 'Buy milk', description: ''}))).toBe(false);
  });
});
