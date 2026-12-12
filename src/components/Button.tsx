import type {ButtonHTMLAttributes, ReactNode} from 'react';
import {Link, type LinkProps} from 'react-router';
import styles from './Button.module.css';
import {Icon, type IconName} from './Icon';
import {Spinner} from './Spinner';

type Variant = 'primary' | 'ghost' | 'danger';

interface StyleProps {
  variant?: Variant;
  /** Full width. */
  block?: boolean;
  /** Full width on small screens. */
  responsive?: boolean;
  iconBefore?: IconName;
  iconAfter?: IconName;
}

const classes = ({variant = 'primary', block, responsive}: StyleProps, extra?: string) =>
  [styles.button, styles[variant], block && styles.block, responsive && styles.responsive, extra]
    .filter(Boolean)
    .join(' ');

function Content({iconBefore, iconAfter, children}: StyleProps & {children: ReactNode}) {
  return (
    <>
      {iconBefore && <Icon name={iconBefore} />}
      {children}
      {iconAfter && <Icon name={iconAfter} />}
    </>
  );
}

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement>, StyleProps {
  /** Disables the button and shows a spinner while a request runs. */
  loading?: boolean;
}

export function Button({
  variant,
  block,
  responsive,
  iconBefore,
  iconAfter,
  loading = false,
  disabled,
  className,
  children,
  type = 'button',
  ...props
}: ButtonProps) {
  return (
    <button
      type={type}
      className={classes({variant, block, responsive}, className)}
      disabled={disabled || loading}
      aria-busy={loading || undefined}
      {...props}
    >
      {loading ? (
        <>
          <Spinner />
          {children}
        </>
      ) : (
        <Content iconBefore={iconBefore} iconAfter={iconAfter}>
          {children}
        </Content>
      )}
    </button>
  );
}

/** A link that looks like a Button (navigation, not an action). */
export function ButtonLink({
  variant,
  block,
  responsive,
  iconBefore,
  iconAfter,
  className,
  children,
  ...props
}: LinkProps & StyleProps) {
  return (
    <Link className={classes({variant, block, responsive}, className)} {...props}>
      <Content iconBefore={iconBefore} iconAfter={iconAfter}>
        {children}
      </Content>
    </Link>
  );
}

interface IconButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  icon: IconName;
  /** Accessible name: icon-only buttons have no visible text. */
  label: string;
  filled?: boolean;
}

export function IconButton({icon, label, filled, className, ...props}: IconButtonProps) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      className={[styles.iconButton, filled && styles.filled, className].filter(Boolean).join(' ')}
      {...props}
    >
      <Icon name={icon} />
    </button>
  );
}

export function IconButtonLink({
  icon,
  label,
  className,
  ...props
}: Omit<LinkProps, 'children'> & {icon: IconName; label: string}) {
  return (
    <Link
      aria-label={label}
      title={label}
      className={[styles.iconButton, styles.filled, className].filter(Boolean).join(' ')}
      {...props}
    >
      <Icon name={icon} />
    </Link>
  );
}
