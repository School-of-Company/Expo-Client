import React, { useState, useRef, useEffect, useId } from 'react';
import { UseFormRegisterReturn } from 'react-hook-form';
import Icon from '../Icon';

interface TextAreaProps {
  title: string;
  placeholder: string;
  maxLength: number;
  registration: UseFormRegisterReturn;
  /** 처음 보이는 줄 수. 내용이 늘면 높이도 늘어난다 */
  row: number;
  value?: string;
  /** 제목 옆 필수 표시 */
  required?: boolean;
  /** 입력 아래 빨간 오류 글. 있으면 테두리도 빨갛게 한다 */
  error?: string;
}

export default function TextArea({
  title,
  placeholder,
  maxLength,
  registration,
  row,
  value = '',
  required = false,
  error,
}: TextAreaProps) {
  const [charCount, setCharCount] = useState(value.length);
  const textareaRef = useRef<HTMLTextAreaElement | null>(null);
  const titleId = useId();
  const errorId = useId();

  // 내용에 맞춰 높이를 늘린다. 숨겨진 단계 안에서는 scrollHeight 가 0 이라 고정하면 0px 로 눌리므로 rows 높이에 맡긴다
  const fitHeight = () => {
    const textarea = textareaRef.current;
    if (!textarea) return;
    textarea.style.height = 'auto';
    if (textarea.scrollHeight > 0)
      textarea.style.height = `${textarea.scrollHeight}px`;
  };

  useEffect(() => {
    setCharCount(value.length);
    fitHeight();
  }, [value]);

  const handleChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    setCharCount(e.target.value.length);
    fitHeight();
    registration.onChange(e);
  };

  return (
    <div className="flex flex-col gap-8">
      <p id={titleId} className="text-label1 font-bold text-neutral-secondary">
        {title}
        {required && (
          <span className="ml-2 text-negative" aria-hidden>
            *
          </span>
        )}
      </p>
      <div className="relative flex flex-col gap-4">
        <textarea
          ref={(e) => {
            registration.ref(e);
            textareaRef.current = e;
          }}
          aria-labelledby={titleId}
          aria-required={required || undefined}
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? errorId : undefined}
          placeholder={placeholder}
          className={`w-full resize-none overflow-hidden rounded-14 border-1 border-solid bg-neutral-primary px-14 py-12 text-body2-reading font-regular text-neutral-primary caret-brand transition-[border-color,box-shadow] duration-150 placeholder:text-neutral-quaternary ${
            error
              ? 'border-negative focus:border-negative-strong focus:shadow-ring-negative'
              : 'border-neutral-secondary hover:border-neutral-primary focus:border-brand-strong focus:shadow-ring'
          }`}
          onBlur={registration.onBlur}
          name={registration.name}
          rows={row}
          maxLength={maxLength}
          value={value}
          onChange={handleChange}
        />
        <div className="flex items-start justify-between gap-12">
          {error ? (
            <p
              id={errorId}
              role="alert"
              className="flex items-start gap-4 text-label2 font-regular text-negative"
            >
              <Icon name="circleExclamationFill" size={16} className="mt-2" />
              {error}
            </p>
          ) : (
            <span />
          )}
          <span className="shrink-0 text-caption1 font-regular text-neutral-tertiary">
            {charCount}/{maxLength}
          </span>
        </div>
      </div>
    </div>
  );
}
