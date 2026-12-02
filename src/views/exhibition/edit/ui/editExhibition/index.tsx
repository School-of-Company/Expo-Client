'use client';

import { useState } from 'react';
import { ExhibitionForm } from '@/features/exhibition/common';
import {
  formatDateTime,
  hasPendingProgramChange,
  FeatureSettingsNotice,
  ProgramChangeRetryNotice,
  useEditExhibitionMutation,
  useExpoData,
} from '@/features/exhibition/edit';
import { withLoading } from '@/shared/hocs';
import { PageHeader, PageLayout, QueryError } from '@/shared/ui';
import { Header } from '@/widgets/layout';

const EditExhibition = ({ id }: { id: string }) => {
  const {
    expoDetailQuery,
    geoQuery,
    expoStandardQuery,
    expoTrainingQuery,
    isLoading,
    isError,
    refetchFailed,
  } = useExpoData(id);
  // 변경 재시도 뒤 최신 revision으로 폼을 다시 채우기 위해 key를 바꾼다
  const [formKey, setFormKey] = useState(0);

  const expoDetail = expoDetailQuery.data;
  const geoQueryData = geoQuery.data;
  const expoStandard = expoStandardQuery.data;

  const expoTrainingData = expoTrainingQuery.data || [];
  const expoTraining = {
    essential: expoTrainingData.filter((item) => item.category === 'ESSENTIAL'),
    choice: expoTrainingData.filter((item) => item.category === 'CHOICE'),
  };

  const defaultValues = {
    title: expoDetail?.title ?? '',
    introduction: expoDetail?.description ?? '',
    startedDay: expoDetail?.startedDay ?? '',
    finishedDay: expoDetail?.finishedDay ?? '',
    image: expoDetail?.coverImage ?? '',
    address: geoQueryData?.documents?.[0]?.road_address?.address_name ?? '',
    location: expoDetail?.location ?? '',
    preregisterTeacherCapacity:
      expoDetail?.preregisterTeacherCapacity ?? ('' as const),
    preregisterNonTeacherCapacity:
      expoDetail?.preregisterNonTeacherCapacity ?? ('' as const),
    trainings: [
      ...(expoTraining?.essential ?? []),
      ...(expoTraining?.choice ?? []),
    ].map((training) => ({
      id: training.id,
      revision: training.revision,
      title: training.title,
      startedAt: formatDateTime(training.startedAt),
      endedAt: formatDateTime(training.endedAt),
      category: training.category,
      place: training.place ?? undefined,
    })),
    standard: (expoStandard ?? []).map((std) => ({
      id: std.id,
      revision: std.revision,
      title: std.title,
      startedAt: formatDateTime(std.startedAt),
      endedAt: formatDateTime(std.endedAt),
      place: std.place ?? undefined,
    })),
  };

  const { mutate, isPending, isSuccess } = useEditExhibitionMutation(id);

  const hasPendingChange = hasPendingProgramChange([
    ...(expoStandard ?? []),
    ...expoTrainingData,
  ]);

  return (
    <PageLayout header={<Header />} width="narrow">
      <PageHeader
        back
        title="박람회 수정하기"
        description="박람회 정보와 프로그램을 고친 뒤 확인을 눌러 저장하세요."
      />
      {withLoading({
        isLoading,
        children: isError ? (
          <QueryError
            message="박람회 정보를 불러오지 못했습니다. 일부 정보 없이 저장하면 기존 프로그램이 지워질 수 있어 수정 화면을 열지 않았습니다."
            onRetry={refetchFailed}
          />
        ) : (
          <div className="flex flex-col gap-16">
            {hasPendingChange && (
              <ProgramChangeRetryNotice
                id={id}
                onRetried={() => setFormKey((key) => key + 1)}
              />
            )}
            <FeatureSettingsNotice id={id} />
            <ExhibitionForm
              key={formKey}
              defaultValues={defaultValues}
              mutation={{ mutate, isPending, isSuccess }}
            />
          </div>
        ),
      })}
    </PageLayout>
  );
};

export default EditExhibition;
