import { Icon } from '@/shared/ui';

interface Option {
  value: string;
  label: string;
}

interface RegistrationSelectProps {
  value: string;
  options: Option[];
  onChange: (value: string) => void;
  size?: 'default' | 'medium' | 'small';
  ariaLabel?: string;
}

const SIZE = {
  default: 'h-48 rounded-14 pl-14 pr-40 text-body2',
  medium: 'h-40 rounded-12 pl-12 pr-40 text-label1',
  small: 'h-34 rounded-10 pl-8 pr-24 text-label1',
};

/** shared Input 과 같은 테두리·여백을 쓰는 select */
const RegistrationSelect = ({
  value,
  options,
  onChange,
  size = 'default',
  ariaLabel,
}: RegistrationSelectProps) => (
  <div className="relative w-full">
    <select
      aria-label={ariaLabel}
      value={value}
      onChange={(e) => onChange(e.target.value)}
      onClick={(e) => e.stopPropagation()}
      className={`w-full cursor-pointer appearance-none truncate border-1 border-solid border-neutral-secondary bg-neutral-primary font-regular text-neutral-primary outline-none transition-[border-color,box-shadow] duration-150 hover:border-neutral-primary focus:border-brand-strong focus:shadow-ring ${SIZE[size]}`}
    >
      {options.map((option) => (
        <option key={option.value} value={option.value}>
          {option.label}
        </option>
      ))}
    </select>
    <Icon
      name="chevronDown"
      size={size === 'small' ? 16 : 20}
      className={`pointer-events-none absolute top-1/2 -translate-y-1/2 text-neutral-tertiary ${size === 'small' ? 'right-4' : 'right-12'}`}
    />
  </div>
);

export default RegistrationSelect;
