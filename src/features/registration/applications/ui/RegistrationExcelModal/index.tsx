'use client';

import { useMemo, useState } from 'react';
import { ReportExcelScope } from '@/shared/types/registration/type';
import { Button } from '@/shared/ui';
import {
  DialogNote,
  DialogSection,
  OptionCard,
  RegistrationDialog,
  useReportExcelDownload,
} from '../../../common';
import {
  PreregisterFilter,
  PreregisterRow,
} from '../../../common/model/preregisterLedger';
import {
  buildRegistrationExcelPlan,
  describeRegistrationFilter,
  isUnfilteredRegistration,
  REGISTRATION_MAX_COUNT,
} from '../../model/registrationExcelDownload';

interface RegistrationExcelModalProps {
  expoId: string;
  selectedRows: PreregisterRow[];
  filter: PreregisterFilter;
  /** 현재 필터 전체 행 수 (서버 기준). 조회가 끝나지 않았으면 비워 둔다 */
  filterCount?: number;
  sessionLabel: (sessionId: number) => string;
  onClose: () => void;
}

const TEMPLATE_DESCRIPTION =
  '참가자×회차 1건을 1행으로 출력합니다. 같은 사람의 오전·오후 등록, 한 회차 취소와 다른 회차 확정이 각각 나오고, 참가자가 아직 만들어지지 않은 대기 일행은 예약 행으로 구분합니다. 상태·상태 이력·신청일시(KST)·회차 운영일시를 함께 출력합니다. 기존 참가자 명단·수기 출석부는 프로그램·연수 탭에서 받을 수 있습니다.';

/** 접수대장 사전등록 탭의 등록 원장 다운로드. 프로그램·연수 신청 ID 는 받지 않는다 */
const RegistrationExcelModal = ({
  expoId,
  selectedRows,
  filter,
  filterCount,
  sessionLabel,
  onClose,
}: RegistrationExcelModalProps) => {
  const [scope, setScope] = useState<ReportExcelScope>(
    selectedRows.length > 0 ? 'SELECTED' : 'FILTER',
  );

  // 성공·실패와 관계없이 대장의 선택과 필터는 그대로 둔다
  const { mutate: download, isPending } = useReportExcelDownload(onClose);

  const plan = useMemo(
    () =>
      buildRegistrationExcelPlan({
        scope,
        selectedRows,
        filter,
        filterCount,
      }),
    [scope, selectedRows, filter, filterCount],
  );

  const { blockers } = plan;
  const canDownload = !!plan.request && !isPending;

  const handleDownload = () => {
    if (!canDownload || !plan.request) return;
    download({ expoId, request: plan.request });
  };

  const scopeOptions: {
    value: ReportExcelScope;
    label: string;
    count?: number;
  }[] = [
    { value: 'SELECTED', label: '선택한 행', count: selectedRows.length },
    { value: 'FILTER', label: '현재 필터 전체', count: filterCount },
  ];

  return (
    <RegistrationDialog
      titleId="registration-excel-title"
      title="등록 원장 엑셀 다운로드"
      size="wide"
      onClose={onClose}
      closeDisabled={isPending}
      footer={
        <Button
          type="button"
          size="large"
          leadingIcon="download"
          disabled={!canDownload}
          onClick={handleDownload}
        >
          {isPending ? '파일 만드는 중...' : 'XLSX 다운로드'}
        </Button>
      }
    >
      <DialogSection title="양식">
        <div className="flex flex-col gap-4 rounded-14 bg-neutral-secondary px-16 py-14">
          <p className="text-label1 font-bold text-neutral-primary">
            사전·현장 등록 원장
          </p>
          <DialogNote>{TEMPLATE_DESCRIPTION}</DialogNote>
        </div>
      </DialogSection>

      <DialogSection title="범위">
        <div className="grid grid-cols-2 gap-8 mobile:grid-cols-1">
          {scopeOptions.map(({ value, label, count }) => (
            <OptionCard
              key={value}
              selected={scope === value}
              onClick={() => setScope(value)}
              label={label}
              trailing={
                <span className="text-label1 font-bold text-brand">
                  {count ?? '-'}
                </span>
              }
            />
          ))}
        </div>
        {scope === 'FILTER' && (
          <>
            <DialogNote>
              {filterCount === undefined
                ? '현재 필터 행 수를 확인하고 있습니다'
                : `대상 사전등록 ${filterCount}행`}
              . 화면 페이지와 관계없이 서버가 필터 조건 전체를 대상으로
              고정합니다(최대 {REGISTRATION_MAX_COUNT.toLocaleString('ko-KR')}
              행, 15분 유지).
              {isUnfilteredRegistration(filter)
                ? ' 조건이 없으므로 확정 회차가 없는 현장등록 참가자가 회차 미지정 행으로 더해집니다.'
                : ' 회차·상태·검색 조건이 있으면 회차 미지정 현장등록 행은 넣지 않습니다.'}
            </DialogNote>
            <DialogNote>
              보내는 조건:{' '}
              {describeRegistrationFilter(filter, sessionLabel).join(' · ')}
            </DialogNote>
          </>
        )}
      </DialogSection>

      {blockers.length > 0 && (
        <DialogSection title="다운로드할 수 없는 이유">
          <ul className="flex list-disc flex-col gap-4 rounded-12 bg-neutral-secondary py-12 pl-32 pr-16 text-label1 text-neutral-secondary">
            {blockers.map((blocker) => (
              <li key={blocker}>{blocker}</li>
            ))}
          </ul>
        </DialogSection>
      )}
    </RegistrationDialog>
  );
};

export default RegistrationExcelModal;
