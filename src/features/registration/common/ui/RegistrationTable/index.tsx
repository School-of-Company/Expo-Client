import { ReactNode } from 'react';
import { Card, EmptyState, Icon } from '@/shared/ui';

export interface TableColumn<T> {
  key: string;
  label: string;
  /** 열 너비 비율 (flex-grow). 기본 1 */
  flex?: number;
  /** 글자는 왼쪽(기본), 숫자는 right, 짧은 상태 배지는 center */
  align?: 'left' | 'center' | 'right';
  /** 지정하면 헤더를 눌러 정렬할 수 있다 */
  sortKey?: string;
  render: (row: T) => ReactNode;
}

type RowId = number | string;

interface RegistrationTableProps<T extends { id: RowId }> {
  columns: TableColumn<T>[];
  rows: T[];
  emptyText: string;
  footerText: string;
  footerCount: number;
  footerActions?: ReactNode;
  maxHeight?: string;
  minWidth?: string;
  selectedIds?: Set<T['id']>;
  onToggleRow?: (id: T['id']) => void;
  onToggleAll?: () => void;
  onRowClick?: (row: T) => void;
  sort?: { key: string; direction: 'asc' | 'desc' };
  onSort?: (key: string) => void;
  /** 이미 카드 안에 있을 때 카드 틀 없이 그린다 */
  bare?: boolean;
  /** 표 위 도구 막대 (검색·필터·버튼) */
  toolbar?: ReactNode;
  /** 있으면 모바일에서 표 대신 이 내용의 카드 목록을 그린다 */
  mobileRender?: (row: T) => ReactNode;
  children?: ReactNode;
}

const ALIGN = {
  left: 'text-left',
  center: 'text-center',
  right: 'text-right tabular-nums',
};

const cellClass = (align: keyof typeof ALIGN = 'left') =>
  `min-w-0 px-8 ${ALIGN[align]}`;

const CheckMark = ({ checked }: { checked: boolean }) => (
  <Icon
    name={checked ? 'squareCheck' : 'square'}
    size={20}
    className={checked ? 'text-brand' : 'text-neutral-quaternary'}
  />
);

const CHECK_BUTTON =
  'interaction flex h-44 w-48 flex-none items-center justify-center rounded-8 focus-visible:shadow-ring mobile:w-44';

