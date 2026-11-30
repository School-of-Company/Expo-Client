import React, { useState, useCallback } from 'react';
import { Icon } from '@/shared/ui';

interface SearchInputProps {
  /** 접근성 이름. placeholder 는 입력하면 사라져 이름을 대신하지 않는다 */
  label: string;
  value?: string;
  onChange?: (value: string) => void;
  placeholder?: string;
  className?: string;
  onClear?: () => void;
  disabled?: boolean;
}

export const SearchInput: React.FC<SearchInputProps> = ({
  label,
  value: controlledValue,
  onChange,
  placeholder = '검색어를 입력하세요',
  className = '',
  onClear,
  disabled = false,
}) => {
  const [internalValue, setInternalValue] = useState('');

  const isControlled = controlledValue !== undefined;
  const inputValue = isControlled ? controlledValue : internalValue;

  const handleChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const newValue = e.target.value;

      if (!isControlled) {
        setInternalValue(newValue);
      }

      onChange?.(newValue);
    },
    [isControlled, onChange],
  );

  const handleClear = useCallback(() => {
    if (!isControlled) {
      setInternalValue('');
    }

    onChange?.('');
    onClear?.();
  }, [isControlled, onChange, onClear]);

  return (
    <div className={`relative flex items-center ${className}`}>
      <div className="pointer-events-none absolute left-12 flex items-center">
        <Icon name="search" size={20} className="text-neutral-tertiary" />
      </div>

      <input
        type="text"
        aria-label={label}
        value={inputValue}
        onChange={handleChange}
        placeholder={placeholder}
        disabled={disabled}
        className="h-40 w-full rounded-12 border-1 border-solid border-neutral-secondary bg-neutral-primary pl-40 pr-40 text-label1 font-regular text-neutral-primary transition-[border-color,box-shadow] duration-150 placeholder:text-neutral-quaternary hover:border-neutral-primary focus:border-brand-strong focus:shadow-ring focus:outline-none disabled:cursor-not-allowed disabled:bg-disable disabled:text-disable"
      />

      {inputValue && !disabled && (
        <button
          type="button"
          onClick={handleClear}
          className="absolute right-0 flex h-40 w-40 items-center justify-center"
          aria-label="검색어 지우기"
        >
          <Icon
            name="circleCloseFill"
            size={20}
            className="text-neutral-quaternary"
          />
        </button>
      )}
    </div>
  );
};
