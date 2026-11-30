'use client';

import { useState } from 'react';
import { FormEditor } from '@/features/form/common';
import { transformFormData } from '@/features/form/common/model/formUtils';
import { transformServerData } from '@/features/form/edit';
import { useRegistrationExpo } from '@/features/registration/common';
import { normalizeExpoId } from '@/shared/config';
import { withLoading } from '@/shared/hocs';
import { useExcelDownload } from '@/shared/model';
import { FormValues, SurveyFormRequest } from '@/shared/types/form/create/type';
import {
  Badge,
  Button,
  Card,
  DialogPanel,
  EmptyState,
  confirmDialog,
} from '@/shared/ui';
import { ModalLayout } from '@/widgets/layout';
import {
  useDeleteSurvey,
  useSaveSurvey,
  useSurvey,
} from '../../model/useSurveyAdmin';

type ParticipationType = 'STANDARD' | 'TRAINEE';

const TABS: { key: ParticipationType; label: string }[] = [
  { key: 'STANDARD', label: '일반 참가자' },
  { key: 'TRAINEE', label: '교원연수자' },
];

const SurveyManager = () => {
  const { expoId } = useRegistrationExpo();
  const [type, setType] = useState<ParticipationType>('STANDARD');
  const [pending, setPending] = useState<SurveyFormRequest | null>(null);

  const { data: survey, isLoading, error } = useSurvey(expoId, type);
  const isEdit = !!survey;
  const save = useSaveSurvey(expoId);
  const remove = useDeleteSurvey(expoId);
  const { mutate: downloadExcel, isPending: isExporting } = useExcelDownload();

  const handleSubmit = (values: FormValues) => {
    const data = transformFormData(
      values,
      type,
      'survey',
      'PRE',
      '',
      '',
    ) as SurveyFormRequest;
    // 응답이 있으면 서버가 문항 변경을 409(SURVEY_ALREADY_ANSWERED)로 거부하므로 저장 전에 알린다
    if (isEdit && survey.totalAnswers > 0) {
      setPending(data);
      return;
    }
    save.mutate({ isEdit, data });
  };

  const handleDelete = async () => {
    if (
      await confirmDialog({
        title: '만족도 조사를 삭제할까요?',
        description: '만족도 조사와 문항, 공개 링크 응답이 모두 삭제됩니다.',
        confirmLabel: '삭제',
        tone: 'negative',
      })
    ) {
      remove.mutate(type);
    }
  };

  return (
    // 폭은 신청관리 만족도 조사 화면이 정한다. 그 화면이 옮겨지기 전까지는 여기서도 같은 폭으로 막아 둔다
    <div className="flex w-full max-w-[816px] flex-col gap-24">
      <div className="flex flex-wrap items-center justify-between gap-12">
        <div
          role="tablist"
          aria-label="참가 유형"
          className="flex gap-4 rounded-12 bg-neutral-secondary p-4 mobile:w-full"
        >
          {TABS.map((tab) => {
            const isActive = tab.key === type;
            return (
              <button
                key={tab.key}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => setType(tab.key)}
                className={`h-36 rounded-10 px-16 text-label1 transition-colors duration-150 focus-visible:shadow-ring mobile:flex-1 ${
                  isActive
                    ? 'bg-neutral-primary font-bold text-neutral-primary shadow-xsmall'
                    : 'font-medium text-neutral-tertiary hover:text-neutral-secondary'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>
        <div className="flex flex-wrap items-center gap-8">
          {isEdit && survey.totalAnswers != null && (
            <Badge tone="neutral" size="medium">
              응답 {survey.totalAnswers}건
            </Badge>
          )}
          {/* 공개 설문은 참가 유형과 무관한 행사 공통 1개라 탭·설문 유무와 상관없이 받는다. 설문이 없으면 서버가 404 문구를 준다 */}
          <Button
            appearance="outlined"
            color="assistive"
            size="small"
            fullWidth={false}
            leadingIcon="download"
            onClick={() =>
              downloadExcel({
                path: `/excel/public-surveys/${normalizeExpoId(expoId)}`,
              })
            }
            disabled={isExporting || !normalizeExpoId(expoId)}
          >
            {isExporting ? '받는 중...' : '설문 응답 엑셀'}
          </Button>
          {isEdit && (
            <Button
              appearance="outlined"
              color="negative"
              size="small"
              fullWidth={false}
              leadingIcon="trash"
              onClick={handleDelete}
              disabled={remove.isPending}
            >
              {remove.isPending ? '삭제 중...' : '설문 삭제'}
            </Button>
          )}
        </div>
      </div>

      {error ? (
        <Card>
          <EmptyState
            icon="circleExclamation"
            title={error.message}
            className="py-40"
          />
        </Card>
      ) : (
        withLoading({
          isLoading,
          children: (
            <div className="flex flex-col gap-24">
              {!isEdit && (
                <p className="break-keep rounded-12 bg-neutral-secondary px-16 py-12 text-label1 font-regular text-neutral-secondary">
                  아직 만족도 조사가 없습니다. 문항을 추가해 만들어 주세요.
                </p>
              )}

              <FormEditor
                // 설문이 바뀌면(탭 전환, 생성, 삭제) 편집기를 서버 값으로 다시 채운다
                key={`${type}-${survey?.id ?? 'new'}`}
                expoId={expoId}
                type={type}
                mode="survey"
                defaultValues={
                  survey ? transformServerData(survey, 'survey') : undefined
                }
                onSubmit={handleSubmit}
                isLoading={save.isPending}
                isSuccess={false}
                hideBack
              />
            </div>
          ),
        })
      )}

      {pending && (
        <ModalLayout
          label="만족도 조사 수정 확인"
          onClose={() => setPending(null)}
        >
          <DialogPanel
            title="만족도 조사를 수정할까요?"
            description={`이미 ${survey?.totalAnswers}건의 응답이 있어 문항은 바꿀 수 없습니다. 제목·안내 문구·경품 추첨 설정만 수정할 수 있으며, 문항을 추가·삭제·변경했다면 저장되지 않습니다.`}
            onClose={() => setPending(null)}
            footer={
              <>
                <Button
                  appearance="outlined"
                  color="assistive"
                  onClick={() => setPending(null)}
                >
                  취소
                </Button>
                <Button
                  onClick={() => {
                    save.mutate({ isEdit: true, data: pending });
                    setPending(null);
                  }}
                >
                  수정하기
                </Button>
              </>
            }
          />
        </ModalLayout>
      )}
    </div>
  );
};

export default SurveyManager;
