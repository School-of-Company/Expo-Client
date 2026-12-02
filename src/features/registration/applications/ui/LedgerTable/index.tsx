import { ReactNode } from 'react';
import {
  formatDateTime,
  RegistrationTable,
  StatusBadge,
  TableColumn,
} from '../../../common';
import { AdminApplicationSort } from '../../../common/api/ledgerApi';
import {
  formatDefinitionSchedule,
  LEDGER_STATUS_LABEL,
  OCCUPATION_LABEL,
  PROGRAM_TYPE_LABEL,
} from '../../../common/model/ledger';
import {
  APPLICATION_TYPE_LABEL,
  APPLICATION_TYPE_TONE,
  LEDGER_STATUS_TONE,
  LedgerViewRow,
} from '../../model/ledgerView';

// 헤더 정렬 키 → 서버 정렬 [오름차순, 내림차순]
const SORTS = {
  receipt: ['RECEIPT_ASC', 'RECEIPT_DESC'],
  program: ['PROGRAM_ASC', 'PROGRAM_DESC'],
  session: ['SESSION_ASC', 'SESSION_DESC'],
  created: ['CREATED_ASC', 'CREATED_DESC'],
} as const satisfies Record<
  string,
  [AdminApplicationSort, AdminApplicationSort]
>;

type SortKey = keyof typeof SORTS;

const toTableSort = (sort: AdminApplicationSort) => {
  const key = (Object.keys(SORTS) as SortKey[]).find((sortKey) =>
    (SORTS[sortKey] as readonly string[]).includes(sort),
  );
  return key
    ? {
        key,
        direction:
          SORTS[key][0] === sort ? ('asc' as const) : ('desc' as const),
      }
    : undefined;
};

const COLUMNS: TableColumn<LedgerViewRow>[] = [
  {
    key: 'receiptNumber',
    label: '접수번호',
    flex: 0.9,
    sortKey: 'receipt',
    render: (row) => <p className="truncate">#{row.receiptNumber}</p>,
  },
  {
    key: 'name',
    label: '이름',
    flex: 1,
    render: (row) => (
      <>
        <p className="truncate font-medium text-neutral-primary">{row.name}</p>
        <p className="text-caption1 font-regular">
          {row.isRepresentative ? '대표' : '동행'}
        </p>
        {/* 연수 연결은 직업과 섞지 않고 따로 표시한다 */}
        {row.linkedTraineeId !== null && (
          <p className="text-caption1 font-regular text-brand">연수 연결</p>
        )}
      </>
    ),
  },
  {
    key: 'phone',
    label: '개인 번호 / 대표 수신 번호',
    flex: 1.4,
    // 두 번호를 구분해 보여 주고, 없는 번호를 다른 번호로 채워 발송 가능한 것처럼 보이게 하지 않는다
    render: (row) => (
      <>
        <p
          className={
            row.phoneNumber
              ? 'font-medium text-neutral-primary'
              : 'text-neutral-quaternary'
          }
        >
          {row.phoneNumber ?? '개인 번호 없음'}
        </p>
        <p className="text-caption1 font-regular">
          {row.notificationPhoneNumber
            ? `수신 ${row.notificationPhoneNumber}`
            : '수신 번호 없음'}
        </p>
      </>
    ),
  },
  {
    key: 'occupation',
    label: '직업',
    flex: 1,
    render: (row) => (
      <p className="truncate font-medium text-neutral-primary">
        {row.occupation ? OCCUPATION_LABEL[row.occupation] : '-'}
      </p>
    ),
  },
  {
    key: 'program',
    label: '회차/구분',
    flex: 1.8,
    sortKey: 'program',
    render: (row) => (
      <>
        <p className="truncate font-medium text-neutral-primary">{row.title}</p>
        <div className="mt-4 flex flex-wrap items-center gap-4">
          <StatusBadge tone="gray">
            {PROGRAM_TYPE_LABEL[row.programType]}
          </StatusBadge>
          {row.applicationType && (
            <StatusBadge tone={APPLICATION_TYPE_TONE[row.applicationType]}>
              {APPLICATION_TYPE_LABEL[row.applicationType]}
            </StatusBadge>
          )}
        </div>
      </>
    ),
  },
  {
    key: 'schedule',
    label: '일시',
    flex: 1.3,
    sortKey: 'session',
    render: (row) => (
      <p>{formatDefinitionSchedule(row.startedAt, row.endedAt)}</p>
    ),
  },
  {
    key: 'capacity',
    label: '정원현황',
    flex: 1,
    // 현재 회차가 아니면 정원을 알 수 없다
    render: ({ capacity }) =>
      capacity ? (
        <>
          <p className="font-medium text-neutral-primary">
            확정 {capacity.confirmed}/{capacity.capacity}
          </p>
          <p
            className={`text-caption1 font-regular ${capacity.confirmed >= capacity.capacity ? 'text-negative' : 'text-brand'}`}
          >
            공석 {Math.max(capacity.capacity - capacity.confirmed, 0)}석
          </p>
        </>
      ) : (
        <p className="text-neutral-quaternary">-</p>
      ),
  },
  {
    key: 'createdAt',
    label: '신청일시',
    flex: 1.1,
    sortKey: 'created',
    render: (row) => <p>{formatDateTime(row.createdAt)}</p>,
  },
  {
    key: 'status',
    label: '상태',
    flex: 0.7,
    align: 'center',
    render: (row) => (
      <StatusBadge tone={LEDGER_STATUS_TONE[row.status]}>
        {LEDGER_STATUS_LABEL[row.status]}
      </StatusBadge>
    ),
  },
];

