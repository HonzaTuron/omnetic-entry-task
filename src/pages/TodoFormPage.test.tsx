import {fireEvent, screen} from '@testing-library/react';
import {failWith, makeTodo, mockApi, renderApp, user} from '../test/render';

const type = (label: RegExp, value: string) =>
  fireEvent.change(screen.getByLabelText(label), {target: {value}});

describe('new task', () => {
  it('requires a name, and clears the error once it is filled in', async () => {
    const api = mockApi({'GET /auth/me': user});
    renderApp('/todos/new');

    fireEvent.click(await screen.findByRole('button', {name: 'Create task'}));
    expect(screen.getByText('The field is mandatory')).toBeVisible();
    expect(api).toHaveBeenCalledTimes(1); // only the session check

    type(/Task name/, 'Buy milk');
    expect(screen.queryByText('The field is mandatory')).not.toBeInTheDocument();
  });

  it('creates a trimmed task and goes back to the list', async () => {
    const created = makeTodo('ZEN00001', 'Buy milk');
    const api = mockApi({
      'GET /auth/me': user,
      'POST /todos': () => ({status: 201, body: created}),
      'GET /todos': [created],
    });
    renderApp('/todos/new');

    await screen.findByRole('heading', {name: 'New task'});
    type(/Task name/, '  Buy milk ');
    type(/Description/, '   ');
    fireEvent.click(screen.getByRole('button', {name: 'Create task'}));

    expect(await screen.findByRole('heading', {name: 'Hello anette!'})).toBeVisible();
    expect(await screen.findByText('Buy milk')).toBeVisible();
    expect(api).toHaveBeenCalledWith(
      '/api/todos',
      expect.objectContaining({
        method: 'POST',
        body: JSON.stringify({title: 'Buy milk', description: null}),
      })
    );
  });

  it('keeps what was typed when saving fails', async () => {
    mockApi({'GET /auth/me': user, 'POST /todos': failWith(500)});
    renderApp('/todos/new');

    await screen.findByRole('heading', {name: 'New task'});
    type(/Task name/, 'Buy milk');
    fireEvent.click(screen.getByRole('button', {name: 'Create task'}));

    expect(await screen.findByRole('alert')).toHaveTextContent('Something went wrong on our side');
    expect(screen.getByLabelText(/Task name/)).toHaveValue('Buy milk');
  });
});

describe('edit task', () => {
  it('starts from the saved task and returns to its detail', async () => {
    let todo = {...makeTodo('ZEN00007', 'Plan the trip'), description: 'Book the train.'};
    const api = mockApi({
      'GET /auth/me': user,
      'GET /todos/ZEN00007': () => ({status: 200, body: todo}),
      'PATCH /todos/ZEN00007': (changes) => {
        todo = {...todo, ...(changes as object)};
        return {status: 200, body: todo};
      },
    });
    renderApp('/todos/ZEN00007/edit');

    expect(await screen.findByLabelText(/Task name/)).toHaveValue('Plan the trip');
    expect(screen.getByLabelText(/Description/)).toHaveValue('Book the train.');
    type(/Task name/, 'Plan the holiday');
    fireEvent.click(screen.getByRole('button', {name: 'Save changes'}));

    expect(await screen.findByRole('link', {name: 'Edit'})).toBeVisible();
    expect(screen.getByRole('heading', {name: 'Plan the holiday'})).toBeVisible();
    expect(api).toHaveBeenCalledWith(
      '/api/todos/ZEN00007',
      expect.objectContaining({
        method: 'PATCH',
        body: JSON.stringify({title: 'Plan the holiday', description: 'Book the train.'}),
      })
    );
  });

  it('explains a task that no longer exists', async () => {
    mockApi({'GET /auth/me': user, 'GET /todos/ZEN00099': failWith(404)});
    renderApp('/todos/ZEN00099/edit');
    expect(await screen.findByRole('alert')).toHaveTextContent('This task does not exist anymore.');
  });
});
