import type { HTMLAttributes, ReactNode } from 'react';

interface CardProps extends HTMLAttributes<HTMLElement> {
  as?: 'div' | 'section' | 'article' | 'li';
  /** none: 안쪽 여백 없음 (목록 · 표를 꽉 채울 때) */
  padding?: 'none' | 'medium' | 'large';
  children: ReactNode;
}

const PADDING = {
  none: '',
  medium: 'p-20 mobile:p-16',
  large: 'p-24 mobile:p-20',
};

/** 흰 면 + 옅은 테두리. 화면 안 정보 묶음의 기본 그릇 */
const Card = ({
  as: Tag = 'section',
  padding = 'large',
  className = '',
  children,
  ...props
}: CardProps) => (
  <Tag
    className={`rounded-16 border-1 border-solid border-neutral-tertiary bg-neutral-primary ${PADDING[padding]} ${className}`}
    {...props}
  >
    {children}
  </Tag>
);

export default Card;
