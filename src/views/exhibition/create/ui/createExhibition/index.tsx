'use client';

import { ExhibitionForm } from '@/features/exhibition/common';
import { useCreateExhibitionMutation } from '@/features/exhibition/create/model/useCreateExhibitionMutation';
import { PageHeader, PageLayout } from '@/shared/ui';
import { Header } from '@/widgets/layout';

const CreateExhibition = () => {
  const { mutate, isPending, isSuccess } = useCreateExhibitionMutation();

  return (
    <PageLayout header={<Header />}>
      <PageHeader
        back
        title="박람회 생성하기"
        description="단계별로 정보를 채우고 마지막 단계에서 박람회를 만드세요. 작성 중인 내용은 자동으로 저장됩니다."
      />
      <ExhibitionForm mutation={{ mutate, isPending, isSuccess }} />
    </PageLayout>
  );
};

export default CreateExhibition;
