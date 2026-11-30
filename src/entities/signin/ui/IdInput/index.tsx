import { UseFormRegister, FieldErrors } from 'react-hook-form';
import { SignInData } from '@/shared/types/signin/type';
import { FormField, Input } from '@/shared/ui';

interface IdInputProps {
  register: UseFormRegister<SignInData>;
  errors: FieldErrors<SignInData>;
}

const IdInput = ({ register, errors }: IdInputProps) => (
  <FormField label="아이디" error={errors.nickname?.message}>
    <Input
      {...register('nickname', { required: '아이디를 입력해주세요.' })}
      type="text"
      autoComplete="username"
      placeholder="아이디를 입력해주세요."
      error={!!errors.nickname}
    />
  </FormField>
);

export default IdInput;
