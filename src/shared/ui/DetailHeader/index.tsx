'use client';

import { useRouter } from 'next/navigation';
import IconButton from '../IconButton';

interface Props {
  textCenter?: boolean;
  headerTitle: string;
  /** 지정하면 router.back() 대신 쓴다. 직접 열어 이전 기록이 없는 화면에서 쓴다 */
  onBack?: () => void;
  className?: string;
}

/** 뒤로 가기 + 화면 제목 (Title 3 · 모바일 Headline 1) */
const DetailHeader = ({
  textCenter = false,
  headerTitle,
  onBack,
  className = '',
}: Props) => {
  const router = useRouter();

  return (
    <div className={`relative flex items-center gap-4 ${className}`}>
      <IconButton
        icon="chevronLeft"
        label="뒤로 가기"
        className="-ml-8"
        onClick={onBack ?? (() => router.back())}
      />
      <h1
        className={`min-w-0 flex-1 truncate text-title3 font-bold text-neutral-primary mobile:text-headline1 mobile:font-bold ${
          textCenter ? 'pr-40 text-center' : ''
        }`}
      >
        {headerTitle}
      </h1>
    </div>
  );
};

export default DetailHeader;
