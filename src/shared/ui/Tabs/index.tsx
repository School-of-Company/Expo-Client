'use client';

import Badge from '../Badge';
import type { ReactNode } from 'react';

export interface TabItem<V extends string> {
  value: V;
  label: ReactNode;
  /** 탭 옆 개수 */
  count?: number;
  disabled?: boolean;
}

interface TabsProps<V extends string> {
  items: TabItem<V>[];
  value: V;
  onChange: (value: V) => void;
  /** 접근성 이름 */
  label: string;
  size?: 'large' | 'medium';
  className?: string;
}

/**
 * Figma Tab (밑줄): 선택 탭은 굵은 글자 + 브랜드 밑줄, 탭 줄 아래 옅은 선.
 * 링크로 이동하는 탭은 같은 모양으로 직접 그린다 (redesign-guide 의 탭 패턴).
 */
const Tabs = <V extends string>({
  items,
  value,
  onChange,
  label,
  size = 'medium',
  className = '',
}: TabsProps<V>) => (
  <div
    role="tablist"
    aria-label={label}
    className={`flex gap-4 overflow-x-auto border-b-1 border-solid border-neutral-tertiary [scrollbar-width:none] ${className}`}
  >
    {items.map((item) => {
      const selected = item.value === value;
      return (
        <button
          key={item.value}
          type="button"
          role="tab"
          aria-selected={selected}
          disabled={item.disabled}
          onClick={() => onChange(item.value)}
          className={`interaction-light relative flex shrink-0 items-center gap-6 px-12 transition-colors duration-150 after:absolute after:inset-x-0 after:bottom-0 after:h-2 after:rounded-full after:content-[''] focus-visible:shadow-ring disabled:cursor-not-allowed disabled:text-disable ${
            size === 'large' ? 'h-48 text-body1' : 'h-44 text-label1'
          } ${
            selected
              ? 'font-bold text-neutral-primary after:bg-brand'
              : 'font-medium text-neutral-tertiary hover:text-neutral-primary'
          }`}
        >
          {item.label}
          {item.count !== undefined && (
            <Badge size="xsmall" tone={selected ? 'brand' : 'neutral'}>
              {item.count.toLocaleString()}
            </Badge>
          )}
        </button>
      );
    })}
  </div>
);

export default Tabs;
