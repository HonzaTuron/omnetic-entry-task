import {fireEvent, render, screen} from '@testing-library/react';
import '../i18n/i18n';
import {PasswordField} from './PasswordField';
import {TextField} from './TextField';

describe('TextField', () => {
  it('describes the input with its hint', () => {
    render(<TextField label="Username" hint="3–32 characters" />);
    expect(screen.getByLabelText('Username')).toHaveAccessibleDescription('3–32 characters');
  });

  it('replaces the hint with the translated error and marks the input invalid', () => {
    render(<TextField label="Username" hint="3–32 characters" error="validation.required" />);
    const input = screen.getByLabelText('Username');
    expect(input).toBeInvalid();
    expect(input).toHaveAccessibleDescription('The field is mandatory');
    expect(screen.queryByText('3–32 characters')).not.toBeInTheDocument();
  });

  it('renders a textarea when multiline', () => {
    render(<TextField multiline label="Description" />);
    expect(screen.getByLabelText('Description').tagName).toBe('TEXTAREA');
  });
});

describe('PasswordField', () => {
  it('shows and hides the password', () => {
    render(<PasswordField label="Password" />);
    const input = screen.getByLabelText('Password');
    expect(input).toHaveAttribute('type', 'password');

    fireEvent.click(screen.getByRole('button', {name: 'Show password'}));
    expect(input).toHaveAttribute('type', 'text');

    fireEvent.click(screen.getByRole('button', {name: 'Hide password'}));
    expect(input).toHaveAttribute('type', 'password');
  });
});
