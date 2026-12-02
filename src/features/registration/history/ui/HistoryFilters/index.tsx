'use client';

import { TextButton } from '@/shared/ui';
import { DateTimeInput, RegistrationSelect } from '../../../common';
import { AdminChangeType } from '../../api/adminChangeHistoryApi';
import {
  CHANGE_TYPE_LABEL,
  HistoryFilter,
} from '../../model/adminChangeHistory';

interface HistoryFiltersProps {
  filter: HistoryFilter;
  onChange: (filter: HistoryFilter) => void;
  onReset: () => void;
}

const HistoryFilters = ({ filter, onChange, onReset }: HistoryFiltersProps) => {
  const update = (patch: Partial<HistoryFilter>) =>
    onChange({ ...filter, ...patch });

  return (
    <div className="grid grid-cols-[minmax(0,1fr)_minmax(0,2fr)_minmax(0,2fr)_auto] items-end gap-12 tablet:grid-cols-2 mobile:grid-cols-1">
      <RegistrationSelect
        size="medium"
        ariaLabel="변경 유형"
        value={filter.type}
        onChange={(type) => update({ type: type as AdminChangeType | '' })}
        options={[
          { value: '', label: '전체 유형' },
          ...Object.entries(CHANGE_TYPE_LABEL).map(([value, label]) => ({
            value,
            label,
          })),
        ]}
      />
      <div className="space-y-6">
        <p className="text-label2 font-medium text-neutral-tertiary">
          시작 (포함)
        </p>
        <DateTimeInput
          size="medium"
          value={filter.from}
          onChange={(from) => update({ from })}
        />
      </div>
      <div className="space-y-6">
        <p className="text-label2 font-medium text-neutral-tertiary">
          종료 (미포함)
        </p>
        <DateTimeInput
          size="medium"
          value={filter.to}
          onChange={(to) => update({ to })}
        />
      </div>
      <TextButton
        size="small"
        color="assistive"
        leadingIcon="reset"
        className="justify-self-start"
        onClick={onReset}
      >
        초기화
      </TextButton>
    </div>
  );
};

export default HistoryFilters;
