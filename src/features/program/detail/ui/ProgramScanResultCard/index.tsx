import { Icon } from '@/shared/ui';
import { ProgramScanResult } from '../../model/programScanResult';

const BORDER = {
  success: 'border-brand',
  error: 'border-negative',
  neutral: 'border-neutral-primary',
} as const;

const TITLE_COLOR = {
  success: 'text-brand',
  error: 'text-negative',
  neutral: 'text-neutral-tertiary',
} as const;

const ICON = {
  success: 'circleCheckFill',
  error: 'circleExclamationFill',
  neutral: 'circleInfoFill',
} as const;

/** 마지막 프로그램 스캔 결과를 크게 보여 준다. 결과가 없으면 대기 상태를 보여 준다 */
const ProgramScanResultCard = ({
  result,
  isProcessing,
}: {
  result: ProgramScanResult | null;
  isProcessing: boolean;
}) => {
  if (isProcessing) {
    return (
      <div
        role="status"
        className="flex h-full min-h-[200px] flex-col items-center justify-center gap-12 rounded-16 border-1 border-solid border-brand-primary bg-brand-subtle px-20 py-24"
      >
        <span className="h-28 w-28 animate-spin rounded-full border-2 border-solid border-brand border-t-transparent" />
        <p className="text-title3 font-bold text-brand">처리 중...</p>
      </div>
    );
  }

  if (!result) {
    return (
      <div
        role="status"
        className="flex h-full min-h-[200px] flex-col items-center justify-center gap-16 rounded-16 border-1 border-dashed border-neutral-secondary bg-neutral-primary px-20 py-24"
      >
        <span className="flex h-56 w-56 items-center justify-center rounded-full bg-neutral-secondary text-neutral-quaternary">
          <Icon name="apps" size={28} />
        </span>
        <p className="text-heading2 font-bold text-neutral-quaternary">
          스캔 대기
        </p>
      </div>
    );
  }

  return (
    <div
      role="status"
      aria-live="polite"
      className={`flex h-full min-h-[200px] flex-col items-center justify-center gap-10 rounded-16 border-2 border-solid bg-neutral-primary px-20 py-24 text-center ${BORDER[result.status]}`}
    >
      <Icon
        name={ICON[result.status]}
        size={40}
        className={TITLE_COLOR[result.status]}
      />
      <p className={`text-title2 font-medium ${TITLE_COLOR[result.status]}`}>
        {result.title}
      </p>
      {result.detail && (
        <p className="break-keep text-headline1 font-regular text-neutral-secondary">
          {result.detail}
        </p>
      )}
      <p className="text-label1 font-regular text-neutral-tertiary">
        {result.at}
      </p>
    </div>
  );
};

export default ProgramScanResultCard;
