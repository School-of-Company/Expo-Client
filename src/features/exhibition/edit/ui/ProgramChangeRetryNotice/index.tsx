'use client';

import { Button, Icon } from '@/shared/ui';
import { useRetryProgramChangesMutation } from '../../model/useRetryProgramChangesMutation';

// pendingRevision이 남은 프로그램이 있으면 수정이 409로 막히므로 재시도를 먼저 안내한다
const ProgramChangeRetryNotice = ({
  id,
  onRetried,
}: {
  id: string;
  onRetried: () => void;
}) => {
  const { mutate, isPending } = useRetryProgramChangesMutation(id, onRetried);

  return (
    <div
      role="note"
      className="flex items-center gap-12 rounded-16 bg-neutral-secondary px-20 py-16 mobile:flex-col mobile:items-stretch"
    >
      <div className="flex min-w-0 flex-1 items-start gap-10">
        <Icon
          name="circleExclamation"
          size={20}
          className="mt-2 shrink-0 text-cautionary"
        />
        <p className="break-keep text-label1 font-regular text-neutral-secondary">
          이전 프로그램 변경이 끝나지 않았습니다. 재시도해 마무리한 뒤
          수정해주세요. 재시도하면 작성 중인 내용은 최신 내용으로 바뀝니다.
        </p>
      </div>
      <Button
        appearance="outlined"
        color="assistive"
        size="medium"
        fullWidth={false}
        leadingIcon="refresh"
        loading={isPending}
        onClick={() => mutate()}
      >
        변경 재시도
      </Button>
    </div>
  );
};

export default ProgramChangeRetryNotice;