/** shared TableForm 과 같은 모양에 다중 선택·정렬·커스텀 셀을 더한 표 */
const RegistrationTable = <T extends { id: RowId }>({
  columns,
  rows,
  emptyText,
  footerText,
  footerCount,
  footerActions,
  maxHeight = '500px',
  minWidth = '800px',
  selectedIds,
  onToggleRow,
  onToggleAll,
  onRowClick,
  sort,
  onSort,
  bare = false,
  toolbar,
  mobileRender,
  children,
}: RegistrationTableProps<T>) => {
  const isSelectable = Boolean(selectedIds && onToggleRow);
  const isAllSelected =
    rows.length > 0 && rows.every(({ id }) => selectedIds?.has(id));

  const renderRowCheck = (row: T, index: number) => {
    const isSelected = selectedIds?.has(row.id) ?? false;
    return (
      <button
        type="button"
        // id 는 UUID 라 읽어 주면 알아들을 수 없다. 화면의 순서로 부른다
        aria-label={`${index + 1}번째 행 선택`}
        aria-pressed={isSelected}
        className={`-my-12 ${CHECK_BUTTON}`}
        onClick={(e) => {
          e.stopPropagation();
          onToggleRow!(row.id);
        }}
      >
        <CheckMark checked={isSelected} />
      </button>
    );
  };

  const rowClass = (row: T) =>
    `${selectedIds?.has(row.id) ? 'bg-brand-subtle' : ''} ${
      onRowClick ? 'interaction-light cursor-pointer' : ''
    }`;

  const content = (
    <>
      {toolbar && (
        <div className="border-b-1 border-solid border-neutral-tertiary px-20 py-16 mobile:px-16">
          {toolbar}
        </div>
      )}

      <div className={`overflow-x-auto ${mobileRender ? 'mobile:hidden' : ''}`}>
        <div style={{ minWidth }}>
          <div className="flex min-h-44 items-center bg-neutral-tertiary px-12 py-10">
            {isSelectable && (
              <button
                type="button"
                aria-label="전체 선택"
                aria-pressed={isAllSelected}
                className={`-my-10 ${CHECK_BUTTON}`}
                onClick={onToggleAll}
              >
                <CheckMark checked={isAllSelected} />
              </button>
            )}
            {columns.map((column) => {
              const isSorted = sort?.key === column.sortKey;
              return (
                <div
                  key={column.key}
                  className={cellClass(column.align)}
                  style={{ flex: column.flex ?? 1 }}
                >
                  {column.sortKey && onSort ? (
                    <button
                      type="button"
                      onClick={() => onSort(column.sortKey!)}
                      className={`interaction inline-flex items-center gap-4 rounded-4 text-label2 font-bold focus-visible:shadow-ring ${isSorted ? 'text-brand' : 'text-neutral-tertiary'}`}
                    >
                      {column.label}
                      {isSorted ? (
                        <Icon
                          name={
                            sort?.direction === 'asc' ? 'caretUp' : 'caretDown'
                          }
                          size={14}
                          label={
                            sort?.direction === 'asc' ? '오름차순' : '내림차순'
                          }
                        />
                      ) : (
                        <Icon
                          name="caretDown"
                          size={14}
                          className="text-neutral-quaternary"
                        />
                      )}
                    </button>
                  ) : (
                    <p className="text-label2 font-bold text-neutral-tertiary">
                      {column.label}
                    </p>
                  )}
                </div>
              );
            })}
          </div>

          <div
            className="divide-y-1 divide-solid divide-neutral-tertiary overflow-y-auto"
            style={{ maxHeight }}
          >
            {rows.map((row, index) => (
              <div
                key={row.id}
                onClick={onRowClick ? () => onRowClick(row) : undefined}
                className={`flex w-full items-center px-12 py-12 text-label1 font-regular text-neutral-secondary ${rowClass(row)}`}
              >
                {isSelectable && renderRowCheck(row, index)}
                {columns.map((column) => (
                  <div
                    key={column.key}
                    className={cellClass(column.align)}
                    style={{ flex: column.flex ?? 1 }}
                  >
                    {column.render(row)}
                  </div>
                ))}
              </div>
            ))}
          </div>
        </div>
      </div>

      {mobileRender && rows.length > 0 && (
        <div className="hidden mobile:block">
          {/* 머리 행이 숨으므로 전체 선택은 여기에 따로 둔다 */}
          {isSelectable && onToggleAll && (
            <button
              type="button"
              aria-pressed={isAllSelected}
              onClick={onToggleAll}
              className="interaction flex h-44 w-full items-center gap-12 bg-neutral-tertiary px-16 text-label2 font-bold text-neutral-tertiary focus-visible:shadow-ring"
            >
              <span className="flex w-44 justify-center">
                <CheckMark checked={isAllSelected} />
              </span>
              전체 선택
            </button>
          )}
          <ul className="divide-y-1 divide-solid divide-neutral-tertiary">
            {rows.map((row, index) => (
              <li
                key={row.id}
                onClick={onRowClick ? () => onRowClick(row) : undefined}
                className={`flex items-center gap-8 px-16 py-14 text-label1 font-regular text-neutral-secondary ${rowClass(row)}`}
              >
                {isSelectable && renderRowCheck(row, index)}
                <div className="min-w-0 flex-1">{mobileRender(row)}</div>
                {onRowClick && (
                  // 키보드로도 열 수 있게 버튼으로 둔다. 누르면 이벤트가 li 의 onClick 으로 올라간다
                  <button
                    type="button"
                    aria-label={`${index + 1}번째 행 열기`}
                    className="interaction -my-12 -mr-12 flex h-44 w-44 shrink-0 items-center justify-center rounded-8 text-neutral-quaternary focus-visible:shadow-ring"
                  >
                    <Icon name="chevronRightSmall" size={20} />
                  </button>
                )}
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* 가로 스크롤 밖에 두어 좁은 화면에서도 가운데에 보인다 */}
      {rows.length === 0 && (
        <EmptyState
          icon="inbox"
          title={emptyText}
          // 모바일에서 머리 행이 숨으면 위쪽 선(도구 막대·카드)과 겹친다
          className={`border-t-1 border-solid border-neutral-tertiary !py-40 ${mobileRender ? 'mobile:border-t-0' : ''}`}
        />
      )}

      {children && (
        <div className="border-t-1 border-solid border-neutral-tertiary px-20 py-12 empty:hidden">
          {children}
        </div>
      )}

      <div className="flex items-center justify-between gap-16 border-t-1 border-solid border-neutral-tertiary px-20 py-14 mobile:flex-col mobile:items-start">
        <p className="text-label1 font-medium text-neutral-tertiary">
          {footerText}{' '}
          <b className="font-bold text-brand">{footerCount.toLocaleString()}</b>
        </p>
        {footerActions && (
          <div className="flex flex-wrap items-center gap-12">
            {footerActions}
          </div>
        )}
      </div>
    </>
  );

  return bare ? (
    <div className="min-w-0">{content}</div>
  ) : (
    <Card padding="none" className="min-w-0 overflow-hidden">
      {content}
    </Card>
  );
};

export default RegistrationTable;
