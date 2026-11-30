import IconButton from '../IconButton';
import type { ReactNode } from 'react';

interface DialogPanelProps {
  title: ReactNode;
  description?: ReactNode;
  /** 있으면 오른쪽 위에 닫기 버튼을 둔다 */
  onClose?: () => void;
  /** 저장·삭제 중처럼 닫으면 안 되는 동안 닫기 버튼을 막는다 */
  closeDisabled?: boolean;
  /** Figma Modal Width: medium 360 · large 480 · xlarge 560 · wide 720(표 · 긴 폼) */
  size?: 'medium' | 'large' | 'xlarge' | 'wide';
  /** 아래 버튼 영역 (Action Area) */
  footer?: ReactNode;
  className?: string;
  children?: ReactNode;
}

const WIDTH = {
  medium: 'max-w-[360px]',
  large: 'max-w-[480px]',
  xlarge: 'max-w-[560px]',
  wide: 'max-w-[720px]',
};

/**
 * Figma Modal: 모서리 24, 머리 24 · 본문 좌우 28(모바일 20) · 아래 버튼 영역.
 * ModalLayout(딤 · 포커스 가두기) 안에 넣어 쓴다.
 */
const DialogPanel = ({
  title,
  description,
  onClose,
  closeDisabled = false,
  size = 'large',
  footer,
  className = '',
  children,
}: DialogPanelProps) => (
  // 머리 · 본문 · 버튼을 한 여백(24, 모바일 20)과 한 간격(24, 모바일 20)으로 맞춘다. 버튼 위 구분선은 두지 않는다
  <div
    className={`flex max-h-[min(760px,calc(100vh-40px))] w-full flex-col gap-24 overflow-hidden rounded-24 bg-elevated-primary p-24 shadow-xlarge mobile:gap-20 mobile:p-20 ${WIDTH[size]} ${className}`}
  >
    <div className="flex items-start justify-between gap-12">
      <div className="flex min-w-0 flex-col gap-6">
        <h2 className="break-keep text-headline1 font-bold text-neutral-primary">
          {title}
        </h2>
        {description && (
          <p className="break-keep text-label1 font-regular text-neutral-tertiary">
            {description}
          </p>
        )}
      </div>
      {onClose && (
        <IconButton
          icon="close"
          label="닫기"
          size="medium"
          className="-mr-8 -mt-6"
          onClick={onClose}
          disabled={closeDisabled}
        />
      )}
    </div>
    {children && (
      // 길어지면 본문만 스크롤한다. 스크롤바가 가장자리에 붙도록 여백만큼 넓혔다가 안쪽 여백으로 되돌린다
      <div className="-mx-24 min-h-0 flex-1 overflow-y-auto px-24 mobile:-mx-20 mobile:px-20">
        {children}
      </div>
    )}
    {footer && <div className="flex gap-8 [&>*]:flex-1">{footer}</div>}
  </div>
);

export default DialogPanel;
