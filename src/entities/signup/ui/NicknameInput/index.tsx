import { UseFormRegister, FieldErrors } from 'react-hook-form';
import { SignUpData } from '@/shared/types/signup/type';
import { FormField, Input } from '@/shared/ui';

interface NicknameInputProps {
  register: UseFormRegister<SignUpData>;
  errors: FieldErrors<SignUpData>;
}

const NicknameInput = ({ register, errors }: NicknameInputProps) => (
  <FormField label="아이디" error={errors.nickname?.message}>
    <Input
      {...register('nickname', {
        required: '아이디를 입력해주세요.',
        maxLength: { value: 50, message: '아이디는 50자 이하로 입력해주세요.' },
      })}
      type="text"
      autoComplete="username"
      placeholder="아이디를 입력해주세요."
      error={!!errors.nickname}
    />
  </FormField>
);

export default NicknameInput;
