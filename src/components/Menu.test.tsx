import {fireEvent, render, screen} from '@testing-library/react';
import {Menu} from './Menu';

const setup = () => {
  const onEdit = jest.fn();
  const onDelete = jest.fn();
  render(
    <Menu
      items={[
        {label: 'Edit', onSelect: onEdit},
        {label: 'Delete', onSelect: onDelete, danger: true},
      ]}
      trigger={(props) => (
        <button type="button" {...props}>
          Actions
        </button>
      )}
    />
  );
  const trigger = screen.getByRole('button', {name: 'Actions'});
  fireEvent.click(trigger);
  return {trigger, onEdit, onDelete};
};

const item = (name: string) => screen.getByRole('menuitem', {name});

describe('Menu', () => {
  it('opens with the first item focused', () => {
    const {trigger} = setup();
    expect(trigger).toHaveAttribute('aria-expanded', 'true');
    expect(item('Edit')).toHaveFocus();
  });

  it('moves between items with the keyboard and wraps around', () => {
    setup();
    const press = (key: string) => fireEvent.keyDown(document.activeElement!, {key});

    press('ArrowDown');
    expect(item('Delete')).toHaveFocus();
    press('ArrowDown');
    expect(item('Edit')).toHaveFocus();
    press('ArrowUp');
    expect(item('Delete')).toHaveFocus();
    press('Home');
    expect(item('Edit')).toHaveFocus();
    press('End');
    expect(item('Delete')).toHaveFocus();
  });

  it('runs the chosen action and closes', () => {
    const {trigger, onEdit, onDelete} = setup();
    fireEvent.click(item('Delete'));

    expect(onDelete).toHaveBeenCalledTimes(1);
    expect(onEdit).not.toHaveBeenCalled();
    expect(screen.queryByRole('menu')).not.toBeInTheDocument();
    expect(trigger).toHaveFocus();
  });

  it('closes on Escape and returns focus to the trigger', () => {
    const {trigger} = setup();
    fireEvent.keyDown(item('Edit'), {key: 'Escape'});
    expect(screen.queryByRole('menu')).not.toBeInTheDocument();
    expect(trigger).toHaveFocus();
  });

  it('closes when clicking outside', () => {
    setup();
    fireEvent.pointerDown(document.body);
    expect(screen.queryByRole('menu')).not.toBeInTheDocument();
  });
});
