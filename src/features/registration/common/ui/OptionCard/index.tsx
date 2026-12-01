import { ReactNode } from 'react';
import { Icon } from '@/shared/ui';

interface OptionCardProps {
  selected: boolean;
  onClick: () => void;
  disabled?: boolean;
  label: ReactNode;
  /** 라벨 오른쪽 보조 표시 */
  trailing?: ReactNode;
}

/** 모달 안에서 하나를 고르는 칸(양식·범위·발송 수단) */
const OptionCard = ({
  selected,
  onClick,
  disabled,
  label,
  trailing,
}: OptionCardProps) => (
  <button
    type="button"
    aria-pressed={selected}
    onClick={onClick}
    disabled={disabled}
    className={`interaction flex min-h-48 w-full items-center gap-10 rounded-14 border-1 border-solid px-14 py-12 text-left focus-visible:shadow-ring disabled:cursor-not-allowed disabled:opacity-40 ${
      selected
        ? 'border-brand-strong bg-brand-subtle'
        : 'border-neutral-secondary bg-neutral-primary'
    }`}
  >
    <Icon
      name={selected ? 'squareCheck' : 'square'}
      size={20}
      className={`shrink-0 ${selected ? 'text-brand' : 'text-neutral-quaternary'}`}
    />
    <span className="min-w-0 flex-1 text-label1 font-bold text-neutral-primary">
      {label}
    </span>
    {trailing}
  </button>
);

export default OptionCard;
