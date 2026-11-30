'use client';

import { cva } from 'class-variance-authority';
import { forwardRef, type ButtonHTMLAttributes, type ReactNode } from 'react';
import Icon, { type IconName } from '../Icon';

type Variant = 'solid' | 'outlined';
type Color = 'primary' | 'assistive' | 'negative';
type Size = 'large' | 'medium' | 'small' | 'xsmall';

/** 예전 variant 이름. 새 코드는 appearance · color 를 쓴다 */
type LegacyVariant = 'default' | 'white' | 'gray';

interface ButtonProps extends Omit<
  ButtonHTMLAttributes<HTMLButtonElement>,
  'color'
> {
  appearance?: Variant;
  color?: Color;
  size?: Size;
  leadingIcon?: IconName;
  trailingIcon?: IconName;
  loading?: boolean;
  /** 부모 너비를 채운다. 기본 true (예전 버튼과 같게) */
  fullWidth?: boolean;
  /** @deprecated appearance · color 를 쓴다 */
  variant?: LegacyVariant;
  /** @deprecated fullWidth 나 부모 레이아웃으로 너비를 정한다 */
  width?: string;
  children?: ReactNode;
}

const LEGACY: Record<LegacyVariant, { appearance: Variant; color: Color }> = {
  default: { appearance: 'solid', color: 'primary' },
  white: { appearance: 'outlined', color: 'primary' },
  gray: { appearance: 'solid', color: 'assistive' },
};

/** Figma Button: Large 48·r14 / Medium 40·r12 / Small 32·r10 / XSmall 28·r8 */
export const buttonStyles = cva(
  'interaction relative inline-flex shrink-0 items-center justify-center gap-4 whitespace-nowrap border-1 border-solid transition-colors duration-150 focus-visible:shadow-ring disabled:cursor-not-allowed',
  {
    variants: {
      size: {
        large: 'h-48 rounded-14 px-20 text-body1 font-bold',
        medium: 'h-40 rounded-12 px-16 text-label1 font-bold',
        small: 'h-32 rounded-10 px-12 text-caption1 font-bold',
        xsmall: 'h-28 rounded-8 px-10 text-caption1 font-bold',
      },
      appearance: { solid: '', outlined: 'bg-neutral-primary' },
      color: { primary: '', assistive: '', negative: '' },
      fullWidth: { true: 'w-full', false: '' },
    },
    compoundVariants: [
      {
        appearance: 'solid',
        color: 'primary',
        className:
          'border-transparent bg-brand text-static-white disabled:bg-disable disabled:text-disable',
      },
      {
        appearance: 'solid',
        color: 'assistive',
        className:
          'border-transparent bg-neutral-secondary text-neutral-primary disabled:bg-disable disabled:text-disable',
      },
      {
        appearance: 'solid',
        color: 'negative',
        className:
          'border-transparent bg-negative-solid text-static-white disabled:bg-disable disabled:text-disable',
      },
      {
        appearance: 'outlined',
        color: 'primary',
        className:
          'border-brand-strong text-brand disabled:border-neutral-tertiary disabled:text-disable',
      },
      {
        appearance: 'outlined',
        color: 'assistive',
        className:
          'border-neutral-primary text-neutral-primary disabled:border-neutral-tertiary disabled:text-disable',
      },
      {
        appearance: 'outlined',
        color: 'negative',
        className:
          'border-negative text-negative disabled:border-neutral-tertiary disabled:text-disable',
      },
    ],
  },
);

const ICON_SIZE = { large: 20, medium: 18, small: 16, xsmall: 16 } as const;

const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  (
    {
      appearance,
      color,
      size = 'large',
      leadingIcon,
      trailingIcon,
      loading = false,
      fullWidth = true,
      variant,
      width,
      disabled,
      className = '',
      type = 'button',
      children,
      style,
      ...props
    },
    ref,
  ) => {
    const legacy = variant ? LEGACY[variant] : undefined;
    const iconSize = ICON_SIZE[size];

    return (
      <button
        ref={ref}
        type={type}
        disabled={disabled || loading}
        aria-busy={loading || undefined}
        className={`${buttonStyles({
          size,
          appearance: appearance ?? legacy?.appearance ?? 'solid',
          color: color ?? legacy?.color ?? 'primary',
          fullWidth: width ? false : fullWidth,
        })} ${className}`}
        style={width ? { ...style, width } : style}
        {...props}
      >
        {leadingIcon && <Icon name={leadingIcon} size={iconSize} />}
        <span className={loading ? 'invisible' : undefined}>{children}</span>
        {trailingIcon && <Icon name={trailingIcon} size={iconSize} />}
        {loading && (
          <span className="absolute inset-0 flex items-center justify-center">
            <span className="h-16 w-16 animate-spin rounded-full border-2 border-solid border-current border-t-transparent" />
          </span>
        )}
      </button>
    );
  },
);

Button.displayName = 'Button';

export default Button;
