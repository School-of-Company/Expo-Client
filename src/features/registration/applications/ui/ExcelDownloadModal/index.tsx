'use client';

import { useMemo, useState } from 'react';
import {
  ReportExcelScope,
  ReportExcelTemplate,
} from '@/shared/types/registration/type';
import { Button } from '@/shared/ui';
import {
  DialogNote,
  DialogSection,
  OptionCard,
  RegistrationDialog,
  useReportExcelDownload,
} from '../../../common';
import {
  AdminApplicationStatus,
  ProgramSessionDefinition,
} from '../../../common/api/ledgerApi';
import {
  formatDefinitionSchedule,
  LEDGER_STATUS_LABEL,
  LedgerFilter,
  LedgerRow,
  parseSessionKey,
  PROGRAM_TYPE_LABEL,
  toSessionKey,
} from '../../../common/model/ledger';
import {
  ATTENDANCE_FILTER_BLOCKER,
  buildExcelDownloadPlan,
  describeLedgerFilter,
  EXCEL_TEMPLATE_GROUP_LABEL,
  EXCEL_TEMPLATE_OPTIONS,
  ExcelTemplateGroup,
  getAllowedScopes,
} from '../../model/excelDownload';

type StatusCounts = Partial<Record<AdminApplicationStatus, number>>;

interface ExcelDownloadModalProps {
  expoId: string;
  selectedRows: LedgerRow[];
  filter: LedgerFilter;
  /** 필터 조건 문구의 회차 이름 */
  sessions: ProgramSessionDefinition[];
  /** 현재 필터 전체 건수와 상태 집계 (서버 기준). 조회가 끝나지 않았으면 건수는 비워 둔다 */
  filterCount?: number;
  filterStatusCounts: StatusCounts;
  onClose: () => void;
}

const STATUSES: AdminApplicationStatus[] = [
  'CONFIRMED',
  'WAITING',
  'CANCELLED',
];

const countByStatus = (rows: LedgerRow[]): StatusCounts =>
  Object.fromEntries(
    STATUSES.map((status) => [
      status,
      rows.filter((row) => row.status === status).length,
    ]),
  );

const TEMPLATE_GROUPS: ExcelTemplateGroup[] = ['LEDGER', 'PERSON'];

const describeStatus = (counts: StatusCounts) =>
  STATUSES.map(
    (status) => `${LEDGER_STATUS_LABEL[status]} ${counts[status] ?? 0}`,
  ).join(' · ');

