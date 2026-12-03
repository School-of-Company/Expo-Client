'use client';

import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useEffect, useMemo, useRef, useState } from 'react';
import { getErrorStatus } from '@/shared/libs/http/apiError';
import { useExpoDetail } from '@/shared/queries';
import { Button, confirmDialog, Icon, Loading, TextButton } from '@/shared/ui';
import {
  DialogNote,
  DialogSection,
  formatDateTime,
  OptionCard,
  RegistrationDialog,
  SectionError,
} from '../../../common';
import {
  GroupMessageChannel,
  GroupMessagePreview,
  GroupMessageSource,
  postGroupMessageJob,
  postGroupMessagePreview,
  postGroupMessageRetry,
} from '../../../common/api/groupMessageApi';
import {
  GROUP_MESSAGE_MAX_LENGTH,
  GROUP_MESSAGE_SELECTED_MAX,
  PREREGISTER_GROUP_MESSAGE_MAX,
  PREREGISTER_TARGET_CONTRACT,
  GROUP_MESSAGE_VARIABLES,
  getPreviewStatus,
  isFinalJobStatus,
  isGoneJobError,
  JOB_STATUS_LABEL,
  loadLastGroupMessageJob,
  saveLastGroupMessageJob,
  toGroupMessageScope,
  useGroupMessageConfig,
  useGroupMessageJob,
  GroupMessageTarget,
} from '../../model/groupMessage';
import { getMessageTemplates } from '../../model/messageTemplates';
import GroupMessageJobItems from '../GroupMessageJobItems';
import KakaoTemplatePanel from '../KakaoTemplatePanel';

type Scope = 'SELECTED' | 'FILTERED';

interface GroupMessageModalProps {
  expoId: string;
  target: GroupMessageTarget;
  onClose: () => void;
}

const MISSING_REASON_LABEL: Record<string, string> = {
  TEMPLATE_DATA_MISSING: '문구 변수에 넣을 값이 없음',
};

const PREVIEW_ITEM_LIMIT = 20;

const CHANNEL_LABEL: Record<GroupMessageChannel, string> = {
  SMS: '문자(SMS)',
  KAKAO: '카카오 알림톡',
};

// 입력 칸 공통 모양
const FIELD =
  'w-full rounded-14 border-1 border-solid border-neutral-secondary bg-neutral-primary px-14 text-body2 font-regular text-neutral-primary outline-none transition-[border-color,box-shadow] duration-150 hover:border-neutral-primary focus:border-brand-strong focus:shadow-ring disabled:bg-disable';

const errorMessage = (error: unknown) =>
  getErrorStatus(error) === 409
    ? '대상이나 권한이 바뀌었습니다. 미리보기를 다시 만들어 주세요.'
    : error instanceof Error
      ? error.message
      : '요청을 처리하지 못했습니다.';

