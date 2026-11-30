'use client';

import { cva } from 'class-variance-authority';
import { forwardRef, type ButtonHTMLAttributes } from 'react';
import Icon, { type IconName } from '../Icon';

type Variant = 'normal' | 'solid' | 'outlined';
type Size = 'xlarge' | 'large' | 'medium' | 'small';

interface IconButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  icon: IconName;
  /** 아이콘만 보이므로 접근성 이름이 꼭 필요하다 */
  label: string;
  variant?: Variant;
  size?: Size;
  /** normal 버튼의 아이콘 색. negative = 삭제처럼 위험한 동작 */
  tone?: 'default' | 'subtle' | 'negative' | 'brand';
}

/**
 * Figma Icon Button
 * - normal: 배경 없음. 상태 레이어는 둥근 네모(r10) — Figma Button/Icon/Normal
 * - solid · outlined: 원형. Medium 40 / Small 32
 */
const styles = cva(
  'interaction relative inline-flex shrink-0 items-center justify-center transition-colors duration-150 focus-visible:shadow-ring disabled:cursor-not-allowed disabled:text-disable',
  {
    variants: {
      variant: {
        normal: 'rounded-10',
        solid: 'rounded-full bg-neutral-secondary text-neutral-primary',
        outlined:
          'rounded-full border-1 border-solid border-neutral-primary bg-neutral-primary text-neutral-primary',
      },
      size: {
        xlarge: 'h-44 w-44',
        large: 'h-40 w-40',
        medium: 'h-36 w-36',
        small: 'h-32 w-32',
      },
    },
  },
);

const TONE = {
  default: 'text-neutral-secondary',
  subtle: 'text-neutral-tertiary',
  negative: 'text-negative',
  brand: 'text-brand',
} as const;

const ICON_SIZE = { xlarge: 28, large: 24, medium: 20, small: 18 } as const;

const IconButton = forwardRef<HTMLButtonElement, IconButtonProps>(
  (
    {
      icon,
      label,
      variant = 'normal',
      size = 'large',
      tone = 'default',
      className = '',
      type = 'button',
      ...props
    },
    ref,
  ) => (
    <button
      ref={ref}
      type={type}
      aria-label={label}
      title={label}
      className={`${styles({ variant, size })} ${variant === 'normal' ? TONE[tone] : ''} ${className}`}
      {...props}
    >
      <Icon name={icon} size={ICON_SIZE[size]} />
    </button>
  ),
);

IconButton.displayName = 'IconButton';

export default IconButton;
