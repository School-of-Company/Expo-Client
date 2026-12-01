import { UseFormRegister, FieldErrors, UseFormWatch } from 'react-hook-form';
import {
  PHONE_NUMBER_PATTERN,
  SMS_CODE_PATTERN,
} from '@/shared/config/validation';
import { SignUpData } from '@/shared/types/signup/type';
import { Button, FormField, Input } from '@/shared/ui';

interface PhoneVerificationProps {
  register: UseFormRegister<SignUpData>;
  errors: FieldErrors<SignUpData>;
  watch: UseFormWatch<SignUpData>;
  isSmsSent: boolean;
  isSmsVerified: boolean;
  isSendingSms: boolean;
  isCheckingCode: boolean;
  timer: number;
  sendSms: () => void;
  checkSmsCode: () => void;
}

const PhoneVerification = ({
  register,
  errors,
  watch,
  isSmsSent,
  isSmsVerified,
  isSendingSms,
  isCheckingCode,
  timer,
  sendSms,
  checkSmsCode,
}: PhoneVerificationProps) => (
  <FormField
    label="연락처"
    error={errors.phoneNumber?.message || errors.code?.message}
  >
    <div className="flex flex-col gap-8">
      <div className="flex gap-8">
        <div className="min-w-0 flex-1">
          <Input
            {...register('phoneNumber', {
              required: '연락처를 입력해주세요.',
              pattern: PHONE_NUMBER_PATTERN,
            })}
            type="tel"
            inputMode="numeric"
            autoComplete="tel"
            placeholder="연락처는 - 빼고 입력해주세요"
            // 발송한 번호로만 인증할 수 있으므로 만료 전까지 잠근다
            disabled={isSmsSent || isSmsVerified}
            error={!!errors.phoneNumber}
          />
        </div>
        <Button
          onClick={sendSms}
          appearance="outlined"
          color="primary"
          fullWidth={false}
          className="w-[104px]"
          disabled={
            !watch('phoneNumber') || isSendingSms || isSmsSent || isSmsVerified
          }
        >
          {isSmsVerified
            ? '인증 완료'
            : isSmsSent
              ? `(${Math.floor(timer / 60)}:${String(timer % 60).padStart(2, '0')})`
              : '인증 번호'}
        </Button>
      </div>
      <div className="flex gap-8">
        <div className="min-w-0 flex-1">
          <Input
            {...register('code', {
              required: '인증 번호를 입력해주세요.',
              pattern: SMS_CODE_PATTERN,
            })}
            type="text"
            inputMode="numeric"
            autoComplete="one-time-code"
            aria-label="인증 번호"
            placeholder="인증 번호 입력"
            disabled={!isSmsSent || isSmsVerified}
            error={!!errors.code}
          />
        </div>
        <Button
          onClick={checkSmsCode}
          appearance="outlined"
          color="primary"
          fullWidth={false}
          className="w-[104px]"
          disabled={
            !isSmsSent || !watch('code') || isSmsVerified || isCheckingCode
          }
          type="button"
        >
          확인
        </Button>
      </div>
    </div>
  </FormField>
);

export default PhoneVerification;
