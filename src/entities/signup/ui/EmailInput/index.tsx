import { UseFormRegister, FieldErrors } from 'react-hook-form';
import { SignUpData } from '@/shared/types/signup/type';
import { FormField, Input } from '@/shared/ui';

interface EmailInputProps {
  register: UseFormRegister<SignUpData>;
  errors: FieldErrors<SignUpData>;
}

const EmailInput = ({ register, errors }: EmailInputProps) => (
  <FormField label="이메일" error={errors.email?.message}>
    <Input
      {...register('email', {
        required: '이메일을 입력해주세요.',
        maxLength: {
          value: 100,
          message: '이메일은 100자 이하로 입력해주세요.',
        },
        pattern: {
          value: /\S+@\S+\.\S+/,
          message: '유효한 이메일 주소를 입력해주세요.',
        },
      })}
      type="email"
      autoComplete="email"
      placeholder="이메일을 입력해주세요."
      error={!!errors.email}
    />
  </FormField>
);

export default EmailInput;