const renderMobileRow = (row: LedgerViewRow) => (
  <div className="space-y-4">
    <div className="flex items-center justify-between gap-8">
      <div className="min-w-0">
        <p className="truncate text-body2 font-bold text-neutral-primary">
          {row.name}
        </p>
        <p className="text-caption1 font-regular text-neutral-tertiary">
          {row.isRepresentative ? '대표' : '동행'} · #{row.receiptNumber}
        </p>
      </div>
      <StatusBadge tone={LEDGER_STATUS_TONE[row.status]}>
        {LEDGER_STATUS_LABEL[row.status]}
      </StatusBadge>
    </div>
    <p className="truncate text-label1 font-medium text-neutral-secondary">
      {row.title}
    </p>
    <p className="text-caption1 font-regular">
      {formatDefinitionSchedule(row.startedAt, row.endedAt)} ·{' '}
      {row.phoneNumber ?? '개인 번호 없음'}
    </p>
  </div>
);

interface LedgerTableProps {
  rows: LedgerViewRow[];
  totalCount: number;
  sort: AdminApplicationSort;
  onSortChange: (sort: AdminApplicationSort) => void;
  selectedIds: Set<string>;
  onToggle: (id: string) => void;
  onTogglePage: () => void;
  onRowClick: (row: LedgerViewRow) => void;
  footerActions?: ReactNode;
  /** 표 카드 안 위쪽 도구 막대 */
  toolbar?: ReactNode;
  /** 이미 카드 안에 있을 때 카드 틀 없이 그린다 */
  bare?: boolean;
  children: ReactNode;
}

const LedgerTable = ({
  rows,
  totalCount,
  sort,
  onSortChange,
  selectedIds,
  onToggle,
  onTogglePage,
  onRowClick,
  footerActions,
  toolbar,
  bare,
  children,
}: LedgerTableProps) => (
  <RegistrationTable
    columns={COLUMNS}
    rows={rows}
    emptyText="조건에 맞는 신청 내역이 없습니다."
    footerText="검색 결과"
    footerCount={totalCount}
    footerActions={footerActions}
    toolbar={toolbar}
    bare={bare}
    maxHeight="none"
    minWidth="1040px"
    selectedIds={selectedIds}
    onToggleRow={onToggle}
    onToggleAll={onTogglePage}
    onRowClick={onRowClick}
    mobileRender={renderMobileRow}
    sort={toTableSort(sort)}
    // 같은 열을 다시 누르면 방향을 바꾸고, 다른 열은 오름차순부터 시작한다
    onSort={(key) => {
      const [asc, desc] = SORTS[key as SortKey];
      onSortChange(sort === asc ? desc : asc);
    }}
  >
    {children}
  </RegistrationTable>
);

export default LedgerTable;
