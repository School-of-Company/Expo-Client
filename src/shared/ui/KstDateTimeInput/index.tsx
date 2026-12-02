'use client';

import { fromKstLocal, toKstLocal } from '@/shared/libs/kstDateTime';

/** 달력 아이콘만이 아니라 칸 어디를 눌러도 날짜 선택을 연다. 지원하지 않는 브라우저는 기본 동작 그대로다. */
const openPicker = (e: React.MouseEvent<HTMLInputElement>) => {
  try {
    e.currentTarget.showPicker?.();
  } catch {
    // 사용자 동작이 아니라고 판단되면 던진다. 기본 입력은 그대로 쓸 수 있다
  }
};

interface Props {
  value: Date | null;
  onChange: (value: Date | null) => void;
  label: string;
  /** 잘못된 값이면 빨간 테두리와 aria-invalid */
  error?: boolean;
}

/** 날짜·시·분을 한국 시각으로 받는다. 브라우저 시간대와 상관없이 같은 순간이 된다 */
const KstDateTimeInput = ({ value, onChange, label, error = false }: Props) => (
  <input
    type="datetime-local"
    aria-label={label}
    aria-invalid={error || undefined}
    value={toKstLocal(value)}
    onClick={openPicker}
    onChange={(e) => onChange(fromKstLocal(e.target.value))}
    className={`h-48 w-full cursor-pointer rounded-14 border-1 border-solid bg-neutral-primary px-14 text-body2 font-regular text-neutral-primary transition-[border-color,box-shadow] duration-150 focus:outline-none [&::-webkit-calendar-picker-indicator]:cursor-pointer ${
      error
        ? 'border-negative focus:border-negative-strong focus:shadow-ring-negative'
        : 'border-neutral-secondary hover:border-neutral-primary focus:border-brand-strong focus:shadow-ring'
    }`}
  />
);

export default KstDateTimeInput;
