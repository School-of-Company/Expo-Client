import { ProgramDetailTable } from '@/features/program/detail';
import { PageLayout } from '@/shared/ui';
import { Header } from '@/widgets/layout';

const ProgramDetailPage = ({
  expoId,
  programId,
}: {
  expoId: string;
  programId: string;
}) => {
  return (
    <PageLayout header={<Header />}>
      <ProgramDetailTable expoId={expoId} programId={programId} />
    </PageLayout>
  );
};

export default ProgramDetailPage;
