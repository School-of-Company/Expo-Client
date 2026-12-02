import { Icon, TextButton } from '@/shared/ui';

interface SectionErrorProps {
  message: string;
  onRetry: () => void;
}

/** 한 영역의 조회만 실패했을 때 그 자리에만 표시한다. 다른 영역은 그대로 보인다 */
const SectionError = ({ message, onRetry }: SectionErrorProps) => (
  <div
    role="alert"
    className="flex items-center justify-between gap-16 rounded-12 border-1 border-solid border-neutral-tertiary bg-neutral-primary px-16 py-12 mobile:flex-col mobile:items-start mobile:gap-8"
  >
    <div className="flex items-start gap-8">
      <Icon
        name="circleExclamation"
        size={20}
        className="shrink-0 text-negative"
      />
      <p className="text-label1 font-regular text-neutral-secondary">
        {message}
      </p>
    </div>
    <TextButton size="small" leadingIcon="refresh" onClick={onRetry}>
      다시 시도
    </TextButton>
  </div>
);

export default SectionError;
