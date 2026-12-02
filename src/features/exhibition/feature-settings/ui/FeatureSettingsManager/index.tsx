'use client';

import { useRouter } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import { toast } from 'react-toastify';
import { useRegistrationExpo } from '@/features/registration/common';
import { withLoading } from '@/shared/hocs';
import { getErrorStatus } from '@/shared/libs/http/apiError';
import { LEAVE_CONFIRM_MESSAGE, useLeaveConfirm } from '@/shared/model';
import {
  Button,
  Card,
  Icon,
  PageHeader,
  QueryError,
  confirmDialog,
} from '@/shared/ui';
import {
  ExpoFeatureApplied,
  ExpoFeatureSettings,
} from '../../api/expoFeatures';
import { FEATURE_NOTES, getFeatureLinks } from '../../model/featureLinks';
import {
  useExpoFeatureSettings,
  useSaveExpoFeatureSettings,
} from '../../model/useExpoFeatureSettings';
import { useFeatureDraft } from '../../model/useFeatureDraft';
import FeatureRow from '../FeatureRow';
import PhoneVerificationRow from '../PhoneVerificationRow';

const joinLabels = (keys: string[], labelOf: (key: string) => string) =>
  keys.map(labelOf).join(', ');

const savedMessage = (
  applied: ExpoFeatureApplied | null | undefined,
  labelOf: (key: string) => string,
) => {
  if (!applied?.changed) return '바뀐 설정이 없습니다.';
  const extra = [
    applied.autoEnabled.length > 0 &&
      `함께 켬: ${joinLabels(applied.autoEnabled, labelOf)}`,
    applied.deactivated.length > 0 &&
      `사용 중지: ${joinLabels(applied.deactivated, labelOf)}`,
    applied.reactivated.length > 0 &&
      `다시 사용: ${joinLabels(applied.reactivated, labelOf)}`,
  ].filter(Boolean);
  return ['기능 설정을 저장했습니다.', ...extra].join(' ');
};

const PAGE_TITLE = '기능 설정';

interface FeatureSettingsFormProps {
  expoId: string;
  /** 제목 위 뒤로 가기 글에 쓰는 박람회 이름 */
  expoTitle?: string;
  settings: ExpoFeatureSettings;
  isRefetching: boolean;
  refetch: () => void;
}

