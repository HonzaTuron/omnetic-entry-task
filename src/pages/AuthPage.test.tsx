import {fireEvent, screen} from '@testing-library/react';
import {failWith, mockApi, renderApp, user} from '../test/render';

describe('login', () => {
  it('sends a guest to the login page', async () => {
    mockApi({'GET /auth/me': failWith(401)});
    renderApp('/');
    expect(await screen.findByRole('heading', {name: 'It’s good to have you back!'})).toBeVisible();
  });

  it('marks empty fields as mandatory without calling the API', async () => {
    const api = mockApi({'GET /auth/me': failWith(401)});
    renderApp('/login');

    fireEvent.click(await screen.findByRole('button', {name: 'Log in'}));

    expect(screen.getAllByText('The field is mandatory')).toHaveLength(2);
    expect(screen.getByLabelText(/Username/)).toHaveAttribute('aria-invalid', 'true');
    expect(api).toHaveBeenCalledTimes(1); // only the session check
  });

  it('shows the reason a login failed', async () => {
    mockApi({
      'GET /auth/me': failWith(401),
      'POST /auth/login': failWith(401, 'Invalid username or password'),
    });
    renderApp('/login');

    fireEvent.change(await screen.findByLabelText(/Username/), {target: {value: 'anette'}});
    fireEvent.change(screen.getByLabelText(/Password/), {target: {value: 'wrong password'}});
    fireEvent.click(screen.getByRole('button', {name: 'Log in'}));

    expect(await screen.findByRole('alert')).toHaveTextContent('Invalid username or password');
  });

  it('opens the task list after logging in', async () => {
    const api = mockApi({
      'GET /auth/me': failWith(401),
      'POST /auth/login': user,
      'GET /todos': [],
    });
    renderApp('/login');

    fireEvent.change(await screen.findByLabelText(/Username/), {target: {value: ' anette '}});
    fireEvent.change(screen.getByLabelText(/Password/), {target: {value: 'correct horse'}});
    fireEvent.click(screen.getByRole('button', {name: 'Log in'}));

    expect(await screen.findByRole('heading', {name: 'Hello anette!'})).toBeVisible();
    expect(api).toHaveBeenCalledWith(
      '/api/auth/login',
      expect.objectContaining({
        body: JSON.stringify({username: 'anette', password: 'correct horse'}),
      })
    );
  });
});

describe('register', () => {
  it('checks the backend rules before sending', async () => {
    mockApi({'GET /auth/me': failWith(401)});
    renderApp('/register');

    fireEvent.change(await screen.findByLabelText(/Username/), {target: {value: 'ab'}});
    fireEvent.change(screen.getByLabelText(/Password/), {target: {value: 'short'}});
    fireEvent.click(screen.getByRole('button', {name: 'Register'}));

    expect(screen.getByText('Use 3 to 32 characters')).toBeVisible();
    expect(screen.getByText('Use at least 8 characters')).toBeVisible();
  });

  it('creates the account and opens the task list', async () => {
    const api = mockApi({
      'GET /auth/me': failWith(401),
      'POST /auth/register': () => ({status: 201, body: user}),
      'GET /todos': [],
    });
    renderApp('/register');

    fireEvent.change(await screen.findByLabelText(/Username/), {target: {value: 'anette'}});
    fireEvent.change(screen.getByLabelText(/Password/), {target: {value: 'correct horse'}});
    fireEvent.click(screen.getByRole('button', {name: 'Register'}));

    expect(await screen.findByRole('heading', {name: 'Hello anette!'})).toBeVisible();
    expect(api).toHaveBeenCalledWith('/api/auth/register', expect.anything());
  });

  it('shows why the account was refused', async () => {
    mockApi({
      'GET /auth/me': failWith(401),
      'POST /auth/register': failWith(409, 'Username is already taken'),
    });
    renderApp('/register');

    fireEvent.change(await screen.findByLabelText(/Username/), {target: {value: 'anette'}});
    fireEvent.change(screen.getByLabelText(/Password/), {target: {value: 'correct horse'}});
    fireEvent.click(screen.getByRole('button', {name: 'Register'}));

    expect(await screen.findByRole('alert')).toHaveTextContent('Username is already taken');
  });
});
