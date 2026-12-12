import {type InputHTMLAttributes, type ReactNode, type TextareaHTMLAttributes, useId} from 'react';
import {useTranslation} from 'react-i18next';
import styles from './TextField.module.css';

interface FieldProps {
  label: string;
  required?: boolean;
  /** i18n key of a validation error; shown under the control and marks it invalid. */
  error?: string;
  hint?: string;
  /** Rendered inside the control, after the input (e.g. a show-password button). */
  adornment?: ReactNode;
}

export type InputFieldProps = FieldProps & {
  multiline?: false;
} & InputHTMLAttributes<HTMLInputElement>;
type TextareaProps = FieldProps & {multiline: true} & TextareaHTMLAttributes<HTMLTextAreaElement>;

/** Label, control, hint and error, wired together for assistive technology. */
export function TextField(props: InputFieldProps | TextareaProps) {
  const {label, required, error, hint, adornment, multiline, id, ...controlProps} = props;
  const {t} = useTranslation();
  const generatedId = useId();
  const controlId = id ?? generatedId;
  const hintId = `${controlId}-hint`;
  const errorId = `${controlId}-error`;
  const describedBy = [error && errorId, hint && hintId].filter(Boolean).join(' ') || undefined;

  const shared = {
    id: controlId,
    className: styles.input,
    required,
    'aria-invalid': error ? true : undefined,
    'aria-describedby': describedBy,
  };

  return (
    <div className={[styles.field, error && styles.invalid].filter(Boolean).join(' ')}>
      <label htmlFor={controlId} className={styles.label}>
        {required && (
          <span className={styles.required} aria-hidden="true">
            *
          </span>
        )}
        {label}
      </label>
      <div className={styles.control}>
        {multiline ? (
          <textarea
            {...shared}
            {...(controlProps as TextareaHTMLAttributes<HTMLTextAreaElement>)}
          />
        ) : (
          <input {...shared} {...(controlProps as InputHTMLAttributes<HTMLInputElement>)} />
        )}
        {adornment}
      </div>
      {error && (
        <div id={errorId} className={styles.error}>
          {t(error)}
        </div>
      )}
      {hint && !error && (
        <div id={hintId} className={styles.hint}>
          {hint}
        </div>
      )}
    </div>
  );
}

export const adornmentClassName = styles.adornment;