const FeatureSettingsForm = ({
  expoId,
  expoTitle,
  settings,
  isRefetching,
  refetch,
}: FeatureSettingsFormProps) => {
  const router = useRouter();
  const draft = useFeatureDraft(settings);
  const { mutate, isPending } = useSaveExpoFeatureSettings(expoId);
  const [saveError, setSaveError] = useState<string | null>(null);
  const errorRef = useRef<HTMLDivElement>(null);
  const links = getFeatureLinks(expoId);

  useLeaveConfirm(draft.isDirty);

  useEffect(() => {
    if (saveError) errorRef.current?.focus();
  }, [saveError]);

  const labels = new Map(settings.features.map((f) => [f.key, f.label]));
  const labelOf = (key: string) => labels.get(key) ?? key;
  const { plan } = draft;
  const changedKeys = new Set(draft.changes.map((c) => c.key));
  const autoKeys = new Set(plan?.autoEnabled);

  // 서버 그룹 순서대로 묶는다. 그룹 목록에 없는 그룹의 기능도 빠뜨리지 않는다
  const groups = [
    ...settings.groups,
    ...Array.from(new Set(settings.features.map((f) => f.group)))
      .filter((key) => !settings.groups.some((g) => g.key === key))
      .map((key) => ({ key, label: key })),
  ]
    .map((group) => ({
      ...group,
      features: settings.features.filter((f) => f.group === group.key),
    }))
    .filter((group) => group.features.length > 0);

  const handleBack = async () => {
    if (
      draft.isDirty &&
      !(await confirmDialog({
        title: LEAVE_CONFIRM_MESSAGE,
        confirmLabel: '나가기',
      }))
    )
      return;
    router.push(`/admin/exhibition/detail/${encodeURIComponent(expoId)}`);
  };

  const save = () => {
    if (!draft.isDirty || draft.isStale || isPending) return;
    setSaveError(null);
    mutate(draft.toRequest(), {
      onSuccess: (saved) => {
        draft.reset();
        toast.success(savedMessage(saved.applied, labelOf));
      },
      onError: (error) => {
        // 초안은 그대로 둔다. 409면 최신 값을 다시 읽어 서버 값과 내 변경을 나눠 보여 준다
        if (getErrorStatus(error) === 409) refetch();
        setSaveError(error.message);
      },
    });
  };

  const disabled = isPending;

  return (
    <div className="flex w-full flex-1 flex-col">
      <PageHeader
        back={handleBack}
        eyebrow={expoTitle}
        title={PAGE_TITLE}
        description="이 박람회에서 쓸 기능을 고릅니다. 끈 기능은 새 신청·사용만 막고, 이미 받은 신청·기록과 조회·취소는 그대로 둡니다. 바꾼 내용은 저장해야 적용됩니다."
      />

      <div className="flex flex-col gap-16">
        {draft.isStale && (
          <div
            role="alert"
            className="flex flex-col gap-12 rounded-16 bg-neutral-secondary px-20 py-16"
          >
            <div className="flex items-start gap-8">
              <Icon
                name="circleExclamation"
                size={20}
                className="mt-2 shrink-0 text-negative"
              />
              <div className="flex min-w-0 flex-col gap-4">
                <p className="break-keep text-body1 font-bold text-neutral-primary">
                  편집하는 사이 다른 곳에서 설정이 바뀌었습니다.
                </p>
                {(draft.serverChanges.length > 0 ||
                  draft.serverPhoneChange !== undefined) && (
                  <p className="break-keep text-label1 font-regular text-neutral-secondary">
                    서버에서 바뀐 값:{' '}
                    {[
                      ...draft.serverChanges.map(
                        (c) =>
                          `${labelOf(c.key)} ${c.enabled ? '켜짐' : '꺼짐'}`,
                      ),
                      ...(draft.serverPhoneChange === undefined
                        ? []
                        : [
                            `휴대전화 인증 ${draft.serverPhoneChange ? '켜짐' : '꺼짐'}`,
                          ]),
                    ].join(', ')}
                  </p>
                )}
                <p className="break-keep text-label1 font-regular text-neutral-secondary">
                  내 변경:{' '}
                  {[
                    ...draft.changes.map(
                      (c) => `${labelOf(c.key)} ${c.enabled ? '켜기' : '끄기'}`,
                    ),
                    ...(draft.phoneChanged
                      ? [`휴대전화 인증 ${draft.phoneValue ? '켜기' : '끄기'}`]
                      : []),
                  ].join(', ') || '없음(최신 값과 같아졌습니다)'}
                </p>
              </div>
            </div>
            <div className="flex justify-end gap-8 mobile:flex-col">
              <Button
                appearance="outlined"
                color="assistive"
                size="medium"
                fullWidth={false}
                onClick={draft.reset}
              >
                내 변경 버리기
              </Button>
              <Button size="medium" fullWidth={false} onClick={draft.rebase}>
                최신 값에 내 변경 다시 적용
              </Button>
            </div>
          </div>
        )}

        <PhoneVerificationRow
          value={draft.phoneValue}
          isPending={draft.phoneChanged}
          disabled={disabled}
          onChange={draft.setPhone}
        />

        {groups.map((group) => (
          <Card
            key={group.key}
            padding="none"
            aria-labelledby={`feature-group-${group.key}`}
          >
            <h2
              id={`feature-group-${group.key}`}
              className="px-20 pb-4 pt-16 text-label2 font-bold text-neutral-tertiary"
            >
              {group.label}
            </h2>
            <ul className="divide-y-1 divide-solid divide-neutral-tertiary">
              {group.features.map((feature) => (
                <FeatureRow
                  key={feature.key}
                  feature={feature}
                  configured={
                    plan?.configured.has(feature.key) ??
                    feature.configuredEnabled
                  }
                  effective={
                    plan?.effective.has(feature.key) ?? feature.effectiveEnabled
                  }
                  blockedByLabels={(
                    plan?.blockedBy[feature.key] ?? feature.blockedBy
                  ).map(labelOf)}
                  pending={
                    changedKeys.has(feature.key)
                      ? 'changed'
                      : autoKeys.has(feature.key)
                        ? 'auto'
                        : undefined
                  }
                  link={links[feature.key]}
                  note={FEATURE_NOTES[feature.key]}
                  disabled={disabled}
                  onToggle={(enabled) => draft.toggle(feature.key, enabled)}
                  onRetryReadiness={refetch}
                />
              ))}
            </ul>
          </Card>
        ))}
      </div>

      <div className="sticky bottom-0 z-[5] -mx-20 mt-24 flex flex-col gap-12 border-t-1 border-solid border-neutral-tertiary bg-neutral-primary px-20 py-16">
        <div aria-live="polite" className="flex flex-col gap-4">
          {draft.dropped.length > 0 && (
            <p className="break-keep text-label1 font-regular text-neutral-secondary">
              {draft.dropped
                .map(
                  ({ key, by }) =>
                    `${labelOf(by)} 변경으로 ${labelOf(key)} 변경을 취소했습니다.`,
                )
                .join(' ')}
            </p>
          )}
          {plan && plan.autoEnabled.length > 0 && (
            <p className="break-keep text-label1 font-regular text-neutral-secondary">
              함께 켜짐: {joinLabels(plan.autoEnabled, labelOf)}
            </p>
          )}
          {plan && plan.deactivated.length > 0 && (
            <p className="break-keep text-label1 font-regular text-negative">
              켜 둔 채 사용할 수 없게 됨:{' '}
              {joinLabels(plan.deactivated, labelOf)}
            </p>
          )}
          {plan && plan.reactivated.length > 0 && (
            <p className="break-keep text-label1 font-regular text-neutral-secondary">
              다시 사용됨: {joinLabels(plan.reactivated, labelOf)}
            </p>
          )}
          <p className="text-body1 font-bold text-neutral-primary">
            {draft.isDirty
              ? `저장하지 않은 변경 ${draft.changeCount}건`
              : '저장하지 않은 변경 없음'}
            {isRefetching && (
              <span className="ml-8 text-label1 font-regular text-neutral-tertiary">
                최신 값 확인 중…
              </span>
            )}
          </p>
        </div>
        {saveError && (
          <div
            ref={errorRef}
            tabIndex={-1}
            role="alert"
            className="break-keep text-label1 font-regular text-negative outline-none"
          >
            {saveError} 바꾼 내용은 그대로 남아 있습니다.
          </div>
        )}
        <div className="flex justify-end gap-8 mobile:[&>*]:flex-1">
          <Button
            appearance="outlined"
            color="assistive"
            fullWidth={false}
            disabled={!draft.isDirty || isPending}
            onClick={() => {
              draft.reset();
              setSaveError(null);
            }}
          >
            되돌리기
          </Button>
          <Button
            fullWidth={false}
            disabled={!draft.isDirty || draft.isStale || isPending}
            onClick={save}
          >
            {isPending ? '저장 중…' : '저장'}
          </Button>
        </div>
      </div>
    </div>
  );
};

/**
 * 박람회 기능 설정 페이지. 서버 카탈로그로 행을 그리고, 초안을 한 번에 저장한다.
 * 조회에 실패하면 기본값이나 "모두 꺼짐" 을 그리지 않고 다시 시도만 보여 준다
 */
const FeatureSettingsManager = () => {
  const { expoId, expo } = useRegistrationExpo();
  const query = useExpoFeatureSettings(expoId);

  return withLoading({
    isLoading: query.isLoading,
    children: query.data ? (
      <FeatureSettingsForm
        // 다른 박람회로 옮기면 초안을 새로 시작한다
        key={expoId}
        expoId={expoId}
        expoTitle={expo?.title}
        settings={query.data}
        isRefetching={query.isRefetching}
        refetch={() => void query.refetch()}
      />
    ) : (
      <div className="flex w-full flex-1 flex-col">
        <PageHeader eyebrow={expo?.title} title={PAGE_TITLE} />
        <QueryError
          message={
            getErrorStatus(query.error) === 404
              ? '박람회를 찾을 수 없습니다.'
              : (query.error?.message ?? '기능 설정을 불러오지 못했습니다.')
          }
          onRetry={() => void query.refetch()}
        />
      </div>
    ),
  });
};

export default FeatureSettingsManager;
