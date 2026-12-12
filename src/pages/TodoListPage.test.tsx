import {fireEvent, screen, waitFor, within} from '@testing-library/react';
import {failWith, makeTodo, mockApi, renderApp, user} from '../test/render';

const todos = [
  makeTodo('ZEN00001', 'Buy milk'),
  makeTodo('ZEN00002', 'Call mum', true),
  makeTodo('ZEN00003', 'Water plants'),
];

describe('task list', () => {
  it('shows a loading state, then open and completed tasks', async () => {
    mockApi({'GET /auth/me': user, 'GET /todos': todos});
    renderApp('/');

    expect(screen.getByRole('status')).toHaveTextContent('Loading…');

    const open = await screen.findByRole('region', {name: 'To-do'});
    const done = screen.getByRole('region', {name: 'Completed'});
    expect(
      within(open)
        .getAllByRole('link')
        .map((link) => link.textContent)
    ).toEqual(['Buy milk', 'Water plants']);
    expect(within(done).getByRole('link', {name: 'Call mum'})).toHaveAttribute(
      'href',
      '/todos/ZEN00002'
    );
  });

  it('celebrates when nothing is left to do', async () => {
    mockApi({'GET /auth/me': user, 'GET /todos': [makeTodo('ZEN00001', 'Done', true)]});
    renderApp('/');
    expect(await screen.findByText('You are amazing!')).toBeVisible();
  });

  it('shows a load error with a retry', async () => {
    let attempts = 0;
    mockApi({
      'GET /auth/me': user,
      'GET /todos': () => (++attempts === 1 ? {status: 503} : {status: 200, body: todos}),
    });
    renderApp('/');

    expect(await screen.findByRole('alert')).toHaveTextContent(
      'We could not load your tasks. Something went wrong on our side.'
    );
    fireEvent.click(screen.getByRole('button', {name: 'Try again'}));
    expect(await screen.findByRole('link', {name: 'Buy milk'})).toBeVisible();
  });

  it('completes a task from the quick actions menu', async () => {
    let server = [...todos]; // the refetch after the change must see it
    const api = mockApi({
      'GET /auth/me': user,
      'GET /todos': () => ({status: 200, body: server}),
      'PATCH /todos/ZEN00001': (body) => {
        server = server.map((todo) =>
          todo.key === 'ZEN00001' ? {...todo, ...(body as object)} : todo
        );
        return {status: 200, body: server[0]};
      },
    });
    renderApp('/');

    fireEvent.click(await screen.findByRole('button', {name: 'Actions for Buy milk'}));
    fireEvent.click(screen.getByRole('menuitem', {name: 'Complete'}));

    const done = screen.getByRole('region', {name: 'Completed'});
    expect(await within(done).findByRole('link', {name: 'Buy milk'})).toBeVisible();
    expect(api).toHaveBeenCalledWith(
      '/api/todos/ZEN00001',
      expect.objectContaining({method: 'PATCH', body: '{"completed":true}'})
    );
  });

  it('rolls back a failed change and says why', async () => {
    mockApi({
      'GET /auth/me': user,
      'GET /todos': todos,
      'PATCH /todos/ZEN00003': failWith(500),
    });
    renderApp('/');

    const checkbox = await screen.findByRole('checkbox', {name: 'Mark Water plants as completed'});
    fireEvent.click(checkbox);

    expect(await screen.findByText(/Could not update the task/)).toBeVisible();
    expect(
      screen.getByRole('checkbox', {name: 'Mark Water plants as completed'})
    ).not.toBeChecked();
  });

  it('deletes a task', async () => {
    let server = [...todos];
    mockApi({
      'GET /auth/me': user,
      'GET /todos': () => ({status: 200, body: server}),
      'DELETE /todos/ZEN00003': () => {
        server = server.filter((todo) => todo.key !== 'ZEN00003');
        return {status: 204};
      },
    });
    renderApp('/');

    fireEvent.click(await screen.findByRole('button', {name: 'Actions for Water plants'}));
    fireEvent.click(screen.getByRole('menuitem', {name: 'Delete'}));

    await waitFor(() =>
      expect(screen.queryByRole('link', {name: 'Water plants'})).not.toBeInTheDocument()
    );
    expect(screen.getByRole('link', {name: 'Buy milk'})).toBeVisible();
  });
});
