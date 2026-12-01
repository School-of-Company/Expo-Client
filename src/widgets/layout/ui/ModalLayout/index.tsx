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
}

const ModalLayout = ({ children, label, onClose, canClose }: Props) => {
  const dialogRef = useModalDialog({ onClose, canClose });

  return (
    <Portal>
      <div className="fixed inset-0 z-10 flex items-center justify-center bg-dimmer px-20">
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
