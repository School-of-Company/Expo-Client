'use client';

import { useRouter, useSearchParams } from 'next/navigation';
import { useEffect, useState } from 'react';
import { UseFormRegisterReturn, useForm } from 'react-hook-form';
import {
  PHONE_NUMBER_PATTERN,
  SMS_CODE_PATTERN,
} from '@/shared/config/validation';
import {
  Button,
  EmptyState,
  FormField,
  Icon,
  Input,
  TextButton,
} from '@/shared/ui';
import { formatExpiresAt } from '../../lib/formatExpiresAt';
import { getExpoId } from '../../lib/getExpoId';
import { getRedirectPath } from '../../lib/getRedirectPath';
import { normalizePhoneInput } from '../../lib/normalizePhoneInput';
import { saveVerifiedPhone } from '../../lib/verifiedPhone';
import { useLogoutParticipantSession } from '../../model/useLogoutParticipantSession';
import { useParticipantSession } from '../../model/useParticipantSession';
import { useSendVerificationSms } from '../../model/useSendVerificationSms';
import { useSmsCodeCountdown } from '../../model/useSmsCodeCountdown';
import { useVerifySmsCode } from '../../model/useVerifySmsCode';

interface PhoneVerificationFormValues {
  phoneNumber: string;
  code: string;
}

const formatTimer = (timer: number) =>
  `${Math.floor(timer / 60)}:${String(timer % 60).padStart(2, '0')}`;

