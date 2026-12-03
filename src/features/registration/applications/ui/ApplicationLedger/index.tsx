'use client';

import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { useCallback, useMemo, useState } from 'react';
import { getExpoRoutes } from '@/shared/config';
import { withLoading } from '@/shared/hocs';
import { Button, Card, Icon, NavigationBar, TextButton } from '@/shared/ui';
import {
  RefreshStatus,
  SectionError,
  useRegistrationExpo,
} from '../../../common';
import {
  INITIAL_LEDGER_FILTER,
  LEDGER_PAGE_SIZE,
  LEDGER_REFRESH_MS,
  LedgerFilter,
  getLedgerErrorMessage,
  isParticipantSourceError,
  LedgerRow,
  parseSessionKey,
  useCurrentSessions,
  useLedger,
  useLedgerSummary,
} from '../../../common/model/ledger';
import {
  getFilteredScopeBlocker,
  GroupMessageTarget,
  toGroupMessageFilter,
} from '../../model/groupMessage';
import {
  buildCapacityMap,
  getExpoDays,
  toLedgerViewRows,
} from '../../model/ledgerView';
import ApplicationDetailModal from '../ApplicationDetailModal';
import ExcelDownloadModal from '../ExcelDownloadModal';
import GroupMessageModal from '../GroupMessageModal';
import LedgerFilters from '../LedgerFilters';
import LedgerTable from '../LedgerTable';

const LINK_ACTION =
  'interaction inline-flex h-32 items-center gap-2 rounded-8 px-6 text-label1 font-medium text-neutral-secondary focus-visible:shadow-ring';

