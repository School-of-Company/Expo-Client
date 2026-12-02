'use client';

import { ReactNode, Ref } from 'react';
import { useModalDialog } from '@/shared/model';
import { IconButton, Portal } from '@/shared/ui';

interface RegistrationDialogProps {
  titleId: string;
  title: ReactNode;
  description?: ReactNode;
  onClose: () => void;
  /** 저장·발송 중처럼 닫으면 안 되는 동안 */
  closeDisabled?: boolean;
  closeOnOverlayClick?: boolean;
  /** 호출부가 useModalDialog 를 직접 걸 때 그 ref. 없으면 틀이 건다 */
  dialogRef?: Ref<HTMLDivElement>;
  size?: 'large' | 'xlarge' | 'wide';
  footer?: ReactNode;
  children?: ReactNode;
}

const WIDTH = {
  large: 'max-w-[480px]',
  xlarge: 'max-w-[560px]',
  wide: 'max-w-[720px]',
};

/** 접수대장 모달 틀. 머리·아래 버튼은 고정하고 본문만 스크롤한다 */
const RegistrationDialog = ({
  titleId,
  title,
  description,
  onClose,
  closeDisabled = false,
  closeOnOverlayClick = false,
  dialogRef,
  size = 'wide',
  footer,
  children,
}: RegistrationDialogProps) => {
  // dialogRef 를 받으면 ownRef 는 어디에도 붙지 않아 이 훅은 아무것도 하지 않는다
  const ownRef = useModalDialog({ onClose, canClose: !closeDisabled });

  return (
    <Portal>
      <div
        className="fixed inset-0 z-10 flex items-center justify-center bg-dimmer px-20"
        onClick={(event) => {
          // Portal 의 이벤트는 React 트리를 타고 올라가 표의 행 클릭까지 닿는다
          event.stopPropagation();
          if (
            closeOnOverlayClick &&
            !closeDisabled &&
            event.target === event.currentTarget
          )
            onClose();
        }}
      >
        <div
          ref={dialogRef ?? ownRef}
          tabIndex={-1}
          role="dialog"
          aria-modal="true"
          aria-labelledby={titleId}
          className={`flex max-h-[min(860px,calc(100vh-40px))] w-full flex-col overflow-hidden rounded-24 bg-elevated-primary shadow-xlarge outline-none ${WIDTH[size]}`}
        >
          <div className="flex items-start justify-between gap-12 px-24 pt-24">
            <div className="flex min-w-0 flex-col gap-6">
              <h2
                id={titleId}
                className="break-keep text-heading2 font-bold text-neutral-primary mobile:text-headline1 mobile:font-bold"
              >
                {title}
              </h2>
              {description && (
                <p className="break-keep text-label1 font-regular text-neutral-tertiary">
                  {description}
                </p>
              )}
            </div>
            <IconButton
              icon="close"
              label="닫기"
              size="xlarge"
              className="-mr-8 -mt-6"
              onClick={onClose}
              disabled={closeDisabled}
            />
          </div>
          <div className="flex min-h-0 flex-1 flex-col gap-28 overflow-y-auto px-24 py-24 [&>*]:shrink-0">
            {children}
          </div>
          {footer && (
            <div className="flex gap-8 px-24 pb-24 [&>*]:flex-1">{footer}</div>
          )}
        </div>
      </div>
    </Portal>
  );
};

export const DialogSection = ({
  title,
  action,
  children,
}: {
  title: ReactNode;
  action?: ReactNode;
  children: ReactNode;
}) => (
  <section className="flex flex-col gap-12">
    <div className="flex items-center justify-between gap-12">
      <h3 className="text-body1 font-bold text-neutral-primary">{title}</h3>
      {action}
    </div>
    {children}
  </section>
);

/** dl 안에서 한 줄(이름표·값) */
export const DialogField = ({
  label,
  children,
}: {
  label: ReactNode;
  children: ReactNode;
}) => (
  <div className="grid grid-cols-[96px_minmax(0,1fr)] gap-8 text-label1">
    <dt className="font-medium text-neutral-tertiary">{label}</dt>
    <dd className="break-words font-regular text-neutral-primary">
      {children}
    </dd>
  </div>
);

export const DialogNote = ({
  tone = 'neutral',
  role,
  children,
}: {
  tone?: 'neutral' | 'negative';
  /** 바뀌면 읽어 줘야 하는 안내(alert·status) */
  role?: 'alert' | 'status';
  children: ReactNode;
}) => (
  <p
    role={role}
    className={`break-keep text-caption1 font-regular ${tone === 'negative' ? 'text-negative' : 'text-neutral-tertiary'}`}
  >
    {children}
  </p>
);

export default RegistrationDialog;
