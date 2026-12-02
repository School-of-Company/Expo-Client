'use client';

import { forwardRef, type InputHTMLAttributes, type ReactNode } from 'react';
import Icon from '../Icon';

interface ControlProps extends Omit<
  InputHTMLAttributes<HTMLInputElement>,
  'type' | 'size'
> {
  /** 옆에 붙는 글. 없으면 aria-label 로 이름을 준다 */
  label?: ReactNode;
  /** 라벨 아래 보조 글 */
  description?: ReactNode;
  /** medium 20 상자 · Body 2 / small 16 상자 · Label 1 */
  size?: 'medium' | 'small';
}

/**
 * 브라우저 기본 input 을 그대로 써서 폼 · 키보드 · 스크린리더 동작은 바뀌지 않는다.
 * 모양만 Figma Control 로 그린다: 테두리 상자, 선택하면 브랜드 면 + 흰 체크(라디오는 흰 점).
 */
const Control = forwardRef<
  HTMLInputElement,
  ControlProps & { kind: 'checkbox' | 'radio' }
>(
  (
    { kind, label, description, size = 'medium', className = '', ...props },
    ref,
  ) => {
    const box = size === 'medium' ? 'h-20 w-20' : 'h-16 w-16';
    const control = (
      <span className={`interaction-halo inline-flex shrink-0 ${box}`}>
        <input
          ref={ref}
          type={kind}
          className={`peer h-full w-full cursor-pointer appearance-none border-2 border-solid border-neutral-primary bg-neutral-primary transition-colors duration-150 checked:border-brand checked:bg-brand focus-visible:shadow-ring disabled:cursor-not-allowed disabled:border-neutral-tertiary disabled:bg-disable ${
            kind === 'checkbox' ? 'rounded-4' : 'rounded-full'
          }`}
          {...props}
        />
        {kind === 'checkbox' ? (
          <Icon
            name="checkThick"
            size={size === 'medium' ? 16 : 14}
            className="pointer-events-none absolute left-1/2 top-1/2 hidden -translate-x-1/2 -translate-y-1/2 text-static-white peer-checked:block"
          />
        ) : (
          <span className="pointer-events-none absolute left-1/2 top-1/2 hidden h-8 w-8 -translate-x-1/2 -translate-y-1/2 rounded-full bg-static-white peer-checked:block" />
        )}
      </span>
    );

    if (!label) {
      return className ? <span className={className}>{control}</span> : control;
    }

    return (
      <label
        className={`group inline-flex min-h-44 cursor-pointer items-start gap-8 py-10 has-[:disabled]:cursor-not-allowed ${className}`}
      >
        <span className="flex h-24 items-center">{control}</span>
        <span className="flex flex-col gap-2">
          <span
            className={`font-regular text-neutral-primary group-has-[:disabled]:text-disable ${
              size === 'medium' ? 'text-body2' : 'text-label1'
            }`}
          >
            {label}
          </span>
          {description && (
            <span className="text-caption1 font-regular text-neutral-tertiary">
              {description}
            </span>
          )}
        </span>
      </label>
    );
  },
);

Control.displayName = 'Control';

/** Figma Checkbox */
export const Checkbox = forwardRef<HTMLInputElement, ControlProps>(
  (props, ref) => <Control ref={ref} kind="checkbox" {...props} />,
);
Checkbox.displayName = 'Checkbox';

/** Figma Radio */
export const Radio = forwardRef<HTMLInputElement, ControlProps>(
  (props, ref) => <Control ref={ref} kind="radio" {...props} />,
);
Radio.displayName = 'Radio';
