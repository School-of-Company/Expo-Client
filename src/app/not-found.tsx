import Link from 'next/link';
import { EmptyState } from '@/shared/ui';

/** 없는 주소로 들어왔을 때 */
export default function NotFound() {
  return (
    <main className="flex min-h-screen w-full items-center justify-center bg-background-secondary px-20">
      <div className="w-full max-w-[440px] rounded-24 border-1 border-solid border-neutral-tertiary bg-neutral-primary shadow-small">
        <EmptyState
          icon="circleQuestion"
          title="페이지를 찾을 수 없어요"
          description="주소가 바뀌었거나 삭제된 페이지입니다. 주소를 다시 확인해 주세요."
          action={
            <Link
              href="/"
              className="interaction flex h-40 items-center justify-center rounded-12 bg-brand px-16 text-label1 font-bold text-static-white transition-colors duration-150 focus-visible:shadow-ring"
            >
              홈으로
            </Link>
          }
        />
      </div>
    </main>
  );
}
