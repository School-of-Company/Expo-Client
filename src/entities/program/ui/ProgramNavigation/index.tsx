'use client';

import { useSearchParams, useRouter } from 'next/navigation';
import React, { useEffect, useState } from 'react';

const OPTIONS = [
  { value: 'standard', label: '일반 프로그램' },
  { value: 'training', label: '연수 프로그램' },
] as const;

/** 일반 · 연수 프로그램을 고르는 밑줄 탭 */
const ProgramNavigation = () => {
  const searchParams = useSearchParams();
  const router = useRouter();
  const [navigation, setNavigation] = useState<string>('standard');

  useEffect(() => {
    const currentNavigation = searchParams.get('navigation') || 'standard';
    setNavigation(currentNavigation);
  }, [searchParams]);

  const handleNavigationChange = (newNavigation: string) => {
    router.push(`${window.location.pathname}?navigation=${newNavigation}`);
    setNavigation(newNavigation);
  };

  return (
    <div
      role="tablist"
      aria-label="프로그램 종류"
      className="flex gap-24 border-b-1 border-solid border-neutral-tertiary"
    >
      {OPTIONS.map(({ value, label }) => {
        const isSelected = navigation === value;
        return (
          <button
            key={value}
            type="button"
            role="tab"
            aria-selected={isSelected}
            className={`flex h-48 shrink-0 items-center whitespace-nowrap border-0 border-b-2 border-solid text-body1 transition-colors duration-150 focus-visible:shadow-ring ${
              isSelected
                ? 'border-brand font-bold text-neutral-primary'
                : 'border-transparent font-medium text-neutral-tertiary hover:text-neutral-secondary'
            }`}
            onClick={() => handleNavigationChange(value)}
          >
            {label}
          </button>
        );
      })}
    </div>
  );
};

export default ProgramNavigation;