const ApplicationLedger = () => {
  const router = useRouter();
  const searchParams = useSearchParams();
  // URL 의 ?page 는 1부터, 서버 페이지는 0부터
  const page = Math.max(1, Number(searchParams.get('page')) || 1);
  const { expoId, expo, routes } = useRegistrationExpo();

  // 대시보드 회차 표에서 ?session=TYPE:ID 로 들어오면 그 회차로 시작한다
  const [filter, setFilter] = useState<LedgerFilter>(() => {
    const session = searchParams.get('session') ?? '';
    return parseSessionKey(session)
      ? { ...INITIAL_LEDGER_FILTER, session }
      : INITIAL_LEDGER_FILTER;
  });
  // 서버 페이지를 넘겨도 선택이 유지되도록 선택한 행 자체를 보관한다
  const [selected, setSelected] = useState<Map<string, LedgerRow>>(new Map());
  const [isExcelModalOpen, setIsExcelModalOpen] = useState(false);
  const [isMessageModalOpen, setIsMessageModalOpen] = useState(false);
  const [detailId, setDetailId] = useState<string | null>(null);
  const closeDetail = useCallback(() => setDetailId(null), []);

  const {
    data,
    error,
    isLoading,
    isError,
    isFetching,
    isPlaceholderData,
    dataUpdatedAt,
    refetch,
  } = useLedger(expoId, filter, page - 1);
  // 같은 조건의 고유 참가자 수. 실패해도 목록은 보여 주고 이 값만 비워 둔다
  const summary = useLedgerSummary(expoId, filter);
  const { data: sessions = [] } = useCurrentSessions(expoId);
  // 정원현황은 필터와 상관없는 회차별 확정 수로 계산한다
  const { data: sessionSummary } = useLedgerSummary(expoId);

  const capacityMap = useMemo(
    () => buildCapacityMap(sessions, sessionSummary?.sessions ?? []),
    [sessions, sessionSummary],
  );
  const rows = useMemo(
    () => toLedgerViewRows(data?.rows ?? [], data?.items ?? [], capacityMap),
    [data, capacityMap],
  );
  const expoDays = useMemo(
    () => getExpoDays(expo?.startedDay, expo?.finishedDay),
    [expo],
  );
  const totalCount = data?.totalElements ?? 0;
  // 이전 필터 결과나 실패한 조회의 건수로 다운로드를 막지 않도록 현재 조건의 건수만 넘긴다
  const confirmedCount =
    data && !isPlaceholderData && !isError ? data.totalElements : undefined;
  const totalPage = Math.max(Math.ceil(totalCount / LEDGER_PAGE_SIZE), 1);
  const selectedIds = useMemo(() => new Set(selected.keys()), [selected]);
  const selectedRows = useMemo(() => Array.from(selected.values()), [selected]);
  const messageTarget = useMemo<GroupMessageTarget>(
    () => ({
      tab: 'PROGRAM',
      selectedIds: selectedRows.map(({ id }) => id),
      filter: toGroupMessageFilter(filter),
      filterCount: totalCount,
      filterBlocker: getFilteredScopeBlocker(filter),
    }),
    [selectedRows, filter, totalCount],
  );

  const handleFilterChange = useCallback(
    (next: LedgerFilter) => {
      setFilter(next);
      router.replace('?');
    },
    [router],
  );

  const handleToggle = (id: string) =>
    setSelected((prev) => {
      const next = new Map(prev);
      const row = rows.find((item) => item.id === id);
      if (next.has(id)) next.delete(id);
      else if (row) next.set(id, row);
      return next;
    });

  const handleTogglePage = () =>
    setSelected((prev) => {
      const next = new Map(prev);
      const isAllSelected = rows.every(({ id }) => next.has(id));
      rows.forEach((row) =>
        isAllSelected ? next.delete(row.id) : next.set(row.id, row),
      );
      return next;
    });

  const statusCounts = data?.statusCounts ?? {};
  const hasListError = isError && (!data || isParticipantSourceError(error));

  return withLoading({
    isLoading: isLoading && !data,
    children: (
      <div className="flex min-w-0 flex-1 flex-col gap-16">
        <div className="flex flex-col gap-12">
          <div className="flex flex-wrap items-center justify-between gap-12">
            <div className="flex flex-wrap items-center gap-4">
              <Link href={routes.schedule} className={LINK_ACTION}>
                모집 제어
                <Icon name="chevronRightSmall" size={16} />
              </Link>
              {/* 박람회 운영 페이지를 없애며 프로그램 조회·출석은 여기서 들어간다 */}
              <Link
                href={getExpoRoutes(expoId).program}
                className={LINK_ACTION}
              >
                프로그램 조회·출석
                <Icon name="chevronRightSmall" size={16} />
              </Link>
              <Link href={routes.dashboard} className={LINK_ACTION}>
                대시보드
                <Icon name="chevronRightSmall" size={16} />
              </Link>
            </div>
            <div className="flex flex-wrap items-center gap-8">
              <Button
                appearance="outlined"
                color="assistive"
                size="small"
                fullWidth={false}
                leadingIcon="download"
                onClick={() => setIsExcelModalOpen(true)}
              >
                현재 조건 엑셀
              </Button>
              <Button
                size="small"
                fullWidth={false}
                leadingIcon="send"
                onClick={() => setIsMessageModalOpen(true)}
              >
                그룹 메시지 ({selected.size} 선택)
              </Button>
            </div>
          </div>

          {/* 조회 건수는 표 위 검색 결과 줄에 있어 안내만 상자로 둔다 */}
          <div className="flex items-start gap-8 rounded-14 border-1 border-solid border-neutral-tertiary bg-neutral-primary px-16 py-12">
            <Icon
              name="circleInfo"
              size={20}
              className="mt-2 shrink-0 text-neutral-tertiary"
            />
            <p className="text-label1 text-neutral-tertiary">
              <span className="font-bold text-neutral-primary">
                그룹 메시지 발송
              </span>{' '}
              — 체크한 신청자에게 보내거나, 현재 필터 결과 전체에 한 번에 발송할
              수 있습니다. 프로그램·상태·회차를 먼저 필터링하면
              프로그램별/확정자별/대기자별/회차별 그룹 메시지가 됩니다. 동일한
              연락처는 중복 발송하지 않습니다.
            </p>
          </div>
        </div>

        {/* 필터를 카드 머리에 고정해 오류가 나도 입력 칸이 다시 만들어지지 않게 한다 */}
        <Card padding="none" className="min-w-0 overflow-hidden">
          <div className="border-b-1 border-solid border-neutral-tertiary px-20 py-16">
            <div className="flex flex-col gap-16">
              <LedgerFilters
                filter={filter}
                sessions={sessions}
                onChange={handleFilterChange}
                expoDays={expoDays}
                onReset={() => handleFilterChange(INITIAL_LEDGER_FILTER)}
              />
              {/* 오류여도 선택 해제·새로고침은 남긴다. 선택은 오류와 상관없이 유지된다 */}
              <div className="flex flex-wrap items-center justify-between gap-12">
                {hasListError ? (
                  <span />
                ) : (
                  <p className="text-label1 text-neutral-tertiary">
                    검색 결과{' '}
                    <span className="font-bold text-neutral-primary">
                      {totalCount.toLocaleString()}
                    </span>
                    건 · 고유 참가자{' '}
                    <span className="font-bold text-neutral-primary">
                      {summary.data
                        ? `${summary.data.uniqueParticipants.toLocaleString()}명`
                        : summary.isError
                          ? '집계 실패'
                          : '-'}
                    </span>
                    {' · '}확정{' '}
                    <span className="font-bold text-brand">
                      {statusCounts.CONFIRMED ?? 0}
                    </span>
                    {' · '}대기{' '}
                    <span className="font-bold text-neutral-primary">
                      {statusCounts.WAITING ?? 0}
                    </span>
                    {' · '}취소 {statusCounts.CANCELLED ?? 0}
                  </p>
                )}
                <div className="flex items-center gap-8 mobile:w-full mobile:flex-col mobile:items-stretch">
                  {selected.size > 0 && (
                    <TextButton
                      size="small"
                      color="assistive"
                      leadingIcon="close"
                      onClick={() => setSelected(new Map())}
                    >
                      선택 해제
                    </TextButton>
                  )}
                  <RefreshStatus
                    updatedAt={dataUpdatedAt}
                    isFetching={isFetching}
                    onRefresh={() => refetch()}
                    intervalMs={LEDGER_REFRESH_MS}
                    hasError={isError && !!data}
                  />
                </div>
              </div>
            </div>
          </div>
          {hasListError ? (
            <div className="p-20">
              <SectionError
                message={getLedgerErrorMessage(
                  error,
                  '접수 원장을 불러오지 못했습니다.',
                )}
                onRetry={() => refetch()}
              />
            </div>
          ) : (
            <LedgerTable
              bare
              rows={rows}
              totalCount={totalCount}
              sort={filter.sort}
              onSortChange={(sort) => handleFilterChange({ ...filter, sort })}
              selectedIds={selectedIds}
              onToggle={handleToggle}
              onTogglePage={handleTogglePage}
              onRowClick={({ id }) => setDetailId(id)}
              footerActions={
                <p className="text-label1 font-medium text-neutral-tertiary">
                  선택{' '}
                  <span className="font-bold text-brand">{selected.size}</span>
                </p>
              }
            >
              {totalPage > 1 && (
                <div className="flex justify-center">
                  <NavigationBar totalPage={totalPage} />
                </div>
              )}
            </LedgerTable>
          )}
        </Card>

        {detailId && (
          <ApplicationDetailModal
            expoId={expoId}
            applicationId={detailId}
            onClose={closeDetail}
          />
        )}

        {isMessageModalOpen && (
          <GroupMessageModal
            expoId={expoId}
            target={messageTarget}
            onClose={() => setIsMessageModalOpen(false)}
          />
        )}

        {isExcelModalOpen && (
          <ExcelDownloadModal
            expoId={expoId}
            selectedRows={selectedRows}
            filter={filter}
            sessions={sessions}
            filterCount={confirmedCount}
            filterStatusCounts={statusCounts}
            onClose={() => setIsExcelModalOpen(false)}
          />
        )}
      </div>
    ),
  });
};

export default ApplicationLedger;
