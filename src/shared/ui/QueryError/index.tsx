import Button from '../Button';
import EmptyState from '../EmptyState';

interface QueryErrorProps {
  message: string;
  onRetry: () => void;
}

/** 화면에 필요한 조회가 실패했을 때 빈 화면 대신 보여 주고 다시 시도하게 한다 */
const QueryError = ({ message, onRetry }: QueryErrorProps) => (
  <div role="alert" className="flex w-full flex-1 items-center justify-center">
    <EmptyState
      icon="circleExclamation"
      title={message}
      description="잠시 후 다시 시도해 주세요."
      action={
        <Button
          appearance="outlined"
          color="assistive"
          size="medium"
          fullWidth={false}
          leadingIcon="refresh"
          onClick={onRetry}
        >
          다시 시도
        </Button>
      }
    />
  </div>
);

export default QueryError;
