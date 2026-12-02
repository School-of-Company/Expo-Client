'use client';

import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import { useState } from 'react';
import { hasUnsavedChanges, useModalDialog } from '@/shared/model';
import { Button, DialogPanel, TextButton, Portal } from '@/shared/ui';
import { useLogoutParticipantSession } from '../../model/useLogoutParticipantSession';
import { useParticipantSession } from '../../model/useParticipantSession';

const ConfirmDialog = ({
  onConfirm,
  onClose,
  disabled,
}: {
  onConfirm: () => void;
  onClose: () => void;
  disabled: boolean;
}) => {
  const dialogRef = useModalDialog({ onClose, canClose: !disabled });
  return (
    <Portal>
      <div
        className="fixed inset-0 z-20 flex items-center justify-center bg-dimmer px-20"
        onClick={disabled ? undefined : onClose}
      >
        <div
          ref={dialogRef}
          role="dialog"
          aria-modal="true"
          aria-label="로그아웃 확인"
          tabIndex={-1}
          className="flex w-full max-w-[360px] justify-center outline-none"
          onClick={(event) => event.stopPropagation()}
        >
          <DialogPanel
            size="medium"
            title="로그아웃할까요?"
            description="작성 중인 내용은 저장되지 않습니다."
            footer={
              <>
                <Button
                  appearance="outlined"
                  color="assistive"
                  onClick={onClose}
                  disabled={disabled}
                >
                  취소
                </Button>
                <Button onClick={onConfirm} disabled={disabled}>
                  로그아웃
                </Button>
              </>
            }
          />
        </div>
      </div>
    </Portal>
  );
};

/**
 * 휴대전화 인증이 살아 있을 때만 보이고, 누르면 인증을 해제한 뒤 인증 화면으로 보낸다.
 * 인증 뒤 지금 화면으로 돌아오되, 앞사람 번호가 담긴 phoneNumber 쿼리는 넘기지 않는다
 */
const ParticipantLogoutButton = ({ expoId }: { expoId: string }) => {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const { data: sessionState } = useParticipantSession(expoId);
  const { mutate: logout, isPending } = useLogoutParticipantSession(
    expoId,
    '로그아웃했습니다.',
  );
  const [isConfirming, setIsConfirming] = useState(false);

  if (!sessionState?.session) return null;

  const handleLogout = () =>
    logout(undefined, {
      onSuccess: () => {
        setIsConfirming(false);
        const query = new URLSearchParams(searchParams.toString());
        query.delete('phoneNumber');
        const rest = query.toString();
        const redirect = rest ? `${pathname}?${rest}` : pathname;
        router.replace(
          `/phone-verification?expoId=${encodeURIComponent(expoId)}&redirect=${encodeURIComponent(redirect)}`,
        );
      },
    });

  return (
    <>
      <TextButton
        color="assistive"
        size="small"
        trailingIcon="logout"
        onClick={() =>
          hasUnsavedChanges() ? setIsConfirming(true) : handleLogout()
        }
        disabled={isPending}
      >
        로그아웃
      </TextButton>
      {isConfirming && (
        <ConfirmDialog
          onConfirm={handleLogout}
          onClose={() => setIsConfirming(false)}
          disabled={isPending}
        />
      )}
    </>
  );
};

export default ParticipantLogoutButton;
