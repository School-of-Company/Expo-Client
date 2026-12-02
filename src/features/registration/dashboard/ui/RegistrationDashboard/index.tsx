'use client';

import { useQueryClient } from '@tanstack/react-query';
import Link from 'next/link';
import { ReactNode, useMemo, useState } from 'react';
import { ApiError } from '@/shared/libs/http/apiError';
import { Card, Icon, Loading, SectionHeader } from '@/shared/ui';
import {
  RefreshStatus,
  scheduleQueryKeys,
  SectionError,
  SegmentTabs,
  usePreregisterSessions,
  useRegistrationExpo,
} from '../../../common';
import {
  getSummaryErrorMessage,
  LEDGER_REFRESH_MS,
  useCurrentSessions,
  useLedgerSummary,
} from '../../../common/model/ledger';
import {
  preregisterSummaryQueryKey,
  usePreregisterSummary,
} from '../../../common/model/preregisterSummary';
import { activeQrQueryKey } from '../../model/activeQr';
import { applicationPageViewsQueryKey } from '../../model/applicationPageViews';
import {
  countSessionsByRecruitment,
  groupSessionsByProgram,
} from '../../model/programGroups';
import MonitoringCards from '../MonitoringCards';
import PreregisterBanner from '../PreregisterBanner';
import PreregisterSessionTable from '../PreregisterSessionTable';
import ProgramStatusTable from '../ProgramStatusTable';
import SessionStatusTable from '../SessionStatusTable';
import SummaryCards from '../SummaryCards';

type ProgramView = 'program' | 'session' | 'preregister';

const PROGRAM_VIEW_OPTIONS: { value: ProgramView; label: string }[] = [
  { value: 'program', label: '프로그램별' },
  { value: 'session', label: '회차별 상세' },
  { value: 'preregister', label: '사전등록 회차' },
];

/** 카드 가장자리까지 붙는 표 위의 안내·오류를 카드 여백에 맞춘다 */
const Padded = ({ children }: { children: ReactNode }) => (
  <div className="px-24 pb-16 mobile:px-16">{children}</div>
);

const SectionLoading = () => (
  <div className="flex justify-center px-24 py-40">
    <Loading />
  </div>
);

