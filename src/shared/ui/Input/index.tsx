'use client';
import { cva } from 'class-variance-authority';
import {
  DetailedHTMLProps,
  InputHTMLAttributes,
  ReactNode,
  createContext,
  forwardRef,
  useContext,
} from 'react';

/** 입력 위에 따로 그린 제목의 id. 제목과 입력이 떨어져 있어도 입력의 접근성 이름으로 쓴다 */
export const InputLabelContext = createContext<string | undefined>(undefined);

interface Props extends Omit<
  DetailedHTMLProps<InputHTMLAttributes<HTMLInputElement>, HTMLInputElement>,
  'size'
> {
  /** 오른쪽 아이콘 버튼 (비밀번호 보기 등) */
  icon?: ReactNode;
  onIconClick?: () => void;
  /** 아이콘 버튼의 접근성 이름 */
  iconLabel?: string;
  /** 왼쪽에 붙는 장식 (아이콘 등) */
  leading?: ReactNode;
  /** 오른쪽에 붙는 장식 (단위 · 글자 수 등) */
  trailing?: ReactNode;
  /** default = Large(48), medium = Medium(40), small = 짧은 숫자 입력 */
  size?: 'default' | 'medium' | 'small';
  error?: boolean;
}

/** Figma Text Field: Large 48·r14·Body 2 / Medium 40·r12·Label 1 */
const fieldStyles = cva(
  'flex w-full cursor-text items-center gap-8 border-1 border-solid bg-neutral-primary transition-[border-color,box-shadow] duration-150 has-[:disabled]:cursor-not-allowed has-[:disabled]:bg-disable',
  {
    variants: {
      size: {
        default: 'h-48 rounded-14 px-14 text-body2',
        medium: 'h-40 rounded-12 px-12 text-label1',
        small: 'h-40 max-w-[164px] rounded-12 px-12 text-label1',
      },
      error: {
        true: 'border-negative has-[:focus]:border-negative-strong has-[:focus]:shadow-ring-negative',
        false:
          'border-neutral-secondary hover:border-neutral-primary has-[:focus]:border-brand-strong has-[:focus]:shadow-ring',
      },
    },
    defaultVariants: { size: 'default', error: false },
  },
);

const Input = forwardRef<HTMLInputElement, Props>(
  (
    {
      icon,
      onIconClick,
      iconLabel = '비밀번호 표시 전환',
      leading,
      trailing,
      size,
      error,
      className = '',
      ...props
    },
    ref,
  ) => {
    const contextLabelId = useContext(InputLabelContext);
    // 직접 받은 이름이 있으면 그것을 쓴다
    const labelledBy =
      props['aria-labelledby'] ??
      (props['aria-label'] ? undefined : contextLabelId);

    return (
      <label className={`${fieldStyles({ size, error })} ${className}`}>
        {leading && (
          <span className="flex shrink-0 text-neutral-tertiary">{leading}</span>
        )}
        <input
          {...props}
          ref={ref}
          aria-labelledby={labelledBy}
          aria-invalid={error || props['aria-invalid']}
          className={`min-w-0 flex-1 bg-transparent font-regular text-neutral-primary outline-none placeholder:text-neutral-quaternary disabled:cursor-not-allowed disabled:text-disable [&:-webkit-autofill]:shadow-autofill ${
            size === 'small' ? 'text-center' : ''
          }`}
        />
        {trailing && (
          <span className="flex shrink-0 text-label1 font-regular text-neutral-tertiary">
            {trailing}
          </span>
        )}
        {icon && (
          // 키보드로도 누를 수 있게 버튼으로 둔다. 보이는 아이콘은 그대로 두고 누르는 영역만 넓힌다
          <button
            type="button"
            className="-mr-8 flex h-40 w-40 shrink-0 items-center justify-center rounded-full text-neutral-tertiary hover:bg-neutral-tertiary"
            onClick={onIconClick}
            aria-label={iconLabel}
          >
            {icon}
          </button>
        )}
      </label>
    );
  },
);

Input.displayName = 'Input';

export default Input;
