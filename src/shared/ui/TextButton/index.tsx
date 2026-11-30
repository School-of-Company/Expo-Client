'use client';

import { forwardRef, type ButtonHTMLAttributes } from 'react';
import Icon, { type IconName } from '../Icon';

interface TextButtonProps extends Omit<
  ButtonHTMLAttributes<HTMLButtonElement>,
  'color'
> {
  color?: 'primary' | 'assistive';
  size?: 'medium' | 'small';
  leadingIcon?: IconName;
  trailingIcon?: IconName;
}

/** Figma Text Button: Medium 32 (Body 2 Bold) / Small 28 (Label 1 Bold) */
const TextButton = forwardRef<HTMLButtonElement, TextButtonProps>(
  (
    {
      color = 'primary',
      size = 'medium',
      leadingIcon,
      trailingIcon,
      className = '',
      type = 'button',
      children,
      ...props
    },
    ref,
  ) => {
    const iconSize = size === 'medium' ? 20 : 16;
    return (
      <button
        ref={ref}
        type={type}
        className={`inline-flex shrink-0 items-center gap-4 rounded-8 transition-opacity duration-150 hover:opacity-70 focus-visible:shadow-ring active:opacity-50 disabled:cursor-not-allowed disabled:text-disable disabled:opacity-100 ${
          size === 'medium'
            ? 'h-32 text-body2 font-bold'
            : 'h-28 text-label1 font-bold'
        } ${color === 'primary' ? 'text-brand' : 'text-neutral-tertiary'} ${className}`}
        {...props}
      >
        {leadingIcon && <Icon name={leadingIcon} size={iconSize} />}
        {children}
        {trailingIcon && <Icon name={trailingIcon} size={iconSize} />}
      </button>
    );
  },
);

TextButton.displayName = 'TextButton';

export default TextButton;
