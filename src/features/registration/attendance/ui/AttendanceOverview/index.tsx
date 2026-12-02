'use client';

import { ReactNode, useMemo, useState } from 'react';
import { normalizeExpoId } from '@/shared/config';
import { useExcelDownload } from '@/shared/model';
import { Button, Card, Icon, Loading, SectionHeader } from '@/shared/ui';
import {
  formatDateWithWeekday,
  RefreshStatus,
  SectionError,
  SegmentTabs,
  StatCard,
  useRegistrationExpo,
} from '../../../common';
import { useAttendanceActivity } from '../../model/attendanceActivity';
import {
  ALL_DAYS,
  ATTENDANCE_REFRESH_MS,
  getDefaultDay,
  getEntryMethodCounts,
  getExpoDays,
  useAttendanceSummary,
} from '../../model/attendanceSummary';
import CountList from '../CountList';
import HourlyTrendChart from '../HourlyTrendChart';
import RecentAttendanceTable from '../RecentAttendanceTable';

const Section = ({
  title,
  bleed = false,
  children,
}: {
  title: string;
  /** 목록·표를 카드 가장자리까지 붙인다 */
  bleed?: boolean;
  children: ReactNode;
}) => (
  <Card padding="none" className="min-w-0 overflow-hidden">
    <SectionHeader
      level={3}
      title={title}
      className="px-20 pb-12 pt-20 mobile:px-16"
    />
    <div className={bleed ? '' : 'px-20 pb-20 mobile:px-16'}>{children}</div>
  </Card>
);

// 이보다 날짜가 많으면 버튼 대신 드롭다운으로 고른다
const MAX_DAY_BUTTONS = 7;

/** 영역마다 따로 불러와 하나가 실패해도 나머지는 보여 준다 */
const QueryContent = <T,>({
  query,
  errorText,
  inset = false,
  children,
}: {
  query: { data?: T; isError: boolean; refetch: () => unknown };
  errorText: string;
  /** 카드 가장자리에 붙는 칸이면 오류에 카드 여백을 준다 */
  inset?: boolean;
  children: (data: T) => ReactNode;
}) => {
  if (query.data !== undefined) return <>{children(query.data)}</>;
  const padding = inset ? 'px-20 pb-20 mobile:px-16' : '';
  return (
    <div className={padding}>
      {query.isError ? (
        <SectionError message={errorText} onRetry={query.refetch} />
      ) : (
        <div className="flex justify-center py-40">
          <Loading />
        </div>
      )}
    </div>
  );
};

