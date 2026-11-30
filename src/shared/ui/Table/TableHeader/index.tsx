interface Props {
  categories: string[];
  /** 행 끝 이동 표시(›) 자리만큼 비워 칸을 맞춘다 */
  trailing?: boolean;
}

const TableHeader = ({ categories, trailing = false }: Props) => {
  return (
    <div className="flex h-48 items-center justify-between border-b-1 border-solid border-neutral-tertiary bg-neutral-tertiary px-8">
      {categories.map((category, index) => (
        <div key={index} className="min-w-0 flex-1 px-8">
          <p className="truncate text-left text-label2 font-bold text-neutral-tertiary">
            {category}
          </p>
        </div>
      ))}
      {trailing && <span aria-hidden className="w-28 shrink-0" />}
    </div>
  );
};

export default TableHeader;
