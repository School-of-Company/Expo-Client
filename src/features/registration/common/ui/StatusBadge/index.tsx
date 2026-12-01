import { Badge } from '@/shared/ui';

export type StatusBadgeTone = 'main' | 'gray' | 'error' | 'outline';

const TONE = {
  main: { tone: 'brand', variant: 'solid' },
  gray: { tone: 'neutral', variant: 'solid' },
  error: { tone: 'negative', variant: 'solid' },
  outline: { tone: 'neutral', variant: 'outlined' },
} as const;

/** 상태·구분을 표 안에서 짧게 보여 주는 배지 */
const StatusBadge = ({
  tone = 'gray',
  children,
}: {
  tone?: StatusBadgeTone;
  children: React.ReactNode;
}) => (
  <Badge size="small" {...TONE[tone]}>
    {children}
  </Badge>
);

export default StatusBadge;
