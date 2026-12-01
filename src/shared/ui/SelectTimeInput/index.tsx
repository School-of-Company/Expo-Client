import React, { forwardRef } from 'react';
import ReactDatePicker from 'react-datepicker';
import 'react-datepicker/dist/react-datepicker.css';
import '../../styles/datepicker-custom.css';

interface SelectTimeInputProps {
  value: Date | null | undefined;
  onChange: (date: Date | null) => void;
  placeholder?: string;
  /** 스크롤 컨테이너 안에서 달력이 잘리지 않도록 body 로 띄울 때 사용 */
  portalId?: string;
  disabled?: boolean;
  /** 한 FormField 안에 칸이 둘 이상일 때 칸마다 붙이는 이름 (예: 시작 시간) */
  ariaLabel?: string;
}

interface CustomInputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  value?: string;
  onClick?: () => void;
}

const CustomTimeInput = forwardRef<HTMLInputElement, CustomInputProps>(
  ({ value, onClick, placeholder, disabled, 'aria-label': ariaLabel }, ref) => {
    const isEmpty = !value;

    return (
      <input
        ref={ref}
        value={value}
        onClick={onClick}
        placeholder={placeholder}
        aria-label={ariaLabel}
        readOnly
        disabled={disabled}
        className={`flex h-40 w-full cursor-pointer rounded-12 border-1 border-solid border-neutral-secondary bg-neutral-primary px-12 text-label1 font-regular text-neutral-primary outline-none transition-[border-color,box-shadow] duration-150 placeholder:text-neutral-quaternary hover:border-neutral-primary focus:border-brand-strong focus:shadow-ring disabled:cursor-not-allowed disabled:bg-disable disabled:text-disable ${isEmpty ? 'text-center' : 'text-left'}`}
      />
    );
  },
);

CustomTimeInput.displayName = 'CustomTimeInput';

const SelectTimeInput = ({
  value,
  onChange,
  placeholder = '시간을 선택해주세요',
  portalId,
  disabled,
  ariaLabel,
}: SelectTimeInputProps) => {
  return (
    <div className="relative w-full">
      <ReactDatePicker
        selected={value ? new Date(value) : null}
        onChange={onChange}
        showTimeSelect
        showTimeSelectOnly
        timeIntervals={10}
        timeCaption="시간"
        dateFormat="HH:mm"
        placeholderText={placeholder}
        customInput={
          <CustomTimeInput placeholder={placeholder} aria-label={ariaLabel} />
        }
        wrapperClassName="w-full"
        portalId={portalId}
        disabled={disabled}
      />
    </div>
  );
};

export default SelectTimeInput;
