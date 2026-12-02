import React, { useState } from 'react';
import { toast } from 'react-toastify';
import { handleDateChange } from '@/features/exhibition/common/lib/handleDateChange';
import {
  EMPTY_PROGRAM_POLICY_DRAFT,
  getPolicyDraftProblem,
} from '@/features/exhibition/create/lib/programPolicy';
import { DateTimeInput } from '@/features/registration/common';
import { OCCUPATION_LABEL } from '@/features/registration/common/model/ledger';
import {
  isDateTimeRangeInvalid,
  isProgramTitleTooLong,
  PROGRAM_TITLE_MAX_LENGTH,
} from '@/shared/config/validation';
import { useModalDialog } from '@/shared/model';
import { ModalProps, ProgramPolicyDraft } from '@/shared/types/exhibition/type';
import {
  Button,
  Chip,
  FormField,
  IconButton,
  Input,
  ToggleButton,
  Portal,
} from '@/shared/ui';
import SelectDateInput from '@/shared/ui/SelectDateInput';
import SelectTimeInput from '@/shared/ui/SelectTimeInput';
import type { AdminOccupation } from '@/features/registration/common/api/ledgerApi';

// 'yyyy-MM-dd HH:mm' 문자열 <-> Date. 비어 있거나 형식이 아니면 null
const toDate = (value: string) => {
  const date = value ? new Date(value.replace(' ', 'T')) : null;
  return date && !Number.isNaN(date.getTime()) ? date : null;
};

const combine = (date: Date | null, time: Date | null) => {
  if (!date || !time) return '';
  const merged = new Date(date);
  merged.setHours(time.getHours(), time.getMinutes());
  let formatted = '';
  handleDateChange((_, value) => (formatted = value), '', merged);
  return formatted;
};

const OCCUPATIONS = Object.keys(OCCUPATION_LABEL) as AdminOccupation[];

