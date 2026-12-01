'use client';

import { useEffect, useRef, type ReactNode } from 'react';

interface CreateStepNavProps {
  titles: string[];
  step: number;
  /** 가 본 가장 뒤 단계. 여기까지만 눌러서 오간다 */
  maxStep: number;
  onSelect: (index: number) => void;
  /** 단계 목록 아래 (처음부터 작성 등) */
  footer?: ReactNode;
}

/**
 * 박람회 생성 단계 목록. 데스크톱은 왼쪽 세로 목록, 좁은 화면은 위쪽 가로 줄로 보인다.
 * 가 본 단계까지만 오간다. 처음 가는 단계는 '다음'으로 칸을 확인하며 넘어간다(빠진 칸은 저장할 때 다시 잡는다)
 */
const CreateStepNav = ({
  titles,
  step,
  maxStep,
  onSelect,
  footer,
}: CreateStepNavProps) => {
  const listRef = useRef<HTMLOListElement>(null);

  // 좁은 화면의 가로 줄은 넘치므로 지금 단계가 보이게 민다. 세로 목록은 넘치지 않아 그대로다
  useEffect(() => {
    const list = listRef.current;
    const current = list?.querySelector<HTMLElement>('[aria-current]');
    if (!list || !current || list.scrollWidth <= list.clientWidth) return;
    list.scrollTo({
      left: current.offsetLeft - (list.clientWidth - current.offsetWidth) / 2,
    });
  }, [step]);

  return (
    <div className="flex flex-col gap-8 rounded-16 border-1 border-solid border-neutral-tertiary bg-neutral-primary p-8 tablet:flex-row tablet:items-center tablet:justify-between tablet:gap-4 mobile:flex-col mobile:items-stretch">
      <ol
        ref={listRef}
        aria-label="박람회 생성 단계"
        className="relative flex flex-col gap-2 tablet:min-w-0 tablet:flex-1 tablet:flex-row tablet:overflow-x-auto tablet:p-4"
      >
        {titles.map((title, index) => {
          const isCurrent = index === step;
          const isReachable = index <= maxStep;
          return (
            <li
              key={title}
              aria-current={isCurrent ? 'step' : undefined}
              className="tablet:shrink-0"
            >
              <button
                type="button"
                disabled={isCurrent || index > maxStep}
                onClick={() => onSelect(index)}
                className={`flex min-h-44 w-full items-center gap-12 rounded-12 px-12 py-8 text-left transition-colors duration-150 focus-visible:shadow-ring disabled:cursor-default tablet:gap-8 tablet:px-10 ${
                  isCurrent ? 'bg-brand-subtle' : 'interaction'
                }`}
              >
                <span
                  className={`flex h-24 w-24 shrink-0 items-center justify-center rounded-full text-caption1 font-bold ${
                    isCurrent
                      ? 'bg-brand text-static-white'
                      : isReachable
                        ? 'bg-brand-subtle text-brand'
                        : 'bg-neutral-secondary text-neutral-quaternary'
                  }`}
                >
                  {index + 1}
                </span>
                <span
                  className={`whitespace-nowrap text-label1 ${
                    isCurrent ? '' : 'mobile:sr-only'
                  } ${
                    isCurrent
                      ? 'font-bold text-brand'
                      : isReachable
                        ? 'font-medium text-neutral-secondary'
                        : 'font-medium text-neutral-quaternary'
                  }`}
                >
                  {title}
                </span>
              </button>
            </li>
          );
        })}
      </ol>
      {footer && (
        <div className="border-t-1 border-solid border-neutral-tertiary px-8 pt-8 tablet:shrink-0 tablet:border-l-1 tablet:border-t-0 tablet:pl-8 tablet:pt-0 mobile:border-l-0 mobile:border-t-1 mobile:pl-8 mobile:pt-8">
          {footer}
        </div>
      )}
    </div>
  );
};

export default CreateStepNav;
