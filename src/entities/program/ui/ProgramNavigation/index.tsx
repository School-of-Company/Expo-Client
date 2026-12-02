'use client';

import Link from 'next/link';
import { usePathname, useSearchParams } from 'next/navigation';

const OPTIONS = [
  { value: 'standard', label: '일반 프로그램' },
  { value: 'training', label: '연수 프로그램' },
] as const;

/** 일반 · 연수 프로그램을 고르는 밑줄 탭. 주소(?navigation=)를 바꾸므로 링크로 그린다 */
const ProgramNavigation = () => {
  const pathname = usePathname();
  const navigation = useSearchParams().get('navigation') || 'standard';

  return (
    <nav
      aria-label="프로그램 종류"
      className="flex gap-24 border-b-1 border-solid border-neutral-tertiary"
    >
      {OPTIONS.map(({ value, label }) => {
        const isSelected = navigation === value;
        return (
          <Link
            key={value}
            href={`${pathname}?navigation=${value}`}
            aria-current={isSelected ? 'page' : undefined}
            className={`flex h-48 shrink-0 items-center whitespace-nowrap border-0 border-b-2 border-solid text-body1 transition-colors duration-150 focus-visible:shadow-ring ${
              isSelected
                ? 'border-brand font-bold text-neutral-primary'
                : 'border-transparent font-medium text-neutral-tertiary hover:text-neutral-secondary'
            }`}
          >
            {label}
          </Link>
        );
      })}
    </nav>
  );
};

export default ProgramNavigation;
