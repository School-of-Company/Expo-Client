'use client';

import Link from 'next/link';
import { useEffect } from 'react';
import { Button, EmptyState } from '@/shared/ui';

interface ErrorProps {
  error: Error & { digest?: string };
  reset: () => void;
}

/** 렌더링 중 예외가 나면 흰 화면 대신 보여 준다. 오류 내용은 화면에 띄우지 않는다 */
export default function ErrorPage({ error, reset }: ErrorProps) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <main
      role="alert"
      className="flex min-h-screen w-full items-center justify-center bg-background-secondary px-20"
    >
      <div className="w-full max-w-[440px] rounded-24 border-1 border-solid border-neutral-tertiary bg-neutral-primary shadow-small">
        <EmptyState
          icon="circleExclamation"
          title="문제가 발생했습니다"
          description="일시적인 오류일 수 있습니다. 잠시 후 다시 시도해 주세요."
          action={
            <div className="flex w-full max-w-[320px] gap-8">
              <Button
                appearance="outlined"
                color="assistive"
                size="medium"
                fullWidth={false}
                className="flex-1"
                leadingIcon="refresh"
                onClick={reset}
              >
                다시 시도
              </Button>
              <Link
                href="/"
                className="interaction flex h-40 flex-1 items-center justify-center rounded-12 bg-brand text-label1 font-bold text-static-white transition-colors duration-150 focus-visible:shadow-ring"
              >
                홈으로
              </Link>
            </div>
          }
        />
      </div>
    </main>
  );
}
