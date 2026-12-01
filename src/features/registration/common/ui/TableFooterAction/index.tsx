import { ReactNode } from 'react';

interface TableFooterActionProps {
  text: string;
  icon: ReactNode;
  onClick: () => void;
  disabled?: boolean;
}

/** shared TableFooter 의 승인/삭제 버튼과 같은 모양의 액션 */
const TableFooterAction = ({
  text,
  icon,
  onClick,
  disabled,
}: TableFooterActionProps) => (
  <button
    type="button"
    onClick={onClick}
    disabled={disabled}
    className="interaction inline-flex h-32 items-center gap-6 rounded-10 px-8 text-label1 font-bold text-neutral-tertiary focus-visible:shadow-ring disabled:cursor-not-allowed disabled:text-disable"
  >
    {text}
    {icon}
  </button>
);

export default TableFooterAction;
