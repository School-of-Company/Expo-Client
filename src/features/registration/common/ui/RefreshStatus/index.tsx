import { useRealtimeSummary } from '@/shared/libs/realtime/AdminRealtimeProvider';
import { TextButton } from '@/shared/ui';
import RealtimeIntervalLabel from './RealtimeIntervalLabel';

interface RefreshStatusProps {
  /** 마지막으로 성공한 조회 시각(ms). 아직 성공한 적이 없으면 0 */
  updatedAt: number;
  isFetching: boolean;
  onRefresh: () => void;
  /** 자동 갱신 주기(ms) */
  intervalMs: number;
  /** 마지막 갱신에서 실패한 영역이 있으면 이전 값을 보여 주는 중임을 알린다 */
  hasError?: boolean;
}

const formatTime = (ms: number) =>
  new Date(ms).toLocaleTimeString('ko-KR', { hour12: false });

/**
 * 마지막 성공 시각과 자동 갱신 주기를 보여 주고 수동으로 다시 조회한다.
 * 실시간 화면에서는 연결돼 있거나 연결 중이면 문구를 숨기고, 끊기거나 권한이 없을 때만 보인다.
 * 옆 요소에 눌려 한 글자씩 줄바꿈되지 않게 줄이지 않고, 좁으면 항목 단위로 줄을 바꾼다
 */
const RefreshStatus = ({
  updatedAt,
  isFetching,
  onRefresh,
  intervalMs,
  hasError = false,
}: RefreshStatusProps) => {
  const realtime = useRealtimeSummary();
  const isRealtimeHealthy = realtime === 'live' || realtime === 'connecting';

  return (
    <div className="flex shrink-0 flex-wrap items-center justify-end gap-x-12 gap-y-4 whitespace-nowrap text-label2 font-regular text-neutral-quaternary">
      {!isRealtimeHealthy && (
        <p aria-live="polite">
          {updatedAt > 0 ? `마지막 갱신 ${formatTime(updatedAt)}` : '갱신 전'}
          {' · '}
          <RealtimeIntervalLabel intervalMs={intervalMs} />
        </p>
      )}
      {hasError && (
        <p role="status" className="text-negative">
          일부 영역 갱신 실패 · 이전 값 표시 중
        </p>
      )}
      <TextButton
        size="small"
        color="assistive"
        leadingIcon="refresh"
        onClick={onRefresh}
        disabled={isFetching}
      >
        {isFetching ? '갱신 중...' : '새로고침'}
      </TextButton>
    </div>
  );
};

export default RefreshStatus;
