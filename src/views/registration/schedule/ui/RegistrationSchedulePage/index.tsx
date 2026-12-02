'use client';

import { ScheduleManager } from '@/features/registration/schedule';
import { PageLayout } from '@/shared/ui';
import { Header } from '@/widgets/layout';
import { RegistrationTabs } from '@/widgets/registration';

const RegistrationSchedulePage = () => {
  return (
    <PageLayout
      header={
        <>
          <Header />
          <RegistrationTabs />
        </>
      }
    >
      <ScheduleManager />
    </PageLayout>
  );
};

export default RegistrationSchedulePage;
