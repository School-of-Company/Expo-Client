export interface CountItem {
  label: string;
  count: number;
}

/** 라벨과 건수를 한 줄씩 나열한다(입장 방식별·스캐너별) */
const CountList = ({
  items,
  emptyText,
}: {
  items: CountItem[];
  emptyText: string;
}) => (
  <ul className="divide-y border-t-1 border-solid border-neutral-tertiary">
    {items.length === 0 && (
      <li className="px-20 py-32 text-center text-label1 text-neutral-quaternary">
        {emptyText}
      </li>
    )}
    {items.map(({ label, count }) => (
      <li
        key={label}
        className="flex items-center justify-between gap-12 border-solid border-neutral-tertiary px-20 py-12 mobile:px-16"
      >
        <p className="min-w-0 text-label1 text-neutral-secondary">{label}</p>
        <p className="shrink-0 text-label1 font-bold text-neutral-primary">
          {count.toLocaleString()}건
        </p>
      </li>
    ))}
  </ul>
);

export default CountList;
