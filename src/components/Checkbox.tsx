import type {InputHTMLAttributes, ReactNode} from 'react';
import styles from './Checkbox.module.css';
import {Icon} from './Icon';

interface CheckboxProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'type' | 'onChange'> {
  checked: boolean;
  onChange: (checked: boolean) => void;
  /** Visible label. Without one, pass `aria-label`. */
  children?: ReactNode;
}

/** The round checkbox from the prototype, built on a native input. */
export function Checkbox({checked, onChange, children, className, ...props}: CheckboxProps) {
  return (
    <label className={[styles.wrapper, className].filter(Boolean).join(' ')}>
      <input
        type="checkbox"
        className={styles.input}
        checked={checked}
        onChange={(event) => onChange(event.target.checked)}
        {...props}
      />
      <span className={styles.box} aria-hidden="true">
        <Icon name="check" size={14} />
      </span>
      {children}
    </label>
  );
}
