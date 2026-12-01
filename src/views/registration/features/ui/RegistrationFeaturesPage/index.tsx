'use client';

import { FeatureSettingsManager } from '@/features/exhibition/feature-settings';
import { PageLayout } from '@/shared/ui';
import { Header } from '@/widgets/layout';
import { RegistrationTabs } from '@/widgets/registration';

const RegistrationFeaturesPage = () => {
  return (
    <PageLayout header={<Header />} width="narrow">
      <RegistrationTabs />
      <FeatureSettingsManager />
    </PageLayout>
  );
};

export default RegistrationFeaturesPage;
