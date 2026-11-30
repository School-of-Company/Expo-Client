'use client';

import Icon, { type IconName } from '../Icon';
import type { ButtonHTMLAttributes } from 'react';

interface ChipProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  active?: boolean;
  size?: 'large' | 'medium' | 'small' | 'xsmall';
  leadingIcon?: IconName;
}

/** Figma Chip: Large 40·r12 / Medium 36·r10 / Small 32·r10 / XSmall 24·r8 */
const SIZE = {
  large: 'h-40 rounded-12 px-12 text-label1',
  medium: 'h-36 rounded-10 px-10 text-label2',
  small: 'h-32 rounded-10 px-8 text-caption1',
  xsmall: 'h-24 rounded-8 px-6 text-caption2',
};

const Chip = ({
  active = false,
  size = 'medium',
  leadingIcon,
  className = '',
  type = 'button',
  children,
  ...props
}: ChipProps) => (
  <button
    type={type}
    aria-pressed={active}
    className={`interaction inline-flex shrink-0 items-center gap-4 whitespace-nowrap border-1 border-solid font-medium transition-colors duration-150 focus-visible:shadow-ring disabled:cursor-not-allowed disabled:text-disable ${SIZE[size]} ${
      active
        ? // 선택된 칩이 비활성이면 검은 면 위 글자가 사라지므로 비활성 면으로 바꾼다
          'border-transparent bg-neutral-inverse text-neutral-inverse disabled:bg-disable disabled:text-disable'
        : 'border-neutral-secondary bg-neutral-primary text-neutral-secondary'
    } ${className}`}
    {...props}
  >
    {leadingIcon && <Icon name={leadingIcon} size={16} />}
    {children}
  </button>
);

export default Chip;
