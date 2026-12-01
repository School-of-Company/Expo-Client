'use client';

import { useState } from 'react';
import { useModalDialog } from '@/shared/model';
import { Button, DialogPanel, TextButton, Portal } from '@/shared/ui';

const ConfirmDialog = ({
  onConfirm,
  onClose,
}: {
  onConfirm: () => void;
  onClose: () => void;
}) => {
  const dialogRef = useModalDialog({ onClose });
  return (
    <Portal>
      <div
        className="fixed inset-0 z-20 flex items-center justify-center bg-dimmer px-20"
        onClick={onClose}
      >
        <div
          ref={dialogRef}
          role="dialog"
          aria-modal="true"
          aria-label="처음부터 작성 확인"
          tabIndex={-1}
          className="flex w-full justify-center outline-none"
          onClick={(event) => event.stopPropagation()}
        >
          <DialogPanel
            title="처음부터 작성할까요?"
            description="작성하던 내용이 모두 지워집니다."
            size="medium"
            footer={
              <>
                <Button
                  appearance="outlined"
                  color="assistive"
                  size="medium"
                  onClick={onClose}
                >
                  취소
                </Button>
                <Button color="negative" size="medium" onClick={onConfirm}>
                  지우기
                </Button>
              </>
            }
          />
        </div>
      </div>
    </Portal>
  );
};

/** 자동 저장된 작성 내용을 지운다. 되돌릴 수 없어 한 번 더 묻는다 */
const ResetDraftButton = ({ onReset }: { onReset: () => void }) => {
  const [isConfirming, setIsConfirming] = useState(false);
  return (
    <>
      <TextButton
        color="assistive"
        size="small"
        leadingIcon="refresh"
        onClick={() => setIsConfirming(true)}
        className="min-h-44 w-full justify-center"
      >
        처음부터 작성
      </TextButton>
      {isConfirming && (
        <ConfirmDialog
          onConfirm={() => {
            onReset();
            setIsConfirming(false);
          }}
          onClose={() => setIsConfirming(false)}
        />
      )}
    </>
  );
};

export default ResetDraftButton;
