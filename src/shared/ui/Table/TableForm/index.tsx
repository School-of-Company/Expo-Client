'use client';

import { useState } from 'react';
import { TableFooter, TableHeader, TableItem } from '@/shared/ui/Table';
import EmptyState from '../../EmptyState';
import NavigationBar from '../../NavigationBar';

interface Props<
  T extends { id: string | number },
  K extends string | number = T['id'],
> {
  data: T[];
  // 선택·행 구분에 쓰는 키. id가 행마다 유일하지 않을 때만 넘긴다
  getRowKey?: (item: T) => K;
  footerType: 'default' | 'file' | 'print' | 'check' | 'delete' | 'route';
  maxHeight?: string;
  categories: string[];
  text?: string;
  actions?: { [key: string]: (selectItem: K) => void };
  totalPage?: number;
  totalCount?: number;
  id?: string;
  selectItemBoolean?: boolean;
  /** 있으면 행을 눌러 바로 연다. 아래 줄의 이동 버튼 대신 쓴다 */
  onRowClick?: (key: K) => void;
  setSelectItem?: React.Dispatch<React.SetStateAction<K | null>>;
  selectItem?: K | null;
  isExporting?: boolean;
}

const TableForm = <
  T extends { id: string | number },
  K extends string | number = T['id'],
>({
  footerType,
  maxHeight = '500px',
  data,
  getRowKey = (item: T) => item.id as K,
  categories,
  text,
  actions,
  totalPage,
  totalCount,
  id,
  selectItemBoolean = true,
  onRowClick,
  setSelectItem,
  selectItem,
  isExporting,
}: Props<T, K>) => {
  const [selectItemState, setSelectItemState] = useState<K | null>(null);
  return (
    <div className="overflow-hidden rounded-16 border-1 border-solid border-neutral-tertiary bg-neutral-primary">
      <div className="overflow-x-auto">
        <div className="min-w-[800px]">
          <TableHeader categories={categories} trailing={!!onRowClick} />
          <div className="overflow-y-auto" style={{ maxHeight }}>
            {data.map((item) => (
              <TableItem
                state={selectItem ?? selectItemState}
                setState={setSelectItem ?? setSelectItemState}
                key={getRowKey(item)}
                rowKey={getRowKey(item)}
                data={item}
                selectItemBoolean={selectItemBoolean}
                categories={categories}
                onOpen={onRowClick}
              />
            ))}
          </div>
        </div>
      </div>
      {data.length === 0 && (
        <EmptyState title="표시할 항목이 없어요" className="py-40" />
      )}
      {id && totalPage ? (
        <div className="flex justify-center border-t-1 border-solid border-neutral-tertiary py-12">
          <NavigationBar totalPage={totalPage} />
        </div>
      ) : null}

      <TableFooter
        type={footerType}
        text={text}
        num={totalCount ?? data.length}
        actions={actions}
        selectItem={selectItem ?? selectItemState}
        setSelectItem={setSelectItem ?? setSelectItemState}
        selectItemBoolean={selectItemBoolean}
        isExporting={isExporting}
      />
    </div>
  );
};

export default TableForm;
