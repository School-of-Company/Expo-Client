import Icon, { type IconName } from '../Icon';
import type { ReactNode } from 'react';

interface EmptyStateProps {
  icon?: IconName;
  title: ReactNode;
  description?: ReactNode;
  action?: ReactNode;
  className?: string;
}

/** 내용이 없거나 불러오지 못했을 때 */
const EmptyState = ({
  icon = 'inbox',
  title,
  description,
  action,
  className = '',
}: EmptyStateProps) => (
  <div
    className={`flex flex-col items-center justify-center gap-16 px-20 py-56 text-center ${className}`}
  >
    <span className="flex h-56 w-56 items-center justify-center rounded-full bg-neutral-secondary text-neutral-quaternary">
      <Icon name={icon} size={28} />
    </span>
    <div className="flex flex-col gap-4">
      <p className="text-body1 font-bold text-neutral-primary">{title}</p>
      {description && (
        <p className="break-keep text-label1 font-regular text-neutral-tertiary">
          {description}
        </p>
      )}
    </div>
    {action}
  </div>
);

export default EmptyState;
