interface SegmentTabsProps<T extends string> {
  ariaLabel: string;
  value: T;
  options: { value: T; label: string }[];
  onChange: (value: T) => void;
}

/** 한 화면 안에서 보기를 바꾸는 탭(날짜·구분 등). 회색 트랙 위 세그먼트이고 넘치면 가로로 스크롤한다 */
const SegmentTabs = <T extends string>({
  ariaLabel,
  value,
  options,
  onChange,
}: SegmentTabsProps<T>) => (
  <div className="max-w-full overflow-x-auto">
    <div
      role="tablist"
      aria-label={ariaLabel}
      className="inline-flex gap-4 rounded-12 bg-neutral-secondary p-4"
    >
      {options.map((option) => {
        const isSelected = option.value === value;
        return (
          <button
            key={option.value}
            type="button"
            role="tab"
            aria-selected={isSelected}
            onClick={() => onChange(option.value)}
            className={`interaction-light h-36 shrink-0 whitespace-nowrap rounded-10 px-14 text-label1 font-bold focus-visible:shadow-ring mobile:px-10 ${
              isSelected
                ? 'bg-neutral-primary text-neutral-primary shadow-xsmall'
                : 'text-neutral-tertiary hover:text-neutral-primary'
            }`}
          >
            {option.label}
          </button>
        );
      })}
    </div>
  </div>
);

export default SegmentTabs;
