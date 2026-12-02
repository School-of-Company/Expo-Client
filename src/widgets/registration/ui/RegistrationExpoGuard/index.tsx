'use client';

import Link from 'next/link';
import { useRegistrationExpo } from '@/features/registration/common';
import { withLoading } from '@/shared/hocs';
import {
  EXPO_FORBIDDEN_MESSAGE,
  getErrorStatus,
} from '@/shared/libs/http/apiError';
import { Button, buttonStyles, EmptyState, PageLayout } from '@/shared/ui';
import { Header } from '@/widgets/layout';

/**
 * 박람회 관리 하위 화면은 경로의 박람회를 전제로 동작한다. 박람회를 불러오기 전에는 그리지 않고,
 * 없는 박람회거나 조회에 실패하면 화면 대신 안내를 보여 준다.
 */
const RegistrationExpoGuard = ({ children }: { children: React.ReactNode }) => {
  const { expo, isExpoLoading, expoError, refetchExpo } = useRegistrationExpo();

  if (expo) return <>{children}</>;

  const status = getErrorStatus(expoError);
  const isNotFound = status === 404;
  // 운영진이 아니거나 역할이 모자란 박람회. 다시 시도해도 같아 버튼을 두지 않는다
  const isForbidden = status === 403;

  const error = isNotFound
    ? ({
        icon: 'search',
        title: '박람회를 찾을 수 없습니다.',
        description:
          '주소가 맞는지 확인하거나 박람회 목록에서 다시 골라 주세요.',
      } as const)
    : isForbidden
      ? ({
          icon: 'lock',
          title: EXPO_FORBIDDEN_MESSAGE,
          description: '박람회 소유자에게 운영진 초대를 요청해 주세요.',
        } as const)
      : ({
          icon: 'circleExclamation',
          title: '박람회 정보를 불러오지 못했습니다.',
          description: '잠시 후 다시 시도해 주세요.',
        } as const);

  return (
    <PageLayout header={<Header />}>
      {withLoading({
        isLoading: isExpoLoading,
        children: (
          <div role="alert" className="flex flex-1 items-center justify-center">
            <EmptyState
              {...error}
              action={
                <div className="flex gap-8">
                  <Link
                    href="/admin"
                    className={buttonStyles({
                      size: 'medium',
                      appearance: 'outlined',
                      color: 'assistive',
                    })}
                  >
                    박람회 목록으로
                  </Link>
                  {!isNotFound && !isForbidden && (
                    <Button
                      size="medium"
                      fullWidth={false}
                      leadingIcon="refresh"
                      onClick={() => refetchExpo()}
                    >
                      다시 시도
                    </Button>
                  )}
                </div>
              }
            />
          </div>
        ),
      })}
    </PageLayout>
  );
};

export default RegistrationExpoGuard;
