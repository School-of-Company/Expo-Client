import Icon from '../Icon';

interface AddItemButtonProps {
  onClick?: React.MouseEventHandler<HTMLButtonElement>;
  label?: string;
}

/** 목록 끝에 항목을 더하는 점선 버튼 */
const AddItemButton = ({ onClick, label = '추가하기' }: AddItemButtonProps) => (
  <button
    type="button"
    className="interaction-press flex h-48 w-full items-center justify-center gap-6 rounded-12 border-1 border-dashed border-neutral-primary text-label1 font-bold text-neutral-secondary transition-colors duration-150 hover:border-brand-strong hover:bg-brand-subtle hover:text-brand focus-visible:shadow-ring"
    onClick={onClick}
  >
    <Icon name="plus" size={20} />
    {label}
  </button>
);

export default AddItemButton;
