'use client';

import React from 'react';
import { useModalDialog } from '@/shared/model';
import { Portal } from '@/shared/ui';

interface Props {
  children: React.ReactNode;
  /** 화면리더가 읽을 대화상자 이름 */
  label: string;
  /** 없으면 Escape 로 닫지 않는다 */
  onClose?: () => void;
  /** 삭제 중처럼 닫으면 안 되는 동안 false */
  canClose?: boolean;
  /** 바깥(어두운 바탕)을 눌러 닫는다. 입력 중인 폼이 잘못 눌러 닫히지 않게 기본은 끈다 */
  closeOnBackdrop?: boolean;
}

const ModalLayout = ({
  children,
  label,
  onClose,
  canClose = true,
  closeOnBackdrop = false,
}: Props) => {
  const dialogRef = useModalDialog({ onClose, canClose });

  // 대화상자 틀(role="dialog")이 가로 전체를 덮으므로, 바탕이나 틀의 빈 곳을 누른 경우만 닫는다
  const handleBackdropClick = (event: React.MouseEvent<HTMLDivElement>) => {
    if (!closeOnBackdrop || !onClose || !canClose) return;
    if (
      event.target === event.currentTarget ||
      event.target === dialogRef.current
    )
      onClose();
  };

  return (
    <Portal>
      <div
        className="fixed inset-0 z-10 flex items-center justify-center bg-dimmer px-20"
        onClick={handleBackdropClick}
      >
        <div
          ref={dialogRef}
          role="dialog"
          aria-modal="true"
          aria-label={label}
          tabIndex={-1}
          className="flex max-h-full w-full justify-center outline-none"
        >
          {children}
        </div>
      </div>
    </Portal>
  );
};

export default ModalLayout;