const VerificationFields = ({ expoId }: { expoId: string }) => {
  const router = useRouter();
  const searchParams = useSearchParams();
  // 돌아갈 곳이 없으면 `/`(관리자 목록)이 아니라 이 박람회의 신청 화면으로 보낸다
  const redirect =
    searchParams.get('redirect') ?? `/application/forms/${expoId}`;
  const { data: sessionState } = useParticipantSession(expoId);
  const session = sessionState?.session;
  const {
    register,
    handleSubmit,
    trigger,
    getValues,
    clearErrors,
    resetField,
    watch,
    formState: { errors },
  } = useForm<PhoneVerificationFormValues>();

  /** 인증번호를 보낸 번호. 번호를 고치면 지우고 다시 보내게 한다 */
  const [sentTo, setSentTo] = useState<string | null>(null);
  const [isSmsVerified, setIsSmsVerified] = useState(false);
  const countdown = useSmsCodeCountdown();
  const isSmsSent = sentTo !== null && !countdown.isExpired;
  const isSmsExpired = sentTo !== null && countdown.isExpired;
  const phoneNumber = watch('phoneNumber');

  const { mutate: sendSms, isPending: isSendingSms } = useSendVerificationSms(
    expoId,
    (sentPhoneNumber) => {
      setSentTo(sentPhoneNumber);
      countdown.start(sentPhoneNumber);
    },
  );

  // 보낸 번호와 다르게 고치면 그 인증번호로는 확인할 수 없다. 재전송 제한은 서버(Gateway rateLimit.sms)가 지킨다
  const { clear: clearCountdown } = countdown;
  useEffect(() => {
    if (sentTo === null || phoneNumber === sentTo) return;
    setSentTo(null);
    clearCountdown();
    resetField('code');
  }, [phoneNumber, sentTo, clearCountdown, resetField]);

  const { mutate: verifySmsCode, isPending: isVerifying } = useVerifySmsCode(
    expoId,
    (phoneNumber) => {
      setIsSmsVerified(true);
      saveVerifiedPhone(expoId, phoneNumber);
      router.replace(getRedirectPath(redirect));
    },
  );

  const { mutate: logoutSession, isPending: isLoggingOut } =
    useLogoutParticipantSession(expoId);

  const handleSendSms = async () => {
    const isValid = await trigger('phoneNumber');
    if (isValid) sendSms(getValues('phoneNumber'));
  };

  const handleContinue = () => router.replace(getRedirectPath(redirect));

  const onSubmit = (data: PhoneVerificationFormValues) => {
    verifySmsCode(data);
  };

  // 버튼을 누르기 전까지는 검증 메시지를 띄우지 않고, 다시 입력하면 지운다
  const withDigitsOnly = (
    registration: UseFormRegisterReturn<keyof PhoneVerificationFormValues>,
    normalize = (value: string) => value.replace(/[^0-9]/g, ''),
  ) => ({
    ...registration,
    onChange: (e: React.ChangeEvent<HTMLInputElement>) => {
      e.target.value = normalize(e.target.value);
      clearErrors(registration.name);
      return registration.onChange(e);
    },
  });

  return (
    <form
      method="POST"
      className="flex flex-col gap-32"
      onSubmit={handleSubmit(onSubmit)}
    >
      <div className="flex flex-col gap-16">
        <div className="flex flex-col gap-6">
          <TextButton
            color="assistive"
            size="small"
            leadingIcon="chevronLeft"
            className="-ml-4 self-start"
            onClick={() => router.back()}
          >
            뒤로
          </TextButton>
          <h1 className="text-title2 font-bold text-neutral-primary mobile:text-title3 mobile:font-bold">
            휴대전화 본인 인증
          </h1>
          <p className="break-keep text-body1 font-regular text-neutral-tertiary mobile:text-label1 mobile:font-regular">
            한 번 인증한 휴대전화 번호로 본인을 포함하여 최대 5명까지 프로그램을
            신청할 수 있습니다. 프로그램 신청과 QR 발급에 쓰입니다.
          </p>
        </div>
      </div>

      {sessionState?.expired && (
        <p
          role="status"
          className="flex items-start gap-8 rounded-12 bg-neutral-secondary px-16 py-14 text-label1 font-regular text-neutral-secondary"
        >
          <Icon
            name="clock"
            size={20}
            className="shrink-0 text-neutral-tertiary"
          />
          인증 시간이 지났습니다. 다시 인증해 주세요.
        </p>
      )}

      {session && (
        <div
          role="status"
          className="flex flex-col gap-16 rounded-16 bg-neutral-secondary p-20"
        >
          <p className="flex items-start gap-8 break-keep text-body2 font-medium text-neutral-primary">
            <Icon
              name="circleCheckFill"
              size={20}
              className="mt-2 shrink-0 text-brand"
            />
            이미 인증되어 있습니다. ({formatExpiresAt(session.expiresAt)}까지)
          </p>
          <div className="flex gap-8">
            <Button
              size="medium"
              appearance="outlined"
              color="assistive"
              fullWidth={false}
              className="flex-1"
              onClick={() => logoutSession()}
              disabled={isLoggingOut}
            >
              다른 번호로 인증
            </Button>
            <Button
              size="medium"
              fullWidth={false}
              className="flex-1"
              onClick={handleContinue}
            >
              계속하기
            </Button>
          </div>
        </div>
      )}

      <div className="flex flex-col gap-20">
        <FormField label="연락처" error={errors.phoneNumber?.message}>
          <div className="flex gap-8">
            <div className="min-w-0 flex-1">
              <Input
                {...withDigitsOnly(
                  register('phoneNumber', {
                    required: '연락처를 입력해주세요.',
                    pattern: PHONE_NUMBER_PATTERN,
                  }),
                  normalizePhoneInput,
                )}
                type="tel"
                inputMode="numeric"
                autoComplete="tel"
                placeholder="연락처는 - 빼고 입력해주세요"
                disabled={isSmsVerified}
                error={!!errors.phoneNumber}
              />
            </div>
            <Button
              onClick={handleSendSms}
              appearance="outlined"
              color="primary"
              fullWidth={false}
              className="min-w-[104px]"
              disabled={!phoneNumber || isSendingSms || isSmsVerified}
            >
              {isSmsVerified
                ? '인증 완료'
                : sentTo !== null
                  ? '다시 보내기'
                  : '인증 번호'}
            </Button>
          </div>
        </FormField>

        <FormField
          label="인증 번호"
          error={errors.code?.message}
          trailing={
            isSmsSent &&
            !isSmsVerified && (
              <span className="text-label2 font-bold text-brand">
                남은 시간 {formatTimer(countdown.remainingSeconds)}
              </span>
            )
          }
        >
          <Input
            {...withDigitsOnly(
              register('code', {
                required: '인증 번호를 입력해주세요.',
                pattern: SMS_CODE_PATTERN,
              }),
            )}
            type="text"
            inputMode="numeric"
            autoComplete="one-time-code"
            maxLength={4}
            placeholder="인증 번호 4자리를 입력해주세요"
            disabled={!isSmsSent || isSmsVerified}
            error={!!errors.code}
          />
          {isSmsExpired && !isSmsVerified && (
            <p role="status" className="text-label2 font-regular text-negative">
              인증 번호 유효시간이 지났습니다. 다시 보내주세요.
            </p>
          )}
        </FormField>
      </div>

      <Button
        type="submit"
        disabled={!isSmsSent || !watch('code') || isVerifying || isSmsVerified}
      >
        {isVerifying ? '확인 중...' : '인증하기'}
      </Button>
    </form>
  );
};

/** 박람회별로 세션을 발급하므로 박람회 ID 가 없으면 인증을 시작하지 않는다 */
const PhoneVerificationForm = () => {
  const searchParams = useSearchParams();
  const router = useRouter();
  const expoId = getExpoId(
    searchParams.get('expoId'),
    searchParams.get('redirect'),
  );

  if (!expoId) {
    return (
      <div role="alert">
        <EmptyState
          icon="circleExclamation"
          title="박람회 정보가 없어 인증을 진행할 수 없습니다."
          description="신청 화면에서 다시 시작해주세요."
          action={
            <Button
              size="medium"
              appearance="outlined"
              color="assistive"
              fullWidth={false}
              onClick={() => router.back()}
            >
              이전 화면으로
            </Button>
          }
        />
      </div>
    );
  }
  return <VerificationFields expoId={expoId} />;
};

export default PhoneVerificationForm;
