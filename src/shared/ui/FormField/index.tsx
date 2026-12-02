import { useId, type ReactNode } from 'react';
import Icon from '../Icon';
import { InputLabelContext } from '../Input';

interface FormFieldProps {
  label: ReactNode;
  required?: boolean;
  /** 라벨 아래 보조 설명 */
  description?: ReactNode;
  /** 입력 아래 도움말. error 가 있으면 대신 오류를 보인다 */
  helper?: ReactNode;
  error?: ReactNode;
  /** 라벨 오른쪽 (글자 수 · 텍스트 버튼 등) */
  trailing?: ReactNode;
  size?: 'large' | 'medium';
  className?: string;
  children: ReactNode;
}

/**
 * Figma Form Control: 라벨 · 입력 · 도움말을 묶는다.
 * 안의 Input · ToggleButton 은 InputLabelContext 로 라벨을 접근성 이름으로 쓴다.
 */
const FormField = ({
  label,
  required = false,
  description,
  helper,
  error,
  trailing,
  size = 'large',
  className = '',
  children,
}: FormFieldProps) => {
  const labelId = useId();
  const message = error || helper;

  return (
    <div className={`flex flex-col gap-8 ${className}`}>
      <div className="flex items-end justify-between gap-8">
        <div className="flex flex-col gap-2">
          <span
            id={labelId}
            className={`text-neutral-secondary ${
              size === 'large'
                ? 'text-label1 font-bold'
                : 'text-label2 font-bold'
            }`}
          >
            {label}
            {required && (
              <span className="ml-2 text-negative" aria-hidden>
                *
              </span>
            )}
          </span>
          {description && (
            <span className="text-caption1 font-regular text-neutral-tertiary">
              {description}
            </span>
          )}
        </div>
        {trailing}
      </div>
      <InputLabelContext.Provider value={labelId}>
        {children}
      </InputLabelContext.Provider>
      {message && (
        <p
          role={error ? 'alert' : undefined}
          className={`flex items-start gap-4 text-label2 font-regular ${
            error ? 'text-negative' : 'text-neutral-tertiary'
          }`}
        >
          {error && (
            <Icon name="circleExclamationFill" size={16} className="mt-2" />
          )}
          {message}
        </p>
      )}
    </div>
  );
};

export default FormField;
