'use client';

import React from 'react';
import { toast } from 'react-toastify';
import { DialogPanel, Icon } from '@/shared/ui';

interface ShareTarget {
  label: string;
  formType: 'application' | 'survey';
  userType: 'STANDARD' | 'TRAINEE';
  applicationType: 'PRE' | 'FIELD';
}

// 참가자가 여는 신청·설문 화면의 조합이다
const SHARE_TARGETS: ShareTarget[] = [
  {
    label: '일반 사전등록',
    formType: 'application',
    userType: 'STANDARD',
    applicationType: 'PRE',
  },
  {
    label: '일반 현장등록',
    formType: 'application',
    userType: 'STANDARD',
    applicationType: 'FIELD',
  },
  {
    label: '연수자 사전등록',
    formType: 'application',
    userType: 'TRAINEE',
    applicationType: 'PRE',
  },
  {
    label: '참가자 만족도 조사',
    formType: 'survey',
    userType: 'STANDARD',
    applicationType: 'PRE',
  },
  {
    label: '연수자 만족도 조사',
    formType: 'survey',
    userType: 'TRAINEE',
    applicationType: 'PRE',
  },
];

const toShareUrl = (expoId: string, target: ShareTarget) => {
  const query = new URLSearchParams({
    formType: target.formType,
    userType: target.userType,
    applicationType: target.applicationType,
  });
  return `${window.location.origin}/application/${encodeURIComponent(expoId)}?${query}`;
};

export const SHARE_MODAL_TITLE = '신청 주소 공유';

/** 참가자에게 보낼 신청·설문 주소를 한 화면에서 골라 복사한다 */
const ShareFormModal = ({
  expoId,
  onClose,
}: {
  expoId: string;
  onClose: () => void;
}) => {
  const copy = (target: ShareTarget) => {
    navigator.clipboard
      .writeText(toShareUrl(expoId, target))
      .then(() => {
        toast.success(`${target.label} 주소가 복사되었습니다.`);
        onClose();
      })
      .catch(() => {
        toast.error('URL 복사에 실패했습니다. 다시 시도해주세요.');
      });
  };

  return (
    <DialogPanel
      title={SHARE_MODAL_TITLE}
      description="참가자에게 보낼 신청·설문 주소를 골라 복사하세요."
      onClose={onClose}
      size="xlarge"
    >
      <ul className="flex flex-col gap-8">
        {SHARE_TARGETS.map((target) => (
          <li key={target.label}>
            <button
              type="button"
              onClick={() => copy(target)}
              className="interaction-press group flex w-full items-center gap-12 rounded-14 border-1 border-solid border-neutral-tertiary px-16 py-14 text-left transition-colors duration-150 hover:border-brand-primary hover:bg-brand-subtle focus-visible:shadow-ring"
            >
              <Icon
                name={
                  target.formType === 'survey' ? 'faceSmile' : 'documentText'
                }
                size={20}
                className="shrink-0 text-neutral-tertiary"
              />
              <span className="flex-1 text-label1 font-bold text-neutral-primary">
                {target.label}
              </span>
              <span className="flex items-center gap-4 text-label2 font-medium text-neutral-tertiary group-hover:text-brand">
                <Icon name="copy" size={16} />
                주소 복사
              </span>
            </button>
          </li>
        ))}
      </ul>
    </DialogPanel>
  );
};

export default ShareFormModal;
