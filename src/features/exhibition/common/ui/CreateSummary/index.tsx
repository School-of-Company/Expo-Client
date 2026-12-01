import { REGISTRATION_LABEL } from '@/features/exhibition/create/lib/registrationForm';
import { ExhibitionFormData } from '@/shared/types/exhibition/type';
import { Badge, Card, SectionHeader, TextButton } from '@/shared/ui';
import type { ReactNode } from 'react';

interface CreateSummaryProps {
  values: ExhibitionFormData;
  /** 신청 폼을 만들 프로그램 구분 이름 */
  programFormTypes: string[];
  /** 그 단계로 돌아가 고친다 */
  onEdit: (step: number) => void;
}

const formatDay = (day: string) => (day ? day.replaceAll('-', '.') : '');

const Empty = ({ children }: { children: ReactNode }) => (
  <span className="text-neutral-quaternary">{children}</span>
);

/** 생성하기 전에 앞 단계에서 넣은 값을 한 번에 훑어보고 고칠 곳으로 돌아간다 */
const CreateSummary = ({
  values,
  programFormTypes,
  onEdit,
}: CreateSummaryProps) => {
  const registration = (['STANDARD', 'TRAINEE'] as const).map((key) => {
    const draft = values.registrationForms[key];
    if (!draft.enabled) return `${REGISTRATION_LABEL[key]} 사용 안 함`;
    const types = [draft.pre && '사전등록', draft.field && '현장등록']
      .filter(Boolean)
      .join('·');
    return `${REGISTRATION_LABEL[key]} ${types || '등록 유형 없음'}`;
  });

  const rows: { step: number; label: string; value: ReactNode }[] = [
    {
      step: 0,
      label: '제목',
      value: values.title || <Empty>입력하지 않음</Empty>,
    },
    {
      step: 0,
      label: '사진',
      value: values.image ? (
        <Badge tone="positive" size="xsmall">
          등록함
        </Badge>
      ) : (
        <Badge tone="negative" size="xsmall">
          등록 필요
        </Badge>
      ),
    },
    {
      step: 1,
      label: '기간',
      value:
        values.startedDay && values.finishedDay ? (
          `${formatDay(values.startedDay)} ~ ${formatDay(values.finishedDay)}`
        ) : (
          <Empty>입력하지 않음</Empty>
        ),
    },
    {
      step: 1,
      label: '장소',
      value: values.address ? (
        [values.address, values.location].filter(Boolean).join(' ')
      ) : (
        <Empty>입력하지 않음</Empty>
      ),
    },
    {
      step: 2,
      label: '프로그램',
      value: `연수 ${values.trainings.length}개 · 참가자 ${values.standard.length}개`,
    },
    {
      step: 3,
      label: '등록 폼',
      value: (
        <span className="flex flex-col gap-2">
          {registration.map((text) => (
            <span key={text}>{text}</span>
          ))}
        </span>
      ),
    },
    {
      step: 4,
      label: '신청 폼',
      value: programFormTypes.length ? (
        programFormTypes.join(', ')
      ) : (
        <Empty>온라인 신청 회차 없음</Empty>
      ),
    },
  ];

  return (
    <Card className="flex flex-col gap-16">
      <SectionHeader
        title="입력 내용 확인"
        description="박람회를 만들기 전에 한 번 더 확인하세요. 고칠 항목은 '수정'을 누르면 그 단계로 갑니다."
      />
      <dl className="flex flex-col divide-y-1 divide-solid divide-neutral-tertiary rounded-12 border-1 border-solid border-neutral-tertiary">
        {rows.map((row) => (
          <div
            key={row.label}
            className="grid grid-cols-[88px_minmax(0,1fr)_auto] items-start gap-12 px-16 py-12 mobile:grid-cols-[72px_minmax(0,1fr)_auto]"
          >
            <dt className="pt-2 text-label1 font-medium text-neutral-tertiary">
              {row.label}
            </dt>
            <dd className="min-w-0 break-keep pt-2 text-label1 font-regular text-neutral-primary">
              {row.value}
            </dd>
            <TextButton
              size="small"
              color="assistive"
              onClick={() => onEdit(row.step)}
              aria-label={`${row.label} 수정`}
            >
              수정
            </TextButton>
          </div>
        ))}
      </dl>
    </Card>
  );
};

export default CreateSummary;
