'use client';

import { forwardRef, useContext, type SelectHTMLAttributes } from 'react';
import Icon from '../Icon';
import { InputLabelContext } from '../Input';

interface SelectProps extends Omit<
  SelectHTMLAttributes<HTMLSelectElement>,
  'size'
> {
  /** large 48 · medium 40 (Text Field 와 같다) */
  size?: 'large' | 'medium';
  error?: boolean;
}

/** Figma Select: 브라우저 기본 select 에 Text Field 모양을 입힌다 */
const Select = forwardRef<HTMLSelectElement, SelectProps>(
  (
    { size = 'large', error = false, className = '', children, ...props },
    ref,
  ) => {
    const contextLabelId = useContext(InputLabelContext);
    const labelledBy =
      props['aria-labelledby'] ??
      (props['aria-label'] ? undefined : contextLabelId);

    return (
      <div className={`relative w-full ${className}`}>
        <select
          ref={ref}
          {...props}
          aria-labelledby={labelledBy}
          aria-invalid={error || props['aria-invalid']}
          className={`w-full cursor-pointer appearance-none border-1 border-solid bg-neutral-primary pr-40 font-regular text-neutral-primary outline-none transition-[border-color,box-shadow] duration-150 disabled:cursor-not-allowed disabled:bg-disable disabled:text-disable ${
            size === 'large'
              ? 'h-48 rounded-14 pl-14 text-body2'
              : 'h-40 rounded-12 pl-12 text-label1'
          } ${
            error
              ? 'border-negative focus:shadow-ring-negative'
              : 'border-neutral-secondary hover:border-neutral-primary focus:border-brand-strong focus:shadow-ring'
          }`}
        >
          {children}
        </select>
        <Icon
          name="chevronDownSmall"
          size={20}
          className="pointer-events-none absolute right-12 top-1/2 -translate-y-1/2 text-neutral-tertiary"
        />
      </div>
    );
  },
);

Select.displayName = 'Select';

export default Select;
