'use client';

import { useRouter } from 'next/navigation';
import { useExpoPermission } from '@/features/exhibition/detail';
import {
  ExpoMemberSection,
  StaffInviteSection,
} from '@/features/exhibition/members';
import { EXPO_FORBIDDEN_MESSAGE } from '@/shared/libs/http/apiError';
import { Card, EmptyState, PageHeader, PageLayout } from '@/shared/ui';
import { Header } from '@/widgets/layout';

/** 운영진 초대·역할 변경과 스태프 링크 발급·회수(OWNER·최고 관리자 전용). 실제 차단은 서버가 한다 */
const ExhibitionMembersPage = ({ id }: { id: string }) => {
  const router = useRouter();
  const { myRole, canManageMembers } = useExpoPermission(id);
  // 역할을 아는데 소유자가 아니면 요청을 보내지 않고 안내만 한다. 모르면 서버 판정에 맡긴다
  const isForbidden = myRole !== null && !canManageMembers;

  return (
    <PageLayout header={<Header />} width="narrow">
      <PageHeader
        back={() =>
          router.push(`/admin/exhibition/detail/${encodeURIComponent(id)}`)
        }
        title="운영진"
      />
      {isForbidden ? (
        <Card role="alert">
          <EmptyState
            icon="lock"
            title={EXPO_FORBIDDEN_MESSAGE}
            description="운영진과 스태프 링크는 소유자만 관리합니다."
          />
        </Card>
      ) : (
        <div className="flex flex-col gap-40 mobile:gap-32">
          <ExpoMemberSection expoId={id} />
          <StaffInviteSection expoId={id} />
        </div>
      )}
    </PageLayout>
  );
};

export default ExhibitionMembersPage;
