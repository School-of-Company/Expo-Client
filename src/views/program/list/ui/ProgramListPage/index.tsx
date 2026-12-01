'use client';

import { useRouter } from 'next/navigation';
import { ProgramListTable } from '@/features/program/list';
import { useExpoDetail } from '@/shared/queries';
import { PageHeader, PageLayout } from '@/shared/ui';
import { Header } from '@/widgets/layout';

const ProgramListPage = ({ expoId }: { expoId: string }) => {
  const router = useRouter();
  // 어느 박람회의 프로그램인지 제목 위에 보여 준다
  const { data: expoDetail } = useExpoDetail(expoId);

  return (
    <PageLayout header={<Header />}>
      <PageHeader
        back={() => router.push(`/admin/exhibition/detail/${expoId}`)}
        eyebrow={expoDetail?.title}
        title="프로그램"
        description="회차를 골라 참가자와 출석을 확인하세요."
      />
      <ProgramListTable expoId={expoId} />
    </PageLayout>
  );
};

export default ProgramListPage;
