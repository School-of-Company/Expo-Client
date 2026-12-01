'use client';

import Link from 'next/link';
import { Badge, Icon, TextButton, ToggleButton } from '@/shared/ui';
import {
  ExpoFeature,
  FeatureReadinessStatus,
  ProgramRecruitmentPhase,
} from '../../api/expoFeatures';
import { FeatureLink } from '../../model/featureLinks';

const READINESS_LABEL: Record<FeatureReadinessStatus, string> = {
  READY: '준비됨',
  NEEDS_SETUP: '설정 필요',
  UNAVAILABLE: '지금 확인할 수 없음',
  UNKNOWN: '확인하지 못함',
};

const READINESS_TONE: Record<
  FeatureReadinessStatus,
  'positive' | 'negative' | 'neutral'
> = {
  READY: 'positive',
  NEEDS_SETUP: 'negative',
  UNAVAILABLE: 'neutral',
  UNKNOWN: 'neutral',
};

const RECRUITMENT_LABEL: Record<ProgramRecruitmentPhase, string> = {
  NO_POLICY: '모집 정책 없음',
  UPCOMING: '모집 전',
  OPEN: '모집 중',
  ENDED: '모집 종료',
  CLOSED: '마감',
};

interface FeatureRowProps {
  feature: ExpoFeature;
  /** 초안을 반영한 선택값·실효 값 */
  configured: boolean;
  effective: boolean;
  /** 실효 OFF로 만든 선행 기능 이름 */
  blockedByLabels: string[];
  /** 저장하지 않은 변경: 직접 바꿈, 선행 기능이라 함께 켜짐 */
  pending?: 'changed' | 'auto';
  link?: FeatureLink;
  note?: string;
  disabled: boolean;
  onToggle: (enabled: boolean) => void;
  onRetryReadiness: () => void;
}

/** 기능 한 줄. 이름·설명은 서버 카탈로그 값을 그대로 쓴다 */
const FeatureRow = ({
  feature,
  configured,
  effective,
  blockedByLabels,
  pending,
  link,
  note,
  disabled,
  onToggle,
  onRetryReadiness,
}: FeatureRowProps) => {
  const statusId = `feature-${feature.key}-status`;
  const { readiness, programReadiness } = feature;
  const notReadySessions =
    programReadiness?.sessions.filter((s) => s.status !== 'READY') ?? [];

  const status = effective
    ? '사용 중'
    : configured
      ? `켜 두었지만 ${blockedByLabels.join('·')}이(가) 꺼져 있어 사용할 수 없습니다. 선행 기능을 켜면 다시 사용됩니다.`
      : '꺼짐';

  return (
    <li className="flex flex-col gap-12 px-20 py-16">
      <div className="flex items-start justify-between gap-12">
        <div className="flex min-w-0 flex-col gap-4">
          <div className="flex flex-wrap items-center gap-8">
            <h3 className="text-body1 font-bold text-neutral-primary">
              {feature.label}
            </h3>
            {pending && (
              <Badge tone="cautionary" size="xsmall">
                {pending === 'auto' ? '함께 켜짐 · 저장 전' : '저장 전'}
              </Badge>
            )}
          </div>
          {feature.description && (
            <p className="break-keep text-label1 font-regular text-neutral-tertiary">
              {feature.description}
            </p>
          )}
          <p
            id={statusId}
            className={`break-keep text-label1 font-regular ${
              configured && !effective
                ? 'text-negative'
                : 'text-neutral-secondary'
            }`}
          >
            {status}
          </p>
        </div>
        <ToggleButton
          label={feature.label}
          value={configured}
          disabled={disabled}
          describedBy={statusId}
          onChange={onToggle}
        />
      </div>

      <div className="flex flex-col gap-6 rounded-12 bg-neutral-secondary px-16 py-12">
        <div className="flex flex-wrap items-center gap-8">
          <span className="text-label2 font-regular text-neutral-tertiary">
            준비 상태(저장된 설정 기준)
          </span>
          <Badge tone={READINESS_TONE[readiness.status]} size="xsmall">
            {READINESS_LABEL[readiness.status]}
          </Badge>
          {programReadiness && (
            <span className="text-label2 font-regular text-neutral-secondary">
              준비된 회차 {programReadiness.readySessions}/
              {programReadiness.totalSessions}
            </span>
          )}
          {readiness.status === 'UNKNOWN' && (
            <TextButton size="small" onClick={onRetryReadiness}>
              다시 확인
            </TextButton>
          )}
        </div>
        {readiness.reasons.length > 0 && (
          <ul className="list-disc pl-16 text-label1 font-regular text-neutral-secondary">
            {readiness.reasons.map((reason) => (
              <li key={reason.code} className="break-keep">
                {reason.message}
              </li>
            ))}
          </ul>
        )}
        {notReadySessions.length > 0 && (
          <details className="text-label1 font-regular text-neutral-secondary">
            <summary className="cursor-pointer font-medium">
              준비되지 않은 회차 {notReadySessions.length}개 보기
            </summary>
            <ul className="mt-6 flex flex-col gap-4 pl-16">
              {notReadySessions.map((session) => (
                <li key={session.programId} className="break-keep">
                  {session.title} · {READINESS_LABEL[session.status]} ·{' '}
                  {RECRUITMENT_LABEL[session.recruitment]}
                  {session.reasons.length > 0 &&
                    ` — ${session.reasons.map((r) => r.message).join(', ')}`}
                </li>
              ))}
            </ul>
          </details>
        )}
        {note && (
          <p className="break-keep text-label1 font-regular text-neutral-tertiary">
            {note}
          </p>
        )}
        {link && (
          <Link
            href={link.href}
            className="inline-flex h-28 w-fit items-center gap-4 rounded-8 text-label1 font-bold text-brand transition-opacity duration-150 hover:opacity-70 focus-visible:shadow-ring active:opacity-50"
          >
            {link.label} 바로가기
            <Icon name="chevronRightSmall" size={16} />
          </Link>
        )}
      </div>
    </li>
  );
};

export default FeatureRow;
