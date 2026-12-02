import { ko } from 'date-fns/locale';
import React, { forwardRef } from 'react';
import ReactDatePicker from 'react-datepicker';
import 'react-datepicker/dist/react-datepicker.css';
import '../../styles/datepicker-custom.css';
import Icon from '../Icon';
import IconButton from '../IconButton';

interface SelectDateInputProps {
  value: Date | null | undefined;
  onChange: (date: Date | null) => void;
  placeholder?: string;
  inputClassName?: string;
  emptyCenter?: boolean;
  /** 스크롤 컨테이너 안에서 달력이 잘리지 않도록 body 로 띄울 때 사용 */
  portalId?: string;
  disabled?: boolean;
  /** 한 FormField 안에 칸이 둘 이상일 때 칸마다 붙이는 이름 (예: 시작일) */
  ariaLabel?: string;
}

interface CustomInputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  value?: string;
  onClick?: () => void;
  className?: string;
  emptyCenter?: boolean;
}

const CustomInput = forwardRef<HTMLInputElement, CustomInputProps>(
  (
    {
      value,
      onClick,
      placeholder,
      className,
      emptyCenter = false,
      disabled,
      // 달력이 넘겨 주는 키보드 · 포커스 처리기는 그대로 input 에 붙인다
      ...rest
    },
    ref,
  ) => {
    const isEmpty = !value;
    const textAlignClass = emptyCenter && isEmpty ? 'text-center' : 'text-left';

    return (
      <span className="relative flex w-full">
        <input
          {...rest}
          ref={ref}
          value={value}
          onClick={onClick}
          placeholder={placeholder}
          readOnly
          disabled={disabled}
          className={`peer flex h-48 w-full cursor-pointer rounded-14 border-1 border-solid border-neutral-secondary bg-neutral-primary pl-14 pr-40 text-body2 font-regular text-neutral-primary outline-none transition-[border-color,box-shadow] duration-150 placeholder:text-neutral-quaternary hover:border-neutral-primary focus:border-brand-strong focus:shadow-ring disabled:cursor-not-allowed disabled:bg-disable disabled:text-disable ${textAlignClass} ${className}`}
        />
        <Icon
          name="calendar"
          size={20}
          className="pointer-events-none absolute right-14 top-1/2 -translate-y-1/2 text-neutral-tertiary peer-focus:text-brand peer-disabled:text-disable"
        />
      </span>
    );
  },
);

CustomInput.displayName = 'CustomDateInput';

const SelectDateInput = ({
  value,
  onChange,
  placeholder = '날짜를 선택해주세요',
  inputClassName = '',
  emptyCenter = false,
  portalId,
  disabled,
  ariaLabel,
}: SelectDateInputProps) => {
  return (
    <div className="relative w-full">
      <ReactDatePicker
        selected={value ? new Date(value) : null}
        onChange={onChange}
        dateFormat="yyyy-MM-dd"
        placeholderText={placeholder}
        customInput={
          <CustomInput
            placeholder={placeholder}
            className={inputClassName}
            emptyCenter={emptyCenter}
            aria-label={ariaLabel}
          />
        }
        wrapperClassName="w-full"
        locale={ko}
        portalId={portalId}
        disabled={disabled}
        showPopperArrow={false}
        popperPlacement="bottom-start"
        renderCustomHeader={(header) => <CalendarHeader {...header} />}
      />
    </div>
  );
};

interface CalendarHeaderProps {
  monthDate: Date;
  decreaseMonth: () => void;
  increaseMonth: () => void;
  prevMonthButtonDisabled: boolean;
  nextMonthButtonDisabled: boolean;
}

/** 달력 머리: '2026년 11월' + 이전 · 다음 달 버튼 */
const CalendarHeader = ({
  monthDate,
  decreaseMonth,
  increaseMonth,
  prevMonthButtonDisabled,
  nextMonthButtonDisabled,
}: CalendarHeaderProps) => (
  <div className="flex items-center justify-between gap-8 pl-8">
    <p
      aria-live="polite"
      className="text-headline1 font-bold text-neutral-primary"
    >
      {monthDate.getFullYear()}년 {monthDate.getMonth() + 1}월
    </p>
    <div className="flex items-center gap-2">
      <IconButton
        icon="chevronLeft"
        label="이전 달"
        size="medium"
        tone="subtle"
        onClick={decreaseMonth}
        disabled={prevMonthButtonDisabled}
      />
      <IconButton
        icon="chevronRight"
        label="다음 달"
        size="medium"
        tone="subtle"
        onClick={increaseMonth}
        disabled={nextMonthButtonDisabled}
      />
    </div>
  </div>
);

export default SelectDateInput;
