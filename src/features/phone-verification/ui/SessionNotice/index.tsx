'use client';

import Link from 'next/link';
import { usePathname, useSearchParams } from 'next/navigation';
import { buttonStyles } from '@/shared/ui';
import { SESSION_ISSUE_MESSAGE, SessionIssue } from '../../lib/sessionIssue';

/** 세션 문제 안내와 재인증 링크. 인증 뒤 지금 화면으로 돌아온다(입력값은 보관하지 않는다) */
const SessionNotice = ({
  expoId,
  issue,
}: {
  expoId: string;
  issue: SessionIssue;
}) => {
  const pathname = usePathname();
  const query = useSearchParams().toString();
  const redirect = query ? `${pathname}?${query}` : pathname;

  return (
    <div
      role="alert"
      className="flex items-center gap-12 rounded-16 border-1 border-solid border-neutral-tertiary bg-neutral-secondary px-16 py-14 mobile:flex-col mobile:items-stretch"
    >
      <div className="min-w-0 flex-1">
        <p className="break-keep text-label1 font-medium text-neutral-secondary">
          {SESSION_ISSUE_MESSAGE[issue]}
        </p>
      </div>
      <Link
        href={`/phone-verification?expoId=${encodeURIComponent(expoId)}&redirect=${encodeURIComponent(redirect)}`}
        className={buttonStyles({
          size: 'medium',
          appearance: 'solid',
          color: 'primary',
          fullWidth: false,
        })}
      >
        {issue === 'expired' ? '다시 인증하기' : '본인 인증하기'}
      </Link>
    </div>
  );
};

export default SessionNotice;
