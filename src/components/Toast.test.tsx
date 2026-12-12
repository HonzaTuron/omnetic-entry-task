import {act, fireEvent, render, screen} from '@testing-library/react';
import '../i18n/i18n';
import {ToastProvider, useToast} from './Toast';

function Trigger() {
  const {showError} = useToast();
  return (
    <button type="button" onClick={() => showError('Could not save')}>
      Fail
    </button>
  );
}

describe('Toast', () => {
  beforeEach(() => {
    jest.useFakeTimers();
    render(
      <ToastProvider>
        <Trigger />
      </ToastProvider>
    );
    fireEvent.click(screen.getByRole('button', {name: 'Fail'}));
  });
  afterEach(() => jest.useRealTimers());

  it('shows the message until it is dismissed', () => {
    expect(screen.getByText('Could not save')).toBeVisible();
    fireEvent.click(screen.getByRole('button', {name: 'Dismiss'}));
    expect(screen.queryByText('Could not save')).not.toBeInTheDocument();
  });

  it('disappears on its own', () => {
    act(() => jest.advanceTimersByTime(6000));
    expect(screen.queryByText('Could not save')).not.toBeInTheDocument();
  });

  it('keeps at most three messages on screen', () => {
    for (let i = 0; i < 4; i++) fireEvent.click(screen.getByRole('button', {name: 'Fail'}));
    expect(screen.getAllByText('Could not save')).toHaveLength(3);
  });
});
