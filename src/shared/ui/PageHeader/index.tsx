'use client';

import { useRouter } from 'next/navigation';
import TextButton from '../TextButton';
import type { ReactNode } from 'react';

interface PageHeaderProps {
  title: ReactNode;
  description?: ReactNode;
  /** 제목 위 작은 글 (상위 화면 이름 등). back 이 있으면 뒤로 가기 링크의 글이 된다 */
  eyebrow?: ReactNode;
  /** 오른쪽 버튼 묶음 */
  actions?: ReactNode;
  /** true 면 뒤로 가기 버튼을 둔다. 함수면 그 동작을 쓴다 */
  back?: boolean | (() => void);
  className?: string;
}

/**
 * 화면 제목 영역. 제목 Title 2 (모바일 Title 3).
 * 뒤로 가기는 제목 위 줄에 두어 제목이 아래 카드와 같은 왼쪽 선에서 시작한다
 */
const PageHeader = ({
  title,
  description,
  eyebrow,
  actions,
  back,
  className = '',
}: PageHeaderProps) => {
  const router = useRouter();

  return (
    <header
      className={`mb-32 flex items-end justify-between gap-16 mobile:mb-24 mobile:flex-col mobile:items-stretch ${className}`}
    >
      <div className="flex min-w-0 flex-col gap-6">
        {back ? (
          <TextButton
            color="assistive"
            size="small"
            leadingIcon="chevronLeft"
            className="-ml-4 self-start"
            onClick={typeof back === 'function' ? back : () => router.back()}
          >
            {eyebrow ?? '뒤로'}
          </TextButton>
        ) : (
          eyebrow && (
            <span className="text-label1 font-medium text-neutral-tertiary">
              {eyebrow}
            </span>
          )
        )}
        <h1 className="break-keep text-title2 font-bold text-neutral-primary mobile:text-title3 mobile:font-bold">
          {title}
        </h1>
        {description && (
          <p className="break-keep text-body1 font-regular text-neutral-tertiary mobile:text-label1 mobile:font-regular">
            {description}
          </p>
        )}
      </div>
      {actions && (
        <div className="flex shrink-0 items-center gap-8 mobile:w-full">
          {actions}
        </div>
      )}
    </header>
  );
};

export default PageHeader;