const Modal = ({
  fieldName,
  initial,
  withPolicy = false,
  onSubmit,
  onClose,
}: ModalProps) => {
  const dialogRef = useModalDialog({ onClose });
  const isTraining = fieldName === 'trainings';
  const label = isTraining ? '연수' : '참가자 프로그램';

  const [title, setTitle] = useState(initial?.title ?? '');
  // 날짜와 시간은 따로 고르므로 따로 보관하고 저장할 때 합친다
  const initialStarted = toDate(initial?.startedAt ?? '');
  const initialEnded = toDate(initial?.endedAt ?? '');
  const [startedDate, setStartedDate] = useState(initialStarted);
  const [startedTime, setStartedTime] = useState(initialStarted);
  const [endedDate, setEndedDate] = useState(initialEnded);
  const [endedTime, setEndedTime] = useState(initialEnded);
  const [place, setPlace] = useState(initial?.place ?? '');
  const [isEssential, setIsEssential] = useState(
    initial?.category === 'ESSENTIAL',
  );
  // 새 회차는 신청을 받는 것이 기본이다. 이미 끄고 저장한 회차는 꺼진 채로 연다
  const [hasPolicy, setHasPolicy] = useState(initial ? !!initial.policy : true);
  const [policy, setPolicy] = useState<ProgramPolicyDraft>(
    initial?.policy ?? EMPTY_PROGRAM_POLICY_DRAFT,
  );
  const updatePolicy = (patch: Partial<ProgramPolicyDraft>) =>
    setPolicy((prev) => ({ ...prev, ...patch }));
  // 두 칸으로 열면 왼쪽 칸이 좁아 기본 정보는 한 줄에 하나씩 둔다
  const fieldGrid = withPolicy
    ? 'grid-cols-1'
    : 'grid-cols-2 mobile:grid-cols-1';

  const handleSubmit = () => {
    const startedAt = combine(startedDate, startedTime);
    const endedAt = combine(endedDate, endedTime);
    const error = !title.trim()
      ? `${label} 이름을 입력해주세요.`
      : isProgramTitleTooLong(title)
        ? `프로그램명은 ${PROGRAM_TITLE_MAX_LENGTH}자 이하로 입력해주세요.`
        : !startedAt || !endedAt
          ? '시작·마감 날짜와 시간을 모두 선택해주세요.'
          : isDateTimeRangeInvalid(startedAt, endedAt)
            ? '프로그램 종료 일시는 시작 일시보다 늦어야 합니다.'
            : withPolicy && hasPolicy
              ? getPolicyDraftProblem(policy)
              : null;
    if (error) {
      toast.error(error);
      return;
    }
    onSubmit({
      title: title.trim(),
      startedAt,
      endedAt,
      // 비우면 기존 장소는 지우고, 원래 없던 장소는 보내지 않는다
      place: place.trim() || (initial?.place ? '' : undefined),
      ...(isTraining ? { category: isEssential ? 'ESSENTIAL' : 'CHOICE' } : {}),
      ...(withPolicy ? { policy: hasPolicy ? policy : null } : {}),
    });
  };

  return (
    <Portal>
      <div className="fixed inset-0 z-10 overflow-y-auto bg-dimmer px-20">
        {/* 내용이 짧으면 가운데, 길면 위에서부터 보이고 바깥이 스크롤된다 */}
        <div className="flex min-h-full items-center justify-center py-24">
          <div
            ref={dialogRef}
            role="dialog"
            aria-modal="true"
            aria-label={`${label} ${initial ? '수정' : '추가'}`}
            tabIndex={-1}
            // 신청 설정까지 있으면 넓게 열어 두 칸으로 나눠 스크롤 없이 보이게 한다
            className={`flex w-full ${withPolicy ? 'max-w-[1040px]' : 'max-w-[600px]'} flex-col rounded-24 bg-elevated-primary shadow-xlarge outline-none`}
          >
            <div className="flex items-start justify-between gap-12 px-24 pt-24 mobile:px-20 mobile:pt-20">
              <h2 className="break-keep text-headline1 font-bold text-neutral-primary">
                {label} {initial ? '수정' : '추가'}
              </h2>
              <IconButton
                icon="close"
                label="닫기"
                size="medium"
                className="-mr-8 -mt-4"
                onClick={onClose}
              />
            </div>

            <div
              className={`px-24 py-24 mobile:px-20 mobile:py-20 ${
                withPolicy
                  ? 'grid grid-cols-2 items-start gap-24 tablet:grid-cols-1'
                  : ''
              }`}
            >
              <div className="flex flex-col gap-20">
                <div className={`grid gap-16 ${fieldGrid}`}>
                  <FormField label="이름">
                    <Input
                      value={title}
                      onChange={(e) => setTitle(e.target.value)}
                      placeholder={`${label} 이름을 입력해주세요`}
                      autoFocus
                    />
                  </FormField>
                  <FormField label="장소 (선택)">
                    <Input
                      value={place}
                      onChange={(e) => setPlace(e.target.value)}
                      placeholder="비우면 '장소 추후 안내'로 표시됩니다."
                    />
                  </FormField>
                </div>
                <div className={`grid gap-16 ${fieldGrid}`}>
                  {(
                    [
                      [
                        '시작 시간',
                        startedDate,
                        setStartedDate,
                        startedTime,
                        setStartedTime,
                      ],
                      [
                        '마감 시간',
                        endedDate,
                        setEndedDate,
                        endedTime,
                        setEndedTime,
                      ],
                    ] as const
                  ).map(([text, date, setDate, time, setTime]) => (
                    <FormField key={text} label={text}>
                      <div className="flex items-center gap-8">
                        <SelectDateInput
                          value={date}
                          onChange={setDate}
                          placeholder="날짜"
                          ariaLabel={`${text} 날짜`}
                          emptyCenter={true}
                        />
                        <SelectTimeInput
                          value={time}
                          onChange={setTime}
                          placeholder="시간"
                          ariaLabel={`${text} 시간`}
                        />
                      </div>
                    </FormField>
                  ))}
                </div>
                {isTraining && (
                  <label className="flex min-h-44 w-fit cursor-pointer items-center gap-10 text-label1 font-medium text-neutral-secondary">
                    <input
                      type="checkbox"
                      checked={isEssential}
                      onChange={(e) => setIsEssential(e.target.checked)}
                      className="h-18 w-18 accent-brand focus-visible:shadow-ring"
                    />
                    이 프로그램 필수로 참여합니다
                  </label>
                )}
              </div>

              {withPolicy && (
                <div className="flex flex-col gap-20 rounded-16 bg-neutral-secondary p-20 mobile:p-16">
                  <div className="flex items-center justify-between gap-16">
                    <div className="flex flex-col gap-4">
                      <p className="text-body1 font-bold text-neutral-primary">
                        온라인 신청 받기
                      </p>
                      <p className="break-keep text-label1 font-regular text-neutral-tertiary">
                        {hasPolicy
                          ? '질문은 다음 단계에서 만듭니다.'
                          : '온라인으로 신청할 수 없습니다.'}
                      </p>
                    </div>
                    <ToggleButton
                      label="온라인 신청 받기"
                      value={hasPolicy}
                      onChange={setHasPolicy}
                    />
                  </div>
                  {hasPolicy && (
                    <>
                      <div className="grid grid-cols-2 gap-16 border-t-1 border-solid border-neutral-tertiary pt-20 mobile:grid-cols-1">
                        {(
                          [
                            ['모집 시작', 'applicationStartedAt'],
                            ['모집 종료', 'applicationEndedAt'],
                            ['취소 마감', 'cancelEndedAt'],
                            ['대기 승급 마감', 'promotionEndedAt'],
                          ] as const
                        ).map(([text, key]) => (
                          <FormField key={key} label={text} size="medium">
                            <DateTimeInput
                              label={text}
                              size="small"
                              value={policy[key]}
                              onChange={(value) =>
                                updatePolicy({ [key]: value })
                              }
                            />
                          </FormField>
                        ))}
                        {(
                          [
                            ['사전 접수 정원', 'preRegistrationCapacity', 1],
                            ['대기 정원', 'waitingCapacity', 0],
                          ] as const
                        ).map(([text, key, min]) => (
                          <FormField key={key} label={text} size="medium">
                            <Input
                              type="number"
                              size="medium"
                              min={min}
                              // 0 을 칸에 남기면 이어 쓴 숫자가 '05' 처럼 붙으므로 0 은 빈칸으로 보인다(일정 관리와 같다)
                              value={policy[key] || ''}
                              placeholder="0"
                              onChange={(e) =>
                                updatePolicy({
                                  [key]: e.target.valueAsNumber || 0,
                                })
                              }
                            />
                          </FormField>
                        ))}
                      </div>
                      <FormField
                        label="신청 가능 직업 (하나 이상)"
                        size="medium"
                      >
                        <div className="flex flex-wrap gap-8">
                          {OCCUPATIONS.map((occupation) => {
                            const selected =
                              policy.allowedOccupations.includes(occupation);
                            return (
                              <Chip
                                key={occupation}
                                active={selected}
                                onClick={() =>
                                  updatePolicy({
                                    allowedOccupations: selected
                                      ? policy.allowedOccupations.filter(
                                          (item) => item !== occupation,
                                        )
                                      : [
                                          ...policy.allowedOccupations,
                                          occupation,
                                        ],
                                  })
                                }
                              >
                                {OCCUPATION_LABEL[occupation]}
                              </Chip>
                            );
                          })}
                        </div>
                      </FormField>
                    </>
                  )}
                </div>
              )}
            </div>

            <div className="flex gap-8 px-24 pb-24 mobile:px-20 mobile:pb-20 [&>*]:flex-1">
              <Button
                appearance="outlined"
                color="assistive"
                size="medium"
                onClick={onClose}
              >
                취소
              </Button>
              <Button size="medium" onClick={handleSubmit}>
                {initial ? '수정' : '추가'}
              </Button>
            </div>
          </div>
        </div>
      </div>
    </Portal>
  );
};

export default Modal;
