import { Suspense } from 'react';
import { HistoryLedger } from '@/features/registration/history';
import { PageLayout } from '@/shared/ui';
import { Header } from '@/widgets/layout';
import { RegistrationTabs } from '@/widgets/registration';

const RegistrationHistoryPage = () => {
  return (
    <PageLayout header={<Header />}>
      <RegistrationTabs />
      <Suspense>
        <HistoryLedger />
      </Suspense>
    </PageLayout>
  );
};

export default RegistrationHistoryPage;
