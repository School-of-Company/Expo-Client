import { Icon } from '@/shared/ui';

const FilterTab = () => {
  return (
    <div className="flex justify-between">
      <div className="flex items-center gap-6">
        <p className="text-title3 font-bold text-neutral-primary">
          사전 행사참가자
        </p>
        <Icon name="chevronDown" className="text-neutral-primary" />
      </div>
      <button
        type="button"
        className="interaction-strong whitespace-nowrap rounded-12 bg-brand px-14 py-6 focus-visible:shadow-ring"
      >
        <span className="flex items-center gap-10 text-caption1 font-regular text-static-white">
          <Icon name="filter" className="text-static-white" />
          필터
        </span>
      </button>
    </div>
  );
};

export default FilterTab;
