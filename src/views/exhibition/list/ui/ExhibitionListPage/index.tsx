import { Suspense } from 'react';
import { ExpoListContainer } from '@/features/exhibition/list';
import { PageLayout } from '@/shared/ui';
import { Header } from '@/widgets/layout';

const ExhibitionListPage = () => {
  return (
    <PageLayout header={<Header />}>
      <Suspense>
        <ExpoListContainer />
      </Suspense>
    </PageLayout>
  );
};

export default ExhibitionListPage;
