import {fireEvent, screen} from '@testing-library/react';
import {failWith, makeTodo, mockApi, renderApp, user} from '../test/render';

describe('task detail', () => {
  it('shows the whole task with its actions', async () => {
    mockApi({
      'GET /auth/me': user,
      'GET /todos/ZEN00007': {
        ...makeTodo('ZEN00007', 'Plan the trip'),
        description: 'Book the train.\nFind a hotel near the station.',
      },
    });
    renderApp('/todos/ZEN00007');

    expect(await screen.findByRole('heading', {name: 'Plan the trip'})).toBeVisible();
    expect(screen.getByText(/Find a hotel near the station/)).toBeVisible();
    expect(screen.getByRole('link', {name: 'Edit'})).toHaveAttribute(
      'href',
      '/todos/ZEN00007/edit'
    );
    expect(screen.getByRole('checkbox', {name: 'Mark as completed'})).not.toBeChecked();
    expect(screen.getByRole('button', {name: 'Delete'})).toBeEnabled();
  });

  it('says when there is no description', async () => {
    mockApi({'GET /auth/me': user, 'GET /todos/ZEN00001': makeTodo('ZEN00001', 'Short')});
    renderApp('/todos/ZEN00001');
    expect(await screen.findByText('No description.')).toBeVisible();
  });

  it('explains a task that no longer exists', async () => {
    mockApi({
      'GET /auth/me': user,
      'GET /todos/ZEN00099': failWith(404, 'Todo ZEN00099 not found'),
    });
    renderApp('/todos/ZEN00099');
    expect(await screen.findByRole('alert')).toHaveTextContent('This task does not exist anymore.');
  });

  it('goes back to the list after deleting', async () => {
    mockApi({
      'GET /auth/me': user,
      'GET /todos/ZEN00001': makeTodo('ZEN00001', 'Short'),
      'DELETE /todos/ZEN00001': () => ({status: 204}),
      'GET /todos': [],
    });
    renderApp('/todos/ZEN00001');

    fireEvent.click(await screen.findByRole('button', {name: 'Delete'}));
    expect(await screen.findByText('You are amazing!')).toBeVisible();
  });
});
