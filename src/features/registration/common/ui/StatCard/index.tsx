import { ReactNode } from 'react';
import { Card } from '@/shared/ui';

interface StatCardProps {
  label: string;
  value: ReactNode;
  unit?: string;
  sub?: ReactNode;
  /** 오른쪽 위에 붙는 표시(예시 데이터 배지 등) */
  badge?: ReactNode;
  /** 호출부 호환용. 모든 숫자는 같은 색이다 */
  emphasis?: boolean;
}

/** 대시보드 상단 숫자 카드. 여러 개를 grid 로 나란히 둔다 */
const StatCard = ({ label, value, unit, sub, badge }: StatCardProps) => (
  <Card as="div" padding="medium" className="flex min-w-0 flex-col gap-8">
    <div className="flex items-start justify-between gap-8">
      <p className="text-label1 font-medium text-neutral-tertiary">{label}</p>
      {badge}
    </div>
    <p className="flex items-baseline gap-4">
      <span className="text-title2 font-bold text-neutral-primary mobile:text-title3 mobile:font-bold">
        {value}
      </span>
      {unit && (
        <span className="text-label1 font-medium text-neutral-tertiary">
          {unit}
        </span>
      )}
    </p>
    {sub && (
      <p className="text-caption1 font-regular text-neutral-tertiary">{sub}</p>
    )}
  </Card>
);

export default StatCard;
