import {fireEvent, screen} from '@testing-library/react';
import {failWith, makeTodo, mockApi, renderApp, user} from '../test/render';

describe('route guards', () => {
  it('returns to the requested page after logging in', async () => {
    mockApi({
      'GET /auth/me': failWith(401),
      'POST /auth/login': user,
      'GET /todos/ZEN00007': makeTodo('ZEN00007', 'Plan the trip'),
    });
    renderApp('/todos/ZEN00007');

    fireEvent.change(await screen.findByLabelText(/Username/), {target: {value: 'anette'}});
    fireEvent.change(screen.getByLabelText(/Password/), {target: {value: 'correct horse'}});
    fireEvent.click(screen.getByRole('button', {name: 'Log in'}));

    expect(await screen.findByRole('heading', {name: 'Plan the trip'})).toBeVisible();
  });

  it('keeps a logged-in user away from the login page', async () => {
    mockApi({'GET /auth/me': user, 'GET /todos': []});
    renderApp('/login');
    expect(await screen.findByRole('heading', {name: 'Hello anette!'})).toBeVisible();
  });

  it('offers a retry when the session check fails', async () => {
    let down = true;
    mockApi({
      'GET /auth/me': () => (down ? {status: 500} : {status: 200, body: user}),
      'GET /todos': [],
    });
    renderApp('/');

    expect(await screen.findByRole('alert')).toHaveTextContent('Something went wrong on our side');
    down = false;
    fireEvent.click(screen.getByRole('button', {name: 'Try again'}));
    expect(await screen.findByRole('heading', {name: 'Hello anette!'})).toBeVisible();
  });
});