const GroupMessageModal = ({
  expoId,
  target,
  onClose,
}: GroupMessageModalProps) => {
  const { tab, selectedIds, filterCount, filterBlocker } = target;
  const queryClient = useQueryClient();
  const [scope, setScope] = useState<Scope>(
    selectedIds.length > 0 ? 'SELECTED' : 'FILTERED',
  );
  const [channel, setChannel] = useState<GroupMessageChannel>('SMS');
  const [body, setBody] = useState('');
  const [templateId, setTemplateId] = useState('');
  // 같은 제출은 같은 멱등 키를 쓴다. 미리보기가 새로 만들어지거나 재시도가 성공하면 바꾼다
  const [preview, setPreview] = useState<{
    source: GroupMessageSource;
    result: GroupMessagePreview;
    executeKey: string;
  } | null>(null);
  const [last, setLast] = useState(() => loadLastGroupMessageJob(expoId, tab));
  const jobId = last?.jobId ?? null;
  const [notice, setNotice] = useState<string | null>(null);
  // 재시도는 같은 키로 다시 보내야 중복 발송이 없다. 성공하면 바꾼다
  const [retryKey, setRetryKey] = useState(() => crypto.randomUUID());

  const config = useGroupMessageConfig(expoId);
  const job = useGroupMessageJob(expoId, jobId);
  const expo = useExpoDetail(expoId);

  // 사전등록 대상은 Notification 이 계약을 선언해야 보낼 수 있다. 없으면 서버도 503 으로 닫는다
  const isTargetSupported =
    tab === 'PROGRAM' ||
    config.data?.targetContracts?.includes(PREREGISTER_TARGET_CONTRACT) ===
      true;
  const channels =
    config.data?.enabled && isTargetSupported ? config.data.channels : {};
  const smsEnabled = channels.SMS?.enabled === true;
  const kakaoEnabled = channels.KAKAO?.enabled === true;
  const kakaoTemplates = useMemo(
    () => (kakaoEnabled ? (channels.KAKAO?.templates ?? []) : []),
    [kakaoEnabled, channels.KAKAO?.templates],
  );
  const template = kakaoTemplates.find(({ id }) => id === templateId);
  // 문자 예시 문구는 카카오 승인 템플릿 본문으로 만들고 #{행사명}은 지금 박람회 제목으로 바꾼다.
  // 카카오가 꺼져 있거나 템플릿이 없으면 예시 없이 직접 입력한다. 제목을 받기 전에는 예시를 고를 수 없다
  const messageTemplates = useMemo(
    () => getMessageTemplates(kakaoTemplates, expo.data?.title ?? ''),
    [kakaoTemplates, expo.data?.title],
  );

  // SMS 가 꺼져 있고 카카오만 쓸 수 있으면 카카오로 시작한다
  useEffect(() => {
    if (!smsEnabled && kakaoEnabled) setChannel('KAKAO');
  }, [smsEnabled, kakaoEnabled]);

  const source = useMemo<GroupMessageSource>(() => {
    const messageScope = toGroupMessageScope(target, scope);
    // 카카오는 서버가 알림톡과 문자를 함께 보낸다. fallbackToSms 는 서버가 무시한다
    return channel === 'SMS'
      ? { scope: messageScope, channel: 'SMS', body, fallbackToSms: false }
      : {
          scope: messageScope,
          channel: 'KAKAO',
          templateId,
          fallbackToSms: true,
        };
  }, [scope, target, channel, body, templateId]);
  const hasContent = channel === 'SMS' ? body.trim() !== '' : !!template;
  // 유효 시간이 지나는 순간 다시 그리도록 시각을 상태로 둔다
  const [now, setNow] = useState(() => Date.now());
  const expiresAt = preview?.result.expiresAt;
  useEffect(() => {
    if (!expiresAt) return;
    const timer = setTimeout(
      () => setNow(Date.now()),
      Math.max(Date.parse(expiresAt) - Date.now(), 0) + 100,
    );
    return () => clearTimeout(timer);
  }, [expiresAt]);
  // 미리보기 뒤에 범위나 문구가 바뀌거나 유효 시간이 지나면 그 미리보기로는 보낼 수 없다
  const previewStatus = preview ? getPreviewStatus(preview, source, now) : null;
  const isPreviewCurrent = previewStatus === 'CURRENT';

  const selectedMax =
    tab === 'PROGRAM'
      ? GROUP_MESSAGE_SELECTED_MAX
      : PREREGISTER_GROUP_MESSAGE_MAX;
  const scopeBlocker =
    scope === 'SELECTED' && selectedIds.length === 0
      ? '보낼 신청을 선택해주세요.'
      : scope === 'SELECTED' && selectedIds.length > selectedMax
        ? `선택 신청은 최대 ${selectedMax}건까지 보낼 수 있습니다.`
        : scope === 'FILTERED' && filterCount === 0
          ? '현재 필터에 맞는 신청이 없습니다.'
          : scope === 'FILTERED'
            ? filterBlocker
            : null;

  const previewMutation = useMutation({
    mutationFn: () => postGroupMessagePreview(expoId, source),
    onSuccess: (result) => {
      setPreview({
        source,
        result,
        executeKey: crypto.randomUUID(),
      });
      setNow(Date.now());
      setNotice(null);
    },
    // 실패하면 옛 미리보기를 지워 유효한 것처럼 남지 않게 한다
    onError: () => setPreview(null),
  });

  const executeMutation = useMutation({
    mutationFn: () =>
      postGroupMessageJob(expoId, preview!.result.previewId, {
        source: preview!.source,
        targetFingerprint: preview!.result.targetFingerprint,
        idempotencyKey: preview!.executeKey,
      }),
    onSuccess: (result) => {
      const next = {
        jobId: result.jobId,
        source: preview!.source,
        targetFingerprint: preview!.result.targetFingerprint,
      };
      saveLastGroupMessageJob(expoId, tab, next);
      setLast(next);
    },
    onError: (error) => {
      if (getErrorStatus(error) === 409) setPreview(null);
    },
  });

  const retryMutation = useMutation({
    mutationFn: () =>
      postGroupMessageRetry(expoId, jobId!, {
        source: last!.source,
        targetFingerprint: last!.targetFingerprint,
        idempotencyKey: retryKey,
      }),
    onSuccess: (result) => {
      queryClient.setQueryData(['groupMessageJob', expoId, jobId], result);
      setRetryKey(crypto.randomUUID());
    },
  });

  const handleSend = async () => {
    if (!preview || !isPreviewCurrent || executeMutation.isPending) return;
    if (Date.parse(preview.result.expiresAt) <= Date.now()) {
      setPreview(null);
      setNotice(
        '미리보기 유효 시간이 지났습니다. 미리보기를 다시 만들어 주세요.',
      );
      return;
    }
    const { recipientCount, messageCount } = preview.result;
    const ok = await confirmDialog({
      title: `${recipientCount}개 번호로 ${CHANNEL_LABEL[channel]} ${messageCount}건을 보낼까요?`,
      description: '보낸 뒤에는 취소할 수 없습니다.',
      confirmLabel: '보내기',
    });
    if (!ok) return;
    setNotice(null);
    executeMutation.mutate();
  };

  // 보관한 대상이 오래돼 재시도가 거절되면 처음부터 대상을 다시 확인하게 한다
  const retryStale = getErrorStatus(retryMutation.error) === 409;
  const resetJob = () => {
    saveLastGroupMessageJob(expoId, tab, null);
    retryMutation.reset();
    setLast(null);
  };

  // 보관한 작업을 조회할 수 없으면(만료·소유자 변경) 보관분을 비워 새로 보낼 수 있게 한다
  const jobGone = isGoneJobError(job.error);
  useEffect(() => {
    if (jobGone) resetJob();
  }, [jobGone]);

  const handleRetry = async () => {
    if (!last || retryMutation.isPending) return;
    const ok = await confirmDialog({
      title: `확정 실패 ${jobData?.counts.failed ?? 0}건을 다시 보낼까요?`,
      description: '보낸 뒤에는 취소할 수 없습니다.',
      confirmLabel: '다시 보내기',
    });
    if (!ok) return;
    retryMutation.mutate();
  };

  const isEditable = jobId === null;

  // 작성 중인 내용이 있으면 덮어쓰기 전에 묻는다
  const handleTemplateClick = async (templateBody: string) => {
    if (
      body.trim() !== '' &&
      body !== templateBody &&
      !(await confirmDialog({
        title: '작성 중인 내용을 예시 문구로 바꿀까요?',
        description: '지금 쓴 내용은 사라집니다.',
        confirmLabel: '바꾸기',
      }))
    )
      return;
    setBody(templateBody.slice(0, GROUP_MESSAGE_MAX_LENGTH));
  };
  const mutationError =
    previewMutation.error ?? executeMutation.error ?? retryMutation.error;
  const errorRef = useRef<HTMLParagraphElement>(null);
  // 버튼은 아래에 고정돼 있어, 본문 끝에 붙는 오류가 화면 밖이면 보이게 스크롤한다
  useEffect(() => {
    if (notice || mutationError)
      errorRef.current?.scrollIntoView({ block: 'nearest' });
  }, [notice, mutationError]);
  // Notification 서버는 작업을 만들 때 저장한 fingerprint 와만 비교해서, 새 미리보기로는 재시도가 통과하지 못한다
  const retryStaleMessage =
    '대상이 바뀌어 이 작업은 재시도할 수 없습니다. 창을 닫고 필요한 대상만 새로 선택해 발송해 주세요.';

  const renderConfigGate = () => {
    if (config.isLoading) {
      return (
        <div className="flex justify-center py-40">
          <Loading />
        </div>
      );
    }
    if (config.isError) {
      return (
        <SectionError
          message="문자 발송 설정을 불러오지 못했습니다."
          onRetry={() => config.refetch()}
        />
      );
    }
    if (config.data?.enabled && !isTargetSupported) {
      return (
        <p role="status" className="text-label1 text-neutral-tertiary">
          알림 서버가 아직 사전등록 대상 발송을 지원하지 않습니다. 지원 배포 후
          다시 시도해주세요.
        </p>
      );
    }
    return (
      <p role="status" className="text-label1 text-neutral-tertiary">
        지금은 문자·알림톡 발송이 모두 꺼져 있습니다. 알림 서버 설정을
        확인해주세요.
      </p>
    );
  };

  const jobData = job.data;
  const isJobFinal = jobData ? isFinalJobStatus(jobData.status) : false;
  const hasChannel = smsEnabled || kakaoEnabled;

  // 작성 중·발송 끝에만 아래 버튼이 있다. 발송 중이거나 설정이 꺼져 있으면 없다
  const footer = !hasChannel ? undefined : jobId === null ? (
    <>
      <Button
        appearance="outlined"
        color="assistive"
        disabled={!hasContent || !!scopeBlocker || previewMutation.isPending}
        onClick={() => previewMutation.mutate()}
      >
        {previewMutation.isPending
          ? '만드는 중...'
          : preview
            ? '다시 미리보기'
            : '미리보기'}
      </Button>
      <Button
        leadingIcon="send"
        disabled={
          !isPreviewCurrent ||
          previewMutation.isPending ||
          preview?.result.recipientCount === 0 ||
          executeMutation.isPending
        }
        onClick={handleSend}
      >
        {executeMutation.isPending ? '시작하는 중...' : '보내기'}
      </Button>
    </>
  ) : isJobFinal ? (
    <>
      {(jobData?.counts.failed ?? 0) > 0 && !retryStale && (
        <Button
          appearance="outlined"
          color="assistive"
          disabled={retryMutation.isPending}
          onClick={handleRetry}
        >
          {retryMutation.isPending
            ? '재시도 요청 중...'
            : `실패 ${jobData?.counts.failed}건 재시도`}
        </Button>
      )}
      <Button appearance="outlined" color="assistive" onClick={resetJob}>
        {retryStale ? '대상 다시 확인' : '새로 보내기'}
      </Button>
    </>
  ) : undefined;

  return (
    <RegistrationDialog
      titleId="group-message-title"
      title="문자·알림톡 보내기"
      size="wide"
      onClose={onClose}
      footer={footer}
    >
      {!hasChannel ? (
        renderConfigGate()
      ) : (
        <>
          <DialogSection title="받는 대상">
            <div className="grid grid-cols-2 gap-8 mobile:grid-cols-1">
              {(
                [
                  ['SELECTED', '선택한 신청', selectedIds.length],
                  ['FILTERED', '현재 필터 전체', filterCount],
                ] as const
              ).map(([value, label, count]) => (
                <OptionCard
                  key={value}
                  selected={scope === value}
                  disabled={!isEditable}
                  onClick={() => setScope(value)}
                  label={label}
                  trailing={
                    <span className="text-label1 font-bold text-brand">
                      {count}
                    </span>
                  }
                />
              ))}
            </div>
            <DialogNote>
              신청한 참가자의 대표자 번호로 보냅니다. 개인 번호나 알림 번호로
              대신 보내지 않습니다. 필터 전체는 최대 5,000건입니다.
            </DialogNote>
            {scopeBlocker && (
              <DialogNote role="alert" tone="negative">
                {scopeBlocker}
              </DialogNote>
            )}
          </DialogSection>

          <DialogSection title="발송 수단">
            <div className="grid grid-cols-2 gap-8 mobile:grid-cols-1">
              {(['SMS', 'KAKAO'] as const).map((value) => {
                const enabled = value === 'SMS' ? smsEnabled : kakaoEnabled;
                return (
                  <OptionCard
                    key={value}
                    selected={channel === value}
                    disabled={!isEditable || !enabled}
                    onClick={() => setChannel(value)}
                    label={CHANNEL_LABEL[value]}
                    trailing={
                      !enabled && (
                        <span className="text-caption1 font-medium text-neutral-quaternary">
                          사용 불가
                        </span>
                      )
                    }
                  />
                );
              })}
            </div>
            <DialogNote>
              카카오는 알림톡과 같은 내용의 문자를 함께 보내며, 알림톡과 문자
              요금이 함께 발생합니다. 카카오톡을 받을 수 없는 번호(미가입·채널
              차단)는 문자만 받습니다.
            </DialogNote>
          </DialogSection>

          {channel === 'SMS' ? (
            <section className="flex flex-col gap-12">
              <label
                htmlFor="group-message-body"
                className="text-body1 font-bold text-neutral-primary"
              >
                내용
              </label>
              {messageTemplates.length > 0 && (
                <div className="flex flex-wrap items-center gap-8">
                  <span className="text-caption1 text-neutral-quaternary">
                    예시 문구
                  </span>
                  {messageTemplates.map((template) => (
                    <button
                      key={template.id}
                      type="button"
                      disabled={!isEditable || expo.isLoading}
                      onClick={() => handleTemplateClick(template.body)}
                      className="interaction h-28 rounded-8 bg-brand-subtle px-10 text-caption1 font-bold text-brand focus-visible:shadow-ring disabled:opacity-40"
                    >
                      {template.label}
                    </button>
                  ))}
                </div>
              )}
              <textarea
                id="group-message-body"
                value={body}
                disabled={!isEditable}
                maxLength={GROUP_MESSAGE_MAX_LENGTH}
                onChange={(event) => setBody(event.target.value)}
                rows={6}
                placeholder="보낼 내용을 입력하세요"
                className={`${FIELD} resize-none py-12`}
              />
              <div className="flex flex-wrap items-center gap-8">
                {GROUP_MESSAGE_VARIABLES.map((variable) => (
                  <button
                    key={variable}
                    type="button"
                    disabled={!isEditable}
                    onClick={() =>
                      setBody((prev) =>
                        `${prev}${variable}`.slice(0, GROUP_MESSAGE_MAX_LENGTH),
                      )
                    }
                    className="interaction h-28 rounded-8 border-1 border-solid border-neutral-secondary px-10 text-caption1 font-medium text-neutral-secondary focus-visible:shadow-ring disabled:opacity-40"
                  >
                    {variable}
                  </button>
                ))}
                <span className="ml-auto text-caption1 text-neutral-quaternary">
                  {body.length}/{GROUP_MESSAGE_MAX_LENGTH}
                </span>
              </div>
              <DialogNote>
                변수를 쓰면 신청별로 문구를 만들고, 변수가 없으면 같은 번호에는
                한 번만 보냅니다.
              </DialogNote>
              <DialogNote tone="negative">
                {'{장소}'}는 사전등록 회차와 장소를 입력한 프로그램·연수
                회차에만 있어, 장소가 없는 신청은 발송에서 빠집니다.
              </DialogNote>
            </section>
          ) : (
            <section className="flex flex-col gap-12">
              <label
                htmlFor="group-message-template"
                className="text-body1 font-bold text-neutral-primary"
              >
                승인 템플릿
              </label>
              <div className="relative">
                <select
                  id="group-message-template"
                  value={templateId}
                  disabled={!isEditable}
                  onChange={(event) => setTemplateId(event.target.value)}
                  className={`${FIELD} h-48 cursor-pointer appearance-none pr-40`}
                >
                  <option value="">템플릿을 선택하세요</option>
                  {kakaoTemplates.map((item) => (
                    <option key={item.id} value={item.id}>
                      {item.name}
                    </option>
                  ))}
                </select>
                <Icon
                  name="chevronDown"
                  size={20}
                  className="pointer-events-none absolute right-12 top-1/2 -translate-y-1/2 text-neutral-tertiary"
                />
              </div>
              {kakaoTemplates.length === 0 && (
                <DialogNote role="status">
                  선택할 수 있는 승인 템플릿이 없습니다.
                </DialogNote>
              )}
              {template && <KakaoTemplatePanel template={template} />}
            </section>
          )}

          {preview && (
            <DialogSection
              title="미리보기"
              action={
                <TextButton
                  size="small"
                  color="assistive"
                  onClick={() => setPreview(null)}
                >
                  미리보기 닫기
                </TextButton>
              }
            >
              <DialogNote>
                미리보기는 아직 발송 전입니다. 보내기를 눌러야 발송됩니다.
              </DialogNote>
              {previewStatus === 'CHANGED' && (
                <DialogNote role="status" tone="negative">
                  미리보기 이후 대상이나 내용이 바뀌었습니다. 다시 미리보기를
                  만들어야 보낼 수 있습니다.
                </DialogNote>
              )}
              {previewStatus === 'EXPIRED' && (
                <DialogNote role="status" tone="negative">
                  미리보기 유효 시간이 지났습니다. 다시 미리보기를 만들어야 보낼
                  수 있습니다.
                </DialogNote>
              )}
              <div
                className={`flex flex-col gap-12 ${
                  isPreviewCurrent && !previewMutation.isPending
                    ? ''
                    : 'opacity-40'
                }`}
              >
                <p className="text-label1 text-neutral-tertiary">
                  신청 {preview.result.applicationCount}건 · 수신 번호{' '}
                  <span className="font-bold text-brand">
                    {preview.result.recipientCount}
                  </span>
                  개 · 문자 {preview.result.messageCount}건 · 제외{' '}
                  {preview.result.missingCount}건 (유효{' '}
                  {formatDateTime(preview.result.expiresAt)}까지)
                </p>
                <ul className="max-h-[240px] divide-y-1 divide-solid divide-neutral-tertiary overflow-y-auto rounded-14 border-1 border-solid border-neutral-tertiary">
                  {preview.result.items
                    .slice(0, PREVIEW_ITEM_LIMIT)
                    .map((item) => (
                      <li
                        key={item.targetId}
                        className="flex flex-col gap-4 px-16 py-12 text-label1"
                      >
                        <p className="text-neutral-tertiary">
                          {item.recipientMasked ?? '번호 없음'}
                          {item.missingReason && (
                            <span className="text-negative">
                              {' '}
                              · 제외:{' '}
                              {MISSING_REASON_LABEL[item.missingReason] ??
                                item.missingReason}
                            </span>
                          )}
                        </p>
                        {item.content && (
                          <p className="whitespace-pre-wrap text-neutral-primary">
                            {item.content}
                          </p>
                        )}
                      </li>
                    ))}
                </ul>
                {preview.result.items.length > PREVIEW_ITEM_LIMIT && (
                  <p className="text-caption1 text-neutral-quaternary">
                    앞 {PREVIEW_ITEM_LIMIT}건만 표시합니다.
                  </p>
                )}
              </div>
            </DialogSection>
          )}

          {jobData && (
            <section className="flex flex-col gap-12" aria-live="polite">
              <h3 className="text-body1 font-bold text-neutral-primary">
                발송 상태 · {JOB_STATUS_LABEL[jobData.status]}
              </h3>
              <p className="text-label1 text-neutral-tertiary">
                전체 {jobData.counts.total} · 전달{' '}
                {jobData.counts.delivered + jobData.counts.accepted} · 진행{' '}
                {jobData.counts.pending + jobData.counts.sending} · 실패{' '}
                {jobData.counts.failed} · 결과 불명 {jobData.counts.unknown} ·
                제외 {jobData.counts.missing}
              </p>
              {!isJobFinal && (
                <DialogNote>창을 닫아도 발송은 계속됩니다.</DialogNote>
              )}
              {jobData.counts.unknown > 0 && (
                <DialogNote>
                  결과 불명 건은 중복 발송을 막기 위해 재시도하지 않습니다.
                </DialogNote>
              )}
              <GroupMessageJobItems items={jobData.items} />
            </section>
          )}

          {(notice || mutationError) && (
            <p
              ref={errorRef}
              role="alert"
              className="text-label1 font-medium text-negative"
            >
              {retryStale
                ? retryStaleMessage
                : (notice ?? errorMessage(mutationError))}
            </p>
          )}
        </>
      )}
    </RegistrationDialog>
  );
};

export default GroupMessageModal;
