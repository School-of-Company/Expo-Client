import type { ReactNode } from 'react';

interface PageLayoutProps {
  /** 화면 위 고정 머리 (Header 위젯 등) */
  header?: ReactNode;
  /** secondary = 회색 바탕 위에 카드를 놓는 관리 화면 */
  background?: 'primary' | 'secondary';
  /** grid = 최대 1100 (콘텐츠 1060), narrow = 입력 위주 화면 */
  width?: 'grid' | 'narrow';
  className?: string;
  children: ReactNode;
}

/** 페이지 바깥 틀. Grid 가이드(최대 1100 · 좌우 여백 20)를 따른다 */
const PageLayout = ({
  header,
  background = 'secondary',
  width = 'grid',
  className = '',
  children,
}: PageLayoutProps) => (
  <div
    className={`flex min-h-screen flex-col ${
      background === 'secondary'
        ? 'bg-background-secondary'
        : 'bg-background-primary'
    }`}
  >
    {header}
    <main
      className={`mx-auto flex w-full flex-1 flex-col px-20 pb-80 pt-40 mobile:pb-56 mobile:pt-24 ${
        width === 'grid' ? 'max-w-grid' : 'max-w-[680px]'
      } ${className}`}
    >
      {children}
    </main>
  </div>
);

export default PageLayout;
