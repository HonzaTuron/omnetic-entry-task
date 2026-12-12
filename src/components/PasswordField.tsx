import {useState} from 'react';
import {useTranslation} from 'react-i18next';
import {Icon} from './Icon';
import {adornmentClassName, type InputFieldProps, TextField} from './TextField';

type PasswordFieldProps = Omit<InputFieldProps, 'multiline' | 'type' | 'adornment'>;

export function PasswordField(props: PasswordFieldProps) {
  const {t} = useTranslation();
  const [visible, setVisible] = useState(false);
  const label = visible ? t('auth.hidePassword') : t('auth.showPassword');

  return (
    <TextField
      {...props}
      type={visible ? 'text' : 'password'}
      adornment={
        <button
          type="button"
          className={adornmentClassName}
          onClick={() => setVisible((value) => !value)}
          aria-label={label}
          aria-pressed={visible}
          title={label}
        >
          <Icon name={visible ? 'hide' : 'show'} />
        </button>
      }
    />
  );
}
