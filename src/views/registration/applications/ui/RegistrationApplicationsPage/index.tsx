import { Suspense } from 'react';
import { RegistrationLedger } from '@/features/registration/applications';
import { PageLayout } from '@/shared/ui';
import { Header } from '@/widgets/layout';
import { RegistrationTabs } from '@/widgets/registration';

const RegistrationApplicationsPage = () => {
  return (
    <PageLayout header={<Header />}>
      <RegistrationTabs />
      <Suspense>
        <RegistrationLedger />
      </Suspense>
    </PageLayout>
  );
};

export default RegistrationApplicationsPage;