/** 보는 정보는 이 화면에 모으고, 입력·발송·인쇄 같은 작업은 각 화면으로 보낸다. 최근 신청·처리 이력은 접수대장·행정 이력 탭에서 본다 */
const RegistrationDashboard = () => {
  const queryClient = useQueryClient();
  const { expoId, routes } = useRegistrationExpo();
  const [programView, setProgramView] = useState<ProgramView>('program');
  // 각 영역은 따로 조회해서 하나가 실패해도 나머지는 보여 준다
  const summary = useLedgerSummary(expoId);
  const sessions = useCurrentSessions(expoId);
  const preregister = usePreregisterSummary(expoId);
  // 사전등록 회차 이름·일시와 Expo 대기 정원. 실패해도 회차 번호로 집계를 보여 준다
  const preregisterSessions = usePreregisterSessions(expoId);
  const queries = [summary, sessions, preregister];

  const updatedAt = Math.max(
    ...queries.map(({ dataUpdatedAt }) => dataUpdatedAt),
  );
  const isFetching = queries.some(({ isFetching }) => isFetching);
  const handleRefresh = () =>
    Promise.all(
      [
        ['adminApplicationSummary', expoId],
        ['adminCurrentSessions', expoId],
        preregisterSummaryQueryKey(expoId),
        scheduleQueryKeys.sessions(expoId),
        applicationPageViewsQueryKey(expoId),
        activeQrQueryKey(expoId),
      ].map((queryKey) => queryClient.invalidateQueries({ queryKey })),
    );

  const counts = summary.data?.statusCounts;
  const sessionCounts = sessions.data
    ? countSessionsByRecruitment(sessions.data)
    : null;
  const programCount = useMemo(
    () =>
      sessions.data ? groupSessionsByProgram(sessions.data, null).length : null,
    [sessions.data],
  );

  return (
    <div className="flex w-full flex-col gap-24">
      <div className="space-y-12">
        {/* 박람회 이름은 위쪽 모니터링 머리에 있어 갱신 상태만 둔다 */}
        <div className="flex justify-end">
          <RefreshStatus
            updatedAt={updatedAt}
            isFetching={isFetching}
            onRefresh={handleRefresh}
            intervalMs={LEDGER_REFRESH_MS}
            hasError={queries.some(({ isError }) => isError)}
          />
        </div>
        {/* 신청 요약 4개와 운영 지표 4개를 한 덩어리로 두어 한 화면에 보이게 한다 */}
        <div className="grid grid-cols-4 gap-16 tablet:grid-cols-2 mobile:gap-12">
          <SummaryCards
            programCount={programCount}
            sessionCount={sessions.data?.length ?? null}
            confirmed={summary.data ? (counts?.CONFIRMED ?? 0) : null}
            waiting={summary.data ? (counts?.WAITING ?? 0) : null}
            uniqueParticipants={summary.data?.uniqueParticipants ?? null}
          />
          <MonitoringCards expoId={expoId} sessionCounts={sessionCounts} />
        </div>
        {summary.isError && !summary.data && (
          <SectionError
            message={getSummaryErrorMessage(
              summary.error,
              '신청 현황을 불러오지 못했습니다. 출석 집계 원천이 응답하지 않으면 현황 전체가 실패할 수 있습니다.',
            )}
            onRetry={() => summary.refetch()}
          />
        )}
      </div>

      <Card padding="none" className="min-w-0 overflow-hidden">
        <div className="flex flex-col gap-16 px-24 pb-16 pt-24 mobile:px-16 mobile:pt-20">
          <SectionHeader
            title="프로그램별 신청 현황"
            description="프로그램 회차 신청 기준입니다. 회차별 상세에서 행을 누르면 그 회차의 접수 관리대장으로 이동합니다."
            action={
              <Link
                href={routes.applications}
                className="inline-flex h-32 items-center gap-2 whitespace-nowrap rounded-8 text-label1 font-bold text-brand hover:opacity-70"
              >
                전체 보기
                <Icon name="chevronRightSmall" size={20} />
              </Link>
            }
          />
          {preregister.isError && !preregister.data ? (
            <SectionError
              message={getSummaryErrorMessage(
                preregister.error,
                '사전등록 인원을 불러오지 못했습니다.',
              )}
              onRetry={() => preregister.refetch()}
            />
          ) : (
            preregister.data && <PreregisterBanner summary={preregister.data} />
          )}
          <SegmentTabs
            ariaLabel="신청 현황 보기"
            value={programView}
            options={PROGRAM_VIEW_OPTIONS}
            onChange={setProgramView}
          />
        </div>
        {programView === 'preregister' ? (
          preregister.data ? (
            <>
              {preregisterSessions.isError && (
                <Padded>
                  <p
                    role="status"
                    className="text-label1 text-neutral-quaternary"
                  >
                    사전등록 회차 정보를 불러오지 못해 회차 번호로 표시합니다.
                    대기 정원 적용은 회차 정보를 불러온 뒤 할 수 있습니다.
                  </p>
                </Padded>
              )}
              <PreregisterSessionTable
                expoId={expoId}
                summaries={preregister.data.sessions}
                sessions={preregisterSessions.data}
              />
              <div className="border-t-1 border-solid border-neutral-tertiary px-24 py-16 mobile:px-16">
                <details className="group rounded-12 bg-neutral-secondary px-16 py-12">
                  <summary className="flex cursor-pointer list-none items-center gap-6 text-label1 font-bold text-neutral-secondary">
                    <Icon name="circleInfo" size={18} />
                    <span className="flex-1">집계 기준</span>
                    <Icon
                      name="chevronDown"
                      size={16}
                      className="group-open:rotate-180"
                    />
                  </summary>
                  <p className="pt-8 text-label1 text-neutral-tertiary">
                    행사 사전등록 기준 고유 인원입니다. 대표자와 동행자를 각각
                    한 명으로 세며, 대기는 확정 전 일행 기준입니다. 선두 일행이
                    빈 확정석보다 많으면 순서대로 승급하기 위해 대기 승급이
                    멈춥니다. 대기 정원이 미적용인 회차는 대기를 받지 않으므로
                    현재 회차 대기 정원을 적용해야 합니다.
                  </p>
                </details>
              </div>
            </>
          ) : (
            !preregister.isError && <SectionLoading />
          )
        ) : sessions.isError && !sessions.data ? (
          <Padded>
            <SectionError
              message={
                sessions.error instanceof ApiError
                  ? sessions.error.message
                  : '회차 목록을 불러오지 못했습니다.'
              }
              onRetry={() => sessions.refetch()}
            />
          </Padded>
        ) : sessions.data ? (
          <>
            {summary.isError && (
              <Padded>
                <p
                  role="status"
                  className="text-label1 text-neutral-quaternary"
                >
                  신청·출석 집계를 불러오지 못해 정원만 표시합니다.
                </p>
              </Padded>
            )}
            {programView === 'program' ? (
              <ProgramStatusTable
                sessions={sessions.data}
                summaries={summary.data?.sessions ?? null}
              />
            ) : (
              <SessionStatusTable
                sessions={sessions.data}
                summaries={summary.data?.sessions ?? null}
              />
            )}
          </>
        ) : (
          <SectionLoading />
        )}
      </Card>
    </div>
  );
};

export default RegistrationDashboard;