/** 행사장 입·퇴장 집계를 날짜별로 보고 10초마다 갱신한다 */
const AttendanceOverview = () => {
  const { expoId, expo } = useRegistrationExpo();
  const days = useMemo(
    () => getExpoDays(expo?.startedDay, expo?.finishedDay),
    [expo?.startedDay, expo?.finishedDay],
  );
  // 박람회 정보를 읽기 전에는 고른 날짜가 없다
  const [selectedDay, setSelectedDay] = useState<string | null>(null);
  const day = selectedDay ?? getDefaultDay(days);
  const isAll = day === ALL_DAYS;

  const { mutate: downloadExcel, isPending: isExporting } = useExcelDownload();
  const summary = useAttendanceSummary(expoId, day);
  const activity = useAttendanceActivity(expoId, day);
  const data = summary.data;

  const dayOptions = [
    ...days.map((value) => ({
      value,
      label: formatDateWithWeekday(value),
    })),
    { value: ALL_DAYS, label: '전체 기록' },
  ];

  return (
    <div className="flex w-full flex-col gap-24">
      <div className="flex flex-col gap-16">
        <div className="flex flex-wrap items-center justify-between gap-12">
          {days.length > MAX_DAY_BUTTONS ? (
            // 행사 기간이 길면 버튼이 여러 줄을 차지하므로 같은 선택지를 드롭다운으로 보여 준다
            <div className="relative w-[220px] mobile:w-full">
              <select
                aria-label="조회 날짜"
                value={day}
                onChange={(e) => setSelectedDay(e.target.value)}
                className="h-44 w-full appearance-none rounded-12 border-1 border-solid border-neutral-secondary bg-neutral-primary pl-12 pr-40 text-label1 font-bold text-neutral-primary outline-none focus:border-brand-strong focus:shadow-ring"
              >
                {dayOptions.map(({ value, label }) => (
                  <option key={value} value={value}>
                    {label}
                  </option>
                ))}
              </select>
              <Icon
                name="chevronDown"
                size={20}
                className="pointer-events-none absolute right-12 top-1/2 -translate-y-1/2 text-neutral-tertiary"
              />
            </div>
          ) : (
            days.length > 0 && (
              <SegmentTabs
                ariaLabel="조회 날짜"
                value={day}
                options={dayOptions}
                onChange={setSelectedDay}
              />
            )
          )}
          <div className="flex flex-wrap items-center gap-12">
            <RefreshStatus
              updatedAt={summary.updatedAt}
              isFetching={summary.isFetching}
              onRefresh={summary.refetch}
              intervalMs={ATTENDANCE_REFRESH_MS}
              hasError={summary.isError && Boolean(data)}
            />
            {/* 고른 날짜의 기록을 받고, 전체 기록이면 기간을 생략해 박람회 전체를 받는다 */}
            <Button
              appearance="outlined"
              color="assistive"
              size="small"
              fullWidth={false}
              leadingIcon="download"
              disabled={isExporting || !normalizeExpoId(expoId)}
              onClick={() =>
                downloadExcel({
                  path: `/excel/entry-records/${normalizeExpoId(expoId)}`,
                  params: isAll ? undefined : { from: day, to: day },
                })
              }
            >
              {isExporting ? '받는 중...' : '입장 기록 엑셀'}
            </Button>
          </div>
        </div>

        {summary.isError && !data ? (
          <SectionError
            message="입·퇴장 집계를 불러오지 못했습니다. 관리자 계정인지 확인한 뒤 다시 시도해 주세요."
            onRetry={summary.refetch}
          />
        ) : !data ? (
          <div className="flex justify-center py-40">
            <Loading />
          </div>
        ) : (
          <div className="grid grid-cols-4 gap-16 tablet:grid-cols-2 mobile:gap-12">
            <StatCard
              label="누적 입장 처리"
              value={data.totals.entered.toLocaleString()}
              unit="건"
              sub="사전등록·인쇄 QR·간편입장 포함"
              emphasis
            />
            <StatCard
              label="고유 식별 QR"
              value={data.uniqueQr.toLocaleString()}
              unit="건"
              sub={
                isAll
                  ? '사전등록·인쇄 QR · 여러 날 입장해도 한 번'
                  : '사전등록·인쇄 QR 중복 제외'
              }
            />
            <StatCard
              label="퇴장 처리"
              value={data.totals.exited.toLocaleString()}
              unit="건"
              sub={`기록상 체류(참고) ${data.totals.stillInside.toLocaleString()}명`}
            />
            <StatCard
              label="최근 10분 입장"
              value={data.recentEntered10m.toLocaleString()}
              unit="건"
              sub="고른 날짜와 상관없이 지금 기준"
            />
          </div>
        )}
        <p className="break-keep text-caption1 text-neutral-quaternary">
          {isAll && '전체 기록은 박람회 전체 기간 집계입니다. '}
          기록상 체류는 퇴장 미스캔 등으로 실제 현장 인원과 다를 수 있습니다.
        </p>
      </div>

      <div className="grid grid-cols-[minmax(0,2fr)_minmax(0,1fr)] items-start gap-24 tablet:grid-cols-1">
        <div className="flex min-w-0 flex-col gap-24">
          <Section title="시간대별 입·퇴장 추이">
            <QueryContent
              query={activity.hourly}
              errorText="시간대별 입·퇴장 건수를 불러오지 못했습니다."
            >
              {(points) => <HourlyTrendChart data={points} />}
            </QueryContent>
          </Section>
          <Section title="최근 입·퇴장 기록" bleed>
            <QueryContent
              inset
              query={activity.recent}
              errorText="최근 입·퇴장 기록을 불러오지 못했습니다."
            >
              {(records) => <RecentAttendanceTable rows={records} />}
            </QueryContent>
          </Section>
        </div>
        <div className="flex min-w-0 flex-col gap-24">
          <Section title="입장 방식별 현황" bleed>
            {data ? (
              <CountList
                items={getEntryMethodCounts(data)}
                emptyText="입장 기록이 없습니다."
              />
            ) : (
              <p className="px-20 pb-20 text-label1 text-neutral-quaternary mobile:px-16">
                {summary.isError
                  ? '집계를 불러오지 못했습니다.'
                  : '불러오는 중...'}
              </p>
            )}
          </Section>
          <Section title="스캐너별 입장 처리" bleed>
            <QueryContent
              inset
              query={activity.scanners}
              errorText="스캐너별 입장 처리 건수를 불러오지 못했습니다."
            >
              {(scanners) => (
                <CountList
                  items={scanners.map(({ scanner, entered }) => ({
                    label: scanner,
                    count: entered,
                  }))}
                  emptyText="스캐너 이름이 기록된 입장 처리가 없습니다."
                />
              )}
            </QueryContent>
          </Section>
        </div>
      </div>
    </div>
  );
};

export default AttendanceOverview;
