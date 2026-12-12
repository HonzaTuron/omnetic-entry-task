import type {Todo} from '../api/types';
import {partitionTodos} from './todos';

const todo = (key: string, completed: boolean): Todo => ({
  key,
  title: key,
  description: null,
  completed,
  completedAt: null,
  createdAt: '2026-01-01T00:00:00.000Z',
  updatedAt: '2026-01-01T00:00:00.000Z',
});

describe('partitionTodos', () => {
  it('splits open and completed todos and keeps their order', () => {
    const {open, completed} = partitionTodos([
      todo('ZEN00001', false),
      todo('ZEN00002', true),
      todo('ZEN00003', false),
      todo('ZEN00004', true),
    ]);
    expect(open.map((t) => t.key)).toEqual(['ZEN00001', 'ZEN00003']);
    expect(completed.map((t) => t.key)).toEqual(['ZEN00002', 'ZEN00004']);
  });

  it('handles an empty list', () => {
    expect(partitionTodos([])).toEqual({open: [], completed: []});
  });
});