const ExcelDownloadModal = ({
  expoId,
  selectedRows,
  filter,
  sessions,
  filterCount,
  filterStatusCounts,
  onClose,
}: ExcelDownloadModalProps) => {
  const [template, setTemplate] =
    useState<ReportExcelTemplate>('APPLICATION_LEDGER');
  const [scope, setScope] = useState<ReportExcelScope>(
    selectedRows.length > 0 ? 'SELECTED' : 'FILTER',
  );

  // 성공·실패와 관계없이 대장의 선택과 필터는 그대로 둔다
  const { mutate: download, isPending } = useReportExcelDownload(onClose);

  const plan = useMemo(
    () =>
      buildExcelDownloadPlan({
        template,
        scope,
        selectedRows,
        filter,
        filterCount,
      }),
    [template, scope, selectedRows, filter, filterCount],
  );

  const { blockers } = plan;
  const canDownload = !!plan.request && !isPending;

  const allowedScopes = getAllowedScopes(template);

  // 고를 수 없는 범위가 선택되어 있으면 선택한 신청으로 옮긴다
  const handleTemplateChange = (value: ReportExcelTemplate) => {
    setTemplate(value);
    if (!getAllowedScopes(value).includes(scope)) setScope('SELECTED');
  };

  const session = sessions.find(
    (item) => toSessionKey(item) === filter.session,
  );
  const filterConditions = describeLedgerFilter(
    filter,
    session &&
      `[${PROGRAM_TYPE_LABEL[session.programType]}] ${session.title} · ${formatDefinitionSchedule(session.startedAt, session.endedAt)}`,
  );

  const handleDownload = () => {
    if (!canDownload || !plan.request) return;
    download({ expoId, request: plan.request });
  };

  const targetCount = scope === 'SELECTED' ? selectedRows.length : filterCount;
  const targetStatusCounts =
    scope === 'SELECTED' ? countByStatus(selectedRows) : filterStatusCounts;
  const isPersonDeduped = template === 'STANDARD' || template === 'TRAINEE';
  // 연수자 명단은 서버가 연수 신청만 고른다. 연수 회차를 고르지 않았으면 대장 건수에 일반 신청이 섞여 있다
  const isTraineeSubset =
    scope === 'FILTER' &&
    template === 'TRAINEE' &&
    parseSessionKey(filter.session)?.programType !== 'TRAINING';

  const scopeOptions: {
    value: ReportExcelScope;
    label: string;
    count?: number;
  }[] = [
    { value: 'SELECTED', label: '선택한 신청', count: selectedRows.length },
    {
      value: 'FILTER',
      label: '현재 필터 전체',
      count: filterCount,
    },
  ];

  return (
    <RegistrationDialog
      titleId="excel-download-title"
      title="엑셀 다운로드"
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
        {TEMPLATE_GROUPS.map((group) => (
          <div key={group} className="flex flex-col gap-8">
            <p className="text-label2 font-bold text-neutral-tertiary">
              {EXCEL_TEMPLATE_GROUP_LABEL[group]}
            </p>
            <div className="grid grid-cols-2 gap-8 mobile:grid-cols-1">
              {EXCEL_TEMPLATE_OPTIONS.filter(
                (option) => option.group === group,
              ).map(({ value, label }) => (
                <OptionCard
                  key={value}
                  selected={template === value}
                  onClick={() => handleTemplateChange(value)}
                  label={label}
                />
              ))}
            </div>
          </div>
        ))}
        <DialogNote>
          {
            EXCEL_TEMPLATE_OPTIONS.find(({ value }) => value === template)
              ?.description
          }
        </DialogNote>
      </DialogSection>

      <DialogSection title="범위">
        <div className="grid grid-cols-2 gap-8 mobile:grid-cols-1">
          {scopeOptions.map(({ value, label, count }) => {
            const isAllowed = allowedScopes.includes(value);
            return (
              <OptionCard
                key={value}
                selected={scope === value}
                onClick={() => setScope(value)}
                disabled={!isAllowed}
                label={label}
                trailing={
                  isAllowed ? (
                    <span className="text-label1 font-bold text-brand">
                      {count ?? '-'}
                    </span>
                  ) : (
                    <span className="text-caption1 font-medium text-neutral-quaternary">
                      사용 불가
                    </span>
                  )
                }
              />
            );
          })}
        </div>
        <DialogNote>
          {targetCount === undefined
            ? '현재 필터 건수를 확인하고 있습니다'
            : isTraineeSubset
              ? `현재 필터 ${targetCount}건 중 연수 신청만 받습니다. 연수 신청이 없으면 다운로드되지 않습니다`
              : `대상 신청 ${targetCount}건 (${describeStatus(targetStatusCounts)})`}
          {scope === 'FILTER' &&
            '. 화면 페이지와 관계없이 서버가 필터 조건 전체를 대상으로 고정합니다(최대 10000건, 15분 유지). 상태를 고르지 않으면 모든 상태가 포함됩니다'}
          {isPersonDeduped &&
            '. 같은 사람은 1번만 출력되어 행 수가 신청 건수보다 적을 수 있습니다'}
          .
        </DialogNote>
        {scope === 'FILTER' && (
          <DialogNote>보내는 조건: {filterConditions.join(' · ')}</DialogNote>
        )}
        {!allowedScopes.includes('FILTER') && (
          <DialogNote>{ATTENDANCE_FILTER_BLOCKER}</DialogNote>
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

export default ExcelDownloadModal;
