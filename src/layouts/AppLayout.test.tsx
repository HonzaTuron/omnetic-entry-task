import {fireEvent, screen} from '@testing-library/react';
import {failWith, mockApi, renderApp, user} from '../test/render';

const logOut = async () => {
  fireEvent.click(await screen.findByRole('button', {name: 'Account menu for anette'}));
  fireEvent.click(screen.getByRole('menuitem', {name: 'Log out'}));
};

describe('user menu', () => {
  it('logs out and opens the login page', async () => {
    mockApi({'GET /auth/me': user, 'GET /todos': [], 'POST /auth/logout': () => ({status: 204})});
    renderApp('/');
    await logOut();
    expect(await screen.findByRole('button', {name: 'Log in'})).toBeVisible();
  });

  it('stays logged in and says why when logging out fails', async () => {
    mockApi({'GET /auth/me': user, 'GET /todos': [], 'POST /auth/logout': failWith(500)});
    renderApp('/');
    await logOut();
    expect(await screen.findByText(/Something went wrong on our side/)).toBeVisible();
    expect(screen.getByRole('heading', {name: 'Hello anette!'})).toBeVisible();
  });
});
