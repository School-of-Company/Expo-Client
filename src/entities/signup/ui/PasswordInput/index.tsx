import React, { useState } from 'react';
import { UseFormRegister, FieldErrors, UseFormWatch } from 'react-hook-form';
import { PASSWORD_PATTERN } from '@/shared/config/validation';
import { SignUpData } from '@/shared/types/signup/type';
import { FormField, Icon, Input } from '@/shared/ui';

interface PasswordInputProps {
  register: UseFormRegister<SignUpData>;
  errors: FieldErrors<SignUpData>;
  watch: UseFormWatch<SignUpData>;
}

const PasswordInput = ({ register, errors, watch }: PasswordInputProps) => {
  const [passwordVisible, setPasswordVisible] = useState(false);
  const [checkPasswordVisible, setCheckPasswordVisible] = useState(false);

  const togglePasswordVisibility = () => {
    setPasswordVisible((prev) => !prev);
  };

  const toggleCheckPasswordVisibility = () => {
    setCheckPasswordVisible((prev) => !prev);
  };

  return (
    <FormField
      label="비밀번호"
      error={errors.password?.message || errors.checkPassword?.message}
    >
      <div className="flex flex-col gap-8">
        <Input
          {...register('password', {
            required: '비밀번호를 입력해주세요.',
            pattern: PASSWORD_PATTERN,
          })}
          type={passwordVisible ? 'text' : 'password'}
          autoComplete="new-password"
          placeholder="(8자리 이상, 대문자 1개, 특수문자 1개 이상)"
          error={!!errors.password}
          icon={<Icon name={passwordVisible ? 'eye' : 'eyeSlash'} size={20} />}
          iconLabel={passwordVisible ? '비밀번호 숨기기' : '비밀번호 보기'}
          onIconClick={togglePasswordVisibility}
        />
        <Input
          {...register('checkPassword', {
            required: '비밀번호를 다시 입력해주세요.',
            validate: (value) =>
              value === watch('password') || '비밀번호가 일치하지 않습니다.',
          })}
          type={checkPasswordVisible ? 'text' : 'password'}
          autoComplete="new-password"
          aria-label="비밀번호 확인"
          placeholder="비밀번호를 다시 입력해주세요."
          error={!!errors.checkPassword}
          icon={
            <Icon name={checkPasswordVisible ? 'eye' : 'eyeSlash'} size={20} />
          }
          iconLabel={checkPasswordVisible ? '비밀번호 숨기기' : '비밀번호 보기'}
          onIconClick={toggleCheckPasswordVisibility}
        />
      </div>
    </FormField>
  );
};

export default PasswordInput;
