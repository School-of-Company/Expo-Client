'use client';

import { useEffect, useState, type ReactNode } from 'react';
import { useModalDialog } from '@/shared/model/useModalDialog';
import Button from '../Button';
import DialogPanel from '../Dialog';
import Portal from '../Portal';

interface ConfirmOptions {
  title: ReactNode;
  description?: ReactNode;
  /** 확인 버튼 글. 기본 '확인' */
  confirmLabel?: string;
  cancelLabel?: string;
  /** 삭제 · 취소처럼 되돌릴 수 없는 동작이면 negative */
  tone?: 'primary' | 'negative';
}

type Request = ConfirmOptions & { resolve: (ok: boolean) => void };

// 화면 어디서든 부를 수 있게 열린 요청을 하나의 자리(ConfirmDialogHost)에 넘긴다
let show: ((request: Request) => void) | null = null;

/**
 * window.confirm 대신 쓰는 확인 대화상자. 눌린 버튼을 Promise 로 돌려준다.
 * 예: if (!(await confirmDialog({ title: '삭제할까요?', tone: 'negative' }))) return;
 * 자리(ConfirmDialogHost)가 없으면 브라우저 기본 확인창으로 대신한다.
 */
export const confirmDialog = (options: ConfirmOptions): Promise<boolean> =>
  new Promise((resolve) => {
    if (!show) {
      const text = [options.title, options.description]
        .filter((part) => typeof part === 'string')
        .join('\n\n');
      resolve(window.confirm(text));
      return;
    }
    show({ ...options, resolve });
  });

const ConfirmPanel = ({
  request,
  onDone,
}: {
  request: Request;
  onDone: (ok: boolean) => void;
}) => {
  const dialogRef = useModalDialog({ onClose: () => onDone(false) });
  const titleId = 'confirm-dialog-title';

  return (
    <Portal>
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-dimmer px-20">
        <div
          ref={dialogRef}
          role="alertdialog"
          aria-modal="true"
          aria-labelledby={titleId}
          tabIndex={-1}
          className="flex w-full justify-center outline-none"
        >
          <DialogPanel
            size="medium"
            title={<span id={titleId}>{request.title}</span>}
            description={request.description}
            footer={
              <>
                <Button
                  appearance="outlined"
                  color="assistive"
                  size="medium"
                  onClick={() => onDone(false)}
                >
                  {request.cancelLabel ?? '취소'}
                </Button>
                <Button
                  size="medium"
                  color={request.tone === 'negative' ? 'negative' : 'primary'}
                  onClick={() => onDone(true)}
                >
                  {request.confirmLabel ?? '확인'}
                </Button>
              </>
            }
          />
        </div>
      </div>
    </Portal>
  );
};

/** 루트 레이아웃에 한 번 둔다 */
export const ConfirmDialogHost = () => {
  const [request, setRequest] = useState<Request | null>(null);

  useEffect(() => {
    show = (next) =>
      setRequest((current) => {
        // 이미 떠 있는 요청은 취소로 닫고 새 요청을 띄운다
        current?.resolve(false);
        return next;
      });
    return () => {
      show = null;
    };
  }, []);

  if (!request) return null;

  return (
    <ConfirmPanel
      request={request}
      onDone={(ok) => {
        request.resolve(ok);
        setRequest(null);
      }}
    />
  );
};
