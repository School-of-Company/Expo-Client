'use client';

import { RegistrationDashboard } from '@/features/registration/dashboard';
import { PageLayout } from '@/shared/ui';
import { Header } from '@/widgets/layout';
import { RegistrationTabs } from '@/widgets/registration';

const RegistrationDashboardPage = () => {
  return (
    <PageLayout header={<Header />}>
      <RegistrationTabs />
      <RegistrationDashboard />
    </PageLayout>
  );
};

export default RegistrationDashboardPage;
