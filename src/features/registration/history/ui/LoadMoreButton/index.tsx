import { Button } from '@/shared/ui';

interface LoadMoreButtonProps {
  isLoading: boolean;
  onClick: () => void;
}

/** 이력 표 아래에서 다음 페이지를 이어 붙인다 */
const LoadMoreButton = ({ isLoading, onClick }: LoadMoreButtonProps) => (
  <div className="flex justify-center">
    <Button
      appearance="outlined"
      color="assistive"
      size="small"
      fullWidth={false}
      trailingIcon={isLoading ? undefined : 'chevronDown'}
      onClick={onClick}
      disabled={isLoading}
    >
      {isLoading ? '불러오는 중…' : '더 보기'}
    </Button>
  </div>
);

export default LoadMoreButton;
