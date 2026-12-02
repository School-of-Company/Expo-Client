import Icon, { type IconName } from '../Icon';
import type { ReactNode } from 'react';

type Tone =
  | 'neutral'
  | 'brand'
  | 'positive'
  | 'cautionary'
  | 'negative'
  | 'cyan'
  | 'lime'
  | 'light-blue'
  | 'violet'
  | 'purple'
  | 'pink';

interface BadgeProps {
  tone?: Tone;
  variant?: 'solid' | 'outlined';
  size?: 'medium' | 'small' | 'xsmall';
  icon?: IconName;
  className?: string;
  children: ReactNode;
}

/** Figma Content Badge: Medium 28·r10 / Small 24·r8 / XSmall 20·r8 */
const SIZE = {
  medium: 'h-28 rounded-10 px-8 text-label2 font-medium',
  small: 'h-24 rounded-8 px-6 text-caption1 font-medium',
  xsmall: 'h-20 rounded-8 px-6 text-caption2 font-medium',
};

const SOLID: Record<Tone, string> = {
  neutral: 'bg-neutral-secondary text-neutral-secondary',
  brand: 'bg-brand-subtle text-brand',
  positive: 'bg-positive text-positive',
  cautionary: 'bg-cautionary text-cautionary',
  negative: 'bg-negative text-negative',
  cyan: 'bg-accent-cyan text-accent-cyan',
  lime: 'bg-accent-lime text-accent-lime',
  'light-blue': 'bg-accent-light-blue text-accent-light-blue',
  violet: 'bg-accent-violet text-accent-violet',
  purple: 'bg-accent-purple text-accent-purple',
  pink: 'bg-accent-pink text-accent-pink',
};

const OUTLINED: Record<Tone, string> = {
  neutral: 'border-neutral-primary text-neutral-secondary',
  brand: 'border-brand-primary text-brand',
  positive: 'border-positive text-positive',
  cautionary: 'border-cautionary text-cautionary',
  negative: 'border-negative text-negative',
  cyan: 'border-accent-cyan text-accent-cyan',
  lime: 'border-accent-lime text-accent-lime',
  'light-blue': 'border-accent-light-blue text-accent-light-blue',
  violet: 'border-accent-violet text-accent-violet',
  purple: 'border-accent-purple text-accent-purple',
  pink: 'border-accent-pink text-accent-pink',
};

const Badge = ({
  tone = 'neutral',
  variant = 'solid',
  size = 'small',
  icon,
  className = '',
  children,
}: BadgeProps) => (
  <span
    className={`inline-flex shrink-0 items-center gap-4 whitespace-nowrap ${SIZE[size]} ${
      variant === 'solid'
        ? SOLID[tone]
        : `border-1 border-solid ${OUTLINED[tone]}`
    } ${className}`}
  >
    {icon && (
      <Icon
        name={icon}
        size={size === 'medium' ? 16 : 14}
        className="shrink-0"
      />
    )}
    {children}
  </span>
);

export default Badge;
