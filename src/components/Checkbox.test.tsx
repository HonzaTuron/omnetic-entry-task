import {fireEvent, render, screen} from '@testing-library/react';
import {Checkbox} from './Checkbox';

it('reports the new value when its label is clicked', () => {
  const onChange = jest.fn();
  render(
    <Checkbox checked={false} onChange={onChange}>
      Mark as completed
    </Checkbox>
  );
  fireEvent.click(screen.getByText('Mark as completed'));
  expect(onChange).toHaveBeenCalledWith(true);
});
