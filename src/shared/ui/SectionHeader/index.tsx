import type { ReactNode } from 'react';

interface SectionHeaderProps {
  title: ReactNode;
  description?: ReactNode;
  /** 오른쪽 끝 (버튼 · 텍스트 버튼 등) */
  action?: ReactNode;
  /** 2 = 카드 제목(h2), 3 = 카드 안 소제목(h3) */
  level?: 2 | 3;
  className?: string;
}

/** 카드 · 섹션 머리. 제목 Headline 1 (소제목 Body 1), 설명 Label 1 */
const SectionHeader = ({
  title,
  description,
  action,
  level = 2,
  className = '',
}: SectionHeaderProps) => {
  const Heading = level === 2 ? 'h2' : 'h3';
  return (
    <div className={`flex items-start justify-between gap-16 ${className}`}>
      <div className="flex min-w-0 flex-col gap-4">
        <Heading
          className={
            level === 2
              ? 'text-headline1 font-bold text-neutral-primary'
              : 'text-body1 font-bold text-neutral-primary'
          }
        >
          {title}
        </Heading>
        {description && (
          <p className="break-keep text-label1 font-regular text-neutral-tertiary">
            {description}
          </p>
        )}
      </div>
      {action && (
        <div className="flex shrink-0 items-center gap-8">{action}</div>
      )}
    </div>
  );
};

export default SectionHeader;
