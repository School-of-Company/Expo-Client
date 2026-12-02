'use client';

import { useRouter } from 'next/navigation';
import { ParticipantTable } from '@/features/exhibition/participants';
import { useExpoDetail } from '@/shared/queries';
import { PageHeader, PageLayout } from '@/shared/ui';
import { Header } from '@/widgets/layout';

const RegistrationParticipantsPage = ({ expoId }: { expoId: string }) => {
  const router = useRouter();
  const { data: expo } = useExpoDetail(expoId);

  return (
    <PageLayout header={<Header />}>
      <PageHeader
        back={() =>
          router.push(`/admin/exhibition/detail/${encodeURIComponent(expoId)}`)
        }
        eyebrow={expo?.title}
        title="참가자"
        description="회차·날짜별 입장자를 확인하고 명단을 받으세요."
      />
      <ParticipantTable id={expoId} />
    </PageLayout>
  );
};

export default RegistrationParticipantsPage;
